import test from "node:test";
import assert from "node:assert/strict";

import {
  createEmptyBoard,
  boardToMatrix,
  createMoveMatrix,
  addMatrices,
  sumMoveMatrices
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


test("Move matrices add correctly", () => {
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
});