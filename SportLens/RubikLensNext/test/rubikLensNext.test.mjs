import fs from 'fs';
import {
  createSolvedCube,
  applyCubeMoves,
  areCubesEqual
} from '../../RubikLens/utils/rubikCube.js';
import {
  FACE_PREDICTION_CHALLENGES,
  CUBE_PREDICTION_CHALLENGES,
  buildCubePredictionChallenge,
  compareGrids3x3,
  IDENTIFY_CUBE_CHALLENGES,
  buildIdentifyCubeChallenge,
  verifyProposedSequence,
  findShortestMoveSequence
} from '../utils/predictionEngine.js';
import {
  CUBE_PATTERNS,
  BINARY_MASK_PRESETS,
  SINGLE_COLOR_PDF_CASES,
  MULTICOLOR_PATTERNS,
  computeBinaryMaskAnalysis,
  computeTwoColorAnalysis,
  computeMulticolorAnalysis,
  findBestD4Match
} from '../utils/patternEngine.js';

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

console.log('====================================================');
console.log('       RubikLensNext Verification Suite             ');
console.log('====================================================\n');

console.log('Group 1: Module 2 — Prediction & Inverse Problems');
{
  const cw90 = FACE_PREDICTION_CHALLENGES[0];
  assert(
    JSON.stringify(cw90.targetGrid) === '[[7,4,1],[8,5,2],[9,6,3]]',
    '90° CW prediction target matches [[7,4,1],[8,5,2],[9,6,3]]'
  );
  assert(compareGrids3x3(cw90.targetGrid, cw90.targetGrid).exactMatch, 'compareGrids3x3 detects exact match');
  assert(compareGrids3x3(cw90.initialGrid, cw90.targetGrid).matched === 1, 'Only center 5 stays in place on 90° CW');

  const cubeCh = buildCubePredictionChallenge(CUBE_PREDICTION_CHALLENGES[1]); // F -> R
  assert(
    areCubesEqual(cubeCh.actualCube, applyCubeMoves(createSolvedCube(), ['F', 'R'])),
    'Full cube prediction challenge F -> R matches rubikCube engine'
  );

  // Opposite-face commutation: both F->B and B->F accepted!
  const fbCh = buildIdentifyCubeChallenge(IDENTIFY_CUBE_CHALLENGES.find((c) => c.id === 'id-cube-2-fb'));
  assert(verifyProposedSequence(fbCh.initialCube, fbCh.targetCube, ['F', 'B']).exactMatch, 'F -> B accepted for F -> B target');
  assert(verifyProposedSequence(fbCh.initialCube, fbCh.targetCube, ['B', 'F']).exactMatch, 'Equivalent B -> F also accepted for F -> B target');

  // Bounded BFS solver finds 1-move solution
  const rCh = buildIdentifyCubeChallenge(IDENTIFY_CUBE_CHALLENGES[0]);
  const bfsSol = findShortestMoveSequence(rCh.initialCube, rCh.targetCube, rCh.allowedMoves, 2);
  assert(bfsSol && bfsSol.length === 1 && bfsSol[0] === 'R', 'Bounded BFS finds shortest solution [R]');
}

console.log('\nGroup 2: Module 3 — Binary Masks, Single/Two/Multi-Color & D4');
{
  const mask = BINARY_MASK_PRESETS.checkerboard.mask;

  // Empty mask safety
  const emptyStats = computeBinaryMaskAnalysis(SINGLE_COLOR_PDF_CASES.exact.face, 1, [[0, 0, 0], [0, 0, 0], [0, 0, 0]]);
  assert(emptyStats.isEmptyMask && emptyStats.coveragePct === null, 'Empty mask safely returns null coverage');

  // All 3 PDF cases give 100% coverage (s=5), only cases 1 and 3 give D=0
  const s1 = computeBinaryMaskAnalysis(SINGLE_COLOR_PDF_CASES.exact.face, 1, mask);
  const s2 = computeBinaryMaskAnalysis(SINGLE_COLOR_PDF_CASES.allTarget.face, 1, mask);
  const s3 = computeBinaryMaskAnalysis(SINGLE_COLOR_PDF_CASES.mixedBackground.face, 1, mask);

  assert(s1.frobeniusS === 5 && s1.coveragePct === 100 && s1.isExactMaskMatch, 'PDF Case 1: s=5, 100%, D=0');
  assert(s2.frobeniusS === 5 && s2.coveragePct === 100 && !s2.isExactMaskMatch, 'PDF Case 2: s=5, 100%, D!=0');
  assert(s3.frobeniusS === 5 && s3.coveragePct === 100 && s3.isExactMaskMatch, 'PDF Case 3: s=5, 100%, single-color D=0');

  // Two-color complementary masks distinguish Case 1 from Case 3
  const t1 = computeTwoColorAnalysis(SINGLE_COLOR_PDF_CASES.exact.face, 1, 2, mask);
  const t3 = computeTwoColorAnalysis(SINGLE_COLOR_PDF_CASES.mixedBackground.face, 1, 2, mask);
  assert(t1.isExactTwoColorMatch, 'Two-color mask accepts exact White-Yellow checkerboard');
  assert(!t3.isExactTwoColorMatch && t3.match1 && !t3.match2, 'Two-color mask rejects mixed background (D1=0, D2!=0)');

  // Multicolor PDF example: P=[[1,2,1],[3,1,3],[1,2,1]], A=[[1,2,1],[3,1,5],[1,2,1]]
  const mc = computeMulticolorAnalysis(
    MULTICOLOR_PATTERNS.pdfThreeColor.sampleMismatch,
    MULTICOLOR_PATTERNS.pdfThreeColor.reference
  );
  assert(!mc.directExactMatch && !mc.maskExactMatch && mc.mismatchCount === 1, 'Multicolor detects 1 mismatch in PDF example');
  assert(mc.directDiff[1][2] === 2, 'Direct difference D[1][2] === 5 - 3 === 2');

  // Pattern generator sanity check: every pattern keeps 9 stickers per color
  const solved = createSolvedCube();
  for (const pat of CUBE_PATTERNS) {
    const out = applyCubeMoves(solved, pat.moves);
    const counts = {};
    for (const fk of Object.keys(out)) {
      for (const row of out[fk]) {
        for (const v of row) counts[v] = (counts[v] || 0) + 1;
      }
    }
    const balanced = [1, 2, 3, 4, 5, 6].every((c) => counts[c] === 9);
    assert(balanced, `Pattern "${pat.name}" preserves 9 stickers per color`);
  }

  // D4 symmetry check
  const d4 = findBestD4Match(
    [
      [1, 3, 1],
      [2, 1, 2],
      [1, 3, 1]
    ],
    MULTICOLOR_PATTERNS.pdfThreeColor.reference
  );
  assert(d4.best.mismatches === 0 && d4.best.id === 'r90', 'D4 finder detects 90° CW rotation with 0 mismatches');
}

console.log('\nGroup 3: Extension Files Integrity');
{
  const expectedFiles = [
    'PROGRESS.md',
    'index.html',
    'vite.rubiknext.config.js',
    'src/main.jsx',
    'styles/rubikNext.css',
    'constants/nextLessons.js',
    'utils/predictionEngine.js',
    'utils/patternEngine.js',
    'components/RubikLensNextApp.jsx',
    'components/Module2Step1Predict.jsx',
    'components/Module2Step2Identify.jsx',
    'components/Module3Step1Patterns.jsx',
    'components/Module3Step2BinaryMasks.jsx',
    'components/Module3Step3SingleColor.jsx',
    'components/Module3Step4TwoColor.jsx',
    'components/Module3Step5Multicolor.jsx',
    'components/Module3Step6Compare.jsx'
  ];
  for (const rel of expectedFiles) {
    assert(fs.existsSync(new URL(`../${rel}`, import.meta.url)), `Exists: ${rel}`);
  }
}

console.log(`\nResults: ${passed} / ${passed + failed} passed (${failed} failed)`);
if (failed > 0) process.exit(1);
