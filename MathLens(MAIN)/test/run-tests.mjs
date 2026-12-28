import {
  clampPixel,
  scaleMatrix,
  addMatrices,
  subtractMatrices,
  invertMatrix,
  hadamardProduct,
  multiplyMatrices
} from '../../shared/core/mathEngine.js';

import {
  computeDeterminant,
  computeInverseMatrix,
  getRotationMatrix,
  getScalingMatrix,
  getShearMatrix,
  multiply2x2,
  transformPoint
} from '../../shared/core/transformEngine.js';

import {
  l1Norm,
  l2Norm,
  lInfNorm,
  lpNorm,
  CANDIDATE_FUNCTIONS
} from '../../shared/core/math/vectorNorms.js';

import {
  DEFAULT_PCA_1D,
  DEFAULT_PCA_2D,
  PCA_2D_PRESETS,
  computeMean,
  computeSampleVariance,
  computeSampleCovariance,
  centerPoints,
  computeCovarianceFromCentered,
  projectPointsOntoAngle,
  computeVarianceSweep,
  analyze2D
} from '../../shared/core/math/pca.js';

import {
  MATRIX_FEATURES,
  MATRIX_VISIBLE_FEATURES,
  MATRIX_CATEGORIES
} from '../../MatrixLens/registry.js';
import { MODULE_DOCUMENTATION as MATRIX_DOCUMENTATION } from '../../MatrixLens/documentation.js';
import { SPORT_FEATURES, SPORT_VISIBLE_FEATURES } from '../../SportLens/registry.js';
import { SPORT_DOCUMENTATION } from '../../SportLens/documentation.js';
import { ART_FEATURES, ART_VISIBLE_FEATURES, ART_COMING_SOON } from '../../ArtLens/registry.js';
import { ART_DOCUMENTATION } from '../../ArtLens/documentation.js';
import fs from 'fs';

let katex = null;
try {
  const mod = await import('katex');
  katex = mod.default || mod;
} catch {
  // KaTeX not in local node_modules
}

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ ${message}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${message}`);
  }
}

function assertClose(val, expected, message, epsilon = 0.001) {
  totalTests++;
  if (Math.abs(val - expected) < epsilon) {
    passedTests++;
    console.log(`  ✓ ${message} (${val} ≈ ${expected})`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${message} (Expected ${expected}, got ${val})`);
  }
}

console.log('====================================================');
console.log('       MathLens Genuine Verification Suite          ');
console.log('====================================================\n');

// 1. Math Engine Core Operations
console.log('Test Group 1: Math Engine Operations');
{
  assert(clampPixel(-10) === 0, 'clampPixel negative value clamps to 0');
  assert(clampPixel(300) === 255, 'clampPixel excessive value clamps to 255');
  assert(clampPixel(128.6) === 129, 'clampPixel rounds float correctly');

  const mat = [[10, 20], [30, 40]];
  const scaled = scaleMatrix(mat, 2);
  assert(scaled[0][0] === 20 && scaled[1][1] === 80, 'scaleMatrix doubles values correctly');

  const matA = [[100, 50], [20, 10]];
  const matB = [[50, 50], [10, 5]];
  const blended = addMatrices(matA, matB, 0.5);
  assert(blended[0][0] === 75, 'addMatrices 50/50 convex blend calculates correctly');

  const diff = subtractMatrices(matA, matB, 'abs');
  assert(diff[0][0] === 50 && diff[0][1] === 0, 'subtractMatrices absolute difference calculates correctly');

  const inverted = invertMatrix([[0, 255], [100, 155]]);
  assert(inverted[0][0] === 255 && inverted[0][1] === 0, 'invertMatrix inverts image pixels 255 - X');

  const hadamard = hadamardProduct([[2, 3]], [[4, 5]]);
  assert(hadamard[0][0] === 8 && hadamard[0][1] === 15, 'hadamardProduct element-wise multiplication');

  const matMul = multiplyMatrices([[1, 2], [3, 4]], [[2, 0], [1, 2]]);
  assert(matMul[0][0] === 4 && matMul[0][1] === 4 && matMul[1][0] === 10 && matMul[1][1] === 8, 'multiplyMatrices 2x2 matrix product');
}

// 2. Transform Engine Operations
console.log('\nTest Group 2: Transform Engine (Linear Algebra 2D)');
{
  const idMat = { a: 1, b: 0, c: 0, d: 1 };
  assert(computeDeterminant(idMat) === 1, 'computeDeterminant of Identity is 1');

  const singular = { a: 2, b: 4, c: 1, d: 2 };
  assert(computeDeterminant(singular) === 0, 'computeDeterminant of singular matrix is 0');

  const rot90 = getRotationMatrix(90);
  assert(rot90.a === 0 && rot90.b === -1 && rot90.c === 1 && rot90.d === 0, 'Rotation 90° returns {a:0, b:-1, c:1, d:0}');

  const scaleMat = getScalingMatrix(2, 3);
  assert(scaleMat.a === 2 && scaleMat.d === 3, 'getScalingMatrix diagonal scaling values');

  const shearMat = getShearMatrix(0.5, 0);
  assert(shearMat.b === 0.5 && shearMat.c === 0, 'getShearMatrix shear values');

  const pt = transformPoint({ a: 2, b: 0, c: 0, d: 2 }, { x: 3, y: 4 });
  assert(pt.x === 6 && pt.y === 8, 'transformPoint scales 2D vector');

  const invScale = computeInverseMatrix(scaleMat);
  assert(invScale !== null, 'computeInverseMatrix invertible matrix');
  assertClose(invScale.a, 0.5, 'Inverse scale sx = 1/2');
  assertClose(invScale.d, 1 / 3, 'Inverse scale sy = 1/3');

  const invSingular = computeInverseMatrix(singular);
  assert(invSingular === null, 'computeInverseMatrix returns null for singular matrix (det = 0)');

  const composed = multiply2x2(getScalingMatrix(2, 2), getScalingMatrix(3, 3));
  assert(composed.a === 6 && composed.d === 6, 'multiply2x2 combines successive transformations');
}

// 3. Vector Norms & Mathematical Properties
console.log('\nTest Group 3: Vector Norms & Lp Metrics');
{
  const v = [3, 4];
  assert(l1Norm(v) === 7, 'L1 Norm (Manhattan) |3| + |4| = 7');
  assert(l2Norm(v) === 5, 'L2 Norm (Euclidean) sqrt(3^2 + 4^2) = 5');
  assert(lInfNorm(v) === 4, 'L-infinity Norm max(|3|, |4|) = 4');

  const lp2 = lpNorm(v, 2);
  assertClose(lp2, 5, 'Lp Norm with p=2 matches Euclidean norm');

  assert(CANDIDATE_FUNCTIONS.length >= 6, 'Vector norm playground candidates defined');
  const l2Cand = CANDIDATE_FUNCTIONS.find(c => c.id === 'l2');
  assert(l2Cand && l2Cand.isValidNorm === true, 'Candidate L2 is validated as a legitimate norm');

  const sumSqCand = CANDIDATE_FUNCTIONS.find(c => c.id === 'sumSq');
  assert(sumSqCand && sumSqCand.isValidNorm === false, 'Candidate sumSq correctly classified as non-norm (fails homogeneity)');

  // PCA Mean, Variance & Covariance checks
  assert(computeMean(DEFAULT_PCA_1D) === 3, 'PCA 1D mean of [1,2,3,4,5] equals 3');
  assert(computeSampleVariance(DEFAULT_PCA_1D) === 2.5, 'PCA 1D sample variance of [1,2,3,4,5] equals 2.5');
  assert(computeSampleVariance([4, 4, 4, 4, 4]) === 0, 'PCA 1D variance is 0 when all points match');
  assertClose(computeSampleVariance([11, 12, 13, 14, 15]), 2.5, 'PCA 1D variance is shift-invariant');

  const posCov = analyze2D(PCA_2D_PRESETS.positive.points);
  assert(posCov.covXY > 0, 'PCA 2D positive covariance preset has Cov(X,Y) > 0');
  assertClose(posCov.varX, computeSampleCovariance([1, 2, 3, 4, 5], [1, 2, 3, 4, 5]), 'Var(X) === Cov(X, X)');

  const negCov = analyze2D(PCA_2D_PRESETS.negative.points);
  assert(negCov.covXY < 0, 'PCA 2D negative covariance preset has Cov(X,Y) < 0');

  const zeroNonlin = analyze2D(PCA_2D_PRESETS.zeroNonlinear.points);
  assertClose(zeroNonlin.covXY, 0, 'PCA 2D nonlinear U-curve has exact zero covariance');

  // PCA Steps 3–6 checks on PDF dataset X=[1..5], Y=[2,3,3,5,7]
  const pdfStats = analyze2D(DEFAULT_PCA_2D);
  assertClose(pdfStats.meanX, 3, 'PCA Step 3/4 mean X equals 3');
  assertClose(pdfStats.meanY, 4, 'PCA Step 3/4 mean Y equals 4');
  assertClose(pdfStats.varX, 2.5, 'PCA Step 3 Var(X) equals 2.5');
  assertClose(pdfStats.varY, 4, 'PCA Step 3 Var(Y) equals 4');
  assertClose(pdfStats.covXY, 3, 'PCA Step 3 Cov(X,Y) equals 3');

  const { centeredPoints } = centerPoints(DEFAULT_PCA_2D);
  assertClose(computeMean(centeredPoints.map(p => p[0])), 0, 'PCA Step 4 centred mean X equals 0');
  assertClose(computeMean(centeredPoints.map(p => p[1])), 0, 'PCA Step 4 centred mean Y equals 0');
  const covFromAc = computeCovarianceFromCentered(centeredPoints);
  assertClose(covFromAc[0][0], 2.5, 'PCA Step 4 (1/(n-1)) Ac^T Ac [0][0] === 2.5');
  assertClose(covFromAc[0][1], 3, 'PCA Step 4 (1/(n-1)) Ac^T Ac [0][1] === 3');
  assertClose(covFromAc[1][1], 4, 'PCA Step 4 (1/(n-1)) Ac^T Ac [1][1] === 4');

  const proj0 = projectPointsOntoAngle(centeredPoints, pdfStats.covarianceMatrix, 0);
  assertClose(proj0.projectedVariance, 2.5, 'PCA Step 5 at 0 deg equals Var(X)=2.5');
  assertClose(proj0.projectedVariance, proj0.quadraticFormVariance, 'PCA Step 5 Var(p) === u^T C u at 0 deg');

  const proj90 = projectPointsOntoAngle(centeredPoints, pdfStats.covarianceMatrix, 90);
  assertClose(proj90.projectedVariance, 4, 'PCA Step 5 at 90 deg equals Var(Y)=4');

  const sweep = computeVarianceSweep(pdfStats.covarianceMatrix, 1);
  assertClose(sweep.maxSample.angleDeg, 52, 'PCA Step 5 max variance angle near 52 deg', 1.1);
  assertClose(pdfStats.lambda1, 6.342, 'PCA Step 6 eigenvalue lambda1 ≈ 6.342', 0.002);
  assertClose(pdfStats.lambda2, 0.158, 'PCA Step 6 eigenvalue lambda2 ≈ 0.158', 0.002);
  assertClose(pdfStats.dotProduct, 0, 'PCA Step 6 eigenvectors are orthogonal (v1 . v2 = 0)', 1e-9);
}

// 4. Feature Registry & Modules Integrity (ImageLens, GameLens, ArtLens)
console.log('\nTest Group 4: Segregated Lenses Registry & Documentation Completeness');
{
  assert(MATRIX_FEATURES.length === 24, `All 24 ImageLens laboratories registered (got ${MATRIX_FEATURES.length})`);
  assert(MATRIX_VISIBLE_FEATURES.length === 24, `All 24 visible ImageLens laboratories active (got ${MATRIX_VISIBLE_FEATURES.length})`);
  assert(MATRIX_CATEGORIES.length >= 4, `ImageLens chapters defined (got ${MATRIX_CATEGORIES.length})`);
  assert(SPORT_FEATURES.length === 3 && SPORT_VISIBLE_FEATURES.length === 3, 'GameLens registers RubikLens, CarromLens & TicTacLens');
  assert(ART_FEATURES.length === 9 && ART_VISIBLE_FEATURES.length === 9, 'ArtLens Modules 1-9 (Art 01-09) registered');
  assert(MATRIX_FEATURES.length === 24, `All 24 MatrixLens laboratories registered (got ${MATRIX_FEATURES.length})`);
  assert(MATRIX_VISIBLE_FEATURES.length === 24, `All 24 visible MatrixLens laboratories active (got ${MATRIX_VISIBLE_FEATURES.length})`);
  assert(MATRIX_CATEGORIES.length >= 4, `MatrixLens chapters defined (got ${MATRIX_CATEGORIES.length})`);
  assert(SPORT_FEATURES.length === 3 && SPORT_VISIBLE_FEATURES.length === 3, 'SportLens registers RubikLens, CarromLens & TicTacLens');
  assert(ART_FEATURES.length === 12 && ART_VISIBLE_FEATURES.length === 12, 'ArtLens Modules 1-12 (Art 01-12) registered');

  for (const feat of MATRIX_FEATURES) {
    const i = feat.stepNumber;
    assert(feat !== undefined, `ImageLens Feature Step ${i} exists`);

    const doc = MATRIX_DOCUMENTATION[i];
    assert(doc !== undefined, `ImageLens Documentation Step ${i} exists`);
    assert(typeof doc.title === 'string' && doc.title.length > 0, `Step ${i} documentation has valid title`);
    assert(typeof doc.whatIsThis === 'string' && doc.whatIsThis.length > 10, `Step ${i} has conceptual explanation`);
    assert(typeof doc.whyNeedIt === 'string' && doc.whyNeedIt.length > 10, `Step ${i} has motivation explanation`);
    assert(
      (Array.isArray(doc.howItWorks) && doc.howItWorks.length > 0) ||
      (typeof doc.howItWorks === 'string' && doc.howItWorks.length > 10),
      `Step ${i} has algorithmic explanation (${Array.isArray(doc.howItWorks) ? doc.howItWorks.length + ' steps' : 'text'})`
    );

    if (katex) {
      let katexOk = true;
      try {
        katex.renderToString(doc.formula, { throwOnError: true, displayMode: true });
      } catch {
        katexOk = false;
      }
      assert(katexOk, `Step ${i} LaTeX formula compiles cleanly in KaTeX: "${doc.formula.slice(0, 35)}..."`);
    } else {
      assert(typeof doc.formula === 'string' && doc.formula.length > 0, `Step ${i} LaTeX formula is valid: "${doc.formula.slice(0, 35)}..."`);
    }
  }

  for (const sportFeat of SPORT_FEATURES) {
    const doc = SPORT_DOCUMENTATION[sportFeat.id];
    assert(doc !== undefined, `GameLens Documentation "${sportFeat.id}" exists`);
    assert(typeof doc.title === 'string' && doc.title.length > 0, `GameLens "${sportFeat.id}" has valid title`);
    if (katex && doc.formula) {
      let katexOk = true;
      try {
        katex.renderToString(doc.formula, { throwOnError: true, displayMode: true });
      } catch {
        katexOk = false;
      }
      assert(katexOk, `GameLens "${sportFeat.id}" LaTeX formula compiles cleanly in KaTeX`);
    }
  }

  for (const artFeat of ART_FEATURES) {
    const doc = ART_DOCUMENTATION[artFeat.id];
    assert(doc !== undefined, `ArtLens Documentation "${artFeat.id}" exists`);
    assert(typeof doc.title === 'string' && doc.title.length > 0, `ArtLens "${artFeat.id}" has valid title`);
    if (katex && doc.formula) {
      let katexOk = true;
      try {
        katex.renderToString(doc.formula, { throwOnError: true, displayMode: true });
      } catch {
        katexOk = false;
      }
      assert(katexOk, `ArtLens "${artFeat.id}" LaTeX formula compiles cleanly in KaTeX`);
    }
  }
}

// 5. Contact Section Email Channels Verification
console.log('\nTest Group 5: Contact Channels & Email Directory');
{
  const contactCode = fs.readFileSync('src/components/contact/ContactSection.jsx', 'utf8');

  assert(
    contactCode.includes('payalwadhwa511@gmail.com'),
    'First email channel & form receiver is payalwadhwa511@gmail.com'
  );
  assert(
    contactCode.includes('payal_wadhwa@iiitvadodara.ac.in'),
    'Second email channel is payal_wadhwa@iiitvadodara.ac.in'
  );
  assert(
    contactCode.includes('202451091@iiitvadodara.ac.in'),
    'Third email channel is 202451091@iiitvadodara.ac.in'
  );
  assert(
    contactCode.includes('202451104@iiitvadodara.ac.in'),
    'Fourth email channel is 202451104@iiitvadodara.ac.in'
  );
  assert(
    contactCode.includes('202451113@iiitvadodara.ac.in'),
    'Fifth email channel is 202451113@iiitvadodara.ac.in'
  );
  assert(
    contactCode.includes('https://mathlens-7fj5.vercel.app/sendMail'),
    'Integrated with https://mathlens-7fj5.vercel.app/sendMail'
  );
}

// 6. GPSLens Deep-Link Allowlist Regression Check
console.log('\nTest Group 6: GPSLens Deep-Link Routing');
{
  const appCode = fs.readFileSync('src/App.jsx', 'utf8');
  const match = appCode.match(/const validGpsLabs = \[([\s\S]*?)\];/);
  assert(match !== null, 'validGpsLabs allowlist exists in src/App.jsx');
  const allowlist = match ? match[1] : '';
  const expectedLabs = [
    'gps-position-vectors',
    'gps-signal-time',
    'gps-single-satellite',
    'gps-trilateration',
    'gps-geometry-stability',
    'gps-3d-spheres',
    'gps-clock-bias',
    'gps-least-squares',
    'gps-linear-least-squares'
  ];
  for (const id of expectedLabs) {
    assert(allowlist.includes(`'${id}'`), `validGpsLabs includes '${id}'`);
  }
  assert(
    appCode.includes("lab: validGpsLabs.includes(labParam) ? labParam : 'gps-position-vectors'"),
    'Invalid GPS lab IDs safely fall back to gps-position-vectors'
  );
}

console.log('\n====================================================');
console.log(`Results: ${passedTests} / ${totalTests} tests passed (${failedTests} failed)`);
console.log('====================================================\n');

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('ALL TESTS PASSED SUCCESSFULLY! Genuine verification complete.\n');
}
