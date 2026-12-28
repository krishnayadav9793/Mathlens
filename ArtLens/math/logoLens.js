/**
 * ArtLens — LOGO Lens Mathematical Engine
 * Covers PDF Module 1 (A-Z coordinate matrices, parametric curves, custom fonts, bold E),
 * Module 2 (scaling, rotation, reflection, shearing, transformation composition & commutativity),
 * and Module 3 (reflected letter-based logos).
 */

export const STRAIGHT_LETTERS = ['A', 'E', 'F', 'H', 'I', 'K', 'L', 'M', 'N', 'T', 'V', 'W', 'X', 'Y', 'Z'];
export const CURVED_LETTERS = ['B', 'C', 'D', 'G', 'J', 'O', 'P', 'Q', 'R', 'S', 'U'];
export const ALL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const FONT_STYLE_PRESETS = [
  { id: 'original', label: 'Original', matrix: [[1, 0], [0, 1]] },
  { id: 'wide', label: 'Wide', matrix: [[1.45, 0], [0, 1]] },
  { id: 'slanted', label: 'Slanted', matrix: [[1, 0.38], [0, 1]] },
  { id: 'narrow', label: 'Narrow', matrix: [[0.58, 0], [0, 1]] }
];

export const DEFAULT_THICK_E_PARAMS = {
  height: 7,
  width: 5,
  thickness: 1,
  middleArm: 4
};

export function roundNum(v, decimals = 3) {
  const f = 10 ** decimals;
  const r = Math.round(v * f) / f;
  return Object.is(r, -0) ? 0 : r;
}

function sampleArcPoints(cx, cy, rx, ry, startDeg, endDeg, steps = 10) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const deg = startDeg + (endDeg - startDeg) * t;
    const rad = (deg * Math.PI) / 180;
    pts.push([roundNum(cx + rx * Math.cos(rad), 3), roundNum(cy + ry * Math.sin(rad), 3)]);
  }
  return pts;
}

function strokesToGlyphSpec(strokePointArrays, { kind = 'straight', parametricNote = null } = {}) {
  const xs = [];
  const ys = [];
  const strokes = [];

  for (const stroke of strokePointArrays) {
    const indices = [];
    for (const [x, y] of stroke) {
      indices.push(xs.length);
      xs.push(roundNum(x, 3));
      ys.push(roundNum(y, 3));
    }
    strokes.push(indices);
  }

  return {
    kind,
    matrix: [xs, ys],
    strokes,
    parametricNote
  };
}

/**
 * Generates coordinate matrix (2 x n) and stroke connectivity for any letter A-Z.
 * Straight letters match PDF coordinates (A = [[1,3,5,2,4],[1,5,1,3,3]]);
 * curved letters use sampled parametric ellipses and arcs controlled by `curveSamples` and `ellipseA`.
 */
export function buildLetterSpec(letter = 'A', { curveSamples = 16, ellipseA = 2.0, ellipseB = 2.0 } = {}) {
  const ch = String(letter || 'A').toUpperCase();
  const nArc = Math.max(6, Math.min(36, Math.round(curveSamples)));
  const a = Math.max(0.6, Math.min(2.6, Number(ellipseA) || 2.0));
  const b = Math.max(0.6, Math.min(2.6, Number(ellipseB) || 2.0));

  switch (ch) {
    // Straight-line letters (A, E, F, H, I, K, L, M, N, T, V, W, X, Y, Z)
    case 'A':
      // Exact PDF Module 1 Step 1 matrix: A = [[1,3,5,2,4],[1,5,1,3,3]]
      return {
        letter: 'A',
        kind: 'straight',
        matrix: [
          [1, 3, 5, 2, 4],
          [1, 5, 1, 3, 3]
        ],
        strokes: [
          [0, 1, 2],
          [3, 4]
        ],
        parametricNote: null
      };
    case 'E':
      return {
        letter: 'E',
        ...strokesToGlyphSpec([
          [[5, 5], [1, 5], [1, 1], [5, 1]],
          [[1, 3], [4, 3]]
        ])
      };
    case 'F':
      return {
        letter: 'F',
        ...strokesToGlyphSpec([
          [[5, 5], [1, 5], [1, 1]],
          [[1, 3], [4, 3]]
        ])
      };
    case 'H':
      return {
        letter: 'H',
        ...strokesToGlyphSpec([
          [[1, 1], [1, 5]],
          [[5, 1], [5, 5]],
          [[1, 3], [5, 3]]
        ])
      };
    case 'I':
      return {
        letter: 'I',
        ...strokesToGlyphSpec([
          [[1.5, 5], [4.5, 5]],
          [[3, 5], [3, 1]],
          [[1.5, 1], [4.5, 1]]
        ])
      };
    case 'K':
      return {
        letter: 'K',
        ...strokesToGlyphSpec([
          [[1, 1], [1, 5]],
          [[5, 5], [1, 3], [5, 1]]
        ])
      };
    case 'L':
      return {
        letter: 'L',
        ...strokesToGlyphSpec([[[1, 5], [1, 1], [5, 1]]])
      };
    case 'M':
      return {
        letter: 'M',
        ...strokesToGlyphSpec([[[1, 1], [1, 5], [3, 2.5], [5, 5], [5, 1]]])
      };
    case 'N':
      return {
        letter: 'N',
        ...strokesToGlyphSpec([[[1, 1], [1, 5], [5, 1], [5, 5]]])
      };
    case 'T':
      return {
        letter: 'T',
        ...strokesToGlyphSpec([
          [[1, 5], [5, 5]],
          [[3, 5], [3, 1]]
        ])
      };
    case 'V':
      return {
        letter: 'V',
        ...strokesToGlyphSpec([[[1, 5], [3, 1], [5, 5]]])
      };
    case 'W':
      return {
        letter: 'W',
        ...strokesToGlyphSpec([[[1, 5], [2, 1], [3, 3.5], [4, 1], [5, 5]]])
      };
    case 'X':
      return {
        letter: 'X',
        ...strokesToGlyphSpec([
          [[1, 5], [5, 1]],
          [[1, 1], [5, 5]]
        ])
      };
    case 'Y':
      return {
        letter: 'Y',
        ...strokesToGlyphSpec([
          [[1, 5], [3, 3], [5, 5]],
          [[3, 3], [3, 1]]
        ])
      };
    case 'Z':
      return {
        letter: 'Z',
        ...strokesToGlyphSpec([[[1, 5], [5, 5], [1, 1], [5, 1]]])
      };

    // Curved / parametric letters (B, C, D, G, J, O, P, Q, R, S, U)
    case 'O': {
      const n = Math.max(8, nArc);
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const theta = (i * 2 * Math.PI) / n;
        pts.push([roundNum(3 + a * Math.cos(theta), 3), roundNum(3 + b * Math.sin(theta), 3)]);
      }
      return {
        letter: 'O',
        ...strokesToGlyphSpec([pts], {
          kind: 'curved',
          parametricNote: `x = ${roundNum(a, 2)}\\cos\\theta,\\; y = ${roundNum(b, 2)}\\sin\\theta\\; (\\text{centred at }(3,3))`
        })
      };
    }
    case 'C':
      return {
        letter: 'C',
        ...strokesToGlyphSpec([sampleArcPoints(3.2, 3, a, b, 45, 315, nArc)], {
          kind: 'curved',
          parametricNote: 'C-arc sampled over θ ∈ [45°, 315°]'
        })
      };
    case 'D': {
      const arc = sampleArcPoints(2.8, 3, a, b, 90, -90, nArc);
      return {
        letter: 'D',
        ...strokesToGlyphSpec([[[1.5, 1], [1.5, 5], ...arc, [1.5, 1]]], {
          kind: 'curved',
          parametricNote: 'Vertical spine joined to semi-ellipse θ ∈ [-90°, 90°]'
        })
      };
    }
    case 'G': {
      const arc = sampleArcPoints(3.1, 3, a, b, 45, 335, nArc);
      const last = arc[arc.length - 1];
      return {
        letter: 'G',
        ...strokesToGlyphSpec([[...arc, [last[0], 3], [3.3, 3]]], {
          kind: 'curved',
          parametricNote: 'Open ellipse θ ∈ [45°, 335°] + horizontal inward serif'
        })
      };
    }
    case 'P': {
      const loop = sampleArcPoints(2.9, 4, 1.4, 1, 90, -90, Math.max(6, Math.round(nArc / 2)));
      return {
        letter: 'P',
        ...strokesToGlyphSpec([
          [[1.5, 1], [1.5, 5], ...loop, [1.5, 3]]
        ], {
          kind: 'curved',
          parametricNote: 'Stem + upper semi-elliptical lobe θ ∈ [-90°, 90°]'
        })
      };
    }
    case 'R': {
      const loop = sampleArcPoints(2.9, 4, 1.4, 1, 90, -90, Math.max(6, Math.round(nArc / 2)));
      return {
        letter: 'R',
        ...strokesToGlyphSpec(
          [
            [[1.5, 1], [1.5, 5], ...loop, [1.5, 3]],
            [[2.9, 3], [4.7, 1]]
          ],
          {
            kind: 'curved',
            parametricNote: 'Upper lobe arc + diagonal leg vector'
          }
        )
      };
    }
    case 'B': {
      const h = Math.max(6, Math.round(nArc / 2));
      const topLoop = sampleArcPoints(2.9, 4, 1.35, 1, 90, -90, h);
      const botLoop = sampleArcPoints(3.0, 2, 1.45, 1, 90, -90, h);
      return {
        letter: 'B',
        ...strokesToGlyphSpec(
          [
            [[1.5, 1], [1.5, 5], ...topLoop, [1.5, 3]],
            [[1.5, 3], ...botLoop, [1.5, 1]]
          ],
          {
            kind: 'curved',
            parametricNote: 'Spine + two stacked semi-elliptical lobes'
          }
        )
      };
    }
    case 'Q': {
      const n = Math.max(8, nArc);
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const theta = (i * 2 * Math.PI) / n;
        pts.push([roundNum(3 + a * Math.cos(theta), 3), roundNum(3 + b * Math.sin(theta), 3)]);
      }
      return {
        letter: 'Q',
        ...strokesToGlyphSpec([pts, [[3.4, 2.4], [5.1, 0.9]]], {
          kind: 'curved',
          parametricNote: 'Parametric ellipse + intersecting tail segment'
        })
      };
    }
    case 'S': {
      const h = Math.max(6, Math.round(nArc / 2));
      const top = sampleArcPoints(3.0, 4, 1.4, 1, 30, 270, h);
      const bot = sampleArcPoints(3.0, 2, 1.4, 1, 90, -150, h);
      return {
        letter: 'S',
        ...strokesToGlyphSpec([[...top, ...bot.slice(1)]], {
          kind: 'curved',
          parametricNote: 'Tangent dual-arc spline joined smoothly at (3, 3)'
        })
      };
    }
    case 'U': {
      const bot = sampleArcPoints(3.0, 2.4, 1.8, 1.4, 180, 360, nArc);
      return {
        letter: 'U',
        ...strokesToGlyphSpec([[[1.2, 5], ...bot, [4.8, 5]]], {
          kind: 'curved',
          parametricNote: 'Vertical stems connected via lower half-ellipse θ ∈ [180°, 360°]'
        })
      };
    }
    case 'J': {
      const hook = sampleArcPoints(2.9, 2.2, 1.4, 1.2, 0, -180, Math.max(6, Math.round(nArc / 2)));
      return {
        letter: 'J',
        ...strokesToGlyphSpec([[[4.3, 5], ...hook]], {
          kind: 'curved',
          parametricNote: 'Vertical stem terminating in lower semi-elliptical hook'
        })
      };
    }
    default:
      return buildLetterSpec('A', { curveSamples, ellipseA, ellipseB });
  }
}

/**
 * Returns bounding box and centroid of a 2 x n coordinate matrix.
 */
export function getMatrixBounds(matrix) {
  const xs = matrix?.[0] || [0];
  const ys = matrix?.[1] || [0];
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  return {
    minX,
    maxX,
    minY,
    maxY,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    width: maxX - minX,
    height: maxY - minY
  };
}

/**
 * Centres a letter matrix about the origin (default pivot (3,3) or geometric bbox centre).
 */
export function centreLetterMatrix(matrix, pivot = null) {
  if (!matrix || !matrix[0] || !matrix[0].length) return [[], []];
  const b = getMatrixBounds(matrix);
  const px = pivot ? pivot[0] : b.cx;
  const py = pivot ? pivot[1] : b.cy;
  return [
    matrix[0].map((x) => roundNum(x - px, 4)),
    matrix[1].map((y) => roundNum(y - py, 4))
  ];
}

export function translateMatrix(matrix, dx = 0, dy = 0) {
  return [
    matrix[0].map((x) => roundNum(x + dx, 4)),
    matrix[1].map((y) => roundNum(y + dy, 4))
  ];
}

export function apply2x2ToMatrix(M, matrix, pivot = null) {
  const [[a, b], [c, d]] = M;
  const px = pivot ? pivot[0] : 0;
  const py = pivot ? pivot[1] : 0;
  const outX = [];
  const outY = [];
  for (let i = 0; i < matrix[0].length; i++) {
    const ux = matrix[0][i] - px;
    const uy = matrix[1][i] - py;
    outX.push(roundNum(a * ux + b * uy + px, 4));
    outY.push(roundNum(c * ux + d * uy + py, 4));
  }
  return [outX, outY];
}

/**
 * Applies Original, Wide, Slanted, or Narrow style matrix around letter bottom-center pivot (3, 1).
 */
export function applyFontStylePreset(matrix, styleId = 'original') {
  const preset = FONT_STYLE_PRESETS.find((p) => p.id === styleId) || FONT_STYLE_PRESETS[0];
  const b = getMatrixBounds(matrix);
  return apply2x2ToMatrix(preset.matrix, matrix, [b.cx, b.minY]);
}

/**
 * Builds PDF Module 1 Step 4 closed 12-column Thick (Bold) Letter E matrix,
 * plus optional extra bold letters (E, L, H, F, T) using thickness t.
 */
export function buildThickLetterSpec({
  letter = 'E',
  height = 7,
  width = 5,
  thickness = 1,
  middleArm = 4
} = {}) {
  const H = Math.max(3.5, Math.min(10, Number(height) || 7));
  const W = Math.max(2.5, Math.min(9, Number(width) || 5));
  const t = Math.max(0.25, Math.min(Math.min(H / 3.2, W - 0.6), Number(thickness) || 1));
  const Lm = Math.max(t + 0.4, Math.min(W, Number(middleArm) || 4));
  const midLo = roundNum((H - t) / 2, 3);
  const midHi = roundNum((H + t) / 2, 3);
  const topIn = roundNum(H - t, 3);

  const ch = String(letter || 'E').toUpperCase();
  if (ch === 'L') {
    const pts = [[0, 0], [W, 0], [W, t], [t, t], [t, H], [0, H]];
    return {
      letter: 'L',
      matrix: [pts.map((p) => roundNum(p[0], 3)), pts.map((p) => roundNum(p[1], 3))],
      strokes: [[...pts.map((_, i) => i), 0]],
      closed: true
    };
  }
  if (ch === 'F') {
    const pts = [[0, 0], [t, 0], [t, midLo], [Lm, midLo], [Lm, midHi], [t, midHi], [t, topIn], [W, topIn], [W, H], [0, H]];
    return {
      letter: 'F',
      matrix: [pts.map((p) => roundNum(p[0], 3)), pts.map((p) => roundNum(p[1], 3))],
      strokes: [[...pts.map((_, i) => i), 0]],
      closed: true
    };
  }
  if (ch === 'T') {
    const xL = roundNum((W - t) / 2, 3);
    const xR = roundNum((W + t) / 2, 3);
    const pts = [[xL, 0], [xR, 0], [xR, topIn], [W, topIn], [W, H], [0, H], [0, topIn], [xL, topIn]];
    return {
      letter: 'T',
      matrix: [pts.map((p) => roundNum(p[0], 3)), pts.map((p) => roundNum(p[1], 3))],
      strokes: [[...pts.map((_, i) => i), 0]],
      closed: true
    };
  }

  // Exact PDF Page 3 E:
  // [[0, 5, 5, 1, 1, 4, 4, 1, 1, 5, 5, 0], [0, 0, 1, 1, 3, 3, 4, 4, 6, 6, 7, 7]]
  const xs = [0, W, W, t, t, Lm, Lm, t, t, W, W, 0].map((v) => roundNum(v, 3));
  const ys = [0, 0, t, t, midLo, midLo, midHi, midHi, topIn, topIn, H, H].map((v) => roundNum(v, 3));
  return {
    letter: 'E',
    matrix: [xs, ys],
    strokes: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0]],
    closed: true
  };
}

// 2x2 Transformation Builders (PDF Module 2)
export function getScaleMatrix2x2(sx = 1, sy = 1) {
  return [[roundNum(sx, 4), 0], [0, roundNum(sy, 4)]];
}

export function getRotationMatrix2x2(deg = 0) {
  const rad = ((Number(deg) || 0) * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [[roundNum(c, 4), roundNum(-s, 4)], [roundNum(s, 4), roundNum(c, 4)]];
}

export function getReflectionMatrix2x2(axis = 'none') {
  if (axis === 'x') return [[1, 0], [0, -1]];
  if (axis === 'y') return [[-1, 0], [0, 1]];
  if (axis === 'y=x') return [[0, 1], [1, 0]];
  return [[1, 0], [0, 1]];
}

export function getShearMatrix2x2(hx = 0, hy = 0) {
  return [[1, roundNum(hx, 4)], [roundNum(hy, 4), 1]];
}

export function multiply2x2Matrices(A, B) {
  return [
    [
      roundNum(A[0][0] * B[0][0] + A[0][1] * B[1][0], 4),
      roundNum(A[0][0] * B[0][1] + A[0][1] * B[1][1], 4)
    ],
    [
      roundNum(A[1][0] * B[0][0] + A[1][1] * B[1][0], 4),
      roundNum(A[1][0] * B[0][1] + A[1][1] * B[1][1], 4)
    ]
  ];
}

export function det2x2(M) {
  return roundNum(M[0][0] * M[1][1] - M[0][1] * M[1][0], 4);
}

/**
 * Checks if M is an orthogonal isometry (M^T M = I), meaning shape/congruence is preserved.
 */
export function isIsometry2x2(M, tol = 1e-3) {
  const a = M[0][0];
  const b = M[0][1];
  const c = M[1][0];
  const d = M[1][1];
  const d00 = a * a + c * c;
  const d11 = b * b + d * d;
  const d01 = a * b + c * d;
  return Math.abs(d00 - 1) <= tol && Math.abs(d11 - 1) <= tol && Math.abs(d01) <= tol;
}

/**
 * Compares matrix products M_A * M_B vs M_B * M_A for commutativity exploration.
 */
export function compareTransformOrder(M1, M2, tol = 1e-3) {
  const order21 = multiply2x2Matrices(M2, M1); // M1 applied first, then M2
  const order12 = multiply2x2Matrices(M1, M2); // M2 applied first, then M1
  const diffSq =
    (order21[0][0] - order12[0][0]) ** 2 +
    (order21[0][1] - order12[0][1]) ** 2 +
    (order21[1][0] - order12[1][0]) ** 2 +
    (order21[1][1] - order12[1][1]) ** 2;
  const frobeniusDiff = roundNum(Math.sqrt(diffSq), 4);
  const determinant = det2x2(order21);
  return {
    order21,
    order12,
    frobeniusDiff,
    isCommutative: frobeniusDiff <= tol,
    determinant,
    preservesArea: Math.abs(Math.abs(determinant) - 1) <= tol,
    preservesShape: isIsometry2x2(order21, tol)
  };
}

/**
 * Checks whether an origin-centred letter's point set matches its reflection
 * (verifying e.g. A, H, M, T, U, V, W, X, Y invariant under M_y).
 */
export function checkCentredReflectionSymmetry(letterId, axis = 'y', tol = 0.08) {
  if (axis === 'none') return true;
  const spec = buildLetterSpec(letterId);
  const centred = centreLetterMatrix(spec.matrix);
  const M = getReflectionMatrix2x2(axis);
  const reflected = apply2x2ToMatrix(M, centred);

  for (let i = 0; i < reflected[0].length; i++) {
    const rx = reflected[0][i];
    const ry = reflected[1][i];
    let foundMatch = false;
    for (let j = 0; j < centred[0].length; j++) {
      if (Math.hypot(rx - centred[0][j], ry - centred[1][j]) <= tol) {
        foundMatch = true;
        break;
      }
    }
    if (!foundMatch) return false;
  }
  return true;
}

/**
 * PDF Module 3 Step 1: Creates reflected letter-based logo datasets.
 * Combines the original centred letter with its reflected copy (horizontal, vertical, or quad)
 * separated by `distance` units.
 */
export function buildReflectedLogo({
  letterId = 'R',
  mirrorMode = 'horizontal',
  distance = 0.8,
  scale = 1.0,
  slant = 0
} = {}) {
  const spec = buildLetterSpec(letterId, { curveSamples: 18 });
  let base = centreLetterMatrix(spec.matrix);

  // Apply optional stylistic transform before mirroring
  if (scale !== 1 || slant !== 0) {
    const T = multiply2x2Matrices(getShearMatrix2x2(slant, 0), getScaleMatrix2x2(scale, scale));
    base = apply2x2ToMatrix(T, base);
  }

  const b = getMatrixBounds(base);
  const d = Number(distance) || 0;
  const copies = [];

  if (mirrorMode === 'vertical') {
    const offset = b.height / 2 + d / 2;
    const topMat = translateMatrix(base, 0, offset);
    const botMat = apply2x2ToMatrix(getReflectionMatrix2x2('x'), topMat);
    copies.push(
      { id: 'orig', label: 'Original L₁', matrix: topMat, strokes: spec.strokes, mirrorLabel: 'y = 0' },
      { id: 'refl-x', label: 'Reflected MₓL₁', matrix: botMat, strokes: spec.strokes, mirrorLabel: 'y = 0' }
    );
  } else if (mirrorMode === 'quad') {
    const offX = b.width / 2 + d / 2;
    const offY = b.height / 2 + d / 2;
    const q1 = translateMatrix(base, -offX, offY);
    const q2 = apply2x2ToMatrix(getReflectionMatrix2x2('y'), q1);
    const q3 = apply2x2ToMatrix(getReflectionMatrix2x2('x'), q1);
    const q4 = apply2x2ToMatrix([[-1, 0], [0, -1]], q1);
    copies.push(
      { id: 'q1', label: 'Original L₁', matrix: q1, strokes: spec.strokes },
      { id: 'q2', label: 'M_y L₁', matrix: q2, strokes: spec.strokes },
      { id: 'q3', label: 'M_x L₁', matrix: q3, strokes: spec.strokes },
      { id: 'q4', label: '-I L₁', matrix: q4, strokes: spec.strokes }
    );
  } else {
    // Default horizontal mirror (M_y across x = 0): Original on left, Reflected on right
    const offset = b.width / 2 + d / 2;
    const leftMat = translateMatrix(base, -offset, 0);
    const rightMat = apply2x2ToMatrix(getReflectionMatrix2x2('y'), leftMat);
    copies.push(
      { id: 'orig', label: 'Original L₁', matrix: leftMat, strokes: spec.strokes, mirrorLabel: 'x = 0' },
      { id: 'refl-y', label: 'Reflected M_y L₁', matrix: rightMat, strokes: spec.strokes, mirrorLabel: 'x = 0' }
    );
  }

  // Horizontally concatenate copies into unified M_logo
  const combinedX = copies.flatMap((c) => c.matrix[0]);
  const combinedY = copies.flatMap((c) => c.matrix[1]);
  const logoMatrix = [combinedX, combinedY];
  const bounds = getMatrixBounds(logoMatrix);

  return {
    letterId,
    mirrorMode,
    distance: d,
    copies,
    logoMatrix,
    totalColumns: combinedX.length,
    bounds
  };
}
