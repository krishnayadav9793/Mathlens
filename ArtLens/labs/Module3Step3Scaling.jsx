import React, { useState, useMemo, useEffect } from 'react';
import {
  Minimize2,
  Sliders,
  Play,
  Pause,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import { formatCoord } from '../math/shapes.js';
import {
  generateNestedScalingPattern,
  format2x2MatrixLatex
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

const SCALING_SHAPES = [
  { id: 'square', label: 'Square' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'polygon', label: 'Pentagon' },
  { id: 'circle', label: 'Circle' },
  { id: 'ellipse', label: 'Ellipse' },
  { id: 'petal', label: 'Petal' },
  { id: 'star', label: 'Star' }
];

export default function Module3Step3Scaling({ isAdvanced = false }) {
  const [shapeType, setShapeType] = useState('square');
  const [combineRotation, setCombineRotation] = useState(true);
  const [independentAxes, setIndependentAxes] = useState(false);
  const [sx, setSx] = useState(0.77);
  const [sy, setSy] = useState(0.77);
  const [angleDeg, setAngleDeg] = useState(12);
  const [iterations, setIterations] = useState(12);
  const [size, setSize] = useState(4.6);
  const [inspectedK, setInspectedK] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);

  const effectiveSy = independentAxes ? sy : sx;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setInspectedK((prev) => (prev + 1) % Math.max(1, iterations));
    }, 420);
    return () => clearInterval(timer);
  }, [isPlaying, iterations]);

  const pattern = useMemo(
    () =>
      generateNestedScalingPattern({
        shapeType,
        sx,
        sy: effectiveSy,
        angleDeg,
        iterations,
        combineRotation,
        size
      }),
    [shapeType, sx, effectiveSy, angleDeg, iterations, combineRotation, size]
  );

  const safeK = Math.min(inspectedK, Math.max(0, pattern.shapes.length - 1));
  const activeShape = pattern.shapes[safeK] || pattern.shapes[0];

  const handleReset = () => {
    setShapeType('square');
    setCombineRotation(true);
    setIndependentAxes(false);
    setSx(0.77);
    setSy(0.77);
    setAngleDeg(12);
    setIterations(12);
    setSize(4.6);
    setInspectedK(1);
    setIsPlaying(false);
  };

  const sLatex = format2x2MatrixLatex(pattern.S, 'S');
  const stepLatex = combineRotation
    ? format2x2MatrixLatex(pattern.stepTransform, `R(${angleDeg}^\\circ)S`)
    : sLatex;
  const powerLatex = activeShape
    ? format2x2MatrixLatex(
        activeShape.matrix,
        combineRotation ? `[R(${angleDeg}^\\circ)S]^{${safeK}}` : `S^{${safeK}}`
      )
    : '';

  return (
    <div className="art2-step-container">
      {/* Shape Selector Strip */}
      <div className="art2-presets-card glass-level-2">
        <div className="art2-presets-header">
          <span className="art-card-title">
            <Sparkles size={15} style={{ color: 'var(--accent-primary, #C59B67)' }} />
            <span>Select Base Shape for Nested Iteration</span>
          </span>
          <span className="art2-preset-hint">
            Default: Square with s = 0.77, θ = 12° (PDF Page 5 spiral)
          </span>
        </div>

        <div className="art2-preset-pills">
          {SCALING_SHAPES.map((item) => (
            <button
              key={`sc-${item.id}`}
              type="button"
              className={`art-shape-pill ${shapeType === item.id ? 'active' : ''}`}
              onClick={() => setShapeType(item.id)}
            >
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-Column Workbench */}
      <div className="art-workbench-grid">
        {/* LEFT: Nested Self-Similar Canvas */}
        <section className="art-card" aria-label="Nested Scaling Coordinate Plane">
          <div className="art-card-header">
            <span className="art-card-title">
              <Minimize2 size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
              <span>
                {combineRotation
                  ? 'Nested Spiral: Aₖ = [R(θ)S]ᵏ A'
                  : 'Concentric Scaling: Aₖ = Sᵏ A'}
              </span>
            </span>

            <div className="art-toggle-row">
              <button
                type="button"
                className={`art-mini-toggle ${combineRotation ? 'active' : ''}`}
                onClick={() => setCombineRotation((v) => !v)}
              >
                {combineRotation ? 'Scale + Rotate' : 'Scale Only'}
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${independentAxes ? 'active' : ''}`}
                onClick={() => setIndependentAxes((v) => !v)}
              >
                {independentAxes ? 'sₓ ≠ sᵧ' : 'Uniform s'}
              </button>
            </div>
          </div>

          <div className="art-board-wrapper">
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="art-board-svg"
              role="img"
              aria-label="Nested scaling spiral pattern"
            >
              <rect x={PAD} y={PAD} width={PLOT_SIZE} height={PLOT_SIZE} rx={10} className="art-plot-bg" />

              {pattern.shapes.map((item) => {
                const isInspected = item.k === safeK;
                return (
                  <path
                    key={`nest-${item.k}`}
                    d={buildClosedPath(item.points)}
                    fill="none"
                    stroke={item.color}
                    strokeWidth={isInspected ? 2.8 : 1.75}
                    strokeOpacity={isInspected ? 1 : 0.85}
                    strokeLinejoin="round"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setInspectedK(item.k)}
                  />
                );
              })}

              <circle cx={toSvgX(0)} cy={toSvgY(0)} r={2.8} className="art-origin-dot" />
            </svg>

            {/* Iteration Selector Chips */}
            <div className="art-point-chips">
              {pattern.shapes.map((item) => (
                <button
                  key={`kchip-${item.k}`}
                  type="button"
                  className={`art-point-chip ${item.k === safeK ? 'active' : ''}`}
                  onClick={() => setInspectedK(item.k)}
                  style={{ borderLeftWidth: '3px', borderLeftColor: item.color }}
                >
                  A{item.k}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT: Sliders + Iterative Matrix Power Readout */}
        <div className="art-right-col">
          <section className="art-card" aria-label="Scaling and Rotation Controls">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Scaling Factor, Angle &amp; Iterations</span>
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
                <span>{independentAxes ? 'Horizontal Scale (sₓ)' : 'Scaling Factor (s)'}</span>
                <span className="art-slider-val">{sx.toFixed(2)}</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={0.45}
                max={1.1}
                step={0.01}
                value={sx}
                onChange={(e) => setSx(parseFloat(e.target.value))}
                aria-label="Scaling factor"
              />
            </div>

            {independentAxes && (
              <div className="art-slider-group">
                <div className="art-slider-label-row">
                  <span>Vertical Scale (sᵧ)</span>
                  <span className="art-slider-val">{sy.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  className="art-slider"
                  min={0.45}
                  max={1.1}
                  step={0.01}
                  value={sy}
                  onChange={(e) => setSy(parseFloat(e.target.value))}
                  aria-label="Vertical scaling factor"
                />
              </div>
            )}

            {combineRotation && (
              <div className="art-slider-group">
                <div className="art-slider-label-row">
                  <span>Rotation Angle per Step (θ)</span>
                  <span className="art-slider-val">θ = {angleDeg}°</span>
                </div>
                <input
                  type="range"
                  className="art-slider"
                  min={-45}
                  max={45}
                  step={1}
                  value={angleDeg}
                  onChange={(e) => setAngleDeg(parseInt(e.target.value, 10))}
                  aria-label="Nested rotation angle"
                />
              </div>
            )}

            <div className="art-slider-group">
              <div className="art-slider-label-row">
                <span>Number of Nested Shapes (K)</span>
                <span className="art-slider-val">{iterations} shapes</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={1}
                max={24}
                step={1}
                value={iterations}
                onChange={(e) => setIterations(parseInt(e.target.value, 10))}
                aria-label="Number of nested iterations"
              />
            </div>

            <div className="art-slider-group">
              <div className="art-slider-label-row">
                <span>Initial Shape Size (A₀)</span>
                <span className="art-slider-val">{formatCoord(size)}</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={2}
                max={5}
                step={0.2}
                value={size}
                onChange={(e) => setSize(parseFloat(e.target.value))}
                aria-label="Initial shape size"
              />
            </div>
          </section>

          {/* Matrix Powers Card */}
          <section className="art-card" aria-label="Scaling Transformation Matrices">
            <div className="art-card-header">
              <span className="art-card-title">
                <span>Iterative Matrix Transformations</span>
              </span>
              <span className="badge-tag-mini">Inspecting k = {safeK}</span>
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={stepLatex} displayMode={true} />
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={powerLatex} displayMode={true} />
            </div>

            <div className="art-insight-box">
              {isAdvanced ? (
                <span>
                  Because <strong>det(R(θ)S) = sₓ sᵧ = {formatCoord(sx * effectiveSy, 3)}</strong>, each successive iteration scales area by <strong>({formatCoord(sx * effectiveSy, 3)})ᵏ</strong> while twisting by <strong>k·{combineRotation ? angleDeg : 0}°</strong>—generating a discrete logarithmic spiral.
                </span>
              ) : (
                <span>
                  Multiplying the shape matrix by <strong>S</strong> shrinks (or grows) it, and combining <strong>R(θ)S</strong> twists every nested copy by <strong>{combineRotation ? angleDeg : 0}°</strong>, turning a simple square into self-similar spiral art!
                </span>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
