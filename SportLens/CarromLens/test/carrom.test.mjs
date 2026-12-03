import {
  CARROM_POCKETS,
  INITIAL_COIN_POS,
  INITIAL_STRIKER_POS,
  INITIAL_DISPLACEMENT,
  clampVectorToBoard,
  computeDirectionAnalysis,
  computeNthPosition,
  stepCoinPosition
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

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
