/**
 * RubikLens Core Mathematical Engine
 *
 * Implements:
 * 1. Full 3x3x3 Rubik's Cube state representation using the PDF's numeric face mapping:
 *    White = 1 (Up), Yellow = 2 (Down), Red = 3 (Right),
 *    Orange = 4 (Left), Green = 5 (Front), Blue = 6 (Back).
 * 2. Physically accurate face turns (rotating the 3x3 face AND cycling the 4 adjoining
 *    edge strips on neighboring faces).
 * 3. Isolated 3x3 face 2D coordinate representation (center at (0,0), +x right, +y up)
 *    with 2x9 column-vector matrix C and exact 2x2 rotation matrices:
 *      - Clockwise 90° (θ = -90°):        R_CW  = [[0,  1], [-1, 0]]
 *      - Counterclockwise 90° (θ = +90°): R_CCW = [[0, -1], [ 1, 0]]
 * 4. Cyclic sticker permutation representation:
 *      - Corners: 1 -> 3 -> 9 -> 7 -> 1
 *      - Edges:   2 -> 6 -> 8 -> 4 -> 2
 *      - Center:  5 -> 5
 * 5. Periodicity & group identities: R^4 = I, R^-1 = R^3 = R^T.
 */

export const COLOR_MAP = {
  1: {
    id: 1,
    name: 'White',
    symbol: 'W',
    face: 'U',
    hex: '#F8FAFC',
    darkTextHex: '#0F172A',
    borderHex: '#CBD5E1'
  },
  2: {
    id: 2,
    name: 'Yellow',
    symbol: 'Y',
    face: 'D',
    hex: '#FACC15',
    darkTextHex: '#1E293B',
    borderHex: '#CA8A04'
  },
  3: {
    id: 3,
    name: 'Red',
    symbol: 'R',
    face: 'R',
    hex: '#EF4444',
    darkTextHex: '#FFFFFF',
    borderHex: '#B91C1C'
  },
  4: {
    id: 4,
    name: 'Orange',
    symbol: 'O',
    face: 'L',
    hex: '#F97316',
    darkTextHex: '#FFFFFF',
    borderHex: '#C2410C'
  },
  5: {
    id: 5,
    name: 'Green',
    symbol: 'G',
    face: 'F',
    hex: '#22C55E',
    darkTextHex: '#052E16',
    borderHex: '#15803D'
  },
  6: {
    id: 6,
    name: 'Blue',
    symbol: 'B',
    face: 'B',
    hex: '#3B82F6',
    darkTextHex: '#FFFFFF',
    borderHex: '#1D4ED8'
  }
};

export const FACE_KEYS = ['U', 'L', 'F', 'R', 'B', 'D'];

export const FACE_META = {
  U: { key: 'U', name: 'Top (Up)', colorName: 'White', matrixSymbol: 'W', colorId: 1 },
  D: { key: 'D', name: 'Bottom (Down)', colorName: 'Yellow', matrixSymbol: 'Y', colorId: 2 },
  R: { key: 'R', name: 'Right', colorName: 'Red', matrixSymbol: 'R', colorId: 3 },
  L: { key: 'L', name: 'Left', colorName: 'Orange', matrixSymbol: 'O', colorId: 4 },
  F: { key: 'F', name: 'Front', colorName: 'Green', matrixSymbol: 'G', colorId: 5 },
  B: { key: 'B', name: 'Back', colorName: 'Blue', matrixSymbol: 'B', colorId: 6 }
};

/**
 * Creates a solved 3x3x3 cube state using the PDF's numeric mapping (1..6).
 */
export function createSolvedCube() {
  const makeFace = (val) => [
    [val, val, val],
    [val, val, val],
    [val, val, val]
  ];
  return {
    U: makeFace(1), // White
    D: makeFace(2), // Yellow
    R: makeFace(3), // Red
    L: makeFace(4), // Orange
    F: makeFace(5), // Green
    B: makeFace(6)  // Blue
  };
}

export function cloneCube(cube) {
  const next = {};
  for (const key of FACE_KEYS) {
    next[key] = cube[key].map((row) => [...row]);
  }
  return next;
}

export function isCubeSolved(cube) {
  return FACE_KEYS.every((key) => {
    const center = cube[key][1][1];
    return cube[key].every((row) => row.every((cell) => cell === center));
  });
}

export function areCubesEqual(a, b) {
  return FACE_KEYS.every((key) =>
    a[key].every((row, r) => row.every((val, c) => val === b[key][r][c]))
  );
}

/**
 * Rotates a 3x3 face matrix 90° clockwise (when viewed straight on).
 */
export function rotateFaceMatrixCW(face) {
  return [
    [face[2][0], face[1][0], face[0][0]],
    [face[2][1], face[1][1], face[0][1]],
    [face[2][2], face[1][2], face[0][2]]
  ];
}

/**
 * Rotates a 3x3 face matrix 90° counterclockwise (when viewed straight on).
 */
export function rotateFaceMatrixCCW(face) {
  return [
    [face[0][2], face[1][2], face[2][2]],
    [face[0][1], face[1][1], face[2][1]],
    [face[0][0], face[1][0], face[2][0]]
  ];
}

/**
 * Defines the 4 adjoining 3-sticker edge strips affected by a clockwise 90° turn
 * of each face. Each strip lists [faceKey, row, col] coordinates in cyclic order:
 * strip[0] -> strip[1] -> strip[2] -> strip[3] -> strip[0] on a CW turn.
 */
const ADJACENT_STRIPS_CW = {
  F: [
    [['U', 2, 0], ['U', 2, 1], ['U', 2, 2]],
    [['R', 0, 0], ['R', 1, 0], ['R', 2, 0]],
    [['D', 0, 2], ['D', 0, 1], ['D', 0, 0]],
    [['L', 2, 2], ['L', 1, 2], ['L', 0, 2]]
  ],
  B: [
    [['U', 0, 2], ['U', 0, 1], ['U', 0, 0]],
    [['L', 0, 0], ['L', 1, 0], ['L', 2, 0]],
    [['D', 2, 0], ['D', 2, 1], ['D', 2, 2]],
    [['R', 2, 2], ['R', 1, 2], ['R', 0, 2]]
  ],
  U: [
    [['F', 0, 0], ['F', 0, 1], ['F', 0, 2]],
    [['L', 0, 0], ['L', 0, 1], ['L', 0, 2]],
    [['B', 0, 0], ['B', 0, 1], ['B', 0, 2]],
    [['R', 0, 0], ['R', 0, 1], ['R', 0, 2]]
  ],
  D: [
    [['F', 2, 0], ['F', 2, 1], ['F', 2, 2]],
    [['R', 2, 0], ['R', 2, 1], ['R', 2, 2]],
    [['B', 2, 0], ['B', 2, 1], ['B', 2, 2]],
    [['L', 2, 0], ['L', 2, 1], ['L', 2, 2]]
  ],
  R: [
    [['F', 0, 2], ['F', 1, 2], ['F', 2, 2]],
    [['U', 0, 2], ['U', 1, 2], ['U', 2, 2]],
    [['B', 2, 0], ['B', 1, 0], ['B', 0, 0]],
    [['D', 0, 2], ['D', 1, 2], ['D', 2, 2]]
  ],
  L: [
    [['U', 0, 0], ['U', 1, 0], ['U', 2, 0]],
    [['F', 0, 0], ['F', 1, 0], ['F', 2, 0]],
    [['D', 0, 0], ['D', 1, 0], ['D', 2, 0]],
    [['B', 2, 2], ['B', 1, 2], ['B', 0, 2]]
  ]
};

/**
 * Applies a single quarter-turn move to the cube and returns a new cube state.
 * Valid notations: 'U', "U'", 'D', "D'", 'F', "F'", 'B', "B'", 'R', "R'", 'L', "L'".
 */
export function applyCubeMove(cube, moveNotation) {
  const face = moveNotation[0];
  const isCCW = moveNotation.endsWith("'");
  if (!ADJACENT_STRIPS_CW[face]) {
    throw new Error(`Invalid Rubik move notation: ${moveNotation}`);
  }

  const next = cloneCube(cube);
  next[face] = isCCW ? rotateFaceMatrixCCW(cube[face]) : rotateFaceMatrixCW(cube[face]);

  const strips = ADJACENT_STRIPS_CW[face];
  // Read original strip values
  const vals = strips.map((strip) => strip.map(([f, r, c]) => cube[f][r][c]));

  // Cycle the 4 strips: CW moves i -> (i+1)%4; CCW moves i -> (i+3)%4
  const shift = isCCW ? 3 : 1;
  for (let i = 0; i < 4; i++) {
    const targetStrip = strips[(i + shift) % 4];
    const sourceVals = vals[i];
    for (let k = 0; k < 3; k++) {
      const [tf, tr, tc] = targetStrip[k];
      next[tf][tr][tc] = sourceVals[k];
    }
  }

  return next;
}

/**
 * Applies a sequence of move notations in order.
 */
export function applyCubeMoves(cube, moves) {
  return moves.reduce((acc, m) => applyCubeMove(acc, m), cube);
}

/**
 * Returns the set of sticker keys (`${face}-${r}-${c}`) affected by turning `face`.
 */
export function getAffectedStickerKeys(face) {
  const keys = new Set();
  if (!ADJACENT_STRIPS_CW[face]) return keys;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      keys.add(`${face}-${r}-${c}`);
    }
  }
  for (const strip of ADJACENT_STRIPS_CW[face]) {
    for (const [f, r, c] of strip) {
      keys.add(`${f}-${r}-${c}`);
    }
  }
  return keys;
}

export function getMoveDescription(moveNotation) {
  const face = moveNotation[0];
  const isCCW = moveNotation.endsWith("'");
  const meta = FACE_META[face];
  if (!meta) return moveNotation;
  return `${meta.name} (${meta.colorName}) — 90° ${isCCW ? 'Counterclockwise' : 'Clockwise'}`;
}

export const CUBE_MOVE_CONTROLS = [
  { face: 'U', cw: 'U', ccw: "U'", label: 'Top (U)', colorName: 'White', colorId: 1 },
  { face: 'F', cw: 'F', ccw: "F'", label: 'Front (F)', colorName: 'Green', colorId: 5 },
  { face: 'R', cw: 'R', ccw: "R'", label: 'Right (R)', colorName: 'Red', colorId: 3 },
  { face: 'L', cw: 'L', ccw: "L'", label: 'Left (L)', colorName: 'Orange', colorId: 4 },
  { face: 'B', cw: 'B', ccw: "B'", label: 'Back (B)', colorName: 'Blue', colorId: 6 },
  { face: 'D', cw: 'D', ccw: "D'", label: 'Bottom (D)', colorName: 'Yellow', colorId: 2 }
];

// =========================================================================
// STEP 2, 3, 4: SINGLE 3x3 FACE COORDINATES, ROTATION MATRICES & CYCLES
// =========================================================================

export const INITIAL_FACE_GRID = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9]
];

/**
 * Coordinates (x, y) of positions 1..9 with center (5) at (0, 0),
 * +x pointing right and +y pointing up.
 */
export const STICKER_POSITIONS = [
  { id: 1, row: 0, col: 0, x: -1, y: 1, kind: 'corner' },
  { id: 2, row: 0, col: 1, x: 0, y: 1, kind: 'edge' },
  { id: 3, row: 0, col: 2, x: 1, y: 1, kind: 'corner' },
  { id: 4, row: 1, col: 0, x: -1, y: 0, kind: 'edge' },
  { id: 5, row: 1, col: 1, x: 0, y: 0, kind: 'center' },
  { id: 6, row: 1, col: 2, x: 1, y: 0, kind: 'edge' },
  { id: 7, row: 2, col: 0, x: -1, y: -1, kind: 'corner' },
  { id: 8, row: 2, col: 1, x: 0, y: -1, kind: 'edge' },
  { id: 9, row: 2, col: 2, x: 1, y: -1, kind: 'corner' }
];

/**
 * Combined 2x9 coordinate matrix C where column (i - 1) is the [x, y]^T position
 * vector of sticker i (for i = 1..9).
 */
export const COORDINATE_MATRIX_C = [
  [-1, 0, 1, -1, 0, 1, -1, 0, 1],
  [1, 1, 1, 0, 0, 0, -1, -1, -1]
];

/**
 * Standard 2D rotation matrices for +x right, +y up (CCW angle θ > 0):
 * R(θ) = [[cos θ, -sin θ], [sin θ, cos θ]]
 * - Clockwise 90° (θ = -90°):        [[0, 1], [-1, 0]]
 * - Counterclockwise 90° (θ = +90°): [[0, -1], [1, 0]]
 */
export const ROTATION_MATRICES = {
  IDENTITY: [
    [1, 0],
    [0, 1]
  ],
  CW_90: [
    [0, 1],
    [-1, 0]
  ],
  DEG_180: [
    [-1, 0],
    [0, -1]
  ],
  CCW_90: [
    [0, -1],
    [1, 0]
  ]
};

/**
 * Returns the 2x2 rotation matrix for angle `thetaDeg` (positive = counterclockwise).
 */
export function get2DRotationMatrix(thetaDeg) {
  const rad = (thetaDeg * Math.PI) / 180;
  const clean = (v) => (Math.abs(v) < 1e-10 ? 0 : v);
  const c = clean(Math.cos(rad));
  const s = clean(Math.sin(rad));
  return [
    [c, clean(-s)],
    [s, c]
  ];
}

/**
 * Multiplies a 2x2 matrix A by a 2xN matrix B.
 */
export function multiply2x2By2xN(mat2x2, mat2xN) {
  const cols = mat2xN[0].length;
  const out = [new Array(cols), new Array(cols)];
  for (let j = 0; j < cols; j++) {
    out[0][j] = mat2x2[0][0] * mat2xN[0][j] + mat2x2[0][1] * mat2xN[1][j];
    out[1][j] = mat2x2[1][0] * mat2xN[0][j] + mat2x2[1][1] * mat2xN[1][j];
  }
  return out;
}

/**
 * Multiplies two 2x2 matrices A * B.
 */
export function multiply2x2Matrices(A, B) {
  return [
    [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
    [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]
  ];
}

export function transpose2x2(A) {
  return [
    [A[0][0], A[1][0]],
    [A[0][1], A[1][1]]
  ];
}

/**
 * Computes R^k where R is the clockwise 90° rotation matrix [[0, 1], [-1, 0]].
 * Works for any positive, zero, or negative integer k (period 4).
 */
export function getClockwisePowerMatrix(turns) {
  const mod = ((turns % 4) + 4) % 4;
  if (mod === 0) return ROTATION_MATRICES.IDENTITY.map((r) => [...r]);
  if (mod === 1) return ROTATION_MATRICES.CW_90.map((r) => [...r]);
  if (mod === 2) return ROTATION_MATRICES.DEG_180.map((r) => [...r]);
  return ROTATION_MATRICES.CCW_90.map((r) => [...r]);
}

/**
 * Reconstructs a 3x3 face grid from a 2x9 transformed coordinate matrix C'
 * where column j holds the new [x', y']^T position of sticker (j + 1).
 */
export function reconstructFaceFromCoords(coordMatrix2x9, stickerLabels = [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const grid = [
    [null, null, null],
    [null, null, null],
    [null, null, null]
  ];
  for (let j = 0; j < 9; j++) {
    const x = Math.round(coordMatrix2x9[0][j]);
    const y = Math.round(coordMatrix2x9[1][j]);
    const row = 1 - y; // y = +1 -> row 0, y = 0 -> row 1, y = -1 -> row 2
    const col = x + 1; // x = -1 -> col 0, x = 0 -> col 1, x = +1 -> col 2
    if (row >= 0 && row < 3 && col >= 0 && col < 3) {
      grid[row][col] = stickerLabels[j];
    }
  }
  return grid;
}

/**
 * Disjoint sticker cycles for a 90° clockwise face rotation (positions 1..9).
 */
export const CYCLES_CW = {
  corners: [1, 3, 9, 7],
  edges: [2, 6, 8, 4],
  center: [5]
};

/**
 * Applies a cyclic quarter-turn directly to a 3x3 sticker grid using the
 * disjoint position cycles (1->3->9->7->1, 2->6->8->4->2, 5->5 for CW).
 */
export function applyCyclicQuarterTurn(grid, direction = 'cw') {
  // Position index (1..9) -> (row, col)
  const posToRC = (pos) => [Math.floor((pos - 1) / 3), (pos - 1) % 3];
  const next = grid.map((r) => [...r]);

  const applyCycle = (cycle) => {
    const len = cycle.length;
    for (let i = 0; i < len; i++) {
      const fromPos = cycle[i];
      const toPos = direction === 'cw' ? cycle[(i + 1) % len] : cycle[(i - 1 + len) % len];
      const [fr, fc] = posToRC(fromPos);
      const [tr, tc] = posToRC(toPos);
      next[tr][tc] = grid[fr][fc];
    }
  };

  applyCycle(CYCLES_CW.corners);
  applyCycle(CYCLES_CW.edges);
  applyCycle(CYCLES_CW.center);
  return next;
}

/**
 * Applies `turns` clockwise 90° rotations (may be negative for CCW) to INITIAL_FACE_GRID.
 */
export function getFaceGridAfterTurns(turns) {
  const mat = getClockwisePowerMatrix(turns);
  const transformed = multiply2x2By2xN(mat, COORDINATE_MATRIX_C);
  return reconstructFaceFromCoords(transformed);
}

// =========================================================================
// STEP 5, 6, 7, 8: INTERCONNECTED TURNS, 3D CUBIE VECTORS, COMMUTATIVITY & INVERSES
// =========================================================================

export const OPPOSITE_FACE = {
  U: 'D',
  D: 'U',
  F: 'B',
  B: 'F',
  R: 'L',
  L: 'R'
};

export const ADJACENT_FACES = {
  F: ['U', 'R', 'D', 'L'],
  B: ['U', 'L', 'D', 'R'],
  U: ['F', 'L', 'B', 'R'],
  D: ['F', 'R', 'B', 'L'],
  R: ['F', 'U', 'B', 'D'],
  L: ['U', 'F', 'D', 'B']
};

/**
 * Inverts a single move notation ('F' <-> "F'").
 */
export function invertMoveNotation(move) {
  return move.endsWith("'") ? move[0] : `${move[0]}'`;
}

/**
 * Returns the mathematically valid inverse sequence: (ABC)^-1 = C^-1 B^-1 A^-1.
 */
export function invertMoveSequence(moves) {
  return [...moves].reverse().map(invertMoveNotation);
}

/**
 * Reverses only each move's direction while keeping the original order: A^-1 B^-1 C^-1.
 */
export function reverseDirectionOnlySequence(moves) {
  return moves.map(invertMoveNotation);
}

/**
 * Applies `quarterTurns` (1, 2, 3, or 4) of a face turn in `direction` ('cw' | 'ccw').
 */
export function applyTurnByQuarterCount(cube, face, quarterTurns = 1, direction = 'cw') {
  const notation = direction === 'ccw' ? `${face}'` : face;
  let next = cloneCube(cube);
  for (let i = 0; i < quarterTurns; i++) {
    next = applyCubeMove(next, notation);
  }
  return next;
}

/**
 * Returns which faces changed between `before` and `after` and confirms opposite face status.
 */
export function analyzeTurnFaceImpact(before, after, turnedFace) {
  const cubeChanged = !areCubesEqual(before, after);
  const changedFaces = FACE_KEYS.filter(
    (key) =>
      (cubeChanged && key === turnedFace) ||
      before[key].some((row, r) => row.some((val, c) => val !== after[key][r][c]))
  );
  const unchangedFaces = FACE_KEYS.filter((key) => !changedFaces.includes(key));
  return {
    turnedFace,
    oppositeFace: OPPOSITE_FACE[turnedFace],
    adjacentFaces: ADJACENT_FACES[turnedFace],
    changedFaces,
    unchangedFaces
  };
}

/**
 * 3D Right-handed rotation matrices R_x(θ), R_y(θ), R_z(θ) for integer multiples of 90°.
 * Coordinate convention:
 *   +x = Right (R at x=+1, L at x=-1)
 *   +y = Up    (U at y=+1, D at y=-1)
 *   +z = Front (F at z=+1, B at z=-1)
 */
export function get3DRotationMatrix(axis, thetaDeg) {
  const rad = (thetaDeg * Math.PI) / 180;
  const clean = (v) => {
    const r = Math.round(v * 1000) / 1000;
    return Object.is(r, -0) ? 0 : r;
  };
  const c = clean(Math.cos(rad));
  const s = clean(Math.sin(rad));
  const ns = clean(-s);

  if (axis === 'x') {
    return [
      [1, 0, 0],
      [0, c, ns],
      [0, s, c]
    ];
  }
  if (axis === 'y') {
    return [
      [c, 0, s],
      [0, 1, 0],
      [ns, 0, c]
    ];
  }
  return [
    [c, ns, 0],
    [s, c, 0],
    [0, 0, 1]
  ];
}

export function multiply3x3ByVec3(mat, vec) {
  return [
    mat[0][0] * vec[0] + mat[0][1] * vec[1] + mat[0][2] * vec[2],
    mat[1][0] * vec[0] + mat[1][1] * vec[1] + mat[1][2] * vec[2],
    mat[2][0] * vec[0] + mat[2][1] * vec[1] + mat[2][2] * vec[2]
  ];
}

/**
 * Maps each Rubik face turn ('F', "F'", etc.) to its 3D layer filter and right-handed
 * axis + signed angle (in degrees) when viewed from outside that face.
 */
export const FACE_3D_AXIS_MAP = {
  F: { axis: 'z', layerCoord: 1, cwDeg: -90, label: 'Front (z = +1)' },
  B: { axis: 'z', layerCoord: -1, cwDeg: 90, label: 'Back (z = −1)' },
  R: { axis: 'x', layerCoord: 1, cwDeg: -90, label: 'Right (x = +1)' },
  L: { axis: 'x', layerCoord: -1, cwDeg: 90, label: 'Left (x = −1)' },
  U: { axis: 'y', layerCoord: 1, cwDeg: -90, label: 'Upper (y = +1)' },
  D: { axis: 'y', layerCoord: -1, cwDeg: 90, label: 'Down (y = −1)' }
};

function normalVecToFaceKey(vec) {
  const [x, y, z] = vec;
  if (y === 1) return 'U';
  if (y === -1) return 'D';
  if (x === 1) return 'R';
  if (x === -1) return 'L';
  if (z === 1) return 'F';
  if (z === -1) return 'B';
  return null;
}

/**
 * Creates all 27 cubies with 3D positions (x, y, z) ∈ {-1, 0, 1}^3
 * and oriented facelet stickers matching createSolvedCube().
 */
export function createInitialCubies() {
  const cubies = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        const stickers = [];
        if (y === 1) stickers.push({ normal: [0, 1, 0], colorId: 1 });
        if (y === -1) stickers.push({ normal: [0, -1, 0], colorId: 2 });
        if (x === 1) stickers.push({ normal: [1, 0, 0], colorId: 3 });
        if (x === -1) stickers.push({ normal: [-1, 0, 0], colorId: 4 });
        if (z === 1) stickers.push({ normal: [0, 0, 1], colorId: 5 });
        if (z === -1) stickers.push({ normal: [0, 0, -1], colorId: 6 });

        cubies.push({
          id: `${x},${y},${z}`,
          home: [x, y, z],
          pos: [x, y, z],
          stickers
        });
      }
    }
  }
  return cubies;
}

/**
 * Applies a face move ('F', "F'", etc.) to the 3D cubie model by rotating
 * both cubie position vectors and sticker normals in that layer.
 */
export function applyCubieMove(cubies, moveNotation) {
  const face = moveNotation[0];
  const isCCW = moveNotation.endsWith("'");
  const spec = FACE_3D_AXIS_MAP[face];
  if (!spec) {
    throw new Error(`Invalid Rubik move notation: ${moveNotation}`);
  }
  const axisIdx = spec.axis === 'x' ? 0 : spec.axis === 'y' ? 1 : 2;
  const angleDeg = isCCW ? -spec.cwDeg : spec.cwDeg;
  const rotMat = get3DRotationMatrix(spec.axis, angleDeg);

  return cubies.map((cubie) => {
    if (cubie.pos[axisIdx] !== spec.layerCoord) {
      return {
        ...cubie,
        pos: [...cubie.pos],
        stickers: cubie.stickers.map((s) => ({ normal: [...s.normal], colorId: s.colorId }))
      };
    }
    return {
      ...cubie,
      pos: multiply3x3ByVec3(rotMat, cubie.pos).map((v) => Math.round(v)),
      stickers: cubie.stickers.map((s) => ({
        normal: multiply3x3ByVec3(rotMat, s.normal).map((v) => Math.round(v)),
        colorId: s.colorId
      }))
    };
  });
}

export function applyCubieMoves(cubies, moves) {
  return moves.reduce((acc, m) => applyCubieMove(acc, m), cubies);
}

/**
 * Projects the 3D cubie model back onto the 6 3x3 face matrices (U, D, L, R, F, B),
 * matching the exact unfolded net & matrix orientation of `createSolvedCube()`.
 */
export function cubiesToCubeFaces(cubies) {
  const cube = createSolvedCube();
  for (const cubie of cubies) {
    const [x, y, z] = cubie.pos;
    for (const st of cubie.stickers) {
      const faceKey = normalVecToFaceKey(st.normal);
      if (!faceKey) continue;
      let row = 0;
      let col = 0;
      if (faceKey === 'F') {
        row = 1 - y;
        col = x + 1;
      } else if (faceKey === 'B') {
        row = 1 - y;
        col = 1 - x;
      } else if (faceKey === 'R') {
        row = 1 - y;
        col = 1 - z;
      } else if (faceKey === 'L') {
        row = 1 - y;
        col = z + 1;
      } else if (faceKey === 'U') {
        row = z + 1;
        col = x + 1;
      } else if (faceKey === 'D') {
        row = 1 - z;
        col = x + 1;
      }
      cube[faceKey][row][col] = st.colorId;
    }
  }
  return cube;
}

/**
 * Counts how many stickers differ across all 6 faces between two cube states.
 */
export function countDifferingStickers(cubeA, cubeB) {
  let diffCount = 0;
  const diffKeys = new Set();
  for (const faceKey of FACE_KEYS) {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (cubeA[faceKey][r][c] !== cubeB[faceKey][r][c]) {
          diffCount++;
          diffKeys.add(`${faceKey}-${r}-${c}`);
        }
      }
    }
  }
  return { diffCount, diffKeys };
}
