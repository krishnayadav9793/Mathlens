import React, { useState, useMemo } from 'react';
import CoordinatePlane from '../components/CoordinatePlane.jsx';
import GPSLessonLayout from '../components/GPSLessonLayout.jsx';
import { MathView } from '../../shared/ui/MathView.jsx';
import {
  createPositionVector,
  updatePositionVector,
  subtractVectors,
  l2Norm,
  calculateEuclideanDistance
} from '../math/index.js';

const INITIAL_SATELLITE = createPositionVector(1, 2, 'S');
const INITIAL_RECEIVER = createPositionVector(4, 6, 'R');

export default function Step1PositionVectors({ level }) {
  const [satellite, setSatellite] = useState(INITIAL_SATELLITE);
  const [receiver, setReceiver] = useState(INITIAL_RECEIVER);

  // d = s - r (using Phase 1 math utilities)
  const displacement = useMemo(
    () => subtractVectors(satellite, receiver),
    [satellite, receiver]
  );

  const normDistance = useMemo(() => l2Norm(displacement), [displacement]);
  const euclideanDist = useMemo(
    () => calculateEuclideanDistance(receiver, satellite),
    [receiver, satellite]
  );

  const handleReset = () => {
    setSatellite(INITIAL_SATELLITE);
    setReceiver(INITIAL_RECEIVER);
  };

  const fmt = (n) => Number(n.toFixed(2));

  const vectorLatex = useMemo(() => {
    const xr = fmt(receiver.x);
    const yr = fmt(receiver.y);
    const xs = fmt(satellite.x);
    const ys = fmt(satellite.y);
    const dx = fmt(displacement.x);
    const dy = fmt(displacement.y);
    const dist = fmt(normDistance);

    return {
      positions: `\\mathbf{r} = \\begin{bmatrix} ${xr} \\\\ ${yr} \\end{bmatrix}, \\quad \\mathbf{s} = \\begin{bmatrix} ${xs} \\\\ ${ys} \\end{bmatrix}`,
      subtraction: `\\mathbf{d} = \\mathbf{s} - \\mathbf{r} = \\begin{bmatrix} ${xs} - (${xr}) \\\\ ${ys} - (${yr}) \\end{bmatrix} = \\begin{bmatrix} ${dx} \\\\ ${dy} \\end{bmatrix}`,
      norm: `\\|\\mathbf{d}\\|_2 = \\sqrt{(${xs} - (${xr}))^2 + (${ys} - (${yr}))^2} = \\sqrt{(${dx})^2 + (${dy})^2} = ${dist}`
    };
  }, [receiver, satellite, displacement, normDistance]);

  const visualization = (
    <div>
      <div className="gps-card-header-row">
        <div>
          <h2 className="gps-card-title">2D Coordinate Plane</h2>
          <p className="gps-card-subtitle">
            Drag either marker on the grid or adjust the X/Y sliders to move S and R.
          </p>
        </div>
        <span className="gps-pill-value">‖d‖ = {fmt(euclideanDist)} units</span>
      </div>

      <CoordinatePlane
        minCoord={-6}
        maxCoord={8}
        satellite={satellite}
        receiver={receiver}
        displacementLabel={`‖d‖ = ${fmt(euclideanDist)}`}
        onDragSatellite={(x, y) => setSatellite((prev) => updatePositionVector(prev, x, y))}
        onDragReceiver={(x, y) => setReceiver((prev) => updatePositionVector(prev, x, y))}
        ariaLabel="2D coordinate plane showing satellite position vector, receiver position vector, and displacement vector"
      />
    </div>
  );

  const controls = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.75rem' }}>
        Position Controls (Abstract Units)
      </h3>

      <div className="gps-control-group">
        <div className="gps-control-group-label">Satellite Position s = [x_s, y_s]ᵀ</div>
        <div className="gps-slider-grid">
          <label className="gps-slider-item">
            <span>
              x<sub>s</sub>: <strong>{fmt(satellite.x)}</strong>
            </span>
            <input
              type="range"
              min={-6}
              max={8}
              step={0.5}
              value={satellite.x}
              onChange={(e) =>
                setSatellite((prev) => updatePositionVector(prev, Number(e.target.value), prev.y))
              }
            />
          </label>
          <label className="gps-slider-item">
            <span>
              y<sub>s</sub>: <strong>{fmt(satellite.y)}</strong>
            </span>
            <input
              type="range"
              min={-6}
              max={8}
              step={0.5}
              value={satellite.y}
              onChange={(e) =>
                setSatellite((prev) => updatePositionVector(prev, prev.x, Number(e.target.value)))
              }
            />
          </label>
        </div>
      </div>

      <div className="gps-control-group" style={{ marginTop: '0.85rem' }}>
        <div className="gps-control-group-label">Receiver Position r = [x_r, y_r]ᵀ</div>
        <div className="gps-slider-grid">
          <label className="gps-slider-item">
            <span>
              x<sub>r</sub>: <strong>{fmt(receiver.x)}</strong>
            </span>
            <input
              type="range"
              min={-6}
              max={8}
              step={0.5}
              value={receiver.x}
              onChange={(e) =>
                setReceiver((prev) => updatePositionVector(prev, Number(e.target.value), prev.y))
              }
            />
          </label>
          <label className="gps-slider-item">
            <span>
              y<sub>r</sub>: <strong>{fmt(receiver.y)}</strong>
            </span>
            <input
              type="range"
              min={-6}
              max={8}
              step={0.5}
              value={receiver.y}
              onChange={(e) =>
                setReceiver((prev) => updatePositionVector(prev, prev.x, Number(e.target.value)))
              }
            />
          </label>
        </div>
      </div>
    </div>
  );

  const equations = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.6rem' }}>
        Live Mathematical Equations
      </h3>
      <div className="gps-math-stack">
        <div className="gps-math-box">
          <MathView math={vectorLatex.positions} displayMode />
        </div>
        <div className="gps-math-box">
          <MathView math={vectorLatex.subtraction} displayMode />
        </div>
        <div className="gps-math-box">
          <MathView math={vectorLatex.norm} displayMode />
        </div>
      </div>
    </div>
  );

  const results = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.6rem' }}>
        Live Calculation Summary
      </h3>
      <div className="gps-metrics-grid">
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Receiver Vector r</span>
          <span className="gps-metric-val">
            [{fmt(receiver.x)}, {fmt(receiver.y)}]ᵀ
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Satellite Vector s</span>
          <span className="gps-metric-val">
            [{fmt(satellite.x)}, {fmt(satellite.y)}]ᵀ
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Displacement d = s − r</span>
          <span className="gps-metric-val">
            [{fmt(displacement.x)}, {fmt(displacement.y)}]ᵀ
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Euclidean Distance ‖d‖</span>
          <span className="gps-metric-val">{fmt(euclideanDist)} units</span>
        </div>
      </div>
    </div>
  );

  return (
    <GPSLessonLayout
      stepCode="GPS 01 • Step 1"
      title="Represent Positions Using Vectors"
      learningObjective="Represent satellite and receiver locations as 2D position vectors, compute their displacement vector via subtraction, and measure straight-line Euclidean distance using the L2 norm."
      basicExplanation="Initially, we model GPS on a simplified flat 2D coordinate system rather than the curved Earth. Every location is described by an (x, y) pair written as a column vector. Subtracting the receiver vector r from the satellite vector s gives the displacement arrow d = s − r, and its L2 norm ‖s − r‖₂ is the straight-line distance between them."
      advancedExplanation="In ℝ², satellite and receiver states are column vectors s, r ∈ ℝ². The relative displacement d = s − r ∈ ℝ² is translation-invariant, and its Euclidean L2 norm ‖d‖₂ = √(d_x² + d_y²) induces the standard metric space used to formulate range equations in GPS trilateration."
      visualization={visualization}
      controls={controls}
      equations={equations}
      results={results}
      keyObservation="Different displacement vectors such as [3, 4]ᵀ, [−3, 4]ᵀ, [4, 3]ᵀ, and [5, 0]ᵀ all share the exact same Euclidean norm ‖d‖ = 5. Distance is a scalar, so it discards direction."
      conclusion="Position vectors and vector subtraction give us an exact algebraic way to compute the distance between a satellite and a receiver—but knowing distance alone does not tell us which direction the receiver lies in."
      questions={[
        {
          question: 'Can different receiver positions have the same distance from a satellite?',
          hint: 'Yes. Try placing S at (1, 2) and moving R to (4, 6), (−2, 6), or (6, 2). Every point on a circle of radius 5 around S has the exact same distance.'
        },
        {
          question: "Can we uniquely determine a receiver's position if only its distance from one satellite is known?",
          hint: 'No. Because Euclidean distance ‖s − r‖₂ depends only on the sum of squared differences, infinitely many (x_r, y_r) pairs yield the same scalar distance.'
        }
      ]}
      onReset={handleReset}
      controlledLevel={level}
    />
  );
}
