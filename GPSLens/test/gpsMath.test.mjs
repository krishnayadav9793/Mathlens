import {
  createPositionVector,
  updatePositionVector,
  subtractVectors,
  calculateDisplacementVector,
  l2Norm,
  calculateEuclideanDistance,
  SPEED_OF_LIGHT_MPS,
  IDEAL_SIGNAL_ASSUMPTIONS,
  convertTime,
  distanceFromTravelTime,
  travelTimeFromDistance,
  distanceErrorFromTimingError,
  analyzeTimingError,
  DEFAULT_SATELLITE_S1,
  DEFAULT_MEASURED_DISTANCE,
  REFERENCE_RECEIVER_POSITIONS,
  getCircleEquation,
  pointOnCircleAtAngle,
  generateCirclePoints,
  isPointOnLocus,
  verifyReferencePositions
} from '../math/index.js';

import {
  GPS_CATEGORIES,
  GPS_FEATURES,
  GPS_VISIBLE_FEATURES,
  GPS_COMING_SOON
} from '../registry.js';

import { GPS_DOCUMENTATION } from '../documentation.js';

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

function assertClose(val, expected, message, epsilon = 1e-6) {
  totalTests++;
  if (typeof val === 'number' && Number.isFinite(val) && Math.abs(val - expected) < epsilon) {
    passedTests++;
    console.log(`  ✓ ${message} (${val} ≈ ${expected})`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${message} (Expected ${expected}, got ${val})`);
  }
}

function assertThrows(fn, message) {
  totalTests++;
  let threw = false;
  try {
    fn();
  } catch {
    threw = true;
  }
  if (threw) {
    passedTests++;
    console.log(`  ✓ ${message}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: Expected error for "${message}"`);
  }
}

console.log('====================================================');
console.log('          GPSLens Phase 1 Math Test Suite           ');
console.log('====================================================\n');

// 1. Position Vectors & Euclidean Distance
console.log('Test Group 1: Position Vectors, Displacement & L2 Norm');
{
  const sat = createPositionVector(1, 2, 'S1');
  const rec = createPositionVector(4, 6, 'R');
  const disp = subtractVectors(rec, sat);
  assert(disp.x === 3 && disp.y === 4, 'Vector subtraction (4,6) - (1,2) = (3,4)');

  const disp2 = calculateDisplacementVector(sat, rec);
  assert(disp2.x === 3 && disp2.y === 4, 'calculateDisplacementVector from S1 to R equals (3,4)');

  assertClose(l2Norm(disp), 5, 'L2 norm of (3,4) equals 5');
  assertClose(calculateEuclideanDistance(sat, rec), 5, 'Euclidean distance between (1,2) and (4,6) equals 5');

  // Zero distance
  const sameA = createPositionVector(4, 4);
  const sameB = createPositionVector(4, 4);
  assert(calculateEuclideanDistance(sameA, sameB) === 0, 'Zero distance between identical points equals 0');
  assert(l2Norm({ x: 0, y: 0 }) === 0, 'L2 norm of zero vector equals 0');

  // Negative coordinates
  const negA = createPositionVector(-3, -4);
  const negB = createPositionVector(0, 0);
  const negDisp = subtractVectors(negB, negA);
  assert(negDisp.x === 3 && negDisp.y === 4, 'Subtraction with negative coordinates (-3,-4) to (0,0) = (3,4)');
  assertClose(calculateEuclideanDistance(negA, negB), 5, 'Euclidean distance from (-3,-4) to (0,0) equals 5');
  assertClose(
    calculateEuclideanDistance([-5, -2], [-1, 1]),
    5,
    'Tuple input with negative coordinates [-5,-2] to [-1,1] has distance 5'
  );

  // Dynamic position updates (immutable)
  const updatedSat = updatePositionVector(sat, 10, -2);
  assert(updatedSat.x === 10 && updatedSat.y === -2 && updatedSat.label === 'S1', 'updatePositionVector updates coordinates and preserves label');
  assert(sat.x === 1 && sat.y === 2, 'updatePositionVector does not mutate original vector');
}

// 2. Signal Travel Time & Speed of Light
console.log('\nTest Group 2: Signal Travel Time & Timing Error');
{
  assert(SPEED_OF_LIGHT_MPS === 299792458, 'Speed of light constant is 299792458 m/s');
  assert(
    IDEAL_SIGNAL_ASSUMPTIONS.synchronizedClocks &&
      IDEAL_SIGNAL_ASSUMPTIONS.idealPropagation &&
      !IDEAL_SIGNAL_ASSUMPTIONS.relativityIncluded,
    'Explicitly documents synchronized clocks, ideal propagation, and no relativity in Phase 1'
  );

  // Unit conversions
  assertClose(convertTime(1, 's', 'ms'), 1000, '1 s = 1000 ms', 1e-9);
  assertClose(convertTime(1, 's', 'us'), 1_000_000, '1 s = 1,000,000 us', 1e-6);
  assertClose(convertTime(1, 's', 'ns'), 1_000_000_000, '1 s = 1,000,000,000 ns', 1e-3);
  assertClose(convertTime(500, 'ns', 'us'), 0.5, '500 ns = 0.5 us', 1e-9);
  assertClose(convertTime(2.5, 'ms', 'us'), 2500, '2.5 ms = 2500 us', 1e-9);

  // d = c * Δt and Δt = d / c
  assertClose(distanceFromTravelTime(1, 's'), 299792458, '1 s travel time equals 299,792,458 m', 1e-6);
  assertClose(distanceFromTravelTime(1, 'ms'), 299792.458, '1 ms travel time equals 299,792.458 m', 1e-6);
  assertClose(distanceFromTravelTime(0, 'us'), 0, '0 us travel time equals 0 m', 1e-9);
  assertClose(travelTimeFromDistance(299792458, 's'), 1, '299,792,458 m takes 1 s', 1e-9);
  assertClose(travelTimeFromDistance(299.792458, 'us'), 1, '299.792458 m takes 1 us', 1e-9);

  // 1-microsecond timing error (~299.79 m)
  const oneUsError = distanceErrorFromTimingError(1, 'us');
  assertClose(oneUsError, 299.792458, '1 us timing error equals 299.792458 m', 1e-6);

  const breakdown = analyzeTimingError(1, 'µs');
  assert(breakdown.distanceErrorRounded2 === 299.79, 'analyzeTimingError(1, "µs") rounds to 299.79 m');
  assertClose(distanceErrorFromTimingError(-1, 'us'), 299.792458, 'Negative timing error uses magnitude', 1e-6);
}

// 3. Single-Satellite Positioning & Circle Locus
console.log('\nTest Group 3: Single-Satellite Positioning & Circle Equation');
{
  const eq = getCircleEquation(DEFAULT_SATELLITE_S1, DEFAULT_MEASURED_DISTANCE);
  assert(eq.center.x === 4 && eq.center.y === 4, 'Default satellite S1 is at (4, 4)');
  assert(eq.radius === 3 && eq.radiusSquared === 9, 'Default measured distance r = 3, r^2 = 9');
  assert(eq.isDegeneratePoint === false, 'r = 3 is a non-degenerate circle');
  assert(eq.implicitText === '(x - 4)² + (y - 4)² = 9', 'Circle equation text is (x - 4)² + (y - 4)² = 9');

  // Verify all four reference receiver positions A, B, C, D
  const refCheck = verifyReferencePositions();
  assert(refCheck.allValid === true && refCheck.results.length === 4, 'All 4 reference positions A, B, C, D lie on locus');
  for (const key of ['A', 'B', 'C', 'D']) {
    const entry = refCheck.results.find((r) => r.key === key);
    assert(entry && entry.onLocus && Math.abs(entry.actualDistance - 3) < 1e-9, `Reference ${key} is exactly 3 units from S1=(4,4)`);
  }

  // Parametric points at 0, 90, 180, 270 degrees match A, B, C, D
  const p0 = pointOnCircleAtAngle(DEFAULT_SATELLITE_S1, 3, 0);
  const p90 = pointOnCircleAtAngle(DEFAULT_SATELLITE_S1, 3, Math.PI / 2);
  const p180 = pointOnCircleAtAngle(DEFAULT_SATELLITE_S1, 3, Math.PI);
  const p270 = pointOnCircleAtAngle(DEFAULT_SATELLITE_S1, 3, (3 * Math.PI) / 2);
  assertClose(p0.x, REFERENCE_RECEIVER_POSITIONS.A.x, 'θ=0 matches A.x = 7');
  assertClose(p0.y, REFERENCE_RECEIVER_POSITIONS.A.y, 'θ=0 matches A.y = 4');
  assertClose(p90.x, REFERENCE_RECEIVER_POSITIONS.B.x, 'θ=π/2 matches B.x = 4');
  assertClose(p90.y, REFERENCE_RECEIVER_POSITIONS.B.y, 'θ=π/2 matches B.y = 7');
  assertClose(p180.x, REFERENCE_RECEIVER_POSITIONS.C.x, 'θ=π matches C.x = 1');
  assertClose(p180.y, REFERENCE_RECEIVER_POSITIONS.C.y, 'θ=π matches C.y = 4');
  assertClose(p270.x, REFERENCE_RECEIVER_POSITIONS.D.x, 'θ=3π/2 matches D.x = 4');
  assertClose(p270.y, REFERENCE_RECEIVER_POSITIONS.D.y, 'θ=3π/2 matches D.y = 1');

  // Circle generation
  const pts = generateCirclePoints(DEFAULT_SATELLITE_S1, 3, 36);
  assert(pts.length === 36, 'generateCirclePoints returns 36 points');
  assert(
    pts.every((pt) => isPointOnLocus(pt, DEFAULT_SATELLITE_S1, 3).onLocus),
    'All 36 generated circle points satisfy ||p - S1||_2 = 3'
  );

  // Arbitrary satellite coordinates & distance
  const customSat = { x: -2, y: 5 };
  const customEq = getCircleEquation(customSat, 5);
  assert(customEq.implicitText === '(x + 2)² + (y - 5)² = 25', 'Arbitrary satellite (-2, 5), r=5 formats equation cleanly');
  const customPts = generateCirclePoints(customSat, 5, 16);
  assert(
    customPts.every((pt) => isPointOnLocus(pt, customSat, 5).onLocus),
    'All 16 generated points for (-2, 5), r=5 lie on the custom circle'
  );

  // Zero distance locus (degenerate point)
  const zeroEq = getCircleEquation(DEFAULT_SATELLITE_S1, 0);
  assert(zeroEq.isDegeneratePoint === true && zeroEq.radiusSquared === 0, 'Zero distance produces degenerate point locus');
  const zeroPts = generateCirclePoints(DEFAULT_SATELLITE_S1, 0, 16);
  assert(zeroPts.length === 1 && zeroPts[0].x === 4 && zeroPts[0].y === 4, 'Zero distance circle returns single point at satellite');
}

// 4. Invalid / Non-Finite Inputs & Error Handling
console.log('\nTest Group 4: Invalid & Non-Finite Input Validation');
{
  assertThrows(() => createPositionVector(NaN, 4), 'Rejects NaN x coordinate');
  assertThrows(() => createPositionVector(4, Infinity), 'Rejects Infinity y coordinate');
  assertThrows(() => createPositionVector('4', 4), 'Rejects string coordinate');
  assertThrows(() => subtractVectors(null, { x: 0, y: 0 }), 'Rejects null vector');
  assertThrows(() => subtractVectors([1], [0, 0]), 'Rejects 1-element tuple');

  assertThrows(() => convertTime(NaN, 's', 'ms'), 'Rejects NaN time value');
  assertThrows(() => convertTime(1, 'hours', 's'), 'Rejects unsupported time unit');
  assertThrows(() => distanceFromTravelTime(-0.5, 's'), 'Rejects negative travel time');
  assertThrows(() => travelTimeFromDistance(-10, 'us'), 'Rejects negative distance in travelTimeFromDistance');
  assertThrows(() => distanceErrorFromTimingError(Infinity, 'us'), 'Rejects Infinity timing error');

  assertThrows(() => getCircleEquation(DEFAULT_SATELLITE_S1, -3), 'Rejects negative circle radius');
  assertThrows(() => getCircleEquation(DEFAULT_SATELLITE_S1, NaN), 'Rejects NaN circle radius');
  assertThrows(() => generateCirclePoints(DEFAULT_SATELLITE_S1, 3, 0), 'Rejects numPoints = 0');
  assertThrows(() => generateCirclePoints(DEFAULT_SATELLITE_S1, 3, 4.5), 'Rejects non-integer numPoints');
  assertThrows(() => pointOnCircleAtAngle(DEFAULT_SATELLITE_S1, 3, -Infinity), 'Rejects -Infinity angle');
}

// 5. Registry & Documentation Integrity
console.log('\nTest Group 5: GPSLens Registry & Documentation Integrity');
{
  assert(GPS_CATEGORIES.length === 1, 'GPSLens category defined');
  assert(GPS_FEATURES.length === 3 && GPS_VISIBLE_FEATURES.length === 3, 'GPSLens registers 3 foundation modules');
  assert(GPS_COMING_SOON.length >= 2, 'GPSLens roadmap placeholders defined');

  for (const feat of GPS_FEATURES) {
    const doc = GPS_DOCUMENTATION[feat.id];
    assert(doc !== undefined, `Documentation exists for ${feat.id}`);
    assert(typeof doc.title === 'string' && doc.title.length > 0, `${feat.id} has valid title`);
    assert(typeof doc.formula === 'string' && doc.formula.length > 0, `${feat.id} has LaTeX formula`);
  }
}

console.log('\n====================================================');
console.log(`Results: ${passedTests} / ${totalTests} tests passed (${failedTests} failed)`);
console.log('====================================================\n');

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('ALL GPSLENS PHASE 1 TESTS PASSED SUCCESSFULLY!\n');
}
