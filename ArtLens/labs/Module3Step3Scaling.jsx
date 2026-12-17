import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Minimize2,
  Sliders,
  Play,
  Pause,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import ArtSlider from '../components/ArtSlider.jsx';
import { stabilizeSymmetricBound } from '../utils/gridViewport.js';
import { formatCoord } from '../math/shapes.js';
import {
  generateNestedScalingPattern,
  format2x2MatrixLatex,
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

  const boundRef = useRef(5);
  const bound = useMemo(() => {
    const raw = computeSymmetricPatternBound(pattern.shapes, { minBound: 3.6, marginRatio: 0.02 });
    const next = stabilizeSymmetricBound(boundRef.current, raw, 4);
    boundRef.current = next;
    return next;
  }, [pattern.shapes]);
  const gridTicks = useMemo(() => computeNiceGridTicks(bound), [bound]);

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
      <div className="art2-presets-card">
        <div className="art2-presets-header">
          <span className="art-card-title">
            <Sparkles size={15} className="art-accent-icon" />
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
              <Minimize2 size={16} className="art-accent-icon" />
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

              <g pointerEvents="none">
                {gridTicks.map((t) => {
                  const sxTick = mapToSvgX(t, bound);
                  const syTick = mapToSvgY(t, bound);
                  const isAxis = t === 0;
                  return (
                    <g key={`scale-grid-${t}`}>
                      <line
                        x1={sxTick}
                        y1={PAD}
                        x2={sxTick}
                        y2={SVG_SIZE - PAD}
                        className={isAxis ? 'art-axis-line' : 'art-grid-line'}
                      />
                      <line
                        x1={PAD}
                        y1={syTick}
                        x2={SVG_SIZE - PAD}
                        y2={syTick}
                        className={isAxis ? 'art-axis-line' : 'art-grid-line'}
                      />
                      <text x={sxTick} y={SVG_SIZE - PAD + 15} textAnchor="middle" className="art-tick-label">
                        {t}
                      </text>
                      <text x={PAD - 8} y={syTick + 3.5} textAnchor="end" className="art-tick-label">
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

              {pattern.shapes.map((item) => {
                const isInspected = item.k === safeK;
                return (
                  <path
                    key={`nest-${item.k}`}
                    d={buildClosedPath(item.points, bound)}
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

              <circle cx={mapToSvgX(0, bound)} cy={mapToSvgY(0, bound)} r={2.8} className="art-origin-dot" />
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
                <Sliders size={16} className="art-accent-icon" />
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

            <ArtSlider
              label={independentAxes ? 'Horizontal Scale (sₓ)' : 'Scaling Factor (s)'}
              valueDisplay={sx.toFixed(2)}
              min={0.45}
              max={1.1}
              step={0.01}
              value={sx}
              onChange={setSx}
              ariaLabel="Scaling factor"
            />

            {independentAxes && (
              <ArtSlider
                label="Vertical Scale (sᵧ)"
                valueDisplay={sy.toFixed(2)}
                min={0.45}
                max={1.1}
                step={0.01}
                value={sy}
                onChange={setSy}
                ariaLabel="Vertical scaling factor"
              />
            )}

            {combineRotation && (
              <ArtSlider
                label="Rotation Angle per Step (θ)"
                valueDisplay={`θ = ${angleDeg}°`}
                min={-45}
                max={45}
                step={1}
                value={angleDeg}
                onChange={setAngleDeg}
                ariaLabel="Nested rotation angle"
              />
            )}

            <ArtSlider
              label="Number of Nested Shapes (K)"
              valueDisplay={`${iterations} shapes`}
              min={1}
              max={24}
              step={1}
              value={iterations}
              onChange={setIterations}
              ariaLabel="Number of nested iterations"
            />

            <ArtSlider
              label="Initial Shape Size (A₀)"
              valueDisplay={formatCoord(size)}
              min={2}
              max={5}
              step={0.2}
              value={size}
              onChange={setSize}
              ariaLabel="Initial shape size"
            />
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
