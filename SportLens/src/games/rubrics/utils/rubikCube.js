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
