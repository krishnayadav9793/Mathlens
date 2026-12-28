/**
 * Module 2 Math Engine — From Transformations to Prediction
 *
 * Reuses the existing RubikLens cube engine (utils/rubikCube.js) so all
 * predictions, inverses, and face rotations share one consistent model.
 */

import {
  createSolvedCube,
  cloneCube,
  areCubesEqual,
  applyCubeMove,
  applyCubeMoves,
  INITIAL_FACE_GRID,
  getFaceGridAfterTurns,
  FACE_KEYS,
  invertMoveNotation
} from '../../RubikLens/utils/rubikCube.js';

export const ALL_QUARTER_MOVES = ['F', "F'", 'R', "R'", 'U', "U'", 'L', "L'", 'B', "B'", 'D', "D'"];

/**
 * Compares two 3x3 grids and returns match stats & mismatched coordinates.
 */
export function compareGrids3x3(predicted, actual) {
  let matched = 0;
  const mismatches = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (Number(predicted[r][c]) === Number(actual[r][c])) {
        matched++;
      } else {
        mismatches.push({ row: r, col: c, predicted: predicted[r][c], actual: actual[r][c] });
      }
    }
  }
  return {
    exactMatch: mismatches.length === 0,
    matched,
    total: 9,
    mismatches
  };
}

/**
 * Compares two full cube states (6 faces x 9 stickers = 54 stickers).
 */
export function compareCubes(predictedCube, actualCube) {
  let matched = 0;
  const diffKeys = new Set();
  for (const face of FACE_KEYS) {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (Number(predictedCube[face][r][c]) === Number(actualCube[face][r][c])) {
          matched++;
        } else {
          diffKeys.add(`${face}-${r}-${c}`);
        }
      }
    }
  }
  return {
    exactMatch: diffKeys.size === 0,
    matched,
    total: 54,
    diffKeys
  };
}

/**
 * Single-face prediction exercises (Step 1 Part A).
 */
export const FACE_PREDICTION_CHALLENGES = [
  {
    id: 'face-cw-90',
    title: '90° Clockwise (R¹)',
    quarters: 1,
    direction: 'cw',
    angleLabel: '90° Clockwise',
    matrixLabel: 'R(-90°) = [[0, 1], [-1, 0]]',
    initialGrid: INITIAL_FACE_GRID.map((r) => [...r]),
    targetGrid: getFaceGridAfterTurns(1)
  },
  {
    id: 'face-180',
    title: '180° Rotation (R²)',
    quarters: 2,
    direction: 'cw',
    angleLabel: '180° Half-Turn',
    matrixLabel: 'R² = [[-1, 0], [0, -1]]',
    initialGrid: INITIAL_FACE_GRID.map((r) => [...r]),
    targetGrid: getFaceGridAfterTurns(2)
  },
  {
    id: 'face-cw-270',
    title: '270° Clockwise (R³ = R⁻¹)',
    quarters: 3,
    direction: 'cw',
    angleLabel: '270° Clockwise (90° CCW)',
    matrixLabel: 'R³ = R(+90°) = [[0, -1], [1, 0]]',
    initialGrid: INITIAL_FACE_GRID.map((r) => [...r]),
    targetGrid: getFaceGridAfterTurns(3)
  },
  {
    id: 'face-360',
    title: '360° Full Turn (R⁴ = I)',
    quarters: 4,
    direction: 'cw',
    angleLabel: '360° Full Turn',
    matrixLabel: 'R⁴ = I = [[1, 0], [0, 1]]',
    initialGrid: INITIAL_FACE_GRID.map((r) => [...r]),
    targetGrid: getFaceGridAfterTurns(4)
  }
];

/**
 * Full-cube successive rotation prediction challenges (Step 1 Part B).
 */
export const CUBE_PREDICTION_CHALLENGES = [
  {
    id: 'cube-f',
    title: 'Single Turn: F',
    description: 'Start from a solved cube and apply Front (F) 90° clockwise.',
    initialMoves: [],
    moves: ['F'],
    focusFaces: ['U', 'R', 'D', 'L', 'F']
  },
  {
    id: 'cube-fr',
    title: 'Two Turns: F → R',
    description: 'Start from a solved cube, turn Front (F) CW, then Right (R) CW.',
    initialMoves: [],
    moves: ['F', 'R'],
    focusFaces: ['F', 'R', 'U', 'D', 'L', 'B']
  },
  {
    id: 'cube-ru',
    title: 'Two Turns: R → U',
    description: 'Start from a solved cube, turn Right (R) CW, then Upper (U) CW.',
    initialMoves: [],
    moves: ['R', 'U'],
    focusFaces: ['U', 'F', 'R', 'B', 'L', 'D']
  },
  {
    id: 'cube-f-u-inv',
    title: 'Mixed Directions: F → U′',
    description: 'Start from a solved cube, turn Front (F) CW, then Upper (U′) CCW.',
    initialMoves: [],
    moves: ['F', "U'"],
    focusFaces: ['U', 'F', 'R', 'L', 'D', 'B']
  }
];

export function buildCubePredictionChallenge(challenge) {
  const solved = createSolvedCube();
  const initialCube = applyCubeMoves(solved, challenge.initialMoves || []);
  const actualCube = applyCubeMoves(initialCube, challenge.moves);
  return {
    ...challenge,
    initialCube,
    actualCube
  };
}

/**
 * Evaluates a candidate single-face rotation against a target 3x3 face.
 */
export function evaluateFaceTurnChoice(initialGrid, candidateQuarters, targetGrid) {
  const transformed = getFaceGridAfterTurns(candidateQuarters);
  return {
    transformed,
    ...compareGrids3x3(transformed, targetGrid)
  };
}

/**
 * Step 2 — Identify an unknown transformation (inverse problem S' = TS).
 */
export const IDENTIFY_FACE_CHALLENGES = [
  {
    id: 'id-face-ccw90',
    title: 'Single Face — Match 90° CCW (270° CW)',
    prompt: 'Which clockwise rotation transforms the initial 3×3 face into the final face?',
    initialGrid: INITIAL_FACE_GRID.map((r) => [...r]),
    targetGrid: getFaceGridAfterTurns(3),
    hint: 'Sticker 1 moved from top-left (-1, 1) to bottom-left (-1, -1), and sticker 3 moved to top-left.',
    canonicalAnswer: 3
  },
  {
    id: 'id-face-cw90',
    title: 'Single Face — Match 90° CW',
    prompt: 'Which clockwise rotation maps 1 → 3, 2 → 6, and 3 → 9?',
    initialGrid: INITIAL_FACE_GRID.map((r) => [...r]),
    targetGrid: getFaceGridAfterTurns(1),
    hint: 'Top row [1, 2, 3] became the right column [1, 2, 3] read top to bottom.',
    canonicalAnswer: 1
  },
  {
    id: 'id-face-180',
    title: 'Single Face — Match 180° Half-Turn',
    prompt: 'Which rotation flips every corner diagonally across the center?',
    initialGrid: INITIAL_FACE_GRID.map((r) => [...r]),
    targetGrid: getFaceGridAfterTurns(2),
    hint: 'Sticker 1 swapped with 9, 3 swapped with 7, and 2 swapped with 8.',
    canonicalAnswer: 2
  }
];

export const IDENTIFY_CUBE_CHALLENGES = [
  {
    id: 'id-cube-1-r',
    difficulty: '1 Move',
    title: 'Identify 1 Hidden Move (Easy)',
    description: 'Find any single quarter-turn T such that S′ = T·S.',
    initialMoves: [],
    hiddenSequence: ['R'],
    allowedMoves: ['F', "F'", 'R', "R'", 'U', "U'", 'L', "L'", 'B', "B'", 'D', "D'"],
    hint: 'Look at the Green (F) face: its right column turned White (1) or Yellow (2).'
  },
  {
    id: 'id-cube-1-fp',
    difficulty: '1 Move',
    title: 'Identify 1 Hidden Move (CCW)',
    description: 'Find the single turn that produced this state from a solved cube.',
    initialMoves: [],
    hiddenSequence: ["F'"],
    allowedMoves: ['F', "F'", 'R', "R'", 'U', "U'", 'L', "L'", 'B', "B'", 'D', "D'"],
    hint: 'Back (B) is unchanged, so the turn is Front (F or F′). Check which side received White (1).'
  },
  {
    id: 'id-cube-2-fr',
    difficulty: '2 Moves',
    title: 'Identify a 2-Move Sequence',
    description: 'Find a sequence of 2 quarter-turns transforming S into S′. Order matters!',
    initialMoves: [],
    hiddenSequence: ['F', 'R'],
    allowedMoves: ['F', "F'", 'R', "R'", 'U', "U'", 'L', "L'", 'B', "B'", 'D', "D'"],
    hint: 'Start by turning Front clockwise, then check how Right moves the updated White/Orange strip.'
  },
  {
    id: 'id-cube-2-fb',
    difficulty: '2 Moves',
    title: 'Identify a 2-Move Sequence (Multiple Valid Orders!)',
    description: 'Opposite faces commute! Either valid ordering of these two moves will be accepted.',
    initialMoves: [],
    hiddenSequence: ['F', 'B'],
    allowedMoves: ['F', "F'", 'R', "R'", 'U', "U'", 'L', "L'", 'B', "B'", 'D', "D'"],
    hint: 'Both Front and Back edges are shifted. Try F then B — or B then F!'
  },
  {
    id: 'id-cube-3-fru',
    difficulty: '3 Moves',
    title: 'Identify a 3-Move Sequence',
    description: 'Start from a solved cube and reconstruct a 3-turn sequence producing S′.',
    initialMoves: [],
    hiddenSequence: ['F', 'R', 'U'],
    allowedMoves: ['F', "F'", 'R', "R'", 'U', "U'", 'L', "L'", 'B', "B'", 'D', "D'"],
    hint: 'Notice the sequence starts with F, followed by R, and finishes with a turn of the top layer.'
  }
];

export function buildIdentifyCubeChallenge(challenge) {
  const solved = createSolvedCube();
  const initialCube = applyCubeMoves(solved, challenge.initialMoves || []);
  const targetCube = applyCubeMoves(initialCube, challenge.hiddenSequence);
  return {
    ...challenge,
    initialCube,
    targetCube
  };
}

/**
 * Verifies any proposed move sequence against initialCube -> targetCube.
 * Accepts ANY sequence that produces targetCube (even if different from hiddenSequence).
 */
export function verifyProposedSequence(initialCube, targetCube, proposedMoves) {
  const resultCube = applyCubeMoves(initialCube, proposedMoves);
  const exactMatch = areCubesEqual(resultCube, targetCube);
  const comparison = compareCubes(resultCube, targetCube);
  return {
    resultCube,
    exactMatch,
    matchedStickers: comparison.matched,
    totalStickers: comparison.total,
    diffKeys: comparison.diffKeys
  };
}

/**
 * Bounded BFS solver (up to `maxDepth`, default 2) to find a valid shortest sequence
 * matching `initialCube -> targetCube` within `allowedMoves`.
 * Useful for generating hints or checking equivalence without freezing the UI.
 */
export function findShortestMoveSequence(
  initialCube,
  targetCube,
  allowedMoves = ALL_QUARTER_MOVES,
  maxDepth = 2,
  maxNodes = 400
) {
  if (areCubesEqual(initialCube, targetCube)) return [];

  const serialize = (cube) =>
    FACE_KEYS.map((f) => cube[f].map((r) => r.join('')).join('')).join('|');

  const visited = new Set([serialize(initialCube)]);
  const queue = [{ cube: cloneCube(initialCube), path: [] }];
  let explored = 0;

  while (queue.length > 0 && explored < maxNodes) {
    const current = queue.shift();
    explored++;
    if (current.path.length >= maxDepth) continue;

    const lastMove = current.path[current.path.length - 1];
    for (const move of allowedMoves) {
      // Prune immediate inverse cancellation
      if (lastMove && invertMoveNotation(lastMove) === move) continue;
      const nextCube = applyCubeMove(current.cube, move);
      const nextPath = [...current.path, move];
      if (areCubesEqual(nextCube, targetCube)) {
        return nextPath;
      }
      if (nextPath.length < maxDepth) {
        const key = serialize(nextCube);
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({ cube: nextCube, path: nextPath });
        }
      }
    }
  }
  return null;
}

/**
 * Generates a fresh random cube sequence challenge of length 1..2 using allowed moves.
 */
export function generateRandomIdentifyChallenge(length = 1) {
  const pool = ['F', "F'", 'R', "R'", 'U', "U'", 'L', "L'", 'B', "B'", 'D', "D'"];
  const hiddenSequence = [];
  let prevFace = '';
  for (let i = 0; i < length; i++) {
    const candidates = pool.filter((m) => m[0] !== prevFace);
    const move = candidates[Math.floor(Math.random() * candidates.length)];
    hiddenSequence.push(move);
    prevFace = move[0];
  }
  const initialCube = createSolvedCube();
  const targetCube = applyCubeMoves(initialCube, hiddenSequence);
  return {
    id: `custom-${hiddenSequence.join('-')}-${Date.now()}`,
    difficulty: `${length} ${length === 1 ? 'Move' : 'Moves'}`,
    title: `Random Challenge (${length} ${length === 1 ? 'Move' : 'Moves'})`,
    description: `Identify a move sequence of ${length} turn(s) that transforms S into S′.`,
    initialMoves: [],
    hiddenSequence,
    allowedMoves: pool,
    hint: `First move involves face ${hiddenSequence[0][0]}.`,
    initialCube,
    targetCube
  };
}
