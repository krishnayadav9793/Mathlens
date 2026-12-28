/**
 * ArtLens Modules 8 & 9 Mathematical Engine
 *  - Module 8: Custom Shape Creator + Full Affine Transform (Scaling, Rotation, Reflection, Shearing, Translation)
 *  - Module 9: Custom Fractal Builder (Multi-rule IFS with Retain vs. Replace parent construction)
 */

import { roundCoord } from './shapes.js';
import {
  PATTERN_COLORS,
  getRotationMatrix2D,
  getReflectionMatrix2D,
  getScalingMatrix2D,
  multiply2x2Matrices,
  applyTransform2x2ToPoints
} from './patternTransforms.js';

export const CUSTOM_SHAPE_STORAGE_KEY = 'artlens_custom_shape_v1';

export function getShearingMatrix2D(hx = 0, hy = 0) {
  return [
    [1, roundCoord(hx, 3)],
    [roundCoord(hy, 3), 1]
  ];
}

export function getIdentityMatrix2D() {
  return [
    [1, 0],
    [0, 1]
  ];
}

/**
 * Computes composite linear transform M = R(theta) * H * M_ref * S
 * and applies A' = M * A + T.
 */
export function applyCustomAffineTransform(
  points = [],
  {
    sx = 1,
    sy = 1,
    angleDeg = 0,
    reflection = 'none', // 'none' | 'x' | 'y' | 'origin' | 'diag'
    hx = 0,
    hy = 0,
    tx = 0,
    ty = 0
  } = {}
) {
  const S = getScalingMatrix2D(sx, sy);
  const Mref =
    reflection === 'none'
      ? getIdentityMatrix2D()
      : reflection === 'diag'
        ? getReflectionMatrix2D('line', 45)
        : getReflectionMatrix2D(reflection);
  const H = getShearingMatrix2D(hx, hy);
  const R = getRotationMatrix2D(angleDeg);

  // M_total = R * H * Mref * S
  const MS = multiply2x2Matrices(Mref, S);
  const HMS = multiply2x2Matrices(H, MS);
  const totalLinear = multiply2x2Matrices(R, HMS);

  const linearApplied = applyTransform2x2ToPoints(totalLinear, points);
  const transformedPoints = linearApplied.map(([x, y]) => [
    roundCoord(x + tx, 3),
    roundCoord(y + ty, 3)
  ]);

  return {
    S,
    Mref,
    H,
    R,
    totalLinear,
    translation: [roundCoord(tx, 3), roundCoord(ty, 3)],
    transformedPoints
  };
}

/**
 * Generates predefined starter shapes for Module 9 (PDF Page 19: Line, Triangle, Square, Circle, Custom).
 */
export function getFractalBaseShape(shapeId = 'triangle', customPoints = null) {
  if (shapeId === 'line') {
    return {
      id: 'line',
      label: 'Line',
      closed: false,
      points: [
        [0, 0],
        [0, 3]
      ]
    };
  }
  if (shapeId === 'square') {
    return {
      id: 'square',
      label: 'Square',
      closed: true,
      points: [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
      ]
    };
  }
  if (shapeId === 'circle') {
    const pts = [];
    const n = 24;
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      pts.push([roundCoord(1.2 * Math.cos(a), 3), roundCoord(1.2 * Math.sin(a), 3)]);
    }
    return {
      id: 'circle',
      label: 'Circle',
      closed: true,
      points: pts
    };
  }
  if (shapeId === 'custom' && Array.isArray(customPoints) && customPoints.length >= 2) {
    return {
      id: 'custom',
      label: 'Custom Shape',
      closed: customPoints.length >= 3,
      points: customPoints
    };
  }
  if (shapeId === 'custom') {
    return {
      id: 'custom',
      label: 'Custom Shape (House)',
      closed: true,
      points: [
        [-1, -1],
        [1, -1],
        [1, 0.8],
        [0, 1.8],
        [-1, 0.8]
      ]
    };
  }

  // Default: Triangle
  return {
    id: 'triangle',
    label: 'Triangle',
    closed: true,
    points: [
      [-1.2, -0.8],
      [1.2, -0.8],
      [0, 1.3]
    ]
  };
}

export const DEFAULT_FRACTAL_RULES = [
  {
    id: 'rule-1',
    label: 'Copy 1 (Left)',
    scale: 0.55,
    angleDeg: 28,
    tx: -1.1,
    ty: 1.8,
    reflection: 'none',
    hx: 0,
    hy: 0
  },
  {
    id: 'rule-2',
    label: 'Copy 2 (Right)',
    scale: 0.55,
    angleDeg: -28,
    tx: 1.1,
    ty: 1.8,
    reflection: 'none',
    hx: 0,
    hy: 0
  },
  {
    id: 'rule-3',
    label: 'Copy 3 (Center)',
    scale: 0.45,
    angleDeg: 0,
    tx: 0,
    ty: 2.3,
    reflection: 'none',
    hx: 0,
    hy: 0
  },
  {
    id: 'rule-4',
    label: 'Copy 4 (Base)',
    scale: 0.45,
    angleDeg: 180,
    tx: 0,
    ty: -1.4,
    reflection: 'none',
    hx: 0,
    hy: 0
  }
];

export const FRACTAL_BUILDER_PRESETS = [
  {
    id: 'symmetric-bloom',
    label: 'Symmetric Bloom (Retain)',
    shapeId: 'triangle',
    retainParent: true,
    copyCount: 2,
    rules: [
      { id: 'rule-1', label: 'Copy 1', scale: 0.62, angleDeg: 32, tx: -1.3, ty: 1.8, reflection: 'none', hx: 0, hy: 0 },
      { id: 'rule-2', label: 'Copy 2', scale: 0.62, angleDeg: -32, tx: 1.3, ty: 1.8, reflection: 'none', hx: 0, hy: 0 }
    ]
  },
  {
    id: 'gasket-3copy',
    label: '3-Copy Cluster (Replace)',
    shapeId: 'triangle',
    retainParent: false,
    copyCount: 3,
    rules: [
      { id: 'rule-1', label: 'Copy 1', scale: 0.5, angleDeg: 0, tx: -0.6, ty: -0.4, reflection: 'none', hx: 0, hy: 0 },
      { id: 'rule-2', label: 'Copy 2', scale: 0.5, angleDeg: 0, tx: 0.6, ty: -0.4, reflection: 'none', hx: 0, hy: 0 },
      { id: 'rule-3', label: 'Copy 3', scale: 0.5, angleDeg: 0, tx: 0, ty: 0.65, reflection: 'none', hx: 0, hy: 0 }
    ]
  },
  {
    id: 'spiral-whirl',
    label: 'Spiral Whirl (Retain)',
    shapeId: 'square',
    retainParent: true,
    copyCount: 2,
    rules: [
      { id: 'rule-1', label: 'Copy 1', scale: 0.72, angleDeg: 22, tx: 1.1, ty: 0.7, reflection: 'none', hx: 0, hy: 0 },
      { id: 'rule-2', label: 'Copy 2', scale: 0.55, angleDeg: -38, tx: -1.1, ty: 0.9, reflection: 'y', hx: 0, hy: 0 }
    ]
  }
];

/**
 * Generates custom fractal iterations by repeatedly applying student-defined
 * rules A_i = R(theta_i) H_i M_i S_i A + T_i.
 */
export function runCustomFractalIterations({
  basePoints = [],
  rules = [],
  iterations = 0,
  retainParent = true,
  maxShapes = 600
} = {}) {
  const safeIter = Math.max(0, Math.min(7, Math.round(iterations)));
  const activeRules = rules.length > 0 ? rules : [DEFAULT_FRACTAL_RULES[0]];

  const initialShape = {
    id: '0',
    depth: 0,
    ruleIndex: -1,
    points: basePoints,
    color: PATTERN_COLORS[0]
  };

  let retainedShapes = retainParent ? [initialShape] : [];
  let frontier = [initialShape];
  let truncated = false;

  for (let depth = 1; depth <= safeIter; depth++) {
    const nextFrontier = [];
    for (let fIdx = 0; fIdx < frontier.length; fIdx++) {
      const parent = frontier[fIdx];
      for (let rIdx = 0; rIdx < activeRules.length; rIdx++) {
        if (retainedShapes.length + nextFrontier.length >= maxShapes) {
          truncated = true;
          break;
        }
        const rule = activeRules[rIdx];
        const applied = applyCustomAffineTransform(parent.points, {
          sx: rule.scale,
          sy: rule.scale,
          angleDeg: rule.angleDeg,
          reflection: rule.reflection || 'none',
          hx: rule.hx || 0,
          hy: rule.hy || 0,
          tx: rule.tx,
          ty: rule.ty
        });
        nextFrontier.push({
          id: `${parent.id}-${rIdx}`,
          depth,
          ruleIndex: rIdx,
          points: applied.transformedPoints,
          color: PATTERN_COLORS[depth % PATTERN_COLORS.length]
        });
      }
      if (truncated) break;
    }

    frontier = nextFrontier;
    if (retainParent) {
      retainedShapes = [...retainedShapes, ...frontier];
    }
    if (truncated) break;
  }

  const visibleShapes = retainParent ? retainedShapes : frontier;

  let minX = -3.5;
  let maxX = 3.5;
  let minY = -3.5;
  let maxY = 3.5;
  for (const sh of visibleShapes) {
    for (const [x, y] of sh.points) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  return {
    iterationsCompleted: safeIter,
    retainParent,
    visibleShapes,
    latestShapes: frontier,
    totalShapeCount: visibleShapes.length,
    latestShapeCount: frontier.length,
    truncated,
    bounds: { minX, maxX, minY, maxY }
  };
}
