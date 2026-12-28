/**
 * Module 3 Math Engine — Pattern Recognition & Symmetry Through Rubik's Cube
 *
 * Implements:
 * - Recognizable valid-move cube patterns (Checkerboard, Six Spots, Cube-in-a-Cube, Superflip, etc.)
 * - Binary mask extraction B, Hadamard product H = B ⊙ P, Frobenius inner product s, coverage score
 * - Single-color difference matrix D = B - P (+1 extra, -1 missing, 0 match)
 * - Two-color complementary masks P1, P2 = J - P1, D1, D2
 * - Multicolor per-color masks + direct matrix comparison D = A - P
 * - D4 rotation/reflection symmetry comparison & mismatch counting
 */

import { rotateFaceMatrixCW } from '../../RubikLens/utils/rubikCube.js';

export const ALL_ONES_3X3 = [
  [1, 1, 1],
  [1, 1, 1],
  [1, 1, 1]
];

/**
 * Valid cube move sequences producing classic Rubik's Cube patterns from a solved cube.
 * Uses standard 90° quarter-turns supported by SportLens/RubikLens/utils/rubikCube.js.
 */
export const CUBE_PATTERNS = [
  {
    id: 'checkerboard',
    name: 'Checkerboard',
    subtitle: 'Opposite colors alternate on all 6 faces',
    moves: ['R', 'R', 'L', 'L', 'U', 'U', 'D', 'D', 'F', 'F', 'B', 'B'],
    notation: 'R² L² U² D² F² B²',
    characteristics:
      'Every face displays a symmetric 2-color checkerboard of opposite faces (W/Y, R/O, G/B).',
    symmetryNote: 'Invariant under 90° rotations? No, a 90° turn swaps the checkerboard corners/edges, while 180° turns preserve it!'
  },
  {
    id: 'six-spots',
    name: 'Six Spots (Dot Pattern)',
    subtitle: 'Every face center sits inside a contrasting border',
    moves: ['U', "D'", 'R', "L'", 'F', "B'", 'U', "D'"],
    notation: "U D' R L' F B' U D'",
    characteristics:
      'All 6 faces share the exact same geometric structure: 8 outer stickers of one color surrounding a 1-sticker center dot of another.',
    symmetryNote: 'Only center stickers differ from the surrounding ring — pure ring vs center symmetry.'
  },
  {
    id: 'stripes',
    name: 'Vertical Stripes',
    subtitle: 'Three parallel color bars across four faces',
    moves: ['F', 'F', 'U', 'U', 'F', 'F', 'U', 'U'],
    notation: 'F² U² F² U²',
    characteristics:
      'Uses only two perpendicular faces repeated twice, creating alternating bands around the cube.',
    symmetryNote: 'Demonstrates how repeating a simple 2-move pair generates global order.'
  },
  {
    id: 'cube-in-cube',
    name: 'Cube-in-a-Cube',
    subtitle: 'A smaller 2×2 corner cube seems nested inside the 3×3',
    moves: ['F', 'L', 'F', "U'", 'R', 'U', 'F', 'F', 'L', 'L', "U'", "L'", 'B', "D'", "B'", 'L', 'L', 'U'],
    notation: "F L F U' R U F² L² U' L' B D' B' L² U",
    characteristics:
      'Two opposite corners appear visually rotated inside the larger cube while preserving 3-color clusters.',
    symmetryNote: 'Illustrates how long deterministic sequences yield structured visual illusions.'
  },
  {
    id: 'superflip',
    name: 'Superflip',
    subtitle: 'Every single edge piece is flipped in place',
    moves: [
      'U', 'R', 'R', 'F', 'B', 'R', 'B', 'B', 'R', 'U', 'U', 'L', 'B', 'B', 'R', "U'", "D'", 'R', 'R', 'F', "R'", 'L', 'B', 'B', 'U', 'U', 'F', 'F'
    ],
    notation: "U R² F B R B² R U² L B² R U' D' R² F R' L B² U² F²",
    characteristics:
      'All 20 movable pieces stay in their home positions — corners are solved, while all 12 edges are flipped in place.',
    symmetryNote: 'One of the most symmetric states of the Rubik’s Cube group (20 half/quarter-turn showcase).'
  }
];

/**
 * Preset binary masks from RubikLens_22dec.pdf (Pages 12–13).
 */
export const BINARY_MASK_PRESETS = {
  checkerboard: {
    id: 'checkerboard',
    name: 'Checkerboard',
    mask: [
      [1, 0, 1],
      [0, 1, 0],
      [1, 0, 1]
    ]
  },
  cross: {
    id: 'cross',
    name: 'Cross (+)',
    mask: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 1, 0]
    ]
  },
  diagonal: {
    id: 'diagonal',
    name: 'Diagonal',
    mask: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1]
    ]
  },
  corners: {
    id: 'corners',
    name: 'Corners',
    mask: [
      [1, 0, 1],
      [0, 0, 0],
      [1, 0, 1]
    ]
  },
  horizontal: {
    id: 'horizontal',
    name: 'Horizontal Strip',
    mask: [
      [0, 0, 0],
      [1, 1, 1],
      [0, 0, 0]
    ]
  },
  lShape: {
    id: 'lShape',
    name: 'L-Shape',
    mask: [
      [1, 0, 0],
      [1, 0, 0],
      [1, 1, 1]
    ]
  },
  tShape: {
    id: 'tShape',
    name: 'T-Shape',
    mask: [
      [1, 1, 1],
      [0, 1, 0],
      [0, 1, 0]
    ]
  }
};

/**
 * Extracts binary matrix B where entries equal to targetColor are 1, others are 0.
 */
export function extractBinaryMatrix(faceMatrix, targetColor) {
  return faceMatrix.map((row) => row.map((val) => (val === targetColor ? 1 : 0)));
}

/**
 * Element-wise Hadamard product H = B ⊙ P.
 */
export function hadamardProduct3x3(A, B) {
  return A.map((row, r) => row.map((val, c) => val * B[r][c]));
}

/**
 * Sum of all entries in a 3x3 matrix.
 */
export function sumMatrix3x3(mat) {
  let total = 0;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      total += mat[r][c];
    }
  }
  return total;
}

/**
 * Frobenius inner product s = Σ_ij B_ij * P_ij and safe pattern coverage score.
 */
export function computeBinaryMaskAnalysis(faceMatrix, targetColor, mask) {
  const binaryB = extractBinaryMatrix(faceMatrix, targetColor);
  const hadamardH = hadamardProduct3x3(binaryB, mask);
  const frobeniusS = sumMatrix3x3(hadamardH);
  const maskTotal = sumMatrix3x3(mask);
  const coveragePct = maskTotal === 0 ? null : (100 * frobeniusS) / maskTotal;
  const diffD = subtractMatrices3x3(binaryB, mask);
  const isExactMaskMatch = isZeroMatrix3x3(diffD);

  return {
    binaryB,
    maskP: mask,
    hadamardH,
    frobeniusS,
    maskTotal,
    isEmptyMask: maskTotal === 0,
    coveragePct,
    diffD,
    isExactMaskMatch
  };
}

/**
 * Entrywise subtraction D = A - B.
 */
export function subtractMatrices3x3(A, B) {
  return A.map((row, r) => row.map((val, c) => val - B[r][c]));
}

export function isZeroMatrix3x3(mat) {
  return mat.every((row) => row.every((val) => val === 0));
}

/**
 * Complementary mask P2 = J - P1.
 */
export function getComplementaryMask(mask) {
  return mask.map((row) => row.map((val) => 1 - val));
}

/**
 * Step 3 PDF Configurations (all achieve 100% coverage with checkerboard mask for White = 1!).
 */
export const SINGLE_COLOR_PDF_CASES = {
  exact: {
    id: 'exact',
    label: 'Case 1: Exact Checkerboard',
    description: 'White (1) matches the mask exactly; Yellow (2) fills the 4 remaining squares.',
    targetColor: 1,
    face: [
      [1, 2, 1],
      [2, 1, 2],
      [1, 2, 1]
    ]
  },
  allTarget: {
    id: 'allTarget',
    label: 'Case 2: Completely White Face',
    description: 'All 9 stickers are White (1) — coverage is still 100%, but D reveals 4 extra (+1) stickers!',
    targetColor: 1,
    face: [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1]
    ]
  },
  mixedBackground: {
    id: 'mixedBackground',
    label: 'Case 3: Mixed Background Colors',
    description: 'White (1) matches the mask (D = 0!), yet the 4 non-white stickers are different colors.',
    targetColor: 1,
    face: [
      [1, 3, 1],
      [5, 1, 6],
      [1, 2, 1]
    ]
  }
};

/**
 * Step 4: Two-color complete pattern recognition using complementary masks P1 and P2 = J - P1.
 */
export function computeTwoColorAnalysis(faceMatrix, color1, color2, mask1) {
  const mask2 = getComplementaryMask(mask1);
  const B1 = extractBinaryMatrix(faceMatrix, color1);
  const B2 = extractBinaryMatrix(faceMatrix, color2);
  const D1 = subtractMatrices3x3(B1, mask1);
  const D2 = subtractMatrices3x3(B2, mask2);
  const match1 = isZeroMatrix3x3(D1);
  const match2 = isZeroMatrix3x3(D2);

  return {
    color1,
    color2,
    P1: mask1,
    P2: mask2,
    B1,
    B2,
    D1,
    D2,
    match1,
    match2,
    isExactTwoColorMatch: color1 !== color2 && match1 && match2
  };
}

/**
 * Step 5 & 6: Reference multicolor patterns (including exact PDF p.17-18 example).
 */
export const MULTICOLOR_PATTERNS = {
  pdfThreeColor: {
    id: 'pdfThreeColor',
    name: 'PDF 3-Color Pattern (W / Y / R)',
    reference: [
      [1, 2, 1],
      [3, 1, 3],
      [1, 2, 1]
    ],
    sampleMismatch: [
      [1, 2, 1],
      [3, 1, 5],
      [1, 2, 1]
    ]
  },
  crossTriColor: {
    id: 'crossTriColor',
    name: 'Tri-Color Cross (G / W / R)',
    reference: [
      [3, 1, 3],
      [1, 5, 1],
      [3, 1, 3]
    ],
    sampleMismatch: [
      [3, 1, 3],
      [1, 5, 6],
      [3, 1, 3]
    ]
  },
  frameFourColor: {
    id: 'frameFourColor',
    name: '4-Color Corners & Edges',
    reference: [
      [4, 2, 4],
      [6, 5, 6],
      [3, 2, 3]
    ],
    sampleMismatch: [
      [4, 2, 4],
      [6, 5, 1],
      [3, 2, 3]
    ]
  }
};

/**
 * Analyzes a face matrix `actual` against a multicolor reference matrix `reference`
 * using BOTH:
 * 1) Per-color binary masks & difference matrices (D_c = B_c - P_c)
 * 2) Direct matrix subtraction (D = A - P)
 */
export function computeMulticolorAnalysis(actual, reference) {
  const colorSet = new Set();
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      colorSet.add(reference[r][c]);
    }
  }
  const requiredColors = Array.from(colorSet).sort((a, b) => a - b);

  const perColor = requiredColors.map((colorId) => {
    const P = extractBinaryMatrix(reference, colorId);
    const B = extractBinaryMatrix(actual, colorId);
    const D = subtractMatrices3x3(B, P);
    const exactMatch = isZeroMatrix3x3(D);
    return { colorId, P, B, D, exactMatch };
  });

  // Direct comparison D = A - P
  const directDiff = subtractMatrices3x3(actual, reference);
  const directExactMatch = isZeroMatrix3x3(directDiff);

  // Count actual mismatched cells (remember numeric difference is just a label mismatch!)
  let mismatchCount = 0;
  const mismatchPositions = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (actual[r][c] !== reference[r][c]) {
        mismatchCount++;
        mismatchPositions.push({ row: r, col: c, actual: actual[r][c], expected: reference[r][c] });
      }
    }
  }

  // Exact match requires every required color mask matches AND every cell of the face is accounted for
  const allMasksMatch = perColor.every((entry) => entry.exactMatch);
  const faceFullyAccounted = actual.every((row) => row.every((val) => colorSet.has(val)));

  return {
    requiredColors,
    perColor,
    maskExactMatch: allMasksMatch && faceFullyAccounted,
    directDiff,
    directExactMatch,
    mismatchCount,
    mismatchPositions
  };
}

/**
 * Generates all 8 D4 symmetries (4 rotations + 4 reflections) of a 3x3 matrix.
 */
export function reflectHorizontal3x3(mat) {
  return mat.map((row) => [...row].reverse());
}

export function getD4Symmetries(mat) {
  const r0 = mat.map((r) => [...r]);
  const r90 = rotateFaceMatrixCW(r0);
  const r180 = rotateFaceMatrixCW(r90);
  const r270 = rotateFaceMatrixCW(r180);

  return [
    { id: 'r0', label: '0° (Original)', matrix: r0 },
    { id: 'r90', label: '90° CW Rotation', matrix: r90 },
    { id: 'r180', label: '180° Rotation', matrix: r180 },
    { id: 'r270', label: '270° CW Rotation', matrix: r270 },
    { id: 'fh', label: 'Horizontal Flip', matrix: reflectHorizontal3x3(r0) },
    { id: 'fh90', label: 'Flip + 90° CW', matrix: reflectHorizontal3x3(r90) },
    { id: 'fh180', label: 'Vertical Flip', matrix: reflectHorizontal3x3(r180) },
    { id: 'fh270', label: 'Flip + 270° CW', matrix: reflectHorizontal3x3(r270) }
  ];
}

/**
 * Finds the best D4-symmetric match (lowest mismatch count) between `actual` and `reference`.
 */
export function findBestD4Match(actual, reference) {
  const syms = getD4Symmetries(reference);
  let best = null;
  const results = syms.map((sym) => {
    let mismatches = 0;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (actual[r][c] !== sym.matrix[r][c]) mismatches++;
      }
    }
    const entry = { ...sym, mismatches, exact: mismatches === 0 };
    if (!best || mismatches < best.mismatches) {
      best = entry;
    }
    return entry;
  });
  return { best, results };
}
