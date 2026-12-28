import React, { useState, useMemo } from 'react';
import GPSLessonLayout from '../components/GPSLessonLayout.jsx';
import { MathView } from '../../shared/ui/MathView.jsx';
import {
  DEFAULT_LS_2D_SATELLITES,
  DEFAULT_LS_2D_RECEIVER,
  DEFAULT_LS_2D_PRESETS,
  DEFAULT_LS_SATELLITES,
  DEFAULT_LS_RECEIVER,
  DEFAULT_LS_BIAS_US,
  DEFAULT_LS_PRESETS,
  generateNoisyPseudoranges,
  solvePseudorangeLeastSquares,
  solve2DRangeLeastSquares,
  clockBiasDistanceMeters
} from '../math/index.js';

const SAT_COLORS = ['#3b82f6', '#f97316', '#a855f7', '#10b981', '#ec4899', '#eab308'];

const SVG_W = 480;
const SVG_H = 380;
const PAD = 38;
const WORLD_MIN = -4;
const WORLD_MAX = 12;
const toSvgX = (x) => PAD + ((x - WORLD_MIN) / (WORLD_MAX - WORLD_MIN)) * (SVG_W - 2 * PAD);
const toSvgY = (y) => SVG_H - PAD - ((y - WORLD_MIN) / (WORLD_MAX - WORLD_MIN)) * (SVG_H - 2 * PAD);
const toSvgR = (r) => (r / (WORLD_MAX - WORLD_MIN)) * (SVG_W - 2 * PAD);

function formatNum(v, digits = 2) {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  return v.toFixed(digits);
}

export default function Step9LeastSquares({ level }) {
  const isAdvanced = level === 'advanced';
  const [mode, setMode] = useState('2d'); // '2d' | '3d'

  // 2D educational circle-inconsistency state
  const [errors2D, setErrors2D] = useState([0.35, -0.25, 0.4, -0.2]);
  const [noiseScale2D, setNoiseScale2D] = useState(1);

  // 3D overdetermined pseudorange state
  const [errors3D, setErrors3D] = useState([12, -8, 15, -6, 9, -11]);
  const [noiseScale3D, setNoiseScale3D] = useState(1);
  const [clockBiasUs, setClockBiasUs] = useState(DEFAULT_LS_BIAS_US);

  const scaledErrors2D = useMemo(
    () => errors2D.map((e) => e * noiseScale2D),
    [errors2D, noiseScale2D]
  );

  const ideal2D = useMemo(
    () =>
      DEFAULT_LS_2D_SATELLITES.map((s) =>
        Math.hypot(DEFAULT_LS_2D_RECEIVER.x - s.x, DEFAULT_LS_2D_RECEIVER.y - s.y)
      ),
    []
  );

  const measured2D = useMemo(
    () => ideal2D.map((d, i) => Math.max(0.05, d + scaledErrors2D[i])),
    [ideal2D, scaledErrors2D]
  );

  const solution2D = useMemo(
    () => solve2DRangeLeastSquares(DEFAULT_LS_2D_SATELLITES, measured2D),
    [measured2D]
  );

  const scaledErrors3D = useMemo(
    () => errors3D.map((e) => e * noiseScale3D),
    [errors3D, noiseScale3D]
  );

  const generated3D = useMemo(
    () =>
      generateNoisyPseudoranges(
        DEFAULT_LS_SATELLITES,
        DEFAULT_LS_RECEIVER,
        clockBiasUs,
        scaledErrors3D
      ),
    [clockBiasUs, scaledErrors3D]
  );

  const solution3D = useMemo(
    () => solvePseudorangeLeastSquares(DEFAULT_LS_SATELLITES, generated3D.measured),
    [generated3D.measured]
  );

  const biasMetersTrue = useMemo(() => clockBiasDistanceMeters(clockBiasUs), [clockBiasUs]);

  const handleReset2D = () => {
    setErrors2D([0, 0, 0, 0]);
    setNoiseScale2D(1);
  };

  const handleReset3D = () => {
    setErrors3D([0, 0, 0, 0, 0, 0]);
    setNoiseScale3D(1);
    setClockBiasUs(DEFAULT_LS_BIAS_US);
  };

  const applyPreset2D = (preset) => {
    setErrors2D([...preset.errors]);
    setNoiseScale2D(1);
  };

  const applyPreset3D = (preset) => {
    setErrors3D([...preset.errorsMeters]);
    setNoiseScale3D(1);
  };

  const statusLabel3D =
    solution3D.status === 'converged'
      ? solution3D.isConsistent
        ? 'Consistent (Zero Residual)'
        : 'Inconsistent — Best-Fit Least Squares'
      : solution3D.status;

  return (
    <GPSLessonLayout
      stepCode="GPS 08 • Step 8 (PDF Step 9)"
      title="Measurement Errors & Least-Squares Approximation"
      learningObjective="When atmospheric delays, multipath reflections, and noise prevent exact intersection, solve the overdetermined system by minimizing the sum of squared residuals."
      basicExplanation="Real GPS pseudoranges include unmodelled errors εᵢ such as atmospheric delays, signal reflections (multipath), clock errors, and noise. With more than 4 satellites (overdetermined), the range spheres usually fail to intersect at one common point. Instead of requiring zero residual on every equation, least-squares approximation finds the receiver position r and clock bias b = c·δt (in metres, distinct from δt in seconds/μs) that minimize the total squared residual Σ eᵢ²."
      advancedExplanation="Linearize the residual vector eᵢ(r, b) = ‖r − sᵢ‖₂ + b − ρᵢ around the current estimate using the analytical m × 4 Jacobian J to form the linear least-squares subproblem min ‖J Δu + e‖₂². Compute Δu = J⁺(−e) numerically using Householder QR with rank and condition checks rather than explicitly forming and inverting JᵀJ. Reject estimates when rank < 4, Jacobian conditioning κ(J) is too large, or iterations fail to converge."
      keyObservation="Instead of requiring zero residual on every equation, least-squares approximation minimizes Σ eᵢ². However, a lower residual or SSR indicates closer internal fit to the noisy pseudoranges, not necessarily a more accurate receiver position."
      conclusion="Overdetermined GPS measurements affected by atmospheric delays, multipath, and noise are solved via nonlinear least squares using Householder QR, while rank, conditioning, and convergence diagnostics guard against unreliable estimates."
      onReset={mode === '2d' ? handleReset2D : handleReset3D}
      controlledLevel={level}
      visualization={
        <div className="gps-card" style={{ padding: '1rem' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '0.75rem'
            }}
          >
            <div className="gps-unit-tabs" role="tablist" aria-label="Least-squares view mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === '2d'}
                className={`gps-unit-pill ${mode === '2d' ? 'active' : ''}`}
                onClick={() => setMode('2d')}
              >
                2D Circles & Inconsistency
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === '3d'}
                className={`gps-unit-pill ${mode === '3d' ? 'active' : ''}`}
                onClick={() => setMode('3d')}
              >
                3D Pseudorange (6 Satellites)
              </button>
            </div>
            <span
              style={{
                fontSize: '0.75rem',
                padding: '0.2rem 0.55rem',
                borderRadius: '999px',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)'
              }}
            >
              Simulated errors (not live GPS)
            </span>
          </div>

          {mode === '2d' ? (
            <div>
              <svg
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                width="100%"
                style={{
                  maxHeight: '380px',
                  background: 'var(--bg-secondary, rgba(148,163,184,0.06))',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)'
                }}
                role="img"
                aria-label="2D satellite range circles showing ideal vs perturbed measurements and least-squares best-fit position"
              >
                {/* Grid lines */}
                {[-2, 0, 2, 4, 6, 8, 10].map((v) => (
                  <g key={v}>
                    <line
                      x1={toSvgX(v)}
                      y1={PAD}
                      x2={toSvgX(v)}
                      y2={SVG_H - PAD}
                      stroke="var(--border-subtle)"
                      strokeWidth="0.6"
                      opacity="0.55"
                    />
                    <line
                      x1={PAD}
                      y1={toSvgY(v)}
                      x2={SVG_W - PAD}
                      y2={toSvgY(v)}
                      stroke="var(--border-subtle)"
                      strokeWidth="0.6"
                      opacity="0.55"
                    />
                  </g>
                ))}

                {/* Ideal circles (dashed) */}
                {DEFAULT_LS_2D_SATELLITES.map((s, i) => (
                  <circle
                    key={`ideal-${s.label}`}
                    cx={toSvgX(s.x)}
                    cy={toSvgY(s.y)}
                    r={toSvgR(ideal2D[i])}
                    fill="none"
                    stroke={SAT_COLORS[i % SAT_COLORS.length]}
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    opacity="0.32"
                  />
                ))}

                {/* Perturbed measured circles (solid) */}
                {DEFAULT_LS_2D_SATELLITES.map((s, i) => (
                  <circle
                    key={`meas-${s.label}`}
                    cx={toSvgX(s.x)}
                    cy={toSvgY(s.y)}
                    r={toSvgR(measured2D[i])}
                    fill="none"
                    stroke={SAT_COLORS[i % SAT_COLORS.length]}
                    strokeWidth="1.9"
                    opacity="0.82"
                  />
                ))}

                {/* Residual segments from least-squares estimate to nearest point on each measured circle */}
                {solution2D.estimatedReceiver &&
                  DEFAULT_LS_2D_SATELLITES.map((s, i) => {
                    const est = solution2D.estimatedReceiver;
                    const dx = est.x - s.x;
                    const dy = est.y - s.y;
                    const d = Math.hypot(dx, dy) || 1;
                    const onCircleX = s.x + (dx / d) * measured2D[i];
                    const onCircleY = s.y + (dy / d) * measured2D[i];
                    return (
                      <line
                        key={`res-${s.label}`}
                        x1={toSvgX(est.x)}
                        y1={toSvgY(est.y)}
                        x2={toSvgX(onCircleX)}
                        y2={toSvgY(onCircleY)}
                        stroke="#ef4444"
                        strokeWidth="2.2"
                      />
                    );
                  })}

                {/* Satellites */}
                {DEFAULT_LS_2D_SATELLITES.map((s, i) => (
                  <g key={`sat-${s.label}`}>
                    <circle
                      cx={toSvgX(s.x)}
                      cy={toSvgY(s.y)}
                      r="5.5"
                      fill={SAT_COLORS[i % SAT_COLORS.length]}
                    />
                    <text
                      x={toSvgX(s.x) + 8}
                      y={toSvgY(s.y) - 6}
                      fontSize="11"
                      fontWeight="600"
                      fill="var(--text-primary)"
                    >
                      {s.label} ({s.x},{s.y})
                    </text>
                  </g>
                ))}

                {/* Reference / actual position */}
                <circle
                  cx={toSvgX(DEFAULT_LS_2D_RECEIVER.x)}
                  cy={toSvgY(DEFAULT_LS_2D_RECEIVER.y)}
                  r="6"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.2"
                />
                <text
                  x={toSvgX(DEFAULT_LS_2D_RECEIVER.x) + 9}
                  y={toSvgY(DEFAULT_LS_2D_RECEIVER.y) + 14}
                  fontSize="11"
                  fontWeight="600"
                  fill="#10b981"
                >
                  True ({DEFAULT_LS_2D_RECEIVER.x}, {DEFAULT_LS_2D_RECEIVER.y})
                </text>

                {/* Estimated least-squares position */}
                {solution2D.estimatedReceiver && (
                  <g>
                    <circle
                      cx={toSvgX(solution2D.estimatedReceiver.x)}
                      cy={toSvgY(solution2D.estimatedReceiver.y)}
                      r="5.2"
                      fill="#f59e0b"
                      stroke="#111827"
                      strokeWidth="1.2"
                    />
                    <text
                      x={toSvgX(solution2D.estimatedReceiver.x) + 9}
                      y={toSvgY(solution2D.estimatedReceiver.y) - 8}
                      fontSize="11"
                      fontWeight="700"
                      fill="#f59e0b"
                    >
                      LS Est ({formatNum(solution2D.estimatedReceiver.x)}, {formatNum(solution2D.estimatedReceiver.y)})
                    </text>
                  </g>
                )}
              </svg>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  marginTop: '0.6rem',
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)'
                }}
              >
                <span>Dashed: ideal range</span>
                <span>Solid: perturbed range</span>
                <span style={{ color: '#10b981' }}>○ True receiver</span>
                <span style={{ color: '#f59e0b' }}>● Least-squares estimate</span>
                <span style={{ color: '#ef4444' }}>— Residual eᵢ</span>
              </div>

              <div style={{ marginTop: '0.9rem', overflowX: 'auto' }}>
                <table style={{ width: '100%', fontSize: '0.8rem', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-subtle)', textAlign: 'right' }}>
                      <th style={{ textAlign: 'left', padding: '0.35rem' }}>Sat</th>
                      <th style={{ padding: '0.35rem' }}>Ideal dᵢ</th>
                      <th style={{ padding: '0.35rem' }}>Error εᵢ</th>
                      <th style={{ padding: '0.35rem' }}>Measured</th>
                      <th style={{ padding: '0.35rem' }}>Predicted</th>
                      <th style={{ padding: '0.35rem' }}>Residual eᵢ</th>
                      <th style={{ padding: '0.35rem' }}>eᵢ²</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DEFAULT_LS_2D_SATELLITES.map((s, i) => (
                      <tr key={s.label} style={{ borderBottom: '1px solid var(--border-subtle)', textAlign: 'right' }}>
                        <td style={{ textAlign: 'left', padding: '0.3rem', fontWeight: 600, color: SAT_COLORS[i] }}>
                          {s.label}
                        </td>
                        <td style={{ padding: '0.3rem' }}>{formatNum(ideal2D[i], 3)}</td>
                        <td style={{ padding: '0.3rem' }}>{formatNum(scaledErrors2D[i], 3)}</td>
                        <td style={{ padding: '0.3rem' }}>{formatNum(measured2D[i], 3)}</td>
                        <td style={{ padding: '0.3rem' }}>{formatNum(solution2D.predicted?.[i], 3)}</td>
                        <td style={{ padding: '0.3rem' }}>{formatNum(solution2D.residuals?.[i], 3)}</td>
                        <td style={{ padding: '0.3rem' }}>{formatNum(solution2D.squaredResiduals?.[i], 4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '0.6rem',
                  marginBottom: '0.85rem'
                }}
              >
                <div className="gps-stat-card">
                  <div className="gps-stat-label">Solver Status</div>
                  <div className="gps-stat-value" style={{ fontSize: '0.88rem' }}>{statusLabel3D}</div>
                </div>
                <div className="gps-stat-card">
                  <div className="gps-stat-label">Sum of Squared Residuals Σeᵢ²</div>
                  <div className="gps-stat-value">{formatNum(solution3D.sumSquaredResiduals, 2)} m²</div>
                </div>
                <div className="gps-stat-card">
                  <div className="gps-stat-label">RMS Residual</div>
                  <div className="gps-stat-value">{formatNum(solution3D.rmsResidual, 2)} m</div>
                </div>
                <div className="gps-stat-card">
                  <div className="gps-stat-label">Before → After Σeᵢ²</div>
                  <div className="gps-stat-value" style={{ fontSize: '0.82rem' }}>
                    {formatNum(solution3D.initialObjective, 0)} → {formatNum(solution3D.sumSquaredResiduals, 2)} m²
                  </div>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', fontSize: '0.78rem', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-subtle)', textAlign: 'right' }}>
                      <th style={{ textAlign: 'left', padding: '0.3rem' }}>Sat</th>
                      <th style={{ padding: '0.3rem' }}>Ideal ρᵢ (m)</th>
                      <th style={{ padding: '0.3rem' }}>Error εᵢ (m)</th>
                      <th style={{ padding: '0.3rem' }}>Measured ρᵢ (m)</th>
                      <th style={{ padding: '0.3rem' }}>Predicted ρ̂ᵢ (m)</th>
                      <th style={{ padding: '0.3rem' }}>Residual eᵢ (m)</th>
                      <th style={{ padding: '0.3rem' }}>eᵢ² (m²)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DEFAULT_LS_SATELLITES.map((s, i) => (
                      <tr key={s.label} style={{ borderBottom: '1px solid var(--border-subtle)', textAlign: 'right' }}>
                        <td style={{ textAlign: 'left', padding: '0.28rem', fontWeight: 600, color: SAT_COLORS[i] }}>
                          {s.label}
                        </td>
                        <td style={{ padding: '0.28rem' }}>{formatNum(generated3D.ideal[i], 2)}</td>
                        <td style={{ padding: '0.28rem' }}>{formatNum(scaledErrors3D[i], 2)}</td>
                        <td style={{ padding: '0.28rem' }}>{formatNum(generated3D.measured[i], 2)}</td>
                        <td style={{ padding: '0.28rem' }}>{formatNum(solution3D.predicted?.[i], 2)}</td>
                        <td style={{ padding: '0.28rem' }}>{formatNum(solution3D.residuals?.[i], 2)}</td>
                        <td style={{ padding: '0.28rem' }}>{formatNum(solution3D.squaredResiduals?.[i], 2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div
                style={{
                  marginTop: '0.85rem',
                  padding: '0.7rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.8rem'
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: '0.35rem' }}>
                  Reference vs. Estimated State (Clock Bias: metres vs. microseconds)
                </div>
                <div>
                  True: ({DEFAULT_LS_RECEIVER.x}, {DEFAULT_LS_RECEIVER.y}, {DEFAULT_LS_RECEIVER.z}) m ·
                  δt = {formatNum(clockBiasUs, 2)} μs (c·δt = {formatNum(biasMetersTrue, 2)} m)
                </div>
                {solution3D.estimatedReceiver ? (
                  <div>
                    LS Est: ({formatNum(solution3D.estimatedReceiver.x, 2)},{' '}
                    {formatNum(solution3D.estimatedReceiver.y, 2)},{' '}
                    {formatNum(solution3D.estimatedReceiver.z, 2)}) m · δt̂ ={' '}
                    {formatNum(solution3D.estimatedBiasUs, 4)} μs (c·δt̂ ={' '}
                    {formatNum(solution3D.estimatedBiasMeters, 2)} m)
                  </div>
                ) : (
                  <div style={{ color: '#ef4444' }}>{solution3D.message}</div>
                )}
                <div style={{ marginTop: '0.3rem', color: 'var(--text-secondary)' }}>
                  Iterations: {solution3D.iterations} · Rank: {solution3D.rank}/4 · κ(J) ≈{' '}
                  {Number.isFinite(solution3D.conditionEstimate)
                    ? solution3D.conditionEstimate.toFixed(2)
                    : '∞'}
                </div>
                <div style={{ marginTop: '0.3rem', color: 'var(--text-secondary)' }}>
                  Note: A lower residual or SSR (Σeᵢ²) indicates closer internal fit to the noisy
                  pseudoranges, not necessarily a more accurate receiver position.
                </div>
              </div>
            </div>
          )}
        </div>
      }
      controls={
        <div className="gps-card" style={{ padding: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>
              {mode === '2d' ? '2D Measurement Error Controls' : '3D Pseudorange Error Controls'}
            </h3>
            <button
              type="button"
              className="gps-unit-pill"
              onClick={mode === '2d' ? handleReset2D : handleReset3D}
            >
              Reset to Ideal
            </button>
          </div>

          <div className="gps-unit-tabs" style={{ marginBottom: '0.85rem' }}>
            {(mode === '2d' ? DEFAULT_LS_2D_PRESETS : DEFAULT_LS_PRESETS).map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="gps-unit-pill"
                onClick={() => (mode === '2d' ? applyPreset2D(preset) : applyPreset3D(preset))}
                title={preset.description}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {mode === '2d' ? (
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '0.75rem' }}>
                Noise Strength Multiplier: <strong>{noiseScale2D.toFixed(2)}×</strong>
                <input
                  type="range"
                  min="0"
                  max="2.5"
                  step="0.05"
                  value={noiseScale2D}
                  onChange={(e) => setNoiseScale2D(parseFloat(e.target.value))}
                  style={{ width: '100%' }}
                />
              </label>

              {DEFAULT_LS_2D_SATELLITES.map((s, i) => (
                <label key={s.label} style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.45rem' }}>
                  <span style={{ color: SAT_COLORS[i], fontWeight: 600 }}>{s.label}</span> error ε{i + 1}:{' '}
                  <strong>{formatNum(scaledErrors2D[i], 2)}</strong> units
                  <input
                    type="range"
                    min="-2"
                    max="2"
                    step="0.05"
                    value={errors2D[i]}
                    onChange={(e) => {
                      const next = [...errors2D];
                      next[i] = parseFloat(e.target.value);
                      setErrors2D(next);
                    }}
                    style={{ width: '100%' }}
                  />
                </label>
              ))}

              <div className="gps-stat-card" style={{ marginTop: '0.75rem' }}>
                <div className="gps-stat-label">2D Least-Squares Summary</div>
                <div style={{ fontSize: '0.82rem', marginTop: '0.2rem' }}>
                  Status: <strong>{solution2D.status}</strong> · Σeᵢ² ={' '}
                  <strong>{formatNum(solution2D.sumSquaredResiduals, 4)}</strong> · RMS ={' '}
                  <strong>{formatNum(solution2D.rmsResidual, 4)}</strong>
                </div>
                {solution2D.estimatedReceiver && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    Position error ||r̂ − r||₂ ={' '}
                    {formatNum(
                      Math.hypot(
                        solution2D.estimatedReceiver.x - DEFAULT_LS_2D_RECEIVER.x,
                        solution2D.estimatedReceiver.y - DEFAULT_LS_2D_RECEIVER.y
                      ),
                      3
                    )}{' '}
                    units
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '0.6rem' }}>
                Receiver Clock Bias δt: <strong>{clockBiasUs.toFixed(2)} μs</strong> (c·δt ={' '}
                {formatNum(biasMetersTrue, 1)} m)
                <input
                  type="range"
                  min="-5"
                  max="5"
                  step="0.1"
                  value={clockBiasUs}
                  onChange={(e) => setClockBiasUs(parseFloat(e.target.value))}
                  style={{ width: '100%' }}
                />
              </label>

              <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '0.65rem' }}>
                Noise Strength Multiplier: <strong>{noiseScale3D.toFixed(2)}×</strong>
                <input
                  type="range"
                  min="0"
                  max="2.5"
                  step="0.05"
                  value={noiseScale3D}
                  onChange={(e) => setNoiseScale3D(parseFloat(e.target.value))}
                  style={{ width: '100%' }}
                />
              </label>

              {DEFAULT_LS_SATELLITES.map((s, i) => (
                <label key={s.label} style={{ display: 'block', fontSize: '0.78rem', marginBottom: '0.35rem' }}>
                  <span style={{ color: SAT_COLORS[i], fontWeight: 600 }}>{s.label}</span> error ε{i + 1}:{' '}
                  <strong>{formatNum(scaledErrors3D[i], 1)} m</strong>
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    step="1"
                    value={errors3D[i]}
                    onChange={(e) => {
                      const next = [...errors3D];
                      next[i] = parseFloat(e.target.value);
                      setErrors3D(next);
                    }}
                    style={{ width: '100%' }}
                  />
                </label>
              ))}
            </div>
          )}
        </div>
      }
      mathContent={
        <div className="gps-card" style={{ padding: '1rem', fontSize: '0.88rem', lineHeight: 1.55 }}>
          <h3 style={{ marginTop: 0, fontSize: '0.96rem' }}>
            {isAdvanced ? 'Nonlinear Least Squares, Linearization & Pseudoinverse' : 'Why Least Squares Works'}
          </h3>
          <p>
            <strong>1. Measurement Model:</strong> Each measured pseudorange includes clock bias{' '}
            <code>b = c·δt</code> (metres) and unmodelled error <code>εᵢ</code> (atmospheric delay,
            multipath reflection, noise):
          </p>
          <MathView math="\rho_i = \|\mathbf{r} - \mathbf{s}_i\|_2 + b + \varepsilon_i" block />

          <p>
            <strong>2. Residual &amp; Least-Squares Objective:</strong> When errors make exact
            intersection impossible, we minimize the total squared residual:
          </p>
          <MathView
            math="e_i(\mathbf{r}, b) = \|\mathbf{r} - \mathbf{s}_i\|_2 + b - \rho_i, \qquad \min_{\mathbf{r}, b} \sum_{i=1}^{m} e_i(\mathbf{r}, b)^2"
            block
          />

          {isAdvanced ? (
            <>
              <p>
                <strong>3. First-Order Linearization:</strong> Around the current estimate, linearize
                the nonlinear residuals with Jacobian <code>J</code>:
              </p>
              <MathView math="J\,\Delta\mathbf{u} \approx -\mathbf{e}, \qquad \min_{\Delta\mathbf{u}} \|J\,\Delta\mathbf{u} + \mathbf{e}\|_2^2" block />
              <p>
                <strong>4. Pseudoinverse &amp; Normal Equations:</strong> When <code>J</code> has
                full column rank, the least-squares update is given by the Moore–Penrose
                pseudoinverse <code>J⁺</code>:
              </p>
              <MathView
                math="\Delta\mathbf{u} = J^{+}(-\mathbf{e}), \qquad J^T J\,\Delta\mathbf{u} = -J^T\mathbf{e}"
                block
              />
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: 0 }}>
                <strong>Numerical note:</strong> <code>J⁺</code> does not always exist as an ordinary
                inverse. This solver uses <strong>Householder QR factorization</strong> with rank and
                condition checks rather than explicitly forming and inverting <code>JᵀJ</code>. Poor
                satellite geometry (Step 5 / PDF Step 6) inflates <code>κ(J)</code> and amplifies errors.
              </p>
            </>
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', marginBottom: 0 }}>
              With more measurements than unknowns (an <em>overdetermined system</em>), each satellite
              pulls the estimate slightly toward its circle or sphere. Least squares finds the compromise
              point that minimizes the sum of squared residual lengths <code>Σeᵢ²</code>.
            </p>
          )}
        </div>
      }
    />
  );
}
