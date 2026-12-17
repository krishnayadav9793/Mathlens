/**
 * CarromLens Core Mathematical Engine
 * Pure vector operations for the 10x10 Cartesian Carrom Board.
 * Reuses vector arithmetic and norms from shared/core/math.
 */

import { add, subtract, scale, normalize, dot, vectorAngle } from '../../../shared/core/math/qrDecomposition.js';
import { l2Norm } from '../../../shared/core/math/vectorNorms.js';
import { transformPoint } from '../../../shared/core/math/transforms.js';
import { get2DRotationMatrix } from '../../RubikLens/utils/rubikCube.js';

export const BOARD_MIN = 0;
export const BOARD_MAX = 10;
export const BOARD_SIZE = 10;

export const CARROM_POCKETS = [
  { id: 'P1', label: 'P1', position: [0, 10], corner: 'Top-Left' },
  { id: 'P2', label: 'P2', position: [10, 10], corner: 'Top-Right' },
  { id: 'P3', label: 'P3', position: [0, 0], corner: 'Bottom-Left' },
  { id: 'P4', label: 'P4', position: [10, 0], corner: 'Bottom-Right' }
];

export const INITIAL_COIN_POS = [4, 4];
export const INITIAL_STRIKER_POS = [7, 1];
export const INITIAL_DISPLACEMENT = [2, 1];
export const INITIAL_ROTATION_VECTOR = [1, 0];
export const Y_AXIS_VECTOR = [0, 1];

export const ZERO_DISTANCE_EPSILON = 1e-9;

/**
 * Clamps a single coordinate scalar within [BOARD_MIN, BOARD_MAX] without forcing integer rounding.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clampBoardCoord(value, min = BOARD_MIN, max = BOARD_MAX) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

/**
 * Rounds a coordinate to the specified decimal precision (avoiding -0).
 * @param {number} value
 * @param {number} decimals
 * @returns {number}
 */
export function roundCoord(value, decimals = 1) {
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Clamps a 2D vector [x, y] to stay inside the 10x10 carrom board [0, 10] x [0, 10].
 * @param {[number, number]} vec
 * @param {number|null} snapDecimals
 * @returns {[number, number]}
 */
export function clampVectorToBoard(vec, snapDecimals = null) {
  const x = clampBoardCoord(vec[0]);
  const y = clampBoardCoord(vec[1]);
  if (snapDecimals !== null) {
    return [roundCoord(x, snapDecimals), roundCoord(y, snapDecimals)];
  }
  return [x, y];
}

/**
 * Formats a coordinate number cleanly (e.g. 4 instead of 4.0, or up to maxDecimals).
 * @param {number} value
 * @param {number} maxDecimals
 * @returns {string}
 */
export function formatBoardNumber(value, maxDecimals = 2) {
  if (!Number.isFinite(value)) return '0';
  const rounded = roundCoord(value, maxDecimals);
  return Number.isInteger(rounded) ? String(rounded) : String(Number(rounded.toFixed(maxDecimals)));
}

/**
 * Computes Step 2 striker-to-coin direction analysis:
 * - d = C - S
 * - ||d||_2 = sqrt(dx^2 + dy^2)
 * - d_hat = d / ||d||_2 (safely null when ||d||_2 < epsilon)
 * @param {[number, number]} coin
 * @param {[number, number]} striker
 * @returns {{
 *   displacement: [number, number],
 *   distance: number,
 *   unitVector: [number, number] | null,
 *   isZeroDistance: boolean
 * }}
 */
export function computeDirectionAnalysis(coin, striker) {
  const displacement = subtract(coin, striker);
  const distance = l2Norm(displacement);
  const isZeroDistance = distance < ZERO_DISTANCE_EPSILON;
  const unitVector = isZeroDistance ? null : normalize(displacement, ZERO_DISTANCE_EPSILON);

  return {
    displacement,
    distance,
    unitVector,
    isZeroDistance
  };
}

/**
 * Computes the closed-form position C_n = C_0 + n * deltaR.
 * @param {[number, number]} initialCoin
 * @param {[number, number]} deltaR
 * @param {number} stepCount
 * @returns {[number, number]}
 */
export function computeNthPosition(initialCoin, deltaR, stepCount) {
  const totalDisplacement = scale(deltaR, stepCount);
  return add(initialCoin, totalDisplacement);
}

/**
 * Advances the coin by one displacement step: C_{n+1} = C_n + deltaR,
 * clamped to the 10x10 board boundaries.
 * @param {[number, number]} currentCoin
 * @param {[number, number]} deltaR
 * @returns {{
 *   rawNext: [number, number],
 *   nextPosition: [number, number],
 *   wasClamped: boolean,
 *   canAdvance: boolean
 * }}
 */
export function stepCoinPosition(currentCoin, deltaR) {
  const rawNext = add(currentCoin, deltaR);
  const nextPosition = clampVectorToBoard(rawNext, 2);
  const wasClamped =
    Math.abs(rawNext[0] - nextPosition[0]) > 1e-6 ||
    Math.abs(rawNext[1] - nextPosition[1]) > 1e-6;
  const canAdvance =
    Math.abs(nextPosition[0] - currentCoin[0]) > 1e-6 ||
    Math.abs(nextPosition[1] - currentCoin[1]) > 1e-6;

  return {
    rawNext,
    nextPosition,
    wasClamped,
    canAdvance
  };
}

/**
 * Checks whether a 2D point lies within the 10x10 carrom board [0, 10] x [0, 10]
 * within a small floating-point tolerance.
 * @param {[number, number]} vec
 * @param {number} tol
 * @returns {boolean}
 */
export function isWithinBoard(vec, tol = ZERO_DISTANCE_EPSILON) {
  return (
    Number.isFinite(vec[0]) &&
    Number.isFinite(vec[1]) &&
    vec[0] >= BOARD_MIN - tol &&
    vec[0] <= BOARD_MAX + tol &&
    vec[1] >= BOARD_MIN - tol &&
    vec[1] <= BOARD_MAX + tol
  );
}

/**
 * Snaps tiny floating-point noise near 0 or 10 back onto the exact boundary value.
 * @param {[number, number]} vec
 * @param {number} tol
 * @returns {[number, number]}
 */
function snapNearBoundary(vec, tol = ZERO_DISTANCE_EPSILON) {
  const snapScalar = (v) => {
    if (Math.abs(v) < tol) return 0;
    if (Math.abs(v - BOARD_MIN) < tol) return BOARD_MIN;
    if (Math.abs(v - BOARD_MAX) < tol) return BOARD_MAX;
    return v;
  };
  return [snapScalar(vec[0]), snapScalar(vec[1])];
}

/**
 * Finds the exact point on the [0, 10] x [0, 10] boundary where ray `origin + t * delta`
 * (for t in (0, 1]) exits the board. Returns null if `origin + delta` is inside the board.
 * @param {[number, number]} origin
 * @param {[number, number]} delta
 * @returns {[number, number] | null}
 */
export function getBoardExitPoint(origin, delta) {
  const target = add(origin, delta);
  if (isWithinBoard(target)) return null;

  let tMin = 1;
  const checkAxis = (p, d) => {
    if (Math.abs(d) < ZERO_DISTANCE_EPSILON) return;
    if (d < 0) {
      const t = (BOARD_MIN - p) / d;
      if (t >= 0 && t < tMin) tMin = t;
    } else if (d > 0) {
      const t = (BOARD_MAX - p) / d;
      if (t >= 0 && t < tMin) tMin = t;
    }
  };

  checkAxis(origin[0], delta[0]);
  checkAxis(origin[1], delta[1]);

  const exit = add(origin, scale(delta, Math.max(0, Math.min(1, tMin))));
  return clampVectorToBoard(snapNearBoundary(exit));
}

/**
 * Computes the rotated displacement vector d_theta = R(theta) * d0
 * reusing get2DRotationMatrix (rubikCube.js) and transformPoint (transforms.js).
 * @param {[number, number]} baseVector
 * @param {number} angleDeg
 * @returns {{
 *   rotationMatrix: number[][],
 *   rotatedVector: [number, number]
 * }}
 */
export function computeRotatedDisplacement(baseVector, angleDeg) {
  const rotationMatrix = get2DRotationMatrix(angleDeg);
  const rawRotated = transformPoint(rotationMatrix, baseVector);
  const clean = (v) => (Math.abs(v) < 1e-10 ? 0 : v);
  const rotatedVector = [clean(rawRotated[0]), clean(rawRotated[1])];
  return {
    rotationMatrix,
    rotatedVector
  };
}

/**
 * Computes successive positions C_n = C_0 + n * d_theta without clamping out-of-bounds
 * positions onto invalid board coordinates; stops visual placement at the board boundary.
 * @param {[number, number]} initialCoin
 * @param {[number, number]} rotatedVector
 * @param {number} stepCount
 * @returns {{
 *   steps: Array<{ step: number, position: [number, number], inBounds: boolean }>,
 *   validPositions: Array<[number, number]>,
 *   firstOutOfBoundsStep: { step: number, position: [number, number], inBounds: boolean } | null,
 *   boundaryExitPoint: [number, number] | null,
 *   hasOutOfBounds: boolean
 * }}
 */
export function computeRotatedTrajectory(initialCoin, rotatedVector, stepCount) {
  const safeCount = Math.max(0, Math.floor(stepCount));
  const steps = [];
  const validPositions = [];
  let firstOutOfBoundsStep = null;
  let stopped = false;

  for (let n = 0; n <= safeCount; n++) {
    const rawPos = n === 0 ? [...initialCoin] : computeNthPosition(initialCoin, rotatedVector, n);
    const pos = snapNearBoundary(rawPos);
    const inBounds = isWithinBoard(pos);
    const entry = { step: n, position: pos, inBounds };
    steps.push(entry);

    if (!stopped && inBounds) {
      validPositions.push(pos);
    } else if (!stopped && !inBounds) {
      stopped = true;
      firstOutOfBoundsStep = entry;
    }
  }

  let boundaryExitPoint = null;
  if (firstOutOfBoundsStep && validPositions.length > 0) {
    const lastValid = validPositions[validPositions.length - 1];
    boundaryExitPoint = getBoardExitPoint(lastValid, rotatedVector);
  }

  return {
    steps,
    validPositions,
    firstOutOfBoundsStep,
    boundaryExitPoint,
    hasOutOfBounds: firstOutOfBoundsStep !== null
  };
}

/**
 * Returns a human-readable quadrant or axis description for a 2D direction vector.
 * @param {number} dx
 * @param {number} dy
 * @param {number} tol
 * @returns {string}
 */
export function getDirectionQuadrant(dx, dy, tol = ZERO_DISTANCE_EPSILON) {
  const zeroX = Math.abs(dx) < tol;
  const zeroY = Math.abs(dy) < tol;
  if (zeroX && zeroY) return 'At Pocket (0 distance)';
  if (zeroY) return dx > 0 ? 'Positive x-axis (+x)' : 'Negative x-axis (−x)';
  if (zeroX) return dy > 0 ? 'Positive y-axis (+y)' : 'Negative y-axis (−y)';
  if (dx > 0 && dy > 0) return 'Quadrant I (+x, +y)';
  if (dx < 0 && dy > 0) return 'Quadrant II (−x, +y)';
  if (dx < 0 && dy < 0) return 'Quadrant III (−x, −y)';
  return 'Quadrant IV (+x, −y)';
}

/**
 * Step 5: Computes direction vectors d_i = P_i - C, L2 distances ||d_i||_2,
 * unit direction vectors d_hat_i = d_i / ||d_i||_2, and atan2 angles for all 4 pockets.
 * Reuses computeDirectionAnalysis (subtract, l2Norm, normalize).
 * @param {[number, number]} coinPos
 */
export function computeAllPocketDirections(coinPos) {
  const rawList = CARROM_POCKETS.map((pocket) => {
    const analysis = computeDirectionAnalysis(pocket.position, coinPos);
    const { displacement, distance, unitVector, isZeroDistance } = analysis;

    let angleRad = null;
    let angleDeg = null;
    let angleCCWDeg = null;
    if (!isZeroDistance) {
      angleRad = Math.atan2(displacement[1], displacement[0]);
      const deg = (angleRad * 180) / Math.PI;
      angleDeg = Math.abs(deg) < 1e-10 ? 0 : deg;
      const ccw = ((angleDeg % 360) + 360) % 360;
      angleCCWDeg = Math.abs(ccw - 360) < 1e-10 || Math.abs(ccw) < 1e-10 ? 0 : ccw;
    }

    return {
      ...pocket,
      displacement,
      distance,
      unitVector,
      isZeroDistance,
      angleRad,
      angleDeg,
      angleCCWDeg,
      quadrant: getDirectionQuadrant(displacement[0], displacement[1])
    };
  });

  const minDistance = Math.min(...rawList.map((p) => p.distance));
  const maxDistance = Math.max(...rawList.map((p) => p.distance));

  const pockets = rawList.map((p) => ({
    ...p,
    isNearest: Math.abs(p.distance - minDistance) <= 1e-6,
    isLongest: Math.abs(p.distance - maxDistance) <= 1e-6
  }));

  return {
    pockets,
    nearestIds: pockets.filter((p) => p.isNearest).map((p) => p.id),
    longestIds: pockets.filter((p) => p.isLongest).map((p) => p.id),
    minDistance,
    maxDistance
  };
}

/**
 * Step 6: Identifies the best-aligned pocket(s) for movement angle theta using
 * d_theta = [cos theta, sin theta] (via Step 4 computeRotatedDisplacement),
 * pocket unit vectors d_hat_i (via Step 5 computeAllPocketDirections),
 * and dot product / acos alignment (via shared dot and vectorAngle).
 * @param {[number, number]} coinPos
 * @param {number} angleDeg
 */
export function computePocketAlignments(coinPos, angleDeg) {
  const { rotatedVector: dTheta } = computeRotatedDisplacement(INITIAL_ROTATION_VECTOR, angleDeg);
  const { pockets: pocketDirs } = computeAllPocketDirections(coinPos);

  const enriched = pocketDirs.map((pocket) => {
    if (pocket.isZeroDistance || !pocket.unitVector) {
      return {
        ...pocket,
        dotProduct: null,
        phiRad: null,
        phiDeg: null
      };
    }

    const dotVal = dot(pocket.unitVector, dTheta);
    const { rad, deg, cos } = vectorAngle(pocket.unitVector, dTheta);
    return {
      ...pocket,
      dotProduct: Math.abs(dotVal) < 1e-10 ? 0 : cos,
      phiRad: rad,
      phiDeg: Math.abs(deg) < 1e-10 ? 0 : deg
    };
  });

  const valid = enriched.filter((p) => !p.isZeroDistance && p.dotProduct !== null);
  const maxDot = valid.length > 0 ? Math.max(...valid.map((p) => p.dotProduct)) : null;
  const minPhiDeg = valid.length > 0 ? Math.min(...valid.map((p) => p.phiDeg)) : null;

  const pockets = enriched.map((p) => ({
    ...p,
    isBestAligned:
      !p.isZeroDistance &&
      p.dotProduct !== null &&
      maxDot !== null &&
      Math.abs(p.dotProduct - maxDot) <= 1e-6
  }));

  const atPocket = pockets.find((p) => p.isZeroDistance);

  return {
    dTheta,
    pockets,
    bestPocketIds: pockets.filter((p) => p.isBestAligned).map((p) => p.id),
    maxDot,
    minPhiDeg,
    coinAtPocketId: atPocket ? atPocket.id : null
  };
}

export {
  add as addVectors,
  subtract as subtractVectors,
  scale as scaleVector,
  l2Norm,
  transformPoint,
  get2DRotationMatrix,
  dot,
  vectorAngle
};
