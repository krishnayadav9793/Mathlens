import {
  pointsToMatrix,
  formatCoordinateMatrixLatex,
  generatePolygonPoints,
  generateSpiralPoints,
  generatePetalPoints,
  generateConcentricCircles
} from '../math/shapes.js';
import {
  rasterizeShapeToGrid,
  addGridMatrices,
  matricesEqual,
  computeSuperposition,
  SUPERPOSITION_PRESETS,
  evaluateVectorAdditionAt,
  generateVectorAdditionCurve
} from '../math/shapeAddition.js';
import {
  getRotationMatrix2D,
  getReflectionMatrix2D,
  multiply2x2Matrices,
  determinant2x2,
  generateRotationPattern,
  generateReflectionPattern,
  generateNestedScalingPattern
} from '../math/patternTransforms.js';
import { ART_FEATURES, ART_VISIBLE_FEATURES } from '../registry.js';
import { ART_DOCUMENTATION } from '../documentation.js';

let passed = 0;
let failed = 0;

function assert(cond, msg) {
  if (cond) {
    passed++;
    console.log(`  ✓ ${msg}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${msg}`);
  }
}

console.log('ArtLens Verification Suite:');
{
  const ptMatrix = pointsToMatrix([[0, 0]]);
  assert(
    ptMatrix.length === 2 && ptMatrix[0].length === 1 && ptMatrix[0][0] === 0 && ptMatrix[1][0] === 0,
    'Single point (0, 0) yields 2 x 1 matrix [[0], [0]]'
  );

  const lineMatrix = pointsToMatrix([
    [0, 0],
    [1, 1]
  ]);
  assert(
    lineMatrix[0].length === 2 &&
      lineMatrix[0][0] === 0 &&
      lineMatrix[0][1] === 1 &&
      lineMatrix[1][0] === 0 &&
      lineMatrix[1][1] === 1,
    'Line (0,0)->(1,1) yields 2 x 2 matrix [[0, 1], [0, 1]]'
  );

  const pentagon = generatePolygonPoints({ centerX: 0, centerY: 0, numPoints: 5, radius: 3 });
  assert(pentagon.length === 5, 'generatePolygonPoints(5) creates 5 vertices');

  const star = generatePolygonPoints({ centerX: 0, centerY: 0, numPoints: 5, radius: 3, isStar: true });
  assert(star.length === 10, 'generatePolygonPoints(5, isStar: true) creates 10 alternating vertices');

  const spiral = generateSpiralPoints({ centerX: 0, centerY: 0, numPoints: 40, turns: 2.5, maxRadius: 4 });
  assert(spiral.length === 40 && spiral[0][0] === 0 && spiral[0][1] === 0, 'Spiral starts at center and generates N points');

  for (const p of [1, 3, 4, 5, 6, 8]) {
    const petalPts = generatePetalPoints({ centerX: 0, centerY: 0, numPoints: 48, petals: p, radius: 3.5 });
    assert(petalPts.length === 48, `Flower petal (${p} petals) generates 48 coordinate points`);
  }

  const { rings, allPoints } = generateConcentricCircles({
    centerX: 1,
    centerY: -1,
    numPointsPerRing: 24,
    ringCount: 3
  });
  assert(rings.length === 3 && rings[0].length === 24 && allPoints.length === 72, 'Concentric circles produce 3 rings of 24 points');

  const latex = formatCoordinateMatrixLatex([[0, 0]], 'A');
  assert(latex.includes('0') && latex.includes('\\mathbb{R}^{2 \\times 1}'), 'LaTeX matrix formats 2 x 1 vector');

  assert(ART_FEATURES.length === 3 && ART_VISIBLE_FEATURES.length === 3, 'Art 01, Art 02 & Art 03 registered and visible');
  assert(ART_DOCUMENTATION['basic-shapes'] !== undefined, 'Art 01 documentation exists');
  assert(ART_DOCUMENTATION['shape-addition'] !== undefined, 'Art 02 documentation exists');
  assert(ART_DOCUMENTATION['pattern-transforms'] !== undefined, 'Art 03 documentation exists');

  // Module 2: Superposition & Grid Matrix Addition
  const circleMat = rasterizeShapeToGrid({ type: 'circle', x: 0, y: 0, size: 3 }, 15);
  const triMat = rasterizeShapeToGrid({ type: 'triangle', x: 0, y: 0, size: 3.5, rotationDeg: 0 }, 15);
  assert(circleMat.length === 15 && circleMat[0].length === 15, 'Circle rasterizes to 15 x 15 grid matrix');
  assert(
    circleMat.flat().some((v) => v === 1) && triMat.flat().some((v) => v === 1),
    'Circle and Triangle matrices contain active pixel cells'
  );

  const sumAB = addGridMatrices([circleMat, triMat]);
  const sumBA = addGridMatrices([triMat, circleMat]);
  assert(matricesEqual(sumAB, sumBA), 'Matrix addition commutativity holds: A + B = B + A');

  const circleTriPreset = SUPERPOSITION_PRESETS.find((p) => p.id === 'circle-triangle');
  const superCT = computeSuperposition(circleTriPreset.shapes, 15);
  assert(superCT.commutativityVerified && superCT.overlapCellCount > 0, 'Circle + Triangle preset produces overlapping cells and verified commutativity');

  const flowerPreset = SUPERPOSITION_PRESETS.find((p) => p.id === 'flower-motif');
  const superFlower = computeSuperposition(flowerPreset.shapes, 15);
  assert(superFlower.layers.length === 7, 'Flower motif combines 1 center circle + 6 petals (7 shapes)');

  const fishPreset = SUPERPOSITION_PRESETS.find((p) => p.id === 'fish-motif');
  const superFish = computeSuperposition(fishPreset.shapes, 15);
  assert(superFish.layers.length === 3, 'Fish motif combines ellipse + triangle + small circle (3 shapes)');

  // Module 2 Step 2: Parametric Coordinate Vector Addition
  const evalAtZero = evaluateVectorAdditionAt({ t: 0, R: 2.6, r: 1.4, n: 5, a: 1, b: 1 });
  assert(
    Math.abs(evalAtZero.sum[0] - 4.0) < 1e-6 && Math.abs(evalAtZero.sum[1]) < 1e-6,
    'Vector addition at t = 0 equals [R + r, 0] = [4.0, 0]'
  );

  const weightedEval = evaluateVectorAdditionAt({ t: 0, R: 2, r: 1, n: 5, a: 1.5, b: -0.5 });
  assert(
    Math.abs(weightedEval.sum[0] - 2.5) < 1e-6 && Math.abs(weightedEval.sum[1]) < 1e-6,
    'Weighted linear combination a*r1(0) + b*r2(0) equals [1.5*2 + (-0.5)*1, 0] = [2.5, 0]'
  );

  const curveN5 = generateVectorAdditionCurve({ R: 2.6, r: 1.4, n: 5, a: 1, b: 1, numPoints: 360 });
  assert(
    curveN5.curvePoints.length === 361 && curveN5.circle1Points.length === 361 && curveN5.circle2Points.length === 121,
    'generateVectorAdditionCurve outputs resultant curve and reference circles'
  );

  // Module 3: Rotation, Reflection, and Nested Scaling Patterns
  const rotPattern = generateRotationPattern({ shapeType: 'ellipse', angleDeg: 30, count: 12 });
  assert(rotPattern.shapes.length === 12 && rotPattern.shapes[11].angleDeg === 330, 'Rotation 30 deg x 12 shapes produces 12 cumulative ellipses');

  const mx = getReflectionMatrix2D('x');
  const my = getReflectionMatrix2D('y');
  const mxSq = multiply2x2Matrices(mx, mx);
  assert(mxSq[0][0] === 1 && mxSq[1][1] === 1 && mxSq[0][1] === 0 && mxSq[1][0] === 0, 'Reflection involution holds: M_x^2 = I');

  const mTheta = getReflectionMatrix2D('line', 35);
  assert(Math.abs(determinant2x2(mTheta) - -1) < 1e-3, 'Reflection matrix M(theta) has determinant -1');

  const mymx = multiply2x2Matrices(my, mx);
  assert(mymx[0][0] === -1 && mymx[1][1] === -1, 'Successive perpendicular reflections equal -I (180 deg rotation)');

  const refPattern = generateReflectionPattern({ shapeType: 'petal', applySecondReflection: true });
  assert(refPattern.shapes.length === 4, 'Successive reflection across 2 axes yields 4 symmetric motifs');

  const nestedSquares = generateNestedScalingPattern({
    shapeType: 'square',
    sx: 0.77,
    sy: 0.77,
    angleDeg: 12,
    iterations: 12,
    combineRotation: true
  });
  assert(
    nestedSquares.shapes.length === 12 && Math.abs(determinant2x2(nestedSquares.stepTransform) - 0.77 * 0.77) < 1e-3,
    'Nested scaling [R(12°)S]^k generates 12 shapes with area scale s^2'
  );
}

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
