/**
 * LogoLens 2D Linear Algebra & Matrix Operations Engine
 * Pure JS, dependency-free, works identically in browser & Node tests.
 */

import { TransformMatrices } from '../../shared/core/math/transforms.js';

export const roundVal = (n, decimals = 3) => {
  const f = 10 ** decimals;
  const r = Math.round(n * f) / f;
  return Object.is(r, -0) ? 0 : r;
};

export const matrices = {
  identity: () => TransformMatrices.identity(),
  scale: (sx = 1, sy = sx) => [
    [Number(sx), 0],
    [0, Number(sy)]
  ],
  rotate: (degrees = 0) => {
    const rad = (Number(degrees) * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [
      [c, -s],
      [s, c]
    ];
  },
  reflectX: () => TransformMatrices.reflectX(),
  reflectY: () => TransformMatrices.reflectY(),
  reflectYEqX: () => [
    [0, 1],
    [1, 0]
  ],
  reflectYEqNegX: () => [
    [0, -1],
    [-1, 0]
  ],
  reflectByAxis: (axis = 'none') => {
    if (axis === 'x') return matrices.reflectX();
    if (axis === 'y') return matrices.reflectY();
    if (axis === 'y=x') return matrices.reflectYEqX();
    if (axis === 'y=-x') return matrices.reflectYEqNegX();
    return matrices.identity();
  },
  shearX: (k = 0) => TransformMatrices.shearX(Number(k)),
  shearY: (k = 0) => TransformMatrices.shearY(Number(k))
};

export function multiply2x2(A, B) {
  return [
    [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
    [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]
  ];
}

export function composeMatrices(list = []) {
  return list.reduce((acc, M) => multiply2x2(M, acc), matrices.identity());
}

export function determinant2x2(M) {
  return M[0][0] * M[1][1] - M[0][1] * M[1][0];
}

export function isInvertible2x2(M, eps = 1e-6) {
  return Math.abs(determinant2x2(M)) > eps;
}

export function isAreaPreserving(M, eps = 1e-3) {
  return Math.abs(Math.abs(determinant2x2(M)) - 1) < eps;
}

export function isShapePreserving(M, eps = 1e-3) {
  // Similarity check: columns orthogonal and equal nonzero length
  const c1x = M[0][0];
  const c1y = M[1][0];
  const c2x = M[0][1];
  const c2y = M[1][1];
  const len1Sq = c1x * c1x + c1y * c1y;
  const len2Sq = c2x * c2x + c2y * c2y;
  const dot = c1x * c2x + c1y * c2y;
  return len1Sq > eps && Math.abs(len1Sq - len2Sq) < eps && Math.abs(dot) < eps;
}

/**
 * Computes centroid / bounding-box center of a list of [x, y] points.
 */
export function computeBounds(points = []) {
  if (!points.length) {
    return { minX: 0, maxX: 0, minY: 0, maxY: 0, cx: 0, cy: 0, width: 0, height: 0 };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of points) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    width: maxX - minX,
    height: maxY - minY
  };
}

/**
 * Applies a 2×2 matrix M to points [[x,y], ...], optionally around a custom pivot [px, py].
 */
export function applyMatrix(M, points = [], pivot = [0, 0]) {
  const [px, py] = pivot;
  return points.map(([x, y]) => {
    const dx = x - px;
    const dy = y - py;
    return [
      M[0][0] * dx + M[0][1] * dy + px,
      M[1][0] * dx + M[1][1] * dy + py
    ];
  });
}

/**
 * Translates points by vector t = [tx, ty] (models A + t·1ᵀ).
 */
export function translatePoints(points = [], tx = 0, ty = 0) {
  return points.map(([x, y]) => [x + Number(tx), y + Number(ty)]);
}

/**
 * Converts point list [[x,y], ...] into a 2×N coordinate matrix [[x1..xN], [y1..yN]].
 */
export function pointsToMatrix(points = []) {
  return [
    points.map(([x]) => roundVal(x, 2)),
    points.map(([, y]) => roundVal(y, 2))
  ];
}

/**
 * Converts a 2×N coordinate matrix back into [[x,y], ...].
 */
export function matrixToPoints(mat = [[], []]) {
  const xs = mat[0] || [];
  const ys = mat[1] || [];
  const n = Math.min(xs.length, ys.length);
  const pts = [];
  for (let i = 0; i < n; i++) {
    pts.push([Number(xs[i]), Number(ys[i])]);
  }
  return pts;
}

/**
 * Concatenates multiple glyphs horizontally: L = [A₁ | A₂ | ...], offsetting edge indices.
 */
export function concatenateGlyphs(glyphs = []) {
  const points = [];
  const edges = [];
  let offset = 0;

  for (const g of glyphs) {
    const gPts = g.points || [];
    const gEdges = g.edges || [];
    for (const p of gPts) points.push([p[0], p[1]]);
    for (const [a, b] of gEdges) edges.push([a + offset, b + offset]);
    offset += gPts.length;
  }

  return { points, edges };
}

/**
 * Tests whether M1·M2·A equals M2·M1·A within tolerance.
 */
export function checkCommutativity(M1, M2, points = [], pivot = [0, 0], eps = 1e-3) {
  const M12 = multiply2x2(M1, M2);
  const M21 = multiply2x2(M2, M1);
  const out12 = applyMatrix(M12, points, pivot);
  const out21 = applyMatrix(M21, points, pivot);

  let maxDiff = 0;
  for (let i = 0; i < Math.min(out12.length, out21.length); i++) {
    const d = Math.hypot(out12[i][0] - out21[i][0], out12[i][1] - out21[i][1]);
    if (d > maxDiff) maxDiff = d;
  }

  return {
    M12,
    M21,
    points12: out12,
    points21: out21,
    maxDiff: roundVal(maxDiff, 4),
    isCommutative: maxDiff <= eps
  };
}

/**
 * Generates a KaTeX matrix string for a 2D numeric matrix.
 */
export function toLatexMatrix(mat = [], decimals = 2, maxCols = 16) {
  if (!mat.length) return '\\begin{bmatrix}\\end{bmatrix}';
  const truncated = mat[0].length > maxCols;
  const rows = mat.map((row) => {
    const slice = truncated ? row.slice(0, maxCols) : row;
    const formatted = slice.map((v) => String(roundVal(Number(v), decimals)));
    if (truncated) formatted.push('\\cdots');
    return formatted.join(' & ');
  });
  return `\\begin{bmatrix} ${rows.join(' \\\\ ')} \\end{bmatrix}`;
}

/**
 * Builds a transform matrix from UI parameters in standard order: R · H · M · S.
 */
export function buildTransformMatrix({
  sx = 1,
  sy = 1,
  angleDeg = 0,
  reflectionAxis = 'none',
  shearX = 0,
  shearY = 0
} = {}) {
  const S = matrices.scale(sx, sy);
  const M = matrices.reflectByAxis(reflectionAxis);
  const H = multiply2x2(matrices.shearY(shearY), matrices.shearX(shearX));
  const R = matrices.rotate(angleDeg);
  return {
    S,
    M,
    H,
    R,
    combined: composeMatrices([S, M, H, R])
  };
}
