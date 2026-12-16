/**
 * ArtLens Module 2 Mathematical Engine
 * Step 1: Common pixel grid matrix representation & superposition (A + B + ... = R)
 * Step 2: Parametric coordinate vector addition r(t) = a*r1(t) + b*r2(t)
 */

import { roundCoord, formatCoord } from './shapes.js';

export const GRID_MIN = -6;
export const GRID_MAX = 6;

export const SHAPE_PALETTE = [
  { name: 'Cobalt Blue', value: '#3B82F6' },
  { name: 'Sky Cyan', value: '#0EA5E9' },
  { name: 'Emerald', value: '#10B981' },
  { name: 'Teal Mint', value: '#14B8A6' },
  { name: 'Royal Violet', value: '#8B5CF6' },
  { name: 'Coral Rose', value: '#EC4899' },
  { name: 'Amber', value: '#F59E0B' },
  { name: 'Crimson', value: '#EF4444' }
];

export const OVERLAP_PALETTE = [
  { name: 'Amber Gold', value: '#F59E0B' },
  { name: 'Crimson Red', value: '#EF4444' },
  { name: 'Emerald', value: '#10B981' },
  { name: 'Violet', value: '#8B5CF6' },
  { name: 'Magenta', value: '#EC4899' }
];

export const BASIC_ADDITION_SHAPES = [
  { id: 'circle', label: 'Circle' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'square', label: 'Square' },
  { id: 'ellipse', label: 'Ellipse' },
  { id: 'petal', label: 'Petal' },
  { id: 'polygon', label: 'Polygon' },
  { id: 'dot', label: 'Small Circle (Dot)' }
];

/**
 * Generates smooth 2D polyline points for a given shape definition in [-6, 6]^2.
 */
export function generateShapeOutlinePoints(shape) {
  const {
    type = 'circle',
    x = 0,
    y = 0,
    size = 2.5,
    rotationDeg = 0,
    sides = 5,
    aspectRatio = 0.56,
    samples = 96
  } = shape || {};

  const rad = (rotationDeg * Math.PI) / 180;
  const cosR = Math.cos(rad);
  const sinR = Math.sin(rad);

  const transformLocal = (lx, ly) => [
    roundCoord(x + lx * cosR - ly * sinR, 3),
    roundCoord(y + lx * sinR + ly * cosR, 3)
  ];

  if (type === 'circle' || type === 'dot') {
    const n = type === 'dot' ? 32 : Math.max(36, samples);
    const r = Math.max(0.25, size);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      pts.push(transformLocal(r * Math.cos(a), r * Math.sin(a)));
    }
    return pts;
  }

  if (type === 'ellipse') {
    const n = Math.max(48, samples);
    const rx = Math.max(0.4, size);
    const ry = Math.max(0.3, size * aspectRatio);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      pts.push(transformLocal(rx * Math.cos(a), ry * Math.sin(a)));
    }
    return pts;
  }

  if (type === 'triangle') {
    const pts = [];
    const r = Math.max(0.4, size);
    for (let i = 0; i < 3; i++) {
      const a = Math.PI / 2 + (2 * Math.PI * i) / 3;
      pts.push(transformLocal(r * Math.cos(a), r * Math.sin(a)));
    }
    return pts;
  }

  if (type === 'square') {
    const pts = [];
    const r = Math.max(0.4, size);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (2 * Math.PI * i) / 4;
      pts.push(transformLocal(r * Math.cos(a), r * Math.sin(a)));
    }
    return pts;
  }

  if (type === 'polygon') {
    const n = Math.max(3, Math.min(12, Math.round(sides || 5)));
    const r = Math.max(0.4, size);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 + (2 * Math.PI * i) / n;
      pts.push(transformLocal(r * Math.cos(a), r * Math.sin(a)));
    }
    return pts;
  }

  if (type === 'petal') {
    // Symmetric pointed almond/leaf petal along local Y-axis from -L to +L
    const halfLen = Math.max(0.5, size);
    const halfWidth = halfLen * 0.56;
    const halfSamples = Math.max(16, Math.floor(samples / 2));
    const pts = [];
    for (let i = 0; i < halfSamples; i++) {
      const s = -1 + (2 * i) / halfSamples;
      const ly = s * halfLen;
      const lx = halfWidth * Math.cos((Math.PI / 2) * s);
      pts.push(transformLocal(lx, ly));
    }
    for (let i = 0; i < halfSamples; i++) {
      const s = 1 - (2 * i) / halfSamples;
      const ly = s * halfLen;
      const lx = -halfWidth * Math.cos((Math.PI / 2) * s);
      pts.push(transformLocal(lx, ly));
    }
    return pts;
  }

  return [];
}

/**
 * Shortest distance squared from point (px, py) to line segment (ax, ay)-(bx, by).
 */
function distToSegmentSq(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return (px - ax) * (px - ax) + (py - ay) * (py - ay);
  let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  return (px - projX) * (px - projX) + (py - projY) * (py - projY);
}

/**
 * Ray-casting point-in-polygon check for filled shapes.
 */
function isPointInPolygon(px, py, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0];
    const yi = polygon[i][1];
    const xj = polygon[j][0];
    const yj = polygon[j][1];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Rasterizes a shape onto a G x G binary matrix (entries 0 or 1) over [GRID_MIN, GRID_MAX]^2.
 * Row 0 corresponds to top (+y), Row G-1 corresponds to bottom (-y).
 */
export function rasterizeShapeToGrid(shape, gridSize = 15, domainMin = GRID_MIN, domainMax = GRID_MAX) {
  const size = Math.max(5, Math.min(25, Math.round(gridSize)));
  const span = domainMax - domainMin;
  const cellStep = span / size;
  const halfStrokeSq = (cellStep * 0.50) ** 2;

  const outline = generateShapeOutlinePoints(shape);
  const isFilled = Boolean(shape?.filled) || shape?.type === 'dot';
  const matrix = Array.from({ length: size }, () => Array(size).fill(0));

  if (outline.length === 0) return matrix;

  for (let r = 0; r < size; r++) {
    const cy = domainMax - (r + 0.5) * cellStep;
    for (let c = 0; c < size; c++) {
      const cx = domainMin + (c + 0.5) * cellStep;

      if (isFilled && isPointInPolygon(cx, cy, outline)) {
        matrix[r][c] = 1;
        continue;
      }

      let hit = false;
      for (let i = 0; i < outline.length; i++) {
        const a = outline[i];
        const b = outline[(i + 1) % outline.length];
        if (distToSegmentSq(cx, cy, a[0], a[1], b[0], b[1]) <= halfStrokeSq) {
          hit = true;
          break;
        }
      }
      if (hit) matrix[r][c] = 1;
    }
  }

  return matrix;
}

/**
 * Creates a zero matrix of size rows x cols.
 */
export function createZeroGridMatrix(rows, cols = rows) {
  return Array.from({ length: rows }, () => Array(cols).fill(0));
}

/**
 * Element-wise addition of any number of G x G matrices: R = M1 + M2 + ... + Mk.
 */
export function addGridMatrices(matrices = []) {
  if (!matrices.length) return [];
  const rows = matrices[0].length;
  const cols = matrices[0][0]?.length || 0;
  const result = createZeroGridMatrix(rows, cols);

  for (let mIdx = 0; mIdx < matrices.length; mIdx++) {
    const mat = matrices[mIdx];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        result[r][c] += mat[r]?.[c] || 0;
      }
    }
  }
  return result;
}

/**
 * Checks exact element-wise equality between two 2D matrices.
 */
export function matricesEqual(matA, matB) {
  if (!Array.isArray(matA) || !Array.isArray(matB)) return false;
  if (matA.length !== matB.length) return false;
  for (let r = 0; r < matA.length; r++) {
    if (!Array.isArray(matB[r]) || matA[r].length !== matB[r].length) return false;
    for (let c = 0; c < matA[r].length; c++) {
      if (matA[r][c] !== matB[r][c]) return false;
    }
  }
  return true;
}

/**
 * Computes full superposition state for an array of shape layers.
 */
export function computeSuperposition(shapes = [], gridSize = 15) {
  const visibleShapes = shapes.filter((s) => s && s.visible !== false);

  const layers = visibleShapes.map((shape) => {
    const outline = generateShapeOutlinePoints(shape);
    const matrix = rasterizeShapeToGrid(shape, gridSize);
    const activeCells = matrix.reduce(
      (sum, row) => sum + row.reduce((rowSum, v) => rowSum + (v > 0 ? 1 : 0), 0),
      0
    );
    return {
      shape,
      outline,
      matrix,
      activeCells
    };
  });

  const resultantMatrix =
    layers.length > 0
      ? addGridMatrices(layers.map((l) => l.matrix))
      : createZeroGridMatrix(gridSize, gridSize);

  const contributorsGrid = Array.from({ length: gridSize }, () =>
    Array.from({ length: gridSize }, () => [])
  );

  let overlapCellCount = 0;
  let totalOccupiedCells = 0;
  let maxSum = 0;

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const val = resultantMatrix[r]?.[c] || 0;
      if (val > maxSum) maxSum = val;
      if (val > 0) totalOccupiedCells++;

      const owners = [];
      for (let i = 0; i < layers.length; i++) {
        if (layers[i].matrix[r][c] > 0) {
          owners.push(i);
        }
      }
      contributorsGrid[r][c] = owners;
      if (owners.length >= 2) overlapCellCount++;
    }
  }

  let commutativityVerified = false;
  let sumAB = null;
  let sumBA = null;
  if (layers.length >= 2) {
    sumAB = addGridMatrices([layers[0].matrix, layers[1].matrix]);
    sumBA = addGridMatrices([layers[1].matrix, layers[0].matrix]);
    commutativityVerified = matricesEqual(sumAB, sumBA);
  }

  return {
    gridSize,
    layers,
    resultantMatrix,
    contributorsGrid,
    overlapCellCount,
    totalOccupiedCells,
    maxSum,
    commutativityVerified,
    sumAB,
    sumBA
  };
}

/**
 * Curated presets matching Module 2 PDF examples.
 */
export const SUPERPOSITION_PRESETS = [
  {
    id: 'circle-triangle',
    label: 'Circle + Triangle',
    subtitle: 'PDF Example: A + B',
    overlapColor: '#F59E0B',
    shapes: [
      {
        id: 'shape-a',
        name: 'Circle',
        type: 'circle',
        x: 0,
        y: 0,
        size: 3.1,
        rotationDeg: 0,
        color: '#3B82F6',
        filled: false,
        visible: true
      },
      {
        id: 'shape-b',
        name: 'Triangle',
        type: 'triangle',
        x: 0,
        y: -0.35,
        size: 3.7,
        rotationDeg: 0,
        color: '#14B8A6',
        filled: false,
        visible: true
      }
    ]
  },
  {
    id: 'flower-motif',
    label: 'Flower Motif',
    subtitle: 'Circle + 6 Petals',
    overlapColor: '#F59E0B',
    shapes: [
      {
        id: 'flower-center',
        name: 'Center Circle',
        type: 'circle',
        x: 0,
        y: 0,
        size: 1.15,
        rotationDeg: 0,
        color: '#14B8A6',
        filled: true,
        visible: true
      },
      ...[0, 60, 120, 180, 240, 300].map((deg, idx) => {
        const rad = (deg * Math.PI) / 180;
        const dist = 2.35;
        return {
          id: `flower-petal-${idx + 1}`,
          name: `Petal ${idx + 1}`,
          type: 'petal',
          x: roundCoord(dist * Math.cos(rad), 2),
          y: roundCoord(dist * Math.sin(rad), 2),
          size: 1.45,
          rotationDeg: roundCoord(deg - 90, 1),
          color: '#10B981',
          filled: false,
          visible: true
        };
      })
    ]
  },
  {
    id: 'fish-motif',
    label: 'Fish Motif',
    subtitle: 'Ellipse + Triangle + Small Circle',
    overlapColor: '#EC4899',
    shapes: [
      {
        id: 'fish-body',
        name: 'Body (Ellipse)',
        type: 'ellipse',
        x: 0.9,
        y: 0,
        size: 2.55,
        aspectRatio: 0.56,
        rotationDeg: 0,
        color: '#8B5CF6',
        filled: false,
        visible: true
      },
      {
        id: 'fish-tail',
        name: 'Tail (Triangle)',
        type: 'triangle',
        x: -2.65,
        y: 0,
        size: 1.55,
        rotationDeg: 30,
        color: '#3B82F6',
        filled: false,
        visible: true
      },
      {
        id: 'fish-eye',
        name: 'Eye (Small Circle)',
        type: 'dot',
        x: 2.15,
        y: 0.45,
        size: 0.42,
        rotationDeg: 0,
        color: '#8B5CF6',
        filled: true,
        visible: true
      }
    ]
  },
  {
    id: 'mandala-star',
    label: 'Geometric Mandala',
    subtitle: '4-Shape Superposition',
    overlapColor: '#EF4444',
    shapes: [
      {
        id: 'mandala-ring',
        name: 'Outer Circle',
        type: 'circle',
        x: 0,
        y: 0,
        size: 3.8,
        rotationDeg: 0,
        color: '#3B82F6',
        filled: false,
        visible: true
      },
      {
        id: 'mandala-sq1',
        name: 'Square 0°',
        type: 'square',
        x: 0,
        y: 0,
        size: 3.6,
        rotationDeg: 0,
        color: '#F59E0B',
        filled: false,
        visible: true
      },
      {
        id: 'mandala-sq2',
        name: 'Square 45°',
        type: 'square',
        x: 0,
        y: 0,
        size: 3.6,
        rotationDeg: 45,
        color: '#14B8A6',
        filled: false,
        visible: true
      },
      {
        id: 'mandala-core',
        name: 'Inner Triangle',
        type: 'triangle',
        x: 0,
        y: 0,
        size: 1.8,
        rotationDeg: 0,
        color: '#8B5CF6',
        filled: false,
        visible: true
      }
    ]
  }
];

/* =========================================================================
   STEP 2: ADDITION OF SHAPES USING COORDINATE VECTORS
   r1(t) = [R cos t, R sin t]^T
   r2(t) = [r cos nt, r sin nt]^T
   r(t)  = a * r1(t) + b * r2(t)
   ========================================================================= */

export function evaluateVectorAdditionAt({ t = 0, R = 2.8, r = 1.3, n = 5, a = 1, b = 1 } = {}) {
  const r1 = [roundCoord(R * Math.cos(t), 3), roundCoord(R * Math.sin(t), 3)];
  const r2 = [roundCoord(r * Math.cos(n * t), 3), roundCoord(r * Math.sin(n * t), 3)];
  const scaledR1 = [roundCoord(a * r1[0], 3), roundCoord(a * r1[1], 3)];
  const scaledR2 = [roundCoord(b * r2[0], 3), roundCoord(b * r2[1], 3)];
  const sum = [roundCoord(scaledR1[0] + scaledR2[0], 3), roundCoord(scaledR1[1] + scaledR2[1], 3)];

  return {
    t,
    r1,
    r2,
    scaledR1,
    scaledR2,
    sum
  };
}

export function generateVectorAdditionCurve({
  R = 2.8,
  r = 1.3,
  n = 5,
  a = 1,
  b = 1,
  numPoints = 360,
  maxT = 2 * Math.PI
} = {}) {
  const steps = Math.max(36, Math.min(720, Math.round(numPoints)));
  const curvePoints = [];
  const circle1Points = [];
  const circle2Points = [];

  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * maxT;
    const evalPt = evaluateVectorAdditionAt({ t, R, r, n, a, b });
    curvePoints.push(evalPt.sum);
    circle1Points.push(evalPt.scaledR1);
  }

  const circle2Steps = 120;
  for (let i = 0; i <= circle2Steps; i++) {
    const theta = (i / circle2Steps) * 2 * Math.PI;
    circle2Points.push([
      roundCoord(b * r * Math.cos(theta), 3),
      roundCoord(b * r * Math.sin(theta), 3)
    ]);
  }

  const maxExtent = Math.max(2, Math.abs(a * R) + Math.abs(b * r));

  return {
    curvePoints,
    circle1Points,
    circle2Points,
    maxExtent
  };
}

export const VECTOR_ADDITION_PRESETS = [
  {
    id: 'pdf-n5',
    label: 'n = 5 Loops (PDF Fig.)',
    R: 2.6,
    r: 1.4,
    n: 5,
    a: 1,
    b: 1
  },
  {
    id: 'cardioid-n2',
    label: 'Cardioid (n = 2)',
    R: 2.3,
    r: 1.3,
    n: 2,
    a: 1,
    b: 1
  },
  {
    id: 'trefoil-n4',
    label: '3-Loop Trefoil (n = 4)',
    R: 2.6,
    r: 1.2,
    n: 4,
    a: 1,
    b: 1
  },
  {
    id: 'star-neg3',
    label: '4-Point Star (n = -3)',
    R: 2.7,
    r: 1.1,
    n: -3,
    a: 1,
    b: 1
  },
  {
    id: 'weighted-combo',
    label: 'Linear Combo (1.2 r₁ − 0.8 r₂)',
    R: 2.4,
    r: 1.5,
    n: 6,
    a: 1.2,
    b: -0.8
  }
];

export function formatVectorLatex(vec, name = 'v') {
  return `${name} = \\begin{bmatrix} ${formatCoord(vec[0])} \\\\ ${formatCoord(vec[1])} \\end{bmatrix}`;
}

/**
 * Step 3: Reposition Shapes Using Translation Matrix Addition (A' = A + T)
 */
export const TRANSLATION_SHAPES = [
  {
    id: 'pdf-triangle',
    label: 'Triangle (PDF Example)',
    points: [
      [0, 0],
      [2, 0],
      [1, 2]
    ],
    closed: true
  },
  {
    id: 'square',
    label: 'Square',
    points: [
      [0, 0],
      [2, 0],
      [2, 2],
      [0, 2]
    ],
    closed: true
  },
  {
    id: 'pentagon-house',
    label: 'House Motif',
    points: [
      [-1, 0],
      [1, 0],
      [1, 2],
      [0, 3],
      [-1, 2]
    ],
    closed: true
  },
  {
    id: 'segment',
    label: 'Line Segment',
    points: [
      [0, 0],
      [2, 1]
    ],
    closed: false
  }
];

export function buildTranslationMatrix(tx = 3, ty = 1, numPoints = 3) {
  const n = Math.max(1, Math.round(numPoints));
  return [
    Array.from({ length: n }, () => roundCoord(tx, 3)),
    Array.from({ length: n }, () => roundCoord(ty, 3))
  ];
}

export function translateShapeMatrix(points = [], tx = 3, ty = 1) {
  const n = points.length;
  const originalMatrix = [
    points.map((p) => roundCoord(p[0], 3)),
    points.map((p) => roundCoord(p[1], 3))
  ];
  const translationMatrix = buildTranslationMatrix(tx, ty, n);
  const translatedPoints = points.map(([x, y]) => [
    roundCoord(x + tx, 3),
    roundCoord(y + ty, 3)
  ]);
  const translatedMatrix = [
    translatedPoints.map((p) => p[0]),
    translatedPoints.map((p) => p[1])
  ];

  return {
    originalPoints: points,
    translatedPoints,
    translationVector: [roundCoord(tx, 3), roundCoord(ty, 3)],
    originalMatrix,
    translationMatrix,
    translatedMatrix
  };
}

export function format2xNMatrixLatex(matrix2xN, name = 'A') {
  const row0 = (matrix2xN[0] || []).map((v) => formatCoord(v, 3)).join(' & ');
  const row1 = (matrix2xN[1] || []).map((v) => formatCoord(v, 3)).join(' & ');
  return `${name} = \\begin{bmatrix} ${row0} \\\\ ${row1} \\end{bmatrix}`;
}

/* =========================================================================
   STEP 3: REPOSITION SHAPES USING TRANSLATION (A' = A + T)
   ========================================================================= */

export const TRANSLATION_PRESET_SHAPES = [
  {
    id: 'pdf-triangle',
    label: 'Triangle (PDF Example)',
    points: [
      [0, 0],
      [2, 0],
      [1, 2]
    ]
  },
  {
    id: 'unit-square',
    label: 'Square',
    points: [
      [0, 0],
      [2, 0],
      [2, 2],
      [0, 2]
    ]
  },
  {
    id: 'pentagon',
    label: 'Pentagon',
    points: Array.from({ length: 5 }, (_, i) => {
      const a = Math.PI / 2 + (2 * Math.PI * i) / 5;
      return [roundCoord(1.6 * Math.cos(a), 2), roundCoord(1.6 * Math.sin(a), 2)];
    })
  },
  {
    id: 'house',
    label: 'House Motif',
    points: [
      [-1, 0],
      [1, 0],
      [1, 1.5],
      [0, 2.5],
      [-1, 1.5]
    ]
  }
];

/**
 * Computes matrix translation A' = A + T where every column of T is [dx, dy]^T.
 */
export function computeMatrixTranslation({ points = [[0, 0], [2, 0], [1, 2]], dx = 3, dy = 1 } = {}) {
  const safePts = Array.isArray(points) && points.length > 0 ? points : [[0, 0], [2, 0], [1, 2]];
  const originalPoints = safePts.map(([px, py]) => [roundCoord(px, 3), roundCoord(py, 3)]);
  const n = originalPoints.length;

  const originalMatrix = [
    originalPoints.map((p) => p[0]),
    originalPoints.map((p) => p[1])
  ];

  const tx = roundCoord(dx, 3);
  const ty = roundCoord(dy, 3);
  const translationMatrix = [
    Array(n).fill(tx),
    Array(n).fill(ty)
  ];

  const translatedPoints = originalPoints.map(([px, py]) => [
    roundCoord(px + tx, 3),
    roundCoord(py + ty, 3)
  ]);

  const translatedMatrix = [
    translatedPoints.map((p) => p[0]),
    translatedPoints.map((p) => p[1])
  ];

  return {
    tVector: [tx, ty],
    originalPoints,
    translatedPoints,
    originalMatrix,
    translationMatrix,
    translatedMatrix,
    vertexCount: n
  };
}
