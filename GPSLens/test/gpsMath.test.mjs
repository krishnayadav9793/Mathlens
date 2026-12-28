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
  computeSatelliteDistances,
  deriveLinearTrilaterationSystem,
  GEOMETRY_PRESETS,
  computeMatrixRank2x2,
  computeConditionNumber2x2,
  analyzeSatelliteGeometry,
  POSITIONING_3D_DEFAULTS,
  normalizeVector3D,
  calculateEuclideanDistance3D,
  computeSatelliteDistances3D,
  formatSphereEquation,
  intersectTwoSpheres3D,
  intersectThreeSpheres3D,
  areSatellitesNonCoplanar,
  solve3DPositioning,
  CLOCK_BIAS_DEFAULTS,
  clockBiasDistanceMeters,
  clockBiasUsFromDistance,
  computePseudoranges,
  solvePseudorangeSystem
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
  assert(GPS_FEATURES.length === 9 && GPS_VISIBLE_FEATURES.length === 9, 'GPSLens registers 9 modules (GPS 01–GPS 09: Steps 1-4, PDF 6-9.5)');
  assert(Array.isArray(GPS_COMING_SOON) && GPS_COMING_SOON.length === 0, 'GPSLens roadmap has no pending coming-soon items (all 9 lessons registered: GPS 01–GPS 09)');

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

// ====================================================
// TEST GROUP 8: Linear Algebra Trilateration (AX = b)
// ====================================================
console.log('\nTest Group 8: Linear Algebra Trilateration (AX = b & X = A^-1 b)');
{
  const pdfSys = deriveLinearTrilaterationSystem(
    TRILATERATION_DEFAULTS.satellites,
    TRILATERATION_DEFAULTS.distances
  );
  assert(pdfSys.linearEquations.length === 2, 'Derives 2 linear equations from 3 circle equations');
  assert(pdfSys.linearEquations[0].text === '12x = 36', 'Eq 2 - Eq 1 derives 12x = 36');
  assert(pdfSys.linearEquations[1].text === '16y = 64', 'Eq 3 - Eq 1 derives 16y = 64');
  assertClose(pdfSys.A[0][0], 12, 'A[0][0] = 12', 1e-12);
  assertClose(pdfSys.A[0][1], 0, 'A[0][1] = 0', 1e-12);
  assertClose(pdfSys.A[1][0], 0, 'A[1][0] = 0', 1e-12);
  assertClose(pdfSys.A[1][1], 16, 'A[1][1] = 16', 1e-12);
  assertClose(pdfSys.b[0], 36, 'b[0] = 36', 1e-12);
  assertClose(pdfSys.b[1], 64, 'b[1] = 64', 1e-12);
  assert(pdfSys.isInvertible === true, 'PDF default matrix A is invertible');
  assertClose(pdfSys.inverse[0][0], 1 / 12, 'A^-1[0][0] = 1/12', 1e-12);
  assertClose(pdfSys.inverse[0][1], 0, 'A^-1[0][1] = 0', 1e-12);
  assertClose(pdfSys.inverse[1][0], 0, 'A^-1[1][0] = 0', 1e-12);
  assertClose(pdfSys.inverse[1][1], 1 / 16, 'A^-1[1][1] = 1/16', 1e-12);
  assert(
    pdfSys.latex.inverse.includes('\\frac{1}{12}') && pdfSys.latex.inverse.includes('\\frac{1}{16}'),
    'A^-1 LaTeX formats exact fractions 1/12 and 1/16'
  );
  assertClose(pdfSys.solution.x, 3, 'X = A^-1 b yields x = 3', 1e-12);
  assertClose(pdfSys.solution.y, 4, 'X = A^-1 b yields y = 4', 1e-12);

  // Dynamic update when satellite positions change: S1=(1,1), S2=(5,1), S3=(1,7), R=(2,4)
  const movedSats = [
    { x: 1, y: 1 },
    { x: 5, y: 1 },
    { x: 1, y: 7 }
  ];
  const movedDists = computeSatelliteDistances(movedSats, { x: 2, y: 4 });
  const movedSys = deriveLinearTrilaterationSystem(movedSats, movedDists);
  assert(movedSys.isInvertible === true, 'Moved satellite configuration matrix is invertible');
  assertClose(movedSys.A[0][0], 8, 'Moved sats A[0][0] = 8', 1e-12);
  assertClose(movedSys.A[1][1], 12, 'Moved sats A[1][1] = 12', 1e-12);
  assertClose(movedSys.solution.x, 2, 'Moved sats X solves to x = 2', 1e-9);
  assertClose(movedSys.solution.y, 4, 'Moved sats X solves to y = 4', 1e-9);

  // Dynamic update when distances change: S1=(0,0), S2=(6,0), S3=(0,8), d=[sqrt(5), sqrt(29), sqrt(53)] -> P=(2,1)
  const customDists = [Math.hypot(2, 1), Math.hypot(-4, 1), Math.hypot(2, -7)];
  const customSys = deriveLinearTrilaterationSystem(TRILATERATION_DEFAULTS.satellites, customDists);
  assertClose(customSys.b[0], 24, 'Updated distances update b[0] = 24', 1e-9);
  assertClose(customSys.b[1], 16, 'Updated distances update b[1] = 16', 1e-9);
  assertClose(customSys.solution.x, 2, 'Updated distances solve X.x = 2', 1e-9);
  assertClose(customSys.solution.y, 1, 'Updated distances solve X.y = 1', 1e-9);

  // Singular / collinear configuration: S1=(0,0), S2=(6,0), S3=(3,0) -> det(A) = 0
  const singularSys = deriveLinearTrilaterationSystem(
    [
      { x: 0, y: 0 },
      { x: 6, y: 0 },
      { x: 3, y: 0 }
    ],
    [5, 5, 4]
  );
  assert(singularSys.isInvertible === false, 'Collinear satellites produce singular matrix A');
  assert(singularSys.inverse === null, 'Singular matrix does not return a misleading inverse');
  assert(singularSys.solution === null, 'Singular matrix does not return a misleading solution');
  assert(singularSys.latex.inverse === null, 'Singular matrix inverse LaTeX is null');

  // Degenerate all-coincident satellites: A = 0
  const zeroSys = deriveLinearTrilaterationSystem(
    [
      { x: 2, y: 2 },
      { x: 2, y: 2 },
      { x: 2, y: 2 }
    ],
    [3, 3, 3]
  );
  assert(zeroSys.isInvertible === false, 'All-coincident satellites produce singular zero matrix');
  assert(zeroSys.inverse === null, 'Zero matrix inverse is null');

  // Invalid inputs
  assertThrows(
    () => deriveLinearTrilaterationSystem([{ x: 0, y: 0 }, { x: 6, y: 0 }], [5, 5]),
    'Rejects fewer than 3 satellites'
  );
  assertThrows(
    () => deriveLinearTrilaterationSystem(TRILATERATION_DEFAULTS.satellites, [5, -1, 5]),
    'Rejects negative distance'
  );
  assertThrows(
    () => deriveLinearTrilaterationSystem([{ x: NaN, y: 0 }, { x: 6, y: 0 }, { x: 0, y: 8 }], [5, 5, 5]),
    'Rejects NaN satellite coordinate'
  );
}

// ====================================================
// TEST GROUP 9: Step 6 — Satellite Geometry & Numerical Stability
// ====================================================
console.log('\nTest Group 9: Step 6 — Satellite Geometry, Rank & Stability');
{
  // 1. Case 1: Non-collinear PDF example
  const case1 = analyzeSatelliteGeometry(
    GEOMETRY_PRESETS.nonCollinear.satellites,
    GEOMETRY_PRESETS.nonCollinear.receiver
  );
  assert(case1.classification === 'non-collinear', 'Case 1 classified as non-collinear');
  assertClose(case1.determinant, 192, 'Case 1 det(A) = 192', 1e-12);
  assert(case1.rank === 2, 'Case 1 rank(A) = 2');
  assert(case1.isInvertible === true, 'Case 1 is invertible');
  assertClose(case1.linearSystem.solution.x, 3, 'Case 1 solution x = 3', 1e-12);
  assertClose(case1.linearSystem.solution.y, 4, 'Case 1 solution y = 4', 1e-12);

  // 2. Case 2: Collinear PDF example S1=(0,0), S2=(6,0), S3=(3,0), P=(3,4)
  const case2 = analyzeSatelliteGeometry(
    GEOMETRY_PRESETS.collinear.satellites,
    GEOMETRY_PRESETS.collinear.receiver
  );
  assert(case2.classification === 'collinear', 'Case 2 classified as collinear');
  assertClose(case2.distances[0], 5, 'Case 2 d1 = 5', 1e-12);
  assertClose(case2.distances[1], 5, 'Case 2 d2 = 5', 1e-12);
  assertClose(case2.distances[2], 4, 'Case 2 d3 = 4', 1e-12);
  assertClose(case2.linearSystem.A[0][0], 12, 'Case 2 A[0][0] = 12', 1e-12);
  assertClose(case2.linearSystem.A[1][0], 6, 'Case 2 A[1][0] = 6', 1e-12);
  assertClose(case2.linearSystem.A[1][1], 0, 'Case 2 A[1][1] = 0', 1e-12);
  assertClose(case2.linearSystem.b[0], 36, 'Case 2 b[0] = 36', 1e-12);
  assertClose(case2.linearSystem.b[1], 18, 'Case 2 b[1] = 18', 1e-12);
  assertClose(case2.determinant, 0, 'Case 2 det(A) = 0', 1e-12);
  assert(case2.rank === 1, 'Case 2 rank(A) = 1');
  assert(case2.isInvertible === false, 'Case 2 inverse does not exist');
  assert(case2.linearSystem.inverse === null, 'Case 2 inverse is null');
  assert(case2.circleSolution.candidatePoints.length === 2, 'Case 2 circle intersections give 2 points');

  // 3. Case 3: Nearly collinear S3=(3, h) -> det(A) = 24h
  for (const h of [0.25, 0.1, 0.05, -0.1]) {
    const case3 = analyzeSatelliteGeometry(
      [{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 3, y: h }],
      { x: 3, y: 4 }
    );
    assertClose(case3.determinant, 24 * h, `Case 3 det(A) = 24*${h}`, 1e-12);
    assert(case3.rank === 2, `Case 3 (h=${h}) rank(A) = 2`);
    assert(case3.isInvertible === true, `Case 3 (h=${h}) is invertible`);
    assert(case3.classification === 'nearly-collinear', `Case 3 (h=${h}) classified as nearly-collinear`);
    assertClose(case3.linearSystem.solution.x, 3, `Case 3 (h=${h}) exact solution x = 3`, 1e-9);
    assertClose(case3.linearSystem.solution.y, 4, `Case 3 (h=${h}) exact solution y = 4`, 1e-9);
  }

  // 4. Measurement error propagation: amplification is much larger at h=0.1 than h=8
  const errWell = analyzeSatelliteGeometry(
    [{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 3, y: 8 }],
    { x: 3, y: 4 },
    0.1
  );
  const errNear = analyzeSatelliteGeometry(
    [{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 3, y: 0.1 }],
    { x: 3, y: 4 },
    0.1
  );
  assert(
    errNear.errorAnalysis.positionError > errWell.errorAnalysis.positionError * 10,
    'Nearly collinear (h=0.1) amplifies 0.1 range error >10x more than well-separated (h=8)'
  );
  assert(
    errNear.errorAnalysis.amplificationRatio > 10,
    'Nearly collinear amplification ratio exceeds 10x'
  );

  // 5. Scale-aware rank check: small scale non-singular matrix must NOT be classified as rank 1
  const tinyWell = analyzeSatelliteGeometry(
    [{ x: 0, y: 0 }, { x: 6e-6, y: 0 }, { x: 0, y: 8e-6 }],
    { x: 3e-6, y: 4e-6 }
  );
  assert(tinyWell.rank === 2, 'Scale-aware rank preserves rank 2 at 1e-6 scale');
  assert(tinyWell.isInvertible === true, 'Scale-aware invertibility holds at 1e-6 scale');
  assert(tinyWell.classification === 'non-collinear', 'Condition number is scale-invariant at 1e-6 scale');

  // 6. Rank 0 for zero matrix & Infinity condition number when singular
  assert(computeMatrixRank2x2([[0, 0], [0, 0]]) === 0, 'Zero 2x2 matrix has rank 0');
  assert(computeConditionNumber2x2([[12, 0], [6, 0]], 0, false) === Infinity, 'Singular condition number is Infinity');

  // 7. Invalid inputs
  assertThrows(
    () => analyzeSatelliteGeometry([{ x: 0, y: 0 }, { x: 6, y: 0 }], { x: 3, y: 4 }),
    'Rejects fewer than 3 satellites in analyzeSatelliteGeometry'
  );
  assertThrows(
    () => analyzeSatelliteGeometry(GEOMETRY_PRESETS.nonCollinear.satellites, { x: 3, y: 4 }, NaN),
    'Rejects NaN measurementError'
  );
}

// ====================================================
// TEST GROUP 10: Step 7 — 3D Positioning & Sphere Intersections
// ====================================================
console.log('\nTest Group 10: Step 7 — 3D Positioning & Intersection of Spheres');
{
  const { receiver, satellites } = POSITIONING_3D_DEFAULTS;
  const dists = computeSatelliteDistances3D(satellites, receiver);
  assertClose(dists[0], 6, 'Default 3D d1 = 6', 1e-12);
  assertClose(dists[1], 6, 'Default 3D d2 = 6', 1e-12);
  assertClose(dists[2], 6, 'Default 3D d3 = 6', 1e-12);
  assertClose(dists[3], 10, 'Default 3D d4 = 10', 1e-12);

  const sphEq = formatSphereEquation(satellites[0], dists[0]);
  assert(
    sphEq.text === '(x - 3)² + (y - 4)² + (z - 6)² = 36',
    'formatSphereEquation formats (x - 3)² + (y - 4)² + (z - 6)² = 36'
  );

  // 1 satellite -> sphere surface
  const res1 = solve3DPositioning(satellites.slice(0, 1), dists.slice(0, 1));
  assert(res1.status === 'sphere' && res1.possiblePositionsLabel === 'Surface of a sphere', '1 sat returns sphere surface');

  // 2 satellites -> intersection circle (radius = sqrt(18))
  const res2 = solve3DPositioning(satellites.slice(0, 2), dists.slice(0, 2));
  assert(res2.status === 'circle' && res2.intersectionCircle !== null, '2 sats return intersection circle');
  assertClose(res2.intersectionCircle.radius, Math.sqrt(18), '2-sphere circle radius = sqrt(18)', 1e-10);

  // 3 satellites -> up to 2 points: (3,4,0) and (7,8,4)
  const res3 = solve3DPositioning(satellites.slice(0, 3), dists.slice(0, 3));
  assert(res3.status === 'two-points' && res3.candidatePoints.length === 2, '3 sats return 2 candidate points');
  const hasP1 = res3.candidatePoints.some(
    (p) => calculateEuclideanDistance3D(p, { x: 3, y: 4, z: 0 }) < 1e-9
  );
  const hasP2 = res3.candidatePoints.some(
    (p) => calculateEuclideanDistance3D(p, { x: 7, y: 8, z: 4 }) < 1e-9
  );
  assert(hasP1 && hasP2, '3-sphere intersection finds both (3,4,0) and (7,8,4)');

  // 4 satellites (suitable non-coplanar geometry) -> unique (3,4,0)
  assert(areSatellitesNonCoplanar(satellites) === true, 'Default 4 satellites are non-coplanar');
  const res4 = solve3DPositioning(satellites, dists);
  assert(res4.status === 'unique' && res4.isSuitableGeometry === true, '4 non-coplanar sats yield unique solution');
  assertClose(res4.commonSolution.x, 3, '4-sat unique x = 3', 1e-9);
  assertClose(res4.commonSolution.y, 4, '4-sat unique y = 4', 1e-9);
  assertClose(res4.commonSolution.z, 0, '4-sat unique z = 0', 1e-9);

  // Coplanar 4-satellite degenerate case: S4=(9, 10, -6) lies on plane x+y+z=13 with S1..S3
  const coplanarSats = [...satellites.slice(0, 3), { x: 9, y: 10, z: -6 }];
  const coplanarDists = computeSatelliteDistances3D(coplanarSats, receiver);
  assert(areSatellitesNonCoplanar(coplanarSats) === false, 'Coplanar 4 sats detected as coplanar');
  const resCoplanar = solve3DPositioning(coplanarSats, coplanarDists);
  assert(
    resCoplanar.status === 'two-points' && resCoplanar.commonSolution === null && resCoplanar.isSuitableGeometry === false,
    'Coplanar 4 sats remain ambiguous (2 points, no unique solution)'
  );

  // Disjoint & tangent 3D spheres + scale edge cases
  const disjoint3D = intersectTwoSpheres3D({ x: 0, y: 0, z: 0 }, 1, { x: 5, y: 0, z: 0 }, 1);
  assert(disjoint3D.status === 'disjoint', 'Disjoint 3D spheres detected');
  const tangent3D = intersectTwoSpheres3D({ x: 0, y: 0, z: 0 }, 2, { x: 5, y: 0, z: 0 }, 3);
  assert(tangent3D.status === 'tangent' && tangent3D.points.length === 1, 'Externally tangent 3D spheres return 1 point');
  assertClose(tangent3D.points[0].x, 2, 'Tangent 3D point x = 2', 1e-12);

  // Numerical scale: 1e-100 & 1e100
  const tiny3D = intersectTwoSpheres3D({ x: 0, y: 0, z: 0 }, 1e-100, { x: 1e-100, y: 0, z: 0 }, 1e-100);
  assert(tiny3D.status === 'circle' && tiny3D.circle.radius > 0, '1e-100 scale 3D spheres intersect without underflow');
  const huge3D = intersectTwoSpheres3D({ x: 0, y: 0, z: 0 }, 1e100, { x: 1e100, y: 0, z: 0 }, 1e100);
  assert(huge3D.status === 'circle' && Number.isFinite(huge3D.circle.radius), '1e100 scale 3D spheres intersect without overflow');

  // Invalid inputs
  assertThrows(() => normalizeVector3D([1, 2], 'bad'), 'Rejects 2-element 3D tuple');
  assertThrows(() => calculateEuclideanDistance3D({ x: NaN, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }), 'Rejects NaN 3D coord');
  assertThrows(() => solve3DPositioning([], []), 'Rejects 0 satellites');
  assertThrows(() => solve3DPositioning([...satellites, { x: 1, y: 1, z: 1 }], [1, 1, 1, 1, 1]), 'Rejects 5 satellites');
  assertThrows(() => intersectThreeSpheres3D({ x: 0, y: 0, z: 0 }, -1, { x: 1, y: 0, z: 0 }, 1, { x: 0, y: 1, z: 0 }, 1), 'Rejects negative 3D radius');

  // Scale invariance across 1, 1e-3, 1e-6, 1e3, 1e6
  for (const s of [1, 1e-3, 1e-6, 1e3, 1e6]) {
    const scaledSats = satellites.map((sat) => ({ x: sat.x * s, y: sat.y * s, z: sat.z * s }));
    const scaledRec = { x: receiver.x * s, y: receiver.y * s, z: receiver.z * s };
    const scaledDists = computeSatelliteDistances3D(scaledSats, scaledRec);
    assert(areSatellitesNonCoplanar(scaledSats) === true, `Non-coplanarity invariant at scale ${s}`);
    const scaledRes3 = solve3DPositioning(scaledSats.slice(0, 3), scaledDists.slice(0, 3));
    assert(
      scaledRes3.status === 'two-points' && scaledRes3.candidatePoints.length === 2,
      `3-sphere two-points invariant at scale ${s}`
    );
    const scaledRes4 = solve3DPositioning(scaledSats, scaledDists);
    assert(
      scaledRes4.status === 'unique' && scaledRes4.isSuitableGeometry === true,
      `4-sphere unique solution invariant at scale ${s}`
    );
    assertClose(scaledRes4.commonSolution.x, 3 * s, `4-sat scaled x at ${s}`, 1e-7 * s);
    assertClose(scaledRes4.commonSolution.y, 4 * s, `4-sat scaled y at ${s}`, 1e-7 * s);
    assertClose(scaledRes4.commonSolution.z, 0, `4-sat scaled z at ${s}`, 1e-7 * s);

    // Coplanar at every scale
    const scaledCoplanar = [...scaledSats.slice(0, 3), { x: 9 * s, y: 10 * s, z: -6 * s }];
    assert(areSatellitesNonCoplanar(scaledCoplanar) === false, `Coplanarity invariant at scale ${s}`);
  }

  // Zero-radius & tiny-radius 1-sat and 4-sat edge cases
  const oneZero = solve3DPositioning([{ x: 2, y: -1, z: 4 }], [0]);
  assert(oneZero.status === 'unique' && oneZero.commonSolution.x === 2, '1-sat r=0 returns unique center');
  const oneTiny = solve3DPositioning([{ x: 2, y: -1, z: 4 }], [1e-12]);
  assert(oneTiny.status === 'sphere', '1-sat r=1e-12 remains sphere surface');

  // Step 4 near-tangency regression across scales
  for (const s of [1e-6, 1e-3, 1, 1e3, 1e6]) {
    const sec = intersectTwoCircles({ x: 0, y: 0 }, s, { x: 1.9999999999 * s, y: 0 }, s);
    assert(sec.status === 'two-intersections' && sec.points.length === 2, `Near-secant 2D at scale ${s}`);
    const dis = intersectTwoCircles({ x: 0, y: 0 }, s, { x: 2.0000000001 * s, y: 0 }, s);
    assert(dis.status === 'disjoint' && dis.points.length === 0, `Near-disjoint 2D at scale ${s}`);
  }

  // Step 7 3D projected label collision avoidance at default Yaw 35 deg, Pitch 22 deg
  const yaw = (35 * Math.PI) / 180;
  const pitch = (22 * Math.PI) / 180;
  const proj = (pt) => {
    const x1 = pt.x * Math.cos(yaw) - pt.y * Math.sin(yaw);
    const y1 = pt.x * Math.sin(yaw) + pt.y * Math.cos(yaw);
    const y2 = y1 * Math.cos(pitch) - pt.z * Math.sin(pitch);
    const z2 = y1 * Math.sin(pitch) + pt.z * Math.cos(pitch);
    const factor = (38 / Math.max(8, 38 - y2)) * 14.5;
    return { sx: 230 + x1 * factor, sy: 230 - z2 * factor };
  };
  const labelItems = satellites.map((sat, idx) => {
    const p = proj(sat);
    return { id: `sat-${idx}`, ax: p.sx, ay: p.sy, text: `S${idx + 1} (${sat.x},${sat.y},${sat.z})`, fontSize: 11, priority: 1 };
  });
  const placed = placeSvgLabels(
    labelItems,
    labelItems.map((it) => ({ x: it.ax, y: it.ay, r: 10 })),
    { minX: 18, maxX: 442, minY: 18, maxY: 442 }
  );
  const boxes = labelItems.map((it) => {
    const pl = placed[it.id];
    const w = it.text.length * 11 * 0.63 + 6;
    const left = pl.anchor === 'middle' ? pl.x - w / 2 : pl.anchor === 'start' ? pl.x : pl.x - w;
    return { left, right: left + w, top: pl.y - 13, bottom: pl.y + 3 };
  });
  let anyLabelOverlap = false;
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const ox = Math.max(0, Math.min(boxes[i].right, boxes[j].right) - Math.max(boxes[i].left, boxes[j].left));
      const oy = Math.max(0, Math.min(boxes[i].bottom, boxes[j].bottom) - Math.max(boxes[i].top, boxes[j].top));
      if (ox * oy > 0) anyLabelOverlap = true;
    }
  }
  assert(!anyLabelOverlap, 'Default-angle 3D satellite labels S1..S4 do not overlap');

  // D2: Rotated camera angles keep S1..S4 labels non-overlapping and inside bounds
  for (const [yawDeg, pitchDeg] of [[0, 0], [90, 22], [180, -35], [270, 45], [35, 85]]) {
    const yRad = (yawDeg * Math.PI) / 180;
    const pRad = (pitchDeg * Math.PI) / 180;
    const prRot = (pt) => {
      const x1 = pt.x * Math.cos(yRad) - pt.y * Math.sin(yRad);
      const y1 = pt.x * Math.sin(yRad) + pt.y * Math.cos(yRad);
      const y2 = y1 * Math.cos(pRad) - pt.z * Math.sin(pRad);
      const z2 = y1 * Math.sin(pRad) + pt.z * Math.cos(pRad);
      const factor = (38 / Math.max(8, 38 - y2)) * 14.5;
      return { sx: 230 + x1 * factor, sy: 230 - z2 * factor };
    };
    const rotItems = satellites.map((sat, idx) => {
      const p = prRot(sat);
      return { id: `sat-${idx}`, ax: p.sx, ay: p.sy, text: `S${idx + 1} (${sat.x},${sat.y},${sat.z})`, fontSize: 11, priority: 1 };
    });
    const rotPlaced = placeSvgLabels(
      rotItems,
      rotItems.map((it) => ({ x: it.ax, y: it.ay, r: 10 })),
      { minX: 18, maxX: 442, minY: 18, maxY: 442 }
    );
    const rotBoxes = rotItems.map((it) => {
      const pl = rotPlaced[it.id];
      const w = it.text.length * 11 * 0.63 + 6;
      const left = pl.anchor === 'middle' ? pl.x - w / 2 : pl.anchor === 'start' ? pl.x : pl.x - w;
      return { left, right: left + w, top: pl.y - 13, bottom: pl.y + 3 };
    });
    let rotOverlap = false;
    let outOfBounds = false;
    for (let i = 0; i < rotBoxes.length; i++) {
      if (rotBoxes[i].left < 18 || rotBoxes[i].right > 442 || rotBoxes[i].top < 18 || rotBoxes[i].bottom > 442) {
        outOfBounds = true;
      }
      for (let j = i + 1; j < rotBoxes.length; j++) {
        const ox = Math.max(0, Math.min(rotBoxes[i].right, rotBoxes[j].right) - Math.max(rotBoxes[i].left, rotBoxes[j].left));
        const oy = Math.max(0, Math.min(rotBoxes[i].bottom, rotBoxes[j].bottom) - Math.max(rotBoxes[i].top, rotBoxes[j].top));
        if (ox * oy > 0) rotOverlap = true;
      }
    }
    assert(!rotOverlap, `Rotated 3D labels (${yawDeg}°, ${pitchDeg}°) do not overlap`);
    assert(!outOfBounds, `Rotated 3D labels (${yawDeg}°, ${pitchDeg}°) stay inside bounds`);
  }

  // D3: Translation invariance & zero-radius sphere matching (reproduces Codex audit failure)
  const translations = [
    { x: 0, y: 0, z: 0 },
    { x: 1000, y: 0, z: 0 },
    { x: 1000000, y: 0, z: 0 },
    { x: -1000000, y: 500000, z: -250000 }
  ];
  for (const T of translations) {
    // Two tangent spheres at (0,0,0) r=2 and (5,0,0) r=3 -> tangent at (2,0,0)
    // Third zero-radius sphere 0.05 units away at (2.05,0,0) -> MUST be no-intersection
    const s1 = { x: T.x, y: T.y, z: T.z };
    const s2 = { x: T.x + 5, y: T.y, z: T.z };
    const s3Miss = { x: T.x + 2.05, y: T.y, z: T.z };
    const resMiss = solve3DPositioning([s1, s2, s3Miss], [2, 3, 0]);
    assert(
      resMiss.status === 'no-intersection' && resMiss.commonSolution === null,
      `D3 zero-radius 0.05 miss at T=(${T.x},${T.y},${T.z}) must be no-intersection`
    );

    // Zero-radius sphere exactly at tangent intersection (2,0,0) -> unique
    const s3Hit = { x: T.x + 2, y: T.y, z: T.z };
    const resHit = solve3DPositioning([s1, s2, s3Hit], [2, 3, 0]);
    assert(
      resHit.status === 'unique' && resHit.commonSolution !== null,
      `D3 zero-radius exact hit at T=(${T.x},${T.y},${T.z}) must be unique`
    );

    // Zero-radius sphere just outside tolerance (1e-4 away at scale 5, tol=1e-6) -> no-intersection
    const s3JustOut = { x: T.x + 2 + 1e-4, y: T.y, z: T.z };
    const resJustOut = solve3DPositioning([s1, s2, s3JustOut], [2, 3, 0]);
    assert(
      resJustOut.status === 'no-intersection',
      `D3 zero-radius just outside tolerance at T=(${T.x},${T.y},${T.z}) must be no-intersection`
    );

    // Zero-radius sphere just inside tolerance (1e-9 away at scale 5, tol=1e-6) -> unique
    const s3JustIn = { x: T.x + 2 + 1e-9, y: T.y, z: T.z };
    const resJustIn = solve3DPositioning([s1, s2, s3JustIn], [2, 3, 0]);
    assert(
      resJustIn.status === 'unique',
      `D3 zero-radius just inside tolerance at T=(${T.x},${T.y},${T.z}) must be unique`
    );
  }

  // D3: Translation + Scale invariance across 1e-6, 1e-3, 1, 1e3, 1e6
  for (const s of [1e-6, 1e-3, 1, 1e3, 1e6]) {
    const T = { x: 1000 * s, y: -500 * s, z: 250 * s };
    const s1 = { x: T.x, y: T.y, z: T.z };
    const s2 = { x: T.x + 5 * s, y: T.y, z: T.z };
    const s3Miss = { x: T.x + 2.05 * s, y: T.y, z: T.z };
    const resMiss = solve3DPositioning([s1, s2, s3Miss], [2 * s, 3 * s, 0]);
    assert(
      resMiss.status === 'no-intersection',
      `D3 scaled+translated zero-radius miss at scale ${s}`
    );
    const s3Hit = { x: T.x + 2 * s, y: T.y, z: T.z };
    const resHit = solve3DPositioning([s1, s2, s3Hit], [2 * s, 3 * s, 0]);
    assert(
      resHit.status === 'unique',
      `D3 scaled+translated zero-radius hit at scale ${s}`
    );
    // Independent residual verification against all 3 spheres
    const p = resHit.commonSolution;
    const r1Res = Math.abs(Math.hypot(p.x - s1.x, p.y - s1.y, p.z - s1.z) - 2 * s);
    const r2Res = Math.abs(Math.hypot(p.x - s2.x, p.y - s2.y, p.z - s2.z) - 3 * s);
    const r3Res = Math.hypot(p.x - s3Hit.x, p.y - s3Hit.y, p.z - s3Hit.z);
    assert(r1Res <= 1e-9 * s && r2Res <= 1e-9 * s && r3Res <= 1e-9 * s, `D3 residuals at scale ${s} within tolerance`);
  }

  // D3: Codex 1e16 reproduction (tangent spheres + zero-radius miss at 2, 10, 50, 100 units)
  const base16 = 1e16;
  const s1_16 = { x: base16, y: 0, z: 0 };
  const s2_16 = { x: base16 + 6, y: 0, z: 0 }; // ULP at 1e16 is 2; 1e16+6 is exact, tangent at 1e16+2
  for (const missDist of [2, 10, 50, 100]) {
    const s3_miss = { x: base16 + 2 + missDist, y: 0, z: 0 };
    const res16Miss = solve3DPositioning([s1_16, s2_16, s3_miss], [2, 4, 0]);
    assert(
      res16Miss.status === 'no-intersection' && res16Miss.commonSolution === null,
      `D3 1e16 zero-radius ${missDist}-unit miss must be no-intersection`
    );
  }

  // D3: 1e16 exact hit at (1e16 + 2, 0, 0) -> unique with 0 residuals
  const s3_16Hit = { x: base16 + 2, y: 0, z: 0 };
  const res16Hit = solve3DPositioning([s1_16, s2_16, s3_16Hit], [2, 4, 0]);
  assert(
    res16Hit.status === 'unique' && res16Hit.commonSolution !== null,
    'D3 1e16 exact zero-radius hit returns unique'
  );
  const p16 = res16Hit.commonSolution;
  assert(p16.x === base16 + 2 && p16.y === 0 && p16.z === 0, 'D3 1e16 exact hit coordinates match (1e16+2, 0, 0)');
  assert(Math.abs(Math.hypot(p16.x - s1_16.x, p16.y - s1_16.y, p16.z - s1_16.z) - 2) === 0, 'D3 1e16 sphere 1 residual = 0');
  assert(Math.abs(Math.hypot(p16.x - s2_16.x, p16.y - s2_16.y, p16.z - s2_16.z) - 4) === 0, 'D3 1e16 sphere 2 residual = 0');
  assert(Math.hypot(p16.x - s3_16Hit.x, p16.y - s3_16Hit.y, p16.z - s3_16Hit.z) === 0, 'D3 1e16 sphere 3 zero-radius residual = 0');

  // D3: Coordinate-precision indeterminate case (1e16 + 1.5 cannot be represented at 1e16, rounds to 1e16 + 2)
  const res16Indet = solve3DPositioning([s1_16, { x: base16 + 4, y: 0, z: 0 }], [1.5, 2.5]);
  assert(
    res16Indet.status === 'indeterminate' && res16Indet.commonSolution === null,
    'D3 1e16 unrepresentable intersection (1e16+1.5) reports indeterminate rather than false unique'
  );

  // Tolerance semantics: exact match vs tolerance-based match (caller can pass stricter tol)
  const tolS1 = { x: 0, y: 0, z: 0 };
  const tolS2 = { x: 5, y: 0, z: 0 };
  const tolS3Approx = { x: 2 + 1e-9, y: 0, z: 0 };
  const tolS3Exact = { x: 2, y: 0, z: 0 };
  const approxDefault = solve3DPositioning([tolS1, tolS2, tolS3Approx], [2, 3, 0]);
  assert(
    approxDefault.status === 'unique',
    'Zero-radius 1e-9 miss is accepted as unique within default tol=1e-6'
  );
  const approxStrict = solve3DPositioning([tolS1, tolS2, tolS3Approx], [2, 3, 0], 1e-12);
  assert(
    approxStrict.status === 'no-intersection',
    'Zero-radius 1e-9 miss is rejected as no-intersection under stricter tol=1e-12'
  );
  const exactZeroTol = solve3DPositioning([tolS1, tolS2, tolS3Exact], [2, 3, 0], 0);
  assert(
    exactZeroTol.status === 'unique' && exactZeroTol.commonSolution.x === 2,
    'Exact zero-residual intersection remains unique even at tol=0'
  );
}

// ====================================================
// TEST GROUP 11: Step 8 — Clock Bias, Pseudorange & Adversarial Checks
// ====================================================
console.log('\nTest Group 11: Step 8 — Clock Bias, Pseudorange & Adversarial Checks');
{
  const { satellites, receiver } = CLOCK_BIAS_DEFAULTS;

  // 1-5: Zero, positive, negative, 1 us, and 10 us clock bias conversions
  assertClose(clockBiasDistanceMeters(0), 0, '0 us bias = 0 m', 1e-12);
  assertClose(clockBiasDistanceMeters(1), 299.792458, '1 us bias = 299.792458 m', 1e-9);
  assertClose(clockBiasDistanceMeters(10), 2997.92458, '10 us bias = 2997.92458 m', 1e-8);
  assertClose(clockBiasDistanceMeters(-2.5), -2.5 * 299.792458, 'Negative -2.5 us bias preserves sign', 1e-9);
  assertClose(clockBiasUsFromDistance(299.792458), 1, 'Round-trip 299.792458 m = 1 us', 1e-12);

  // 6-7 & 9: Known reference recovery across 0, +1, -1.75, +10 us
  for (const biasUs of [0, 1, -1.75, 10]) {
    const rows = computePseudoranges(satellites, receiver, biasUs);
    const rhos = rows.map((r) => r.pseudorangeMeters);
    const sol = solvePseudorangeSystem(satellites, rhos);
    assert(sol.status === 'unique' && sol.converged === true, `4-sat recovery succeeds at ${biasUs} us`);
    assertClose(sol.estimatedReceiver.x, receiver.x, `Recovered x at ${biasUs} us`, 1e-4);
    assertClose(sol.estimatedReceiver.y, receiver.y, `Recovered y at ${biasUs} us`, 1e-4);
    assertClose(sol.estimatedReceiver.z, receiver.z, `Recovered z at ${biasUs} us`, 1e-4);
    assertClose(sol.estimatedBiasUs, biasUs, `Recovered clock bias at ${biasUs} us`, 1e-7);

    // Independent pseudorange residual verification
    for (let i = 0; i < satellites.length; i++) {
      const indepDist = Math.hypot(
        sol.estimatedReceiver.x - satellites[i].x,
        sol.estimatedReceiver.y - satellites[i].y,
        sol.estimatedReceiver.z - satellites[i].z
      );
      const indepRho = indepDist + sol.estimatedBiasMeters;
      assertClose(indepRho, rhos[i], `Independent pseudorange ${i + 1} matches at ${biasUs} us`, 1e-4);
    }
    assert(sol.maxResidual <= 1e-4, `Max residual <= 1e-4 m at ${biasUs} us`);
  }

  // 8: Three-satellite underdetermined case
  const rows3 = computePseudoranges(satellites.slice(0, 3), receiver, 1);
  const sol3 = solvePseudorangeSystem(
    satellites.slice(0, 3),
    rows3.map((r) => r.pseudorangeMeters)
  );
  assert(sol3.status === 'underdetermined' && sol3.estimatedReceiver === null, '3 satellites for 4 unknowns is underdetermined');

  // 10 & 14: Degenerate coplanar & nearly-degenerate 4-satellite geometry -> ill-conditioned
  const coplanarSats = [
    satellites[0],
    satellites[1],
    satellites[2],
    { x: 9000, y: 10000, z: -6000, label: 'S4' }
  ];
  const copRows = computePseudoranges(coplanarSats, receiver, 1);
  const copSol = solvePseudorangeSystem(coplanarSats, copRows.map((r) => r.pseudorangeMeters));
  assert(copSol.status === 'ill-conditioned' && copSol.estimatedReceiver === null, 'Coplanar 4 satellites rejected as ill-conditioned');

  // Singular Jacobian when receiver coincides with S1
  const singRows = computePseudoranges(satellites, satellites[0], 0);
  const singSol = solvePseudorangeSystem(satellites, singRows.map((r) => r.pseudorangeMeters));
  assert(singSol.status !== 'unique', 'Receiver coinciding with satellite does not report unique');

  // 11: Small (1e-3) and large (1e6) coordinate magnitudes
  for (const sc of [1e-3, 1e6]) {
    const sSats = satellites.map((s) => ({ x: s.x * sc, y: s.y * sc, z: s.z * sc }));
    const sRec = { x: receiver.x * sc, y: receiver.y * sc, z: receiver.z * sc };
    const sRows = computePseudoranges(sSats, sRec, 1);
    const sSol = solvePseudorangeSystem(sSats, sRows.map((r) => r.pseudorangeMeters));
    assert(sSol.status === 'unique', `Scaled pseudorange system solves at scale ${sc}`);
    assertClose(sSol.estimatedReceiver.x, sRec.x, `Scaled x at ${sc}`, 1e-4 * sc);
    assertClose(sSol.estimatedBiasUs, 1, `Scaled bias at ${sc}`, 1e-5);
  }

  // 12: Invalid inputs
  assertThrows(() => clockBiasDistanceMeters(NaN), 'Rejects NaN clockBiasUs');
  assertThrows(() => computePseudoranges([], receiver, 0), 'Rejects empty satellites');
  assertThrows(() => solvePseudorangeSystem(satellites, [1, 2, 3]), 'Rejects mismatched pseudorange count');
  assertThrows(() => solvePseudorangeSystem(satellites, [6000, NaN, 6000, 10000]), 'Rejects NaN pseudorange');

  // 13: Solver non-convergence on noisy 5-sat system with maxIterations: 1
  const sats5 = [...satellites, { x: -3000, y: -4000, z: 6000, label: 'S5' }];
  const rows5 = computePseudoranges(sats5, receiver, 2);
  const noisyRhos = rows5.map((r, idx) => (idx === 4 ? r.pseudorangeMeters + 25 : r.pseudorangeMeters));
  const nonConv = solvePseudorangeSystem(sats5, noisyRhos, { maxIterations: 1 });
  assert(nonConv.status === 'non-convergent' && nonConv.converged === false, '1-iteration cap on 5-sat noisy system reports non-convergent');

  // 15: Overdetermined noisy measurements (5 sats, 4 unknowns) -> inconsistent with residuals reported
  const noisySol = solvePseudorangeSystem(sats5, noisyRhos);
  assert(noisySol.status === 'inconsistent' && noisySol.maxResidual > 1, 'Noisy overdetermined measurements report inconsistent with non-zero residual');
  assert(noisySol.residuals.length === 5, 'Noisy solution reports all 5 residuals');

  // 16: Defect A — Codex multiple-valid-solutions counterexample must report 'ambiguous', never 'unique'
  const ambigRec = { x: 10000, y: -3000, z: 9000 };
  const ambigBiasUs = clockBiasUsFromDistance(200);
  const ambigRhos = computePseudoranges(satellites, ambigRec, ambigBiasUs).map((r) => r.pseudorangeMeters);
  const ambigSol = solvePseudorangeSystem(satellites, ambigRhos);
  assert(
    ambigSol.status === 'ambiguous' && ambigSol.estimatedReceiver === null && ambigSol.candidateSolutions.length === 2,
    'Defect A: (10000,-3000,9000) +200m bias has 2 valid branches and reports ambiguous'
  );
  const hasBranch1 = ambigSol.candidateSolutions.some(
    (c) => Math.hypot(c.estimatedReceiver.x - 10000, c.estimatedReceiver.y + 3000, c.estimatedReceiver.z - 9000) < 1e-3 &&
      Math.abs(c.estimatedBiasMeters - 200) < 1e-3 &&
      c.maxResidual < 1e-6
  );
  const hasBranch2 = ambigSol.candidateSolutions.some(
    (c) => Math.hypot(c.estimatedReceiver.x - 16625.81146, c.estimatedReceiver.y + 6438.15215, c.estimatedReceiver.z - 17521.92888) < 1e-2 &&
      Math.abs(c.estimatedBiasMeters + 10128.91169) < 1e-2 &&
      c.maxResidual < 1e-6
  );
  assert(hasBranch1 && hasBranch2, 'Defect A: Both valid branches and residuals (<1e-6 m) are detected');

  // Adding a 5th satellite resolves the Codex ambiguity to unique
  const ambigRhos5 = computePseudoranges(sats5, ambigRec, ambigBiasUs).map((r) => r.pseudorangeMeters);
  const resolved5 = solvePseudorangeSystem(sats5, ambigRhos5);
  assert(resolved5.status === 'unique' && Math.abs(resolved5.estimatedBiasMeters - 200) < 1e-4, '5th satellite resolves Codex ambiguity to unique');

  // 17: Defect B — Strict validation of residualTol and all solver options
  for (const badOpts of [
    { residualTol: NaN },
    { residualTol: Infinity },
    { residualTol: -Infinity },
    { residualTol: -1 },
    { residualTol: '0' },
    { residualTol: null },
    { tol: NaN },
    { tol: -1e-6 },
    { maxIterations: 0 },
    { maxIterations: 1.5 },
    { maxIterations: Infinity },
    null,
    []
  ]) {
    assertThrows(
      () => solvePseudorangeSystem(sats5, noisyRhos, badOpts),
      `Defect B: Rejects invalid solver options ${JSON.stringify(badOpts)}`
    );
  }
  const zeroTolUnique = solvePseudorangeSystem(
    satellites,
    computePseudoranges(satellites, receiver, 0).map((r) => r.pseudorangeMeters),
    { residualTol: 1e-6 }
  );
  assert(zeroTolUnique.status === 'unique', 'Valid explicit residualTol works');
  const zeroTolStrict = solvePseudorangeSystem(sats5, noisyRhos, { residualTol: 0 });
  assert(zeroTolStrict.status === 'inconsistent', 'residualTol: 0 rejects noisy measurements');
}

// ====================================================
// TEST GROUP 12: Step 8 — Satellite-Order Invariance & Multi-Subset Regression
// ====================================================
console.log('\nTest Group 12: Step 8 — Satellite-Order Invariance & Multi-Subset Regression');
{
  const generatePermutations = (arr) => {
    if (arr.length <= 1) return [arr];
    const res = [];
    for (let i = 0; i < arr.length; i++) {
      const rest = arr.slice(0, i).concat(arr.slice(i + 1));
      for (const p of generatePermutations(rest)) {
        res.push([arr[i], ...p]);
      }
    }
    return res;
  };

  // 1. Codex 5-satellite counterexample: first 4 satellites coplanar (z = 6000 or plane x+y+z...), 5th non-coplanar
  const codexSats5 = [
    { x: 3000, y: 4000, z: 6000, label: 'C1' },
    { x: 9000, y: 4000, z: 6000, label: 'C2' },
    { x: 3000, y: 10000, z: 6000, label: 'C3' },
    { x: -3000, y: -2000, z: 6000, label: 'C4' }, // coplanar with C1..C3 (all z = 6000)
    { x: 3000, y: -4000, z: 0, label: 'C5' }      // non-coplanar 5th satellite
  ];
  const codexRec = { x: 3000, y: 4000, z: 0 };
  const codexBiasUs = 1.5;
  const codexRhosA = computePseudoranges(codexSats5, codexRec, codexBiasUs).map((r) => r.pseudorangeMeters);

  // Ordering A: coplanar 4 first, 5th non-coplanar last
  const solOrderA = solvePseudorangeSystem(codexSats5, codexRhosA);
  assert(
    solOrderA.status === 'unique' && solOrderA.converged === true,
    'Codex 5-sat counterexample Ordering A (coplanar first) returns unique'
  );
  assertClose(solOrderA.estimatedReceiver.x, codexRec.x, 'Ordering A x', 1e-4);
  assertClose(solOrderA.estimatedReceiver.y, codexRec.y, 'Ordering A y', 1e-4);
  assertClose(solOrderA.estimatedReceiver.z, codexRec.z, 'Ordering A z', 1e-4);
  assertClose(solOrderA.estimatedBiasUs, codexBiasUs, 'Ordering A bias', 1e-7);
  assert(solOrderA.maxResidual <= 1e-6, 'Ordering A maxResidual <= 1e-6 m');

  // Ordering B: non-coplanar 4-subset first
  const orderBIdx = [4, 0, 1, 2, 3];
  const codexSatsB = orderBIdx.map((i) => codexSats5[i]);
  const codexRhosB = orderBIdx.map((i) => codexRhosA[i]);
  const solOrderB = solvePseudorangeSystem(codexSatsB, codexRhosB);
  assert(
    solOrderB.status === 'unique' && solOrderB.converged === true,
    'Codex 5-sat counterexample Ordering B (non-coplanar first) returns unique'
  );
  assertClose(solOrderB.estimatedReceiver.x, solOrderA.estimatedReceiver.x, 'Ordering A vs B x', 1e-6);
  assertClose(solOrderB.estimatedReceiver.y, solOrderA.estimatedReceiver.y, 'Ordering A vs B y', 1e-6);
  assertClose(solOrderB.estimatedReceiver.z, solOrderA.estimatedReceiver.z, 'Ordering A vs B z', 1e-6);
  assertClose(solOrderB.estimatedBiasMeters, solOrderA.estimatedBiasMeters, 'Ordering A vs B bias (m)', 1e-6);

  // 2. Every permutation (5! = 120) of the 5-satellite counterexample
  const perms5 = generatePermutations([0, 1, 2, 3, 4]);
  let all120Match = true;
  for (const p of perms5) {
    const pSats = p.map((i) => codexSats5[i]);
    const pRhos = p.map((i) => codexRhosA[i]);
    const pSol = solvePseudorangeSystem(pSats, pRhos);
    if (
      pSol.status !== 'unique' ||
      Math.hypot(
        pSol.estimatedReceiver.x - codexRec.x,
        pSol.estimatedReceiver.y - codexRec.y,
        pSol.estimatedReceiver.z - codexRec.z
      ) > 1e-4 ||
      Math.abs(pSol.estimatedBiasUs - codexBiasUs) > 1e-6 ||
      pSol.maxResidual > 1e-6
    ) {
      all120Match = false;
      break;
    }
  }
  assert(all120Match, 'All 120 permutations of 5-sat counterexample return unique with matching solution');

  // 3. Several singular subsets before a valid subset (6 satellites: first 5 coplanar, 6th non-coplanar)
  const sats6Coplanar5 = [
    ...codexSats5.slice(0, 4),
    { x: 12000, y: -5000, z: 6000, label: 'C5_coplanar' }, // 5th also coplanar (C(5,4)=5 singular subsets!)
    { x: 3000, y: -4000, z: 0, label: 'C6_noncoplanar' }
  ];
  const rhos6Coplanar5 = computePseudoranges(sats6Coplanar5, codexRec, codexBiasUs).map((r) => r.pseudorangeMeters);
  const sol6 = solvePseudorangeSystem(sats6Coplanar5, rhos6Coplanar5);
  assert(sol6.status === 'unique' && sol6.maxResidual <= 1e-6, '6 sats with 5 coplanar (5 singular subsets) still solves to unique');
  assertClose(sol6.estimatedReceiver.z, codexRec.z, '6-sat coplanar-first z', 1e-4);

  // 4. All subsets singular (5 coplanar satellites) -> ill-conditioned
  const allCoplanar5 = sats6Coplanar5.slice(0, 5);
  const allCopRhos = computePseudoranges(allCoplanar5, codexRec, codexBiasUs).map((r) => r.pseudorangeMeters);
  const allCopSol = solvePseudorangeSystem(allCoplanar5, allCopRhos);
  assert(
    allCopSol.status === 'ill-conditioned' && allCopSol.estimatedReceiver === null,
    '5 coplanar satellites (all subsets singular) return ill-conditioned'
  );

  // 5. Noisy overdetermined 5-sat measurements (coplanar-first vs non-coplanar-first & all 120 permutations)
  const noisyRhosA = codexRhosA.map((r, idx) => (idx === 4 ? r + 35 : idx === 1 ? r - 12 : r));
  const noisyOrderA = solvePseudorangeSystem(codexSats5, noisyRhosA);
  const noisySatsB = orderBIdx.map((i) => codexSats5[i]);
  const noisyRhosB = orderBIdx.map((i) => noisyRhosA[i]);
  const noisyOrderB = solvePseudorangeSystem(noisySatsB, noisyRhosB);
  assert(
    noisyOrderA.status === 'inconsistent' && noisyOrderB.status === 'inconsistent',
    'Noisy 5-sat coplanar-first and non-coplanar-first both report inconsistent'
  );
  assertClose(noisyOrderA.estimatedReceiver.x, noisyOrderB.estimatedReceiver.x, 'Noisy Ordering A vs B x', 1e-4);
  assertClose(noisyOrderA.estimatedReceiver.y, noisyOrderB.estimatedReceiver.y, 'Noisy Ordering A vs B y', 1e-4);
  assertClose(noisyOrderA.estimatedReceiver.z, noisyOrderB.estimatedReceiver.z, 'Noisy Ordering A vs B z', 1e-4);
  assertClose(noisyOrderA.maxResidual, noisyOrderB.maxResidual, 'Noisy Ordering A vs B maxResidual', 1e-4);

  // 6. Noisy overdetermined measurements where some/all 4-sat algebraic quadratics have no exact real roots
  const noRootRhos = codexRhosA.map((r, idx) => (idx % 2 === 0 ? r + 500 : r - 500));
  const noRootSol = solvePseudorangeSystem(codexSats5, noRootRhos);
  assert(
    noRootSol.status === 'inconsistent' && noRootSol.estimatedReceiver !== null && noRootSol.residuals.length === 5,
    'Noisy overdetermined system without exact algebraic roots still converges to least-squares inconsistent'
  );

  // 7. Multiple valid branches: 4-sat ambiguity across all 24 permutations
  const { satellites: baseSats4 } = CLOCK_BIAS_DEFAULTS;
  const ambigRec = { x: 10000, y: -3000, z: 9000 };
  const ambigBiasUs = clockBiasUsFromDistance(200);
  const ambigRhos4 = computePseudoranges(baseSats4, ambigRec, ambigBiasUs).map((r) => r.pseudorangeMeters);
  const perms4 = generatePermutations([0, 1, 2, 3]);
  let all24Ambig = true;
  for (const p of perms4) {
    const pSats = p.map((i) => baseSats4[i]);
    const pRhos = p.map((i) => ambigRhos4[i]);
    const pSol = solvePseudorangeSystem(pSats, pRhos);
    if (pSol.status !== 'ambiguous' || pSol.candidateSolutions.length !== 2) {
      all24Ambig = false;
      break;
    }
  }
  assert(all24Ambig, 'All 24 permutations of 4-sat ambiguous system report ambiguous with 2 branches');

  // 8. Multiple valid branches with 5 satellites (S5 placed on equal-pseudorange hyperboloid of the two branches)
  // Branch 1: r1 = (10000, -3000, 9000), b1 = 200
  // Branch 2: r2 = (16625.81146..., -6438.15215..., 17521.92888...), b2 = -10128.91169...
  const sol4Ambig = solvePseudorangeSystem(baseSats4, ambigRhos4);
  const brA = sol4Ambig.candidateSolutions[0];
  const brB = sol4Ambig.candidateSolutions[1];
  // Construct S5 along ray from brA toward -x such that ||S5 - brB|| - ||S5 - brA|| = bA - bB
  const dir = { x: -1, y: 0.3, z: -0.4 };
  const dirNorm = Math.hypot(dir.x, dir.y, dir.z);
  const uDir = { x: dir.x / dirNorm, y: dir.y / dirNorm, z: dir.z / dirNorm };
  const targetDiff = brA.estimatedBiasMeters - brB.estimatedBiasMeters;
  // Binary search t > 0 for f(t) = ||rA + t*uDir - rB|| - t - targetDiff = 0
  let lo = 1;
  let hi = 1e6;
  for (let it = 0; it < 80; it++) {
    const mid = 0.5 * (lo + hi);
    const pt = {
      x: brA.estimatedReceiver.x + mid * uDir.x,
      y: brA.estimatedReceiver.y + mid * uDir.y,
      z: brA.estimatedReceiver.z + mid * uDir.z
    };
    const f = Math.hypot(pt.x - brB.estimatedReceiver.x, pt.y - brB.estimatedReceiver.y, pt.z - brB.estimatedReceiver.z) - mid - targetDiff;
    if (f > 0) lo = mid;
    else hi = mid;
  }
  const t5 = 0.5 * (lo + hi);
  const s5Ambig = {
    x: brA.estimatedReceiver.x + t5 * uDir.x,
    y: brA.estimatedReceiver.y + t5 * uDir.y,
    z: brA.estimatedReceiver.z + t5 * uDir.z,
    label: 'S5_hyperboloid'
  };
  const sats5Ambig = [...baseSats4, s5Ambig];
  const rhos5Ambig = computePseudoranges(sats5Ambig, brA.estimatedReceiver, brA.estimatedBiasUs).map((r) => r.pseudorangeMeters);
  let all120Ambig5 = true;
  for (const p of perms5) {
    const pSats = p.map((i) => sats5Ambig[i]);
    const pRhos = p.map((i) => rhos5Ambig[i]);
    const pSol = solvePseudorangeSystem(pSats, pRhos);
    if (pSol.status !== 'ambiguous' || pSol.candidateSolutions.length !== 2) {
      all120Ambig5 = false;
      break;
    }
  }
  assert(all120Ambig5, 'All 120 permutations of 5-sat ambiguous system report ambiguous with 2 branches');

  // 9. Large (1e6) and small (1e-3) coordinate scales with coplanar-first 5-sat ordering
  for (const sc of [1e-3, 1e6]) {
    const scaledSats = codexSats5.map((s) => ({ x: s.x * sc, y: s.y * sc, z: s.z * sc }));
    const scaledRec = { x: codexRec.x * sc, y: codexRec.y * sc, z: codexRec.z * sc };
    const scaledRhos = computePseudoranges(scaledSats, scaledRec, codexBiasUs).map((r) => r.pseudorangeMeters);
    const scaledSol = solvePseudorangeSystem(scaledSats, scaledRhos);
    assert(scaledSol.status === 'unique', `Coplanar-first 5-sat solves to unique at scale ${sc}`);
    assertClose(scaledSol.estimatedReceiver.x, scaledRec.x, `5-sat scaled x at ${sc}`, 1e-4 * sc);
    assertClose(scaledSol.estimatedBiasUs, codexBiasUs, `5-sat scaled bias at ${sc}`, 1e-5);
  }

  // 10. More than 8 satellites within exhaustive domain (N = 9 and N = 10, > 70 subsets)
  const sats9 = [
    ...codexSats5.slice(0, 4),
    { x: 12000, y: -5000, z: 6000, label: 'C5_cop' },
    { x: -6000, y: 7000, z: 6000, label: 'C6_cop' },
    { x: 8000, y: 12000, z: 6000, label: 'C7_cop' },
    { x: -9000, y: -8000, z: 6000, label: 'C8_cop' }, // C(8,4)=70 coplanar subsets before 9th!
    { x: 3000, y: -4000, z: 0, label: 'C9_noncop' }
  ];
  const rhos9 = computePseudoranges(sats9, codexRec, codexBiasUs).map((r) => r.pseudorangeMeters);
  const sol9Fwd = solvePseudorangeSystem(sats9, rhos9);
  const sol9Rev = solvePseudorangeSystem([...sats9].reverse(), [...rhos9].reverse());
  const rot9 = [4, 5, 6, 7, 8, 0, 1, 2, 3];
  const sol9Rot = solvePseudorangeSystem(rot9.map((i) => sats9[i]), rot9.map((i) => rhos9[i]));
  assert(
    sol9Fwd.status === 'unique' && sol9Rev.status === 'unique' && sol9Rot.status === 'unique',
    '9 satellites with 8 coplanar (70 coplanar subsets) solve to unique across forward, reversed, and rotated orders'
  );
  assertClose(sol9Fwd.estimatedReceiver.z, codexRec.z, '9-sat z', 1e-4);
  assertClose(sol9Fwd.estimatedBiasUs, codexBiasUs, '9-sat bias', 1e-7);
  assert(sol9Fwd.maxResidual <= 1e-6 && sol9Rev.maxResidual <= 1e-6, '9-sat maxResidual <= 1e-6 m');

  const sats10 = [...sats9, { x: -4000, y: 3000, z: -3000, label: 'C10_noncop' }];
  const rhos10 = computePseudoranges(sats10, codexRec, codexBiasUs).map((r) => r.pseudorangeMeters);
  const sol10Fwd = solvePseudorangeSystem(sats10, rhos10);
  const sol10Rev = solvePseudorangeSystem([...sats10].reverse(), [...rhos10].reverse());
  assert(
    sol10Fwd.status === 'unique' && sol10Rev.status === 'unique',
    '10 satellites (210 subsets > old 70 cap) solve to unique across orderings'
  );
  assertClose(sol10Fwd.estimatedReceiver.x, sol10Rev.estimatedReceiver.x, '10-sat forward vs reversed x', 1e-6);

  // 11. Outside exhaustive domain (N = 13 > 12): must NOT falsely claim 'unique'
  const sats13 = [
    ...sats10,
    { x: 7000, y: -2000, z: 3000, label: 'C11' },
    { x: -2000, y: 9000, z: -4000, label: 'C12' },
    { x: 5000, y: 5000, z: -5000, label: 'C13' }
  ];
  const rhos13 = computePseudoranges(sats13, codexRec, codexBiasUs).map((r) => r.pseudorangeMeters);
  const sol13Fwd = solvePseudorangeSystem(sats13, rhos13);
  const sol13Rev = solvePseudorangeSystem([...sats13].reverse(), [...rhos13].reverse());
  assert(
    sol13Fwd.status === 'indeterminate' &&
      sol13Rev.status === 'indeterminate' &&
      sol13Fwd.estimatedReceiver === null &&
      sol13Fwd.candidateSolutions.length === 1 &&
      sol13Fwd.maxResidual <= 1e-6,
    '13 satellites (>12 exhaustive limit) returns indeterminate instead of false unique, invariant to order'
  );
  const noisyRhos13 = rhos13.map((r, i) => (i === 0 ? r + 40 : r));
  const noisySol13 = solvePseudorangeSystem(sats13, noisyRhos13);
  assert(
    noisySol13.status === 'inconsistent' && noisySol13.residuals.length === 13,
    '13 satellites with noisy measurements still reports inconsistent with all 13 residuals'
  );

  // 12. N = 15 (> 12 exhaustive limit) with exact measurements: incomplete search cannot claim 'unique'
  const sats15 = [
    ...sats13,
    { x: -7000, y: 2000, z: -3000, label: 'C14' },
    { x: 1000, y: -9000, z: 4000, label: 'C15' }
  ];
  const rhos15 = computePseudoranges(sats15, codexRec, codexBiasUs).map((r) => r.pseudorangeMeters);
  const sol15Fwd = solvePseudorangeSystem(sats15, rhos15);
  const sol15Rev = solvePseudorangeSystem([...sats15].reverse(), [...rhos15].reverse());
  assert(
    sol15Fwd.status === 'indeterminate' &&
      sol15Rev.status === 'indeterminate' &&
      sol15Fwd.estimatedReceiver === null &&
      sol15Fwd.candidateSolutions.length === 1 &&
      sol15Fwd.maxResidual <= 1e-6,
    '15 satellites (>12 exhaustive limit) returns indeterminate instead of false unique, invariant to order'
  );

  // 13. Candidate deduplication: close but physically distinct valid branches (~0.35 m apart on 6000 m scale)
  const fbSats = [
    { x: 6000, y: 0, z: 0 },
    { x: -6000, y: 0, z: 0 },
    { x: 0, y: 6000, z: 0 },
    { x: 0, y: 0, z: -6000 }
  ];
  const closeRec = { x: 0, y: 0, z: -6000.3 };
  const closeRhos = computePseudoranges(fbSats, closeRec, 0).map((r) => r.pseudorangeMeters);
  const closeSol = solvePseudorangeSystem(fbSats, closeRhos);
  const closeSolRev = solvePseudorangeSystem([...fbSats].reverse(), [...closeRhos].reverse());
  assert(
    closeSol.status === 'ambiguous' &&
      closeSolRev.status === 'ambiguous' &&
      closeSol.candidateSolutions.length === 2 &&
      closeSolRev.candidateSolutions.length === 2 &&
      closeSol.candidateSolutions.every((c) => c.maxResidual <= 1e-9),
    'Close distinct branches (0.35 m apart on 6000 m scale) are not merged and report ambiguous'
  );

  // 14. Codex exact false-unique counterexample: far receiver (1000000, 300000, 400000), bias = 0
  //     plus near branch (5199.2992, 2310.2730, -962.8148), bias = 1104647.6697 m
  const farRec = { x: 1000000, y: 300000, z: 400000 };
  const farRhos = computePseudoranges(baseSats4, farRec, 0).map((r) => r.pseudorangeMeters);
  // Independently verify both branches satisfy all 4 pseudoranges
  const nearBranchRef = { x: 5199.299151489218, y: 2310.272994716249, z: -962.8147556804915 };
  const nearBiasRef = 1104647.669705078;
  for (let i = 0; i < baseSats4.length; i++) {
    const dFar = Math.hypot(farRec.x - baseSats4[i].x, farRec.y - baseSats4[i].y, farRec.z - baseSats4[i].z);
    const dNear = Math.hypot(nearBranchRef.x - baseSats4[i].x, nearBranchRef.y - baseSats4[i].y, nearBranchRef.z - baseSats4[i].z);
    assertClose(dFar, farRhos[i], `Codex counterexample far branch residual sat ${i + 1}`, 1e-8);
    assertClose(dNear + nearBiasRef, farRhos[i], `Codex counterexample near branch residual sat ${i + 1}`, 1e-6);
  }

  let all24FarAmbig = true;
  for (const p of perms4) {
    const pSats = p.map((i) => baseSats4[i]);
    const pRhos = p.map((i) => farRhos[i]);
    const pSol = solvePseudorangeSystem(pSats, pRhos);
    const hasFar = pSol.candidateSolutions.some(
      (c) =>
        Math.hypot(c.estimatedReceiver.x - farRec.x, c.estimatedReceiver.y - farRec.y, c.estimatedReceiver.z - farRec.z) < 1e-2 &&
        Math.abs(c.estimatedBiasMeters) < 1e-2 &&
        c.maxResidual <= 1e-6
    );
    const hasNear = pSol.candidateSolutions.some(
      (c) =>
        Math.hypot(c.estimatedReceiver.x - nearBranchRef.x, c.estimatedReceiver.y - nearBranchRef.y, c.estimatedReceiver.z - nearBranchRef.z) < 1e-2 &&
        Math.abs(c.estimatedBiasMeters - nearBiasRef) < 1e-2 &&
        c.maxResidual <= 1e-6
    );
    if (pSol.status !== 'ambiguous' || pSol.candidateSolutions.length !== 2 || !hasFar || !hasNear) {
      all24FarAmbig = false;
      break;
    }
  }
  assert(
    all24FarAmbig,
    'Codex far-receiver false-unique counterexample reports ambiguous with both branches across all 24 permutations'
  );
}

// ====================================================
// TEST GROUP 13: Step 8 — Translation-Invariant Deduplication & Coordinate Precision
// ====================================================
console.log('\nTest Group 13: Step 8 — Translation-Invariant Deduplication & Coordinate Precision');
{
  const generatePermutations = (arr) => {
    if (arr.length <= 1) return [arr];
    const res = [];
    for (let i = 0; i < arr.length; i++) {
      const rest = arr.slice(0, i).concat(arr.slice(i + 1));
      for (const p of generatePermutations(rest)) {
        res.push([arr[i], ...p]);
      }
    }
    return res;
  };

  const baseSats4 = CLOCK_BIAS_DEFAULTS.satellites;
  const ambigRec = { x: 10000, y: -3000, z: 9000 };
  const ambigBiasUs = clockBiasUsFromDistance(200);
  const perms4 = generatePermutations([0, 1, 2, 3]);

  // Test B: Large common coordinate translation [1e15, 1e15, 1e15]
  const offset1e15 = 1e15;
  const sats1e15 = baseSats4.map((s) => ({
    x: s.x + offset1e15,
    y: s.y + offset1e15,
    z: s.z + offset1e15,
    label: s.label
  }));
  const rec1e15 = {
    x: ambigRec.x + offset1e15,
    y: ambigRec.y + offset1e15,
    z: ambigRec.z + offset1e15
  };
  const rhos1e15 = computePseudoranges(sats1e15, rec1e15, ambigBiasUs).map((r) => r.pseudorangeMeters);
  const sol1e15 = solvePseudorangeSystem(sats1e15, rhos1e15);
  assert(
    sol1e15.status === 'ambiguous' && sol1e15.candidateSolutions.length === 2,
    'Test B: [1e15, 1e15, 1e15] translated 4-sat system returns ambiguous with 2 branches (never merged)'
  );
  for (let b = 0; b < sol1e15.candidateSolutions.length; b++) {
    const cand = sol1e15.candidateSolutions[b];
    for (let i = 0; i < sats1e15.length; i++) {
      const d = Math.hypot(
        cand.estimatedReceiver.x - sats1e15[i].x,
        cand.estimatedReceiver.y - sats1e15[i].y,
        cand.estimatedReceiver.z - sats1e15[i].z
      );
      assert(
        Math.abs(d + cand.estimatedBiasMeters - rhos1e15[i]) <= 0.2,
        `Test B: Translated branch ${b + 1} satisfies sat ${i + 1} pseudorange within numerical tolerance`
      );
    }
  }

  // Test C: All 24 permutations of [1e15, 1e15, 1e15] translated counterexample
  let all24TranslatedAmbig = true;
  for (const p of perms4) {
    const pSats = p.map((i) => sats1e15[i]);
    const pRhos = p.map((i) => rhos1e15[i]);
    const pSol = solvePseudorangeSystem(pSats, pRhos);
    if (pSol.status !== 'ambiguous' || pSol.candidateSolutions.length !== 2) {
      all24TranslatedAmbig = false;
      break;
    }
  }
  assert(
    all24TranslatedAmbig,
    'Test C: All 24 permutations of [1e15, 1e15, 1e15] translated counterexample return ambiguous with 2 branches'
  );

  // Test D: Translation invariance across zero, moderate (1e5), large (1e9), and 1e15 offsets
  for (const off of [0, 1e5, 1e9, 1e15]) {
    const tSats = baseSats4.map((s) => ({ x: s.x + off, y: s.y + off, z: s.z + off }));
    const tRec = { x: ambigRec.x + off, y: ambigRec.y + off, z: ambigRec.z + off };
    const tRhos = computePseudoranges(tSats, tRec, ambigBiasUs).map((r) => r.pseudorangeMeters);
    const tSol = solvePseudorangeSystem(tSats, tRhos);
    assert(
      tSol.status === 'ambiguous' && tSol.candidateSolutions.length === 2,
      `Test D: Ambiguous classification invariant at common offset ${off}`
    );
  }

  // Conservative indeterminate when float64 coordinate precision is severely degraded (offset 1e17)
  const off1e17 = 1e17;
  const uSats1e17 = baseSats4.map((s) => ({ x: s.x + off1e17, y: s.y + off1e17, z: s.z + off1e17 }));
  const uRec1e17 = {
    x: CLOCK_BIAS_DEFAULTS.receiver.x + off1e17,
    y: CLOCK_BIAS_DEFAULTS.receiver.y + off1e17,
    z: CLOCK_BIAS_DEFAULTS.receiver.z + off1e17
  };
  const uRhos1e17 = computePseudoranges(uSats1e17, uRec1e17, 1).map((r) => r.pseudorangeMeters);
  const uSol1e17 = solvePseudorangeSystem(uSats1e17, uRhos1e17, { residualTol: 100 });
  assert(
    uSol1e17.status !== 'unique',
    'Test D: Severely precision-degraded offset (1e17) conservatively avoids claiming unique'
  );

  // Test E: Genuine duplicate candidates across subsets/starts are still deduplicated (even under 1e9 translation)
  const sats5 = [...baseSats4, { x: -3000, y: -4000, z: 6000, label: 'S5' }];
  for (const off of [0, 1e9]) {
    const tSats5 = sats5.map((s) => ({ x: s.x + off, y: s.y + off, z: s.z + off }));
    const tRec5 = {
      x: CLOCK_BIAS_DEFAULTS.receiver.x + off,
      y: CLOCK_BIAS_DEFAULTS.receiver.y + off,
      z: CLOCK_BIAS_DEFAULTS.receiver.z + off
    };
    const tRhos5 = computePseudoranges(tSats5, tRec5, 1).map((r) => r.pseudorangeMeters);
    const tSol5 = solvePseudorangeSystem(tSats5, tRhos5);
    assert(
      tSol5.status === 'unique' && tSol5.candidateSolutions.length === 1,
      `Test E: Genuine duplicates across 5 subsets deduplicate cleanly to unique at offset ${off}`
    );
  }

  // Test F: Large-geometry (~4.5e8 m baseline) counterexample with 1 m / 0.5 m branch separation
  // Ensures large constellation geomScale does not merge distinct close receiver solutions
  const largeRhos = [
    115470054.08792515,
    230940107.9258503,
    365148371.9201107,
    476095228.81952333
  ];
  const mkLargeSat = (r, ry, rz) => {
    const x = (r + 0.75) / 2;
    const rem = r * r - x * x;
    const n = Math.hypot(ry, rz);
    const sc = Math.sqrt(rem) / n;
    return { x, y: ry * sc, z: rz * sc };
  };
  const largeSats = [
    mkLargeSat(largeRhos[0], 1, 0),
    mkLargeSat(largeRhos[1], 0, 1),
    mkLargeSat(largeRhos[2], 1, 1),
    mkLargeSat(largeRhos[3], -1, -1)
  ];
  // Independently verify Branch A (0,0,0), 0 and Branch B (1,0,0), 0.5 satisfy all 4 unsquared pseudoranges
  for (let i = 0; i < largeSats.length; i++) {
    const dA = Math.hypot(largeSats[i].x, largeSats[i].y, largeSats[i].z);
    const dB = Math.hypot(1 - largeSats[i].x, -largeSats[i].y, -largeSats[i].z) + 0.5;
    assertClose(dA, largeRhos[i], `Large-geometry Branch A unsquared sat ${i + 1}`, 1e-6);
    assertClose(dB, largeRhos[i], `Large-geometry Branch B unsquared sat ${i + 1}`, 1e-6);
  }
  const largeSol = solvePseudorangeSystem(largeSats, largeRhos);
  assert(
    largeSol.status === 'indeterminate' && largeSol.candidateSolutions.length === 2,
    'Large-geometry (~4.5e8 m) ill-conditioned counterexample returns conservative indeterminate with 2 candidates (never unique)'
  );
  const refLargeCands = largeSol.candidateSolutions;
  let all24LargeConsistent = true;
  for (const p of perms4) {
    const pSats = p.map((i) => largeSats[i]);
    const pRhos = p.map((i) => largeRhos[i]);
    const pSol = solvePseudorangeSystem(pSats, pRhos);
    const allCandValid = pSol.candidateSolutions.every((c) =>
      pSats.every((s, idx) => {
        const d = Math.hypot(
          c.estimatedReceiver.x - s.x,
          c.estimatedReceiver.y - s.y,
          c.estimatedReceiver.z - s.z
        );
        return Math.abs(d + c.estimatedBiasMeters - pRhos[idx]) <= 1e-6;
      })
    );
    const matchesRef =
      pSol.candidateSolutions.length === 2 &&
      pSol.candidateSolutions.every(
        (c, idx) =>
          Math.hypot(
            c.estimatedReceiver.x - refLargeCands[idx].estimatedReceiver.x,
            c.estimatedReceiver.y - refLargeCands[idx].estimatedReceiver.y,
            c.estimatedReceiver.z - refLargeCands[idx].estimatedReceiver.z
          ) < 1e-9 &&
          Math.abs(c.estimatedBiasMeters - refLargeCands[idx].estimatedBiasMeters) < 1e-9
      );
    if (pSol.status !== 'indeterminate' || !allCandValid || !matchesRef) {
      all24LargeConsistent = false;
      break;
    }
  }
  assert(
    all24LargeConsistent,
    'All 24 permutations of large-geometry counterexample return indeterminate with identical 2 candidates and <= 1e-6 m independent residuals'
  );

  // Test G: Adversarial near-coplanar sweep around the 1e-8 coplanarity threshold
  const nearCopSats = [
    baseSats4[0],
    baseSats4[1],
    baseSats4[2],
    { x: 9000, y: 10000, z: -6000 + 1e-6, label: 'S4_near_cop' }
  ];
  const nearCopRhos = computePseudoranges(nearCopSats, CLOCK_BIAS_DEFAULTS.receiver, 1).map(
    (r) => r.pseudorangeMeters
  );
  const nearCopSol = solvePseudorangeSystem(nearCopSats, nearCopRhos);
  assert(
    nearCopSol.status === 'ill-conditioned' && nearCopSol.estimatedReceiver === null,
    'Test G: Near-coplanar 4-sat geometry (1e-6 m off plane) is rejected as ill-conditioned'
  );
  const aboveCopSats = [
    baseSats4[0],
    baseSats4[1],
    baseSats4[2],
    { x: 9000, y: 10000, z: -6000 + 100, label: 'S4_above_cop' }
  ];
  const aboveCopRhos = computePseudoranges(aboveCopSats, CLOCK_BIAS_DEFAULTS.receiver, 1).map(
    (r) => r.pseudorangeMeters
  );
  const aboveCopSol = solvePseudorangeSystem(aboveCopSats, aboveCopRhos);
  assert(
    aboveCopSol.status === 'unique' || aboveCopSol.status === 'ambiguous',
    'Test G: Non-coplanar geometry (100 m off plane, well above threshold) solves cleanly'
  );

  // Test H: Extreme clock bias (+5000 us ~ 1,498,962 m on 6000 m constellation) — verify ALL coordinates & residuals
  const extremeBiasUs = 5000;
  const extremeBiasMeters = clockBiasDistanceMeters(extremeBiasUs);
  const extremeRhos = computePseudoranges(baseSats4, CLOCK_BIAS_DEFAULTS.receiver, extremeBiasUs).map(
    (r) => r.pseudorangeMeters
  );
  const extremeSol = solvePseudorangeSystem(baseSats4, extremeRhos);
  assert(
    extremeSol.status === 'unique' && extremeSol.maxResidual <= 1e-6,
    'Test H: Extreme clock bias (+5000 us) solves to unique with <= 1e-6 m residual'
  );
  assertClose(extremeSol.estimatedReceiver.x, CLOCK_BIAS_DEFAULTS.receiver.x, 'Extreme bias x', 1e-4);
  assertClose(extremeSol.estimatedReceiver.y, CLOCK_BIAS_DEFAULTS.receiver.y, 'Extreme bias y', 1e-4);
  assertClose(extremeSol.estimatedReceiver.z, CLOCK_BIAS_DEFAULTS.receiver.z, 'Extreme bias z', 1e-4);
  assertClose(extremeSol.estimatedBiasMeters, extremeBiasMeters, 'Extreme bias (m)', 1e-3);
  assertClose(extremeSol.estimatedBiasUs, extremeBiasUs, 'Extreme bias (us)', 1e-6);
  for (let i = 0; i < baseSats4.length; i++) {
    const d = Math.hypot(
      extremeSol.estimatedReceiver.x - baseSats4[i].x,
      extremeSol.estimatedReceiver.y - baseSats4[i].y,
      extremeSol.estimatedReceiver.z - baseSats4[i].z
    );
    assertClose(d + extremeSol.estimatedBiasMeters, extremeRhos[i], `Extreme bias independent sat ${i + 1}`, 1e-6);
  }

  // Test I: Poorly conditioned narrow-cone geometry -> exact conservative indeterminate
  const narrowSats = [
    { x: 1e7, y: 0, z: 0 },
    { x: 1e7, y: 20, z: 0 },
    { x: 1e7, y: 0, z: 20 },
    { x: 1e7 + 0.05, y: 20, z: 20 }
  ];
  const narrowRhos = computePseudoranges(narrowSats, { x: 0, y: 0, z: 0 }, 0).map(
    (r) => r.pseudorangeMeters
  );
  const narrowSol = solvePseudorangeSystem(narrowSats, narrowRhos);
  assert(
    narrowSol.status === 'indeterminate' &&
      narrowSol.estimatedReceiver === null &&
      narrowSol.estimatedBiasMeters === null,
    'Test I: Poorly conditioned narrow-cone geometry returns exact indeterminate with null point estimate'
  );

  // Test J: Codex translated tiny-scale multi-candidate precision failure (sc = 1e-6, off = 1e15)
  // Intended branch separation (~1e-6 m) is far below float64 coordinate ULP (~0.222 m).
  const tinyScale = 1e-6;
  const tinyOffset = 1e15;
  const tinySats = largeSats.map((s) => ({
    x: s.x * tinyScale + tinyOffset,
    y: s.y * tinyScale + tinyOffset,
    z: s.z * tinyScale + tinyOffset
  }));
  const tinyRhos = largeRhos.map((r) => r * tinyScale);
  const tinySol = solvePseudorangeSystem(tinySats, tinyRhos);
  assert(
    tinySol.status === 'indeterminate' &&
      tinySol.estimatedReceiver === null &&
      tinySol.estimatedBiasMeters === null &&
      tinySol.estimatedBiasUs === null,
    'Test J: Translated tiny-scale precision failure (sep 1e-6 m < ULP 0.222 m) returns exact indeterminate'
  );
  let all24TinyIndet = true;
  for (const p of perms4) {
    const pSol = solvePseudorangeSystem(
      p.map((i) => tinySats[i]),
      p.map((i) => tinyRhos[i])
    );
    if (pSol.status !== 'indeterminate' || pSol.estimatedReceiver !== null) {
      all24TinyIndet = false;
      break;
    }
  }
  assert(
    all24TinyIndet,
    'Test J: All 24 permutations of translated tiny-scale case return indeterminate (never ambiguous or unique)'
  );

  // Two-branch system at offset 1e17 (coordUlp ~ 22.2 m > 1e-4 * geomScale) must also return indeterminate
  const ambigOff1e17 = 1e17;
  const ambigSats1e17 = baseSats4.map((s) => ({
    x: s.x + ambigOff1e17,
    y: s.y + ambigOff1e17,
    z: s.z + ambigOff1e17
  }));
  const ambigRec1e17 = {
    x: ambigRec.x + ambigOff1e17,
    y: ambigRec.y + ambigOff1e17,
    z: ambigRec.z + ambigOff1e17
  };
  const ambigRhos1e17 = computePseudoranges(ambigSats1e17, ambigRec1e17, ambigBiasUs).map(
    (r) => r.pseudorangeMeters
  );
  const ambigSol1e17 = solvePseudorangeSystem(ambigSats1e17, ambigRhos1e17);
  assert(
    ambigSol1e17.status === 'indeterminate' && ambigSol1e17.estimatedReceiver === null,
    'Test J: Two-branch system at 1e17 offset (precisionLimited) returns exact indeterminate'
  );

  // Test K: Satellite-proximity branch rejection & discriminant cancellation (symSats zOff = 0.0001 m)
  // Branch 2 lies within 1e-8 * geomScale of S4 and must not allow a false 'unique' classification.
  const symSats = [
    { x: 6000, y: 0, z: 0 },
    { x: -6000, y: 0, z: 0 },
    { x: 0, y: 6000, z: 0 },
    { x: 0, y: 0, z: -6000 }
  ];
  const zOff0001Rec = { x: 0, y: 0, z: -6000.0001 };
  const zOff0001Rhos = computePseudoranges(symSats, zOff0001Rec, 0).map((r) => r.pseudorangeMeters);
  const zOff0001Sol = solvePseudorangeSystem(symSats, zOff0001Rhos);
  assert(
    zOff0001Sol.status === 'indeterminate' &&
      zOff0001Sol.estimatedReceiver === null &&
      zOff0001Sol.estimatedBiasMeters === null &&
      zOff0001Sol.estimatedBiasUs === null,
    'Test K: symSats zOff=0.0001 m returns exact indeterminate with null top-level estimates'
  );
  let all24ZOffIndet = true;
  for (const p of perms4) {
    const pSol = solvePseudorangeSystem(
      p.map((i) => symSats[i]),
      p.map((i) => zOff0001Rhos[i])
    );
    if (
      pSol.status !== 'indeterminate' ||
      pSol.estimatedReceiver !== null ||
      pSol.estimatedBiasMeters !== null
    ) {
      all24ZOffIndet = false;
      break;
    }
  }
  assert(
    all24ZOffIndet,
    'Test K: All 24 permutations of symSats zOff=0.0001 m return indeterminate with null estimates'
  );

  // Sweep around the satellite-proximity & discriminant-cancellation boundary: never false 'unique'
  let sweepNoFalseUnique = true;
  for (const zOff of [0.01, 0.001, 0.0005, 0.0004, 0.0003, 0.0002, 0.0001, 0.00005, 0.00001]) {
    const sr = { x: 0, y: 0, z: -6000 - zOff };
    const sRhos = computePseudoranges(symSats, sr, 0).map((r) => r.pseudorangeMeters);
    const sSol = solvePseudorangeSystem(symSats, sRhos);
    if (sSol.status === 'unique') {
      sweepNoFalseUnique = false;
      break;
    }
  }
  assert(
    sweepNoFalseUnique,
    'Test K: Threshold sweep zOff in [0.01 .. 0.00001] produces zero false unique classifications'
  );

  // Test L: Signed clock-bias mathematical contract for zero and negative pseudoranges
  const zeroRhosSol = solvePseudorangeSystem(baseSats4, [0, 0, 0, 0]);
  assert(
    zeroRhosSol.status === 'unique' &&
      zeroRhosSol.estimatedBiasMeters < 0 &&
      baseSats4.every(
        (s) =>
          Math.abs(
            Math.hypot(
              zeroRhosSol.estimatedReceiver.x - s.x,
              zeroRhosSol.estimatedReceiver.y - s.y,
              zeroRhosSol.estimatedReceiver.z - s.z
            ) + zeroRhosSol.estimatedBiasMeters
          ) <= 1e-6
      ),
    'Test L: Zero pseudoranges mathematically solve to circumcenter with negative clock bias'
  );
  const negRhos = [-100, -200, -300, -400];
  const negRhosSol = solvePseudorangeSystem(baseSats4, negRhos);
  assert(
    negRhosSol.status === 'unique' &&
      negRhosSol.estimatedBiasMeters < 0 &&
      baseSats4.every(
        (s, i) =>
          Math.abs(
            Math.hypot(
              negRhosSol.estimatedReceiver.x - s.x,
              negRhosSol.estimatedReceiver.y - s.y,
              negRhosSol.estimatedReceiver.z - s.z
            ) +
              negRhosSol.estimatedBiasMeters -
              negRhos[i]
          ) <= 1e-6
      ),
    'Test L: Negative pseudoranges mathematically solve under signed clock bias b < 0'
  );

  // Test M: Irrelevant subset discriminant cancellation must NOT suppress valid 5-sat unique solution
  const symSats5 = [...symSats, { x: 0, y: 0, z: -10000, label: 'S5_resolve' }];
  const zOff0005Rec = { x: 0, y: 0, z: -6000.0005 };
  const zOff0005Rhos4 = computePseudoranges(symSats, zOff0005Rec, 0).map((r) => r.pseudorangeMeters);
  const zOff0005Sol4 = solvePseudorangeSystem(symSats, zOff0005Rhos4);
  assert(
    zOff0005Sol4.status === 'indeterminate' && zOff0005Sol4.estimatedReceiver === null,
    'Test M: 4-sat zOff=0.0005 m (no resolving 5th sat) returns exact indeterminate'
  );

  const zOff0005Rhos5 = computePseudoranges(symSats5, zOff0005Rec, 0).map((r) => r.pseudorangeMeters);
  const zOff0005Sol5 = solvePseudorangeSystem(symSats5, zOff0005Rhos5);
  assert(
    zOff0005Sol5.status === 'unique' && zOff0005Sol5.maxResidual <= 1e-6,
    'Test M: 5-sat zOff=0.0005 m recovers unique full-system solution despite subset cancellation'
  );
  assertClose(zOff0005Sol5.estimatedReceiver.x, zOff0005Rec.x, 'Test M 5-sat x', 1e-6);
  assertClose(zOff0005Sol5.estimatedReceiver.y, zOff0005Rec.y, 'Test M 5-sat y', 1e-6);
  assertClose(zOff0005Sol5.estimatedReceiver.z, zOff0005Rec.z, 'Test M 5-sat z', 1e-6);
  assertClose(zOff0005Sol5.estimatedBiasMeters, 0, 'Test M 5-sat bias (m)', 1e-6);
  assertClose(zOff0005Sol5.estimatedBiasUs, 0, 'Test M 5-sat bias (us)', 1e-9);
  for (let i = 0; i < symSats5.length; i++) {
    const d = Math.hypot(
      zOff0005Sol5.estimatedReceiver.x - symSats5[i].x,
      zOff0005Sol5.estimatedReceiver.y - symSats5[i].y,
      zOff0005Sol5.estimatedReceiver.z - symSats5[i].z
    );
    assertClose(d + zOff0005Sol5.estimatedBiasMeters, zOff0005Rhos5[i], `Test M 5-sat indep residual ${i + 1}`, 1e-6);
  }

  const perms5Local = generatePermutations([0, 1, 2, 3, 4]);
  let all120TestM = true;
  for (const p of perms5Local) {
    const pSats = p.map((i) => symSats5[i]);
    const pRhos = p.map((i) => zOff0005Rhos5[i]);
    const pSol = solvePseudorangeSystem(pSats, pRhos);
    const indepOk =
      pSol.estimatedReceiver !== null &&
      pSats.every((s, idx) => {
        const d = Math.hypot(
          pSol.estimatedReceiver.x - s.x,
          pSol.estimatedReceiver.y - s.y,
          pSol.estimatedReceiver.z - s.z
        );
        return Math.abs(d + pSol.estimatedBiasMeters - pRhos[idx]) <= 1e-6;
      });
    if (
      pSol.status !== 'unique' ||
      !indepOk ||
      Math.hypot(
        pSol.estimatedReceiver.x - zOff0005Rec.x,
        pSol.estimatedReceiver.y - zOff0005Rec.y,
        pSol.estimatedReceiver.z - zOff0005Rec.z
      ) > 1e-6 ||
      Math.abs(pSol.estimatedBiasMeters) > 1e-6
    ) {
      all120TestM = false;
      break;
    }
  }
  assert(
    all120TestM,
    'Test M: All 120 permutations of 5-sat zOff=0.0005 m return unique with exact state and independent residuals'
  );

  // Also verify 5-sat zOff=0.0001 m recovers unique (alternate branch rejected by S5)
  const zOff0001Rhos5 = computePseudoranges(symSats5, zOff0001Rec, 0).map((r) => r.pseudorangeMeters);
  const zOff0001Sol5 = solvePseudorangeSystem(symSats5, zOff0001Rhos5);
  assert(
    zOff0001Sol5.status === 'unique' && zOff0001Sol5.maxResidual <= 1e-6,
    'Test M: 5-sat zOff=0.0001 m recovers unique full-system solution (alternate branch fails S5)'
  );
  assertClose(zOff0001Sol5.estimatedReceiver.x, zOff0001Rec.x, 'Test M 5-sat zOff=0.0001 x', 1e-6);
  assertClose(zOff0001Sol5.estimatedReceiver.y, zOff0001Rec.y, 'Test M 5-sat zOff=0.0001 y', 1e-6);
  assertClose(zOff0001Sol5.estimatedReceiver.z, zOff0001Rec.z, 'Test M 5-sat zOff=0.0001 z', 1e-6);
  assertClose(zOff0001Sol5.estimatedBiasMeters, 0, 'Test M 5-sat zOff=0.0001 bias (m)', 1e-6);
  assertClose(zOff0001Sol5.estimatedBiasUs, 0, 'Test M 5-sat zOff=0.0001 bias (us)', 1e-9);
  for (let i = 0; i < symSats5.length; i++) {
    const d = Math.hypot(
      zOff0001Sol5.estimatedReceiver.x - symSats5[i].x,
      zOff0001Sol5.estimatedReceiver.y - symSats5[i].y,
      zOff0001Sol5.estimatedReceiver.z - symSats5[i].z
    );
    assertClose(d + zOff0001Sol5.estimatedBiasMeters, zOff0001Rhos5[i], `Test M 5-sat zOff=0.0001 indep residual ${i + 1}`, 1e-6);
  }
  let all120TestM0001 = true;
  for (const p of perms5Local) {
    const pSats = p.map((i) => symSats5[i]);
    const pRhos = p.map((i) => zOff0001Rhos5[i]);
    const pSol = solvePseudorangeSystem(pSats, pRhos);
    const indepOk =
      pSol.estimatedReceiver !== null &&
      pSats.every((s, idx) => {
        const d = Math.hypot(
          pSol.estimatedReceiver.x - s.x,
          pSol.estimatedReceiver.y - s.y,
          pSol.estimatedReceiver.z - s.z
        );
        return Math.abs(d + pSol.estimatedBiasMeters - pRhos[idx]) <= 1e-6;
      });
    if (
      pSol.status !== 'unique' ||
      !indepOk ||
      Math.hypot(
        pSol.estimatedReceiver.x - zOff0001Rec.x,
        pSol.estimatedReceiver.y - zOff0001Rec.y,
        pSol.estimatedReceiver.z - zOff0001Rec.z
      ) > 1e-6 ||
      Math.abs(pSol.estimatedBiasMeters) > 1e-6 ||
      Math.abs(pSol.estimatedBiasUs) > 1e-9
    ) {
      all120TestM0001 = false;
      break;
    }
  }
  assert(
    all120TestM0001,
    'Test M: All 120 permutations of 5-sat zOff=0.0001 m return unique with exact state, bias (m & us), and independent residuals'
  );

  // Test N: Adversarial clean-subset completeness cases
  // N1: Subset solved with negative discriminant (no real roots) must never yield false unique
  const negDiscSats = [
    { x: 6000, y: 0, z: 0 },
    { x: -6000, y: 0, z: 0 },
    { x: 0, y: 6000, z: 0 },
    { x: 0, y: 0, z: 6000 }
  ];
  // Equal ranges impossible with large offset on one sat driving B^2 - 4AC < 0
  const negDiscRhos = [5000, 12000, 5000, 5000];
  const negDiscSol = solvePseudorangeSystem(negDiscSats, negDiscRhos);
  assert(
    negDiscSol.status !== 'unique' &&
      (negDiscSol.status === 'inconsistent' || negDiscSol.status === 'non-convergent') &&
      negDiscSol.estimatedReceiver === null &&
      negDiscSol.candidateSolutions.length === 0,
    'Test N1: 4-sat subset with no real roots (disc < 0) returns no solution and never claims unique'
  );

  // N2: All algebraic roots rejected by physical-range filter (rho_i - b < 0)
  // Construct 4-sat system with exact distances from origin shifted by large positive bias?
  // Wait: under signed clock bias b < 0, rho_i - b can still be positive; verify that the
  // solver returns the exact signed-bias root with independent residuals when valid.
  const physFiltSats = [
    { x: 10000, y: 0, z: 0 },
    { x: -10000, y: 0, z: 0 },
    { x: 0, y: 10000, z: 0 },
    { x: 0, y: 0, z: 10000 }
  ];
  const physFiltRhos = [1000, -1000, 1000, 1000];
  const physFiltSol = solvePseudorangeSystem(physFiltSats, physFiltRhos);
  assert(
    physFiltSol.status === 'unique' &&
      physFiltSol.estimatedBiasMeters < 0 &&
      physFiltSol.maxResidual <= 1e-6 &&
      physFiltSats.every((s, idx) => {
        const d = Math.hypot(
          physFiltSol.estimatedReceiver.x - s.x,
          physFiltSol.estimatedReceiver.y - s.y,
          physFiltSol.estimatedReceiver.z - s.z
        );
        return Math.abs(d + physFiltSol.estimatedBiasMeters - physFiltRhos[idx]) <= 1e-6;
      }),
    'Test N2: Signed-bias 4-sat system [1000,-1000,1000,1000] solves accurately with b < 0 and rho_i - b > 0'
  );

  // N3: 6-sat case with 1 cancelled/coplanar-neighbor subset and duplicate clean witnessing subsets
  const symSats6 = [
    ...symSats5,
    { x: 3000, y: -2000, z: 5000, label: 'S6_clean' }
  ];
  const zOff0005Rhos6 = computePseudoranges(symSats6, zOff0005Rec, 0).map((r) => r.pseudorangeMeters);
  const zOff0005Sol6Fwd = solvePseudorangeSystem(symSats6, zOff0005Rhos6);
  const zOff0005Sol6Rev = solvePseudorangeSystem([...symSats6].reverse(), [...zOff0005Rhos6].reverse());
  assert(
    zOff0005Sol6Fwd.status === 'unique' &&
      zOff0005Sol6Rev.status === 'unique' &&
      zOff0005Sol6Fwd.maxResidual <= 1e-6 &&
      zOff0005Sol6Rev.maxResidual <= 1e-6 &&
      Math.hypot(
        zOff0005Sol6Fwd.estimatedReceiver.x - zOff0005Rec.x,
        zOff0005Sol6Fwd.estimatedReceiver.y - zOff0005Rec.y,
        zOff0005Sol6Fwd.estimatedReceiver.z - zOff0005Rec.z
      ) <= 1e-6 &&
      Math.abs(zOff0005Sol6Fwd.estimatedBiasMeters) <= 1e-6,
    'Test N3: 6-sat system with cancelled subset and duplicate clean witnessing subsets recovers unique order-invariantly'
  );

  // N4: Cancelled 4-sat subset + unusable 5th satellite (inconsistent so clean subsets have no valid full-system candidate)
  // Must report inconsistent (never unique) even though a least-squares best-fit diagnostic exists.
  const unusable5Rhos = [...zOff0005Rhos4, zOff0005Rhos5[4] + 25000];
  const unusable5Sol = solvePseudorangeSystem(symSats5, unusable5Rhos);
  assert(
    unusable5Sol.status === 'inconsistent' && unusable5Sol.maxResidual > 1000,
    'Test N4: Cancelled subset + unusable extra satellite (no full-system valid candidate) reports inconsistent, never unique'
  );

  // N5: 4-sat subset with severe cancellation + 5th satellite in xy-plane (both branches still within tolerance)
  const cop5Sats = [...symSats, { x: 2000, y: 2000, z: 0, label: 'S5_cop_xy' }];
  const cop5Rhos = computePseudoranges(cop5Sats, zOff0005Rec, 0).map((r) => r.pseudorangeMeters);
  const cop5Sol = solvePseudorangeSystem(cop5Sats, cop5Rhos);
  assert(
    cop5Sol.status !== 'unique' &&
      (cop5Sol.status === 'ambiguous' || cop5Sol.status === 'indeterminate') &&
      cop5Sol.estimatedReceiver === null,
    'Test N5: Coplanar 5th satellite without resolving alternate branch never claims unique'
  );

  // Test O: Numerical operating-domain boundary tests
  // O1: Coordinate quantization boundary (coordUlp / geomScale <= 1e-4 vs > 1e-4)
  const domSats = [
    { x: 6000, y: 0, z: 0 },
    { x: -6000, y: 0, z: 0 },
    { x: 0, y: 6000, z: 0 },
    { x: 0, y: 0, z: 6000 },
    { x: 0, y: 0, z: -6000 }
  ];
  const domRec = { x: 1000, y: -500, z: 250 };
  const insideOffset = 1e14; // coordUlp ~ 0.022 m -> coordUlp/geomScale ~ 3.7e-6 <= 1e-4
  const outsideOffset = 1e16; // coordUlp ~ 2.22 m -> coordUlp/geomScale ~ 3.7e-4 > 1e-4
  const domSatsIn = domSats.map((s) => ({ x: s.x + insideOffset, y: s.y + insideOffset, z: s.z + insideOffset }));
  const domRhosIn = computePseudoranges(domSatsIn, { x: domRec.x + insideOffset, y: domRec.y + insideOffset, z: domRec.z + insideOffset }, 0).map((r) => r.pseudorangeMeters);
  const domSolIn = solvePseudorangeSystem(domSatsIn, domRhosIn);
  assert(
    domSolIn.status === 'unique' && domSolIn.estimatedReceiver !== null,
    'Test O1: Inside coordinate quantization domain (offset 1e14, ratio ~3.7e-6 <= 1e-4) returns unique'
  );
  const domSatsOut = domSats.map((s) => ({ x: s.x + outsideOffset, y: s.y + outsideOffset, z: s.z + outsideOffset }));
  const domRhosOut = computePseudoranges(domSatsOut, { x: domRec.x + outsideOffset, y: domRec.y + outsideOffset, z: domRec.z + outsideOffset }, 0).map((r) => r.pseudorangeMeters);
  const domSolOut = solvePseudorangeSystem(domSatsOut, domRhosOut);
  assert(
    domSolOut.status === 'indeterminate' && domSolOut.estimatedReceiver === null,
    'Test O1: Outside coordinate quantization domain (offset 1e16, ratio ~3.7e-4 > 1e-4) returns indeterminate'
  );

  // O2: Exhaustive subset domain boundary (N = 12 vs N = 13)
  const domSats12 = [
    { x: 6000, y: 0, z: 0 },
    { x: -6000, y: 0, z: 0 },
    { x: 0, y: 6000, z: 0 },
    { x: 0, y: -6000, z: 0 },
    { x: 0, y: 0, z: 6000 },
    { x: 0, y: 0, z: -6000 },
    { x: 4000, y: 4000, z: 4000 },
    { x: -4000, y: 4000, z: 4000 },
    { x: 4000, y: -4000, z: 4000 },
    { x: 4000, y: 4000, z: -4000 },
    { x: -4000, y: -4000, z: 4000 },
    { x: -4000, y: 4000, z: -4000 }
  ];
  const domRhos12 = computePseudoranges(domSats12, domRec, 10).map((r) => r.pseudorangeMeters);
  const domSol12 = solvePseudorangeSystem(domSats12, domRhos12);
  assert(
    domSol12.status === 'unique' && domSol12.estimatedReceiver !== null && domSol12.maxResidual <= 1e-6,
    'Test O2: N = 12 (exact upper boundary of exhaustive domain) returns unique'
  );
  const domSats13 = [...domSats12, { x: 2000, y: -3000, z: -5000 }];
  const domRhos13 = computePseudoranges(domSats13, domRec, 10).map((r) => r.pseudorangeMeters);
  const domSol13 = solvePseudorangeSystem(domSats13, domRhos13);
  assert(
    domSol13.status === 'indeterminate' && domSol13.estimatedReceiver === null,
    'Test O2: N = 13 (just outside exhaustive domain) returns indeterminate'
  );

  // O3: Discriminant cancellation boundary on 4-sat symSats (zOff = 0.0005 indeterminate vs 0.05 ambiguous)
  const wellSepRec = { x: 0, y: 0, z: -6000.05 };
  const wellSepRhos = computePseudoranges(symSats, wellSepRec, 0).map((r) => r.pseudorangeMeters);
  const wellSepSol = solvePseudorangeSystem(symSats, wellSepRhos);
  assert(
    wellSepSol.status === 'ambiguous' && wellSepSol.candidateSolutions.length === 2,
    'Test O3: 4-sat symSats zOff=0.05 m (above cancellation threshold) resolves cleanly as ambiguous'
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
