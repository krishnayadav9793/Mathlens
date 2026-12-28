/**
 * LogoLens Symmetry Analysis Engine
 * Scores reflection (horizontal, vertical, diagonal) and n-fold rotational symmetry
 * on binary matrices using Intersection over Union (IoU).
 */

import { roundVal } from './matrixOps.js';

function computeIoU(gridA, sampleB) {
  const rows = gridA.length;
  const cols = gridA[0]?.length || 0;
  let inter = 0;
  let union = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = gridA[r][c] ? 1 : 0;
      const b = sampleB(r, c) ? 1 : 0;
      if (a && b) inter++;
      if (a || b) union++;
    }
  }
  return union === 0 ? 0 : inter / union;
}

export function analyzeBinarySymmetry(grid) {
  const rows = grid?.length || 0;
  const cols = grid?.[0]?.length || 0;
  if (rows === 0 || cols === 0) {
    return {
      vertical: 0,
      horizontal: 0,
      diagonal: 0,
      rotational: { 2: 0, 3: 0, 4: 0, 6: 0 },
      detectedFold: 1
    };
  }

  const cx = (cols - 1) / 2;
  const cy = (rows - 1) / 2;

  const sampleAt = (r, c) => {
    const ir = Math.round(r);
    const ic = Math.round(c);
    if (ir < 0 || ir >= rows || ic < 0 || ic >= cols) return 0;
    return grid[ir][ic] ? 1 : 0;
  };

  // Reflection across vertical axis (left-right mirror)
  const vertical = computeIoU(grid, (r, c) => sampleAt(r, cols - 1 - c));
  // Reflection across horizontal axis (top-bottom mirror)
  const horizontal = computeIoU(grid, (r, c) => sampleAt(rows - 1 - r, c));
  // Reflection across main diagonal y = x (normalized)
  const diagonal = computeIoU(grid, (r, c) => {
    const nr = ((c / Math.max(1, cols - 1)) * (rows - 1));
    const nc = ((r / Math.max(1, rows - 1)) * (cols - 1));
    return sampleAt(nr, nc);
  });

  // Rotational symmetry IoU for n = 2, 3, 4, 6
  const rotational = {};
  for (const n of [2, 3, 4, 6]) {
    const angle = (2 * Math.PI) / n;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    rotational[n] = roundVal(
      computeIoU(grid, (r, c) => {
        const dx = c - cx;
        const dy = r - cy;
        const sx = dx * cos + dy * sin + cx;
        const sy = -dx * sin + dy * cos + cy;
        return sampleAt(sy, sx);
      }),
      3
    );
  }

  // Pick highest qualifying rotational symmetry >= 0.82
  let detectedFold = 1;
  for (const n of [6, 4, 3, 2]) {
    if (rotational[n] >= 0.82) {
      detectedFold = n;
      break;
    }
  }

  return {
    vertical: roundVal(vertical, 3),
    horizontal: roundVal(horizontal, 3),
    diagonal: roundVal(diagonal, 3),
    rotational,
    detectedFold
  };
}
