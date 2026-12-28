import React, { useState, useMemo } from 'react';
import Earth3DViewport from '../components/Earth3DViewport.jsx';
import GPSLessonLayout from '../components/GPSLessonLayout.jsx';
import { MathView } from '../../shared/ui/MathView.jsx';
import {
  POSITIONING_3D_DEFAULTS,
  computeSatelliteDistances3D,
  formatSphereEquation,
  solve3DPositioning
} from '../math/index.js';

const cloneSats = (list) => list.map((s) => ({ ...s }));

const OUTCOME_ROWS = [
  { count: 1, label: 'One', outcome: 'Surface of a sphere' },
  { count: 2, label: 'Two', outcome: 'Intersection circle, generally' },
  { count: 3, label: 'Three', outcome: 'Up to two points, generally' },
  { count: 4, label: 'Four', outcome: 'Unique position for suitable geometry' }
];

export default function Step7Positioning3D({ level }) {
  const [satelliteCount, setSatelliteCount] = useState(1);
  const [satellites, setSatellites] = useState(() =>
    cloneSats(POSITIONING_3D_DEFAULTS.satellites)
  );
  const [receiver] = useState(() => ({ ...POSITIONING_3D_DEFAULTS.receiver }));
  const [showSpheres, setShowSpheres] = useState(true);
  const [yawDeg, setYawDeg] = useState(35);
  const [pitchDeg, setPitchDeg] = useState(22);

  const activeSatellites = useMemo(
    () => satellites.slice(0, satelliteCount),
    [satellites, satelliteCount]
  );

  const activeDistances = useMemo(
    () => computeSatelliteDistances3D(activeSatellites, receiver),
    [activeSatellites, receiver]
  );

  const solution = useMemo(
    () => solve3DPositioning(activeSatellites, activeDistances),
    [activeSatellites, activeDistances]
  );

  const sphereEquations = useMemo(
    () => activeSatellites.map((sat, idx) => formatSphereEquation(sat, activeDistances[idx])),
    [activeSatellites, activeDistances]
  );

  const handleUpdateSat = (index, axis, value) => {
    setSatellites((prev) => prev.map((s, i) => (i === index ? { ...s, [axis]: value } : s)));
  };

  const handleReset = () => {
    setSatelliteCount(1);
    setSatellites(cloneSats(POSITIONING_3D_DEFAULTS.satellites));
    setShowSpheres(true);
    setYawDeg(35);
    setPitchDeg(22);
  };

  const fmt = (n) => {
    const v = Number(n.toFixed(2));
    return Object.is(v, -0) ? 0 : v;
  };

  const statusExplanation = useMemo(() => {
    if (satelliteCount === 1) {
      return 'One satellite defines a sphere of radius d₁. Any point on its surface is equally valid (infinitely many possible positions).';
    }
    if (satelliteCount === 2) {
      if (solution.status === 'circle') {
        return `Two intersecting spheres generally meet along a 3D circle (radius ≈ ${fmt(solution.intersectionCircle.radius)} units) — still infinitely many positions.`;
      }
      return `Two-satellite geometry result: ${solution.possiblePositionsLabel}.`;
    }
    if (satelliteCount === 3) {
      if (solution.status === 'two-points') {
        const [p1, p2] = solution.candidatePoints;
        return `Three spheres generally intersect at up to two points: (${fmt(p1.x)}, ${fmt(p1.y)}, ${fmt(p1.z)}) and (${fmt(p2.x)}, ${fmt(p2.y)}, ${fmt(p2.z)}).`;
      }
      return `Three-satellite geometry result: ${solution.possiblePositionsLabel}.`;
    }
    if (solution.status === 'unique' && solution.commonSolution) {
      const p = solution.commonSolution;
      return `Four satellites with non-coplanar (suitable) geometry eliminate the remaining ambiguity and uniquely locate the receiver at (${fmt(p.x)}, ${fmt(p.y)}, ${fmt(p.z)}).`;
    }
    return `Four satellites do not yield a unique solution here: ${solution.possiblePositionsLabel}.`;
  }, [satelliteCount, solution]);

  const visualization = (
    <div>
      <div className="gps-card-header-row">
        <div>
          <h2 className="gps-card-title">3D Earth &amp; Sphere Intersection Model</h2>
          <p className="gps-card-subtitle">
            Drag anywhere on the 3D viewport to rotate Earth and inspect sphere intersections.
          </p>
        </div>
        <span className="gps-pill-value">
          {satelliteCount} {satelliteCount === 1 ? 'Satellite' : 'Satellites'}
        </span>
      </div>

      {/* Satellite Count Stepper (1 -> 2 -> 3 -> 4) */}
      <div
        className="gps-unit-tabs"
        style={{ marginBottom: '0.75rem' }}
        role="group"
        aria-label="Active 3D satellite count"
      >
        {[1, 2, 3, 4].map((count) => (
          <button
            key={count}
            type="button"
            className={`gps-unit-pill ${satelliteCount === count ? 'active' : ''}`}
            aria-pressed={satelliteCount === count}
            onClick={() => setSatelliteCount(count)}
          >
            {count} {count === 1 ? 'Satellite' : 'Satellites'}
          </button>
        ))}
        <button
          type="button"
          className={`gps-unit-pill ${showSpheres ? 'active' : ''}`}
          aria-pressed={showSpheres}
          onClick={() => setShowSpheres((prev) => !prev)}
        >
          {showSpheres ? 'Spheres: On' : 'Spheres: Off'}
        </button>
      </div>

      <Earth3DViewport
        earthRadius={POSITIONING_3D_DEFAULTS.earthRadius}
        satellites={activeSatellites}
        distances={activeDistances}
        receiver={receiver}
        intersectionCircle={solution.intersectionCircle}
        candidatePoints={solution.candidatePoints}
        commonSolution={solution.commonSolution}
        showSpheres={showSpheres}
        yawDeg={yawDeg}
        pitchDeg={pitchDeg}
        onRotate={(nextYaw, nextPitch) => {
          setYawDeg(nextYaw);
          setPitchDeg(nextPitch);
        }}
        ariaLabel="Rotatable 3D Earth model showing orbital satellites, range spheres, and 3D intersections"
      />

      <div className="gps-legend-row" aria-label="3D positioning legend">
        <span className="gps-legend-item">
          <span className="gps-legend-dot gps-legend-dot-sat" />
          <span>Satellites (S1–S{satelliteCount})</span>
        </span>
        <span className="gps-legend-item">
          <span className="gps-legend-dot gps-legend-dot-cand" />
          <span>Candidate Intersections</span>
        </span>
        <span className="gps-legend-item">
          <span className="gps-legend-dot gps-legend-dot-rec" />
          <span>Receiver P / Unique Solution</span>
        </span>
      </div>
    </div>
  );

  const controls = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.65rem' }}>
        3D View Rotation &amp; Satellite Controls
      </h3>

      <div className="gps-control-group" style={{ marginBottom: '0.75rem' }}>
        <div className="gps-control-group-label">
          3D Camera View • Yaw {yawDeg}° • Pitch {pitchDeg}°
        </div>
        <div className="gps-slider-grid">
          <label className="gps-slider-item">
            <span>
              Yaw (azimuth): <strong>{yawDeg}°</strong>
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
              Pitch (tilt): <strong>{pitchDeg}°</strong>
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
              {sat.label} = ({fmt(sat.x)}, {fmt(sat.y)}, {fmt(sat.z)}) • d<sub>{idx + 1}</sub> ={' '}
              {fmt(activeDistances[idx])} units
            </div>
            <div className="gps-slider-grid">
              <label className="gps-slider-item">
                <span>
                  x<sub>{idx + 1}</sub>: <strong>{fmt(sat.x)}</strong>
                </span>
                <input
                  type="range"
                  min={-10}
                  max={12}
                  step={0.5}
                  value={sat.x}
                  onChange={(e) => handleUpdateSat(idx, 'x', Number(e.target.value))}
                />
              </label>
              <label className="gps-slider-item">
                <span>
                  y<sub>{idx + 1}</sub>: <strong>{fmt(sat.y)}</strong>
                </span>
                <input
                  type="range"
                  min={-10}
                  max={12}
                  step={0.5}
                  value={sat.y}
                  onChange={(e) => handleUpdateSat(idx, 'y', Number(e.target.value))}
                />
              </label>
              <label className="gps-slider-item">
                <span>
                  z<sub>{idx + 1}</sub>: <strong>{fmt(sat.z)}</strong>
                </span>
                <input
                  type="range"
                  min={-10}
                  max={12}
                  step={0.5}
                  value={sat.z}
                  onChange={(e) => handleUpdateSat(idx, 'z', Number(e.target.value))}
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
        3D Distance &amp; Sphere Equations
      </h3>
      <div className="gps-math-stack">
        <div className="gps-math-box">
          <MathView
            math={`\\mathbf{r} = \\begin{bmatrix} x \\\\ y \\\\ z \\end{bmatrix}, \\quad d_i = \\sqrt{(x - x_i)^2 + (y - y_i)^2 + (z - z_i)^2}`}
            displayMode
          />
        </div>
        {sphereEquations.map((eq, idx) => (
          <div key={`sph-eq-${idx}`} className="gps-math-box">
            <MathView math={eq.latex} displayMode />
          </div>
        ))}
      </div>
    </div>
  );

  const results = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.6rem' }}>
        Possible Positions (Synchronized Clocks)
      </h3>
      <p className="gps-body-text" style={{ marginBottom: '0.75rem' }}>
        <strong>{statusExplanation}</strong>{' '}
        <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
          (Classifications use a relative numerical solver tolerance of 10⁻⁶ scaled to local geometry.)
        </span>
      </p>

      <div className="gps-metrics-grid" style={{ marginBottom: '0.75rem' }}>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Active Satellites</span>
          <span className="gps-metric-val">{satelliteCount} of 4</span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Geometric Outcome</span>
          <span className="gps-metric-val">{solution.possiblePositionsLabel}</span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Candidate Points</span>
          <span className="gps-metric-val">
            {solution.candidatePoints.length > 0
              ? solution.candidatePoints
                  .map((p) => `(${fmt(p.x)}, ${fmt(p.y)}, ${fmt(p.z)})`)
                  .join('; ')
              : solution.status === 'circle'
                ? '∞ (3D Circle)'
                : solution.status === 'sphere'
                  ? '∞ (Sphere)'
                  : 'None'}
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Unique 3D Solution</span>
          <span className="gps-metric-val">
            {solution.commonSolution
              ? `(${fmt(solution.commonSolution.x)}, ${fmt(solution.commonSolution.y)}, ${fmt(solution.commonSolution.z)})`
              : 'Not Unique'}
          </span>
        </div>
      </div>

      <div className="gps-math-stack">
        {OUTCOME_ROWS.map((row) => (
          <div
            key={row.count}
            className="gps-metric-tile"
            style={{
              borderColor:
                satelliteCount === row.count ? 'var(--accent-primary)' : 'var(--border-color)'
            }}
          >
            <span className="gps-metric-label">{row.label} satellite{row.count > 1 ? 's' : ''}</span>
            <span className="gps-metric-val">{row.outcome}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <GPSLessonLayout
      stepCode="GPS 06 • Step 6 (PDF Step 7)"
      title="Extend Positioning from 2D to 3D"
      learningObjective="Extend 2D circles to 3D spheres around Earth using 3D position vectors r = [x, y, z]ᵀ and observe how 1, 2, 3, and 4 synchronized satellites narrow down possible receiver locations."
      basicExplanation="In three-dimensional space around Earth, each ideal distance measurement defines a sphere instead of a circle. One satellite leaves an entire sphere surface, two spheres intersect in a circle, three spheres generally leave up to two points, and four satellites with suitable non-coplanar geometry determine a unique 3D position (assuming synchronized clocks)."
      advancedExplanation="With receiver vector r = [x, y, z]ᵀ and satellite S_i = [x_i, y_i, z_i]ᵀ, each range d_i = ‖r − S_i‖₂ constrains r to a sphere in ℝ³. Intersecting two spheres yields a planar circle, a third sphere cuts that circle in at most two points, and a fourth non-coplanar satellite resolves the binary sign ambiguity when geometry is suitable (assuming synchronized clocks; clock bias δt is omitted here)."
      visualization={visualization}
      controls={controls}
      equations={equations}
      results={results}
      keyObservation="With synchronized clocks, possible positions shrink from a sphere surface (1 satellite), to an intersection circle (2), to up to two points (3), and to a unique 3D point for suitable four-satellite geometry."
      conclusion="Moving from 2D to 3D replaces circles with spheres and generally requires four suitably arranged satellites—though degenerate (coplanar) arrangements can still leave ambiguity."
      questions={[
        {
          question: 'Why does each distance measurement define a sphere in 3D instead of a circle?',
          hint: 'In ℝ³, the set of all points at constant Euclidean distance dᵢ = √((x − xᵢ)² + (y − yᵢ)² + (z − zᵢ)²) from Sᵢ forms a sphere centered at Sᵢ.'
        },
        {
          question: 'Why do three satellites still generally leave up to two possible 3D positions?',
          hint: 'The first two spheres intersect in a 3D circle, and a third sphere generally cuts that circle at two symmetric points—requiring a fourth non-coplanar satellite to choose between them.'
        }
      ]}
      onReset={handleReset}
      controlledLevel={level}
    />
  );
}
