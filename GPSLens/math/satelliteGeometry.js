/**
 * GPSLens — Step 6: Poor Satellite Geometry & Numerical Stability Math
 * Framework-independent 2D geometry, determinant, matrix rank, conditioning,
 * and measurement-error propagation built on top of trilateration.js.
 */

import {
  assertFiniteNumber,
  normalizeVector2D,
  calculateEuclideanDistance
} from './positionVectors.js';
import {
  computeSatelliteDistances,
  deriveLinearTrilaterationSystem,
  solveTrilateration
} from './trilateration.js';

/** Reference configurations from GPSLens3.pdf (Step 6, Cases 1–3). */
export const GEOMETRY_PRESETS = Object.freeze({
  nonCollinear: Object.freeze({
    id: 'non-collinear',
    label: 'Case 1: Non-Collinear',
    satellites: Object.freeze([
      Object.freeze({ x: 0, y: 0, label: 'S1' }),
      Object.freeze({ x: 6, y: 0, label: 'S2' }),
      Object.freeze({ x: 0, y: 8, label: 'S3' })
    ]),
    receiver: Object.freeze({ x: 3, y: 4, label: 'P' })
  }),
  collinear: Object.freeze({
    id: 'collinear',
    label: 'Case 2: Collinear',
    satellites: Object.freeze([
      Object.freeze({ x: 0, y: 0, label: 'S1' }),
      Object.freeze({ x: 6, y: 0, label: 'S2' }),
      Object.freeze({ x: 3, y: 0, label: 'S3' })
    ]),
    receiver: Object.freeze({ x: 3, y: 4, label: 'P' })
  }),
  nearlyCollinear: Object.freeze({
    id: 'nearly-collinear',
    label: 'Case 3: Nearly Collinear',
    satellites: Object.freeze([
      Object.freeze({ x: 0, y: 0, label: 'S1' }),
      Object.freeze({ x: 6, y: 0, label: 'S2' }),
      Object.freeze({ x: 3, y: 0.25, label: 'S3' })
    ]),
    receiver: Object.freeze({ x: 3, y: 4, label: 'P' }),
    defaultH: 0.25
  })
});

/**
 * Computes the rank (0, 1, or 2) of a 2x2 matrix using a scale-aware
 * linear-dependence criterion.
 * @param {[[number, number], [number, number]]} A
 * @returns {0 | 1 | 2}
 */
export function computeMatrixRank2x2(A) {
  const [[a11, a12], [a21, a22]] = A;
  const row1Norm = Math.hypot(a11, a12);
  const row2Norm = Math.hypot(a21, a22);
  const maxRowNorm = Math.max(row1Norm, row2Norm);

  if (maxRowNorm === 0) return 0;

  const det = a11 * a22 - a12 * a21;
  const detScale = row1Norm * row2Norm;
  if (!Number.isFinite(det) || detScale === 0 || Math.abs(det) <= 1e-12 * detScale) {
    return 1;
  }
  return 2;
}

/**
 * Computes the scale-invariant Frobenius condition number ||A||_F * ||A^-1||_F
 * for a 2x2 matrix. Returns Infinity when singular.
 * @param {[[number, number], [number, number]]} A
 * @param {number} determinant
 * @param {boolean} isInvertible
 * @returns {number}
 */
export function computeConditionNumber2x2(A, determinant, isInvertible) {
  if (!isInvertible || determinant === 0) return Infinity;
  const [[a11, a12], [a21, a22]] = A;
  const frobSq = a11 * a11 + a12 * a12 + a21 * a21 + a22 * a22;
  const kappa = frobSq / Math.abs(determinant);
  return Number.isFinite(kappa) ? kappa : Infinity;
}

/**
 * Analyzes 3-satellite geometry, matrix determinant, rank, invertibility,
 * numerical stability, and controlled distance-measurement error propagation.
 *
 * @param {Array<{ x: number, y: number } | [number, number]>} satellites
 * @param {{ x: number, y: number } | [number, number]} receiver
 * @param {number} [measurementError=0] Controlled perturbation applied to d3
 * @returns {{
 *   satellites: Array<{ x: number, y: number }>,
 *   receiver: { x: number, y: number },
 *   distances: number[],
 *   linearSystem: ReturnType<typeof deriveLinearTrilaterationSystem>,
 *   circleSolution: ReturnType<typeof solveTrilateration>,
 *   determinant: number,
 *   rank: 0 | 1 | 2,
 *   isInvertible: boolean,
 *   conditionNumber: number,
 *   classification: 'non-collinear' | 'nearly-collinear' | 'collinear',
 *   errorAnalysis: {
 *     measurementError: number,
 *     noisyDistances: number[],
 *     noisyLinearSystem: ReturnType<typeof deriveLinearTrilaterationSystem>,
 *     noisySolution: { x: number, y: number } | null,
 *     positionError: number | null,
 *     amplificationRatio: number | null
 *   }
 * }}
 */
export function analyzeSatelliteGeometry(satellites, receiver, measurementError = 0) {
  if (!Array.isArray(satellites) || satellites.length !== 3) {
    throw new RangeError('analyzeSatelliteGeometry requires exactly 3 satellites');
  }
  const sats = satellites.map((s, i) => normalizeVector2D(s, `satellite[${i}]`));
  const rec = normalizeVector2D(receiver, 'receiver');
  const err = assertFiniteNumber(measurementError, 'measurementError');

  const distances = computeSatelliteDistances(sats, rec);
  const linearSystem = deriveLinearTrilaterationSystem(sats, distances);
  const circleSolution = solveTrilateration(sats, distances);

  const determinant = linearSystem.determinant;
  const rank = computeMatrixRank2x2(linearSystem.A);
  const isInvertible = rank === 2 && linearSystem.isInvertible;
  const conditionNumber = computeConditionNumber2x2(linearSystem.A, determinant, isInvertible);

  let classification = 'non-collinear';
  if (!isInvertible || rank < 2) {
    classification = 'collinear';
  } else if (conditionNumber >= 20) {
    classification = 'nearly-collinear';
  }

  const noisyD3 = Math.max(0, distances[2] + err);
  const effectiveErr = noisyD3 - distances[2];
  const noisyDistances = [distances[0], distances[1], noisyD3];
  const noisyLinearSystem =
    effectiveErr === 0 ? linearSystem : deriveLinearTrilaterationSystem(sats, noisyDistances);
  const noisySolution = noisyLinearSystem.solution;

  let positionError = null;
  let amplificationRatio = null;
  if (noisySolution) {
    positionError = calculateEuclideanDistance(rec, noisySolution);
    amplificationRatio =
      Math.abs(effectiveErr) > 0 ? positionError / Math.abs(effectiveErr) : 0;
  }

  return {
    satellites: sats,
    receiver: rec,
    distances,
    linearSystem,
    circleSolution,
    determinant,
    rank,
    isInvertible,
    conditionNumber,
    classification,
    errorAnalysis: {
      measurementError: effectiveErr,
      noisyDistances,
      noisyLinearSystem,
      noisySolution,
      positionError,
      amplificationRatio
    }
  };
}
