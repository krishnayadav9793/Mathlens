import React, { useState } from 'react';
import {
  Layers,
  Activity,
  Move,
  GraduationCap,
  Binary,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useLearnerLevel } from '../../shared/hooks/useLearnerLevel.js';
import Module2Step1Superposition from './Module2Step1Superposition.jsx';
import Module2Step2VectorAddition from './Module2Step2VectorAddition.jsx';
import Module2Step3Translation from './Module2Step3Translation.jsx';
import '../ArtLens.css';

const MODULE2_STEPS = [
  {
    id: 1,
    shortTitle: '1. Superposition of Shapes',
    title: 'Step 1: Superposition of Shapes on a Common Pixel Grid',
    icon: Layers,
    basicSummary:
      'Select two or more basic shapes, adjust their position, size, orientation, and colours, and watch their pixel matrices add up (A + B = B + A) to form composite art like flowers and fish.',
    advancedSummary:
      'Represent each geometric primitive as a binary grid matrix Mₖ ∈ {0, 1}^{G×G}, compute element-wise matrix addition R = ∑ Mₖ, inspect commutativity (A + B = B + A), and colour-code overlap multiplicities.'
  },
  {
    id: 2,
    shortTitle: '2. Coordinate Vector Addition',
    title: 'Step 2: Addition of Shapes Using Coordinate Vectors',
    icon: Activity,
    basicSummary:
      'Add two circular parametric vectors r₁(t) and r₂(t) with frequency n and weights a, b to trace looping spirograph art and explore linear combinations of vectors.',
    advancedSummary:
      'Construct epitrochoid trajectories via linear combinations r(t) = a·r₁(t) + b·r₂(t) where r₁(t) = [R cos t, R sin t]ᵀ and r₂(t) = [r cos nt, r sin nt]ᵀ.'
  },
  {
    id: 3,
    shortTitle: '3. Reposition via Translation',
    title: 'Step 3: Reposition Shapes Using Translation',
    icon: Move,
    basicSummary:
      'Move a triangle or polygon across the plane by adding a translation matrix T (repeating displacement [tₓ, tᵧ]ᵀ for each vertex) to its coordinate matrix A: A′ = A + T.',
    advancedSummary:
      'Broadcast translation vector t = [tₓ, tᵧ]ᵀ across N columns to form T ∈ ℝ^{2×N} and compute rigid coordinate translation A′ = A + T.'
  },
  {
    id: 3,
    shortTitle: '3. Reposition via Translation',
    title: 'Step 3: Reposition Shapes Using Translation (A′ = A + T)',
    icon: Move,
    basicSummary:
      'Move an entire shape cleanly across the plane without changing its size or shape by adding a displacement matrix T to coordinate matrix A.',
    advancedSummary:
      'Represent rigid translation as matrix addition A′ = A + T with T = [t | t | … | t] ∈ ℝ²ˣᴺ (rank-1 outer product t·1ᵀ) so every column shifts by [tₓ, tᵧ]ᵀ.'
  }
];

export default function Module2ShapeAddition({ level: controlledLevel }) {
  const { level } = useLearnerLevel(controlledLevel);
  const isAdvanced = level === 'advanced';
  const [activeStep, setActiveStep] = useState(1);

  const stepMeta = MODULE2_STEPS[activeStep - 1];

  return (
    <div className="math-step-view art-lab-root art2-lab-root">
      {/* Lab Masthead */}
      <div className="step-header-box art-header-box">
        <div className="art-header-top">
          <div>
            <div className="art-eyebrow-row">
              <span className="badge-tag-mini">ArtLens • Module 2 • Step {activeStep}</span>
              <span className={`art-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                {isAdvanced ? <Binary size={12} /> : <GraduationCap size={12} />}
                <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
              </span>
            </div>
            <h1 className="step-heading art-main-title">
              Module 2: Create Basic Geometric Shapes Using Addition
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
              disabled={activeStep >= MODULE2_STEPS.length}
              onClick={() => setActiveStep((s) => Math.min(MODULE2_STEPS.length, s + 1))}
            >
              <span>Next Step</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Stepper Tabs */}
        <div className="art-shape-tabs" role="tablist" aria-label="Module 2 steps">
          {MODULE2_STEPS.map((st) => {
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

        {/* Active Step Title & Description */}
        <div className="art2-step-banner">
          <h2 className="art2-step-title">{stepMeta.title}</h2>
          <p className="step-description art-header-desc">
            {isAdvanced ? stepMeta.advancedSummary : stepMeta.basicSummary}
          </p>
        </div>
      </div>

      {/* Active Step Workspace */}
      {activeStep === 1 && <Module2Step1Superposition isAdvanced={isAdvanced} />}
      {activeStep === 2 && <Module2Step2VectorAddition isAdvanced={isAdvanced} />}
      {activeStep === 3 && <Module2Step3Translation isAdvanced={isAdvanced} />}
    </div>
  );
}
