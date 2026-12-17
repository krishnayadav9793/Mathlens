/**
 * ArtLens Modules 4-7 Fractal Mathematics Engine
 *  - Module 4: Fractal Tree (matrix scaling, rotation, origin translation, recursion)
 *  - Module 5: Koch Curve & Koch Snowflake (segment trisection & +/-60 deg replacement)
 *  - Module 6: Sierpinski Triangle (IFS affine maps & central inverted triangle removal)
 *  - Module 7: Pythagoras Tree (squares + right triangles + 45 deg / alpha branching)
 */

import { roundCoord, formatCoord } from './shapes.js';
import {
  degToRad,
  getRotationMatrix2D,
  getScalingMatrix2D,
  applyTransform2x2ToPoints
} from './patternTransforms.js';

export const FRACTAL_LEVEL_COLORS = [
  '#C48349',
  '#4C95F8',
  '#34D399',
  '#2DD4BF',
  '#38BDF8',
  '#A78BFA',
  '#F472B6',
  '#F2AC57',
  '#0EA5E9',
  '#10B981'
];

export function segmentToMatrix(p0, p1) {
  return [
    [roundCoord(p0[0], 3), roundCoord(p1[0], 3)],
    [roundCoord(p0[1], 3), roundCoord(p1[1], 3)]
  ];
}

export function pointsTo2xN(pts = []) {
  return [
    pts.map((p) => roundCoord(p[0], 3)),
    pts.map((p) => roundCoord(p[1], 3))
  ];
}

export function formatSmallMatrixLatex(M, name = 'M', precision = 3) {
  const rows = M.map((row) => row.map((v) => formatCoord(v, precision)).join(' & ')).join(' \\\\ ');
  const prefix = name ? `${name} = ` : '';
  return `${prefix}\\begin{bmatrix} ${rows} \\end{bmatrix}`;
}

/* ============================================================================
   MODULE 4: FRACTAL TREE
   ============================================================================ */

export function generateFractalTree({
  trunkLength = 4,
  leftAngleDeg = 30,
  rightAngleDeg = 30,
  leftScale = 0.5,
  rightScale = 0.5,
  iterations = 4,
  translateToOriginFirst = true
} = {}) {
  const L = Math.max(1, Math.min(6, trunkLength));
  const maxIter = Math.max(0, Math.min(9, Math.round(iterations)));

  const trunk = {
    id: '0',
    depth: 0,
    side: 'trunk',
    p0: [0, 0],
    p1: [0, L],
    matrix: segmentToMatrix([0, 0], [0, L]),
    color: FRACTAL_LEVEL_COLORS[0]
  };

  const segments = [trunk];
  let frontier = [trunk];

  const SL = getScalingMatrix2D(leftScale, leftScale);
  const SR = getScalingMatrix2D(rightScale, rightScale);
  const RL = getRotationMatrix2D(leftAngleDeg);
  const RR = getRotationMatrix2D(-rightAngleDeg);

  // Also record step-by-step pedagogical operations for A1 -> A11, A12 (PDF Pages 7-9)
  let firstBranchDemo = null;

  for (let depth = 1; depth <= maxIter; depth++) {
    const nextFrontier = [];
    for (let idx = 0; idx < frontier.length; idx++) {
      const parent = frontier[idx];
      const [x0, y0] = parent.p0;
      const [x1, y1] = parent.p1;

      // Operation 1: Optionally translate parent branch start to origin
      const shiftedPts = translateToOriginFirst
        ? [
            [0, 0],
            [x1 - x0, y1 - y0]
          ]
        : [
            [x0, y0],
            [x1, y1]
          ];

      // Operation 2 & 3: Scale and rotate relative to parent direction
      const scaledLeft = applyTransform2x2ToPoints(SL, shiftedPts);
      const scaledRight = applyTransform2x2ToPoints(SR, shiftedPts);
      const rotLeft = applyTransform2x2ToPoints(RL, scaledLeft);
      const rotRight = applyTransform2x2ToPoints(RR, scaledRight);

      // Operation 4: Translate to endpoint of parent branch
      const childLeftP0 = [roundCoord(rotLeft[0][0] + x1, 3), roundCoord(rotLeft[0][1] + y1, 3)];
      const childLeftP1 = [roundCoord(rotLeft[1][0] + x1, 3), roundCoord(rotLeft[1][1] + y1, 3)];
      const childRightP0 = [roundCoord(rotRight[0][0] + x1, 3), roundCoord(rotRight[0][1] + y1, 3)];
      const childRightP1 = [roundCoord(rotRight[1][0] + x1, 3), roundCoord(rotRight[1][1] + y1, 3)];

      const leftBranch = {
        id: `${parent.id}L`,
        depth,
        side: 'left',
        p0: childLeftP0,
        p1: childLeftP1,
        matrix: segmentToMatrix(childLeftP0, childLeftP1),
        color: FRACTAL_LEVEL_COLORS[depth % FRACTAL_LEVEL_COLORS.length]
      };

      const rightBranch = {
        id: `${parent.id}R`,
        depth,
        side: 'right',
        p0: childRightP0,
        p1: childRightP1,
        matrix: segmentToMatrix(childRightP0, childRightP1),
        color: FRACTAL_LEVEL_COLORS[depth % FRACTAL_LEVEL_COLORS.length]
      };

      if (depth === 2 && idx === 0 && !firstBranchDemo) {
        firstBranchDemo = {
          parentA1: parent.matrix,
          originTranslatedB1: segmentToMatrix(shiftedPts[0], shiftedPts[1]),
          scaledSB1: segmentToMatrix(scaledLeft[0], scaledLeft[1]),
          rotatedB11: segmentToMatrix(rotLeft[0], rotLeft[1]),
          rotatedB12: segmentToMatrix(rotRight[0], rotRight[1]),
          translationT1: segmentToMatrix([x1, y1], [x1, y1]),
          finalA11: leftBranch.matrix,
          finalA12: rightBranch.matrix
        };
      }

      nextFrontier.push(leftBranch, rightBranch);
      segments.push(leftBranch, rightBranch);
    }
    frontier = nextFrontier;
  }

  const level1Left = segments.find((s) => s.id === '0L') || null;
  const level1Right = segments.find((s) => s.id === '0R') || null;

  // Compute bounding box so SVG always fits cleanly
  let minX = -3;
  let maxX = 3;
  let minY = -0.5;
  let maxY = L + 2;
  for (const seg of segments) {
    for (const pt of [seg.p0, seg.p1]) {
      if (pt[0] < minX) minX = pt[0];
      if (pt[0] > maxX) maxX = pt[0];
      if (pt[1] < minY) minY = pt[1];
      if (pt[1] > maxY) maxY = pt[1];
    }
  }

  return {
    trunk,
    level1Left,
    level1Right,
    firstBranchDemo,
    segments,
    newSegmentsAtLastIter: frontier.length,
    totalSegments: segments.length,
    bounds: { minX, maxX, minY, maxY }
  };
}

/* ============================================================================
   MODULE 5: KOCH CURVE & KOCH SNOWFLAKE
   ============================================================================ */

export function subdivideKochSegment(p0, p1) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];

  // Step 1 & 2: Translate start to origin and scale by 1/3 -> u = (dx/3, dy/3)
  const ux = dx / 3;
  const uy = dy / 3;

  const a = [roundCoord(p0[0], 4), roundCoord(p0[1], 4)];
  const b = [roundCoord(p0[0] + ux, 4), roundCoord(p0[1] + uy, 4)];
  const d = [roundCoord(p0[0] + 2 * ux, 4), roundCoord(p0[1] + 2 * uy, 4)];
  const e = [roundCoord(p1[0], 4), roundCoord(p1[1], 4)];

  // Step 3: Rotate u by +60 deg -> R(60) * u
  const cos60 = 0.5;
  const sin60 = Math.sqrt(3) / 2;
  const rx = ux * cos60 - uy * sin60;
  const ry = ux * sin60 + uy * cos60;
  const c = [roundCoord(b[0] + rx, 4), roundCoord(b[1] + ry, 4)];

  return [
    [a, b],
    [b, c],
    [c, d],
    [d, e]
  ];
}

export function generateKochFractal({
  mode = 'snowflake', // 'curve' | 'snowflake'
  iterations = 3
} = {}) {
  const maxIter = Math.max(0, Math.min(5, Math.round(iterations)));
  const h = (3 * Math.sqrt(3)) / 2;

  // Clockwise triangle P(0,0) -> R(1.5, 3*sqrt(3)/2) -> Q(3,0) -> P(0,0)
  // ensures +60 deg rotation always projects spikes outward!
  let segments =
    mode === 'curve'
      ? [[[0, 0], [3, 0]]]
      : [
          [[0, 0], [1.5, h]],
          [[1.5, h], [3, 0]],
          [[3, 0], [0, 0]]
        ];

  for (let k = 0; k < maxIter; k++) {
    const next = [];
    for (const [p0, p1] of segments) {
      next.push(...subdivideKochSegment(p0, p1));
    }
    segments = next;
  }

  const initialLength = mode === 'curve' ? 3 : 9;
  const perimeter = roundCoord(initialLength * Math.pow(4 / 3, maxIter), 4);
  const baseArea = (9 * Math.sqrt(3)) / 4;
  // Koch snowflake enclosed area = A0 * (8/5 - (3/5)*(4/9)^k)
  const snowflakeArea =
    mode === 'snowflake'
      ? roundCoord(baseArea * (8 / 5 - (3 / 5) * Math.pow(4 / 9, maxIter)), 4)
      : 0;

  return {
    mode,
    iterations: maxIter,
    segments,
    segmentCount: segments.length,
    perimeter,
    snowflakeArea,
    bounds:
      mode === 'curve'
        ? { minX: 0, maxX: 3, minY: 0, maxY: Math.sqrt(3) / 2 }
        : { minX: 0, maxX: 3, minY: -Math.sqrt(3) / 2, maxY: h }
  };
}

/* ============================================================================
   MODULE 6: SIERPINSKI TRIANGLE
   ============================================================================ */

export function getSierpinskiBaseTriangle() {
  const h = 2 * Math.sqrt(3);
  return [
    [0, 0],
    [4, 0],
    [2, roundCoord(h, 4)]
  ];
}

export function generateSierpinskiFractal({
  iterations = 3,
  scaleFactor = 0.5,
  constructionMode = 'ifs' // 'ifs' | 'removal'
} = {}) {
  const maxIter = Math.max(0, Math.min(7, Math.round(iterations)));
  const s = Math.max(0.2, Math.min(0.75, scaleFactor));
  const base = getSierpinskiBaseTriangle();

  if (constructionMode === 'removal') {
    let activeTriangles = [base];
    const removedHoles = [];

    for (let k = 0; k < maxIter; k++) {
      const nextTriangles = [];
      for (const [p, q, r] of activeTriangles) {
        const mpq = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        const mqr = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2];
        const mrp = [(r[0] + p[0]) / 2, (r[1] + p[1]) / 2];

        removedHoles.push({
          depth: k + 1,
          vertices: [mpq, mqr, mrp]
        });

        nextTriangles.push([p, mpq, mrp], [mpq, q, mqr], [mrp, mqr, r]);
      }
      activeTriangles = nextTriangles;
    }

    return {
      mode: 'removal',
      baseTriangle: base,
      triangles: activeTriangles.map((verts, idx) => ({ id: idx, vertices: verts })),
      removedHoles,
      triangleCount: activeTriangles.length,
      removedCount: removedHoles.length,
      scaleFactor: 0.5,
      areaFraction: roundCoord(Math.pow(0.75, maxIter), 4)
    };
  }

  // IFS mode: F_i(X) = s * X + (1 - s) * anchor_i
  // Allows varying scale factor s around 0.5 to demonstrate gaps vs overlap!
  let triangles = [base];
  for (let k = 0; k < maxIter; k++) {
    const next = [];
    for (const tri of triangles) {
      for (let anchorIdx = 0; anchorIdx < 3; anchorIdx++) {
        const anchor = tri[anchorIdx];
        const child = tri.map((v) => [
          roundCoord(s * v[0] + (1 - s) * anchor[0], 4),
          roundCoord(s * v[1] + (1 - s) * anchor[1], 4)
        ]);
        next.push(child);
      }
    }
    triangles = next;
  }

  return {
    mode: 'ifs',
    baseTriangle: base,
    triangles: triangles.map((verts, idx) => ({ id: idx, vertices: verts })),
    removedHoles: [],
    triangleCount: triangles.length,
    removedCount: 0,
    scaleFactor: s,
    areaFraction: roundCoord(Math.pow(3 * s * s, maxIter), 4)
  };
}

/* ============================================================================
   MODULE 7: PYTHAGORAS TREE
   ============================================================================ */

export function generatePythagorasTree({
  iterations = 5,
  angleDeg = 45,
  baseSize = 4
} = {}) {
  const maxIter = Math.max(0, Math.min(9, Math.round(iterations)));
  const alpha = Math.max(20, Math.min(70, angleDeg));
  const alphaRad = degToRad(alpha);
  const cosA = Math.cos(alphaRad);
  const sinA = Math.sin(alphaRad);
  const L = Math.max(1, Math.min(6, baseSize));

  // Base square: P=(0,0), Q=(4,0), R=(4,4), U=(0,4)
  const rootSquare = {
    id: '0',
    depth: 0,
    vertices: [
      [0, 0],
      [L, 0],
      [L, L],
      [0, L]
    ],
    color: FRACTAL_LEVEL_COLORS[0]
  };

  const squares = [rootSquare];
  const triangles = [];
  let frontier = [rootSquare];

  for (let depth = 1; depth <= maxIter; depth++) {
    const nextFrontier = [];
    for (const sq of frontier) {
      // Top edge goes from U (vertices[3]) to R (vertices[2])
      const U = sq.vertices[3];
      const R = sq.vertices[2];
      const ex = R[0] - U[0];
      const ey = R[1] - U[1];
      // Outward normal pointing above top edge U -> R
      const nx = -ey;
      const ny = ex;

      // Apex V of right-angled triangle on top edge UR
      const V = [
        roundCoord(U[0] + cosA * cosA * ex + sinA * cosA * nx, 4),
        roundCoord(U[1] + cosA * cosA * ey + sinA * cosA * ny, 4)
      ];

      triangles.push({
        id: `tri-${sq.id}`,
        depth,
        vertices: [U, R, V]
      });

      // Left square sits on edge U -> V
      const lex = V[0] - U[0];
      const ley = V[1] - U[1];
      const lnx = -ley;
      const lny = lex;
      const leftSquare = {
        id: `${sq.id}L`,
        depth,
        vertices: [
          U,
          V,
          [roundCoord(V[0] + lnx, 4), roundCoord(V[1] + lny, 4)],
          [roundCoord(U[0] + lnx, 4), roundCoord(U[1] + lny, 4)]
        ],
        color: FRACTAL_LEVEL_COLORS[depth % FRACTAL_LEVEL_COLORS.length]
      };

      // Right square sits on edge V -> R
      const rex = R[0] - V[0];
      const rey = R[1] - V[1];
      const rnx = -rey;
      const rny = rex;
      const rightSquare = {
        id: `${sq.id}R`,
        depth,
        vertices: [
          V,
          R,
          [roundCoord(R[0] + rnx, 4), roundCoord(R[1] + rny, 4)],
          [roundCoord(V[0] + rnx, 4), roundCoord(V[1] + rny, 4)]
        ],
        color: FRACTAL_LEVEL_COLORS[depth % FRACTAL_LEVEL_COLORS.length]
      };

      nextFrontier.push(leftSquare, rightSquare);
      squares.push(leftSquare, rightSquare);
    }
    frontier = nextFrontier;
  }

  // Compute bounds
  let minX = -3;
  let maxX = L + 3;
  let minY = -0.5;
  let maxY = L + 4;
  for (const sq of squares) {
    for (const [x, y] of sq.vertices) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  return {
    rootSquare,
    squares,
    triangles,
    squareCount: squares.length,
    leftScale: roundCoord(cosA, 4),
    rightScale: roundCoord(sinA, 4),
    bounds: { minX, maxX, minY, maxY }
  };
}
