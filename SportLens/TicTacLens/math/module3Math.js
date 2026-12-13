
export const WINNING_PATTERNS = [
  { name: "First row", cells: [0, 1, 2] },
  { name: "Second row", cells: [3, 4, 5] },
  { name: "Third row", cells: [6, 7, 8] },
  { name: "First column", cells: [0, 3, 6] },
  { name: "Second column", cells: [1, 4, 7] },
  { name: "Third column", cells: [2, 5, 8] },
  { name: "Principal diagonal", cells: [0, 4, 8] },
  { name: "Opposite diagonal", cells: [2, 4, 6] },
];

// Convert a matrix into a column vector using row-wise ordering.
export function vectorizeRowWise(matrix) {
  return matrix.flat();
}

// Generate an empty numerical matrix.
export function createNumericMatrix(size) {
  return Array.from(
    { length: size },
    () => Array(size).fill(0)
  );
}

// Construct the eight winning patterns for a 3x3 board.
export function getThreeByThreePatterns() {
  return WINNING_PATTERNS.map((pattern) => ({
    ...pattern,
    vector: Array.from({ length: 9 }, (_, index) =>
      pattern.cells.includes(index) ? 1 : 0
    ),
  }));
}

// Generate sliding patterns for a 5x5 board.
//
// Each pattern contains three consecutive cells.
// Directions: horizontal, vertical, diagonal and anti-diagonal.
export function getSlidingPatterns(size = 5, length = 3) {
  const patterns = [];
  const directions = [
    { dr: 0, dc: 1, name: "Horizontal" },
    { dr: 1, dc: 0, name: "Vertical" },
    { dr: 1, dc: 1, name: "Main diagonal" },
    { dr: 1, dc: -1, name: "Anti-diagonal" },
  ];

  directions.forEach(({ dr, dc, name }) => {
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const cells = [];

        for (let k = 0; k < length; k++) {
          const r = row + k * dr;
          const c = col + k * dc;

          if (
            r < 0 || r >= size ||
            c < 0 || c >= size
          ) {
            break;
          }

          cells.push(r * size + c);
        }

        if (cells.length === length) {
          patterns.push({
            name: `${name} (${row + 1}, ${col + 1})`,
            cells,
            vector: Array.from(
              { length: size * size },
              (_, index) => cells.includes(index) ? 1 : 0
            ),
          });
        }
      }
    }
  });

  return patterns;
}

// Select the appropriate pattern collection.
export function getPatterns(size) {
  if (size === 3) {
    return getThreeByThreePatterns();
  }

  if (size === 5) {
    return getSlidingPatterns(5, 3);
  }

  return [];
}

// Construct W by stacking pattern vectors as rows.
export function buildPatternMatrix(patterns) {
  return patterns.map((pattern) => pattern.vector);
}

// Matrix-vector multiplication: s = Wx.
export function multiplyMatrixVector(W, x) {
  return W.map((row) =>
    row.reduce((sum, value, index) => {
      return sum + value * x[index];
    }, 0)
  );
}

// Calculate the Hadamard product of two matrices.
export function hadamardProduct(A, P) {
  return A.map((row, i) =>
    row.map((value, j) => value * P[i][j])
  );
}

// Calculate the dot product of two vectors.
export function dotProduct(a, b) {
  if (a.length !== b.length) {
    throw new Error("Vector dimensions must match.");
  }

  return a.reduce((sum, value, i) =>
    sum + value * b[i], 0
  );
}

// Calculate the score for one selected pattern.
export function calculatePatternScore(A, pattern) {
  const x = vectorizeRowWise(A);
  return dotProduct(pattern.vector, x);
}

// Interpret a pattern score using the actual cell values.
export function interpretPattern(A, pattern) {
  const x = vectorizeRowWise(A);
  const values = pattern.cells.map((index) => x[index]);

  const score = values.reduce((sum, value) => sum + value, 0);

  if (values.every((value) => value === 1)) {
    return { score, label: "Complete X pattern" };
  }

  if (values.every((value) => value === -1)) {
    return { score, label: "Complete O pattern" };
  }

  if (values.includes(1) && values.includes(-1)) {
    return { score, label: "Blocked pattern" };
  }

  if (values.includes(1)) {
    return { score, label: "Incomplete X pattern" };
  }

  if (values.includes(-1)) {
    return { score, label: "Incomplete O pattern" };
  }

  return { score, label: "Empty pattern" };
}

// Calculate all pattern scores together.
export function detectAllPatterns(A) {
  const size = A.length;
  const x = vectorizeRowWise(A);
  const patterns = getPatterns(size);
  const W = buildPatternMatrix(patterns);
  const scores = multiplyMatrixVector(W, x);

  return {
    x,
    W,
    scores,
    patterns,
    results: patterns.map((pattern, index) => ({
      ...pattern,
      ...interpretPattern(A, pattern),
      score: scores[index],
    })),
  };
}
