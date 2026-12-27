import test from "node:test";
import assert from "node:assert/strict";

import {
  PATTERN_MASKS_3X3,
  PDF_EXAMPLE_MODULE2_A,
  PDF_EXAMPLE_MODULE3_A,
  SLIDING_MASKS,
  SLIDING_SAMPLE_MATRICES,
  generateLineMasks,
  compareMasks,
  vectorizeRowWise,
  hadamardProduct,
  sumMatrix,
  dotProduct,
  classifyMaskedPattern,
  buildCombinedPatternMatrix,
  multiplyMatrixVector,
  computeSlidingMaskScores,
  DIRECTIONAL_KERNELS,
  buildToeplitzWindowMatrix,
  computeSlidingVectorScores,
  crossCorrelate2D,
  getCompletePatternMatches,
} from "../math/patternRecognition.js";

test("Module II generates exact 8 ordered 3x3 pattern masks P1..P8", () => {
  assert.equal(PATTERN_MASKS_3X3.length, 8);
  assert.deepEqual(PATTERN_MASKS_3X3[0].matrix, [
    [1, 1, 1],
    [0, 0, 0],
    [0, 0, 0],
  ]);
  assert.deepEqual(PATTERN_MASKS_3X3[4].matrix, [
    [0, 1, 0],
    [0, 1, 0],
    [0, 1, 0],
  ]);
  assert.deepEqual(PATTERN_MASKS_3X3[6].matrix, [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]);
  assert.deepEqual(PATTERN_MASKS_3X3[7].matrix, [
    [0, 0, 1],
    [0, 1, 0],
    [1, 0, 0],
  ]);

  const feedbackOk = compareMasks(PATTERN_MASKS_3X3[4].matrix, PATTERN_MASKS_3X3[4].matrix);
  assert.equal(feedbackOk.isExactMatch, true);
  assert.equal(feedbackOk.correctCells.length, 3);

  const feedbackWrong = compareMasks(
    [
      [1, 1, 0],
      [0, 1, 0],
      [0, 0, 0],
    ],
    PATTERN_MASKS_3X3[4].matrix
  );
  assert.equal(feedbackWrong.isExactMatch, false);
  assert.equal(feedbackWrong.incorrectCells.length, 1);
  assert.equal(feedbackWrong.missedCells.length, 1);
});

test("Hadamard product and Vector dot product agree on PDF Module II example", () => {
  const maskP1 = PATTERN_MASKS_3X3[0].matrix;
  const B = hadamardProduct(PDF_EXAMPLE_MODULE2_A, maskP1);
  assert.deepEqual(B, [
    [1, 1, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]);

  const hadamardScore = sumMatrix(B);
  const xVec = vectorizeRowWise(PDF_EXAMPLE_MODULE2_A);
  const pVec = vectorizeRowWise(maskP1);
  const dotScore = dotProduct(pVec, xVec);

  assert.equal(hadamardScore, 2);
  assert.equal(dotScore, hadamardScore);
});

test("Pattern classification separates equal-score Single X from Blocked patterns", () => {
  const maskP1 = PATTERN_MASKS_3X3[0].matrix;

  const singleXBoard = [
    [1, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const blockedBoard = [
    [1, 1, -1],
    [0, 0, 0],
    [0, 0, 0],
  ];

  const singleResult = classifyMaskedPattern(singleXBoard, maskP1);
  const blockedResult = classifyMaskedPattern(blockedBoard, maskP1);

  assert.equal(singleResult.score, 1);
  assert.equal(blockedResult.score, 1);
  assert.equal(singleResult.status, "single-x");
  assert.equal(blockedResult.status, "blocked");
});

test("Matrix-vector Wx produces exact PDF s = [3, -2, 0, 0, 1, 0, 1, 1]^T and scales to 5x5", () => {
  const op3 = buildCombinedPatternMatrix(3);
  assert.equal(op3.rows, 8);
  assert.equal(op3.cols, 9);

  const x3 = vectorizeRowWise(PDF_EXAMPLE_MODULE3_A);
  const s3 = multiplyMatrixVector(op3.W, x3);
  assert.deepEqual(s3, [3, -2, 0, 0, 1, 0, 1, 1]);

  const op5 = buildCombinedPatternMatrix(5);
  assert.equal(op5.rows, 12);
  assert.equal(op5.cols, 25);
  assert.equal(generateLineMasks(5).length, 12);

  // Verify exact ordering P1-P5 rows, P6-P10 cols, P11 principal diag, P12 opposite diag
  assert.equal(op5.masks[0].id, "P1");
  assert.equal(op5.masks[5].id, "P6");
  assert.equal(op5.masks[10].id, "P11");
  assert.equal(op5.masks[11].id, "P12");

  // Verify 5x5 row-wise vectorization and +5 / -5 complete-line detection & blocked distinction
  const mat5 = [
    [1, 1, 1, 1, 1],
    [-1, -1, -1, -1, -1],
    [1, 1, -1, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
  ];
  const x5 = vectorizeRowWise(mat5);
  assert.equal(x5.length, 25);
  assert.deepEqual(x5.slice(0, 5), [1, 1, 1, 1, 1]);
  assert.deepEqual(x5.slice(5, 10), [-1, -1, -1, -1, -1]);

  const s5 = multiplyMatrixVector(op5.W, x5);
  assert.equal(s5.length, 12);
  assert.equal(s5[0], 5);
  assert.equal(s5[1], -5);
  assert.equal(classifyMaskedPattern(mat5, op5.masks[0].matrix).winner, "X");
  assert.equal(classifyMaskedPattern(mat5, op5.masks[1].matrix).winner, "O");
  assert.equal(classifyMaskedPattern(mat5, op5.masks[2].matrix).status, "blocked");
});

test("Sliding pattern masks scan valid windows and compute exact submatrix inner-product scores", () => {
  const large = SLIDING_SAMPLE_MATRICES["hidden-patterns-5"].matrix; // 5x5
  const rowMask = SLIDING_MASKS[0].matrix; // 3x3 horizontal middle row mask

  const res = computeSlidingMaskScores(large, rowMask);
  assert.equal(res.validRows, 3);
  assert.equal(res.validCols, 3);
  assert.equal(res.positions.length, 9);

  // At anchor (0, 0), submatrix row 1 matches row 1 of large matrix = [1, 1, 1] -> score = 3
  const topLeftWindow = res.positions[0];
  assert.equal(topLeftWindow.row, 0);
  assert.equal(topLeftWindow.col, 0);
  assert.equal(topLeftWindow.score, 3);
  assert.equal(topLeftWindow.classification.winner, "X");
});
