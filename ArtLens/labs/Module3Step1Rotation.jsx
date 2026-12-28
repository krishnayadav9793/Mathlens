import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  RotateCw,
  Sliders,
  Play,
  Pause,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import { formatCoord, pointsToMatrix, formatCoordinateMatrixLatex } from '../math/shapes.js';
import { ArtSlider } from '../components/ArtSlider.jsx';
import { stabilizeSymmetricBound } from '../utils/gridViewport.js';
import {
  generateRotationPattern,
  format2x2MatrixLatex,
  computeSymmetricPatternBound,
  computeNiceGridTicks
} from '../math/patternTransforms.js';

const SVG_SIZE = 500;
const PAD = 38;
const PLOT_SIZE = SVG_SIZE - PAD * 2;

const mapToSvgX = (x, bound) => PAD + ((x + bound) / (2 * bound)) * PLOT_SIZE;
const mapToSvgY = (y, bound) => PAD + ((bound - y) / (2 * bound)) * PLOT_SIZE;

function buildPath(pts, bound) {
  if (!pts || pts.length < 2) return '';
  return (
    pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapToSvgX(p[0], bound).toFixed(2)} ${mapToSvgY(p[1], bound).toFixed(2)}`)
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

  const boundRef = useRef(5);
  const bound = useMemo(() => {
    const raw = computeSymmetricPatternBound(pattern.shapes, { minBound: 3.6, marginRatio: 0.02 });
    const next = stabilizeSymmetricBound(boundRef.current, raw, 4);
    boundRef.current = next;
    return next;
  }, [pattern.shapes]);
  const gridTicks = useMemo(() => computeNiceGridTicks(bound), [bound]);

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

  return (
    <div className="art2-step-container">
      {/* Shape Preset Strip */}
      <div className="art2-presets-card">
        <div className="art2-presets-header">
          <span className="art-card-title">
            <Sparkles size={15} className="art-accent-icon" />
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
              <RotateCw size={16} className="art-accent-icon" />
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
                  {gridTicks.map((t) => {
                    const sx = mapToSvgX(t, bound);
                    const sy = mapToSvgY(t, bound);
                    const isAxis = t === 0;
                    return (
                      <g key={`rot-grid-${t}`}>
                        <line
                          x1={sx}
                          y1={PAD}
                          x2={sx}
                          y2={SVG_SIZE - PAD}
                          className={isAxis ? 'art-axis-line' : 'art-grid-line'}
                          strokeDasharray={isAxis ? '4 4' : undefined}
                        />
                        <line
                          x1={PAD}
                          y1={sy}
                          x2={SVG_SIZE - PAD}
                          y2={sy}
                          className={isAxis ? 'art-axis-line' : 'art-grid-line'}
                          strokeDasharray={isAxis ? '4 4' : undefined}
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
              )}

              {pattern.shapes.map((item) => {
                const isInspected = item.index === safeActiveIdx;
                return (
                  <path
                    key={`rot-${item.index}`}
                    d={buildPath(item.points, bound)}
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
                  <circle cx={mapToSvgX(0, bound)} cy={mapToSvgY(0, bound)} r={7} fill="none" stroke="var(--text-primary)" strokeWidth={1.1} strokeOpacity={0.5} />
                  <circle cx={mapToSvgX(0, bound)} cy={mapToSvgY(0, bound)} r={3.2} className="art-origin-dot" />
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
        </div>

        {/* RIGHT: Sliders + Matrix */}
        <div className="art-right-col">
          {/* Sliders Card */}
          <section className="art-card" aria-label="Rotation Sliders">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} className="art-accent-icon" />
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

            <ArtSlider
              label="Rotation Angle (θ)"
              valueDisplay={`θ = ${angleDeg}°`}
              min={5}
              max={180}
              step={5}
              value={angleDeg}
              onChange={(val) => setAngleDeg(Math.round(val))}
              ariaLabel="Rotation angle theta"
            />

            <ArtSlider
              label="Number of Rotations (Shapes)"
              valueDisplay={`${count} shapes`}
              min={1}
              max={36}
              step={1}
              value={count}
              onChange={(val) => setCount(Math.round(val))}
              ariaLabel="Number of rotations"
            />

            <ArtSlider
              label="Shape Size"
              valueDisplay={formatCoord(size)}
              min={1.2}
              max={4.8}
              step={0.2}
              value={size}
              onChange={setSize}
              ariaLabel="Shape size"
            />

            {shapeType === 'ellipse' && (
              <ArtSlider
                label="Ellipse Width Ratio"
                valueDisplay={formatCoord(aspectRatio)}
                min={0.15}
                max={0.85}
                step={0.05}
                value={aspectRatio}
                onChange={setAspectRatio}
                ariaLabel="Ellipse width ratio"
              />
            )}

            <div className="art2-two-sliders">
              <ArtSlider
                label="Offset X"
                valueDisplay={formatCoord(offsetX)}
                min={-3}
                max={3}
                step={0.25}
                value={offsetX}
                onChange={setOffsetX}
                ariaLabel="Base shape X offset"
              />

              <ArtSlider
                label="Offset Y"
                valueDisplay={formatCoord(offsetY)}
                min={-3}
                max={3}
                step={0.25}
                value={offsetY}
                onChange={setOffsetY}
                ariaLabel="Base shape Y offset"
              />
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
