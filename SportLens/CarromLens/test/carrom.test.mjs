import {
  CARROM_POCKETS,
  INITIAL_COIN_POS,
  INITIAL_STRIKER_POS,
  INITIAL_DISPLACEMENT,
  INITIAL_ROTATION_VECTOR,
  Y_AXIS_VECTOR,
  clampVectorToBoard,
  computeDirectionAnalysis,
  computeNthPosition,
  stepCoinPosition,
  computeRotatedDisplacement,
  computeRotatedTrajectory
} from '../math/carrom.js';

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

function assertClose(val, expected, msg, eps = 0.001) {
  assert(Math.abs(val - expected) < eps, `${msg} (${val} ≈ ${expected})`);
}

console.log('CarromLens Verification Suite:');
assert(
  JSON.stringify(CARROM_POCKETS.map((p) => p.position)) === '[[0,10],[10,10],[0,0],[10,0]]',
  'Pockets P1..P4 match [0,10], [10,10], [0,0], [10,0]'
);
assert(
  INITIAL_COIN_POS[0] === 4 && INITIAL_COIN_POS[1] === 4 &&
  INITIAL_STRIKER_POS[0] === 7 && INITIAL_STRIKER_POS[1] === 1,
  'Initial Coin=[4,4] and Striker=[7,1]'
);

const dir = computeDirectionAnalysis(INITIAL_COIN_POS, INITIAL_STRIKER_POS);
assert(dir.displacement[0] === -3 && dir.displacement[1] === 3, 'Displacement d = C - S = [-3, 3]');
assertClose(dir.distance, Math.sqrt(18), 'L2 distance ||d||_2 = sqrt(18)');
assert(dir.unitVector !== null && !dir.isZeroDistance, 'Non-zero distance produces unit vector');
assertClose(dir.unitVector[0], -Math.SQRT1_2, 'Unit vector dx ≈ -0.7071', 0.0001);
assertClose(dir.unitVector[1], Math.SQRT1_2, 'Unit vector dy ≈ 0.7071', 0.0001);

const zeroDir = computeDirectionAnalysis([4, 4], [4, 4]);
assert(zeroDir.isZeroDistance && zeroDir.distance === 0 && zeroDir.unitVector === null, 'Zero-distance handled safely');

const s1 = stepCoinPosition(INITIAL_COIN_POS, INITIAL_DISPLACEMENT);
assert(s1.nextPosition[0] === 6 && s1.nextPosition[1] === 5 && !s1.wasClamped, 'C1 = [6, 5]');
const s2 = stepCoinPosition(s1.nextPosition, INITIAL_DISPLACEMENT);
assert(s2.nextPosition[0] === 8 && s2.nextPosition[1] === 6 && !s2.wasClamped, 'C2 = [8, 6]');
const nth2 = computeNthPosition(INITIAL_COIN_POS, INITIAL_DISPLACEMENT, 2);
assert(nth2[0] === 8 && nth2[1] === 6, 'Closed-form C_2 = C_0 + 2*Δr = [8, 6]');

const clamped = clampVectorToBoard([-3.2, 12.7], 1);
assert(clamped[0] === 0 && clamped[1] === 10, 'clampVectorToBoard keeps coordinates in [0, 10]');
const boundaryStep = stepCoinPosition([9, 9], [2, 2]);
assert(boundaryStep.nextPosition[0] === 10 && boundaryStep.nextPosition[1] === 10 && boundaryStep.wasClamped, 'stepCoinPosition clamps to [10, 10]');

// Step 4: Rotation Matrices
console.log('\nStep 4 Rotation Matrix Verification:');
const r0 = computeRotatedDisplacement(INITIAL_ROTATION_VECTOR, 0);
assertClose(r0.rotatedVector[0], 1, '0 deg d_theta[0] = 1', 1e-6);
assertClose(r0.rotatedVector[1], 0, '0 deg d_theta[1] = 0', 1e-6);

const t0 = computeRotatedTrajectory(INITIAL_COIN_POS, r0.rotatedVector, 3);
assert(
  JSON.stringify(t0.validPositions) === '[[4,4],[5,4],[6,4],[7,4]]' && !t0.hasOutOfBounds,
  '0 deg trajectory C0..C3 = [4,4],[5,4],[6,4],[7,4]'
);

const r45 = computeRotatedDisplacement(INITIAL_ROTATION_VECTOR, 45);
assertClose(r45.rotatedVector[0], 0.7071, '45 deg d_theta[0] ≈ 0.7071', 0.0001);
assertClose(r45.rotatedVector[1], 0.7071, '45 deg d_theta[1] ≈ 0.7071', 0.0001);

const t45 = computeRotatedTrajectory(INITIAL_COIN_POS, r45.rotatedVector, 3);
assert(!t45.hasOutOfBounds && t45.validPositions.length === 4, '45 deg 3 steps all within [0, 10]');
assertClose(t45.validPositions[1][0], 4.7071, '45 deg C1 x ≈ 4.7071', 0.0001);
assertClose(t45.validPositions[1][1], 4.7071, '45 deg C1 y ≈ 4.7071', 0.0001);
assertClose(t45.validPositions[2][0], 5.4142, '45 deg C2 x ≈ 5.4142', 0.0001);
assertClose(t45.validPositions[2][1], 5.4142, '45 deg C2 y ≈ 5.4142', 0.0001);
assertClose(t45.validPositions[3][0], 6.1213, '45 deg C3 x ≈ 6.1213', 0.0001);
assertClose(t45.validPositions[3][1], 6.1213, '45 deg C3 y ≈ 6.1213', 0.0001);

const r90 = computeRotatedDisplacement(INITIAL_ROTATION_VECTOR, 90);
assertClose(r90.rotatedVector[0], 0, '90 deg d_theta[0] = 0', 1e-6);
assertClose(r90.rotatedVector[1], 1, '90 deg d_theta[1] = 1', 1e-6);

const r180 = computeRotatedDisplacement(INITIAL_ROTATION_VECTOR, 180);
assertClose(r180.rotatedVector[0], -1, '180 deg d_theta[0] = -1', 1e-6);
assertClose(r180.rotatedVector[1], 0, '180 deg d_theta[1] = 0', 1e-6);

// Y-axis toggle [0, 1] rotated 90° -> [-1, 0]
const rY90 = computeRotatedDisplacement(Y_AXIS_VECTOR, 90);
assertClose(rY90.rotatedVector[0], -1, 'Y-axis [0,1] rotated 90 deg -> x = -1', 1e-6);
assertClose(rY90.rotatedVector[1], 0, 'Y-axis [0,1] rotated 90 deg -> y = 0', 1e-6);

// Out-of-bounds detection: 180 deg from [4,4] with 5 steps reaches [-1,4] (outside board)
const t180Oob = computeRotatedTrajectory(INITIAL_COIN_POS, r180.rotatedVector, 5);
assert(
  t180Oob.hasOutOfBounds &&
  t180Oob.validPositions.length === 5 &&
  t180Oob.firstOutOfBoundsStep.step === 5 &&
  t180Oob.firstOutOfBoundsStep.position[0] === -1,
  '180 deg 5 steps stops valid placement at [0,4] and flags C5=[-1,4] out of bounds'
);

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
