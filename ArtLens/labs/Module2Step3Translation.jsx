import React, { useState, useMemo, useId } from 'react';
import { Move, RotateCcw, Sliders, Compass, Sparkles, ArrowRight } from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import ArtSlider from '../components/ArtSlider.jsx';
import { formatCoord, formatCoordinateMatrixLatex } from '../math/shapes.js';
import {
  TRANSLATION_PRESET_SHAPES,
  computeMatrixTranslation
} from '../math/shapeAddition.js';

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

export default function Module2Step3Translation({ isAdvanced = false }) {
  const uid = useId().replace(/:/g, '');
  const [shapeId, setShapeId] = useState('pdf-triangle');
  const [dx, setDx] = useState(3);
  const [dy, setDy] = useState(1);
  const [showArrows, setShowArrows] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  const selectedShape = useMemo(
    () => TRANSLATION_PRESET_SHAPES.find((s) => s.id === shapeId) || TRANSLATION_PRESET_SHAPES[0],
    [shapeId]
  );

  const translation = useMemo(
    () =>
      computeMatrixTranslation({
        points: selectedShape.points,
        dx,
        dy
      }),
    [selectedShape.points, dx, dy]
  );

  const bound = useMemo(() => {
    let maxAbs = 5.5;
    for (const pt of [...translation.originalPoints, ...translation.translatedPoints]) {
      if (Math.abs(pt[0]) > maxAbs) maxAbs = Math.abs(pt[0]);
      if (Math.abs(pt[1]) > maxAbs) maxAbs = Math.abs(pt[1]);
    }
    return Math.max(6.5, Math.ceil(maxAbs * 1.15));
  }, [translation.originalPoints, translation.translatedPoints]);

  const toSvgX = (x) => mapToSvgX(x, bound);
  const toSvgY = (y) => mapToSvgY(y, bound);

  const handleReset = () => {
    setShapeId('pdf-triangle');
    setDx(3);
    setDy(1);
    setShowArrows(true);
    setShowLabels(true);
    setShowGrid(true);
  };

  const aLatex = useMemo(
    () => formatCoordinateMatrixLatex(translation.originalPoints, 'A'),
    [translation.originalPoints]
  );
  const tVectorLatex = useMemo(
    () => `\\mathbf{t} = \\begin{bmatrix} ${formatCoord(dx)} \\\\ ${formatCoord(dy)} \\end{bmatrix}`,
    [dx, dy]
  );
  const tMatrixLatex = useMemo(() => {
    const tCols = translation.translationMatrix[0].map((v) => formatCoord(v)).join(' & ');
    const yCols = translation.translationMatrix[1].map((v) => formatCoord(v)).join(' & ');
    return `T = \\begin{bmatrix} ${tCols} \\\\ ${yCols} \\end{bmatrix}`;
  }, [translation.translationMatrix]);
  const aPrimeLatex = useMemo(
    () => formatCoordinateMatrixLatex(translation.translatedPoints, "A'"),
    [translation.translatedPoints]
  );

  const tickStep = bound > 9 ? 2 : 1;
  const maxTick = Math.floor(bound / tickStep) * tickStep;
  const ticks = [];
  for (let v = -maxTick; v <= maxTick; v += tickStep) {
    ticks.push(v);
  }

  return (
    <div className="art2-step-container">
      {/* Shape Presets Bar */}
      <div className="art2-presets-card">
        <div className="art2-presets-header">
          <span className="art-card-title">
            <Sparkles size={15} className="art-accent-icon" />
            <span>Select Base Coordinate Matrix A</span>
          </span>
          <span className="art2-preset-hint">
            Default loads the PDF triangle P₁(0,0), P₂(2,0), P₃(1,2) with t = [3, 1]ᵀ
          </span>
        </div>

        <div className="art2-preset-pills">
          {TRANSLATION_PRESET_SHAPES.map((shape) => (
            <button
              key={shape.id}
              type="button"
              className={`art-shape-pill ${shapeId === shape.id ? 'active' : ''}`}
              onClick={() => setShapeId(shape.id)}
            >
              <span>{shape.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Responsive Workbench */}
      <div className="art-workbench-grid">
        {/* LEFT: Coordinate Plane */}
        <section className="art-card" aria-label="Shape Translation Coordinate Plane">
          <div className="art-card-header">
            <span className="art-card-title">
              <Compass size={16} className="art-accent-icon" />
              <span>Original (A) vs Translated (A&apos; = A + T)</span>
            </span>

            <div className="art-toggle-row">
              <button
                type="button"
                className={`art-mini-toggle ${showArrows ? 'active' : ''}`}
                onClick={() => setShowArrows((v) => !v)}
              >
                Shift Arrows
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${showLabels ? 'active' : ''}`}
                onClick={() => setShowLabels((v) => !v)}
              >
                Labels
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
              aria-label="Original and Translated Shape Plot"
            >
              <defs>
                <marker
                  id={`shift-arrow-${uid}`}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="5.5"
                  markerHeight="5.5"
                  orient="auto"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--text-secondary)" />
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

              {showGrid &&
                ticks.map((v) => (
                  <g key={`tr-grid-${v}`}>
                    <line
                      x1={toSvgX(v)}
                      y1={PAD}
                      x2={toSvgX(v)}
                      y2={SVG_SIZE - PAD}
                      className={v === 0 ? 'art-axis-line' : 'art-grid-line'}
                    />
                    <line
                      x1={PAD}
                      y1={toSvgY(v)}
                      x2={SVG_SIZE - PAD}
                      y2={toSvgY(v)}
                      className={v === 0 ? 'art-axis-line' : 'art-grid-line'}
                    />
                    {v % 2 === 0 && (
                      <>
                        <text x={toSvgX(v)} y={SVG_SIZE - PAD + 14} textAnchor="middle" className="art-tick-label">
                          {v}
                        </text>
                        <text x={PAD - 10} y={toSvgY(v) + 3.5} textAnchor="end" className="art-tick-label">
                          {v}
                        </text>
                      </>
                    )}
                  </g>
                ))}

              <text x={SVG_SIZE - PAD + 10} y={toSvgY(0) + 4} className="art-axis-title">
                x
              </text>
              <text x={toSvgX(0) + 6} y={PAD - 8} className="art-axis-title">
                y
              </text>

              {/* Displacement Dashed Arrows between P_i and P'_i */}
              {showArrows &&
                (dx !== 0 || dy !== 0) &&
                translation.originalPoints.map((pt, idx) => {
                  const dest = translation.translatedPoints[idx];
                  return (
                    <line
                      key={`disp-${idx}`}
                      x1={toSvgX(pt[0])}
                      y1={toSvgY(pt[1])}
                      x2={toSvgX(dest[0])}
                      y2={toSvgY(dest[1])}
                      stroke="var(--text-secondary)"
                      strokeWidth={1.35}
                      strokeDasharray="5 4"
                      markerEnd={`url(#shift-arrow-${uid})`}
                      opacity={0.75}
                    />
                  );
                })}

              {/* Original Shape A */}
              <path
                d={buildClosedPath(translation.originalPoints, bound)}
                fill="var(--art-vec-r1)"
                fillOpacity={0.14}
                stroke="var(--art-vec-r1)"
                strokeWidth={2.3}
                strokeLinejoin="round"
              />

              {/* Translated Shape A' = A + T */}
              <path
                d={buildClosedPath(translation.translatedPoints, bound)}
                fill="var(--art-vec-r2)"
                fillOpacity={0.18}
                stroke="var(--art-vec-r2)"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />

              {/* Vertices */}
              {translation.originalPoints.map((pt, idx) => (
                <g key={`orig-pt-${idx}`}>
                  <circle
                    cx={toSvgX(pt[0])}
                    cy={toSvgY(pt[1])}
                    r={4.2}
                    fill="var(--art-vec-r1)"
                    stroke="var(--art-point-stroke)"
                    strokeWidth={1.5}
                  />
                  {showLabels && (
                    <text
                      x={pt[0] > bound * 0.55 ? toSvgX(pt[0]) - 8 : toSvgX(pt[0]) + 7}
                      y={pt[1] > bound * 0.72 ? toSvgY(pt[1]) + 14 : toSvgY(pt[1]) - 7}
                      textAnchor={pt[0] > bound * 0.55 ? 'end' : 'start'}
                      className="art-point-label"
                      style={{ fill: 'var(--art-vec-r1)' }}
                    >
                      P{idx + 1}({formatCoord(pt[0])},{formatCoord(pt[1])})
                    </text>
                  )}
                </g>
              ))}

              {translation.translatedPoints.map((pt, idx) => (
                <g key={`trans-pt-${idx}`}>
                  <circle
                    cx={toSvgX(pt[0])}
                    cy={toSvgY(pt[1])}
                    r={4.5}
                    fill="var(--art-vec-r2)"
                    stroke="var(--art-point-stroke)"
                    strokeWidth={1.5}
                  />
                  {showLabels && (
                    <text
                      x={pt[0] > bound * 0.55 ? toSvgX(pt[0]) - 8 : toSvgX(pt[0]) + 7}
                      y={pt[1] > bound * 0.72 ? toSvgY(pt[1]) + 14 : toSvgY(pt[1]) - 7}
                      textAnchor={pt[0] > bound * 0.55 ? 'end' : 'start'}
                      className="art-point-label"
                      style={{ fill: 'var(--art-vec-r2)' }}
                    >
                      P&apos;{idx + 1}({formatCoord(pt[0])},{formatCoord(pt[1])})
                    </text>
                  )}
                </g>
              ))}
            </svg>

            <div className="art2-legend-strip">
              <span className="art2-legend-item">
                <span className="art2-legend-swatch" style={{ backgroundColor: 'var(--art-vec-r1)' }} />
                <span>Original Shape A</span>
              </span>
              <span className="art2-legend-item">
                <span className="art2-legend-swatch" style={{ backgroundColor: 'var(--art-vec-r2)' }} />
                <span>Translated Shape A&apos; = A + T</span>
              </span>
            </div>
          </div>
        </section>

        {/* RIGHT: Displacement Sliders + Live Matrix Addition */}
        <div className="art-controls-col">
          <section className="art-card" aria-label="Translation Displacement Sliders">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} className="art-accent-icon" />
                <span>Displacement Sliders</span>
              </span>
              <button type="button" className="art-btn" onClick={handleReset}>
                <RotateCcw size={13} />
                <span>Reset (PDF Example)</span>
              </button>
            </div>

            <div className="art2-two-sliders">
              <ArtSlider
                label="x-Displacement (tₓ)"
                valueDisplay={formatCoord(dx)}
                min={-4.5}
                max={4.5}
                step={0.5}
                value={dx}
                onChange={setDx}
                ariaLabel="Translation x displacement"
              />
              <ArtSlider
                label="y-Displacement (tᵧ)"
                valueDisplay={formatCoord(dy)}
                min={-4.5}
                max={4.5}
                step={0.5}
                value={dy}
                onChange={setDy}
                ariaLabel="Translation y displacement"
              />
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={`${tVectorLatex}, \\qquad ${tMatrixLatex}`} displayMode={true} />
            </div>

            <div className="art-insight-box">
              <Move size={14} className="art-accent-icon" style={{ flexShrink: 0 }} />
              <span>
                Because every vertex must shift identically, we repeat column vector{' '}
                <strong>t = [{formatCoord(dx)}, {formatCoord(dy)}]ᵀ</strong> across all{' '}
                <strong>{translation.vertexCount}</strong> columns to form{' '}
                <strong>T ∈ ℝ²ˣ{translation.vertexCount}</strong>, preserving shape size and angles.
              </span>
            </div>
          </section>

          <section className="art-card" aria-label="Translation Matrices A, T and A Prime">
            <div className="art-card-header">
              <span className="art-card-title">
                <ArrowRight size={16} className="art-accent-icon" />
                <span>Matrix Addition Equation: A&apos; = A + T</span>
              </span>
              <span className="badge-tag-mini">2 × {translation.vertexCount} Matrices</span>
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={`${aLatex}`} displayMode={true} />
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={`${aPrimeLatex}`} displayMode={true} />
            </div>

            <div className="art-matrix-table-wrap">
              <table className="art-matrix-table">
                <thead>
                  <tr>
                    <th>Vertex</th>
                    {translation.originalPoints.map((_, idx) => (
                      <th key={`tr-col-${idx}`}>P{idx + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>A (x, y)</th>
                    {translation.originalPoints.map((pt, idx) => (
                      <td key={`orig-c-${idx}`}>
                        ({formatCoord(pt[0])}, {formatCoord(pt[1])})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>+ T</th>
                    {translation.originalPoints.map((_, idx) => (
                      <td key={`t-c-${idx}`}>
                        ({formatCoord(dx)}, {formatCoord(dy)})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>A&apos; = A + T</th>
                    {translation.translatedPoints.map((pt, idx) => (
                      <td key={`dest-c-${idx}`} className="selected-col">
                        ({formatCoord(pt[0])}, {formatCoord(pt[1])})
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {isAdvanced && (
              <div className="art-insight-box" style={{ marginTop: '0.6rem' }}>
                Matrix translation <MathView math="A' = A + \mathbf{t}\mathbf{1}^T" /> is a special affine map
                (isometry with Jacobian <MathView math="I_2" />) — preparing for Module 3 &amp; 4 where
                linear transforms <MathView math="R(\theta)S" /> compose with translations <MathView math="+ T" />.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
import React, { useState, useMemo } from 'react';
import { Move, Sliders, RotateCcw, Sparkles } from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import { formatCoord } from '../math/shapes.js';
import {
  TRANSLATION_SHAPES,
  translateShapeMatrix,
  formatVectorLatex,
  format2xNMatrixLatex
} from '../math/shapeAddition.js';

const SVG_SIZE = 500;
const PAD = 38;
const PLOT_SIZE = SVG_SIZE - PAD * 2;
const MIN_COORD = -4.5;
const MAX_COORD = 6.5;
const SPAN = MAX_COORD - MIN_COORD;

const toSvgX = (x) => PAD + ((x - MIN_COORD) / SPAN) * PLOT_SIZE;
const toSvgY = (y) => PAD + ((MAX_COORD - y) / SPAN) * PLOT_SIZE;

function buildPolyPath(pts, closed = true) {
  if (!pts || pts.length < 2) return '';
  const path = pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p[0]).toFixed(2)} ${toSvgY(p[1]).toFixed(2)}`)
    .join(' ');
  return closed && pts.length >= 3 ? `${path} Z` : path;
}

export default function Module2Step3Translation({ isAdvanced = false }) {
  const [shapeId, setShapeId] = useState('pdf-triangle');
  const [tx, setTx] = useState(3);
  const [ty, setTy] = useState(1);
  const [showVectors, setShowVectors] = useState(true);
  const [showLabels, setShowLabels] = useState(true);

  const shapeMeta = useMemo(
    () => TRANSLATION_SHAPES.find((s) => s.id === shapeId) || TRANSLATION_SHAPES[0],
    [shapeId]
  );

  const result = useMemo(
    () => translateShapeMatrix(shapeMeta.points, tx, ty),
    [shapeMeta, tx, ty]
  );

  const handleReset = () => {
    setShapeId('pdf-triangle');
    setTx(3);
    setTy(1);
    setShowVectors(true);
    setShowLabels(true);
  };

  const aLatex = format2xNMatrixLatex(result.originalMatrix, 'A');
  const tVecLatex = formatVectorLatex(result.translationVector, 't');
  const tMatLatex = format2xNMatrixLatex(result.translationMatrix, 'T');
  const aPrimeLatex = `A' = A + T = ${format2xNMatrixLatex(result.translatedMatrix, '').replace(/^ = /, '')}`;

  const ticks = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];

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
            Default: Triangle P₁(0,0), P₂(2,0), P₃(1,2) translated by t = [3, 1]ᵀ (PDF Page 3–4)
          </span>
        </div>

        <div className="art2-preset-pills">
          {TRANSLATION_SHAPES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`art-shape-pill ${shapeId === item.id ? 'active' : ''}`}
              onClick={() => setShapeId(item.id)}
            >
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-Column Workbench */}
      <div className="art-workbench-grid">
        {/* LEFT: Coordinate Plane */}
        <section className="art-card" aria-label="Translation Coordinate Plane">
          <div className="art-card-header">
            <span className="art-card-title">
              <Move size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
              <span>Original Shape A &amp; Translated Shape A&apos; = A + T</span>
            </span>

            <div className="art-toggle-row">
              <button
                type="button"
                className={`art-mini-toggle ${showVectors ? 'active' : ''}`}
                onClick={() => setShowVectors((v) => !v)}
              >
                Shift Arrows
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${showLabels ? 'active' : ''}`}
                onClick={() => setShowLabels((v) => !v)}
              >
                Labels
              </button>
            </div>
          </div>

          <div className="art-board-wrap">
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="art-board-svg"
              role="img"
              aria-label="Original and translated shape on 2D coordinate plane"
            >
              <defs>
                <marker
                  id="trans-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="var(--text-secondary)" />
                </marker>
              </defs>

              <rect
                x={PAD}
                y={PAD}
                width={PLOT_SIZE}
                height={PLOT_SIZE}
                rx={10}
                fill="var(--bg-secondary)"
                stroke="var(--border-color)"
              />

              {/* Grid lines */}
              {ticks.map((t) => {
                const gx = toSvgX(t);
                const gy = toSvgY(t);
                return (
                  <g key={`grid-${t}`}>
                    <line
                      x1={gx}
                      y1={PAD}
                      x2={gx}
                      y2={SVG_SIZE - PAD}
                      stroke="var(--border-color)"
                      strokeOpacity={t === 0 ? 0.85 : 0.35}
                      strokeWidth={t === 0 ? 1.5 : 0.8}
                    />
                    <line
                      x1={PAD}
                      y1={gy}
                      x2={SVG_SIZE - PAD}
                      y2={gy}
                      stroke="var(--border-color)"
                      strokeOpacity={t === 0 ? 0.85 : 0.35}
                      strokeWidth={t === 0 ? 1.5 : 0.8}
                    />
                    {t !== 0 && (
                      <>
                        <text
                          x={gx}
                          y={toSvgY(0) + 14}
                          textAnchor="middle"
                          fontSize="9.5"
                          fill="var(--text-secondary)"
                        >
                          {t}
                        </text>
                        <text
                          x={toSvgX(0) - 10}
                          y={gy + 3}
                          textAnchor="end"
                          fontSize="9.5"
                          fill="var(--text-secondary)"
                        >
                          {t}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}

              <text x={SVG_SIZE - PAD - 8} y={toSvgY(0) - 8} fontSize="11" fontWeight="700" fill="var(--text-secondary)">
                x
              </text>
              <text x={toSvgX(0) + 8} y={PAD + 14} fontSize="11" fontWeight="700" fill="var(--text-secondary)">
                y
              </text>

              {/* Displacement Dashed Arrows */}
              {showVectors &&
                result.originalPoints.map((pt, idx) => {
                  const dst = result.translatedPoints[idx];
                  if (pt[0] === dst[0] && pt[1] === dst[1]) return null;
                  return (
                    <line
                      key={`vec-${idx}`}
                      x1={toSvgX(pt[0])}
                      y1={toSvgY(pt[1])}
                      x2={toSvgX(dst[0])}
                      y2={toSvgY(dst[1])}
                      stroke="var(--text-secondary)"
                      strokeWidth="1.4"
                      strokeDasharray="4 4"
                      strokeOpacity="0.7"
                      markerEnd="url(#trans-arrow)"
                    />
                  );
                })}

              {/* Original Shape A */}
              <path
                d={buildPolyPath(result.originalPoints, shapeMeta.closed)}
                fill="#3B82F6"
                fillOpacity="0.16"
                stroke="#3B82F6"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {result.originalPoints.map((pt, idx) => (
                <g key={`orig-${idx}`}>
                  <circle cx={toSvgX(pt[0])} cy={toSvgY(pt[1])} r="4.2" fill="#3B82F6" stroke="#ffffff" strokeWidth="1.2" />
                  {showLabels && (
                    <text
                      x={toSvgX(pt[0]) - 6}
                      y={toSvgY(pt[1]) - 9}
                      fontSize="10"
                      fontWeight="700"
                      fill="#3B82F6"
                    >
                      P{idx + 1}({formatCoord(pt[0])},{formatCoord(pt[1])})
                    </text>
                  )}
                </g>
              ))}

              {/* Translated Shape A' */}
              <path
                d={buildPolyPath(result.translatedPoints, shapeMeta.closed)}
                fill="#D97706"
                fillOpacity="0.2"
                stroke="#D97706"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {result.translatedPoints.map((pt, idx) => (
                <g key={`trans-${idx}`}>
                  <circle cx={toSvgX(pt[0])} cy={toSvgY(pt[1])} r="4.2" fill="#D97706" stroke="#ffffff" strokeWidth="1.2" />
                  {showLabels && (
                    <text
                      x={toSvgX(pt[0]) + 6}
                      y={toSvgY(pt[1]) - 9}
                      fontSize="10"
                      fontWeight="700"
                      fill="#D97706"
                    >
                      P&apos;{idx + 1}({formatCoord(pt[0])},{formatCoord(pt[1])})
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>

          <div className="art2-legend-row">
            <span className="art2-legend-chip">
              <span className="art2-legend-swatch" style={{ background: '#3B82F6' }} />
              <span>Original Shape A</span>
            </span>
            <span className="art2-legend-chip">
              <span className="art2-legend-swatch" style={{ background: '#D97706' }} />
              <span>Translated Shape A&apos; = A + T</span>
            </span>
          </div>
        </section>

        {/* RIGHT: Sliders + Matrices */}
        <div className="art-right-col">
          <section className="art-card" aria-label="Translation Displacement Sliders">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Translation Vector t = [tₓ, tᵧ]ᵀ</span>
              </span>
              <button type="button" className="art-btn" onClick={handleReset}>
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            </div>

            <div className="art2-two-sliders">
              <div className="art-slider-group">
                <div className="art-slider-label-row">
                  <span>x-Displacement (tₓ)</span>
                  <span className="art-slider-val">{formatCoord(tx)}</span>
                </div>
                <input
                  type="range"
                  className="art-slider"
                  min={-4}
                  max={4}
                  step={0.5}
                  value={tx}
                  onChange={(e) => setTx(parseFloat(e.target.value))}
                  aria-label="x-displacement tx"
                />
              </div>

              <div className="art-slider-group">
                <div className="art-slider-label-row">
                  <span>y-Displacement (tᵧ)</span>
                  <span className="art-slider-val">{formatCoord(ty)}</span>
                </div>
                <input
                  type="range"
                  className="art-slider"
                  min={-4}
                  max={4}
                  step={0.5}
                  value={ty}
                  onChange={(e) => setTy(parseFloat(e.target.value))}
                  aria-label="y-displacement ty"
                />
              </div>
            </div>

            <div className="art-info-callout">
              {isAdvanced
                ? `Because every vertex must shift by the same vector t = [${formatCoord(tx)}, ${formatCoord(ty)}]ᵀ, we broadcast t across all ${result.originalPoints.length} columns to form T ∈ ℝ^{2 × ${result.originalPoints.length}}, then compute A' = A + T.`
                : `Every column of T repeats the same shift (${formatCoord(tx)}, ${formatCoord(ty)}) so adding A + T moves the whole shape rigidly without changing its size or orientation.`}
            </div>
          </section>

          <section className="art-card" aria-label="Translation Matrix Equations">
            <div className="art-card-header">
              <span className="art-card-title">
                <span>Coordinate &amp; Translation Matrices</span>
              </span>
              <span className="badge-tag-mini">2 × {result.originalPoints.length}</span>
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={aLatex} displayMode={true} />
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={`${tVecLatex}, \\quad ${tMatLatex}`} displayMode={true} />
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={aPrimeLatex} displayMode={true} />
            </div>

            <div className="art-matrix-table-wrap">
              <table className="art-matrix-table">
                <thead>
                  <tr>
                    <th>Vertex</th>
                    {result.originalPoints.map((_, idx) => (
                      <th key={`vhead-${idx}`}>P{idx + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>Original (A)</th>
                    {result.originalPoints.map((pt, idx) => (
                      <td key={`orig-cell-${idx}`}>({formatCoord(pt[0])}, {formatCoord(pt[1])})</td>
                    ))}
                  </tr>
                  <tr>
                    <th>Shift (T)</th>
                    {result.originalPoints.map((_, idx) => (
                      <td key={`shift-cell-${idx}`}>+({formatCoord(tx)}, {formatCoord(ty)})</td>
                    ))}
                  </tr>
                  <tr>
                    <th>Translated (A&apos;)</th>
                    {result.translatedPoints.map((pt, idx) => (
                      <td key={`trans-cell-${idx}`}>({formatCoord(pt[0])}, {formatCoord(pt[1])})</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
