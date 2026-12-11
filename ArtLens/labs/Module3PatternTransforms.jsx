import React, { useState } from 'react';
import {
  RotateCw,
  FlipHorizontal2,
  Minimize2,
  GraduationCap,
  Binary,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useLearnerLevel } from '../../shared/hooks/useLearnerLevel.js';
import Module3Step1Rotation from './Module3Step1Rotation.jsx';
import Module3Step2Reflection from './Module3Step2Reflection.jsx';
import Module3Step3Scaling from './Module3Step3Scaling.jsx';
import '../ArtLens.css';

const MODULE3_STEPS = [
  {
    id: 1,
    shortTitle: '1. Rotation Patterns',
    title: 'Step 1: Generate Patterns Using Rotation',
    icon: RotateCw,
    basicSummary:
      'Rotate a basic shape (ellipse, circle, triangle, or petal) by angle θ and merge every rotated copy with the original shape to build mandala patterns.',
    advancedSummary:
      'Apply cumulative orthogonal rotations Aₖ = R(kθ)A using R(θ) = [[cos θ, −sin θ], [sin θ, cos θ]] and inspect periodicity when 360°/θ ∈ ℤ.'
  },
  {
    id: 2,
    shortTitle: '2. Reflection Patterns',
    title: 'Step 2: Generate Patterns Using Reflection',
    icon: FlipHorizontal2,
    basicSummary:
      'Reflect a motif across the x-axis, y-axis, or any mirror line at angle θ—then reflect the entire resultant pattern successively or combine with rotation to create symmetric doodles.',
    advancedSummary:
      'Apply reflection matrices Mₓ, Mᵧ, and M(θ) = [[cos 2θ, sin 2θ], [sin 2θ, −cos 2θ]], explore successive reflections, and verify M² = I and |det(M)| = 1.'
  },
  {
    id: 3,
    shortTitle: '3. Nested Scaling Patterns',
    title: 'Step 3: Generate Nested Patterns Using Scaling',
    icon: Minimize2,
    basicSummary:
      'Repeatedly scale a shape (Aₖ = SᵏA) or combine scaling with rotation (Aₖ = [R(θ)S]ᵏA) to create self-similar nested spiral patterns.',
    advancedSummary:
      'Iterate linear maps Aₖ = [R(θ)S]ᵏA with S = diag(sₓ, sᵧ) to generate discrete logarithmic spirals and self-similar geometric sequences.'
  }
];

export default function Module3PatternTransforms({ level: controlledLevel }) {
  const { level } = useLearnerLevel(controlledLevel);
  const isAdvanced = level === 'advanced';
  const [activeStep, setActiveStep] = useState(1);

  const stepMeta = MODULE3_STEPS[activeStep - 1];
  const progressPct = (activeStep / MODULE3_STEPS.length) * 100;

  return (
    <div className="math-step-view art-lab-root">
      {/* Lab Masthead */}
      <div className="step-header-box art-header-box">
        <div className="art-header-top">
          <div>
            <div className="art-eyebrow-row">
              <span className="badge-tag-mini">ArtLens • Module 3 • Step {activeStep}</span>
              <span className={`art-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                {isAdvanced ? <Binary size={12} /> : <GraduationCap size={12} />}
                <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
              </span>
            </div>
            <h1 className="step-heading art-main-title">
              Module 3: From Simple Shapes to Artistic Patterns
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
              disabled={activeStep >= MODULE3_STEPS.length}
              onClick={() => setActiveStep((s) => Math.min(MODULE3_STEPS.length, s + 1))}
            >
              <span>Next Step</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Stepper Tabs */}
        <div className="art-shape-tabs" role="tablist" aria-label="Module 3 steps">
          {MODULE3_STEPS.map((st) => {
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

        {/* Progress Bar */}
        <div className="art2-progress-track" aria-hidden="true">
          <div className="art2-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {/* Active Step Banner */}
        <div className="art2-step-banner">
          <h2 className="art2-step-title">{stepMeta.title}</h2>
          <p className="step-description art-header-desc">
            {isAdvanced ? stepMeta.advancedSummary : stepMeta.basicSummary}
          </p>
        </div>
      </div>

      {activeStep === 1 && <Module3Step1Rotation isAdvanced={isAdvanced} />}
      {activeStep === 2 && <Module3Step2Reflection isAdvanced={isAdvanced} />}
      {activeStep === 3 && <Module3Step3Scaling isAdvanced={isAdvanced} />}
    </div>
  );
}
