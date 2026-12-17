import fs from 'fs';
import {
  createSolvedCube,
  isCubeSolved,
  areCubesEqual,
  applyCubeMove,
  applyCubeMoves,
  COORDINATE_MATRIX_C,
  ROTATION_MATRICES,
  INITIAL_FACE_GRID,
  multiply2x2By2xN,
  multiply2x2Matrices,
  transpose2x2,
  getClockwisePowerMatrix,
  reconstructFaceFromCoords,
  applyCyclicQuarterTurn,
  getFaceGridAfterTurns
} from '../RubikLens/utils/rubikCube.js';
import { RUBRICS_DOCUMENTATION } from '../RubikLens/constants/documentation.js';
import { SPORT_FEATURES, SPORT_VISIBLE_FEATURES } from '../registry.js';
import { SPORT_DOCUMENTATION } from '../documentation.js';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, description) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ ${description}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${description}`);
  }
}

console.log('====================================================');
console.log('     SportLens Verification Suite                   ');
console.log('====================================================\n');

console.log('Test Group 1: RubikLens Cube & Rotation Matrix Engine');
{
  const solved = createSolvedCube();
  assert(isCubeSolved(solved), 'createSolvedCube starts in solved state');
  assert(
    solved.U[0][0] === 1 && solved.D[0][0] === 2 && solved.R[0][0] === 3 &&
    solved.L[0][0] === 4 && solved.F[0][0] === 5 && solved.B[0][0] === 6,
    'Numeric color mapping matches (W=1, Y=2, R=3, O=4, G=5, B=6)'
  );

  const faces = ['U', 'D', 'L', 'R', 'F', 'B'];
  for (const f of faces) {
    const afterOne = applyCubeMove(solved, f);
    assert(!isCubeSolved(afterOne), `Move ${f} modifies neighboring faces (not solved)`);

    const undone = applyCubeMove(afterOne, `${f}'`);
    assert(areCubesEqual(undone, solved), `Move ${f} followed by ${f}' restores solved state`);

    const afterFour = applyCubeMoves(solved, [f, f, f, f]);
    assert(areCubesEqual(afterFour, solved), `Move ${f}^4 restores solved state`);
  }

  const sexy = ['R', 'U', "R'", "U'"];
  const sexy6 = Array.from({ length: 6 }, () => sexy).flat();
  assert(areCubesEqual(applyCubeMoves(solved, sexy6), solved), "(R U R' U')^6 === I verifies 3D strip coupling");

  const fruruf = ['F', 'R', 'U', "R'", "U'", "F'"];
  const fruruf6 = Array.from({ length: 6 }, () => fruruf).flat();
  assert(areCubesEqual(applyCubeMoves(solved, fruruf6), solved), "(F R U R' U' F')^6 === I verifies F/R/U strip coupling");

  const rCW = ROTATION_MATRICES.CW_90;
  const rCCW = ROTATION_MATRICES.CCW_90;
  assert(rCW[0][0] === 0 && rCW[0][1] === 1 && rCW[1][0] === -1 && rCW[1][1] === 0, 'Clockwise 90° matrix is [[0, 1], [-1, 0]]');
  assert(rCCW[0][0] === 0 && rCCW[0][1] === -1 && rCCW[1][0] === 1 && rCCW[1][1] === 0, 'Counterclockwise 90° matrix is [[0, -1], [1, 0]]');

  const cPrime = multiply2x2By2xN(rCW, COORDINATE_MATRIX_C);
  const gridFromCoords = reconstructFaceFromCoords(cPrime);
  const gridFromCycles = applyCyclicQuarterTurn(INITIAL_FACE_GRID, 'cw');
  assert(
    JSON.stringify(gridFromCoords) === '[[7,4,1],[8,5,2],[9,6,3]]',
    "Coordinate rotation C' = R_CW * C yields [[7,4,1],[8,5,2],[9,6,3]]"
  );
  assert(
    JSON.stringify(gridFromCycles) === JSON.stringify(gridFromCoords),
    'Cyclic sticker movement matches Step 2 coordinate rotation identically'
  );

  const r2 = multiply2x2Matrices(rCW, rCW);
  const r3 = multiply2x2Matrices(r2, rCW);
  const r4 = multiply2x2Matrices(r3, rCW);
  const rT = transpose2x2(rCW);

  assert(JSON.stringify(r4) === JSON.stringify(ROTATION_MATRICES.IDENTITY), 'R^4 === I');
  assert(JSON.stringify(r3) === JSON.stringify(rCCW), 'R^3 === R^-1 (3 CW turns = 1 CCW turn)');
  assert(JSON.stringify(r3) === JSON.stringify(rT), 'R^3 === R^T (orthogonal inverse equals transpose)');
  assert(JSON.stringify(getClockwisePowerMatrix(3)) === JSON.stringify(rCCW), 'getClockwisePowerMatrix(3) === R^-1');
  assert(JSON.stringify(getFaceGridAfterTurns(3)) === JSON.stringify(getFaceGridAfterTurns(-1)), 'Face grid after 3 CW turns === 1 CCW turn');
}

console.log('\nTest Group 2: SportLens Registry, Docs & Structure');
{
  assert(SPORT_FEATURES.length === 3, `3 SportLens games registered (got ${SPORT_FEATURES.length})`);
  assert(SPORT_VISIBLE_FEATURES.length === 3, 'RubikLens, CarromLens, and TicTacLens are visible');
  assert(RUBRICS_DOCUMENTATION && typeof RUBRICS_DOCUMENTATION.title === 'string', 'RUBRICS_DOCUMENTATION is defined');
  assert(
    SPORT_DOCUMENTATION.rubik && SPORT_DOCUMENTATION.carrom && SPORT_DOCUMENTATION.tictac,
    'SPORT_DOCUMENTATION includes rubik, carrom, and tictac'
  );

  const requiredFiles = [
    'registry.js',
    'documentation.js',
    'SportLabView.jsx',
    'index.js',
    'RubikLens/index.js',
    'RubikLens/components/RubricsLab.jsx',
    'RubikLens/components/RubikStep1CubeMatrices.jsx',
    'RubikLens/components/RubikStep2CoordinateRotation.jsx',
    'RubikLens/components/RubikStep3CyclicMovement.jsx',
    'RubikLens/components/RubikStep4Periodicity.jsx',
    'RubikLens/constants/lessonSteps.js',
    'RubikLens/constants/documentation.js',
    'RubikLens/styles/rubrics.css',
    'RubikLens/utils/rubikCube.js',
    'CarromLens/CarromLensModule.jsx',
    'CarromLens/components/CarromBoard.jsx',
    'CarromLens/math/carrom.js',
    'CarromLens/steps/Step1CoordinateBoard.jsx',
    'CarromLens/steps/Step2DirectionVector.jsx',
    'CarromLens/steps/Step3VectorMovement.jsx',
    'CarromLens/steps/Step4RotationMatrix.jsx',
    'CarromLens/steps/Step5PocketDirections.jsx',
    'CarromLens/steps/Step6DotProductAlignment.jsx',
    'TicTacLens/TicTacLensModule.jsx',
    'TicTacLens/components/Board.jsx',
    'TicTacLens/math/matrix.js'
  ];

  for (const relPath of requiredFiles) {
    assert(fs.existsSync(new URL(`../${relPath}`, import.meta.url)), `Required file exists: ${relPath}`);
  }
}

console.log('\n====================================================');
console.log(`Results: ${passedTests} / ${totalTests} tests passed (${failedTests} failed)`);
console.log('====================================================\n');

if (failedTests > 0) {
  process.exit(1);
}
