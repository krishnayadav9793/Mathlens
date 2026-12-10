/**
 * GPSLens — Single-Satellite Positioning & Geometric Locus Math
 * Operates in abstract 2D coordinate units (distinct from physical metres in signalTravelTime.js).
 */

import {
  assertFiniteNumber,
  normalizeVector2D,
  calculateEuclideanDistance
} from './positionVectors.js';

/** Default reference satellite S1 = (4, 4) in abstract coordinate units. */
export const DEFAULT_SATELLITE_S1 = Object.freeze({ x: 4, y: 4, label: 'S1' });

/** Default measured distance r = 3 in abstract coordinate units. */
export const DEFAULT_MEASURED_DISTANCE = 3;

/** Four reference receiver positions at distance 3 from S1 = (4, 4). */
export const REFERENCE_RECEIVER_POSITIONS = Object.freeze({
  A: Object.freeze({ x: 7, y: 4, label: 'A' }),
  B: Object.freeze({ x: 4, y: 7, label: 'B' }),
  C: Object.freeze({ x: 1, y: 4, label: 'C' }),
  D: Object.freeze({ x: 4, y: 1, label: 'D' })
});

/**
 * Validates that a measured distance is a finite non-negative number.
 * @param {number} distance
 * @returns {number}
 */
export function assertValidDistance(distance) {
  const d = assertFiniteNumber(distance, 'distance');
  if (d < 0) {
    throw new RangeError(`distance must be non-negative (received ${d})`);
  }
  return d;
}

/**
 * Computes the circle equation representing the geometric locus of all possible receiver
 * positions at distance r from satellite S = (sx, sy): (x - sx)^2 + (y - sy)^2 = r^2.
 * @param {{ x: number, y: number } | [number, number]} satellite
 * @param {number} distance
 * @returns {{
 *   center: { x: number, y: number },
 *   radius: number,
 *   radiusSquared: number,
 *   isDegeneratePoint: boolean,
 *   implicitText: string,
 *   implicitLatex: string
 * }}
 */
export function getCircleEquation(satellite = DEFAULT_SATELLITE_S1, distance = DEFAULT_MEASURED_DISTANCE) {
  const center = normalizeVector2D(satellite, 'satellite');
  const radius = assertValidDistance(distance);
  const radiusSquared = radius * radius;

  const formatShift = (coord, axis) => {
    if (coord === 0) return axis;
    return coord > 0 ? `(${axis} - ${coord})` : `(${axis} + ${Math.abs(coord)})`;
  };

  const xTerm = formatShift(center.x, 'x');
  const yTerm = formatShift(center.y, 'y');

  return {
    center: { x: center.x, y: center.y },
    radius,
    radiusSquared,
    isDegeneratePoint: radius === 0,
    implicitText: `${xTerm}² + ${yTerm}² = ${radiusSquared}`,
    implicitLatex: `${xTerm}^2 + ${yTerm}^2 = ${radiusSquared}`
  };
}

/**
 * Evaluates a single point on the circle locus using angle parameter θ (in radians):
 * x(θ) = sx + r cos(θ), y(θ) = sy + r sin(θ).
 * @param {{ x: number, y: number } | [number, number]} satellite
 * @param {number} distance
 * @param {number} angleRadians
 * @returns {{ x: number, y: number, angleRadians: number, angleDegrees: number }}
 */
export function pointOnCircleAtAngle(
  satellite = DEFAULT_SATELLITE_S1,
  distance = DEFAULT_MEASURED_DISTANCE,
  angleRadians = 0
) {
  const center = normalizeVector2D(satellite, 'satellite');
  const radius = assertValidDistance(distance);
  const theta = assertFiniteNumber(angleRadians, 'angleRadians');

  return {
    x: center.x + radius * Math.cos(theta),
    y: center.y + radius * Math.sin(theta),
    angleRadians: theta,
    angleDegrees: (theta * 180) / Math.PI
  };
}

/**
 * Generates evenly spaced points along the circle circumference for θ_i = 2πi / numPoints.
 * When distance = 0, returns a single point at the satellite center (or repeated if numPoints > 1?
 * Returning the single degenerate point when distance === 0 avoids redundant overlapping vertices).
 * @param {{ x: number, y: number } | [number, number]} satellite
 * @param {number} distance
 * @param {number} [numPoints=64]
 * @returns {Array<{ x: number, y: number, angleRadians: number, angleDegrees: number }>}
 */
export function generateCirclePoints(
  satellite = DEFAULT_SATELLITE_S1,
  distance = DEFAULT_MEASURED_DISTANCE,
  numPoints = 64
) {
  const center = normalizeVector2D(satellite, 'satellite');
  const radius = assertValidDistance(distance);
  const count = assertFiniteNumber(numPoints, 'numPoints');
  if (!Number.isInteger(count) || count < 1) {
    throw new RangeError(`numPoints must be a positive integer (received ${numPoints})`);
  }

  if (radius === 0) {
    return [{ x: center.x, y: center.y, angleRadians: 0, angleDegrees: 0 }];
  }

  const points = [];
  for (let i = 0; i < count; i++) {
    const theta = (2 * Math.PI * i) / count;
    points.push(pointOnCircleAtAngle(center, radius, theta));
  }
  return points;
}

/**
 * Checks whether a candidate receiver position lies on the satellite's distance locus.
 * @param {{ x: number, y: number } | [number, number]} receiverPosition
 * @param {{ x: number, y: number } | [number, number]} satellite
 * @param {number} expectedDistance
 * @param {number} [tolerance=1e-9]
 * @returns {{
 *   onLocus: boolean,
 *   actualDistance: number,
 *   expectedDistance: number,
 *   residual: number
 * }}
 */
export function isPointOnLocus(
  receiverPosition,
  satellite = DEFAULT_SATELLITE_S1,
  expectedDistance = DEFAULT_MEASURED_DISTANCE,
  tolerance = 1e-9
) {
  const receiver = normalizeVector2D(receiverPosition, 'receiverPosition');
  const sat = normalizeVector2D(satellite, 'satellite');
  const expected = assertValidDistance(expectedDistance);
  const tol = assertFiniteNumber(tolerance, 'tolerance');
  if (tol < 0) {
    throw new RangeError(`tolerance must be non-negative (received ${tol})`);
  }

  const actualDistance = calculateEuclideanDistance(sat, receiver);
  const residual = Math.abs(actualDistance - expected);
  return {
    onLocus: residual <= tol,
    actualDistance,
    expectedDistance: expected,
    residual
  };
}

/**
 * Verifies a map of reference receiver positions against a satellite and expected distance.
 * Defaults to S1 = (4, 4), r = 3, and positions A=(7,4), B=(4,7), C=(1,4), D=(4,1).
 * @param {{ x: number, y: number } | [number, number]} [satellite]
 * @param {number} [expectedDistance]
 * @param {Record<string, { x: number, y: number }>} [positions]
 * @param {number} [tolerance=1e-9]
 * @returns {{
 *   allValid: boolean,
 *   results: Array<{ key: string, position: { x: number, y: number }, onLocus: boolean, actualDistance: number, expectedDistance: number, residual: number }>
 * }}
 */
export function verifyReferencePositions(
  satellite = DEFAULT_SATELLITE_S1,
  expectedDistance = DEFAULT_MEASURED_DISTANCE,
  positions = REFERENCE_RECEIVER_POSITIONS,
  tolerance = 1e-9
) {
  const results = Object.entries(positions).map(([key, pos]) => {
    const check = isPointOnLocus(pos, satellite, expectedDistance, tolerance);
    return {
      key,
      position: normalizeVector2D(pos, key),
      ...check
    };
  });

  return {
    allValid: results.every((r) => r.onLocus),
    results
  };
}
