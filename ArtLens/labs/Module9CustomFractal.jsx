import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Sliders,
  RotateCcw,
  Plus,
  Play,
  GraduationCap,
  Binary,
  ChevronLeft,
  ChevronRight,
  Layers
} from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import { useLearnerLevel } from '../../shared/hooks/useLearnerLevel.js';
import { formatCoord, formatCoordinateMatrixLatex } from '../math/shapes.js';
import {
  CUSTOM_SHAPE_STORAGE_KEY,
  DEFAULT_FRACTAL_RULES,
  FRACTAL_BUILDER_PRESETS,
  getFractalBaseShape,
  runCustomFractalIterations
} from '../math/customShapeFractal.js';
import '../ArtLens.css';

const MODULE9_STEPS = [
  {
    id: 1,
    shortTitle: '1. Select Shape',
    title: 'Step 1: Select or Create a Basic Initiator Shape',
    basicSummary:
      'Choose Line, Triangle, Square, Circle, or your saved Custom Shape from Module 8 as the starting shape A.',
    advancedSummary:
      'Select an initiator matrix A ∈ ℝ^{2×N} (Line, Triangle, Square, Circle, or Custom polygon from Module 8).'
  },
  {
    id: 2,
    shortTitle: '2. Define Rules',
    title: 'Step 2: Define Your Transformation Matrices',
    basicSummary:
      'Pick how many transformed copies to generate and tune each copy’s scaling, rotation, translation, reflection, and shearing.',
    advancedSummary:
      'Specify affine IFS rules Aᵢ = R(θᵢ) Hᵢ Mᵢ Sᵢ A + Tᵢ for i = 1…k (unselected transforms collapse to the identity matrix I).'
  },
  {
    id: 3,
    shortTitle: '3. Construction Rule',
    title: 'Step 3: Choose Retain vs. Replace Parent Shape',
    basicSummary:
      'Compare keeping parent shapes (like a fractal tree) versus replacing parents with only the newest copies (like Koch or Sierpiński).',
    advancedSummary:
      'Toggle cumulative union ⋃_{d=0}^k F^d(A) (Retain) vs. pure attractor frontier F^k(A) (Replace).'
  },
  {
    id: 4,
    shortTitle: '4. Iterate & Inspect',
    title: 'Step 4: Click Next Iteration & Inspect Resultant Matrices',
    basicSummary:
      'Step through iterations one click at a time, inspect the new shape coordinate matrices, and try personalized fractal presets.',
    advancedSummary:
      'Advance recursion step-by-step with Next Iteration, inspect generated 2 × N matrices, and color-code depth layers.'
  }
];

const SHAPE_OPTIONS = [
  { id: 'line', label: 'Line' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'square', label: 'Square' },
  { id: 'circle', label: 'Circle' },
  { id: 'custom', label: 'Custom' }
];

const SVG_SIZE = 500;
const PAD = 34;
const PLOT = SVG_SIZE - PAD * 2;

function loadSavedCustomPoints() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(CUSTOM_SHAPE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length >= 2 ? parsed : null;
  } catch {
    return null;
  }
}

export default function Module9CustomFractal({ level: controlledLevel }) {
  const { level } = useLearnerLevel(controlledLevel);
  const isAdvanced = level === 'advanced';

  const [activeStep, setActiveStep] = useState(4);
  const [shapeId, setShapeId] = useState('triangle');
  const [customPoints] = useState(() => loadSavedCustomPoints());
  const [copyCount, setCopyCount] = useState(2);
  const [rules, setRules] = useState(DEFAULT_FRACTAL_RULES);
  const [activeRuleTab, setActiveRuleTab] = useState(0);
  const [retainParent, setRetainParent] = useState(true);
  const [iterations, setIterations] = useState(3);
  const [inspectedShapeIdx, setInspectedShapeIdx] = useState(0);

  const baseShape = useMemo(
    () => getFractalBaseShape(shapeId, customPoints),
    [shapeId, customPoints]
  );

  const activeRules = useMemo(() => rules.slice(0, copyCount), [rules, copyCount]);

  const fractal = useMemo(
    () =>
      runCustomFractalIterations({
        basePoints: baseShape.points,
        rules: activeRules,
        iterations: activeStep === 1 ? 0 : iterations,
        retainParent
      }),
    [baseShape.points, activeRules, iterations, retainParent, activeStep]
  );

  const updateRule = (idx, patch) => {
    setRules((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const applyPreset = (preset) => {
    setShapeId(preset.shapeId);
    setRetainParent(preset.retainParent);
    setCopyCount(preset.copyCount);
    setRules((prev) =>
      prev.map((r, i) => (preset.rules[i] ? { ...r, ...preset.rules[i] } : r))
    );
    setActiveRuleTab(0);
    setIterations(3);
  };

  const bounds = fractal.bounds;
  const spanX = Math.max(4, bounds.maxX - bounds.minX + 1.2);
  const spanY = Math.max(4, bounds.maxY - bounds.minY + 1.2);
  const span = Math.max(spanX, spanY);
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cy = (bounds.minY + bounds.maxY) / 2;
  const toSvgX = (x) => PAD + ((x - (cx - span / 2)) / span) * PLOT;
  const toSvgY = (y) => PAD + ((cy + span / 2 - y) / span) * PLOT;

  const buildPath = (pts) => {
    if (!pts || pts.length < 2) return '';
    const d = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p[0]).toFixed(2)} ${toSvgY(p[1]).toFixed(2)}`)
      .join(' ');
    return baseShape.closed && pts.length >= 3 ? `${d} Z` : d;
  };

  const safeInspectIdx = Math.min(inspectedShapeIdx, Math.max(0, fractal.latestShapes.length - 1));
  const inspectedShape = fractal.latestShapes[safeInspectIdx] || fractal.visibleShapes[0];
  const currentRule = activeRules[Math.min(activeRuleTab, activeRules.length - 1)];

  const stepMeta = MODULE9_STEPS[activeStep - 1];
  const progressPct = (activeStep / MODULE9_STEPS.length) * 100;

  return (
    <div className="math-step-view art-lab-root">
      {/* Masthead */}
      <div className="step-header-box art-header-box">
        <div className="art-header-top">
          <div>
            <div className="art-eyebrow-row">
              <span className="badge-tag-mini">ArtLens • Module 9 • Step {activeStep}</span>
              <span className={`art-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                {isAdvanced ? <Binary size={12} /> : <GraduationCap size={12} />}
                <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
              </span>
            </div>
            <h1 className="step-heading art-main-title">
              Module 9: Create Your Own Fractal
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
              disabled={activeStep >= MODULE9_STEPS.length}
              onClick={() => setActiveStep((s) => Math.min(MODULE9_STEPS.length, s + 1))}
            >
              <span>Next Step</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="art-shape-tabs" role="tablist" aria-label="Module 9 steps">
          {MODULE9_STEPS.map((st) => (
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

      {/* Personalized Fractal Presets Strip */}
      <div className="art2-presets-card glass-level-2">
        <div className="art2-presets-header">
          <span className="art-card-title">
            <Sparkles size={15} style={{ color: 'var(--accent-primary, #C59B67)' }} />
            <span>Starter Fractal Presets &amp; Initiator Shape</span>
          </span>
          <span className="art2-preset-hint">
            Each iteration depth renders in its own color
          </span>
        </div>

        <div className="art2-preset-pills">
          {FRACTAL_BUILDER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="art-btn"
              onClick={() => applyPreset(preset)}
            >
              <span>{preset.label}</span>
            </button>
          ))}
        </div>

        <div className="art-shape-tabs" style={{ marginTop: '0.25rem' }}>
          {SHAPE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`art-shape-pill ${shapeId === opt.id ? 'active' : ''}`}
              onClick={() => setShapeId(opt.id)}
            >
              <span>{opt.label}{opt.id === 'custom' && customPoints ? ' (Imported)' : ''}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Workbench */}
      <div className="art-workbench-grid">
        {/* LEFT: Generated Fractal Canvas */}
        <section className="art-card" aria-label="Custom Fractal Canvas">
          <div className="art-card-header">
            <span className="art-card-title">
              <Layers size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
              <span>Custom Fractal (Iteration {fractal.iterationsCompleted})</span>
            </span>
            <span className="badge-tag-mini">
              {fractal.totalShapeCount} visible • {fractal.latestShapeCount} new
            </span>
          </div>

          <div className="art-board-wrap">
            <svg viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`} className="art-board-svg" role="img" aria-label="User-defined fractal canvas">
              <rect x={PAD} y={PAD} width={PLOT} height={PLOT} rx={10} fill="var(--bg-secondary)" stroke="var(--border-color)" />
              <line x1={toSvgX(0)} y1={PAD} x2={toSvgX(0)} y2={SVG_SIZE - PAD} stroke="var(--border-color)" strokeOpacity="0.4" />
              <line x1={PAD} y1={toSvgY(0)} x2={SVG_SIZE - PAD} y2={toSvgY(0)} stroke="var(--border-color)" strokeOpacity="0.4" />

              {fractal.visibleShapes.map((sh) => (
                <path
                  key={sh.id}
                  d={buildPath(sh.points)}
                  fill={baseShape.closed ? sh.color : 'none'}
                  fillOpacity={baseShape.closed ? 0.16 : 0}
                  stroke={sh.color}
                  strokeWidth={fractal.iterationsCompleted >= 4 ? 1.3 : 2.1}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ))}
            </svg>
          </div>

          {/* Iteration Action Bar (PDF Step 4: Next Iteration button) */}
          <div className="art-action-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="art-btn primary"
                disabled={iterations >= 6 || fractal.truncated}
                onClick={() => setIterations((n) => Math.min(6, n + 1))}
              >
                <Play size={14} />
                <span>Next Iteration ({iterations} → {Math.min(6, iterations + 1)})</span>
              </button>
              <button
                type="button"
                className="art-btn"
                disabled={iterations <= 0}
                onClick={() => setIterations((n) => Math.max(0, n - 1))}
              >
                <span>Step Back</span>
              </button>
            </div>

            <button
              type="button"
              className="art-btn"
              onClick={() => setIterations(0)}
            >
              <RotateCcw size={13} />
              <span>Iteration 0</span>
            </button>
          </div>

          {fractal.truncated && (
            <div className="art-info-callout">
              Display capped at 600 shapes to keep real-time matrix updates smooth. Reduce copies or iterations to view every branch cleanly.
            </div>
          )}
        </section>

        {/* RIGHT: Transformation Rules & Coordinate Matrices */}
        <div className="art-right-col">
          {/* Construction Rule & Copies */}
          <section className="art-card" aria-label="Fractal Rules Builder">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Transformation Rules &amp; Recursion</span>
              </span>
              <span className="badge-tag-mini">{retainParent ? 'Retain Parent' : 'Replace Parent'}</span>
            </div>

            {/* Step 3: Retain vs Replace toggle */}
            <div className="art-toggle-row">
              <button
                type="button"
                className={`art-mini-toggle ${retainParent ? 'active' : ''}`}
                onClick={() => setRetainParent(true)}
              >
                1. Retain Parent Shape (Tree Style)
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${!retainParent ? 'active' : ''}`}
                onClick={() => setRetainParent(false)}
              >
                2. Replace Parent Shape (Koch / Sierpiński)
              </button>
            </div>

            <div className="art-slider-group">
              <div className="art-slider-label-row">
                <span>Number of Transformed Copies (k)</span>
                <span className="art-slider-val">{copyCount}</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={1}
                max={4}
                step={1}
                value={copyCount}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setCopyCount(val);
                  setActiveRuleTab((t) => Math.min(t, val - 1));
                }}
              />
            </div>

            {/* Rule Tabs */}
            <div className="art-shape-tabs" style={{ marginTop: '0.25rem' }}>
              {activeRules.map((rule, idx) => (
                <button
                  key={rule.id}
                  type="button"
                  className={`art-shape-pill ${activeRuleTab === idx ? 'active' : ''}`}
                  onClick={() => setActiveRuleTab(idx)}
                >
                  <Plus size={12} />
                  <span>Copy {idx + 1}</span>
                </button>
              ))}
            </div>

            {currentRule && (
              <>
                <div className="art2-two-sliders">
                  <div className="art-slider-group">
                    <div className="art-slider-label-row">
                      <span>Scale (s_{activeRuleTab + 1})</span>
                      <span className="art-slider-val">{formatCoord(currentRule.scale, 2)}</span>
                    </div>
                    <input
                      type="range"
                      className="art-slider"
                      min={0.25}
                      max={0.9}
                      step={0.05}
                      value={currentRule.scale}
                      onChange={(e) => updateRule(activeRuleTab, { scale: parseFloat(e.target.value) })}
                    />
                  </div>

                  <div className="art-slider-group">
                    <div className="art-slider-label-row">
                      <span>Rotation (θ_{activeRuleTab + 1})</span>
                      <span className="art-slider-val">{currentRule.angleDeg}°</span>
                    </div>
                    <input
                      type="range"
                      className="art-slider"
                      min={-180}
                      max={180}
                      step={2}
                      value={currentRule.angleDeg}
                      onChange={(e) => updateRule(activeRuleTab, { angleDeg: parseInt(e.target.value, 10) })}
                    />
                  </div>
                </div>

                <div className="art2-two-sliders">
                  <div className="art-slider-group">
                    <div className="art-slider-label-row">
                      <span>Translate X (tₓ)</span>
                      <span className="art-slider-val">{formatCoord(currentRule.tx, 2)}</span>
                    </div>
                    <input
                      type="range"
                      className="art-slider"
                      min={-3}
                      max={3}
                      step={0.1}
                      value={currentRule.tx}
                      onChange={(e) => updateRule(activeRuleTab, { tx: parseFloat(e.target.value) })}
                    />
                  </div>

                  <div className="art-slider-group">
                    <div className="art-slider-label-row">
                      <span>Translate Y (tᵧ)</span>
                      <span className="art-slider-val">{formatCoord(currentRule.ty, 2)}</span>
                    </div>
                    <input
                      type="range"
                      className="art-slider"
                      min={-3}
                      max={3}
                      step={0.1}
                      value={currentRule.ty}
                      onChange={(e) => updateRule(activeRuleTab, { ty: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="art2-two-sliders">
                  <div className="art-slider-group">
                    <div className="art-slider-label-row">
                      <span>Shear X (hₓ)</span>
                      <span className="art-slider-val">{formatCoord(currentRule.hx || 0, 2)}</span>
                    </div>
                    <input
                      type="range"
                      className="art-slider"
                      min={-0.6}
                      max={0.6}
                      step={0.05}
                      value={currentRule.hx || 0}
                      onChange={(e) => updateRule(activeRuleTab, { hx: parseFloat(e.target.value) })}
                    />
                  </div>

                  <div className="art-slider-group">
                    <div className="art-slider-label-row">
                      <span>Reflection (M_{activeRuleTab + 1})</span>
                      <span className="art-slider-val">{currentRule.reflection || 'none'}</span>
                    </div>
                    <div className="art-toggle-row">
                      {['none', 'x', 'y'].map((ref) => (
                        <button
                          key={ref}
                          type="button"
                          className={`art-mini-toggle ${(currentRule.reflection || 'none') === ref ? 'active' : ''}`}
                          onClick={() => updateRule(activeRuleTab, { reflection: ref })}
                        >
                          {ref === 'none' ? 'I' : `M_${ref}`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </section>

          {/* Matrix Equations & New Shape Matrix Inspector */}
          <section className="art-card" aria-label="Custom Fractal Equations">
            <div className="art-card-header">
              <span className="art-card-title">
                <span>Generated Copy Matrices (Iter {fractal.iterationsCompleted})</span>
              </span>
              <span className="badge-tag-mini">{fractal.latestShapeCount} copies</span>
            </div>

            <div className="art-matrix-formula-box">
              <MathView
                math={`A_i = R(\\theta_i)\\,H_i\\,M_i\\,S_i\\,A + T_i, \\quad i = 1, \\dots, ${copyCount}`}
                displayMode={true}
              />
            </div>

            {fractal.latestShapes.length > 0 && (
              <div className="art-point-chips">
                {fractal.latestShapes.slice(0, 8).map((sh, idx) => (
                  <button
                    key={sh.id}
                    type="button"
                    className={`art-point-chip ${idx === safeInspectIdx ? 'active' : ''}`}
                    onClick={() => setInspectedShapeIdx(idx)}
                  >
                    Copy #{idx + 1}
                  </button>
                ))}
              </div>
            )}

            {inspectedShape && (
              <div className="art-matrix-formula-box">
                <MathView
                  math={formatCoordinateMatrixLatex(
                    inspectedShape.points,
                    `A^{(${fractal.iterationsCompleted})}_${safeInspectIdx + 1}`,
                    5
                  )}
                  displayMode={true}
                />
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
