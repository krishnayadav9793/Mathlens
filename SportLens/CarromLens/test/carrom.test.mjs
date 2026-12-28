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
  computeRotatedTrajectory,
  getDirectionQuadrant,
  computeAllPocketDirections,
  computePocketAlignments,
  computePocketEntryAnalysis,
  computeBoundaryReflection,
  computeSingleReboundTrajectory,
  computeMultiReboundTrajectory,
  multiplyMatrices2x2,
  evaluateReflectionSequence,
  analyzeTrajectoryPeriodicity,
  predictUnfoldedPeriodicity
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

// Step 5: Pocket directions from C = [4, 4]
const pocketDirs = computeAllPocketDirections([4, 4]);
assert(pocketDirs.pockets.length === 4, 'computes all four pockets');
assert(pocketDirs.nearestIds.includes('P3') && pocketDirs.nearestIds.length === 1, 'nearest pocket from [4,4] is P3 [0,0]');
assert(pocketDirs.longestIds.includes('P2') && pocketDirs.longestIds.length === 1, 'longest pocket from [4,4] is P2 [10,10]');
const p1Dir = pocketDirs.pockets.find((p) => p.id === 'P1');
const p2Dir = pocketDirs.pockets.find((p) => p.id === 'P2');
const p3Dir = pocketDirs.pockets.find((p) => p.id === 'P3');
const p4Dir = pocketDirs.pockets.find((p) => p.id === 'P4');
assert(p1Dir.displacement[0] === -4 && p1Dir.displacement[1] === 6, 'P1 vector from [4,4] is [-4,6]');
assertClose(p1Dir.angleDeg, Math.atan2(6, -4) * (180 / Math.PI), 'P1 atan2 angle matches Quadrant II', 1e-4);
assert(p1Dir.quadrant === 'Quadrant II (−x, +y)', 'P1 direction lies in Quadrant II');
assertClose(p2Dir.distance, Math.sqrt(72), 'P2 distance from [4,4] is sqrt(72)', 1e-4);
assertClose(p3Dir.distance, Math.sqrt(32), 'P3 distance from [4,4] is sqrt(32)', 1e-4);
assertClose(p3Dir.angleDeg, -135, 'P3 direction angle from [4,4] is -135 deg', 1e-4);
assert(p4Dir.quadrant === 'Quadrant IV (+x, −y)', 'P4 direction from [4,4] lies in Quadrant IV');
assert(getDirectionQuadrant(1, 0) === 'Positive x-axis (+x)', 'axis quadrant classification works');

// Step 5 edge case: coin exactly at pocket P3 = [0, 0]
const atPocket = computeAllPocketDirections([0, 0]);
const atP3 = atPocket.pockets.find((p) => p.id === 'P3');
assert(atP3.isZeroDistance && atP3.distance === 0, 'zero distance detected safely at P3 [0,0]');
assert(
  atP3.unitVector === null && atP3.angleDeg === null && atP3.quadrant === 'At Pocket (0 distance)',
  'no NaN/Infinity when coin overlaps pocket'
);

// Step 6: Dot-product alignment across angles 0, 45, 90, 180, 270
const align45 = computePocketAlignments([4, 4], 45);
assert(align45.bestPocketIds.includes('P2') && align45.bestPocketIds.length === 1, 'at [4,4] and 45 deg, P2 is uniquely best aligned');
const alignP2At45 = align45.pockets.find((p) => p.id === 'P2');
assertClose(alignP2At45.dotProduct, 1, 'P2 dot product is 1 at 45 deg', 1e-4);
assertClose(alignP2At45.phiDeg, 0, 'P2 aligns at phi=0 deg when theta=45 deg', 1e-3);

const align0 = computePocketAlignments([4, 4], 0);
assert(align0.bestPocketIds.includes('P4'), 'at [4,4] and 0 deg, P4 ([6,-4]) beats P2 ([6,6]) by smaller |atan2|');

const align90 = computePocketAlignments([4, 4], 90);
assert(align90.bestPocketIds.includes('P1'), 'at [4,4] and 90 deg, P1 ([-4,6]) is best aligned');

const align180 = computePocketAlignments([4, 4], 180);
assert(align180.bestPocketIds.includes('P3'), 'at [4,4] and 180 deg, P3 ([-4,-4]) is best aligned');

const align270 = computePocketAlignments([4, 4], 270);
assert(align270.bestPocketIds.includes('P3'), 'at [4,4] and 270 deg, P3 ([-4,-4]) is best aligned');

// Step 6 tie case: coin at center [5,5], theta = 0 deg -> P2 [5,5] and P4 [5,-5] tie
const tieCase = computePocketAlignments([5, 5], 0);
assert(
  tieCase.bestPocketIds.length === 2 &&
    tieCase.bestPocketIds.includes('P2') && tieCase.bestPocketIds.includes('P4'),
  'at [5,5] and 0 deg, P2 and P4 tie for maximum dot product'
);

// Step 6 edge case: coin at pocket P3 = [0, 0] should exclude zero-distance pocket safely without NaN
const alignAtPocket = computePocketAlignments([0, 0], 45);
const p3Align = alignAtPocket.pockets.find((p) => p.id === 'P3');
assert(p3Align.isZeroDistance && p3Align.phiDeg === null && !alignAtPocket.bestPocketIds.includes('P3'), 'zero-distance pocket excluded cleanly in Step 6');

// Step 7: Pocket entry projection & capture radius
const entryHit = computePocketEntryAnalysis([4, 4], 45, 0.5);
const p2Entry = entryHit.pockets.find((p) => p.id === 'P2');
assert(p2Entry.canEnter && p2Entry.status === 'enters' && p2Entry.perpDistance < 1e-6, 'Step 7: [4,4] at 45 deg enters P2');
const p3Behind = entryHit.pockets.find((p) => p.id === 'P3');
assert(!p3Behind.canEnter && p3Behind.status === 'misses-behind', 'Step 7: P3 is behind coin at 45 deg (d.d_theta <= 0)');

// Module 2, Step 1: Boundary reflections
const refV = computeBoundaryReflection(36.87, 'vertical');
assert(refV.reflectedVector[0] < 0 && refV.reflectedVector[1] > 0, 'Module 2 Step 1: vertical reflection flips x');
const refH = computeBoundaryReflection(36.87, 'horizontal');
assert(refH.reflectedVector[0] > 0 && refH.reflectedVector[1] < 0, 'Module 2 Step 1: horizontal reflection flips y');

// Module 2, Step 2: PDF example C0=[4,3], d=[0.8, 0.6] -> t=7.5, B=[10,7.5], d'=[-0.8,0.6]
const pdfAngle = Math.atan2(0.6, 0.8) * (180 / Math.PI);
const singleHit = computeSingleReboundTrajectory([4, 3], pdfAngle);
assertClose(singleHit.hit.t, 7.5, 'Module 2 Step 2: PDF example t = 7.5', 1e-3);
assertClose(singleHit.hit.strikePoint[0], 10, 'Module 2 Step 2: PDF example B_x = 10', 1e-3);
assertClose(singleHit.hit.strikePoint[1], 7.5, 'Module 2 Step 2: PDF example B_y = 7.5', 1e-3);
assertClose(singleHit.hit.reflectedDir[0], -0.8, 'Module 2 Step 2: reflected dx = -0.8', 1e-3);
assertClose(singleHit.hit.reflectedDir[1], 0.6, 'Module 2 Step 2: reflected dy = 0.6', 1e-3);

// Module 2, Step 3: Multiple rebounds & corner collision
const multi = computeMultiReboundTrajectory([4, 3], pdfAngle, 2);
assert(multi.segments.length === 2, 'Module 2 Step 3: computes 2 rebound segments');
assertClose(multi.finalCumulativeMatrix[0][0], -1, 'M_h M_v [0][0] = -1', 1e-6);
assertClose(multi.finalCumulativeMatrix[1][1], -1, 'M_h M_v [1][1] = -1', 1e-6);

const cornerHit = computeSingleReboundTrajectory([5, 5], 45);
assert(cornerHit.hit.boundaryType === 'corner', 'Module 2 Step 3: [5,5] at 45 deg detects corner collision');
const mhMv = multiplyMatrices2x2([[1, 0], [0, -1]], [[-1, 0], [0, 1]]);
assert(mhMv[0][0] === -1 && mhMv[1][1] === -1, 'multiplyMatrices2x2 computes M_h * M_v = -I');

// Module 3, Step 1: Reflection sequence parity & group laws
const seqVV = evaluateReflectionSequence([3, 2], ['V', 'V']);
assert(seqVV.isIdentity && seqVV.finalVector[0] === 3 && seqVV.finalVector[1] === 2, 'Module 3 Step 1: V->V = I');
const seqVH = evaluateReflectionSequence([3, 2], ['V', 'H']);
const seqHV = evaluateReflectionSequence([3, 2], ['H', 'V']);
assert(seqVH.isNegativeIdentity && seqHV.isNegativeIdentity && seqVH.finalVector[0] === -3 && seqVH.finalVector[1] === -2, 'Module 3 Step 1: V->H == H->V == -I');

// Module 3, Step 2: Periodicity check (C=[5,5], theta=0 deg)
const perHoriz = analyzeTrajectoryPeriodicity([5, 5], 0, 4);
assert(perHoriz.isPeriodicWithinWindow && perHoriz.periodicAtStep === 2, 'Module 3 Step 2: horizontal (5,5) repeats complete state at step 2');

// Module 3, Step 3: Unfolded lattice prediction
const predHalf = predictUnfoldedPeriodicity([5, 5], { kind: 'rational', p: 2, q: 1 });
assert(predHalf.classification === 'periodic' && predHalf.p === 2 && predHalf.q === 1, 'Module 3 Step 3: m=1/2 gives p=2, q=1');
assert(predHalf.verticalReflections === 4 && predHalf.horizontalReflections === 2 && predHalf.totalReflections === 6, 'Module 3 Step 3: m=1/2 predicts 4V + 2H = 6 reflections');
assert(predHalf.targetLatticePoint[0] === 45 && predHalf.targetLatticePoint[1] === 25, 'Module 3 Step 3: m=1/2 hits (45, 25)');
const predIrr = predictUnfoldedPeriodicity([5, 5], { kind: 'irrational', value: Math.SQRT2, label: '√2' });
assert(predIrr.classification === 'non-periodic', 'Module 3 Step 3: irrational sqrt(2) classified non-periodic');
const predNum = predictUnfoldedPeriodicity([5, 5], { kind: 'numeric', value: 1.4142 });
assert(predNum.classification === 'inconclusive', 'Module 3 Step 3: decimal approximation classified inconclusive');

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
