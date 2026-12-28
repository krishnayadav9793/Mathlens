import React, { useState, useMemo } from 'react';
import TrilaterationPlane from '../components/TrilaterationPlane.jsx';
import GPSLessonLayout from '../components/GPSLessonLayout.jsx';
import { MathView } from '../../shared/ui/MathView.jsx';
import {
  GEOMETRY_PRESETS,
  formatCircleEquation,
  analyzeSatelliteGeometry
} from '../math/index.js';

const cloneSatellites = (list) => list.map((s) => ({ ...s }));

export default function Step6SatelliteGeometry({ level }) {
  const [activePreset, setActivePreset] = useState('non-collinear');
  const [satellites, setSatellites] = useState(() =>
    cloneSatellites(GEOMETRY_PRESETS.nonCollinear.satellites)
  );
  const [receiver] = useState(() => ({ ...GEOMETRY_PRESETS.nonCollinear.receiver }));
  const [measurementError, setMeasurementError] = useState(0);

  const analysis = useMemo(
    () => analyzeSatelliteGeometry(satellites, receiver, measurementError),
    [satellites, receiver, measurementError]
  );

  const fmt = (n, digits = 2) => {
    const val = Number(n.toFixed(digits));
    return Object.is(val, -0) ? 0 : val;
  };

  const equationsList = useMemo(
    () => satellites.map((sat, idx) => formatCircleEquation(sat, analysis.distances[idx])),
    [satellites, analysis.distances]
  );

  const handleSelectPreset = (presetKey) => {
    const preset =
      presetKey === 'non-collinear'
        ? GEOMETRY_PRESETS.nonCollinear
        : presetKey === 'collinear'
          ? GEOMETRY_PRESETS.collinear
          : GEOMETRY_PRESETS.nearlyCollinear;
    setActivePreset(preset.id);
    setSatellites(cloneSatellites(preset.satellites));
    setMeasurementError(0);
  };

  const handleUpdateSatCoord = (index, axis, value) => {
    setActivePreset('custom');
    setSatellites((prev) => prev.map((s, i) => (i === index ? { ...s, [axis]: value } : s)));
  };

  const handleDragSatellite = (index, x, y) => {
    setActivePreset('custom');
    setSatellites((prev) => prev.map((s, i) => (i === index ? { ...s, x, y } : s)));
  };

  const handleChangeH = (hVal) => {
    setActivePreset('nearly-collinear');
    setSatellites([
      { x: 0, y: 0, label: 'S1' },
      { x: 6, y: 0, label: 'S2' },
      { x: 3, y: hVal, label: 'S3' }
    ]);
  };

  const handleReset = () => {
    setActivePreset('non-collinear');
    setSatellites(cloneSatellites(GEOMETRY_PRESETS.nonCollinear.satellites));
    setMeasurementError(0);
  };

  const isCase3Geometry =
    Math.abs(satellites[0].x - 0) < 1e-9 &&
    Math.abs(satellites[0].y - 0) < 1e-9 &&
    Math.abs(satellites[1].x - 6) < 1e-9 &&
    Math.abs(satellites[1].y - 0) < 1e-9 &&
    Math.abs(satellites[2].x - 3) < 1e-9;

  const hValue = satellites[2].y;
  const activeSys =
    measurementError === 0 ? analysis.linearSystem : analysis.errorAnalysis.noisyLinearSystem;

  const statusBadgeText =
    analysis.classification === 'collinear'
      ? 'Collinear (Singular)'
      : analysis.classification === 'nearly-collinear'
        ? 'Nearly Collinear (Sensitive)'
        : 'Non-Collinear (Rank 2)';

  const classificationExplanation = useMemo(() => {
    if (analysis.classification === 'collinear') {
      const candidates = analysis.circleSolution.candidatePoints;
      if (candidates.length === 2) {
        const [p1, p2] = candidates;
        return `det(A) = 0 and rank(A) = ${analysis.rank}. The rows of A are linearly dependent, so A⁻¹ does not exist. The linear system leaves y undetermined; substituting into the original circle equations gives two candidate positions: (${fmt(p1.x)}, ${fmt(p1.y)}) and (${fmt(p2.x)}, ${fmt(p2.y)}).`;
      }
      return `det(A) = 0 and rank(A) = ${analysis.rank}. The subtracted linear equations are linearly dependent, so A⁻¹ does not exist and the receiver cannot be uniquely determined.`;
    }
    if (analysis.classification === 'nearly-collinear') {
      return `det(A) = ${fmt(analysis.determinant, 4)} ≠ 0 and rank(A) = 2, so A⁻¹ exists. However, the condition number κ(A) ≈ ${fmt(analysis.conditionNumber, 2)} is large: small range errors are strongly amplified in X = A⁻¹b.`;
    }
    return `det(A) = ${fmt(analysis.determinant, 4)} ≠ 0 and rank(A) = 2. Both subtracted equations are linearly independent, A⁻¹ exists, and the receiver is uniquely determined at (${fmt(analysis.linearSystem.solution.x)}, ${fmt(analysis.linearSystem.solution.y)}).`;
  }, [analysis]);

  const visualization = (
    <div>
      <div className="gps-card-header-row">
        <div>
          <h2 className="gps-card-title">Satellite Geometry &amp; Stability Plane</h2>
          <p className="gps-card-subtitle">
            Keep receiver P = (3, 4) fixed and rearrange S1, S2, S3 or drag satellites on the grid.
          </p>
        </div>
        <span className="gps-pill-value">{statusBadgeText}</span>
      </div>

      {/* Case Presets */}
      <div className="gps-unit-tabs" style={{ marginBottom: '0.75rem' }} role="group" aria-label="Geometry case presets">
        <button
          type="button"
          className={`gps-unit-pill ${activePreset === 'non-collinear' ? 'active' : ''}`}
          aria-pressed={activePreset === 'non-collinear'}
          onClick={() => handleSelectPreset('non-collinear')}
        >
          Case 1: Non-Collinear
        </button>
        <button
          type="button"
          className={`gps-unit-pill ${activePreset === 'collinear' ? 'active' : ''}`}
          aria-pressed={activePreset === 'collinear'}
          onClick={() => handleSelectPreset('collinear')}
        >
          Case 2: Collinear
        </button>
        <button
          type="button"
          className={`gps-unit-pill ${activePreset === 'nearly-collinear' ? 'active' : ''}`}
          aria-pressed={activePreset === 'nearly-collinear'}
          onClick={() => handleSelectPreset('nearly-collinear')}
        >
          Case 3: Nearly Collinear (h)
        </button>
      </div>

      <TrilaterationPlane
        minCoord={-6}
        maxCoord={12}
        satellites={satellites}
        distances={analysis.distances}
        receiver={receiver}
        candidatePoints={analysis.circleSolution.candidatePoints}
        commonSolution={
          measurementError !== 0
            ? analysis.errorAnalysis.noisySolution
            : analysis.circleSolution.commonSolution
        }
        onDragSatellite={handleDragSatellite}
        onDragReceiver={null}
        ariaLabel="2D satellite geometry coordinate plane showing fixed receiver P and movable satellites S1, S2, S3"
      />

      <div className="gps-legend-row" aria-label="Geometry legend">
        <span className="gps-legend-item">
          <span className="gps-legend-dot gps-legend-dot-sat" />
          <span>Satellites (S1, S2, S3)</span>
        </span>
        <span className="gps-legend-item">
          <span className="gps-legend-dot gps-legend-dot-cand" />
          <span>Circle Intersections</span>
        </span>
        <span className="gps-legend-item">
          <span className="gps-legend-dot gps-legend-dot-rec" />
          <span>Fixed P / Calculated X</span>
        </span>
      </div>
    </div>
  );

  const controls = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.65rem' }}>
        Satellite Arrangement &amp; Error Controls
      </h3>

      {/* Case 3 h-slider */}
      <div className="gps-control-group" style={{ marginBottom: '0.75rem' }}>
        <div className="gps-control-group-label">
          Height Parameter h for S3 = (3, h) {isCase3Geometry ? `• det(A) = 24h = ${fmt(24 * hValue, 2)}` : ''}
        </div>
        <label className="gps-slider-item">
          <span>
            S3 height h: <strong>{fmt(hValue, 2)}</strong>
          </span>
          <input
            type="range"
            min={-4}
            max={8}
            step={0.05}
            value={hValue}
            onChange={(e) => handleChangeH(Number(e.target.value))}
          />
        </label>
      </div>

      {/* Controlled measurement error slider */}
      <div className="gps-control-group" style={{ marginBottom: '0.75rem' }}>
        <div className="gps-control-group-label">
          Controlled Measurement Error δd₃ on S3
        </div>
        <label className="gps-slider-item">
          <span>
            Range error δd₃: <strong>{fmt(measurementError, 2)} units</strong> (d₃ = {fmt(analysis.distances[2], 2)} → {fmt(analysis.errorAnalysis.noisyDistances[2], 2)})
          </span>
          <input
            type="range"
            min={-0.5}
            max={0.5}
            step={0.05}
            value={measurementError}
            onChange={(e) => setMeasurementError(Number(e.target.value))}
          />
        </label>
      </div>

      {/* Individual satellite coordinates */}
      <div className="gps-slider-stack">
        {satellites.map((sat, idx) => (
          <div key={sat.label} className="gps-control-group">
            <div className="gps-control-group-label">
              {sat.label} = ({fmt(sat.x)}, {fmt(sat.y)}) • d<sub>{idx + 1}</sub> ={' '}
              {fmt(analysis.distances[idx])} units
            </div>
            <div className="gps-slider-grid">
              <label className="gps-slider-item">
                <span>
                  x<sub>{idx + 1}</sub>: <strong>{fmt(sat.x)}</strong>
                </span>
                <input
                  type="range"
                  min={-4}
                  max={10}
                  step={0.05}
                  value={sat.x}
                  onChange={(e) => handleUpdateSatCoord(idx, 'x', Number(e.target.value))}
                />
              </label>
              <label className="gps-slider-item">
                <span>
                  y<sub>{idx + 1}</sub>: <strong>{fmt(sat.y)}</strong>
                </span>
                <input
                  type="range"
                  min={-4}
                  max={10}
                  step={0.05}
                  value={sat.y}
                  onChange={(e) => handleUpdateSatCoord(idx, 'y', Number(e.target.value))}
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
        Distance Equations &amp; Matrix System
      </h3>
      <div className="gps-math-stack">
        {equationsList.map((eq, idx) => (
          <div key={`geo-eq-${idx}`} className="gps-math-box">
            <MathView math={eq.latex} displayMode />
          </div>
        ))}

        <div className="gps-math-box">
          <span className="gps-section-kicker" style={{ display: 'block', marginBottom: '0.2rem' }}>
            Matrix Equation AX = b {measurementError !== 0 ? '(with δd₃ applied)' : ''}
          </span>
          <MathView math={activeSys.latex.matrixEquation} displayMode />
        </div>

        <div className="gps-math-box">
          <MathView
            math={`\\det(A) = ${fmt(analysis.determinant, 4)}, \\quad \\operatorname{rank}(A) = ${analysis.rank}`}
            displayMode
          />
        </div>

        {activeSys.isInvertible ? (
          <>
            <div className="gps-math-box">
              <MathView math={activeSys.latex.inverse} displayMode />
            </div>
            <div className="gps-math-box">
              <MathView math={activeSys.latex.solution} displayMode />
            </div>
          </>
        ) : (
          <div className="gps-math-box">
            <p className="gps-body-text" style={{ margin: 0 }}>
              <strong>Inverse A⁻¹ does not exist:</strong> det(A) = 0 and rank(A) = {analysis.rank}. The rows of A are linearly dependent, so X = A⁻¹b cannot be evaluated.
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const results = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.6rem' }}>
        Stability &amp; Rank Analysis
      </h3>
      <p className="gps-body-text" style={{ marginBottom: '0.75rem' }}>
        <strong>{classificationExplanation}</strong>
      </p>

      {measurementError !== 0 && analysis.isInvertible && analysis.errorAnalysis.positionError !== null && (
        <p className="gps-body-text" style={{ marginBottom: '0.75rem' }}>
          With δd₃ = {fmt(measurementError, 2)}, the calculated position shifts by{' '}
          <strong>{fmt(analysis.errorAnalysis.positionError, 3)} units</strong> (amplification:{' '}
          <strong>{fmt(analysis.errorAnalysis.amplificationRatio, 2)}×</strong>). With noisy measurements, X = A⁻¹b need not satisfy all circle equations exactly.
        </p>
      )}

      <div className="gps-metrics-grid">
        <div className="gps-metric-tile">
          <span className="gps-metric-label">det(A)</span>
          <span className="gps-metric-val">{fmt(analysis.determinant, 4)}</span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">rank(A)</span>
          <span className="gps-metric-val">{analysis.rank} of 2</span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Condition κ(A)</span>
          <span className="gps-metric-val">
            {Number.isFinite(analysis.conditionNumber) ? fmt(analysis.conditionNumber, 2) : '∞ (Singular)'}
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Calculated X</span>
          <span className="gps-metric-val">
            {activeSys.solution
              ? `(${fmt(activeSys.solution.x, 3)}, ${fmt(activeSys.solution.y, 3)})`
              : 'Undefined (Singular)'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <GPSLessonLayout
      stepCode="GPS 05 • Step 5 (PDF Step 6)"
      title="What Happens When Satellites Are Poorly Positioned?"
      learningObjective="Understand why unique, reliable GPS positioning depends not just on having three satellites, but on their geometric arrangement—measured through det(A), rank(A), linear dependence, matrix invertibility, and numerical sensitivity."
      basicExplanation="Even with three satellites, geometry matters. When satellites are well separated like (0,0), (6,0), and (0,8), det(A) ≠ 0 and rank = 2, so A⁻¹ exists and uniquely finds (3,4). When all three lie on a straight line like (0,0), (6,0), and (3,0), det(A) = 0 and rank = 1, so A⁻¹ does not exist and y = ±4 stays ambiguous. When satellites are nearly collinear at (3, h) with small h, A⁻¹ exists but tiny range errors cause huge position errors."
      advancedExplanation="Linearizing three range equations produces A X = b with A ∈ ℝ^{2×2}. Non-collinear satellites yield full rank(A) = 2 and well-conditioned inversion. Collinear satellites make rows linearly dependent (det(A) = 0, rank(A) = 1), eliminating uniqueness in the normal subspace. Near-collinear geometry keeps det(A) = 24h ≠ 0 for h ≠ 0, but drives κ(A) ∝ 1/|h| → ∞, amplifying range perturbations δd into large position errors δX = A⁻¹δb."
      visualization={visualization}
      controls={controls}
      equations={equations}
      results={results}
      keyObservation="Having three satellites is not enough: collinear satellites give det(A) = 0 and rank(A) = 1 (no inverse), while nearly collinear satellites give a large condition number κ(A) that amplifies small measurement errors."
      conclusion="GPS accuracy and reliability depend on both the number of satellites and their spatial geometry."
      questions={[
        {
          question: 'Why do three collinear satellites S1=(0,0), S2=(6,0), S3=(3,0) fail to determine a unique position?',
          hint: 'Row 1 of A is [12, 0] and Row 2 is [6, 0] = ½ Row 1. Since det(A) = 0 and rank = 1, x = 3 is fixed but y = ±4 remains ambiguous.'
        },
        {
          question: 'What happens as h decreases toward 0 in S3=(3, h) when a small range error δd₃ is introduced?',
          hint: 'Although A⁻¹ exists for h ≠ 0, det(A) = 24h shrinks and κ(A) grows, amplifying a small range error δd₃ into a much larger vertical position error.'
        }
      ]}
      onReset={handleReset}
      controlledLevel={level}
    />
  );
}
