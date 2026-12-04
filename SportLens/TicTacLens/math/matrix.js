export const SYMBOL_VALUES = Object.freeze({
  X: 1,
  O: -1,
  "": 0
});

// Create an empty matrix
export function createEmptyBoard(size = 3) {
  return Array.from(
    { length: size },
    () => Array(size).fill("")
  );
}

// Convert symbols into numerical values
export function boardToMatrix(board) {
  return board.map(row =>
    row.map(cell => SYMBOL_VALUES[cell] ?? 0)
  );
}

// Create a matrix representing one move
export function createMoveMatrix(size, row, col, symbol) {
  const move = Array.from(
    { length: size },
    () => Array(size).fill(0)
  );

  move[row][col] = SYMBOL_VALUES[symbol] ?? 0;

  return move;
}

// Add two matrices
export function addMatrices(a, b) {
  if (
    a.length !== b.length ||
    a.some((row, i) => row.length !== b[i].length)
  ) {
    throw new Error("Matrices must have the same dimensions.");
  }

  return a.map((row, r) =>
    row.map((value, c) => value + b[r][c])
  );
}

// Add all move matrices
export function sumMoveMatrices(size, moves) {
  return moves.reduce(
    (total, move) => addMatrices(total, move),
    Array.from(
      { length: size },
      () => Array(size).fill(0)
    )
  );
}