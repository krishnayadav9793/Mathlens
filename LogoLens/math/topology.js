/**
 * LogoLens Topology & Betti Numbers Engine (Modules 7 & 8)
 * Computes:
 *  - β₀ = Number of connected components (foreground = 1)
 *  - β₁ = Number of enclosed holes (interior background = 0)
 *  - χ  = Euler characteristic = β₀ − β₁
 *
 * Uses Jordan-curve-consistent neighbor pairs by default:
 *  - foreground 8-connected, background 4-connected.
 */

const DIRS_4 = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1]
];

const DIRS_8 = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1]
];

function getDirs(connectivity) {
  return connectivity === 4 ? DIRS_4 : DIRS_8;
}

/**
 * Computes β₀, β₁, χ, plus per-pixel label grids for visual component/hole coloring.
 */
export function computeBettiNumbers(
  grid,
  { fgConnectivity = 8, bgConnectivity = 4, minComponentPixels = 1 } = {}
) {
  const rows = grid?.length || 0;
  const cols = grid?.[0]?.length || 0;
  if (rows === 0 || cols === 0) {
    return { beta0: 0, beta1: 0, euler: 0, descriptor: '(0, 0)', componentLabels: [], holeLabels: [] };
  }

  const fgDirs = getDirs(fgConnectivity);
  const bgDirs = getDirs(bgConnectivity);

  // --- Step 1: β₀ (connected components of foreground pixels) ---
  const componentLabels = Array.from({ length: rows }, () => new Int32Array(cols));
  let rawCompId = 0;
  const compSizes = [0];

  const queueR = new Int32Array(rows * cols);
  const queueC = new Int32Array(rows * cols);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!grid[r][c] || componentLabels[r][c] !== 0) continue;
      rawCompId++;
      let head = 0;
      let tail = 0;
      queueR[tail] = r;
      queueC[tail] = c;
      tail++;
      componentLabels[r][c] = rawCompId;

      while (head < tail) {
        const cr = queueR[head];
        const cc = queueC[head];
        head++;
        for (const [dr, dc] of fgDirs) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] && componentLabels[nr][nc] === 0) {
            componentLabels[nr][nc] = rawCompId;
            queueR[tail] = nr;
            queueC[tail] = nc;
            tail++;
          }
        }
      }
      compSizes[rawCompId] = tail;
    }
  }

  // Filter optional tiny noise specks and remap valid IDs sequentially
  const remap = new Int32Array(rawCompId + 1);
  let beta0 = 0;
  for (let id = 1; id <= rawCompId; id++) {
    if (compSizes[id] >= minComponentPixels) {
      beta0++;
      remap[id] = beta0;
    }
  }
  if (minComponentPixels > 1) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        componentLabels[r][c] = remap[componentLabels[r][c]];
      }
    }
  }

  // --- Step 2: β₁ (enclosed holes via padded exterior flood-fill) ---
  const pRows = rows + 2;
  const pCols = cols + 2;
  const visitedBg = new Uint8Array(pRows * pCols);
  const bgQueueR = new Int32Array(pRows * pCols);
  const bgQueueC = new Int32Array(pRows * pCols);

  const isBg = (pr, pc) => {
    const r = pr - 1;
    const c = pc - 1;
    if (r < 0 || r >= rows || c < 0 || c >= cols) return true;
    if (minComponentPixels > 1) return componentLabels[r][c] === 0;
    return !grid[r][c];
  };

  // Flood-fill exterior starting at (0, 0) on padded grid
  let head = 0;
  let tail = 0;
  visitedBg[0] = 1;
  bgQueueR[tail] = 0;
  bgQueueC[tail] = 0;
  tail++;

  while (head < tail) {
    const cr = bgQueueR[head];
    const cc = bgQueueC[head];
    head++;
    for (const [dr, dc] of bgDirs) {
      const nr = cr + dr;
      const nc = cc + dc;
      if (nr >= 0 && nr < pRows && nc >= 0 && nc < pCols) {
        const idx = nr * pCols + nc;
        if (!visitedBg[idx] && isBg(nr, nc)) {
          visitedBg[idx] = 1;
          bgQueueR[tail] = nr;
          bgQueueC[tail] = nc;
          tail++;
        }
      }
    }
  }

  // Remaining unvisited background pixels form enclosed holes
  const holeLabels = Array.from({ length: rows }, () => new Int32Array(cols));
  let beta1 = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const pr = r + 1;
      const pc = c + 1;
      const idx = pr * pCols + pc;
      if (!isBg(pr, pc) || visitedBg[idx]) continue;

      beta1++;
      head = 0;
      tail = 0;
      visitedBg[idx] = 1;
      holeLabels[r][c] = beta1;
      bgQueueR[tail] = pr;
      bgQueueC[tail] = pc;
      tail++;

      while (head < tail) {
        const cr = bgQueueR[head];
        const cc = bgQueueC[head];
        head++;
        for (const [dr, dc] of bgDirs) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (nr >= 1 && nr <= rows && nc >= 1 && nc <= cols) {
            const nIdx = nr * pCols + nc;
            if (!visitedBg[nIdx] && isBg(nr, nc)) {
              visitedBg[nIdx] = 1;
              holeLabels[nr - 1][nc - 1] = beta1;
              bgQueueR[tail] = nr;
              bgQueueC[tail] = nc;
              tail++;
            }
          }
        }
      }
    }
  }

  const euler = beta0 - beta1;
  return {
    beta0,
    beta1,
    euler,
    descriptor: `(${beta0}, ${beta1})`,
    componentLabels,
    holeLabels
  };
}

/**
 * Checks whether a binary matrix satisfies a target (β₀*, β₁*) constraint.
 */
export function matchesBettiTarget(stats, targetBeta0, targetBeta1) {
  return stats.beta0 === Number(targetBeta0) && stats.beta1 === Number(targetBeta1);
}

/**
 * Canonical topological descriptors from PDF Module 7 (pp. 23–24).
 */
export const CANONICAL_BETTI_GROUPS = [
  { descriptor: '(1, 0)', beta0: 1, beta1: 0, items: ['C', 'T', '2', '●', 'E', 'F', 'L', 'S', 'U', 'V', 'Z'] },
  { descriptor: '(1, 1)', beta0: 1, beta1: 1, items: ['A', 'O', '0', '□', '△', 'D', 'P', 'Q', 'R', '4', '6', '9'] },
  { descriptor: '(1, 2)', beta0: 1, beta1: 2, items: ['B', '8', '∞'] },
  { descriptor: '(2, 0)', beta0: 2, beta1: 0, items: ['i', 'j', '=', '!'] },
  { descriptor: '(3, 0)', beta0: 3, beta1: 0, items: ['÷', '≡'] }
];
