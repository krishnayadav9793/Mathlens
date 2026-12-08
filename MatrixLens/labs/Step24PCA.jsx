import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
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
  MoveHorizontal,
  Crosshair,
  Compass,
  Play,
  Table2
} from 'lucide-react';
import ModuleDocumentation from '../components/experiment/ModuleDocumentation';
import StepFooter from '../components/layout/StepFooter';
import { MathView } from '../../shared/ui/MathView';
import { useLearnerLevel } from '../../shared/hooks/useLearnerLevel';
import {
  DEFAULT_PCA_1D,
  DEFAULT_PCA_2D,
  PCA_2D_PRESETS,
  analyze1D,
  analyze2D,
  projectPointsOntoAngle,
  computeVarianceSweep,
  formatStat,
  roundStat
} from '../../shared/core/math/pca.js';
import './Step24PCA.css';

const PCA_STEPS = [
  {
    id: 1,
    shortTitle: '1. Mean & Variance',
    title: 'Step 1: How spread out are the data points?',
    concept: 'Mean and Variance (1D)',
    icon: MoveHorizontal,
    basicDesc: 'Slide points along a number line to see how their average (mean) and spread (variance) respond.',
    advDesc: 'Measure 1D location X̄ = (1/n)∑xᵢ and sample variance Var(X) = (1/(n−1))∑(xᵢ − X̄)².'
  },
  {
    id: 2,
    shortTitle: '2. Covariance',
    title: 'Step 2: What happens when two variables change together?',
    concept: 'Covariance (2D)',
    icon: Grid,
    basicDesc: 'Explore positive, negative, and zero covariance by seeing whether X and Y move together or opposite.',
    advDesc: 'Compute Cov(X, Y) = (1/(n−1))∑(xᵢ − X̄)(yᵢ − Ȳ) and inspect signed deviation rectangles.'
  },
  {
    id: 3,
    shortTitle: '3. Covariance Matrix',
    title: 'Step 3: Can we represent variation using a single matrix?',
    concept: 'Covariance Matrix C',
    icon: Table2,
    basicDesc: 'Pack Var(X), Var(Y), and Cov(X, Y) into one symmetric 2 × 2 matrix C and drag points to update it.',
    advDesc: 'Form C = [[Var(X), Cov(X,Y)], [Cov(Y,X), Var(Y)]] from data matrix A ∈ ℝⁿˣ² and inspect symmetry & bounds.'
  },
  {
    id: 4,
    shortTitle: '4. Mean Centring',
    title: 'Step 4: What happens when we shift the origin to the mean?',
    concept: 'Mean Centring & (1/(n−1)) AᶜᵀAᶜ',
    icon: Crosshair,
    basicDesc: 'Click “Centre the Data” to animate shifting the mean to (0, 0) and verify that variance & covariance never change.',
    advDesc: 'Subtract (X̄, Ȳ) to form centred matrix Aᶜ; verify C = (1/(n−1)) AᶜᵀAᶜ is invariant to translation.'
  },
  {
    id: 5,
    shortTitle: '5. Directional Variance',
    title: 'Step 5: Along which direction do the data points vary the most?',
    concept: 'Directional Variance & Orthogonal Projection',
    icon: Compass,
    basicDesc: 'Rotate the line from 0° to 180° and watch projected points spread out to find the angle of maximum variance (~52°).',
    advDesc: 'Project Aᶜ onto u = [cosθ, sinθ]ᵀ via pᵢ = xᶜᵢ cosθ + yᶜᵢ sinθ and verify Var(p) = uᵀ C u.'
  },
  {
    id: 6,
    shortTitle: '6. Eigenvalues & PCA',
    title: 'Step 6: Can we mathematically determine maximum variance?',
    concept: 'Eigenvalues, Eigenvectors & Principal Components',
    icon: Sparkles,
    basicDesc: 'Compare Step 5’s best angle with the covariance matrix’s eigenvectors — this is Principal Component Analysis (PCA)!',
    advDesc: 'Solve C v = λ v to recover orthogonal principal axes PC1, PC2 with eigenvalues λ₁, λ₂ matching directional extrema.'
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

// Generic 2D Plane SVG helper
function makePlaneMapper(size, pad, min, max) {
  const span = max - min;
  const plotLen = size - pad * 2;
  return {
    size,
    pad,
    min,
    max,
    plotLen,
    toX: (x) => pad + ((x - min) / span) * plotLen,
    toY: (y) => pad + ((max - y) / span) * plotLen,
    fromSvg: (svgX, svgY) => {
      const rawX = min + ((svgX - pad) / plotLen) * span;
      const rawY = max - ((svgY - pad) / plotLen) * span;
      const clampSnap = (v) => Math.max(min, Math.min(max, roundStat(Math.round(v * 2) / 2, 1)));
      return [clampSnap(rawX), clampSnap(rawY)];
    }
  };
}

const PLANE_ORIG = makePlaneMapper(460, 40, 0, 8);
const PLANE_CENTERING = makePlaneMapper(460, 40, -4, 8);
const PLANE_CENTERED = makePlaneMapper(460, 40, -4.5, 4.5);

function buildMatrixLatex(name, rows, decimals = 2) {
  const body = rows.map((r) => r.map((v) => formatStat(v, decimals)).join(' & ')).join(' \\\\ ');
  return `${name} = \\begin{bmatrix} ${body} \\end{bmatrix}`;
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

  // Steps 2–6 shared 2D dataset (starts at PDF dataset X=[1..5], Y=[2,3,3,5,7])
  const [points2D, setPoints2D] = useState(DEFAULT_PCA_2D);
  const [selected2D, setSelected2D] = useState(0);
  const [drag2D, setDrag2D] = useState(null);
  const [showRectangles, setShowRectangles] = useState(true);
  const svg2DRef = useRef(null);

  // Step 4: Mean centring animation (0 = original, 1 = centred)
  const [centerProgress, setCenterProgress] = useState(0);
  const [isCenterAnimating, setIsCenterAnimating] = useState(false);
  const centerRafRef = useRef(null);

  // Step 5: Directional variance slider angle (0..180 deg)
  const [angleDeg, setAngleDeg] = useState(0);
  const [isSweeping, setIsSweeping] = useState(false);
  const sweepRafRef = useRef(null);

  // Step 6: 2D -> 1D projection toggle
  const [projectOntoPC1, setProjectOntoPC1] = useState(false);

  const stats1D = useMemo(() => analyze1D(values1D), [values1D]);
  const stats2D = useMemo(() => analyze2D(points2D), [points2D]);

  const projection = useMemo(
    () => projectPointsOntoAngle(stats2D.centeredPoints, stats2D.covarianceMatrix, angleDeg),
    [stats2D.centeredPoints, stats2D.covarianceMatrix, angleDeg]
  );

  const sweepData = useMemo(
    () => computeVarianceSweep(stats2D.covarianceMatrix, 2),
    [stats2D.covarianceMatrix]
  );

  // Cleanup animations on unmount
  useEffect(() => {
    return () => {
      if (centerRafRef.current) cancelAnimationFrame(centerRafRef.current);
      if (sweepRafRef.current) cancelAnimationFrame(sweepRafRef.current);
    };
  }, []);

  // Animate centring (Step 4)
  const animateCentering = (target) => {
    if (centerRafRef.current) cancelAnimationFrame(centerRafRef.current);
    const startVal = centerProgress;
    const startTime = performance.now();
    const duration = 650;
    setIsCenterAnimating(true);

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth easeInOutCubic
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setCenterProgress(startVal + (target - startVal) * eased);
      if (t < 1) {
        centerRafRef.current = requestAnimationFrame(tick);
      } else {
        setCenterProgress(target);
        setIsCenterAnimating(false);
      }
    };
    centerRafRef.current = requestAnimationFrame(tick);
  };

  // Animate 0 -> 180 sweep (Step 5)
  const toggleSweep = () => {
    if (isSweeping) {
      if (sweepRafRef.current) cancelAnimationFrame(sweepRafRef.current);
      setIsSweeping(false);
      return;
    }
    setIsSweeping(true);
    let current = 0;
    setAngleDeg(0);
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      current += dt * 48; // 48 deg/sec
      if (current >= 180) {
        setAngleDeg(180);
        setIsSweeping(false);
        return;
      }
      setAngleDeg(Math.round(current));
      sweepRafRef.current = requestAnimationFrame(tick);
    };
    sweepRafRef.current = requestAnimationFrame(tick);
  };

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

  // 2D pointer dragging (used in Steps 2 & 3)
  const handle2DPointerMove = useCallback(
    (e) => {
      if (drag2D === null || !svg2DRef.current) return;
      const rect = svg2DRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const svgX = ((e.clientX - rect.left) / rect.width) * PLANE_ORIG.size;
      const svgY = ((e.clientY - rect.top) / rect.height) * PLANE_ORIG.size;
      const nextPt = PLANE_ORIG.fromSvg(svgX, svgY);
      setPoints2D((prev) => prev.map((p, i) => (i === drag2D ? nextPt : p)));
    },
    [drag2D]
  );

  // 1D shortcuts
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

  const activeStepMeta = PCA_STEPS[lessonStep - 1];
  const progressPct = (lessonStep / PCA_STEPS.length) * 100;

  // Step 4 interpolated points for smooth animation
  const animatedPointsStep4 = useMemo(
    () =>
      points2D.map(([x, y]) => [
        x - centerProgress * stats2D.meanX,
        y - centerProgress * stats2D.meanY
      ]),
    [points2D, centerProgress, stats2D.meanX, stats2D.meanY]
  );
  const animatedMeanStep4 = [
    stats2D.meanX * (1 - centerProgress),
    stats2D.meanY * (1 - centerProgress)
  ];

  // LaTeX expressions
  const meanLatex = `\\bar{X} = \\frac{1}{${stats1D.n}}\\sum_{i=1}^{${stats1D.n}} x_i = ${formatStat(stats1D.mean)}`;
  const varLatex = `\\text{Var}(X) = \\frac{1}{${stats1D.n}-1}\\sum_{i=1}^{${stats1D.n}}(x_i - \\bar{X})^2 = ${formatStat(stats1D.variance)}`;
  const covLatex = `\\text{Cov}(X, Y) = \\frac{1}{${stats2D.n}-1}\\sum_{i=1}^{${stats2D.n}}(x_i - \\bar{X})(y_i - \\bar{Y}) = ${formatStat(stats2D.covXY)}`;
  const dataMatrixALatex = buildMatrixLatex('A', points2D, 1);
  const centeredMatrixAcLatex = buildMatrixLatex('A_c', stats2D.centeredPoints, 2);
  const covMatrixLatex = `C = \\begin{bmatrix} \\text{Var}(X) & \\text{Cov}(X,Y) \\\\ \\text{Cov}(Y,X) & \\text{Var}(Y) \\end{bmatrix} = \\begin{bmatrix} ${formatStat(stats2D.varX)} & ${formatStat(stats2D.covXY)} \\\\ ${formatStat(stats2D.covXY)} & ${formatStat(stats2D.varY)} \\end{bmatrix}`;
  const compactCovLatex = `C = \\frac{1}{n-1} A_c^T A_c = \\begin{bmatrix} ${formatStat(stats2D.centeredCovarianceMatrix[0][0])} & ${formatStat(stats2D.centeredCovarianceMatrix[0][1])} \\\\ ${formatStat(stats2D.centeredCovarianceMatrix[1][0])} & ${formatStat(stats2D.centeredCovarianceMatrix[1][1])} \\end{bmatrix}`;
  const unitVecLatex = `u = \\begin{bmatrix} \\cos(${angleDeg}^\\circ) \\\\ \\sin(${angleDeg}^\\circ) \\end{bmatrix} = \\begin{bmatrix} ${formatStat(projection.unitVector[0], 3)} \\\\ ${formatStat(projection.unitVector[1], 3)} \\end{bmatrix}`;
  const dirVarLatex = `\\sigma_\\theta^2 = u^T C u = ${formatStat(projection.quadraticFormVariance, 3)}`;
  const eigenLatex = `C v = \\lambda v \\implies \\lambda_1 = ${formatStat(stats2D.lambda1, 3)}, \\; \\lambda_2 = ${formatStat(stats2D.lambda2, 3)}`;
  const eigenVecsLatex = `v_1 = \\begin{bmatrix} ${formatStat(stats2D.v1[0], 3)} \\\\ ${formatStat(stats2D.v1[1], 3)} \\end{bmatrix} (${formatStat(stats2D.angle1Deg, 1)}^\\circ), \\quad v_2 = \\begin{bmatrix} ${formatStat(stats2D.v2[0], 3)} \\\\ ${formatStat(stats2D.v2[1], 3)} \\end{bmatrix} (${formatStat(stats2D.angle2Deg, 1)}^\\circ)`;

  // Variance Sweep SVG curve coordinates (Step 5)
  const SWEEP_W = 460;
  const SWEEP_H = 145;
  const SWEEP_PAD_L = 40;
  const SWEEP_PAD_R = 16;
  const SWEEP_PAD_T = 14;
  const SWEEP_PAD_B = 26;
  const maxSweepVal = Math.max(1, sweepData.maxSample.variance * 1.12);
  const sweepToX = (deg) => SWEEP_PAD_L + (deg / 180) * (SWEEP_W - SWEEP_PAD_L - SWEEP_PAD_R);
  const sweepToY = (v) =>
    SWEEP_H - SWEEP_PAD_B - (v / maxSweepVal) * (SWEEP_H - SWEEP_PAD_T - SWEEP_PAD_B);
  const sweepPathD = sweepData.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${sweepToX(s.angleDeg)} ${sweepToY(s.variance)}`)
    .join(' ');

  return (
    <div className="math-step-view pca-lab-root">
      {/* Header Box */}
      <div className="step-header-box pca-header-box">
        <div className="pca-header-top">
          <div>
            <div className="pca-eyebrow-row">
              <span className="badge-tag-mini">MatrixLens • Module 24 • Discovering PCA</span>
              <span className="badge-tag-mini">Method 1 of 3: Geometric Intuition</span>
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
          Can we describe data using fewer dimensions without losing important information? PCA finds
          dominant directions of variation and preserves as much original variance as possible.
        </p>

        {/* 6-Step Interactive Pill Bar */}
        <div className="pca-stepper-bar" role="tablist" aria-label="PCA 6-step learning sequence">
          {PCA_STEPS.map((st) => {
            const Icon = st.icon;
            const active = lessonStep === st.id;
            const completed = lessonStep > st.id;
            return (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`pca-step-pill ${active ? 'active' : ''} ${completed ? 'completed' : ''}`}
                onClick={() => setLessonStep(st.id)}
              >
                <Icon size={13} aria-hidden="true" />
                <span>{st.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Step Context Banner */}
      <div className="pca-lesson-banner">
        <div>
          <h2 className="pca-lesson-title">{activeStepMeta.title}</h2>
          <p className="pca-lesson-sub">
            <strong>Concept:</strong> {activeStepMeta.concept} —{' '}
            {isAdvanced ? activeStepMeta.advDesc : activeStepMeta.basicDesc}
          </p>
        </div>
        <span className="badge-tag-mini">Step {lessonStep} / 6</span>
      </div>

      {/* =========================================================
          STEP 1: MEAN AND VARIANCE (1D)
          ========================================================= */}
      {lessonStep === 1 && (
        <div className="pca-workbench-grid">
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
                <line x1={LINE_PAD} y1={115} x2={LINE_W - LINE_PAD} y2={115} className="pca-axis-line" />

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

                {values1D.map((val, idx) => {
                  const sx = x1DToSvg(val);
                  const mx = x1DToSvg(stats1D.mean);
                  const laneY = 44 + (idx % 3) * 20;
                  const isSel = idx === selected1D;
                  const color = POINT_COLORS[idx % POINT_COLORS.length];

                  return (
                    <g key={`pt1d-${idx}`}>
                      {Math.abs(val - stats1D.mean) > 0.05 && (
                        <line x1={mx} y1={laneY} x2={sx} y2={laneY} stroke={color} strokeWidth={1.6} strokeOpacity={0.65} />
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
                        <circle cx={sx} cy={115} r={7} fill={color} stroke="#ffffff" strokeWidth={1.8} />
                        <text x={sx} y={laneY - 5} textAnchor="middle" className="pca-point-label">
                          x{idx + 1}={formatStat(val, 1)}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>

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

            <section className="pca-card" aria-label="Questions for students">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <HelpCircle size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Questions for Students</span>
                </span>
              </div>
              <div className="pca-questions-grid">
                <div className="pca-question-card">
                  <h3 className="pca-question-title">1. Moving Points Farther Apart?</h3>
                  <p className="pca-question-body">
                    Deviations <code>(xᵢ − X̄)²</code> grow quadratically, so <strong>Var(X) increases</strong>.
                  </p>
                </div>
                <div className="pca-question-card">
                  <h3 className="pca-question-title">2. Making Variance Equal Zero?</h3>
                  <p className="pca-question-body">
                    Arrange all 5 points at the same value so <code>xᵢ − X̄ = 0</code>. Status:{' '}
                    <strong>{stats1D.variance === 0 ? 'Var(X) = 0!' : `Var(X) = ${formatStat(stats1D.variance)}`}</strong>
                  </p>
                </div>
                <div className="pca-question-card">
                  <h3 className="pca-question-title">3. Shifting Every Value Equally?</h3>
                  <p className="pca-question-body">
                    <strong>X̄ shifts</strong>, but every relative offset <code>xᵢ − X̄</code> stays identical, so{' '}
                    <strong>Var(X) is unchanged</strong>.
                  </p>
                </div>
              </div>
            </section>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <section className="pca-card" aria-label="1D Point Sliders">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Move Individual Points</span>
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
                  <span>Mean &amp; Sample Variance</span>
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

      {/* =========================================================
          STEPS 2 & 3: COVARIANCE & COVARIANCE MATRIX (2D)
          ========================================================= */}
      {(lessonStep === 2 || lessonStep === 3) && (
        <div className="pca-workbench-grid">
          <section className="pca-card" aria-label="Interactive 2D Coordinate Plane">
            <div className="pca-card-header">
              <span className="pca-card-title">
                <Grid size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>2D Coordinate Plane (Drag Points P₁ – P₅)</span>
              </span>
              <button
                type="button"
                className={`pca-btn ${showRectangles ? 'active' : ''}`}
                onClick={() => setShowRectangles((v) => !v)}
              >
                Deviation Rects
              </button>
            </div>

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
              viewBox={`0 0 ${PLANE_ORIG.size} ${PLANE_ORIG.size}`}
              className="pca-svg"
              style={{ maxWidth: '460px', margin: '0 auto' }}
              role="img"
              aria-label="2D coordinate plane with draggable points and mean crosshairs"
              onPointerMove={handle2DPointerMove}
              onPointerUp={() => setDrag2D(null)}
              onPointerLeave={() => setDrag2D(null)}
            >
              <rect
                x={PLANE_ORIG.pad}
                y={PLANE_ORIG.pad}
                width={PLANE_ORIG.plotLen}
                height={PLANE_ORIG.plotLen}
                rx={10}
                className="pca-plot-bg"
              />

              {Array.from({ length: 9 }, (_, t) => {
                const sx = PLANE_ORIG.toX(t);
                const sy = PLANE_ORIG.toY(t);
                return (
                  <g key={`g2d-${t}`}>
                    <line x1={sx} y1={PLANE_ORIG.pad} x2={sx} y2={PLANE_ORIG.size - PLANE_ORIG.pad} className="pca-grid-line" />
                    <line x1={PLANE_ORIG.pad} y1={sy} x2={PLANE_ORIG.size - PLANE_ORIG.pad} y2={sy} className="pca-grid-line" />
                    <text x={sx} y={PLANE_ORIG.size - PLANE_ORIG.pad + 16} textAnchor="middle" className="pca-tick-text">
                      {t}
                    </text>
                    <text x={PLANE_ORIG.pad - 10} y={sy + 3.5} textAnchor="end" className="pca-tick-text">
                      {t}
                    </text>
                  </g>
                );
              })}

              {/* Mean Crosshairs */}
              <line
                x1={PLANE_ORIG.toX(stats2D.meanX)}
                y1={PLANE_ORIG.pad}
                x2={PLANE_ORIG.toX(stats2D.meanX)}
                y2={PLANE_ORIG.size - PLANE_ORIG.pad}
                stroke="#3B82F6"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              <line
                x1={PLANE_ORIG.pad}
                y1={PLANE_ORIG.toY(stats2D.meanY)}
                x2={PLANE_ORIG.size - PLANE_ORIG.pad}
                y2={PLANE_ORIG.toY(stats2D.meanY)}
                stroke="#3B82F6"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />

              {showRectangles &&
                stats2D.rows.map((r) => {
                  if (Math.abs(r.dx) < 0.05 || Math.abs(r.dy) < 0.05) return null;
                  const xA = PLANE_ORIG.toX(stats2D.meanX);
                  const yA = PLANE_ORIG.toY(stats2D.meanY);
                  const xB = PLANE_ORIG.toX(r.x);
                  const yB = PLANE_ORIG.toY(r.y);
                  const isPos = r.product >= 0;
                  return (
                    <rect
                      key={`drect-${r.index}`}
                      x={Math.min(xA, xB)}
                      y={Math.min(yA, yB)}
                      width={Math.abs(xB - xA)}
                      height={Math.abs(yB - yA)}
                      fill={isPos ? 'rgba(16, 185, 129, 0.10)' : 'rgba(239, 68, 68, 0.10)'}
                      stroke={isPos ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}
                      strokeWidth={1}
                    />
                  );
                })}

              <circle cx={PLANE_ORIG.toX(stats2D.meanX)} cy={PLANE_ORIG.toY(stats2D.meanY)} r={5} fill="#3B82F6" />
              <text
                x={PLANE_ORIG.toX(stats2D.meanX) + 7}
                y={PLANE_ORIG.toY(stats2D.meanY) + 14}
                className="pca-point-label"
                style={{ fill: '#3B82F6' }}
              >
                Mean({formatStat(stats2D.meanX)},{formatStat(stats2D.meanY)})
              </text>

              {points2D.map((pt, idx) => {
                const sx = PLANE_ORIG.toX(pt[0]);
                const sy = PLANE_ORIG.toY(pt[1]);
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
                <span className="pca-stat-label">Var(X)</span>
                <span className="pca-stat-value">{formatStat(stats2D.varX)}</span>
              </div>
              <div className="pca-stat-tile">
                <span className="pca-stat-label">Var(Y)</span>
                <span className="pca-stat-value">{formatStat(stats2D.varY)}</span>
              </div>
              <div className="pca-stat-tile">
                <span className="pca-stat-label">Cov(X, Y)</span>
                <span className={`pca-stat-value ${stats2D.covXY > 0.02 ? 'pca-pos' : stats2D.covXY < -0.02 ? 'pca-neg' : ''}`}>
                  {formatStat(stats2D.covXY)}
                </span>
              </div>
            </div>
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <section className="pca-card" aria-label="Edit 2D Point">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Modify Point P{selected2D + 1}</span>
                </span>
                <span className="badge-tag-mini">Var(X) = Cov(X, X)</span>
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
                  <span>P{selected2D + 1} — X</span>
                  <strong>{formatStat(points2D[selected2D][0], 1)}</strong>
                </div>
                <input
                  type="range"
                  className="pca-slider"
                  min={0}
                  max={8}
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
                  <span>P{selected2D + 1} — Y</span>
                  <strong>{formatStat(points2D[selected2D][1], 1)}</strong>
                </div>
                <input
                  type="range"
                  className="pca-slider"
                  min={0}
                  max={8}
                  step={0.5}
                  value={points2D[selected2D][1]}
                  onChange={(e) => {
                    const nextY = Number(e.target.value);
                    setPoints2D((prev) => prev.map((p, i) => (i === selected2D ? [p[0], nextY] : p)));
                  }}
                />
              </div>
            </section>

            {lessonStep === 2 ? (
              <section className="pca-card" aria-label="Step 2 Covariance Details">
                <div className="pca-card-header">
                  <span className="pca-card-title">
                    <Activity size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                    <span>Covariance &amp; Deviation Products</span>
                  </span>
                </div>

                <div className="pca-formula-box">
                  <MathView formula={covLatex} block />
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
                  <h3 className="pca-question-title">Zero Covariance ≠ No Relationship</h3>
                  <p className="pca-question-body">
                    Zero covariance only means no <em>linear</em> association. Try “Zero Cov (Nonlinear U-Curve)” to
                    observe a clear parabola with <code>Cov(X, Y) = 0</code>.
                  </p>
                </div>
              </section>
            ) : (
              <section className="pca-card" aria-label="Step 3 Data and Covariance Matrices">
                <div className="pca-card-header">
                  <span className="pca-card-title">
                    <Table2 size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                    <span>Data Matrix A &amp; Covariance Matrix C</span>
                  </span>
                </div>

                <div className="pca-dual-box">
                  <div className="pca-formula-box">
                    <MathView formula={dataMatrixALatex} block />
                  </div>
                  <div className="pca-formula-box">
                    <MathView formula={covMatrixLatex} block />
                  </div>
                </div>

                <div className="pca-questions-grid">
                  <div className="pca-question-card">
                    <h3 className="pca-question-title">Diagonal &amp; Non-Negativity</h3>
                    <p className="pca-question-body">
                      Diagonal entries are <strong>Var(X)</strong> and <strong>Var(Y)</strong>. Because variances average
                      squared deviations <code>(xᵢ − X̄)² ≥ 0</code>, diagonal elements can <strong>never be negative</strong>.
                    </p>
                  </div>
                  <div className="pca-question-card">
                    <h3 className="pca-question-title">Symmetry &amp; Diagonal C</h3>
                    <p className="pca-question-body">
                      Off-diagonals are <code>Cov(X, Y) = Cov(Y, X)</code>, so C is always <strong>symmetric</strong>.
                      It becomes diagonal when <code>Cov(X, Y) = 0</code> (try “Zero Cov (Diagonal C)”).
                    </p>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      )}

      {/* =========================================================
          STEP 4: MEAN CENTRING
          ========================================================= */}
      {lessonStep === 4 && (
        <div className="pca-workbench-grid">
          <section className="pca-card" aria-label="Mean Centring Animation Plane">
            <div className="pca-card-header">
              <span className="pca-card-title">
                <Crosshair size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Shift Origin to the Mean</span>
              </span>
              <div className="pca-action-row">
                <button
                  type="button"
                  className="pca-btn primary"
                  disabled={isCenterAnimating || centerProgress === 1}
                  onClick={() => animateCentering(1)}
                >
                  <Play size={13} />
                  <span>Centre the Data</span>
                </button>
                <button
                  type="button"
                  className="pca-btn"
                  disabled={isCenterAnimating || centerProgress === 0}
                  onClick={() => animateCentering(0)}
                >
                  <RotateCcw size={13} />
                  <span>Original</span>
                </button>
              </div>
            </div>

            <svg
              viewBox={`0 0 ${PLANE_CENTERING.size} ${PLANE_CENTERING.size}`}
              className="pca-svg"
              style={{ maxWidth: '460px', margin: '0 auto' }}
              role="img"
              aria-label="Animation translating data points so mean coincides with origin (0,0)"
            >
              <rect
                x={PLANE_CENTERING.pad}
                y={PLANE_CENTERING.pad}
                width={PLANE_CENTERING.plotLen}
                height={PLANE_CENTERING.plotLen}
                rx={10}
                className="pca-plot-bg"
              />

              {Array.from({ length: 13 }, (_, idx) => {
                const t = -4 + idx;
                const sx = PLANE_CENTERING.toX(t);
                const sy = PLANE_CENTERING.toY(t);
                const isAxis = t === 0;
                return (
                  <g key={`gc-${t}`}>
                    <line
                      x1={sx}
                      y1={PLANE_CENTERING.pad}
                      x2={sx}
                      y2={PLANE_CENTERING.size - PLANE_CENTERING.pad}
                      className={isAxis ? 'pca-axis-line' : 'pca-grid-line'}
                    />
                    <line
                      x1={PLANE_CENTERING.pad}
                      y1={sy}
                      x2={PLANE_CENTERING.size - PLANE_CENTERING.pad}
                      y2={sy}
                      className={isAxis ? 'pca-axis-line' : 'pca-grid-line'}
                    />
                    {t % 2 === 0 && (
                      <>
                        <text x={sx} y={PLANE_CENTERING.size - PLANE_CENTERING.pad + 16} textAnchor="middle" className="pca-tick-text">
                          {t}
                        </text>
                        <text x={PLANE_CENTERING.pad - 10} y={sy + 3.5} textAnchor="end" className="pca-tick-text">
                          {t}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}

              {/* Ghost original points during/after centring */}
              {centerProgress > 0.02 &&
                points2D.map(([ox, oy], idx) => (
                  <g key={`ghost-${idx}`} opacity={0.32}>
                    <line
                      x1={PLANE_CENTERING.toX(ox)}
                      y1={PLANE_CENTERING.toY(oy)}
                      x2={PLANE_CENTERING.toX(animatedPointsStep4[idx][0])}
                      y2={PLANE_CENTERING.toY(animatedPointsStep4[idx][1])}
                      stroke="var(--text-muted)"
                      strokeDasharray="3 3"
                      strokeWidth={1}
                    />
                    <circle cx={PLANE_CENTERING.toX(ox)} cy={PLANE_CENTERING.toY(oy)} r={4.5} fill="var(--text-muted)" />
                  </g>
                ))}

              {/* Animated Mean Marker */}
              <circle
                cx={PLANE_CENTERING.toX(animatedMeanStep4[0])}
                cy={PLANE_CENTERING.toY(animatedMeanStep4[1])}
                r={6.5}
                fill="#F59E0B"
                stroke="#ffffff"
                strokeWidth={1.6}
              />
              <text
                x={PLANE_CENTERING.toX(animatedMeanStep4[0]) + 8}
                y={PLANE_CENTERING.toY(animatedMeanStep4[1]) - 8}
                className="pca-point-label"
                style={{ fill: '#D97706' }}
              >
                Mean({formatStat(animatedMeanStep4[0], 1)},{formatStat(animatedMeanStep4[1], 1)})
              </text>

              {/* Animated Points */}
              {animatedPointsStep4.map(([ax, ay], idx) => {
                const color = POINT_COLORS[idx % POINT_COLORS.length];
                return (
                  <g key={`anim-${idx}`}>
                    <circle
                      cx={PLANE_CENTERING.toX(ax)}
                      cy={PLANE_CENTERING.toY(ay)}
                      r={6.5}
                      fill={color}
                      stroke="#ffffff"
                      strokeWidth={1.6}
                    />
                    <text x={PLANE_CENTERING.toX(ax) + 8} y={PLANE_CENTERING.toY(ay) - 7} className="pca-point-label">
                      ({formatStat(ax, 1)},{formatStat(ay, 1)})
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="pca-stat-grid">
              <div className="pca-stat-tile">
                <span className="pca-stat-label">Original Mean</span>
                <span className="pca-stat-value">
                  ({formatStat(stats2D.meanX)}, {formatStat(stats2D.meanY)})
                </span>
              </div>
              <div className="pca-stat-tile">
                <span className="pca-stat-label">Centred Mean</span>
                <span className="pca-stat-value">(0, 0)</span>
              </div>
              <div className="pca-stat-tile">
                <span className="pca-stat-label">C Unchanged?</span>
                <span className="pca-stat-value pca-pos">Identical!</span>
              </div>
            </div>
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <section className="pca-card" aria-label="Original vs Centred Matrices">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <Table2 size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Original A vs. Centred Aᶜ</span>
                </span>
                <button
                  type="button"
                  className="pca-btn"
                  onClick={() => setPoints2D(DEFAULT_PCA_2D)}
                >
                  Use PDF Dataset
                </button>
              </div>

              <div className="pca-dual-box">
                <div className="pca-formula-box">
                  <MathView formula={dataMatrixALatex} block />
                </div>
                <div className="pca-formula-box">
                  <MathView formula={centeredMatrixAcLatex} block />
                </div>
              </div>

              <div className="pca-dual-box">
                <div className="pca-formula-box">
                  <MathView formula={covMatrixLatex} block />
                </div>
                <div className="pca-formula-box">
                  <MathView formula={compactCovLatex} block />
                </div>
              </div>
            </section>

            <section className="pca-card" aria-label="Questions for students on centring">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <HelpCircle size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Questions for Students</span>
                </span>
              </div>
              <div className="pca-questions-grid">
                <div className="pca-question-card">
                  <h3 className="pca-question-title">1. Relative Distances?</h3>
                  <p className="pca-question-body">
                    <strong>Unchanged.</strong> Shifting all points by <code>(−X̄, −Ȳ)</code> is a rigid translation.
                  </p>
                </div>
                <div className="pca-question-card">
                  <h3 className="pca-question-title">2. Variance &amp; Covariance?</h3>
                  <p className="pca-question-body">
                    <strong>Unchanged.</strong> Both matrices produce the exact same covariance matrix{' '}
                    <code>C = (1/(n−1)) AᶜᵀAᶜ</code>.
                  </p>
                </div>
                <div className="pca-question-card">
                  <h3 className="pca-question-title">3. Mean of Centred Data?</h3>
                  <p className="pca-question-body">
                    Always <strong>(0, 0)</strong> because the average deviation from the mean is zero.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* =========================================================
          STEP 5: DIRECTIONAL VARIANCE & ORTHOGONAL PROJECTION
          ========================================================= */}
      {lessonStep === 5 && (
        <div className="pca-workbench-grid">
          <section className="pca-card" aria-label="Orthogonal Projection Plane">
            <div className="pca-card-header">
              <span className="pca-card-title">
                <Compass size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Centred Plane &amp; Orthogonal Projection (θ = {angleDeg}°)</span>
              </span>
              <button type="button" className="pca-btn primary" onClick={toggleSweep}>
                <Play size={13} />
                <span>{isSweeping ? 'Stop Sweep' : 'Sweep 0°→180°'}</span>
              </button>
            </div>

            <svg
              viewBox={`0 0 ${PLANE_CENTERED.size} ${PLANE_CENTERED.size}`}
              className="pca-svg"
              style={{ maxWidth: '460px', margin: '0 auto' }}
              role="img"
              aria-label="Centred 2D data projected orthogonally onto rotating unit vector u"
            >
              <rect
                x={PLANE_CENTERED.pad}
                y={PLANE_CENTERED.pad}
                width={PLANE_CENTERED.plotLen}
                height={PLANE_CENTERED.plotLen}
                rx={10}
                className="pca-plot-bg"
              />

              {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((t) => {
                const sx = PLANE_CENTERED.toX(t);
                const sy = PLANE_CENTERED.toY(t);
                const isAxis = t === 0;
                return (
                  <g key={`gp-${t}`}>
                    <line
                      x1={sx}
                      y1={PLANE_CENTERED.pad}
                      x2={sx}
                      y2={PLANE_CENTERED.size - PLANE_CENTERED.pad}
                      className={isAxis ? 'pca-axis-line' : 'pca-grid-line'}
                    />
                    <line
                      x1={PLANE_CENTERED.pad}
                      y1={sy}
                      x2={PLANE_CENTERED.size - PLANE_CENTERED.pad}
                      y2={sy}
                      className={isAxis ? 'pca-axis-line' : 'pca-grid-line'}
                    />
                    {t % 2 === 0 && (
                      <>
                        <text x={sx} y={PLANE_CENTERED.size - PLANE_CENTERED.pad + 16} textAnchor="middle" className="pca-tick-text">
                          {t}
                        </text>
                        <text x={PLANE_CENTERED.pad - 10} y={sy + 3.5} textAnchor="end" className="pca-tick-text">
                          {t}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}

              {/* Rotating Direction Line */}
              <line
                x1={PLANE_CENTERED.toX(-projection.unitVector[0] * 4.3)}
                y1={PLANE_CENTERED.toY(-projection.unitVector[1] * 4.3)}
                x2={PLANE_CENTERED.toX(projection.unitVector[0] * 4.3)}
                y2={PLANE_CENTERED.toY(projection.unitVector[1] * 4.3)}
                stroke="var(--accent-primary, #C59B67)"
                strokeWidth={2.4}
              />

              {/* Unit vector u arrow */}
              <line
                x1={PLANE_CENTERED.toX(0)}
                y1={PLANE_CENTERED.toY(0)}
                x2={PLANE_CENTERED.toX(projection.unitVector[0] * 1.5)}
                y2={PLANE_CENTERED.toY(projection.unitVector[1] * 1.5)}
                stroke="#3B82F6"
                strokeWidth={3}
              />
              <circle
                cx={PLANE_CENTERED.toX(projection.unitVector[0] * 1.5)}
                cy={PLANE_CENTERED.toY(projection.unitVector[1] * 1.5)}
                r={4}
                fill="#3B82F6"
              />

              {/* Orthogonal projection lines + projected points */}
              {stats2D.centeredPoints.map(([xc, yc], idx) => {
                const [px, py] = projection.projectedCoords[idx];
                const color = POINT_COLORS[idx % POINT_COLORS.length];
                return (
                  <g key={`proj-${idx}`}>
                    <line
                      x1={PLANE_CENTERED.toX(xc)}
                      y1={PLANE_CENTERED.toY(yc)}
                      x2={PLANE_CENTERED.toX(px)}
                      y2={PLANE_CENTERED.toY(py)}
                      stroke={color}
                      strokeWidth={1.3}
                      strokeDasharray="3 3"
                      strokeOpacity={0.75}
                    />
                    <circle
                      cx={PLANE_CENTERED.toX(xc)}
                      cy={PLANE_CENTERED.toY(yc)}
                      r={6}
                      fill={color}
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                    <circle
                      cx={PLANE_CENTERED.toX(px)}
                      cy={PLANE_CENTERED.toY(py)}
                      r={4.5}
                      fill="#10B981"
                      stroke="#ffffff"
                      strokeWidth={1.2}
                    />
                  </g>
                );
              })}
            </svg>

            <div className="pca-slider-row">
              <div className="pca-slider-top">
                <span>Direction Angle θ (0° to 180°)</span>
                <strong>θ = {angleDeg}°</strong>
              </div>
              <input
                type="range"
                className="pca-slider"
                min={0}
                max={180}
                step={1}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                aria-label="Direction Angle Theta"
              />
            </div>

            <div className="pca-action-row">
              <button type="button" className="pca-btn" onClick={() => setAngleDeg(0)}>
                0° (X-axis: {formatStat(stats2D.varX)})
              </button>
              <button
                type="button"
                className="pca-btn primary"
                onClick={() => setAngleDeg(Math.round(stats2D.angle1Deg))}
              >
                Max (~{Math.round(stats2D.angle1Deg)}°)
              </button>
              <button type="button" className="pca-btn" onClick={() => setAngleDeg(90)}>
                90° (Y-axis: {formatStat(stats2D.varY)})
              </button>
              <button
                type="button"
                className="pca-btn"
                onClick={() => setAngleDeg(Math.round(stats2D.angle2Deg))}
              >
                Min (~{Math.round(stats2D.angle2Deg)}°)
              </button>
            </div>
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <section className="pca-card" aria-label="Directional Variance Computation">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <Activity size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Projected Variance vs. uᵀ C u</span>
                </span>
              </div>

              <div className="pca-stat-grid">
                <div className="pca-stat-tile">
                  <span className="pca-stat-label">Var(p) from Projections</span>
                  <span className="pca-stat-value">{formatStat(projection.projectedVariance, 3)}</span>
                </div>
                <div className="pca-stat-tile">
                  <span className="pca-stat-label">uᵀ C u (Matrix Form)</span>
                  <span className="pca-stat-value">{formatStat(projection.quadraticFormVariance, 3)}</span>
                </div>
              </div>

              <div className="pca-dual-box">
                <div className="pca-formula-box">
                  <MathView formula={unitVecLatex} block />
                </div>
                <div className="pca-formula-box">
                  <MathView formula={dirVarLatex} block />
                </div>
              </div>

              {/* Variance vs Angle Chart */}
              <div>
                <div className="pca-slider-top" style={{ marginBottom: '0.3rem' }}>
                  <span>Directional Variance σ²(θ) across 0°–180°</span>
                  <strong>Peak: {formatStat(stats2D.lambda1, 3)} at {formatStat(stats2D.angle1Deg, 1)}°</strong>
                </div>
                <svg viewBox={`0 0 ${SWEEP_W} ${SWEEP_H}`} className="pca-svg" role="img" aria-label="Variance versus angle curve">
                  <rect x={SWEEP_PAD_L} y={SWEEP_PAD_T} width={SWEEP_W - SWEEP_PAD_L - SWEEP_PAD_R} height={SWEEP_H - SWEEP_PAD_T - SWEEP_PAD_B} rx={6} className="pca-plot-bg" />
                  <path d={sweepPathD} fill="none" stroke="var(--accent-primary, #C59B67)" strokeWidth={2.3} />
                  <line
                    x1={sweepToX(angleDeg)}
                    y1={SWEEP_PAD_T}
                    x2={sweepToX(angleDeg)}
                    y2={SWEEP_H - SWEEP_PAD_B}
                    stroke="#3B82F6"
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                  />
                  <circle
                    cx={sweepToX(angleDeg)}
                    cy={sweepToY(projection.quadraticFormVariance)}
                    r={5}
                    fill="#3B82F6"
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                  {[0, 45, 90, 135, 180].map((d) => (
                    <text key={`sd-${d}`} x={sweepToX(d)} y={SWEEP_H - 8} textAnchor="middle" className="pca-tick-text">
                      {d}°
                    </text>
                  ))}
                </svg>
              </div>
            </section>

            <section className="pca-card" aria-label="Questions for students on angle">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <HelpCircle size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Questions for Students</span>
                </span>
              </div>
              <div className="pca-questions-grid">
                <div className="pca-question-card">
                  <h3 className="pca-question-title">Maximum &amp; Minimum Angles</h3>
                  <p className="pca-question-body">
                    Maximum variance occurs at <strong>{formatStat(stats2D.angle1Deg, 1)}°</strong> (≈52° for PDF data),
                    and minimum variance occurs at <strong>{formatStat(stats2D.angle2Deg, 1)}°</strong> (≈142°).
                  </p>
                </div>
                <div className="pca-question-card">
                  <h3 className="pca-question-title">Angular Difference</h3>
                  <p className="pca-question-body">
                    <code>|{formatStat(stats2D.angle2Deg, 1)}° − {formatStat(stats2D.angle1Deg, 1)}°| = 90°</code> — the
                    directions of maximum and minimum variance are always perpendicular!
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* =========================================================
          STEP 6: EIGENVALUES, EIGENVECTORS & PRINCIPAL COMPONENTS
          ========================================================= */}
      {lessonStep === 6 && (
        <div className="pca-workbench-grid">
          <section className="pca-card" aria-label="Principal Components Visualizer">
            <div className="pca-card-header">
              <span className="pca-card-title">
                <Sparkles size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Orthogonal Principal Components (PC1 &amp; PC2)</span>
              </span>
              <button
                type="button"
                className={`pca-btn ${projectOntoPC1 ? 'active' : ''}`}
                onClick={() => setProjectOntoPC1((v) => !v)}
              >
                {projectOntoPC1 ? '2D → 1D PC1 Projection: ON' : 'Preview 2D → 1D Reduction'}
              </button>
            </div>

            <svg
              viewBox={`0 0 ${PLANE_CENTERED.size} ${PLANE_CENTERED.size}`}
              className="pca-svg"
              style={{ maxWidth: '460px', margin: '0 auto' }}
              role="img"
              aria-label="Principal component eigenvectors v1 and v2 on centred dataset"
            >
              <rect
                x={PLANE_CENTERED.pad}
                y={PLANE_CENTERED.pad}
                width={PLANE_CENTERED.plotLen}
                height={PLANE_CENTERED.plotLen}
                rx={10}
                className="pca-plot-bg"
              />

              {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((t) => {
                const sx = PLANE_CENTERED.toX(t);
                const sy = PLANE_CENTERED.toY(t);
                const isAxis = t === 0;
                return (
                  <g key={`ge-${t}`}>
                    <line
                      x1={sx}
                      y1={PLANE_CENTERED.pad}
                      x2={sx}
                      y2={PLANE_CENTERED.size - PLANE_CENTERED.pad}
                      className={isAxis ? 'pca-axis-line' : 'pca-grid-line'}
                    />
                    <line
                      x1={PLANE_CENTERED.pad}
                      y1={sy}
                      x2={PLANE_CENTERED.size - PLANE_CENTERED.pad}
                      y2={sy}
                      className={isAxis ? 'pca-axis-line' : 'pca-grid-line'}
                    />
                    {t % 2 === 0 && (
                      <>
                        <text x={sx} y={PLANE_CENTERED.size - PLANE_CENTERED.pad + 16} textAnchor="middle" className="pca-tick-text">
                          {t}
                        </text>
                        <text x={PLANE_CENTERED.pad - 10} y={sy + 3.5} textAnchor="end" className="pca-tick-text">
                          {t}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}

              {/* PC1 Axis & PC2 Axis */}
              <line
                x1={PLANE_CENTERED.toX(-stats2D.v1[0] * 4.3)}
                y1={PLANE_CENTERED.toY(-stats2D.v1[1] * 4.3)}
                x2={PLANE_CENTERED.toX(stats2D.v1[0] * 4.3)}
                y2={PLANE_CENTERED.toY(stats2D.v1[1] * 4.3)}
                stroke="#10B981"
                strokeWidth={2.4}
              />
              <line
                x1={PLANE_CENTERED.toX(-stats2D.v2[0] * 4.3)}
                y1={PLANE_CENTERED.toY(-stats2D.v2[1] * 4.3)}
                x2={PLANE_CENTERED.toX(stats2D.v2[0] * 4.3)}
                y2={PLANE_CENTERED.toY(stats2D.v2[1] * 4.3)}
                stroke="#8B5CF6"
                strokeWidth={1.8}
                strokeDasharray="6 4"
              />

              {/* Eigenvector arrows */}
              <line
                x1={PLANE_CENTERED.toX(0)}
                y1={PLANE_CENTERED.toY(0)}
                x2={PLANE_CENTERED.toX(stats2D.v1[0] * 2.5)}
                y2={PLANE_CENTERED.toY(stats2D.v1[1] * 2.5)}
                stroke="#10B981"
                strokeWidth={3.4}
              />
              <text
                x={PLANE_CENTERED.toX(stats2D.v1[0] * 2.65)}
                y={PLANE_CENTERED.toY(stats2D.v1[1] * 2.65)}
                className="pca-point-label"
                style={{ fill: '#059669' }}
              >
                PC1 (λ₁={formatStat(stats2D.lambda1, 2)})
              </text>

              <line
                x1={PLANE_CENTERED.toX(0)}
                y1={PLANE_CENTERED.toY(0)}
                x2={PLANE_CENTERED.toX(stats2D.v2[0] * 1.4)}
                y2={PLANE_CENTERED.toY(stats2D.v2[1] * 1.4)}
                stroke="#8B5CF6"
                strokeWidth={2.8}
              />
              <text
                x={PLANE_CENTERED.toX(stats2D.v2[0] * 1.55) - 10}
                y={PLANE_CENTERED.toY(stats2D.v2[1] * 1.55) - 6}
                className="pca-point-label"
                style={{ fill: '#7C3AED' }}
              >
                PC2 (λ₂={formatStat(stats2D.lambda2, 2)})
              </text>

              {/* Centred data & optional 1D projection */}
              {stats2D.centeredPoints.map(([xc, yc], idx) => {
                const dot = xc * stats2D.v1[0] + yc * stats2D.v1[1];
                const px = dot * stats2D.v1[0];
                const py = dot * stats2D.v1[1];
                const color = POINT_COLORS[idx % POINT_COLORS.length];
                return (
                  <g key={`pe-${idx}`}>
                    {projectOntoPC1 && (
                      <>
                        <line
                          x1={PLANE_CENTERED.toX(xc)}
                          y1={PLANE_CENTERED.toY(yc)}
                          x2={PLANE_CENTERED.toX(px)}
                          y2={PLANE_CENTERED.toY(py)}
                          stroke={color}
                          strokeDasharray="3 3"
                          strokeWidth={1.3}
                        />
                        <circle
                          cx={PLANE_CENTERED.toX(px)}
                          cy={PLANE_CENTERED.toY(py)}
                          r={5.5}
                          fill="#10B981"
                          stroke="#ffffff"
                          strokeWidth={1.5}
                        />
                      </>
                    )}
                    <circle
                      cx={PLANE_CENTERED.toX(xc)}
                      cy={PLANE_CENTERED.toY(yc)}
                      r={6}
                      fill={color}
                      fillOpacity={projectOntoPC1 ? 0.45 : 1}
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                  </g>
                );
              })}
            </svg>
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <section className="pca-card" aria-label="Eigenvalue Equation and Comparison">
              <div className="pca-card-header">
                <span className="pca-card-title">
                  <Binary size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                  <span>Solving C v = λ v</span>
                </span>
                <span className="badge-tag-mini">v₁ · v₂ = {formatStat(stats2D.dotProduct, 3)}</span>
              </div>

              <div className="pca-formula-box">
                <MathView formula={eigenLatex} block />
              </div>
              <div className="pca-formula-box">
                <MathView formula={eigenVecsLatex} block />
              </div>

              <div className="pca-stat-grid">
                <div className="pca-stat-tile">
                  <span className="pca-stat-label">λ₁ vs Step 5 Max</span>
                  <span className="pca-stat-value pca-pos">
                    {formatStat(stats2D.lambda1, 3)} = {formatStat(sweepData.maxSample.variance, 3)}
                  </span>
                </div>
                <div className="pca-stat-tile">
                  <span className="pca-stat-label">λ₂ vs Step 5 Min</span>
                  <span className="pca-stat-value">
                    {formatStat(stats2D.lambda2, 3)} ≈ {formatStat(sweepData.minSample.variance, 3)}
                  </span>
                </div>
                <div className="pca-stat-tile">
                  <span className="pca-stat-label">PC1 Variance Retained</span>
                  <span className="pca-stat-value pca-pos">
                    {(stats2D.varianceExplained1 * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="pca-questions-grid">
                <div className="pca-question-card">
                  <h3 className="pca-question-title">Principal Directions</h3>
                  <p className="pca-question-body">
                    <strong>Eigenvectors</strong> define orthogonal principal axes (<code>v₁ · v₂ = 0</code>), and{' '}
                    <strong>eigenvalues</strong> equal the exact variance along each axis.
                  </p>
                </div>
                <div className="pca-question-card">
                  <h3 className="pca-question-title">Why This Is PCA</h3>
                  <p className="pca-question-body">
                    Keeping only <strong>PC1</strong> drops from 2D to 1D while retaining{' '}
                    <strong>{(stats2D.varianceExplained1 * 100).toFixed(1)}%</strong> of the dataset’s total variance!
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Bottom Step Navigation */}
      <div className="pca-bottom-nav">
        <button
          type="button"
          className="pca-btn"
          disabled={lessonStep <= 1}
          onClick={() => setLessonStep((s) => Math.max(1, s - 1))}
        >
          <ChevronLeft size={14} />
          <span>Previous Step</span>
        </button>

        <span className="pca-bottom-indicator">
          Lesson Step {lessonStep} / {PCA_STEPS.length}: {activeStepMeta.concept}
        </span>

        <button
          type="button"
          className="pca-btn primary"
          disabled={lessonStep >= PCA_STEPS.length}
          onClick={() => setLessonStep((s) => Math.min(PCA_STEPS.length, s + 1))}
        >
          <span>Next Step</span>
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
