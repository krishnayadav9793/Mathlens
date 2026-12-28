/**
 * GPSLens — Website Step 8 (PDF Step 9): Measurement Errors & Least-Squares Test Suite
 * Deterministic verification of leastSquares.js (zero random seeds).
 */

import {
  DEFAULT_LS_2D_SATELLITES,
  DEFAULT_LS_2D_RECEIVER,
  DEFAULT_LS_SATELLITES,
  DEFAULT_LS_RECEIVER,
  DEFAULT_LS_BIAS_US,
  DEFAULT_LS_PRESETS,
  generateNoisyPseudoranges,
  evaluatePseudorangeResiduals,
  buildPseudorangeJacobian,
  computeHouseholderQR,
  solvePseudorangeLeastSquares,
  solve2DRangeLeastSquares,
  clockBiasDistanceMeters
} from '../math/index.js';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(cond, msg) {
  totalTests++;
  if (cond) {
    passedTests++;
    console.log(`  ✓ ${msg}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${msg}`);
  }
}

function assertClose(actual, expected, msg, tol = 1e-6) {
  const diff = Math.abs(actual - expected);
  assert(
    Number.isFinite(actual) && diff <= tol,
    `${msg} (${actual} ≈ ${expected}, diff=${diff.toExponential(2)})`
  );
}

function assertThrows(fn, msg) {
  totalTests++;
  let threw = false;
  try {
    fn();
  } catch {
    threw = true;
  }
  if (threw) {
    passedTests++;
    console.log(`  ✓ ${msg}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${msg} (did not throw)`);
  }
}

console.log('\n====================================================');
console.log('   GPSLens Step 8 (PDF Step 9) Least-Squares Suite  ');
console.log('====================================================\n');

// 1. Ideal & zero-noise measurements recover exact receiver & clock bias
console.log('Test Group 1: Ideal & Zero-Noise Recovery');
{
  const gen = generateNoisyPseudoranges(DEFAULT_LS_SATELLITES, DEFAULT_LS_RECEIVER, DEFAULT_LS_BIAS_US, [0, 0, 0, 0, 0, 0]);
  const sol = solvePseudorangeLeastSquares(DEFAULT_LS_SATELLITES, gen.measured);
  assert(sol.status === 'converged' && sol.converged === true && sol.isConsistent === true, 'Ideal 6-sat system converges consistently');
  assertClose(sol.estimatedReceiver.x, DEFAULT_LS_RECEIVER.x, 'Ideal receiver x', 1e-6);
  assertClose(sol.estimatedReceiver.y, DEFAULT_LS_RECEIVER.y, 'Ideal receiver y', 1e-6);
  assertClose(sol.estimatedReceiver.z, DEFAULT_LS_RECEIVER.z, 'Ideal receiver z', 1e-6);
  assertClose(sol.estimatedBiasMeters, clockBiasDistanceMeters(DEFAULT_LS_BIAS_US), 'Ideal clock bias (m)', 1e-6);
  assertClose(sol.estimatedBiasUs, DEFAULT_LS_BIAS_US, 'Ideal clock bias (us)', 1e-9);
  assert(sol.maxAbsResidual <= 1e-6, 'Ideal max residual <= 1e-6 m');
  assert(sol.rank === 4 && sol.degreesOfFreedom === 2, 'Ideal 6-sat has rank 4 and DOF 2');

  const ideal2D = DEFAULT_LS_2D_SATELLITES.map((s) =>
    Math.hypot(DEFAULT_LS_2D_RECEIVER.x - s.x, DEFAULT_LS_2D_RECEIVER.y - s.y)
  );
  const sol2D = solve2DRangeLeastSquares(DEFAULT_LS_2D_SATELLITES, ideal2D);
  assert(sol2D.status === 'converged' && sol2D.rmsResidual <= 1e-6, 'Ideal 2D 4-sat converges with zero residual');
  assertClose(sol2D.estimatedReceiver.x, DEFAULT_LS_2D_RECEIVER.x, 'Ideal 2D x', 1e-6);
  assertClose(sol2D.estimatedReceiver.y, DEFAULT_LS_2D_RECEIVER.y, 'Ideal 2D y', 1e-6);
}

// 2. Noisy measurements, objective reduction & independent residual verification
console.log('\nTest Group 2: Noisy Overdetermined Systems & Residual Verification');
{
  const atmPreset = DEFAULT_LS_PRESETS.find((p) => p.id === 'atmospheric');
  const heavyPreset = DEFAULT_LS_PRESETS.find((p) => p.id === 'heavy-noise');

  const genAtm = generateNoisyPseudoranges(DEFAULT_LS_SATELLITES, DEFAULT_LS_RECEIVER, DEFAULT_LS_BIAS_US, atmPreset.errorsMeters);
  const solAtm = solvePseudorangeLeastSquares(DEFAULT_LS_SATELLITES, genAtm.measured);
  assert(solAtm.status === 'converged' && solAtm.isConsistent === false, 'Atmospheric noise converges as inconsistent overdetermined system');
  assert(solAtm.objectiveReduction > 0 && solAtm.sumSquaredResiduals < solAtm.initialObjective, 'Objective Σeᵢ² strictly decreases during refinement');
  assert(solAtm.estimatedReceiver !== null && Number.isFinite(solAtm.estimatedBiasMeters), 'Produces finite receiver and clock-bias estimate');

  // Independently verify every residual and Σeᵢ²
  let indepSSR = 0;
  for (let i = 0; i < DEFAULT_LS_SATELLITES.length; i++) {
    const s = DEFAULT_LS_SATELLITES[i];
    const d = Math.hypot(
      solAtm.estimatedReceiver.x - s.x,
      solAtm.estimatedReceiver.y - s.y,
      solAtm.estimatedReceiver.z - s.z
    );
    const e = d + solAtm.estimatedBiasMeters - genAtm.measured[i];
    assertClose(solAtm.residuals[i], e, `Independent residual sat ${i + 1}`, 1e-9);
    indepSSR += e * e;
  }
  assertClose(solAtm.sumSquaredResiduals, indepSSR, 'Independent Σeᵢ² matches solver', 1e-8);

  // Different noise levels produce appropriately different residuals
  const genHeavy = generateNoisyPseudoranges(DEFAULT_LS_SATELLITES, DEFAULT_LS_RECEIVER, DEFAULT_LS_BIAS_US, heavyPreset.errorsMeters);
  const solHeavy = solvePseudorangeLeastSquares(DEFAULT_LS_SATELLITES, genHeavy.measured);
  assert(solHeavy.status === 'converged' && solHeavy.rmsResidual > solAtm.rmsResidual, 'Heavy noise produces strictly larger RMS residual than atmospheric noise');

  // Noisy 2D verification
  const noisy2D = DEFAULT_LS_2D_SATELLITES.map(
    (s, i) => Math.hypot(DEFAULT_LS_2D_RECEIVER.x - s.x, DEFAULT_LS_2D_RECEIVER.y - s.y) + [0.35, -0.25, 0.4, -0.2][i]
  );
  const sol2DNoisy = solve2DRangeLeastSquares(DEFAULT_LS_2D_SATELLITES, noisy2D);
  assert(sol2DNoisy.status === 'converged' && sol2DNoisy.sumSquaredResiduals > 0, 'Noisy 2D produces finite best-fit with positive Σeᵢ²');
  const evalCheck = evaluatePseudorangeResiduals(DEFAULT_LS_SATELLITES, genAtm.measured, solAtm.estimatedReceiver, solAtm.estimatedBiasMeters);
  assertClose(evalCheck.rmsResidual, solAtm.rmsResidual, 'evaluatePseudorangeResiduals agrees with solver RMS', 1e-9);
}

// 3. Insufficient satellite count, rank deficiency & ill-conditioning
console.log('\nTest Group 3: Degenerate Geometry & Conditioning');
{
  const gen3 = generateNoisyPseudoranges(DEFAULT_LS_SATELLITES.slice(0, 3), DEFAULT_LS_RECEIVER, 0, [0, 0, 0]);
  const sol3 = solvePseudorangeLeastSquares(DEFAULT_LS_SATELLITES.slice(0, 3), gen3.measured);
  assert(sol3.status === 'underdetermined' && sol3.estimatedReceiver === null, '3 satellites return underdetermined with null estimate');

  const sol2DUnder = solve2DRangeLeastSquares(DEFAULT_LS_2D_SATELLITES.slice(0, 2), [5, 5]);
  assert(sol2DUnder.status === 'underdetermined' && sol2DUnder.estimatedReceiver === null, '2 satellites in 2D return underdetermined');

  // Coplanar 3D satellites => rank deficient
  const coplanarSats = [
    { x: 10000, y: 0, z: 5000 },
    { x: -10000, y: 0, z: 5000 },
    { x: 0, y: 10000, z: 5000 },
    { x: 0, y: -10000, z: 5000 },
    { x: 5000, y: 5000, z: 5000 }
  ];
  const genCop = generateNoisyPseudoranges(coplanarSats, { x: 0, y: 0, z: 0 }, 0, [0, 0, 0, 0, 0]);
  const solCop = solvePseudorangeLeastSquares(coplanarSats, genCop.measured);
  assert(solCop.status === 'rank-deficient' && solCop.estimatedReceiver === null, 'Coplanar 3D satellites return rank-deficient with null estimate');

  // Collinear 2D satellites => rank deficient
  const col2D = [{ x: 0, y: 0 }, { x: 5, y: 0 }, { x: 10, y: 0 }];
  const solCol2D = solve2DRangeLeastSquares(col2D, [5, 5, 5], { initialReceiver: { x: 5, y: 3 } });
  assert(solCol2D.status === 'rank-deficient' && solCol2D.estimatedReceiver === null, 'Collinear 2D satellites return rank-deficient');

  // Poorly conditioned narrow-cone 3D geometry rejected with conditionTol
  const narrowSats = [
    { x: 0, y: 0, z: 20000 },
    { x: 5, y: 0, z: 20000 },
    { x: 0, y: 5, z: 20000 },
    { x: 5, y: 5, z: 20000 },
    { x: 2.5, y: 2.5, z: 20005 }
  ];
  const genNarrow = generateNoisyPseudoranges(narrowSats, { x: 0, y: 0, z: 0 }, 0, [0, 0, 0, 0, 0]);
  const solNarrow = solvePseudorangeLeastSquares(narrowSats, genNarrow.measured, { conditionTol: 1e4 });
  assert(
    (solNarrow.status === 'ill-conditioned' || solNarrow.status === 'rank-deficient') && solNarrow.estimatedReceiver === null,
    'Poorly conditioned narrow-cone geometry does not silently return a trustworthy-looking estimate'
  );

  // Direct QR test: overdetermined linear system A x ≈ b
  const qr = computeHouseholderQR([[1, 0], [0, 1], [1, 1]], [1, 2, 3]);
  assert(!qr.rankDeficient && qr.rank === 2, 'Householder QR solves full-rank 3x2 system');
  assertClose(qr.x[0], 1, 'QR exact solution x0', 1e-12);
  assertClose(qr.x[1], 2, 'QR exact solution x1', 1e-12);

  // Jacobian singularity when receiver == satellite
  const jSing = buildPseudorangeJacobian(DEFAULT_LS_SATELLITES, DEFAULT_LS_SATELLITES[0]);
  assert(jSing.singular === true && jSing.jacobian === null, 'Jacobian detects receiver-at-satellite singularity');
}

// 4. Invalid inputs & convergence limit failure state
console.log('\nTest Group 4: Validation & Convergence Limits');
{
  const gen = generateNoisyPseudoranges(DEFAULT_LS_SATELLITES, DEFAULT_LS_RECEIVER, 0, [0, 0, 0, 0, 0, 0]);
  assertThrows(() => solvePseudorangeLeastSquares([], []), 'Rejects empty satellites array');
  assertThrows(() => solvePseudorangeLeastSquares(DEFAULT_LS_SATELLITES, [1, 2]), 'Rejects mismatched pseudoranges length');
  assertThrows(() => solvePseudorangeLeastSquares(DEFAULT_LS_SATELLITES, [NaN, ...gen.measured.slice(1)]), 'Rejects NaN pseudorange');
  assertThrows(() => solvePseudorangeLeastSquares(DEFAULT_LS_SATELLITES, [Infinity, ...gen.measured.slice(1)]), 'Rejects Infinity pseudorange');
  assertThrows(() => solvePseudorangeLeastSquares(DEFAULT_LS_SATELLITES, gen.measured, { maxIterations: 0 }), 'Rejects non-positive maxIterations');
  assertThrows(() => solvePseudorangeLeastSquares(DEFAULT_LS_SATELLITES, gen.measured, { tol: NaN }), 'Rejects NaN tol');
  assertThrows(() => solve2DRangeLeastSquares(DEFAULT_LS_2D_SATELLITES, [-1, 5, 5, 5]), 'Rejects negative 2D distance');

  // Force non-convergence with maxIterations = 1 and distant initial guess
  const solNonConv = solvePseudorangeLeastSquares(DEFAULT_LS_SATELLITES, gen.measured, {
    maxIterations: 1,
    initialReceiver: { x: 50000, y: -40000, z: 30000 }
  });
  assert(solNonConv.status === 'non-convergent' && solNonConv.estimatedReceiver === null, 'Non-convergence within iteration limit returns non-convergent with null estimate');
}

// 5. Equilibrated Column-Pivoted Householder QR diagnostics
console.log('\nTest Group 5: Column-Pivoted Equilibrated QR Diagnostics');
{
  // Poorly scaled columns: unpivoted/unequilibrated QR would falsely flag rank deficiency
  const qrScaled = computeHouseholderQR(
    [[1e6, 0], [0, 1e-6], [1e6, 1e-6]],
    [2, 3, 5]
  );
  assert(
    !qrScaled.rankDeficient && qrScaled.rank === 2 && qrScaled.conditionIsEstimate === true,
    'Equilibrated QRP preserves full rank 2 under 1e12 column scale disparity'
  );
  assertClose(qrScaled.x[0], 2e-6, 'Scaled QR x0', 1e-16);
  assertClose(qrScaled.x[1], 3e6, 'Scaled QR x1', 1e-4);

  // Leading zero entry requires column pivoting
  const qrPivot = computeHouseholderQR(
    [[0, 1], [1, 1], [2, 1]],
    [1, 3, 5]
  );
  assert(!qrPivot.rankDeficient && qrPivot.rank === 2, 'QRP solves system with zero leading column entry');
  assertClose(qrPivot.x[0], 2, 'QRP x0', 1e-12);
  assertClose(qrPivot.x[1], 1, 'QRP x1', 1e-12);

  // Nearly dependent columns => large condition estimate flagged as estimate
  const qrNearDep = computeHouseholderQR(
    [[1, 1], [1, 1 + 1e-6], [1, 1 + 2e-6]],
    [2, 2, 2]
  );
  assert(
    !qrNearDep.rankDeficient && qrNearDep.conditionEstimate > 1e5 && qrNearDep.conditionIsEstimate === true,
    'Nearly dependent columns produce large conditionEstimate marked as proxy'
  );

  // Exact rank deficiency
  const qrRankDef = computeHouseholderQR(
    [[1, 2], [2, 4], [3, 6]],
    [1, 2, 3]
  );
  assert(
    qrRankDef.rankDeficient === true && qrRankDef.rank === 1 && qrRankDef.x === null,
    'Rank-deficient 3x2 matrix reports rank 1 and null solution'
  );

  // Zero column
  const qrZeroCol = computeHouseholderQR(
    [[0, 1], [0, 2], [0, 3]],
    [1, 2, 3]
  );
  assert(
    qrZeroCol.rankDeficient === true && qrZeroCol.rank === 1 && qrZeroCol.x === null,
    'Matrix with zero column reports rank-deficient with rank 1'
  );

  // Wide rectangular (m < n)
  const qrWide = computeHouseholderQR(
    [[1, 0, 1], [0, 1, 1]],
    [1, 2]
  );
  assert(
    qrWide.rankDeficient === true && qrWide.x === null,
    'Underdetermined wide matrix (m < n) reports rankDeficient and null x'
  );
}

// 6. Convergence, line-search safety & monotonic objective history
console.log('\nTest Group 6: Line-Search Safety & Objective Monotonicity');
{
  const atmPreset = DEFAULT_LS_PRESETS.find((p) => p.id === 'atmospheric');
  const genAtm = generateNoisyPseudoranges(DEFAULT_LS_SATELLITES, DEFAULT_LS_RECEIVER, DEFAULT_LS_BIAS_US, atmPreset.errorsMeters);
  const solAtm = solvePseudorangeLeastSquares(DEFAULT_LS_SATELLITES, genAtm.measured);
  assert(solAtm.converged === true && solAtm.status === 'converged', 'Noisy 3D system genuinely converges');

  let monotonic = true;
  for (let i = 1; i < solAtm.history.length; i++) {
    const prev = solAtm.history[i - 1].objective;
    const curr = solAtm.history[i].objective;
    if (curr > prev + 16 * Number.EPSILON * Math.max(1, prev)) {
      monotonic = false;
      break;
    }
  }
  assert(monotonic, 'Accepted Gauss-Newton history objectives never meaningfully increase');

  // Extreme conflicting 2D geometry starting near S1 must NOT falsely claim converged
  const s2Hard = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }];
  const sol2DHard = solve2DRangeLeastSquares(s2Hard, [1e6, 0, 0, 1e6], {
    initialReceiver: { x: 1e-8, y: 0 },
    tol: 1e-12
  });
  assert(
    sol2DHard.converged === false &&
      (sol2DHard.status === 'stalled' || sol2DHard.status === 'non-convergent') &&
      sol2DHard.estimatedReceiver === null,
    'Conflicting 2D case never falsely reports converged on difficult/failed steps'
  );
}

// 7. Overflow/underflow-safe QR norms & pre-early-return input validation
console.log('\nTest Group 7: Overflow/Underflow-Safe QR Norms & Pre-Return Validation');
{
  // Very large finite entries (x^2 overflows to Infinity without scaling)
  const qrLarge = computeHouseholderQR(
    [[1e200, 0], [0, 1e200], [1e200, 1e200]],
    [2, 3, 5]
  );
  assert(
    !qrLarge.rankDeficient && qrLarge.rank === 2 && Number.isFinite(qrLarge.x[0]) && Number.isFinite(qrLarge.x[1]),
    'QR handles very large finite entries (1e200) without intermediate overflow'
  );
  assertClose(qrLarge.x[0] * 1e200, 2, 'Large QR scaled residual x0', 1e-12);
  assertClose(qrLarge.x[1] * 1e200, 3, 'Large QR scaled residual x1', 1e-12);

  // Very small finite entries (x^2 underflows to 0 without scaling)
  const qrTiny = computeHouseholderQR(
    [[1e-200, 0], [0, 1e-200], [1e-200, 1e-200]],
    [2, 3, 5]
  );
  assert(
    !qrTiny.rankDeficient && qrTiny.rank === 2 && Number.isFinite(qrTiny.x[0]) && Number.isFinite(qrTiny.x[1]),
    'QR handles very small finite entries (1e-200) without underflow-induced zero norm'
  );
  assertClose(qrTiny.x[0] * 1e-200, 2, 'Tiny QR scaled residual x0', 1e-12);
  assertClose(qrTiny.x[1] * 1e-200, 3, 'Tiny QR scaled residual x1', 1e-12);

  // Mixed extreme magnitudes (1e200 vs 1e-200)
  const qrMixed = computeHouseholderQR(
    [[1e200, 0], [0, 1e-200], [1e200, 1e-200]],
    [2, 3, 5]
  );
  assert(
    !qrMixed.rankDeficient && qrMixed.rank === 2 && Number.isFinite(qrMixed.x[0]) && Number.isFinite(qrMixed.x[1]),
    'QR preserves rank 2 for mixed extreme magnitudes (1e200 and 1e-200)'
  );
  assertClose(qrMixed.x[0] * 1e200, 2, 'Mixed QR x0*1e200', 1e-12);
  assertClose(qrMixed.x[1] * 1e-200, 3, 'Mixed QR x1*1e-200', 1e-12);

  // Non-finite entries explicitly rejected
  assertThrows(() => computeHouseholderQR([[NaN, 0], [0, 1]], [1, 1]), 'Rejects NaN in matrix A');
  assertThrows(() => computeHouseholderQR([[Infinity, 0], [0, 1]], [1, 1]), 'Rejects Infinity in matrix A');
  assertThrows(() => computeHouseholderQR([[1, 0], [0, 1]], [1, NaN]), 'Rejects NaN in rhs');
  assertThrows(() => computeHouseholderQR([[1, 0, 1], [0, 1, 1]], [1, Infinity]), 'Rejects Infinity in wide-matrix rhs');

  // Malformed RHS length rejected BEFORE m < n early return
  assertThrows(() => computeHouseholderQR([[1, 0], [0, 1], [1, 1]], [1, 2]), 'Rejects mismatched rhs for tall matrix');
  assertThrows(() => computeHouseholderQR([[1, 0, 1], [0, 1, 1]], [1]), 'Rejects mismatched rhs for wide matrix (before m < n return)');
  assertThrows(() => computeHouseholderQR([[1, 0], [0]], [1, 2]), 'Rejects ragged non-rectangular matrix');
}

// 8. Dedicated natural 3D stalled-line-search regression
console.log('\nTest Group 8: Natural 3D Stalled Line-Search Regression');
{
  const stallSats3D = [
    { x: 1, y: 0, z: 0 },
    { x: -1, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 },
    { x: 0, y: -1, z: 0 },
    { x: 0, y: 0, z: 1 },
    { x: 0, y: 0, z: -1 }
  ];
  const stallRhos3D = [1e8, 0, 1e8, 0, 1e8, 0];
  const stallInitRec = { x: 0.5, y: 0.5, z: 0.5 };
  const stallInitBias = 1e8;
  const stallSol = solvePseudorangeLeastSquares(stallSats3D, stallRhos3D, {
    initialReceiver: stallInitRec,
    initialBiasMeters: stallInitBias,
    tol: 1e-12,
    maxIterations: 60
  });
  assert(
    stallSol.status === 'stalled' &&
      stallSol.converged === false &&
      stallSol.stalled === true &&
      stallSol.estimatedReceiver === null &&
      stallSol.iterations === 1 &&
      stallSol.rank === 4,
    'Natural 3D conflicting fixture stalls on all 12 backtracking halvings without claiming convergence'
  );
  assert(
    stallSol.lastAcceptedReceiver.x === stallInitRec.x &&
      stallSol.lastAcceptedReceiver.y === stallInitRec.y &&
      stallSol.lastAcceptedReceiver.z === stallInitRec.z &&
      stallSol.lastAcceptedBiasMeters === stallInitBias &&
      stallSol.sumSquaredResiduals === stallSol.initialObjective &&
      stallSol.objectiveReduction === 0,
    'Stalled 3D solve preserves exact last-accepted state and objective unchanged'
  );
  assert(
    Number.isFinite(stallSol.gradientInfNorm) &&
      stallSol.gradientInfNorm > 0 &&
      stallSol.conditionIsEstimate === true &&
      stallSol.message.includes('12 halvings'),
    'Stalled 3D solve reports finite gradientInfNorm, conditionIsEstimate proxy flag, and stall message'
  );
}

console.log('\n====================================================');
console.log(`Results: ${passedTests} / ${totalTests} tests passed (${failedTests} failed)`);
console.log('====================================================\n');

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('ALL GPSLENS STEP 8 (PDF STEP 9) LEAST-SQUARES TESTS PASSED!\n');
}
