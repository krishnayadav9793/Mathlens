/**
 * GPSLens — Multi-Satellite Trilateration & Circle Intersection Math
 * Framework-independent 2D circle-circle intersection and 1/2/3-satellite
 * simultaneous equation solver in abstract coordinate units.
 */

import {
  assertFiniteNumber,
  normalizeVector2D,
  calculateEuclideanDistance
} from './positionVectors.js';
import { assertValidDistance } from './singleSatellite.js';

/** Default PDF Step 4 configuration: S1=(0,0), S2=(6,0), S3=(0,8), R=(3,4), r=5. */
export const TRILATERATION_DEFAULTS = Object.freeze({
  satellites: Object.freeze([
    Object.freeze({ x: 0, y: 0, label: 'S1' }),
    Object.freeze({ x: 6, y: 0, label: 'S2' }),
    Object.freeze({ x: 0, y: 8, label: 'S3' })
  ]),
  receiver: Object.freeze({ x: 3, y: 4, label: 'R' }),
  distances: Object.freeze([5, 5, 5])
});

/**
 * Validates that a value is a finite non-negative number (0 is permitted).
 * @param {unknown} value
 * @param {string} name
 * @returns {number}
 */
export function assertNonNegativeNumber(value, name = 'value') {
  const num = assertFiniteNumber(value, name);
  if (num < 0) {
    throw new RangeError(`${name} must be non-negative (received ${num})`);
  }
  return num;
}

/**
 * Formats a circle equation (x - cx)^2 + (y - cy)^2 = r^2 in LaTeX and plain text.
 * @param {{ x: number, y: number } | [number, number]} center
 * @param {number} radius
 * @returns {{ latex: string, text: string, radiusSquared: number }}
 */
export function formatCircleEquation(center, radius) {
  const c = normalizeVector2D(center, 'center');
  const r = assertValidDistance(radius);
  const cx = Number(c.x.toFixed(2));
  const cy = Number(c.y.toFixed(2));
  const rSq = Number((r * r).toFixed(2));

  const termText = (val, axis) => {
    if (val === 0) return `(${axis} - 0)`;
    return val > 0 ? `(${axis} - ${val})` : `(${axis} + ${Math.abs(val)})`;
  };

  const xTerm = termText(cx, 'x');
  const yTerm = termText(cy, 'y');
  return {
    latex: `${xTerm}^2 + ${yTerm}^2 = ${rSq}`,
    text: `${xTerm}² + ${yTerm}² = ${rSq}`,
    radiusSquared: rSq
  };
}

/**
 * Computes exact 2D intersection points of two circles:
 * (x - x1)^2 + (y - y1)^2 = r1^2 and (x - x2)^2 + (y - y2)^2 = r2^2.
 * Handles disjoint, contained, concentric, coincident, tangent (1 point), and 2-point cases.
 *
 * @param {{ x: number, y: number } | [number, number]} center1
 * @param {number} radius1
 * @param {{ x: number, y: number } | [number, number]} center2
 * @param {number} radius2
 * @param {number} [epsilon=1e-12]
 * @returns {{
 *   status: 'two-intersections' | 'tangent' | 'single-point' | 'disjoint' | 'contained' | 'concentric-disjoint' | 'coincident',
 *   points: Array<{ x: number, y: number }>
 * }}
 */
export function intersectTwoCircles(center1, radius1, center2, radius2, epsilon = 1e-12) {
  const c1 = normalizeVector2D(center1, 'center1');
  const c2 = normalizeVector2D(center2, 'center2');
  const r1 = assertValidDistance(radius1);
  const r2 = assertValidDistance(radius2);
  const eps = assertNonNegativeNumber(epsilon, 'epsilon');

  const dx = c2.x - c1.x;
  const dy = c2.y - c1.y;
  const d = Math.hypot(dx, dy);

  if (!Number.isFinite(dx) || !Number.isFinite(dy) || !Number.isFinite(d)) {
    throw new RangeError('Circle center separation exceeds finite floating-point range');
  }

  // Concentricity is an exact property. A tolerance here would erase valid
  // intersections whenever two distinct centers happen to be close together.
  if (d === 0) {
    if (r1 === 0 && r2 === 0) {
      return { status: 'single-point', points: [{ x: c1.x, y: c1.y }] };
    }
    return r1 === r2
      ? { status: 'coincident', points: [] }
      : { status: 'concentric-disjoint', points: [] };
  }

  // Scale all lengths by max(d, r1, r2) to prevent overflow (e.g. 1e200) and underflow (e.g. 1e-200)
  const scale = Math.max(d, r1, r2);
  const sd = d / scale;
  const sr1 = r1 / scale;
  const sr2 = r2 / scale;
  const ux = dx / d;
  const uy = dy / d;

  // If the center separation is below the representable normalized range,
  // equal radii still define two intersections (the chord is almost a diameter).
  // Unequal radii cannot intersect at this scale because their representable
  // difference is many orders larger than d.
  if (sd === 0) {
    if (r1 !== r2) {
      return { status: 'contained', points: [] };
    }
    const halfX = dx / 2;
    const halfY = dy / 2;
    const midX = c1.x + halfX;
    const midY = c1.y + halfY;
    const p1 = { x: midX - uy * r1, y: midY + ux * r1 };
    const p2 = { x: midX + uy * r1, y: midY - ux * r1 };
    for (const pt of [p1, p2]) {
      if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) {
        throw new RangeError('Computed circle intersection exceeds finite floating-point range');
      }
    }
    const points = [p1, p2].sort((a, b) => b.y - a.y || a.x - b.x);
    return { status: 'two-intersections', points };
  }

  const extGap = sd - sr1 - sr2;
  const intGap = Math.abs(sr1 - sr2) - sd;
  if (extGap > eps) {
    return { status: 'disjoint', points: [] };
  }
  if (intGap > eps) {
    return { status: 'contained', points: [] };
  }

  // Factored difference-of-squares avoids unnecessary cancellation. Keep all
  // quadratic work normalized so radii near 1e200 or 1e-200 remain representable.
  const sa = (((sr1 - sr2) * (sr1 + sr2)) + sd * sd) / (2 * sd);
  const shSq = (sr1 - sa) * (sr1 + sa);
  const isExternalTangent = Math.abs(extGap) <= eps;
  const isInternalTangent = sr1 !== sr2 && Math.abs(intGap) <= eps;

  // The radial-gap checks identify tangency at the chosen relative tolerance.
  // A non-tangent secant with a tiny but positive height remains two points.
  if (isExternalTangent || isInternalTangent || shSq === 0) {
    const along = (sa / sd) * dx;
    const across = (sa / sd) * dy;
    const xm = c1.x + along;
    const ym = c1.y + across;
    if (!Number.isFinite(xm) || !Number.isFinite(ym)) {
      throw new RangeError('Computed tangent intersection exceeds finite floating-point range');
    }
    return {
      status: 'tangent',
      points: [{ x: xm, y: ym }]
    };
  }

  if (!Number.isFinite(sa) || !Number.isFinite(shSq) || shSq < 0) {
    throw new RangeError('Circle intersection is not representable with finite precision');
  }

  const alongFactor = sa / sd;
  const xm = c1.x + alongFactor * dx;
  const ym = c1.y + alongFactor * dy;

  const sh = Math.sqrt(shSq);
  const rx = -uy * (sh * scale);
  const ry = ux * (sh * scale);

  const p1 = { x: xm + rx, y: ym + ry };
  const p2 = { x: xm - rx, y: ym - ry };

  for (const pt of [p1, p2]) {
    if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) {
      throw new RangeError('Computed circle intersection exceeds finite floating-point range');
    }
  }

  // Deterministic ordering: higher y first, then lower x (matches (3,4) before (3,-4))
  const sortEps = eps * scale;
  const sorted = [p1, p2].sort((u, v) => {
    if (Math.abs(v.y - u.y) > sortEps) return v.y - u.y;
    return u.x - v.x;
  });

  return {
    status: 'two-intersections',
    points: sorted
  };
}

/**
 * Checks whether a candidate point satisfies all given satellite distance equations within tolerance.
 * @param {{ x: number, y: number }} point
 * @param {Array<{ x: number, y: number }>} satellites
 * @param {number[]} distances
 * @param {number} [tolerance=1e-6]
 * @returns {boolean}
 */
export function satisfiesAllCircles(point, satellites, distances, tolerance = 1e-6) {
  const pt = normalizeVector2D(point, 'point');
  const tol = assertNonNegativeNumber(tolerance, 'tolerance');
  if (!Array.isArray(satellites) || !Array.isArray(distances) || satellites.length !== distances.length) {
    throw new TypeError('satellites and distances must be arrays of equal length');
  }
  return satellites.every((sat, idx) => {
    const center = normalizeVector2D(sat, `satellite[${idx}]`);
    const expected = assertValidDistance(distances[idx]);
    const actual = calculateEuclideanDistance(center, pt);
    if (!Number.isFinite(actual)) {
      throw new RangeError(`Distance to satellite[${idx}] exceeds finite floating-point range`);
    }
    // Relative tolerance preserves meaning at tiny and huge coordinate scales.
    const effectiveTol = tol * Math.max(actual, expected);
    if (!Number.isFinite(effectiveTol)) {
      throw new RangeError('Effective circle tolerance exceeds finite floating-point range');
    }
    return Math.abs(actual - expected) <= effectiveTol;
  });
}

function deduplicatePoints(points, tolerance = 1e-6) {
  const tol = assertNonNegativeNumber(tolerance, 'tolerance');
  const unique = [];
  for (const pt of points) {
    const exists = unique.some((u) => Math.hypot(u.x - pt.x, u.y - pt.y) <= tol);
    if (!exists) unique.push(pt);
  }
  return unique;
}

/**
 * Solves 1-, 2-, or 3-satellite trilateration from satellite positions and measured distances.
 * Distinguishes pairwise circle intersections from the common solution across all active satellites.
 *
 * @param {Array<{ x: number, y: number, label?: string }>} satellites
 * @param {number[]} distances
 * @param {number} [tolerance=1e-6]
 * @returns {{
 *   satelliteCount: number,
 *   status: 'infinite' | 'two-candidates' | 'unique' | 'multiple-common' | 'no-intersection' | 'no-common-solution',
 *   candidatePoints: Array<{ x: number, y: number }>,
 *   pairwiseIntersections: Array<{ pair: string, status: string, points: Array<{ x: number, y: number }> }>,
 *   commonSolution: { x: number, y: number } | null
 * }}
 */
export function solveTrilateration(satellites, distances, tolerance = 1e-6) {
  if (!Array.isArray(satellites) || satellites.length < 1 || satellites.length > 3) {
    throw new RangeError('satellites must be an array of 1 to 3 satellite positions');
  }
  if (!Array.isArray(distances) || distances.length !== satellites.length) {
    throw new RangeError('distances must match the number of satellites');
  }

  const sats = satellites.map((s, i) => normalizeVector2D(s, `satellite[${i}]`));
  const radii = distances.map((r) => assertValidDistance(r));
  const tol = assertNonNegativeNumber(tolerance, 'tolerance');

  if (sats.length === 1) {
    if (radii[0] === 0) {
      const pt = { x: sats[0].x, y: sats[0].y };
      return {
        satelliteCount: 1,
        status: 'unique',
        candidatePoints: [pt],
        pairwiseIntersections: [],
        commonSolution: pt
      };
    }
    return {
      satelliteCount: 1,
      status: 'infinite',
      candidatePoints: [],
      pairwiseIntersections: [],
      commonSolution: null
    };
  }

  if (sats.length === 2) {
    const pair12 = intersectTwoCircles(sats[0], radii[0], sats[1], radii[1]);
    const pairwiseIntersections = [{ pair: 'S1-S2', ...pair12 }];

    if (pair12.status === 'coincident') {
      return {
        satelliteCount: 2,
        status: 'infinite',
        candidatePoints: [],
        pairwiseIntersections,
        commonSolution: null
      };
    }
    if (pair12.points.length === 0) {
      return {
        satelliteCount: 2,
        status: 'no-intersection',
        candidatePoints: [],
        pairwiseIntersections,
        commonSolution: null
      };
    }
    if (pair12.points.length === 1) {
      return {
        satelliteCount: 2,
        status: 'unique',
        candidatePoints: pair12.points,
        pairwiseIntersections,
        commonSolution: pair12.points[0]
      };
    }
    return {
      satelliteCount: 2,
      status: 'two-candidates',
      candidatePoints: pair12.points,
      pairwiseIntersections,
      commonSolution: null
    };
  }

  // 3 satellites: compute all pairwise intersections and filter for common solution
  const pair12 = intersectTwoCircles(sats[0], radii[0], sats[1], radii[1]);
  const pair13 = intersectTwoCircles(sats[0], radii[0], sats[2], radii[2]);
  const pair23 = intersectTwoCircles(sats[1], radii[1], sats[2], radii[2]);

  const pairwiseIntersections = [
    { pair: 'S1-S2', ...pair12 },
    { pair: 'S1-S3', ...pair13 },
    { pair: 'S2-S3', ...pair23 }
  ];

  // If all three circles are identical
  if (
    pair12.status === 'coincident' &&
    pair13.status === 'coincident' &&
    pair23.status === 'coincident'
  ) {
    return {
      satelliteCount: 3,
      status: 'infinite',
      candidatePoints: [],
      pairwiseIntersections,
      commonSolution: null
    };
  }

  const positiveRadii = radii.filter((r) => r > 0);
  const problemScale = positiveRadii.length > 0 ? Math.max(...positiveRadii) : 1;
  const dedupTol = tol === 0 ? 0 : tol * problemScale;

  const allPairwisePoints = deduplicatePoints(
    [...pair12.points, ...pair13.points, ...pair23.points],
    dedupTol
  );

  const commonPoints = allPairwisePoints.filter((pt) => satisfiesAllCircles(pt, sats, radii, tol));

  if (commonPoints.length === 1) {
    return {
      satelliteCount: 3,
      status: 'unique',
      candidatePoints: allPairwisePoints,
      pairwiseIntersections,
      commonSolution: commonPoints[0]
    };
  }

  if (commonPoints.length > 1) {
    return {
      satelliteCount: 3,
      status: 'multiple-common',
      candidatePoints: allPairwisePoints,
      pairwiseIntersections,
      commonSolution: null
    };
  }

  return {
    satelliteCount: 3,
    status: 'no-common-solution',
    candidatePoints: allPairwisePoints,
    pairwiseIntersections,
    commonSolution: null
  };
}

/**
 * Computes Euclidean distances from a receiver to each active satellite.
 * @param {Array<{ x: number, y: number }>} satellites
 * @param {{ x: number, y: number }} receiver
 * @returns {number[]}
 */
export function computeSatelliteDistances(satellites, receiver) {
  const rec = normalizeVector2D(receiver, 'receiver');
  return satellites.map((sat, i) =>
    calculateEuclideanDistance(normalizeVector2D(sat, `satellite[${i}]`), rec)
  );
}
