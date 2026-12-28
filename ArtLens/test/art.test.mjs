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
  translateShapeMatrix,
  computeMatrixTranslation
} from '../math/shapeAddition.js';
import {
  getRotationMatrix2D,
  getReflectionMatrix2D,
  multiply2x2Matrices,
  determinant2x2,
  generateRotationPattern,
  generateReflectionPattern,
  generateNestedScalingPattern,
  computeSymmetricPatternBound
} from '../math/patternTransforms.js';
import {
  generateFractalTree as generateFractalsModuleTree,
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
import {
  createTrunkBranch,
  computeChildBranch,
  computeBranchWorkthrough,
  generateFractalTree,
  measureFractalBounds,
  computeFractalViewport,
  stabilizeFractalViewport,
  getFractalGridStep
} from '../math/fractalTree.js';
import { snapSliderValue, getReadableTextColor } from '../utils/colorContrast.js';
import { selectAdaptiveGridStep, computeSquareGridViewport, stabilizeSquareGridViewport, stabilizeSymmetricBound } from '../utils/gridViewport.js';
import { ART_CATEGORIES, ART_VISIBLE_CATEGORIES, ART_FEATURES, ART_VISIBLE_FEATURES } from '../registry.js';
import { ART_DOCUMENTATION } from '../documentation.js';
import {
  ALL_LETTERS,
  STRAIGHT_LETTERS,
  CURVED_LETTERS,
  buildLetterSpec,
  applyFontStylePreset,
  buildThickLetterSpec,
  getScaleMatrix2x2,
  getRotationMatrix2x2,
  getShearMatrix2x2,
  compareTransformOrder,
  checkCentredReflectionSymmetry,
  buildReflectedLogo,
  centreLetterMatrix,
  apply2x2ToMatrix,
  getReflectionMatrix2x2
} from '../math/logoLens.js';
import {
  ALL_DIGITS,
  SYMBOL_SHAPES,
  buildNumberSpec,
  buildReflectedTranslatedLogo,
  buildRotationRepetitionLogo,
  buildShadowLogo,
  buildChanelCLogo,
  buildTiltedReflectedELogo,
  buildDualGlyphLogo,
  buildSymbolShapeMatrix,
  buildSymbolSeriesLogo,
  buildRotationalSymbolLogo,
  buildNegativeSpaceBinaryMatrices,
  buildOlympicRingsLogo,
  buildCustomStudioLogo
} from '../math/logoLensStudio.js';
import {
  TREE_SHAPE_TYPES,
  DEFAULT_TRUNK_MATRIX,
  createBaseShapeMatrix,
  computeTreeCentres,
  translateShapeMatrix as translateTreeShapeMatrix,
  rotateMatrix2D,
  buildTrunkMatrix,
  concatenateMatrices,
  buildChristmasTree
} from '../math/christmasTree.js';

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

  assert(ART_FEATURES.length === 12 && ART_VISIBLE_FEATURES.length === 12, 'Art 01 through Art 12 registered and visible');
  assert(
    ART_CATEGORIES.length === 3 &&
      ART_VISIBLE_CATEGORIES.length === 3 &&
      ART_VISIBLE_CATEGORIES[2].id === 'art-logo-lens',
    'ArtLens registers 3 visible subheadings ending with LOGO Lens (art-logo-lens)'
  );
  assert(
    ART_FEATURES.every((f) => f.lens === 'art' && Boolean(f.labId) && Boolean(f.slug) && Boolean(f.summary) && !f.hidden),
    'All Art 01-12 modules declare lens: art, metadata, and remain visible'
  );
  assert(ART_DOCUMENTATION['basic-shapes'] !== undefined, 'Art 01 documentation exists');
  assert(ART_DOCUMENTATION['shape-addition'] !== undefined, 'Art 02 documentation exists');
  assert(ART_DOCUMENTATION['pattern-transforms'] !== undefined, 'Art 03 documentation exists');
  assert(ART_DOCUMENTATION['fractal-art'] !== undefined, 'Art 04 documentation exists');
  assert(ART_DOCUMENTATION['koch-snowflake'] !== undefined, 'Art 05 documentation exists');
  assert(ART_DOCUMENTATION['sierpinski-triangle'] !== undefined, 'Art 06 documentation exists');
  assert(ART_DOCUMENTATION['pythagoras-tree'] !== undefined, 'Art 07 documentation exists');
  assert(ART_DOCUMENTATION['custom-shape'] !== undefined, 'Art 08 documentation exists');
  assert(ART_DOCUMENTATION['custom-fractal'] !== undefined, 'Art 09 documentation exists');
  assert(ART_DOCUMENTATION['christmas-tree'] !== undefined, 'Art 10 documentation exists');
  assert(ART_DOCUMENTATION['logo-lens'] !== undefined, 'Art 11 (LOGO Lens I) documentation exists');
  assert(ART_DOCUMENTATION['logo-studio'] !== undefined, 'Art 12 (LOGO Lens II) documentation exists');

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
  const rot30 = getRotationMatrix2D(30);
  assert(
    Math.abs(rot30[0][0] - Math.sqrt(3) / 2) < 1e-3 && Math.abs(rot30[0][1] - -0.5) < 1e-3,
    'Rotation matrix R(30°) matches [[cos 30°, -sin 30°], [sin 30°, cos 30°]]'
  );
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

  // Module 2 Step 3: Matrix Translation A' = A + T
  const pdfTri = computeMatrixTranslation({
    points: [
      [0, 0],
      [2, 0],
      [1, 2]
    ],
    dx: 3,
    dy: 1
  });
  assert(
    pdfTri.translatedMatrix[0].join(',') === '3,5,4' && pdfTri.translatedMatrix[1].join(',') === '1,1,3',
    "Module 2 Step 3 PDF translation example A' = A + T = [[3,5,4],[1,1,3]]"
  );
  assert(
    pdfTri.translationMatrix[0].every((v) => v === 3) && pdfTri.translationMatrix[1].every((v) => v === 1),
    'Translation matrix T repeats t = [3, 1]^T across all N columns'
  );

  // Module 4: Recursive Fractal Tree
  const trunk = createTrunkBranch(4);
  assert(
    trunk.matrix[0][0] === 0 && trunk.matrix[0][1] === 0 && trunk.matrix[1][0] === 0 && trunk.matrix[1][1] === 4,
    'Module 4 Step 1 trunk matrix A = [[0,0],[0,4]]'
  );

  const walkthrough = computeBranchWorkthrough({ trunkLength: 4, angleDeg: 30, scaleFactor: 0.5, translateToOrigin: true });
  assert(
    walkthrough.branch1.matrix[0][0] === 0 &&
    Math.abs(walkthrough.branch1.matrix[0][1] - -1) < 1e-3 &&
    walkthrough.branch1.matrix[1][0] === 4 &&
    Math.abs(walkthrough.branch1.matrix[1][1] - 5.732) < 0.01,
    'Module 4 Step 2 Branch 1 matches PDF A1 = [[0, -1], [4, 5.732]]'
  );
  assert(
    walkthrough.branch2.matrix[0][0] === 0 &&
    Math.abs(walkthrough.branch2.matrix[0][1] - 1) < 1e-3 &&
    walkthrough.branch2.matrix[1][0] === 4 &&
    Math.abs(walkthrough.branch2.matrix[1][1] - 5.732) < 0.01,
    'Module 4 Step 2 Branch 2 matches PDF A2 = [[0, 1], [4, 5.732]]'
  );

  const disconnected = computeChildBranch({
    parentStart: [0, 4],
    parentEnd: [-1, 5.732],
    branchAngleDeg: 30,
    scaleFactor: 0.5,
    translateToOrigin: false
  });
  const distFromTip = Math.hypot(disconnected.start[0] - -1, disconnected.start[1] - 5.732);
  assert(
    distFromTip > 0.5,
    'Module 4 Step 3 disabling origin translation disconnects level 2 branch from parent tip'
  );

  const tree7 = generateFractalTree({
    trunkLength: 4,
    iterations: 7,
    leftAngleDeg: 30,
    rightAngleDeg: -30,
    leftScale: 0.5,
    rightScale: 0.5
  });
  assert(
    tree7.newSegmentsLastLevel === 128 && tree7.totalSegments === 255,
    'Fractal tree depth 7 yields 128 new leaves and 255 total segments (2^8 - 1)'
  );

  const asymTree = generateFractalTree({
    trunkLength: 4,
    iterations: 2,
    leftAngleDeg: 40,
    rightAngleDeg: -15,
    leftScale: 0.7,
    rightScale: 0.45
  });
  assert(
    Math.abs(asymTree.segments[1].end[0] + asymTree.segments[2].end[0]) > 0.2,
    'Asymmetric left/right parameters produce non-mirrored branches'
  );

  const squareOutline = rasterizeShapeToGrid({ type: 'square', x: 0, y: 0, size: 2.1, filled: false }, 15);
  assert(
    squareOutline[7][7] === 0 && squareOutline.flat().filter(Boolean).length === 16,
    'Outline-only Square renders crisp hollow 16-cell border on 15x15 grid'
  );
  for (const st of ['circle', 'triangle', 'square', 'ellipse', 'petal', 'polygon']) {
    const outMat = rasterizeShapeToGrid({ type: st, x: 0, y: 0, size: 2.1, filled: false }, 15);
    assert(outMat[7][7] === 0, `Outline-only ${st} leaves center cell (7,7) hollow`);
  }

  // Slider Precision & Contrast Helpers
  assert(snapSliderValue(0.7700000001, 0.3, 0.98, 0.01) === 0.77, 'snapSliderValue avoids float artifacts');
  assert(snapSliderValue(15, 0, 10, 1) === 10 && snapSliderValue(-5, 0, 10, 1) === 0, 'snapSliderValue clamps to [min, max]');
  assert(getReadableTextColor('#F59E0B') === '#0B0D12' && getReadableTextColor('#1D4ED8') === '#FFFFFF', 'getReadableTextColor guarantees AA contrast on amber & dark blue');

  // Module 3 Dynamic Grid Fitting & Margin Containment
  const extremeRot = generateRotationPattern({
    shapeType: 'ellipse',
    angleDeg: 15,
    count: 24,
    size: 4.8,
    aspectRatio: 0.45,
    offsetX: 3,
    offsetY: 3
  });
  const rotBound = computeSymmetricPatternBound(extremeRot.shapes, { minBound: 3.6, marginRatio: 0.14 });
  const rotContained = extremeRot.shapes.every((sh) =>
    sh.points.every(([x, y]) => Math.abs(x) < rotBound && Math.abs(y) < rotBound)
  );
  assert(rotBound > 5.5 && rotContained, 'Module 3 extreme rotated ellipses fit strictly inside symmetric bound');

  const extremeRef = generateReflectionPattern({
    shapeType: 'petal',
    applySecondReflection: true,
    doodleRotations: 6,
    doodleAngleDeg: 30,
    size: 3.5,
    offsetX: 2.5,
    offsetY: 2.5
  });
  const refBound = computeSymmetricPatternBound(extremeRef.shapes, { minBound: 3.6, marginRatio: 0.14 });
  const refContained = extremeRef.shapes.every(
    (sh) =>
      sh.points.every(([x, y]) => Math.abs(x) < refBound && Math.abs(y) < refBound) &&
      (sh.accents || []).every((seg) => seg.every(([x, y]) => Math.abs(x) < refBound && Math.abs(y) < refBound))
  );
  assert(refBound > 5.5 && refContained, 'Module 3 reflected petal doodle + accents fit strictly inside symmetric bound');

  const growingNested = generateNestedScalingPattern({
    shapeType: 'star',
    sx: 1.08,
    sy: 1.08,
    angleDeg: 18,
    iterations: 16,
    combineRotation: true,
    size: 4.6
  });
  const scaleBound = computeSymmetricPatternBound(growingNested.shapes, { minBound: 3.6, marginRatio: 0.14 });
  const scaleContained = growingNested.shapes.every((sh) =>
    sh.points.every(([x, y]) => Math.abs(x) < scaleBound && Math.abs(y) < scaleBound)
  );
  assert(scaleBound > 10 && scaleContained, 'Module 3 outward-growing nested spiral fits strictly inside symmetric bound');

  // Module 4: Dynamic 1:1 Fractal Viewport Containment + Counts (0..8)
  for (let iter = 0; iter <= 8; iter++) {
    const t = generateFractalTree({
      trunkLength: 5,
      iterations: iter,
      leftAngleDeg: 27,
      rightAngleDeg: -27,
      leftScale: 0.98,
      rightScale: 0.98
    });
    assert(
      t.totalSegments === 2 ** (iter + 1) - 1 && t.newSegmentsLastLevel === 2 ** iter,
      `Module 4 iter=${iter} yields ${2 ** (iter + 1) - 1} segments and ${2 ** iter} new leaves`
    );
  }

  const shotTree = generateFractalTree({
    trunkLength: 5,
    iterations: 6,
    leftAngleDeg: 27,
    rightAngleDeg: -27,
    leftScale: 0.98,
    rightScale: 0.98
  });
  const shotViewport = computeFractalViewport({ trunkLength: 5, segments: shotTree.segments });
  const shotFits = shotTree.segments.every(
    (s) =>
      s.start[0] >= shotViewport.minX &&
      s.start[0] <= shotViewport.maxX &&
      s.end[0] >= shotViewport.minX &&
      s.end[0] <= shotViewport.maxX &&
      s.start[1] >= shotViewport.minY &&
      s.start[1] <= shotViewport.maxY &&
      s.end[1] >= shotViewport.minY &&
      s.end[1] <= shotViewport.maxY
  );
  assert(
    shotViewport.maxX - shotViewport.minX === shotViewport.span &&
    shotViewport.maxY - shotViewport.minY === shotViewport.span &&
    shotTree.totalSegments === 127 &&
    shotTree.newSegmentsLastLevel === 64 &&
    shotFits,
    'Module 4 screenshot config (L=5, ±27°, s=0.98, iter=6) fits completely in 1:1 viewport'
  );

  const extremeWideTree = generateFractalTree({
    trunkLength: 5,
    iterations: 8,
    leftAngleDeg: 75,
    rightAngleDeg: -75,
    leftScale: 0.98,
    rightScale: 0.98
  });
  const extremeViewport = computeFractalViewport({ trunkLength: 5, segments: extremeWideTree.segments });
  const extremeFits = extremeWideTree.segments.every(
    (s) =>
      s.start[0] >= extremeViewport.minX &&
      s.start[0] <= extremeViewport.maxX &&
      s.end[0] >= extremeViewport.minX &&
      s.end[0] <= extremeViewport.maxX &&
      s.start[1] >= extremeViewport.minY &&
      s.start[1] <= extremeViewport.maxY &&
      s.end[1] >= extremeViewport.minY &&
      s.end[1] <= extremeViewport.maxY
  );
  assert(
    extremeWideTree.totalSegments === 511 &&
    extremeWideTree.newSegmentsLastLevel === 256 &&
    extremeFits,
    'Module 4 extreme depth=8 wide tree (L=5, ±75°, s=0.98) fits completely in 1:1 viewport'
  );

  // Module 4 Adaptive 1-2-5 Grid Intervals, Hysteresis Stability & Stress Configurations
  assert(
    getFractalGridStep(10) === 1 &&
    getFractalGridStep(20) === 2 &&
    getFractalGridStep(50) === 5 &&
    getFractalGridStep(100) === 10 &&
    getFractalGridStep(200) === 20 &&
    getFractalGridStep(500) === 50 &&
    getFractalGridStep(1000) === 100,
    'Module 4 adaptive 1-2-5 grid step intervals match 1, 2, 5, 10, 20, 50, 100 brackets'
  );

  // Verify hysteresis stays completely fixed across all 4 core presets fitting span=16
  const baseVp = computeFractalViewport({
    trunkLength: 4,
    segments: generateFractalTree({ trunkLength: 4, iterations: 6, leftAngleDeg: 30, rightAngleDeg: -30, leftScale: 0.5, rightScale: 0.5 }).segments
  });
  const lushBounds = measureFractalBounds({
    trunkLength: 3.6,
    segments: generateFractalTree({ trunkLength: 3.6, iterations: 7, leftAngleDeg: 25, rightAngleDeg: -25, leftScale: 0.7, rightScale: 0.7 }).segments
  });
  assert(
    stabilizeFractalViewport(baseVp, { trunkLength: 3.6, bounds: lushBounds }) === baseVp,
    'Module 4 grid remains completely fixed between PDF Classic and Lush Canopy presets'
  );
  // Verify stabilizeFractalViewport is idempotent across stress configs
  const stressConfigs = [
    { name: 'minL', L: 1.5, it: 6, la: 30, ra: -30, ls: 0.5, rs: 0.5, orig: true },
    { name: 'maxL', L: 5, it: 6, la: 30, ra: -30, ls: 0.5, rs: 0.5, orig: true },
    { name: 'scale1', L: 5, it: 6, la: 30, ra: -30, ls: 1.0, rs: 1.0, orig: true },
    { name: 'asymLeft', L: 5, it: 8, la: 72, ra: -10, ls: 0.95, rs: 0.35, orig: true },
    { name: 'asymRight', L: 5, it: 8, la: 5, ra: -75, ls: 0.35, rs: 0.95, orig: true },
    { name: 'noOriginStep3', L: 5, it: 3, la: 45, ra: -45, ls: 0.9, rs: 0.9, orig: false },
    { name: 'noOrigin8', L: 5, it: 8, la: 45, ra: -45, ls: 0.98, rs: 0.98, orig: false }
  ];
  for (const cfg of stressConfigs) {
    const tr = generateFractalTree({
      trunkLength: cfg.L,
      iterations: cfg.it,
      leftAngleDeg: cfg.la,
      rightAngleDeg: cfg.ra,
      leftScale: cfg.ls,
      rightScale: cfg.rs,
      translateToOrigin: cfg.orig
    });
    const b = measureFractalBounds({ trunkLength: cfg.L, segments: tr.segments });
    const vp = stabilizeFractalViewport(baseVp, { trunkLength: cfg.L, bounds: b });
    const idem = stabilizeFractalViewport(vp, { trunkLength: cfg.L, bounds: b });
    const fitsAll = tr.segments.every(
      (s) =>
        s.start[0] >= vp.minX &&
        s.start[0] <= vp.maxX &&
        s.end[0] >= vp.minX &&
        s.end[0] <= vp.maxX &&
        s.start[1] >= vp.minY &&
        s.start[1] <= vp.maxY &&
        s.end[1] >= vp.minY &&
        s.end[1] <= vp.maxY
    );
    assert(
      fitsAll && vp === idem && vp.xTicks.length <= 13 && vp.yTicks.length <= 13,
      `Module 4 stress config "${cfg.name}" fits cleanly, is idempotent, and avoids crowded ticks`
    );
  }

  // Module 1, 2, 3, 4 Mathematical Precision & Documentation Cross-Checks
  const maxRings = generateConcentricCircles({
    centerX: 0,
    centerY: 0,
    numPointsPerRing: 24,
    ringCount: 5,
    innerRadius: 1.0,
    stepRadius: 1.4
  });
  const maxRingRadius = Math.max(...maxRings.rings[4].map(([x, y]) => Math.hypot(x, y)));
  assert(
    maxRings.rings.length === 5 && Math.abs(maxRingRadius - 6.6) < 0.05,
    'Module 1 concentric circles 5 rings (Δr=1.4) reach radius 6.6 correctly'
  );

  const spiralPts = generateSpiralPoints({ centerX: 0, centerY: 0, numPoints: 25, turns: 2, maxRadius: 4 });
  const midRadius = Math.hypot(spiralPts[12][0], spiralPts[12][1]);
  assert(Math.abs(midRadius - 2.0) < 0.05, 'Module 1 Archimedean spiral scales radius linearly with angle');

  const houseShift = computeMatrixTranslation({
    points: [
      [-1, 0],
      [1, 0],
      [1, 1.5],
      [0, 2.5],
      [-1, 1.5]
    ],
    dx: 4.5,
    dy: 4.5
  });
  const allShiftedExact = houseShift.originalPoints.every(
    ([ox, oy], i) =>
      Math.abs(houseShift.translatedPoints[i][0] - (ox + 4.5)) < 1e-6 &&
      Math.abs(houseShift.translatedPoints[i][1] - (oy + 4.5)) < 1e-6
  );
  assert(allShiftedExact, 'Module 2 Step 3 rigid translation shifts every House Motif vertex equally');

  const sq3 = generateNestedScalingPattern({
    shapeType: 'square',
    sx: 0.77,
    sy: 0.77,
    angleDeg: 12,
    iterations: 2,
    combineRotation: true,
    size: 4.6
  });
  assert(
    Math.abs(sq3.shapes[0].points[0][0] - 3.253) < 0.01 &&
    Math.abs(sq3.shapes[1].points[0][0] - 1.929) < 0.01 &&
    Math.abs(sq3.shapes[1].points[0][1] - 2.971) < 0.01,
    'Module 3 Step 3 square vertex [3.253, 3.253] transforms to [1.929, 2.971] at k=1'
  );

  assert(
    Math.abs(walkthrough.branch11.scaledPts[1][0] - -0.5) < 0.01 &&
    Math.abs(walkthrough.branch11.scaledPts[1][1] - 0.866) < 0.01 &&
    Math.abs(walkthrough.branch11.start[0] - walkthrough.branch1.end[0]) < 1e-6 &&
    Math.abs(walkthrough.branch11.start[1] - walkthrough.branch1.end[1]) < 1e-6,
    'Module 4 Step 3 SB1 = [[0, -0.5], [0, 0.866]] and A11 connects cleanly at A1 tip'
  );

  for (const key of ['basic-shapes', 'shape-addition', 'pattern-transforms', 'fractal-art']) {
    const doc = ART_DOCUMENTATION[key];
    assert(
      Boolean(doc?.title) &&
      Boolean(doc?.whatIsThis) &&
      Boolean(doc?.whyNeedIt) &&
      Array.isArray(doc?.subsections) &&
      doc.subsections.length >= 3 &&
      Array.isArray(doc?.howItWorks) &&
      doc.howItWorks.length >= 3 &&
      Array.isArray(doc?.symbols) &&
      doc.symbols.length >= 4 &&
      Boolean(doc?.workedExample?.calculation) &&
      Array.isArray(doc?.observations) &&
      doc.observations.length >= 3 &&
      Array.isArray(doc?.applications) &&
      doc.applications.length >= 3 &&
      Array.isArray(doc?.keyTakeaways) &&
      doc.keyTakeaways.length >= 3,
      `Documentation completeness verified for ${key}`
    );
  }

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
  const tree1 = generateFractalsModuleTree({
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
  const treeDisconnected = generateFractalsModuleTree({ iterations: 2, translateToOriginFirst: false });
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

  // Module 9: 4-rule support for Copy Count slider (k = 1..4)
  assert(
    DEFAULT_FRACTAL_RULES.length >= 4,
    'Module 9 DEFAULT_FRACTAL_RULES supports all 4 copies (k = 1..4)'
  );
  const quadRes = runCustomFractalIterations({
    basePoints: triBase.points,
    rules: DEFAULT_FRACTAL_RULES.slice(0, 4),
    iterations: 2,
    retainParent: false
  });
  assert(
    quadRes.latestShapeCount === 16,
    'Module 9 k=4 copy rules generate 4^2 = 16 copies at iteration 2'
  );

  // Adaptive 1-2-5 grid viewport & overflow fitting across Modules 5-9
  assert(
    selectAdaptiveGridStep(3.8) === 0.5 &&
    selectAdaptiveGridStep(12) === 2 &&
    selectAdaptiveGridStep(40) === 5 &&
    selectAdaptiveGridStep(140) === 20,
    'Adaptive 1-2-5 grid step selects clean intervals (0.5, 2, 5, 20)'
  );
  const pythViewport = computeSquareGridViewport(
    generatePythagorasTree({ iterations: 5, angleDeg: 35, baseSize: 4 }).bounds,
    { minSpan: 8, marginRatio: 0.14 }
  );
  assert(
    pythViewport.xTicks.length >= 4 &&
    pythViewport.yTicks.length >= 4 &&
    pythViewport.maxY - pythViewport.minY === pythViewport.maxX - pythViewport.minX,
    'Module 7 Pythagoras Tree adaptive viewport maintains 1:1 square aspect ratio with clean ticks'
  );

  const m8Transform = applyCustomAffineTransform([[-1.5, -1.5], [1.5, 2.3]], {
    sx: 1.8,
    sy: 1.8,
    tx: 3.5,
    ty: 3.5
  });
  const m8MaxX = Math.max(...m8Transform.transformedPoints.map((p) => p[0]));
  const m8Viewport = computeSquareGridViewport(
    { minX: -5, maxX: Math.max(5, m8MaxX), minY: -5, maxY: 8 },
    { minSpan: 10.8, marginRatio: 0.08, centerOrigin: true }
  );
  assert(
    m8Viewport.maxX >= m8MaxX && m8Viewport.maxY >= 8,
    'Module 8 auto-expanding grid contains extreme scaled + translated shape without clipping'
  );

  // Rich documentation completeness & clean math formatting across Art 01 - Art 09
  const stripInlineMath = (s) => (typeof s === 'string' ? s.replace(/\$[^$]+\$/g, '') : '');
  for (const modId of Object.keys(ART_DOCUMENTATION)) {
    const d = ART_DOCUMENTATION[modId];
    const hasRichSections = Boolean(
      d &&
      Array.isArray(d.subsections) &&
      d.subsections.length >= 2 &&
      d.workedExample &&
      Array.isArray(d.observations) &&
      d.observations.length >= 2 &&
      Array.isArray(d.applications) &&
      d.applications.length >= 2
    );
    const proseTexts = [
      d.oneLiner,
      d.whatIsThis,
      d.whyNeedIt,
      ...(d.subsections || []).map((s) => s.content),
      ...(d.howItWorks || []).map((h) => `${h.title} ${h.description}`),
      ...(d.symbols || []).map((sym) => sym.meaning),
      ...(d.observations || []),
      ...(d.applications || []).map((a) => a.desc),
      ...(d.keyTakeaways || []),
      d.workedExample?.input,
      d.workedExample?.calculation,
      d.workedExample?.output
    ];
    const noRawCaretOutsideMath = proseTexts.every((t) => !stripInlineMath(t).includes('^'));
    const plainHeaders = [
      d.title,
      d.oneLiner,
      d.workedExample?.title,
      ...(d.subsections || []).map((s) => s.title),
      ...(d.symbols || []).map((sym) => sym.name),
      ...(d.applications || []).map((a) => a.name)
    ];
    const noDollarInHeaders = plainHeaders.every((h) => typeof h !== 'string' || !h.includes('$'));
    assert(
      hasRichSections && noRawCaretOutsideMath && noDollarInHeaders,
      `Documentation complete with clean headings and zero raw carets for ${modId}`
    );
  }

  // Stabilized square & symmetric grid hysteresis checks
  const kCurve0 = generateKochFractal({ mode: 'curve', iterations: 0 });
  const kCurve4 = generateKochFractal({ mode: 'curve', iterations: 4 });
  const kvp0 = stabilizeSquareGridViewport(null, kCurve0.bounds, { minSpan: 3.8, marginRatio: 0.14, resetKey: 'curve' });
  const kvp4 = stabilizeSquareGridViewport(kvp0, kCurve4.bounds, { minSpan: 3.8, marginRatio: 0.14, resetKey: 'curve' });
  assert(
    kvp0 === kvp4 && kvp0.minX % kvp0.step === 0 && kvp0.minY % kvp0.step === 0,
    'Module 5 symmetric square grid stays 100% locked across iterations and aligns cleanly to cell steps'
  );
  assert(
    stabilizeSymmetricBound(6, 5.1, 4.5) === 6 && stabilizeSymmetricBound(6, 5.9, 4.5) > 6,
    'stabilizeSymmetricBound holds steady during minor drag changes and expands smoothly near bounds'
  );

  // Module 10: Creating a Christmas Tree Using Linear Algebra
  const baseCircleA = createBaseShapeMatrix({ shapeType: 'circle', radius: 1, circleSamples: 32, rotationDeg: 0 });
  assert(
    baseCircleA.length === 2 &&
      baseCircleA[0].length === 32 &&
      Math.abs(baseCircleA[0][0] - 1) < 1e-6 &&
      Math.abs(baseCircleA[1][0]) < 1e-6,
    'Christmas Tree Step 1: Unit circle matrix A is 2 x 32 with p1 = (1, 0)'
  );

  const hexA = createBaseShapeMatrix({ shapeType: 'hexagon', radius: 1 });
  const triA = createBaseShapeMatrix({ shapeType: 'triangle', radius: 1 });
  const sqA = createBaseShapeMatrix({ shapeType: 'square', radius: 1 });
  const diaA = createBaseShapeMatrix({ shapeType: 'diamond', radius: 1 });
  assert(
    TREE_SHAPE_TYPES.length === 5 &&
      hexA[0].length === 6 &&
      triA[0].length === 3 &&
      sqA[0].length === 4 &&
      diaA[0].length === 4,
    'Christmas Tree shapes support Circle, Hexagon, Triangle, Square, and Diamond'
  );

  const centres4 = computeTreeCentres({ rows: 4, radius: 1, hSepRel: 2, vSepRel: Math.sqrt(3) });
  const sqrt3 = Math.sqrt(3);
  assert(
    centres4.length === 10 &&
      Math.abs(centres4[0].tx - 0) < 1e-3 &&
      Math.abs(centres4[0].ty - 3 * sqrt3) < 1e-2 &&
      Math.abs(centres4[1].tx - -1) < 1e-3 &&
      Math.abs(centres4[2].tx - 1) < 1e-3 &&
      Math.abs(centres4[6].tx - -3) < 1e-3 &&
      Math.abs(centres4[9].tx - 3) < 1e-3 &&
      Math.abs(centres4[9].ty - 0) < 1e-3,
    'Christmas Tree Step 2: 4 rows produce exact close-packed centres C1(0, 3*sqrt(3)) .. C10(3, 0)'
  );

  const translatedC1 = translateTreeShapeMatrix(baseCircleA, centres4[0].tx, centres4[0].ty);
  assert(
    Math.abs(translatedC1.resultMatrix[0][0] - (1 + centres4[0].tx)) < 1e-3 &&
      Math.abs(translatedC1.resultMatrix[1][0] - centres4[0].ty) < 1e-3,
    'Christmas Tree Step 2: Translation matrix A1 = A + T1 shifts base vertices cleanly'
  );

  const rot90 = rotateMatrix2D([[1], [0]], 90);
  assert(
    Math.abs(rot90[0][0]) < 1e-3 && Math.abs(rot90[1][0] - 1) < 1e-3,
    'Christmas Tree Step 2: rotateMatrix2D(90 deg) maps [1, 0]^T to [0, 1]^T'
  );

  const builtTrunk = buildTrunkMatrix({ topHalfW: 0.6, bottomHalfW: 0.8, topY: -0.9, bottomY: -2.2 });
  assert(
    JSON.stringify(builtTrunk) === JSON.stringify(DEFAULT_TRUNK_MATRIX),
    'Christmas Tree Step 3: Default trunk B matches exact 2 x 5 PDF trapezium matrix'
  );

  const defaultTree = buildChristmasTree({ shapeType: 'circle', radius: 1, rows: 4, circleSamples: 32 });
  assert(
    defaultTree.canopyItems.length === 10 &&
      defaultTree.blockSlices.length === 11 &&
      defaultTree.totalColumns === 10 * 32 + 5 &&
      defaultTree.fullMatrix[0].length === 325 &&
      defaultTree.fullMatrix[1].length === 325,
    'Christmas Tree Step 4: Full concatenation M = [A1..A10 B] has 2 x 325 columns'
  );

  const triConc = concatenateMatrices([triA, DEFAULT_TRUNK_MATRIX]);
  assert(
    triConc.totalColumns === 8 && triConc.blockSlices.length === 2,
    'concatenateMatrices tracks exact total columns and slice bounds'
  );

  // Module 11 (LOGO Lens — 3rd Subheading): Matrix Typography, Transforms & Reflected Logos
  const letterA = buildLetterSpec('A');
  assert(
    JSON.stringify(letterA.matrix) === JSON.stringify([[1, 3, 5, 2, 4], [1, 5, 1, 3, 3]]) &&
      JSON.stringify(letterA.strokes) === JSON.stringify([[0, 1, 2], [3, 4]]),
    'LOGO Lens M1 Step 1: Letter A matches exact 2 x 5 PDF matrix & connectivity'
  );

  const allBuilt = ALL_LETTERS.every((ch) => {
    const s = buildLetterSpec(ch);
    return s.matrix[0].length >= 3 && s.strokes.length >= 1;
  });
  assert(
    ALL_LETTERS.length === 26 && STRAIGHT_LETTERS.length === 15 && CURVED_LETTERS.length === 11 && allBuilt,
    'LOGO Lens M1 Step 2: Supports all 26 letters (15 straight + 11 curved parametric)'
  );

  const letterO = buildLetterSpec('O', { curveSamples: 12, ellipseA: 2, ellipseB: 1.5 });
  assert(
    letterO.kind === 'curved' && Math.abs(letterO.matrix[0][0] - 5) < 1e-3 && Math.abs(letterO.matrix[1][0] - 3) < 1e-3,
    'LOGO Lens M1 Step 2: Parametric O starts at (3+a, 3) and follows ellipse equations'
  );

  const wideA = applyFontStylePreset(letterA.matrix, 'wide');
  const slantA = applyFontStylePreset(letterA.matrix, 'slanted');
  assert(
    wideA[0][0] < 1 && wideA[0][2] > 5 && slantA[0][1] > 3,
    'LOGO Lens M1 Step 3: Wide widens span and Slanted shifts top apex right'
  );

  const boldE = buildThickLetterSpec({ letter: 'E', height: 7, width: 5, thickness: 1, middleArm: 4 });
  assert(
    JSON.stringify(boldE.matrix) ===
      JSON.stringify([
        [0, 5, 5, 1, 1, 4, 4, 1, 1, 5, 5, 0],
        [0, 0, 1, 1, 3, 3, 4, 4, 6, 6, 7, 7]
      ]),
    'LOGO Lens M1 Step 4: Bold E matches exact 12-column PDF matrix [[0,5,...],[0,0,...]]'
  );

  const symLetters = ['A', 'H', 'M', 'T', 'U', 'V', 'W', 'X', 'Y'];
  assert(
    symLetters.every((ch) => checkCentredReflectionSymmetry(ch, 'y')),
    'LOGO Lens M2 Step 3: Centred A, H, M, T, U, V, W, X, Y stay invariant under vertical reflection M_y'
  );

  const asymComm = compareTransformOrder(getRotationMatrix2x2(30), getScaleMatrix2x2(2, 0.5));
  const uniComm = compareTransformOrder(getRotationMatrix2x2(30), getScaleMatrix2x2(2, 2));
  const pureShear = compareTransformOrder(getShearMatrix2x2(0.5, 0), getRotationMatrix2x2(0));
  assert(
    !asymComm.isCommutative &&
      uniComm.isCommutative &&
      !asymComm.preservesShape &&
      pureShear.preservesArea &&
      !pureShear.preservesShape,
    'LOGO Lens M2 Step 5: Correctly detects non-commutativity (R vs anisotropic S), area vs shape preservation'
  );

  const logoTight = buildReflectedLogo({ letterId: 'R', mirrorMode: 'horizontal', distance: 0.4 });
  const logoWide = buildReflectedLogo({ letterId: 'R', mirrorMode: 'horizontal', distance: 3.0 });
  const logoQuad = buildReflectedLogo({ letterId: 'K', mirrorMode: 'quad', distance: 1.0 });
  assert(
    logoTight.copies.length === 2 &&
      logoWide.bounds.width > logoTight.bounds.width &&
      logoQuad.copies.length === 4,
    'LOGO Lens M3 Step 1: Reflected logo builds mirror pairs and scales width with separation distance d'
  );

  // LOGO Lens Extended Modules 3-8
  const reflTrans4 = buildReflectedTranslatedLogo({ letterId: 'A', axis: 'y', tx: 4, ty: 0, usePdfCoords: true });
  assert(
    reflTrans4.translationMatrix[0].every((v) => v === 4) && reflTrans4.concatenated[0].length === 10,
    'LOGO Lens M3 Step 2: Translation matrix T = t1^T (t=[4,0]) shifts reflected letter into 2 x 10 L=[A1|A2]'
  );

  const rep8 = buildRotationRepetitionLogo({ letterId: 'A', copies: 8, radialDistance: 2.5 });
  const shPersp = buildShadowLogo({ letterId: 'A', mode: 'perspective' });
  const sh3d = buildShadowLogo({ letterId: 'A', mode: 'extrusion', layers: 12 });
  const chanel = buildChanelCLogo({ radius: 2, samples: 6, openingHalfDeg: 45, separationTx: 1.8 });
  const tiltE = buildTiltedReflectedELogo({ angleDeg: 30, shearX: 0.2, tx: 4 });
  const dualAV = buildDualGlyphLogo({ char1: 'A', char2: 'V' });
  assert(
    rep8.items.length === 8 &&
      shPersp.shadowLayers.length === 1 &&
      sh3d.shadowLayers.length === 12 &&
      chanel.C[0].length === 7 &&
      tiltE.E1[0].length === 12 &&
      dualAV.totalColumns === 8,
    'LOGO Lens M3 Steps 3-5: Rotational repetition, Perspective/3D shadows, Chanel C (7 pts), Tilted E, and Dual A+V work accurately'
  );

  const num7 = buildNumberSpec('7');
  assert(
    ALL_DIGITS.length === 10 &&
      JSON.stringify(num7.matrix) === JSON.stringify([[1, 4, 1], [5, 5, 0]]),
    'LOGO Lens M4 Step 1: Numbers 0-9 registered and N_7 matches exact PDF matrix [[1,4,1],[5,5,0]]'
  );

  const n6rot180 = apply2x2ToMatrix(getRotationMatrix2x2(180), centreLetterMatrix(buildNumberSpec('6').matrix, [2.5, 2.5]));
  const n9ref = centreLetterMatrix(buildNumberSpec('9').matrix, [2.5, 2.5]);
  const n2mirY = apply2x2ToMatrix(getReflectionMatrix2x2('y'), centreLetterMatrix(buildNumberSpec('2').matrix, [2.5, 2.5]));
  const n5ref = centreLetterMatrix(buildNumberSpec('5').matrix, [2.5, 2.5]);
  assert(
    Math.hypot(n6rot180[0][0] - n9ref[0][0], n6rot180[1][0] - n9ref[1][0]) < 1e-3 &&
      Math.hypot(n2mirY[0][0] - n5ref[0][0], n2mirY[1][0] - n5ref[1][0]) < 1e-3,
    'LOGO Lens M4 Step 2: R(180) maps N_6 -> N_9 and M_y maps N_2 -> N_5 identically'
  );

  const f1Logo = buildDualGlyphLogo({ char1: 'F', char2: '1', hx1: 0.48, hx2: 0.48 });
  assert(f1Logo.totalColumns === buildLetterSpec('F').matrix[0].length + 2, 'LOGO Lens M4 Step 4: Sheared F1 concatenates cleanly');

  const shapesOk = SYMBOL_SHAPES.length === 8 && SYMBOL_SHAPES.every((s) => buildSymbolShapeMatrix(s.id)[0].length >= 3);
  const series3 = buildSymbolSeriesLogo({ shapeId: 'circle', copies: 3 });
  const rotSym6 = buildRotationalSymbolLogo({ shapeId: 'petal', copies: 6 });
  assert(
    shapesOk && series3.length === 3 && series3[2].scale > series3[0].scale && rotSym6.length === 6,
    'LOGO Lens M5: 8 symbol shapes, scaled series, and rotational symmetry work cleanly'
  );

  const negHeart = buildNegativeSpaceBinaryMatrices({ size: 25, holeType: 'heart' });
  const inkOuter = negHeart.outerA.flat().filter((v) => v === 1).length;
  const inkMask = negHeart.mask.flat().filter((v) => v === 1).length;
  const inkResult = negHeart.result.flat().filter((v) => v === 1).length;
  assert(
    inkOuter > 100 && inkMask > 5 && inkResult === inkOuter - inkMask,
    'LOGO Lens M6: Binary subtraction M_A - M_heart removes heart negative space accurately'
  );

  const olympic = buildOlympicRingsLogo({ radius: 1, spacingX: 2.2, dropY: 1, samples: 36 });
  const studio = buildCustomStudioLogo([
    { id: 1, kind: 'shape', symbolId: 'hexagon', scale: 1.4, visible: true },
    { id: 2, kind: 'glyph', char: 'M', scale: 0.8, visible: true }
  ]);
  assert(
    olympic.rings.length === 5 &&
      olympic.totalColumns === 5 * 36 &&
      studio.layers.length === 2 &&
      studio.totalColumns > 10,
    'LOGO Lens M7 & M8: Olympic 5-ring concatenation (180 cols) and 3-panel custom studio work properly'
  );
}

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
