import React, { useState, useMemo } from 'react';
import {
  Split,
  GitBranch,
  Layers,
  Sliders,
  RotateCcw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Binary,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { useLearnerLevel } from '../../shared/hooks/useLearnerLevel.js';
import { MathView } from '../../shared/ui/MathView.jsx';
import ArtSlider from '../components/ArtSlider.jsx';
import { formatCoord } from '../math/shapes.js';
import { format2x2MatrixLatex, getRotationMatrix2D, getScalingMatrix2D } from '../math/patternTransforms.js';
import {
  createTrunkBranch,
  computeBranchWorkthrough,
  generateFractalTree,
  formatBranchMatrixLatex,
  FRACTAL_LEVEL_COLORS,
  measureFractalBounds,
  computeFractalViewport,
  stabilizeFractalViewport
} from '../math/fractalTree.js';
import '../ArtLens.css';

const SVG_SIZE = 620;
const PAD = 46;
const PLOT_SIZE = SVG_SIZE - PAD * 2;

const MODULE4_STEPS = [
  {
    id: 1,
    shortTitle: '1. Trunk Matrix',
    title: 'Step 1: Represent a Branch Using a Matrix',
    icon: Split,
    basicSummary:
      'Represent the initial tree trunk from P₁ = (0, 0) to P₂ = (0, L) as a 2 × 2 coordinate matrix A = [[0, 0], [0, L]].',
    advancedSummary:
      'Encode a directed line segment as a 2 × 2 column matrix A = [p₁ | p₂] ∈ ℝ²ˣ² whose difference vector (p₂ − p₁) defines length and vertical orientation.'
  },
  {
    id: 2,
    shortTitle: '2. First Two Branches',
    title: 'Step 2: Generate Two Branches Using Scaling & Rotation',
    icon: GitBranch,
    basicSummary:
      'Shrink the trunk by scale s, rotate left by +θ and right by −θ, then translate to the trunk tip (0, L) to form A₁ and A₂.',
    advancedSummary:
      'Compute affine child matrices A₁ = R(+θ)SA + T and A₂ = R(−θ)SA + T where S = sI₂, R(±θ) ∈ SO(2), and T = [[0, 0], [L, L]] shifts roots to (0, L).'
  },
  {
    id: 3,
    shortTitle: '3. 4-Step Recursion Rule',
    title: 'Step 3: Translate to Origin & Repeat to Build a Fractal Tree',
    icon: Layers,
    basicSummary:
      'Apply the 4-operation cycle (Translate to origin → Scale → Rotate → Translate to endpoint) to new branches—or turn off origin translation to see branches disconnect.',
    advancedSummary:
      'Decompose arbitrary branch recursion into 4 affine operations: B = Aₖ − T₀ (re-center at origin), SB, R(±θ)SB, and + Tₑₙd, generating 2ⁿ segments at depth n.'
  },
  {
    id: 4,
    shortTitle: '4. Fractal Tree Studio',
    title: 'Step 4: Create Symmetric & Asymmetric Fractal Trees',
    icon: Sliders,
    basicSummary:
      'Vary branching angle, scaling factor, iterations (0–8), and trunk length—or unlock independent left/right controls—to craft custom fractal trees.',
    advancedSummary:
      'Explore iterated function system attractors via angle θ_L, θ_R, contraction ratios s_L, s_R, recursion depth N (2^{N+1}−1 total segments), and self-similarity.'
  }
];

const FRACTAL_PRESETS = [
  {
    id: 'pdf-classic',
    label: 'PDF Classic (s=0.5, θ=30°)',
    trunkLength: 4,
    iterations: 6,
    asymmetric: false,
    leftAngle: 30,
    rightAngle: -30,
    leftScale: 0.5,
    rightScale: 0.5
  },
  {
    id: 'lush-canopy',
    label: 'Lush Canopy (s=0.7, θ=25°)',
    trunkLength: 3.6,
    iterations: 7,
    asymmetric: false,
    leftAngle: 25,
    rightAngle: -25,
    leftScale: 0.7,
    rightScale: 0.7
  },
  {
    id: 'asymmetric-wind',
    label: 'Asymmetric Tree',
    trunkLength: 3.8,
    iterations: 7,
    asymmetric: true,
    leftAngle: 38,
    rightAngle: -18,
    leftScale: 0.72,
    rightScale: 0.58
  },
  {
    id: 'near-unity',
    label: 'Near-Unity Scale (s → 0.92)',
    trunkLength: 2.5,
    iterations: 6,
    asymmetric: false,
    leftAngle: 28,
    rightAngle: -28,
    leftScale: 0.92,
    rightScale: 0.92
  },
  {
    id: 'zero-angle',
    label: 'Zero Angle (θ = 0°)',
    trunkLength: 3,
    iterations: 6,
    asymmetric: false,
    leftAngle: 0,
    rightAngle: 0,
    leftScale: 0.65,
    rightScale: 0.65
  }
];

export default function Module4FractalArt({ level: controlledLevel }) {
  const { level } = useLearnerLevel(controlledLevel);
  const isAdvanced = level === 'advanced';

  const [activeStep, setActiveStep] = useState(1);
  const [trunkLength, setTrunkLength] = useState(4);
  const [angleDeg, setAngleDeg] = useState(30);
  const [scaleFactor, setScaleFactor] = useState(0.5);
  const [translateToOrigin, setTranslateToOrigin] = useState(true);
  const [step3Stage, setStep3Stage] = useState(4); // 1: Op1 Origin, 2: Op2 Scale, 3: Op3 Rotate, 4: Op4 Final Tree
  const [iterations, setIterations] = useState(6);
  const [asymmetricMode, setAsymmetricMode] = useState(false);
  const [leftAngleDeg, setLeftAngleDeg] = useState(36);
  const [rightAngleDeg, setRightAngleDeg] = useState(-18);
  const [leftScale, setLeftScale] = useState(0.72);
  const [rightScale, setRightScale] = useState(0.58);
  const [activePresetId, setActivePresetId] = useState('pdf-classic');
  const [showGrid, setShowGrid] = useState(true);

  const trunk = useMemo(() => createTrunkBranch(trunkLength), [trunkLength]);

  const walkthrough = useMemo(
    () =>
      computeBranchWorkthrough({
        trunkLength,
        angleDeg,
        scaleFactor,
        translateToOrigin
      }),
    [trunkLength, angleDeg, scaleFactor, translateToOrigin]
  );

  const effectiveLeftAngle = activeStep === 4 && asymmetricMode ? leftAngleDeg : angleDeg;
  const effectiveRightAngle = activeStep === 4 && asymmetricMode ? rightAngleDeg : -angleDeg;
  const effectiveLeftScale = activeStep === 4 && asymmetricMode ? leftScale : scaleFactor;
  const effectiveRightScale = activeStep === 4 && asymmetricMode ? rightScale : scaleFactor;

  const treeData = useMemo(() => {
    const stepIter = activeStep === 1 ? 0 : activeStep === 2 ? 1 : activeStep === 3 ? 3 : iterations;
    return generateFractalTree({
      trunkLength,
      iterations: stepIter,
      leftAngleDeg: effectiveLeftAngle,
      rightAngleDeg: effectiveRightAngle,
      leftScale: effectiveLeftScale,
      rightScale: effectiveRightScale,
      translateToOrigin: activeStep >= 3 ? translateToOrigin : true
    });
  }, [
    activeStep,
    trunkLength,
    iterations,
    effectiveLeftAngle,
    effectiveRightAngle,
    effectiveLeftScale,
    effectiveRightScale,
    translateToOrigin
  ]);

  const measuredBounds = useMemo(() => {
    const extraPoints = [];
    if (activeStep === 2) {
      extraPoints.push([0, trunkLength + trunkLength * scaleFactor + 0.6]);
    }
    if (activeStep === 3) {
      extraPoints.push(
        ...walkthrough.branch1.localPts,
        ...walkthrough.branch11.scaledPts,
        ...walkthrough.branch11.rotatedPts,
        ...walkthrough.branch12.rotatedPts
      );
    }
    return measureFractalBounds({
      trunkLength,
      segments: treeData.segments,
      extraPoints
    });
  }, [activeStep, trunkLength, scaleFactor, treeData.segments, walkthrough]);

  const [stableViewport, setStableViewport] = useState(() =>
    computeFractalViewport({ trunkLength: 4, bounds: { minX: -3, maxX: 3, minY: 0, maxY: 8 } })
  );

  const viewport = useMemo(
    () => stabilizeFractalViewport(stableViewport, { trunkLength, bounds: measuredBounds }),
    [stableViewport, trunkLength, measuredBounds]
  );

  if (viewport !== stableViewport) {
    setStableViewport(viewport);
  }

  const {
    minX: viewMinX,
    maxX: viewMaxX,
    minY: viewMinY,
    maxY: viewMaxY,
    span: maxSpan,
    xTicks,
    yTicks
  } = viewport;

  const toSvgX = (x) => PAD + ((x - viewMinX) / maxSpan) * PLOT_SIZE;
  const toSvgY = (y) => PAD + ((viewMaxY - y) / maxSpan) * PLOT_SIZE;
  const showXAxisLine = 0 >= viewMinX && 0 <= viewMaxX;
  const showYAxisLine = 0 >= viewMinY && 0 <= viewMaxY;

  const applyPreset = (preset) => {
    setActivePresetId(preset.id);
    setTrunkLength(preset.trunkLength);
    setIterations(preset.iterations);
    setAsymmetricMode(preset.asymmetric);
    if (preset.asymmetric) {
      setLeftAngleDeg(preset.leftAngle);
      setRightAngleDeg(preset.rightAngle);
      setLeftScale(preset.leftScale);
      setRightScale(preset.rightScale);
    } else {
      setAngleDeg(preset.leftAngle);
      setScaleFactor(preset.leftScale);
    }
    const preview = generateFractalTree({
      trunkLength: preset.trunkLength,
      iterations: preset.iterations,
      leftAngleDeg: preset.leftAngle,
      rightAngleDeg: preset.rightAngle,
      leftScale: preset.leftScale,
      rightScale: preset.rightScale,
      translateToOrigin
    });
    setStableViewport(computeFractalViewport({ trunkLength: preset.trunkLength, segments: preview.segments }));
  };

  const handleReset = () => {
    setTrunkLength(4);
    setAngleDeg(30);
    setScaleFactor(0.5);
    setTranslateToOrigin(true);
    setStep3Stage(4);
    setIterations(6);
    setAsymmetricMode(false);
    setLeftAngleDeg(36);
    setRightAngleDeg(-18);
    setLeftScale(0.72);
    setRightScale(0.58);
    setActivePresetId('pdf-classic');
    setStableViewport(computeFractalViewport({ trunkLength: 4, bounds: { minX: -3, maxX: 3, minY: 0, maxY: 8 } }));
  };

  const stepMeta = MODULE4_STEPS[activeStep - 1];

  // LaTeX strings
  const trunkLatex = formatBranchMatrixLatex(trunk.matrix, 'A');
  const scaleLatex = format2x2MatrixLatex(getScalingMatrix2D(scaleFactor, scaleFactor), 'S');
  const rotPosLatex = format2x2MatrixLatex(getRotationMatrix2D(angleDeg), `R(+${angleDeg}^\\circ)`);
  const a1Latex = formatBranchMatrixLatex(walkthrough.branch1.matrix, 'A_1');
  const a2Latex = formatBranchMatrixLatex(walkthrough.branch2.matrix, 'A_2');
  const tLatex = `T = \\begin{bmatrix} 0 & 0 \\\\ ${formatCoord(trunkLength)} & ${formatCoord(trunkLength)} \\end{bmatrix}`;

  const b1Matrix = [
    [walkthrough.branch1.localPts[0][0], walkthrough.branch1.localPts[1][0]],
    [walkthrough.branch1.localPts[0][1], walkthrough.branch1.localPts[1][1]]
  ];
  const sb1Matrix = [
    [walkthrough.branch11.scaledPts[0][0], walkthrough.branch11.scaledPts[1][0]],
    [walkthrough.branch11.scaledPts[0][1], walkthrough.branch11.scaledPts[1][1]]
  ];
  const b11Matrix = [
    [walkthrough.branch11.rotatedPts[0][0], walkthrough.branch11.rotatedPts[1][0]],
    [walkthrough.branch11.rotatedPts[0][1], walkthrough.branch11.rotatedPts[1][1]]
  ];

  return (
    <div className="math-step-view art-lab-root art4-lab-root">
      {/* Lab Masthead */}
      <div className="step-header-box art-header-box">
        <div className="art-header-top">
          <div>
            <div className="art-eyebrow-row">
              <span className="badge-tag-mini">ArtLens • Module 4 • Step {activeStep}</span>
              <span className={`art-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                {isAdvanced ? <Binary size={12} /> : <GraduationCap size={12} />}
                <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
              </span>
            </div>
            <h1 className="step-heading art-main-title">
              Module 4: From Simple Shapes to Fractal Art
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
              disabled={activeStep >= MODULE4_STEPS.length}
              onClick={() => setActiveStep((s) => Math.min(MODULE4_STEPS.length, s + 1))}
            >
              <span>Next Step</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Stepper Tabs */}
        <div className="art-shape-tabs" role="tablist" aria-label="Module 4 steps">
          {MODULE4_STEPS.map((st) => {
            const Icon = st.icon;
            const active = activeStep === st.id;
            return (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`art-shape-pill ${active ? 'active' : ''}`}
                onClick={() => setActiveStep(st.id)}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{st.shortTitle}</span>
              </button>
            );
          })}
        </div>

        <div className="art2-step-banner">
          <h2 className="art2-step-title">{stepMeta.title}</h2>
          <p className="step-description art-header-desc">
            {isAdvanced ? stepMeta.advancedSummary : stepMeta.basicSummary}
          </p>
        </div>
      </div>

      {/* Step 4 Presets Bar */}
      {activeStep === 4 && (
        <div className="art2-presets-card">
          <div className="art2-presets-header">
            <span className="art-card-title">
              <Sparkles size={15} className="art-accent-icon" />
              <span>Fractal Tree Presets</span>
            </span>
            <span className="art2-preset-hint">
              Experiment with angle, scaling factor approaching 1, recursion depth, and asymmetric left/right branches
            </span>
          </div>
          <div className="art2-preset-pills">
            {FRACTAL_PRESETS.map((preset) => (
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
      )}

      {/* Main Workbench */}
      <div className="art-workbench-grid art4-workbench-grid">
        {/* LEFT COLUMN: Larger Fractal Visualization Plane */}
        <div className="art-controls-col">
          <section className="art-card" aria-label="Fractal Tree Visualization Plane">
            <div className="art-card-header">
              <span className="art-card-title">
                <Split size={16} className="art-accent-icon" />
                <span>
                  {activeStep === 1 && 'Trunk Segment Matrix A'}
                  {activeStep === 2 && 'First Split: A₁ (+θ) & A₂ (−θ)'}
                  {activeStep === 3 &&
                    `Iteration 3 Fractal (${translateToOrigin ? 'Connected via Origin Translation' : 'Disconnected — Origin Translation Off'})`}
                  {activeStep === 4 && `Recursive Fractal Tree (${treeData.totalSegments} segments)`}
                </span>
              </span>

              <div className="art-toggle-row">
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
                className="art-board-svg art4-board-svg"
                role="img"
                aria-label="Fractal Tree Coordinate Plane"
              >
                <rect
                  x={PAD}
                  y={PAD}
                  width={PLOT_SIZE}
                  height={PLOT_SIZE}
                  rx={10}
                  className="art-plot-bg"
                />

                {showGrid && (
                  <g>
                    {xTicks.map((vx) => (
                      <g key={`gx-${vx}`}>
                        <line
                          x1={toSvgX(vx)}
                          y1={PAD}
                          x2={toSvgX(vx)}
                          y2={SVG_SIZE - PAD}
                          className={vx === 0 ? 'art-axis-line' : 'art-grid-line'}
                        />
                        <text x={toSvgX(vx)} y={SVG_SIZE - PAD + 16} textAnchor="middle" className="art-tick-label">
                          {vx}
                        </text>
                      </g>
                    ))}
                    {yTicks.map((vy) => (
                      <g key={`gy-${vy}`}>
                        <line
                          x1={PAD}
                          y1={toSvgY(vy)}
                          x2={SVG_SIZE - PAD}
                          y2={toSvgY(vy)}
                          className={vy === 0 ? 'art-axis-line' : 'art-grid-line'}
                        />
                        <text x={PAD - 9} y={toSvgY(vy) + 3.5} textAnchor="end" className="art-tick-label">
                          {vy}
                        </text>
                      </g>
                    ))}
                  </g>
                )}

                {showXAxisLine && (
                  <line
                    x1={toSvgX(0)}
                    y1={PAD}
                    x2={toSvgX(0)}
                    y2={SVG_SIZE - PAD}
                    className="art-axis-line"
                  />
                )}
                {showYAxisLine && (
                  <line
                    x1={PAD}
                    y1={toSvgY(0)}
                    x2={SVG_SIZE - PAD}
                    y2={toSvgY(0)}
                    className="art-axis-line"
                  />
                )}

                <text x={SVG_SIZE - PAD + 10} y={toSvgY(0) + 4} className="art-axis-title">
                  x
                </text>
                <text x={toSvgX(0) + 7} y={PAD - 10} className="art-axis-title">
                  y
                </text>

                {/* Vertical reference line in Step 2 showing +/- theta */}
                {activeStep === 2 && (
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(trunkLength)}
                    x2={toSvgX(0)}
                    y2={toSvgY(trunkLength + trunkLength * scaleFactor + 0.6)}
                    stroke="var(--text-secondary)"
                    strokeWidth={1.3}
                    strokeDasharray="4 4"
                    opacity={0.7}
                  />
                )}

                {/* Step 3 visual staging overlays */}
                {activeStep === 3 && step3Stage === 1 && (
                  <line
                    x1={toSvgX(walkthrough.branch1.localPts[0][0])}
                    y1={toSvgY(walkthrough.branch1.localPts[0][1])}
                    x2={toSvgX(walkthrough.branch1.localPts[1][0])}
                    y2={toSvgY(walkthrough.branch1.localPts[1][1])}
                    stroke="#F59E0B"
                    strokeWidth={3.2}
                    strokeDasharray="5 3"
                  />
                )}

                {activeStep === 3 && step3Stage === 2 && (
                  <line
                    x1={toSvgX(walkthrough.branch11.scaledPts[0][0])}
                    y1={toSvgY(walkthrough.branch11.scaledPts[0][1])}
                    x2={toSvgX(walkthrough.branch11.scaledPts[1][0])}
                    y2={toSvgY(walkthrough.branch11.scaledPts[1][1])}
                    stroke="#14B8A6"
                    strokeWidth={3.4}
                  />
                )}

                {activeStep === 3 && step3Stage === 3 && (
                  <>
                    <line
                      x1={toSvgX(walkthrough.branch11.rotatedPts[0][0])}
                      y1={toSvgY(walkthrough.branch11.rotatedPts[0][1])}
                      x2={toSvgX(walkthrough.branch11.rotatedPts[1][0])}
                      y2={toSvgY(walkthrough.branch11.rotatedPts[1][1])}
                      stroke="#8B5CF6"
                      strokeWidth={3.2}
                    />
                    <line
                      x1={toSvgX(walkthrough.branch12.rotatedPts[0][0])}
                      y1={toSvgY(walkthrough.branch12.rotatedPts[0][1])}
                      x2={toSvgX(walkthrough.branch12.rotatedPts[1][0])}
                      y2={toSvgY(walkthrough.branch12.rotatedPts[1][1])}
                      stroke="#EC4899"
                      strokeWidth={3.2}
                    />
                  </>
                )}

                {/* Recursive Tree Segments */}
                {treeData.segments.map((seg) => {
                  const strokeW = Math.max(1.25, 5.2 - seg.level * 0.52);
                  return (
                    <line
                      key={seg.id}
                      x1={toSvgX(seg.start[0])}
                      y1={toSvgY(seg.start[1])}
                      x2={toSvgX(seg.end[0])}
                      y2={toSvgY(seg.end[1])}
                      stroke={seg.color}
                      strokeWidth={strokeW}
                      strokeLinecap="round"
                    />
                  );
                })}

                {/* Endpoint annotations for Step 1 & Step 2 */}
                {activeStep <= 2 && (
                  <>
                    <circle
                      cx={toSvgX(0)}
                      cy={toSvgY(0)}
                      r={4.2}
                      fill={FRACTAL_LEVEL_COLORS[0]}
                      stroke="var(--art-point-stroke)"
                      strokeWidth={1.5}
                    />
                    <circle
                      cx={toSvgX(0)}
                      cy={toSvgY(trunkLength)}
                      r={4.5}
                      fill={FRACTAL_LEVEL_COLORS[0]}
                      stroke="var(--art-point-stroke)"
                      strokeWidth={1.5}
                    />
                    <text
                      x={toSvgX(0) + 8}
                      y={toSvgY(0) - 4}
                      className="art-point-label"
                    >
                      P₁(0, 0)
                    </text>
                    <text
                      x={toSvgX(0) + 8}
                      y={toSvgY(trunkLength) + 4}
                      className="art-point-label"
                    >
                      P₂(0, {formatCoord(trunkLength)})
                    </text>
                  </>
                )}

                {activeStep === 2 && (
                  <>
                    <circle
                      cx={toSvgX(walkthrough.branch1.end[0])}
                      cy={toSvgY(walkthrough.branch1.end[1])}
                      r={4}
                      fill={FRACTAL_LEVEL_COLORS[1]}
                    />
                    <circle
                      cx={toSvgX(walkthrough.branch2.end[0])}
                      cy={toSvgY(walkthrough.branch2.end[1])}
                      r={4}
                      fill={FRACTAL_LEVEL_COLORS[1]}
                    />
                    <text
                      x={toSvgX(walkthrough.branch1.end[0]) - 6}
                      y={toSvgY(walkthrough.branch1.end[1]) - 8}
                      textAnchor="end"
                      className="art-point-label"
                      style={{ fill: FRACTAL_LEVEL_COLORS[1] }}
                    >
                      Branch 1 (+{angleDeg}°)
                    </text>
                    <text
                      x={toSvgX(walkthrough.branch2.end[0]) + 6}
                      y={toSvgY(walkthrough.branch2.end[1]) - 8}
                      textAnchor="start"
                      className="art-point-label"
                      style={{ fill: FRACTAL_LEVEL_COLORS[1] }}
                    >
                      Branch 2 (−{angleDeg}°)
                    </text>
                  </>
                )}
              </svg>

              {/* Step 3 Origin Translation Alert */}
              {activeStep >= 3 && !translateToOrigin && (
                <div className="art4-disconnect-banner">
                  <AlertTriangle size={15} />
                  <span>
                    <strong>Origin translation disabled:</strong> child branches were scaled &amp; rotated
                    around (0, 0) before translating, disconnecting level 2+ twigs from parent tips!
                  </span>
                </div>
              )}

              {/* Segment count strip */}
              <div className="art2-legend-strip">
                <span className="art2-legend-item">
                  <span>Iterations: <strong>{treeData.levelCounts.length - 1}</strong></span>
                </span>
                <span className="art2-legend-item">
                  <span>Newest Level: <strong>{treeData.newSegmentsLastLevel}</strong> segments</span>
                </span>
                <span className="art2-legend-item">
                  <span>Total Segments: <strong>{treeData.totalSegments}</strong></span>
                </span>
              </div>
            </div>
          </section>

          {/* Step 3 Iteration Progression Breakdown (PDF Page 9) */}
          {activeStep === 3 && (
            <section className="art-card" aria-label="Exponential Branch Growth">
              <div className="art-card-header">
                <span className="art-card-title">
                  <CheckCircle2 size={15} className="art-success-icon" />
                  <span>Exponential Recursion Count (2ᵏ New Branches per Level)</span>
                </span>
              </div>
              <div className="art4-iter-chips">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
                  <div
                    key={`it-${k}`}
                    className={`art4-iter-chip ${k <= 3 ? 'is-active' : ''}`}
                  >
                    <span className="art4-iter-k">Iter {k}</span>
                    <span className="art4-iter-cnt">{2 ** k} new segs</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* RIGHT COLUMN: Step-Specific Controls & Matrix Inspection */}
        <div className="art-controls-col">
          {/* Shared Parameters Card */}
          <section className="art-card" aria-label="Fractal Controls">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} className="art-accent-icon" />
                <span>Fractal Tree Controls</span>
              </span>
              <button type="button" className="art-btn" onClick={handleReset}>
                <RotateCcw size={13} />
                <span>Reset (PDF Default)</span>
              </button>
            </div>

            <ArtSlider
              label="Initial Trunk Length (L)"
              valueDisplay={formatCoord(trunkLength)}
              min={1.5}
              max={5.0}
              step={0.25}
              value={trunkLength}
              onChange={setTrunkLength}
              ariaLabel="Initial trunk length"
            />

            {activeStep >= 2 && !(activeStep === 4 && asymmetricMode) && (
              <>
                <ArtSlider
                  label="Branching Angle (θ)"
                  valueDisplay={`±${angleDeg}°`}
                  min={0}
                  max={75}
                  step={1}
                  value={angleDeg}
                  onChange={(v) => setAngleDeg(Math.round(v))}
                  ariaLabel="Branching angle theta"
                />

                <ArtSlider
                  label="Scaling Factor (s)"
                  valueDisplay={formatCoord(scaleFactor)}
                  min={0.3}
                  max={0.98}
                  step={0.02}
                  value={scaleFactor}
                  onChange={setScaleFactor}
                  ariaLabel="Branch scaling factor"
                />
              </>
            )}

            {activeStep === 3 && (
              <div className="art-insight-box" style={{ marginTop: '0.65rem', flexDirection: 'column', gap: '0.55rem' }}>
                <div className="art-toggle-row" style={{ width: '100%', justifyContent: 'space-between' }}>
                  <span>Translate branch to origin before S &amp; R?</span>
                  <button
                    type="button"
                    className={`art-mini-toggle ${translateToOrigin ? 'active' : ''}`}
                    onClick={() => setTranslateToOrigin((v) => !v)}
                  >
                    {translateToOrigin ? 'ON (Connected)' : 'OFF (Disconnected)'}
                  </button>
                </div>

                <div className="art-toggle-row" style={{ width: '100%' }}>
                  {[
                    { id: 1, label: 'Op 1: To Origin' },
                    { id: 2, label: 'Op 2: Scale' },
                    { id: 3, label: 'Op 3: Rotate' },
                    { id: 4, label: 'Op 4: Attach Tree' }
                  ].map((op) => (
                    <button
                      key={op.id}
                      type="button"
                      className={`art-mini-toggle ${step3Stage === op.id ? 'active' : ''}`}
                      onClick={() => setStep3Stage(op.id)}
                    >
                      {op.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeStep === 4 && (
              <>
                <ArtSlider
                  label="Number of Iterations (Depth)"
                  valueDisplay={`${iterations} (${treeData.totalSegments} branches)`}
                  min={0}
                  max={8}
                  step={1}
                  value={iterations}
                  onChange={(v) => setIterations(Math.round(v))}
                  ariaLabel="Fractal recursion iterations"
                />

                <div className="art-toggle-row" style={{ marginTop: '0.45rem', marginBottom: '0.35rem' }}>
                  <button
                    type="button"
                    className={`art-mini-toggle ${asymmetricMode ? 'active' : ''}`}
                    onClick={() => setAsymmetricMode((v) => !v)}
                  >
                    {asymmetricMode ? 'Asymmetric Left / Right: ON' : 'Asymmetric Left / Right Branches'}
                  </button>
                  <button
                    type="button"
                    className={`art-mini-toggle ${translateToOrigin ? 'active' : ''}`}
                    onClick={() => setTranslateToOrigin((v) => !v)}
                  >
                    {translateToOrigin ? 'Origin Shift: ON' : 'Origin Shift: OFF'}
                  </button>
                </div>

                {asymmetricMode && (
                  <div className="art-controls-col" style={{ gap: '0.45rem', marginTop: '0.25rem' }}>
                    <div className="art2-two-sliders">
                      <ArtSlider
                        label="Left Angle (θ_L)"
                        valueDisplay={`+${leftAngleDeg}°`}
                        min={0}
                        max={75}
                        step={1}
                        value={leftAngleDeg}
                        onChange={(v) => setLeftAngleDeg(Math.round(v))}
                        ariaLabel="Left branch angle"
                      />
                      <ArtSlider
                        label="Right Angle (θ_R)"
                        valueDisplay={`${rightAngleDeg}°`}
                        min={-75}
                        max={0}
                        step={1}
                        value={rightAngleDeg}
                        onChange={(v) => setRightAngleDeg(Math.round(v))}
                        ariaLabel="Right branch angle"
                      />
                    </div>
                    <div className="art2-two-sliders">
                      <ArtSlider
                        label="Left Scale (s_L)"
                        valueDisplay={formatCoord(leftScale)}
                        min={0.3}
                        max={0.95}
                        step={0.02}
                        value={leftScale}
                        onChange={setLeftScale}
                        ariaLabel="Left branch scale"
                      />
                      <ArtSlider
                        label="Right Scale (s_R)"
                        valueDisplay={formatCoord(rightScale)}
                        min={0.3}
                        max={0.95}
                        step={0.02}
                        value={rightScale}
                        onChange={setRightScale}
                        ariaLabel="Right branch scale"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Matrix Equations Inspection Card */}
          <section className="art-card" aria-label="Branch Matrix Calculations">
            <div className="art-card-header">
              <span className="art-card-title">
                <GitBranch size={16} className="art-accent-icon" />
                <span>Branch Transformation Matrices</span>
              </span>
              <span className="badge-tag-mini">2 × 2 Matrices</span>
            </div>

            {activeStep === 1 && (
              <>
                <div className="art-matrix-formula-box">
                  <MathView math={trunkLatex} displayMode={true} />
                </div>
                <div className="art-insight-box" style={{ marginTop: '0.65rem' }}>
                  <span>
                    Column 1 is base root <strong>(0, 0)</strong> and Column 2 is trunk tip{' '}
                    <strong>(0, {formatCoord(trunkLength)})</strong>. Multiplying A by a scaling &amp; rotation
                    matrix will spawn child limbs.
                  </span>
                </div>
              </>
            )}

            {activeStep === 2 && (
              <>
                <div className="art-matrix-formula-box">
                  <MathView math={`${scaleLatex}, \\quad ${rotPosLatex}`} displayMode={true} />
                </div>
                <div className="art-matrix-formula-box" style={{ marginTop: '0.5rem' }}>
                  <MathView math={`A_1 = R(+\\theta)SA + T, \\quad ${tLatex}`} displayMode={true} />
                </div>
                <div className="art-matrix-formula-box" style={{ marginTop: '0.5rem' }}>
                  <MathView math={`${a1Latex}, \\quad ${a2Latex}`} displayMode={true} />
                </div>
                <div className="art-insight-box" style={{ marginTop: '0.6rem' }}>
                  <span>
                    With PDF defaults L = 4, s = 0.5, θ = 30°, counterclockwise rotation{' '}
                    <MathView math="R(\pm 30^\circ)" /> gives A₁ = [[0, −1], [4, 5.732]] and A₂ = [[0, 1], [4, 5.732]].
                  </span>
                </div>
              </>
            )}

            {activeStep === 3 && (
              <>
                <div className="art-matrix-formula-box">
                  <MathView
                    math={formatBranchMatrixLatex(b1Matrix, translateToOrigin ? 'B_1 = A_1 - T' : 'B_1 = A_1\\text{ (No Origin Shift)}')}
                    displayMode={true}
                  />
                </div>
                <div className="art-matrix-formula-box" style={{ marginTop: '0.45rem' }}>
                  <MathView
                    math={`${formatBranchMatrixLatex(sb1Matrix, 'SB_1')}, \\quad ${formatBranchMatrixLatex(b11Matrix, `B_{11} = R(${angleDeg}^\\circ)SB_1`)}`}
                    displayMode={true}
                  />
                </div>
                <div className="art-matrix-formula-box" style={{ marginTop: '0.45rem' }}>
                  <MathView
                    math={`${formatBranchMatrixLatex(walkthrough.branch11.matrix, 'A_{11}')}, \\quad ${formatBranchMatrixLatex(walkthrough.branch12.matrix, 'A_{12}')}`}
                    displayMode={true}
                  />
                </div>
                <div className="art-insight-box" style={{ marginTop: '0.6rem' }}>
                  <span>
                    Note: Applying <MathView math="S = sI_2" /> scales <em>both</em> coordinates of{' '}
                    <MathView math="B_1" /> symmetrically (<MathView math="SB_1 = 0.5 B_1" />), before{' '}
                    <MathView math="R(\pm\theta)" /> rotates and <MathView math="+T_1" /> reattaches at the tip of A₁.
                  </span>
                </div>
              </>
            )}

            {activeStep === 4 && (
              <>
                <div className="art-matrix-formula-box">
                  <MathView
                    math="A_{\text{child}} = R(\theta_{\text{side}}) S_{\text{side}} (A_{\text{parent}} - T_{\text{start}}) + T_{\text{end}}"
                    displayMode={true}
                  />
                </div>
                <div className="art-matrix-table-wrap" style={{ marginTop: '0.65rem' }}>
                  <table className="art-matrix-table">
                    <thead>
                      <tr>
                        <th>Side</th>
                        <th>Angle</th>
                        <th>Scale Factor</th>
                        <th>New Leaves (Depth {iterations})</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <th>Left Branch</th>
                        <td>+{effectiveLeftAngle}°</td>
                        <td>{formatCoord(effectiveLeftScale)}</td>
                        <td rowSpan={2} className="selected-col">
                          2^{iterations} = {treeData.newSegmentsLastLevel}
                        </td>
                      </tr>
                      <tr>
                        <th>Right Branch</th>
                        <td>{effectiveRightAngle}°</td>
                        <td>{formatCoord(effectiveRightScale)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="art-insight-box" style={{ marginTop: '0.6rem' }}>
                  <span>
                    {asymmetricMode
                      ? 'Asymmetric left & right rules break bilateral symmetry while preserving recursive self-similarity.'
                      : 'Small changes in θ, s, or depth k compound geometrically at every level of recursion.'}
                  </span>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
