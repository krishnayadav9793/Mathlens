import React, { useState, useMemo, useCallback } from 'react';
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
import ArtSlider from '../components/ArtSlider.jsx';
import ArtCoordinateGrid, { computeSquareGridViewport } from '../components/ArtCoordinateGrid.jsx';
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
const PAD = 42;
const PLOT = SVG_SIZE - PAD * 2;
const H = 2 * Math.sqrt(3);
const SIERPINSKI_VIEWPORT = computeSquareGridViewport(
  { minX: 0, maxX: 4, minY: 0, maxY: H },
  { minSpan: 4.5, marginRatio: 0.12 }
);

const toSvgX = (x) => PAD + ((x - SIERPINSKI_VIEWPORT.minX) / SIERPINSKI_VIEWPORT.span) * PLOT;
const toSvgY = (y) => PAD + ((SIERPINSKI_VIEWPORT.maxY - y) / SIERPINSKI_VIEWPORT.span) * PLOT;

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
  const [showGrid, setShowGrid] = useState(true);

  const handleIterationsChange = useCallback((v) => setIterations(Math.round(v)), []);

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

  const scaleDiagnosis =
    Math.abs(effectiveScale - 0.5) < 0.005
      ? { label: 's = 0.50 (Exact Touching)', color: 'var(--art-shape-green)', desc: 'Triangles touch corner-to-corner with zero gaps and zero overlap.' }
      : effectiveScale < 0.5
        ? { label: `s = ${formatCoord(effectiveScale, 2)} < 0.5 (Gaps)`, color: 'var(--art-shape-amber)', desc: 'Because s < 0.5, empty gaps open between the three scaled triangles.' }
        : { label: `s = ${formatCoord(effectiveScale, 2)} > 0.5 (Overlap)`, color: 'var(--art-shape-purple)', desc: 'Because s > 0.5, neighboring scaled triangles overlap each other.' };

  const step3Colors = ['var(--art-shape-blue)', 'var(--art-shape-amber)', 'var(--art-shape-green)'];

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
              <Triangle size={16} className="art-accent-icon" />
              <span>
                {activeStep === 2
                  ? 'Scaled Triangle B = 0.5 A'
                  : effectiveMode === 'removal'
                    ? `Central Removal Mode (Iteration ${effectiveIter})`
                    : `Sierpiński Triangle (Iteration ${effectiveIter})`}
              </span>
            </span>
            <div className="art-toggle-row">
              <span className="badge-tag-mini">
                {activeStep === 2 ? 'Area = 1/4' : `${fractal.triangleCount} triangles`}
              </span>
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
            <svg viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`} className="art-board-svg" role="img" aria-label="Sierpinski triangle fractal">
              <ArtCoordinateGrid
                svgSize={SVG_SIZE}
                pad={PAD}
                viewport={SIERPINSKI_VIEWPORT}
                showGrid={showGrid}
              >
                {/* Dashed outer boundary */}
                <polygon
                  points={triPointsAttr(fractal.baseTriangle)}
                  fill="none"
                  stroke="var(--art-text-muted)"
                  strokeOpacity="0.65"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />

                {activeStep === 2 ? (
                  <g>
                    <polygon
                      points={triPointsAttr(scaledStep2Tri)}
                      fill="var(--art-shape-blue)"
                      fillOpacity="0.45"
                      stroke="var(--art-shape-blue)"
                      strokeWidth="2.4"
                    />
                    <text
                      x={toSvgX(1)}
                      y={toSvgY(Math.sqrt(3) / 3)}
                      textAnchor="middle"
                      fontSize="15"
                      fontWeight="700"
                      fill="var(--art-text-primary)"
                    >
                      B = SA
                    </text>
                  </g>
                ) : effectiveMode === 'removal' ? (
                  <g>
                    <polygon
                      points={triPointsAttr(fractal.baseTriangle)}
                      fill="var(--art-shape-blue)"
                      fillOpacity="0.82"
                      stroke="var(--art-shape-blue-stroke)"
                      strokeWidth="1.5"
                    />
                    {fractal.removedHoles.map((hole, idx) => (
                      <polygon
                        key={`hole-${idx}`}
                        points={triPointsAttr(hole.vertices)}
                        fill="var(--art-surface-board)"
                        stroke="var(--art-border)"
                        strokeWidth="0.6"
                      />
                    ))}
                  </g>
                ) : (
                  <g>
                    {fractal.triangles.map((tri, idx) => {
                      const color = activeStep === 3 ? step3Colors[idx % 3] : 'var(--art-shape-blue)';
                      return (
                        <polygon
                          key={tri.id}
                          points={triPointsAttr(tri.vertices)}
                          fill={color}
                          fillOpacity={effectiveScale > 0.5 ? 0.55 : 0.84}
                          stroke={activeStep === 3 ? color : 'var(--art-shape-blue-stroke)'}
                          strokeWidth={effectiveIter >= 5 ? 0.45 : 1.1}
                        />
                      );
                    })}
                  </g>
                )}

                {activeStep <= 2 && (
                  <g>
                    {[
                      { pt: [0, 0], label: 'P(0,0)', dx: 6, dy: 15, anchor: 'start' },
                      { pt: [4, 0], label: 'Q(4,0)', dx: -6, dy: 15, anchor: 'end' },
                      { pt: [2, H], label: 'R(2, 2√3)', dx: 0, dy: -10, anchor: 'middle' }
                    ].map((v, i) => (
                      <g key={`vtx-${i}`}>
                        <circle cx={toSvgX(v.pt[0])} cy={toSvgY(v.pt[1])} r="3.8" fill="var(--art-point-default)" stroke="var(--art-point-stroke)" strokeWidth="1.3" />
                        <text x={toSvgX(v.pt[0]) + v.dx} y={toSvgY(v.pt[1]) + v.dy} textAnchor={v.anchor} className="art-point-label">
                          {v.label}
                        </text>
                      </g>
                    ))}
                  </g>
                )}
              </ArtCoordinateGrid>
            </svg>
          </div>

          {activeStep === 5 && (
            <div className="art-insight-box" style={{ borderColor: scaleDiagnosis.color }}>
              <strong style={{ color: scaleDiagnosis.color }}>{scaleDiagnosis.label}:</strong> {scaleDiagnosis.desc}
            </div>
          )}
        </section>

        {/* RIGHT: Controls & Equations */}
        <div className="art-right-col">
          <section className="art-card" aria-label="Sierpinski Controls">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} className="art-accent-icon" />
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
              <ArtSlider
                label="Iterations (k)"
                valueDisplay={iterations}
                min={0}
                max={6}
                step={1}
                value={iterations}
                onChange={handleIterationsChange}
                ariaLabel="Sierpinski iterations"
              />
            )}

            {activeStep === 5 && constructionMode === 'ifs' && (
              <ArtSlider
                label="Scaling Factor (s) — Try 0.4, 0.5, 0.6"
                valueDisplay={formatCoord(scaleFactor, 2)}
                min={0.25}
                max={0.7}
                step={0.01}
                value={scaleFactor}
                onChange={setScaleFactor}
                ariaLabel="Sierpinski scaling factor"
              />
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
