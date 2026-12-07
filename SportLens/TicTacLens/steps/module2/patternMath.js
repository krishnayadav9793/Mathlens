
export const PATTERNS = [
  {
    id: 1,
    name: "First Row",
    cells: [[0, 0], [0, 1], [0, 2]],
  },
  {
    id: 2,
    name: "Second Row",
    cells: [[1, 0], [1, 1], [1, 2]],
  },
  {
    id: 3,
    name: "Third Row",
    cells: [[2, 0], [2, 1], [2, 2]],
  },
  {
    id: 4,
    name: "First Column",
    cells: [[0, 0], [1, 0], [2, 0]],
  },
  {
    id: 5,
    name: "Second Column",
    cells: [[0, 1], [1, 1], [2, 1]],
  },
  {
    id: 6,
    name: "Third Column",
    cells: [[0, 2], [1, 2], [2, 2]],
  },
  {
    id: 7,
    name: "Principal Diagonal",
    cells: [[0, 0], [1, 1], [2, 2]],
  },
  {
    id: 8,
    name: "Opposite Diagonal",
    cells: [[0, 2], [1, 1], [2, 0]],
  },
];

export function createMask(pattern) {
  const mask = Array.from(
    { length: 3 },
    () => Array(3).fill(0)
  );

  pattern.cells.forEach(([r, c]) => {
    mask[r][c] = 1;
  });

  return mask;
}

// Hadamard (element-wise) multiplication
export function hadamardProduct(A, P) {
  return A.map((row, i) =>
    row.map((value, j) => value * P[i][j])
  );
}

// Sum of all elements of the product matrix
export function calculateScore(B) {
  return B.flat().reduce((sum, value) => sum + value, 0);
}

// Convert a 3x3 matrix into a 9-element vector
export function flattenMatrix(matrix) {
  return matrix.flat();
}

// Vector dot product
export function dotProduct(x, p) {
  return x.reduce(
    (sum, value, i) => sum + value * p[i],
    0
  );
}

// Direct pattern matching
export function directMatch(A, pattern) {
  const values = pattern.cells.map(
    ([r, c]) => A[r][c]
  );

  if (values.every(value => value === 1)) {
    return "X wins";
  }

  if (values.every(value => value === -1)) {
    return "O wins";
  }

  return "No complete winning pattern";
}

// Interpret the mathematical score
export function interpretScore(score) {
  if (score === 3) return "Complete X winning pattern";
  if (score === -3) return "Complete O winning pattern";
  if (score > 0) return "Incomplete X pattern";
  if (score < 0) return "Incomplete O pattern";

  return "No net pattern alignment";
}

// Complete calculation pipeline
export function analyzePattern(A, pattern) {
  const P = createMask(pattern);
  const B = hadamardProduct(A, P);

  const x = flattenMatrix(A);
  const p = flattenMatrix(P);

  const score = calculateScore(B);
  const vectorScore = dotProduct(x, p);

  return {
    A,
    P,
    B,
    x,
    p,
    score,
    vectorScore,
    directResult: directMatch(A, pattern),
    interpretation: interpretScore(score),
    frobeniusScore: score,
  };
}
