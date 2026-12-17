import React, { useState, useMemo, useRef } from 'react';
import {
  FlipHorizontal2,
  Sliders,
  RotateCcw,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import ArtSlider from '../components/ArtSlider.jsx';
import { stabilizeSymmetricBound } from '../utils/gridViewport.js';
import { formatCoord } from '../math/shapes.js';
import {
  generateReflectionPattern,
  format2x2MatrixLatex,
  degToRad,
  computeSymmetricPatternBound,
  computeNiceGridTicks
} from '../math/patternTransforms.js';

const SVG_SIZE = 500;
const PAD = 38;
const PLOT_SIZE = SVG_SIZE - PAD * 2;

const mapToSvgX = (x, bound) => PAD + ((x + bound) / (2 * bound)) * PLOT_SIZE;
const mapToSvgY = (y, bound) => PAD + ((bound - y) / (2 * bound)) * PLOT_SIZE;

function buildClosedPath(pts, bound) {
  if (!pts || pts.length < 2) return '';
  return (
    pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapToSvgX(p[0], bound).toFixed(2)} ${mapToSvgY(p[1], bound).toFixed(2)}`)
      .join(' ') + ' Z'
  );
}

function buildOpenPath(pts, bound) {
  if (!pts || pts.length < 2) return '';
  return pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapToSvgX(p[0], bound).toFixed(2)} ${mapToSvgY(p[1], bound).toFixed(2)}`)
    .join(' ');
}

function getMirrorLineEndpoints(mode, angleDeg, bound) {
  if (mode === 'x') return [[-bound, 0], [bound, 0]];
  if (mode === 'y') return [[0, -bound], [0, bound]];
  if (mode === 'origin') return null;
  const rad = degToRad(angleDeg);
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const edgeScale = bound / Math.max(Math.abs(cos), Math.abs(sin), 1e-6);
  const dx = edgeScale * cos;
  const dy = edgeScale * sin;
  return [[-dx, -dy], [dx, dy]];
}

const REFLECTION_SHAPES = [
  { id: 'petal', label: 'Leaf / Petal' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'ellipse', label: 'Ellipse' },
  { id: 'square', label: 'Square' },
  { id: 'star', label: 'Star' }
];

const AXIS_OPTIONS = [
  { id: 'y', label: 'y-axis (M_y)' },
  { id: 'x', label: 'x-axis (M_x)' },
  { id: 'line', label: 'Line at θ (M(θ))' }
];

export default function Module3Step2Reflection({ isAdvanced = false }) {
  const [shapeType, setShapeType] = useState('petal');
  const [stageView, setStageView] = useState(2); // 0: Original, 1: First Reflection, 2: Successive Reflections
  const [axis1Mode, setAxis1Mode] = useState('y');
  const [axis1Deg, setAxis1Deg] = useState(45);
  const [axis2Mode, setAxis2Mode] = useState('x');
  const [axis2Deg, setAxis2Deg] = useState(135);
  const [doodleRotations, setDoodleRotations] = useState(1);
  const [doodleAngleDeg, setDoodleAngleDeg] = useState(45);
  const [offsetX, setOffsetX] = useState(1.5);
  const [offsetY, setOffsetY] = useState(1.6);
  const [size, setSize] = useState(2.4);
  const [reflectTwiceTest, setReflectTwiceTest] = useState(false);

  const pattern = useMemo(
    () =>
      generateReflectionPattern({
        shapeType,
        axis1Mode,
        axis1Deg,
        applySecondReflection: stageView === 2,
        axis2Mode,
        axis2Deg,
        doodleRotations: stageView === 0 ? 1 : doodleRotations,
        doodleAngleDeg,
        size,
        offsetX,
        offsetY
      }),
    [
      shapeType,
      stageView,
      axis1Mode,
      axis1Deg,
      axis2Mode,
      axis2Deg,
      doodleRotations,
      doodleAngleDeg,
      size,
      offsetX,
      offsetY
    ]
  );

  const visibleShapes = useMemo(() => {
    if (stageView === 0) return pattern.shapes.filter((s) => s.stage === 0);
    return pattern.shapes;
  }, [pattern.shapes, stageView]);

  const boundRef = useRef(5);
  const bound = useMemo(() => {
    const raw = computeSymmetricPatternBound(visibleShapes, { minBound: 3.6, marginRatio: 0.02 });
    const next = stabilizeSymmetricBound(boundRef.current, raw, 4);
    boundRef.current = next;
    return next;
  }, [visibleShapes]);
  const gridTicks = useMemo(() => computeNiceGridTicks(bound), [bound]);

  const handleReset = () => {
    setShapeType('petal');
    setStageView(2);
    setAxis1Mode('y');
    setAxis1Deg(45);
    setAxis2Mode('x');
    setAxis2Deg(135);
    setDoodleRotations(1);
    setDoodleAngleDeg(45);
    setOffsetX(1.5);
    setOffsetY(1.6);
    setSize(2.4);
    setReflectTwiceTest(false);
  };

  const mirror1 = getMirrorLineEndpoints(axis1Mode, axis1Deg, bound);
  const mirror2 = stageView === 2 ? getMirrorLineEndpoints(axis2Mode, axis2Deg, bound) : null;

  const m1Latex = format2x2MatrixLatex(
    pattern.M1,
    axis1Mode === 'x' ? 'M_x' : axis1Mode === 'y' ? 'M_y' : `M(${axis1Deg}^\\circ)`
  );
  const m2Latex = format2x2MatrixLatex(
    pattern.M2,
    axis2Mode === 'x' ? 'M_{2,x}' : axis2Mode === 'y' ? 'M_{2,y}' : `M_2(${axis2Deg}^\\circ)`
  );
  const m1SquaredLatex = format2x2MatrixLatex(pattern.M1Squared, 'M_1^2');
  const m2m1Latex = format2x2MatrixLatex(pattern.M2M1, 'M_2 M_1');

  return (
    <div className="art2-step-container">
      {/* Stage & Shape Presets Strip */}
      <div className="art2-presets-card">
        <div className="art2-presets-header">
          <span className="art-card-title">
            <Sparkles size={15} className="art-accent-icon" />
            <span>Reflection Pipeline &amp; Base Motif</span>
          </span>
          <span className="art2-preset-hint">
            Original Motif → First Reflection → Successive Reflections of Resultant Pattern
          </span>
        </div>

        <div className="art2-preset-pills">
          {[
            { id: 0, label: '1. Original Motif (A)' },
            { id: 1, label: '2. First Reflection (A ∪ M₁A)' },
            { id: 2, label: '3. Successive Reflections (M₂ on Result)' }
          ].map((st) => (
            <button
              key={`st-${st.id}`}
              type="button"
              className={`art-shape-pill ${stageView === st.id ? 'active' : ''}`}
              onClick={() => setStageView(st.id)}
            >
              <span>{st.label}</span>
            </button>
          ))}
        </div>

        <div className="art-action-row">
          {REFLECTION_SHAPES.map((sh) => (
            <button
              key={`rsh-${sh.id}`}
              type="button"
              className={`art-btn ${shapeType === sh.id ? 'primary' : ''}`}
              onClick={() => setShapeType(sh.id)}
            >
              <span>{sh.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-Column Workbench */}
      <div className="art-workbench-grid">
        {/* LEFT: Reflection Plane + Questions */}
        <div className="art2-left-col">
        <section className="art-card" aria-label="Reflection Coordinate Plane">
          <div className="art-card-header">
            <span className="art-card-title">
              <FlipHorizontal2 size={16} className="art-accent-icon" />
              <span>Mirror Plane &amp; Successive Symmetry</span>
            </span>

            <button
              type="button"
              className={`art-mini-toggle ${reflectTwiceTest ? 'active' : ''}`}
              onClick={() => setReflectTwiceTest((v) => !v)}
            >
              Verify M₁² = I
            </button>
          </div>

          <div className="art-board-wrapper">
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="art-board-svg"
              role="img"
              aria-label="Reflection symmetry pattern plane"
            >
              <rect x={PAD} y={PAD} width={PLOT_SIZE} height={PLOT_SIZE} rx={10} className="art-plot-bg" />

              {/* Subtle Coordinate Grid & Axes */}
              <g pointerEvents="none">
                {gridTicks.map((t) => {
                  const sx = mapToSvgX(t, bound);
                  const sy = mapToSvgY(t, bound);
                  const isAxis = t === 0;
                  return (
                    <g key={`ref-grid-${t}`}>
                      <line
                        x1={sx}
                        y1={PAD}
                        x2={sx}
                        y2={SVG_SIZE - PAD}
                        className={isAxis ? 'art-axis-line' : 'art-grid-line'}
                      />
                      <line
                        x1={PAD}
                        y1={sy}
                        x2={SVG_SIZE - PAD}
                        y2={sy}
                        className={isAxis ? 'art-axis-line' : 'art-grid-line'}
                      />
                      <text x={sx} y={SVG_SIZE - PAD + 15} textAnchor="middle" className="art-tick-label">
                        {t}
                      </text>
                      <text x={PAD - 8} y={sy + 3.5} textAnchor="end" className="art-tick-label">
                        {t}
                      </text>
                    </g>
                  );
                })}
                <text x={SVG_SIZE - PAD + 12} y={mapToSvgY(0, bound) + 4} className="art-axis-title">
                  x
                </text>
                <text x={mapToSvgX(0, bound)} y={PAD - 10} textAnchor="middle" className="art-axis-title">
                  y
                </text>
              </g>

              {/* Axis 1 Mirror Line */}
              {mirror1 && stageView >= 1 && (
                <line
                  x1={mapToSvgX(mirror1[0][0], bound)}
                  y1={mapToSvgY(mirror1[0][1], bound)}
                  x2={mapToSvgX(mirror1[1][0], bound)}
                  y2={mapToSvgY(mirror1[1][1], bound)}
                  stroke="var(--art-vec-r2)"
                  strokeWidth={1.6}
                  strokeDasharray="6 4"
                />
              )}

              {/* Axis 2 Mirror Line */}
              {mirror2 && (
                <line
                  x1={mapToSvgX(mirror2[0][0], bound)}
                  y1={mapToSvgY(mirror2[0][1], bound)}
                  x2={mapToSvgX(mirror2[1][0], bound)}
                  y2={mapToSvgY(mirror2[1][1], bound)}
                  stroke="var(--art-vec-sum)"
                  strokeWidth={1.6}
                  strokeDasharray="6 4"
                />
              )}

              {/* Rendered Reflected Shapes */}
              {visibleShapes.map((item, idx) => (
                <g key={`ref-${idx}`}>
                  <path
                    d={buildClosedPath(item.points, bound)}
                    fill={item.color}
                    fillOpacity={0.1}
                    stroke={item.color}
                    strokeWidth={2.2}
                    strokeLinejoin="round"
                  />
                  {item.accents &&
                    item.accents.map((seg, sIdx) => (
                      <path
                        key={`acc-${idx}-${sIdx}`}
                        d={buildOpenPath(seg, bound)}
                        fill="none"
                        stroke={item.color}
                        strokeWidth={1.4}
                        strokeLinecap="round"
                      />
                    ))}
                </g>
              ))}

              {/* M1^2 = I Overlay Verification */}
              {reflectTwiceTest && (
                <path
                  d={buildClosedPath(pattern.basePoints, bound)}
                  fill="none"
                  stroke="var(--art-success)"
                  strokeWidth={2.8}
                  strokeDasharray="4 3"
                />
              )}

              <circle cx={mapToSvgX(0, bound)} cy={mapToSvgY(0, bound)} r={3.5} className="art-origin-dot" />
            </svg>

            {reflectTwiceTest && (
              <div className="art2-commutative-box">
                <div className="art2-commutative-header">
                  <span className="art2-commutative-title">
                    <CheckCircle2 size={15} className="art-success-icon" />
                    <span>
                      Double Reflection Property: <strong>M₁² = I</strong>
                    </span>
                  </span>
                  <span className="art2-verified-pill">Green dashed = M₁(M₁A) = A</span>
                </div>
                <div className="art-matrix-formula-box">
                  <MathView math={m1SquaredLatex} displayMode={true} />
                </div>
              </div>
            )}
          </div>
        </section>
        </div>

        {/* RIGHT: Reflection Axis Controls, Rotation Doodle & Matrix */}
        <div className="art-right-col">
          <section className="art-card" aria-label="Reflection Matrix Controls">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} className="art-accent-icon" />
                <span>Reflection Axes &amp; Doodle Symmetry</span>
              </span>
              <button type="button" className="art-btn" onClick={handleReset}>
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            </div>

            {/* Axis 1 */}
            <div className="art2-weights-box">
              <span className="art2-sub-label">First Reflection Axis (M₁)</span>
              <div className="art-action-row">
                {AXIS_OPTIONS.map((opt) => (
                  <button
                    key={`a1-${opt.id}`}
                    type="button"
                    className={`art-mini-toggle ${axis1Mode === opt.id ? 'active' : ''}`}
                    onClick={() => setAxis1Mode(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {axis1Mode === 'line' && (
                <ArtSlider
                  label="Mirror Line Angle (θ₁)"
                  valueDisplay={`${axis1Deg}°`}
                  min={0}
                  max={180}
                  step={5}
                  value={axis1Deg}
                  onChange={setAxis1Deg}
                  ariaLabel="Mirror Line Angle theta 1"
                />
              )}
            </div>

            {/* Axis 2 (Successive Reflection) */}
            {stageView === 2 && (
              <div className="art2-weights-box">
                <span className="art2-sub-label">
                  Second Reflection Axis (M₂ on Entire Resultant Pattern)
                </span>
                <div className="art-action-row">
                  {AXIS_OPTIONS.map((opt) => (
                    <button
                      key={`a2-${opt.id}`}
                      type="button"
                      className={`art-mini-toggle ${axis2Mode === opt.id ? 'active' : ''}`}
                      onClick={() => setAxis2Mode(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {axis2Mode === 'line' && (
                  <ArtSlider
                    label="Second Mirror Angle (θ₂)"
                    valueDisplay={`${axis2Deg}°`}
                    min={0}
                    max={180}
                    step={5}
                    value={axis2Deg}
                    onChange={setAxis2Deg}
                    ariaLabel="Second Mirror Angle theta 2"
                  />
                )}
              </div>
            )}

            {/* Combine with Rotation for Symmetric Doodles */}
            {stageView >= 1 && (
              <div className="art2-two-sliders">
                <ArtSlider
                  label="Combine w/ Rotations"
                  valueDisplay={`${doodleRotations}×`}
                  min={1}
                  max={6}
                  step={1}
                  value={doodleRotations}
                  onChange={setDoodleRotations}
                  ariaLabel="Combine with rotations"
                />
                <ArtSlider
                  label="Doodle Step Angle"
                  valueDisplay={`${doodleAngleDeg}°`}
                  min={15}
                  max={90}
                  step={15}
                  value={doodleAngleDeg}
                  onChange={setDoodleAngleDeg}
                  disabled={doodleRotations <= 1}
                  ariaLabel="Doodle step angle"
                />
              </div>
            )}

            {/* Motif Position & Size */}
            <div className="art2-two-sliders">
              <ArtSlider
                label="Motif X"
                valueDisplay={formatCoord(offsetX)}
                min={-3}
                max={3}
                step={0.25}
                value={offsetX}
                onChange={setOffsetX}
                ariaLabel="Motif X offset"
              />
              <ArtSlider
                label="Motif Y"
                valueDisplay={formatCoord(offsetY)}
                min={-3}
                max={3}
                step={0.25}
                value={offsetY}
                onChange={setOffsetY}
                ariaLabel="Motif Y offset"
              />
            </div>

            <ArtSlider
              label="Motif Size"
              valueDisplay={formatCoord(size)}
              min={1}
              max={3.5}
              step={0.2}
              value={size}
              onChange={setSize}
              ariaLabel="Motif size"
            />
          </section>

          {/* Reflection Matrix Equations */}
          <section className="art-card" aria-label="Reflection Matrix Formulas">
            <div className="art-card-header">
              <span className="art-card-title">
                <span>Reflection Matrices &amp; Composition</span>
              </span>
              <span className="badge-tag-mini">det(M₁) = {formatCoord(pattern.detM1)}</span>
            </div>

            <div className="art-matrix-formula-box">
              <MathView
                math={stageView === 2 ? `${m1Latex}, \\quad ${m2Latex}` : m1Latex}
                displayMode={true}
              />
            </div>

            {stageView === 2 && (
              <div className="art-matrix-formula-box">
                <MathView math={m2m1Latex} displayMode={true} />
              </div>
            )}

            {isAdvanced && (
              <div className="art-insight-box">
                <span>
                  Successive reflection across two lines meeting at angle α yields a pure rotation by <strong>2α</strong> with determinant <strong>(−1)(−1) = +1</strong>.
                </span>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
