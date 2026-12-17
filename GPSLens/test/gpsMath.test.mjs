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
  verifyReferencePositions,
  TRILATERATION_DEFAULTS,
  formatCircleEquation,
  intersectTwoCircles,
  satisfiesAllCircles,
  solveTrilateration,
  computeSatelliteDistances
} from '../math/index.js';

import {
  GPS_CATEGORIES,
  GPS_FEATURES,
  GPS_VISIBLE_FEATURES,
  GPS_COMING_SOON
} from '../registry.js';

import {
  GPS_DOCUMENTATION
} from '../documentation.js';
import { createPlaneProjector, placeSvgLabels } from '../components/planeUtils.js';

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

// 5. Multi-Satellite Trilateration & Circle Intersections (Step 4)
console.log('\nTest Group 5: Multi-Satellite Trilateration & Circle Intersections');
{
  const { satellites, receiver, distances } = TRILATERATION_DEFAULTS;
  assert(satellites.length === 3 && distances.length === 3, 'Default trilateration has 3 satellites and 3 distances');

  // Stage A: 1 satellite -> infinite
  const stage1 = solveTrilateration([satellites[0]], [distances[0]]);
  assert(stage1.status === 'infinite' && stage1.commonSolution === null, '1 satellite yields infinite locus');

  // Stage B: 2 satellites S1=(0,0), S2=(6,0), r=5 -> (3,4) and (3,-4)
  const stage2 = solveTrilateration([satellites[0], satellites[1]], [5, 5]);
  assert(stage2.status === 'two-candidates', '2 satellites S1=(0,0), S2=(6,0), r=5 yield two-candidates');
  assert(stage2.candidatePoints.length === 2, '2 satellites yield exactly 2 intersection points');
  assertClose(stage2.candidatePoints[0].x, 3, 'First intersection x = 3');
  assertClose(stage2.candidatePoints[0].y, 4, 'First intersection y = 4');
  assertClose(stage2.candidatePoints[1].x, 3, 'Second intersection x = 3');
  assertClose(stage2.candidatePoints[1].y, -4, 'Second intersection y = -4');

  // Stage C: 3 satellites S1=(0,0), S2=(6,0), S3=(0,8), r=5 -> unique (3,4)
  const stage3 = solveTrilateration(satellites, distances);
  assert(stage3.status === 'unique' && stage3.commonSolution !== null, '3 satellites yield unique common solution');
  assertClose(stage3.commonSolution.x, 3, 'Unique solution x = 3');
  assertClose(stage3.commonSolution.y, 4, 'Unique solution y = 4');

  // Dynamic receiver distances
  const dynDists = computeSatelliteDistances(satellites, receiver);
  assertClose(dynDists[0], 5, 'Distance S1(0,0) to R(3,4) = 5');
  assertClose(dynDists[1], 5, 'Distance S2(6,0) to R(3,4) = 5');
  assertClose(dynDists[2], 5, 'Distance S3(0,8) to R(3,4) = 5');

  // Edge cases: disjoint, contained, tangent, coincident
  const disjoint = intersectTwoCircles({ x: 0, y: 0 }, 2, { x: 10, y: 0 }, 2);
  assert(disjoint.status === 'disjoint' && disjoint.points.length === 0, 'Disjoint circles return 0 points');

  const contained = intersectTwoCircles({ x: 0, y: 0 }, 10, { x: 1, y: 0 }, 2);
  assert(contained.status === 'contained' && contained.points.length === 0, 'Contained circles return 0 points');

  const tangentExt = intersectTwoCircles({ x: 0, y: 0 }, 3, { x: 5, y: 0 }, 2);
  assert(tangentExt.status === 'tangent' && tangentExt.points.length === 1, 'Externally tangent circles return 1 point');
  assertClose(tangentExt.points[0].x, 3, 'Tangent intersection x = 3');
  assertClose(tangentExt.points[0].y, 0, 'Tangent intersection y = 0');

  const coincident = intersectTwoCircles({ x: 1, y: 1 }, 4, { x: 1, y: 1 }, 4);
  assert(coincident.status === 'coincident' && coincident.points.length === 0, 'Coincident circles detected');

  // No common 3-circle solution when S3 radius mismatches (pairwise intersections exist)
  const noCommon = solveTrilateration(satellites, [5, 5, 1]);
  assert(noCommon.status === 'no-common-solution' && noCommon.commonSolution === null, 'Mismatched 3rd circle has no common solution');
  assert(
    noCommon.pairwiseIntersections.some((p) => p.points.length > 0),
    'Mismatched 3rd circle case has pairwise intersections'
  );

  // All three circles mutually disjoint: (-6,0), (0,0), (6,0) with r = 0.5 (no pairwise intersections)
  const disjointTri = solveTrilateration(
    [{ x: -6, y: 0 }, { x: 0, y: 0 }, { x: 6, y: 0 }],
    [0.5, 0.5, 0.5]
  );
  assert(disjointTri.status === 'no-common-solution' && disjointTri.commonSolution === null, 'Mutually disjoint 3 circles have no common solution');
  assert(
    disjointTri.pairwiseIntersections.every((p) => p.points.length === 0 && p.status !== 'coincident'),
    'Mutually disjoint 3 circles have zero pairwise intersections'
  );

  // Additional edge cases: internal tangency, concentric disjoint, zero-radius satellites
  const tangentInt = intersectTwoCircles({ x: 0, y: 0 }, 5, { x: 2, y: 0 }, 3);
  assert(tangentInt.status === 'tangent' && tangentInt.points.length === 1, 'Internally tangent circles return 1 point');
  assertClose(tangentInt.points[0].x, 5, 'Internal tangent x = 5');
  assertClose(tangentInt.points[0].y, 0, 'Internal tangent y = 0');

  const concDisjoint = intersectTwoCircles({ x: 0, y: 0 }, 2, { x: 0, y: 0 }, 5);
  assert(concDisjoint.status === 'concentric-disjoint' && concDisjoint.points.length === 0, 'Concentric disjoint circles return 0 points');

  const zeroSat1 = solveTrilateration([{ x: 2, y: 3 }], [0]);
  assert(
    zeroSat1.status === 'unique' &&
      zeroSat1.commonSolution !== null &&
      zeroSat1.commonSolution.x === 2 &&
      zeroSat1.commonSolution.y === 3 &&
      zeroSat1.candidatePoints.length === 1,
    'Zero-radius single satellite returns unique center (2, 3)'
  );

  // One-satellite strictly positive radii must always yield infinite solutions (never collapsed by tolerance)
  for (const smallRadius of [1e-7, 1e-9, 1e-6, 1, Number.MIN_VALUE]) {
    const res = solveTrilateration([{ x: 0, y: 0 }], [smallRadius]);
    assert(
      res.status === 'infinite' &&
        res.commonSolution === null &&
        res.candidatePoints.length === 0,
      `One satellite with positive radius ${smallRadius} yields infinite solutions`
    );
  }

  assertThrows(() => solveTrilateration([{ x: 0, y: 0 }], [-1e-7]), 'Rejects negative radius -1e-7 in solveTrilateration');
  assertThrows(() => solveTrilateration([{ x: 0, y: 0 }], [-1]), 'Rejects negative radius -1 in solveTrilateration');
  assertThrows(() => solveTrilateration([{ x: 0, y: 0 }], [NaN]), 'Rejects NaN radius in solveTrilateration');
  assertThrows(() => solveTrilateration([{ x: 0, y: 0 }], [Infinity]), 'Rejects Infinity radius in solveTrilateration');
  assertThrows(() => solveTrilateration([{ x: 0, y: 0 }], [-Infinity]), 'Rejects -Infinity radius in solveTrilateration');

  const zeroPair = intersectTwoCircles({ x: 2, y: 3 }, 0, { x: 2, y: 3 }, 0);
  assert(zeroPair.status === 'single-point' && zeroPair.points.length === 1, 'Two coincident zero-radius satellites return single-point');

  const zeroOnCircle = intersectTwoCircles({ x: 0, y: 0 }, 0, { x: 1, y: 0 }, 1);
  assert(zeroOnCircle.status === 'tangent' && zeroOnCircle.points.length === 1, 'Zero-radius circle on the other circle returns its one shared point');
  assert(zeroOnCircle.points[0].x === 0 && zeroOnCircle.points[0].y === 0, 'Zero-radius intersection is exactly the point-circle center');
  const zeroOffCircle = intersectTwoCircles({ x: 0, y: 0 }, 0, { x: 2, y: 0 }, 1);
  assert(zeroOffCircle.points.length === 0 && zeroOffCircle.status === 'disjoint', 'Zero-radius point outside the circle has no intersection');
  const tinyUnequalConcentric = intersectTwoCircles({ x: 0, y: 0 }, 1e-200, { x: 0, y: 0 }, 2e-200);
  assert(tinyUnequalConcentric.status === 'concentric-disjoint', 'Tiny concentric circles with unequal radii remain disjoint');

  const internalDisjoint = intersectTwoCircles({ x: 0, y: 0 }, 5, { x: 1, y: 0 }, 1);
  assert(internalDisjoint.status === 'contained' && internalDisjoint.points.length === 0, 'Strictly contained circles do not report an intersection');
  const externalDisjoint = intersectTwoCircles({ x: 0, y: 0 }, 1, { x: 3, y: 0 }, 1);
  assert(externalDisjoint.status === 'disjoint' && externalDisjoint.points.length === 0, 'Externally separated circles do not report an intersection');

  const smallThreeSat = solveTrilateration(
    [{ x: 0, y: 0 }, { x: 6e-200, y: 0 }, { x: 0, y: 8e-200 }],
    [5e-200, 5e-200, 5e-200]
  );
  assert(smallThreeSat.status === 'unique' && smallThreeSat.commonSolution !== null, 'Three-satellite trilateration remains solvable at 1e-200 scale');
  assert(Math.abs(smallThreeSat.commonSolution.x / 1e-200 - 3) < 1e-12, 'Tiny trilateration x coordinate matches scale-normalized solution');
  assert(Math.abs(smallThreeSat.commonSolution.y / 1e-200 - 4) < 1e-12, 'Tiny trilateration y coordinate matches scale-normalized solution');
  assert(satisfiesAllCircles({ x: 3e-200, y: 4e-200 }, [{ x: 0, y: 0 }], [5e-200]), 'Circle satisfaction uses a meaningful relative tolerance at tiny scales');
  assert(satisfiesAllCircles({ x: 3e200, y: 4e200 }, [{ x: 0, y: 0 }], [5e200]), 'Circle satisfaction uses a meaningful relative tolerance at large scales');

  assertThrows(
    () => intersectTwoCircles({ x: -1e308, y: 0 }, 1, { x: 1e308, y: 0 }, 1),
    'Rejects finite coordinates whose center separation overflows the representable range'
  );
  assertThrows(
    () => intersectTwoCircles({ x: 1.35e308, y: 0 }, 1e308, { x: 1.35e308, y: 7e307 }, 1e308),
    'Rejects finite circle inputs whose intersection coordinate overflows'
  );
  assertThrows(
    () => satisfiesAllCircles({ x: 0, y: 0 }, [{ x: 0, y: 0 }], [Infinity]),
    'Rejects non-finite distances in satisfiesAllCircles'
  );
  assertThrows(
    () => satisfiesAllCircles({ x: 1e308, y: 0 }, [{ x: -1e308, y: 0 }], [1]),
    'Rejects non-finite computed point-to-satellite distance'
  );
  assertThrows(
    () => satisfiesAllCircles({ x: 0, y: 0 }, [{ x: 0, y: 0 }], []),
    'Rejects mismatched circle and distance arrays'
  );
  assertThrows(
    () => satisfiesAllCircles({ x: 0, y: 0 }, [{ x: 0, y: 0 }], [1], NaN),
    'Rejects NaN tolerance in satisfiesAllCircles'
  );
  assertThrows(
    () => satisfiesAllCircles({ x: 1e308, y: 0 }, [{ x: 0, y: 0 }], [1e308], 1e308),
    'Rejects effective tolerance overflow instead of silently accepting a circle match'
  );

  const maxFinite = intersectTwoCircles({ x: 0, y: 0 }, 1e308, { x: 1e308, y: 0 }, 1e308);
  assert(maxFinite.status === 'two-intersections', 'Circles near the largest finite radius retain two-point classification');
  assert(maxFinite.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)), 'Largest finite-radius intersections contain only finite coordinates');
  assert(Math.abs(maxFinite.points[0].x / 1e308 - 0.5) < 1e-14, 'Largest finite-radius midpoint coordinate is scale accurate');
  assert(Math.abs(maxFinite.points[0].y / 1e308 - Math.sqrt(0.75)) < 1e-14, 'Largest finite-radius chord height is scale accurate');

  const subnormalGap = intersectTwoCircles({ x: 0, y: 0 }, 1, { x: Number.MIN_VALUE, y: 0 }, 1);
  assert(subnormalGap.status === 'two-intersections' && subnormalGap.points.length === 2, 'Subnormal center gap does not collapse equal positive-radius circles');
  assert(subnormalGap.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)), 'Subnormal-gap intersection coordinates remain finite');

  // Epsilon & tolerance validation (negative rejected, zero & positive supported)
  assertThrows(() => intersectTwoCircles({ x: 0, y: 0 }, 5, { x: 6, y: 0 }, 5, -1e-9), 'Rejects negative epsilon in intersectTwoCircles');
  assertThrows(() => intersectTwoCircles({ x: 0, y: 0 }, 5, { x: 0, y: 0 }, 5, -1), 'Rejects negative epsilon for coincident centers');
  assertThrows(() => satisfiesAllCircles({ x: 3, y: 4 }, satellites, distances, -1e-6), 'Rejects negative tolerance in satisfiesAllCircles');
  assertThrows(() => solveTrilateration(satellites, distances, -0.1), 'Rejects negative tolerance in solveTrilateration');

  const zeroEpsCoincident = intersectTwoCircles({ x: 1, y: 1 }, 4, { x: 1, y: 1 }, 4, 0);
  assert(zeroEpsCoincident.status === 'coincident', 'Zero epsilon preserves coincident circle classification');

  const zeroTolSolve = solveTrilateration(satellites, distances, 0);
  assert(zeroTolSolve.status === 'unique' && zeroTolSolve.commonSolution.x === 3 && zeroTolSolve.commonSolution.y === 4, 'Zero tolerance solves exact (3, 4) triangle');

  const posEpsCoincident = intersectTwoCircles({ x: 1, y: 1 }, 4, { x: 1, y: 1 }, 4 + 1e-10, 1e-6);
  assert(posEpsCoincident.status === 'concentric-disjoint', 'Concentric circles with any unequal radii remain disjoint, regardless of epsilon');

  // --- Codex Audit Counterexamples & Scale-Invariant Regression Tests ---
  // Defect A: Exactly coincident positive-radius circles (0,0), r=1 and (0,0), r=1
  const exactCoincident = intersectTwoCircles({ x: 0, y: 0 }, 1, { x: 0, y: 0 }, 1);
  assert(
    exactCoincident.status === 'coincident' && exactCoincident.points.length === 0,
    'Defect A: Coincident (0,0) r=1 circles return coincident (infinite), not single-point'
  );
  const exactCoincidentSolve = solveTrilateration([{ x: 0, y: 0 }, { x: 0, y: 0 }], [1, 1]);
  assert(
    exactCoincidentSolve.status === 'infinite' && exactCoincidentSolve.commonSolution === null,
    'Defect A: solveTrilateration on coincident (0,0) r=1 circles returns infinite'
  );

  // Defect A: Nearly coincident but mathematically distinct centers (0,0) and (1e-10,0), r=1
  const nearCoincident = intersectTwoCircles({ x: 0, y: 0 }, 1, { x: 1e-10, y: 0 }, 1);
  assert(
    nearCoincident.status === 'two-intersections' &&
      nearCoincident.points.length === 2 &&
      nearCoincident.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)),
    'Defect A: Nearly coincident distinct centers (1e-10 apart) return two finite intersections'
  );
  assertClose(nearCoincident.points[0].x, 0.5e-10, 'Near-coincident intersection x = 0.5e-10', 1e-12);
  assertClose(nearCoincident.points[0].y, 1, 'Near-coincident intersection y ≈ 1', 1e-12);

  // Defect B: Coincident & secant circles with extremely small positive radii (1e-10, 1e-9, 1e-7, 1e-6)
  for (const rTiny of [1e-10, 1e-9, 1e-7, 1e-6]) {
    const tinyCoinc = intersectTwoCircles({ x: 0, y: 0 }, rTiny, { x: 0, y: 0 }, rTiny);
    assert(
      tinyCoinc.status === 'coincident' && tinyCoinc.points.length === 0,
      `Defect B: Coincident circles with r=${rTiny} return coincident, not single-point`
    );

    const tinySecant = intersectTwoCircles({ x: 0, y: 0 }, rTiny, { x: rTiny, y: 0 }, rTiny);
    assert(
      tinySecant.status === 'two-intersections' &&
        tinySecant.points.length === 2 &&
        tinySecant.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)),
      `Defect B/D: Secant circles at scale r=${rTiny} return two finite intersections (not tangent)`
    );
  }

  // Defect C: Very large finite coordinates and radii (1e200) without overflow/NaN
  const largeRes = intersectTwoCircles({ x: 0, y: 0 }, 1e200, { x: 1e200, y: 0 }, 1e200);
  assert(
    largeRes.status === 'two-intersections' &&
      largeRes.points.length === 2 &&
      largeRes.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)),
    'Defect C: (0,0) and (1e200,0) with r=1e200 yields two finite intersection points'
  );
  assert(
    Math.abs(largeRes.points[0].x - 5e199) < 1e186 &&
      Math.abs(largeRes.points[0].y - Math.sqrt(0.75) * 1e200) < 1e186,
    'Defect C: Large-scale intersection coordinates match analytical values'
  );

  // Defect C: 3-satellite large-scale trilateration (0,0), (6e200,0), (0,8e200) with r=5e200 -> (3e200, 4e200)
  const largeTri = solveTrilateration(
    [{ x: 0, y: 0 }, { x: 6e200, y: 0 }, { x: 0, y: 8e200 }],
    [5e200, 5e200, 5e200]
  );
  assert(
    largeTri.status === 'unique' &&
      largeTri.commonSolution !== null &&
      Number.isFinite(largeTri.commonSolution.x) &&
      Number.isFinite(largeTri.commonSolution.y),
    'Defect C: 3-satellite 1e200 trilateration yields finite unique solution'
  );

  // Defect C: Very small scale (1e-200) without underflow to zero
  const tinyUnderflowSafe = intersectTwoCircles({ x: 0, y: 0 }, 1e-200, { x: 1e-200, y: 0 }, 1e-200);
  assert(
    tinyUnderflowSafe.status === 'two-intersections' &&
      tinyUnderflowSafe.points.length === 2 &&
      tinyUnderflowSafe.points[0].y > 0 &&
      tinyUnderflowSafe.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)),
    'Defect C: 1e-200 scale circles compute non-zero finite intersections without underflow'
  );

  // Defect D: Nearly tangent but non-tangent secant circles (r=1, d=2 - 1e-6)
  const nearTangentSecant = intersectTwoCircles({ x: 0, y: 0 }, 1, { x: 2 - 1e-6, y: 0 }, 1);
  assert(
    nearTangentSecant.status === 'two-intersections' &&
      nearTangentSecant.points.length === 2 &&
      nearTangentSecant.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)),
    'Defect D: Nearly tangent non-tangent circles (d = 2 - 1e-6) return two intersections'
  );

  // Near-tangent Case A: (0,0) r=1 and (1.9999999999, 0) r=1 -> two intersection points
  const nearSecant1e10 = intersectTwoCircles({ x: 0, y: 0 }, 1, { x: 1.9999999999, y: 0 }, 1);
  assert(
    nearSecant1e10.status === 'two-intersections' &&
      nearSecant1e10.points.length === 2 &&
      nearSecant1e10.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)),
    'Near-tangent Case A: (0,0) r=1 and (1.9999999999,0) r=1 return two finite intersections'
  );
  assertClose(nearSecant1e10.points[0].x, 0.99999999995, 'Near-tangent Case A x = 0.99999999995', 1e-12);
  assertClose(nearSecant1e10.points[0].y, Math.sqrt(1 - 0.99999999995 * 0.99999999995), 'Near-tangent Case A y1 > 0', 1e-9);
  assertClose(nearSecant1e10.points[1].y, -Math.sqrt(1 - 0.99999999995 * 0.99999999995), 'Near-tangent Case A y2 < 0', 1e-9);

  // Near-tangent Case B: (0,0) r=1 and (2.0000000001, 0) r=1 -> disjoint (0 intersections)
  const nearDisjoint1e10 = intersectTwoCircles({ x: 0, y: 0 }, 1, { x: 2.0000000001, y: 0 }, 1);
  assert(
    nearDisjoint1e10.status === 'disjoint' && nearDisjoint1e10.points.length === 0,
    'Near-tangent Case B: (0,0) r=1 and (2.0000000001,0) r=1 return disjoint (0 intersections)'
  );

  // Defect D: Genuine small-scale external tangency (r=1e-10, d=2e-10)
  const tinyTangent = intersectTwoCircles({ x: 0, y: 0 }, 1e-10, { x: 2e-10, y: 0 }, 1e-10);
  assert(
    tinyTangent.status === 'tangent' &&
      tinyTangent.points.length === 1 &&
      Number.isFinite(tinyTangent.points[0].x) &&
      Number.isFinite(tinyTangent.points[0].y),
    'Defect D: Genuine small-scale external tangency returns 1 finite tangent point'
  );

  const eq = formatCircleEquation({ x: 6, y: 0 }, 5);
  assert(eq.text === '(x - 6)² + (y - 0)² = 25', 'formatCircleEquation formats (x - 6)² + (y - 0)² = 25');
}

// 6. Registry & Documentation Integrity
console.log('\nTest Group 6: GPSLens Registry & Documentation Integrity');
{
  assert(GPS_CATEGORIES.length === 1, 'GPSLens category defined');
  assert(GPS_FEATURES.length === 4 && GPS_VISIBLE_FEATURES.length === 4, 'GPSLens registers 4 modules');
  assert(GPS_COMING_SOON.length >= 1, 'GPSLens roadmap placeholders defined');

  for (const feat of GPS_FEATURES) {
    const doc = GPS_DOCUMENTATION[feat.id];
    assert(doc !== undefined, `Documentation exists for ${feat.id}`);
    assert(typeof doc.title === 'string' && doc.title.length > 0, `${feat.id} has valid title`);
    assert(typeof doc.formula === 'string' && doc.formula.length > 0, `${feat.id} has LaTeX formula`);
  }
}

// 7. SVG Label Collision Avoidance (Step 4 TrilaterationPlane)
console.log('\nTest Group 7: SVG Label Placement Collision Avoidance');
{
  const { size, padding, toSvgX, toSvgY } = createPlaneProjector(-8, 14, 0.5);
  const bounds = { minX: padding + 4, maxX: size - padding - 4, minY: padding + 4, maxY: size - padding - 4 };

  // Case A: External tangency Solution (3, 0) & S2 (5, 0)
  const caseA = placeSvgLabels(
    [
      { id: 'sat-S1', ax: toSvgX(0), ay: toSvgY(0), text: 'S1 (0, 0)', fontSize: 11, priority: 1 },
      { id: 'sat-S2', ax: toSvgX(5), ay: toSvgY(0), text: 'S2 (5, 0)', fontSize: 11, priority: 1 },
      { id: 'solution', ax: toSvgX(3), ay: toSvgY(0), text: 'Solution (3, 0)', fontSize: 11, priority: 2 }
    ],
    [
      { x: toSvgX(0), y: toSvgY(0), r: 12 },
      { x: toSvgX(5), y: toSvgY(0), r: 12 },
      { x: toSvgX(3), y: toSvgY(0), r: 12 }
    ],
    bounds
  );
  assert(
    Math.abs(caseA.solution.y - caseA['sat-S2'].y) >= 18 || Math.abs(caseA.solution.x - caseA['sat-S2'].x) >= 60,
    'Case A: Solution (3, 0) label avoids S2 (5, 0) label'
  );

  // Case C: 3 coincident satellites at (0, 0)
  const caseC = placeSvgLabels(
    [
      { id: 'sat-S1', ax: toSvgX(0), ay: toSvgY(0), text: 'S1 (0, 0)', fontSize: 11, priority: 1 },
      { id: 'sat-S2', ax: toSvgX(0), ay: toSvgY(0), text: 'S2 (0, 0)', fontSize: 11, priority: 1 },
      { id: 'sat-S3', ax: toSvgX(0), ay: toSvgY(0), text: 'S3 (0, 0)', fontSize: 11, priority: 1 }
    ],
    [{ x: toSvgX(0), y: toSvgY(0), r: 12 }],
    bounds
  );
  const ys = [caseC['sat-S1'].y, caseC['sat-S2'].y, caseC['sat-S3'].y];
  const xs = [caseC['sat-S1'].x, caseC['sat-S2'].x, caseC['sat-S3'].x];
  assert(
    new Set(ys.map((y, i) => `${Math.round(xs[i])},${Math.round(y)}`)).size === 3,
    'Case C: 3 coincident satellites receive 3 distinct non-overlapping label positions'
  );

  // Step 1 bottom-edge labels R=(-6,-6) and R=(8,-6) stay clamped inside plot bounds (above x-axis ticks)
  const step1Proj = createPlaneProjector(-6, 8, 0.5);
  const step1Bounds = {
    minX: step1Proj.padding + 4,
    maxX: step1Proj.size - step1Proj.padding - 4,
    minY: step1Proj.padding + 4,
    maxY: step1Proj.size - step1Proj.padding - 4
  };
  const bottomLeft = placeSvgLabels(
    [
      { id: 'sat', ax: step1Proj.toSvgX(1), ay: step1Proj.toSvgY(2), text: 'S (1, 2)', fontSize: 11, priority: 1 },
      { id: 'rec', ax: step1Proj.toSvgX(-6), ay: step1Proj.toSvgY(-6), text: 'R (-6, -6)', fontSize: 11, priority: 2 }
    ],
    [
      { x: step1Proj.toSvgX(1), y: step1Proj.toSvgY(2), r: 14 },
      { x: step1Proj.toSvgX(-6), y: step1Proj.toSvgY(-6), r: 12 }
    ],
    step1Bounds
  );
  assert(
    bottomLeft.rec.y <= step1Bounds.maxY - 3,
    'Step 1 bottom-left R(-6, -6) label stays inside plot bounds above x-axis ticks'
  );
  const bottomRight = placeSvgLabels(
    [
      { id: 'sat', ax: step1Proj.toSvgX(1), ay: step1Proj.toSvgY(2), text: 'S (1, 2)', fontSize: 11, priority: 1 },
      { id: 'rec', ax: step1Proj.toSvgX(8), ay: step1Proj.toSvgY(-6), text: 'R (8, -6)', fontSize: 11, priority: 2 }
    ],
    [
      { x: step1Proj.toSvgX(1), y: step1Proj.toSvgY(2), r: 14 },
      { x: step1Proj.toSvgX(8), y: step1Proj.toSvgY(-6), r: 12 }
    ],
    step1Bounds
  );
  assert(
    bottomRight.rec.y <= step1Bounds.maxY - 3,
    'Step 1 bottom-right R(8, -6) label stays inside plot bounds above x-axis ticks'
  );
}

console.log('\n====================================================');
console.log(`Results: ${passedTests} / ${totalTests} tests passed (${failedTests} failed)`);
console.log('====================================================\n');

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('ALL GPSLENS PHASE 1 TESTS PASSED SUCCESSFULLY!\n');
}
