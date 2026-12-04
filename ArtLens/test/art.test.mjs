import {
  pointsToMatrix,
  formatCoordinateMatrixLatex,
  generatePolygonPoints,
  generateSpiralPoints,
  generatePetalPoints,
  generateConcentricCircles
} from '../math/shapes.js';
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

  assert(ART_FEATURES.length === 1 && ART_VISIBLE_FEATURES.length === 1, 'Art 01 registered and visible');
  assert(ART_DOCUMENTATION['basic-shapes'] !== undefined, 'Art 01 documentation exists');
}

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
