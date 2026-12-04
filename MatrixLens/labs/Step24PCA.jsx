import React, { useState, useRef, useMemo, useCallback } from 'react';
import {
  Sparkles,
  Sliders,
  Activity,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Binary,
  HelpCircle,
  Grid,
  MoveHorizontal
} from 'lucide-react';
import ModuleDocumentation from '../components/experiment/ModuleDocumentation';
import StepFooter from '../components/layout/StepFooter';
import { MathView } from '../../shared/ui/MathView';
import { useLearnerLevel } from '../../shared/hooks/useLearnerLevel';
import {
  DEFAULT_PCA_1D,
  PCA_2D_PRESETS,
  analyze1D,
  analyze2D,
  formatStat,
  roundStat
} from '../../shared/core/math/pca.js';
import './Step24PCA.css';

const PCA_STEPS = [
  {
    id: 1,
    shortTitle: '1. Mean & Variance (1D)',
    title: 'Step 1: How Spread Out Are the Data Points?',
    icon: MoveHorizontal
  },
  {
    id: 2,
    shortTitle: '2. Covariance (2D)',
    title: 'Step 2: What Happens When Two Variables Change Together?',
    icon: Grid
  }
];

const POINT_COLORS = ['#C59B67', '#697951', '#3B82F6', '#8B5CF6', '#EC4899'];

// 1D Number Line SVG geometry
const LINE_W = 540;
const LINE_H = 190;
const LINE_PAD = 42;
const LINE_MIN = 0;
const LINE_MAX = 10;

function x1DToSvg(x) {
  return LINE_PAD + ((x - LINE_MIN) / (LINE_MAX - LINE_MIN)) * (LINE_W - LINE_PAD * 2);
}

function svgToX1D(svgX) {
  const raw = LINE_MIN + ((svgX - LINE_PAD) / (LINE_W - LINE_PAD * 2)) * (LINE_MAX - LINE_MIN);
  return Math.max(LINE_MIN, Math.min(LINE_MAX, roundStat(Math.round(raw * 2) / 2, 1)));
}

// 2D Plane SVG geometry
const PLANE_SIZE = 480;
const PLANE_PAD = 42;
const PLANE_MIN = 0;
const PLANE_MAX = 6;
const PLANE_SPAN = PLANE_MAX - PLANE_MIN;
const PLOT_LEN = PLANE_SIZE - PLANE_PAD * 2;

function toSvg2DX(x) {
  return PLANE_PAD + ((x - PLANE_MIN) / PLANE_SPAN) * PLOT_LEN;
}

function toSvg2DY(y) {
  return PLANE_PAD + ((PLANE_MAX - y) / PLANE_SPAN) * PLOT_LEN;
}

function fromSvg2D(svgX, svgY) {
  const rawX = PLANE_MIN + ((svgX - PLANE_PAD) / PLOT_LEN) * PLANE_SPAN;
  const rawY = PLANE_MAX - ((svgY - PLANE_PAD) / PLOT_LEN) * PLANE_SPAN;
  const clampSnap = (v) => Math.max(PLANE_MIN, Math.min(PLANE_MAX, roundStat(Math.round(v * 2) / 2, 1)));
  return [clampSnap(rawX), clampSnap(rawY)];
}

export default function Step24PCA({ onSelectStep }) {
  const { level } = useLearnerLevel();
  const isAdvanced = level === 'advanced';

  const [lessonStep, setLessonStep] = useState(1);

  // Step 1: 1D data points
  const [values1D, setValues1D] = useState(DEFAULT_PCA_1D);
  const [selected1D, setSelected1D] = useState(0);
  const [drag1D, setDrag1D] = useState(null);
  const svg1DRef = useRef(null);

  // Step 2: 2D data points
  const [points2D, setPoints2D] = useState(PCA_2D_PRESETS.positive.points);
  const [selected2D, setSelected2D] = useState(0);
  const [drag2D, setDrag2D] = useState(null);
  const [showRectangles, setShowRectangles] = useState(true);
  const [showPC1, setShowPC1] = useState(true);
  const svg2DRef = useRef(null);

  const stats1D = useMemo(() => analyze1D(values1D), [values1D]);
  const stats2D = useMemo(() => analyze2D(points2D), [points2D]);

  // 1D pointer dragging
  const handle1DPointerMove = useCallback(
    (e) => {
      if (drag1D === null || !svg1DRef.current) return;
      const rect = svg1DRef.current.getBoundingClientRect();
      if (!rect.width) return;
      const svgX = ((e.clientX - rect.left) / rect.width) * LINE_W;
      const nextX = svgToX1D(svgX);
      setValues1D((prev) => prev.map((v, i) => (i === drag1D ? nextX : v)));
    },
    [drag1D]
  );

  // 2D pointer dragging
  const handle2DPointerMove = useCallback(
    (e) => {
      if (drag2D === null || !svg2DRef.current) return;
      const rect = svg2DRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const svgX = ((e.clientX - rect.left) / rect.width) * PLANE_SIZE;
      const svgY = ((e.clientY - rect.top) / rect.height) * PLANE_SIZE;
      const nextPt = fromSvg2D(svgX, svgY);
      setPoints2D((prev) => prev.map((p, i) => (i === drag2D ? nextPt : p)));
    },
    [drag2D]
  );

  // 1D experiment shortcuts
  const shiftAll1D = (delta) => {
    setValues1D((prev) => {
      const canShift = prev.every((v) => v + delta >= LINE_MIN && v + delta <= LINE_MAX);
      if (!canShift) return prev;
      return prev.map((v) => roundStat(v + delta, 1));
    });
  };

  const spreadOut1D = () => setValues1D([0, 2, 5, 8, 10]);
  const collapseToMean1D = () => {
    const m = Math.max(LINE_MIN, Math.min(LINE_MAX, roundStat(Math.round(stats1D.mean * 2) / 2, 1)));
    setValues1D([m, m, m, m, m]);
  };

  const progressPct = (lessonStep / PCA_STEPS.length) * 100;

  const meanLatex = `\\bar{X} = \\frac{1}{${stats1D.n}}\\sum_{i=1}^{${stats1D.n}} x_i = ${formatStat(stats1D.mean)}`;
  const varLatex = `\\text{Var}(X) = \\frac{1}{${stats1D.n}-1}\\sum_{i=1}^{${stats1D.n}}(x_i - \\bar{X})^2 = ${formatStat(stats1D.variance)}`;
  const covLatex = `\\text{Cov}(X, Y) = \\frac{1}{${stats2D.n}-1}\\sum_{i=1}^{${stats2D.n}}(x_i - \\bar{X})(y_i - \\bar{Y}) = ${formatStat(stats2D.covXY)}`;
  const covMatrixLatex = `\\Sigma = \\begin{bmatrix} \\text{Var}(X) & \\text{Cov}(X,Y) \\\\ \\text{Cov}(X,Y) & \\text{Var}(Y) \\end{bmatrix} = \\begin{bmatrix} ${formatStat(stats2D.varX)} & ${formatStat(stats2D.covXY)} \\\\ ${formatStat(stats2D.covXY)} & ${formatStat(stats2D.varY)} \\end{bmatrix}`;

  const covSignBadge =
    Math.abs(stats2D.covXY) < 0.02
      ? { text: 'Zero Covariance (No Linear Association)', cls: 'neutral' }
      : stats2D.covXY > 0
        ? { text: 'Positive Covariance (Move Together)', cls: 'pos' }
        : { text: 'Negative Covariance (Opposite Directions)', cls: 'neg' };

  return (
    <div className="math-step-view pca-lab-root">
      {/* Header Box */}
      <div className="step-header-box pca-header-box">
        <div className="pca-header-top">
          <div>
            <div className="pca-eyebrow-row">
              <span className="badge-tag-mini">MatrixLens • Module 24 • Discovering PCA</span>
              <span className={`pca-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                {isAdvanced ? <Binary size={12} /> : <GraduationCap size={12} />}
                <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
              </span>
            </div>
            <h1 className="step-heading pca-main-title">
              Discovering Principal Component Analysis (PCA)
            </h1>
          </div>

          <div className="pca-progress-summary">
            <span className="pca-progress-text">
              Step <strong>{lessonStep}</strong> of <strong>{PCA_STEPS.length}</strong>
            </span>
            <div className="pca-progress-track">
              <div className="pca-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>

        <p className="step-description pca-header-desc">
          Can we describe data using fewer dimensions without losing important information? Explore
          how <strong>mean</strong>, <strong>variance</strong>, and <strong>covariance</strong>{' '}
          reveal the dominant directions of variation in data.
        </p>

        <div className="pca-stepper-bar" role="tablist" aria-label="PCA 2-step sequence">
          {PCA_STEPS.map((st) => {
            const Icon = st.icon;
            const active = lessonStep === st.id;
            return (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`pca-step-pill ${active ? 'active' : ''}`}
                onClick={() => setLessonStep(st.id)}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{st.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 1: MEAN AND VARIANCE (1D) */}
      {lessonStep === 1 && (
        <div className="pca-workbench-grid">
          {/* LEFT: Number Line + Guided Questions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <section className="pca-card" aria-label="Interactive 1D Number Line">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <MoveHorizontal size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Interactive Number Line (Drag Points x₁ – x₅)</span>
                </span>
                <button
                  type="button"
                  className="pca-btn"
                  onClick={() => setValues1D(DEFAULT_PCA_1D)}
                >
                  <RotateCcw size={13} />
                  <span>Reset [1,2,3,4,5]</span>
                </button>
              </div>

              <svg
                ref={svg1DRef}
                viewBox={`0 0 ${LINE_W} ${LINE_H}`}
                className="pca-svg"
                role="img"
                aria-label="1D number line with draggable data points and mean"
                onPointerMove={handle1DPointerMove}
                onPointerUp={() => setDrag1D(null)}
                onPointerLeave={() => setDrag1D(null)}
              >
                <rect x={14} y={14} width={LINE_W - 28} height={LINE_H - 28} rx={12} className="pca-plot-bg" />

                {/* Number line axis */}
                <line
                  x1={LINE_PAD}
                  y1={115}
                  x2={LINE_W - LINE_PAD}
                  y2={115}
                  className="pca-axis-line"
                />

                {/* Ticks 0..10 */}
                {Array.from({ length: 11 }, (_, t) => {
                  const sx = x1DToSvg(t);
                  return (
                    <g key={`tick-${t}`}>
                      <line x1={sx} y1={109} x2={sx} y2={121} className="pca-axis-line" />
                      <text x={sx} y={139} textAnchor="middle" className="pca-tick-text">
                        {t}
                      </text>
                    </g>
                  );
                })}

                {/* Mean Vertical Line */}
                <line
                  x1={x1DToSvg(stats1D.mean)}
                  y1={28}
                  x2={x1DToSvg(stats1D.mean)}
                  y2={148}
                  stroke="#3B82F6"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                />
                <text
                  x={x1DToSvg(stats1D.mean)}
                  y={164}
                  textAnchor="middle"
                  style={{ fontSize: '11px', fontWeight: 700, fill: '#3B82F6', fontFamily: 'var(--font-mono)' }}
                >
                  X̄ = {formatStat(stats1D.mean)}
                </text>

                {/* Deviation lines & Draggable Points */}
                {values1D.map((val, idx) => {
                  const sx = x1DToSvg(val);
                  const mx = x1DToSvg(stats1D.mean);
                  const laneY = 44 + (idx % 3) * 20;
                  const isSel = idx === selected1D;
                  const color = POINT_COLORS[idx % POINT_COLORS.length];

                  return (
                    <g key={`pt1d-${idx}`}>
                      {/* Deviation segment from mean to point */}
                      {Math.abs(val - stats1D.mean) > 0.05 && (
                        <line
                          x1={mx}
                          y1={laneY}
                          x2={sx}
                          y2={laneY}
                          stroke={color}
                          strokeWidth={1.6}
                          strokeOpacity={0.65}
                        />
                      )}
                      <line
                        x1={sx}
                        y1={laneY}
                        x2={sx}
                        y2={115}
                        stroke={color}
                        strokeWidth={1}
                        strokeDasharray="2 2"
                        strokeOpacity={0.55}
                      />
                      <g
                        style={{ cursor: 'grab' }}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          setSelected1D(idx);
                          e.currentTarget.setPointerCapture?.(e.pointerId);
                          setDrag1D(idx);
                        }}
                      >
                        {isSel && (
                          <circle cx={sx} cy={115} r={12} fill="rgba(197,155,103,0.22)" stroke={color} strokeWidth={1.6} />
                        )}
                        <circle
                          cx={sx}
                          cy={115}
                          r={7}
                          fill={color}
                          stroke="#ffffff"
                          strokeWidth={1.8}
                        />
                        <text x={sx} y={laneY - 5} textAnchor="middle" className="pca-point-label">
                          x{idx + 1}={formatStat(val, 1)}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>

              {/* Quick Experiment Buttons */}
              <div className="pca-action-row">
                <button type="button" className="pca-btn" onClick={spreadOut1D}>
                  Spread Farther Apart
                </button>
                <button type="button" className="pca-btn" onClick={collapseToMean1D}>
                  Make Var(X) = 0
                </button>
                <button type="button" className="pca-btn" onClick={() => shiftAll1D(-1)}>
                  Shift All −1
                </button>
                <button type="button" className="pca-btn" onClick={() => shiftAll1D(1)}>
                  Shift All +1
                </button>
              </div>
            </section>

            {/* Student Discovery Questions */}
            <section className="pca-card" aria-label="Questions for students">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <HelpCircle size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Explore &amp; Answer</span>
                </span>
              </div>
              <div className="pca-questions-grid">
                <div className="pca-question-card">
                  <h3 className="pca-question-title">1. Moving Points Farther Apart</h3>
                  <p className="pca-question-body">
                    When points move farther from X̄, deviations <code>(xᵢ − X̄)²</code> grow quadratically, so{' '}
                    <strong>Var(X) increases</strong> (try “Spread Farther Apart”).
                  </p>
                </div>
                <div className="pca-question-card">
                  <h3 className="pca-question-title">2. Making Variance Equal Zero</h3>
                  <p className="pca-question-body">
                    Set all 5 points to the same value so every <code>xᵢ − X̄ = 0</code>. Currently:{' '}
                    <strong>{stats1D.variance === 0 ? 'Var(X) = 0 achieved!' : `Var(X) = ${formatStat(stats1D.variance)}`}</strong>
                  </p>
                </div>
                <div className="pca-question-card">
                  <h3 className="pca-question-title">3. Shifting All Values Equally</h3>
                  <p className="pca-question-body">
                    Click “Shift All +1” or “−1”: <strong>X̄ changes</strong>, but every distance{' '}
                    <code>xᵢ − X̄</code> stays identical, so <strong>Var(X) does not change!</strong>
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT: Sliders + Mean & Variance Breakdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <section className="pca-card" aria-label="1D Point Sliders">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Adjust Individual Points</span>
                </span>
                <span className="badge-tag-mini">X = [{values1D.map((v) => formatStat(v, 1)).join(', ')}]</span>
              </div>

              {values1D.map((val, idx) => (
                <div key={`sl1d-${idx}`} className="pca-slider-row">
                  <div className="pca-slider-top">
                    <span>Point x{idx + 1}</span>
                    <strong>{formatStat(val, 1)}</strong>
                  </div>
                  <input
                    type="range"
                    className="pca-slider"
                    min={LINE_MIN}
                    max={LINE_MAX}
                    step={0.5}
                    value={val}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setSelected1D(idx);
                      setValues1D((prev) => prev.map((v, i) => (i === idx ? next : v)));
                    }}
                  />
                </div>
              ))}
            </section>

            <section className="pca-card" aria-label="Mean and Variance Formulas">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <Activity size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Live Mean &amp; Sample Variance</span>
                </span>
              </div>

              <div className="pca-stat-grid">
                <div className="pca-stat-tile">
                  <span className="pca-stat-label">Mean (X̄)</span>
                  <span className="pca-stat-value">{formatStat(stats1D.mean)}</span>
                </div>
                <div className="pca-stat-tile">
                  <span className="pca-stat-label">Variance Var(X)</span>
                  <span className="pca-stat-value">{formatStat(stats1D.variance)}</span>
                </div>
                <div className="pca-stat-tile">
                  <span className="pca-stat-label">Std Dev (s)</span>
                  <span className="pca-stat-value">{formatStat(stats1D.stdDev)}</span>
                </div>
              </div>

              <div className="pca-formula-box">
                <MathView formula={meanLatex} block />
              </div>
              <div className="pca-formula-box">
                <MathView formula={varLatex} block />
              </div>

              <div className="pca-table-wrap">
                <table className="pca-table">
                  <thead>
                    <tr>
                      <th>Point</th>
                      <th>xᵢ</th>
                      <th>xᵢ − X̄</th>
                      <th>(xᵢ − X̄)²</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats1D.rows.map((r) => (
                      <tr
                        key={`r1d-${r.index}`}
                        className={r.index === selected1D ? 'selected-row' : ''}
                        onClick={() => setSelected1D(r.index)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td>x{r.index + 1}</td>
                        <td>{formatStat(r.x, 1)}</td>
                        <td className={r.deviation >= 0 ? 'pca-pos' : 'pca-neg'}>
                          {r.deviation > 0 ? `+${formatStat(r.deviation)}` : formatStat(r.deviation)}
                        </td>
                        <td>{formatStat(r.squaredDeviation)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* STEP 2: COVARIANCE (2D) */}
      {lessonStep === 2 && (
        <div className="pca-workbench-grid">
          {/* LEFT: 2D Coordinate Plane */}
          <section className="pca-card" aria-label="Interactive 2D Covariance Plane">
            <div className="pca-card-header">
              <span className="pca-card-title">
                <Grid size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>2D Coordinate Plane &amp; Mean Crosshairs</span>
              </span>
              <div className="pca-action-row">
                <button
                  type="button"
                  className={`pca-btn ${showRectangles ? 'active' : ''}`}
                  onClick={() => setShowRectangles((v) => !v)}
                >
                  Deviation Rects
                </button>
                <button
                  type="button"
                  className={`pca-btn ${showPC1 ? 'active' : ''}`}
                  onClick={() => setShowPC1((v) => !v)}
                >
                  PC1 Axis
                </button>
              </div>
            </div>

            {/* Presets */}
            <div className="pca-action-row">
              {Object.values(PCA_2D_PRESETS).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="pca-btn"
                  onClick={() => setPoints2D(preset.points)}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <svg
              ref={svg2DRef}
              viewBox={`0 0 ${PLANE_SIZE} ${PLANE_SIZE}`}
              className="pca-svg"
              style={{ maxWidth: '480px', margin: '0 auto' }}
              role="img"
              aria-label="2D coordinate plane showing points, mean crosshairs, and covariance"
              onPointerMove={handle2DPointerMove}
              onPointerUp={() => setDrag2D(null)}
              onPointerLeave={() => setDrag2D(null)}
            >
              <rect x={PLANE_PAD} y={PLANE_PAD} width={PLOT_LEN} height={PLOT_LEN} rx={10} className="pca-plot-bg" />

              {/* Gridlines 0..6 */}
              {Array.from({ length: 7 }, (_, t) => {
                const sx = toSvg2DX(t);
                const sy = toSvg2DY(t);
                return (
                  <g key={`g2d-${t}`}>
                    <line x1={sx} y1={PLANE_PAD} x2={sx} y2={PLANE_SIZE - PLANE_PAD} className="pca-grid-line" />
                    <line x1={PLANE_PAD} y1={sy} x2={PLANE_SIZE - PLANE_PAD} y2={sy} className="pca-grid-line" />
                    <text x={sx} y={PLANE_SIZE - PLANE_PAD + 16} textAnchor="middle" className="pca-tick-text">
                      {t}
                    </text>
                    <text x={PLANE_PAD - 10} y={sy + 3.5} textAnchor="end" className="pca-tick-text">
                      {t}
                    </text>
                  </g>
                );
              })}

              {/* Mean Crosshairs (X̄, Ȳ) */}
              <line
                x1={toSvg2DX(stats2D.meanX)}
                y1={PLANE_PAD}
                x2={toSvg2DX(stats2D.meanX)}
                y2={PLANE_SIZE - PLANE_PAD}
                stroke="#3B82F6"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              <line
                x1={PLANE_PAD}
                y1={toSvg2DY(stats2D.meanY)}
                x2={PLANE_SIZE - PLANE_PAD}
                y2={toSvg2DY(stats2D.meanY)}
                stroke="#3B82F6"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />

              {/* Dominant Direction PC1 through (X̄, Ȳ) */}
              {showPC1 && stats2D.varX + stats2D.varY > 0.001 && (
                <line
                  x1={toSvg2DX(stats2D.meanX - stats2D.pc1[0] * 3.5)}
                  y1={toSvg2DY(stats2D.meanY - stats2D.pc1[1] * 3.5)}
                  x2={toSvg2DX(stats2D.meanX + stats2D.pc1[0] * 3.5)}
                  y2={toSvg2DY(stats2D.meanY + stats2D.pc1[1] * 3.5)}
                  stroke="var(--accent-primary, #C59B67)"
                  strokeWidth={2.2}
                  strokeOpacity={0.75}
                />
              )}

              {/* Signed Deviation Rectangles from (X̄, Ȳ) to (x_i, y_i) */}
              {showRectangles &&
                stats2D.rows.map((r) => {
                  if (Math.abs(r.dx) < 0.05 || Math.abs(r.dy) < 0.05) return null;
                  const xA = toSvg2DX(stats2D.meanX);
                  const yA = toSvg2DY(stats2D.meanY);
                  const xB = toSvg2DX(r.x);
                  const yB = toSvg2DY(r.y);
                  const rectX = Math.min(xA, xB);
                  const rectY = Math.min(yA, yB);
                  const rectW = Math.abs(xB - xA);
                  const rectH = Math.abs(yB - yA);
                  const isPos = r.product >= 0;
                  return (
                    <rect
                      key={`drect-${r.index}`}
                      x={rectX}
                      y={rectY}
                      width={rectW}
                      height={rectH}
                      fill={isPos ? 'rgba(16, 185, 129, 0.10)' : 'rgba(239, 68, 68, 0.10)'}
                      stroke={isPos ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}
                      strokeWidth={1}
                    />
                  );
                })}

              {/* Mean Center Point */}
              <circle cx={toSvg2DX(stats2D.meanX)} cy={toSvg2DY(stats2D.meanY)} r={4.5} fill="#3B82F6" />

              {/* Draggable 2D Points */}
              {points2D.map((pt, idx) => {
                const sx = toSvg2DX(pt[0]);
                const sy = toSvg2DY(pt[1]);
                const isSel = idx === selected2D;
                const color = POINT_COLORS[idx % POINT_COLORS.length];
                return (
                  <g
                    key={`p2d-${idx}`}
                    style={{ cursor: 'grab' }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelected2D(idx);
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      setDrag2D(idx);
                    }}
                  >
                    {isSel && (
                      <circle cx={sx} cy={sy} r={12} fill="rgba(197,155,103,0.22)" stroke={color} strokeWidth={1.6} />
                    )}
                    <circle cx={sx} cy={sy} r={6.5} fill={color} stroke="#ffffff" strokeWidth={1.6} />
                    <text x={sx + 9} y={sy - 7} className="pca-point-label">
                      P{idx + 1}({formatStat(pt[0], 1)},{formatStat(pt[1], 1)})
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="pca-stat-grid">
              <div className="pca-stat-tile">
                <span className="pca-stat-label">Mean (X̄, Ȳ)</span>
                <span className="pca-stat-value">
                  ({formatStat(stats2D.meanX)}, {formatStat(stats2D.meanY)})
                </span>
              </div>
              <div className="pca-stat-tile">
                <span className="pca-stat-label">Cov(X, Y)</span>
                <span className={`pca-stat-value ${stats2D.covXY > 0.02 ? 'pca-pos' : stats2D.covXY < -0.02 ? 'pca-neg' : ''}`}>
                  {formatStat(stats2D.covXY)}
                </span>
              </div>
              <div className="pca-stat-tile">
                <span className="pca-stat-label">PC1 Variance Share</span>
                <span className="pca-stat-value">{Math.round(stats2D.varianceExplained * 100)}%</span>
              </div>
            </div>
          </section>

          {/* RIGHT: Point Sliders + Covariance Matrix + Deviations Table */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <section className="pca-card" aria-label="2D Point Editor">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Edit Selected Point (P{selected2D + 1})</span>
                </span>
                <span className="badge-tag-mini">{covSignBadge.text}</span>
              </div>

              <div className="pca-action-row">
                {points2D.map((pt, idx) => (
                  <button
                    key={`sel2d-${idx}`}
                    type="button"
                    className={`pca-btn ${idx === selected2D ? 'active' : ''}`}
                    onClick={() => setSelected2D(idx)}
                  >
                    P{idx + 1}({formatStat(pt[0], 1)}, {formatStat(pt[1], 1)})
                  </button>
                ))}
              </div>

              <div className="pca-slider-row">
                <div className="pca-slider-top">
                  <span>P{selected2D + 1} — X Value</span>
                  <strong>{formatStat(points2D[selected2D][0], 1)}</strong>
                </div>
                <input
                  type="range"
                  className="pca-slider"
                  min={PLANE_MIN}
                  max={PLANE_MAX}
                  step={0.5}
                  value={points2D[selected2D][0]}
                  onChange={(e) => {
                    const nextX = Number(e.target.value);
                    setPoints2D((prev) => prev.map((p, i) => (i === selected2D ? [nextX, p[1]] : p)));
                  }}
                />
              </div>

              <div className="pca-slider-row">
                <div className="pca-slider-top">
                  <span>P{selected2D + 1} — Y Value</span>
                  <strong>{formatStat(points2D[selected2D][1], 1)}</strong>
                </div>
                <input
                  type="range"
                  className="pca-slider"
                  min={PLANE_MIN}
                  max={PLANE_MAX}
                  step={0.5}
                  value={points2D[selected2D][1]}
                  onChange={(e) => {
                    const nextY = Number(e.target.value);
                    setPoints2D((prev) => prev.map((p, i) => (i === selected2D ? [p[0], nextY] : p)));
                  }}
                />
              </div>
            </section>

            <section className="pca-card" aria-label="Covariance Equations and Table">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <Sparkles size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Covariance Matrix &amp; Deviation Products</span>
                </span>
                <span className="badge-tag-mini">Var(X) = Cov(X, X)</span>
              </div>

              <div className="pca-formula-box">
                <MathView formula={covLatex} block />
              </div>
              <div className="pca-formula-box">
                <MathView formula={covMatrixLatex} block />
              </div>

              <div className="pca-table-wrap">
                <table className="pca-table">
                  <thead>
                    <tr>
                      <th>Pt</th>
                      <th>xᵢ − X̄</th>
                      <th>yᵢ − Ȳ</th>
                      <th>Product</th>
                      <th>Meaning</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats2D.rows.map((r) => (
                      <tr
                        key={`r2d-${r.index}`}
                        className={r.index === selected2D ? 'selected-row' : ''}
                        onClick={() => setSelected2D(r.index)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td>P{r.index + 1}</td>
                        <td className={r.dx >= 0 ? 'pca-pos' : 'pca-neg'}>
                          {r.dx > 0 ? `+${formatStat(r.dx)}` : formatStat(r.dx)}
                        </td>
                        <td className={r.dy >= 0 ? 'pca-pos' : 'pca-neg'}>
                          {r.dy > 0 ? `+${formatStat(r.dy)}` : formatStat(r.dy)}
                        </td>
                        <td className={r.product >= 0 ? 'pca-pos' : 'pca-neg'}>
                          {r.product > 0 ? `+${formatStat(r.product)}` : formatStat(r.product)}
                        </td>
                        <td>{r.meaning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pca-question-card">
                <h3 className="pca-question-title">Key Distinction: Variance vs. Covariance</h3>
                <p className="pca-question-body">
                  <strong>Var(X) = Cov(X, X)</strong> measures the spread of a single variable, whereas{' '}
                  <strong>Cov(X, Y)</strong> measures how two variables vary together. Zero covariance means no{' '}
                  <em>linear</em> association (try “Zero Cov (Nonlinear U-Curve)” to see a curved relationship with{' '}
                  <code>Cov = 0</code>).
                </p>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Internal Step Switcher */}
      <div className="pca-bottom-nav">
        <button
          type="button"
          className="pca-btn"
          disabled={lessonStep <= 1}
          onClick={() => setLessonStep(1)}
        >
          <ChevronLeft size={14} />
          <span>Step 1: Mean &amp; Variance</span>
        </button>

        <button
          type="button"
          className="pca-btn primary"
          disabled={lessonStep >= 2}
          onClick={() => setLessonStep(2)}
        >
          <span>Step 2: Covariance (2D)</span>
          <ChevronRight size={14} />
        </button>
      </div>

      <div style={{ marginTop: '0.5rem' }}>
        <ModuleDocumentation stepNumber={24} defaultOpen={false} />
      </div>

      <StepFooter stepNumber={24} onSelectStep={onSelectStep} />
    </div>
  );
}
