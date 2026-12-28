/**
 * GPSLens — Linearized Subtraction & Overdetermined Least Squares (Website Step 9 / PDF Step 9.1–9.5)
 *
 * Pure mathematical module implementing the 2D PDF Step 9 progression:
 *  - 9.1 Introduce independent measurement errors d_i' = d_i + eps_i
 *  - 9.2 Subtract reference range equation S1 from S2, S3 -> 2x2 linear estimate
 *  - 9.3 Add S4 -> 3x2 overdetermined system AX = b (consistent vs inconsistent)
 *  - 9.4 Residuals r = AX - b (explicitly distinct from measurement errors eps_i)
 *  - 9.5 Linear least squares X* = argmin ||AX - b||_2^2 via equilibrated column-pivoted
 *        Householder QR (reusing computeHouseholderQR from leastSquares.js)
 *
 * Ground-truth receiver P is used ONLY to synthesize baseline ranges and measure
 * synthetic positioning error; it is never passed into any solver.
 */

import { assertFiniteNumber, normalizeVector2D, calculateEuclideanDistance } from './positionVectors.js';
import { computeHouseholderQR } from './leastSquares.js';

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
    label: 'PDF Example (S3 +0.5)',
    description: 'd1′ = 5, d2′ = 5, d3′ = 5.5, d4′ = 5 — exact PDF Step 9.1–9.5 walkthrough.',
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
  const rmsResidual = Math.sqrt(sumSquaredResiduals / A.length);
  if (!Number.isFinite(residualNorm) || !Number.isFinite(rmsResidual)) {
    hasOverflow = true;
  }

  return {
    point: pt,
    predicted,
    residuals,
    squaredResiduals,
    residualNorm,
    sumSquaredResiduals,
    rmsResidual,
    maxAbsResidual,
    isFiniteObjective: !hasOverflow,
    hasOverflow
  };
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
 *  - consistencyTol >= 0 (finite, default 1e-9)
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
      hasOverflow: false,
      message: `Underdetermined system: ${m} linear equation${m === 1 ? '' : 's'} for 2 unknowns. At least 3 satellites (2 equations) are required.`
    };
  }

  const qr = computeHouseholderQR(A, b, rankTol);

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
      hasOverflow: false,
      message: `Rank-deficient geometry (rank ${qr.rank} < 2): satellites may be collinear or coincident, so no unique linear solution exists.`
    };
  }

  if (!Number.isFinite(qr.x[0]) || !Number.isFinite(qr.x[1])) {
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
      hasOverflow: true,
      message: 'Numerical overflow: computed least-squares solution exceeds finite float64 range.'
    };
  }

  const localSolution = { x: qr.x[0], y: qr.x[1] };
  const residualStats = evaluateLinearResiduals(A, b, localSolution);
  const solution = { x: origin.x + localSolution.x, y: origin.y + localSolution.y };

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
      hasOverflow: true,
      message: 'Numerical overflow: residual or sum-of-squares objective exceeds finite IEEE-754 float64 range (cannot report as solved).'
    };
  }

  const scale = Math.max(1, ...b.map((v) => Math.abs(v)));
  const isConsistent = residualStats.maxAbsResidual <= consistencyTol * scale;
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
        ? 'Overdetermined but consistent system: all equations intersect at one point with zero residuals.'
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
