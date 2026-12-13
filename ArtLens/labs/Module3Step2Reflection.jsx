import React, { useState, useMemo } from 'react';
import {
  FlipHorizontal2,
  Sliders,
  RotateCcw,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import { formatCoord } from '../math/shapes.js';
import {
  generateReflectionPattern,
  format2x2MatrixLatex,
  degToRad
} from '../math/patternTransforms.js';

const SVG_SIZE = 500;
const PAD = 36;
const PLOT_SIZE = SVG_SIZE - PAD * 2;
const BOUND = 5.5;

const toSvgX = (x) => PAD + ((x + BOUND) / (2 * BOUND)) * PLOT_SIZE;
const toSvgY = (y) => PAD + ((BOUND - y) / (2 * BOUND)) * PLOT_SIZE;

function buildClosedPath(pts) {
  if (!pts || pts.length < 2) return '';
  return (
    pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p[0]).toFixed(2)} ${toSvgY(p[1]).toFixed(2)}`)
      .join(' ') + ' Z'
  );
}

function buildOpenPath(pts) {
  if (!pts || pts.length < 2) return '';
  return pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p[0]).toFixed(2)} ${toSvgY(p[1]).toFixed(2)}`)
    .join(' ');
}

function getMirrorLineEndpoints(mode, angleDeg) {
  if (mode === 'x') return [[-BOUND, 0], [BOUND, 0]];
  if (mode === 'y') return [[0, -BOUND], [0, BOUND]];
  if (mode === 'origin') return null;
  const rad = degToRad(angleDeg);
  const dx = BOUND * Math.cos(rad);
  const dy = BOUND * Math.sin(rad);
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
  const [openQaIdx, setOpenQaIdx] = useState(null);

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

  const mirror1 = getMirrorLineEndpoints(axis1Mode, axis1Deg);
  const mirror2 = stageView === 2 ? getMirrorLineEndpoints(axis2Mode, axis2Deg) : null;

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

  const studentQuestions = [
    {
      q: 'Does reflection change the size or area of the original shape?',
      a: `No! Every reflection matrix M is orthogonal with |det(M)| = |${formatCoord(pattern.detM1)}| = 1. Lengths, angles, and areas are completely preserved—only orientation (handedness) reverses.`
    },
    {
      q: 'What happens when a shape is reflected twice about the same axis?',
      a: 'It returns to the exact original position! Algebraically, M² = I (the 2 × 2 identity matrix), meaning every reflection matrix is its own inverse.'
    },
    {
      q: 'What happens when a shape is reflected successively about two perpendicular axes?',
      a: 'Reflecting across the x-axis and then the y-axis yields M_y M_x = [[-1, 0], [0, -1]] = -I, which is equivalent to rotating the shape by 180° around the origin!'
    }
  ];

  return (
    <div className="art2-step-container">
      {/* Stage & Shape Presets Strip */}
      <div className="art2-presets-card glass-level-2">
        <div className="art2-presets-header">
          <span className="art-card-title">
            <Sparkles size={15} style={{ color: 'var(--accent-primary, #C59B67)' }} />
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
              <FlipHorizontal2 size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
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

              {/* Subtle Coordinate Axes */}
              <line x1={toSvgX(0)} y1={PAD} x2={toSvgX(0)} y2={SVG_SIZE - PAD} className="art-grid-line" />
              <line x1={PAD} y1={toSvgY(0)} x2={SVG_SIZE - PAD} y2={toSvgY(0)} className="art-grid-line" />

              {/* Axis 1 Mirror Line */}
              {mirror1 && stageView >= 1 && (
                <line
                  x1={toSvgX(mirror1[0][0])}
                  y1={toSvgY(mirror1[0][1])}
                  x2={toSvgX(mirror1[1][0])}
                  y2={toSvgY(mirror1[1][1])}
                  stroke="#C59B67"
                  strokeWidth={1.6}
                  strokeDasharray="6 4"
                />
              )}

              {/* Axis 2 Mirror Line */}
              {mirror2 && (
                <line
                  x1={toSvgX(mirror2[0][0])}
                  y1={toSvgY(mirror2[0][1])}
                  x2={toSvgX(mirror2[1][0])}
                  y2={toSvgY(mirror2[1][1])}
                  stroke="#8B5CF6"
                  strokeWidth={1.6}
                  strokeDasharray="6 4"
                />
              )}

              {/* Rendered Reflected Shapes */}
              {visibleShapes.map((item, idx) => (
                <g key={`ref-${idx}`}>
                  <path
                    d={buildClosedPath(item.points)}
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
                        d={buildOpenPath(seg)}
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
                  d={buildClosedPath(pattern.basePoints)}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth={2.8}
                  strokeDasharray="4 3"
                />
              )}

              <circle cx={toSvgX(0)} cy={toSvgY(0)} r={3.5} className="art-origin-dot" />
            </svg>

            {reflectTwiceTest && (
              <div className="art2-commutative-box">
                <div className="art2-commutative-header">
                  <span className="art2-commutative-title">
                    <CheckCircle2 size={15} style={{ color: '#10B981' }} />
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

          {/* Questions for Students (balanced under canvas) */}
          <section className="art-card" aria-label="Questions for Students">
            <div className="art-card-header">
              <span className="art-card-title">
                <HelpCircle size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Questions for Students</span>
              </span>
            </div>
            <div className="art3-qa-list">
              {studentQuestions.map((item, idx) => {
                const open = openQaIdx === idx;
                return (
                  <div key={`rqa-${idx}`} className="art3-qa-item">
                    <button
                      type="button"
                      className="art3-qa-trigger"
                      onClick={() => setOpenQaIdx(open ? null : idx)}
                      aria-expanded={open}
                    >
                      <span>{item.q}</span>
                      {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                    {open && <p className="art3-qa-answer">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT: Reflection Axis Controls, Rotation Doodle & Matrix */}
        <div className="art-right-col">
          <section className="art-card" aria-label="Reflection Matrix Controls">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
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
                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Mirror Line Angle (θ₁)</span>
                    <span className="art-slider-val">{axis1Deg}°</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={0}
                    max={180}
                    step={5}
                    value={axis1Deg}
                    onChange={(e) => setAxis1Deg(parseInt(e.target.value, 10))}
                  />
                </div>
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
                  <div className="art-slider-group">
                    <div className="art-slider-label-row">
                      <span>Second Mirror Angle (θ₂)</span>
                      <span className="art-slider-val">{axis2Deg}°</span>
                    </div>
                    <input
                      type="range"
                      className="art-slider"
                      min={0}
                      max={180}
                      step={5}
                      value={axis2Deg}
                      onChange={(e) => setAxis2Deg(parseInt(e.target.value, 10))}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Combine with Rotation for Symmetric Doodles */}
            {stageView >= 1 && (
              <div className="art2-two-sliders">
                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Combine w/ Rotations</span>
                    <span className="art-slider-val">{doodleRotations}×</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={1}
                    max={6}
                    step={1}
                    value={doodleRotations}
                    onChange={(e) => setDoodleRotations(parseInt(e.target.value, 10))}
                  />
                </div>
                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Doodle Step Angle</span>
                    <span className="art-slider-val">{doodleAngleDeg}°</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={15}
                    max={90}
                    step={15}
                    value={doodleAngleDeg}
                    onChange={(e) => setDoodleAngleDeg(parseInt(e.target.value, 10))}
                    disabled={doodleRotations <= 1}
                  />
                </div>
              </div>
            )}

            {/* Motif Position & Size */}
            <div className="art2-two-sliders">
              <div className="art-slider-group">
                <div className="art-slider-label-row">
                  <span>Motif X</span>
                  <span className="art-slider-val">{formatCoord(offsetX)}</span>
                </div>
                <input
                  type="range"
                  className="art-slider"
                  min={-3}
                  max={3}
                  step={0.25}
                  value={offsetX}
                  onChange={(e) => setOffsetX(parseFloat(e.target.value))}
                />
              </div>
              <div className="art-slider-group">
                <div className="art-slider-label-row">
                  <span>Motif Y</span>
                  <span className="art-slider-val">{formatCoord(offsetY)}</span>
                </div>
                <input
                  type="range"
                  className="art-slider"
                  min={-3}
                  max={3}
                  step={0.25}
                  value={offsetY}
                  onChange={(e) => setOffsetY(parseFloat(e.target.value))}
                />
              </div>
            </div>

            <div className="art-slider-group">
              <div className="art-slider-label-row">
                <span>Motif Size</span>
                <span className="art-slider-val">{formatCoord(size)}</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={1}
                max={3.5}
                step={0.2}
                value={size}
                onChange={(e) => setSize(parseFloat(e.target.value))}
              />
            </div>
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
