/**
 * GPSLens — Measurement Errors & Least-Squares Approximation (Website Step 8 / PDF Step 9)
 *
 * Pure mathematical module for:
 *  - Noisy pseudorange generation: rho_i = ||r - s_i||_2 + b + eps_i
 *  - Residual evaluation: e_i(r, b) = ||r - s_i||_2 + b - rho_i
 *  - Analytical Jacobian construction J (m x 4 for 3D pseudorange, m x 2 for 2D ranges)
 *  - Householder QR least-squares solver (avoids forming/inverting J^T J numerically)
 *  - Iterative Gauss-Newton nonlinear least squares with backtracking line search
 *  - Rank, conditioning, and convergence diagnostics
 *
 * Note: clock bias b = c * delta_t is expressed in metres, distinct from delta_t in seconds/us.
 */

import { clockBiasDistanceMeters, clockBiasUsFromDistance } from './clockBias.js';
import { calculateEuclideanDistance3D, normalizeVector3D, areSatellitesNonCoplanar } from './positioning3D.js';
import { assertFiniteNumber } from './positionVectors.js';

export const DEFAULT_LS_2D_SATELLITES = [
  { x: 0, y: 0, label: 'S1' },
  { x: 6, y: 0, label: 'S2' },
  { x: 0, y: 8, label: 'S3' },
  { x: 7, y: 7, label: 'S4' }
];

export const DEFAULT_LS_2D_RECEIVER = { x: 3, y: 4 };

export const DEFAULT_LS_2D_PRESETS = [
  {
    id: 'ideal',
    label: 'Ideal (No Error)',
    description: 'Zero measurement error — all four circles intersect exactly at (3, 4).',
    errors: [0, 0, 0, 0]
  },
  {
    id: 'small-noise',
    label: 'Small Noise',
    description: 'Subtle atmospheric & receiver noise separates the circle intersections slightly.',
    errors: [0.35, -0.25, 0.4, -0.2]
  },
  {
    id: 'multipath',
    label: 'Multipath Outlier (S3)',
    description: 'A large positive reflection delay (+1.6 units) pulls S3 outward from the cluster.',
    errors: [0.1, -0.1, 1.6, 0.05]
  },
  {
    id: 'high-noise',
    label: 'High Noise',
    description: 'Strong inconsistent errors where no exact common intersection exists.',
    errors: [0.85, -0.7, 0.95, -0.65]
  }
];

export const DEFAULT_LS_SATELLITES = [
  { x: 15000, y: 0, z: 12000, label: 'S1' },
  { x: -14000, y: 8000, z: 11000, label: 'S2' },
  { x: 2000, y: -15000, z: 10000, label: 'S3' },
  { x: 10000, y: 12000, z: 4000, label: 'S4' },
  { x: -10000, y: -9000, z: 14000, label: 'S5' },
  { x: 0, y: 2000, z: 18500, label: 'S6' }
];

export const DEFAULT_LS_RECEIVER = { x: 1200, y: 800, z: 300 };
export const DEFAULT_LS_BIAS_US = 2.5;

export const DEFAULT_LS_PRESETS = [
  {
    id: 'ideal',
    label: 'Ideal (Zero Error)',
    description: 'Exact consistent pseudoranges with zero residual at the reference receiver.',
    errorsMeters: [0, 0, 0, 0, 0, 0]
  },
  {
    id: 'atmospheric',
    label: 'Atmospheric Delays',
    description: 'Simulated ionospheric/tropospheric perturbations across all 6 satellites.',
    errorsMeters: [12, -8, 15, -6, 9, -11]
  },
  {
    id: 'multipath',
    label: 'Multipath Spike (S3)',
    description: 'Strong reflection delay (+85 m) on S3 with minor noise on other satellites.',
    errorsMeters: [4, -3, 85, 5, -4, 2]
  },
  {
    id: 'heavy-noise',
    label: 'Heavy Noise',
    description: 'Large simulated measurement noise creating visibly inconsistent pseudoranges.',
    errorsMeters: [45, -38, 62, -51, 33, -29]
  }
];

function validatePositiveFinite(value, name) {
  assertFiniteNumber(value, name);
  if (value <= 0) {
    throw new RangeError(`${name} must be a positive finite number (received ${String(value)})`);
  }
  return value;
}

function validateNonNegativeFinite(value, name) {
  assertFiniteNumber(value, name);
  if (value < 0) {
    throw new RangeError(`${name} must be a non-negative finite number (received ${String(value)})`);
  }
  return value;
}

function normalizeVector2D(v, label) {
  if (!v || typeof v !== 'object') {
    throw new RangeError(`${label} must be an object with numeric x, y`);
  }
  return {
    x: assertFiniteNumber(v.x, `${label}.x`),
    y: assertFiniteNumber(v.y, `${label}.y`),
    ...(v.label ? { label: String(v.label) } : {})
  };
}

/**
 * Generates ideal and perturbed pseudoranges under:
 *   rho_i = ||r - s_i||_2 + c * delta_t + eps_i
 */
export function generateNoisyPseudoranges(satellites, receiver, biasUs = 0, errorsMeters = []) {
  if (!Array.isArray(satellites) || satellites.length === 0) {
    throw new RangeError('satellites must be a non-empty array');
  }
  const sats = satellites.map((s, i) => normalizeVector3D(s, `satellite[${i}]`));
  const rec = normalizeVector3D(receiver, 'receiver');
  assertFiniteNumber(biasUs, 'biasUs');
  const biasMeters = clockBiasDistanceMeters(biasUs);

  const ideal = [];
  const measured = [];
  const appliedErrors = [];

  for (let i = 0; i < sats.length; i++) {
    const err = errorsMeters[i] === undefined ? 0 : assertFiniteNumber(errorsMeters[i], `errorsMeters[${i}]`);
    const trueRange = calculateEuclideanDistance3D(rec, sats[i]);
    const idealRho = trueRange + biasMeters;
    ideal.push(idealRho);
    measured.push(idealRho + err);
    appliedErrors.push(err);
  }

  return {
    biasMeters,
    biasUs,
    ideal,
    measured,
    errorsMeters: appliedErrors
  };
}

/**
 * Evaluates residuals for the nonlinear 3D pseudorange model:
 *   e_i(r, b) = ||r - s_i||_2 + b - rho_i
 */
export function evaluatePseudorangeResiduals(satellites, pseudoranges, receiver, biasMeters = 0) {
  if (!Array.isArray(satellites) || satellites.length === 0) {
    throw new RangeError('satellites must be a non-empty array');
  }
  if (!Array.isArray(pseudoranges) || pseudoranges.length !== satellites.length) {
    throw new RangeError('pseudoranges length must match satellites length');
  }
  const sats = satellites.map((s, i) => normalizeVector3D(s, `satellite[${i}]`));
  const rhos = pseudoranges.map((rho, i) => assertFiniteNumber(rho, `pseudorange[${i}]`));
  const rec = normalizeVector3D(receiver, 'receiver');
  assertFiniteNumber(biasMeters, 'biasMeters');

  const predicted = [];
  const residuals = [];
  const squaredResiduals = [];
  let sumSquaredResiduals = 0;
  let maxAbsResidual = 0;

  for (let i = 0; i < sats.length; i++) {
    const d = calculateEuclideanDistance3D(rec, sats[i]);
    const pred = d + biasMeters;
    const e = pred - rhos[i];
    const e2 = e * e;
    predicted.push(pred);
    residuals.push(e);
    squaredResiduals.push(e2);
    sumSquaredResiduals += e2;
    const ae = Math.abs(e);
    if (ae > maxAbsResidual) maxAbsResidual = ae;
  }

  return {
    predicted,
    residuals,
    squaredResiduals,
    sumSquaredResiduals,
    rmsResidual: Math.sqrt(sumSquaredResiduals / sats.length),
    maxAbsResidual
  };
}

/**
 * Constructs the m x 4 analytical Jacobian J of the residual vector e(r, b):
 *   J[i] = [ (x - x_i) / d_i, (y - y_i) / d_i, (z - z_i) / d_i, 1 ]
 */
export function buildPseudorangeJacobian(satellites, receiver) {
  if (!Array.isArray(satellites) || satellites.length === 0) {
    throw new RangeError('satellites must be a non-empty array');
  }
  const rec = normalizeVector3D(receiver, 'receiver');
  const jacobian = [];
  let minDistance = Infinity;

  for (let i = 0; i < satellites.length; i++) {
    const s = normalizeVector3D(satellites[i], `satellite[${i}]`);
    const dx = rec.x - s.x;
    const dy = rec.y - s.y;
    const dz = rec.z - s.z;
    const d = Math.hypot(dx, dy, dz);
    if (!Number.isFinite(d)) {
      throw new RangeError(`Non-finite distance to satellite[${i}]`);
    }
    if (d < minDistance) minDistance = d;
    if (d === 0) {
      return { jacobian: null, minDistance: 0, singular: true };
    }
    jacobian.push([dx / d, dy / d, dz / d, 1]);
  }

  return { jacobian, minDistance, singular: false };
}

/**
 * Computes the Euclidean norm ||v||_2 using the scaled sum-of-squares (scale/ssq)
 * algorithm to prevent avoidable intermediate overflow (large values near 1e155..1e307)
 * and underflow (tiny values near 1e-155..1e-307).
 * Unavoidable limitation: if the true mathematical norm exceeds Number.MAX_VALUE (~1.797e308),
 * IEEE-754 float64 returns Infinity (handled explicitly by callers).
 */
function stableNorm(values) {
  let scale = 0;
  let ssq = 1;
  for (let i = 0; i < values.length; i++) {
    const val = values[i];
    if (!Number.isFinite(val)) {
      throw new RangeError(`Non-finite entry in norm calculation at index ${i}`);
    }
    const abs = Math.abs(val);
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
 * Computes the Euclidean norm of column `col` over rows [startRow, endRow) using
 * scaled sum-of-squares (scale/ssq) without allocating a temporary vector.
 */
function stableColumnNorm(matrix, col, startRow, endRow) {
  let scale = 0;
  let ssq = 1;
  for (let i = startRow; i < endRow; i++) {
    const val = matrix[i][col];
    if (!Number.isFinite(val)) {
      throw new RangeError(`Non-finite entry in matrix at (${i}, ${col})`);
    }
    const abs = Math.abs(val);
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
 * Solves min_x ||A x - rhs||_2 using equilibrated, column-pivoted Householder QR
 * (A * D^-1 * P = Q * R) without forming A^T A.
 *
 * Key numerical properties:
 *  - Validates matrix shape, finiteness, and RHS length/finiteness before any early return.
 *  - Uses scaled sum-of-squares norms for column equilibration, pivot selection, and
 *    Householder reflectors to avoid avoidable intermediate overflow/underflow.
 *  - Column equilibration (dividing each nonzero column by its L2 norm) ensures
 *    pure unit-scaling differences across columns do not trigger false rank loss.
 *  - Column pivoting orders remaining column norms monotonically, giving a much
 *    more reliable numerical rank decision than unpivoted diagonal ratios.
 *  - `conditionEstimate` is the equilibrated pivoted-QR diagonal ratio
 *    |R[0][0]| / |R[n-1][n-1]|. It is a fast **estimate / proxy**, NOT a rigorous
 *    SVD singular-value ratio σ_max(A) / σ_min(A).
 */
export function computeHouseholderQR(A, rhs, rankTol = 1e-10) {
  if (!Array.isArray(A) || A.length === 0) {
    throw new RangeError('Matrix A must be a non-empty array of rows');
  }
  const m = A.length;
  if (!Array.isArray(A[0]) || A[0].length === 0) {
    throw new RangeError('Matrix A rows must be non-empty arrays');
  }
  const n = A[0].length;
  for (let i = 0; i < m; i++) {
    if (!Array.isArray(A[i]) || A[i].length !== n) {
      throw new RangeError(`Matrix A must be rectangular (row ${i} length mismatch)`);
    }
    for (let j = 0; j < n; j++) {
      if (!Number.isFinite(A[i][j])) {
        throw new RangeError(`Non-finite entry in matrix A at (${i}, ${j})`);
      }
    }
  }
  if (!Array.isArray(rhs) || rhs.length !== m) {
    throw new RangeError('rhs length must match number of rows in A');
  }
  for (let i = 0; i < m; i++) {
    if (!Number.isFinite(rhs[i])) {
      throw new RangeError(`Non-finite entry in rhs at index ${i}`);
    }
  }

  if (m < n) {
    return {
      x: null,
      rDiag: [],
      rank: 0,
      pivotRatio: 0,
      conditionEstimate: Infinity,
      conditionIsEstimate: true,
      permutation: [],
      rankDeficient: true
    };
  }

  const numericalFailure = (reason, rank = 0, rDiag = [], permutation = []) => ({
    x: null,
    rDiag,
    rank,
    pivotRatio: 0,
    conditionEstimate: Infinity,
    conditionIsEstimate: true,
    permutation,
    rankDeficient: false,
    numericalFailure: true,
    failureReason: reason
  });

  // Equilibrate columns using overflow/underflow-safe scaled L2 norms
  const colNorms = Array.from({ length: n }, (_, j) => stableColumnNorm(A, j, 0, m));
  const R = Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      if (colNorms[j] === 0) return 0;
      if (!Number.isFinite(colNorms[j])) {
        throw new RangeError(`Column ${j} norm overflows Number precision`);
      }
      return A[i][j] / colNorms[j];
    })
  );
  const perm = Array.from({ length: n }, (_, j) => j);
  const qty = rhs.slice();

  for (let k = 0; k < n; k++) {
    // Column pivoting: choose remaining column with largest scaled L2 norm in rows k..m-1
    let pivotCol = k;
    let maxNorm = -1;
    for (let j = k; j < n; j++) {
      const colN = stableColumnNorm(R, j, k, m);
      if (colN > maxNorm) {
        maxNorm = colN;
        pivotCol = j;
      }
    }

    if (pivotCol !== k) {
      for (let i = 0; i < m; i++) {
        const tmp = R[i][k];
        R[i][k] = R[i][pivotCol];
        R[i][pivotCol] = tmp;
      }
      const tmpPerm = perm[k];
      perm[k] = perm[pivotCol];
      perm[pivotCol] = tmpPerm;
    }

    const norm = maxNorm;
    if (!Number.isFinite(norm) || norm === 0) continue;

    const sign = R[k][k] >= 0 ? 1 : -1;
    const alpha = -sign * norm;
    const v = Array.from({ length: m - k }, () => 0);
    v[0] = R[k][k] - alpha;
    for (let i = k + 1; i < m; i++) {
      v[i - k] = R[i][k];
    }

    const vNorm = stableNorm(v);
    if (!Number.isFinite(vNorm) || vNorm === 0) continue;
    // Normalize Householder vector u = v / ||v||_2 so dot products stay well-scaled
    const u = v.map((val) => val / vNorm);

    // Apply reflector I - 2 u u^T to remaining columns of R
    for (let j = k; j < n; j++) {
      let dot = 0;
      for (let i = 0; i < u.length; i++) {
        dot += u[i] * R[k + i][j];
      }
      const scale = 2 * dot;
      for (let i = 0; i < u.length; i++) {
        R[k + i][j] -= scale * u[i];
      }
    }

    if (R.some((row) => row.some((value) => !Number.isFinite(value)))) {
      return numericalFailure('Non-finite intermediate in Householder matrix transformation', k, [], perm);
    }

    // Apply reflector I - 2 u u^T to qty
    let dotY = 0;
    for (let i = 0; i < u.length; i++) {
      dotY += u[i] * qty[k + i];
    }
    const scaleY = 2 * dotY;
    for (let i = 0; i < u.length; i++) {
      qty[k + i] -= scaleY * u[i];
    }
    if (!Number.isFinite(dotY) || !Number.isFinite(scaleY) || qty.some((value) => !Number.isFinite(value))) {
      return numericalFailure('Right-hand-side overflow during Householder transformation', k + 1, [], perm);
    }
  }

  const rDiag = Array.from({ length: n }, (_, i) => Math.abs(R[i][i]));
  const maxDiag = rDiag[0] ?? 0;
  const minDiag = rDiag[n - 1] ?? 0;
  const zeroOrigCol = colNorms.some((c) => c === 0);

  const thresh = maxDiag * rankTol;
  let rank = 0;
  for (let i = 0; i < n; i++) {
    if (rDiag[i] > thresh && Number.isFinite(rDiag[i])) rank++;
  }
  const pivotRatio = maxDiag > 0 && !zeroOrigCol ? minDiag / maxDiag : 0;
  // Equilibrated pivoted-QR diagonal ratio proxy (NOT exact SVD σ_max / σ_min)
  const conditionEstimate =
    !zeroOrigCol && minDiag > 0 && Number.isFinite(maxDiag / minDiag)
      ? maxDiag / minDiag
      : Infinity;

  if (zeroOrigCol || rank < n || pivotRatio < rankTol) {
    return {
      x: null,
      rDiag,
      rank: zeroOrigCol ? Math.min(rank, colNorms.filter((c) => c > 0).length) : rank,
      pivotRatio,
      conditionEstimate,
      conditionIsEstimate: true,
      permutation: perm,
      rankDeficient: true
    };
  }

  // Back-substitute for pivoted, equilibrated variables y
  const y = Array.from({ length: n }, () => 0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = qty[i];
    for (let j = i + 1; j < n; j++) {
      sum -= R[i][j] * y[j];
    }
    y[i] = sum / R[i][i];
    if (!Number.isFinite(y[i])) {
      return numericalFailure('Non-finite value during QR back-substitution', rank, rDiag, perm);
    }
  }

  // Undo permutation and column equilibration
  const x = Array.from({ length: n }, () => 0);
  for (let i = 0; i < n; i++) {
    const origCol = perm[i];
    x[origCol] = y[i] / colNorms[origCol];
    if (!Number.isFinite(x[origCol])) {
      return numericalFailure('Non-finite value while undoing QR column equilibration', rank, rDiag, perm);
    }
  }

  return {
    x,
    rDiag,
    rank,
    pivotRatio,
    conditionEstimate,
    conditionIsEstimate: true,
    permutation: perm,
    rankDeficient: false
  };
}

/**
 * Computes the infinity norm of the least-squares gradient g = J^T e at the current state
 * to evaluate first-order stationarity independently of line-search step halving.
 */
function computeGradientInfNorm(J, e) {
  const m = J.length;
  const n = J[0].length;
  let maxAbs = 0;
  for (let j = 0; j < n; j++) {
    let g = 0;
    for (let i = 0; i < m; i++) {
      g += J[i][j] * e[i];
    }
    const ag = Math.abs(g);
    if (ag > maxAbs) maxAbs = ag;
  }
  return maxAbs;
}

/**
 * Computes educational normal-equation matrices J^T J and -J^T e for display only.
 * The solver itself always uses Householder QR rather than inverting J^T J.
 */
function buildNormalEquationsDisplay(J, e) {
  const m = J.length;
  const n = J[0].length;
  const JtJ = Array.from({ length: n }, () => Array.from({ length: n }, () => 0));
  const negJtE = Array.from({ length: n }, () => 0);

  for (let r = 0; r < m; r++) {
    for (let i = 0; i < n; i++) {
      negJtE[i] -= J[r][i] * e[r];
      for (let j = 0; j < n; j++) {
        JtJ[i][j] += J[r][i] * J[r][j];
      }
    }
  }

  return { JtJ, negJtE };
}

/**
 * Solves the nonlinear 3D pseudorange least-squares problem:
 *   minimize_{r, b} sum_i (||r - s_i||_2 + b - rho_i)^2
 *
 * Uses iterative Gauss-Newton with Householder QR (solving J Δu ≈ -e,
 * equivalent to Δu = J^+(-e) when J has full column rank 4) and backtracking
 * line search to guarantee objective reduction on each accepted step.
 *
 * Never silently returns a receiver estimate if underdetermined, rank-deficient,
 * ill-conditioned, or non-convergent.
 */
export function solvePseudorangeLeastSquares(satellites, pseudoranges, options = {}) {
  if (options !== null && typeof options !== 'object') {
    throw new RangeError('options must be an object');
  }
  const opts = options || {};
  if (!Array.isArray(satellites) || satellites.length === 0) {
    throw new RangeError('satellites must be a non-empty array');
  }
  if (!Array.isArray(pseudoranges) || pseudoranges.length !== satellites.length) {
    throw new RangeError('pseudoranges length must match satellites length');
  }

  const maxIterations = opts.maxIterations === undefined ? 40 : Math.floor(validatePositiveFinite(opts.maxIterations, 'options.maxIterations'));
  const tol = opts.tol === undefined ? 1e-8 : validatePositiveFinite(opts.tol, 'options.tol');
  const rankTol = opts.rankTol === undefined ? 1e-7 : validatePositiveFinite(opts.rankTol, 'options.rankTol');
  const conditionTol = opts.conditionTol === undefined ? 1e6 : validatePositiveFinite(opts.conditionTol, 'options.conditionTol');
  const consistencyTol = opts.consistencyTol === undefined ? 1e-3 : validateNonNegativeFinite(opts.consistencyTol, 'options.consistencyTol');

  const sats = satellites.map((s, i) => normalizeVector3D(s, `satellite[${i}]`));
  const rhos = pseudoranges.map((rho, i) => assertFiniteNumber(rho, `pseudorange[${i}]`));

  if (sats.length < 4) {
    return {
      status: 'underdetermined',
      converged: false,
      satelliteCount: sats.length,
      degreesOfFreedom: sats.length - 4,
      estimatedReceiver: null,
      estimatedBiasMeters: null,
      estimatedBiasUs: null,
      isConsistent: false,
      residuals: [],
      squaredResiduals: [],
      predicted: [],
      sumSquaredResiduals: null,
      rmsResidual: null,
      maxAbsResidual: null,
      initialObjective: null,
      objectiveReduction: null,
      iterations: 0,
      rank: 0,
      conditionEstimate: Infinity,
      jacobian: null,
      normalEquations: null,
      history: [],
      message: `At least 4 satellites are required to solve 4 unknowns [x, y, z, c·δt]ᵀ (received ${sats.length}).`
    };
  }

  if (!areSatellitesNonCoplanar(sats, 1e-8)) {
    return {
      status: 'rank-deficient',
      converged: false,
      satelliteCount: sats.length,
      degreesOfFreedom: sats.length - 4,
      estimatedReceiver: null,
      estimatedBiasMeters: null,
      estimatedBiasUs: null,
      isConsistent: false,
      residuals: [],
      squaredResiduals: [],
      predicted: [],
      sumSquaredResiduals: null,
      rmsResidual: null,
      maxAbsResidual: null,
      initialObjective: null,
      objectiveReduction: null,
      iterations: 0,
      rank: 3,
      conditionEstimate: Infinity,
      jacobian: null,
      normalEquations: null,
      history: [],
      message: 'Satellites are coplanar (rank-deficient 3D geometry with mirror ambiguity).'
    };
  }

  // Initial guess: caller-supplied or centroid-shifted origin with average implied bias
  const centroid = sats.reduce(
    (acc, s) => ({ x: acc.x + s.x / sats.length, y: acc.y + s.y / sats.length, z: acc.z + s.z / sats.length }),
    { x: 0, y: 0, z: 0 }
  );
  let stateRec = opts.initialReceiver
    ? normalizeVector3D(opts.initialReceiver, 'options.initialReceiver')
    : { x: centroid.x, y: centroid.y, z: 0 };
  let stateBias =
    opts.initialBiasMeters !== undefined
      ? assertFiniteNumber(opts.initialBiasMeters, 'options.initialBiasMeters')
      : rhos.reduce((acc, rho, i) => acc + (rho - calculateEuclideanDistance3D(stateRec, sats[i])), 0) / sats.length;

  const initEval = evaluatePseudorangeResiduals(sats, rhos, stateRec, stateBias);
  const initialObjective = initEval.sumSquaredResiduals;
  let currentEval = initEval;

  const history = [
    {
      iteration: 0,
      objective: initEval.sumSquaredResiduals,
      rmsResidual: initEval.rmsResidual,
      stepNorm: 0,
      conditionEstimate: null,
      rank: null
    }
  ];

  let converged = false;
  let lastRank = 0;
  let lastCond = Infinity;
  let lastJacobian = null;
  let lastNormal = null;
  let iterations = 0;

  for (let iter = 1; iter <= maxIterations; iter++) {
    iterations = iter;
    const jBuild = buildPseudorangeJacobian(sats, stateRec);
    if (jBuild.singular || !jBuild.jacobian) {
      return {
        status: 'rank-deficient',
        converged: false,
        satelliteCount: sats.length,
        degreesOfFreedom: sats.length - 4,
        estimatedReceiver: null,
        estimatedBiasMeters: null,
        estimatedBiasUs: null,
        isConsistent: false,
        residuals: currentEval.residuals,
        squaredResiduals: currentEval.squaredResiduals,
        predicted: currentEval.predicted,
        sumSquaredResiduals: currentEval.sumSquaredResiduals,
        rmsResidual: currentEval.rmsResidual,
        maxAbsResidual: currentEval.maxAbsResidual,
        initialObjective,
        objectiveReduction: initialObjective - currentEval.sumSquaredResiduals,
        iterations: iter,
        rank: 0,
        conditionEstimate: Infinity,
        jacobian: null,
        normalEquations: null,
        history,
        message: 'Receiver iterate coincided with a satellite position, making the Jacobian singular.'
      };
    }

    const J = jBuild.jacobian;
    const negE = currentEval.residuals.map((e) => -e);
    const qr = computeHouseholderQR(J, negE, rankTol);
    lastJacobian = J;
    lastNormal = buildNormalEquationsDisplay(J, currentEval.residuals);
    lastRank = qr.rank;
    lastCond = qr.conditionEstimate;

    if (qr.rankDeficient || !qr.x) {
      return {
        status: 'rank-deficient',
        converged: false,
        satelliteCount: sats.length,
        degreesOfFreedom: sats.length - 4,
        estimatedReceiver: null,
        estimatedBiasMeters: null,
        estimatedBiasUs: null,
        isConsistent: false,
        residuals: currentEval.residuals,
        squaredResiduals: currentEval.squaredResiduals,
        predicted: currentEval.predicted,
        sumSquaredResiduals: currentEval.sumSquaredResiduals,
        rmsResidual: currentEval.rmsResidual,
        maxAbsResidual: currentEval.maxAbsResidual,
        initialObjective,
        objectiveReduction: initialObjective - currentEval.sumSquaredResiduals,
        iterations: iter,
        rank: qr.rank,
        conditionEstimate: qr.conditionEstimate,
        jacobian: J,
        normalEquations: lastNormal,
        history,
        message: `Jacobian is rank-deficient (rank ${qr.rank} < 4). Satellites may be coplanar or linearly dependent.`
      };
    }

    if (qr.conditionEstimate > conditionTol) {
      return {
        status: 'ill-conditioned',
        converged: false,
        satelliteCount: sats.length,
        degreesOfFreedom: sats.length - 4,
        estimatedReceiver: null,
        estimatedBiasMeters: null,
        estimatedBiasUs: null,
        isConsistent: false,
        residuals: currentEval.residuals,
        squaredResiduals: currentEval.squaredResiduals,
        predicted: currentEval.predicted,
        sumSquaredResiduals: currentEval.sumSquaredResiduals,
        rmsResidual: currentEval.rmsResidual,
        maxAbsResidual: currentEval.maxAbsResidual,
        initialObjective,
        objectiveReduction: initialObjective - currentEval.sumSquaredResiduals,
        iterations: iter,
        rank: qr.rank,
        conditionEstimate: qr.conditionEstimate,
        jacobian: J,
        normalEquations: lastNormal,
        history,
        message: `Jacobian is poorly conditioned (κ ≈ ${qr.conditionEstimate.toExponential(2)} > ${conditionTol.toExponential(0)}). Estimate rejected as numerically unstable.`
      };
    }

    const delta = qr.x;
    const stepNorm = Math.hypot(delta[0], delta[1], delta[2], delta[3]);
    const gradInfNorm = computeGradientInfNorm(J, currentEval.residuals);
    const maxAbsE = Math.max(1, currentEval.maxAbsResidual);
    const scale = Math.max(1, Math.hypot(stateRec.x, stateRec.y, stateRec.z), Math.abs(stateBias));

    // Independent first-order stationarity check at the current accepted state
    // (evaluated before any line search — never inferred from a failed step halving).
    if (gradInfNorm <= tol * maxAbsE && stepNorm <= tol * scale) {
      converged = true;
      break;
    }

    // Backtracking line search: accept only if objective does not meaningfully increase.
    // The 16 * Number.EPSILON guard absorbs IEEE-754 float64 rounding noise only.
    const acceptSlack = 16 * Number.EPSILON * Math.max(1, currentEval.sumSquaredResiduals);
    let stepScale = 1;
    let accepted = false;
    let nextRec = stateRec;
    let nextBias = stateBias;
    let nextEval = currentEval;

    for (let ls = 0; ls < 12; ls++) {
      const candRec = {
        x: stateRec.x + stepScale * delta[0],
        y: stateRec.y + stepScale * delta[1],
        z: stateRec.z + stepScale * delta[2]
      };
      const candBias = stateBias + stepScale * delta[3];
      const candEval = evaluatePseudorangeResiduals(sats, rhos, candRec, candBias);
      if (
        Number.isFinite(candEval.sumSquaredResiduals) &&
        candEval.sumSquaredResiduals <= currentEval.sumSquaredResiduals + acceptSlack
      ) {
        nextRec = candRec;
        nextBias = candBias;
        nextEval = candEval;
        accepted = true;
        break;
      }
      stepScale *= 0.5;
    }

    if (!accepted) {
      // Preserve last accepted state & objective without falsely declaring convergence.
      return {
        status: 'stalled',
        converged: false,
        stalled: true,
        satelliteCount: sats.length,
        degreesOfFreedom: sats.length - 4,
        estimatedReceiver: null,
        estimatedBiasMeters: null,
        estimatedBiasUs: null,
        lastAcceptedReceiver: stateRec,
        lastAcceptedBiasMeters: stateBias,
        isConsistent: false,
        residuals: currentEval.residuals,
        squaredResiduals: currentEval.squaredResiduals,
        predicted: currentEval.predicted,
        sumSquaredResiduals: currentEval.sumSquaredResiduals,
        rmsResidual: currentEval.rmsResidual,
        maxAbsResidual: currentEval.maxAbsResidual,
        initialObjective,
        objectiveReduction: initialObjective - currentEval.sumSquaredResiduals,
        iterations: iter,
        rank: lastRank,
        conditionEstimate: lastCond,
        conditionIsEstimate: true,
        gradientInfNorm: gradInfNorm,
        jacobian: lastJacobian,
        normalEquations: lastNormal,
        history,
        message: `Backtracking line search stalled after 12 halvings on iteration ${iter} (proposed step ||Δu||=${stepNorm.toExponential(2)}, ||Jᵀe||∞=${gradInfNorm.toExponential(2)}). Last accepted state preserved.`
      };
    }

    const appliedStep = stepScale * stepNorm;
    const prevObjective = currentEval.sumSquaredResiduals;
    stateRec = nextRec;
    stateBias = nextBias;
    currentEval = nextEval;

    history.push({
      iteration: iter,
      objective: currentEval.sumSquaredResiduals,
      rmsResidual: currentEval.rmsResidual,
      stepNorm: appliedStep,
      conditionEstimate: qr.conditionEstimate,
      rank: qr.rank
    });

    const nextScale = Math.max(1, Math.hypot(stateRec.x, stateRec.y, stateRec.z), Math.abs(stateBias));
    const objChange = Math.abs(prevObjective - currentEval.sumSquaredResiduals);
    // Step-size convergence is declared ONLY after an accepted update.
    if (appliedStep <= tol * nextScale || objChange <= 16 * Number.EPSILON * Math.max(1, currentEval.sumSquaredResiduals)) {
      converged = true;
      break;
    }
  }

  if (!converged) {
    return {
      status: 'non-convergent',
      converged: false,
      satelliteCount: sats.length,
      degreesOfFreedom: sats.length - 4,
      estimatedReceiver: null,
      estimatedBiasMeters: null,
      estimatedBiasUs: null,
      isConsistent: false,
      residuals: currentEval.residuals,
      squaredResiduals: currentEval.squaredResiduals,
      predicted: currentEval.predicted,
      sumSquaredResiduals: currentEval.sumSquaredResiduals,
      rmsResidual: currentEval.rmsResidual,
      maxAbsResidual: currentEval.maxAbsResidual,
      initialObjective,
      objectiveReduction: initialObjective - currentEval.sumSquaredResiduals,
      iterations,
      rank: lastRank,
      conditionEstimate: lastCond,
      jacobian: lastJacobian,
      normalEquations: lastNormal,
      history,
      message: `Gauss-Newton did not converge within ${maxIterations} iterations.`
    };
  }

  const isConsistent = currentEval.maxAbsResidual <= consistencyTol;
  return {
    status: 'converged',
    converged: true,
    satelliteCount: sats.length,
    degreesOfFreedom: sats.length - 4,
    estimatedReceiver: stateRec,
    estimatedBiasMeters: stateBias,
    estimatedBiasUs: clockBiasUsFromDistance(stateBias),
    isConsistent,
    residuals: currentEval.residuals,
    squaredResiduals: currentEval.squaredResiduals,
    predicted: currentEval.predicted,
    sumSquaredResiduals: currentEval.sumSquaredResiduals,
    rmsResidual: currentEval.rmsResidual,
    maxAbsResidual: currentEval.maxAbsResidual,
    initialObjective,
    objectiveReduction: initialObjective - currentEval.sumSquaredResiduals,
    iterations,
    rank: lastRank,
    conditionEstimate: lastCond,
    jacobian: lastJacobian,
    normalEquations: lastNormal,
    history,
    message: isConsistent
      ? 'Consistent system: least-squares solution satisfies all pseudoranges within tolerance.'
      : `Inconsistent overdetermined system: best-fit minimizes Σeᵢ² = ${currentEval.sumSquaredResiduals.toFixed(2)} m² (RMS ${currentEval.rmsResidual.toFixed(2)} m).`
  };
}

/**
 * Solves the 2D overdetermined range least-squares problem for educational visualization:
 *   minimize_{x, y} sum_i (||r - s_i||_2 - r_i)^2
 */
export function solve2DRangeLeastSquares(satellites2D, distances, options = {}) {
  if (!Array.isArray(satellites2D) || satellites2D.length === 0) {
    throw new RangeError('satellites2D must be a non-empty array');
  }
  if (!Array.isArray(distances) || distances.length !== satellites2D.length) {
    throw new RangeError('distances length must match satellites2D length');
  }
  const sats = satellites2D.map((s, i) => normalizeVector2D(s, `satellite[${i}]`));
  const dists = distances.map((d, i) => validateNonNegativeFinite(d, `distance[${i}]`));

  if (sats.length < 3) {
    return {
      status: 'underdetermined',
      converged: false,
      estimatedReceiver: null,
      residuals: [],
      squaredResiduals: [],
      sumSquaredResiduals: null,
      rmsResidual: null,
      maxAbsResidual: null,
      rank: 0,
      conditionEstimate: Infinity,
      iterations: 0,
      message: 'At least 3 satellites are required for 2D least-squares positioning.'
    };
  }

  // Check 2D satellite non-collinearity (mirror ambiguity if all satellites lie on one line)
  let maxCross = 0;
  let maxSpanSq = 0;
  const s0 = sats[0];
  for (let i = 1; i < sats.length; i++) {
    const ux = sats[i].x - s0.x;
    const uy = sats[i].y - s0.y;
    const spanSq = ux * ux + uy * uy;
    if (spanSq > maxSpanSq) maxSpanSq = spanSq;
    for (let j = i + 1; j < sats.length; j++) {
      const vx = sats[j].x - s0.x;
      const vy = sats[j].y - s0.y;
      const cross = Math.abs(ux * vy - uy * vx);
      if (cross > maxCross) maxCross = cross;
    }
  }
  if (maxSpanSq === 0 || maxCross <= 1e-8 * maxSpanSq) {
    return {
      status: 'rank-deficient',
      converged: false,
      estimatedReceiver: null,
      residuals: [],
      squaredResiduals: [],
      sumSquaredResiduals: null,
      rmsResidual: null,
      maxAbsResidual: null,
      rank: 1,
      conditionEstimate: Infinity,
      iterations: 0,
      message: 'Satellites are collinear (rank < 2 — mirror ambiguity across satellite line).'
    };
  }

  const maxIterations = options.maxIterations ?? 40;
  const tol = options.tol ?? 1e-8;
  const rankTol = options.rankTol ?? 1e-7;
  const conditionTol = options.conditionTol ?? 1e6;

  let rec = options.initialReceiver
    ? normalizeVector2D(options.initialReceiver, 'options.initialReceiver')
    : sats.reduce(
        (acc, s) => ({ x: acc.x + s.x / sats.length, y: acc.y + s.y / sats.length }),
        { x: 0, y: 0 }
      );

  const eval2D = (pt) => {
    const predicted = [];
    const residuals = [];
    const squaredResiduals = [];
    let ssr = 0;
    let maxAbs = 0;
    for (let i = 0; i < sats.length; i++) {
      const d = Math.hypot(pt.x - sats[i].x, pt.y - sats[i].y);
      const e = d - dists[i];
      predicted.push(d);
      residuals.push(e);
      squaredResiduals.push(e * e);
      ssr += e * e;
      if (Math.abs(e) > maxAbs) maxAbs = Math.abs(e);
    }
    return { predicted, residuals, squaredResiduals, sumSquaredResiduals: ssr, rmsResidual: Math.sqrt(ssr / sats.length), maxAbsResidual: maxAbs };
  };

  let cur = eval2D(rec);
  let lastRank = 0;
  let lastCond = Infinity;
  let iterations = 0;
  let converged = false;

  for (let iter = 1; iter <= maxIterations; iter++) {
    iterations = iter;
    const J = [];
    for (let i = 0; i < sats.length; i++) {
      const dx = rec.x - sats[i].x;
      const dy = rec.y - sats[i].y;
      const d = Math.hypot(dx, dy);
      if (d === 0) {
        return {
          status: 'rank-deficient',
          converged: false,
          estimatedReceiver: null,
          ...cur,
          rank: 0,
          conditionEstimate: Infinity,
          iterations: iter,
          message: 'Iterate coincided with a satellite position.'
        };
      }
      J.push([dx / d, dy / d]);
    }

    const negE = cur.residuals.map((e) => -e);
    const qr = computeHouseholderQR(J, negE, rankTol);
    lastRank = qr.rank;
    lastCond = qr.conditionEstimate;
    if (qr.rankDeficient || !qr.x) {
      return {
        status: 'rank-deficient',
        converged: false,
        estimatedReceiver: null,
        ...cur,
        rank: qr.rank,
        conditionEstimate: qr.conditionEstimate,
        iterations: iter,
        message: 'Satellites are collinear (rank < 2).'
      };
    }
    if (qr.conditionEstimate > conditionTol) {
      return {
        status: 'ill-conditioned',
        converged: false,
        estimatedReceiver: null,
        ...cur,
        rank: qr.rank,
        conditionEstimate: qr.conditionEstimate,
        iterations: iter,
        message: 'Satellite geometry is too poorly conditioned for reliable estimation.'
      };
    }

    const rawStepNorm = Math.hypot(qr.x[0], qr.x[1]);
    const gradInfNorm = computeGradientInfNorm(J, cur.residuals);
    const maxAbsE = Math.max(1, cur.maxAbsResidual);
    const curScale = Math.max(1, Math.hypot(rec.x, rec.y));

    // Independent stationarity check at the current accepted state
    if (gradInfNorm <= tol * maxAbsE && rawStepNorm <= tol * curScale) {
      converged = true;
      break;
    }

    // Backtracking line search: 16 * Number.EPSILON absorbs float64 rounding noise only.
    const acceptSlack = 16 * Number.EPSILON * Math.max(1, cur.sumSquaredResiduals);
    let stepScale = 1;
    let nextRec = rec;
    let nextEval = cur;
    let accepted = false;
    for (let ls = 0; ls < 12; ls++) {
      const cand = { x: rec.x + stepScale * qr.x[0], y: rec.y + stepScale * qr.x[1] };
      const candEval = eval2D(cand);
      if (
        Number.isFinite(candEval.sumSquaredResiduals) &&
        candEval.sumSquaredResiduals <= cur.sumSquaredResiduals + acceptSlack
      ) {
        nextRec = cand;
        nextEval = candEval;
        accepted = true;
        break;
      }
      stepScale *= 0.5;
    }

    if (!accepted) {
      // Never declare convergence on a failed line search; preserve last accepted state.
      return {
        status: 'stalled',
        converged: false,
        stalled: true,
        estimatedReceiver: null,
        lastAcceptedReceiver: rec,
        ...cur,
        rank: lastRank,
        conditionEstimate: lastCond,
        conditionIsEstimate: true,
        gradientInfNorm: gradInfNorm,
        iterations: iter,
        message: `2D backtracking line search stalled after 12 halvings on iteration ${iter} (proposed ||Δr||=${rawStepNorm.toExponential(2)}, ||Jᵀe||∞=${gradInfNorm.toExponential(2)}). Last accepted state preserved.`
      };
    }

    const appliedStep = stepScale * rawStepNorm;
    const prevObj = cur.sumSquaredResiduals;
    rec = nextRec;
    cur = nextEval;
    const nextScale = Math.max(1, Math.hypot(rec.x, rec.y));
    const objChange = Math.abs(prevObj - cur.sumSquaredResiduals);
    if (appliedStep <= tol * nextScale || objChange <= 16 * Number.EPSILON * Math.max(1, cur.sumSquaredResiduals)) {
      converged = true;
      break;
    }
  }

  return {
    status: converged ? 'converged' : 'non-convergent',
    converged,
    estimatedReceiver: converged ? rec : null,
    ...cur,
    rank: lastRank,
    conditionEstimate: lastCond,
    iterations,
    message: converged
      ? `Converged in ${iterations} iterations (RMS residual ${cur.rmsResidual.toFixed(4)} units).`
      : '2D least-squares solver did not converge.'
  };
}
