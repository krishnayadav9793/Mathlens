import React, { useState, useMemo } from 'react';
import {
  Triangle,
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
import { generateSierpinskiFractal } from '../math/fractals.js';
import '../ArtLens.css';

const MODULE6_STEPS = [
  {
    id: 1,
    shortTitle: '1. Triangle Matrix',
    title: 'Step 1: Construct an Equilateral Triangle of Side 4',
    basicSummary:
      'Start with an equilateral triangle having vertices P(0, 0), Q(4, 0), and R(2, 2√3) stored as a 2 × 3 coordinate matrix A.',
    advancedSummary:
      'Encode the equilateral initiator of side 4 as A = [0, 4, 2; 0, 0, 2√3] ∈ ℝ^{2×3}.'
  },
  {
    id: 2,
    shortTitle: '2. Scale by 0.5',
    title: 'Step 2: Scale the Original Triangle',
    basicSummary:
      'Apply S = diag(0.5, 0.5) to halve every side length and shrink the triangle to one-fourth of its original area.',
    advancedSummary:
      'Compute B = SA with S = 0.5 I₂, producing a congruent half-scale copy of area det(S)·Area(A) = (1/4)Area(A).'
  },
  {
    id: 3,
    shortTitle: '3. Translate 3 Copies',
    title: 'Step 3: Generate Three Smaller Triangles Using Translation',
    basicSummary:
      'Keep A₁ = B, shift A₂ by [2, 0]ᵀ and A₃ by [1, √3]ᵀ—notice the empty inverted triangle in the center, or switch to Central Removal mode!',
    advancedSummary:
      'Compare equivalent constructions: union of 3 translated copies (A₁, A₂, A₃) vs. subtracting the central inverted midpoint triangle.'
  },
  {
    id: 4,
    shortTitle: '4. Recursive IFS',
    title: 'Step 4: Repeat Transformations on Each Triangle',
    basicSummary:
      'Apply the 3 vertex contractions F₁, F₂, F₃ to every triangle, retaining only the newly generated triangles (3ᵏ triangles at step k).',
    advancedSummary:
      'Iterate Fᵢ(X) = ½X + ½vᵢ for i ∈ {1,2,3} across all 3^k sub-triangles at depth k.'
  },
  {
    id: 5,
    shortTitle: '5. Scaling Factor Lab',
    title: 'Step 5: Interactive Sierpiński Triangle & Why s = 0.5 is Special',
    basicSummary:
      'Increase iterations and vary the scaling factor s: see gaps appear when s < 0.5, seamless touching at s = 0.5, and overlap when s > 0.5.',
    advancedSummary:
      'Explore generalized IFS Fᵢ(X) = sX + (1−s)vᵢ. Only at s = 0.5 does the gasket satisfy the open-set touching condition with Hausdorff dimension log 3 / log 2 ≈ 1.585.'
  }
];

const SVG_SIZE = 500;
const PAD = 38;
const PLOT = SVG_SIZE - PAD * 2;
const H = 2 * Math.sqrt(3);
const MIN_X = -0.35;
const MAX_X = 4.35;
const MIN_Y = -0.4;
const MAX_Y = H + 0.55;
const SPAN = Math.max(MAX_X - MIN_X, MAX_Y - MIN_Y);
const CX = (MIN_X + MAX_X) / 2;
const CY = (MIN_Y + MAX_Y) / 2;

const toSvgX = (x) => PAD + ((x - (CX - SPAN / 2)) / SPAN) * PLOT;
const toSvgY = (y) => PAD + ((CY + SPAN / 2 - y) / SPAN) * PLOT;

function triPointsAttr(verts) {
  return verts.map(([x, y]) => `${toSvgX(x).toFixed(2)},${toSvgY(y).toFixed(2)}`).join(' ');
}

export default function Module6SierpinskiTriangle({ level: controlledLevel }) {
  const { level } = useLearnerLevel(controlledLevel);
  const isAdvanced = level === 'advanced';

  const [activeStep, setActiveStep] = useState(5);
  const [iterations, setIterations] = useState(4);
  const [scaleFactor, setScaleFactor] = useState(0.5);
  const [constructionMode, setConstructionMode] = useState('ifs'); // 'ifs' | 'removal'

  const effectiveIter = activeStep === 1 ? 0 : activeStep === 2 ? 0 : activeStep === 3 ? 1 : iterations;
  const effectiveScale = activeStep === 5 && constructionMode === 'ifs' ? scaleFactor : 0.5;
  const effectiveMode = activeStep >= 3 ? constructionMode : 'ifs';

  const fractal = useMemo(
    () =>
      generateSierpinskiFractal({
        iterations: effectiveIter,
        scaleFactor: effectiveScale,
        constructionMode: effectiveMode
      }),
    [effectiveIter, effectiveScale, effectiveMode]
  );

  // Scaled single triangle for Step 2
  const scaledStep2Tri = useMemo(
    () =>
      fractal.baseTriangle.map(([x, y]) => [x * 0.5, y * 0.5]),
    [fractal.baseTriangle]
  );

  const stepMeta = MODULE6_STEPS[activeStep - 1];
  const progressPct = (activeStep / MODULE6_STEPS.length) * 100;

  const scaleDiagnosis =
    Math.abs(effectiveScale - 0.5) < 0.005
      ? { label: 's = 0.50 (Exact Touching)', color: '#10B981', desc: 'Triangles touch corner-to-corner with zero gaps and zero overlap.' }
      : effectiveScale < 0.5
        ? { label: `s = ${formatCoord(effectiveScale, 2)} < 0.5 (Gaps)`, color: '#F59E0B', desc: 'Because s < 0.5, empty gaps open between the three scaled triangles.' }
        : { label: `s = ${formatCoord(effectiveScale, 2)} > 0.5 (Overlap)`, color: '#8B5CF6', desc: 'Because s > 0.5, neighboring scaled triangles overlap each other.' };

  const step3Colors = ['#3B82F6', '#D97706', '#10B981'];

  return (
    <div className="math-step-view art-lab-root">
      {/* Masthead */}
      <div className="step-header-box art-header-box">
        <div className="art-header-top">
          <div>
            <div className="art-eyebrow-row">
              <span className="badge-tag-mini">ArtLens • Module 6 • Step {activeStep}</span>
              <span className={`art-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                {isAdvanced ? <Binary size={12} /> : <GraduationCap size={12} />}
                <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
              </span>
            </div>
            <h1 className="step-heading art-main-title">
              Module 6: Sierpiński Triangle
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
              disabled={activeStep >= MODULE6_STEPS.length}
              onClick={() => setActiveStep((s) => Math.min(MODULE6_STEPS.length, s + 1))}
            >
              <span>Next Step</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="art-shape-tabs" role="tablist" aria-label="Module 6 steps">
          {MODULE6_STEPS.map((st) => (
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
        {/* LEFT: Sierpinski Canvas */}
        <section className="art-card" aria-label="Sierpinski Triangle Canvas">
          <div className="art-card-header">
            <span className="art-card-title">
              <Triangle size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
              <span>
                {activeStep === 2
                  ? 'Scaled Triangle B = 0.5 A'
                  : effectiveMode === 'removal'
                    ? `Central Removal Mode (Iteration ${effectiveIter})`
                    : `Sierpiński Triangle (Iteration ${effectiveIter})`}
              </span>
            </span>
            <span className="badge-tag-mini">
              {activeStep === 2 ? 'Area = 1/4' : `${fractal.triangleCount} triangles`}
            </span>
          </div>

          <div className="art-board-wrap">
            <svg viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`} className="art-board-svg" role="img" aria-label="Sierpinski triangle fractal">
              <rect x={PAD} y={PAD} width={PLOT} height={PLOT} rx={10} fill="var(--bg-secondary)" stroke="var(--border-color)" />

              {/* Dashed outer boundary */}
              <polygon
                points={triPointsAttr(fractal.baseTriangle)}
                fill="none"
                stroke="var(--text-secondary)"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />

              {activeStep === 2 ? (
                <g>
                  <polygon
                    points={triPointsAttr(scaledStep2Tri)}
                    fill="#3B82F6"
                    fillOpacity="0.45"
                    stroke="#3B82F6"
                    strokeWidth="2.4"
                  />
                  <text
                    x={toSvgX(1)}
                    y={toSvgY(Math.sqrt(3) / 3)}
                    textAnchor="middle"
                    fontSize="16"
                    fontWeight="700"
                    fill="var(--text-primary)"
                  >
                    B = SA
                  </text>
                </g>
              ) : effectiveMode === 'removal' ? (
                <g>
                  <polygon
                    points={triPointsAttr(fractal.baseTriangle)}
                    fill="#3B82F6"
                    fillOpacity="0.82"
                    stroke="#2563EB"
                    strokeWidth="1.5"
                  />
                  {fractal.removedHoles.map((hole, idx) => (
                    <polygon
                      key={`hole-${idx}`}
                      points={triPointsAttr(hole.vertices)}
                      fill="var(--bg-secondary)"
                      stroke="var(--border-color)"
                      strokeWidth="0.6"
                    />
                  ))}
                </g>
              ) : (
                <g>
                  {fractal.triangles.map((tri, idx) => {
                    const color = activeStep === 3 ? step3Colors[idx % 3] : '#3B82F6';
                    return (
                      <polygon
                        key={tri.id}
                        points={triPointsAttr(tri.vertices)}
                        fill={color}
                        fillOpacity={effectiveScale > 0.5 ? 0.55 : 0.82}
                        stroke={activeStep === 3 ? color : '#1D4ED8'}
                        strokeWidth={effectiveIter >= 5 ? 0.45 : 1.1}
                      />
                    );
                  })}
                </g>
              )}
            </svg>
          </div>

          {activeStep === 5 && (
            <div className="art-info-callout" style={{ borderColor: scaleDiagnosis.color }}>
              <strong style={{ color: scaleDiagnosis.color }}>{scaleDiagnosis.label}:</strong> {scaleDiagnosis.desc}
            </div>
          )}
        </section>

        {/* RIGHT: Controls & Equations */}
        <div className="art-right-col">
          <section className="art-card" aria-label="Sierpinski Controls">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Construction &amp; Scaling Controls</span>
              </span>
              <button
                type="button"
                className="art-btn"
                onClick={() => {
                  setIterations(4);
                  setScaleFactor(0.5);
                  setConstructionMode('ifs');
                }}
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            </div>

            {activeStep >= 3 && (
              <div className="art-toggle-row">
                <button
                  type="button"
                  className={`art-mini-toggle ${constructionMode === 'ifs' ? 'active' : ''}`}
                  onClick={() => setConstructionMode('ifs')}
                >
                  3 Translated Copies (IFS)
                </button>
                <button
                  type="button"
                  className={`art-mini-toggle ${constructionMode === 'removal' ? 'active' : ''}`}
                  onClick={() => setConstructionMode('removal')}
                >
                  Remove Central Triangle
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
                  max={6}
                  step={1}
                  value={iterations}
                  onChange={(e) => setIterations(parseInt(e.target.value, 10))}
                  aria-label="Sierpinski iterations"
                />
              </div>
            )}

            {activeStep === 5 && constructionMode === 'ifs' && (
              <div className="art-slider-group">
                <div className="art-slider-label-row">
                  <span>Scaling Factor (s) — Try 0.4, 0.5, 0.6</span>
                  <span className="art-slider-val">{formatCoord(scaleFactor, 2)}</span>
                </div>
                <input
                  type="range"
                  className="art-slider"
                  min={0.25}
                  max={0.7}
                  step={0.01}
                  value={scaleFactor}
                  onChange={(e) => setScaleFactor(parseFloat(e.target.value))}
                  aria-label="Sierpinski scaling factor"
                />
              </div>
            )}

            <div className="art-matrix-table-wrap">
              <table className="art-matrix-table">
                <thead>
                  <tr>
                    <th>Iteration k</th>
                    <th>Filled Triangles (3ᵏ)</th>
                    <th>Area Fraction</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>k = {effectiveIter}</td>
                    <td>{fractal.triangleCount}</td>
                    <td>{formatCoord(fractal.areaFraction, 4)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="art-card" aria-label="Sierpinski Matrix Equations">
            <div className="art-card-header">
              <span className="art-card-title">
                <span>Affine Scaling &amp; Translation Matrices</span>
              </span>
              <span className="badge-tag-mini">dim = log 3 / log 2 ≈ 1.585</span>
            </div>

            <div className="art-matrix-formula-box">
              <MathView
                math={`A = \\begin{bmatrix} 0 & 4 & 2 \\\\ 0 & 0 & 2\\sqrt{3} \\end{bmatrix}, \\quad B = SA = \\begin{bmatrix} 0 & 2 & 1 \\\\ 0 & 0 & \\sqrt{3} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>

            <div className="art-matrix-formula-box">
              <MathView
                math={`A_2 = B + \\begin{bmatrix} 2 & 2 & 2 \\\\ 0 & 0 & 0 \\end{bmatrix}, \\quad A_3 = B + \\begin{bmatrix} 1 & 1 & 1 \\\\ \\sqrt{3} & \\sqrt{3} & \\sqrt{3} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>

            <div className="art-matrix-formula-box">
              <MathView
                math={`F_1(X) = ${formatCoord(effectiveScale, 2)}X + ${formatCoord(1 - effectiveScale, 2)}\\mathbf{p}, \\; F_2(X) = ${formatCoord(effectiveScale, 2)}X + ${formatCoord(1 - effectiveScale, 2)}\\mathbf{q}, \\; F_3(X) = ${formatCoord(effectiveScale, 2)}X + ${formatCoord(1 - effectiveScale, 2)}\\mathbf{r}`}
                displayMode={true}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
