/**
 * LogoLens Persistent Homology Engine (Module 8 Step 4, pp. 28–30)
 * Evaluates a point cloud across growing disk radii ε:
 *  - β₀(ε): exact connected components via Union-Find on d(p_i, p_j) ≤ 2ε
 *  - β₁(ε): enclosed holes via rasterized disk-union grid + computeBettiNumbers
 * Extracts birth–death persistence intervals for barcode visualization.
 */

import { computeBettiNumbers } from './topology.js';
import { roundVal } from './matrixOps.js';

/**
 * Point-cloud presets matching PDF Module 8 (pp. 29–30).
 */
export function generatePointCloudPreset(preset = 'circle', { count = 16, radius = 2.6 } = {}) {
  switch (preset) {
    case 'circle': {
      const n = Math.max(6, Math.round(count));
      return Array.from({ length: n }, (_, i) => {
        const a = (2 * Math.PI * i) / n;
        return [roundVal(radius * Math.cos(a), 3), roundVal(radius * Math.sin(a), 3)];
      });
    }
    case 'line': {
      const n = Math.max(4, Math.round(count));
      return Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1);
        return [roundVal(-radius + 2 * radius * t, 3), 0];
      });
    }
    case 'triangle': {
      const verts = [
        [0, radius],
        [-radius * 0.9, -radius * 0.7],
        [radius * 0.9, -radius * 0.7]
      ];
      return samplePolygonEdges(verts, Math.max(3, Math.round(count / 3)));
    }
    case 'square': {
      const r = radius * 0.85;
      const verts = [[-r, -r], [r, -r], [r, r], [-r, r]];
      return samplePolygonEdges(verts, Math.max(3, Math.round(count / 4)));
    }
    case 'hexagon': {
      const verts = Array.from({ length: 6 }, (_, i) => {
        const a = (2 * Math.PI * i) / 6;
        return [radius * Math.cos(a), radius * Math.sin(a)];
      });
      return samplePolygonEdges(verts, Math.max(2, Math.round(count / 6)));
    }
    case 'two-rings': {
      const n = Math.max(8, Math.round(count / 2));
      const r = radius * 0.55;
      const gap = r * 1.15;
      const left = Array.from({ length: n }, (_, i) => {
        const a = (2 * Math.PI * i) / n;
        return [roundVal(-gap + r * Math.cos(a), 3), roundVal(r * Math.sin(a), 3)];
      });
      const right = Array.from({ length: n }, (_, i) => {
        const a = (2 * Math.PI * i) / n;
        return [roundVal(gap + r * Math.cos(a), 3), roundVal(r * Math.sin(a), 3)];
      });
      return [...left, ...right];
    }
    case 'spiral': {
      const n = Math.max(12, Math.round(count));
      return Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1);
        const a = t * 3.5 * Math.PI;
        const r = 0.3 + t * radius * 0.95;
        return [roundVal(r * Math.cos(a), 3), roundVal(r * Math.sin(a), 3)];
      });
    }
    default:
      return generatePointCloudPreset('circle', { count, radius });
  }
}

function samplePolygonEdges(verts, perEdge = 4) {
  const pts = [];
  for (let i = 0; i < verts.length; i++) {
    const [x1, y1] = verts[i];
    const [x2, y2] = verts[(i + 1) % verts.length];
    for (let k = 0; k < perEdge; k++) {
      const t = k / perEdge;
      pts.push([roundVal(x1 + t * (x2 - x1), 3), roundVal(y1 + t * (y2 - y1), 3)]);
    }
  }
  return pts;
}

/**
 * Exact β₀ via Union-Find for balls of radius ε centered at each point.
 */
export function computeBeta0AtRadius(points, epsilon) {
  const n = points.length;
  if (n === 0) return 0;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  let comps = n;
  const threshSq = (2 * epsilon) * (2 * epsilon);
  for (let i = 0; i < n; i++) {
    const [x1, y1] = points[i];
    for (let j = i + 1; j < n; j++) {
      const dx = x1 - points[j][0];
      const dy = y1 - points[j][1];
      if (dx * dx + dy * dy <= threshSq) {
        const ra = find(i);
        const rb = find(j);
        if (ra !== rb) {
          parent[ra] = rb;
          comps--;
        }
      }
    }
  }
  return comps;
}

/**
 * Rasterizes the union of closed disks B(p_i, ε) onto a grid and computes β₀, β₁.
 */
export function computeCloudBettiAtRadius(points, epsilon, { gridSize = 64, worldRadius = 4.2 } = {}) {
  const grid = Array.from({ length: gridSize }, () => new Uint8Array(gridSize));
  const rSq = epsilon * epsilon;
  const span = worldRadius * 2;

  for (let gy = 0; gy < gridSize; gy++) {
    const wy = worldRadius - ((gy + 0.5) / gridSize) * span;
    for (let gx = 0; gx < gridSize; gx++) {
      const wx = -worldRadius + ((gx + 0.5) / gridSize) * span;
      for (let i = 0; i < points.length; i++) {
        const dx = wx - points[i][0];
        const dy = wy - points[i][1];
        if (dx * dx + dy * dy <= rSq) {
          grid[gy][gx] = 1;
          break;
        }
      }
    }
  }

  const exactBeta0 = computeBeta0AtRadius(points, epsilon);
  const topo = computeBettiNumbers(grid, { fgConnectivity: 8, bgConnectivity: 4 });
  return {
    epsilon: roundVal(epsilon, 3),
    beta0: exactBeta0,
    beta1: topo.beta1,
    euler: exactBeta0 - topo.beta1,
    grid
  };
}

/**
 * Sweeps ε ∈ [0, maxRadius] and extracts β₀ / β₁ barcode intervals.
 */
export function computePersistenceSweep(
  points,
  { maxRadius = 3.2, steps = 28, gridSize = 52, worldRadius = 4.2 } = {}
) {
  const samples = [];
  for (let i = 0; i <= steps; i++) {
    const eps = (i / steps) * maxRadius;
    const res = computeCloudBettiAtRadius(points, eps, { gridSize, worldRadius });
    samples.push({ epsilon: res.epsilon, beta0: res.beta0, beta1: res.beta1 });
  }

  // Track active β₀ and β₁ count intervals into simple birth-death bars
  const extractBars = (key, label) => {
    const active = [];
    const bars = [];
    for (const s of samples) {
      const count = s[key];
      while (active.length < count) {
        active.push(s.epsilon);
      }
      while (active.length > count) {
        const birth = active.pop();
        if (s.epsilon - birth > 0) {
          bars.push({ type: label, birth: roundVal(birth, 2), death: roundVal(s.epsilon, 2), infinite: false });
        }
      }
    }
    while (active.length > 0) {
      const birth = active.pop();
      bars.push({ type: label, birth: roundVal(birth, 2), death: roundVal(maxRadius, 2), infinite: true });
    }
    return bars.sort((a, b) => (b.death - b.birth) - (a.death - a.birth));
  };

  return {
    samples,
    barsBeta0: extractBars('beta0', 'β₀'),
    barsBeta1: extractBars('beta1', 'β₁'),
    maxRadius
  };
}
