/**
 * ArtLens — LOGO Lens Extended Studio Engine (Modules 3 through 8)
 * Covers:
 * - Module 3: Reflected/Translated/Rotated Repetition, Drop/Perspective/3D Shadows, Monograms (C, Tilted E, Dual A+V)
 * - Module 4: Numbers 0-9 coordinate matrices (PDF N_7), 6->9 / 8->Infinity / 2->5 symmetry, 25 logo, F1/3M/7-Eleven
 * - Module 5: 8-Shape symbol library, Translation+Scaling series, Rotational symmetry emblems
 * - Module 6: Negative Space binary matrix subtraction (Thick A minus Heart vs Triangle)
 * - Module 7: Olympic 5-Ring translation + concatenation decoder
 * - Module 8: Multi-layer Custom Logo Design Studio
 */

import {
  roundNum,
  buildLetterSpec,
  buildThickLetterSpec,
  centreLetterMatrix,
  translateMatrix,
  apply2x2ToMatrix,
  getMatrixBounds,
  getScaleMatrix2x2,
  getRotationMatrix2x2,
  getReflectionMatrix2x2,
  getShearMatrix2x2,
  multiply2x2Matrices
} from './logoLens.js';

export const ALL_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export const SYMBOL_SHAPES = [
  { id: 'circle', label: 'Circle' },
  { id: 'ellipse', label: 'Ellipse' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'square', label: 'Square' },
  { id: 'hexagon', label: 'Hexagon' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'petal', label: 'Petal' },
  { id: 'star', label: 'Star' }
];

function ptsToSpec(id, strokesPts, kind = 'straight') {
  const xs = [];
  const ys = [];
  const strokes = [];
  for (const stroke of strokesPts) {
    const idx = [];
    for (const [x, y] of stroke) {
      idx.push(xs.length);
      xs.push(roundNum(x, 3));
      ys.push(roundNum(y, 3));
    }
    strokes.push(idx);
  }
  return { id, letter: id, kind, matrix: [xs, ys], strokes };
}

/**
 * Generates geometric 2 x n coordinate matrix for digits 0-9 on [1..4] x [0..5].
 * Notably:
 * - N_7 = [[1,4,1],[5,5,0]] (exact PDF Module 4 Step 1 matrix)
 * - Rotating N_6 by 180 deg around centre (2.5, 2.5) generates N_9
 * - Reflecting N_2 horizontally around x = 2.5 generates N_5
 */
export function buildNumberSpec(digit = '7', { samples8 = 16 } = {}) {
  const d = String(digit || '7');
  switch (d) {
    case '0':
      return ptsToSpec('0', [[[1, 0], [4, 0], [4, 5], [1, 5], [1, 0]]]);
    case '1':
      return ptsToSpec('1', [[[2.5, 0], [2.5, 5]]]);
    case '2':
      return ptsToSpec('2', [[[1, 5], [4, 5], [4, 2.5], [1, 2.5], [1, 0], [4, 0]]]);
    case '3':
      return ptsToSpec('3', [
        [[1, 5], [4, 5], [4, 0], [1, 0]],
        [[1, 2.5], [4, 2.5]]
      ]);
    case '4':
      return ptsToSpec('4', [
        [[1, 5], [1, 2.5], [4, 2.5]],
        [[4, 5], [4, 0]]
      ]);
    case '5':
      return ptsToSpec('5', [[[4, 5], [1, 5], [1, 2.5], [4, 2.5], [4, 0], [1, 0]]]);
    case '6':
      return ptsToSpec('6', [[[4, 5], [1, 5], [1, 0], [4, 0], [4, 2.5], [1, 2.5]]]);
    case '7':
      // Exact PDF Page 11 matrix: N7 = [[1, 4, 1], [5, 5, 0]]
      return {
        id: '7',
        letter: '7',
        kind: 'straight',
        matrix: [
          [1, 4, 1],
          [5, 5, 0]
        ],
        strokes: [[0, 1, 2]]
      };
    case '8': {
      // Smooth figure-8 dual circular loops centred at (2.5, 2.5) so R(90) + S_x produces infinity
      const n = Math.max(10, Math.round(samples8));
      const topLoop = [];
      const botLoop = [];
      for (let i = 0; i <= n; i++) {
        const th = (i * 2 * Math.PI) / n;
        topLoop.push([roundNum(2.5 + 1.25 * Math.cos(th), 3), roundNum(3.75 + 1.25 * Math.sin(th), 3)]);
        botLoop.push([roundNum(2.5 + 1.25 * Math.cos(th), 3), roundNum(1.25 + 1.25 * Math.sin(th), 3)]);
      }
      return ptsToSpec('8', [topLoop, botLoop], 'curved');
    }
    case '9':
      return ptsToSpec('9', [[[1, 0], [4, 0], [4, 5], [1, 5], [1, 2.5], [4, 2.5]]]);
    default:
      return buildNumberSpec('7');
  }
}

export function buildCharacterSpec(char = 'A', opts = {}) {
  const ch = String(char || 'A').toUpperCase();
  if (ALL_DIGITS.includes(ch)) return buildNumberSpec(ch, opts);
  return buildLetterSpec(ch, opts);
}

/**
 * Module 3 Step 1 & 2: Reflected & translated letter logo: A2 = M_axis * A + t * 1^T.
 */
export function buildReflectedTranslatedLogo({
  letterId = 'A',
  axis = 'y',
  tx = 0,
  ty = 0,
  usePdfCoords = true
} = {}) {
  const spec = buildLetterSpec(letterId);
  const baseMat = usePdfCoords ? spec.matrix : centreLetterMatrix(spec.matrix);
  const M = getReflectionMatrix2x2(axis);
  const reflectedOnly = apply2x2ToMatrix(M, baseMat);
  const translatedReflected = translateMatrix(reflectedOnly, tx, ty);
  const n = baseMat[0].length;
  const translationMatrix = [Array(n).fill(roundNum(tx, 2)), Array(n).fill(roundNum(ty, 2))];

  return {
    original: baseMat,
    reflectedOnly,
    transformed: translatedReflected,
    translationMatrix,
    strokes: spec.strokes,
    concatenated: [
      [...baseMat[0], ...translatedReflected[0]],
      [...baseMat[1], ...translatedReflected[1]]
    ]
  };
}

/**
 * Module 3 Step 3: Rotational repetition logos:
 * A_k = R(baseAngleDeg + 360*k/n) * (A_centred + [0, radialDistance]^T)
 */
export function buildRotationRepetitionLogo({
  letterId = 'A',
  copies = 4,
  angleDeg = 0,
  radialDistance = 2.6,
  invertAtOrigin = false
} = {}) {
  const spec = buildLetterSpec(letterId);
  const centred = centreLetterMatrix(spec.matrix);
  const kCount = Math.max(1, Math.min(12, Math.round(copies)));
  const items = [];

  for (let k = 0; k < kCount; k++) {
    const stepAngle = angleDeg + (k * 360) / kCount;
    const shifted = translateMatrix(centred, 0, radialDistance);
    const rotMat = getRotationMatrix2x2(invertAtOrigin ? stepAngle : stepAngle);
    const mat = apply2x2ToMatrix(rotMat, shifted);
    items.push({ k, angleDeg: roundNum(stepAngle, 1), matrix: mat, strokes: spec.strokes });
  }

  return {
    items,
    totalColumns: items.reduce((acc, it) => acc + it.matrix[0].length, 0)
  };
}

/**
 * Module 3 Step 4: Drop shadow, Perspective shadow (H*S*A + t1^T), and 3D extrusion (A + k*t1^T).
 */
export function buildShadowLogo({
  letterId = 'A',
  mode = 'drop',
  dx = 0.65,
  dy = -0.55,
  layers = 10,
  scaleX = 1.0,
  scaleY = 0.72,
  shearX = 0.55
} = {}) {
  const spec = buildLetterSpec(letterId);
  const base = centreLetterMatrix(spec.matrix);
  const b = getMatrixBounds(base);
  const shadowLayers = [];

  if (mode === 'perspective') {
    const T = multiply2x2Matrices(getShearMatrix2x2(shearX, 0), getScaleMatrix2x2(scaleX, scaleY));
    const warped = apply2x2ToMatrix(T, base, [0, b.minY]);
    shadowLayers.push({
      k: 1,
      opacity: 0.48,
      matrix: translateMatrix(warped, dx, dy),
      strokes: spec.strokes
    });
  } else if (mode === 'extrusion') {
    const count = Math.max(2, Math.min(20, Math.round(layers)));
    for (let k = count; k >= 1; k--) {
      const frac = k / count;
      shadowLayers.push({
        k,
        opacity: roundNum(0.22 + (1 - frac) * 0.45, 2),
        matrix: translateMatrix(base, dx * frac, dy * frac),
        strokes: spec.strokes
      });
    }
  } else {
    shadowLayers.push({
      k: 1,
      opacity: 0.45,
      matrix: translateMatrix(base, dx, dy),
      strokes: spec.strokes
    });
  }

  return {
    original: base,
    strokes: spec.strokes,
    shadowLayers
  };
}

/**
 * Module 3 Step 5 Activity 2: Chanel-inspired C logo via parametric arc theta in [start, end].
 */
export function buildChanelCLogo({
  radius = 2.0,
  samples = 16,
  openingHalfDeg = 45,
  separationTx = 1.8
} = {}) {
  const r = Math.max(0.8, Math.min(3.0, Number(radius) || 2.0));
  const n = Math.max(5, Math.min(36, Math.round(samples)));
  const startDeg = Math.max(10, Math.min(85, Number(openingHalfDeg) || 45));
  const endDeg = 360 - startDeg;

  const xs = [];
  const ys = [];
  for (let i = 0; i <= n; i++) {
    const deg = startDeg + ((endDeg - startDeg) * i) / n;
    const rad = (deg * Math.PI) / 180;
    xs.push(roundNum(r * Math.cos(rad), 3));
    ys.push(roundNum(r * Math.sin(rad), 3));
  }

  const C = [xs, ys];
  const halfShift = separationTx / 2;
  const C1 = translateMatrix(C, -halfShift, 0);
  const C2 = translateMatrix(apply2x2ToMatrix(getReflectionMatrix2x2('y'), C), halfShift, 0);
  const indices = Array.from({ length: xs.length }, (_, i) => i);

  return {
    C,
    C1,
    C2,
    strokes: [indices],
    concatenated: [
      [...C1[0], ...C2[0]],
      [...C1[1], ...C2[1]]
    ]
  };
}

/**
 * Module 3 Step 5 Activity 3: Tilted + Sheared + Reflected E logo:
 * E1 = R(theta) * H * E,  E2 = M_y * E1 + t * 1^T.
 */
export function buildTiltedReflectedELogo({
  angleDeg = 30,
  shearX = 0,
  tx = 3.2,
  ty = 0,
  aboutCenter = true
} = {}) {
  const spec = buildThickLetterSpec({ letter: 'E', height: 5, width: 3.6, thickness: 0.75, middleArm: 2.9 });
  const centred = centreLetterMatrix(spec.matrix);
  const base = aboutCenter ? centred : spec.matrix;
  const T = multiply2x2Matrices(getRotationMatrix2x2(angleDeg), getShearMatrix2x2(shearX, 0));
  const E1 = apply2x2ToMatrix(T, base);
  const E2 = translateMatrix(apply2x2ToMatrix(getReflectionMatrix2x2('y'), E1), tx, ty);

  return {
    E1,
    E2,
    strokes: spec.strokes,
    concatenated: [
      [...E1[0], ...E2[0]],
      [...E1[1], ...E2[1]]
    ]
  };
}

/**
 * Generic dual-glyph linear combination L = [G1' | G2'] used by:
 * - Module 3 Step 5 Activity 4 (A + V monogram)
 * - Module 4 Step 3 (2 + 5 anniversary logo)
 * - Module 4 Step 4 (F + 1 / 3M / 7-Eleven)
 */
export function buildDualGlyphLogo({
  char1 = 'A',
  char2 = 'V',
  s1 = 1.0,
  r1 = 0,
  hx1 = 0,
  tx1 = -1.2,
  ty1 = 0,
  s2 = 1.0,
  r2 = 0,
  hx2 = 0,
  tx2 = 1.2,
  ty2 = 0
} = {}) {
  const spec1 = buildCharacterSpec(char1);
  const spec2 = buildCharacterSpec(char2);

  const T1 = multiply2x2Matrices(getRotationMatrix2x2(r1), multiply2x2Matrices(getShearMatrix2x2(hx1, 0), getScaleMatrix2x2(s1, s1)));
  const T2 = multiply2x2Matrices(getRotationMatrix2x2(r2), multiply2x2Matrices(getShearMatrix2x2(hx2, 0), getScaleMatrix2x2(s2, s2)));

  const G1 = translateMatrix(apply2x2ToMatrix(T1, centreLetterMatrix(spec1.matrix)), tx1, ty1);
  const G2 = translateMatrix(apply2x2ToMatrix(T2, centreLetterMatrix(spec2.matrix)), tx2, ty2);

  const combined = [
    [...G1[0], ...G2[0]],
    [...G1[1], ...G2[1]]
  ];

  return {
    char1,
    char2,
    glyph1: { matrix: G1, strokes: spec1.strokes },
    glyph2: { matrix: G2, strokes: spec2.strokes },
    concatenated: combined,
    totalColumns: combined[0].length,
    bounds: getMatrixBounds(combined)
  };
}

/**
 * Module 5 Step 1: 8-Shape symbol library coordinate matrices centered at origin.
 */
export function buildSymbolShapeMatrix(shapeId = 'circle', { radius = 1, samples = 28 } = {}) {
  const r = Math.max(0.2, Number(radius) || 1);
  const xs = [];
  const ys = [];

  if (shapeId === 'ellipse') {
    for (let i = 0; i < samples; i++) {
      const th = (i * 2 * Math.PI) / samples;
      xs.push(roundNum(1.45 * r * Math.cos(th), 3));
      ys.push(roundNum(0.8 * r * Math.sin(th), 3));
    }
  } else if (shapeId === 'triangle') {
    for (let i = 0; i < 3; i++) {
      const th = Math.PI / 2 + (i * 2 * Math.PI) / 3;
      xs.push(roundNum(r * Math.cos(th), 3));
      ys.push(roundNum(r * Math.sin(th), 3));
    }
  } else if (shapeId === 'square') {
    for (let i = 0; i < 4; i++) {
      const th = Math.PI / 4 + (i * 2 * Math.PI) / 4;
      xs.push(roundNum(r * Math.cos(th), 3));
      ys.push(roundNum(r * Math.sin(th), 3));
    }
  } else if (shapeId === 'hexagon') {
    for (let i = 0; i < 6; i++) {
      const th = (i * 2 * Math.PI) / 6;
      xs.push(roundNum(r * Math.cos(th), 3));
      ys.push(roundNum(r * Math.sin(th), 3));
    }
  } else if (shapeId === 'diamond') {
    for (let i = 0; i < 4; i++) {
      const th = (i * 2 * Math.PI) / 4;
      xs.push(roundNum((i % 2 === 0 ? 0.78 : 1.15) * r * Math.cos(th), 3));
      ys.push(roundNum((i % 2 === 0 ? 0.78 : 1.15) * r * Math.sin(th), 3));
    }
  } else if (shapeId === 'petal') {
    // Pointed symmetric lens/petal along y-axis (shifted so bottom tip starts near origin when needed)
    const nHalf = Math.max(8, Math.round(samples / 2));
    for (let i = 0; i <= nHalf; i++) {
      const th = -Math.PI / 2 + (i * Math.PI) / nHalf;
      xs.push(roundNum(0.65 * r * Math.cos(th), 3));
      ys.push(roundNum(r * Math.sin(th), 3));
    }
    for (let i = nHalf - 1; i >= 1; i--) {
      const th = -Math.PI / 2 + (i * Math.PI) / nHalf;
      xs.push(roundNum(-0.65 * r * Math.cos(th), 3));
      ys.push(roundNum(r * Math.sin(th), 3));
    }
  } else if (shapeId === 'star') {
    for (let i = 0; i < 10; i++) {
      const th = Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : 0.44 * r;
      xs.push(roundNum(rad * Math.cos(th), 3));
      ys.push(roundNum(rad * Math.sin(th), 3));
    }
  } else {
    // Default Circle
    for (let i = 0; i < samples; i++) {
      const th = (i * 2 * Math.PI) / samples;
      xs.push(roundNum(r * Math.cos(th), 3));
      ys.push(roundNum(r * Math.sin(th), 3));
    }
  }

  return [xs, ys];
}

/**
 * Module 5 Step 2: Scaled & translated sequence A_k = S_k * A + t_k * 1^T (Circles, Bars, Peaks).
 */
export function buildSymbolSeriesLogo({
  shapeId = 'circle',
  copies = 3,
  scaleStep = 0.45,
  spacingX = 2.1
} = {}) {
  const base = buildSymbolShapeMatrix(shapeId, { radius: 0.7 });
  const kCount = Math.max(2, Math.min(6, Math.round(copies)));
  const items = [];
  const centerIdx = (kCount - 1) / 2;

  for (let k = 0; k < kCount; k++) {
    const s = roundNum(0.75 + k * scaleStep, 2);
    const scaled = apply2x2ToMatrix(getScaleMatrix2x2(s, s), base);
    const tx = roundNum((k - centerIdx) * spacingX, 2);
    items.push({ k, scale: s, tx, matrix: translateMatrix(scaled, tx, 0) });
  }
  return items;
}

/**
 * Module 5 Step 3: Rotational symmetry symbol logos (3=120°, 4=90°, 6=60°, etc.).
 */
export function buildRotationalSymbolLogo({
  shapeId = 'petal',
  copies = 4,
  radialOffset = 1.45,
  angleOffsetDeg = 0
} = {}) {
  const base = buildSymbolShapeMatrix(shapeId, { radius: 1.0 });
  const kCount = Math.max(2, Math.min(12, Math.round(copies)));
  const items = [];

  for (let k = 0; k < kCount; k++) {
    const deg = angleOffsetDeg + (k * 360) / kCount;
    const shifted = translateMatrix(base, 0, radialOffset);
    items.push({
      k,
      angleDeg: roundNum(deg, 1),
      matrix: apply2x2ToMatrix(getRotationMatrix2x2(deg), shifted)
    });
  }
  return items;
}

/**
 * Module 6 Step 1: Negative Space via Binary Matrices and Subtraction (M_result = M_A - M_hole).
 * Returns N x N binary matrices (outerA, mask, result) for thick letter A with Heart or Triangle opening.
 */
export function buildNegativeSpaceBinaryMatrices({
  size = 25,
  holeType = 'heart',
  holeScale = 1.0
} = {}) {
  const N = Math.max(15, Math.min(31, Math.round(size)));
  const outerA = Array.from({ length: N }, () => Array(N).fill(0));
  const mask = Array.from({ length: N }, () => Array(N).fill(0));
  const result = Array.from({ length: N }, () => Array(N).fill(0));
  const sc = Math.max(0.55, Math.min(1.45, Number(holeScale) || 1.0));

  for (let r = 0; r < N; r++) {
    // Normalize y in [1 (top), 0 (bottom)] and x in [-1, 1]
    const y = 1 - r / (N - 1);
    for (let c = 0; c < N; c++) {
      const x = (c / (N - 1)) * 2 - 1;

      // Solid outer silhouette of a thick geometric A
      const halfWidthAtY = 0.85 * (1 - 0.82 * y);
      const insideOuterA = y >= 0.06 && y <= 0.94 && Math.abs(x) <= halfWidthAtY;
      // Cut out lower legs archway below crossbar so A stands on two legs
      const lowerArch = y < 0.28 && Math.abs(x) < 0.28 * (1 - 0.5 * y);
      if (insideOuterA && !lowerArch) {
        outerA[r][c] = 1;
      }

      // Negative-space cutout inside upper/middle A counter
      let inHole = false;
      const hx = x / (0.28 * sc);
      const hy = (y - 0.56) / (0.24 * sc);

      if (holeType === 'triangle') {
        inHole = hy >= -0.8 && hy <= 0.95 && Math.abs(hx) <= 0.65 * (0.95 - hy);
      } else if (holeType === 'diamond') {
        inHole = Math.abs(hx) + Math.abs(hy) <= 0.85;
      } else {
        // Implicit heart curve: (x^2 + y^2 - 1)^3 - x^2 y^3 <= 0
        const px = hx * 1.15;
        const py = hy * 1.2 + 0.15;
        const eq = (px * px + py * py - 1) ** 3 - px * px * py ** 3;
        inHole = eq <= 0;
      }

      if (inHole && outerA[r][c] === 1) {
        mask[r][c] = 1;
      }

      result[r][c] = outerA[r][c] - mask[r][c];
    }
  }

  return { size: N, holeType, outerA, mask, result };
}

/**
 * Module 7 Step 1: Olympic Logo via 5 circle matrix translations and horizontal concatenation.
 */
export function buildOlympicRingsLogo({
  radius = 1.05,
  spacingX = 2.25,
  dropY = 1.08,
  samples = 36
} = {}) {
  const baseCircle = buildSymbolShapeMatrix('circle', { radius, samples });
  const specs = [
    { id: 'blue', label: 'C₁ (Blue)', color: '#0081C8', tx: -spacingX, ty: dropY * 0.5 },
    { id: 'black', label: 'C₂ (Black)', color: '#94A3B8', tx: 0, ty: dropY * 0.5 },
    { id: 'red', label: 'C₃ (Red)', color: '#EE334E', tx: spacingX, ty: dropY * 0.5 },
    { id: 'yellow', label: 'C₄ (Yellow)', color: '#FCB131', tx: -spacingX / 2, ty: -dropY * 0.5 },
    { id: 'green', label: 'C₅ (Green)', color: '#00A651', tx: spacingX / 2, ty: -dropY * 0.5 }
  ];

  const rings = specs.map((s) => ({
    ...s,
    matrix: translateMatrix(baseCircle, s.tx, s.ty)
  }));

  const concatenated = [
    rings.flatMap((r) => r.matrix[0]),
    rings.flatMap((r) => r.matrix[1])
  ];

  return {
    baseCircle,
    rings,
    concatenated,
    totalColumns: concatenated[0].length,
    bounds: getMatrixBounds(concatenated)
  };
}

/**
 * Module 8 Studio: Computes multi-layer custom logo matrices for arbitrary layers.
 */
export function buildCustomStudioLogo(layers = []) {
  const computed = [];
  for (const layer of layers) {
    if (!layer || !layer.visible) continue;
    let rawMat;
    let strokes;
    let closed = false;

    if (layer.kind === 'shape') {
      rawMat = buildSymbolShapeMatrix(layer.symbolId || 'circle', { radius: 1.6 });
      strokes = [[...Array(rawMat[0].length).keys(), 0]];
      closed = true;
    } else {
      const spec = buildCharacterSpec(layer.char || 'A');
      rawMat = centreLetterMatrix(spec.matrix);
      strokes = spec.strokes;
    }

    const M = multiply2x2Matrices(
      getRotationMatrix2x2(layer.rotDeg || 0),
      multiply2x2Matrices(
        getReflectionMatrix2x2(layer.reflect || 'none'),
        multiply2x2Matrices(
          getShearMatrix2x2(layer.shearX || 0, 0),
          getScaleMatrix2x2(layer.scale || 1, layer.scale || 1)
        )
      )
    );
    const transformed = translateMatrix(apply2x2ToMatrix(M, rawMat), layer.tx || 0, layer.ty || 0);
    computed.push({ ...layer, matrix: transformed, strokes, closed, transform2x2: M });
  }

  const combined = [
    computed.flatMap((c) => c.matrix[0]),
    computed.flatMap((c) => c.matrix[1])
  ];

  return {
    layers: computed,
    concatenated: combined,
    totalColumns: combined[0].length,
    bounds: combined[0].length ? getMatrixBounds(combined) : { minX: -4, maxX: 4, minY: -4, maxY: 4, width: 8, height: 8 }
  };
}
