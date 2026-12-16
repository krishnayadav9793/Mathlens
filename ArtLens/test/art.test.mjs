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
  generateVectorAdditionCurve,
  translateShapeMatrix
} from '../math/shapeAddition.js';
import {
  getReflectionMatrix2D,
  multiply2x2Matrices,
  determinant2x2,
  generateRotationPattern,
  generateReflectionPattern,
  generateNestedScalingPattern
} from '../math/patternTransforms.js';
import {
  generateFractalTree,
  generateKochFractal,
  generateSierpinskiFractal,
  generatePythagorasTree
} from '../math/fractals.js';
import {
  applyCustomAffineTransform,
  getFractalBaseShape,
  runCustomFractalIterations,
  DEFAULT_FRACTAL_RULES
} from '../math/customShapeFractal.js';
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

  assert(ART_FEATURES.length === 9 && ART_VISIBLE_FEATURES.length === 9, 'Art 01 through Art 09 registered and visible');
  assert(ART_DOCUMENTATION['basic-shapes'] !== undefined, 'Art 01 documentation exists');
  assert(ART_DOCUMENTATION['shape-addition'] !== undefined, 'Art 02 documentation exists');
  assert(ART_DOCUMENTATION['pattern-transforms'] !== undefined, 'Art 03 documentation exists');
  assert(ART_DOCUMENTATION['fractal-tree'] !== undefined, 'Art 04 documentation exists');
  assert(ART_DOCUMENTATION['koch-snowflake'] !== undefined, 'Art 05 documentation exists');
  assert(ART_DOCUMENTATION['sierpinski-triangle'] !== undefined, 'Art 06 documentation exists');
  assert(ART_DOCUMENTATION['pythagoras-tree'] !== undefined, 'Art 07 documentation exists');
  assert(ART_DOCUMENTATION['custom-shape'] !== undefined, 'Art 08 documentation exists');
  assert(ART_DOCUMENTATION['custom-fractal'] !== undefined, 'Art 09 documentation exists');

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

  // Module 2 Step 3: Translation Matrix Addition (PDF Page 3-4)
  const transRes = translateShapeMatrix([[0, 0], [2, 0], [1, 2]], 3, 1);
  assert(
    transRes.translatedMatrix[0][0] === 3 &&
      transRes.translatedMatrix[0][1] === 5 &&
      transRes.translatedMatrix[0][2] === 4 &&
      transRes.translatedMatrix[1][2] === 3,
    'Module 2 Step 3 translation A + T matches PDF example [[3,5,4],[1,1,3]]'
  );

  // Module 4: Fractal Tree (PDF Pages 6-10)
  const tree1 = generateFractalTree({
    trunkLength: 4,
    leftAngleDeg: 30,
    rightAngleDeg: 30,
    leftScale: 0.5,
    rightScale: 0.5,
    iterations: 2,
    translateToOriginFirst: true
  });
  assert(
    Math.abs(tree1.level1Left.p1[0] - -1) < 1e-3 &&
      Math.abs(tree1.level1Left.p1[1] - 5.732) < 1e-2 &&
      Math.abs(tree1.level1Right.p1[0] - 1) < 1e-3 &&
      tree1.newSegmentsAtLastIter === 4 &&
      tree1.totalSegments === 7,
    'Fractal Tree Step 2-3 matches PDF A1=(-1, 5.732), A2=(1, 5.732) & 2^k growth'
  );

  // Disconnected branch check when skipping Operation 1
  const treeDisconnected = generateFractalTree({ iterations: 2, translateToOriginFirst: false });
  const lvl2Child = treeDisconnected.segments.find((s) => s.id === '0LL');
  assert(
    Math.hypot(lvl2Child.p0[0] - treeDisconnected.level1Left.p1[0], lvl2Child.p0[1] - treeDisconnected.level1Left.p1[1]) > 0.5,
    'Skipping translate-to-origin causes child branches to disconnect from parent tip'
  );

  // Module 5: Koch Curve & Snowflake (PDF Pages 10-13)
  const kochCurve1 = generateKochFractal({ mode: 'curve', iterations: 1 });
  assert(
    kochCurve1.segmentCount === 4 &&
      Math.abs(kochCurve1.segments[1][1][0] - 1.5) < 1e-3 &&
      Math.abs(kochCurve1.segments[1][1][1] - Math.sqrt(3) / 2) < 1e-3,
    'Koch Curve iteration 1 yields 4 segments peaking at (1.5, sqrt(3)/2)'
  );
  const kochSnow3 = generateKochFractal({ mode: 'snowflake', iterations: 3 });
  assert(kochSnow3.segmentCount === 3 * 64, 'Koch Snowflake iteration 3 yields 192 segments');

  // Module 6: Sierpinski Triangle (PDF Pages 13-16)
  const sierpIFS = generateSierpinskiFractal({ iterations: 3, scaleFactor: 0.5, constructionMode: 'ifs' });
  const sierpRem = generateSierpinskiFractal({ iterations: 3, constructionMode: 'removal' });
  assert(
    sierpIFS.triangleCount === 27 && sierpRem.triangleCount === 27 && sierpRem.removedCount === 13,
    'Sierpinski iteration 3 yields 27 triangles in both IFS and central removal modes'
  );

  // Module 7: Pythagoras Tree (PDF Pages 16-18)
  const pyth = generatePythagorasTree({ iterations: 1, angleDeg: 45, baseSize: 4 });
  const leftSq = pyth.squares.find((s) => s.id === '0L');
  assert(
    pyth.squareCount === 3 &&
      Math.abs(leftSq.vertices[2][0] - 0) < 1e-3 &&
      Math.abs(leftSq.vertices[2][1] - 8) < 1e-3 &&
      Math.abs(leftSq.vertices[3][0] - -2) < 1e-3 &&
      Math.abs(leftSq.vertices[3][1] - 6) < 1e-3,
    'Pythagoras Tree Step 4 left square A_L matches PDF [[0,2,0,-2],[4,6,8,6]]'
  );

  // Module 8 & 9: Custom Shape Shearing & Custom Fractal Builder
  const sheared = applyCustomAffineTransform([[0, 1]], { hx: 0.5, hy: 0 });
  assert(
    Math.abs(sheared.transformedPoints[0][0] - 0.5) < 1e-3 && sheared.transformedPoints[0][1] === 1,
    'Module 8 shearing H = [[1, 0.5],[0, 1]] maps (0, 1) -> (0.5, 1)'
  );
  const triBase = getFractalBaseShape('triangle');
  const retainRes = runCustomFractalIterations({
    basePoints: triBase.points,
    rules: DEFAULT_FRACTAL_RULES.slice(0, 2),
    iterations: 2,
    retainParent: true
  });
  const replaceRes = runCustomFractalIterations({
    basePoints: triBase.points,
    rules: DEFAULT_FRACTAL_RULES.slice(0, 2),
    iterations: 2,
    retainParent: false
  });
  assert(
    retainRes.totalShapeCount === 7 && replaceRes.totalShapeCount === 4,
    'Module 9 Retain (1+2+4=7) vs Replace (4) construction rules work accurately'
  );
}

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
