/**
 * GPSLens — Step 7: 3D Positioning & Intersection of Spheres
 * Framework-independent 3D Euclidean distance, sphere equations, and
 * 1/2/3/4-satellite geometric intersection solver under synchronized clocks.
 *
 * Educational Scope:
 * Assumes synchronized satellite and receiver clocks (no clock bias δt;
 * clock bias is deferred to Step 8).
 */

import { assertFiniteNumber } from './positionVectors.js';
import { assertValidDistance } from './singleSatellite.js';
import { assertNonNegativeNumber } from './trilateration.js';

export const EARTH_RADIUS_3D = 5;

/**
 * Default 3D configuration: Earth radius = 5, receiver P = (3, 4, 0) on Earth's surface,
 * and 4 non-coplanar orbital satellites with exact integer distances (6, 6, 6, 10).
 */
export const POSITIONING_3D_DEFAULTS = Object.freeze({
  earthRadius: EARTH_RADIUS_3D,
  receiver: Object.freeze({ x: 3, y: 4, z: 0, label: 'P' }),
  satellites: Object.freeze([
    Object.freeze({ x: 3, y: 4, z: 6, label: 'S1' }),
    Object.freeze({ x: 9, y: 4, z: 0, label: 'S2' }),
    Object.freeze({ x: 3, y: 10, z: 0, label: 'S3' }),
    Object.freeze({ x: 3, y: -4, z: 6, label: 'S4' })
  ])
});

/**
 * Normalizes and validates a 3D vector ({ x, y, z } or [x, y, z]).
 * @param {{ x: number, y: number, z: number } | [number, number, number]} vec
 * @param {string} [name='vector']
 * @returns {{ x: number, y: number, z: number, label?: string }}
 */
export function normalizeVector3D(vec, name = 'vector') {
  if (Array.isArray(vec)) {
    if (vec.length !== 3) {
      throw new RangeError(`${name} tuple must have exactly 3 elements [x, y, z]`);
    }
    return {
      x: assertFiniteNumber(vec[0], `${name}[0]`),
      y: assertFiniteNumber(vec[1], `${name}[1]`),
      z: assertFiniteNumber(vec[2], `${name}[2]`)
    };
  }
  if (!vec || typeof vec !== 'object') {
    throw new TypeError(`${name} must be an object { x, y, z } or 3-element array`);
  }
  const out = {
    x: assertFiniteNumber(vec.x, `${name}.x`),
    y: assertFiniteNumber(vec.y, `${name}.y`),
    z: assertFiniteNumber(vec.z, `${name}.z`)
  };
  if (typeof vec.label === 'string' && vec.label.length > 0) {
    out.label = vec.label;
  }
  return out;
}

export function subtractVectors3D(a, b) {
  const va = normalizeVector3D(a, 'a');
  const vb = normalizeVector3D(b, 'b');
  return { x: va.x - vb.x, y: va.y - vb.y, z: va.z - vb.z };
}

export function dot3D(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function cross3D(a, b) {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x
  };
}

export function l2Norm3D(vec) {
  const v = normalizeVector3D(vec, 'vec');
  return Math.hypot(v.x, v.y, v.z);
}

export function calculateEuclideanDistance3D(a, b) {
  return l2Norm3D(subtractVectors3D(b, a));
}

export function computeSatelliteDistances3D(satellites, receiver) {
  const rec = normalizeVector3D(receiver, 'receiver');
  return satellites.map((sat, i) =>
    calculateEuclideanDistance3D(normalizeVector3D(sat, `satellite[${i}]`), rec)
  );
}

/**
 * Formats a 3D sphere equation (x - cx)^2 + (y - cy)^2 + (z - cz)^2 = r^2.
 */
export function formatSphereEquation(center, radius) {
  const c = normalizeVector3D(center, 'center');
  const r = assertValidDistance(radius);
  const clean = (n) => {
    const v = Number(n.toFixed(2));
    return Object.is(v, -0) ? 0 : v;
  };
  const cx = clean(c.x);
  const cy = clean(c.y);
  const cz = clean(c.z);
  const rSq = clean(r * r);

  const term = (val, axis) => {
    if (val === 0) return `(${axis} - 0)`;
    return val > 0 ? `(${axis} - ${val})` : `(${axis} + ${Math.abs(val)})`;
  };

  const xTerm = term(cx, 'x');
  const yTerm = term(cy, 'y');
  const zTerm = term(cz, 'z');

  return {
    latex: `${xTerm}^2 + ${yTerm}^2 + ${zTerm}^2 = ${rSq}`,
    text: `${xTerm}² + ${yTerm}² + ${zTerm}² = ${rSq}`,
    radiusSquared: rSq
  };
}

/**
 * Constructs two orthonormal basis vectors (u, v) perpendicular to unit normal n.
 */
function buildOrthonormalBasis(n) {
  const helper =
    Math.abs(n.x) < 0.8 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 };
  const rawU = cross3D(n, helper);
  const uLen = Math.hypot(rawU.x, rawU.y, rawU.z) || 1;
  const u = { x: rawU.x / uLen, y: rawU.y / uLen, z: rawU.z / uLen };
  const v = cross3D(n, u);
  return { u, v };
}

/**
 * Intersects two 3D spheres: ||p - c1|| = r1 and ||p - c2|| = r2.
 */
export function intersectTwoSpheres3D(center1, radius1, center2, radius2, epsilon = 1e-9) {
  const c1 = normalizeVector3D(center1, 'center1');
  const c2 = normalizeVector3D(center2, 'center2');
  const r1 = assertValidDistance(radius1);
  const r2 = assertValidDistance(radius2);
  const eps = assertNonNegativeNumber(epsilon, 'epsilon');

  const dx = c2.x - c1.x;
  const dy = c2.y - c1.y;
  const dz = c2.z - c1.z;
  const d = Math.hypot(dx, dy, dz);

  if (!Number.isFinite(d)) {
    throw new RangeError('Sphere center separation exceeds finite floating-point range');
  }

  if (d === 0) {
    if (r1 === 0 && r2 === 0) {
      return { status: 'single-point', points: [{ x: c1.x, y: c1.y, z: c1.z }], circle: null };
    }
    return r1 === r2
      ? { status: 'coincident', points: [], circle: null }
      : { status: 'concentric-disjoint', points: [], circle: null };
  }

  const scale = Math.max(d, r1, r2);
  const sd = d / scale;
  const sr1 = r1 / scale;
  const sr2 = r2 / scale;
  const n = { x: dx / d, y: dy / d, z: dz / d };

  if (sd > sr1 + sr2 + eps) {
    return { status: 'disjoint', points: [], circle: null };
  }
  if (sd < Math.abs(sr1 - sr2) - eps) {
    return { status: 'contained', points: [], circle: null };
  }

  const sa = (sr1 * sr1 - sr2 * sr2 + sd * sd) / (2 * sd);
  const shSq = sr1 * sr1 - sa * sa;

  if (Math.abs(sd - (sr1 + sr2)) <= eps || Math.abs(sd - Math.abs(sr1 - sr2)) <= eps || shSq <= 0) {
    const a = sa * scale;
    const pt = {
      x: c1.x + a * n.x,
      y: c1.y + a * n.y,
      z: c1.z + a * n.z
    };
    return { status: 'tangent', points: [pt], circle: null };
  }

  const a = sa * scale;
  const radius = Math.sqrt(shSq) * scale;
  const center = {
    x: c1.x + a * n.x,
    y: c1.y + a * n.y,
    z: c1.z + a * n.z
  };
  const { u, v } = buildOrthonormalBasis(n);

  return {
    status: 'circle',
    points: [],
    circle: { center, radius, normal: n, u, v }
  };
}

function pointMatchesSphere(pt, center, radius, tol, localScale = 0) {
  const dist = calculateEuclideanDistance3D(pt, center);
  const scale = radius === 0 ? localScale : Math.max(dist, radius, localScale);
  // Geometric tolerance is strictly governed by local problem scale, never world-origin offset.
  // A minimal 8 * EPSILON * scale floor covers IEEE-754 arithmetic rounding inside the local frame.
  const effectiveTol = Math.max(tol * scale, 8 * Number.EPSILON * scale);
  return Math.abs(dist - radius) <= effectiveTol;
}

/**
 * Verifies that a world-space candidate point satisfies all sphere equations
 * after translating from the local frame back into IEEE-754 world coordinates.
 * Distinguishes coordinate-representation loss at extreme offsets (e.g. 1e16)
 * from valid intersections.
 */
function satisfiesWorldSphereConstraints(worldPt, sats, radii, tol, localScale) {
  return sats.every((sat, idx) => {
    const r = radii[idx];
    const dist = calculateEuclideanDistance3D(worldPt, sat);
    const scale = r === 0 ? localScale : Math.max(dist, r, localScale);
    const effectiveTol = Math.max(tol * scale, 8 * Number.EPSILON * scale);
    return Math.abs(dist - r) <= effectiveTol;
  });
}

function translatePoint3D(pt, offset) {
  return { x: pt.x + offset.x, y: pt.y + offset.y, z: pt.z + offset.z };
}

function translateCircle3D(circle, offset) {
  if (!circle) return null;
  return {
    ...circle,
    center: translatePoint3D(circle.center, offset)
  };
}

/**
 * Intersects three 3D spheres by working in a local coordinate frame anchored at s1
 * for translation invariance, then intersecting the 2-sphere circle with the 3rd sphere.
 *
 * Tolerance semantics:
 * `status: 'unique'` indicates a solution accepted within the configured relative tolerance
 * (`tol`, default `1e-7` scaled by local geometry), not necessarily an exact zero-residual
 * intersection. Pass a stricter `tol` (e.g. `1e-12` or `0`) when tighter discrimination is needed.
 */
export function intersectThreeSpheres3D(s1, r1, s2, r2, s3, r3, tol = 1e-7) {
  const c1 = normalizeVector3D(s1, 's1');
  const c2 = normalizeVector3D(s2, 's2');
  const c3 = normalizeVector3D(s3, 's3');
  const rad1 = assertValidDistance(r1);
  const rad2 = assertValidDistance(r2);
  const rad3 = assertValidDistance(r3);
  const tolerance = assertNonNegativeNumber(tol, 'tol');

  // Translate to local frame anchored at c1 so geometric scales and tolerances
  // are independent of world-space translation.
  const lc1 = { x: 0, y: 0, z: 0 };
  const lc2 = subtractVectors3D(c2, c1);
  const lc3 = subtractVectors3D(c3, c1);
  const localGeomScale = Math.max(
    rad1,
    rad2,
    rad3,
    l2Norm3D(lc2),
    l2Norm3D(lc3),
    calculateEuclideanDistance3D(lc2, lc3)
  );

  const two = intersectTwoSpheres3D(lc1, rad1, lc2, rad2);
  if (two.status === 'disjoint' || two.status === 'contained' || two.status === 'concentric-disjoint') {
    return { status: 'no-intersection', points: [], circle: null };
  }
  if (two.status === 'single-point' || two.status === 'tangent') {
    const lpt = two.points[0];
    if (!pointMatchesSphere(lpt, lc3, rad3, tolerance, localGeomScale)) {
      return { status: 'no-intersection', points: [], circle: null };
    }
    const pt = translatePoint3D(lpt, c1);
    if (!satisfiesWorldSphereConstraints(pt, [c1, c2, c3], [rad1, rad2, rad3], tolerance, localGeomScale)) {
      return { status: 'indeterminate', points: [], circle: null };
    }
    return { status: 'unique', points: [pt], circle: null };
  }
  if (two.status === 'coincident') {
    const pair13 = intersectTwoSpheres3D(lc1, rad1, lc3, rad3);
    if (pair13.status === 'circle') {
      return { status: 'infinite-circle', points: [], circle: translateCircle3D(pair13.circle, c1) };
    }
    if (pair13.status === 'tangent' || pair13.status === 'single-point') {
      const pt = translatePoint3D(pair13.points[0], c1);
      if (!satisfiesWorldSphereConstraints(pt, [c1, c2, c3], [rad1, rad2, rad3], tolerance, localGeomScale)) {
        return { status: 'indeterminate', points: [], circle: null };
      }
      return { status: 'unique', points: [pt], circle: null };
    }
    if (pair13.status === 'coincident') {
      return { status: 'infinite-sphere', points: [], circle: null };
    }
    return { status: 'no-intersection', points: [], circle: null };
  }

  const { center, radius, u, v } = two.circle;
  const w = subtractVectors3D(center, lc3);
  const wNorm = l2Norm3D(w);
  const lengthScale = Math.max(rad1, rad2, rad3, radius, wNorm);
  const sr = radius / lengthScale;
  const srad3 = rad3 / lengthScale;
  const sw = { x: w.x / lengthScale, y: w.y / lengthScale, z: w.z / lengthScale };
  const A = 2 * sr * dot3D(sw, u);
  const B = 2 * sr * dot3D(sw, v);
  const C = srad3 * srad3 - dot3D(sw, sw) - sr * sr;
  const R = Math.hypot(A, B);
  const worldCircle = translateCircle3D(two.circle, c1);

  if (R <= tolerance) {
    return Math.abs(C) <= tolerance
      ? { status: 'infinite-circle', points: [], circle: worldCircle }
      : { status: 'no-intersection', points: [], circle: null };
  }

  const ratio = C / R;
  if (ratio > 1 + tolerance || ratio < -1 - tolerance) {
    return { status: 'no-intersection', points: [], circle: null };
  }

  const phi = Math.atan2(B, A);
  if (Math.abs(ratio - 1) <= tolerance || Math.abs(ratio + 1) <= tolerance) {
    const theta = ratio > 0 ? phi : phi + Math.PI;
    const pt = translatePoint3D(
      {
        x: center.x + radius * (Math.cos(theta) * u.x + Math.sin(theta) * v.x),
        y: center.y + radius * (Math.cos(theta) * u.y + Math.sin(theta) * v.y),
        z: center.z + radius * (Math.cos(theta) * u.z + Math.sin(theta) * v.z)
      },
      c1
    );
    if (!satisfiesWorldSphereConstraints(pt, [c1, c2, c3], [rad1, rad2, rad3], tolerance, localGeomScale)) {
      return { status: 'indeterminate', points: [], circle: worldCircle };
    }
    return { status: 'unique', points: [pt], circle: worldCircle };
  }

  const clamped = Math.max(-1, Math.min(1, ratio));
  const delta = Math.acos(clamped);
  const ptAt = (theta) =>
    translatePoint3D(
      {
        x: center.x + radius * (Math.cos(theta) * u.x + Math.sin(theta) * v.x),
        y: center.y + radius * (Math.cos(theta) * u.y + Math.sin(theta) * v.y),
        z: center.z + radius * (Math.cos(theta) * u.z + Math.sin(theta) * v.z)
      },
      c1
    );

  const pts = [ptAt(phi + delta), ptAt(phi - delta)];
  if (!pts.every((pt) => satisfiesWorldSphereConstraints(pt, [c1, c2, c3], [rad1, rad2, rad3], tolerance, localGeomScale))) {
    return { status: 'indeterminate', points: [], circle: worldCircle };
  }

  return {
    status: 'two-points',
    points: pts,
    circle: worldCircle
  };
}

/**
 * Checks whether 4 satellites are non-coplanar (suitable 3D geometry).
 */
function isFourTupleNonCoplanar(s1, s2, s3, s4, tol) {
  const v1 = subtractVectors3D(s2, s1);
  const v2 = subtractVectors3D(s3, s1);
  const v3 = subtractVectors3D(s4, s1);
  const n1 = l2Norm3D(v1);
  const n2 = l2Norm3D(v2);
  const n3 = l2Norm3D(v3);
  if (n1 === 0 || n2 === 0 || n3 === 0) return false;
  const u1 = { x: v1.x / n1, y: v1.y / n1, z: v1.z / n1 };
  const u2 = { x: v2.x / n2, y: v2.y / n2, z: v2.z / n2 };
  const u3 = { x: v3.x / n3, y: v3.y / n3, z: v3.z / n3 };
  const normalizedVol = Math.abs(dot3D(u1, cross3D(u2, u3)));
  return normalizedVol > tol;
}

export function areSatellitesNonCoplanar(satellites, tol = 1e-8) {
  if (!Array.isArray(satellites) || satellites.length < 4) return false;
  const sats = satellites.map((s, i) => normalizeVector3D(s, `s${i + 1}`));
  if (sats.length === 4) {
    return isFourTupleNonCoplanar(sats[0], sats[1], sats[2], sats[3], tol);
  }

  const n = sats.length;
  if (n <= 8) {
    for (let i = 0; i < n - 3; i++) {
      for (let j = i + 1; j < n - 2; j++) {
        for (let k = j + 1; k < n - 1; k++) {
          for (let l = k + 1; l < n; l++) {
            if (isFourTupleNonCoplanar(sats[i], sats[j], sats[k], sats[l], tol)) {
              return true;
            }
          }
        }
      }
    }
    return false;
  }

  // For larger constellations, find a well-spaced 4-tuple using farthest-point selection
  let a = 0;
  let b = 0;
  let maxDistSq = -1;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const dx = sats[j].x - sats[i].x;
      const dy = sats[j].y - sats[i].y;
      const dz = sats[j].z - sats[i].z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > maxDistSq) {
        maxDistSq = d2;
        a = i;
        b = j;
      }
    }
  }
  if (maxDistSq <= 0) return false;

  const ab = subtractVectors3D(sats[b], sats[a]);
  let c = -1;
  let maxAreaSq = -1;
  for (let i = 0; i < n; i++) {
    if (i === a || i === b) continue;
    const cp = cross3D(ab, subtractVectors3D(sats[i], sats[a]));
    const areaSq = cp.x * cp.x + cp.y * cp.y + cp.z * cp.z;
    if (areaSq > maxAreaSq) {
      maxAreaSq = areaSq;
      c = i;
    }
  }
  if (c === -1 || maxAreaSq <= 0) return false;

  for (let i = 0; i < n; i++) {
    if (i === a || i === b || i === c) continue;
    if (isFourTupleNonCoplanar(sats[a], sats[b], sats[c], sats[i], tol)) {
      return true;
    }
  }
  return false;
}

/**
 * Solves 3D satellite positioning for 1, 2, 3, or 4 satellites with synchronized clocks.
 *
 * Tolerance semantics:
 * `status: 'unique'` means a candidate satisfies all active sphere constraints within the
 * configured relative tolerance (`tol`, default `1e-6` scaled by local geometry) and passes
 * world-space residual verification—not necessarily an exact zero-residual intersection.
 * For example, a zero-radius miss smaller than `tol * localScale` returns `'unique'` under
 * the default tolerance; callers needing stricter discrimination can pass a smaller `tol`
 * (e.g. `solve3DPositioning(satellites, distances, 1e-12)`).
 *
 * @param {Array<{ x: number, y: number, z: number }>} satellites
 * @param {number[]} distances
 * @param {number} [tol=1e-6]
 */
export function solve3DPositioning(satellites, distances, tol = 1e-6) {
  if (!Array.isArray(satellites) || satellites.length < 1 || satellites.length > 4) {
    throw new RangeError('solve3DPositioning supports 1 to 4 satellites');
  }
  if (!Array.isArray(distances) || distances.length !== satellites.length) {
    throw new RangeError('distances length must match satellites length');
  }

  const sats = satellites.map((s, i) => normalizeVector3D(s, `satellite[${i}]`));
  const radii = distances.map((d) => assertValidDistance(d));
  const tolerance = assertNonNegativeNumber(tol, 'tol');

  if (sats.length === 1) {
    return {
      satelliteCount: 1,
      status: radii[0] === 0 ? 'unique' : 'sphere',
      possiblePositionsLabel: radii[0] === 0 ? 'Single point (r = 0)' : 'Surface of a sphere',
      candidatePoints: radii[0] === 0 ? [{ x: sats[0].x, y: sats[0].y, z: sats[0].z }] : [],
      intersectionCircle: null,
      commonSolution: radii[0] === 0 ? { x: sats[0].x, y: sats[0].y, z: sats[0].z } : null,
      isSuitableGeometry: false
    };
  }

  if (sats.length === 2) {
    const two = intersectTwoSpheres3D(sats[0], radii[0], sats[1], radii[1]);
    if (two.status === 'circle') {
      return {
        satelliteCount: 2,
        status: 'circle',
        possiblePositionsLabel: 'Intersection circle, generally',
        candidatePoints: [],
        intersectionCircle: two.circle,
        commonSolution: null,
        isSuitableGeometry: false
      };
    }
    if (two.status === 'tangent' || two.status === 'single-point') {
      const localScale2 = Math.max(radii[0], radii[1], calculateEuclideanDistance3D(sats[0], sats[1]));
      if (!satisfiesWorldSphereConstraints(two.points[0], sats, radii, tolerance, localScale2)) {
        return {
          satelliteCount: 2,
          status: 'indeterminate',
          possiblePositionsLabel: 'Indeterminate (exceeds floating-point coordinate precision)',
          candidatePoints: [],
          intersectionCircle: null,
          commonSolution: null,
          isSuitableGeometry: false
        };
      }
      return {
        satelliteCount: 2,
        status: 'unique',
        possiblePositionsLabel: 'Single tangent point',
        candidatePoints: two.points,
        intersectionCircle: null,
        commonSolution: two.points[0],
        isSuitableGeometry: false
      };
    }
    if (two.status === 'coincident') {
      return {
        satelliteCount: 2,
        status: 'sphere',
        possiblePositionsLabel: 'Coincident spheres (surface of a sphere)',
        candidatePoints: [],
        intersectionCircle: null,
        commonSolution: null,
        isSuitableGeometry: false
      };
    }
    return {
      satelliteCount: 2,
      status: 'no-intersection',
      possiblePositionsLabel: 'No intersection',
      candidatePoints: [],
      intersectionCircle: null,
      commonSolution: null,
      isSuitableGeometry: false
    };
  }

  if (sats.length === 3) {
    const three = intersectThreeSpheres3D(
      sats[0],
      radii[0],
      sats[1],
      radii[1],
      sats[2],
      radii[2],
      tolerance
    );
    if (three.status === 'two-points') {
      return {
        satelliteCount: 3,
        status: 'two-points',
        possiblePositionsLabel: 'Up to two points, generally',
        candidatePoints: three.points,
        intersectionCircle: three.circle,
        commonSolution: null,
        isSuitableGeometry: false
      };
    }
    if (three.status === 'unique') {
      return {
        satelliteCount: 3,
        status: 'unique',
        possiblePositionsLabel: 'Single tangent point',
        candidatePoints: three.points,
        intersectionCircle: three.circle,
        commonSolution: three.points[0],
        isSuitableGeometry: false
      };
    }
    if (three.status === 'infinite-circle' || three.status === 'infinite-sphere') {
      return {
        satelliteCount: 3,
        status: three.status,
        possiblePositionsLabel:
          three.status === 'infinite-circle' ? 'Degenerate (entire circle)' : 'Degenerate (entire sphere)',
        candidatePoints: [],
        intersectionCircle: three.circle,
        commonSolution: null,
        isSuitableGeometry: false
      };
    }
    if (three.status === 'indeterminate') {
      return {
        satelliteCount: 3,
        status: 'indeterminate',
        possiblePositionsLabel: 'Indeterminate (exceeds floating-point coordinate precision)',
        candidatePoints: [],
        intersectionCircle: three.circle,
        commonSolution: null,
        isSuitableGeometry: false
      };
    }
    return {
      satelliteCount: 3,
      status: 'no-intersection',
      possiblePositionsLabel: 'No common intersection',
      candidatePoints: [],
      intersectionCircle: three.circle,
      commonSolution: null,
      isSuitableGeometry: false
    };
  }

  // 4 satellites: solve in local frame anchored at sats[0], then validate world residuals
  const origin = sats[0];
  const lsats = sats.map((s) => subtractVectors3D(s, origin));
  const nonCoplanar = areSatellitesNonCoplanar(sats);
  const localGeomScale4 = Math.max(
    ...radii,
    l2Norm3D(lsats[1]),
    l2Norm3D(lsats[2]),
    l2Norm3D(lsats[3])
  );
  const triples = [
    [0, 1, 2, 3],
    [0, 1, 3, 2],
    [0, 2, 3, 1],
    [1, 2, 3, 0]
  ];

  let bestCircle = null;
  let sawIndeterminate = false;
  for (const [i, j, k, checkIdx] of triples) {
    const three = intersectThreeSpheres3D(
      lsats[i],
      radii[i],
      lsats[j],
      radii[j],
      lsats[k],
      radii[k],
      tolerance
    );
    if (!bestCircle && three.circle) {
      bestCircle = translateCircle3D(three.circle, origin);
    }
    if (three.status === 'indeterminate') {
      sawIndeterminate = true;
    }
    if (three.points.length > 0) {
      const validLocal = three.points.filter((lpt) =>
        pointMatchesSphere(lpt, lsats[checkIdx], radii[checkIdx], tolerance, localGeomScale4)
      );
      const validWorld = validLocal.map((lpt) => translatePoint3D(lpt, origin));
      const allWorld = three.points.map((lpt) => translatePoint3D(lpt, origin));
      const worldCircle = translateCircle3D(three.circle, origin);

      if (validWorld.length === 1) {
        if (!satisfiesWorldSphereConstraints(validWorld[0], sats, radii, tolerance, localGeomScale4)) {
          return {
            satelliteCount: 4,
            status: 'indeterminate',
            possiblePositionsLabel: 'Indeterminate (exceeds floating-point coordinate precision)',
            candidatePoints: [],
            intersectionCircle: worldCircle,
            commonSolution: null,
            isSuitableGeometry: nonCoplanar
          };
        }
        return {
          satelliteCount: 4,
          status: 'unique',
          possiblePositionsLabel: 'Unique position for suitable geometry',
          candidatePoints: allWorld,
          intersectionCircle: worldCircle,
          commonSolution: validWorld[0],
          isSuitableGeometry: nonCoplanar
        };
      }
      if (validWorld.length >= 2) {
        if (!validWorld.every((wp) => satisfiesWorldSphereConstraints(wp, sats, radii, tolerance, localGeomScale4))) {
          return {
            satelliteCount: 4,
            status: 'indeterminate',
            possiblePositionsLabel: 'Indeterminate (exceeds floating-point coordinate precision)',
            candidatePoints: [],
            intersectionCircle: worldCircle,
            commonSolution: null,
            isSuitableGeometry: false
          };
        }
        return {
          satelliteCount: 4,
          status: 'two-points',
          possiblePositionsLabel: 'Ambiguous (coplanar or degenerate geometry leaves 2 points)',
          candidatePoints: validWorld,
          intersectionCircle: worldCircle,
          commonSolution: null,
          isSuitableGeometry: false
        };
      }
      return {
        satelliteCount: 4,
        status: 'no-common-solution',
        possiblePositionsLabel: 'No common intersection for all 4 spheres',
        candidatePoints: allWorld,
        intersectionCircle: worldCircle,
        commonSolution: null,
        isSuitableGeometry: nonCoplanar
      };
    }
  }

  if (sawIndeterminate) {
    return {
      satelliteCount: 4,
      status: 'indeterminate',
      possiblePositionsLabel: 'Indeterminate (exceeds floating-point coordinate precision)',
      candidatePoints: [],
      intersectionCircle: bestCircle,
      commonSolution: null,
      isSuitableGeometry: nonCoplanar
    };
  }

  return {
    satelliteCount: 4,
    status: 'no-common-solution',
    possiblePositionsLabel: nonCoplanar
      ? 'No common intersection'
      : 'Degenerate satellite geometry (coplanar or collinear)',
    candidatePoints: [],
    intersectionCircle: bestCircle,
    commonSolution: null,
    isSuitableGeometry: nonCoplanar
  };
}
