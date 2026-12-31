/**
 * GPSLens — Linearized Subtraction & Overdetermined Least Squares (Website Step 9 / PDF Step 9.1–9.6, 9.8–9.10)
 *
 * Pure mathematical module implementing the 2D PDF Step 9 progression:
 *  - 9.1 Introduce independent measurement errors d_i' = d_i + eps_i
 *  - 9.2 Subtract reference range equation S1 from S2, S3 -> 2x2 linear estimate
 *  - 9.3 Add S4 -> 3x2 overdetermined system AX = b (consistent vs inconsistent)
 *  - 9.4 Residuals r = AX - b (explicitly distinct from measurement errors eps_i)
 *  - 9.5 Linear least squares X* = argmin ||AX - b||_2^2 via equilibrated column-pivoted
 *        Householder QR (reusing computeHouseholderQR from leastSquares.js)
 *  - 9.6 Normal-equation derivation intermediates (A^T, A^T A, A^T b) for display only
 *  - 9.8 Moore-Penrose pseudoinverse A^+ computed column-by-column via Householder QR
 *  - 9.9 Structured comparison between 3-satellite and N-satellite estimates
 *  - 9.10 Arbitrary multi-satellite analysis reusing the same solver and local frame
 *
 * Ground-truth receiver P is used ONLY to synthesize baseline ranges and measure
 * synthetic positioning error; it is never passed into any solver.
 */

import { assertFiniteNumber, normalizeVector2D, calculateEuclideanDistance } from './positionVectors.js';
import { computeHouseholderQR } from './leastSquares.js';

/** Practical UI/performance cap for the interactive multi-satellite explorer (math accepts any n >= 2). */
export const MAX_MULTI_SATELLITES = 12;

export const MULTI_SAT_EXTRA_COORDS = Object.freeze([
  Object.freeze({ x: -2, y: 4 }),
  Object.freeze({ x: 8, y: 4 }),
  Object.freeze({ x: 3, y: -2 }),
  Object.freeze({ x: 3, y: 10 }),
  Object.freeze({ x: -2, y: 9 }),
  Object.freeze({ x: 9, y: -1 }),
  Object.freeze({ x: -2, y: -1 }),
  Object.freeze({ x: 9, y: 9 })
]);

export const LINEAR_LS_DEFAULTS = Object.freeze({
  satellites: Object.freeze([
    Object.freeze({ x: 0, y: 0, label: 'S1' }),
    Object.freeze({ x: 6, y: 0, label: 'S2' }),
    Object.freeze({ x: 0, y: 8, label: 'S3' }),
    Object.freeze({ x: 6, y: 8, label: 'S4' })
  ]),
  receiver: Object.freeze({ x: 3, y: 4, label: 'P' }),
  errors: Object.freeze([0, 0, 0.5, 0])
});

export const LINEAR_LS_PRESETS = Object.freeze([
  {
    id: 'pdf-default',
    label: 'Default Example (S3 +0.5)',
    description: 'd1′ = 5, d2′ = 5, d3′ = 5.5, d4′ = 5 — Step 9.1–9.5 walkthrough.',
    errors: [0, 0, 0.5, 0]
  },
  {
    id: 'accurate',
    label: 'Accurate (No Error)',
    description: 'Overdetermined yet consistent system: all residuals are zero at (3, 4).',
    errors: [0, 0, 0, 0]
  },
  {
    id: 'multi-noise',
    label: 'Multiple Errors',
    description: 'Independent errors on all four satellites producing an inconsistent system.',
    errors: [0.3, -0.25, 0.5, -0.2]
  },
  {
    id: 'large-s3',
    label: 'Large Outlier (S3 +1.5)',
    description: 'Strong bias on S3 shows how residuals highlight the disagreeing equation.',
    errors: [0, 0, 1.5, 0]
  }
]);

function validateMeasuredDistance(value, label) {
  assertFiniteNumber(value, label);
  if (value <= 0) {
    throw new RangeError(`${label} must be a positive finite distance (received ${String(value)})`);
  }
  return value;
}

function validatePositiveTolerance(value, label) {
  assertFiniteNumber(value, label);
  if (value <= 0) {
    throw new RangeError(`${label} must be a strictly positive finite number (> 0, received ${String(value)})`);
  }
  return value;
}

function validateConditionTolerance(value, label) {
  assertFiniteNumber(value, label);
  if (value < 1) {
    throw new RangeError(`${label} must be a finite number >= 1 (received ${String(value)})`);
  }
  return value;
}

function validateNonNegativeTolerance(value, label) {
  assertFiniteNumber(value, label);
  if (value < 0) {
    throw new RangeError(`${label} must be a non-negative finite number (>= 0, received ${String(value)})`);
  }
  return value;
}

const SUBNORMAL_SAFE_SCALE_MIN = 2 ** -200;
const SUBNORMAL_MAX_SAFE_EXP = 500;
const LARGE_RHS_SAFE_MAX = 2 ** 500;
const LARGE_RHS_TARGET_EXP = 500;

/**
 * Multiplies a finite number by 2^exponent in safe chunks so intermediate
 * scale factors never overflow or underflow IEEE-754 float64.
 * Preserves full significand bits without rounding when scaling up from
 * subnormal values into the normal range.
 */
function scaleByPowerOfTwo(value, exponent) {
  if (value === 0 || exponent === 0) return value;
  let result = value;
  let remaining = exponent;
  const maxStep = 512;
  while (remaining !== 0) {
    const step = remaining > 0 ? Math.min(remaining, maxStep) : Math.max(remaining, -maxStep);
    result *= 2 ** step;
    remaining -= step;
  }
  return result;
}

/**
 * Returns a non-negative integer power-of-two down-shift exponent k when
 * max_i |b[i]| exceeds 2^500 so scaling b by 2^-k prevents avoidable
 * intermediate RHS overflow inside Householder QR (dotY / scaleY = 2 * dotY).
 * The caller restores the original solution scale via x = 2^k * x_scaled.
 */
function computeRhsDownScaleExponent(b) {
  let maxAbsB = 0;
  for (let i = 0; i < b.length; i++) {
    const absB = Math.abs(b[i]);
    if (absB > maxAbsB) maxAbsB = absB;
  }
  if (maxAbsB <= LARGE_RHS_SAFE_MAX) return 0;
  const expB = Math.floor(Math.log2(maxAbsB));
  return Math.max(0, expB - LARGE_RHS_TARGET_EXP);
}

/**
 * Checks whether down-scaling vector b by 2^-downShift causes any nonzero entry
 * to underflow to zero or drop into the subnormal range (< 2^-1022).
 */
function wouldLosePrecisionOnDownScale(b, downShift) {
  if (downShift <= 0) return false;
  const normalMin = 2 ** -1022;
  for (let i = 0; i < b.length; i++) {
    if (b[i] === 0) continue;
    const scaled = scaleByPowerOfTwo(b[i], -downShift);
    if (scaled === 0 || Math.abs(scaled) < normalMin) {
      return true;
    }
  }
  return false;
}

/**
 * Returns a non-negative power-of-two exponent to rescale (A, b) before
 * Householder QR when either the matrix or RHS lies near/below the normal
 * threshold. Returns 0 when inputs are already in a safe range or when
 * scaling up would risk overflowing the larger component.
 */
function computeCommonScaleExponent(A, b) {
  let maxAbsA = 0;
  let maxAbsB = 0;
  for (let i = 0; i < A.length; i++) {
    const row = A[i];
    for (let j = 0; j < row.length; j++) {
      const absA = Math.abs(row[j]);
      if (absA > maxAbsA) maxAbsA = absA;
    }
    const absB = Math.abs(b[i]);
    if (absB > maxAbsB) maxAbsB = absB;
  }
  const maxAbs = Math.max(maxAbsA, maxAbsB);
  if (maxAbs === 0) return 0;

  const minPosMax = maxAbsA > 0 && maxAbsB > 0 ? Math.min(maxAbsA, maxAbsB) : maxAbs;
  if (minPosMax >= SUBNORMAL_SAFE_SCALE_MIN) return 0;

  const expMax = Math.floor(Math.log2(maxAbs));
  const expMin = Math.floor(Math.log2(minPosMax));
  const desired = -expMin;
  const maxAllowed = SUBNORMAL_MAX_SAFE_EXP - expMax;
  const shift = Math.min(desired, maxAllowed);
  return shift > 0 ? shift : 0;
}

/**
 * Computes the Euclidean norm ||v||_2 using scaled sum-of-squares to avoid
 * avoidable intermediate overflow/underflow. Returns Infinity only when the
 * true mathematical norm exceeds Number.MAX_VALUE (~1.797e308).
 */
function stableVectorNorm(values) {
  let scale = 0;
  let ssq = 1;
  for (let i = 0; i < values.length; i++) {
    const abs = Math.abs(values[i]);
    if (!Number.isFinite(abs)) return Infinity;
    if (abs === 0) continue;
    if (scale < abs) {
      const r = scale / abs;
      ssq = 1 + ssq * r * r;
      scale = abs;
    } else {
      const r = abs / scale;
      ssq += r * r;
    }
  }
  return scale === 0 ? 0 : scale * Math.sqrt(ssq);
}

/**
 * Computes an isotropic (equal pixels-per-unit) SVG coordinate viewport
 * so mathematical circles render as true circles and line slopes/angles
 * are geometrically undistorted.
 */
export function computeEqualScaleViewport({ width, height, pad, xMin, xMax, yMin, yMax }) {
  const innerW = width - 2 * pad;
  const innerH = height - 2 * pad;
  const spanX = xMax - xMin;
  const spanY = yMax - yMin;
  if (innerW <= 0 || innerH <= 0 || spanX <= 0 || spanY <= 0) {
    throw new RangeError('Viewport dimensions and coordinate spans must be positive');
  }

  const pixelsPerUnit = Math.min(innerW / spanX, innerH / spanY);
  const usedW = spanX * pixelsPerUnit;
  const usedH = spanY * pixelsPerUnit;
  const offsetX = pad + (innerW - usedW) / 2;
  const offsetY = pad + (innerH - usedH) / 2;

  return {
    width,
    height,
    pad,
    pixelsPerUnit,
    scaleX: pixelsPerUnit,
    scaleY: pixelsPerUnit,
    plotLeft: offsetX,
    plotTop: offsetY,
    plotRight: offsetX + usedW,
    plotBottom: offsetY + usedH,
    xMin,
    xMax,
    yMin,
    yMax,
    toX: (x) => offsetX + (x - xMin) * pixelsPerUnit,
    toY: (y) => offsetY + (yMax - y) * pixelsPerUnit,
    toR: (r) => r * pixelsPerUnit,
    fromSvg: (sx, sy) => ({
      x: xMin + (sx - offsetX) / pixelsPerUnit,
      y: yMax - (sy - offsetY) / pixelsPerUnit
    })
  };
}

/**
 * Computes true Euclidean distances from fixed synthetic ground-truth receiver
 * to each satellite and applies independent measurement errors eps_i.
 */
export function buildMeasurementSet(satellites, actualReceiver, errors = []) {
  if (!Array.isArray(satellites) || satellites.length === 0) {
    throw new RangeError('satellites must be a non-empty array');
  }
  const sats = satellites.map((s, i) => normalizeVector2D(s, `satellite[${i}]`));
  const actual = normalizeVector2D(actualReceiver, 'actualReceiver');

  const trueDistances = [];
  const measurementErrors = [];
  const measuredDistances = [];
  let hasInvalidDistance = false;
  let invalidMessage = null;

  for (let i = 0; i < sats.length; i++) {
    const err = errors[i] === undefined ? 0 : assertFiniteNumber(errors[i], `errors[${i}]`);
    const trueDist = calculateEuclideanDistance(sats[i], actual);
    const measDist = trueDist + err;
    trueDistances.push(trueDist);
    measurementErrors.push(err);
    measuredDistances.push(measDist);
    if (!Number.isFinite(measDist) || measDist <= 0) {
      hasInvalidDistance = true;
      invalidMessage = `Measured distance d${i + 1}′ = ${Number.isFinite(measDist) ? measDist.toFixed(4) : measDist} must be positive.`;
    }
  }

  return {
    satellites: sats,
    actualReceiver: actual,
    trueDistances,
    measurementErrors,
    measuredDistances,
    hasInvalidDistance,
    invalidMessage
  };
}

/**
 * Formats a single linear equation a*x + b*y = c cleanly for educational display.
 */
export function formatLinearEq(a, b, c, digits = 4) {
  const clean = (v) => {
    const n = Number(v.toFixed(digits));
    return Object.is(n, -0) ? 0 : n;
  };
  const fx = clean(a);
  const fy = clean(b);
  const fr = clean(c);

  const parts = [];
  if (fx !== 0) {
    parts.push(`${fx === 1 ? '' : fx === -1 ? '-' : fx}x`);
  }
  if (fy !== 0) {
    if (parts.length === 0) {
      parts.push(`${fy === 1 ? '' : fy === -1 ? '-' : fy}y`);
    } else {
      const absY = Math.abs(fy);
      const coef = absY === 1 ? '' : absY;
      parts.push(fy > 0 ? `+ ${coef}y` : `- ${coef}y`);
    }
  }
  return `${parts.length > 0 ? parts.join(' ') : '0'} = ${fr}`;
}

/**
 * Computes a^2 - b^2 for finite non-negative numbers without creating an
 * overflowing intermediate sum (a + b) when the mathematical difference is finite.
 *
 * Uses exact zero short-circuit when a === b, and otherwise:
 *   a^2 - b^2 = (a - b) * M * (1 + m / M)
 * where M = max(a, b) and m = min(a, b).
 * Returns ±Infinity only when the true difference exceeds IEEE-754 float64 range.
 */
function scaledDifferenceOfSquares(a, b) {
  if (a === b) return 0;
  const M = Math.max(a, b);
  const m = Math.min(a, b);
  if (M === 0) return 0;
  const diff = a - b;
  const factor = 1 + m / M; // Strictly in [1, 2]
  // Multiply by factor before M to avoid avoidable intermediate underflow
  // (e.g. adjacent values near 2^-512 whose true difference rounds to Number.MIN_VALUE)
  // while still preventing intermediate overflow of (a + b) near 1e308.
  const diffFactor = diff * factor;
  if (!Number.isFinite(diffFactor)) {
    return diff > 0 ? Infinity : -Infinity;
  }
  return diffFactor * M;
}

/**
 * Builds the translation-stable linearized system A*q = b in coordinates relative
 * to the reference satellite S0 = satellites[0]:
 *
 *   ΔS_i = S_i - S_0,   q = P - S_0
 *   2 ΔS_i · q = ||ΔS_i||^2 + (d_0^2 - d_i^2)
 *
 * Avoiding absolute squaring (x_i^2 + y_i^2 - x_0^2 - y_0^2) eliminates catastrophic
 * cancellation when satellite geometries are translated far from the origin.
 * Using scaledDifferenceOfSquares avoids overflowing (d_0 + d_i) when d_0 ≈ d_i.
 *
 * Callers reconstruct the absolute receiver estimate via P = S_0 + q.
 * Note: N satellites produce (N - 1) subtracted linear equations in 2 unknowns.
 */
export function buildSubtractedLinearSystem(satellites, measuredDistances) {
  if (!Array.isArray(satellites) || satellites.length < 2) {
    throw new RangeError('At least 2 satellites are required to form subtracted linear equations');
  }
  if (!Array.isArray(measuredDistances) || measuredDistances.length !== satellites.length) {
    throw new RangeError('measuredDistances length must match satellites length');
  }

  const sats = satellites.map((s, i) => normalizeVector2D(s, `satellite[${i}]`));
  const dists = measuredDistances.map((d, i) => validateMeasuredDistance(d, `measuredDistances[${i}]`));

  const s0 = sats[0];
  const d0 = dists[0];

  const A = [];
  const b = [];
  const equations = [];

  for (let i = 1; i < sats.length; i++) {
    const si = sats[i];
    const di = dists[i];
    const dx = si.x - s0.x;
    const dy = si.y - s0.y;
    const ax = 2 * dx;
    const ay = 2 * dy;
    const deltaNormSq = dx * dx + dy * dy;
    // Scaled difference-of-squares avoids intermediate overflow of (d0 + di)
    const distDiffSq = scaledDifferenceOfSquares(d0, di);
    if (!Number.isFinite(deltaNormSq)) {
      throw new RangeError(`Numerical overflow: baseline length squared exceeds finite float64 range for satellite ${i + 1}`);
    }
    if (!Number.isFinite(distDiffSq)) {
      throw new RangeError(`Numerical overflow: squared-distance difference exceeds finite float64 range for satellite ${i + 1}`);
    }
    const rhs = deltaNormSq + distDiffSq;
    const absRhs = rhs + ax * s0.x + ay * s0.y;
    const displayRhs = Number.isFinite(absRhs) ? absRhs : rhs;

    if (!Number.isFinite(ax) || !Number.isFinite(ay) || !Number.isFinite(rhs)) {
      throw new RangeError(`Numerical overflow: linear equation coefficient exceeds finite float64 range for satellite ${i + 1}`);
    }

    A.push([ax, ay]);
    b.push(rhs);
    equations.push({
      index: i,
      label: `Eq ${i + 1} − Eq 1`,
      satLabel: si.label || `S${i + 1}`,
      ax,
      ay,
      rhs,
      absRhs: Number.isFinite(absRhs) ? absRhs : null,
      text: formatLinearEq(ax, ay, displayRhs)
    });
  }

  return {
    satelliteCount: sats.length,
    equationCount: A.length,
    unknownCount: 2,
    referenceSatellite: { x: s0.x, y: s0.y, ...(s0.label ? { label: s0.label } : {}) },
    coordinateFrame: 'relative-to-reference',
    A,
    b,
    equations,
    isOverdetermined: A.length > 2,
    isSquare: A.length === 2,
    isUnderdetermined: A.length < 2
  };
}

/**
 * Evaluates the residual vector r = A*(X - origin) - b for any candidate position X.
 * When origin is omitted, defaults to { x: 0, y: 0 } (backward compatible).
 * Explicitly follows PDF Step 9.4 convention: r = AX - b.
 *
 * Objective underflow semantics (MATH-003):
 *  - `squaredUnderflowCount`: number of finite nonzero residuals r_i whose square
 *    r_i * r_i underflows IEEE-754 float64 to 0 (roughly |r_i| < 1.57e-162).
 *  - `objectiveUnderflow`: true when `!hasOverflow` and at least one squared
 *    residual term underflowed to 0 (or `sumSquaredResiduals === 0` despite
 *    `maxAbsResidual > 0`). Kept strictly distinct from `hasOverflow` so overflow
 *    and underflow are never confused.
 *  - `rmsResidual`: computed via scaled `residualNorm / Math.sqrt(m)` so RMS
 *    remains accurate and nonzero whenever the residual norm itself is representable.
 *  - Limitation: `sumSquaredResiduals` stays an IEEE-754 float64 number (0 when
 *    every nonzero r_i^2 underflows); callers must check `objectiveUnderflow`
 *    before interpreting `sumSquaredResiduals === 0` as an exact zero-residual fit.
 */
export function evaluateLinearResiduals(A, b, point, options = {}) {
  if (!Array.isArray(A) || A.length === 0) {
    throw new RangeError('Matrix A must be a non-empty array');
  }
  if (!Array.isArray(b) || b.length !== A.length) {
    throw new RangeError('Vector b length must match number of rows in A');
  }
  if (options !== undefined && options !== null && typeof options !== 'object') {
    throw new RangeError('options must be an object');
  }
  const pt = normalizeVector2D(point, 'point');
  const origin =
    options && options.origin ? normalizeVector2D(options.origin, 'options.origin') : { x: 0, y: 0 };
  const qx = pt.x - origin.x;
  const qy = pt.y - origin.y;

  const predicted = [];
  const residuals = [];
  const squaredResiduals = [];
  let sumSquaredResiduals = 0;
  let maxAbsResidual = 0;
  let squaredUnderflowCount = 0;
  let hasOverflow = !Number.isFinite(qx) || !Number.isFinite(qy);

  for (let i = 0; i < A.length; i++) {
    const row = A[i];
    if (!Array.isArray(row) || row.length !== 2) {
      throw new RangeError(`Matrix A row ${i} must have exactly 2 entries`);
    }
    const ax = assertFiniteNumber(row[0], `A[${i}][0]`);
    const ay = assertFiniteNumber(row[1], `A[${i}][1]`);
    const bi = assertFiniteNumber(b[i], `b[${i}]`);

    const pred = ax * qx + ay * qy;
    const ri = pred - bi;
    const ri2 = ri * ri;

    if (!Number.isFinite(pred) || !Number.isFinite(ri) || !Number.isFinite(ri2)) {
      hasOverflow = true;
    } else if (ri !== 0 && ri2 === 0) {
      squaredUnderflowCount++;
    }

    predicted.push(pred);
    residuals.push(ri);
    squaredResiduals.push(ri2);
    sumSquaredResiduals += ri2;
    const absR = Math.abs(ri);
    if (!Number.isFinite(absR) || !Number.isFinite(sumSquaredResiduals)) {
      hasOverflow = true;
    }
    if (absR > maxAbsResidual) maxAbsResidual = absR;
  }

  const residualNorm = stableVectorNorm(residuals);
  const rmsResidual = residualNorm / Math.sqrt(A.length);
  if (!Number.isFinite(residualNorm) || !Number.isFinite(rmsResidual)) {
    hasOverflow = true;
  }

  const objectiveUnderflow =
    !hasOverflow &&
    (squaredUnderflowCount > 0 || (maxAbsResidual > 0 && sumSquaredResiduals === 0));

  return {
    point: pt,
    predicted,
    residuals,
    squaredResiduals,
    residualNorm,
    sumSquaredResiduals,
    rmsResidual,
    maxAbsResidual,
    squaredUnderflowCount,
    objectiveUnderflow,
    isFiniteObjective: !hasOverflow,
    hasOverflow
  };
}

/**
 * Formats a least-squares objective (sum of squared residuals) for display
 * without silently presenting an underflowed or tiny nonzero objective as 0.
 */
export function formatObjectiveSSR(stats, digits = 4) {
  if (!stats) return '—';
  if (stats.hasOverflow) return 'Overflow (∞)';
  const ssr = stats.sumSquaredResiduals;
  if (ssr === null || ssr === undefined || !Number.isFinite(ssr)) return '—';
  if (stats.objectiveUnderflow) {
    if (ssr === 0) return 'Underflow (> 0)';
    const formatted =
      Math.abs(ssr) < 10 ** -digits ? ssr.toExponential(2) : String(Object.is(Number(ssr.toFixed(digits)), -0) ? 0 : Number(ssr.toFixed(digits)));
    return `${formatted} (partial underflow)`;
  }
  if (ssr > 0 && Math.abs(ssr) < 10 ** -digits) {
    return ssr.toExponential(2);
  }
  const rounded = Number(ssr.toFixed(digits));
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

function formatSolverStatusLabel(solver) {
  if (!solver) return '—';
  switch (solver.status) {
    case 'numerical-overflow':
      return 'Numerical overflow';
    case 'rank-deficient':
      return 'Rank-deficient';
    case 'ill-conditioned':
      return 'Ill-conditioned';
    case 'underdetermined':
      return 'Underdetermined';
    default:
      return solver.status;
  }
}

/**
 * Selects the Step 9 status-pill text from solver outputs.
 * Handles `objectiveUnderflow` independently of `sumSquaredResiduals === 0`
 * so neither total nor partial underflow is mislabeled as `(r = 0)`.
 */
export function getStep9StatusText({ valid, effectiveSatCount, subtractionEstimate, leastSquares }) {
  if (!valid) return 'Invalid Distance Measurement';
  if (effectiveSatCount < 3) return 'Underdetermined System (Need ≥ 3 Satellites)';
  if (effectiveSatCount === 3) {
    return subtractionEstimate?.status === 'solved'
      ? '3-Satellite Determined System (2 Equations)'
      : formatSolverStatusLabel(subtractionEstimate);
  }
  if (leastSquares?.status !== 'solved') {
    return formatSolverStatusLabel(leastSquares);
  }
  if (!leastSquares.isConsistent) {
    return 'Overdetermined & Inconsistent — Least Squares';
  }
  if (leastSquares.objectiveUnderflow) {
    if (leastSquares.sumSquaredResiduals === 0) {
      return 'Overdetermined & Consistent (SSR underflow)';
    }
    return `Overdetermined & Consistent — E = ${formatObjectiveSSR(leastSquares, 4)}`;
  }
  return 'Overdetermined & Consistent (r = 0)';
}

/**
 * Computes synthetic positioning displacement and error magnitude:
 *   deltaP = actual - estimated,  errorMagnitude = ||deltaP||_2
 * Note: used ONLY for educational comparison against known synthetic ground truth.
 */
export function computePositionError(actualReceiver, estimatedReceiver) {
  if (!estimatedReceiver) {
    return null;
  }
  const actual = normalizeVector2D(actualReceiver, 'actualReceiver');
  const est = normalizeVector2D(estimatedReceiver, 'estimatedReceiver');
  const dx = actual.x - est.x;
  const dy = actual.y - est.y;
  return {
    actual,
    estimated: est,
    displacement: { x: dx, y: dy },
    magnitude: Math.hypot(dx, dy)
  };
}

/**
 * Solves the linear least-squares problem X* = argmin ||AX - b||_2^2
 * using equilibrated, column-pivoted Householder QR (computeHouseholderQR).
 *
 * Valid option ranges:
 *  - rankTol > 0 (finite, default 1e-10)
 *  - conditionTol >= 1 (finite, default 1e6)
 *  - consistencyTol >= 0 (finite, default 1e-9): dimensionless relative residual
 *    threshold. A solved full-rank system is classified as consistent when
 *    ||AX - b||_inf / max(||AX||_inf, ||b||_inf) <= consistencyTol (or when both
 *    AX and b are identically zero and ||AX - b||_inf === 0). Avoiding any
 *    max(1, scale) floor keeps classification invariant under nonzero equation
 *    scaling, and using max-norm division avoids intermediate overflow/underflow.
 *
 * Avoids explicit matrix inversion and avoids forming normal equations A^T A as
 * the primary solver. Explicitly flags underdetermined, rank-deficient,
 * ill-conditioned, and numerical-overflow cases instead of returning misleading
 * solved statuses.
 */
export function solveLinearLeastSquares(A, b, options = {}) {
  if (options !== undefined && options !== null && typeof options !== 'object') {
    throw new RangeError('options must be an object');
  }
  const opts = options || {};
  const rankTol =
    opts.rankTol === undefined ? 1e-10 : validatePositiveTolerance(opts.rankTol, 'options.rankTol');
  const conditionTol =
    opts.conditionTol === undefined ? 1e6 : validateConditionTolerance(opts.conditionTol, 'options.conditionTol');
  const consistencyTol =
    opts.consistencyTol === undefined ? 1e-9 : validateNonNegativeTolerance(opts.consistencyTol, 'options.consistencyTol');
  const origin =
    opts.origin ? normalizeVector2D(opts.origin, 'options.origin') : { x: 0, y: 0 };

  if (!Array.isArray(A) || A.length === 0) {
    throw new RangeError('Matrix A must be a non-empty array');
  }
  const m = A.length;
  const n = 2;

  // Validate inputs via QR helper even before underdetermined early exit
  if (!Array.isArray(b) || b.length !== m) {
    throw new RangeError('Vector b length must match number of rows in A');
  }
  for (let i = 0; i < m; i++) {
    if (!Array.isArray(A[i]) || A[i].length !== n) {
      throw new RangeError(`Matrix A row ${i} must have length ${n}`);
    }
    assertFiniteNumber(A[i][0], `A[${i}][0]`);
    assertFiniteNumber(A[i][1], `A[${i}][1]`);
    assertFiniteNumber(b[i], `b[${i}]`);
  }

  if (m < n) {
    return {
      status: 'underdetermined',
      solution: null,
      rank: m === 1 && (A[0][0] !== 0 || A[0][1] !== 0) ? 1 : 0,
      conditionEstimate: Infinity,
      conditionIsEstimate: true,
      equationCount: m,
      unknownCount: n,
      isOverdetermined: false,
      isConsistent: false,
      residuals: [],
      predicted: [],
      squaredResiduals: [],
      residualNorm: null,
      sumSquaredResiduals: null,
      rmsResidual: null,
      maxAbsResidual: null,
      objectiveUnderflow: false,
      hasOverflow: false,
      message: `Underdetermined system: ${m} linear equation${m === 1 ? '' : 's'} for 2 unknowns. At least 3 satellites (2 equations) are required.`
    };
  }

  const scaleExponent = computeCommonScaleExponent(A, b);
  const rhsDownShift = scaleExponent === 0 ? computeRhsDownScaleExponent(b) : 0;
  const lostRhsPrecision = rhsDownShift !== 0 && wouldLosePrecisionOnDownScale(b, rhsDownShift);
  const qrA =
    scaleExponent !== 0
      ? A.map((row) => [scaleByPowerOfTwo(row[0], scaleExponent), scaleByPowerOfTwo(row[1], scaleExponent)])
      : A;
  const qrB =
    scaleExponent !== 0
      ? b.map((val) => scaleByPowerOfTwo(val, scaleExponent))
      : rhsDownShift !== 0
        ? b.map((val) => scaleByPowerOfTwo(val, -rhsDownShift))
        : b;

  const qr = computeHouseholderQR(qrA, qrB, rankTol);

  if (qr.numericalFailure) {
    return {
      status: 'numerical-overflow',
      solution: null,
      rank: qr.rank,
      conditionEstimate: qr.conditionEstimate,
      conditionIsEstimate: true,
      equationCount: m,
      unknownCount: n,
      isOverdetermined: m > n,
      isConsistent: false,
      residuals: [],
      predicted: [],
      squaredResiduals: [],
      residualNorm: null,
      sumSquaredResiduals: null,
      rmsResidual: null,
      maxAbsResidual: null,
      objectiveUnderflow: false,
      hasOverflow: true,
      message: `Numerical overflow in QR solver: ${qr.failureReason || 'non-finite intermediate calculation'}.`
    };
  }

  if (qr.rankDeficient || !qr.x) {
    return {
      status: 'rank-deficient',
      solution: null,
      rank: qr.rank,
      conditionEstimate: qr.conditionEstimate,
      conditionIsEstimate: true,
      equationCount: m,
      unknownCount: n,
      isOverdetermined: m > n,
      isConsistent: false,
      residuals: [],
      predicted: [],
      squaredResiduals: [],
      residualNorm: null,
      sumSquaredResiduals: null,
      rmsResidual: null,
      maxAbsResidual: null,
      objectiveUnderflow: false,
      hasOverflow: false,
      message: `Rank-deficient geometry (rank ${qr.rank} < 2): satellites may be collinear or coincident, so no unique linear solution exists.`
    };
  }

  const unscaledX = rhsDownShift !== 0 ? scaleByPowerOfTwo(qr.x[0], rhsDownShift) : qr.x[0];
  const unscaledY = rhsDownShift !== 0 ? scaleByPowerOfTwo(qr.x[1], rhsDownShift) : qr.x[1];

  if (!Number.isFinite(unscaledX) || !Number.isFinite(unscaledY)) {
    return {
      status: 'numerical-overflow',
      solution: null,
      rank: qr.rank,
      conditionEstimate: qr.conditionEstimate,
      conditionIsEstimate: true,
      equationCount: m,
      unknownCount: n,
      isOverdetermined: m > n,
      isConsistent: false,
      residuals: [],
      predicted: [],
      squaredResiduals: [],
      residualNorm: null,
      sumSquaredResiduals: null,
      rmsResidual: null,
      maxAbsResidual: null,
      objectiveUnderflow: false,
      hasOverflow: true,
      message: 'Numerical overflow: computed least-squares solution exceeds finite float64 range.'
    };
  }

  let localSolution = { x: unscaledX, y: unscaledY };
  let residualStats = evaluateLinearResiduals(A, b, localSolution);
  let solution = { x: origin.x + localSolution.x, y: origin.y + localSolution.y };

  // When RHS down-scaling was required (MATH-004), a 1-ULP Householder rounding error
  // on an exactly consistent system near 1e308 can produce a tiny residual (~1e292) whose
  // square overflows float64. Perform one step of scaled iterative refinement to recover
  // the exact solution when it is genuinely consistent and finite; genuinely inconsistent
  // systems whose true objective overflows still remain numerical-overflow.
  if (rhsDownShift !== 0 && residualStats.hasOverflow) {
    const resScaled = [];
    let finiteScaledRes = true;
    for (let i = 0; i < m; i++) {
      const predScaled = qrA[i][0] * qr.x[0] + qrA[i][1] * qr.x[1];
      const rScaled = qrB[i] - predScaled;
      if (!Number.isFinite(predScaled) || !Number.isFinite(rScaled)) {
        finiteScaledRes = false;
        break;
      }
      resScaled.push(rScaled);
    }
    if (finiteScaledRes) {
      const corrQr = computeHouseholderQR(qrA, resScaled, rankTol);
      if (!corrQr.numericalFailure && !corrQr.rankDeficient && corrQr.x) {
        const refX = scaleByPowerOfTwo(qr.x[0] + corrQr.x[0], rhsDownShift);
        const refY = scaleByPowerOfTwo(qr.x[1] + corrQr.x[1], rhsDownShift);
        if (Number.isFinite(refX) && Number.isFinite(refY)) {
          const refinedLocal = { x: refX, y: refY };
          const refinedResiduals = evaluateLinearResiduals(A, b, refinedLocal);
          if (!refinedResiduals.hasOverflow && refinedResiduals.isFiniteObjective) {
            localSolution = refinedLocal;
            residualStats = refinedResiduals;
            solution = { x: origin.x + localSolution.x, y: origin.y + localSolution.y };
          }
        }
      }
    }
  }

  // When RHS down-scaling could lose precision on smaller nonzero components (MATH-004B),
  // compute the unscaled residual b - A*x_1. If the large components are already resolved
  // (max|r| <= 2^500), solve A*d ≈ r using MATH-002-safe scaling to recover the small
  // components accurately; otherwise refuse to silently return an inaccurate solved result.
  if (lostRhsPrecision) {
    let recovered = false;
    const unscaledCorr = [];
    let maxAbsCorr = 0;
    let corrFinite = true;
    for (let i = 0; i < m; i++) {
      const pred = A[i][0] * localSolution.x + A[i][1] * localSolution.y;
      const ri = b[i] - pred;
      if (!Number.isFinite(pred) || !Number.isFinite(ri)) {
        corrFinite = false;
        break;
      }
      unscaledCorr.push(ri);
      const absR = Math.abs(ri);
      if (absR > maxAbsCorr) maxAbsCorr = absR;
    }

    if (corrFinite && maxAbsCorr === 0) {
      recovered = true;
    } else if (corrFinite && maxAbsCorr <= LARGE_RHS_SAFE_MAX) {
      const corrScaleExp = computeCommonScaleExponent(A, unscaledCorr);
      const corrA =
        corrScaleExp !== 0
          ? A.map((row) => [scaleByPowerOfTwo(row[0], corrScaleExp), scaleByPowerOfTwo(row[1], corrScaleExp)])
          : A;
      const corrB =
        corrScaleExp !== 0
          ? unscaledCorr.map((val) => scaleByPowerOfTwo(val, corrScaleExp))
          : unscaledCorr;
      const corrQr = computeHouseholderQR(corrA, corrB, rankTol);
      if (!corrQr.numericalFailure && !corrQr.rankDeficient && corrQr.x) {
        const refX = localSolution.x + corrQr.x[0];
        const refY = localSolution.y + corrQr.x[1];
        if (Number.isFinite(refX) && Number.isFinite(refY)) {
          const refinedLocal = { x: refX, y: refY };
          const refinedResiduals = evaluateLinearResiduals(A, b, refinedLocal);
          if (!refinedResiduals.hasOverflow && refinedResiduals.isFiniteObjective) {
            localSolution = refinedLocal;
            residualStats = refinedResiduals;
            solution = { x: origin.x + localSolution.x, y: origin.y + localSolution.y };
            recovered = true;
          }
        }
      }
    }

    if (!recovered) {
      return {
        status: 'numerical-overflow',
        solution: null,
        rank: qr.rank,
        conditionEstimate: qr.conditionEstimate,
        conditionIsEstimate: true,
        equationCount: m,
        unknownCount: n,
        isOverdetermined: m > n,
        isConsistent: false,
        residuals: residualStats.residuals,
        predicted: residualStats.predicted,
        squaredResiduals: residualStats.squaredResiduals,
        residualNorm: residualStats.residualNorm,
        sumSquaredResiduals: residualStats.sumSquaredResiduals,
        rmsResidual: residualStats.rmsResidual,
        maxAbsResidual: residualStats.maxAbsResidual,
        objectiveUnderflow: false,
        hasOverflow: true,
        message: 'Numerical range failure: mixed-magnitude RHS lost precision during overflow-safe scaling and could not be recovered.'
      };
    }
  }

  if (!Number.isFinite(solution.x) || !Number.isFinite(solution.y)) {
    return {
      status: 'numerical-overflow',
      solution: null,
      localSolution,
      origin,
      rank: qr.rank,
      conditionEstimate: qr.conditionEstimate,
      conditionIsEstimate: true,
      equationCount: m,
      unknownCount: n,
      isOverdetermined: m > n,
      isConsistent: false,
      residuals: residualStats.residuals,
      predicted: residualStats.predicted,
      squaredResiduals: residualStats.squaredResiduals,
      residualNorm: residualStats.residualNorm,
      sumSquaredResiduals: residualStats.sumSquaredResiduals,
      rmsResidual: residualStats.rmsResidual,
      maxAbsResidual: residualStats.maxAbsResidual,
      objectiveUnderflow: false,
      hasOverflow: true,
      message: 'Numerical overflow: reconstructed absolute receiver coordinate exceeds finite float64 range.'
    };
  }

  if (residualStats.hasOverflow || !residualStats.isFiniteObjective) {
    return {
      status: 'numerical-overflow',
      solution: null,
      localSolution,
      origin,
      rank: qr.rank,
      conditionEstimate: qr.conditionEstimate,
      conditionIsEstimate: true,
      equationCount: m,
      unknownCount: n,
      isOverdetermined: m > n,
      isConsistent: false,
      residuals: residualStats.residuals,
      predicted: residualStats.predicted,
      squaredResiduals: residualStats.squaredResiduals,
      residualNorm: residualStats.residualNorm,
      sumSquaredResiduals: residualStats.sumSquaredResiduals,
      rmsResidual: residualStats.rmsResidual,
      maxAbsResidual: residualStats.maxAbsResidual,
      objectiveUnderflow: false,
      hasOverflow: true,
      message: 'Numerical overflow: residual or sum-of-squares objective exceeds finite IEEE-754 float64 range (cannot report as solved).'
    };
  }

  let maxAbsPredicted = 0;
  let maxAbsB = 0;
  let maxAbsConsistencyResidual = residualStats.maxAbsResidual;
  if (scaleExponent !== 0) {
    const qx = localSolution.x;
    const qy = localSolution.y;
    maxAbsConsistencyResidual = 0;
    for (let i = 0; i < qrA.length; i++) {
      const predScaled = qrA[i][0] * qx + qrA[i][1] * qy;
      const absPred = Math.abs(predScaled);
      if (absPred > maxAbsPredicted) maxAbsPredicted = absPred;
      const absB = Math.abs(qrB[i]);
      if (absB > maxAbsB) maxAbsB = absB;
      const absRes = Math.abs(predScaled - qrB[i]);
      if (absRes > maxAbsConsistencyResidual) maxAbsConsistencyResidual = absRes;
    }
  } else {
    for (let i = 0; i < residualStats.predicted.length; i++) {
      const absPred = Math.abs(residualStats.predicted[i]);
      if (absPred > maxAbsPredicted) maxAbsPredicted = absPred;
    }
    for (let i = 0; i < b.length; i++) {
      const absB = Math.abs(b[i]);
      if (absB > maxAbsB) maxAbsB = absB;
    }
  }
  const consistencyScale = Math.max(maxAbsPredicted, maxAbsB);
  const isConsistent =
    consistencyScale === 0
      ? maxAbsConsistencyResidual === 0
      : maxAbsConsistencyResidual / consistencyScale <= consistencyTol;
  const isIllConditioned = qr.conditionEstimate > conditionTol;

  if (isIllConditioned) {
    return {
      status: 'ill-conditioned',
      solution: null,
      localSolution,
      origin,
      rank: qr.rank,
      conditionEstimate: qr.conditionEstimate,
      conditionIsEstimate: true,
      equationCount: m,
      unknownCount: n,
      isOverdetermined: m > n,
      isConsistent: false,
      residuals: residualStats.residuals,
      predicted: residualStats.predicted,
      squaredResiduals: residualStats.squaredResiduals,
      residualNorm: residualStats.residualNorm,
      sumSquaredResiduals: residualStats.sumSquaredResiduals,
      rmsResidual: residualStats.rmsResidual,
      maxAbsResidual: residualStats.maxAbsResidual,
      squaredUnderflowCount: residualStats.squaredUnderflowCount,
      objectiveUnderflow: residualStats.objectiveUnderflow,
      hasOverflow: false,
      message: `Ill-conditioned geometry (equilibrated κ proxy ≈ ${qr.conditionEstimate.toExponential(2)}): small distance errors are severely amplified. Solution rejected.`
    };
  }

  return {
    status: 'solved',
    solution,
    localSolution,
    origin,
    rank: qr.rank,
    conditionEstimate: qr.conditionEstimate,
    conditionIsEstimate: true,
    equationCount: m,
    unknownCount: n,
    isOverdetermined: m > n,
    isConsistent,
    ...residualStats,
    point: solution,
    message: m === n
      ? 'Exactly determined system (2 equations, 2 unknowns): unique linear intersection solved via Householder QR.'
      : isConsistent
        ? residualStats.objectiveUnderflow
          ? residualStats.sumSquaredResiduals === 0
            ? `Overdetermined and consistent within tolerance: nonzero residuals remain (||r||₂ = ${residualStats.residualNorm.toExponential(2)}), but ||r||₂² underflowed float64 range.`
            : `Overdetermined and consistent within tolerance: nonzero residuals remain and one or more squared terms underflowed (||r||₂² = ${formatObjectiveSSR(residualStats, 4)}).`
          : 'Overdetermined but consistent system: all equations intersect at one point with zero residuals.'
        : residualStats.objectiveUnderflow && residualStats.sumSquaredResiduals === 0
          ? `Overdetermined and inconsistent system: least-squares minimizes ||AX − b||₂² via Householder QR (objective underflowed float64; ||r||₂ = ${residualStats.residualNorm.toExponential(2)}).`
          : residualStats.objectiveUnderflow
            ? `Overdetermined and inconsistent system: least-squares minimizes ||AX − b||₂² = ${formatObjectiveSSR(residualStats, 4)} via Householder QR.`
            : `Overdetermined and inconsistent system: least-squares minimizes ||AX − b||₂² = ${residualStats.sumSquaredResiduals.toFixed(4)} via Householder QR.`
  };
}

/**
 * Computes the complete Step 9.1–9.5 analysis bundle for a satellite configuration.
 * Keeps ground-truth receiver strictly separate from the solver calls.
 */
export function analyzeStep9LinearLS(satellites, actualReceiver, errors = [], options = {}) {
  const measurement = buildMeasurementSet(satellites, actualReceiver, errors);

  if (measurement.hasInvalidDistance) {
    return {
      valid: false,
      measurement,
      system3: null,
      subtractionEstimate: null,
      subtractionError: null,
      systemFull: null,
      leastSquares: null,
      leastSquaresError: null,
      subtractionResidualsOnFull: null,
      message: measurement.invalidMessage
    };
  }

  // First 3 satellites (2 subtracted equations) -> PDF Steps 9.1–9.2
  const sats3 = measurement.satellites.slice(0, Math.min(3, measurement.satellites.length));
  const dists3 = measurement.measuredDistances.slice(0, sats3.length);
  const system3 = sats3.length >= 2 ? buildSubtractedLinearSystem(sats3, dists3) : null;
  const subtractionEstimate = system3
    ? solveLinearLeastSquares(system3.A, system3.b, { ...options, origin: system3.referenceSatellite })
    : null;
  const subtractionError =
    subtractionEstimate && subtractionEstimate.solution
      ? computePositionError(measurement.actualReceiver, subtractionEstimate.solution)
      : null;

  // All active satellites (e.g. 4 satellites -> 3 equations) -> PDF Steps 9.3–9.5
  const systemFull =
    measurement.satellites.length >= 2
      ? buildSubtractedLinearSystem(measurement.satellites, measurement.measuredDistances)
      : null;
  const leastSquares = systemFull
    ? solveLinearLeastSquares(systemFull.A, systemFull.b, { ...options, origin: systemFull.referenceSatellite })
    : null;
  const leastSquaresError =
    leastSquares && leastSquares.solution
      ? computePositionError(measurement.actualReceiver, leastSquares.solution)
      : null;

  // Compare how well the 3-sat subtraction estimate satisfies the FULL overdetermined system
  // Evaluate in the local frame to avoid round-trip cancellation at large translations.
  const subtractionResidualsOnFull =
    systemFull && subtractionEstimate && subtractionEstimate.localSolution
      ? evaluateLinearResiduals(systemFull.A, systemFull.b, subtractionEstimate.localSolution)
      : null;

  return {
    valid: true,
    measurement,
    system3,
    subtractionEstimate,
    subtractionError,
    systemFull,
    leastSquares,
    leastSquaresError,
    subtractionResidualsOnFull,
    message: leastSquares ? leastSquares.message : 'Add at least 3 satellites to estimate receiver position.'
  };
}

/**
 * Multiplies a rectangular numeric matrix M (rows x cols) by a vector v (cols).
 * Throws RangeError on malformed shapes or non-finite inputs; flags overflow.
 */
export function multiplyMatrixVector(matrix, vector) {
  if (!Array.isArray(matrix) || matrix.length === 0) {
    throw new RangeError('matrix must be a non-empty array of rows');
  }
  const rows = matrix.length;
  if (!Array.isArray(matrix[0]) || matrix[0].length === 0) {
    throw new RangeError('matrix rows must be non-empty arrays');
  }
  const cols = matrix[0].length;
  if (!Array.isArray(vector) || vector.length !== cols) {
    throw new RangeError(`vector length (${vector?.length}) must match matrix column count (${cols})`);
  }
  for (let j = 0; j < cols; j++) {
    assertFiniteNumber(vector[j], `vector[${j}]`);
  }

  const result = [];
  let hasOverflow = false;
  for (let i = 0; i < rows; i++) {
    if (!Array.isArray(matrix[i]) || matrix[i].length !== cols) {
      throw new RangeError(`matrix row ${i} length mismatch`);
    }
    let sum = 0;
    for (let j = 0; j < cols; j++) {
      const entry = assertFiniteNumber(matrix[i][j], `matrix[${i}][${j}]`);
      const prod = entry * vector[j];
      sum += prod;
      if (!Number.isFinite(prod) || !Number.isFinite(sum)) {
        hasOverflow = true;
      }
    }
    result.push(sum);
  }

  return { values: result, hasOverflow };
}

/**
 * Computes educational normal-equation matrices (A^T, A^T A, A^T b) for display
 * and step-by-step derivation (PDF Section 9.6).
 *
 * NOTE: Never used as the numerical solver. Actual least-squares solutions always
 * use equilibrated, column-pivoted Householder QR in solveLinearLeastSquares().
 */
export function computeNormalEquationsSummary(A, b) {
  if (!Array.isArray(A) || A.length === 0) {
    throw new RangeError('Matrix A must be a non-empty array');
  }
  const m = A.length;
  const n = 2;
  if (!Array.isArray(b) || b.length !== m) {
    throw new RangeError('Vector b length must match number of rows in A');
  }

  for (let i = 0; i < m; i++) {
    if (!Array.isArray(A[i]) || A[i].length !== n) {
      throw new RangeError(`Matrix A row ${i} must have length ${n}`);
    }
    assertFiniteNumber(A[i][0], `A[${i}][0]`);
    assertFiniteNumber(A[i][1], `A[${i}][1]`);
    assertFiniteNumber(b[i], `b[${i}]`);
  }

  const transpose = [
    A.map((row) => row[0]),
    A.map((row) => row[1])
  ];

  const AtA = [
    [0, 0],
    [0, 0]
  ];
  const Atb = [0, 0];
  let hasOverflow = false;

  for (let i = 0; i < m; i++) {
    const a0 = A[i][0];
    const a1 = A[i][1];
    const bi = b[i];

    const p00 = a0 * a0;
    const p01 = a0 * a1;
    const p11 = a1 * a1;
    const pb0 = a0 * bi;
    const pb1 = a1 * bi;

    AtA[0][0] += p00;
    AtA[0][1] += p01;
    AtA[1][0] += p01;
    AtA[1][1] += p11;
    Atb[0] += pb0;
    Atb[1] += pb1;

    if (
      !Number.isFinite(p00) ||
      !Number.isFinite(p01) ||
      !Number.isFinite(p11) ||
      !Number.isFinite(pb0) ||
      !Number.isFinite(pb1) ||
      !Number.isFinite(AtA[0][0]) ||
      !Number.isFinite(AtA[0][1]) ||
      !Number.isFinite(AtA[1][1]) ||
      !Number.isFinite(Atb[0]) ||
      !Number.isFinite(Atb[1])
    ) {
      hasOverflow = true;
    }
  }

  const detAtA = AtA[0][0] * AtA[1][1] - AtA[0][1] * AtA[1][0];
  if (!Number.isFinite(detAtA)) {
    hasOverflow = true;
  }

  return {
    rows: m,
    cols: n,
    transpose,
    AtA,
    Atb,
    detAtA: hasOverflow ? null : detAtA,
    hasOverflow
  };
}

/**
 * Computes the Moore-Penrose pseudoinverse A^+ (2 x m) for a full-column-rank
 * matrix A (m x 2) using the existing equilibrated, column-pivoted Householder QR
 * solver (computeHouseholderQR) applied to each standard basis vector e_j.
 *
 * Avoids forming or inverting A^T A numerically, stays strictly consistent with
 * solveLinearLeastSquares(A, b), and explicitly rejects underdetermined,
 * rank-deficient, ill-conditioned, and overflowed systems.
 *
 * Note on repeated factorization (trade-off): For m <= 11 (MAX_MULTI_SATELLITES - 1)
 * and n = 2, calling computeHouseholderQR once per basis vector e_j performs m tiny
 * factorizations (sub-millisecond total) while keeping computeHouseholderQR in
 * leastSquares.js untouched as the single, verified numerical authority.
 */
export function computePseudoinverseQR(A, options = {}) {
  if (options !== undefined && options !== null && typeof options !== 'object') {
    throw new RangeError('options must be an object');
  }
  const opts = options || {};
  const rankTol =
    opts.rankTol === undefined ? 1e-10 : validatePositiveTolerance(opts.rankTol, 'options.rankTol');
  const conditionTol =
    opts.conditionTol === undefined ? 1e6 : validateConditionTolerance(opts.conditionTol, 'options.conditionTol');

  if (!Array.isArray(A) || A.length === 0) {
    throw new RangeError('Matrix A must be a non-empty array');
  }
  const m = A.length;
  const n = 2;
  for (let i = 0; i < m; i++) {
    if (!Array.isArray(A[i]) || A[i].length !== n) {
      throw new RangeError(`Matrix A row ${i} must have length ${n}`);
    }
    assertFiniteNumber(A[i][0], `A[${i}][0]`);
    assertFiniteNumber(A[i][1], `A[${i}][1]`);
  }

  if (m < n) {
    return {
      status: 'underdetermined',
      matrix: null,
      rows: n,
      cols: m,
      inputRows: m,
      inputCols: n,
      rank: m === 1 && (A[0][0] !== 0 || A[0][1] !== 0) ? 1 : 0,
      conditionEstimate: Infinity,
      conditionIsEstimate: true,
      hasOverflow: false,
      message: `Full-column-rank pseudoinverse (AᵀA)⁻¹Aᵀ requires at least 2 rows (got ${m}).`
    };
  }

  const row0 = [];
  const row1 = [];
  let rank = 0;
  let conditionEstimate = Infinity;

  for (let col = 0; col < m; col++) {
    const ej = Array.from({ length: m }, (_, i) => (i === col ? 1 : 0));
    const qr = computeHouseholderQR(A, ej, rankTol);

    if (col === 0) {
      rank = qr.rank;
      conditionEstimate = qr.conditionEstimate;
    }

    if (qr.numericalFailure) {
      return {
        status: 'numerical-overflow',
        matrix: null,
        rows: n,
        cols: m,
        inputRows: m,
        inputCols: n,
        rank: qr.rank,
        conditionEstimate: qr.conditionEstimate,
        conditionIsEstimate: true,
        hasOverflow: true,
        message: `Numerical overflow computing pseudoinverse: ${qr.failureReason || 'non-finite intermediate value'}.`
      };
    }

    if (qr.rankDeficient || !qr.x) {
      return {
        status: 'rank-deficient',
        matrix: null,
        rows: n,
        cols: m,
        inputRows: m,
        inputCols: n,
        rank: qr.rank,
        conditionEstimate: qr.conditionEstimate,
        conditionIsEstimate: true,
        hasOverflow: false,
        message: `Matrix A is rank-deficient (rank ${qr.rank} < 2); full-column-rank pseudoinverse (AᵀA)⁻¹Aᵀ does not exist.`
      };
    }

    if (!Number.isFinite(qr.x[0]) || !Number.isFinite(qr.x[1])) {
      return {
        status: 'numerical-overflow',
        matrix: null,
        rows: n,
        cols: m,
        inputRows: m,
        inputCols: n,
        rank: qr.rank,
        conditionEstimate: qr.conditionEstimate,
        conditionIsEstimate: true,
        hasOverflow: true,
        message: 'Numerical overflow: pseudoinverse entry exceeds finite float64 range.'
      };
    }

    row0.push(qr.x[0]);
    row1.push(qr.x[1]);
  }

  if (conditionEstimate > conditionTol) {
    return {
      status: 'ill-conditioned',
      matrix: null,
      rows: n,
      cols: m,
      inputRows: m,
      inputCols: n,
      rank,
      conditionEstimate,
      conditionIsEstimate: true,
      hasOverflow: false,
      message: `Matrix A is ill-conditioned (equilibrated κ proxy ≈ ${conditionEstimate.toExponential(2)}); pseudoinverse rejected as numerically unstable.`
    };
  }

  return {
    status: 'solved',
    matrix: [row0, row1],
    rows: n,
    cols: m,
    inputRows: m,
    inputCols: n,
    rank,
    conditionEstimate,
    conditionIsEstimate: true,
    hasOverflow: false,
    message: `Full-column-rank Moore–Penrose pseudoinverse A⁺ (${n}×${m}) computed via Householder QR.`
  };
}

/**
 * Builds the structured comparison between the 3-satellite subtraction estimate
 * and the N-satellite (default 4-satellite) least-squares estimate using an
 * existing analyzeStep9LinearLS() result (zero duplicate solving).
 */
export function computePositionComparison(analysis) {
  if (!analysis || !analysis.valid) {
    return null;
  }
  const actual = analysis.measurement.actualReceiver;
  const subSol = analysis.subtractionEstimate?.solution || null;
  const subErr = analysis.subtractionError?.magnitude ?? null;
  const lsSol = analysis.leastSquares?.solution || null;
  const lsErr = analysis.leastSquaresError?.magnitude ?? null;
  const nSats = analysis.measurement.satellites.length;

  const errorDelta =
    subErr !== null && lsErr !== null ? subErr - lsErr : null;

  return {
    actual,
    satelliteCount: nSats,
    threeSatellite: {
      label: 'Three satellites',
      estimated: subSol,
      error: subErr,
      status: analysis.subtractionEstimate?.status || 'unavailable',
      approach: 'Matrix inverse',
      numericalMethod: 'Householder QR'
    },
    multiSatellite: {
      label: nSats === 4 ? 'Four satellites' : `${nSats} satellites`,
      estimated: lsSol,
      error: lsErr,
      status: analysis.leastSquares?.status || 'unavailable',
      approach: 'Pseudoinverse',
      numericalMethod: 'Householder QR'
    },
    improved: errorDelta !== null && errorDelta > 1e-12,
    errorDelta
  };
}

/**
 * Checks whether the current active configuration is the EXACT unshifted PDF
 * Step 9 default example (absolute satellite coordinates, receiver, errors,
 * and resulting relative system A, b) — NOT a translated copy.
 */
export function isPdfDefaultExample(system, satellites, actualReceiver, errors) {
  if (!system || system.A.length !== 3) return false;
  if (!Array.isArray(satellites) || satellites.length !== 4) return false;
  if (!actualReceiver || !Array.isArray(errors) || errors.length !== 4) return false;

  const eps = 1e-9;
  const defSats = LINEAR_LS_DEFAULTS.satellites;
  const defRec = LINEAR_LS_DEFAULTS.receiver;
  const defErrs = LINEAR_LS_DEFAULTS.errors;

  const satsMatch = defSats.every(
    (s, i) =>
      Math.abs((satellites[i]?.x ?? NaN) - s.x) < eps &&
      Math.abs((satellites[i]?.y ?? NaN) - s.y) < eps
  );
  if (!satsMatch) return false;

  if (
    Math.abs(actualReceiver.x - defRec.x) >= eps ||
    Math.abs(actualReceiver.y - defRec.y) >= eps
  ) {
    return false;
  }

  const errsMatch = defErrs.every((e, i) => Math.abs((errors[i] ?? NaN) - e) < eps);
  if (!errsMatch) return false;

  const targetA = [
    [12, 0],
    [0, 16],
    [12, 16]
  ];
  const targetB = [36, 58.75, 100];
  return system.A.every(
    (row, i) =>
      Math.abs(row[0] - targetA[i][0]) < eps &&
      Math.abs(row[1] - targetA[i][1]) < eps &&
      Math.abs(system.b[i] - targetB[i]) < eps
  );
}

/**
 * Validates a user-entered coordinate string for the multi-satellite lab
 * without silently clamping out-of-range values.
 */
export function validateMultiSatCoord(rawValue, min = -4, max = 12) {
  if (rawValue === '' || rawValue === null || rawValue === undefined) {
    return { valid: false, value: null, message: `Enter a number between ${min} and ${max}.` };
  }
  const str = String(rawValue).trim();
  if (str === '') {
    return { valid: false, value: null, message: `Enter a number between ${min} and ${max}.` };
  }
  const num = Number(str);
  if (!Number.isFinite(num)) {
    return { valid: false, value: null, message: 'Coordinate must be a finite number.' };
  }
  if (num < min || num > max) {
    return { valid: false, value: null, message: `Value must be between ${min} and ${max} (entered ${num}).` };
  }
  return { valid: true, value: num, message: null };
}
