export const SYMBOL_VALUES = Object.freeze({
  X: 1,
  O: -1,
  "": 0
});

// Create an empty n x n board of symbols
export function createEmptyBoard(size = 3) {
  return Array.from(
    { length: size },
    () => Array(size).fill("")
  );
}

// Create an n x n zero matrix
export function createZeroMatrix(size = 3) {
  return Array.from(
    { length: size },
    () => Array(size).fill(0)
  );
}

// Convert symbols into numerical values
export function boardToMatrix(board) {
  return board.map((row) =>
    row.map((cell) => SYMBOL_VALUES[cell] ?? 0)
  );
}

// Create a sparse matrix representing one placed symbol
export function createMoveMatrix(size, row, col, symbol) {
  const move = createZeroMatrix(size);
  if (row >= 0 && row < size && col >= 0 && col < size) {
    move[row][col] = SYMBOL_VALUES[symbol] ?? 0;
  }
  return move;
}

// Create a sparse delta matrix representing a change delta at (row, col)
export function createDeltaMatrix(size, row, col, delta) {
  const move = createZeroMatrix(size);
  if (row >= 0 && row < size && col >= 0 && col < size) {
    move[row][col] = delta;
  }
  return move;
}

// Validate whether two matrices share exact identical dimensions (r x c)
export function validateSameDimension(a, b) {
  const rowsA = Array.isArray(a) ? a.length : 0;
  const colsA = rowsA > 0 && Array.isArray(a[0]) ? a[0].length : 0;
  const rowsB = Array.isArray(b) ? b.length : 0;
  const colsB = rowsB > 0 && Array.isArray(b[0]) ? b[0].length : 0;

  if (rowsA === 0 || colsA === 0 || rowsB === 0 || colsB === 0) {
    return {
      valid: false,
      rowsA,
      colsA,
      rowsB,
      colsB,
      error: "Both matrices must be non-empty."
    };
  }

  const rectangularA = a.every((r) => Array.isArray(r) && r.length === colsA);
  const rectangularB = b.every((r) => Array.isArray(r) && r.length === colsB);

  if (!rectangularA || !rectangularB || rowsA !== rowsB || colsA !== colsB) {
    return {
      valid: false,
      rowsA,
      colsA,
      rowsB,
      colsB,
      error: `Dimension mismatch: A is ${rowsA}×${colsA} while B is ${rowsB}×${colsB}. Matrix addition requires identical dimensions.`
    };
  }

  return {
    valid: true,
    rowsA,
    colsA,
    rowsB,
    colsB,
    error: null
  };
}

// Add two matrices of equal dimensions
export function addMatrices(a, b) {
  const check = validateSameDimension(a, b);
  if (!check.valid) {
    throw new Error("Matrices must have the same dimensions.");
  }

  return a.map((row, r) =>
    row.map((value, c) => value + b[r][c])
  );
}

// Add all sparse move matrices onto an initial zero matrix
export function sumMoveMatrices(size, moves) {
  return moves.reduce(
    (total, move) => addMatrices(total, move),
    createZeroMatrix(size)
  );
}

// Evaluate signed row, column, and diagonal sums for an n x n numeric matrix
export function evaluateLineSums(matrix) {
  const n = Array.isArray(matrix) ? matrix.length : 0;
  if (n === 0) {
    return {
      rowSums: [],
      colSums: [],
      mainDiagSum: 0,
      antiDiagSum: 0,
      winningLines: [],
      winner: null,
      xCount: 0,
      oCount: 0,
      emptyCount: 0
    };
  }

  const rowSums = Array(n).fill(0);
  const colSums = Array(n).fill(0);
  let mainDiagSum = 0;
  let antiDiagSum = 0;
  let xCount = 0;
  let oCount = 0;
  let emptyCount = 0;

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const val = matrix[r][c] ?? 0;
      rowSums[r] += val;
      colSums[c] += val;
      if (r === c) mainDiagSum += val;
      if (r + c === n - 1) antiDiagSum += val;
      if (val === 1) xCount++;
      else if (val === -1) oCount++;
      else emptyCount++;
    }
  }

  const winningLines = [];
  for (let r = 0; r < n; r++) {
    if (Math.abs(rowSums[r]) === n) {
      winningLines.push({
        label: `Row ${r + 1}`,
        player: rowSums[r] === n ? "X" : "O",
        sum: rowSums[r],
        cells: Array.from({ length: n }, (_, c) => [r, c])
      });
    }
  }
  for (let c = 0; c < n; c++) {
    if (Math.abs(colSums[c]) === n) {
      winningLines.push({
        label: `Column ${c + 1}`,
        player: colSums[c] === n ? "X" : "O",
        sum: colSums[c],
        cells: Array.from({ length: n }, (_, r) => [r, c])
      });
    }
  }
  if (Math.abs(mainDiagSum) === n) {
    winningLines.push({
      label: "Main Diagonal",
      player: mainDiagSum === n ? "X" : "O",
      sum: mainDiagSum,
      cells: Array.from({ length: n }, (_, i) => [i, i])
    });
  }
  if (Math.abs(antiDiagSum) === n) {
    winningLines.push({
      label: "Anti-Diagonal",
      player: antiDiagSum === n ? "X" : "O",
      sum: antiDiagSum,
      cells: Array.from({ length: n }, (_, i) => [i, n - 1 - i])
    });
  }

  const xWins = winningLines.some((l) => l.player === "X");
  const oWins = winningLines.some((l) => l.player === "O");
  const winner = xWins && !oWins ? "X" : oWins && !xWins ? "O" : xWins && oWins ? "Both" : null;

  return {
    rowSums,
    colSums,
    mainDiagSum,
    antiDiagSum,
    winningLines,
    winner,
    xCount,
    oCount,
    emptyCount
  };
}

// Build educational starter board presets (returning ordered move sequence)
export function getPresetMoves(size = 3, presetId = "sample") {
  if (presetId === "diag-x") {
    return Array.from({ length: size }, (_, i) => ({
      row: i,
      col: i,
      symbol: "X"
    }));
  }

  if (presetId === "opening") {
    const mid = Math.floor(size / 2);
    return [
      { row: 0, col: 0, symbol: "X" },
      { row: mid, col: mid, symbol: "O" },
      { row: 0, col: size - 1, symbol: "X" },
      { row: size - 1, col: 0, symbol: "O" }
    ];
  }

  if (presetId === "near-win") {
    const moves = [];
    for (let c = 0; c < size - 1; c++) {
      moves.push({ row: 0, col: c, symbol: "X" });
    }
    const mid = Math.floor(size / 2);
    moves.push({ row: mid, col: 0, symbol: "O" });
    moves.push({ row: mid, col: mid, symbol: "O" });
    return moves;
  }

  // Default "sample": PDF-style symmetric opening
  const mid = Math.floor(size / 2);
  return [
    { row: 0, col: 0, symbol: "X" },
    { row: mid, col: mid, symbol: "O" },
    { row: 0, col: mid, symbol: "X" }
  ];
}
