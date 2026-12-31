/**
 * GPSLens — Website Step 9 (PDF Step 9.1–9.5) Linear Least-Squares Test Suite
 * Run with: node test/linearLeastSquares.test.mjs
 */

import {
  LINEAR_LS_DEFAULTS,
  MAX_MULTI_SATELLITES,
  MULTI_SAT_EXTRA_COORDS,
  buildMeasurementSet,
  buildSubtractedLinearSystem,
  evaluateLinearResiduals,
  formatObjectiveSSR,
  getStep9StatusText,
  computePositionError,
  solveLinearLeastSquares,
  analyzeStep9LinearLS,
  computeNormalEquationsSummary,
  computePseudoinverseQR,
  multiplyMatrixVector,
  computePositionComparison,
  isPdfDefaultExample,
  validateMultiSatCoord,
  computeEqualScaleViewport
} from '../math/linearLeastSquares.js';
import { computeHouseholderQR } from '../math/leastSquares.js';
import {
  createInitialMultiSatState,
  multiSatReducer
} from '../labs/step9MultiSatState.js';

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

// Group 14: PDF Section 9.6 — Normal-Equation Derivation Intermediates
console.log('\nTest Group 14: PDF Section 9.6 Normal-Equation Derivation');
{
  const result = analyzeStep9LinearLS(
    LINEAR_LS_DEFAULTS.satellites,
    LINEAR_LS_DEFAULTS.receiver,
    [0, 0, 0.5, 0]
  );
  const { A, b } = result.systemFull;
  const ne = computeNormalEquationsSummary(A, b);

  assert(ne.rows === 3 && ne.cols === 2, 'A has dimensions 3x2');
  assert(ne.hasOverflow === false, 'No overflow on PDF example');
  assertClose(ne.AtA[0][0], 288, 'A^T A [0][0] = 288');
  assertClose(ne.AtA[0][1], 192, 'A^T A [0][1] = 192');
  assertClose(ne.AtA[1][0], 192, 'A^T A [1][0] = 192');
  assertClose(ne.AtA[1][1], 512, 'A^T A [1][1] = 512');
  assertClose(ne.Atb[0], 1632, 'A^T b [0] = 1632');
  assertClose(ne.Atb[1], 2540, 'A^T b [1] = 2540');
  assertClose(ne.detAtA, 110592, 'det(A^T A) = 110592');

  // Verify A^T A X* = A^T b using the QR solution X*
  const xStar = [result.leastSquares.solution.x, result.leastSquares.solution.y];
  const lhs = multiplyMatrixVector(ne.AtA, xStar);
  assertClose(lhs.values[0], 1632, 'A^T A X* [0] = 1632', 1e-9);
  assertClose(lhs.values[1], 2540, 'A^T A X* [1] = 2540', 1e-9);

  // Verify PDF residual vector r = [1.75, 1.75, -1.75] and E = 9.1875
  assertClose(result.leastSquares.residuals[0], 1.75, 'PDF residual r[0] = 1.75');
  assertClose(result.leastSquares.residuals[1], 1.75, 'PDF residual r[1] = 1.75');
  assertClose(result.leastSquares.residuals[2], -1.75, 'PDF residual r[2] = -1.75');
  assertClose(result.leastSquares.sumSquaredResiduals, 9.1875, 'PDF SSR E = 9.1875');

  // Overflow detection for normal equations
  const neOverflow = computeNormalEquationsSummary(
    [[1e200, 0], [0, 1e200], [1e200, 1e200]],
    [1, 1, 1]
  );
  assert(neOverflow.hasOverflow === true, 'Normal equations flag overflow on 1e200 entries');
  assert(neOverflow.detAtA === null, 'Overflowed normal equations set detAtA = null');
}

// Group 15: PDF Section 9.8 — Moore-Penrose Pseudoinverse (QR-based)
console.log('\nTest Group 15: PDF Section 9.8 Moore-Penrose Pseudoinverse');
{
  const A = [[12, 0], [0, 16], [12, 16]];
  const b = [36, 58.75, 100];
  const pinv = computePseudoinverseQR(A);

  assert(pinv.status === 'solved', 'Full-column-rank pseudoinverse solves cleanly');
  assert(pinv.rows === 2 && pinv.cols === 3, 'A^+ has dimensions 2x3');
  assert(pinv.rank === 2, 'A^+ reports rank 2');

  const exact = [
    [1 / 18, -1 / 36, 1 / 36],
    [-1 / 48, 1 / 24, 1 / 48]
  ];
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 3; j++) {
      assertClose(pinv.matrix[i][j], exact[i][j], `A^+[${i}][${j}] matches PDF fraction`, 1e-12);
    }
  }

  // Verify A^+ b === solveLinearLeastSquares(A, b)
  const prod = multiplyMatrixVector(pinv.matrix, b);
  const qrSol = solveLinearLeastSquares(A, b);
  assert(prod.hasOverflow === false, 'A^+ b has no overflow');
  assertClose(prod.values[0], 151 / 48, 'A^+ b [0] = 151/48', 1e-12);
  assertClose(prod.values[1], 121 / 32, 'A^+ b [1] = 121/32', 1e-12);
  assertClose(prod.values[0], qrSol.solution.x, 'A^+ b matches QR solver x*', 1e-12);
  assertClose(prod.values[1], qrSol.solution.y, 'A^+ b matches QR solver y*', 1e-12);

  // Left-inverse property: A^+ A = I_2
  const col0 = multiplyMatrixVector(pinv.matrix, [12, 0, 12]).values;
  const col1 = multiplyMatrixVector(pinv.matrix, [0, 16, 16]).values;
  assertClose(col0[0], 1, 'A^+ A [0][0] = 1', 1e-12);
  assertClose(col0[1], 0, 'A^+ A [1][0] = 0', 1e-12);
  assertClose(col1[0], 0, 'A^+ A [0][1] = 0', 1e-12);
  assertClose(col1[1], 1, 'A^+ A [1][1] = 1', 1e-12);

  // Rank-deficient, ill-conditioned, underdetermined & overflow guards
  const rd = computePseudoinverseQR([[1, 0], [2, 0], [3, 0]]);
  assert(rd.status === 'rank-deficient' && rd.matrix === null, 'Rank-deficient matrix rejected by pseudoinverse');

  const ud = computePseudoinverseQR([[12, 0]]);
  assert(ud.status === 'underdetermined' && ud.matrix === null, 'Underdetermined 1x2 matrix rejected by pseudoinverse');

  const ill = computePseudoinverseQR([[1, 1], [1, 1 + 1e-7], [2, 2]]);
  assert(ill.status === 'ill-conditioned' && ill.matrix === null, 'Ill-conditioned matrix rejected by pseudoinverse');

  assertThrows(() => computePseudoinverseQR([]), 'Rejects empty matrix in pseudoinverse');
  assertThrows(() => computePseudoinverseQR([[NaN, 0], [0, 1]]), 'Rejects NaN in pseudoinverse');
  assertThrows(() => computePseudoinverseQR([[1, 0, 2], [0, 1, 3]]), 'Rejects non-2-column matrix in pseudoinverse');
  assertThrows(() => multiplyMatrixVector([[1, 2]], [1]), 'Rejects dimension mismatch in multiplyMatrixVector');
  assertThrows(() => computeNormalEquationsSummary([[1, 0]], [1, 2]), 'Rejects row/b mismatch in computeNormalEquationsSummary');
}

// Group 16: PDF Section 9.9 — 3-Satellite vs 4-Satellite Position Comparison
console.log('\nTest Group 16: PDF Section 9.9 Position Estimate Comparison');
{
  const analysis = analyzeStep9LinearLS(
    LINEAR_LS_DEFAULTS.satellites,
    LINEAR_LS_DEFAULTS.receiver,
    [0, 0, 0.5, 0]
  );
  const cmp = computePositionComparison(analysis);

  assert(cmp !== null, 'Comparison bundle created');
  assertClose(cmp.actual.x, 3, 'Actual x = 3');
  assertClose(cmp.actual.y, 4, 'Actual y = 4');
  assertClose(cmp.threeSatellite.estimated.x, 3, '3-sat est x = 3');
  assertClose(cmp.threeSatellite.estimated.y, 3.671875, '3-sat est y = 3.671875 (rounds to 3.672)');
  assertClose(cmp.threeSatellite.error, 0.328125, '3-sat positioning error = 0.328125 (rounds to 0.328)');
  assertClose(cmp.multiSatellite.estimated.x, 151 / 48, '4-sat est x = 151/48 (rounds to 3.146)');
  assertClose(cmp.multiSatellite.estimated.y, 121 / 32, '4-sat est y = 121/32 (rounds to 3.781)');
  assertClose(cmp.multiSatellite.error, Math.hypot(151 / 48 - 3, 121 / 32 - 4), '4-sat positioning error ≈ 0.263051', 1e-12);
  assert(cmp.multiSatellite.error.toFixed(3) === '0.263', '4-sat error rounds to PDF 0.263');
  assert(cmp.threeSatellite.approach === 'Matrix inverse', '3-sat approach label matches PDF');
  assert(cmp.multiSatellite.approach === 'Pseudoinverse', '4-sat approach label matches PDF');
  assert(cmp.improved === true, '4-sat estimate improves accuracy in PDF example');
}

// Group 17: PDF Section 9.10 — Arbitrary Multi-Satellite Scenarios
console.log('\nTest Group 17: PDF Section 9.10 Arbitrary Multi-Satellite Analysis');
{
  const receiver = LINEAR_LS_DEFAULTS.receiver;
  const allSats = [
    ...LINEAR_LS_DEFAULTS.satellites,
    ...MULTI_SAT_EXTRA_COORDS.map((c, idx) => ({ ...c, label: `S${idx + 5}` }))
  ];
  assert(allSats.length === MAX_MULTI_SATELLITES, `Default extra coordinates reach MAX_MULTI_SATELLITES (${MAX_MULTI_SATELLITES})`);

  for (const n of [2, 3, 4, 5, 6, 8, 12]) {
    const sats = allSats.slice(0, n);
    const errs = Array.from({ length: n }, () => 0);
    const res = analyzeStep9LinearLS(sats, receiver, errs);
    assert(res.systemFull.equationCount === n - 1, `n=${n} satellites produce ${n - 1} linear equations`);
    assert(res.systemFull.unknownCount === 2, `n=${n} satellites keep 2 unknowns`);
    if (n === 2) {
      assert(res.leastSquares.status === 'underdetermined', 'n=2 is underdetermined');
    } else {
      assert(res.leastSquares.status === 'solved', `n=${n} zero-error system solves`);
      assertClose(res.leastSquares.solution.x, 3, `n=${n} recovers x = 3`, 1e-9);
      assertClose(res.leastSquares.solution.y, 4, `n=${n} recovers y = 4`, 1e-9);
      const pinv = computePseudoinverseQR(res.systemFull.A);
      assert(pinv.status === 'solved' && pinv.rows === 2 && pinv.cols === n - 1, `n=${n} pseudoinverse has shape 2x${n - 1}`);
      const prod = multiplyMatrixVector(pinv.matrix, res.systemFull.b);
      assertClose(
        res.systemFull.referenceSatellite.x + prod.values[0],
        res.leastSquares.solution.x,
        `n=${n} A^+ b + S1 matches QR x*`,
        1e-9
      );
      assertClose(
        res.systemFull.referenceSatellite.y + prod.values[1],
        res.leastSquares.solution.y,
        `n=${n} A^+ b + S1 matches QR y*`,
        1e-9
      );
    }
  }

  // Verify adding a heavily noisy satellite can WORSEN positioning error
  const res4 = analyzeStep9LinearLS(allSats.slice(0, 4), receiver, [0, 0, 0.5, 0]);
  const res5Noisy = analyzeStep9LinearLS(allSats.slice(0, 5), receiver, [0, 0, 0.5, 0, 2.5]);
  assert(
    res5Noisy.leastSquaresError.magnitude > res4.leastSquaresError.magnitude,
    'Adding a heavily noisy 5th satellite increases positioning error (more satellites != always better)'
  );
}

// Group 18: Audit Remediation Regressions (F2, F3, F4, F5, F7)
console.log('\nTest Group 18: Audit Remediation Regressions (F2, F3, F4, F5, F7)');
{
  // F2: Translated geometry normal equations solve for relative offset q*, and P* = S1 + q*
  const shift = { x: 10, y: -5 };
  const shiftedSats = LINEAR_LS_DEFAULTS.satellites.map((s) => ({
    ...s,
    x: s.x + shift.x,
    y: s.y + shift.y
  }));
  const shiftedRec = {
    x: LINEAR_LS_DEFAULTS.receiver.x + shift.x,
    y: LINEAR_LS_DEFAULTS.receiver.y + shift.y
  };
  const shiftedRes = analyzeStep9LinearLS(shiftedSats, shiftedRec, [0, 0, 0.5, 0]);
  const neShift = computeNormalEquationsSummary(shiftedRes.systemFull.A, shiftedRes.systemFull.b);
  const qStar = [shiftedRes.leastSquares.localSolution.x, shiftedRes.leastSquares.localSolution.y];
  const neLhs = multiplyMatrixVector(neShift.AtA, qStar);

  assertClose(neLhs.values[0], neShift.Atb[0], 'F2: A^T A q* [0] = A^T b [0] on translated geometry', 1e-9);
  assertClose(neLhs.values[1], neShift.Atb[1], 'F2: A^T A q* [1] = A^T b [1] on translated geometry', 1e-9);
  assertClose(
    shiftedRes.systemFull.referenceSatellite.x + qStar[0],
    shiftedRes.leastSquares.solution.x,
    'F2: P*.x = S1.x + q*.x',
    1e-12
  );
  assertClose(
    shiftedRes.systemFull.referenceSatellite.y + qStar[1],
    shiftedRes.leastSquares.solution.y,
    'F2: P*.y = S1.y + q*.y',
    1e-12
  );

  // F3: isPdfDefaultExample accepts exact PDF default and rejects translated copy & modified error
  const pdfRes = analyzeStep9LinearLS(
    LINEAR_LS_DEFAULTS.satellites,
    LINEAR_LS_DEFAULTS.receiver,
    [0, 0, 0.5, 0]
  );
  assert(
    isPdfDefaultExample(
      pdfRes.systemFull,
      LINEAR_LS_DEFAULTS.satellites,
      LINEAR_LS_DEFAULTS.receiver,
      [0, 0, 0.5, 0]
    ) === true,
    'F3: isPdfDefaultExample returns true for exact unshifted PDF default'
  );
  assert(
    isPdfDefaultExample(
      shiftedRes.systemFull,
      shiftedSats,
      shiftedRec,
      [0, 0, 0.5, 0]
    ) === false,
    'F3: isPdfDefaultExample rejects translated copy of PDF geometry'
  );
  const zeroErrRes = analyzeStep9LinearLS(
    LINEAR_LS_DEFAULTS.satellites,
    LINEAR_LS_DEFAULTS.receiver,
    [0, 0, 0, 0]
  );
  assert(
    isPdfDefaultExample(
      zeroErrRes.systemFull,
      LINEAR_LS_DEFAULTS.satellites,
      LINEAR_LS_DEFAULTS.receiver,
      [0, 0, 0, 0]
    ) === false,
    'F3: isPdfDefaultExample rejects non-default error vector'
  );

  // F4: validateMultiSatCoord rejects out-of-range and malformed inputs without clamping
  assert(validateMultiSatCoord('3.5', -4, 12).valid === true, 'F4: accepts valid coordinate 3.5');
  assert(validateMultiSatCoord('-4', -4, 12).value === -4, 'F4: accepts lower bound -4');
  assert(validateMultiSatCoord('12', -4, 12).value === 12, 'F4: accepts upper bound 12');
  const tooHigh = validateMultiSatCoord('15', -4, 12);
  assert(tooHigh.valid === false && tooHigh.value === null, 'F4: rejects 15 without clamping to 12');
  const tooLow = validateMultiSatCoord('-9', -4, 12);
  assert(tooLow.valid === false && tooLow.value === null, 'F4: rejects -9 without clamping to -4');
  const emptyCoord = validateMultiSatCoord('', -4, 12);
  assert(emptyCoord.valid === false && emptyCoord.value === null, 'F4: rejects empty coordinate input');
  const nanCoord = validateMultiSatCoord('abc', -4, 12);
  assert(nanCoord.valid === false && nanCoord.value === null, 'F4: rejects non-numeric coordinate input');

  // F5: Direct overflow classification path in computePseudoinverseQR on tiny-scale matrix
  // Dividing unit basis-vector QR result by colNorm ~ 1e-309 overflows float64 to Infinity.
  const tinyScaleA = [
    [1e-309, 0],
    [0, 1e-309],
    [1e-309, 1e-309]
  ];
  const pinvOverflow = computePseudoinverseQR(tinyScaleA);
  assert(pinvOverflow.status === 'numerical-overflow', 'F5: tiny-scale pseudoinverse triggers numerical-overflow');
  assert(pinvOverflow.hasOverflow === true, 'F5: numerical-overflow sets hasOverflow=true');
  assert(pinvOverflow.matrix === null, 'F5: numerical-overflow returns null matrix');

  // F7: computePositionComparison reports both PDF approach and actual numericalMethod
  const cmp = computePositionComparison(pdfRes);
  assert(cmp.threeSatellite.approach === 'Matrix inverse', 'F7: 3-sat PDF approach preserved');
  assert(cmp.threeSatellite.numericalMethod === 'Householder QR', 'F7: 3-sat numerical method reports Householder QR');
  assert(cmp.multiSatellite.approach === 'Pseudoinverse', 'F7: 4-sat PDF approach preserved');
  assert(cmp.multiSatellite.numericalMethod === 'Householder QR', 'F7: 4-sat numerical method reports Householder QR');
}

// Group 19: F1 Rapid Queued Add/Remove & Multi-Satellite Reducer Consistency
console.log('\nTest Group 19: F1 Rapid Queued Add/Remove State Consistency');
{
  const dispatchAll = (initial, actions) => actions.reduce(multiSatReducer, initial);

  // Rapid consecutive adds from default 4 -> 7 (simulates queued synchronous clicks)
  const s0 = createInitialMultiSatState();
  const sAdded = dispatchAll(s0, [{ type: 'add' }, { type: 'add' }, { type: 'add' }]);
  assert(sAdded.entries.length === 7, 'F1: 3 rapid queued adds grow 4 -> 7 satellites');
  assert(
    sAdded.entries.map((e) => e.label).join(',') === 'S1,S2,S3,S4,S5,S6,S7',
    'F1: rapid adds assign sequential unique labels S1..S7'
  );
  assert(
    sAdded.entries[4].x === MULTI_SAT_EXTRA_COORDS[0].x && sAdded.entries[4].y === MULTI_SAT_EXTRA_COORDS[0].y,
    'F1: S5 uses first extra coordinate slot'
  );
  assert(
    sAdded.entries[5].x === MULTI_SAT_EXTRA_COORDS[1].x && sAdded.entries[5].y === MULTI_SAT_EXTRA_COORDS[1].y,
    'F1: S6 uses second extra coordinate slot'
  );
  assert(
    sAdded.entries[6].x === MULTI_SAT_EXTRA_COORDS[2].x && sAdded.entries[6].y === MULTI_SAT_EXTRA_COORDS[2].y,
    'F1: S7 uses third extra coordinate slot'
  );
  assert(
    sAdded.entries[4].error === 0 && sAdded.entries[5].error === 0 && sAdded.entries[6].error === 0,
    'F1: added satellites start with paired error 0'
  );
  assert(
    sAdded.announcement === `Added satellite S7 at (${MULTI_SAT_EXTRA_COORDS[2].x}, ${MULTI_SAT_EXTRA_COORDS[2].y}). 7 satellites total.`,
    'F1: announcement accurately reflects final queued add (S7, 7 total)'
  );

  // Adding past MAX_MULTI_SATELLITES is a pure no-op and preserves last valid announcement
  const overflowAdds = Array.from({ length: 12 }, () => ({ type: 'add' }));
  const sCapped = dispatchAll(s0, overflowAdds);
  assert(sCapped.entries.length === MAX_MULTI_SATELLITES, `F1: rapid adds cap at ${MAX_MULTI_SATELLITES}`);
  assert(
    new Set(sCapped.entries.map((e) => e.label)).size === MAX_MULTI_SATELLITES,
    'F1: all capped satellite labels remain unique'
  );
  assert(
    sCapped.announcement.includes(`S${MAX_MULTI_SATELLITES}`) &&
      sCapped.announcement.includes(`${MAX_MULTI_SATELLITES} satellites total`),
    'F1: announcement stays at S12 after extra adds past cap'
  );

  // Rapid consecutive removes preserve error pairing, relabel sequentially, and keep floor of 2
  const sWithErrors = dispatchAll(s0, [
    { type: 'setError', idx: 0, value: 0.1 },
    { type: 'setError', idx: 1, value: 0.2 },
    { type: 'setError', idx: 2, value: 0.3 },
    { type: 'setError', idx: 3, value: 0.4 }
  ]);
  const sRemoved = dispatchAll(sWithErrors, [
    { type: 'remove', idx: 1 }, // removes S2 (error 0.2) -> [S1(0.1), S2(0.3), S3(0.4)]
    { type: 'remove', idx: 1 }  // removes current S2 (error 0.3) -> [S1(0.1), S2(0.4)]
  ]);
  assert(sRemoved.entries.length === 2, 'F1: 2 rapid queued removes shrink 4 -> 2 satellites');
  assert(
    sRemoved.entries[0].label === 'S1' && sRemoved.entries[0].error === 0.1 &&
    sRemoved.entries[1].label === 'S2' && sRemoved.entries[1].error === 0.4,
    'F1: rapid removes keep satellite coordinates and errors strictly paired'
  );
  assert(
    sRemoved.announcement === 'Removed satellite S2. 2 satellites remain.',
    'F1: announcement reflects actual final count (2 satellites remain)'
  );

  // Removing below floor of 2 is a no-op
  const sFloor = dispatchAll(sRemoved, [{ type: 'remove', idx: 0 }]);
  assert(sFloor === sRemoved, 'F1: remove at minimum 2 satellites returns same state');

  // Rapid mixed add/remove sequence stays coherent
  const sMixed = dispatchAll(s0, [
    { type: 'add' },
    { type: 'setError', idx: 4, value: 1.25 },
    { type: 'remove', idx: 2 }, // removes S3 (error 0.5)
    { type: 'add' }
  ]);
  assert(sMixed.entries.length === 5, 'F1: mixed add/setError/remove/add ends with 5 satellites');
  assert(
    sMixed.entries.map((e) => e.label).join(',') === 'S1,S2,S3,S4,S5',
    'F1: mixed sequence maintains contiguous S1..S5 labels'
  );
  assert(sMixed.entries[3].error === 1.25, 'F1: paired error moves with S5 -> S4 after earlier remove');
  assert(sMixed.entries[4].error === 0, 'F1: newly added S5 starts with error 0');

  // Out-of-bounds remove is a safe no-op
  const sBadRemove = multiSatReducer(s0, { type: 'remove', idx: 99 });
  assert(sBadRemove === s0, 'F1: out-of-bounds remove is a safe no-op');

  // Invalid coordinate draft updates draft & error without mutating entries
  const invalidCheck = validateMultiSatCoord('20', -4, 12);
  const sInvalidCoord = multiSatReducer(s0, {
    type: 'setCoordDraft',
    idx: 0,
    axis: 'x',
    rawValue: '20',
    validation: invalidCheck
  });
  assert(sInvalidCoord.coordDrafts['0-x'] === '20', 'F1: invalid coordinate draft preserved');
  assert(Boolean(sInvalidCoord.coordErrors['0-x']), 'F1: invalid coordinate records error');
  assert(sInvalidCoord.entries[0].x === 0, 'F1: invalid coordinate does not mutate solver entry');

  // Pure moveBy handles rapid queued keyboard nudges without stale closure positions
  const clamp = (v) => Math.max(-4, Math.min(12, Math.round(v * 2) / 2));
  const format = (v) => String(Number(v.toFixed(1)));
  const sNudged = dispatchAll(sInvalidCoord, [
    { type: 'moveBy', idx: 0, dx: 0.5, dy: 0, clamp, format },
    { type: 'moveBy', idx: 0, dx: 0.5, dy: 1.0, clamp, format }
  ]);
  assert(sNudged.entries[0].x === 1 && sNudged.entries[0].y === 1, 'F1: rapid queued keyboard moves accumulate cleanly');
  assert(!('0-x' in sNudged.coordDrafts) && !('0-x' in sNudged.coordErrors), 'F1: moveBy clears stale draft and error');
  assert(sNudged.announcement === 'Satellite S1 moved to X 1, Y 1.', 'F1: moveBy updates announcement to latest position');

  // Purity check: initial state was never mutated by any reducer calls
  assert(s0.entries.length === 4 && s0.entries[0].x === 0 && s0.announcement === '', 'F1: reducer never mutates prior state');
}

// Group 20: MATH-001 Scale-Invariant Consistency Classification
console.log('\nTest Group 20: MATH-001 Scale-Invariant Consistency Classification');
{
  const pdfA = [
    [12, 0],
    [0, 16],
    [12, 16]
  ];
  const pdfInconsistentB = [36, 58.75, 100];
  const pdfConsistentB = [36, 64, 100];
  const expectedInconsistentX = 151 / 48;
  const expectedInconsistentY = 121 / 32;
  const scaleList = [
    1,
    1e-5,
    1e-10,
    1e-50,
    1e-100,
    1e-150,
    1e5,
    1e10,
    1e50,
    1e100,
    1e150
  ];

  const scaleMatrix = (M, s) => M.map((row) => row.map((v) => v * s));
  const scaleVector = (v, s) => v.map((entry) => entry * s);

  // 1 & 2. Original PDF inconsistent system at scale 1 and all listed small/large scales
  for (const s of scaleList) {
    const res = solveLinearLeastSquares(scaleMatrix(pdfA, s), scaleVector(pdfInconsistentB, s));
    assert(res.status === 'solved', `MATH-001 PDF inconsistent scale=${s} status is solved`);
    assert(res.isConsistent === false, `MATH-001 PDF inconsistent scale=${s} classified as inconsistent`);
    assert(res.hasOverflow === false, `MATH-001 PDF inconsistent scale=${s} hasOverflow=false`);
    assertClose(res.solution.x, expectedInconsistentX, `MATH-001 PDF inconsistent scale=${s} x* = 151/48`, 1e-12);
    assertClose(res.solution.y, expectedInconsistentY, `MATH-001 PDF inconsistent scale=${s} y* = 121/32`, 1e-12);
    assert(
      res.residuals.every((r) => Number.isFinite(r)) && Number.isFinite(res.maxAbsResidual),
      `MATH-001 PDF inconsistent scale=${s} residuals are finite`
    );
    assertClose(res.maxAbsResidual / (100 * s), 0.0175, `MATH-001 PDF inconsistent scale=${s} relative residual = 0.0175`, 1e-12);
  }

  // 3. Exactly consistent system across multiple scales (including tiny and huge)
  for (const s of [1, 1e-10, 1e-50, 1e-150, 1e-300, 1e10, 1e50, 1e150]) {
    const res = solveLinearLeastSquares(scaleMatrix(pdfA, s), scaleVector(pdfConsistentB, s));
    assert(res.status === 'solved', `MATH-001 consistent scale=${s} status is solved`);
    assert(res.isConsistent === true, `MATH-001 consistent scale=${s} classified as consistent`);
    assert(res.hasOverflow === false, `MATH-001 consistent scale=${s} hasOverflow=false`);
    assertClose(res.solution.x, 3, `MATH-001 consistent scale=${s} x* = 3`, 1e-12);
    assertClose(res.solution.y, 4, `MATH-001 consistent scale=${s} y* = 4`, 1e-12);
    assert(
      res.residuals.every((r) => Number.isFinite(r)) && Number.isFinite(res.maxAbsResidual),
      `MATH-001 consistent scale=${s} residuals are finite`
    );
  }

  // 4. Genuinely inconsistent noisy system across multiple scales
  const noisyA = [
    [1, 0],
    [0, 1],
    [1, 1]
  ];
  const noisyB = [1, 1, 1];
  for (const s of [1, 1e-8, 1e-20, 1e-100, 1e-150, 1e8, 1e50, 1e150]) {
    const res = solveLinearLeastSquares(scaleMatrix(noisyA, s), scaleVector(noisyB, s));
    assert(res.status === 'solved', `MATH-001 noisy inconsistent scale=${s} status is solved`);
    assert(res.isConsistent === false, `MATH-001 noisy inconsistent scale=${s} stays inconsistent`);
    assertClose(res.solution.x, 2 / 3, `MATH-001 noisy scale=${s} x* = 2/3`, 1e-12);
    assertClose(res.solution.y, 2 / 3, `MATH-001 noisy scale=${s} y* = 2/3`, 1e-12);
    assert(
      res.residuals.every((r) => Number.isFinite(r)) && Number.isFinite(res.maxAbsResidual),
      `MATH-001 noisy scale=${s} residuals are finite`
    );
  }

  // 5. Zero system: full-rank homogeneous (consistent at 0,0) and all-zero (rank-deficient)
  const zeroHomog = solveLinearLeastSquares(noisyA, [0, 0, 0]);
  assert(zeroHomog.status === 'solved', 'MATH-001 zero RHS full-rank system solves');
  assert(zeroHomog.isConsistent === true, 'MATH-001 zero RHS full-rank system is consistent');
  assertClose(zeroHomog.solution.x, 0, 'MATH-001 zero RHS x* = 0', 1e-12);
  assertClose(zeroHomog.solution.y, 0, 'MATH-001 zero RHS y* = 0', 1e-12);
  assert(zeroHomog.maxAbsResidual === 0, 'MATH-001 zero RHS maxAbsResidual === 0');

  const allZero = solveLinearLeastSquares([[0, 0], [0, 0], [0, 0]], [0, 0, 0]);
  assert(allZero.status === 'rank-deficient', 'MATH-001 all-zero system is rank-deficient');
  assert(allZero.isConsistent === false, 'MATH-001 all-zero rank-deficient system is not marked consistent');
  assert(allZero.solution === null, 'MATH-001 all-zero system returns null solution');

  // 6. Very small finite values (1e-300)
  const tinyInc = solveLinearLeastSquares(scaleMatrix(pdfA, 1e-300), scaleVector(pdfInconsistentB, 1e-300));
  assert(tinyInc.status === 'solved', 'MATH-001 tiny inconsistent 1e-300 solves');
  assert(tinyInc.isConsistent === false, 'MATH-001 tiny inconsistent 1e-300 remains inconsistent');
  assertClose(tinyInc.solution.x, expectedInconsistentX, 'MATH-001 tiny inconsistent x* = 151/48', 1e-12);
  assertClose(tinyInc.solution.y, expectedInconsistentY, 'MATH-001 tiny inconsistent y* = 121/32', 1e-12);
  assert(
    tinyInc.residuals.every((r) => Number.isFinite(r)) && Number.isFinite(tinyInc.maxAbsResidual),
    'MATH-001 tiny inconsistent residuals are finite'
  );

  // 7. Very large finite values (1e153 finite inconsistent, 1e200 numerical overflow)
  const hugeInc = solveLinearLeastSquares(noisyA, [1e153, 1e153, 1e153]);
  assert(hugeInc.status === 'solved', 'MATH-001 huge 1e153 inconsistent solves');
  assert(hugeInc.isConsistent === false, 'MATH-001 huge 1e153 inconsistent stays inconsistent');
  assert(hugeInc.hasOverflow === false, 'MATH-001 huge 1e153 hasOverflow=false');
  assertClose(hugeInc.solution.x, (2 / 3) * 1e153, 'MATH-001 huge 1e153 x* = (2/3)e153', 1e141);
  assertClose(hugeInc.solution.y, (2 / 3) * 1e153, 'MATH-001 huge 1e153 y* = (2/3)e153', 1e141);
  assert(
    hugeInc.residuals.every((r) => Number.isFinite(r)) && Number.isFinite(hugeInc.maxAbsResidual),
    'MATH-001 huge 1e153 residuals are finite'
  );

  const hugeOverflow = solveLinearLeastSquares(noisyA, [1e200, 1e200, 1e200]);
  assert(hugeOverflow.status === 'numerical-overflow', 'MATH-001 huge 1e200 returns numerical-overflow');
  assert(hugeOverflow.hasOverflow === true, 'MATH-001 huge 1e200 sets hasOverflow=true');
  assert(hugeOverflow.solution === null, 'MATH-001 huge 1e200 returns null solution');
  assert(hugeOverflow.isConsistent === false, 'MATH-001 huge 1e200 is not marked consistent');

  // 8. Cases where naive normalization would overflow
  // (a) Unscaled sum-of-squares ||Ax||_2 / ||b||_2 overflows at 1e154, but max-norm division does not
  const hugeConsistent154 = solveLinearLeastSquares([[1, 0], [0, 1], [0.5, 0.5]], [1e154, 1e154, 1e154]);
  assert(hugeConsistent154.status === 'solved', 'MATH-001 1e154 consistent system solves without normalization overflow');
  assert(hugeConsistent154.isConsistent === true, 'MATH-001 1e154 consistent system is classified consistent');
  assert(hugeConsistent154.hasOverflow === false, 'MATH-001 1e154 consistent system hasOverflow=false');
  assertClose(hugeConsistent154.solution.x, 1e154, 'MATH-001 1e154 consistent x* = 1e154', 1e142);
  assertClose(hugeConsistent154.solution.y, 1e154, 'MATH-001 1e154 consistent y* = 1e154', 1e142);
  assert(
    hugeConsistent154.residuals.every((r) => Number.isFinite(r)) && Number.isFinite(hugeConsistent154.maxAbsResidual),
    'MATH-001 1e154 consistent residuals are finite'
  );

  // (b) Extreme 1e308 consistent system previously rejected by avoidable RHS overflow (now resolved by MATH-004)
  const extreme308 = solveLinearLeastSquares([[1e308, 0], [0, 1e308], [0.5e308, 0.5e308]], [1e308, 1e308, 1e308]);
  assert(extreme308.status === 'solved', 'MATH-001 1e308 consistent system now solves cleanly (MATH-004 fix)');
  assert(extreme308.hasOverflow === false, 'MATH-001 1e308 consistent sets hasOverflow=false');
  assert(extreme308.isConsistent === true, 'MATH-001 1e308 consistent is classified consistent');
  assertClose(extreme308.solution.x, 1, 'MATH-001 1e308 consistent x* = 1', 1e-12);
  assertClose(extreme308.solution.y, 1, 'MATH-001 1e308 consistent y* = 1', 1e-12);
  assert(extreme308.residuals.every((r) => r === 0), 'MATH-001 1e308 consistent residuals are exactly 0');

  // (c) Large finite consistencyTol * scale would overflow naively, while relative-residual division stays finite
  const largeTolCheck = solveLinearLeastSquares(noisyA, [1e153, 1e153, 1e153], { consistencyTol: 0.2 });
  assert(largeTolCheck.status === 'solved', 'MATH-001 1e153 with consistencyTol=0.2 solves');
  assert(largeTolCheck.isConsistent === false, 'MATH-001 1e153 relative residual 1/3 > 0.2 stays inconsistent');
  const hugeTolCheck = solveLinearLeastSquares(noisyA, [1e153, 1e153, 1e153], { consistencyTol: 1e200 });
  assert(hugeTolCheck.status === 'solved', 'MATH-001 1e153 with consistencyTol=1e200 solves without overflow');
  assert(hugeTolCheck.isConsistent === true, 'MATH-001 1e153 relative residual 1/3 <= 1e200 is consistent');
}

// Group 21: MATH-002 Subnormal RHS Stability (Common Power-of-Two Rescaling)
console.log('\nTest Group 21: MATH-002 Subnormal RHS Stability');
{
  const u = Number.MIN_VALUE;
  const baseA = [
    [12, 0],
    [0, 16],
    [12, 16]
  ];
  const baseB = [36, 58.75, 100];

  // Independent 3x2 least-squares reference via normal equations (for well-conditioned normal-range systems)
  const normalEqRef = (M, v) => {
    let a00 = 0, a01 = 0, a11 = 0, b0 = 0, b1 = 0;
    for (let i = 0; i < M.length; i++) {
      a00 += M[i][0] * M[i][0];
      a01 += M[i][0] * M[i][1];
      a11 += M[i][1] * M[i][1];
      b0 += M[i][0] * v[i];
      b1 += M[i][1] * v[i];
    }
    const det = a00 * a11 - a01 * a01;
    return {
      x: (a11 * b0 - a01 * b1) / det,
      y: (-a01 * b0 + a00 * b1) / det
    };
  };

  // A. Exact reported MATH-002 reproduction (complete output & independent residual verification)
  const reproA = [
    [12 * u, 0],
    [0, 16 * u],
    [12 * u, 16 * u]
  ];
  const reproB = [36 * u, 58.75 * u, 100 * u];
  // Derive reference from the actual IEEE-754 represented entries divided by u
  const AUnits = reproA.map((row) => [row[0] / u, row[1] / u]);
  const bUnits = reproB.map((val) => val / u);
  assert(bUnits[1] === 59, 'MATH-002 JavaScript rounds 58.75 * MIN_VALUE to 59 * MIN_VALUE');

  const refSol = normalEqRef(AUnits, bUnits);
  // Independent expected residuals on the original represented (A, b)
  const refReproResiduals = reproA.map(
    (row, i) => (row[0] * refSol.x + row[1] * refSol.y) - reproB[i]
  );
  const reproRes = solveLinearLeastSquares(reproA, reproB);
  assert(reproRes.status === 'solved', 'MATH-002 exact repro returns status solved');
  assert(reproRes.hasOverflow === false, 'MATH-002 exact repro hasOverflow=false');
  assert(reproRes.isConsistent === false, 'MATH-002 exact repro is classified inconsistent');
  assert(reproRes.rank === 2, 'MATH-002 exact repro reports rank 2');
  assertClose(reproRes.solution.x, refSol.x, 'MATH-002 exact repro x matches represented reference', 1e-12);
  assertClose(reproRes.solution.y, refSol.y, 'MATH-002 exact repro y matches represented reference', 1e-12);
  assertClose(
    reproRes.conditionEstimate,
    2 / Math.sqrt(3),
    'MATH-002 exact repro conditionEstimate matches exact 2/sqrt(3)',
    1e-12
  );
  assert(
    reproRes.residuals.length === 3,
    'MATH-002 exact repro returns 3 residual entries'
  );
  for (let i = 0; i < 3; i++) {
    assert(
      reproRes.residuals[i] === refReproResiduals[i],
      `MATH-002 exact repro residual[${i}] matches represented A*ref - b (${reproRes.residuals[i]} === ${refReproResiduals[i]})`
    );
  }
  // MATH-003 fixed: at scale u = Number.MIN_VALUE, residual^2 underflows IEEE-754 float64
  // to 0 even though the true mathematical SSR > 0, while rmsResidual remains accurately
  // representable via the scaled residual norm.
  assert(
    reproRes.objectiveUnderflow === true,
    'MATH-002 exact repro flags objectiveUnderflow=true'
  );
  assert(
    Number.isFinite(reproRes.sumSquaredResiduals) && reproRes.sumSquaredResiduals === 0,
    'MATH-002 exact repro SSR is finite 0 with explicit underflow flag'
  );
  assert(
    Number.isFinite(reproRes.rmsResidual) && reproRes.rmsResidual > 0,
    'MATH-002 exact repro RMS remains nonzero via scaled residual norm'
  );
  assertClose(
    reproRes.rmsResidual,
    reproRes.residualNorm / Math.sqrt(3),
    'MATH-002 exact repro RMS matches scaled residualNorm / sqrt(3)',
    1e-324
  );
  assert(
    reproRes.maxAbsResidual > 0 && reproRes.maxAbsResidual === Math.max(...refReproResiduals.map(Math.abs)),
    'MATH-002 exact repro maxAbsResidual matches representable residual magnitude'
  );

  // B. Multiple subnormal scales, subnormal/normal boundary, and small normal values
  const subnormalScales = [
    { label: '1*MIN_VALUE', s: u },
    { label: '2*MIN_VALUE', s: 2 * u },
    { label: '4*MIN_VALUE', s: 4 * u },
    { label: '8*MIN_VALUE', s: 8 * u },
    { label: '16*MIN_VALUE', s: 16 * u },
    { label: '2^-1023 (subnormal)', s: 2 ** -1023 },
    { label: '2^-1022 (normal min)', s: 2 ** -1022 },
    { label: '2^-1000 (small normal)', s: 2 ** -1000 },
    { label: '2^-512 (small normal)', s: 2 ** -512 },
    { label: '2^-500 (small normal, full objective)', s: 2 ** -500 },
    { label: '1e-300 (small normal)', s: 1e-300 },
    { label: '1e-200 (small normal)', s: 1e-200 }
  ];
  for (const { label, s } of subnormalScales) {
    const sA = baseA.map((row) => [row[0] * s, row[1] * s]);
    const sB = baseB.map((val) => val * s);
    // Derive independent reference from actual represented inputs
    const repA = sA.map((row) => [row[0] / s, row[1] / s]);
    const repB = sB.map((val) => val / s);
    const ref = normalEqRef(repA, repB);
    const refRes = sA.map((row, i) => (row[0] * ref.x + row[1] * ref.y) - sB[i]);
    const refSSR = refRes.reduce((acc, v) => acc + v * v, 0);
    const refRMS = Math.sqrt(refSSR / sA.length);
    const res = solveLinearLeastSquares(sA, sB);

    assert(res.status === 'solved', `MATH-002 scale=${label} status is solved`);
    assert(res.hasOverflow === false, `MATH-002 scale=${label} hasOverflow=false`);
    assert(res.isConsistent === false, `MATH-002 scale=${label} stays inconsistent`);
    assert(res.rank === 2, `MATH-002 scale=${label} reports rank 2`);
    assertClose(res.solution.x, ref.x, `MATH-002 scale=${label} x matches represented reference`, 1e-12);
    assertClose(res.solution.y, ref.y, `MATH-002 scale=${label} y matches represented reference`, 1e-12);

    // Check representable residual vectors and objective values against independent reference
    const maxRefRes = Math.max(...refRes.map(Math.abs));
    if (maxRefRes > 0) {
      for (let i = 0; i < 3; i++) {
        // Account for both subnormal quantization (<= 2 * MIN_VALUE) and normal float64 rounding (1e-11 relative)
        const resTol = Math.max(2 * u, 1e-11 * maxRefRes);
        assertClose(
          res.residuals[i],
          refRes[i],
          `MATH-002 scale=${label} residual[${i}] matches represented A*ref - b`,
          resTol
        );
      }
    }
    // Verify SSR and RMS strictly where the independent reference objective is representable (> 0)
    if (refSSR > 0 && refRMS > 0) {
      assertClose(
        res.sumSquaredResiduals,
        refSSR,
        `MATH-002 scale=${label} SSR matches independent reference`,
        1e-10 * refSSR
      );
      assertClose(
        res.rmsResidual,
        refRMS,
        `MATH-002 scale=${label} RMS matches independent reference`,
        1e-10 * refRMS
      );
    }
  }

  // Exact consistent system at subnormal scale must remain consistent
  const consSubA = baseA.map((row) => [row[0] * u, row[1] * u]);
  const consSubB = [36 * u, 64 * u, 100 * u];
  const consSubRes = solveLinearLeastSquares(consSubA, consSubB);
  assert(consSubRes.status === 'solved', 'MATH-002 consistent subnormal system solves');
  assert(consSubRes.isConsistent === true, 'MATH-002 consistent subnormal system is consistent');
  assert(consSubRes.hasOverflow === false, 'MATH-002 consistent subnormal hasOverflow=false');
  assertClose(consSubRes.solution.x, 3, 'MATH-002 consistent subnormal x = 3', 1e-12);
  assertClose(consSubRes.solution.y, 4, 'MATH-002 consistent subnormal y = 4', 1e-12);
  assert(
    consSubRes.residuals.every((r) => r === 0) && consSubRes.sumSquaredResiduals === 0,
    'MATH-002 consistent subnormal system has exact zero residuals and SSR'
  );

  // B2. Scaling threshold boundaries (lower 2^-200, upper 2^500, and chunked maxStep=512)
  // Independent equilibrated-QR expectation for any nonzero multiple of [[1,0],[0,1],[1,1]]:
  // unit columns have inner product 1/2, so |R[0][0]| = 1, |R[1][1]| = sqrt(3)/2,
  // rank = 2, and |R[0][0]|/|R[1][1]| = 2/sqrt(3).
  const expectedQrCond = 2 / Math.sqrt(3);

  // Lower threshold boundary: immediately below (2^-201), at (2^-200), immediately above (2^-199)
  for (const exp of [-201, -200, -199]) {
    const s = 2 ** exp;
    const sA = [[s, 0], [0, s], [s, s]];
    const sB = [s, s, s];
    const refRes = [-s / 3, -s / 3, s / 3];
    const refSSR = refRes.reduce((acc, v) => acc + v * v, 0);
    const refRMS = Math.sqrt(refSSR / 3);
    const res = solveLinearLeastSquares(sA, sB);
    assert(res.status === 'solved', `MATH-002 lower threshold 2^${exp} solves`);
    assert(res.isConsistent === false, `MATH-002 lower threshold 2^${exp} stays inconsistent`);
    assert(res.hasOverflow === false, `MATH-002 lower threshold 2^${exp} hasOverflow=false`);
    assert(res.rank === 2, `MATH-002 lower threshold 2^${exp} reports rank 2`);
    assertClose(
      res.conditionEstimate,
      expectedQrCond,
      `MATH-002 lower threshold 2^${exp} conditionEstimate = 2/sqrt(3)`,
      1e-12
    );
    assertClose(res.solution.x, 2 / 3, `MATH-002 lower threshold 2^${exp} x = 2/3`, 1e-12);
    assertClose(res.solution.y, 2 / 3, `MATH-002 lower threshold 2^${exp} y = 2/3`, 1e-12);
    assertClose(res.sumSquaredResiduals, refSSR, `MATH-002 lower threshold 2^${exp} SSR exact`, 1e-11 * refSSR);
    assertClose(res.rmsResidual, refRMS, `MATH-002 lower threshold 2^${exp} RMS exact`, 1e-11 * refRMS);
  }

  // Chunked scaling boundaries (scaleByPowerOfTwo uses maxStep = 512):
  // 1 chunk (shift=512), 2 chunks (shift=513, 1022, 1023), 3 chunks (shift=1025, 1074)
  for (const exp of [-512, -513, -1022, -1023, -1025, -1074]) {
    const s = 2 ** exp;
    const sA = [[s, 0], [0, s], [s, s]];
    const sB = [s, s, s];
    const res = solveLinearLeastSquares(sA, sB);
    assert(res.status === 'solved', `MATH-002 chunk boundary 2^${exp} solves`);
    assert(res.isConsistent === false, `MATH-002 chunk boundary 2^${exp} stays inconsistent`);
    assert(res.hasOverflow === false, `MATH-002 chunk boundary 2^${exp} hasOverflow=false`);
    assert(res.rank === 2, `MATH-002 chunk boundary 2^${exp} reports rank 2`);
    assertClose(res.solution.x, 2 / 3, `MATH-002 chunk boundary 2^${exp} x = 2/3`, 1e-12);
    assertClose(res.solution.y, 2 / 3, `MATH-002 chunk boundary 2^${exp} y = 2/3`, 1e-12);
    assertClose(res.conditionEstimate, expectedQrCond, `MATH-002 chunk boundary 2^${exp} conditionEstimate = 2/sqrt(3)`, 1e-12);
  }

  // Upper threshold boundary (2^500 cap when A is large and b is tiny/subnormal)
  // For A at 2^499, shift is capped at 1 so scaled maxAbsA stays <= 2^500 (no overflow).
  // For A at 2^500 and 2^501, shift is 0 (no scaling up, no overflow).
  for (const expA of [499, 500, 501]) {
    const a = 2 ** expA;
    const bVal = 2 ** -500;
    const mA = [[a, 0], [0, a], [a, a]];
    const mB = [bVal, bVal, bVal];
    const expectedXY = (2 / 3) * (bVal / a);
    const res = solveLinearLeastSquares(mA, mB);
    assert(res.status === 'solved', `MATH-002 upper threshold A=2^${expA} solves without overflow`);
    assert(res.hasOverflow === false, `MATH-002 upper threshold A=2^${expA} hasOverflow=false`);
    assert(res.isConsistent === false, `MATH-002 upper threshold A=2^${expA} stays inconsistent`);
    assert(res.rank === 2, `MATH-002 upper threshold A=2^${expA} reports rank 2`);
    assertClose(
      res.conditionEstimate,
      expectedQrCond,
      `MATH-002 upper threshold A=2^${expA} conditionEstimate = 2/sqrt(3)`,
      1e-12
    );
    assertClose(
      res.solution.x,
      expectedXY,
      `MATH-002 upper threshold A=2^${expA} x matches (2/3)*(b/a)`,
      1e-12 * expectedXY
    );
    assertClose(
      res.solution.y,
      expectedXY,
      `MATH-002 upper threshold A=2^${expA} y matches (2/3)*(b/a)`,
      1e-12 * expectedXY
    );
  }

  // Zero matrix / zero RHS combinations at subnormal and normal scales
  const zeroBSub = solveLinearLeastSquares(reproA, [0, 0, 0]);
  assert(zeroBSub.status === 'solved', 'MATH-002 subnormal A with zero RHS solves');
  assert(zeroBSub.isConsistent === true, 'MATH-002 subnormal A with zero RHS is consistent');
  assert(zeroBSub.hasOverflow === false, 'MATH-002 subnormal A with zero RHS hasOverflow=false');
  assert(zeroBSub.solution.x === 0 && zeroBSub.solution.y === 0, 'MATH-002 subnormal A with zero RHS yields (0, 0)');
  assert(zeroBSub.residuals.every((r) => r === 0) && zeroBSub.sumSquaredResiduals === 0, 'MATH-002 subnormal A with zero RHS has exact zero residuals');

  const zeroASubB = solveLinearLeastSquares([[0, 0], [0, 0], [0, 0]], [u, 2 * u, 3 * u]);
  assert(zeroASubB.status === 'rank-deficient', 'MATH-002 zero A with subnormal RHS is rank-deficient');
  assert(zeroASubB.isConsistent === false, 'MATH-002 zero A with subnormal RHS is not consistent');
  assert(zeroASubB.solution === null, 'MATH-002 zero A with subnormal RHS returns null solution');

  const allZeroSub = solveLinearLeastSquares([[0, 0], [0, 0], [0, 0]], [0, 0, 0]);
  assert(allZeroSub.status === 'rank-deficient', 'MATH-002 all-zero matrix and RHS is rank-deficient');
  assert(allZeroSub.solution === null, 'MATH-002 all-zero returns null solution');

  // C. Positive and negative representable power-of-two scaling
  for (const exp of [-1074, -1070, -1023, -1022, -512, 0, 10]) {
    const posScale = 2 ** exp;
    const negScale = -(2 ** exp);
    const posA = baseA.map((row) => [row[0] * posScale, row[1] * posScale]);
    const posB = baseB.map((val) => val * posScale);
    const negA = baseA.map((row) => [row[0] * negScale, row[1] * negScale]);
    const negB = baseB.map((val) => val * negScale);

    const posRes = solveLinearLeastSquares(posA, posB);
    const negRes = solveLinearLeastSquares(negA, negB);
    assert(posRes.status === 'solved' && negRes.status === 'solved', `MATH-002 ±2^${exp} both solve`);
    assert(posRes.isConsistent === negRes.isConsistent, `MATH-002 ±2^${exp} preserve consistency classification`);
    assertClose(negRes.solution.x, posRes.solution.x, `MATH-002 ±2^${exp} preserve solution x`, 1e-12);
    assertClose(negRes.solution.y, posRes.solution.y, `MATH-002 ±2^${exp} preserve solution y`, 1e-12);
    assert(
      negRes.residuals.every((r, i) => r === -posRes.residuals[i]),
      `MATH-002 ±2^${exp} negate residual vector cleanly`
    );
  }

  // D. Normal-range and large-scale behavior preserved (no regression)
  const normalPdf = solveLinearLeastSquares(baseA, baseB);
  assert(normalPdf.status === 'solved', 'MATH-002 normal PDF system solves');
  assert(normalPdf.isConsistent === false, 'MATH-002 normal PDF system is inconsistent');
  assertClose(normalPdf.solution.x, 151 / 48, 'MATH-002 normal PDF x = 151/48', 1e-12);
  assertClose(normalPdf.solution.y, 121 / 32, 'MATH-002 normal PDF y = 121/32', 1e-12);
  assertClose(normalPdf.sumSquaredResiduals, 9.1875, 'MATH-002 normal PDF SSR = 9.1875', 1e-12);

  const largeFinite = solveLinearLeastSquares([[1, 0], [0, 1], [1, 1]], [1e153, 1e153, 1e153]);
  assert(largeFinite.status === 'solved', 'MATH-002 large finite 1e153 solves');
  assert(largeFinite.isConsistent === false, 'MATH-002 large finite 1e153 stays inconsistent');
  assertClose(largeFinite.solution.x, (2 / 3) * 1e153, 'MATH-002 large finite 1e153 x', 1e141);
  assertClose(largeFinite.solution.y, (2 / 3) * 1e153, 'MATH-002 large finite 1e153 y', 1e141);

  // E. Genuine numerical failure, rank deficiency, and ill-conditioning preserved
  const overflow200 = solveLinearLeastSquares([[1, 0], [0, 1], [1, 1]], [1e200, 1e200, 1e200]);
  assert(overflow200.status === 'numerical-overflow', 'MATH-002 1e200 still reports numerical-overflow');
  assert(overflow200.hasOverflow === true && overflow200.solution === null, 'MATH-002 1e200 sets hasOverflow=true and solution=null');

  const overflow308 = solveLinearLeastSquares([[1, 0], [0, 1], [1, 1]], [1e308, 1e308, 1e308]);
  assert(overflow308.status === 'numerical-overflow', 'MATH-002 1e308 still reports numerical-overflow');
  assert(overflow308.hasOverflow === true && overflow308.solution === null, 'MATH-002 1e308 sets hasOverflow=true and solution=null');

  const rankDefSub = solveLinearLeastSquares([[12 * u, 0], [24 * u, 0], [36 * u, 0]], [1 * u, 2 * u, 3 * u]);
  assert(rankDefSub.status === 'rank-deficient', 'MATH-002 rank-deficient subnormal system stays rank-deficient');
  assert(rankDefSub.solution === null, 'MATH-002 rank-deficient subnormal returns null solution');

  const illSub = solveLinearLeastSquares([[1, 1], [1, 1 + 1e-7], [2, 2]].map((r) => [r[0] * 1e-305, r[1] * 1e-305]), [2e-305, 2e-305, 4e-305]);
  assert(illSub.status === 'ill-conditioned', 'MATH-002 ill-conditioned tiny-scale system stays ill-conditioned');
  assert(illSub.solution === null, 'MATH-002 ill-conditioned tiny-scale returns null solution');
}

// Group 22: MATH-004 Prevent Avoidable RHS Overflow in QR
console.log('\nTest Group 22: MATH-004 Avoidable RHS Overflow Prevention');
{
  const baseConsistentA = [
    [1, 0],
    [0, 1],
    [0.5, 0.5]
  ];
  // Independent equilibrated-QR expectation for [[1,0],[0,1],[0.5,0.5]]:
  // col norms are sqrt(1 + 0.25) = sqrt(5)/2; inner product of unit columns is 0.25 / 1.25 = 1/5;
  // so |R[0][0]| = 1, |R[1][1]| = sqrt(1 - 1/25) = sqrt(24)/5, ratio = 5 / sqrt(24).
  const expectedBaseCond = 5 / Math.sqrt(24);

  // A. Exact reported MATH-004 reproduction
  const reproRes = solveLinearLeastSquares(baseConsistentA, [1e308, 1e308, 1e308]);
  assert(reproRes.status === 'solved', 'MATH-004 exact repro returns status solved');
  assert(reproRes.hasOverflow === false, 'MATH-004 exact repro hasOverflow=false');
  assert(reproRes.isConsistent === true, 'MATH-004 exact repro is classified consistent');
  assert(reproRes.rank === 2, 'MATH-004 exact repro reports rank 2');
  assertClose(
    reproRes.conditionEstimate,
    expectedBaseCond,
    'MATH-004 exact repro conditionEstimate matches 5/sqrt(24)',
    1e-12
  );
  assert(
    Number.isFinite(reproRes.solution.x) && Number.isFinite(reproRes.solution.y),
    'MATH-004 exact repro returns finite solution coordinates'
  );
  assertClose(reproRes.solution.x, 1e308, 'MATH-004 exact repro x = 1e308', 1e-12 * 1e308);
  assertClose(reproRes.solution.y, 1e308, 'MATH-004 exact repro y = 1e308', 1e-12 * 1e308);
  assert(reproRes.residuals.every((r) => r === 0), 'MATH-004 exact repro residuals are all zero');
  assert(reproRes.sumSquaredResiduals === 0, 'MATH-004 exact repro SSR = 0');
  assert(reproRes.rmsResidual === 0, 'MATH-004 exact repro RMS = 0');
  assert(reproRes.maxAbsResidual === 0, 'MATH-004 exact repro maxAbsResidual = 0');

  // B. Nearby large finite cases (positive, negative, mixed, and near-MAX_VALUE)
  const largeConsistentCases = [
    { label: 'negative -1e308', A: baseConsistentA, b: [-1e308, -1e308, -1e308], ex: -1e308, ey: -1e308 },
    { label: 'positive 1.5e308', A: baseConsistentA, b: [1.5e308, 1.5e308, 1.5e308], ex: 1.5e308, ey: 1.5e308 },
    { label: 'mixed sign [1e308, -1e308, 0]', A: baseConsistentA, b: [1e308, -1e308, 0], ex: 1e308, ey: -1e308 },
    { label: 'mixed magnitudes [1e308, 5e307, 7.5e307]', A: baseConsistentA, b: [1e308, 5e307, 7.5e307], ex: 1e308, ey: 5e307 },
    { label: 'scaled A & b at 1e308', A: [[1e308, 0], [0, 1e308], [0.5e308, 0.5e308]], b: [1e308, 1e308, 1e308], ex: 1, ey: 1 }
  ];
  for (const { label, A, b, ex, ey } of largeConsistentCases) {
    const res = solveLinearLeastSquares(A, b);
    assert(res.status === 'solved', `MATH-004 ${label} returns status solved`);
    assert(res.hasOverflow === false, `MATH-004 ${label} hasOverflow=false`);
    assert(res.isConsistent === true, `MATH-004 ${label} is classified consistent`);
    assert(res.rank === 2, `MATH-004 ${label} reports rank 2`);
    assertClose(res.solution.x, ex, `MATH-004 ${label} x matches expected`, Math.max(1e-12, 1e-12 * Math.abs(ex)));
    assertClose(res.solution.y, ey, `MATH-004 ${label} y matches expected`, Math.max(1e-12, 1e-12 * Math.abs(ey)));
    assert(
      res.residuals.every((r) => r === 0) && res.sumSquaredResiduals === 0,
      `MATH-004 ${label} achieves exact zero residuals and SSR`
    );
  }

  // C. Genuine overflow cases must remain numerical-overflow
  // C1. D5 inconsistent 1e308 (finite solution, but SSR = (1/3)*1e616 overflows)
  const d5Overflow = solveLinearLeastSquares([[1, 0], [0, 1], [1, 1]], [1e308, 1e308, 1e308]);
  assert(d5Overflow.status === 'numerical-overflow', 'MATH-004 genuine overflow: D5 inconsistent 1e308 remains numerical-overflow');
  assert(d5Overflow.hasOverflow === true && d5Overflow.solution === null, 'MATH-004 D5 sets hasOverflow=true and solution=null');

  // C2. True solution itself exceeds Number.MAX_VALUE (x = [2e308, 2e308])
  const solOverflow = solveLinearLeastSquares([[0.5, 0], [0, 0.5], [0.25, 0.25]], [1e308, 1e308, 1e308]);
  assert(solOverflow.status === 'numerical-overflow', 'MATH-004 genuine overflow: unrepresentable solution 2e308 returns numerical-overflow');
  assert(solOverflow.hasOverflow === true && solOverflow.solution === null, 'MATH-004 unrepresentable solution sets hasOverflow=true and solution=null');

  // C3. Reconstructed absolute position origin + localSolution overflows
  const originOverflow = solveLinearLeastSquares(baseConsistentA, [1e308, 1e308, 1e308], {
    origin: { x: 1e308, y: 0 }
  });
  assert(originOverflow.status === 'numerical-overflow', 'MATH-004 genuine overflow: origin + localSolution overflow returns numerical-overflow');
  assert(originOverflow.hasOverflow === true && originOverflow.solution === null, 'MATH-004 origin overflow sets hasOverflow=true and solution=null');

  // C4. Tiny A with huge b (true solution ~1e508 overflows float64)
  const mismatchOverflow = solveLinearLeastSquares(
    [[1e-200, 0], [0, 1e-200], [0.5e-200, 0.5e-200]],
    [1e308, 1e308, 1e308]
  );
  assert(mismatchOverflow.status === 'numerical-overflow', 'MATH-004 genuine overflow: tiny A with huge b returns numerical-overflow');
  assert(mismatchOverflow.hasOverflow === true && mismatchOverflow.solution === null, 'MATH-004 tiny-A/huge-b sets hasOverflow=true and solution=null');

  // C5. Shared computeHouseholderQR preserves direct numericalFailure behavior on extreme RHS
  const directQr = computeHouseholderQR([[1, 0], [0, 1], [1, 1]], [1e308, 1e308, 1e308]);
  assert(directQr.numericalFailure === true, 'MATH-004 shared computeHouseholderQR still reports numericalFailure directly');
}

// Group 23: MATH-004B Preserve Mixed-Magnitude RHS During Overflow-Safe QR
console.log('\nTest Group 23: MATH-004B Mixed-Magnitude RHS Preservation');
{
  // A. Exact reported MATH-004B reproduction
  const reproA = [
    [1, 0],
    [0, 1e-170],
    [1, 0]
  ];
  const reproB = [1e308, 1e-170, 1e308];
  const reproRes = solveLinearLeastSquares(reproA, reproB);
  assert(reproRes.status === 'solved', 'MATH-004B exact repro returns status solved');
  assert(reproRes.hasOverflow === false, 'MATH-004B exact repro hasOverflow=false');
  assert(reproRes.isConsistent === true, 'MATH-004B exact repro is classified consistent');
  assert(reproRes.rank === 2, 'MATH-004B exact repro reports rank 2');
  assertClose(reproRes.solution.x, 1e308, 'MATH-004B exact repro x = 1e308', 1e-12 * 1e308);
  assertClose(reproRes.solution.y, 1, 'MATH-004B exact repro y = 1 (not silently zeroed)', 1e-12);
  assert(reproRes.residuals.every((r) => r === 0), 'MATH-004B exact repro residuals are all zero');
  assert(reproRes.sumSquaredResiduals === 0, 'MATH-004B exact repro SSR = 0');
  assert(reproRes.rmsResidual === 0, 'MATH-004B exact repro RMS = 0');

  // B. Original all-large MATH-004 reproduction remains solved
  const allLargeRes = solveLinearLeastSquares(
    [[1, 0], [0, 1], [0.5, 0.5]],
    [1e308, 1e308, 1e308]
  );
  assert(allLargeRes.status === 'solved', 'MATH-004B original all-large MATH-004 remains solved');
  assert(allLargeRes.isConsistent === true && allLargeRes.hasOverflow === false, 'MATH-004B all-large consistent & no overflow');
  assertClose(allLargeRes.solution.x, 1e308, 'MATH-004B all-large x = 1e308', 1e-12 * 1e308);
  assertClose(allLargeRes.solution.y, 1e308, 'MATH-004B all-large y = 1e308', 1e-12 * 1e308);

  // C. Mixed-magnitude variations (positive/negative small components, multiple dynamic ranges,
  //    independent coordinates, subnormal small component, and mixed column magnitudes)
  const mixedVariations = [
    {
      label: 'negative small RHS -1e-170',
      A: [[1, 0], [0, 1e-170], [1, 0]],
      b: [1e308, -1e-170, 1e308],
      ex: 1e308,
      ey: -1
    },
    {
      label: 'small RHS 1e-250 with matching col',
      A: [[1, 0], [0, 1e-250], [1, 0]],
      b: [1e308, 2.5e-250, 1e308],
      ex: 1e308,
      ey: 2.5
    },
    {
      label: 'subnormal small RHS Number.MIN_VALUE',
      A: [[1, 0], [0, Number.MIN_VALUE], [1, 0]],
      b: [1e308, Number.MIN_VALUE, 1e308],
      ex: 1e308,
      ey: 1
    },
    {
      label: 'negative large RHS with positive tiny RHS',
      A: [[1, 0], [0, 1e-170], [1, 0]],
      b: [-1e308, 3e-170, -1e308],
      ex: -1e308,
      ey: 3
    },
    {
      label: 'unit col 2 with tiny RHS 1e-170',
      A: [[1, 0], [0, 1], [1, 0]],
      b: [1e308, 1e-170, 1e308],
      ex: 1e308,
      ey: 1e-170
    },
    {
      label: 'mixed magnitudes where small component is LS-active',
      A: [[1, 0], [0, 1e-170], [1, 0], [0, 1e-170]],
      b: [1e308, 1e-170, 1e308, 3e-170],
      ex: 1e308,
      ey: 2
    }
  ];
  for (const { label, A, b, ex, ey } of mixedVariations) {
    const res = solveLinearLeastSquares(A, b);
    assert(res.status === 'solved', `MATH-004B ${label} returns status solved`);
    assert(res.hasOverflow === false, `MATH-004B ${label} hasOverflow=false`);
    assert(res.rank === 2, `MATH-004B ${label} reports rank 2`);
    assertClose(res.solution.x, ex, `MATH-004B ${label} x matches expected`, Math.max(1e-12, 1e-12 * Math.abs(ex)));
    assertClose(res.solution.y, ey, `MATH-004B ${label} y matches expected`, Math.max(1e-180, 1e-12 * Math.abs(ey)));
  }

  // D. Scaling threshold boundaries around 2^500 and chunked down-scaling boundaries
  for (const expLarge of [499, 500, 501, 512, 513, 1022]) {
    const big = 2 ** expLarge;
    const small = 2 ** -600;
    const mA = [[1, 0], [0, small], [1, 0]];
    const mB = [big, small, big];
    const res = solveLinearLeastSquares(mA, mB);
    assert(res.status === 'solved', `MATH-004B threshold big=2^${expLarge} solves`);
    assert(res.hasOverflow === false, `MATH-004B threshold big=2^${expLarge} hasOverflow=false`);
    assert(res.rank === 2, `MATH-004B threshold big=2^${expLarge} reports rank 2`);
    assertClose(res.solution.x, big, `MATH-004B threshold big=2^${expLarge} x = 2^${expLarge}`, 1e-12 * big);
    assertClose(res.solution.y, 1, `MATH-004B threshold big=2^${expLarge} y = 1 (small component preserved)`, 1e-12);
    assert(res.residuals.every((r) => r === 0), `MATH-004B threshold big=2^${expLarge} residuals are exact zero`);
  }

  // E. Genuine-overflow protection remains intact alongside mixed-magnitude handling
  const d5Again = solveLinearLeastSquares([[1, 0], [0, 1], [1, 1]], [1e308, 1e308, 1e308]);
  assert(d5Again.status === 'numerical-overflow' && d5Again.hasOverflow === true && d5Again.solution === null, 'MATH-004B D5 inconsistent 1e308 remains numerical-overflow');

  const unrepSol = solveLinearLeastSquares([[0.5, 0], [0, 0.5], [0.25, 0.25]], [1e308, 1e308, 1e308]);
  assert(unrepSol.status === 'numerical-overflow' && unrepSol.hasOverflow === true && unrepSol.solution === null, 'MATH-004B unrepresentable 2e308 solution remains numerical-overflow');

  const originOvf = solveLinearLeastSquares([[1, 0], [0, 1], [0.5, 0.5]], [1e308, 1e308, 1e308], { origin: { x: 1e308, y: 0 } });
  assert(originOvf.status === 'numerical-overflow' && originOvf.hasOverflow === true && originOvf.solution === null, 'MATH-004B origin overflow remains numerical-overflow');

  const tinyHugeOvf = solveLinearLeastSquares([[1e-200, 0], [0, 1e-200], [0.5e-200, 0.5e-200]], [1e308, 1e308, 1e308]);
  assert(tinyHugeOvf.status === 'numerical-overflow' && tinyHugeOvf.hasOverflow === true && tinyHugeOvf.solution === null, 'MATH-004B tiny-A/huge-b mismatch remains numerical-overflow');

  // Unrecoverable mixed-magnitude inconsistent large system must fail explicitly (never silently solve)
  const unrecovMixed = solveLinearLeastSquares([[1, 0], [0, 1e-170], [1, 0]], [1e308, 1e-170, -1e308]);
  assert(unrecovMixed.status === 'numerical-overflow' && unrecovMixed.hasOverflow === true && unrecovMixed.solution === null, 'MATH-004B unrecoverable mixed-magnitude inconsistent system fails explicitly');

  const qrDirect = computeHouseholderQR([[1, 0], [0, 1], [1, 1]], [1e308, 1e308, 1e308]);
  assert(qrDirect.numericalFailure === true, 'MATH-004B direct computeHouseholderQR overflow behavior preserved');
}

// Group 24: MATH-003 Least-Squares Objective Underflow Reporting
console.log('\nTest Group 24: MATH-003 Objective Underflow Reporting');
{
  const stdA = [[1, 0], [0, 1], [1, 1]];

  // 1. Exact reported MATH-003 reproduction
  const repro = evaluateLinearResiduals(stdA, [0, 0, 1e-200], { x: 0, y: 0 });
  assert(repro.residuals[0] === 0 && repro.residuals[1] === 0 && repro.residuals[2] === -1e-200, 'MATH-003 exact repro preserves nonzero residual vector');
  assert(repro.maxAbsResidual === 1e-200, 'MATH-003 exact repro maxAbsResidual = 1e-200');
  assert(repro.residualNorm === 1e-200, 'MATH-003 exact repro residualNorm = 1e-200');
  assert(repro.squaredResiduals[2] === 0, 'MATH-003 exact repro squared term underflows to 0');
  assert(repro.sumSquaredResiduals === 0, 'MATH-003 exact repro SSR is IEEE-754 float64 0');
  assertClose(repro.rmsResidual, 1e-200 / Math.sqrt(3), 'MATH-003 exact repro RMS remains accurate via scaled norm', 1e-214);
  assert(repro.rmsResidual > 0, 'MATH-003 exact repro RMS is strictly nonzero');
  assert(repro.objectiveUnderflow === true, 'MATH-003 exact repro sets objectiveUnderflow=true');
  assert(repro.squaredUnderflowCount === 1, 'MATH-003 exact repro counts 1 underflowed squared term');
  assert(repro.hasOverflow === false, 'MATH-003 exact repro keeps hasOverflow=false');
  assert(repro.isFiniteObjective === true, 'MATH-003 exact repro keeps isFiniteObjective=true');

  // 2. Genuinely zero residual vector
  const exactZero = evaluateLinearResiduals(stdA, [0, 0, 0], { x: 0, y: 0 });
  assert(exactZero.residuals.every((r) => r === 0), 'MATH-003 genuine zero residuals are all 0');
  assert(exactZero.maxAbsResidual === 0, 'MATH-003 genuine zero maxAbsResidual = 0');
  assert(exactZero.residualNorm === 0, 'MATH-003 genuine zero residualNorm = 0');
  assert(exactZero.sumSquaredResiduals === 0, 'MATH-003 genuine zero SSR = 0');
  assert(exactZero.rmsResidual === 0, 'MATH-003 genuine zero RMS = 0');
  assert(exactZero.objectiveUnderflow === false, 'MATH-003 genuine zero does NOT flag objectiveUnderflow');
  assert(exactZero.squaredUnderflowCount === 0, 'MATH-003 genuine zero squaredUnderflowCount = 0');
  assert(exactZero.hasOverflow === false && exactZero.isFiniteObjective === true, 'MATH-003 genuine zero is finite non-overflow');

  // 3. Multiple nonzero residuals whose squares all underflow
  const allTiny = evaluateLinearResiduals(stdA, [1e-200, 1e-200, 1e-200], { x: 0, y: 0 });
  assert(allTiny.objectiveUnderflow === true, 'MATH-003 all-underflow vector flags objectiveUnderflow=true');
  assert(allTiny.squaredUnderflowCount === 3, 'MATH-003 all-underflow counts all 3 underflowed terms');
  assert(allTiny.sumSquaredResiduals === 0, 'MATH-003 all-underflow SSR is float64 0');
  assertClose(allTiny.residualNorm, Math.sqrt(3) * 1e-200, 'MATH-003 all-underflow residualNorm = sqrt(3)*1e-200', 1e-214);
  assertClose(allTiny.rmsResidual, 1e-200, 'MATH-003 all-underflow RMS = 1e-200', 1e-214);
  assert(allTiny.hasOverflow === false, 'MATH-003 all-underflow hasOverflow=false');

  // 4. Immediately around the IEEE-754 float64 square-underflow boundary
  const belowBoundary = evaluateLinearResiduals(stdA, [0, 0, 1.5e-162], { x: 0, y: 0 });
  assert(belowBoundary.squaredResiduals[2] === 0, 'MATH-003 below boundary (1.5e-162)^2 rounds to 0');
  assert(belowBoundary.objectiveUnderflow === true, 'MATH-003 below boundary flags objectiveUnderflow=true');
  assert(belowBoundary.squaredUnderflowCount === 1, 'MATH-003 below boundary counts 1 underflowed term');
  assertClose(belowBoundary.rmsResidual, 1.5e-162 / Math.sqrt(3), 'MATH-003 below boundary preserves accurate RMS', 1e-176);

  const aboveBoundary = evaluateLinearResiduals(stdA, [0, 0, 1.6e-162], { x: 0, y: 0 });
  assert(aboveBoundary.squaredResiduals[2] === Number.MIN_VALUE, 'MATH-003 above boundary (1.6e-162)^2 rounds to Number.MIN_VALUE');
  assert(aboveBoundary.sumSquaredResiduals === Number.MIN_VALUE, 'MATH-003 above boundary preserves subnormal SSR');
  assert(aboveBoundary.objectiveUnderflow === false, 'MATH-003 above boundary does NOT falsely flag objectiveUnderflow');
  assert(aboveBoundary.squaredUnderflowCount === 0, 'MATH-003 above boundary squaredUnderflowCount = 0');
  assertClose(aboveBoundary.rmsResidual, 1.6e-162 / Math.sqrt(3), 'MATH-003 above boundary preserves accurate RMS', 1e-176);

  // 5. Small but representable SSR and RMS
  const smallNormal = evaluateLinearResiduals(stdA, [0, 0, 1e-150], { x: 0, y: 0 });
  assert(smallNormal.sumSquaredResiduals > 0, 'MATH-003 small representable SSR > 0');
  assertClose(smallNormal.sumSquaredResiduals, 1e-300, 'MATH-003 small representable SSR = 1e-300', 1e-314);
  assertClose(smallNormal.rmsResidual, 1e-150 / Math.sqrt(3), 'MATH-003 small representable RMS = 1e-150/sqrt(3)', 1e-164);
  assert(smallNormal.objectiveUnderflow === false, 'MATH-003 small representable does NOT flag objectiveUnderflow');
  assert(smallNormal.hasOverflow === false && smallNormal.isFiniteObjective === true, 'MATH-003 small representable is finite non-overflow');

  // 6. Genuine objective overflow remains distinct from underflow
  const overflowEv = evaluateLinearResiduals(stdA, [1e200, 1e200, 1e200], { x: 1e200 / 3, y: 1e200 / 3 });
  assert(overflowEv.hasOverflow === true, 'MATH-003 overflow sets hasOverflow=true');
  assert(overflowEv.isFiniteObjective === false, 'MATH-003 overflow sets isFiniteObjective=false');
  assert(overflowEv.objectiveUnderflow === false, 'MATH-003 overflow keeps objectiveUnderflow=false');
  assert(overflowEv.sumSquaredResiduals === Infinity, 'MATH-003 overflow keeps SSR = Infinity');

  const mixedOvfUnd = evaluateLinearResiduals(stdA, [1e200, 0, 1e-200], { x: 0, y: 0 });
  assert(mixedOvfUnd.hasOverflow === true, 'MATH-003 mixed overflow+underflow sets hasOverflow=true');
  assert(mixedOvfUnd.objectiveUnderflow === false, 'MATH-003 mixed overflow+underflow does not confuse overflow with underflow');
  assert(mixedOvfUnd.squaredUnderflowCount === 1, 'MATH-003 mixed overflow+underflow still counts underflowed term');

  // 7. Mixed residual magnitudes where only some squares underflow
  const mixedMag = evaluateLinearResiduals(stdA, [1, 0, 1e-200], { x: 0, y: 0 });
  assert(mixedMag.sumSquaredResiduals === 1, 'MATH-003 mixed magnitudes preserve representable SSR = 1');
  assert(mixedMag.squaredResiduals[0] === 1 && mixedMag.squaredResiduals[2] === 0, 'MATH-003 mixed magnitudes track per-term squares');
  assert(mixedMag.residualNorm === 1, 'MATH-003 mixed magnitudes preserve residualNorm = 1');
  assertClose(mixedMag.rmsResidual, 1 / Math.sqrt(3), 'MATH-003 mixed magnitudes preserve RMS = 1/sqrt(3)', 1e-15);
  assert(mixedMag.objectiveUnderflow === true, 'MATH-003 mixed magnitudes flag objectiveUnderflow=true');
  assert(mixedMag.squaredUnderflowCount === 1, 'MATH-003 mixed magnitudes count 1 underflowed term');
  assert(mixedMag.hasOverflow === false, 'MATH-003 mixed magnitudes keep hasOverflow=false');

  // 8. Consistency classification unchanged when SSR underflows
  const tinyInconsistent = solveLinearLeastSquares(
    [[1e-200, 0], [0, 1e-200], [1e-200, 1e-200]],
    [1e-200, 1e-200, 1e-200]
  );
  assert(tinyInconsistent.status === 'solved', 'MATH-003 tiny inconsistent 1e-200 system solves');
  assert(tinyInconsistent.isConsistent === false, 'MATH-003 tiny inconsistent stays inconsistent despite SSR underflow');
  assert(tinyInconsistent.objectiveUnderflow === true, 'MATH-003 tiny inconsistent sets objectiveUnderflow=true');
  assert(tinyInconsistent.hasOverflow === false, 'MATH-003 tiny inconsistent keeps hasOverflow=false');
  assert(tinyInconsistent.sumSquaredResiduals === 0, 'MATH-003 tiny inconsistent SSR is float64 0');
  assert(tinyInconsistent.rmsResidual > 0, 'MATH-003 tiny inconsistent RMS remains nonzero');
  assert(
    !/zero residuals/i.test(tinyInconsistent.message) && /underflow/i.test(tinyInconsistent.message),
    'MATH-003 tiny inconsistent message reports underflow and not zero residuals'
  );

  // 9. Backward compatibility of all existing result fields
  const expectedKeys = [
    'point',
    'predicted',
    'residuals',
    'squaredResiduals',
    'residualNorm',
    'sumSquaredResiduals',
    'rmsResidual',
    'maxAbsResidual',
    'squaredUnderflowCount',
    'objectiveUnderflow',
    'isFiniteObjective',
    'hasOverflow'
  ];
  for (const key of expectedKeys) {
    assert(key in repro, `MATH-003 evaluateLinearResiduals preserves/exposes field "${key}"`);
  }
  const underdet = solveLinearLeastSquares([[1, 0]], [1]);
  assert(underdet.status === 'underdetermined' && underdet.objectiveUnderflow === false, 'MATH-003 underdetermined sets objectiveUnderflow=false');
  const rankDef = solveLinearLeastSquares([[1, 0], [2, 0], [3, 0]], [1, 2, 3]);
  assert(rankDef.status === 'rank-deficient' && rankDef.objectiveUnderflow === false, 'MATH-003 rank-deficient sets objectiveUnderflow=false');
  const ovfSolve = solveLinearLeastSquares(stdA, [1e200, 1e200, 1e200]);
  assert(ovfSolve.status === 'numerical-overflow' && ovfSolve.objectiveUnderflow === false, 'MATH-003 numerical-overflow sets objectiveUnderflow=false');

  // 10. UI objective formatting behavior (formatObjectiveSSR)
  assert(formatObjectiveSSR(exactZero, 4) === '0', 'MATH-003 formatObjectiveSSR renders genuine zero as "0"');
  assert(formatObjectiveSSR(repro, 4) === 'Underflow (> 0)', 'MATH-003 formatObjectiveSSR renders full underflow as "Underflow (> 0)"');
  assert(formatObjectiveSSR(mixedMag, 4) === '1 (partial underflow)', 'MATH-003 formatObjectiveSSR renders mixed underflow clearly');
  assert(formatObjectiveSSR(smallNormal, 4) === '1.00e-300', 'MATH-003 formatObjectiveSSR renders tiny representable SSR in scientific notation');
  assert(formatObjectiveSSR(overflowEv, 4) === 'Overflow (∞)', 'MATH-003 formatObjectiveSSR renders overflow distinctly');
  assert(
    formatObjectiveSSR({ sumSquaredResiduals: 9.1875, hasOverflow: false, objectiveUnderflow: false }, 4) === '9.1875',
    'MATH-003 formatObjectiveSSR preserves normal-range formatting'
  );
  assert(formatObjectiveSSR(null, 4) === '—', 'MATH-003 formatObjectiveSSR handles null safely');
}

// Group 25: MATH-003B Objective Underflow Status & Solver Messaging
console.log('\nTest Group 25: MATH-003B Objective Underflow Status & Solver Messaging');
{
  // A. Exact total objective underflow reproduction
  const A1 = [[1, 0], [0, 1], [1, 1]];
  const b1 = [1e-200, 1e-200, 2e-200 + 1e-215];
  const totalRes = solveLinearLeastSquares(A1, b1);
  const totalStatus = getStep9StatusText({
    valid: true,
    effectiveSatCount: 4,
    subtractionEstimate: null,
    leastSquares: totalRes
  });

  assert(totalRes.status === 'solved', 'MATH-003B total underflow status is solved');
  assert(totalRes.isConsistent === true, 'MATH-003B total underflow keeps isConsistent=true');
  assert(totalRes.objectiveUnderflow === true, 'MATH-003B total underflow sets objectiveUnderflow=true');
  assert(totalRes.hasOverflow === false, 'MATH-003B total underflow keeps hasOverflow=false');
  assert(totalRes.sumSquaredResiduals === 0, 'MATH-003B total underflow SSR is 0');
  assert(totalRes.residuals.some((r) => r !== 0), 'MATH-003B total underflow residual vector is nonzero');
  assert(
    !/\bzero residuals\b/i.test(totalRes.message) && /underflow/i.test(totalRes.message),
    'MATH-003B total underflow solver message reports underflow and does not claim zero residuals'
  );
  assert(
    !totalStatus.includes('(r = 0)') && /underflow/i.test(totalStatus),
    'MATH-003B total underflow status pill reports underflow and never displays "(r = 0)"'
  );

  // B. Exact partial objective underflow reproduction
  const A2 = [[1, 0], [0, 1], [1, 0], [0, 1]];
  const b2 = [1, 0, 1 + 1e-12, 1e-165];
  const partialRes = solveLinearLeastSquares(A2, b2);
  const partialStatus = getStep9StatusText({
    valid: true,
    effectiveSatCount: 5,
    subtractionEstimate: null,
    leastSquares: partialRes
  });

  assert(partialRes.status === 'solved', 'MATH-003B partial underflow status is solved');
  assert(partialRes.isConsistent === true, 'MATH-003B partial underflow keeps isConsistent=true');
  assert(partialRes.objectiveUnderflow === true, 'MATH-003B partial underflow sets objectiveUnderflow=true');
  assert(partialRes.hasOverflow === false, 'MATH-003B partial underflow keeps hasOverflow=false');
  assert(partialRes.sumSquaredResiduals > 0, 'MATH-003B partial underflow SSR remains nonzero');
  assertClose(
    partialRes.sumSquaredResiduals,
    5.000890031416109e-25,
    'MATH-003B partial underflow SSR matches analytical value',
    1e-35
  );
  assert(partialRes.squaredUnderflowCount === 2, 'MATH-003B partial underflow counts 2 underflowed squared terms');
  assert(partialRes.residuals.some((r) => r !== 0), 'MATH-003B partial underflow residual vector is nonzero');
  assert(
    !/\bzero residuals\b/i.test(partialRes.message) && /underflow/i.test(partialRes.message) && partialRes.message.includes('5.00e-25'),
    'MATH-003B partial underflow solver message preserves SSR, notes underflow, and never claims zero residuals'
  );
  assert(
    !partialStatus.includes('(r = 0)') && partialStatus.includes('5.00e-25') && /partial underflow/i.test(partialStatus),
    'MATH-003B partial underflow status pill preserves SSR, notes partial underflow, and never displays "(r = 0)"'
  );

  // C. Genuine zero residual retains exact-zero wording
  const zeroRes = solveLinearLeastSquares([[1, 0], [0, 1], [1, 1]], [1, 1, 2]);
  const zeroStatus = getStep9StatusText({
    valid: true,
    effectiveSatCount: 4,
    subtractionEstimate: null,
    leastSquares: zeroRes
  });
  assert(zeroRes.isConsistent === true && zeroRes.objectiveUnderflow === false && zeroRes.sumSquaredResiduals === 0, 'MATH-003B genuine zero has no underflow');
  assert(zeroRes.message === 'Overdetermined but consistent system: all equations intersect at one point with zero residuals.', 'MATH-003B genuine zero preserves solver message');
  assert(zeroStatus === 'Overdetermined & Consistent (r = 0)', 'MATH-003B genuine zero preserves "(r = 0)" status pill');

  // D. Ordinary non-underflow inconsistent system & overflow remain unchanged
  const ordRes = solveLinearLeastSquares([[12, 0], [0, 16], [12, 16]], [36, 58.75, 100]);
  const ordStatus = getStep9StatusText({
    valid: true,
    effectiveSatCount: 4,
    subtractionEstimate: null,
    leastSquares: ordRes
  });
  assert(ordStatus === 'Overdetermined & Inconsistent — Least Squares', 'MATH-003B ordinary inconsistent status pill preserved');
  assert(ordRes.message === 'Overdetermined and inconsistent system: least-squares minimizes ||AX − b||₂² = 9.1875 via Householder QR.', 'MATH-003B ordinary inconsistent solver message preserved');

  const ovfRes = solveLinearLeastSquares([[1, 0], [0, 1], [1, 1]], [1e200, 1e200, 1e200]);
  const ovfStatus = getStep9StatusText({
    valid: true,
    effectiveSatCount: 4,
    subtractionEstimate: null,
    leastSquares: ovfRes
  });
  assert(ovfRes.hasOverflow === true && ovfRes.objectiveUnderflow === false, 'MATH-003B overflow stays distinct from underflow');
  assert(ovfStatus === 'Numerical overflow', 'MATH-003B overflow status pill preserved');
}

console.log('\n==========================================================');
console.log(`Results: ${passed} / ${passed + failed} tests passed (${failed} failed)`);
console.log('==========================================================\n');

if (failed > 0) {
  process.exit(1);
}
console.log('ALL GPSLENS STEP 9 (PDF 9.1–9.6, 9.8–9.10) LINEAR LEAST-SQUARES TESTS PASSED!');
