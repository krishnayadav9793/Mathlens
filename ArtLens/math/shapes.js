/**
 * ArtLens Module 1 Mathematical Engine
 * Converts 2D coordinate points and parametric shape definitions into 2 x N coordinate matrices.
 */

export const BOARD_MIN = -6;
export const BOARD_MAX = 6;

export const SHAPE_MODES = [
  { id: 'point', label: 'Point', defaultPoints: 1 },
  { id: 'line', label: 'Line', defaultPoints: 2 },
  { id: 'custom', label: 'Custom', defaultPoints: 4 },
  { id: 'polygon', label: 'Polygons', defaultPoints: 5 },
  { id: 'spiral', label: 'Spiral', defaultPoints: 40 },
  { id: 'petal', label: 'Flower Petal', defaultPoints: 60 },
  { id: 'concentric', label: 'Concentric Circles', defaultPoints: 24 }
];

export function clampCoord(val, min = BOARD_MIN, max = BOARD_MAX) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(min, Math.min(max, n));
}

export function roundCoord(val, decimals = 2) {
  const factor = 10 ** decimals;
  const rounded = Math.round(val * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function formatCoord(val, decimals = 2) {
  const rounded = roundCoord(val, decimals);
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(decimals).replace(/\.?0+$/, '');
}

/**
 * Generates vertices for a regular polygon or star centered at (centerX, centerY).
 */
export function generatePolygonPoints({
  centerX = 0,
  centerY = 0,
  numPoints = 5,
  radius = 3,
  rotationDeg = 90,
  isStar = false
} = {}) {
  const n = Math.max(3, Math.min(36, Math.round(numPoints)));
  const startRad = (rotationDeg * Math.PI) / 180;

  if (isStar) {
    const totalVertices = n * 2;
    const innerRadius = radius * 0.45;
    const pts = [];
    for (let i = 0; i < totalVertices; i++) {
      const r = i % 2 === 0 ? radius : innerRadius;
      const angle = startRad + (2 * Math.PI * i) / totalVertices;
      pts.push([
        roundCoord(centerX + r * Math.cos(angle)),
        roundCoord(centerY + r * Math.sin(angle))
      ]);
    }
    return pts;
  }

  const pts = [];
  for (let i = 0; i < n; i++) {
    const angle = startRad + (2 * Math.PI * i) / n;
    pts.push([
      roundCoord(centerX + radius * Math.cos(angle)),
      roundCoord(centerY + radius * Math.sin(angle))
    ]);
  }
  return pts;
}

/**
 * Generates points along an Archimedean spiral: r(theta) = a * theta.
 */
export function generateSpiralPoints({
  centerX = 0,
  centerY = 0,
  numPoints = 40,
  turns = 2.5,
  maxRadius = 4.2
} = {}) {
  const n = Math.max(2, Math.min(120, Math.round(numPoints)));
  const maxTheta = Math.max(0.5, turns) * 2 * Math.PI;
  const pts = [];

  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const theta = t * maxTheta;
    const r = t * maxRadius;
    pts.push([
      roundCoord(centerX + r * Math.cos(theta)),
      roundCoord(centerY + r * Math.sin(theta))
    ]);
  }
  return pts;
}

/**
 * Generates points along a flower petal / polar rose curve.
 * Supports 1 (single petal), 3, 4, 5, 6, and 8 petals cleanly.
 */
export function generatePetalPoints({
  centerX = 0,
  centerY = 0,
  numPoints = 60,
  petals = 5,
  radius = 3.8
} = {}) {
  const n = Math.max(6, Math.min(180, Math.round(numPoints)));
  const pCount = Math.round(petals);
  const pts = [];

  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    let theta;
    let r;

    if (pCount === 1) {
      // Single upright leaf/flower petal anchored at (centerX, centerY)
      theta = -Math.PI / 4 + t * (Math.PI / 2);
      const localR = radius * Math.cos(2 * theta);
      const rot = theta + Math.PI / 2;
      pts.push([
        roundCoord(centerX + localR * Math.cos(rot)),
        roundCoord(centerY + localR * Math.sin(rot))
      ]);
      continue;
    } else if (pCount === 3 || pCount === 5) {
      theta = t * Math.PI;
      r = radius * Math.cos(pCount * theta);
    } else if (pCount === 4) {
      theta = t * 2 * Math.PI;
      r = radius * Math.cos(2 * theta);
    } else if (pCount === 8) {
      theta = t * 2 * Math.PI;
      r = radius * Math.cos(4 * theta);
    } else {
      // 6 petals (or general even count via |sin|)
      const k = Math.max(1, Math.round(pCount / 2));
      theta = t * 2 * Math.PI;
      r = radius * Math.abs(Math.sin(k * theta));
    }

    pts.push([
      roundCoord(centerX + r * Math.cos(theta)),
      roundCoord(centerY + r * Math.sin(theta))
    ]);
  }
  return pts;
}

/**
 * Generates concentric circles (or N-gons converging to circles as N increases).
 * Returns { rings: Array<Point[]>, allPoints: Point[] }.
 */
export function generateConcentricCircles({
  centerX = 0,
  centerY = 0,
  numPointsPerRing = 24,
  ringCount = 3,
  innerRadius = 1.2,
  stepRadius = 1.1
} = {}) {
  const n = Math.max(3, Math.min(72, Math.round(numPointsPerRing)));
  const m = Math.max(1, Math.min(6, Math.round(ringCount)));
  const rings = [];
  const allPoints = [];

  for (let ringIdx = 0; ringIdx < m; ringIdx++) {
    const r = innerRadius + ringIdx * stepRadius;
    const ringPts = [];
    for (let i = 0; i < n; i++) {
      const angle = (2 * Math.PI * i) / n;
      const pt = [
        roundCoord(centerX + r * Math.cos(angle)),
        roundCoord(centerY + r * Math.sin(angle))
      ];
      ringPts.push(pt);
      allPoints.push(pt);
    }
    rings.push(ringPts);
  }

  return { rings, allPoints };
}

/**
 * Converts an array of [x, y] points into a 2 x N coordinate matrix:
 * [ [x1, x2, ..., xN], [y1, y2, ..., yN] ]
 */
export function pointsToMatrix(points = []) {
  if (!points.length) return [[], []];
  return [
    points.map((p) => roundCoord(p[0])),
    points.map((p) => roundCoord(p[1]))
  ];
}

/**
 * Builds a clean LaTeX representation of the 2 x N coordinate matrix A.
 * Truncates wide matrices cleanly with \cdots so KaTeX renders smoothly.
 */
export function formatCoordinateMatrixLatex(points = [], matrixName = 'A', maxDisplayCols = 6) {
  if (!points.length) {
    return `${matrixName} = \\begin{bmatrix} \\end{bmatrix}`;
  }
  const n = points.length;
  let rowX = [];
  let rowY = [];

  if (n <= maxDisplayCols) {
    rowX = points.map((p) => formatCoord(p[0]));
    rowY = points.map((p) => formatCoord(p[1]));
  } else {
    const headCount = maxDisplayCols - 1;
    rowX = [...points.slice(0, headCount).map((p) => formatCoord(p[0])), '\\cdots', formatCoord(points[n - 1][0])];
    rowY = [...points.slice(0, headCount).map((p) => formatCoord(p[1])), '\\cdots', formatCoord(points[n - 1][1])];
  }

  return `${matrixName} = \\begin{bmatrix} ${rowX.join(' & ')} \\\\ ${rowY.join(' & ')} \\end{bmatrix} \\in \\mathbb{R}^{2 \\times ${n}}`;
}
