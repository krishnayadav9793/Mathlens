/**
 * LogoLens Binary Matrix & Negative Space Engine
 * Supports Module 6 (masking, addition, union, Hadamard intersection, complement)
 * and exact PDF teaching preset matrices (T 6×5, Heart 6×7, C 5×5, O 5×5).
 */

export const PRESET_BINARY_MATRICES = {
  // PDF p. 11: 6×5 binary matrix for letter T
  T_6x5: [
    [1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0]
  ],
  // PDF p. 20: 6×7 simplified Heart mask H
  HEART_6x7: [
    [0, 1, 1, 0, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 0],
    [0, 0, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 0, 0, 0]
  ],
  // PDF p. 22: 5×5 letter C (β₀ = 1, β₁ = 0)
  C_5x5: [
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0],
    [1, 0, 0, 0, 0],
    [1, 0, 0, 0, 0],
    [1, 1, 1, 1, 1]
  ],
  // PDF p. 22: 5×5 letter O (β₀ = 1, β₁ = 1)
  O_5x5: [
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 1, 1, 1, 1]
  ]
};

export function createBinaryGrid(rows, cols, fill = 0) {
  return Array.from({ length: rows }, () => Array(cols).fill(fill));
}

export function cloneGrid(grid) {
  return grid.map((row) => row.slice());
}

export function getGridShape(grid) {
  return {
    rows: grid?.length || 0,
    cols: grid?.[0]?.length || 0
  };
}

/**
 * Element-wise matrix addition: L = A + H (yields 0, 1, or 2 for binary inputs).
 */
export function addGrids(A, H) {
  const { rows, cols } = getGridShape(A);
  const out = createBinaryGrid(rows, cols, 0);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out[r][c] = (A[r]?.[c] || 0) + (H[r]?.[c] || 0);
    }
  }
  return out;
}

/**
 * Element-wise Hadamard product (intersection): L = A ⊙ H.
 */
export function hadamardGrids(A, H) {
  const { rows, cols } = getGridShape(A);
  const out = createBinaryGrid(rows, cols, 0);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out[r][c] = (A[r]?.[c] ? 1 : 0) * (H[r]?.[c] ? 1 : 0);
    }
  }
  return out;
}

/**
 * Union: L = min(A + H, 1)  (equivalently A + H − A ⊙ H).
 */
export function unionGrids(A, H) {
  const { rows, cols } = getGridShape(A);
  const out = createBinaryGrid(rows, cols, 0);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out[r][c] = A[r]?.[c] || H[r]?.[c] ? 1 : 0;
    }
  }
  return out;
}

/**
 * Masked subtraction: L = A − A ⊙ H (carves H out of A).
 */
export function subtractMasked(A, H) {
  const { rows, cols } = getGridShape(A);
  const out = createBinaryGrid(rows, cols, 0);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = A[r]?.[c] ? 1 : 0;
      const h = H[r]?.[c] ? 1 : 0;
      out[r][c] = a - a * h;
    }
  }
  return out;
}

/**
 * Reverse masked subtraction: L = H − A ⊙ H (carves A out of H).
 */
export function reverseSubtractMasked(A, H) {
  return subtractMasked(H, A);
}

/**
 * Complementation: L = 1 − A.
 */
export function complementGrid(A) {
  const { rows, cols } = getGridShape(A);
  const out = createBinaryGrid(rows, cols, 0);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out[r][c] = A[r]?.[c] ? 0 : 1;
    }
  }
  return out;
}

/**
 * Dispatches any named Module 6 matrix operation.
 */
export function applyBinaryOp(op, A, H) {
  switch (op) {
    case 'subtract':
      return subtractMasked(A, H);
    case 'reverse-subtract':
      return reverseSubtractMasked(A, H);
    case 'add':
      return addGrids(A, H);
    case 'union':
      return unionGrids(A, H);
    case 'intersect':
    case 'hadamard':
      return hadamardGrids(A, H);
    case 'complement':
      return complementGrid(A);
    default:
      return cloneGrid(A);
  }
}

/**
 * Converts a binary matrix into a 2×N coordinate matrix of foreground pixel positions.
 * Uses Cartesian y-up coordinates: y = rows - 1 - r.
 */
export function gridToCoordPoints(grid) {
  const { rows, cols } = getGridShape(grid);
  const pts = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c]) {
        pts.push([c, rows - 1 - r]);
      }
    }
  }
  return pts;
}

/**
 * Converts ImageData (from HTML5 Canvas) into a binary 0/1 matrix using grayscale threshold.
 */
export function imageDataToBinaryGrid(imageData, { threshold = 128, invert = false } = {}) {
  const { width, height, data } = imageData;
  const grid = createBinaryGrid(height, width, 0);
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const idx = (r * width + c) * 4;
      const alpha = data[idx + 3] / 255;
      // Composite transparent pixels over white
      const rr = data[idx] * alpha + 255 * (1 - alpha);
      const gg = data[idx + 1] * alpha + 255 * (1 - alpha);
      const bb = data[idx + 2] * alpha + 255 * (1 - alpha);
      const gray = 0.299 * rr + 0.587 * gg + 0.114 * bb;
      const isDark = gray < threshold;
      grid[r][c] = invert ? (isDark ? 0 : 1) : isDark ? 1 : 0;
    }
  }
  return grid;
}

/**
 * Counts foreground pixels and computes fill ratio & bounding box aspect ratio.
 */
export function summarizeBinaryGrid(grid) {
  const { rows, cols } = getGridShape(grid);
  let active = 0;
  let minR = rows;
  let maxR = -1;
  let minC = cols;
  let maxC = -1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c]) {
        active++;
        if (r < minR) minR = r;
        if (r > maxR) maxR = r;
        if (c < minC) minC = c;
        if (c > maxC) maxC = c;
      }
    }
  }
  const bboxW = maxC >= minC ? maxC - minC + 1 : 0;
  const bboxH = maxR >= minR ? maxR - minR + 1 : 0;
  return {
    rows,
    cols,
    activePixels: active,
    totalPixels: rows * cols,
    fillRatio: rows * cols > 0 ? active / (rows * cols) : 0,
    bboxWidth: bboxW,
    bboxHeight: bboxH,
    aspectRatio: bboxH > 0 ? bboxW / bboxH : 0
  };
}
