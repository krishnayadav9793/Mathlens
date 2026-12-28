/**
 * GPSLens — Step 8: Receiver Clock Bias, Pseudorange & 4-Satellite Positioning
 * Framework-independent 3D pseudorange model and iterative Gauss-Newton solver
 * for X = [x, y, z, c*delta_t]^T.
 *
 * Units:
 * - Coordinates and pseudoranges: metres (m)
 * - Speed of light c: 299,792,458 m/s
 * - Clock bias delta_t: microseconds (us) / seconds (s)
 */

import { assertFiniteNumber } from './positionVectors.js';
import { SPEED_OF_LIGHT_MPS, convertTime } from './signalTravelTime.js';
import {
  normalizeVector3D,
  subtractVectors3D,
  l2Norm3D,
  calculateEuclideanDistance3D,
  areSatellitesNonCoplanar
} from './positioning3D.js';

export const CLOCK_BIAS_DEFAULTS = Object.freeze({
  earthRadiusMeters: 5000,
  receiver: Object.freeze({ x: 3000, y: 4000, z: 0, label: 'P' }),
  satellites: Object.freeze([
    Object.freeze({ x: 3000, y: 4000, z: 6000, label: 'S1' }),
    Object.freeze({ x: 9000, y: 4000, z: 0, label: 'S2' }),
    Object.freeze({ x: 3000, y: 10000, z: 0, label: 'S3' }),
    Object.freeze({ x: 3000, y: -4000, z: 6000, label: 'S4' })
  ]),
  clockBiasUs: 1
});

/**
 * Converts a signed receiver clock bias in microseconds to a range offset c * delta_t in metres.
 * @param {number} clockBiasUs
 * @returns {number}
 */
export function clockBiasDistanceMeters(clockBiasUs) {
  const us = assertFiniteNumber(clockBiasUs, 'clockBiasUs');
  const sign = us < 0 ? -1 : 1;
  const seconds = sign * convertTime(Math.abs(us), 'us', 's');
  return SPEED_OF_LIGHT_MPS * seconds;
}

/**
 * Converts a signed range offset c * delta_t in metres back to microseconds.
 * @param {number} distanceOffsetMeters
 * @returns {number}
 */
export function clockBiasUsFromDistance(distanceOffsetMeters) {
  const d = assertFiniteNumber(distanceOffsetMeters, 'distanceOffsetMeters');
  return (d / SPEED_OF_LIGHT_MPS) * 1e6;
}

/**
 * Computes true geometric distances and measured pseudoranges
 * rho_i = ||r - S_i||_2 + c * delta_t for each satellite.
 */
export function computePseudoranges(satellites, receiver, clockBiasUs = 0) {
  if (!Array.isArray(satellites) || satellites.length === 0) {
    throw new RangeError('satellites must be a non-empty array');
  }
  const rec = normalizeVector3D(receiver, 'receiver');
  const biasMeters = clockBiasDistanceMeters(clockBiasUs);

  return satellites.map((sat, idx) => {
    const s = normalizeVector3D(sat, `satellite[${idx}]`);
    const trueRange = calculateEuclideanDistance3D(s, rec);
    return {
      label: s.label || `S${idx + 1}`,
      satellite: s,
      trueRangeMeters: trueRange,
      biasOffsetMeters: biasMeters,
      pseudorangeMeters: trueRange + biasMeters
    };
  });
}

/**
 * Solves a 3x3 linear system A * x = b using Gaussian elimination with partial pivoting.
 * Returns null if singular, or { x, pivotRatio } otherwise.
 */
function solveLinear3x3(matrix, rhs) {
  const n = 3;
  const A = matrix.map((row) => [...row]);
  const b = [...rhs];
  let minPivot = Infinity;
  let maxPivot = 0;

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let pivotVal = Math.abs(A[col][col]);
    for (let row = col + 1; row < n; row++) {
      const val = Math.abs(A[row][col]);
      if (val > pivotVal) {
        pivotVal = val;
        pivotRow = row;
      }
    }
    if (pivotVal === 0 || !Number.isFinite(pivotVal)) return null;
    if (pivotVal < minPivot) minPivot = pivotVal;
    if (pivotVal > maxPivot) maxPivot = pivotVal;
    if (pivotRow !== col) {
      [A[col], A[pivotRow]] = [A[pivotRow], A[col]];
      [b[col], b[pivotRow]] = [b[pivotRow], b[col]];
    }
    const diag = A[col][col];
    for (let row = col + 1; row < n; row++) {
      const factor = A[row][col] / diag;
      if (factor === 0) continue;
      for (let k = col; k < n; k++) {
        A[row][k] -= factor * A[col][k];
      }
      b[row] -= factor * b[col];
    }
  }

  const x = [0, 0, 0];
  for (let row = n - 1; row >= 0; row--) {
    let sum = b[row];
    for (let col = row + 1; col < n; col++) {
      sum -= A[row][col] * x[col];
    }
    x[row] = sum / A[row][row];
    if (!Number.isFinite(x[row])) return null;
  }
  return {
    x,
    pivotRatio: maxPivot > 0 ? minPivot / maxPivot : 0
  };
}

/**
 * Computes closed-form algebraic candidate branches (up to 2) for a 4-satellite subset
 * by shifting to subLsats[0] and reducing ||p - s_i|| = rho_i - b to a 3x3 linear
 * parameterization p(b) = p0 + b*p1 and a scalar quadratic A*b^2 + B*b + C = 0.
 * Returns [] if the 4-satellite subset is coplanar or ill-conditioned.
 */
function findAlgebraicPseudorangeBranches(subLsats, subRhos, geomScale) {
  if (!areSatellitesNonCoplanar(subLsats, 1e-8)) {
    return {
      branches: [],
      allRoots: [],
      hasWellSeparatedRoots: false,
      discCancellation: false,
      solved: false
    };
  }

  const anchor = subLsats[0];
  const s = subLsats.map((pt) => ({
    x: (pt.x - anchor.x) / geomScale,
    y: (pt.y - anchor.y) / geomScale,
    z: (pt.z - anchor.z) / geomScale
  }));
  const r = subRhos.map((v) => v / geomScale);

  const M = [
    [s[1].x, s[1].y, s[1].z],
    [s[2].x, s[2].y, s[2].z],
    [s[3].x, s[3].y, s[3].z]
  ];
  const u = [0, 0, 0];
  const v = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    const si = s[k + 1];
    const sNormSq = si.x * si.x + si.y * si.y + si.z * si.z;
    // Factored difference avoids squaring cancellation when r[0] is large
    u[k] = 0.5 * (sNormSq - (r[k + 1] - r[0]) * (r[k + 1] + r[0]));
    v[k] = r[k + 1] - r[0];
  }

  const p0Res = solveLinear3x3(M, u);
  const p1Res = solveLinear3x3(M, v);
  if (!p0Res || !p1Res || p0Res.pivotRatio < 1e-8 || p1Res.pivotRatio < 1e-8) {
    return {
      branches: [],
      allRoots: [],
      hasWellSeparatedRoots: false,
      discCancellation: false,
      solved: false
    };
  }
  const p0 = p0Res.x;
  const p1 = p1Res.x;

  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const p0Norm = Math.hypot(p0[0], p0[1], p0[2]);
  const A = dot(p1, p1) - 1;
  const B = 2 * (dot(p0, p1) + r[0]);
  const C = (p0Norm - Math.abs(r[0])) * (p0Norm + Math.abs(r[0]));

  const bRoots = [];
  let discCancellation = false;
  let wellSeparatedQuadratic = false;
  const scaleCoeff = Math.max(1, Math.abs(A), Math.abs(B), Math.abs(C));
  if (Math.abs(A) <= 1e-12 * scaleCoeff) {
    if (Math.abs(B) > 1e-12 * scaleCoeff) {
      bRoots.push(-C / B);
    }
  } else {
    const disc = B * B - 4 * A * C;
    const discScale = Math.max(1, B * B, 4 * Math.abs(A * C));
    const discTol = 1e-10 * discScale;
    // Severe cancellation in B^2 - 4AC (>13 of 16 float64 digits lost) means a second
    // distinct root cannot be reliably separated or ruled out in IEEE-754 float64.
    if (disc >= -discTol && Math.abs(disc) < 1e-13 * discScale) {
      discCancellation = true;
    }
    // Heuristic float64 safety margin (NOT a formal interval-arithmetic proof):
    // require well-conditioned 3x3 elimination (pivotRatio >= 1e-6), a non-degenerate
    // quadratic term (|A| > 1e-6 * scaleCoeff), and an uncancelled discriminant
    // (disc > 1e-6 * discScale) before treating this subset's root pair as reliable
    // numerical evidence alongside the full N-satellite residual check.
    if (
      p0Res.pivotRatio >= 1e-6 &&
      p1Res.pivotRatio >= 1e-6 &&
      Math.abs(A) > 1e-6 * scaleCoeff &&
      disc > 1e-6 * discScale
    ) {
      wellSeparatedQuadratic = true;
    }
    if (disc >= -discTol) {
      const sqrtDisc = Math.sqrt(Math.max(0, disc));
      const q = -0.5 * (B + (B >= 0 ? sqrtDisc : -sqrtDisc));
      if (q !== 0) {
        bRoots.push(q / A, C / q);
      } else {
        bRoots.push((-B + sqrtDisc) / (2 * A), (-B - sqrtDisc) / (2 * A));
      }
    }
  }

  const branches = [];
  const allRoots = [];
  for (const sb of bRoots) {
    if (!Number.isFinite(sb)) continue;
    const state = [
      anchor.x + (p0[0] + sb * p1[0]) * geomScale,
      anchor.y + (p0[1] + sb * p1[1]) * geomScale,
      anchor.z + (p0[2] + sb * p1[2]) * geomScale,
      sb * geomScale
    ];
    // Physical range non-negativity: rho_i - b >= 0 (with scale-consistent numerical slack)
    const physicallyAdmissible = !r.some((ri) => ri - sb < -1e-6 * Math.max(1, Math.abs(ri)));
    const stronglyInadmissible = r.some((ri) => ri - sb < -1e-4 * Math.max(1, Math.abs(ri)));
    allRoots.push({ state, physicallyAdmissible, stronglyInadmissible });
    if (physicallyAdmissible) {
      branches.push(state);
    }
  }
  const hasWellSeparatedRoots = wellSeparatedQuadratic && allRoots.length === 2;
  return { branches, allRoots, hasWellSeparatedRoots, discCancellation, solved: true };
}

export const MAX_EXHAUSTIVE_SATELLITES = 12;
const MAX_BOUNDED_SUBSETS = 495;

/**
 * Enumerates well-conditioned 4-satellite subsets in a permutation-invariant manner
 * and collects closed-form algebraic candidate branches across them.
 * For 4 <= N <= MAX_EXHAUSTIVE_SATELLITES (12), all C(N, 4) <= 495 subsets are
 * evaluated exhaustively. For N > 12, search is bounded and marked non-exhaustive.
 *
 * Also collects `wellSeparatedSubsetPairs`: 2-root pairs from subsets satisfying the
 * conservative float64 margins (pivotRatio >= 1e-6, |A| > 1e-6 * scaleCoeff, and
 * disc > 1e-6 * discScale). Motivated by exact-arithmetic subset inclusion
 * (S_full <= S_I*), this provides heuristic float64 numerical evidence—not a formal
 * interval-arithmetic proof—when another subset exhibits discriminant cancellation.
 */
function collectAlgebraicBranches(sats, lsats, rhos, geomScale) {
  const n = lsats.length;
  // Canonicalize index order using exact input coordinates so subset selection is input-order invariant
  const canonIndices = Array.from({ length: n }, (_, i) => i).sort((a, b) => {
    if (sats[a].x !== sats[b].x) return sats[a].x - sats[b].x;
    if (sats[a].y !== sats[b].y) return sats[a].y - sats[b].y;
    if (sats[a].z !== sats[b].z) return sats[a].z - sats[b].z;
    return rhos[a] - rhos[b];
  });

  const branches = [];
  const wellSeparatedSubsetPairs = [];
  const isWithinExhaustiveDomain = n <= MAX_EXHAUSTIVE_SATELLITES;
  let wellConditionedCount = 0;
  let sawDiscCancellation = false;

  for (let a = 0; a < n - 3; a++) {
    for (let b = a + 1; b < n - 2; b++) {
      for (let c = b + 1; c < n - 1; c++) {
        for (let d = c + 1; d < n; d++) {
          if (!isWithinExhaustiveDomain && wellConditionedCount >= MAX_BOUNDED_SUBSETS) {
            return {
              branches,
              wellSeparatedSubsetPairs,
              wellConditionedCount,
              exhaustiveSearch: false,
              sawDiscCancellation
            };
          }
          const idxs = [canonIndices[a], canonIndices[b], canonIndices[c], canonIndices[d]];
          const subLsats = idxs.map((idx) => lsats[idx]);
          const subRhos = idxs.map((idx) => rhos[idx]);
          if (!areSatellitesNonCoplanar(subLsats, 1e-8)) {
            continue;
          }
          wellConditionedCount++;
          const {
            branches: subBranches,
            allRoots,
            hasWellSeparatedRoots,
            discCancellation
          } = findAlgebraicPseudorangeBranches(subLsats, subRhos, geomScale);
          if (discCancellation) sawDiscCancellation = true;
          if (hasWellSeparatedRoots) {
            wellSeparatedSubsetPairs.push(allRoots);
          }
          for (const br of subBranches) {
            const existing = branches.some(
              (entry) =>
                Math.max(
                  Math.abs(entry[0] - br[0]),
                  Math.abs(entry[1] - br[1]),
                  Math.abs(entry[2] - br[2]),
                  Math.abs(entry[3] - br[3])
                ) <=
                1e-10 * geomScale
            );
            if (!existing) {
              branches.push(br);
            }
          }
        }
      }
    }
  }

  return {
    branches,
    wellSeparatedSubsetPairs,
    wellConditionedCount,
    exhaustiveSearch: isWithinExhaustiveDomain,
    sawDiscCancellation
  };
}

/**
 * Solves the m x 4 linear least-squares problem min ||J * x - rhs||_2 using
 * Householder QR factorization without forming normal equations (preserving
 * condition number kappa(J) rather than squaring it to kappa(J)^2).
 * Returns null if rank-deficient/singular, or { x, pivotRatio } otherwise.
 */
function solveLeastSquaresQR(J, rhs) {
  const m = J.length;
  const n = 4;
  if (m < n) return null;

  const R = J.map((row) => [...row]);
  const b = [...rhs];

  for (let col = 0; col < n; col++) {
    let normSq = 0;
    for (let row = col; row < m; row++) {
      normSq += R[row][col] * R[row][col];
    }
    const norm = Math.sqrt(normSq);
    if (norm === 0 || !Number.isFinite(norm)) {
      return null;
    }

    const alpha = R[col][col] >= 0 ? -norm : norm;
    const v0 = R[col][col] - alpha;
    const v = [v0];
    let vNormSq = v0 * v0;
    for (let row = col + 1; row < m; row++) {
      v.push(R[row][col]);
      vNormSq += R[row][col] * R[row][col];
    }
    if (vNormSq === 0) continue;

    R[col][col] = alpha;
    for (let row = col + 1; row < m; row++) {
      R[row][col] = 0;
    }

    for (let k = col + 1; k < n; k++) {
      let dot = 0;
      for (let row = col; row < m; row++) {
        dot += v[row - col] * R[row][k];
      }
      const factor = (2 * dot) / vNormSq;
      for (let row = col; row < m; row++) {
        R[row][k] -= factor * v[row - col];
      }
    }

    let dotB = 0;
    for (let row = col; row < m; row++) {
      dotB += v[row - col] * b[row];
    }
    const factorB = (2 * dotB) / vNormSq;
    for (let row = col; row < m; row++) {
      b[row] -= factorB * v[row - col];
    }
  }

  let minDiag = Infinity;
  let maxDiag = 0;
  for (let i = 0; i < n; i++) {
    const d = Math.abs(R[i][i]);
    if (d === 0 || !Number.isFinite(d)) return null;
    if (d < minDiag) minDiag = d;
    if (d > maxDiag) maxDiag = d;
  }

  const x = [0, 0, 0, 0];
  for (let row = n - 1; row >= 0; row--) {
    let sum = b[row];
    for (let col = row + 1; col < n; col++) {
      sum -= R[row][col] * x[col];
    }
    x[row] = sum / R[row][row];
    if (!Number.isFinite(x[row])) return null;
  }

  return {
    x,
    pivotRatio: maxDiag > 0 ? minDiag / maxDiag : 0
  };
}

function runGaussNewton(lsats, pseudoranges, initialState, scale, maxIterations, tol, noiseFloor = 0) {
  let state = [...initialState];
  let converged = false;
  let iterations = 0;
  let lastPivotRatio = 0;

  const evalResiduals = (st) => {
    const p = { x: st[0], y: st[1], z: st[2] };
    const b = st[3];
    const r = [];
    const J = [];
    let maxAbsR = 0;
    for (let i = 0; i < lsats.length; i++) {
      const dx = p.x - lsats[i].x;
      const dy = p.y - lsats[i].y;
      const dz = p.z - lsats[i].z;
      const d = Math.hypot(dx, dy, dz);
      if (d <= 1e-12 * scale) {
        return { singularPoint: true };
      }
      const ri = d + b - pseudoranges[i];
      if (Math.abs(ri) > maxAbsR) maxAbsR = Math.abs(ri);
      r.push(ri);
      J.push([dx / d, dy / d, dz / d, 1]);
    }
    const normSq = r.reduce((acc, v) => acc + v * v, 0);
    return { singularPoint: false, r, J, normSq, maxAbsR };
  };

  for (let iter = 0; iter < maxIterations; iter++) {
    iterations = iter + 1;
    const cur = evalResiduals(state);
    if (cur.singularPoint) {
      return { status: 'singular', state, iterations, pivotRatio: 0 };
    }

    const negR = cur.r.map((v) => -v);
    const solved = solveLeastSquaresQR(cur.J, negR);
    if (!solved) {
      return { status: 'ill-conditioned', state, iterations, pivotRatio: 0 };
    }
    lastPivotRatio = solved.pivotRatio;
    if (lastPivotRatio < 1e-12) {
      return { status: 'ill-conditioned', state, iterations, pivotRatio: lastPivotRatio };
    }

    // If residuals are already at the IEEE-754 float64 ULP floor, further steps amplify
    // quantization noise through J^-1 rather than improving the mathematical solution.
    if (noiseFloor > 0 && cur.maxAbsR <= noiseFloor) {
      converged = true;
      break;
    }

    const delta = solved.x;
    const stepNorm = Math.max(
      Math.abs(delta[0]),
      Math.abs(delta[1]),
      Math.abs(delta[2]),
      Math.abs(delta[3])
    );

    // Backtracking line search to guarantee monotone residual reduction
    let alpha = 1;
    let accepted = false;
    let nextState = state;
    while (alpha >= 1e-4) {
      const cand = [
        state[0] + alpha * delta[0],
        state[1] + alpha * delta[1],
        state[2] + alpha * delta[2],
        state[3] + alpha * delta[3]
      ];
      const nextEval = evalResiduals(cand);
      if (!nextEval.singularPoint && nextEval.normSq <= cur.normSq + 1e-12 * scale * scale) {
        nextState = cand;
        accepted = true;
        break;
      }
      alpha *= 0.5;
    }

    if (!accepted) {
      break;
    }
    state = nextState;

    if (stepNorm * alpha <= tol * scale) {
      converged = true;
      break;
    }
  }

  return {
    status: converged ? 'converged' : 'non-convergent',
    state,
    iterations,
    pivotRatio: lastPivotRatio
  };
}

/**
 * Solves 3D pseudorange positioning for X = [x, y, z, c*delta_t]^T using Gauss-Newton.
 *
 * - For < 4 satellites: returns 'underdetermined' (cannot solve 4 unknowns).
 * - For >= 4 satellites: checks Jacobian conditioning, convergence, and independent
 *   pseudorange residuals before classifying a solution as 'unique'.
 */
function validateSolverOptions(options) {
  if (options === undefined) {
    return {};
  }
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('options must be a plain object');
  }
  const validated = {};

  if (options.maxIterations !== undefined) {
    if (
      typeof options.maxIterations !== 'number' ||
      !Number.isFinite(options.maxIterations) ||
      !Number.isInteger(options.maxIterations) ||
      options.maxIterations < 1
    ) {
      throw new RangeError(
        `options.maxIterations must be a finite positive integer (received ${String(options.maxIterations)})`
      );
    }
    validated.maxIterations = options.maxIterations;
  }

  if (options.tol !== undefined) {
    if (typeof options.tol !== 'number' || !Number.isFinite(options.tol) || options.tol < 0) {
      throw new RangeError(
        `options.tol must be a finite non-negative number (received ${String(options.tol)})`
      );
    }
    validated.tol = options.tol;
  }

  if (options.residualTol !== undefined) {
    if (
      typeof options.residualTol !== 'number' ||
      !Number.isFinite(options.residualTol) ||
      options.residualTol < 0
    ) {
      throw new RangeError(
        `options.residualTol must be a finite non-negative number (received ${String(options.residualTol)})`
      );
    }
    validated.residualTol = options.residualTol;
  }

  return validated;
}

/**
 * Solves 3D pseudorange positioning for X = [x, y, z, c*delta_t]^T using algebraic
 * multi-branch elimination + Householder QR Gauss-Newton refinement.
 *
 * Mathematical model & contract notes:
 * - Signed clock bias b = c * delta_t in R means negative and zero pseudoranges are
 *   mathematically admissible inputs to rho_i = ||r - S_i||_2 + b, even though physically
 *   measured GPS pseudoranges are normally non-negative.
 * - For < 4 satellites: returns 'underdetermined' (cannot solve 4 unknowns).
 * - For >= 4 satellites: evaluates well-conditioned 4-satellite subsets (exhaustive for
 *   4 <= N <= 12; bounded canonical search for N > 12), checks Jacobian conditioning,
 *   coordinate/range quantization, satellite-proximity branch rejections, and independent
 *   unsquared world-space residuals before classifying a solution.
 * Numerical operating domain for `status: 'unique'` (IEEE-754 float64 policy):
 * - A `unique` result means *numerically unique within this solver's float64 operating
 *   domain*, NOT a formal interval-arithmetic proof of global uniqueness.
 * - Requires ALL of:
 *   1. Exhaustive subset enumeration (`4 <= N <= 12`).
 *   2. Algebraic branch origin (`fromAlgebraic === true`, never heuristic fallback).
 *   3. Coordinate quantization margin (`coordUlp <= 1e-4 * geomScale`).
 *   4. Well-conditioned Jacobian (`conditionRatio >= 1e-7`).
 *   5. No residual-valid branch discarded due to satellite-proximity singularity.
 *   6. If any subset shows severe discriminant cancellation (`disc < 1e-13 * discScale`),
 *      at least one well-conditioned subset (`pivotRatio >= 1e-6`, `|A| > 1e-6 * scaleCoeff`,
 *      `disc > 1e-6 * discScale`) must produce a root pair matching the surviving candidate
 *      while excluding the alternate root by physical-range margin (`> 1e-4 * max(1, |r_i|)`)
 *      or full-system residual (`> 10 * residualTol`).
 * - When status is 'indeterminate', top-level estimatedReceiver / estimatedBiasMeters /
 *   estimatedBiasUs are null; any entries in candidateSolutions are unverified diagnostic
 *   states and downstream consumers must check status before using them.
 * - All conditioning, uncertainty (`rangeUlp / max(conditionRatio, 1e-16)`), and subset
 *   separation checks are heuristic float64 diagnostics, not rigorous error bounds.
 */
export function solvePseudorangeSystem(satellites, pseudoranges, options = undefined) {
  const opts = validateSolverOptions(options);
  if (!Array.isArray(satellites) || satellites.length === 0) {
    throw new RangeError('satellites must be a non-empty array');
  }
  if (!Array.isArray(pseudoranges) || pseudoranges.length !== satellites.length) {
    throw new RangeError('pseudoranges length must match satellites length');
  }

  const sats = satellites.map((s, i) => normalizeVector3D(s, `satellite[${i}]`));
  const rhos = pseudoranges.map((rho, i) => assertFiniteNumber(rho, `pseudorange[${i}]`));

  if (sats.length < 4) {
    return {
      satelliteCount: sats.length,
      status: 'underdetermined',
      possiblePositionsLabel: `Underdetermined (${sats.length} measurements for 4 unknowns)`,
      estimatedReceiver: null,
      estimatedBiasMeters: null,
      estimatedBiasUs: null,
      candidateSolutions: [],
      residuals: [],
      maxResidual: null,
      converged: false,
      iterations: 0,
      conditionRatio: 0
    };
  }

  // Coplanar 4-satellite geometry always admits mirror-symmetric solutions across the plane
  if (!areSatellitesNonCoplanar(sats)) {
    return {
      satelliteCount: sats.length,
      status: 'ill-conditioned',
      possiblePositionsLabel: 'Degenerate coplanar satellite geometry (ambiguous mirror solution)',
      estimatedReceiver: null,
      estimatedBiasMeters: null,
      estimatedBiasUs: null,
      candidateSolutions: [],
      residuals: [],
      maxResidual: null,
      converged: false,
      iterations: 0,
      conditionRatio: 0
    };
  }

  const maxIterations = opts.maxIterations ?? 60;
  const tol = opts.tol ?? 1e-10;

  // Canonicalize satellite order for all internal computations (origin, QR, Gauss-Newton)
  // so every intermediate state, residual, and classification is strictly permutation-invariant.
  const canonIndices = Array.from({ length: sats.length }, (_, i) => i).sort((a, b) => {
    if (sats[a].x !== sats[b].x) return sats[a].x - sats[b].x;
    if (sats[a].y !== sats[b].y) return sats[a].y - sats[b].y;
    if (sats[a].z !== sats[b].z) return sats[a].z - sats[b].z;
    return rhos[a] - rhos[b];
  });
  const canonSats = canonIndices.map((i) => sats[i]);
  const canonRhos = canonIndices.map((i) => rhos[i]);

  // Use the constellation centroid in canonical order as local origin
  const origin = canonSats.reduce(
    (acc, s) => ({
      x: acc.x + s.x / canonSats.length,
      y: acc.y + s.y / canonSats.length,
      z: acc.z + s.z / canonSats.length
    }),
    { x: 0, y: 0, z: 0 }
  );
  const canonLsats = canonSats.map((s) => subtractVectors3D(s, origin));
  const geomScale = Math.max(1e-12, ...canonLsats.map((s) => l2Norm3D(s)));
  const scale = Math.max(geomScale, ...canonRhos.map((r) => Math.abs(r)));
  const worldCoordMag = Math.max(
    0,
    ...canonSats.map((s) => Math.max(Math.abs(s.x), Math.abs(s.y), Math.abs(s.z)))
  );
  const coordUlp = Number.EPSILON * worldCoordMag;
  const rangeUlp = Number.EPSILON * Math.max(scale, worldCoordMag);
  const precisionLimited = coordUlp > 1e-4 * geomScale;
  const noiseFloor = 4 * rangeUlp;
  // Tighter justified default residual tolerance (1e-8 * scale, or 4 * coordUlp for large offsets)
  const residualTol = opts.residualTol ?? Math.max(1e-8 * scale, 4 * coordUlp, 1e-6);

  // Enumerate closed-form algebraic branches across well-conditioned 4-satellite subsets
  const {
    branches: algebraicBranches,
    wellSeparatedSubsetPairs,
    wellConditionedCount,
    exhaustiveSearch,
    sawDiscCancellation
  } = collectAlgebraicBranches(canonSats, canonLsats, canonRhos, geomScale);

  if (wellConditionedCount === 0) {
    return {
      satelliteCount: sats.length,
      status: 'ill-conditioned',
      possiblePositionsLabel: 'Degenerate coplanar satellite geometry (ambiguous mirror solution)',
      estimatedReceiver: null,
      estimatedBiasMeters: null,
      estimatedBiasUs: null,
      candidateSolutions: [],
      residuals: [],
      maxResidual: null,
      converged: false,
      iterations: 0,
      conditionRatio: 0
    };
  }

  const evaluateWorldCandidate = (st) => {
    const estRec = {
      x: origin.x + st[0],
      y: origin.y + st[1],
      z: origin.z + st[2]
    };
    const estBiasMeters = st[3];
    if (
      !Number.isFinite(estRec.x) ||
      !Number.isFinite(estRec.y) ||
      !Number.isFinite(estRec.z) ||
      !Number.isFinite(estBiasMeters)
    ) {
      return { valid: false, reason: 'non-finite' };
    }
    if (canonSats.some((sat) => calculateEuclideanDistance3D(sat, estRec) <= 1e-8 * geomScale)) {
      return { valid: false, reason: 'singular' };
    }
    // Map residuals back to the caller's input satellite order
    const residuals = Array.from({ length: sats.length }, () => 0);
    let maxResidual = 0;
    for (let k = 0; k < canonSats.length; k++) {
      const d = calculateEuclideanDistance3D(canonSats[k], estRec);
      const rk = d + estBiasMeters - canonRhos[k];
      residuals[canonIndices[k]] = rk;
      if (Math.abs(rk) > maxResidual) maxResidual = Math.abs(rk);
    }
    if (!Number.isFinite(maxResidual)) {
      return { valid: false, reason: 'non-finite' };
    }
    return {
      valid: true,
      localState: [...st],
      estimatedReceiver: estRec,
      estimatedBiasMeters: estBiasMeters,
      estimatedBiasUs: clockBiasUsFromDistance(estBiasMeters),
      residuals,
      maxResidual
    };
  };

  const rawMaxWorldResidual = (st) => {
    const rx = origin.x + st[0];
    const ry = origin.y + st[1];
    const rz = origin.z + st[2];
    const b = st[3];
    if (!Number.isFinite(rx) || !Number.isFinite(ry) || !Number.isFinite(rz) || !Number.isFinite(b)) {
      return Infinity;
    }
    let maxRes = 0;
    for (let k = 0; k < canonSats.length; k++) {
      const d = calculateEuclideanDistance3D(canonSats[k], { x: rx, y: ry, z: rz });
      const rk = Math.abs(d + b - canonRhos[k]);
      if (!Number.isFinite(rk)) return Infinity;
      if (rk > maxRes) maxRes = rk;
    }
    return maxRes;
  };

  const distinctCandidates = [];
  let sawIllConditioned = false;
  let sawRejectedPotentiallyValidBranch = false;
  let lastNonConv = null;

  const recordCandidate = (chosen, chosenIters, chosenRatio, fromAlgebraic) => {
    // Translation-invariant, component-wise candidate equivalence in the centroid-shifted local frame:
    // - Position and clock-bias differences are checked separately against local floating-point
    //   and solver uncertainty rather than a broad fraction of constellation geometry scale.
    // - This prevents large satellite baselines (e.g., ~4e8 m) from merging distinct solutions
    //   separated by ~1 m while still deduplicating numerical representations of the same root.
    const minUnit = Math.min(1, geomScale);
    const candPosNorm = Math.hypot(chosen.localState[0], chosen.localState[1], chosen.localState[2]);
    const candBiasAbs = Math.abs(chosen.localState[3]);

    const existingDup = distinctCandidates.find((c) => {
      const cPosNorm = Math.hypot(c.localState[0], c.localState[1], c.localState[2]);
      const posScale = Math.max(minUnit, candPosNorm, cPosNorm);
      const stateScale = Math.max(posScale, candBiasAbs, Math.abs(c.localState[3]));
      const posDupTol = Math.max(1e-10 * posScale, 1e-12 * geomScale);
      const biasDupTol = Math.max(1e-10 * stateScale, 1e-12 * geomScale);

      const posDiff = Math.hypot(
        c.localState[0] - chosen.localState[0],
        c.localState[1] - chosen.localState[1],
        c.localState[2] - chosen.localState[2]
      );
      const biasDiff = Math.abs(c.localState[3] - chosen.localState[3]);
      return posDiff <= posDupTol && biasDiff <= biasDupTol;
    });

    if (existingDup) {
      if (fromAlgebraic) {
        existingDup.fromAlgebraic = true;
      }
      if (chosen.maxResidual < existingDup.maxResidual) {
        existingDup.localState = chosen.localState;
        existingDup.estimatedReceiver = chosen.estimatedReceiver;
        existingDup.estimatedBiasMeters = chosen.estimatedBiasMeters;
        existingDup.estimatedBiasUs = chosen.estimatedBiasUs;
        existingDup.residuals = chosen.residuals;
        existingDup.maxResidual = chosen.maxResidual;
      }
    } else {
      distinctCandidates.push({
        localState: chosen.localState,
        estimatedReceiver: chosen.estimatedReceiver,
        estimatedBiasMeters: chosen.estimatedBiasMeters,
        estimatedBiasUs: chosen.estimatedBiasUs,
        residuals: chosen.residuals,
        maxResidual: chosen.maxResidual,
        iterations: chosenIters,
        conditionRatio: chosenRatio,
        fromAlgebraic
      });
    }
  };

  const processStart = (start, fromAlgebraic) => {
    const directEval = fromAlgebraic ? evaluateWorldCandidate(start) : null;
    if (fromAlgebraic && directEval?.reason === 'singular') {
      if (rawMaxWorldResidual(start) <= residualTol) {
        sawRejectedPotentiallyValidBranch = true;
      }
    }
    const run = runGaussNewton(canonLsats, canonRhos, start, geomScale, maxIterations, tol, noiseFloor);

    let chosen = null;
    let chosenIters = run.iterations;
    let chosenRatio = run.pivotRatio;

    if (run.status === 'converged') {
      const polishedEval = evaluateWorldCandidate(run.state);
      if (polishedEval.valid) {
        if (directEval?.valid && directEval.maxResidual < polishedEval.maxResidual) {
          chosen = directEval;
        } else {
          chosen = polishedEval;
        }
      } else if (polishedEval.reason === 'singular') {
        sawIllConditioned = true;
        if (rawMaxWorldResidual(run.state) <= residualTol) {
          sawRejectedPotentiallyValidBranch = true;
        }
      }
    }

    // Never discard an already-valid algebraic branch if Gauss-Newton jumps across a satellite
    // (sign flip of the displacement vector to any satellite) into a different branch's basin,
    // stalls, or hits ill-conditioning.
    if (fromAlgebraic && directEval?.valid && directEval.maxResidual <= residualTol) {
      if (!chosen) {
        chosen = directEval;
        chosenIters = 0;
        chosenRatio = run.pivotRatio;
      } else if (chosen !== directEval) {
        const crossedSatellite = canonSats.some((sat) => {
          const dx1 = directEval.estimatedReceiver.x - sat.x;
          const dy1 = directEval.estimatedReceiver.y - sat.y;
          const dz1 = directEval.estimatedReceiver.z - sat.z;
          const dx2 = chosen.estimatedReceiver.x - sat.x;
          const dy2 = chosen.estimatedReceiver.y - sat.y;
          const dz2 = chosen.estimatedReceiver.z - sat.z;
          return dx1 * dx2 + dy1 * dy2 + dz1 * dz2 <= 0;
        });
        if (crossedSatellite) {
          recordCandidate(directEval, 0, run.pivotRatio, true);
        }
      }
    }

    if (!chosen) {
      if (run.status === 'singular' || run.status === 'ill-conditioned') {
        sawIllConditioned = true;
      } else if (run.status !== 'converged') {
        lastNonConv = run;
      }
      return;
    }

    recordCandidate(chosen, chosenIters, chosenRatio, fromAlgebraic);
  };

  for (const branch of algebraicBranches) {
    processStart(branch, true);
  }

  // Only invoke heuristic least-squares fallback starts when algebraic branch enumeration
  // produced no residual-valid candidate (e.g., noisy overdetermined systems).
  // Running fallback starts on solvable ill-conditioned valleys would otherwise invent spurious candidates.
  const hasValidAlgebraic = distinctCandidates.some((c) => c.maxResidual <= residualTol);
  if (!hasValidAlgebraic) {
    const pInitNeg = { x: 0, y: 0, z: -0.5 * geomScale };
    const bInitNeg =
      canonRhos.reduce(
        (acc, rho, i) => acc + (rho - calculateEuclideanDistance3D(pInitNeg, canonLsats[i])),
        0
      ) / canonLsats.length;
    const pInitPos = { x: 0, y: 0, z: 0.5 * geomScale };
    const bInitPos =
      canonRhos.reduce(
        (acc, rho, i) => acc + (rho - calculateEuclideanDistance3D(pInitPos, canonLsats[i])),
        0
      ) / canonLsats.length;

    processStart([pInitNeg.x, pInitNeg.y, pInitNeg.z, bInitNeg], false);
    processStart([pInitPos.x, pInitPos.y, pInitPos.z, bInitPos], false);
  }

  const stripMeta = ({ fromAlgebraic: _ignored, localState: _local, ...rest }) => rest;

  const hasWellSeparatedSubsetEvidence = (sol) => {
    const minUnit = Math.min(1, geomScale);
    const solPosNorm = Math.hypot(sol.localState[0], sol.localState[1], sol.localState[2]);
    const solBiasAbs = Math.abs(sol.localState[3]);
    for (const pair of wellSeparatedSubsetPairs) {
      if (pair.length !== 2) continue;
      for (let i = 0; i < 2; i++) {
        const rMatch = pair[i];
        const rOther = pair[1 - i];
        if (!rMatch.physicallyAdmissible) continue;
        const mPosNorm = Math.hypot(rMatch.state[0], rMatch.state[1], rMatch.state[2]);
        const posScale = Math.max(minUnit, solPosNorm, mPosNorm);
        const stateScale = Math.max(posScale, solBiasAbs, Math.abs(rMatch.state[3]));
        const posTol = Math.max(1e-10 * posScale, 1e-12 * geomScale);
        const biasTol = Math.max(1e-10 * stateScale, 1e-12 * geomScale);
        const posDiff = Math.hypot(
          rMatch.state[0] - sol.localState[0],
          rMatch.state[1] - sol.localState[1],
          rMatch.state[2] - sol.localState[2]
        );
        const biasDiff = Math.abs(rMatch.state[3] - sol.localState[3]);
        if (posDiff > posTol || biasDiff > biasTol) continue;
        if (rawMaxWorldResidual(rMatch.state) > residualTol) continue;
        // Alternate root must be excluded with wide heuristic float64 margin either by
        // physical range impossibility or by failing the full N-satellite unsquared equations.
        if (rOther.stronglyInadmissible || rawMaxWorldResidual(rOther.state) > 10 * residualTol) {
          return true;
        }
      }
    }
    return false;
  };

  const validSolutions = distinctCandidates
    .filter((c) => c.maxResidual <= residualTol)
    .sort(
      (a, b) =>
        a.localState[0] - b.localState[0] ||
        a.localState[1] - b.localState[1] ||
        a.localState[2] - b.localState[2] ||
        a.localState[3] - b.localState[3]
    );

  if (validSolutions.length >= 2) {
    const cleanValid = validSolutions.map(stripMeta);
    let minPairSep = Infinity;
    for (let i = 0; i < validSolutions.length; i++) {
      for (let j = i + 1; j < validSolutions.length; j++) {
        const sep = Math.hypot(
          validSolutions[i].localState[0] - validSolutions[j].localState[0],
          validSolutions[i].localState[1] - validSolutions[j].localState[1],
          validSolutions[i].localState[2] - validSolutions[j].localState[2],
          validSolutions[i].localState[3] - validSolutions[j].localState[3]
        );
        if (sep < minPairSep) minPairSep = sep;
      }
    }
    // Apply precision and propagated-uncertainty guards consistently to multi-candidate
    // classification (not only single-candidate):
    // - precisionLimited catches coordinate quantization > 1e-4 * geomScale.
    // - stateUncertainty = rangeUlp / max(conditionRatio, 1e-16) estimates first-order
    //   state error from float64 range evaluation regardless of any hard conditionRatio gate.
    const unresolvableConditioning = validSolutions.some(
      (c) =>
        c.conditionRatio < 1e-7 ||
        rangeUlp / Math.max(c.conditionRatio, 1e-16) > 0.1 * Math.max(minPairSep, 1e-12)
    );
    if (precisionLimited || unresolvableConditioning) {
      const reason = precisionLimited
        ? 'floating-point coordinate precision at this offset is insufficient to reliably distinguish candidate branches'
        : 'propagated floating-point state uncertainty prevents reliable branch determination';
      return {
        satelliteCount: sats.length,
        status: 'indeterminate',
        possiblePositionsLabel: `Indeterminate (${reason})`,
        estimatedReceiver: null,
        estimatedBiasMeters: null,
        estimatedBiasUs: null,
        candidateSolutions: cleanValid,
        residuals: cleanValid[0].residuals,
        maxResidual: cleanValid[0].maxResidual,
        converged: true,
        iterations: cleanValid[0].iterations,
        conditionRatio: cleanValid[0].conditionRatio
      };
    }

    return {
      satelliteCount: sats.length,
      status: 'ambiguous',
      possiblePositionsLabel: `Ambiguous (${cleanValid.length} valid 3D position & clock-bias solutions)`,
      estimatedReceiver: null,
      estimatedBiasMeters: null,
      estimatedBiasUs: null,
      candidateSolutions: cleanValid,
      residuals: cleanValid[0].residuals,
      maxResidual: cleanValid[0].maxResidual,
      converged: true,
      iterations: cleanValid[0].iterations,
      conditionRatio: cleanValid[0].conditionRatio
    };
  }

  if (validSolutions.length === 1) {
    const sol = validSolutions[0];
    const cleanSol = stripMeta(sol);
    const illConditionedJacobian = sol.conditionRatio < 1e-7;
    const unresolvedDiscCancellation = sawDiscCancellation && !hasWellSeparatedSubsetEvidence(sol);
    if (
      !exhaustiveSearch ||
      !sol.fromAlgebraic ||
      precisionLimited ||
      illConditionedJacobian ||
      sawRejectedPotentiallyValidBranch ||
      unresolvedDiscCancellation
    ) {
      const reason = !exhaustiveSearch
        ? `Bounded branch search for ${sats.length} satellites (> ${MAX_EXHAUSTIVE_SATELLITES} exhaustive limit) cannot guarantee uniqueness`
        : precisionLimited
          ? 'Floating-point coordinate precision at this offset is insufficient to guarantee uniqueness'
          : sawRejectedPotentiallyValidBranch
            ? 'Another potentially valid algebraic branch was rejected due to satellite-proximity singularity'
            : unresolvedDiscCancellation
              ? 'Severe quadratic discriminant cancellation prevents reliably ruling out a second branch in IEEE-754 float64'
              : illConditionedJacobian
                ? `Poorly conditioned Jacobian (conditionRatio=${sol.conditionRatio.toExponential(2)}) prevents reliable branch separation in IEEE-754 float64`
                : 'Candidate found only via heuristic fallback initialization (algebraic branch enumeration did not verify uniqueness)';
      return {
        satelliteCount: sats.length,
        status: 'indeterminate',
        possiblePositionsLabel: `Indeterminate (${reason})`,
        estimatedReceiver: null,
        estimatedBiasMeters: null,
        estimatedBiasUs: null,
        candidateSolutions: [cleanSol],
        residuals: cleanSol.residuals,
        maxResidual: cleanSol.maxResidual,
        converged: true,
        iterations: cleanSol.iterations,
        conditionRatio: cleanSol.conditionRatio
      };
    }

    return {
      satelliteCount: sats.length,
      status: 'unique',
      possiblePositionsLabel: 'Unique 3D position and clock bias (4 unknowns solved)',
      estimatedReceiver: cleanSol.estimatedReceiver,
      estimatedBiasMeters: cleanSol.estimatedBiasMeters,
      estimatedBiasUs: cleanSol.estimatedBiasUs,
      candidateSolutions: [cleanSol],
      residuals: cleanSol.residuals,
      maxResidual: cleanSol.maxResidual,
      converged: true,
      iterations: cleanSol.iterations,
      conditionRatio: cleanSol.conditionRatio
    };
  }

  if (distinctCandidates.length > 0) {
    const cleanCandidates = distinctCandidates.map(stripMeta);
    const best = [...cleanCandidates].sort((a, b) => a.maxResidual - b.maxResidual)[0];
    return {
      satelliteCount: sats.length,
      status: 'inconsistent',
      possiblePositionsLabel: 'Inconsistent pseudorange measurements (residual exceeds tolerance)',
      estimatedReceiver: best.estimatedReceiver,
      estimatedBiasMeters: best.estimatedBiasMeters,
      estimatedBiasUs: best.estimatedBiasUs,
      candidateSolutions: cleanCandidates,
      residuals: best.residuals,
      maxResidual: best.maxResidual,
      converged: true,
      iterations: best.iterations,
      conditionRatio: best.conditionRatio
    };
  }

  if (sawIllConditioned && !lastNonConv) {
    return {
      satelliteCount: sats.length,
      status: 'ill-conditioned',
      possiblePositionsLabel: 'Degenerate or ill-conditioned satellite geometry (rank < 4)',
      estimatedReceiver: null,
      estimatedBiasMeters: null,
      estimatedBiasUs: null,
      candidateSolutions: [],
      residuals: [],
      maxResidual: null,
      converged: false,
      iterations: 0,
      conditionRatio: 0
    };
  }

  return {
    satelliteCount: sats.length,
    status: 'non-convergent',
    possiblePositionsLabel: 'Solver did not converge for this configuration',
    estimatedReceiver: null,
    estimatedBiasMeters: null,
    estimatedBiasUs: null,
    candidateSolutions: [],
    residuals: [],
    maxResidual: null,
    converged: false,
    iterations: lastNonConv?.iterations ?? 0,
    conditionRatio: lastNonConv?.pivotRatio ?? 0
  };
}
