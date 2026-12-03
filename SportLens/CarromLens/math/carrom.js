/**
 * CarromLens Core Mathematical Engine
 * Pure vector operations for the 10x10 Cartesian Carrom Board.
 * Reuses existing vector arithmetic from Mathlens/src/core/math/qrDecomposition.js
 * and L2 norm from Mathlens/src/core/math/vectorNorms.js.
 */

import { add, subtract, scale, normalize } from '../../../Mathlens/src/core/math/qrDecomposition.js';
import { l2Norm } from '../../../Mathlens/src/core/math/vectorNorms.js';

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

export { add as addVectors, subtract as subtractVectors, scale as scaleVector, l2Norm };
