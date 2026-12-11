import React, { useState, useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import CoordinatePlane from '../components/CoordinatePlane.jsx';
import GPSLessonLayout from '../components/GPSLessonLayout.jsx';
import { MathView } from '../../shared/ui/MathView.jsx';
import {
  DEFAULT_SATELLITE_S1,
  DEFAULT_MEASURED_DISTANCE,
  REFERENCE_RECEIVER_POSITIONS,
  getCircleEquation,
  pointOnCircleAtAngle,
  isPointOnLocus,
  verifyReferencePositions
} from '../math/index.js';

const REFERENCE_ANGLES = {
  A: 0,
  B: 90,
  C: 180,
  D: 270
};

export default function Step3SingleSatellite({ level }) {
  const [satellite, setSatellite] = useState(DEFAULT_SATELLITE_S1);
  const [distance, setDistance] = useState(DEFAULT_MEASURED_DISTANCE);
  const [angleDeg, setAngleDeg] = useState(0);

  const angleRad = (angleDeg * Math.PI) / 180;

  const circleEq = useMemo(
    () => getCircleEquation(satellite, distance),
    [satellite, distance]
  );

  const receiver = useMemo(() => {
    const pt = pointOnCircleAtAngle(satellite, distance, angleRad);
    return { x: pt.x, y: pt.y, label: 'R' };
  }, [satellite, distance, angleRad]);

  const locusCheck = useMemo(
    () => isPointOnLocus(receiver, satellite, distance),
    [receiver, satellite, distance]
  );

  const isDefaultConfig =
    satellite.x === DEFAULT_SATELLITE_S1.x &&
    satellite.y === DEFAULT_SATELLITE_S1.y &&
    distance === DEFAULT_MEASURED_DISTANCE;

  const refVerification = useMemo(
    () => verifyReferencePositions(satellite, distance, REFERENCE_RECEIVER_POSITIONS),
    [satellite, distance]
  );

  const referencePointsForPlane = useMemo(() => {
    if (!isDefaultConfig) return [];
    return Object.entries(REFERENCE_RECEIVER_POSITIONS).map(([key, pos]) => {
      const isActive =
        Math.abs(receiver.x - pos.x) < 1e-6 && Math.abs(receiver.y - pos.y) < 1e-6;
      return {
        key,
        x: pos.x,
        y: pos.y,
        active: isActive,
        onSelect: () => setAngleDeg(REFERENCE_ANGLES[key])
      };
    });
  }, [isDefaultConfig, receiver]);

  const handleSelectReference = (key) => {
    setSatellite(DEFAULT_SATELLITE_S1);
    setDistance(DEFAULT_MEASURED_DISTANCE);
    setAngleDeg(REFERENCE_ANGLES[key]);
  };

  const handleReset = () => {
    setSatellite(DEFAULT_SATELLITE_S1);
    setDistance(DEFAULT_MEASURED_DISTANCE);
    setAngleDeg(0);
  };

  const fmt = (n) => Number(n.toFixed(2));

  const formulas = useMemo(() => {
    const rx = fmt(receiver.x);
    const ry = fmt(receiver.y);
    return {
      circle: circleEq.implicitLatex,
      parametric: `\\mathbf{r}(\\theta) = \\begin{bmatrix} ${satellite.x} + ${distance}\\cos(${angleDeg}^\\circ) \\\\ ${satellite.y} + ${distance}\\sin(${angleDeg}^\\circ) \\end{bmatrix} = \\begin{bmatrix} ${rx} \\\\ ${ry} \\end{bmatrix}`
    };
  }, [circleEq.implicitLatex, satellite, distance, angleDeg, receiver]);

  const visualization = (
    <div>
      <div className="gps-card-header-row">
        <div>
          <h2 className="gps-card-title">Single-Satellite Geometric Locus</h2>
          <p className="gps-card-subtitle">
            {isDefaultConfig
              ? 'Click A, B, C, or D on the circle—or drag the angle slider from 0° to 360°.'
              : 'All points on the dashed circle are equidistant from S1.'}
          </p>
        </div>
        <span className="gps-pill-value">d = {distance} units</span>
      </div>

      <CoordinatePlane
        minCoord={-2}
        maxCoord={10}
        satellite={satellite}
        receiver={receiver}
        displacementLabel={`d = ${fmt(locusCheck.actualDistance)}`}
        dashedDisplacement
        circle={{ center: circleEq.center, radius: circleEq.radius }}
        referencePoints={referencePointsForPlane}
        onDragSatellite={(x, y) => setSatellite({ x, y, label: 'S1' })}
        ariaLabel="Coordinate plane showing satellite S1, circle locus of possible receiver positions, and movable receiver"
      />

      <div className="gps-legend-row" aria-label="Plot legend">
        <span className="gps-legend-item">
          <span className="gps-legend-dot gps-legend-dot-sat" />
          <span>Satellite</span>
        </span>
        <span className="gps-legend-item">
          <span className="gps-legend-dot gps-legend-dot-rec" />
          <span>Possible receiver positions</span>
        </span>
      </div>
    </div>
  );

  const controls = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.65rem' }}>
        Locus &amp; Receiver Controls
      </h3>

      <div className="gps-slider-stack">
        <label className="gps-slider-item">
          <span>
            Receiver Angle (θ): <strong>{angleDeg}°</strong>
          </span>
          <input
            type="range"
            min={0}
            max={360}
            step={1}
            value={angleDeg}
            onChange={(e) => setAngleDeg(Number(e.target.value))}
          />
        </label>

        <label className="gps-slider-item">
          <span>
            Measured Distance (r): <strong>{distance} units</strong>
          </span>
          <input
            type="range"
            min={0}
            max={6}
            step={0.5}
            value={distance}
            onChange={(e) => setDistance(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="gps-control-group" style={{ marginTop: '0.85rem' }}>
        <div className="gps-control-group-label">
          Reference Positions at Distance 3 from S1 = (4, 4)
        </div>
        <div className="gps-ref-buttons">
          {Object.entries(REFERENCE_RECEIVER_POSITIONS).map(([key, pos]) => {
            const isSelected = isDefaultConfig && angleDeg === REFERENCE_ANGLES[key];
            return (
              <button
                key={key}
                type="button"
                className={`gps-ref-btn ${isSelected ? 'active' : ''}`}
                onClick={() => handleSelectReference(key)}
              >
                {key} = ({pos.x}, {pos.y})
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const equations = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.6rem' }}>
        Circle Equation &amp; Parametric Locus
      </h3>
      <div className="gps-math-stack">
        <div className="gps-math-box">
          <MathView math={formulas.circle} displayMode />
        </div>
        <div className="gps-math-box">
          <MathView math={formulas.parametric} displayMode />
        </div>
      </div>
    </div>
  );

  const results = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.6rem' }}>
        Live Locus Verification
      </h3>
      <div className="gps-metrics-grid">
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Satellite S1</span>
          <span className="gps-metric-val">
            ({satellite.x}, {satellite.y})
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Receiver R(θ)</span>
          <span className="gps-metric-val">
            ({fmt(receiver.x)}, {fmt(receiver.y)})
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Actual ‖R − S1‖₂</span>
          <span className="gps-metric-val">{fmt(locusCheck.actualDistance)} units</span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">A, B, C, D Valid?</span>
          <span className="gps-metric-val">
            {refVerification.allValid ? 'All 4 = 3 units' : 'Custom S1 / r'}
          </span>
        </div>
      </div>

      {/* Bridge to Next Lesson */}
      <div className="gps-next-bridge" style={{ marginTop: '0.85rem' }}>
        <ArrowRight size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong>How can we resolve this uncertainty?</strong>
          <p className="gps-body-text" style={{ marginTop: '0.2rem' }}>
            We introduce a <strong>second satellite</strong>, which provides another distance
            measurement and narrows the locus to circle intersections.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <GPSLessonLayout
      stepCode="GPS 03 • Step 3"
      title="Can One Satellite Determine Your Location?"
      learningObjective="Understand why a single distance measurement r from one satellite S1 = (4, 4) defines a circle locus (x − 4)² + (y − 4)² = 9 of infinitely many possible receiver locations."
      basicExplanation="If a single satellite S1 = (4, 4) tells us we are 3 units away, we could be at A = (7, 4), B = (4, 7), C = (1, 4), D = (4, 1), or any other point along the circle of radius 3. Sweeping the angle θ from 0° to 360° traces all valid positions."
      advancedExplanation="The constraint ‖r − S1‖₂ = r₀ defines a 1-dimensional manifold (the circle S¹(S1, r₀) ⊂ ℝ²) parameterized by r(θ) = S1 + r₀[cos θ, sin θ]ᵀ. One scalar range equation cannot uniquely solve for two unknown coordinates (x, y) ∈ ℝ²."
      visualization={visualization}
      controls={controls}
      equations={equations}
      results={results}
      keyObservation="As you sweep θ from 0° to 360°, the receiver's coordinates (x, y) change continuously while its Euclidean distance to S1 stays locked at exactly r."
      conclusion="One satellite is insufficient to uniquely determine the receiver's position in this simplified two-dimensional model."
      questions={[
        {
          question: 'Why are A=(7,4), B=(4,7), C=(1,4), and D=(4,1) all valid receiver positions for S1=(4,4) and d=3?',
          hint: 'Substituting each point into (x − 4)² + (y − 4)² gives 3² + 0² = 9 or 0² + 3² = 9, so all four lie at distance 3 from S1.'
        },
        {
          question: 'How can we resolve this uncertainty?',
          hint: 'We introduce a second satellite, which provides another distance measurement (a second circle) to intersect with the first!'
        }
      ]}
      onReset={handleReset}
      controlledLevel={level}
    />
  );
}
