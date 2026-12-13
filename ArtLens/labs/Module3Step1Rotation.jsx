import React, { useState, useMemo, useEffect } from 'react';
import {
  RotateCw,
  Sliders,
  Play,
  Pause,
  RotateCcw,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Sparkles
} from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import { formatCoord, pointsToMatrix, formatCoordinateMatrixLatex } from '../math/shapes.js';
import {
  generateRotationPattern,
  format2x2MatrixLatex
} from '../math/patternTransforms.js';

const SVG_SIZE = 500;
const PAD = 36;
const PLOT_SIZE = SVG_SIZE - PAD * 2;
const BOUND = 5.5;

const toSvgX = (x) => PAD + ((x + BOUND) / (2 * BOUND)) * PLOT_SIZE;
const toSvgY = (y) => PAD + ((BOUND - y) / (2 * BOUND)) * PLOT_SIZE;

function buildPath(pts) {
  if (!pts || pts.length < 2) return '';
  return (
    pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p[0]).toFixed(2)} ${toSvgY(p[1]).toFixed(2)}`)
      .join(' ') + ' Z'
  );
}

const ROTATION_SHAPES = [
  { id: 'ellipse', label: 'Ellipse', defaultOffset: [0, 0], defaultSize: 3.8 },
  { id: 'circle', label: 'Circle', defaultOffset: [1.6, 0], defaultSize: 2.0 },
  { id: 'triangle', label: 'Triangle', defaultOffset: [0, 0], defaultSize: 3.6 },
  { id: 'petal', label: 'Petal', defaultOffset: [0, 1.7], defaultSize: 2.8 },
  { id: 'square', label: 'Square', defaultOffset: [0, 0], defaultSize: 3.4 },
  { id: 'star', label: 'Star', defaultOffset: [0, 0], defaultSize: 3.6 }
];

export default function Module3Step1Rotation({ isAdvanced = false }) {
  const [shapeType, setShapeType] = useState('ellipse');
  const [angleDeg, setAngleDeg] = useState(30);
  const [count, setCount] = useState(12);
  const [size, setSize] = useState(3.8);
  const [aspectRatio, setAspectRatio] = useState(0.32);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [showAxes, setShowAxes] = useState(true);
  const [showCenterDot, setShowCenterDot] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [openQaIdx, setOpenQaIdx] = useState(null);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % Math.max(1, count));
    }, 350);
    return () => clearInterval(timer);
  }, [isPlaying, count]);

  const pattern = useMemo(
    () =>
      generateRotationPattern({
        shapeType,
        angleDeg,
        count,
        size,
        aspectRatio,
        offsetX,
        offsetY
      }),
    [shapeType, angleDeg, count, size, aspectRatio, offsetX, offsetY]
  );

  const safeActiveIdx = Math.min(activeIndex, Math.max(0, pattern.shapes.length - 1));
  const inspectedShape = pattern.shapes[safeActiveIdx] || pattern.shapes[0];

  const handleSelectShape = (meta) => {
    setShapeType(meta.id);
    setSize(meta.defaultSize);
    setOffsetX(meta.defaultOffset[0]);
    setOffsetY(meta.defaultOffset[1]);
    setActiveIndex(0);
  };

  const handleReset = () => {
    setShapeType('ellipse');
    setAngleDeg(30);
    setCount(12);
    setSize(3.8);
    setAspectRatio(0.32);
    setOffsetX(0);
    setOffsetY(0);
    setActiveIndex(0);
    setIsPlaying(false);
  };

  const stepMatrixLatex = format2x2MatrixLatex(pattern.stepMatrix, `R(${angleDeg}^\\circ)`);
  const activeTransformLatex = inspectedShape
    ? `A_{${safeActiveIdx}} = R(${inspectedShape.angleDeg}^\\circ) A = ${format2x2MatrixLatex(inspectedShape.matrix, '').replace(/^ = /, '')}\\, A`
    : '';
  const coordLatex = inspectedShape
    ? formatCoordinateMatrixLatex(inspectedShape.points, `A_{${safeActiveIdx}}`, 5)
    : '';

  const coordMatrix = useMemo(
    () => (inspectedShape ? pointsToMatrix(inspectedShape.points) : [[], []]),
    [inspectedShape]
  );

  const fullTurnRotations = angleDeg > 0 ? Math.round((360 / angleDeg) * 100) / 100 : '∞';

  const studentQuestions = [
    {
      q: 'How does the artistic pattern change with the rotation angle θ?',
      a: `Smaller angles (e.g. 15° or 30°) pack petals/lobes closely into dense mandala rosettes, while larger angles (60°, 90°) create wider, more open geometric stars. When 360° is divisible by θ, the rotated shapes close back seamlessly onto the original A.`
    },
    {
      q: 'How many rotations of 30° are required to return to the original orientation?',
      a: `A full circle is 360°, so 360° ÷ 30° = 12 rotations return every vertex to its exact starting position (R(30°)^12 = I). Note that a centered ellipse also has 180° half-turn symmetry, so its outline already repeats after 6 steps!`
    }
  ];

  return (
    <div className="art2-step-container">
      {/* Shape Preset Strip */}
      <div className="art2-presets-card glass-level-2">
        <div className="art2-presets-header">
          <span className="art-card-title">
            <Sparkles size={15} style={{ color: 'var(--accent-primary, #C59B67)' }} />
            <span>Select Base Shape Matrix A</span>
          </span>
          <span className="art2-preset-hint">
            Default: Ellipse rotated 30° across 12 shapes (PDF Page 4 pattern)
          </span>
        </div>

        <div className="art2-preset-pills">
          {ROTATION_SHAPES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`art-shape-pill ${shapeType === item.id ? 'active' : ''}`}
              onClick={() => handleSelectShape(item)}
            >
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-Column Workbench */}
      <div className="art-workbench-grid">
        {/* LEFT: Rotation Pattern Canvas + Questions */}
        <div className="art2-left-col">
        <section className="art-card" aria-label="Rotation Pattern Coordinate Plane">
          <div className="art-card-header">
            <span className="art-card-title">
              <RotateCw size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
              <span>Cumulative Pattern: A ∪ R(θ)A ∪ R(2θ)A …</span>
            </span>

            <div className="art-toggle-row">
              <button
                type="button"
                className={`art-mini-toggle ${showAxes ? 'active' : ''}`}
                onClick={() => setShowAxes((v) => !v)}
              >
                Axes
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${showCenterDot ? 'active' : ''}`}
                onClick={() => setShowCenterDot((v) => !v)}
              >
                Origin
              </button>
            </div>
          </div>

          <div className="art-board-wrapper">
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="art-board-svg"
              role="img"
              aria-label="Cumulative rotation artistic pattern"
            >
              <rect x={PAD} y={PAD} width={PLOT_SIZE} height={PLOT_SIZE} rx={10} className="art-plot-bg" />

              {showAxes && (
                <g pointerEvents="none">
                  <line x1={toSvgX(0)} y1={PAD} x2={toSvgX(0)} y2={SVG_SIZE - PAD} className="art-axis-line" strokeDasharray="4 4" />
                  <line x1={PAD} y1={toSvgY(0)} x2={SVG_SIZE - PAD} y2={toSvgY(0)} className="art-axis-line" strokeDasharray="4 4" />
                </g>
              )}

              {pattern.shapes.map((item) => {
                const isInspected = item.index === safeActiveIdx;
                return (
                  <path
                    key={`rot-${item.index}`}
                    d={buildPath(item.points)}
                    fill="none"
                    stroke={item.color}
                    strokeWidth={isInspected ? 2.9 : 1.75}
                    strokeOpacity={isInspected ? 1 : 0.78}
                    strokeLinejoin="round"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setActiveIndex(item.index)}
                  />
                );
              })}

              {showCenterDot && (
                <g pointerEvents="none">
                  <circle cx={toSvgX(0)} cy={toSvgY(0)} r={7} fill="none" stroke="var(--text-primary)" strokeWidth={1.1} strokeOpacity={0.5} />
                  <circle cx={toSvgX(0)} cy={toSvgY(0)} r={3.2} className="art-origin-dot" />
                </g>
              )}
            </svg>

            {/* Copy selector chips */}
            <div className="art-point-chips">
              {pattern.shapes.slice(0, 18).map((item) => (
                <button
                  key={`chip-r-${item.index}`}
                  type="button"
                  className={`art-point-chip ${item.index === safeActiveIdx ? 'active' : ''}`}
                  onClick={() => setActiveIndex(item.index)}
                  style={{ borderLeftWidth: '3px', borderLeftColor: item.color }}
                >
                  A{item.index} ({item.angleDeg}°)
                </button>
              ))}
              {pattern.shapes.length > 18 && (
                <span className="art2-preset-hint">+{pattern.shapes.length - 18} more</span>
              )}
            </div>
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
                  <div key={`qa-${idx}`} className="art3-qa-item">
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

        {/* RIGHT: Sliders + Matrix */}
        <div className="art-right-col">
          {/* Sliders Card */}
          <section className="art-card" aria-label="Rotation Sliders">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Rotation Angle &amp; Count Controls</span>
              </span>
              <div className="art-toggle-row">
                <button
                  type="button"
                  className="art-btn primary"
                  onClick={() => setIsPlaying((p) => !p)}
                >
                  {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                  <span>{isPlaying ? 'Pause' : 'Step Play'}</span>
                </button>
                <button type="button" className="art-btn" onClick={handleReset}>
                  <RotateCcw size={13} />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="art-slider-group">
              <div className="art-slider-label-row">
                <span>Rotation Angle (θ)</span>
                <span className="art-slider-val">θ = {angleDeg}°</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={5}
                max={180}
                step={5}
                value={angleDeg}
                onChange={(e) => setAngleDeg(parseInt(e.target.value, 10))}
                aria-label="Rotation angle theta"
              />
            </div>

            <div className="art-slider-group">
              <div className="art-slider-label-row">
                <span>Number of Rotations (Shapes)</span>
                <span className="art-slider-val">{count} shapes</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={1}
                max={36}
                step={1}
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value, 10))}
                aria-label="Number of rotations"
              />
            </div>

            <div className="art-slider-group">
              <div className="art-slider-label-row">
                <span>Shape Size</span>
                <span className="art-slider-val">{formatCoord(size)}</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={1.2}
                max={4.8}
                step={0.2}
                value={size}
                onChange={(e) => setSize(parseFloat(e.target.value))}
                aria-label="Shape size"
              />
            </div>

            {shapeType === 'ellipse' && (
              <div className="art-slider-group">
                <div className="art-slider-label-row">
                  <span>Ellipse Width Ratio</span>
                  <span className="art-slider-val">{formatCoord(aspectRatio)}</span>
                </div>
                <input
                  type="range"
                  className="art-slider"
                  min={0.15}
                  max={0.85}
                  step={0.05}
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(parseFloat(e.target.value))}
                  aria-label="Ellipse width ratio"
                />
              </div>
            )}

            <div className="art2-two-sliders">
              <div className="art-slider-group">
                <div className="art-slider-label-row">
                  <span>Offset X</span>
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
                  aria-label="Base shape X offset"
                />
              </div>

              <div className="art-slider-group">
                <div className="art-slider-label-row">
                  <span>Offset Y</span>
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
                  aria-label="Base shape Y offset"
                />
              </div>
            </div>
          </section>

          {/* Rotation Matrix Display Card */}
          <section className="art-card" aria-label="Rotation Matrix Equations">
            <div className="art-card-header">
              <span className="art-card-title">
                <span>Rotation Matrix R(θ) &amp; Aₖ = R(kθ)A</span>
              </span>
              <span className="badge-tag-mini">360°/θ = {fullTurnRotations}</span>
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={stepMatrixLatex} displayMode={true} />
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={activeTransformLatex} displayMode={true} />
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={coordLatex} displayMode={true} />
            </div>

            {isAdvanced && inspectedShape && (
              <div className="art-matrix-table-wrap">
                <table className="art-matrix-table">
                  <thead>
                    <tr>
                      <th>A{safeActiveIdx}</th>
                      {inspectedShape.points.slice(0, 6).map((_, i) => (
                        <th key={`th-${i}`}>p{i + 1}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th>x</th>
                      {coordMatrix[0].slice(0, 6).map((v, i) => (
                        <td key={`x-${i}`}>{formatCoord(v)}</td>
                      ))}
                    </tr>
                    <tr>
                      <th>y</th>
                      {coordMatrix[1].slice(0, 6).map((v, i) => (
                        <td key={`y-${i}`}>{formatCoord(v)}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
