import test from "node:test";
import assert from "node:assert/strict";

import {
  createEmptyBoard,
  createZeroMatrix,
  boardToMatrix,
  createMoveMatrix,
  createDeltaMatrix,
  validateSameDimension,
  addMatrices,
  sumMoveMatrices,
  evaluateLineSums,
  getPresetMoves
} from "../math/matrix.js";

test("Empty board converts to a zero matrix", () => {
  assert.deepEqual(
    boardToMatrix(createEmptyBoard(3)),
    [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0]
    ]
  );
});

test("X maps to 1 and O maps to -1", () => {
  assert.deepEqual(
    boardToMatrix([
      ["X", "O"],
      ["", "X"]
    ]),
    [
      [1, -1],
      [0, 1]
    ]
  );
});

test("Move matrices and delta matrices add correctly", () => {
  const first = createMoveMatrix(3, 0, 0, "X");
  const second = createMoveMatrix(3, 1, 1, "O");

  assert.deepEqual(
    addMatrices(first, second),
    [
      [1, 0, 0],
      [0, -1, 0],
      [0, 0, 0]
    ]
  );

  assert.deepEqual(
    sumMoveMatrices(3, [first, second]),
    addMatrices(first, second)
  );

  // Overwriting O (-1) -> X (+1) uses delta +2
  const flipDelta = createDeltaMatrix(3, 1, 1, 2);
  assert.deepEqual(
    addMatrices(addMatrices(first, second), flipDelta),
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 0]
    ]
  );
});

test("validateSameDimension accepts equal n×n and rejects mismatched sizes", () => {
  const a = createZeroMatrix(3);
  const b = createZeroMatrix(3);
  const c = createZeroMatrix(5);

  const validCheck = validateSameDimension(a, b);
  assert.equal(validCheck.valid, true);
  assert.equal(validCheck.error, null);

  const mismatchCheck = validateSameDimension(a, c);
  assert.equal(mismatchCheck.valid, false);
  assert.match(mismatchCheck.error, /3×3 while B is 5×5/);

  assert.throws(() => addMatrices(a, c), /same dimensions/);
});

test("evaluateLineSums computes row, column, diagonal sums and detects winner", () => {
  const board = [
    ["X", "X", "X"],
    ["O", "O", ""],
    ["", "", ""]
  ];
  const stats = evaluateLineSums(boardToMatrix(board));

  assert.deepEqual(stats.rowSums, [3, -2, 0]);
  assert.deepEqual(stats.colSums, [0, 0, 1]);
  assert.equal(stats.mainDiagSum, 0);
  assert.equal(stats.antiDiagSum, 0);
  assert.equal(stats.winner, "X");
  assert.equal(stats.winningLines.length, 1);
  assert.equal(stats.winningLines[0].label, "Row 1");
});

test("getPresetMoves generates valid coordinates within requested board dimension", () => {
  for (const dim of [3, 5, 10]) {
    const diag = getPresetMoves(dim, "diag-x");
    assert.equal(diag.length, dim);
    const mat = sumMoveMatrices(
      dim,
      diag.map((m) => createMoveMatrix(dim, m.row, m.col, m.symbol))
    );
    const stats = evaluateLineSums(mat);
    assert.equal(stats.winner, "X");
    assert.equal(stats.mainDiagSum, dim);
  }
});


test("PDF sliding vector example returns [2,3,1,0,0]", () => {
  assert.deepEqual(
    computeSlidingVectorScores(
      [0, 1, 1, 1, -1, 0, 1],
      [1, 1, 1]
    ),
    [2, 3, 1, 0, 0]
  );
});

test("Toeplitz matrix reproduces sliding scores", () => {
  const x = [0, 1, 1, 1, -1, 0, 1];
  const kernel = [1, 1, 1];

  const matrix = buildToeplitzWindowMatrix(
    x.length,
    kernel
  );

  const scores = matrix.map((row) =>
    row.reduce((sum, value, i) => sum + value * x[i], 0)
  );

  assert.deepEqual(
    scores,
    computeSlidingVectorScores(x, kernel)
  );

  assert.equal(matrix.length, 5);
  assert.equal(matrix[0].length, 7);
});

test("Four directional kernels are available", () => {
  assert.deepEqual(
    DIRECTIONAL_KERNELS.map((kernel) => kernel.id),
    [
      "horizontal",
      "vertical",
      "principal-diagonal",
      "opposite-diagonal",
    ]
  );

  for (const kernel of DIRECTIONAL_KERNELS) {
    assert.ok(kernel.matrix.flat().includes(1));
  }
});

test("Custom L-shaped mask detects complete X patterns", () => {
  const mask = [
    [1, 0, 0],
    [1, 0, 0],
    [1, 1, 1],
  ];

  const board = [
    [1, 0, 0, 0],
    [1, 0, 0, 0],
    [1, 1, 1, 0],
    [-1, 0, 0, 0],
  ];

  const scan = crossCorrelate2D(board, mask);
  const matches = getCompletePatternMatches(scan);

  assert.ok(
    matches.some(
      (p) =>
        p.row === 0 &&
        p.col === 0 &&
        p.score === 5
    )
  );

  assert.equal(scan.validRows, 2);
  assert.equal(scan.validCols, 2);
});

test("Empty custom masks do not create false matches", () => {
  const scan = crossCorrelate2D(
    [[1, 0], [0, 1]],
    [[0]]
  );

  assert.deepEqual(
    getCompletePatternMatches(scan),
    []
  );
});
