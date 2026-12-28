/**
 * LogoLens Matrix Partitioning & Reconstruction Engine (SPLIT Activity, pp. 10–14)
 * Supports horizontal, vertical, diagonal (y = mx + c), and multi-band splits,
 * independent per-part transforms, and exact inverse recovery.
 */

import { createBinaryGrid, getGridShape } from './binaryGrid.js';

/**
 * Partitions a binary matrix horizontally into `parts` masked submatrices A_1..A_k.
 */
export function splitHorizontal(grid, parts = 2, splitRatio = 0.5) {
  const { rows, cols } = getGridShape(grid);
  const k = Math.max(2, Math.min(6, Math.round(parts)));
  const masks = Array.from({ length: k }, () => createBinaryGrid(rows, cols, 0));

  for (let r = 0; r < rows; r++) {
    let idx;
    if (k === 2) {
      const cutRow = Math.round(rows * splitRatio);
      idx = r < cutRow ? 0 : 1;
    } else {
      idx = Math.min(k - 1, Math.floor((r * k) / rows));
    }
    for (let c = 0; c < cols; c++) {
      if (grid[r][c]) masks[idx][r][c] = grid[r][c];
    }
  }
  return masks;
}

/**
 * Partitions a binary matrix vertically into `parts` masked submatrices.
 */
export function splitVertical(grid, parts = 2, splitRatio = 0.5) {
  const { rows, cols } = getGridShape(grid);
  const k = Math.max(2, Math.min(6, Math.round(parts)));
  const masks = Array.from({ length: k }, () => createBinaryGrid(rows, cols, 0));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!grid[r][c]) continue;
      let idx;
      if (k === 2) {
        const cutCol = Math.round(cols * splitRatio);
        idx = c < cutCol ? 0 : 1;
      } else {
        idx = Math.min(k - 1, Math.floor((c * k) / cols));
      }
      masks[idx][r][c] = grid[r][c];
    }
  }
  return masks;
}

/**
 * Partitions a binary matrix along a general diagonal line y = m*x + c
 * in normalized Cartesian coordinates centered at (cols/2, rows/2).
 * Pixels exactly on the line belong to Region 1 (y >= m*x + c) to avoid double counting.
 */
export function splitDiagonal(grid, { slope = 1, intercept = 0 } = {}) {
  const { rows, cols } = getGridShape(grid);
  const region1 = createBinaryGrid(rows, cols, 0);
  const region2 = createBinaryGrid(rows, cols, 0);

  const cx = (cols - 1) / 2;
  const cy = (rows - 1) / 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!grid[r][c]) continue;
      const x = c - cx;
      const y = cy - r; // y-up
      if (y >= slope * x + intercept) {
        region1[r][c] = grid[r][c];
      } else {
        region2[r][c] = grid[r][c];
      }
    }
  }
  return [region1, region2];
}

/**
 * Superimposes partitioned masks back into a single grid (sum / recovery check).
 */
export function combineMasks(masks = []) {
  if (!masks.length) return [];
  const { rows, cols } = getGridShape(masks[0]);
  const out = createBinaryGrid(rows, cols, 0);
  for (const m of masks) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        out[r][c] += m[r]?.[c] ? 1 : 0;
      }
    }
  }
  return out;
}

/**
 * Applies integer pixel translations T_i = [dx, dy] to a binary mask,
 * returning both the shifted grid and count of any clipped pixels.
 */
export function translateMaskGrid(mask, dx = 0, dy = 0) {
  const { rows, cols } = getGridShape(mask);
  const out = createBinaryGrid(rows, cols, 0);
  const ix = Math.round(dx);
  const iy = Math.round(dy);
  let clipped = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!mask[r][c]) continue;
      const nr = r - iy; // y-up positive dy shifts upward
      const nc = c + ix;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        out[nr][nc] = mask[r][c];
      } else {
        clipped++;
      }
    }
  }
  return { grid: out, clipped };
}

/**
 * Exact equality check for verifying A_reconstructed == A.
 */
export function gridsEqual(A, B) {
  if (A.length !== B.length) return false;
  for (let r = 0; r < A.length; r++) {
    if ((A[r]?.length || 0) !== (B[r]?.length || 0)) return false;
    for (let c = 0; c < A[r].length; c++) {
      if ((A[r][c] ? 1 : 0) !== (B[r][c] ? 1 : 0)) return false;
    }
  }
  return true;
}

/**
 * Helper verifying that partitioning conserves every single pixel (no double-counting or loss).
 */
export function countActivePixels(grid) {
  let count = 0;
  for (const row of grid) {
    for (const v of row) {
      if (v) count++;
    }
  }
  return count;
}
