import React, { useState, useMemo, useEffect, useId } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Sliders,
  Compass,
  Sparkles,
  Activity
} from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import { formatCoord } from '../math/shapes.js';
import {
  VECTOR_ADDITION_PRESETS,
  evaluateVectorAdditionAt,
  generateVectorAdditionCurve
} from '../math/shapeAddition.js';

const SVG_SIZE = 500;
const PAD = 38;
const PLOT_SIZE = SVG_SIZE - PAD * 2;

export default function Module2Step2VectorAddition({ isAdvanced = false }) {
  const uid = useId().replace(/:/g, '');
  const defaultPreset = VECTOR_ADDITION_PRESETS[0];

  const [R, setR] = useState(defaultPreset.R);
  const [r, setr] = useState(defaultPreset.r);
  const [n, setN] = useState(defaultPreset.n);
  const [a, setA] = useState(defaultPreset.a);
  const [b, setB] = useState(defaultPreset.b);
  const [activePresetId, setActivePresetId] = useState(defaultPreset.id);

  // Animation & angle t state
  const [tRad, setTRad] = useState(Math.PI / 6);
  const [isPlaying, setIsPlaying] = useState(false);

  // Display toggles
  const [showDottedCircles, setShowDottedCircles] = useState(true);
  const [showVectors, setShowVectors] = useState(true);
  const [showEpicycle, setShowEpicycle] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId;
    let lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      setTRad((prev) => {
        const next = prev + dt * 0.9;
        return next > Math.PI * 2 ? next - Math.PI * 2 : next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const curveData = useMemo(
    () => generateVectorAdditionCurve({ R, r, n, a, b, numPoints: 420 }),
    [R, r, n, a, b]
  );

  const currentEval = useMemo(
    () => evaluateVectorAdditionAt({ t: tRad, R, r, n, a, b }),
    [tRad, R, r, n, a, b]
  );

  const bound = useMemo(() => {
    return Math.max(4.5, Math.ceil(curveData.maxExtent * 1.12));
  }, [curveData.maxExtent]);

  const toSvgX = (x) => PAD + ((x + bound) / (2 * bound)) * PLOT_SIZE;
  const toSvgY = (y) => PAD + ((bound - y) / (2 * bound)) * PLOT_SIZE;

  const buildPath = (pts) => {
    if (!pts || pts.length < 2) return '';
    return pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p[0]).toFixed(2)} ${toSvgY(p[1]).toFixed(2)}`)
      .join(' ');
  };

  const fullCurveD = useMemo(() => buildPath(curveData.curvePoints), [curveData.curvePoints, bound]);
  const circle1D = useMemo(() => buildPath(curveData.circle1Points), [curveData.circle1Points, bound]);
  const circle2D = useMemo(() => buildPath(curveData.circle2Points), [curveData.circle2Points, bound]);

  const partialTraceD = useMemo(() => {
    const frac = Math.max(0, Math.min(1, tRad / (2 * Math.PI)));
    const count = Math.max(2, Math.round(frac * curveData.curvePoints.length));
    return buildPath(curveData.curvePoints.slice(0, count));
  }, [curveData.curvePoints, tRad, bound]);

  const applyPreset = (preset) => {
    setActivePresetId(preset.id);
    setR(preset.R);
    setr(preset.r);
    setN(preset.n);
    setA(preset.a);
    setB(preset.b);
  };

  const handleReset = () => {
    applyPreset(defaultPreset);
    setTRad(Math.PI / 6);
    setIsPlaying(false);
  };

  const isWeighted = Math.abs(a - 1) > 0.001 || Math.abs(b - 1) > 0.001;

  // Sampled columns for matrix connection
  const sampleAngles = [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4, Math.PI];
  const sampleLabels = ['0', 'π/4', 'π/2', '3π/4', 'π'];
  const sampledCols = useMemo(
    () => sampleAngles.map((ang) => evaluateVectorAdditionAt({ t: ang, R, r, n, a, b })),
    [R, r, n, a, b]
  );

  const formulaLatex = isWeighted
    ? `\\mathbf{r}(t) = ${formatCoord(a)}\\,\\mathbf{r}_1(t) + ${formatCoord(b)}\\,\\mathbf{r}_2(t) = \\begin{pmatrix} ${formatCoord(a * R)}\\cos t + ${formatCoord(b * r)}\\cos(${n}t) \\\\ ${formatCoord(a * R)}\\sin t + ${formatCoord(b * r)}\\sin(${n}t) \\end{pmatrix}`
    : `\\mathbf{r}(t) = \\mathbf{r}_1(t) + \\mathbf{r}_2(t) = \\begin{pmatrix} ${formatCoord(R)}\\cos t + ${formatCoord(r)}\\cos(${n}t) \\\\ ${formatCoord(R)}\\sin t + ${formatCoord(r)}\\sin(${n}t) \\end{pmatrix}`;

  const liveEvalLatex = `\\mathbf{r}(t) = ${isWeighted ? `${formatCoord(a)}` : ''}\\begin{pmatrix} ${formatCoord(currentEval.r1[0])} \\\\ ${formatCoord(currentEval.r1[1])} \\end{pmatrix} + ${isWeighted ? `${formatCoord(b)}` : ''}\\begin{pmatrix} ${formatCoord(currentEval.r2[0])} \\\\ ${formatCoord(currentEval.r2[1])} \\end{pmatrix} = \\begin{pmatrix} ${formatCoord(currentEval.sum[0])} \\\\ ${formatCoord(currentEval.sum[1])} \\end{pmatrix}`;

  const tickStep = bound > 7 ? 2 : 1;
  const ticks = [];
  for (let v = -Math.floor(bound); v <= Math.floor(bound); v += tickStep) {
    ticks.push(v);
  }

  const p0x = toSvgX(0);
  const p0y = toSvgY(0);
  const p1x = toSvgX(currentEval.scaledR1[0]);
  const p1y = toSvgY(currentEval.scaledR1[1]);
  const pSumX = toSvgX(currentEval.sum[0]);
  const pSumY = toSvgY(currentEval.sum[1]);
  const r2SvgRadius = (Math.abs(b * r) / (2 * bound)) * PLOT_SIZE;

  return (
    <div className="art2-step-container">
      {/* Presets Strip */}
      <div className="art2-presets-card glass-level-2">
        <div className="art2-presets-header">
          <span className="art-card-title">
            <Sparkles size={15} style={{ color: 'var(--accent-primary, #C59B67)' }} />
            <span>Parametric Vector Addition Presets</span>
          </span>
          <span className="art2-preset-hint">
            Default n = 5 reproduces the dotted-circle epitrochoid pattern
          </span>
        </div>

        <div className="art2-preset-pills">
          {VECTOR_ADDITION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`art-shape-pill ${activePresetId === preset.id ? 'active' : ''}`}
              onClick={() => applyPreset(preset)}
            >
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Responsive 2-Column Workbench */}
      <div className="art-workbench-grid">
        {/* LEFT: Parametric Coordinate Plot */}
        <section className="art-card" aria-label="Coordinate Vector Addition Plot">
          <div className="art-card-header">
            <span className="art-card-title">
              <Compass size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
              <span>r(t) = a·r₁(t) + b·r₂(t) Plane</span>
            </span>

            <div className="art-toggle-row">
              <button
                type="button"
                className={`art-mini-toggle ${showDottedCircles ? 'active' : ''}`}
                onClick={() => setShowDottedCircles((v) => !v)}
              >
                Dotted Circles
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${showVectors ? 'active' : ''}`}
                onClick={() => setShowVectors((v) => !v)}
              >
                Vectors
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${showEpicycle ? 'active' : ''}`}
                onClick={() => setShowEpicycle((v) => !v)}
              >
                Epicycle
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${showGrid ? 'active' : ''}`}
                onClick={() => setShowGrid((v) => !v)}
              >
                Grid
              </button>
            </div>
          </div>

          <div className="art-board-wrapper">
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="art-board-svg"
              role="img"
              aria-label="Parametric Vector Addition Curve"
            >
              <defs>
                <marker
                  id={`vec-r1-${uid}`}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#3B82F6" />
                </marker>
                <marker
                  id={`vec-r2-${uid}`}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#C59B67" />
                </marker>
                <marker
                  id={`vec-sum-${uid}`}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#8B5CF6" />
                </marker>
              </defs>

              <rect
                x={PAD}
                y={PAD}
                width={PLOT_SIZE}
                height={PLOT_SIZE}
                rx={10}
                className="art-plot-bg"
              />

              {/* Grid Lines & Axes */}
              {showGrid &&
                ticks.map((v) => {
                  const sx = toSvgX(v);
                  const sy = toSvgY(v);
                  const isAxis = v === 0;
                  return (
                    <g key={`g-${v}`}>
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
                    </g>
                  );
                })}

              {!showGrid && (
                <g>
                  <line x1={p0x} y1={PAD} x2={p0x} y2={SVG_SIZE - PAD} className="art-axis-line" />
                  <line x1={PAD} y1={p0y} x2={SVG_SIZE - PAD} y2={p0y} className="art-axis-line" />
                </g>
              )}

              <text x={SVG_SIZE - PAD + 13} y={p0y + 4} className="art-axis-title">
                x
              </text>
              <text x={p0x} y={PAD - 12} textAnchor="middle" className="art-axis-title">
                y
              </text>

              {/* Original Dotted Circles */}
              {showDottedCircles && (
                <g>
                  <path
                    d={circle1D}
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth={1.6}
                    strokeDasharray="4 4"
                    strokeOpacity={0.7}
                  />
                  <path
                    d={circle2D}
                    fill="none"
                    stroke="#C59B67"
                    strokeWidth={1.6}
                    strokeDasharray="4 4"
                    strokeOpacity={0.75}
                  />
                </g>
              )}

              {/* Full Resultant Curve */}
              <path
                d={fullCurveD}
                fill="none"
                stroke="#8B5CF6"
                strokeWidth={2.5}
                strokeOpacity={showVectors ? 0.36 : 0.92}
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {/* Active Traced Curve up to t */}
              {showVectors && (
                <path
                  d={partialTraceD}
                  fill="none"
                  stroke="#8B5CF6"
                  strokeWidth={2.8}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}

              {/* Moving Epicycle Circle centered at a*r1(t) */}
              {showVectors && showEpicycle && r2SvgRadius > 1 && (
                <circle
                  cx={p1x}
                  cy={p1y}
                  r={r2SvgRadius}
                  fill="none"
                  stroke="#C59B67"
                  strokeWidth={1.2}
                  strokeDasharray="3 3"
                  strokeOpacity={0.55}
                />
              )}

              {/* Tip-to-Tail Vector Addition Arrows */}
              {showVectors && (
                <g>
                  {/* a * r1(t) */}
                  <line
                    x1={p0x}
                    y1={p0y}
                    x2={p1x}
                    y2={p1y}
                    stroke="#3B82F6"
                    strokeWidth={2.3}
                    markerEnd={`url(#vec-r1-${uid})`}
                  />
                  {/* b * r2(t) from tip of r1 */}
                  <line
                    x1={p1x}
                    y1={p1y}
                    x2={pSumX}
                    y2={pSumY}
                    stroke="#C59B67"
                    strokeWidth={2.3}
                    markerEnd={`url(#vec-r2-${uid})`}
                  />
                  {/* Resultant r(t) */}
                  <line
                    x1={p0x}
                    y1={p0y}
                    x2={pSumX}
                    y2={pSumY}
                    stroke="#8B5CF6"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                    markerEnd={`url(#vec-sum-${uid})`}
                  />

                  <circle cx={p1x} cy={p1y} r={4} fill="#3B82F6" stroke="#fff" strokeWidth={1.3} />
                  <circle cx={pSumX} cy={pSumY} r={5.5} fill="#8B5CF6" stroke="#fff" strokeWidth={1.6} />
                </g>
              )}

              <circle cx={p0x} cy={p0y} r={3.5} className="art-origin-dot" />
            </svg>

            {/* Legend */}
            <div className="art2-legend-strip">
              <span className="art2-legend-item">
                <span className="art2-legend-swatch" style={{ backgroundColor: '#3B82F6' }} />
                <span>a·r₁(t) (Circle 1, R = {formatCoord(Math.abs(a * R))})</span>
              </span>
              <span className="art2-legend-item">
                <span className="art2-legend-swatch" style={{ backgroundColor: '#C59B67' }} />
                <span>b·r₂(t) (Circle 2, r = {formatCoord(Math.abs(b * r))}, n = {n})</span>
              </span>
              <span className="art2-legend-item">
                <span className="art2-legend-swatch" style={{ backgroundColor: '#8B5CF6' }} />
                <span>r(t) = a·r₁(t) + b·r₂(t)</span>
              </span>
            </div>
          </div>
        </section>

        {/* RIGHT: Sliders + Live Vector Equations & Matrix */}
        <div className="art-right-col">
          {/* Sliders Card */}
          <section className="art-card" aria-label="Parametric Circle & Linear Combination Sliders">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Circle Radii, Frequency &amp; Weights</span>
              </span>
              <button type="button" className="art-btn" onClick={handleReset}>
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            </div>

            {/* 1. Radius of First Circle (R) */}
            <div className="art-slider-group">
              <div className="art-slider-label-row">
                <span>1. Radius of First Circle (R)</span>
                <span className="art-slider-val">R = {formatCoord(R)}</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={0.5}
                max={5}
                step={0.1}
                value={R}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setR(parseFloat(e.target.value));
                }}
                aria-label="Radius of First circle"
              />
            </div>

            {/* 2. Radius of Second Circle (r) */}
            <div className="art-slider-group">
              <div className="art-slider-label-row">
                <span>2. Radius of Second Circle (r)</span>
                <span className="art-slider-val">r = {formatCoord(r)}</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={0.2}
                max={3.5}
                step={0.1}
                value={r}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setr(parseFloat(e.target.value));
                }}
                aria-label="Radius of Second circle"
              />
            </div>

            {/* 3. Frequency Parameter (n) */}
            <div className="art-slider-group">
              <div className="art-slider-label-row">
                <span>3. Frequency Parameter (n)</span>
                <span className="art-slider-val">n = {n} ({Math.abs(n - 1)} loops)</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={-8}
                max={12}
                step={1}
                value={n}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setN(parseInt(e.target.value, 10));
                }}
                aria-label="Frequency parameter n"
              />
            </div>

            {/* Weighted Addition (Linear Combinations): r(t) = a*r1(t) + b*r2(t) */}
            <div className="art2-weights-box">
              <div className="art2-weights-header">
                <span className="art2-sub-label">
                  Weighted Linear Combination: r(t) = a·r₁(t) + b·r₂(t)
                </span>
                {isWeighted && (
                  <button
                    type="button"
                    className="art-mini-toggle"
                    onClick={() => {
                      setA(1);
                      setB(1);
                    }}
                  >
                    Set a = b = 1
                  </button>
                )}
              </div>

              <div className="art2-two-sliders">
                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Weight a</span>
                    <span className="art-slider-val">a = {formatCoord(a)}</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={-2}
                    max={2}
                    step={0.1}
                    value={a}
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setA(parseFloat(e.target.value));
                    }}
                    aria-label="Weight a"
                  />
                </div>

                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Weight b</span>
                    <span className="art-slider-val">b = {formatCoord(b)}</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={-2}
                    max={2}
                    step={0.1}
                    value={b}
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setB(parseFloat(e.target.value));
                    }}
                    aria-label="Weight b"
                  />
                </div>
              </div>
            </div>

            {/* Angle t Animation & Scrubber */}
            <div className="art2-anim-row">
              <button
                type="button"
                className="art-btn primary"
                onClick={() => setIsPlaying((p) => !p)}
              >
                {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                <span>{isPlaying ? 'Pause' : 'Animate t'}</span>
              </button>

              <div className="art-slider-group" style={{ flex: 1, minWidth: '160px' }}>
                <div className="art-slider-label-row">
                  <span>Parameter Angle t</span>
                  <span className="art-slider-val">
                    t = {Math.round((tRad * 180) / Math.PI)}° ({formatCoord(tRad / Math.PI, 2)}π)
                  </span>
                </div>
                <input
                  type="range"
                  className="art-slider"
                  min={0}
                  max={2 * Math.PI}
                  step={0.02}
                  value={tRad}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setTRad(parseFloat(e.target.value));
                  }}
                  aria-label="Parameter angle t"
                />
              </div>
            </div>
          </section>

          {/* Live Vector Addition Equations & Sample Matrix */}
          <section className="art-card" aria-label="Coordinate Vector Equations and Samples">
            <div className="art-card-header">
              <span className="art-card-title">
                <Activity size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Vector Addition &amp; Linear Combination</span>
              </span>
              <span className="badge-tag-mini">
                {isWeighted ? 'Linear Combination' : 'Vector Sum'}
              </span>
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={formulaLatex} displayMode={true} />
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={liveEvalLatex} displayMode={true} />
            </div>

            {/* Sampled Coordinate Table */}
            <div className="art-matrix-table-wrap">
              <table className="art-matrix-table">
                <thead>
                  <tr>
                    <th>t</th>
                    {sampleLabels.map((lbl) => (
                      <th key={lbl}>{lbl}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>x(t)</th>
                    {sampledCols.map((col, idx) => (
                      <td key={`sx-${idx}`}>{formatCoord(col.sum[0])}</td>
                    ))}
                  </tr>
                  <tr>
                    <th>y(t)</th>
                    {sampledCols.map((col, idx) => (
                      <td key={`sy-${idx}`}>{formatCoord(col.sum[1])}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="art-insight-box">
              {isAdvanced ? (
                <span>
                  Each column <strong>r(t) = a·r₁(t) + b·r₂(t)</strong> is a linear combination in ℝ² of two circular basis trajectories rotating at angular rates <strong>1</strong> and <strong>n = {n}</strong>, producing <strong>|n − 1| = {Math.abs(n - 1)}</strong> petal loops.
                </span>
              ) : (
                <span>
                  As the first circle completes <strong>1</strong> turn, the second circle spins <strong>n = {n}</strong> times! Adding their tip-to-tail vectors traces <strong>{Math.abs(n - 1)}</strong> artistic loops, and weights <strong>a, b</strong> let you stretch or flip each circle.
                </span>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
