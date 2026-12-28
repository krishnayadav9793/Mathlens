import React, { useState, useMemo } from 'react';
import Earth3DViewport from '../components/Earth3DViewport.jsx';
import GPSLessonLayout from '../components/GPSLessonLayout.jsx';
import { MathView } from '../../shared/ui/MathView.jsx';
import {
  CLOCK_BIAS_DEFAULTS,
  SPEED_OF_LIGHT_MPS,
  clockBiasDistanceMeters,
  computePseudoranges,
  solvePseudorangeSystem
} from '../math/index.js';

const cloneSats = (list) => list.map((s) => ({ ...s }));
const VISUAL_SCALE = 1000; // 1 visual unit = 1,000 m (1 km)

export default function Step8ClockBias({ level }) {
  const [satelliteCount, setSatelliteCount] = useState(4);
  const [clockBiasUs, setClockBiasUs] = useState(CLOCK_BIAS_DEFAULTS.clockBiasUs);
  const [satellites, setSatellites] = useState(() =>
    cloneSats(CLOCK_BIAS_DEFAULTS.satellites)
  );
  const [trueReceiver] = useState(() => ({ ...CLOCK_BIAS_DEFAULTS.receiver }));
  const [yawDeg, setYawDeg] = useState(35);
  const [pitchDeg, setPitchDeg] = useState(22);

  const activeSatellites = useMemo(
    () => satellites.slice(0, satelliteCount),
    [satellites, satelliteCount]
  );

  const rangeTable = useMemo(() => {
    try {
      return computePseudoranges(activeSatellites, trueReceiver, clockBiasUs);
    } catch {
      return [];
    }
  }, [activeSatellites, trueReceiver, clockBiasUs]);

  const pseudoranges = useMemo(
    () => rangeTable.map((row) => row.pseudorangeMeters),
    [rangeTable]
  );

  const solverResult = useMemo(() => {
    if (pseudoranges.length !== activeSatellites.length) {
      return {
        solution: {
          satelliteCount: activeSatellites.length,
          status: 'invalid',
          possiblePositionsLabel: 'Invalid numerical configuration',
          estimatedReceiver: null,
          estimatedBiasMeters: null,
          estimatedBiasUs: null,
          candidateSolutions: [],
          residuals: [],
          maxResidual: null
        },
        error: 'Invalid satellite coordinates or clock-bias input.'
      };
    }
    try {
      return { solution: solvePseudorangeSystem(activeSatellites, pseudoranges), error: null };
    } catch (err) {
      return {
        solution: {
          satelliteCount: activeSatellites.length,
          status: 'invalid',
          possiblePositionsLabel: 'Invalid solver configuration',
          estimatedReceiver: null,
          estimatedBiasMeters: null,
          estimatedBiasUs: null,
          candidateSolutions: [],
          residuals: [],
          maxResidual: null
        },
        error: err instanceof Error ? err.message : 'Invalid solver configuration'
      };
    }
  }, [activeSatellites, pseudoranges]);

  const { solution, error: solverError } = solverResult;

  const biasMeters = useMemo(() => clockBiasDistanceMeters(clockBiasUs), [clockBiasUs]);

  // Scale metre coordinates down by 1000 to reuse Earth3DViewport cleanly
  const visualSatellites = useMemo(
    () =>
      activeSatellites.map((s) => ({
        ...s,
        x: s.x / VISUAL_SCALE,
        y: s.y / VISUAL_SCALE,
        z: s.z / VISUAL_SCALE
      })),
    [activeSatellites]
  );

  const visualDistances = useMemo(
    () => pseudoranges.map((rho) => Math.max(0, rho / VISUAL_SCALE)),
    [pseudoranges]
  );

  const visualReceiver = useMemo(
    () => ({
      ...trueReceiver,
      x: trueReceiver.x / VISUAL_SCALE,
      y: trueReceiver.y / VISUAL_SCALE,
      z: trueReceiver.z / VISUAL_SCALE
    }),
    [trueReceiver]
  );

  const visualSolution = useMemo(() => {
    if (!solution.estimatedReceiver) return null;
    return {
      x: solution.estimatedReceiver.x / VISUAL_SCALE,
      y: solution.estimatedReceiver.y / VISUAL_SCALE,
      z: solution.estimatedReceiver.z / VISUAL_SCALE
    };
  }, [solution.estimatedReceiver]);

  const handleUpdateSatKm = (index, axis, kmVal) => {
    setSatellites((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [axis]: kmVal * VISUAL_SCALE } : s))
    );
  };

  const handleReset = () => {
    setSatelliteCount(4);
    setClockBiasUs(CLOCK_BIAS_DEFAULTS.clockBiasUs);
    setSatellites(cloneSats(CLOCK_BIAS_DEFAULTS.satellites));
    setYawDeg(35);
    setPitchDeg(22);
  };

  const fmt = (n, digits = 2) => {
    const v = Number(n.toFixed(digits));
    return Object.is(v, -0) ? 0 : v;
  };

  const statusExplanation = useMemo(() => {
    if (solverError) {
      return `Invalid configuration: ${solverError}`;
    }
    if (solution.status === 'underdetermined') {
      return `With ${satelliteCount} satellites and 4 unknowns X = [x, y, z, cδt]ᵀ, the system is underdetermined—receiver position and clock bias cannot be uniquely separated.`;
    }
    if (solution.status === 'ambiguous' && solution.candidateSolutions?.length >= 2) {
      const branchSummary = solution.candidateSolutions
        .map(
          (c, i) =>
            `#${i + 1}: (${fmt(c.estimatedReceiver.x, 1)}, ${fmt(c.estimatedReceiver.y, 1)}, ${fmt(c.estimatedReceiver.z, 1)}) m, δt̂ = ${fmt(c.estimatedBiasUs, 4)} μs`
        )
        .join(' | ');
      return `Ambiguous: ${solution.candidateSolutions.length} mathematically valid solution branches satisfy all four pseudoranges (${branchSummary}). Four satellites do not guarantee uniqueness here.`;
    }
    if (solution.status === 'inconsistent') {
      return `Inconsistent measurements: residuals exceed solver tolerance (max residual = ${solution.maxResidual?.toExponential(2)} m).`;
    }
    if (solution.status === 'non-convergent') {
      return 'Non-convergent: the iterative solver could not converge for this configuration.';
    }
    if (solution.status === 'unique' && solution.estimatedReceiver) {
      const est = solution.estimatedReceiver;
      return `Four well-positioned satellites solve all 4 unknowns simultaneously: P̂ = (${fmt(est.x, 1)}, ${fmt(est.y, 1)}, ${fmt(est.z, 1)}) m and δt̂ = ${fmt(solution.estimatedBiasUs, 4)} μs (cδt̂ = ${fmt(solution.estimatedBiasMeters, 2)} m).`;
    }
    return `Four satellites did not yield a unique solution here: ${solution.possiblePositionsLabel}.`;
  }, [satelliteCount, solution, solverError]);

  const visualization = (
    <div>
      <div className="gps-card-header-row">
        <div>
          <h2 className="gps-card-title">3D Pseudorange &amp; Clock-Bias Model</h2>
          <p className="gps-card-subtitle">
            Visual scale: 1 unit = 1,000 m (1 km). Drag the 3D scene to inspect satellite geometry.
          </p>
        </div>
        <span className="gps-pill-value">
          {satelliteCount} {satelliteCount === 1 ? 'Satellite' : 'Satellites'} • δt = {fmt(clockBiasUs, 2)} μs
        </span>
      </div>

      <div
        className="gps-unit-tabs"
        style={{ marginBottom: '0.75rem' }}
        role="group"
        aria-label="Active satellite count for clock bias estimation"
      >
        {[3, 4].map((count) => (
          <button
            key={count}
            type="button"
            className={`gps-unit-pill ${satelliteCount === count ? 'active' : ''}`}
            aria-pressed={satelliteCount === count}
            onClick={() => setSatelliteCount(count)}
          >
            {count} Satellites ({count === 3 ? 'Underdetermined' : '4 Unknowns'})
          </button>
        ))}
        <button
          type="button"
          className="gps-unit-pill"
          onClick={() =>
            setSatellites([
              { x: 3000, y: 4000, z: 6000, label: 'S1' },
              { x: 9000, y: 4000, z: 0, label: 'S2' },
              { x: 3000, y: 10000, z: 0, label: 'S3' },
              { x: 9000, y: 10000, z: -6000, label: 'S4' }
            ])
          }
        >
          Test Coplanar S4
        </button>
      </div>

      <Earth3DViewport
        earthRadius={CLOCK_BIAS_DEFAULTS.earthRadiusMeters / VISUAL_SCALE}
        satellites={visualSatellites}
        distances={visualDistances}
        receiver={visualReceiver}
        commonSolution={visualSolution}
        showSpheres={false}
        yawDeg={yawDeg}
        pitchDeg={pitchDeg}
        onRotate={(nextYaw, nextPitch) => {
          setYawDeg(nextYaw);
          setPitchDeg(nextPitch);
        }}
        ariaLabel="3D Earth model showing 3 or 4 satellites and receiver for clock-bias estimation"
      />
    </div>
  );

  const controls = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.65rem' }}>
        Clock Bias δt &amp; Satellite Controls
      </h3>

      <div className="gps-control-group" style={{ marginBottom: '0.75rem' }}>
        <div className="gps-control-group-label">
          Receiver Clock Bias δt • Offset cδt = {fmt(biasMeters, 2)} m
        </div>
        <label className="gps-slider-item">
          <span>
            Clock error δt: <strong>{fmt(clockBiasUs, 2)} μs</strong>
          </span>
          <input
            type="range"
            min={-5}
            max={5}
            step={0.25}
            value={clockBiasUs}
            onChange={(e) => setClockBiasUs(Number(e.target.value))}
          />
        </label>
        <div className="gps-unit-tabs" style={{ marginTop: '0.5rem' }}>
          {[-2, 0, 1, 3].map((presetUs) => (
            <button
              key={presetUs}
              type="button"
              className={`gps-unit-pill ${clockBiasUs === presetUs ? 'active' : ''}`}
              onClick={() => setClockBiasUs(presetUs)}
            >
              δt = {presetUs} μs
            </button>
          ))}
        </div>
      </div>

      <div className="gps-control-group" style={{ marginBottom: '0.75rem' }}>
        <div className="gps-control-group-label">
          3D Camera View • Yaw {yawDeg}° • Pitch {pitchDeg}°
        </div>
        <div className="gps-slider-grid">
          <label className="gps-slider-item">
            <span>
              Yaw: <strong>{yawDeg}°</strong>
            </span>
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={yawDeg}
              onChange={(e) => setYawDeg(Number(e.target.value))}
            />
          </label>
          <label className="gps-slider-item">
            <span>
              Pitch: <strong>{pitchDeg}°</strong>
            </span>
            <input
              type="range"
              min={-85}
              max={85}
              step={1}
              value={pitchDeg}
              onChange={(e) => setPitchDeg(Number(e.target.value))}
            />
          </label>
        </div>
      </div>

      <div className="gps-slider-stack">
        {activeSatellites.map((sat, idx) => (
          <div key={sat.label} className="gps-control-group">
            <div className="gps-control-group-label">
              {sat.label} = ({fmt(sat.x, 0)}, {fmt(sat.y, 0)}, {fmt(sat.z, 0)}) m • ρ<sub>{idx + 1}</sub> ={' '}
              {fmt(rangeTable[idx].pseudorangeMeters, 2)} m
            </div>
            <div className="gps-slider-grid">
              <label className="gps-slider-item">
                <span>
                  x<sub>{idx + 1}</sub> (km): <strong>{fmt(sat.x / VISUAL_SCALE, 1)}</strong>
                </span>
                <input
                  type="range"
                  min={-10}
                  max={12}
                  step={0.5}
                  value={sat.x / VISUAL_SCALE}
                  onChange={(e) => handleUpdateSatKm(idx, 'x', Number(e.target.value))}
                />
              </label>
              <label className="gps-slider-item">
                <span>
                  z<sub>{idx + 1}</sub> (km): <strong>{fmt(sat.z / VISUAL_SCALE, 1)}</strong>
                </span>
                <input
                  type="range"
                  min={-10}
                  max={12}
                  step={0.5}
                  value={sat.z / VISUAL_SCALE}
                  onChange={(e) => handleUpdateSatKm(idx, 'z', Number(e.target.value))}
                />
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const equations = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.6rem' }}>
        Pseudorange &amp; Four-Unknown Model
      </h3>
      <div className="gps-math-stack">
        <div className="gps-math-box">
          <MathView
            math={`\\rho_i = \\sqrt{(x - x_i)^2 + (y - y_i)^2 + (z - z_i)^2} + c\\delta t`}
            displayMode
          />
        </div>
        <div className="gps-math-box">
          <MathView
            math={`X = \\begin{bmatrix} x \\\\ y \\\\ z \\\\ c\\delta t \\end{bmatrix}, \\quad c = ${SPEED_OF_LIGHT_MPS.toLocaleString()}\\text{ m/s}, \\quad c\\delta t = ${fmt(biasMeters, 2)}\\text{ m}`}
            displayMode
          />
        </div>
        {rangeTable.map((row) => (
          <div key={row.label} className="gps-math-box">
            <MathView
              math={`\\rho_{\\text{${row.label}}} = ${fmt(row.trueRangeMeters, 2)}\\text{ m} + (${fmt(row.biasOffsetMeters, 2)}\\text{ m}) = ${fmt(row.pseudorangeMeters, 2)}\\text{ m}`}
              displayMode
            />
          </div>
        ))}
      </div>
    </div>
  );

  const results = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.6rem' }}>
        Four-Unknown Estimation Results
      </h3>
      <p className="gps-body-text" style={{ marginBottom: '0.75rem' }}>
        <strong>{statusExplanation}</strong>
      </p>

      <div className="gps-metrics-grid" style={{ marginBottom: '0.75rem' }}>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Solver Status</span>
          <span className="gps-metric-val">{solution.possiblePositionsLabel}</span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">True Receiver P</span>
          <span className="gps-metric-val">
            ({fmt(trueReceiver.x, 1)}, {fmt(trueReceiver.y, 1)}, {fmt(trueReceiver.z, 1)}) m
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Estimated P̂</span>
          <span className="gps-metric-val">
            {solution.status === 'ambiguous'
              ? `Ambiguous (${solution.candidateSolutions?.length ?? 2} branches)`
              : solution.estimatedReceiver
                ? `(${fmt(solution.estimatedReceiver.x, 1)}, ${fmt(solution.estimatedReceiver.y, 1)}, ${fmt(solution.estimatedReceiver.z, 1)}) m`
                : 'Undetermined'}
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Estimated Clock Bias δt̂</span>
          <span className="gps-metric-val">
            {solution.status === 'ambiguous'
              ? 'Ambiguous (Not Unique)'
              : solution.estimatedBiasUs !== null
                ? `${fmt(solution.estimatedBiasUs, 4)} μs (${fmt(solution.estimatedBiasMeters, 2)} m)`
                : 'Undetermined'}
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Max Pseudorange Residual</span>
          <span className="gps-metric-val">
            {solution.maxResidual !== null ? `${solution.maxResidual.toExponential(2)} m` : 'N/A'}
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">1 μs Range Equivalent</span>
          <span className="gps-metric-val">299.79 m</span>
        </div>
      </div>
    </div>
  );

  return (
    <GPSLessonLayout
      stepCode="GPS 07 • Step 7 (PDF Step 8)"
      title="Why Does GPS Need at Least Four Satellites?"
      learningObjective="Understand why receiver clock bias δt adds a fourth unknown to X = [x, y, z, cδt]ᵀ, turning true ranges into pseudoranges ρᵢ and requiring at least four suitably positioned satellites."
      basicExplanation="Ordinary GPS receivers do not carry atomic clocks, so a receiver clock error δt shifts every measured distance by cδt (~299.79 m per microsecond). Because there are four unknowns (x, y, z, and cδt), three satellites are not enough—a fourth well-positioned satellite lets GPS solve for both your 3D location and your clock error."
      advancedExplanation="Modeling pseudoranges ρ_i = ‖r − S_i‖₂ + cδt introduces a 4-element state vector X = [x, y, z, cδt]ᵀ ∈ ℝ⁴. Three satellites form an underdetermined system (3 equations, 4 unknowns). Four satellites with non-degenerate Jacobian J allow iterative Gauss-Newton recovery of X, whereas coplanar or ill-conditioned satellite geometry still leaves the system singular or unreliable."
      visualization={visualization}
      controls={controls}
      equations={equations}
      results={results}
      keyObservation="A 1 μs receiver clock error introduces c × 10⁻⁶ = 299.792458 m of range error on every satellite. A fourth suitably positioned satellite resolves the four unknowns X = [x, y, z, cδt]ᵀ."
      conclusion="Real GPS receivers need at least four independent satellite measurements because clock bias δt is an unknown alongside x, y, and z—and suitable satellite geometry remains essential."
      questions={[
        {
          question: "Why is a receiver's clock error important?",
          hint: 'Because signals travel at the speed of light c ≈ 3 × 10⁸ m/s, even microsecond-level timing errors translate into hundreds of metres of range error.'
        },
        {
          question: 'How much range error does a 1-microsecond clock error introduce?',
          hint: 'c × 1 μs = 299,792,458 m/s × 10⁻⁶ s = 299.792458 m (~299.79 m).'
        },
        {
          question: 'Why are three measurements insufficient when there are four unknowns?',
          hint: 'With X = [x, y, z, cδt]ᵀ having 4 unknowns, 3 pseudorange equations form an underdetermined system with infinitely many solutions.'
        },
        {
          question: 'Why can four poorly positioned satellites still produce an unreliable solution?',
          hint: 'If the four satellites are coplanar or nearly collinear, the 4×4 Jacobian is singular or ill-conditioned, so small errors or geometry degeneracy prevent a unique solution.'
        },
        {
          question: 'What happens when the receiver clock bias is zero?',
          hint: 'When δt = 0, cδt = 0 m and every pseudorange ρᵢ equals the true geometric distance dᵢ, matching the synchronized-clock Website Step 6 (PDF Step 7) model.'
        }
      ]}
      onReset={handleReset}
      controlledLevel={level}
    />
  );
}
