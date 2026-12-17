/**
 * ArtLens Module 4 Mathematical Engine
 * From Simple Shapes to Fractal Art (Recursive Binary Fractal Tree)
 *  - Step 1: Trunk branch as a 2 x 2 coordinate matrix A = [[0, 0], [0, L]]
 *  - Step 2: Two first-level branches A1 = R(+theta) S A + T, A2 = R(-theta) S A + T
 *  - Step 3: 4-Operation recursive rule (Translate to origin -> Scale -> Rotate -> Translate to endpoint)
 *            with toggleable origin-translation to demonstrate branch disconnection when omitted
 *  - Step 4: Symmetric & asymmetric recursive fractal trees up to 8 iterations
 */

import { roundCoord, formatCoord } from './shapes.js';
import {
  getRotationMatrix2D,
  getScalingMatrix2D,
  applyTransform2x2ToPoints
} from './patternTransforms.js';

export const FRACTAL_LEVEL_COLORS = [
  '#C48349', // Level 0: Warm Chestnut Trunk (clear contrast in Dark & Light modes)
  '#4C95F8', // Level 1
  '#2DD4BF', // Level 2
  '#34D399', // Level 3
  '#38BDF8', // Level 4
  '#A78BFA', // Level 5
  '#F472B6', // Level 6
  '#F2AC57', // Level 7
  '#22D3EE'  // Level 8
];

export function createTrunkBranch(trunkLength = 4) {
  const L = roundCoord(trunkLength, 3);
  return {
    start: [0, 0],
    end: [0, L],
    matrix: [
      [0, 0],
      [0, L]
    ]
  };
}

/**
 * Generates one child branch from a parent segment [parentStart -> parentEnd].
 * Note: R(angleDeg) uses standard counterclockwise rotation [[cos, -sin], [sin, cos]],
 * so +angleDeg rotates left (Branch 1) and -angleDeg rotates right (Branch 2).
 */
export function computeChildBranch({
  parentStart,
  parentEnd,
  branchAngleDeg = 30,
  scaleFactor = 0.5,
  translateToOrigin = true
}) {
  const [sx, sy] = parentStart;
  const [ex, ey] = parentEnd;

  // Operation 1: Optionally translate parent segment root back to origin (0, 0)
  const localPts = translateToOrigin
    ? [
        [0, 0],
        [roundCoord(ex - sx, 4), roundCoord(ey - sy, 4)]
      ]
    : [
        [roundCoord(sx, 4), roundCoord(sy, 4)],
        [roundCoord(ex, 4), roundCoord(ey, 4)]
      ];

  // Operation 2: Scale by s * I_2
  const S = getScalingMatrix2D(scaleFactor, scaleFactor);
  const scaledPts = applyTransform2x2ToPoints(S, localPts);

  // Operation 3: Rotate relative to parent direction (+theta for left, -theta for right)
  const R = getRotationMatrix2D(branchAngleDeg);
  const rotatedPts = applyTransform2x2ToPoints(R, scaledPts);

  // Operation 4: Translate by endpoint T = [[ex, ex], [ey, ey]]
  const childStart = [roundCoord(rotatedPts[0][0] + ex, 3), roundCoord(rotatedPts[0][1] + ey, 3)];
  const childEnd = [roundCoord(rotatedPts[1][0] + ex, 3), roundCoord(rotatedPts[1][1] + ey, 3)];

  return {
    localPts: localPts.map(([x, y]) => [roundCoord(x, 3), roundCoord(y, 3)]),
    scaledPts: scaledPts.map(([x, y]) => [roundCoord(x, 3), roundCoord(y, 3)]),
    rotatedPts: rotatedPts.map(([x, y]) => [roundCoord(x, 3), roundCoord(y, 3)]),
    start: childStart,
    end: childEnd,
    matrix: [
      [childStart[0], childEnd[0]],
      [childStart[1], childEnd[1]]
    ],
    S,
    R
  };
}

/**
 * Generates full Step 3 four-operation walkthrough starting from the PDF worked example:
 * A = [[0,0],[0,L]], s = scaleFactor, theta = angleDeg.
 */
export function computeBranchWorkthrough({
  trunkLength = 4,
  angleDeg = 30,
  scaleFactor = 0.5,
  translateToOrigin = true
} = {}) {
  const trunk = createTrunkBranch(trunkLength);

  // Iteration 1: Branches A1 (+theta) and A2 (-theta)
  const branch1 = computeChildBranch({
    parentStart: trunk.start,
    parentEnd: trunk.end,
    branchAngleDeg: angleDeg,
    scaleFactor,
    translateToOrigin: true
  });
  const branch2 = computeChildBranch({
    parentStart: trunk.start,
    parentEnd: trunk.end,
    branchAngleDeg: -angleDeg,
    scaleFactor,
    translateToOrigin: true
  });

  // Iteration 2 from A1 (A11 and A12) showing all 4 operations
  const branch11 = computeChildBranch({
    parentStart: branch1.start,
    parentEnd: branch1.end,
    branchAngleDeg: angleDeg,
    scaleFactor,
    translateToOrigin
  });
  const branch12 = computeChildBranch({
    parentStart: branch1.start,
    parentEnd: branch1.end,
    branchAngleDeg: -angleDeg,
    scaleFactor,
    translateToOrigin
  });

  // Iteration 2 from A2 (A21 and A22)
  const branch21 = computeChildBranch({
    parentStart: branch2.start,
    parentEnd: branch2.end,
    branchAngleDeg: angleDeg,
    scaleFactor,
    translateToOrigin
  });
  const branch22 = computeChildBranch({
    parentStart: branch2.start,
    parentEnd: branch2.end,
    branchAngleDeg: -angleDeg,
    scaleFactor,
    translateToOrigin
  });

  return {
    trunk,
    branch1,
    branch2,
    branch11,
    branch12,
    branch21,
    branch22
  };
}

/**
 * Recursively generates segments of a binary fractal tree for 0..8 iterations.
 */
export function generateFractalTree({
  trunkLength = 4,
  iterations = 6,
  leftAngleDeg = 30,
  rightAngleDeg = -30,
  leftScale = 0.62,
  rightScale = 0.62,
  translateToOrigin = true
} = {}) {
  const safeIter = Math.max(0, Math.min(8, Math.round(iterations)));
  const trunk = createTrunkBranch(trunkLength);

  const segments = [
    {
      id: '0',
      level: 0,
      side: 'trunk',
      start: trunk.start,
      end: trunk.end,
      matrix: trunk.matrix,
      color: FRACTAL_LEVEL_COLORS[0]
    }
  ];

  const levelCounts = [1];
  let frontier = [segments[0]];

  for (let level = 1; level <= safeIter; level++) {
    const nextFrontier = [];
    const color = FRACTAL_LEVEL_COLORS[level % FRACTAL_LEVEL_COLORS.length];

    for (let i = 0; i < frontier.length; i++) {
      const parent = frontier[i];

      const leftChild = computeChildBranch({
        parentStart: parent.start,
        parentEnd: parent.end,
        branchAngleDeg: leftAngleDeg,
        scaleFactor: leftScale,
        translateToOrigin
      });
      const leftSeg = {
        id: `${parent.id}L`,
        level,
        side: 'left',
        start: leftChild.start,
        end: leftChild.end,
        matrix: leftChild.matrix,
        color
      };

      const rightChild = computeChildBranch({
        parentStart: parent.start,
        parentEnd: parent.end,
        branchAngleDeg: rightAngleDeg,
        scaleFactor: rightScale,
        translateToOrigin
      });
      const rightSeg = {
        id: `${parent.id}R`,
        level,
        side: 'right',
        start: rightChild.start,
        end: rightChild.end,
        matrix: rightChild.matrix,
        color
      };

      nextFrontier.push(leftSeg, rightSeg);
      segments.push(leftSeg, rightSeg);
    }

    levelCounts.push(nextFrontier.length);
    frontier = nextFrontier;
  }

  let minX = -2;
  let maxX = 2;
  let minY = -0.5;
  let maxY = Math.max(trunkLength + 1, 5);

  for (const seg of segments) {
    for (const pt of [seg.start, seg.end]) {
      if (pt[0] < minX) minX = pt[0];
      if (pt[0] > maxX) maxX = pt[0];
      if (pt[1] < minY) minY = pt[1];
      if (pt[1] > maxY) maxY = pt[1];
    }
  }

  return {
    segments,
    levelCounts,
    totalSegments: segments.length,
    newSegmentsLastLevel: levelCounts[levelCounts.length - 1],
    bounds: { minX, maxX, minY, maxY }
  };
}

const FRACTAL_SPANS = [
  16, 20, 30, 40, 50, 80, 100, 160, 200, 400, 500, 800, 1000, 1600, 2000
];

/**
 * Selects clean 1-2-5 adaptive tick intervals: 1, 2, 5, 10, 20, 50, 100, ...
 */
export function getFractalGridStep(span) {
  if (span <= 10) return 1;
  if (span <= 25) return 2;
  if (span <= 50) return 5;
  if (span <= 100) return 10;
  if (span <= 250) return 20;
  if (span <= 500) return 50;
  if (span <= 1000) return 100;
  return Math.ceil(span / 10 / 100) * 100;
}

/**
 * Computes raw bounding box across all rendered fractal segments and guide points.
 */
export function measureFractalBounds({ trunkLength = 4, segments = [], extraPoints = [] } = {}) {
  let minX = 0;
  let maxX = 0;
  let minY = 0;
  let maxY = Math.max(0, trunkLength);

  const scanPoint = (pt) => {
    if (!pt) return;
    if (pt[0] < minX) minX = pt[0];
    if (pt[0] > maxX) maxX = pt[0];
    if (pt[1] < minY) minY = pt[1];
    if (pt[1] > maxY) maxY = pt[1];
  };

  for (const seg of segments) {
    scanPoint(seg.start);
    scanPoint(seg.end);
  }
  for (const pt of extraPoints) {
    scanPoint(pt);
  }

  return {
    minX,
    maxX,
    minY: Math.min(0, minY),
    maxY: Math.max(trunkLength, maxY)
  };
}

/**
 * Builds a clean 1:1 grid-aligned viewport from measured fractal bounds.
 */
export function computeFractalViewport({
  trunkLength = 4,
  segments = [],
  extraPoints = [],
  bounds = null
} = {}) {
  const b = bounds || measureFractalBounds({ trunkLength, segments, extraPoints });
  const absMaxX = Math.max(0.5, Math.abs(b.minX), Math.abs(b.maxX));
  const effMinY = Math.min(0, b.minY);
  const effMaxY = Math.max(trunkLength, b.maxY);
  const treeHeight = Math.max(1, effMaxY - effMinY);

  const needWidth = (absMaxX * 2) / 0.76;
  const needHeight = treeHeight / 0.76;
  const rawSpan = Math.max(16, needWidth, needHeight);

  const span =
    FRACTAL_SPANS.find((v) => v >= rawSpan) ?? Math.ceil(rawSpan / 200) * 200;

  const gridStep = getFractalGridStep(span);
  const viewMinX = -span / 2;
  const viewMaxX = span / 2;

  let viewMinY;
  if (effMinY >= -gridStep * 0.6 && effMaxY <= span - gridStep * 1.4) {
    viewMinY = -gridStep;
  } else {
    const extraY = span - treeHeight;
    const targetMinY = effMinY - extraY * 0.45;
    viewMinY = Math.floor(targetMinY / gridStep) * gridStep;
  }
  const viewMaxY = roundCoord(viewMinY + span, 2);

  const xStartTick = Math.ceil(viewMinX / gridStep) * gridStep;
  const xEndTick = Math.floor(viewMaxX / gridStep) * gridStep;
  const yStartTick = Math.ceil(viewMinY / gridStep) * gridStep;
  const yEndTick = Math.floor(viewMaxY / gridStep) * gridStep;

  const xTicks = [];
  for (let v = xStartTick; v <= xEndTick; v += gridStep) xTicks.push(roundCoord(v, 2));
  const yTicks = [];
  for (let v = yStartTick; v <= yEndTick; v += gridStep) yTicks.push(roundCoord(v, 2));

  return {
    minX: viewMinX,
    maxX: viewMaxX,
    minY: viewMinY,
    maxY: viewMaxY,
    span,
    gridStep,
    xTicks,
    yTicks
  };
}

/**
 * Hysteresis guard: keeps prevViewport completely static during slider drags
 * as long as all tree geometry sits comfortably within margins and isn't tiny.
 */
export function stabilizeFractalViewport(prevViewport, { trunkLength = 4, bounds }) {
  if (!prevViewport) {
    return computeFractalViewport({ trunkLength, bounds });
  }
  const edgeMargin = prevViewport.span * 0.05;
  const bottomMargin = Math.max(prevViewport.gridStep * 0.35, prevViewport.span * 0.03);
  const fits =
    bounds.minX >= prevViewport.minX + edgeMargin &&
    bounds.maxX <= prevViewport.maxX - edgeMargin &&
    bounds.minY >= prevViewport.minY + bottomMargin &&
    bounds.maxY <= prevViewport.maxY - edgeMargin;

  if (!fits) {
    return computeFractalViewport({ trunkLength, bounds });
  }

  const absMaxX = Math.max(0.5, Math.abs(bounds.minX), Math.abs(bounds.maxX));
  const treeH = Math.max(1, bounds.maxY - bounds.minY);
  const usedFraction = Math.max(absMaxX * 2, treeH) / prevViewport.span;

  if (prevViewport.span > 16 && usedFraction < 0.28) {
    return computeFractalViewport({ trunkLength, bounds });
  }

  return prevViewport;
}

export function formatBranchMatrixLatex(matrix, name = 'A') {
  return `${name} = \\begin{bmatrix} ${formatCoord(matrix[0][0], 3)} & ${formatCoord(matrix[0][1], 3)} \\\\ ${formatCoord(matrix[1][0], 3)} & ${formatCoord(matrix[1][1], 3)} \\end{bmatrix}`;
}
