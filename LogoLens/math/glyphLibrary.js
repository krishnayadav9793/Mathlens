/**
 * LogoLens Glyph Library (A–Z and 0–9)
 * Every glyph stores:
 *  - points: [[x, y], ...]  (matrix columns)
 *  - edges: [[i, j], ...]   (explicit connectivity list)
 *  - group: 'straight' | 'curved' | 'digit'
 *  - closed: boolean (optional hint)
 *
 * Coordinates sit cleanly inside [0, 5] × [0, 6] (with exact PDF examples preserved:
 * A = [[1,3,5,2,4],[1,5,1,3,3]], N_7 = [[1,4,1],[5,5,0]], thick E height 7, width 5, thickness t).
 */

import { computeBounds, roundVal } from './matrixOps.js';

function sampleArc(cx, cy, rx, ry, startDeg, endDeg, count = 12, startIndex = 0) {
  const pts = [];
  const edges = [];
  const n = Math.max(3, Math.round(count));
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const deg = startDeg + t * (endDeg - startDeg);
    const rad = (deg * Math.PI) / 180;
    pts.push([roundVal(cx + rx * Math.cos(rad), 2), roundVal(cy + ry * Math.sin(rad), 2)]);
    if (i > 0) edges.push([startIndex + i - 1, startIndex + i]);
  }
  return { points: pts, edges };
}

function sampleCircle(cx, cy, rx, ry, count = 20, startIndex = 0) {
  const pts = [];
  const edges = [];
  const n = Math.max(6, Math.round(count));
  for (let i = 0; i < n; i++) {
    const rad = (2 * Math.PI * i) / n;
    pts.push([roundVal(cx + rx * Math.cos(rad), 2), roundVal(cy + ry * Math.sin(rad), 2)]);
    edges.push([startIndex + i, startIndex + ((i + 1) % n)]);
  }
  return { points: pts, edges };
}

function mergeParts(parts) {
  const points = [];
  const edges = [];
  for (const part of parts) {
    const offset = points.length;
    for (const p of part.points) points.push(p);
    for (const [a, b] of part.edges) edges.push([a + offset, b + offset]);
  }
  return { points, edges };
}

export const STRAIGHT_LETTERS = ['A', 'E', 'F', 'H', 'I', 'K', 'L', 'M', 'N', 'T', 'V', 'W', 'X', 'Y', 'Z'];
export const CURVED_LETTERS = ['B', 'C', 'D', 'G', 'O', 'P', 'Q', 'R', 'S', 'U'];
export const ALL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const ALL_DIGITS = '0123456789'.split('');

/**
 * Generates any letter A–Z. Curved letters accept curveSamples for smoothness exploration.
 */
export function getLetterGlyph(letter = 'A', { curveSamples = 12 } = {}) {
  const ch = String(letter || 'A').toUpperCase();
  const s = Math.max(5, Math.min(36, Math.round(curveSamples)));

  const straightDefs = {
    A: {
      // Exact PDF Module 1 Step 1 matrix: [[1,3,5,2,4],[1,5,1,3,3]]
      points: [[1, 1], [3, 5], [5, 1], [2, 3], [4, 3]],
      edges: [[0, 1], [1, 2], [3, 4]]
    },
    E: {
      points: [[1, 1], [1, 5], [4, 5], [1, 3], [3.5, 3], [4, 1]],
      edges: [[0, 1], [1, 2], [3, 4], [0, 5]]
    },
    F: {
      points: [[1, 1], [1, 5], [4, 5], [1, 3], [3.5, 3]],
      edges: [[0, 1], [1, 2], [3, 4]]
    },
    H: {
      points: [[1, 1], [1, 5], [4, 1], [4, 5], [1, 3], [4, 3]],
      edges: [[0, 1], [2, 3], [4, 5]]
    },
    I: {
      points: [[1.5, 5], [3.5, 5], [2.5, 5], [2.5, 1], [1.5, 1], [3.5, 1]],
      edges: [[0, 1], [2, 3], [4, 5]]
    },
    K: {
      points: [[1, 1], [1, 5], [4, 5], [1, 3], [4, 1]],
      edges: [[0, 1], [2, 3], [3, 4]]
    },
    L: {
      points: [[1, 5], [1, 1], [4, 1]],
      edges: [[0, 1], [1, 2]]
    },
    M: {
      points: [[1, 1], [1, 5], [2.5, 2.5], [4, 5], [4, 1]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4]]
    },
    N: {
      points: [[1, 1], [1, 5], [4, 1], [4, 5]],
      edges: [[0, 1], [1, 2], [2, 3]]
    },
    T: {
      points: [[1, 5], [4, 5], [2.5, 5], [2.5, 1]],
      edges: [[0, 1], [2, 3]]
    },
    V: {
      points: [[1, 5], [2.5, 1], [4, 5]],
      edges: [[0, 1], [1, 2]]
    },
    W: {
      points: [[0.5, 5], [1.5, 1], [2.5, 3.2], [3.5, 1], [4.5, 5]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4]]
    },
    X: {
      points: [[1, 1], [4, 5], [1, 5], [4, 1]],
      edges: [[0, 1], [2, 3]]
    },
    Y: {
      points: [[1, 5], [2.5, 3], [4, 5], [2.5, 1]],
      edges: [[0, 1], [2, 1], [1, 3]]
    },
    Z: {
      points: [[1, 5], [4, 5], [1, 1], [4, 1]],
      edges: [[0, 1], [1, 2], [2, 3]]
    }
  };

  if (straightDefs[ch]) {
    const def = straightDefs[ch];
    const bounds = computeBounds(def.points);
    return {
      id: ch,
      label: ch,
      group: 'straight',
      points: def.points.map(([x, y]) => [x, y]),
      edges: def.edges.map(([a, b]) => [a, b]),
      center: [bounds.cx, bounds.cy]
    };
  }

  // Curved letters via parametric arcs
  let built;
  const halfS = Math.max(4, Math.round(s / 2));

  switch (ch) {
    case 'B': {
      built = mergeParts([
        { points: [[1, 1], [1, 5]], edges: [[0, 1]] },
        { points: [[1, 5], [2.6, 5]], edges: [[0, 1]] },
        sampleArc(2.6, 4, 1.2, 1, 90, -90, halfS),
        { points: [[2.6, 3], [1, 3]], edges: [[0, 1]] },
        { points: [[1, 3], [2.8, 3]], edges: [[0, 1]] },
        sampleArc(2.8, 2, 1.4, 1, 90, -90, halfS),
        { points: [[2.8, 1], [1, 1]], edges: [[0, 1]] }
      ]);
      break;
    }
    case 'C': {
      // Exact PDF Module 3 Activity 2 concept: 45° <= theta <= 315°
      built = sampleArc(2.5, 3, 2, 2, 45, 315, s);
      break;
    }
    case 'D': {
      built = mergeParts([
        { points: [[1.2, 1], [1.2, 5], [2.4, 5]], edges: [[0, 1], [1, 2]] },
        sampleArc(2.4, 3, 2, 2, 90, -90, s),
        { points: [[2.4, 1], [1.2, 1]], edges: [[0, 1]] }
      ]);
      break;
    }
    case 'G': {
      built = mergeParts([
        sampleArc(2.5, 3, 2, 2, 35, 330, s),
        { points: [[2.5, 3], [4.3, 3], [4.3, 2]], edges: [[0, 1], [1, 2]] }
      ]);
      break;
    }
    case 'O': {
      // Exact PDF Module 1 Step 2 ellipse/circle
      built = sampleCircle(2.5, 3, 2, 2, s);
      break;
    }
    case 'P': {
      built = mergeParts([
        { points: [[1.2, 1], [1.2, 5], [2.5, 5]], edges: [[0, 1], [1, 2]] },
        sampleArc(2.5, 4, 1.4, 1, 90, -90, s),
        { points: [[2.5, 3], [1.2, 3]], edges: [[0, 1]] }
      ]);
      break;
    }
    case 'Q': {
      built = mergeParts([
        sampleCircle(2.5, 3, 2, 2, s),
        { points: [[2.8, 2.2], [4.6, 0.8]], edges: [[0, 1]] }
      ]);
      break;
    }
    case 'R': {
      built = mergeParts([
        { points: [[1.2, 1], [1.2, 5], [2.5, 5]], edges: [[0, 1], [1, 2]] },
        sampleArc(2.5, 4, 1.4, 1, 90, -90, s),
        { points: [[2.5, 3], [1.2, 3]], edges: [[0, 1]] },
        { points: [[2.5, 3], [4.1, 1]], edges: [[0, 1]] }
      ]);
      break;
    }
    case 'S': {
      built = mergeParts([
        sampleArc(2.5, 4, 1.2, 1, 25, 270, halfS),
        sampleArc(2.5, 2, 1.2, 1, 90, -155, halfS)
      ]);
      break;
    }
    case 'U': {
      built = mergeParts([
        { points: [[1, 5], [1, 2.6]], edges: [[0, 1]] },
        sampleArc(2.5, 2.6, 1.5, 1.6, 180, 360, s),
        { points: [[4, 2.6], [4, 5]], edges: [[0, 1]] }
      ]);
      break;
    }
    default:
      return getLetterGlyph('A', { curveSamples });
  }

  const bounds = computeBounds(built.points);
  return {
    id: ch,
    label: ch,
    group: 'curved',
    points: built.points,
    edges: built.edges,
    center: [bounds.cx, bounds.cy]
  };
}

/**
 * Generates any digit 0–9.
 * Matches geometric-font symmetry demos in PDF Module 4:
 *  - 7 uses exact PDF matrix [[1, 4, 1], [5, 5, 0]]
 *  - 6 rotated 180° produces 9
 *  - 2 reflected vertically produces 5
 *  - 8 rotated 90° + horizontal scale produces ∞
 */
export function getDigitGlyph(digit = '7', { curveSamples = 14 } = {}) {
  const d = String(digit ?? '7').trim();
  const s = Math.max(8, Math.min(36, Math.round(curveSamples)));

  const defs = {
    '0': {
      points: [[1, 0], [4, 0], [4, 5], [1, 5]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 0]]
    },
    '1': {
      points: [[1.5, 0], [3.5, 0], [2.5, 0], [2.5, 5], [1.5, 4]],
      edges: [[0, 1], [2, 3], [3, 4]]
    },
    '2': {
      points: [[1, 5], [4, 5], [4, 2.5], [1, 2.5], [1, 0], [4, 0]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]
    },
    '3': {
      points: [[1, 5], [4, 5], [4, 2.5], [1.5, 2.5], [4, 0], [1, 0]],
      edges: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5]]
    },
    '4': {
      points: [[1, 5], [1, 2.5], [4, 2.5], [4, 5], [4, 0]],
      edges: [[0, 1], [1, 2], [3, 4]]
    },
    '5': {
      points: [[4, 5], [1, 5], [1, 2.5], [4, 2.5], [4, 0], [1, 0]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]
    },
    '6': {
      points: [[4, 5], [1, 5], [1, 0], [4, 0], [4, 2.5], [1, 2.5]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]
    },
    '7': {
      // Exact PDF Module 4 Step 1 matrix: N7 = [[1,4,1],[5,5,0]]
      points: [[1, 5], [4, 5], [1, 0]],
      edges: [[0, 1], [1, 2]]
    },
    '8': (() => {
      const half = Math.max(8, Math.round(s / 2));
      return mergeParts([
        sampleCircle(2.5, 3.75, 1.25, 1.25, half),
        sampleCircle(2.5, 1.25, 1.25, 1.25, half)
      ]);
    })(),
    '9': {
      points: [[1, 0], [4, 0], [4, 5], [1, 5], [1, 2.5], [4, 2.5]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]
    }
  };

  const def = defs[d] || defs['7'];
  const bounds = computeBounds(def.points);
  return {
    id: d,
    label: d,
    group: 'digit',
    points: def.points.map(([x, y]) => [x, y]),
    edges: def.edges.map(([a, b]) => [a, b]),
    center: [bounds.cx, bounds.cy]
  };
}

/**
 * Generates the thick/bold letter E outline (PDF Module 1 Step 4).
 * Default t = 1 yields exact PDF matrix:
 * E = [[0,5,5,1,1,4,4,1,1,5,5,0],[0,0,1,1,3,3,4,4,6,6,7,7]]
 */
export function getThickEGlyph(thickness = 1, { height = 7, width = 5, middleLength = 4 } = {}) {
  const t = Math.max(0.25, Math.min(2.0, Number(thickness)));
  const h = height;
  const w = width;
  const m = Math.max(t + 0.5, middleLength);
  const midBottom = roundVal((h - t) / 2, 2);
  const midTop = roundVal((h + t) / 2, 2);

  const points = [
    [0, 0],
    [w, 0],
    [w, t],
    [t, t],
    [t, midBottom],
    [m, midBottom],
    [m, midTop],
    [t, midTop],
    [t, h - t],
    [w, h - t],
    [w, h],
    [0, h]
  ];

  const edges = points.map((_, i) => [i, (i + 1) % points.length]);
  const bounds = computeBounds(points);

  return {
    id: 'E-bold',
    label: 'E (Bold)',
    group: 'bold',
    points,
    edges,
    center: [bounds.cx, bounds.cy],
    closed: true
  };
}

/**
 * Preset variations of letter A (PDF Module 1 Step 3: Original, Wide, Slanted, Narrow).
 */
export const LETTER_A_STYLE_PRESETS = {
  original: {
    label: 'Original',
    points: [[1, 1], [3, 5], [5, 1], [2, 3], [4, 3]]
  },
  wide: {
    label: 'Wide',
    points: [[0, 1], [3, 5], [6, 1], [1.5, 3], [4.5, 3]]
  },
  slanted: {
    label: 'Slanted',
    points: [[0.5, 1], [3.5, 5], [4.5, 1], [2, 3], [4, 3]]
  },
  narrow: {
    label: 'Narrow',
    points: [[2, 1], [3, 5], [4, 1], [2.5, 3], [3.5, 3]]
  }
};

/**
 * Returns glyph for either a letter A–Z or digit 0–9.
 */
export function getGlyph(char = 'A', options = {}) {
  const c = String(char || 'A').toUpperCase();
  if (/^[0-9]$/.test(c)) return getDigitGlyph(c, options);
  return getLetterGlyph(c, options);
}
