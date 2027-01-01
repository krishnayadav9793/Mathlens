
import test from "node:test";
import assert from "node:assert/strict";

import {
  createReversalMatrix,
  transposePattern,
  rotatePattern90,
  rotatePattern180,
  rotatePattern270,
  generatePatternTransformations,
  getUniquePatternTransformations,
  analyzePatternSymmetry,
} from "../math/patternRecognition.js";

test("Reversal matrix is correct", () => {
  assert.deepEqual(createReversalMatrix(3), [
    [0, 0, 1],
    [0, 1, 0],
    [1, 0, 0],
  ]);
});

test("Transpose is correct", () => {
  assert.deepEqual(
    transposePattern([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]),
    [
      [1, 4, 7],
      [2, 5, 8],
      [3, 6, 9],
    ]
  );
});

test("Four rotations produce correct orientations", () => {
  const P = [
    [1, 0, 0],
    [1, 0, 0],
    [1, 1, 1],
  ];

  assert.deepEqual(rotatePattern90(P), [
    [1, 1, 1],
    [1, 0, 0],
    [1, 0, 0],
  ]);

  assert.deepEqual(rotatePattern180(P), [
    [1, 1, 1],
    [0, 0, 1],
    [0, 0, 1],
  ]);

  assert.deepEqual(rotatePattern270(P), [
    [0, 0, 1],
    [0, 0, 1],
    [1, 1, 1],
  ]);
});

test("Eight transformations are generated", () => {
  const P = [
    [1, 0, 0],
    [1, 0, 0],
    [1, 1, 1],
  ];

  assert.equal(
    generatePatternTransformations(P).length,
    8
  );
});

test("Asymmetric L produces eight unique transformations", () => {
  const P = [
    [1, 0, 0],
    [1, 0, 0],
    [1, 1, 1],
  ];

  const result = analyzePatternSymmetry(P);

  assert.equal(result.totalTransformations, 8);
  assert.equal(result.uniqueTransformations, 8);
});

test("Cross produces one unique transformation", () => {
  const P = [
    [0, 1, 0],
    [1, 1, 1],
    [0, 1, 0],
  ];

  const result = analyzePatternSymmetry(P);

  assert.equal(result.uniqueTransformations, 1);
  assert.equal(result.stabilizerSize, 8);
});

test("Reflection-symmetric pattern produces four unique transformations", () => {
  const P = [
    [1, 0, 1],
    [0, 1, 0],
    [0, 0, 0],
  ];

  const result = analyzePatternSymmetry(P);

  assert.equal(result.uniqueTransformations, 4);
  assert.equal(result.stabilizerSize, 2);
});

test("All transformations preserve active-cell count", () => {
  const P = [
    [1, 0, 0],
    [1, 0, 0],
    [1, 1, 1],
  ];

  const count = P.flat().filter(Boolean).length;

  for (const transformed of generatePatternTransformations(P)) {
    assert.equal(
      transformed.matrix.flat().filter(Boolean).length,
      count
    );
  }
});
