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

function gcdInt(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function formatScalarLatex(value) {
  const rounded = Number(value.toFixed(4));
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

function formatFractionLatex(numerator, denominator) {
  const value = numerator / denominator;
  if (Math.abs(value) < 1e-12) return '0';

  const nInt = Math.round(numerator);
  const dInt = Math.round(denominator);
  if (
    Math.abs(numerator - nInt) < 1e-9 &&
    Math.abs(denominator - dInt) < 1e-9 &&
    dInt !== 0 &&
    Math.abs(nInt) <= 1e6 &&
    Math.abs(dInt) <= 1e6
  ) {
    const sign = (nInt < 0) !== (dInt < 0) ? -1 : 1;
    const absN = Math.abs(nInt);
    const absD = Math.abs(dInt);
    const g = gcdInt(absN, absD);
    const sn = absN / g;
    const sd = absD / g;
    if (sd === 1) return `${sign < 0 ? '-' : ''}${sn}`;
    return `${sign < 0 ? '-' : ''}\\frac{${sn}}{${sd}}`;
  }

  return formatScalarLatex(value);
}

function formatLinearEquation(ax, ay, rhs) {
  const cX = Number(ax.toFixed(4));
  const cY = Number(ay.toFixed(4));
  const cR = Number(rhs.toFixed(4));
  const clean = (v) => (Object.is(v, -0) ? 0 : v);
  const fx = clean(cX);
  const fy = clean(cY);
  const fr = clean(cR);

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
  const lhs = parts.length > 0 ? parts.join(' ') : '0';
  return `${lhs} = ${fr}`;
}

/**
 * Derives the 2x2 linear system AX = b obtained by subtracting the 1st satellite
 * distance equation from the 2nd and 3rd equations, and solves X = A^{-1} b when
 * A is invertible.
 *
 * For S_i = (x_i, y_i) and distance d_i:
 *   2(x_2 - x_1)x + 2(y_2 - y_1)y = (d_1^2 - d_2^2) + (x_2^2 + y_2^2 - x_1^2 - y_1^2)
 *   2(x_3 - x_1)x + 2(y_3 - y_1)y = (d_1^2 - d_3^2) + (x_3^2 + y_3^2 - x_1^2 - y_1^2)
 *
 * @param {Array<{ x: number, y: number } | [number, number]>} satellites
 * @param {number[]} distances
 * @returns {{
 *   satellites: Array<{ x: number, y: number }>,
 *   distances: number[],
 *   linearEquations: Array<{ label: string, ax: number, ay: number, rhs: number, latex: string, text: string }>,
 *   A: [[number, number], [number, number]],
 *   b: [number, number],
 *   determinant: number,
 *   isInvertible: boolean,
 *   inverse: [[number, number], [number, number]] | null,
 *   solution: { x: number, y: number } | null,
 *   latex: { matrixEquation: string, inverse: string | null, solution: string | null }
 * }}
 */
export function deriveLinearTrilaterationSystem(satellites, distances) {
  if (!Array.isArray(satellites) || satellites.length !== 3) {
    throw new RangeError('deriveLinearTrilaterationSystem requires exactly 3 satellites');
  }
  if (!Array.isArray(distances) || distances.length !== 3) {
    throw new RangeError('deriveLinearTrilaterationSystem requires exactly 3 distances');
  }

  const sats = satellites.map((s, i) => normalizeVector2D(s, `satellite[${i}]`));
  const radii = distances.map((d) => assertValidDistance(d));

  const [s1, s2, s3] = sats;
  const [d1, d2, d3] = radii;

  const s1NormSq = s1.x * s1.x + s1.y * s1.y;
  const s2NormSq = s2.x * s2.x + s2.y * s2.y;
  const s3NormSq = s3.x * s3.x + s3.y * s3.y;

  const a11 = 2 * (s2.x - s1.x);
  const a12 = 2 * (s2.y - s1.y);
  const b1 = d1 * d1 - d2 * d2 + (s2NormSq - s1NormSq);

  const a21 = 2 * (s3.x - s1.x);
  const a22 = 2 * (s3.y - s1.y);
  const b2 = d1 * d1 - d3 * d3 + (s3NormSq - s1NormSq);

  const vals = [a11, a12, a21, a22, b1, b2];
  if (vals.some((v) => !Number.isFinite(v))) {
    throw new RangeError('Linear system coefficients exceed finite floating-point range');
  }

  const A = [
    [a11, a12],
    [a21, a22]
  ];
  const b = [b1, b2];

  const eq12Text = formatLinearEquation(a11, a12, b1);
  const eq13Text = formatLinearEquation(a21, a22, b2);

  const linearEquations = [
    { label: 'Eq 2 − Eq 1', ax: a11, ay: a12, rhs: b1, latex: eq12Text, text: eq12Text },
    { label: 'Eq 3 − Eq 1', ax: a21, ay: a22, rhs: b2, latex: eq13Text, text: eq13Text }
  ];

  const determinant = a11 * a22 - a12 * a21;
  const row1Norm = Math.hypot(a11, a12);
  const row2Norm = Math.hypot(a21, a22);
  const detScale = row1Norm * row2Norm;
  const isSingular =
    !Number.isFinite(determinant) ||
    detScale === 0 ||
    Math.abs(determinant) <= 1e-12 * detScale;

  let inverse = null;
  let solution = null;
  let inverseLatex = null;
  let solutionLatex = null;

  if (!isSingular) {
    const inv00 = a22 / determinant;
    const inv01 = -a12 / determinant;
    const inv10 = -a21 / determinant;
    const inv11 = a11 / determinant;
    const solX = inv00 * b1 + inv01 * b2;
    const solY = inv10 * b1 + inv11 * b2;

    if (
      [inv00, inv01, inv10, inv11, solX, solY].every((v) => Number.isFinite(v))
    ) {
      inverse = [
        [inv00, inv01],
        [inv10, inv11]
      ];
      solution = {
        x: Object.is(solX, -0) ? 0 : solX,
        y: Object.is(solY, -0) ? 0 : solY
      };
      inverseLatex = `A^{-1} = \\begin{bmatrix} ${formatFractionLatex(a22, determinant)} & ${formatFractionLatex(-a12, determinant)} \\\\ ${formatFractionLatex(-a21, determinant)} & ${formatFractionLatex(a11, determinant)} \\end{bmatrix}`;
      solutionLatex = `X = A^{-1}b = \\begin{bmatrix} ${formatScalarLatex(solution.x)} \\\\ ${formatScalarLatex(solution.y)} \\end{bmatrix}`;
    }
  }

  const matrixEquation = `\\begin{bmatrix} ${formatScalarLatex(a11)} & ${formatScalarLatex(a12)} \\\\ ${formatScalarLatex(a21)} & ${formatScalarLatex(a22)} \\end{bmatrix} \\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} ${formatScalarLatex(b1)} \\\\ ${formatScalarLatex(b2)} \\end{bmatrix}`;

  return {
    satellites: sats,
    distances: radii,
    linearEquations,
    A,
    b,
    determinant,
    isInvertible: inverse !== null && solution !== null,
    inverse,
    solution,
    latex: {
      matrixEquation,
      inverse: inverseLatex,
      solution: solutionLatex
    }
  };
}
