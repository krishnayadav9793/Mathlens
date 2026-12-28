import assert from 'node:assert/strict';
import {
  matrices,
  multiply2x2,
  determinant2x2,
  applyMatrix,
  checkCommutativity,
  concatenateGlyphs,
  pointsToMatrix
} from '../math/matrixOps.js';
import {
  ALL_LETTERS,
  ALL_DIGITS,
  getLetterGlyph,
  getDigitGlyph,
  getThickEGlyph
} from '../math/glyphLibrary.js';
import { SHAPE_IDS, getShapeGlyph } from '../math/shapeLibrary.js';
import {
  PRESET_BINARY_MATRICES,
  addGrids,
  hadamardGrids,
  unionGrids,
  subtractMasked,
  complementGrid
} from '../math/binaryGrid.js';
import {
  splitHorizontal,
  splitDiagonal,
  combineMasks,
  translateMaskGrid,
  gridsEqual,
  countActivePixels
} from '../math/partitioning.js';
import { computeWaveLayout } from '../math/waveLayout.js';
import { computeBettiNumbers } from '../math/topology.js';
import {
  generatePointCloudPreset,
  computeBeta0AtRadius,
  computeCloudBettiAtRadius
} from '../math/persistentHomology.js';
import { analyzeBinarySymmetry } from '../math/symmetry.js';
import { FAMOUS_LOGO_CATALOG, buildMercedesVectors } from '../math/famousLogos.js';

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`✓ ${name}`);
}

test('Exact PDF matrix for letter A', () => {
  const A = getLetterGlyph('A');
  assert.deepEqual(pointsToMatrix(A.points), [
    [1, 3, 5, 2, 4],
    [1, 5, 1, 3, 3]
  ]);
  assert.equal(A.edges.length, 3);
});

test('All 26 letters and 10 digits exist with valid edge indices', () => {
  for (const ch of ALL_LETTERS) {
    const g = getLetterGlyph(ch);
    assert.ok(g.points.length >= 2, `${ch} should have points`);
    for (const [a, b] of g.edges) {
      assert.ok(a >= 0 && a < g.points.length && b >= 0 && b < g.points.length, `${ch} edge valid`);
    }
  }
  for (const d of ALL_DIGITS) {
    const g = getDigitGlyph(d);
    assert.ok(g.points.length >= 3, `digit ${d} should have points`);
  }
  const N7 = getDigitGlyph('7');
  assert.deepEqual(pointsToMatrix(N7.points), [
    [1, 4, 1],
    [5, 5, 0]
  ]);
});

test('Exact PDF thick E matrix for t = 1', () => {
  const E = getThickEGlyph(1);
  assert.deepEqual(pointsToMatrix(E.points), [
    [0, 5, 5, 1, 1, 4, 4, 1, 1, 5, 5, 0],
    [0, 0, 1, 1, 3, 3, 4, 4, 6, 6, 7, 7]
  ]);
});

test('Shape library generates all 8 primitives', () => {
  for (const id of SHAPE_IDS) {
    const s = getShapeGlyph(id);
    assert.ok(s.points.length >= 3, `${id} should have >= 3 points`);
    assert.equal(s.edges.length, s.points.length, `${id} should be closed`);
  }
});

test('Non-commutativity of rotation and non-uniform scaling', () => {
  const A = getLetterGlyph('A');
  const R = matrices.rotate(45);
  const S = matrices.scale(2, 1);
  const res = checkCommutativity(R, S, A.points);
  assert.equal(res.isCommutative, false);
  assert.ok(res.maxDiff > 0.5);
  assert.ok(Math.abs(determinant2x2(multiply2x2(R, S)) - 2) < 1e-6);
});

test('Concatenation offsets edge indices properly', () => {
  const A = getLetterGlyph('A');
  const V = getLetterGlyph('V');
  const L = concatenateGlyphs([A, V]);
  assert.equal(L.points.length, A.points.length + V.points.length);
  assert.equal(L.edges.length, A.edges.length + V.edges.length);
  assert.equal(L.edges[3][0], A.points.length);
});

test('Binary matrix ops (addition, union, Hadamard, masked subtraction, complement)', () => {
  const A = [
    [1, 1],
    [1, 0]
  ];
  const H = [
    [0, 1],
    [1, 1]
  ];
  assert.deepEqual(addGrids(A, H), [
    [1, 2],
    [2, 1]
  ]);
  assert.deepEqual(unionGrids(A, H), [
    [1, 1],
    [1, 1]
  ]);
  assert.deepEqual(hadamardGrids(A, H), [
    [0, 1],
    [1, 0]
  ]);
  assert.deepEqual(subtractMasked(A, H), [
    [1, 0],
    [0, 0]
  ]);
  assert.deepEqual(complementGrid(A), [
    [0, 0],
    [0, 1]
  ]);
});

test('Partitioning conserves pixels & inverse translation recovers T exactly', () => {
  const T = PRESET_BINARY_MATRICES.T_6x5;
  const total = countActivePixels(T);

  const [t1, t2] = splitHorizontal(T, 2, 0.5);
  assert.equal(countActivePixels(t1) + countActivePixels(t2), total);
  assert.equal(gridsEqual(combineMasks([t1, t2]), T), true);

  const [d1, d2] = splitDiagonal(T, { slope: 1, intercept: 0 });
  assert.equal(countActivePixels(d1) + countActivePixels(d2), total);
  assert.equal(gridsEqual(combineMasks([d1, d2]), T), true);

  // Translate inside a padded matrix and recover via inverse
  const padded = Array.from({ length: 10 }, (_, r) =>
    Array.from({ length: 11 }, (_, c) => (r >= 2 && r < 8 && c >= 3 && c < 8 ? T[r - 2][c - 3] : 0))
  );
  const [p1, p2] = splitHorizontal(padded, 2, 0.5);
  const s1 = translateMaskGrid(p1, -2, 0);
  const s2 = translateMaskGrid(p2, 2, 0);
  assert.equal(s1.clipped, 0);
  assert.equal(s2.clipped, 0);
  const r1 = translateMaskGrid(s1.grid, 2, 0);
  const r2 = translateMaskGrid(s2.grid, -2, 0);
  assert.equal(gridsEqual(combineMasks([r1.grid, r2.grid]), padded), true);
});

test('WAVE layout computes exact y and tangent rotation angle', () => {
  const layout = computeWaveLayout('WAVE', { amplitude: 2, frequency: Math.PI / 2, phase: 0 });
  assert.equal(layout.length, 4);
  assert.ok(Math.abs(layout[0].y - 0) < 1e-6); // x=0 -> sin(0)=0
  assert.ok(Math.abs(layout[1].y - 2) < 1e-6); // x=1 -> 2*sin(pi/2)=2
  assert.ok(Math.abs(layout[1].slope - 0) < 1e-3); // peak slope = 0
  assert.ok(Math.abs(layout[1].angleDeg - 0) < 1e-2);
});

test('Betti numbers match PDF examples C(1,0), O(1,1), Heart(1,0), B-like(1,2), =(2,0)', () => {
  const C = computeBettiNumbers(PRESET_BINARY_MATRICES.C_5x5);
  assert.equal(C.beta0, 1);
  assert.equal(C.beta1, 0);
  assert.equal(C.euler, 1);

  const O = computeBettiNumbers(PRESET_BINARY_MATRICES.O_5x5);
  assert.equal(O.beta0, 1);
  assert.equal(O.beta1, 1);
  assert.equal(O.euler, 0);

  const H = computeBettiNumbers(PRESET_BINARY_MATRICES.HEART_6x7);
  assert.equal(H.beta0, 1);
  assert.equal(H.beta1, 0);

  const B = [
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1],
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1],
    [1, 1, 1, 1, 1]
  ];
  const Bstats = computeBettiNumbers(B);
  assert.equal(Bstats.beta0, 1);
  assert.equal(Bstats.beta1, 2);
  assert.equal(Bstats.euler, -1);

  const Eq = [
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [1, 1, 1, 1]
  ];
  const EqStats = computeBettiNumbers(Eq);
  assert.equal(EqStats.beta0, 2);
  assert.equal(EqStats.beta1, 0);
});

test('Persistent homology on 16-point circle tracks (16,0) -> (1,1) -> (1,0)', () => {
  const circle = generatePointCloudPreset('circle', { count: 16, radius: 2.5 });
  assert.equal(computeBeta0AtRadius(circle, 0.1), 16);

  const mid = computeCloudBettiAtRadius(circle, 0.8, { gridSize: 56, worldRadius: 4 });
  assert.equal(mid.beta0, 1);
  assert.equal(mid.beta1, 1);

  const large = computeCloudBettiAtRadius(circle, 3.0, { gridSize: 56, worldRadius: 4 });
  assert.equal(large.beta0, 1);
  assert.equal(large.beta1, 0);
});

test('Symmetry detector identifies O_5x5 as vertically, horizontally, and 4-fold symmetric', () => {
  const sym = analyzeBinarySymmetry(PRESET_BINARY_MATRICES.O_5x5);
  assert.equal(sym.vertical, 1);
  assert.equal(sym.horizontal, 1);
  assert.equal(sym.diagonal, 1);
  assert.equal(sym.rotational[4], 1);
  assert.equal(sym.detectedFold, 4);
});

test('Famous logo catalog contains all 10 brands and Mercedes builds 3 radial vectors', () => {
  assert.equal(FAMOUS_LOGO_CATALOG.length, 10);
  const vecs = buildMercedesVectors({ radius: 2, branches: 3 });
  assert.equal(vecs.length, 3);
  const rotTest = applyMatrix(matrices.rotate(120), [[vecs[0].x2, vecs[0].y2]]);
  assert.ok(Math.hypot(rotTest[0][0] - vecs[1].x2, rotTest[0][1] - vecs[1].y2) < 1e-6);
});

console.log(`\nAll ${passed} LogoLens math & topology tests passed.`);
