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
