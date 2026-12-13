import React, { useState, useMemo } from 'react';
import TrilaterationPlane from '../components/TrilaterationPlane.jsx';
import GPSLessonLayout from '../components/GPSLessonLayout.jsx';
import { MathView } from '../../shared/ui/MathView.jsx';
import {
  TRILATERATION_DEFAULTS,
  formatCircleEquation,
  solveTrilateration,
  computeSatelliteDistances
} from '../math/index.js';

export default function Step4Trilateration({ level }) {
  const [satelliteCount, setSatelliteCount] = useState(1);
  const [satellites, setSatellites] = useState(() =>
    TRILATERATION_DEFAULTS.satellites.map((s) => ({ ...s }))
  );
  const [receiver, setReceiver] = useState(() => ({ ...TRILATERATION_DEFAULTS.receiver }));
  const [rangeMode, setRangeMode] = useState('receiver'); // 'receiver' | 'manual'
  const [manualDistances, setManualDistances] = useState(() => [
    ...TRILATERATION_DEFAULTS.distances
  ]);

  const activeSatellites = useMemo(
    () => satellites.slice(0, satelliteCount),
    [satellites, satelliteCount]
  );

  const activeDistances = useMemo(() => {
    if (rangeMode === 'receiver') {
      return computeSatelliteDistances(activeSatellites, receiver);
    }
    return manualDistances.slice(0, satelliteCount);
  }, [rangeMode, activeSatellites, receiver, manualDistances, satelliteCount]);

  const solution = useMemo(
    () => solveTrilateration(activeSatellites, activeDistances),
    [activeSatellites, activeDistances]
  );

  const equationsList = useMemo(
    () => activeSatellites.map((sat, idx) => formatCircleEquation(sat, activeDistances[idx])),
    [activeSatellites, activeDistances]
  );

  const handleDragSatellite = (index, x, y) => {
    setSatellites((prev) => prev.map((s, i) => (i === index ? { ...s, x, y } : s)));
  };

  const handleUpdateSatelliteCoord = (index, axis, val) => {
    setSatellites((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [axis]: val } : s))
    );
  };

  const handleUpdateManualDistance = (index, val) => {
    setManualDistances((prev) => prev.map((d, i) => (i === index ? val : d)));
  };

  const handleReset = () => {
    setSatelliteCount(1);
    setSatellites(TRILATERATION_DEFAULTS.satellites.map((s) => ({ ...s })));
    setReceiver({ ...TRILATERATION_DEFAULTS.receiver });
    setRangeMode('receiver');
    setManualDistances([...TRILATERATION_DEFAULTS.distances]);
  };

  const fmt = (n) => Number(n.toFixed(2));

  const statusSummary = useMemo(() => {
    if (solution.status === 'infinite') {
      return 'Infinitely many possible positions along the circle.';
    }
    if (solution.status === 'two-candidates') {
      const [p1, p2] = solution.candidatePoints;
      return `Two possible positions at the circle intersections: (${fmt(p1.x)}, ${fmt(p1.y)}) and (${fmt(p2.x)}, ${fmt(p2.y)}).`;
    }
    if (solution.status === 'unique' && solution.commonSolution) {
      return `Unique common position: (${fmt(solution.commonSolution.x)}, ${fmt(solution.commonSolution.y)}).`;
    }
    if (solution.status === 'no-intersection') {
      return 'No intersection: the two range circles do not meet.';
    }
    if (solution.status === 'no-common-solution') {
      const hasAnyPairwiseIntersection = (solution.pairwiseIntersections || []).some(
        (pair) => pair.points.length > 0 || pair.status === 'coincident'
      );
      return hasAnyPairwiseIntersection
        ? 'Pairwise intersections exist, but there is no common point shared by all three circles.'
        : 'No pairwise intersections exist between the satellite coverage circles.';
    }
    return 'Multiple common solutions (collinear or overlapping circles).';
  }, [solution]);

  const visualization = (
    <div>
      <div className="gps-card-header-row">
        <div>
          <h2 className="gps-card-title">Trilateration Coordinate Plane</h2>
          <p className="gps-card-subtitle">
            Introduce satellites 1 → 2 → 3 or drag S1, S2, S3, and R directly on the grid.
          </p>
        </div>
        <span className="gps-pill-value">
          {satelliteCount} {satelliteCount === 1 ? 'Satellite' : 'Satellites'}
        </span>
      </div>

      {/* Stage Stepper */}
      <div className="gps-unit-tabs" style={{ marginBottom: '0.75rem' }} role="group" aria-label="Active satellite count">
        {[1, 2, 3].map((count) => (
          <button
            key={count}
            type="button"
            className={`gps-unit-pill ${satelliteCount === count ? 'active' : ''}`}
            onClick={() => setSatelliteCount(count)}
          >
            {count === 1 ? '1 Satellite (S1)' : count === 2 ? '2 Satellites (S1, S2)' : '3 Satellites (S1–S3)'}
          </button>
        ))}
      </div>

      <TrilaterationPlane
        minCoord={-8}
        maxCoord={14}
        satellites={activeSatellites}
        distances={activeDistances}
        receiver={rangeMode === 'receiver' ? receiver : null}
        candidatePoints={solution.candidatePoints}
        commonSolution={solution.commonSolution}
        onDragSatellite={handleDragSatellite}
        onDragReceiver={
          rangeMode === 'receiver' ? (x, y) => setReceiver({ x, y, label: 'R' }) : null
        }
        ariaLabel="2D Trilateration plane showing satellite circles, candidate intersections, and common solution"
      />

      <div className="gps-legend-row" aria-label="Trilateration legend">
        <span className="gps-legend-item">
          <span className="gps-legend-dot gps-legend-dot-sat" />
          <span>Satellites (S1–S{satelliteCount})</span>
        </span>
        <span className="gps-legend-item">
          <span className="gps-legend-dot gps-legend-dot-cand" />
          <span>Pairwise Intersections</span>
        </span>
        <span className="gps-legend-item">
          <span className="gps-legend-dot gps-legend-dot-rec" />
          <span>Common Solution / Receiver</span>
        </span>
      </div>
    </div>
  );

  const controls = (
    <div>
      <div className="gps-card-header-row" style={{ marginBottom: '0.6rem' }}>
        <h3 className="gps-card-title">Satellite &amp; Receiver Controls</h3>
        <div className="gps-unit-tabs" role="group" aria-label="Distance mode">
          <button
            type="button"
            className={`gps-unit-pill ${rangeMode === 'receiver' ? 'active' : ''}`}
            onClick={() => setRangeMode('receiver')}
          >
            From Receiver R
          </button>
          <button
            type="button"
            className={`gps-unit-pill ${rangeMode === 'manual' ? 'active' : ''}`}
            onClick={() => setRangeMode('manual')}
          >
            Manual Radii
          </button>
        </div>
      </div>

      {rangeMode === 'receiver' && (
        <div className="gps-control-group" style={{ marginBottom: '0.8rem' }}>
          <div className="gps-control-group-label">
            Receiver R = ({fmt(receiver.x)}, {fmt(receiver.y)})
          </div>
          <div className="gps-slider-grid">
            <label className="gps-slider-item">
              <span>
                x<sub>R</sub>: <strong>{fmt(receiver.x)}</strong>
              </span>
              <input
                type="range"
                min={-6}
                max={12}
                step={0.5}
                value={receiver.x}
                onChange={(e) => setReceiver((prev) => ({ ...prev, x: Number(e.target.value) }))}
              />
            </label>
            <label className="gps-slider-item">
              <span>
                y<sub>R</sub>: <strong>{fmt(receiver.y)}</strong>
              </span>
              <input
                type="range"
                min={-6}
                max={12}
                step={0.5}
                value={receiver.y}
                onChange={(e) => setReceiver((prev) => ({ ...prev, y: Number(e.target.value) }))}
              />
            </label>
          </div>
        </div>
      )}

      <div className="gps-slider-stack">
        {activeSatellites.map((sat, idx) => (
          <div key={sat.label} className="gps-control-group">
            <div className="gps-control-group-label">
              {sat.label} = ({fmt(sat.x)}, {fmt(sat.y)}) • r<sub>{idx + 1}</sub> ={' '}
              {fmt(activeDistances[idx])} units
            </div>
            <div className="gps-slider-grid">
              <label className="gps-slider-item">
                <span>
                  x<sub>{idx + 1}</sub>: <strong>{fmt(sat.x)}</strong>
                </span>
                <input
                  type="range"
                  min={-6}
                  max={12}
                  step={0.5}
                  value={sat.x}
                  onChange={(e) => handleUpdateSatelliteCoord(idx, 'x', Number(e.target.value))}
                />
              </label>
              <label className="gps-slider-item">
                <span>
                  y<sub>{idx + 1}</sub>: <strong>{fmt(sat.y)}</strong>
                </span>
                <input
                  type="range"
                  min={-6}
                  max={12}
                  step={0.5}
                  value={sat.y}
                  onChange={(e) => handleUpdateSatelliteCoord(idx, 'y', Number(e.target.value))}
                />
              </label>
            </div>
            {rangeMode === 'manual' && (
              <label className="gps-slider-item" style={{ marginTop: '0.45rem' }}>
                <span>
                  Measured Distance r<sub>{idx + 1}</sub>: <strong>{fmt(manualDistances[idx])} units</strong>
                </span>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={0.5}
                  value={manualDistances[idx]}
                  onChange={(e) => handleUpdateManualDistance(idx, Number(e.target.value))}
                />
              </label>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const equations = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.6rem' }}>
        Simultaneous Circle Equations
      </h3>
      <div className="gps-math-stack">
        {equationsList.map((eq, idx) => (
          <div key={`eq-${idx}`} className="gps-math-box">
            <MathView math={eq.latex} displayMode />
          </div>
        ))}
      </div>
    </div>
  );

  const results = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.6rem' }}>
        Trilateration Solution Summary
      </h3>
      <p className="gps-body-text" style={{ marginBottom: '0.75rem' }}>
        <strong>{statusSummary}</strong>
      </p>
      <div className="gps-metrics-grid">
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Active Satellites</span>
          <span className="gps-metric-val">{satelliteCount} of 3</span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Pairwise Intersections</span>
          <span className="gps-metric-val">
            {solution.candidatePoints.length > 0
              ? solution.candidatePoints.map((p) => `(${fmt(p.x)}, ${fmt(p.y)})`).join(', ')
              : solution.status === 'infinite'
                ? '∞ (Circle)'
                : 'None'}
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Common Solution</span>
          <span className="gps-metric-val">
            {solution.commonSolution
              ? `(${fmt(solution.commonSolution.x)}, ${fmt(solution.commonSolution.y)})`
              : 'Not Unique'}
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Measured Distances</span>
          <span className="gps-metric-val">
            {activeDistances.map((d, i) => `d${i + 1}=${fmt(d)}`).join(', ')}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <GPSLessonLayout
      stepCode="GPS 04 • Step 4"
      title="Introduce Multiple Satellites and Trilateration"
      learningObjective="Understand how intersecting distance circles from multiple satellites reduces candidate receiver locations from infinitely many (1 satellite), to two intersections (2 satellites), and finally to a unique point (3 satellites) via trilateration."
      basicExplanation="With one satellite S1=(0,0) at distance 5, the receiver could be anywhere on the circle x² + y² = 25. Adding a second satellite S2=(6,0) at distance 5 narrows the possibilities to just two intersections: (3,4) and (3,−4). Adding a third satellite S3=(0,8) at distance 5 eliminates (3,−4) and uniquely locates the receiver at (3,4). Determining location from three distance measurements is called trilateration."
      advancedExplanation="Each satellite S_i = (x_i, y_i) defines a quadratic constraint ‖r − S_i‖₂² = r_i². Subtracting two circle equations eliminates x² + y² to yield a linear radical-axis equation, intersecting two circles in at most 2 points. Adding a third non-collinear circle S_3 resolves the remaining binary sign ambiguity, yielding a unique common intersection in ℝ²."
      visualization={visualization}
      controls={controls}
      equations={equations}
      results={results}
      keyObservation="One satellite leaves an entire circle (∞ solutions). Two satellites S1=(0,0) and S2=(6,0) with r=5 leave two symmetric intersections (3,4) and (3,−4). A third satellite S3=(0,8) with r=5 intersects only (3,4), resolving the ambiguity."
      conclusion="Trilateration determines a unique 2D receiver position by solving simultaneous distance-circle equations across three non-collinear satellites."
      questions={[
        {
          question: 'Why do two satellites S1=(0,0) and S2=(6,0) with distance 5 still leave uncertainty?',
          hint: 'Two intersecting circles meet at two points—here (3, 4) and (3, −4)—because both points are 5 units from (0, 0) and 5 units from (6, 0).'
        },
        {
          question: 'How does adding S3=(0,8) at distance 5 uniquely determine the receiver location?',
          hint: 'Testing both candidates in (x − 0)² + (y − 8)² = 25: (3, 4) gives 3² + (−4)² = 25 (valid), whereas (3, −4) gives 3² + (−12)² = 153 ≠ 25.'
        }
      ]}
      onReset={handleReset}
      controlledLevel={level}
    />
  );
}
