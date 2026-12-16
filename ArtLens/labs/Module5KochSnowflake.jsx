import React, { useState, useMemo } from 'react';
import {
  Snowflake,
  Sliders,
  RotateCcw,
  GraduationCap,
  Binary,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import { useLearnerLevel } from '../../shared/hooks/useLearnerLevel.js';
import { formatCoord } from '../math/shapes.js';
import { generateKochFractal, formatSmallMatrixLatex } from '../math/fractals.js';
import '../ArtLens.css';

const MODULE5_STEPS = [
  {
    id: 1,
    shortTitle: '1. Line Matrix',
    title: 'Step 1: Represent a Line Segment Using a Matrix',
    basicSummary:
      'Begin with a horizontal line segment from P(0, 0) to Q(3, 0) of length 3 units, stored as matrix A.',
    advancedSummary:
      'Represent the generator segment P = [0, 0]ᵀ to Q = [3, 0]ᵀ as A = [0, 3; 0, 0] ∈ ℝ^{2×2}.'
  },
  {
    id: 2,
    shortTitle: '2. Trisect Segment',
    title: 'Step 2: Divide the Line Segment into Three Equal Parts',
    basicSummary:
      'Scale A by 1/3 to get B = SA of length 1, then shift copies by [1, 0]ᵀ and [2, 0]ᵀ to form B₁, B₂, and B₃.',
    advancedSummary:
      'Apply S = (1/3)I₂ to obtain B = SA = [0, 1; 0, 0], then translate to build B₁ = B, B₂ = B + [1,1;0,0], B₃ = B + [2,2;0,0].'
  },
  {
    id: 3,
    shortTitle: '3. Replace Middle',
    title: 'Step 3: Replace the Middle Segment with +60° and −60° Arms',
    basicSummary:
      'Remove the middle segment B₂ and replace it with two unit segments tilted at +60° and −60° meeting at (1.5, √3/2).',
    advancedSummary:
      'Compute C₁ = R(60°)B + [1,1;0,0] and C₂ = R(−60°)B + [1.5, 1.5; √3/2, √3/2] to replace B₂.'
  },
  {
    id: 4,
    shortTitle: '4. Koch Curve',
    title: 'Step 4: Repeat Replacement to Build the Koch Curve',
    basicSummary:
      'Unlike the fractal tree, we replace each segment with 4 smaller segments (never keeping the old segment).',
    advancedSummary:
      'Recursively replace every segment by 4 scaled-rotated copies; segment count grows as 4^k and length as 3·(4/3)^k.'
  },
  {
    id: 5,
    shortTitle: '5. Koch Snowflake',
    title: 'Step 5: Extend the Koch Curve to an Equilateral Triangle',
    basicSummary:
      'Apply the outward Koch curve rule to all three sides of an equilateral triangle to form the closed Koch snowflake.',
    advancedSummary:
      'Initialize A = [0, 3, 1.5; 0, 0, 3√3/2] and apply outward ±60° replacement across all 3 edges: 3·4^k segments, unbounded perimeter, finite area.'
  }
];

const SVG_SIZE = 500;
const PAD = 36;
const PLOT = SVG_SIZE - PAD * 2;

export default function Module5KochSnowflake({ level: controlledLevel }) {
  const { level } = useLearnerLevel(controlledLevel);
  const isAdvanced = level === 'advanced';

  const [activeStep, setActiveStep] = useState(5);
  const [iterations, setIterations] = useState(3);
  const [mode, setMode] = useState('snowflake'); // 'curve' | 'snowflake'

  const effectiveMode = activeStep <= 4 ? 'curve' : mode;
  const effectiveIter = activeStep === 1 ? 0 : activeStep === 2 ? 0 : activeStep === 3 ? 1 : iterations;

  const fractal = useMemo(
    () =>
      generateKochFractal({
        mode: effectiveMode,
        iterations: effectiveIter
      }),
    [effectiveMode, effectiveIter]
  );

  const bounds = fractal.bounds;
  const spanX = Math.max(2, bounds.maxX - bounds.minX);
  const spanY = Math.max(2, bounds.maxY - bounds.minY);
  const span = Math.max(spanX, spanY);
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cy = (bounds.minY + bounds.maxY) / 2;
  const toSvgX = (x) => PAD + ((x - (cx - span / 2)) / span) * PLOT;
  const toSvgY = (y) => PAD + ((cy + span / 2 - y) / span) * PLOT;

  const stepMeta = MODULE5_STEPS[activeStep - 1];
  const progressPct = (activeStep / MODULE5_STEPS.length) * 100;

  const sqrt3Over2 = formatCoord(Math.sqrt(3) / 2, 3);
  const pathD = useMemo(() => {
    if (!fractal.segments.length) return '';
    const parts = fractal.segments.map(
      ([p0, p1], idx) =>
        `${idx === 0 ? `M ${toSvgX(p0[0]).toFixed(2)} ${toSvgY(p0[1]).toFixed(2)}` : ''} L ${toSvgX(p1[0]).toFixed(2)} ${toSvgY(p1[1]).toFixed(2)}`
    );
    return effectiveMode === 'snowflake' ? `${parts.join(' ')} Z` : parts.join(' ');
  }, [fractal, effectiveMode, span, cx, cy]);

  return (
    <div className="math-step-view art-lab-root">
      {/* Masthead */}
      <div className="step-header-box art-header-box">
        <div className="art-header-top">
          <div>
            <div className="art-eyebrow-row">
              <span className="badge-tag-mini">ArtLens • Module 5 • Step {activeStep}</span>
              <span className={`art-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                {isAdvanced ? <Binary size={12} /> : <GraduationCap size={12} />}
                <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
              </span>
            </div>
            <h1 className="step-heading art-main-title">
              Module 5: Koch Curve &amp; Koch Snowflake
            </h1>
          </div>

          <div className="art2-step-nav-controls">
            <button
              type="button"
              className="art-btn"
              disabled={activeStep <= 1}
              onClick={() => setActiveStep((s) => Math.max(1, s - 1))}
            >
              <ChevronLeft size={14} />
              <span>Prev Step</span>
            </button>
            <button
              type="button"
              className="art-btn primary"
              disabled={activeStep >= MODULE5_STEPS.length}
              onClick={() => setActiveStep((s) => Math.min(MODULE5_STEPS.length, s + 1))}
            >
              <span>Next Step</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="art-shape-tabs" role="tablist" aria-label="Module 5 steps">
          {MODULE5_STEPS.map((st) => (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={activeStep === st.id}
              className={`art-shape-pill ${activeStep === st.id ? 'active' : ''}`}
              onClick={() => setActiveStep(st.id)}
            >
              <span>{st.shortTitle}</span>
            </button>
          ))}
        </div>

        <div className="art2-progress-track" aria-hidden="true">
          <div className="art2-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="art2-step-banner">
          <h2 className="art2-step-title">{stepMeta.title}</h2>
          <p className="step-description art-header-desc">
            {isAdvanced ? stepMeta.advancedSummary : stepMeta.basicSummary}
          </p>
        </div>
      </div>

      {/* Main Workbench */}
      <div className="art-workbench-grid">
        {/* LEFT: Koch Canvas */}
        <section className="art-card" aria-label="Koch Fractal Canvas">
          <div className="art-card-header">
            <span className="art-card-title">
              <Snowflake size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
              <span>
                {activeStep === 2
                  ? 'Trisection: B₁, B₂, B₃'
                  : activeStep === 3
                    ? 'Middle Segment Replaced (+60° / −60°)'
                    : effectiveMode === 'snowflake'
                      ? `Koch Snowflake (Iteration ${effectiveIter})`
                      : `Koch Curve (Iteration ${effectiveIter})`}
              </span>
            </span>
            <span className="badge-tag-mini">{fractal.segmentCount} segments</span>
          </div>

          <div className="art-board-wrap">
            <svg viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`} className="art-board-svg" role="img" aria-label="Koch fractal geometry">
              <rect x={PAD} y={PAD} width={PLOT} height={PLOT} rx={10} fill="var(--bg-secondary)" stroke="var(--border-color)" />

              {activeStep === 2 ? (
                <g>
                  {[
                    { p0: [0, 0], p1: [1, 0], color: '#3B82F6', label: 'B₁' },
                    { p0: [1, 0], p1: [2, 0], color: '#F59E0B', label: 'B₂' },
                    { p0: [2, 0], p1: [3, 0], color: '#10B981', label: 'B₃' }
                  ].map((seg, i) => (
                    <g key={`tri-${i}`}>
                      <line
                        x1={toSvgX(seg.p0[0])}
                        y1={toSvgY(seg.p0[1])}
                        x2={toSvgX(seg.p1[0])}
                        y2={toSvgY(seg.p1[1])}
                        stroke={seg.color}
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                      <text
                        x={toSvgX((seg.p0[0] + seg.p1[0]) / 2)}
                        y={toSvgY(0) - 14}
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="700"
                        fill={seg.color}
                      >
                        {seg.label}
                      </text>
                    </g>
                  ))}
                  {[0, 1, 2, 3].map((x) => (
                    <g key={`tick-${x}`}>
                      <circle cx={toSvgX(x)} cy={toSvgY(0)} r="4.5" fill="var(--text-primary)" />
                      <text x={toSvgX(x)} y={toSvgY(0) + 20} textAnchor="middle" fontSize="11" fill="var(--text-secondary)">
                        ({x}, 0)
                      </text>
                    </g>
                  ))}
                </g>
              ) : activeStep === 3 ? (
                <g>
                  {/* Removed middle segment dashed */}
                  <line
                    x1={toSvgX(1)}
                    y1={toSvgY(0)}
                    x2={toSvgX(2)}
                    y2={toSvgY(0)}
                    stroke="var(--text-secondary)"
                    strokeWidth="2.5"
                    strokeDasharray="6 5"
                  />
                  <text x={toSvgX(1.5)} y={toSvgY(0) + 34} textAnchor="middle" fontSize="11" fill="var(--text-secondary)">
                    Removed middle segment B₂
                  </text>
                  <line x1={toSvgX(0)} y1={toSvgY(0)} x2={toSvgX(1)} y2={toSvgY(0)} stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" />
                  <line x1={toSvgX(1)} y1={toSvgY(0)} x2={toSvgX(1.5)} y2={toSvgY(Math.sqrt(3) / 2)} stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
                  <line x1={toSvgX(1.5)} y1={toSvgY(Math.sqrt(3) / 2)} x2={toSvgX(2)} y2={toSvgY(0)} stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
                  <line x1={toSvgX(2)} y1={toSvgY(0)} x2={toSvgX(3)} y2={toSvgY(0)} stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" />

                  <text x={toSvgX(1.22)} y={toSvgY(0.14)} fontSize="11" fontWeight="700" fill="var(--text-primary)">60°</text>
                  <text x={toSvgX(1.66)} y={toSvgY(0.14)} fontSize="11" fontWeight="700" fill="var(--text-primary)">60°</text>
                  <text x={toSvgX(1.5)} y={toSvgY(Math.sqrt(3) / 2) - 12} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#D97706">
                    (1.5, √3/2 ≈ {sqrt3Over2})
                  </text>
                  {[
                    [0, 0],
                    [1, 0],
                    [2, 0],
                    [3, 0]
                  ].map(([x, y], idx) => (
                    <g key={`p-${idx}`}>
                      <circle cx={toSvgX(x)} cy={toSvgY(y)} r="4.2" fill="var(--text-primary)" />
                      <text x={toSvgX(x)} y={toSvgY(y) + 18} textAnchor="middle" fontSize="11" fill="var(--text-secondary)">
                        ({x}, {y})
                      </text>
                    </g>
                  ))}
                </g>
              ) : (
                <path
                  d={pathD}
                  fill={effectiveMode === 'snowflake' ? '#3B82F6' : 'none'}
                  fillOpacity={effectiveMode === 'snowflake' ? 0.14 : 0}
                  stroke="#3B82F6"
                  strokeWidth={effectiveIter >= 4 ? 1.4 : 2.2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </div>

          <div className="art-info-callout">
            <strong>Key Distinction from Fractal Tree:</strong> Unlike the fractal tree (which keeps every trunk/branch), the Koch construction <em>replaces</em> each segment with 4 smaller segments scaled by 1/3.
          </div>
        </section>

        {/* RIGHT: Controls & Matrix Equations */}
        <div className="art-right-col">
          <section className="art-card" aria-label="Koch Iteration Controls">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Koch Curve &amp; Snowflake Controls</span>
              </span>
              <button
                type="button"
                className="art-btn"
                onClick={() => {
                  setMode('snowflake');
                  setIterations(3);
                }}
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            </div>

            {activeStep === 5 && (
              <div className="art-toggle-row">
                <button
                  type="button"
                  className={`art-mini-toggle ${mode === 'curve' ? 'active' : ''}`}
                  onClick={() => setMode('curve')}
                >
                  Koch Curve (1 Side)
                </button>
                <button
                  type="button"
                  className={`art-mini-toggle ${mode === 'snowflake' ? 'active' : ''}`}
                  onClick={() => setMode('snowflake')}
                >
                  Koch Snowflake (Triangle)
                </button>
              </div>
            )}

            {activeStep >= 4 && (
              <div className="art-slider-group">
                <div className="art-slider-label-row">
                  <span>Iterations (k)</span>
                  <span className="art-slider-val">{iterations}</span>
                </div>
                <input
                  type="range"
                  className="art-slider"
                  min={0}
                  max={5}
                  step={1}
                  value={iterations}
                  onChange={(e) => setIterations(parseInt(e.target.value, 10))}
                  aria-label="Koch fractal iterations"
                />
              </div>
            )}

            <div className="art-matrix-table-wrap">
              <table className="art-matrix-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Formula</th>
                    <th>Current (k = {effectiveIter})</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>Segments</th>
                    <td>{effectiveMode === 'snowflake' ? '3 · 4ᵏ' : '4ᵏ'}</td>
                    <td>{fractal.segmentCount}</td>
                  </tr>
                  <tr>
                    <th>Perimeter</th>
                    <td>{effectiveMode === 'snowflake' ? '9 · (4/3)ᵏ' : '3 · (4/3)ᵏ'}</td>
                    <td>{formatCoord(fractal.perimeter, 3)}</td>
                  </tr>
                  {effectiveMode === 'snowflake' && (
                    <tr>
                      <th>Area</th>
                      <td>A₀(8/5 − 3/5·(4/9)ᵏ)</td>
                      <td>{formatCoord(fractal.snowflakeArea, 4)}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="art-card" aria-label="Koch Matrix Equations">
            <div className="art-card-header">
              <span className="art-card-title">
                <span>Matrix Construction Equations</span>
              </span>
              <span className="badge-tag-mini">Scale s = 1/3</span>
            </div>

            <div className="art-matrix-formula-box">
              <MathView
                math={
                  effectiveMode === 'snowflake' && activeStep === 5
                    ? `A_{\\text{tri}} = \\begin{bmatrix} 0 & 3 & 1.5 \\\\ 0 & 0 & 3\\frac{\\sqrt{3}}{2} \\end{bmatrix}`
                    : formatSmallMatrixLatex([[0, 3], [0, 0]], 'A')
                }
                displayMode={true}
              />
            </div>

            <div className="art-matrix-formula-box">
              <MathView
                math={`S = \\begin{bmatrix} 1/3 & 0 \\\\ 0 & 1/3 \\end{bmatrix}, \\quad B = SA = \\begin{bmatrix} 0 & 1 \\\\ 0 & 0 \\end{bmatrix}`}
                displayMode={true}
              />
            </div>

            <div className="art-matrix-formula-box">
              <MathView
                math={`C_1' = R(60^\\circ)B + \\begin{bmatrix} 1 & 1 \\\\ 0 & 0 \\end{bmatrix} = \\begin{bmatrix} 1 & 1.5 \\\\ 0 & \\frac{\\sqrt{3}}{2} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>

            <div className="art-matrix-formula-box">
              <MathView
                math={`C_2' = R(-60^\\circ)B + \\begin{bmatrix} 1.5 & 1.5 \\\\ \\frac{\\sqrt{3}}{2} & \\frac{\\sqrt{3}}{2} \\end{bmatrix} = \\begin{bmatrix} 1.5 & 2 \\\\ \\frac{\\sqrt{3}}{2} & 0 \\end{bmatrix}`}
                displayMode={true}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
