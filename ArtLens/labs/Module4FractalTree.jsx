import React, { useState, useMemo } from 'react';
import {
  GitBranch,
  Sliders,
  RotateCcw,
  GraduationCap,
  Binary,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Unlink
} from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import { useLearnerLevel } from '../../shared/hooks/useLearnerLevel.js';
import { formatCoord } from '../math/shapes.js';
import {
  generateFractalTree,
  formatSmallMatrixLatex
} from '../math/fractals.js';
import '../ArtLens.css';

const MODULE4_STEPS = [
  {
    id: 1,
    shortTitle: '1. Trunk Matrix',
    title: 'Step 1: Represent a Branch Using a Matrix',
    basicSummary:
      'Start with a simple vertical line segment (the trunk) from P₁(0, 0) to P₂(0, 4) stored as a 2 × 2 coordinate matrix A.',
    advancedSummary:
      'Encode the root segment endpoints P₁ = [0, 0]ᵀ and P₂ = [0, L]ᵀ as columns of A ∈ ℝ^{2×2}.'
  },
  {
    id: 2,
    shortTitle: '2. Two Branches',
    title: 'Step 2: Generate Two Branches Using Scaling & Rotation',
    basicSummary:
      'Shrink the trunk with scaling matrix S, rotate copies by +θ and −θ, and shift both up to the trunk tip using translation matrix T.',
    advancedSummary:
      'Apply affine maps A₁ = R(θ)SA + T and A₂ = R(−θ)SA + T with S = sI₂ and T = [0, 0; L, L].'
  },
  {
    id: 3,
    shortTitle: '3. 4-Step Recursion',
    title: 'Step 3: Repeat Transformations via 4 Matrix Operations',
    basicSummary:
      'To branch from A₁, first translate it back to the origin, scale, rotate ±θ, then translate to A₁’s endpoint—toggle Operation 1 off to see why!',
    advancedSummary:
      'Execute conjugate branching: B₁ = A₁ − T_start, scale by S, rotate by R(±θ), and re-anchor at T_end. Skipping A₁ − T_start breaks branch connectivity.'
  },
  {
    id: 4,
    shortTitle: '4. Custom Fractal Tree',
    title: 'Step 4: Explore & Create Your Own Fractal Tree',
    basicSummary:
      'Experiment with branching angle, scaling factor, iterations, trunk length, and asymmetric left/right branches to discover self-similarity.',
    advancedSummary:
      'Tune (θ_L, θ_R, s_L, s_R, L, k) across 2^k new segments per depth and verify recursive self-similarity.'
  }
];

const SVG_SIZE = 500;
const PAD = 34;
const PLOT = SVG_SIZE - PAD * 2;

function MiniOperationPanel({ title, subtitle, segments, bounds }) {
  const spanX = Math.max(2, bounds.maxX - bounds.minX);
  const spanY = Math.max(2, bounds.maxY - bounds.minY);
  const span = Math.max(spanX, spanY);
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cy = (bounds.minY + bounds.maxY) / 2;
  const toX = (x) => 10 + ((x - (cx - span / 2)) / span) * 140;
  const toY = (y) => 10 + ((cy + span / 2 - y) / span) * 140;

  return (
    <div
      style={{
        padding: '0.6rem',
        borderRadius: '12px',
        border: '1px solid var(--border-color)',
        background: 'var(--bg-secondary)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.35rem'
      }}
    >
      <div style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</div>
      <svg viewBox="0 0 160 160" style={{ width: '100%', height: 'auto', borderRadius: '8px', background: 'var(--bg-card)' }}>
        <line x1={toX(0)} y1={8} x2={toX(0)} y2={152} stroke="var(--border-color)" strokeWidth="0.9" strokeOpacity="0.6" />
        <line x1={8} y1={toY(0)} x2={152} y2={toY(0)} stroke="var(--border-color)" strokeWidth="0.9" strokeOpacity="0.6" />
        {segments.map((seg, i) => (
          <line
            key={`mini-seg-${i}`}
            x1={toX(seg.p0[0])}
            y1={toY(seg.p0[1])}
            x2={toX(seg.p1[0])}
            y2={toY(seg.p1[1])}
            stroke={seg.color}
            strokeWidth={seg.width || 2.6}
            strokeDasharray={seg.dashed ? '3 3' : undefined}
            strokeLinecap="round"
          />
        ))}
      </svg>
      <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>{subtitle}</div>
    </div>
  );
}

export default function Module4FractalTree({ level: controlledLevel }) {
  const { level } = useLearnerLevel(controlledLevel);
  const isAdvanced = level === 'advanced';

  const [activeStep, setActiveStep] = useState(4);
  const [trunkLength, setTrunkLength] = useState(4);
  const [angleDeg, setAngleDeg] = useState(30);
  const [scaleFactor, setScaleFactor] = useState(0.5);
  const [iterations, setIterations] = useState(6);
  const [translateToOriginFirst, setTranslateToOriginFirst] = useState(true);
  const [asymmetric, setAsymmetric] = useState(false);
  const [leftAngleDeg, setLeftAngleDeg] = useState(35);
  const [rightAngleDeg, setRightAngleDeg] = useState(20);
  const [leftScale, setLeftScale] = useState(0.65);
  const [rightScale, setRightScale] = useState(0.5);
  const [highlightSubtree, setHighlightSubtree] = useState(false);
  const [openQaIdx, setOpenQaIdx] = useState(null);

  const effectiveIter = activeStep === 1 ? 0 : activeStep === 2 ? 1 : activeStep === 3 ? 2 : iterations;
  const effLeftAngle = asymmetric ? leftAngleDeg : angleDeg;
  const effRightAngle = asymmetric ? rightAngleDeg : angleDeg;
  const effLeftScale = asymmetric ? leftScale : scaleFactor;
  const effRightScale = asymmetric ? rightScale : scaleFactor;

  const tree = useMemo(
    () =>
      generateFractalTree({
        trunkLength,
        leftAngleDeg: effLeftAngle,
        rightAngleDeg: effRightAngle,
        leftScale: effLeftScale,
        rightScale: effRightScale,
        iterations: effectiveIter,
        translateToOriginFirst
      }),
    [trunkLength, effLeftAngle, effRightAngle, effLeftScale, effRightScale, effectiveIter, translateToOriginFirst]
  );

  // Reference Step 3 demo always computed at depth >= 2 so the 4-panel breakdown has A1 -> A11, A12
  const demoTree = useMemo(
    () =>
      generateFractalTree({
        trunkLength,
        leftAngleDeg: effLeftAngle,
        rightAngleDeg: effRightAngle,
        leftScale: effLeftScale,
        rightScale: effRightScale,
        iterations: 2,
        translateToOriginFirst
      }),
    [trunkLength, effLeftAngle, effRightAngle, effLeftScale, effRightScale, translateToOriginFirst]
  );

  const handleStepSelect = (id) => {
    setActiveStep(id);
    if (id !== 3) setTranslateToOriginFirst(true);
  };

  const handleReset = () => {
    setTrunkLength(4);
    setAngleDeg(30);
    setScaleFactor(0.5);
    setIterations(6);
    setTranslateToOriginFirst(true);
    setAsymmetric(false);
    setHighlightSubtree(false);
  };

  const bounds = tree.bounds;
  const spanX = Math.max(4, bounds.maxX - bounds.minX + 1.4);
  const spanY = Math.max(4, bounds.maxY - bounds.minY + 1.4);
  const span = Math.max(spanX, spanY);
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cy = (bounds.minY + bounds.maxY) / 2;
  const toSvgX = (x) => PAD + ((x - (cx - span / 2)) / span) * PLOT;
  const toSvgY = (y) => PAD + ((cy + span / 2 - y) / span) * PLOT;

  const stepMeta = MODULE4_STEPS[activeStep - 1];
  const progressPct = (activeStep / MODULE4_STEPS.length) * 100;

  const studentQuestions = [
    {
      q: 'How does the tree change with the rotation angle θ?',
      a: 'Small angles (10°–25°) produce tall, narrow cypress-like trees; medium angles (30°–45°) give balanced canopies; large angles (60°–90°) spread wide and cause outer branches to curl back.'
    },
    {
      q: 'What happens when the scaling factor s approaches 1?',
      a: 'Branches stop shrinking, so child segments remain nearly as long as the trunk, rapidly expanding and overlapping into dense canopy tangles.'
    },
    {
      q: 'How does the number of branches increase with each iteration?',
      a: `Each branch splits into 2 child branches, so iteration k adds 2^k new segments (at iteration ${effectiveIter}: ${tree.newSegmentsAtLastIter} new segments, ${tree.totalSegments} total segments).`
    },
    {
      q: 'What happens when the rotation angle is zero (θ = 0°)?',
      a: 'Both R(+0°) and R(−0°) equal the identity matrix I, so all branches overlap straight upward along the y-axis like a vertical pole.'
    },
    {
      q: 'Can you generate an asymmetric tree using different left/right angles and scaling factors?',
      a: 'Yes! Toggle "Asymmetric Branches" in the controls to set independent θ_L, θ_R, s_L, and s_R—creating wind-swept or natural botanical silhouettes.'
    },
    {
      q: 'Can you identify a smaller part of the tree that resembles the entire tree?',
      a: 'Turn on "Highlight Subtree" to see how the left branch (0L) and all its descendants form a scaled, rotated miniature copy of the entire tree!'
    }
  ];

  return (
    <div className="math-step-view art-lab-root">
      {/* Masthead */}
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
              Module 4: From Simple Shapes to Fractal Art (Fractal Tree)
            </h1>
          </div>

          <div className="art2-step-nav-controls">
            <button
              type="button"
              className="art-btn"
              disabled={activeStep <= 1}
              onClick={() => handleStepSelect(Math.max(1, activeStep - 1))}
            >
              <ChevronLeft size={14} />
              <span>Prev Step</span>
            </button>
            <button
              type="button"
              className="art-btn primary"
              disabled={activeStep >= MODULE4_STEPS.length}
              onClick={() => handleStepSelect(Math.min(MODULE4_STEPS.length, activeStep + 1))}
            >
              <span>Next Step</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="art-shape-tabs" role="tablist" aria-label="Module 4 steps">
          {MODULE4_STEPS.map((st) => (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={activeStep === st.id}
              className={`art-shape-pill ${activeStep === st.id ? 'active' : ''}`}
              onClick={() => handleStepSelect(st.id)}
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
        {/* LEFT: Fractal Tree Canvas */}
        <section className="art-card" aria-label="Fractal Tree Coordinate Canvas">
          <div className="art-card-header">
            <span className="art-card-title">
              <GitBranch size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
              <span>Fractal Tree (Iteration {effectiveIter})</span>
            </span>
            <span className="badge-tag-mini">
              {tree.newSegmentsAtLastIter} new • {tree.totalSegments} total
            </span>
          </div>

          <div className="art-board-wrap">
            <svg viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`} className="art-board-svg" role="img" aria-label="Fractal tree visualization">
              <rect x={PAD} y={PAD} width={PLOT} height={PLOT} rx={10} fill="var(--bg-secondary)" stroke="var(--border-color)" />
              <line x1={toSvgX(0)} y1={PAD} x2={toSvgX(0)} y2={SVG_SIZE - PAD} stroke="var(--border-color)" strokeOpacity="0.45" />
              <line x1={PAD} y1={toSvgY(0)} x2={SVG_SIZE - PAD} y2={toSvgY(0)} stroke="var(--border-color)" strokeOpacity="0.45" />

              {tree.segments.map((seg) => {
                const isInSubtree = highlightSubtree && seg.id.startsWith('0L');
                const strokeWidth = Math.max(1.1, 5.5 - seg.depth * 0.55);
                return (
                  <line
                    key={seg.id}
                    x1={toSvgX(seg.p0[0])}
                    y1={toSvgY(seg.p0[1])}
                    x2={toSvgX(seg.p1[0])}
                    y2={toSvgY(seg.p1[1])}
                    stroke={isInSubtree ? '#F59E0B' : seg.color}
                    strokeOpacity={highlightSubtree && !isInSubtree ? 0.3 : 0.95}
                    strokeWidth={isInSubtree ? strokeWidth + 0.8 : strokeWidth}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Highlight root & trunk tip */}
              <circle cx={toSvgX(0)} cy={toSvgY(0)} r="4" fill="#8B5E3C" />
              <circle cx={toSvgX(0)} cy={toSvgY(trunkLength)} r="4.5" fill="#10B981" />
            </svg>
          </div>

          {!translateToOriginFirst && (
            <div
              className="art-info-callout"
              style={{ borderColor: 'rgba(239, 68, 68, 0.45)', background: 'rgba(239, 68, 68, 0.08)' }}
            >
              <strong>Disconnected branches!</strong> Because Operation 1 (A₁ − T_start) was skipped, scaling and rotation happen about the world origin (0, 0) instead of the branch base, detaching child segments from parent tips.
            </div>
          )}

          {/* Step 3 4-Panel Breakdown */}
          {activeStep === 3 && demoTree.firstBranchDemo && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.55rem' }}>
              <MiniOperationPanel
                title="1. Original Branch"
                subtitle="Parent A₁ starts at (0, L)"
                bounds={{ minX: -2.5, maxX: 2.5, minY: -0.5, maxY: trunkLength + 2.5 }}
                segments={[
                  { p0: demoTree.trunk.p0, p1: demoTree.trunk.p1, color: '#8B5E3C', width: 3 },
                  { p0: demoTree.level1Left.p0, p1: demoTree.level1Left.p1, color: '#10B981', width: 2.6 }
                ]}
              />
              <MiniOperationPanel
                title="2. Translate to Origin"
                subtitle={translateToOriginFirst ? 'B₁ = A₁ − T' : 'Skipped! (Still at T)'}
                bounds={{ minX: -2.5, maxX: 2.5, minY: -0.5, maxY: trunkLength + 2.5 }}
                segments={[
                  {
                    p0: [demoTree.firstBranchDemo.originTranslatedB1[0][0], demoTree.firstBranchDemo.originTranslatedB1[1][0]],
                    p1: [demoTree.firstBranchDemo.originTranslatedB1[0][1], demoTree.firstBranchDemo.originTranslatedB1[1][1]],
                    color: '#10B981',
                    width: 2.6
                  }
                ]}
              />
              <MiniOperationPanel
                title="3. Scale & Rotate"
                subtitle="R(±θ) S B₁ at origin"
                bounds={{ minX: -2.5, maxX: 2.5, minY: -0.5, maxY: trunkLength + 2.5 }}
                segments={[
                  {
                    p0: [demoTree.firstBranchDemo.rotatedB11[0][0], demoTree.firstBranchDemo.rotatedB11[1][0]],
                    p1: [demoTree.firstBranchDemo.rotatedB11[0][1], demoTree.firstBranchDemo.rotatedB11[1][1]],
                    color: '#3B82F6',
                    width: 2.4
                  },
                  {
                    p0: [demoTree.firstBranchDemo.rotatedB12[0][0], demoTree.firstBranchDemo.rotatedB12[1][0]],
                    p1: [demoTree.firstBranchDemo.rotatedB12[0][1], demoTree.firstBranchDemo.rotatedB12[1][1]],
                    color: '#3B82F6',
                    width: 2.4
                  }
                ]}
              />
              <MiniOperationPanel
                title="4. Translate to Tip"
                subtitle="Add T₁ = endpoint of A₁"
                bounds={{ minX: -2.5, maxX: 2.5, minY: -0.5, maxY: trunkLength + 2.5 }}
                segments={[
                  { p0: demoTree.trunk.p0, p1: demoTree.trunk.p1, color: '#8B5E3C', width: 3 },
                  { p0: demoTree.level1Left.p0, p1: demoTree.level1Left.p1, color: '#10B981', width: 2.6 },
                  {
                    p0: [demoTree.firstBranchDemo.finalA11[0][0], demoTree.firstBranchDemo.finalA11[1][0]],
                    p1: [demoTree.firstBranchDemo.finalA11[0][1], demoTree.firstBranchDemo.finalA11[1][1]],
                    color: '#3B82F6',
                    width: 2.2
                  },
                  {
                    p0: [demoTree.firstBranchDemo.finalA12[0][0], demoTree.firstBranchDemo.finalA12[1][0]],
                    p1: [demoTree.firstBranchDemo.finalA12[0][1], demoTree.firstBranchDemo.finalA12[1][1]],
                    color: '#3B82F6',
                    width: 2.2
                  }
                ]}
              />
            </div>
          )}
        </section>

        {/* RIGHT: Sliders + Matrix Equations + Questions */}
        <div className="art-right-col">
          <section className="art-card" aria-label="Fractal Tree Parameters">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Branching &amp; Recursion Controls</span>
              </span>
              <button type="button" className="art-btn" onClick={handleReset}>
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            </div>

            <div className="art-toggle-row" style={{ marginBottom: '0.25rem' }}>
              <button
                type="button"
                className={`art-mini-toggle ${translateToOriginFirst ? 'active' : ''}`}
                onClick={() => setTranslateToOriginFirst((v) => !v)}
              >
                <Unlink size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                Translate to Origin First: {translateToOriginFirst ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${asymmetric ? 'active' : ''}`}
                onClick={() => setAsymmetric((v) => !v)}
              >
                Asymmetric Branches
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${highlightSubtree ? 'active' : ''}`}
                onClick={() => setHighlightSubtree((v) => !v)}
              >
                <Sparkles size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                Highlight Subtree
              </button>
            </div>

            {activeStep === 4 && (
              <div className="art-slider-group">
                <div className="art-slider-label-row">
                  <span>Iterations (Depth k)</span>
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
                  aria-label="Fractal tree iterations"
                />
              </div>
            )}

            <div className="art-slider-group">
              <div className="art-slider-label-row">
                <span>Initial Trunk Length (L)</span>
                <span className="art-slider-val">{formatCoord(trunkLength)}</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={2}
                max={6}
                step={0.5}
                value={trunkLength}
                onChange={(e) => setTrunkLength(parseFloat(e.target.value))}
                aria-label="Initial trunk length"
              />
            </div>

            {!asymmetric ? (
              <div className="art2-two-sliders">
                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Branching Angle (θ)</span>
                    <span className="art-slider-val">{angleDeg}°</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={0}
                    max={85}
                    step={1}
                    value={angleDeg}
                    onChange={(e) => setAngleDeg(parseInt(e.target.value, 10))}
                    aria-label="Branching angle"
                  />
                </div>

                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Scaling Factor (s)</span>
                    <span className="art-slider-val">{formatCoord(scaleFactor, 2)}</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={0.3}
                    max={0.95}
                    step={0.02}
                    value={scaleFactor}
                    onChange={(e) => setScaleFactor(parseFloat(e.target.value))}
                    aria-label="Scaling factor"
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="art2-two-sliders">
                  <div className="art-slider-group">
                    <div className="art-slider-label-row">
                      <span>Left Angle (θ_L)</span>
                      <span className="art-slider-val">{leftAngleDeg}°</span>
                    </div>
                    <input type="range" className="art-slider" min={0} max={85} step={1} value={leftAngleDeg} onChange={(e) => setLeftAngleDeg(parseInt(e.target.value, 10))} />
                  </div>
                  <div className="art-slider-group">
                    <div className="art-slider-label-row">
                      <span>Right Angle (θ_R)</span>
                      <span className="art-slider-val">{rightAngleDeg}°</span>
                    </div>
                    <input type="range" className="art-slider" min={0} max={85} step={1} value={rightAngleDeg} onChange={(e) => setRightAngleDeg(parseInt(e.target.value, 10))} />
                  </div>
                </div>
                <div className="art2-two-sliders">
                  <div className="art-slider-group">
                    <div className="art-slider-label-row">
                      <span>Left Scale (s_L)</span>
                      <span className="art-slider-val">{formatCoord(leftScale, 2)}</span>
                    </div>
                    <input type="range" className="art-slider" min={0.3} max={0.85} step={0.02} value={leftScale} onChange={(e) => setLeftScale(parseFloat(e.target.value))} />
                  </div>
                  <div className="art-slider-group">
                    <div className="art-slider-label-row">
                      <span>Right Scale (s_R)</span>
                      <span className="art-slider-val">{formatCoord(rightScale, 2)}</span>
                    </div>
                    <input type="range" className="art-slider" min={0.3} max={0.85} step={0.02} value={rightScale} onChange={(e) => setRightScale(parseFloat(e.target.value))} />
                  </div>
                </div>
              </>
            )}
          </section>

          {/* Matrix Representations */}
          <section className="art-card" aria-label="Fractal Tree Matrix Equations">
            <div className="art-card-header">
              <span className="art-card-title">
                <span>Branch Transformation Matrices</span>
              </span>
              <span className="badge-tag-mini">2^k = {tree.newSegmentsAtLastIter}</span>
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={formatSmallMatrixLatex(tree.trunk.matrix, 'A_{\\text{trunk}}')} displayMode={true} />
            </div>

            {tree.level1Left && tree.level1Right && (
              <div className="art-matrix-formula-box">
                <MathView
                  math={`${formatSmallMatrixLatex(tree.level1Left.matrix, 'A_1')}, \\quad ${formatSmallMatrixLatex(tree.level1Right.matrix, 'A_2')}`}
                  displayMode={true}
                />
              </div>
            )}

            {activeStep === 3 && demoTree.firstBranchDemo && (
              <div className="art-matrix-formula-box">
                <MathView
                  math={`${formatSmallMatrixLatex(demoTree.firstBranchDemo.originTranslatedB1, 'B_1')} \\;\\Rightarrow\\; ${formatSmallMatrixLatex(demoTree.firstBranchDemo.finalA11, 'A_{11}')}`}
                  displayMode={true}
                />
              </div>
            )}
          </section>

          {/* Student Exploration Questions */}
          <section className="art-card" aria-label="Questions for students">
            <div className="art-card-header">
              <span className="art-card-title">
                <HelpCircle size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Questions for Students</span>
              </span>
            </div>

            <div className="art3-qa-list">
              {studentQuestions.map((item, idx) => {
                const open = openQaIdx === idx;
                return (
                  <div key={`qa-${idx}`} className="art3-qa-item">
                    <button
                      type="button"
                      className="art3-qa-trigger"
                      onClick={() => setOpenQaIdx(open ? null : idx)}
                    >
                      <span>{item.q}</span>
                      {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                    {open && <p className="art3-qa-answer">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
