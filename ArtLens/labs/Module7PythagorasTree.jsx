import React, { useState, useMemo } from 'react';
import {
  Box,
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
import { generatePythagorasTree } from '../math/fractals.js';
import '../ArtLens.css';

const MODULE7_STEPS = [
  {
    id: 1,
    shortTitle: '1. Base Square',
    title: 'Step 1: Construct a Square Using a Coordinate Matrix',
    basicSummary:
      'Begin with a square of side 4 units with vertices P(0,0), Q(4,0), R(4,4), U(0,4) stored as a 2 × 4 matrix A.',
    advancedSummary:
      'Represent the root square as A = [0, 4, 4, 0; 0, 0, 4, 4] ∈ ℝ^{2×4}.'
  },
  {
    id: 2,
    shortTitle: '2. Right Triangle',
    title: 'Step 2: Construct a Right-Angled Triangle on Top of the Square',
    basicSummary:
      'Place an isosceles right triangle U(0,4), R(4,4), V(2,6) on the upper edge. By Pythagoras (a² + a² = 4²), each side is 2√2.',
    advancedSummary:
      'Using hypotenuse |UR| = 4 and α = 45°, the leg length is 4 / √2 = 2√2, setting scaling factor s = 1/√2.'
  },
  {
    id: 3,
    shortTitle: '3. Scale Square',
    title: 'Step 3: Scale the Square by s = 1/√2',
    basicSummary:
      'Multiply A by S = diag(1/√2, 1/√2) so the smaller squares have side 2√2 matching the triangle legs.',
    advancedSummary:
      'Compute B = SA = [0, 2√2, 2√2, 0; 0, 0, 2√2, 2√2], preserving area sum (2√2)² + (2√2)² = 4².'
  },
  {
    id: 4,
    shortTitle: '4. Rotate & Place',
    title: 'Step 4: Rotate (±45°) and Translate Both Squares',
    basicSummary:
      'Rotate B by +45° and shift to U(0,4) for A_L; rotate by −45° and shift to V(2,6) for A_R.',
    advancedSummary:
      'Compute A_L = R(45°)SA + T_U and A_R = R(−45°)SA + T_V so child bases lock flush onto the triangle legs.'
  },
  {
    id: 5,
    shortTitle: '5. Pythagoras Tree',
    title: 'Step 5: Repeat Recursively to Grow the Pythagoras Tree',
    basicSummary:
      'Treat each new square as a parent square and retain every square across iterations (2^{k+1} − 1 squares total).',
    advancedSummary:
      'Iterate across k levels and vary the triangle angle α ∈ [20°, 70°] while maintaining s_L² + s_R² = cos²α + sin²α = 1.'
  }
];

const SVG_SIZE = 500;
const PAD = 34;
const PLOT = SVG_SIZE - PAD * 2;

function polyStr(verts, toX, toY) {
  return verts.map(([x, y]) => `${toX(x).toFixed(2)},${toY(y).toFixed(2)}`).join(' ');
}

export default function Module7PythagorasTree({ level: controlledLevel }) {
  const { level } = useLearnerLevel(controlledLevel);
  const isAdvanced = level === 'advanced';

  const [activeStep, setActiveStep] = useState(5);
  const [iterations, setIterations] = useState(5);
  const [angleDeg, setAngleDeg] = useState(45);
  const [showTriangles, setShowTriangles] = useState(true);

  const effectiveIter = activeStep <= 3 ? 1 : activeStep === 4 ? 1 : iterations;
  const effectiveAngle = activeStep === 5 ? angleDeg : 45;

  const tree = useMemo(
    () =>
      generatePythagorasTree({
        iterations: effectiveIter,
        angleDeg: effectiveAngle,
        baseSize: 4
      }),
    [effectiveIter, effectiveAngle]
  );

  const bounds = tree.bounds;
  const spanX = Math.max(8, bounds.maxX - bounds.minX + 1.2);
  const spanY = Math.max(8, bounds.maxY - bounds.minY + 1.2);
  const span = Math.max(spanX, spanY);
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cy = (bounds.minY + bounds.maxY) / 2;
  const toSvgX = (x) => PAD + ((x - (cx - span / 2)) / span) * PLOT;
  const toSvgY = (y) => PAD + ((cy + span / 2 - y) / span) * PLOT;

  const stepMeta = MODULE7_STEPS[activeStep - 1];
  const progressPct = (activeStep / MODULE7_STEPS.length) * 100;

  return (
    <div className="math-step-view art-lab-root">
      {/* Masthead */}
      <div className="step-header-box art-header-box">
        <div className="art-header-top">
          <div>
            <div className="art-eyebrow-row">
              <span className="badge-tag-mini">ArtLens • Module 7 • Step {activeStep}</span>
              <span className={`art-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                {isAdvanced ? <Binary size={12} /> : <GraduationCap size={12} />}
                <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
              </span>
            </div>
            <h1 className="step-heading art-main-title">
              Module 7: Pythagoras Tree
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
              disabled={activeStep >= MODULE7_STEPS.length}
              onClick={() => setActiveStep((s) => Math.min(MODULE7_STEPS.length, s + 1))}
            >
              <span>Next Step</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="art-shape-tabs" role="tablist" aria-label="Module 7 steps">
          {MODULE7_STEPS.map((st) => (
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
        {/* LEFT: Pythagoras Tree Canvas */}
        <section className="art-card" aria-label="Pythagoras Tree Canvas">
          <div className="art-card-header">
            <span className="art-card-title">
              <Box size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
              <span>
                {activeStep === 1
                  ? 'Base Square A (Side = 4)'
                  : activeStep === 2 || activeStep === 3
                    ? 'Square + Isosceles Right Triangle'
                    : activeStep === 4
                      ? 'Parent Square + Left (A_L) & Right (A_R)'
                      : `Pythagoras Tree (Iteration ${effectiveIter})`}
              </span>
            </span>
            <span className="badge-tag-mini">
              {activeStep <= 2 ? '1 square' : `${tree.squareCount} squares`}
            </span>
          </div>

          <div className="art-board-wrap">
            <svg viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`} className="art-board-svg" role="img" aria-label="Pythagoras tree geometry">
              <rect x={PAD} y={PAD} width={PLOT} height={PLOT} rx={10} fill="var(--bg-secondary)" stroke="var(--border-color)" />

              {/* Right Triangles */}
              {showTriangles &&
                activeStep >= 2 &&
                tree.triangles.map((tri) => (
                  <polygon
                    key={tri.id}
                    points={polyStr(tri.vertices, toSvgX, toSvgY)}
                    fill="#F59E0B"
                    fillOpacity={activeStep === 2 ? 0.25 : 0.1}
                    stroke="#D97706"
                    strokeDasharray={activeStep >= 4 ? '4 3' : undefined}
                    strokeWidth={activeStep <= 3 ? 1.8 : 0.9}
                  />
                ))}

              {/* Squares */}
              {tree.squares
                .filter((sq) => {
                  if (activeStep <= 2) return sq.depth === 0;
                  if (activeStep === 3) return sq.depth === 0;
                  return true;
                })
                .map((sq) => {
                  const fillColor =
                    sq.depth === 0
                      ? '#9C6B43'
                      : activeStep === 4 && sq.id === '0R'
                        ? '#3B82F6'
                        : sq.color;
                  return (
                    <polygon
                      key={sq.id}
                      points={polyStr(sq.vertices, toSvgX, toSvgY)}
                      fill={fillColor}
                      fillOpacity="0.88"
                      stroke="var(--bg-card)"
                      strokeWidth={effectiveIter >= 6 ? 0.45 : 1.1}
                    />
                  );
                })}

              {/* Labels for Steps 1-2 */}
              {activeStep <= 2 && (
                <g fontSize="11" fontWeight="700" fill="var(--text-primary)">
                  <text x={toSvgX(0) - 8} y={toSvgY(4) - 6} textAnchor="end">U(0,4)</text>
                  <text x={toSvgX(4) + 8} y={toSvgY(4) - 6} textAnchor="start">R(4,4)</text>
                  {activeStep === 2 && (
                    <text x={toSvgX(2)} y={toSvgY(6) - 10} textAnchor="middle" fill="#D97706">V(2,6)</text>
                  )}
                </g>
              )}
            </svg>
          </div>

          <div className="art-info-callout">
            <strong>Pythagorean Area Conservation:</strong> At every branch, the area of the parent square equals the sum of the areas of its two child squares: s_L² + s_R² = cos²({effectiveAngle}°) + sin²({effectiveAngle}°) = 1.
          </div>
        </section>

        {/* RIGHT: Controls & Matrices */}
        <div className="art-right-col">
          <section className="art-card" aria-label="Pythagoras Tree Controls">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Iteration &amp; Angle Controls</span>
              </span>
              <button
                type="button"
                className="art-btn"
                onClick={() => {
                  setIterations(5);
                  setAngleDeg(45);
                  setShowTriangles(true);
                }}
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            </div>

            <div className="art-toggle-row">
              <button
                type="button"
                className={`art-mini-toggle ${showTriangles ? 'active' : ''}`}
                onClick={() => setShowTriangles((v) => !v)}
              >
                Show Right Triangles
              </button>
            </div>

            {activeStep === 5 && (
              <>
                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Iterations (k)</span>
                    <span className="art-slider-val">{iterations}</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={0}
                    max={9}
                    step={1}
                    value={iterations}
                    onChange={(e) => setIterations(parseInt(e.target.value, 10))}
                    aria-label="Pythagoras tree iterations"
                  />
                </div>

                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Triangle Base Angle (α)</span>
                    <span className="art-slider-val">{angleDeg}°</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={20}
                    max={70}
                    step={1}
                    value={angleDeg}
                    onChange={(e) => setAngleDeg(parseInt(e.target.value, 10))}
                    aria-label="Triangle base angle"
                  />
                </div>
              </>
            )}

            <div className="art-matrix-table-wrap">
              <table className="art-matrix-table">
                <thead>
                  <tr>
                    <th>Iteration</th>
                    <th>Squares (2^(k+1)−1)</th>
                    <th>Left Scale / Right Scale</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>k = {effectiveIter}</td>
                    <td>{tree.squareCount}</td>
                    <td>{formatCoord(tree.leftScale, 3)} / {formatCoord(tree.rightScale, 3)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="art-card" aria-label="Pythagoras Tree Matrices">
            <div className="art-card-header">
              <span className="art-card-title">
                <span>Square Transformation Matrices</span>
              </span>
              <span className="badge-tag-mini">s = 1/√2 ≈ 0.707</span>
            </div>

            <div className="art-matrix-formula-box">
              <MathView
                math={`A = \\begin{bmatrix} 0 & 4 & 4 & 0 \\\\ 0 & 0 & 4 & 4 \\end{bmatrix}, \\quad S = \\begin{bmatrix} 1/\\sqrt{2} & 0 \\\\ 0 & 1/\\sqrt{2} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>

            <div className="art-matrix-formula-box">
              <MathView
                math={`A_L = R(45^\\circ)SA + \\begin{bmatrix} 0 & 0 & 0 & 0 \\\\ 4 & 4 & 4 & 4 \\end{bmatrix} = \\begin{bmatrix} 0 & 2 & 0 & -2 \\\\ 4 & 6 & 8 & 6 \\end{bmatrix}`}
                displayMode={true}
              />
            </div>

            <div className="art-matrix-formula-box">
              <MathView
                math={`A_R = R(-45^\\circ)SA + \\begin{bmatrix} 2 & 2 & 2 & 2 \\\\ 6 & 6 & 6 & 6 \\end{bmatrix} = \\begin{bmatrix} 2 & 4 & 6 & 4 \\\\ 6 & 4 & 6 & 8 \\end{bmatrix}`}
                displayMode={true}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
