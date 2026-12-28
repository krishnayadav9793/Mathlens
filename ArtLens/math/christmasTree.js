/**
 * ArtLens Module 10: Creating a Christmas Tree Using Linear Algebra
 * Pure matrix construction, translation, rotation, trunk geometry, and concatenation.
 */

export const TREE_SHAPE_TYPES = [
  { id: 'circle', label: 'Circle' },
  { id: 'hexagon', label: 'Hexagon' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'square', label: 'Square' },
  { id: 'diamond', label: 'Diamond' }
];

export const DEFAULT_TRUNK_MATRIX = [
  [-0.6, 0.6, 0.8, -0.8, -0.6],
  [-0.9, -0.9, -2.2, -2.2, -0.9]
];

export const DEFAULT_TRUNK_PARAMS = {
  topHalfW: 0.6,
  bottomHalfW: 0.8,
  topY: -0.9,
  bottomY: -2.2
};

export function roundVal(v, decimals = 3) {
  const f = 10 ** decimals;
  const r = Math.round(v * f) / f;
  return Object.is(r, -0) ? 0 : r;
}

/**
 * Generates an origin-centred 2 x n coordinate matrix A for Circle, Hexagon,
 * Triangle, Square, or Diamond, scaled by radius r and rotated by rotationDeg.
 */
export function createBaseShapeMatrix({
  shapeType = 'circle',
  radius = 1,
  circleSamples = 32,
  rotationDeg = 0
} = {}) {
  const r = Math.max(0.1, Number(radius) || 1);
  let angles = [];

  if (shapeType === 'hexagon') {
    // Pointy-top regular hexagon (30 deg offset) nests cleanly in triangular rows
    angles = Array.from({ length: 6 }, (_, i) => Math.PI / 6 + (i * 2 * Math.PI) / 6);
  } else if (shapeType === 'triangle') {
    // Upright equilateral triangle (vertex at 90 deg)
    angles = Array.from({ length: 3 }, (_, i) => Math.PI / 2 + (i * 2 * Math.PI) / 3);
  } else if (shapeType === 'square') {
    // Axis-aligned square (corners at 45, 135, 225, 315 deg)
    angles = Array.from({ length: 4 }, (_, i) => Math.PI / 4 + (i * 2 * Math.PI) / 4);
  } else if (shapeType === 'diamond') {
    // Diamond (corners at 0, 90, 180, 270 deg)
    angles = Array.from({ length: 4 }, (_, i) => (i * 2 * Math.PI) / 4);
  } else {
    const n = Math.max(8, Math.min(72, Math.round(circleSamples)));
    angles = Array.from({ length: n }, (_, i) => (i * 2 * Math.PI) / n);
  }

  const rotRad = ((Number(rotationDeg) || 0) * Math.PI) / 180;
  const cosA = Math.cos(rotRad);
  const sinA = Math.sin(rotRad);

  const rowX = [];
  const rowY = [];

  for (const theta of angles) {
    const ux = r * Math.cos(theta);
    const uy = r * Math.sin(theta);
    const rx = ux * cosA - uy * sinA;
    const ry = ux * sinA + uy * cosA;
    rowX.push(roundVal(rx, 4));
    rowY.push(roundVal(ry, 4));
  }

  return [rowX, rowY];
}

/**
 * Computes the triangular packing centres C1..CK for `rows` rows.
 * Default PDF parameters: rows=4, radius=1, hSepRel=2, vSepRel=sqrt(3)
 * produce C1=(0, 3*sqrt(3)) down to C7=(-3,0), C8=(-1,0), C9=(1,0), C10=(3,0).
 */
export function computeTreeCentres({
  rows = 4,
  radius = 1,
  hSepRel = 2,
  vSepRel = Math.sqrt(3)
} = {}) {
  const rowCount = Math.max(1, Math.min(7, Math.round(rows)));
  const r = Math.max(0.1, Number(radius) || 1);
  const dx = (Number(hSepRel) || 2) * r;
  const dy = (Number(vSepRel) || Math.sqrt(3)) * r;

  const centres = [];
  let idx = 1;

  for (let row = 1; row <= rowCount; row++) {
    const ty = (rowCount - row) * dy;
    for (let j = 0; j < row; j++) {
      const tx = (j - (row - 1) / 2) * dx;
      centres.push({
        index: idx,
        label: `C${idx}`,
        row,
        col: j + 1,
        tx: roundVal(tx, 4),
        ty: roundVal(ty, 4)
      });
      idx++;
    }
  }

  return centres;
}

/**
 * Creates the 2 x n constant translation matrix Ti for offset (tx, ty)
 * and computes Ai = A + Ti.
 */
export function translateShapeMatrix(baseMatrix, tx, ty) {
  const n = baseMatrix[0]?.length || 0;
  const transX = Array(n).fill(roundVal(tx, 4));
  const transY = Array(n).fill(roundVal(ty, 4));
  const outX = baseMatrix[0].map((x) => roundVal(x + tx, 4));
  const outY = baseMatrix[1].map((y) => roundVal(y + ty, 4));

  return {
    translationMatrix: [transX, transY],
    resultMatrix: [outX, outY]
  };
}

/**
 * Applies a 2D rotation matrix R(angleDeg) to a 2 x n coordinate matrix.
 */
export function rotateMatrix2D(matrix, angleDeg = 0) {
  if (!angleDeg) return [matrix[0].slice(), matrix[1].slice()];
  const rad = (angleDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const outX = [];
  const outY = [];
  for (let i = 0; i < matrix[0].length; i++) {
    const x = matrix[0][i];
    const y = matrix[1][i];
    outX.push(roundVal(x * c - y * s, 4));
    outY.push(roundVal(x * s + y * c, 4));
  }
  return [outX, outY];
}

/**
 * Builds the 2 x 5 trapezium trunk matrix B from symmetric parameters.
 */
export function buildTrunkMatrix({
  topHalfW = 0.6,
  bottomHalfW = 0.8,
  topY = -0.9,
  bottomY = -2.2
} = {}) {
  const tw = roundVal(topHalfW, 3);
  const bw = roundVal(bottomHalfW, 3);
  const ty = roundVal(topY, 3);
  const by = roundVal(bottomY, 3);

  return [
    [-tw, tw, bw, -bw, -tw],
    [ty, ty, by, by, ty]
  ];
}

/**
 * Concatenates an array of 2 x n_i matrices horizontally into M = [A1 A2 ... AK B].
 */
export function concatenateMatrices(matrices = []) {
  const rowX = [];
  const rowY = [];
  const blockSlices = [];

  for (const mat of matrices) {
    if (!mat || !mat[0] || !mat[1]) continue;
    const startCol = rowX.length;
    const len = mat[0].length;
    rowX.push(...mat[0]);
    rowY.push(...mat[1]);
    blockSlices.push({ startCol, endCol: startCol + len - 1, cols: len });
  }

  return {
    matrix: [rowX, rowY],
    totalColumns: rowX.length,
    blockSlices
  };
}

/**
 * Converts a 2 x n matrix [[x...], [y...]] into [[x1, y1], ...] point pairs.
 */
export function matrixToPointPairs(matrix) {
  if (!matrix || !matrix[0] || !matrix[1]) return [];
  const pts = [];
  for (let i = 0; i < matrix[0].length; i++) {
    pts.push([matrix[0][i], matrix[1][i]]);
  }
  return pts;
}

/**
 * Builds the complete Christmas tree dataset:
 * base matrix A, canopy matrices A1..AK, trunk matrix B, and concatenated matrix M.
 */
export function buildChristmasTree({
  shapeType = 'circle',
  radius = 1,
  rows = 4,
  hSepRel = 2,
  vSepRel = Math.sqrt(3),
  rotationDeg = 0,
  rotateWholeTree = false,
  circleSamples = 32,
  trunkMatrix = DEFAULT_TRUNK_MATRIX
} = {}) {
  const baseMatrix = createBaseShapeMatrix({
    shapeType,
    radius,
    circleSamples,
    rotationDeg: rotateWholeTree ? 0 : rotationDeg
  });

  const rawCentres = computeTreeCentres({ rows, radius, hSepRel, vSepRel });

  let canopyItems = rawCentres.map((c) => {
    const { translationMatrix, resultMatrix } = translateShapeMatrix(baseMatrix, c.tx, c.ty);
    return {
      ...c,
      translationMatrix,
      matrix: resultMatrix
    };
  });

  let finalTrunk = [trunkMatrix[0].slice(), trunkMatrix[1].slice()];

  if (rotateWholeTree && rotationDeg !== 0) {
    canopyItems = canopyItems.map((item) => {
      const rotatedCenter = rotateMatrix2D([[item.tx], [item.ty]], rotationDeg);
      return {
        ...item,
        tx: rotatedCenter[0][0],
        ty: rotatedCenter[1][0],
        matrix: rotateMatrix2D(item.matrix, rotationDeg)
      };
    });
    finalTrunk = rotateMatrix2D(finalTrunk, rotationDeg);
  }

  const allMatrices = [...canopyItems.map((item) => item.matrix), finalTrunk];
  const concatenated = concatenateMatrices(allMatrices);

  // Measure bounding box for stable SVG viewport
  const xs = concatenated.matrix[0];
  const ys = concatenated.matrix[1];
  const minX = xs.length ? Math.min(...xs) : -4;
  const maxX = xs.length ? Math.max(...xs) : 4;
  const minY = ys.length ? Math.min(...ys) : -3;
  const maxY = ys.length ? Math.max(...ys) : 7;

  return {
    baseMatrix,
    canopyItems,
    trunkMatrix: finalTrunk,
    fullMatrix: concatenated.matrix,
    totalColumns: concatenated.totalColumns,
    blockSlices: concatenated.blockSlices,
    bounds: { minX, maxX, minY, maxY }
  };
}
