import { createZeroMatrix } from "./matrix.js";

// Exact Module II example matrix from TicTacLens3.pdf p. 3
export const PDF_EXAMPLE_MODULE2_A = [
  [1, 1, 0],
  [-1, 1, 1],
  [0, -1, 0],
];

// Exact Step 3 example matrix from TicTacLens3.pdf p. 5-6 (s = [3, -2, 0, 0, 1, 0, 1, 1]^T)
export const PDF_EXAMPLE_MODULE3_A = [
  [1, 1, 1],
  [-1, 0, -1],
  [0, 0, 0],
];

// Reference pattern score interpretation cards from TicTacLens3.pdf p. 4
export const SCORE_INTERPRETATION_EXAMPLES = [
  {
    id: "complete-x",
    cells: ["X", "X", "X"],
    score: 3,
    label: "Complete X pattern",
  },
  {
    id: "incomplete-x",
    cells: ["X", "X", ""],
    score: 2,
    label: "Incomplete X pattern",
  },
  {
    id: "single-x",
    cells: ["X", "", ""],
    score: 1,
    label: "Single X",
  },
  {
    id: "blocked",
    cells: ["X", "X", "O"],
    score: 1,
    label: "Blocked pattern",
  },
  {
    id: "incomplete-o",
    cells: ["O", "O", ""],
    score: -2,
    label: "Incomplete O pattern",
  },
  {
    id: "complete-o",
    cells: ["O", "O", "O"],
    score: -3,
    label: "Complete O pattern",
  },
];

// Row-wise vectorization: vec(A) reads rows left-to-right, top-to-bottom
export function vectorizeRowWise(matrix) {
  const vec = [];
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      vec.push(matrix[r][c] ?? 0);
    }
  }
  return vec;
}

// Construct all straight-line binary pattern masks for an n x n grid:
// Order matches TicTacLens3.pdf p. 2 & p. 6:
//   rows 1..n, columns 1..n, principal diagonal, opposite diagonal.
export function generateLineMasks(size = 3) {
  const masks = [];
  let idx = 1;

  // Horizontal rows
  for (let r = 0; r < size; r++) {
    const matrix = createZeroMatrix(size);
    for (let c = 0; c < size; c++) matrix[r][c] = 1;
    masks.push({
      id: `P${idx}`,
      index: idx,
      shortName: r === 0 ? "First row" : r === 1 ? "Second row" : r === 2 ? "Third row" : `Row ${r + 1}`,
      prompt: `Construct a pattern mask that detects row ${r + 1} (${
        r === 0 ? "first row" : r === 1 ? "second row" : r === 2 ? "third row" : `row ${r + 1}`
      }).`,
      category: "horizontal",
      matrix,
      vector: vectorizeRowWise(matrix),
    });
    idx++;
  }

  // Vertical columns
  for (let c = 0; c < size; c++) {
    const matrix = createZeroMatrix(size);
    for (let r = 0; r < size; r++) matrix[r][c] = 1;
    masks.push({
      id: `P${idx}`,
      index: idx,
      shortName: c === 0 ? "First column" : c === 1 ? "Second column" : c === 2 ? "Third column" : `Column ${c + 1}`,
      prompt: `Construct a pattern mask that detects the ${
        c === 0 ? "first" : c === 1 ? "second" : c === 2 ? "third" : `${c + 1}th`
      } column.`,
      category: "vertical",
      matrix,
      vector: vectorizeRowWise(matrix),
    });
    idx++;
  }

  // Principal diagonal (r === c)
  {
    const matrix = createZeroMatrix(size);
    for (let i = 0; i < size; i++) matrix[i][i] = 1;
    masks.push({
      id: `P${idx}`,
      index: idx,
      shortName: "Principal diagonal",
      prompt: "Construct a pattern mask that detects the principal diagonal (top-left to bottom-right).",
      category: "diagonal",
      matrix,
      vector: vectorizeRowWise(matrix),
    });
    idx++;
  }

  // Opposite diagonal (r + c === size - 1)
  {
    const matrix = createZeroMatrix(size);
    for (let i = 0; i < size; i++) matrix[i][size - 1 - i] = 1;
    masks.push({
      id: `P${idx}`,
      index: idx,
      shortName: "Opposite diagonal",
      prompt: "Construct a pattern mask that detects the opposite diagonal (top-right to bottom-left).",
      category: "diagonal",
      matrix,
      vector: vectorizeRowWise(matrix),
    });
  }

  return masks;
}

export const PATTERN_MASKS_3X3 = generateLineMasks(3);

// Compare a student-constructed binary mask against a target pattern mask
export function compareMasks(candidate, target) {
  const rows = target.length;
  const cols = target[0]?.length || 0;
  const correctCells = [];
  const incorrectCells = [];
  const missedCells = [];
  let totalOnes = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const want = target[r][c] === 1 ? 1 : 0;
      const got = candidate?.[r]?.[c] === 1 ? 1 : 0;
      if (want === 1) totalOnes++;

      if (got === 1 && want === 1) correctCells.push([r, c]);
      else if (got === 1 && want === 0) incorrectCells.push([r, c]);
      else if (got === 0 && want === 1) missedCells.push([r, c]);
    }
  }

  return {
    isExactMatch: incorrectCells.length === 0 && missedCells.length === 0,
    correctCells,
    incorrectCells,
    missedCells,
    totalOnes,
  };
}

// Element-wise multiplication (Hadamard product) B = A ∘ P
export function hadamardProduct(a, b) {
  if (a.length !== b.length || (a[0]?.length || 0) !== (b[0]?.length || 0)) {
    throw new Error("Hadamard product requires matrices of identical dimensions.");
  }
  return a.map((row, r) => row.map((val, c) => ((val ?? 0) * (b[r][c] ?? 0)) || 0));
}

export function sumMatrix(matrix) {
  let total = 0;
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      total += matrix[r][c] ?? 0;
    }
  }
  return total || 0;
}

export function dotProduct(vecA, vecB) {
  if (vecA.length !== vecB.length) {
    throw new Error("Dot product requires vectors of equal length.");
  }
  let sum = 0;
  for (let i = 0; i < vecA.length; i++) {
    sum += (vecA[i] ?? 0) * (vecB[i] ?? 0);
  }
  return sum || 0;
}

// Direct + algebraic pattern evaluation.
// Critically checks ACTUAL cell values under the mask (not score alone),
// distinguishing e.g. Single X [1, 0, 0] (score +1) from Blocked [1, 1, -1] (score +1).
export function classifyMaskedPattern(boardMatrix, mask) {
  const maskedValues = [];
  for (let r = 0; r < mask.length; r++) {
    for (let c = 0; c < mask[r].length; c++) {
      if (mask[r][c] === 1) {
        maskedValues.push(boardMatrix[r]?.[c] ?? 0);
      }
    }
  }

  const targetLength = maskedValues.length;
  const xCount = maskedValues.filter((v) => v === 1).length;
  const oCount = maskedValues.filter((v) => v === -1).length;
  const emptyCount = maskedValues.filter((v) => v === 0).length;
  const score = maskedValues.reduce((acc, v) => acc + v, 0);

  let status = "empty";
  let label = "Empty line";
  let winner = null;
  let directMatchText = `No complete [${Array(targetLength).fill(1).join(",")}] or [${Array(targetLength).fill(-1).join(",")}] line`;

  if (xCount === targetLength && targetLength > 0) {
    status = "complete-x";
    label = "Complete X pattern";
    winner = "X";
    directMatchText = `Matches [${Array(targetLength).fill(1).join(", ")}] → Complete X win`;
  } else if (oCount === targetLength && targetLength > 0) {
    status = "complete-o";
    label = "Complete O pattern";
    winner = "O";
    directMatchText = `Matches [${Array(targetLength).fill(-1).join(", ")}] → Complete O win`;
  } else if (xCount > 0 && oCount > 0) {
    status = "blocked";
    label = "Blocked pattern";
    directMatchText = `Contains both X (+1) and O (−1) — blocked even if sum = ${score}`;
  } else if (xCount > 0 && oCount === 0) {
    status = xCount === 1 ? "single-x" : "incomplete-x";
    label = xCount === 1 ? "Single X" : "Incomplete X pattern";
    directMatchText = `${xCount} X and ${emptyCount} empty — incomplete X line`;
  } else if (oCount > 0 && xCount === 0) {
    status = oCount === 1 ? "single-o" : "incomplete-o";
    label = oCount === 1 ? "Single O" : "Incomplete O pattern";
    directMatchText = `${oCount} O and ${emptyCount} empty — incomplete O line`;
  }

  return {
    maskedValues,
    targetLength,
    xCount,
    oCount,
    emptyCount,
    score,
    status,
    label,
    winner,
    directMatchText,
  };
}

// Construct combined pattern matrix W (rows = masks, cols = size^2)
export function buildCombinedPatternMatrix(size = 3) {
  const masks = generateLineMasks(size);
  const W = masks.map((m) => m.vector);
  return {
    W,
    masks,
    rows: W.length,
    cols: size * size,
  };
}

// Matrix-vector multiplication s = W x
export function multiplyMatrixVector(W, x) {
  return W.map((row) => dotProduct(row, x));
}

// Predefined smaller masks for Sliding Pattern Mask lab (Phase 5)

export const SLIDING_MASKS = [
  {
    id: "horizontal",
    name: "Horizontal",
    matrix: [[1, 1, 1]],
  },
  {
    id: "vertical",
    name: "Vertical",
    matrix: [[1], [1], [1]],
  },
  {
    id: "principal-diagonal",
    name: "Principal diagonal",
    matrix: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
  },
  {
    id: "opposite-diagonal",
    name: "Opposite diagonal",
    matrix: [
      [0, 0, 1],
      [0, 1, 0],
      [1, 0, 0],
    ],
  },
];


export const SLIDING_SAMPLE_MATRICES = {
  "hidden-patterns-5": {
    label: "5×5 Hidden X-Row & Diagonal",
    matrix: [
      [0, -1, 0, 1, 0],
      [1, 1, 1, -1, 0],
      [0, 0, 1, 0, -1],
      [-1, 1, 0, 1, 0],
      [0, 0, -1, 0, 1],
    ],
  },
  "double-match-6": {
    label: "6×6 Multiple Motif Grid",
    matrix: [
      [1, 1, 0, -1, -1, -1],
      [1, 1, 1, 0, 1, 0],
      [0, 1, 0, 1, 1, 1],
      [-1, 0, 0, 0, 1, 0],
      [0, -1, 1, 0, 0, 0],
      [0, 0, -1, 1, 1, 1],
    ],
  },
};

// Slide mask K across all valid top-left positions (r, c) inside largeMatrix M
export function computeSlidingMaskScores(largeMatrix, mask) {
  const H = largeMatrix.length;
  const W = largeMatrix[0]?.length || 0;
  const kh = mask.length;
  const kw = mask[0]?.length || 0;

  if (H < kh || W < kw || kh === 0 || kw === 0) {
    return {
      validRows: 0,
      validCols: 0,
      positions: [],
      scoreGrid: [],
      maskTargetSum: 0,
    };
  }

  const validRows = H - kh + 1;
  const validCols = W - kw + 1;
  const maskTargetSum = sumMatrix(mask);
  const positions = [];
  const scoreGrid = [];

  for (let r = 0; r < validRows; r++) {
    const scoreRow = [];
    for (let c = 0; c < validCols; c++) {
      const submatrix = largeMatrix
        .slice(r, r + kh)
        .map((row) => row.slice(c, c + kw));
      const productMatrix = hadamardProduct(submatrix, mask);
      const classification = classifyMaskedPattern(submatrix, mask);
      scoreRow.push(classification.score);
      positions.push({
        row: r,
        col: c,
        submatrix,
        productMatrix,
        score: classification.score,
        classification,
      });
    }
    scoreGrid.push(scoreRow);
  }

  return {
    validRows,
    validCols,
    positions,
    scoreGrid,
    maskTargetSum,
  };
}

// Four directional kernels
export const DIRECTIONAL_KERNELS = [
  {
    id: "horizontal",
    name: "Horizontal",
    matrix: [[1, 1, 1]],
  },
  {
    id: "vertical",
    name: "Vertical",
    matrix: [[1], [1], [1]],
  },
  {
    id: "principal-diagonal",
    name: "Principal diagonal",
    matrix: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
  },
  {
    id: "opposite-diagonal",
    name: "Opposite diagonal",
    matrix: [
      [0, 0, 1],
      [0, 1, 0],
      [1, 0, 0],
    ],
  },
];

// Build the Toeplitz window matrix
export function buildToeplitzWindowMatrix(inputLength, kernel) {
  const kernelLength = kernel?.length || 0;

  if (
    !Number.isInteger(inputLength) ||
    !Array.isArray(kernel) ||
    inputLength < 0 ||
    kernelLength < 1
  ) {
    throw new Error(
      "Input length must be non-negative and kernel must be non-empty."
    );
  }

  if (kernelLength > inputLength) return [];

  return Array.from(
    { length: inputLength - kernelLength + 1 },
    (_, start) =>
      Array.from({ length: inputLength }, (_, i) =>
        i >= start && i < start + kernelLength
          ? kernel[i - start]
          : 0
      )
  );
}

// One-dimensional sliding kernel
export function computeSlidingVectorScores(input, kernel) {
  if (
    !Array.isArray(input) ||
    !Array.isArray(kernel) ||
    kernel.length === 0
  ) {
    throw new Error("Input and kernel must be non-empty arrays.");
  }

  if (kernel.length > input.length) return [];

  return Array.from(
    { length: input.length - kernel.length + 1 },
    (_, start) =>
      kernel.reduce(
        (sum, value, offset) =>
          sum + value * (input[start + offset] ?? 0),
        0
      )
  );
}

// Two-dimensional cross-correlation.
// The kernel is NOT flipped.
export function crossCorrelate2D(input, kernel) {
  return computeSlidingMaskScores(input, kernel);
}

// Return all complete X/O pattern matches
export function getCompletePatternMatches(scan) {
  const activeCells =
    scan?.maskTargetSum > 0 ? scan.maskTargetSum : 0;

  if (!activeCells) return [];

  return (scan.positions || []).filter(
    (position) =>
      Math.abs(position.score) === activeCells
  );
}

// Reversal matrix J: reverses row or column order.
export function createReversalMatrix(size) {
  return Array.from({ length: size }, (_, r) =>
    Array.from(
      { length: size },
      (_, c) => (c === size - 1 - r ? 1 : 0)
    )
  );
}

// General matrix transpose.
export function transposePattern(matrix) {
  if (!matrix.length || !matrix[0]?.length) return [];

  return Array.from(
    { length: matrix[0].length },
    (_, c) => matrix.map((row) => row[c])
  );
}

// Matrix multiplication.
export function multiplyMatrices(a, b) {
  if (!a.length || !b.length || a[0].length !== b.length) {
    throw new Error("Invalid matrix dimensions.");
  }

  return a.map((row) =>
    b[0].map((_, c) =>
      row.reduce((sum, value, k) => sum + value * b[k][c], 0)
    )
  );
}

// P multiplied by reversal matrix J.
export function reversePatternColumns(matrix) {
  const J = createReversalMatrix(matrix.length);
  return multiplyMatrices(matrix, J);
}

// J multiplied by P.
export function reversePatternRows(matrix) {
  const J = createReversalMatrix(matrix.length);
  return multiplyMatrices(J, matrix);
}

// 90 degrees clockwise: PᵀJ
export function rotatePattern90(matrix) {
  return reversePatternColumns(transposePattern(matrix));
}

// 180 degrees clockwise: JPJ
export function rotatePattern180(matrix) {
  return reversePatternRows(reversePatternColumns(matrix));
}

// 270 degrees clockwise: JPᵀ
export function rotatePattern270(matrix) {
  return reversePatternRows(transposePattern(matrix));
}

// Return all eight transformations, including duplicates.
export function generatePatternTransformations(pattern) {
  const J = createReversalMatrix(pattern.length);
  const PT = transposePattern(pattern);

  return [
    {
      id: "original",
      label: "Original",
      operation: "P",
      matrix: pattern.map((row) => [...row]),
    },
    {
      id: "rotate-90",
      label: "Rotate 90° clockwise",
      operation: "PᵀJ",
      matrix: multiplyMatrices(PT, J),
    },
    {
      id: "rotate-180",
      label: "Rotate 180°",
      operation: "JPJ",
      matrix: multiplyMatrices(
        J,
        multiplyMatrices(pattern, J)
      ),
    },
    {
      id: "rotate-270",
      label: "Rotate 270° clockwise",
      operation: "JPᵀ",
      matrix: multiplyMatrices(J, PT),
    },
    {
      id: "reflect-vertical",
      label: "Reflect about vertical axis",
      operation: "PJ",
      matrix: multiplyMatrices(pattern, J),
    },
    {
      id: "reflect-horizontal",
      label: "Reflect about horizontal axis",
      operation: "JP",
      matrix: multiplyMatrices(J, pattern),
    },
    {
      id: "reflect-main-diagonal",
      label: "Reflect about principal diagonal",
      operation: "Pᵀ",
      matrix: PT,
    },
    {
      id: "reflect-opposite-diagonal",
      label: "Reflect about opposite diagonal",
      operation: "JPᵀJ",
      matrix: multiplyMatrices(
        J,
        multiplyMatrices(PT, J)
      ),
    },
  ];
}

// Stable representation for comparing binary masks.
export function patternMatrixKey(matrix) {
  return matrix.map((row) => row.join(",")).join("|");
}

// Remove identical transformations while preserving their
// original transformation labels.
export function getUniquePatternTransformations(pattern) {
  const transformations =
    generatePatternTransformations(pattern);

  const unique = new Map();

  transformations.forEach((item) => {
    const key = patternMatrixKey(item.matrix);

    if (!unique.has(key)) {
      unique.set(key, {
        ...item,
        equivalentOperations: [item.label],
      });
    } else {
      unique.get(key).equivalentOperations.push(item.label);
    }
  });

  return Array.from(unique.values());
}

// Symmetry statistics for square binary patterns.
export function analyzePatternSymmetry(pattern) {
  const transformations =
    generatePatternTransformations(pattern);

  const originalKey = patternMatrixKey(pattern);

  const stabilizer = transformations.filter(
    (item) => patternMatrixKey(item.matrix) === originalKey
  );

  const unique = getUniquePatternTransformations(pattern);

  return {
    totalTransformations: transformations.length,
    uniqueTransformations: unique.length,
    stabilizerSize: stabilizer.length,
    stabilizer: stabilizer.map((item) => item.label),
    uniquePatterns: unique,
    invariantUnderAll: stabilizer.length === 8,
  };
}

// Scan a board with multiple pattern orientations.
export function scanPatternOrientations(board, pattern) {
  const transformations =
    getUniquePatternTransformations(pattern);

  return transformations.map((transformation) => {
    const scan = computeSlidingMaskScores(
      board,
      transformation.matrix
    );

    const target = sumMatrix(transformation.matrix);

    const matches = scan.positions.filter(
      (position) =>
        target > 0 &&
        Math.abs(position.score) === target
    );

    return {
      ...transformation,
      responseMatrix: scan.scoreGrid,
      validRows: scan.validRows,
      validCols: scan.validCols,
      matches,
      matchCount: matches.length,
      maximumScore: target,
    };
  });
}
