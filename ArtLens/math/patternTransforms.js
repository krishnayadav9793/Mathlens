/**
 * ArtLens Module 3 Mathematical Engine
 * From simple shapes to artistic patterns via 2x2 matrix transformations:
 *  - Step 1: Cumulative Rotation A_k = R(k * theta) A
 *  - Step 2: Single & Successive Reflection A' = M A (and M^2 = I)
 *  - Step 3: Nested Scaling & Spiral Self-Similarity A_k = [R(theta) S]^k A
 */

import { roundCoord, formatCoord } from './shapes.js';

export const PATTERN_COLORS = [
  '#60A5FA',
  '#38BDF8',
  '#14B8A6',
  '#8B5CF6',
  '#EC4899',
  '#34D399',
  '#F59E0B',
  '#06B6D4'
];

export function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

export function getRotationMatrix2D(angleDeg = 30) {
  const rad = degToRad(angleDeg);
  const c = roundCoord(Math.cos(rad), 4);
  const s = roundCoord(Math.sin(rad), 4);
  return [
    [c, roundCoord(-s, 4)],
    [s, c]
  ];
}

export function getReflectionMatrix2D(axisMode = 'x', angleDeg = 45) {
  if (axisMode === 'x') {
    return [
      [1, 0],
      [0, -1]
    ];
  }
  if (axisMode === 'y') {
    return [
      [-1, 0],
      [0, 1]
    ];
  }
  if (axisMode === 'origin') {
    return [
      [-1, 0],
      [0, -1]
    ];
  }
  const rad2 = degToRad(2 * angleDeg);
  const c2 = roundCoord(Math.cos(rad2), 4);
  const s2 = roundCoord(Math.sin(rad2), 4);
  return [
    [c2, s2],
    [s2, roundCoord(-c2, 4)]
  ];
}

export function getScalingMatrix2D(sx = 0.77, sy = sx) {
  return [
    [roundCoord(sx, 4), 0],
    [0, roundCoord(sy, 4)]
  ];
}

export function multiply2x2Matrices(A, B) {
  return [
    [
      roundCoord(A[0][0] * B[0][0] + A[0][1] * B[1][0], 5),
      roundCoord(A[0][0] * B[0][1] + A[0][1] * B[1][1], 5)
    ],
    [
      roundCoord(A[1][0] * B[0][0] + A[1][1] * B[1][0], 5),
      roundCoord(A[1][0] * B[0][1] + A[1][1] * B[1][1], 5)
    ]
  ];
}

export function determinant2x2(M) {
  return roundCoord(M[0][0] * M[1][1] - M[0][1] * M[1][0], 4);
}

export function matrixPower2x2(M, k) {
  let res = [
    [1, 0],
    [0, 1]
  ];
  for (let i = 0; i < k; i++) {
    res = multiply2x2Matrices(res, M);
  }
  return res;
}

export function applyTransform2x2ToPoints(M, points = []) {
  return points.map(([x, y]) => [
    roundCoord(M[0][0] * x + M[0][1] * y, 3),
    roundCoord(M[1][0] * x + M[1][1] * y, 3)
  ]);
}

/**
 * Generates base 2D coordinate points for Module 3 shapes.
 * Supports ellipse, circle, triangle, petal, square, polygon, and star.
 */
export function generateBaseShapePoints({
  shapeType = 'ellipse',
  size = 3.6,
  aspectRatio = 0.34,
  offsetX = 0,
  offsetY = 0,
  sides = 5
} = {}) {
  const pts = [];

  if (shapeType === 'ellipse') {
    const n = 72;
    const rx = size;
    const ry = Math.max(0.35, size * aspectRatio);
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      pts.push([roundCoord(offsetX + rx * Math.cos(a), 3), roundCoord(offsetY + ry * Math.sin(a), 3)]);
    }
    return pts;
  }

  if (shapeType === 'circle') {
    const n = 64;
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      pts.push([roundCoord(offsetX + size * Math.cos(a), 3), roundCoord(offsetY + size * Math.sin(a), 3)]);
    }
    return pts;
  }

  if (shapeType === 'triangle') {
    for (let i = 0; i < 3; i++) {
      const a = Math.PI / 2 + (2 * Math.PI * i) / 3;
      pts.push([roundCoord(offsetX + size * Math.cos(a), 3), roundCoord(offsetY + size * Math.sin(a), 3)]);
    }
    return pts;
  }

  if (shapeType === 'square') {
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (2 * Math.PI * i) / 4;
      pts.push([roundCoord(offsetX + size * Math.cos(a), 3), roundCoord(offsetY + size * Math.sin(a), 3)]);
    }
    return pts;
  }

  if (shapeType === 'polygon') {
    const n = Math.max(3, Math.min(10, Math.round(sides || 5)));
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 + (2 * Math.PI * i) / n;
      pts.push([roundCoord(offsetX + size * Math.cos(a), 3), roundCoord(offsetY + size * Math.sin(a), 3)]);
    }
    return pts;
  }

  if (shapeType === 'star') {
    const spikes = 5;
    const inner = size * 0.44;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? size : inner;
      const a = Math.PI / 2 + (2 * Math.PI * i) / (spikes * 2);
      pts.push([roundCoord(offsetX + r * Math.cos(a), 3), roundCoord(offsetY + r * Math.sin(a), 3)]);
    }
    return pts;
  }

  // Default: pointed flower petal / leaf
  const halfLen = Math.max(0.6, size * 0.55);
  const halfWidth = halfLen * 0.52;
  const halfSamples = 24;
  for (let i = 0; i < halfSamples; i++) {
    const s = -1 + (2 * i) / halfSamples;
    const ly = s * halfLen;
    const lx = halfWidth * Math.cos((Math.PI / 2) * s);
    pts.push([roundCoord(offsetX + lx, 3), roundCoord(offsetY + ly, 3)]);
  }
  for (let i = 0; i < halfSamples; i++) {
    const s = 1 - (2 * i) / halfSamples;
    const ly = s * halfLen;
    const lx = -halfWidth * Math.cos((Math.PI / 2) * s);
    pts.push([roundCoord(offsetX + lx, 3), roundCoord(offsetY + ly, 3)]);
  }
  return pts;
}

/**
 * Generates an optional diagonal leaf-vein polyline for the petal motif in Step 2.
 */
export function generateLeafAccentLines({ offsetX = 1.8, offsetY = 1.8, size = 2.4 } = {}) {
  const halfLen = Math.max(0.6, size * 0.55);
  return [
    [
      [roundCoord(offsetX, 3), roundCoord(offsetY - halfLen, 3)],
      [roundCoord(offsetX, 3), roundCoord(offsetY + halfLen, 3)]
    ],
    [
      [roundCoord(offsetX, 3), roundCoord(offsetY - halfLen * 0.25, 3)],
      [roundCoord(offsetX + halfLen * 0.35, 3), roundCoord(offsetY + halfLen * 0.15, 3)]
    ],
    [
      [roundCoord(offsetX, 3), roundCoord(offsetY + halfLen * 0.1, 3)],
      [roundCoord(offsetX - halfLen * 0.32, 3), roundCoord(offsetY + halfLen * 0.42, 3)]
    ]
  ];
}

/**
 * Step 1: Cumulative rotation pattern A_k = R(k * theta) A.
 */
export function generateRotationPattern({
  shapeType = 'ellipse',
  angleDeg = 30,
  count = 12,
  size = 3.8,
  aspectRatio = 0.32,
  offsetX = 0,
  offsetY = 0
} = {}) {
  const basePoints = generateBaseShapePoints({
    shapeType,
    size,
    aspectRatio,
    offsetX,
    offsetY
  });

  const kMax = Math.max(1, Math.min(36, Math.round(count)));
  const shapes = [];
  for (let k = 0; k < kMax; k++) {
    const thetaDeg = k * angleDeg;
    const R = getRotationMatrix2D(thetaDeg);
    shapes.push({
      index: k,
      angleDeg: thetaDeg,
      matrix: R,
      points: applyTransform2x2ToPoints(R, basePoints),
      color: PATTERN_COLORS[k % PATTERN_COLORS.length]
    });
  }

  return {
    basePoints,
    stepMatrix: getRotationMatrix2D(angleDeg),
    shapes
  };
}

/**
 * Step 2: Single & successive reflection patterns A' = M A (+ optional rotation doodle).
 */
export function generateReflectionPattern({
  shapeType = 'petal',
  axis1Mode = 'y',
  axis1Deg = 45,
  applySecondReflection = true,
  axis2Mode = 'x',
  axis2Deg = 0,
  doodleRotations = 1,
  doodleAngleDeg = 45,
  size = 2.4,
  offsetX = 1.5,
  offsetY = 1.6
} = {}) {
  // Tilt petal slightly for classic asymmetric leaf motif look
  const rawPts = generateBaseShapePoints({
    shapeType,
    size,
    aspectRatio: 0.42,
    offsetX: 0,
    offsetY: 0
  });
  const tilt = shapeType === 'petal' ? getRotationMatrix2D(-28) : [
    [1, 0],
    [0, 1]
  ];
  const basePoints = applyTransform2x2ToPoints(tilt, rawPts).map(([px, py]) => [
    roundCoord(px + offsetX, 3),
    roundCoord(py + offsetY, 3)
  ]);

  const rawAccents =
    shapeType === 'petal'
      ? generateLeafAccentLines({ offsetX: 0, offsetY: 0, size }).map((seg) =>
          applyTransform2x2ToPoints(tilt, seg).map(([px, py]) => [
            roundCoord(px + offsetX, 3),
            roundCoord(py + offsetY, 3)
          ])
        )
      : [];

  const M1 = getReflectionMatrix2D(axis1Mode, axis1Deg);
  const M2 = getReflectionMatrix2D(axis2Mode, axis2Deg);

  const stage1 = [
    {
      label: 'Original A',
      stage: 0,
      points: basePoints,
      accents: rawAccents,
      color: '#3B82F6'
    },
    {
      label: 'M₁ A',
      stage: 1,
      points: applyTransform2x2ToPoints(M1, basePoints),
      accents: rawAccents.map((seg) => applyTransform2x2ToPoints(M1, seg)),
      color: '#14B8A6'
    }
  ];

  const reflectedStage = applySecondReflection
    ? [
        ...stage1,
        ...stage1.map((item, idx) => ({
          label: idx === 0 ? 'M₂ A' : 'M₂(M₁ A)',
          stage: 2,
          points: applyTransform2x2ToPoints(M2, item.points),
          accents: item.accents.map((seg) => applyTransform2x2ToPoints(M2, seg)),
          color: idx === 0 ? '#14B8A6' : '#8B5CF6'
        }))
      ]
    : stage1;

  const rotCount = Math.max(1, Math.min(8, Math.round(doodleRotations)));
  const finalShapes = [];
  for (let r = 0; r < rotCount; r++) {
    const R = getRotationMatrix2D(r * doodleAngleDeg);
    reflectedStage.forEach((item) => {
      finalShapes.push({
        ...item,
        doodleIndex: r,
        points: r === 0 ? item.points : applyTransform2x2ToPoints(R, item.points),
        accents:
          r === 0
            ? item.accents
            : item.accents.map((seg) => applyTransform2x2ToPoints(R, seg)),
        color: r === 0 ? item.color : PATTERN_COLORS[(r + item.stage) % PATTERN_COLORS.length]
      });
    });
  }

  return {
    basePoints,
    M1,
    M2,
    M1Squared: multiply2x2Matrices(M1, M1),
    M2M1: multiply2x2Matrices(M2, M1),
    detM1: determinant2x2(M1),
    shapes: finalShapes
  };
}

/**
 * Step 3: Nested scaling & combined scaling-rotation patterns A_k = [R(theta) S]^k A.
 */
export function generateNestedScalingPattern({
  shapeType = 'square',
  sx = 0.77,
  sy = 0.77,
  angleDeg = 12,
  iterations = 12,
  combineRotation = true,
  size = 4.6
} = {}) {
  const basePoints = generateBaseShapePoints({
    shapeType,
    size,
    aspectRatio: 0.42,
    offsetX: 0,
    offsetY: 0
  });

  const S = getScalingMatrix2D(sx, sy);
  const R = combineRotation
    ? getRotationMatrix2D(angleDeg)
    : [
        [1, 0],
        [0, 1]
      ];
  const stepTransform = multiply2x2Matrices(R, S);

  const total = Math.max(1, Math.min(24, Math.round(iterations)));
  const shapes = [];
  let currentPower = [
    [1, 0],
    [0, 1]
  ];

  for (let k = 0; k < total; k++) {
    shapes.push({
      k,
      matrix: currentPower,
      points: applyTransform2x2ToPoints(currentPower, basePoints),
      color: PATTERN_COLORS[k % PATTERN_COLORS.length]
    });
    currentPower = multiply2x2Matrices(stepTransform, currentPower);
  }

  return {
    basePoints,
    S,
    R,
    stepTransform,
    shapes
  };
}

/**
 * Computes a symmetric coordinate half-span [-bound, +bound] keeping the origin (0, 0)
 * at the grid center, so rotated/reflected/scaled patterns always stay strictly inside the plot grid.
 */
export function computeSymmetricPatternBound(
  shapes = [],
  { minBound = 3.8, marginRatio = 0.14 } = {}
) {
  let maxExtent = 0;
  for (const item of shapes) {
    const pts = item?.points || [];
    for (const pt of pts) {
      const ax = Math.abs(pt[0]);
      const ay = Math.abs(pt[1]);
      if (ax > maxExtent) maxExtent = ax;
      if (ay > maxExtent) maxExtent = ay;
    }
    const accents = item?.accents || [];
    for (const seg of accents) {
      for (const pt of seg) {
        const ax = Math.abs(pt[0]);
        const ay = Math.abs(pt[1]);
        if (ax > maxExtent) maxExtent = ax;
        if (ay > maxExtent) maxExtent = ay;
      }
    }
  }
  return Math.max(minBound, roundCoord(maxExtent * (1 + marginRatio), 3));
}

export function computeNiceGridTicks(bound) {
  const span = bound * 2;
  const step = span > 60 ? 10 : span > 28 ? 5 : span > 18 ? 4 : span > 10 ? 2 : 1;
  const maxTick = Math.floor(bound / step) * step;
  const ticks = [];
  for (let t = -maxTick; t <= maxTick; t += step) {
    ticks.push(roundCoord(t, 2));
  }
  return ticks;
}

export function format2x2MatrixLatex(M, name = 'M') {
  return `${name} = \\begin{bmatrix} ${formatCoord(M[0][0], 3)} & ${formatCoord(M[0][1], 3)} \\\\ ${formatCoord(M[1][0], 3)} & ${formatCoord(M[1][1], 3)} \\end{bmatrix}`;
}
