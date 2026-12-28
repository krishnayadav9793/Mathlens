/**
 * GPSLens — Website Step 9 (PDF Step 9.1–9.5) Linear Least-Squares Test Suite
 * Run with: node test/linearLeastSquares.test.mjs
 */

import {
  LINEAR_LS_DEFAULTS,
  buildMeasurementSet,
  buildSubtractedLinearSystem,
  evaluateLinearResiduals,
  computePositionError,
  solveLinearLeastSquares,
  analyzeStep9LinearLS,
  computeEqualScaleViewport
} from '../math/linearLeastSquares.js';
import { computeHouseholderQR } from '../math/leastSquares.js';

let passed = 0;
let failed = 0;

function assert(condition, label) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${label}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${label}`);
  }
}

function assertClose(actual, expected, label, tol = 1e-9) {
  const diff = Math.abs(actual - expected);
  if (Number.isFinite(actual) && diff <= tol) {
    passed++;
    console.log(`  ✓ ${label} (${actual} ≈ ${expected}, diff=${diff.toExponential(2)})`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${label} (got ${actual}, expected ${expected}, diff=${diff})`);
  }
}

function assertThrows(fn, label) {
  try {
    fn();
    failed++;
    console.error(`  ✗ FAIL: ${label} (did not throw)`);
  } catch {
    passed++;
    console.log(`  ✓ ${label}`);
  }
}

console.log('==========================================================');
console.log('   GPSLens Step 9 (PDF 9.1–9.5) Linear LS Test Suite      ');
console.log('==========================================================\n');

// Group 1: Accurate 3-satellite & 4-satellite baseline (overdetermined yet consistent)
console.log('Test Group 1: Accurate Baseline (Zero Error)');
{
  const result = analyzeStep9LinearLS(
    LINEAR_LS_DEFAULTS.satellites,
    LINEAR_LS_DEFAULTS.receiver,
    [0, 0, 0, 0]
  );
  assert(result.valid === true, 'Zero-error measurement set is valid');
  assert(result.systemFull.equationCount === 3, '4 satellites produce 3 subtracted equations');
  assert(result.systemFull.isOverdetermined === true, '3 equations in 2 unknowns is overdetermined');
  assert(result.leastSquares.isConsistent === true, 'Zero-error overdetermined system IS consistent');
  assertClose(result.subtractionEstimate.solution.x, 3, '3-sat x = 3');
  assertClose(result.subtractionEstimate.solution.y, 4, '3-sat y = 4');
  assertClose(result.leastSquares.solution.x, 3, '4-sat LS x = 3');
  assertClose(result.leastSquares.solution.y, 4, '4-sat LS y = 4');
  assertClose(result.leastSquares.sumSquaredResiduals, 0, 'Consistent SSR = 0', 1e-12);
  assertClose(result.leastSquaresError.magnitude, 0, 'Zero positioning error at true P', 1e-12);
}

// Group 2: Exact PDF Step 9.1–9.2 example (d1'=5, d2'=5, d3'=5.5)
console.log('\nTest Group 2: PDF Step 9.1–9.2 Single-Satellite Error (S3 +0.5)');
{
  const result = analyzeStep9LinearLS(
    LINEAR_LS_DEFAULTS.satellites,
    LINEAR_LS_DEFAULTS.receiver,
    [0, 0, 0.5, 0]
  );
  assertClose(result.measurement.measuredDistances[0], 5, "d1' = 5");
  assertClose(result.measurement.measuredDistances[1], 5, "d2' = 5");
  assertClose(result.measurement.measuredDistances[2], 5.5, "d3' = 5.5");
  assertClose(result.measurement.measuredDistances[3], 5, "d4' = 5");

  // Subtracted equations from PDF
  assertClose(result.system3.A[0][0], 12, 'A[0][0] = 12');
  assertClose(result.system3.A[0][1], 0, 'A[0][1] = 0');
  assertClose(result.system3.b[0], 36, 'b[0] = 36');
  assertClose(result.system3.A[1][0], 0, 'A[1][0] = 0');
  assertClose(result.system3.A[1][1], 16, 'A[1][1] = 16');
  assertClose(result.system3.b[1], 58.75, 'b[1] = 58.75');

  // Exact subtraction-based estimate (PDF rounds 3.671875 to 3.67187)
  assertClose(result.subtractionEstimate.solution.x, 3, 'PDF 3-sat estimate x = 3');
  assertClose(result.subtractionEstimate.solution.y, 3.671875, 'PDF 3-sat estimate y = 3.671875 (235/64)');
  assertClose(result.subtractionError.displacement.x, 0, 'Displacement ΔP.x = 0');
  assertClose(result.subtractionError.displacement.y, 0.328125, 'Displacement ΔP.y = 0.328125');
  assertClose(result.subtractionError.magnitude, 0.328125, 'Error magnitude ‖ΔP‖₂ = 0.328125');
}

// Group 3: Exact PDF Step 9.3–9.5 overdetermined system, residuals & least squares
console.log('\nTest Group 3: PDF Step 9.3–9.5 Overdetermined System & Least Squares');
{
  const result = analyzeStep9LinearLS(
    LINEAR_LS_DEFAULTS.satellites,
    LINEAR_LS_DEFAULTS.receiver,
    [0, 0, 0.5, 0]
  );
  const { A, b } = result.systemFull;
  assertClose(A[2][0], 12, 'A[2][0] = 12');
  assertClose(A[2][1], 16, 'A[2][1] = 16');
  assertClose(b[2], 100, 'b[2] = 100');
  assert(result.leastSquares.isConsistent === false, 'Noisy 4-sat system is inconsistent');
  assert(result.leastSquares.rank === 2, 'Matrix A has full column rank 2');

  // Independent exact analytical reference from normal equations:
  // A^T A = [[288, 192], [192, 512]], A^T b = [1632, 2540], det = 110592
  // x* = 347904 / 110592 = 151/48 ≈ 3.1458333333333335
  // y* = 418176 / 110592 = 121/32 = 3.78125
  const refX = 151 / 48;
  const refY = 121 / 32;
  assertClose(result.leastSquares.solution.x, refX, 'QR LS x* matches exact 151/48');
  assertClose(result.leastSquares.solution.y, refY, 'QR LS y* matches exact 121/32');

  // Check residual vector r = AX - b independently
  const rSub = result.subtractionResidualsOnFull;
  assertClose(rSub.residuals[0], 0, '3-sat residual r1 = 0');
  assertClose(rSub.residuals[1], 0, '3-sat residual r2 = 0');
  assertClose(rSub.residuals[2], -5.25, '3-sat residual r3 = -5.25');
  assertClose(rSub.sumSquaredResiduals, 27.5625, '3-sat SSR on full system = 27.5625');

  const rLs = result.leastSquares;
  assertClose(rLs.residuals[0], 12 * refX - 36, 'LS residual r1 = AX - b');
  assertClose(rLs.residuals[1], 16 * refY - 58.75, 'LS residual r2 = AX - b');
  assertClose(rLs.residuals[2], 12 * refX + 16 * refY - 100, 'LS residual r3 = AX - b');

  // Verify orthogonality of optimal residual to Col(A): A^T r = 0
  const atR0 = A.reduce((sum, row, i) => sum + row[0] * rLs.residuals[i], 0);
  const atR1 = A.reduce((sum, row, i) => sum + row[1] * rLs.residuals[i], 0);
  assertClose(atR0, 0, 'Optimality A^T r [0] = 0', 1e-10);
  assertClose(atR1, 0, 'Optimality A^T r [1] = 0', 1e-10);

  // Verify LS strictly minimizes SSR vs 3-sat estimate AND local perturbations
  assert(
    rLs.sumSquaredResiduals < rSub.sumSquaredResiduals,
    'LS SSR is strictly smaller than 3-sat subtraction SSR'
  );
  for (const [dx, dy] of [[0.01, 0], [-0.01, 0], [0, 0.01], [0, -0.01], [0.05, -0.05]]) {
    const perturbed = evaluateLinearResiduals(A, b, { x: refX + dx, y: refY + dy });
    assert(
      perturbed.sumSquaredResiduals > rLs.sumSquaredResiduals,
      `Perturbation (${dx},${dy}) yields strictly larger SSR`
    );
  }
}

// Group 4: Multi-satellite noise & ground-truth independence
console.log('\nTest Group 4: Multi-Satellite Noise & Residual != Error');
{
  const result = analyzeStep9LinearLS(
    LINEAR_LS_DEFAULTS.satellites,
    LINEAR_LS_DEFAULTS.receiver,
    [0.3, -0.25, 0.5, -0.2]
  );
  assert(result.valid === true, 'Multi-noise set is valid');
  assert(result.leastSquares.status === 'solved', 'Multi-noise system solves cleanly');
  assert(result.leastSquares.isConsistent === false, 'Multi-noise system is inconsistent');
  assert(
    result.leastSquares.sumSquaredResiduals < result.subtractionResidualsOnFull.sumSquaredResiduals,
    'LS minimizes SSR relative to 3-sat estimate under multi-satellite noise'
  );

  // Verify solver does not secretly depend on actualReceiver (only measuredDistances)
  const altReceiver = { x: 1, y: 1 };
  const directMeas = result.measurement.measuredDistances;
  const sysDirect = buildSubtractedLinearSystem(LINEAR_LS_DEFAULTS.satellites, directMeas);
  const directSol = solveLinearLeastSquares(sysDirect.A, sysDirect.b);
  assertClose(directSol.solution.x, result.leastSquares.solution.x, 'Solver x independent of ground truth');
  assertClose(directSol.solution.y, result.leastSquares.solution.y, 'Solver y independent of ground truth');
  const errAlt = computePositionError(altReceiver, directSol.solution);
  assert(errAlt.magnitude > 0, 'Position error changes when comparing against different reference point');
}

// Group 5: Degenerate, rank-deficient & underdetermined cases
console.log('\nTest Group 5: Rank-Deficient, Identical & Underdetermined Geometry');
{
  // Collinear satellites
  const collinear = [
    { x: 0, y: 0, label: 'S1' },
    { x: 2, y: 0, label: 'S2' },
    { x: 4, y: 0, label: 'S3' },
    { x: 6, y: 0, label: 'S4' }
  ];
  const colRes = analyzeStep9LinearLS(collinear, { x: 3, y: 4 }, [0, 0, 0, 0]);
  assert(colRes.leastSquares.status === 'rank-deficient', 'Collinear satellites flagged as rank-deficient');
  assert(colRes.leastSquares.solution === null, 'Rank-deficient solver returns null solution');

  // Identical satellites
  const identical = [
    { x: 2, y: 2, label: 'S1' },
    { x: 2, y: 2, label: 'S2' },
    { x: 2, y: 2, label: 'S3' },
    { x: 2, y: 2, label: 'S4' }
  ];
  const idRes = analyzeStep9LinearLS(identical, { x: 3, y: 4 }, [0, 0, 0, 0]);
  assert(idRes.leastSquares.status === 'rank-deficient', 'Identical satellites flagged as rank-deficient');
  assert(idRes.leastSquares.solution === null, 'Identical satellites return null solution');

  // Underdetermined (only 2 satellites -> 1 linear equation)
  const twoSats = LINEAR_LS_DEFAULTS.satellites.slice(0, 2);
  const twoRes = analyzeStep9LinearLS(twoSats, LINEAR_LS_DEFAULTS.receiver, [0, 0]);
  assert(twoRes.leastSquares.status === 'underdetermined', '2 satellites (1 equation) flagged as underdetermined');
  assert(twoRes.leastSquares.solution === null, 'Underdetermined solver returns null solution');
}

// Group 6: Invalid / non-finite / zero or negative distances
console.log('\nTest Group 6: Invalid Numerical Inputs & Non-Positive Distances');
{
  const zeroDist = analyzeStep9LinearLS(
    LINEAR_LS_DEFAULTS.satellites,
    LINEAR_LS_DEFAULTS.receiver,
    [0, 0, -5, 0]
  );
  assert(zeroDist.valid === false, 'Zero measured distance (d3 + (-5) = 0) rejected cleanly');

  const negDist = analyzeStep9LinearLS(
    LINEAR_LS_DEFAULTS.satellites,
    LINEAR_LS_DEFAULTS.receiver,
    [0, 0, -6, 0]
  );
  assert(negDist.valid === false, 'Negative measured distance rejected cleanly');

  assertThrows(
    () => buildMeasurementSet(LINEAR_LS_DEFAULTS.satellites, LINEAR_LS_DEFAULTS.receiver, [NaN, 0, 0, 0]),
    'Rejects NaN measurement error'
  );
  assertThrows(
    () => buildMeasurementSet(LINEAR_LS_DEFAULTS.satellites, LINEAR_LS_DEFAULTS.receiver, [Infinity, 0, 0, 0]),
    'Rejects Infinity measurement error'
  );
  assertThrows(
    () => solveLinearLeastSquares([[NaN, 0], [0, 1]], [1, 1]),
    'Rejects NaN in matrix A'
  );
  assertThrows(
    () => solveLinearLeastSquares([[1, 0], [0, 1]], [1, Infinity]),
    'Rejects Infinity in vector b'
  );
}

// Group 7: D1 Isotropic equal-scale viewport & circle geometry preservation
console.log('\nTest Group 7: D1 Equal-Scale Viewport Geometry');
{
  const mainView = computeEqualScaleViewport({
    width: 460,
    height: 440,
    pad: 36,
    xMin: -6,
    xMax: 14,
    yMin: -6,
    yMax: 14
  });
  assertClose(mainView.scaleX, mainView.scaleY, 'Main plot scaleX === scaleY', 1e-12);
  assertClose(mainView.toR(5), Math.abs(mainView.toX(5) - mainView.toX(0)), 'Circle radius matches horizontal unit span', 1e-12);
  assertClose(mainView.toR(5), Math.abs(mainView.toY(5) - mainView.toY(0)), 'Circle radius matches vertical unit span', 1e-12);

  // Non-square zoomed container must still enforce equal pixels per unit
  const zoomView = computeEqualScaleViewport({
    width: 460,
    height: 340,
    pad: 38,
    xMin: 2.4,
    xMax: 3.6,
    yMin: 3.2,
    yMax: 4.4
  });
  assertClose(zoomView.scaleX, zoomView.scaleY, 'Zoomed plot scaleX === scaleY (letterboxed)', 1e-12);
  const dxPx = Math.abs(zoomView.toX(3.5) - zoomView.toX(2.5));
  const dyPx = Math.abs(zoomView.toY(4.2) - zoomView.toY(3.2));
  assertClose(dxPx, dyPx, 'Unit coordinate square renders with equal pixel width & height', 1e-12);
  const roundTrip = zoomView.fromSvg(zoomView.toX(3.14), zoomView.toY(3.78));
  assertClose(roundTrip.x, 3.14, 'fromSvg round-trip x', 1e-12);
  assertClose(roundTrip.y, 3.78, 'fromSvg round-trip y', 1e-12);
}

// Group 8: D2 3-satellite vs 4-satellite isolation
console.log('\nTest Group 8: D2 3-Satellite vs 4-Satellite Progression Isolation');
{
  const sats3 = LINEAR_LS_DEFAULTS.satellites.slice(0, 3);
  const res3 = analyzeStep9LinearLS(sats3, LINEAR_LS_DEFAULTS.receiver, [0, 0, 0.5]);
  assert(res3.valid === true, '3-satellite analysis is valid');
  assert(res3.measurement.satellites.length === 3, '3-satellite analysis uses strictly 3 satellites');
  assert(res3.systemFull.equationCount === 2, '3 satellites yield 2 subtracted equations (not 3)');
  assert(res3.systemFull.isOverdetermined === false, '3 satellites are determined, not overdetermined');
  assertClose(res3.subtractionEstimate.solution.x, 3, '3-sat estimate x = 3');
  assertClose(res3.subtractionEstimate.solution.y, 3.671875, '3-sat estimate y = 3.671875');

  const res4 = analyzeStep9LinearLS(
    LINEAR_LS_DEFAULTS.satellites,
    LINEAR_LS_DEFAULTS.receiver,
    [0, 0, 0.5, 0]
  );
  assert(res4.measurement.satellites.length === 4, '4-satellite analysis includes S4');
  assert(res4.systemFull.equationCount === 3, '4 satellites yield 3 subtracted equations');
  assert(res4.systemFull.isOverdetermined === true, '4 satellites are overdetermined');
}

// Group 9: D5 Large finite inputs & numerical overflow detection (exact Codex repro)
console.log('\nTest Group 9: D5 Large Finite Input Overflow Guard');
{
  const codexA = [[1, 0], [0, 1], [1, 1]];
  const codexB = [1e200, 1e200, 1e200];
  const overflowRes = solveLinearLeastSquares(codexA, codexB);
  assert(overflowRes.status === 'numerical-overflow', 'Exact Codex repro returns numerical-overflow (never solved)');
  assert(overflowRes.hasOverflow === true, 'hasOverflow flag is true');
  assert(overflowRes.solution === null, 'Overflow result sets solution to null');
  assert(overflowRes.isConsistent === false, 'Overflow result is never marked consistent');
  assert(overflowRes.sumSquaredResiduals === Infinity, 'Does not silently clamp Infinity SSR');

  // Direct evaluateLinearResiduals overflow check
  const ev = evaluateLinearResiduals(codexA, codexB, { x: 1e200 / 3, y: 1e200 / 3 });
  assert(ev.hasOverflow === true, 'evaluateLinearResiduals flags overflow');
  assert(ev.isFiniteObjective === false, 'evaluateLinearResiduals sets isFiniteObjective=false');

  const extremeB = [1e308, 1e308, 1e308];
  const qrExtreme = computeHouseholderQR(codexA, extremeB);
  assert(qrExtreme.numericalFailure === true, 'QR exposes internal RHS overflow as numericalFailure');
  assert(qrExtreme.rankDeficient === false, 'QR does not mislabel RHS overflow as rank deficiency');
  const extremeRes = solveLinearLeastSquares(codexA, extremeB);
  assert(extremeRes.status === 'numerical-overflow', 'Exact 1e308 Codex repro returns numerical-overflow');
  assert(extremeRes.hasOverflow === true, 'Exact 1e308 Codex repro sets hasOverflow=true');
  assert(extremeRes.solution === null, 'Exact 1e308 Codex repro exposes no position estimate');
  assert(extremeRes.status !== 'rank-deficient', 'Full-rank matrix is not classified rank-deficient on overflow');

  const trueRankDeficient = solveLinearLeastSquares([[1, 0], [2, 0], [3, 0]], [1, 2, 3]);
  assert(trueRankDeficient.status === 'rank-deficient', 'Genuinely rank-deficient matrix remains rank-deficient');
  assert(trueRankDeficient.hasOverflow === false, 'Genuine rank deficiency does not set overflow flag');
}

// Group 10: D7 Tolerance option range validation & ill-conditioned classification
console.log('\nTest Group 10: D7 Tolerance Option Validation & Ill-Conditioning');
{
  const A = [[12, 0], [0, 16], [12, 16]];
  const b = [36, 58.75, 100];

  // Invalid rankTol (<= 0, NaN, Infinity)
  assertThrows(() => solveLinearLeastSquares(A, b, { rankTol: 0 }), 'Rejects rankTol = 0');
  assertThrows(() => solveLinearLeastSquares(A, b, { rankTol: -1e-6 }), 'Rejects negative rankTol');
  assertThrows(() => solveLinearLeastSquares(A, b, { rankTol: NaN }), 'Rejects NaN rankTol');
  assertThrows(() => solveLinearLeastSquares(A, b, { rankTol: Infinity }), 'Rejects Infinity rankTol');

  // Invalid conditionTol (< 1, 0, negative, NaN, Infinity)
  assertThrows(() => solveLinearLeastSquares(A, b, { conditionTol: 0.9 }), 'Rejects conditionTol < 1');
  assertThrows(() => solveLinearLeastSquares(A, b, { conditionTol: 0 }), 'Rejects conditionTol = 0');
  assertThrows(() => solveLinearLeastSquares(A, b, { conditionTol: -10 }), 'Rejects negative conditionTol');
  assertThrows(() => solveLinearLeastSquares(A, b, { conditionTol: NaN }), 'Rejects NaN conditionTol');
  assertThrows(() => solveLinearLeastSquares(A, b, { conditionTol: Infinity }), 'Rejects Infinity conditionTol');

  // Invalid consistencyTol (< 0, NaN, Infinity)
  assertThrows(() => solveLinearLeastSquares(A, b, { consistencyTol: -1e-9 }), 'Rejects negative consistencyTol');
  assertThrows(() => solveLinearLeastSquares(A, b, { consistencyTol: NaN }), 'Rejects NaN consistencyTol');
  assertThrows(() => solveLinearLeastSquares(A, b, { consistencyTol: Infinity }), 'Rejects Infinity consistencyTol');

  // Valid boundary values
  const okZeroCons = solveLinearLeastSquares(
    [[12, 0], [0, 16], [12, 16]],
    [36, 64, 100],
    { consistencyTol: 0 }
  );
  assert(okZeroCons.status === 'solved', 'Accepts boundary consistencyTol = 0');

  const okMinCond = solveLinearLeastSquares(A, b, { conditionTol: 1 });
  assert(okMinCond.status === 'ill-conditioned', 'Boundary conditionTol = 1 rejects non-orthogonal system as ill-conditioned');
  assert(okMinCond.solution === null, 'Ill-conditioned result returns null solution');

  // Nearly linearly dependent columns trigger ill-conditioned (even after column equilibration)
  const nearDepA = [[1, 1], [1, 1 + 1e-7], [2, 2]];
  const nearDepB = [2, 2, 4];
  const illRes = solveLinearLeastSquares(nearDepA, nearDepB);
  assert(illRes.status === 'ill-conditioned', 'Nearly linearly dependent columns flagged as ill-conditioned');
  assert(illRes.solution === null, 'Ill-conditioned system returns null solution');
}

// Group 11: FRESH-001 Translation-Stable Local-Frame Formulation
console.log('\nTest Group 11: FRESH-001 Translation Stability & Metamorphic Checks');
{
  const translateSats = (sats, vx, vy) => sats.map((s) => ({ ...s, x: s.x + vx, y: s.y + vy }));
  const baseSats = LINEAR_LS_DEFAULTS.satellites;
  const baseRec = LINEAR_LS_DEFAULTS.receiver;

  // A. Original geometry (T = 0)
  const res0 = analyzeStep9LinearLS(baseSats, baseRec, [0, 0, 0, 0]);
  assert(res0.leastSquares.status === 'solved', 'T=0 status is solved');
  assertClose(res0.leastSquares.solution.x, 3, 'T=0 x ≈ 3', 1e-12);
  assertClose(res0.leastSquares.solution.y, 4, 'T=0 y ≈ 4', 1e-12);
  assertClose(res0.leastSquares.sumSquaredResiduals, 0, 'T=0 SSR ≈ 0', 1e-12);

  // B. Exact FRESH-001 reproduction at T = 1e9
  const T9 = 1e9;
  const res9 = analyzeStep9LinearLS(
    translateSats(baseSats, T9, T9),
    { x: baseRec.x + T9, y: baseRec.y + T9 },
    [0, 0, 0, 0]
  );
  assert(res9.leastSquares.status === 'solved', 'T=1e9 status is solved');
  assertClose(res9.leastSquares.solution.x, T9 + 3, 'T=1e9 x ≈ 1e9 + 3', 1e-5);
  assertClose(res9.leastSquares.solution.y, T9 + 4, 'T=1e9 y ≈ 1e9 + 4', 1e-5);
  assertClose(res9.leastSquares.solution.x - T9, 3, 'T=1e9 local offset x recovers 3', 1e-5);
  assertClose(res9.leastSquares.solution.y - T9, 4, 'T=1e9 local offset y recovers 4', 1e-5);
  assert(
    Math.hypot(res9.leastSquares.solution.x - T9, res9.leastSquares.solution.y - T9) > 4,
    'T=1e9 does NOT collapse to (1e9, 1e9)'
  );
  assertClose(res9.leastSquares.sumSquaredResiduals, 0, 'T=1e9 SSR remains ≈ 0', 1e-12);

  // C. Larger safe translations (IEEE-754 float64 ULP-aware tolerances)
  // At magnitude T, 1 ULP ≈ T * Number.EPSILON (~2.22e-16 * T).
  // For T=1e6, ULP≈2.2e-10; T=1e12, ULP≈2.2e-4; T=1e14, ULP≈2.2e-2.
  for (const T of [1e6, 1e12, 1e14]) {
    const tol = Math.max(1e-7, 16 * Number.EPSILON * T);
    const resT = analyzeStep9LinearLS(
      translateSats(baseSats, T, T),
      { x: baseRec.x + T, y: baseRec.y + T },
      [0, 0, 0, 0]
    );
    assert(resT.leastSquares.status === 'solved', `T=${T.toExponential(0)} status is solved`);
    assertClose(resT.leastSquares.solution.x, T + 3, `T=${T.toExponential(0)} x ≈ T+3 (tol=${tol.toExponential(1)})`, tol);
    assertClose(resT.leastSquares.solution.y, T + 4, `T=${T.toExponential(0)} y ≈ T+4 (tol=${tol.toExponential(1)})`, tol);
    assertClose(resT.leastSquares.localSolution.x, 3, `T=${T.toExponential(0)} localSolution.x ≈ 3`, Math.max(1e-7, 64 * Number.EPSILON * T));
    assertClose(resT.leastSquares.localSolution.y, 4, `T=${T.toExponential(0)} localSolution.y ≈ 4`, Math.max(1e-7, 64 * Number.EPSILON * T));
  }

  // D. Translation metamorphic property: P'(S_i + v, d_i) = P(S_i, d_i) + v (noisy PDF example)
  const baseNoisy = analyzeStep9LinearLS(baseSats, baseRec, [0, 0, 0.5, 0]);
  const noisyDists = baseNoisy.measurement.measuredDistances;
  for (const [vx, vy] of [[25, -40], [-1e4, 2.5e4], [1e6, -1e6], [1e8, 5e7]]) {
    const shiftedSats = translateSats(baseSats, vx, vy);
    const sysShift = buildSubtractedLinearSystem(shiftedSats, noisyDists);
    const solShift = solveLinearLeastSquares(sysShift.A, sysShift.b, { origin: sysShift.referenceSatellite });
    const tol = Math.max(1e-9, 16 * Number.EPSILON * Math.max(Math.abs(vx), Math.abs(vy)));
    assert(solShift.status === 'solved', `Metamorphic shift (${vx},${vy}) solved`);
    assertClose(solShift.solution.x, baseNoisy.leastSquares.solution.x + vx, `Metamorphic x shift (${vx},${vy})`, tol);
    assertClose(solShift.solution.y, baseNoisy.leastSquares.solution.y + vy, `Metamorphic y shift (${vx},${vy})`, tol);
    assertClose(solShift.sumSquaredResiduals, 9.1875, `Metamorphic SSR invariant at (${vx},${vy})`, 1e-9);
  }

  // F. Degenerate reference geometry (duplicate S0=S1, zero baseline, translated collinear)
  const dupSats = [
    { x: 1e6, y: 1e6, label: 'S1' },
    { x: 1e6, y: 1e6, label: 'S2' },
    { x: 1e6 + 6, y: 1e6, label: 'S3' },
    { x: 1e6, y: 1e6 + 8, label: 'S4' }
  ];
  const dupRes = analyzeStep9LinearLS(dupSats, { x: 1e6 + 3, y: 1e6 + 4 }, [0, 0, 0, 0]);
  assert(dupRes.valid === true && dupRes.leastSquares.status === 'solved', 'Non-collinear set with duplicate S0=S1 still solves via remaining 2 independent rows');

  const allDup = [
    { x: 1e6, y: 1e6, label: 'S1' },
    { x: 1e6, y: 1e6, label: 'S2' },
    { x: 1e6, y: 1e6, label: 'S3' },
    { x: 1e6, y: 1e6, label: 'S4' }
  ];
  const allDupRes = analyzeStep9LinearLS(allDup, { x: 1e6 + 3, y: 1e6 + 4 }, [0, 0, 0, 0]);
  assert(allDupRes.leastSquares.status === 'rank-deficient', 'Zero-length all-duplicate baseline flagged rank-deficient');
  assert(allDupRes.leastSquares.solution === null, 'Zero-length baseline returns null solution');

  const colTrans = [
    { x: 1e9, y: 1e9, label: 'S1' },
    { x: 1e9 + 2, y: 1e9, label: 'S2' },
    { x: 1e9 + 4, y: 1e9, label: 'S3' },
    { x: 1e9 + 6, y: 1e9, label: 'S4' }
  ];
  const colTransRes = analyzeStep9LinearLS(colTrans, { x: 1e9 + 3, y: 1e9 + 4 }, [0, 0, 0, 0]);
  assert(colTransRes.leastSquares.status === 'rank-deficient', 'Translated collinear geometry flagged rank-deficient');
  assert(colTransRes.leastSquares.solution === null, 'Translated collinear geometry returns null solution');
}

// Group 12: FRESH-002 Stable Difference-of-Squares Calculation
console.log('\nTest Group 12: FRESH-002 Stable Difference-of-Squares (d0^2 - di^2)');
{
  // A. Exact reported reproduction: [1e308, 1e308]
  const repro = buildSubtractedLinearSystem(
    [
      { x: 0, y: 0 },
      { x: 1, y: 0 }
    ],
    [1e308, 1e308]
  );
  assert(repro.A.length === 1 && repro.b.length === 1, 'Exact repro returns 1 equation');
  assertClose(repro.A[0][0], 2, 'Exact repro A[0][0] = 2', 1e-12);
  assertClose(repro.A[0][1], 0, 'Exact repro A[0][1] = 0', 1e-12);
  assertClose(repro.b[0], 1, 'Exact repro RHS equals 1 (no NaN from 0 * Infinity)', 1e-12);

  // B. Equal large finite ranges: 1e200, 1e300, 1e308
  for (const d of [1e200, 1e300, 1e308]) {
    const sys = buildSubtractedLinearSystem(
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 }
      ],
      [d, d]
    );
    assert(Number.isFinite(sys.b[0]), `Equal large range ${d.toExponential(0)} produces finite RHS`);
    assertClose(sys.b[0], 1, `Equal large range ${d.toExponential(0)} has d0^2 - di^2 = 0 (RHS = 1)`, 1e-12);
  }

  // C. Unequal large ranges where true difference of squares is finite
  // Compute analytical reference using the exact representable float64 step (d0Large - diLarge).
  const d0Large = 1e154;
  const diLarge = d0Large - 1e140;
  const actualDelta = d0Large - diLarge;
  const expectedDiffSq = 2 * d0Large * actualDelta - actualDelta * actualDelta;
  const sysUnequal = buildSubtractedLinearSystem(
    [
      { x: 0, y: 0 },
      { x: 1, y: 0 }
    ],
    [d0Large, diLarge]
  );
  assert(Number.isFinite(sysUnequal.b[0]), 'Unequal large range produces finite RHS');
  assertClose(
    sysUnequal.b[0],
    1 + expectedDiffSq,
    'Unequal large range matches analytical d0^2 - di^2',
    1e-12 * Math.abs(expectedDiffSq)
  );

  // Reverse sign (di > d0)
  const sysUnequalRev = buildSubtractedLinearSystem(
    [
      { x: 0, y: 0 },
      { x: 1, y: 0 }
    ],
    [diLarge, d0Large]
  );
  assertClose(
    sysUnequalRev.b[0],
    1 - expectedDiffSq,
    'Reversed unequal large range preserves negative sign',
    1e-12 * Math.abs(expectedDiffSq)
  );

  // D. Genuine overflow: true mathematical difference exceeds float64 max (~1.797e308)
  let overflowErr = null;
  try {
    buildSubtractedLinearSystem(
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 }
      ],
      [1e308, 0.5e308]
    );
  } catch (err) {
    overflowErr = err;
  }
  assert(overflowErr instanceof RangeError, 'Genuine overflow throws RangeError');
  assert(
    overflowErr && /numerical overflow/i.test(overflowErr.message),
    'Genuine overflow explicitly reports numerical overflow'
  );

  // F. Very small finite distances, subnormals, and invalid values
  const sysTiny = buildSubtractedLinearSystem(
    [
      { x: 0, y: 0 },
      { x: 1, y: 0 }
    ],
    [1e-200, 1e-200]
  );
  assertClose(sysTiny.b[0], 1, 'Equal tiny finite ranges produce RHS = 1', 1e-12);

  const subnormal = Number.MIN_VALUE;
  const sysSub = buildSubtractedLinearSystem(
    [
      { x: 0, y: 0 },
      { x: 1, y: 0 }
    ],
    [subnormal, subnormal]
  );
  assertClose(sysSub.b[0], 1, 'Equal subnormal ranges produce RHS = 1', 1e-12);

  const pair = [{ x: 0, y: 0 }, { x: 1, y: 0 }];
  assertThrows(() => buildSubtractedLinearSystem(pair, [0, 1]), 'Rejects zero distance d0 = 0');
  assertThrows(() => buildSubtractedLinearSystem(pair, [1, 0]), 'Rejects zero distance di = 0');
  assertThrows(() => buildSubtractedLinearSystem(pair, [-1, 1]), 'Rejects negative distance');
  assertThrows(() => buildSubtractedLinearSystem(pair, [NaN, 1]), 'Rejects NaN distance');
  assertThrows(() => buildSubtractedLinearSystem(pair, [Infinity, 1]), 'Rejects +Infinity distance');
  assertThrows(() => buildSubtractedLinearSystem(pair, [-Infinity, 1]), 'Rejects -Infinity distance');
  assertThrows(() => buildSubtractedLinearSystem(pair, ['5', 5]), 'Rejects string distance');
}

// Group 13: FRESH-003 Prevent Intermediate Underflow in Difference of Squares
console.log('\nTest Group 13: FRESH-003 Intermediate Underflow Prevention');
{
  const nextUp = (x) => {
    const buf = new ArrayBuffer(8);
    const view = new DataView(buf);
    view.setFloat64(0, x, false);
    view.setBigUint64(0, view.getBigUint64(0, false) + 1n, false);
    return view.getFloat64(0, false);
  };

  // A. Exact FRESH-003 witness: e = 2^-512, m = nextUp(e)
  // Exact m^2 - e^2 = 2^-1075 + 2^-1128 > Number.MIN_VALUE / 2 -> Number.MIN_VALUE
  const e = 2 ** -512;
  const m = nextUp(e);
  const witnessRes = buildSubtractedLinearSystem(
    [
      { x: 0, y: 0 },
      { x: 0, y: 0 }
    ],
    [m, e]
  );
  assert(witnessRes.b[0] === Number.MIN_VALUE, 'Exact FRESH-003 witness returns Number.MIN_VALUE');
  assert(witnessRes.b[0] !== 0, 'Exact FRESH-003 witness does not underflow to zero');

  // F. Sign symmetry on FRESH-003 witness and diverse scales
  const witnessRev = buildSubtractedLinearSystem(
    [
      { x: 0, y: 0 },
      { x: 0, y: 0 }
    ],
    [e, m]
  );
  assert(witnessRev.b[0] === -Number.MIN_VALUE, 'FRESH-003 witness preserves exact sign symmetry f(e,m) = -f(m,e)');

  // B. Adjacent representable floats across exponent ranges
  for (const exp of [-510, -400, -100, 0, 50, 150]) {
    const base = 2 ** exp;
    const next = nextUp(base);
    const sysPos = buildSubtractedLinearSystem(
      [
        { x: 0, y: 0 },
        { x: 0, y: 0 }
      ],
      [next, base]
    );
    const sysNeg = buildSubtractedLinearSystem(
      [
        { x: 0, y: 0 },
        { x: 0, y: 0 }
      ],
      [base, next]
    );
    // Exact: next = 2^exp * (1 + 2^-52), so next^2 - base^2 = 2^(2*exp) * (2^-51 + 2^-104)
    const expected = (2 ** (2 * exp)) * (2 ** -51);
    assert(sysPos.b[0] > 0 && Number.isFinite(sysPos.b[0]), `Adjacent floats at 2^${exp} produce positive finite result`);
    assertClose(sysPos.b[0], expected, `Adjacent floats at 2^${exp} match analytical value`, expected * 1e-12);
    assert(sysPos.b[0] === -sysNeg.b[0], `Sign symmetry holds at 2^${exp}`);
  }

  // F. Mixed-scale sign symmetry
  for (const [a, b] of [
    [5, 3],
    [1e154, 1e154 - 1e140],
    [1e-200, 2e-200],
    [Number.MIN_VALUE, 2 * Number.MIN_VALUE]
  ]) {
    const s1 = buildSubtractedLinearSystem([{ x: 0, y: 0 }, { x: 0, y: 0 }], [a, b]);
    const s2 = buildSubtractedLinearSystem([{ x: 0, y: 0 }, { x: 0, y: 0 }], [b, a]);
    assert(s1.b[0] === -s2.b[0], `Sign symmetry f(${a}, ${b}) === -f(${b}, ${a})`);
  }

  // G. Additional invalid types: booleans, null, undefined
  const pair = [{ x: 0, y: 0 }, { x: 1, y: 0 }];
  assertThrows(() => buildSubtractedLinearSystem(pair, [true, 1]), 'Rejects boolean distance true');
  assertThrows(() => buildSubtractedLinearSystem(pair, [false, 1]), 'Rejects boolean distance false');
  assertThrows(() => buildSubtractedLinearSystem(pair, [null, 1]), 'Rejects null distance');
  assertThrows(() => buildSubtractedLinearSystem(pair, [undefined, 1]), 'Rejects undefined distance');
}

console.log('\n==========================================================');
console.log(`Results: ${passed} / ${passed + failed} tests passed (${failed} failed)`);
console.log('==========================================================\n');

if (failed > 0) {
  process.exit(1);
}
console.log('ALL GPSLENS STEP 9 (PDF 9.1–9.5) LINEAR LEAST-SQUARES TESTS PASSED!');
