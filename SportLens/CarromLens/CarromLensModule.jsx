import React, { useState, useEffect } from 'react';
import {
  Grid,
  Navigation,
  MoveRight,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Binary
} from 'lucide-react';
import Step1CoordinateBoard from './steps/Step1CoordinateBoard';
import Step2DirectionVector from './steps/Step2DirectionVector';
import Step3VectorMovement from './steps/Step3VectorMovement';
import './CarromLens.css';

const CARROM_STEPS = [
  {
    id: 1,
    shortTitle: '1. Coordinate Board',
    title: 'Step 1: Understanding the Carrom Board as a Coordinate System',
    icon: Grid,
    basicSummary:
      'Turn a 10 × 10 carrom board into an (x, y) coordinate grid with (0, 0) at the bottom-left corner, and drag the coin and striker to see their position vectors.',
    advancedSummary:
      'Embed the 10 × 10 carrom board into [0, 10] × [0, 10] ⊂ ℝ² with corner pockets P₁–P₄ and represent coin C and striker S as 2D column vectors.'
  },
  {
    id: 2,
    shortTitle: '2. Striker → Coin Direction',
    title: 'Step 2: Determine the Direction from Striker to Coin',
    icon: Navigation,
    basicSummary:
      'Subtract the striker position from the coin position (d = C − S) to find the direction arrow, straight-line distance, and length-1 unit aim vector.',
    advancedSummary:
      'Compute the relative displacement vector d = C − S, its Euclidean L₂ norm ||d||₂ = √(dx² + dy²), and the normalized unit direction vector d̂ = d / ||d||₂.'
  },
  {
    id: 3,
    shortTitle: '3. Vector Addition Movement',
    title: 'Step 3: Represent Coin Movement Using Vector Addition',
    icon: MoveRight,
    basicSummary:
      'Move the coin step by step by adding a displacement Δr = [Δx, Δy]ᵀ at each click, tracing the straight-line trajectory across the board.',
    advancedSummary:
      'Apply repeated vector addition Cₙ = Cₙ₋₁ + Δr (and closed-form Cₙ = C₀ + nΔr for constant Δr) inside [0, 10]² without collision physics.'
  }
];

export default function CarromLensModule({ isAdvanced: propIsAdvanced }) {
  const [lessonStep, setLessonStep] = useState(1);
  const [level, setLevel] = useState(() => {
    return (typeof window !== 'undefined' && localStorage.getItem('mathlens_level')) || 'basic';
  });

  useEffect(() => {
    const handleLevelChange = (e) => {
      if (e.detail) {
        setLevel(e.detail);
      } else {
        setLevel(localStorage.getItem('mathlens_level') || 'basic');
      }
    };
    window.addEventListener('mathlens_level_change', handleLevelChange);
    return () => window.removeEventListener('mathlens_level_change', handleLevelChange);
  }, []);

  const isAdvanced = typeof propIsAdvanced === 'boolean' ? propIsAdvanced : level === 'advanced';
  const activeStepMeta = CARROM_STEPS[lessonStep - 1];
  const progressPct = (lessonStep / CARROM_STEPS.length) * 100;

  const handlePrevLesson = () => {
    setLessonStep((prev) => Math.max(1, prev - 1));
  };

  const handleNextLesson = () => {
    setLessonStep((prev) => Math.min(CARROM_STEPS.length, prev + 1));
  };

  return (
    <div className="math-step-view carrom-lab-root">
      {/* Lab Masthead */}
      <div className="step-header-box carrom-header-box">
        <div className="carrom-header-top">
          <div>
            <div className="carrom-eyebrow-row">
              <span className="badge-tag-mini">CarromLens • Interactive Vector Geometry Lab</span>
              <span className={`carrom-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                {isAdvanced ? (
                  <Binary size={12} aria-hidden="true" />
                ) : (
                  <GraduationCap size={12} aria-hidden="true" />
                )}
                <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
              </span>
            </div>
            <h1 className="step-heading carrom-main-title">
              CarromLens — Exploring Linear Algebra Through Carrom
            </h1>
          </div>

          <div
            className="carrom-progress-summary"
            aria-label={`Lesson progress: step ${lessonStep} of ${CARROM_STEPS.length}`}
          >
            <span className="carrom-progress-text">
              Step <strong>{lessonStep}</strong> of <strong>{CARROM_STEPS.length}</strong>
            </span>
            <div
              className="carrom-progress-track"
              role="progressbar"
              aria-valuenow={lessonStep}
              aria-valuemin={1}
              aria-valuemax={CARROM_STEPS.length}
            >
              <div className="carrom-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>

        <p className="step-description carrom-header-desc">
          Explore how position vectors, vector subtraction, Euclidean norms, unit direction vectors,
          and vector addition describe coin and striker motion on a 10 × 10 carrom board.
        </p>

        {/* 3-Step Interactive Tab Bar */}
        <div className="carrom-stepper-bar" role="tablist" aria-label="CarromLens 3-step lesson sequence">
          {CARROM_STEPS.map((st) => {
            const Icon = st.icon;
            const isActive = lessonStep === st.id;
            const isCompleted = lessonStep > st.id;
            return (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => setLessonStep(st.id)}
                className={`sub-chapter-pill carrom-step-pill ${isActive ? 'active' : ''} ${
                  isCompleted ? 'completed' : ''
                }`}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{st.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Internal Step Context Banner & Prev/Next Controls */}
      <div className="carrom-lesson-banner">
        <div className="carrom-lesson-banner-text">
          <h2 className="carrom-lesson-title">{activeStepMeta.title}</h2>
          <p className="carrom-lesson-desc">
            {isAdvanced ? activeStepMeta.advancedSummary : activeStepMeta.basicSummary}
          </p>
        </div>

        <div className="carrom-lesson-nav" aria-label="Internal lesson step navigation">
          <button
            type="button"
            className="carrom-nav-btn"
            onClick={handlePrevLesson}
            disabled={lessonStep <= 1}
            aria-label="Previous lesson step"
          >
            <ChevronLeft size={15} aria-hidden="true" />
            <span>Previous</span>
          </button>
          <button
            type="button"
            className="carrom-nav-btn primary"
            onClick={handleNextLesson}
            disabled={lessonStep >= CARROM_STEPS.length}
            aria-label="Next lesson step"
          >
            <span>Next</span>
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Active Interactive Step Workspace */}
      <div className="carrom-stage-body">
        {lessonStep === 1 && <Step1CoordinateBoard isAdvanced={isAdvanced} />}
        {lessonStep === 2 && <Step2DirectionVector isAdvanced={isAdvanced} />}
        {lessonStep === 3 && <Step3VectorMovement isAdvanced={isAdvanced} />}
      </div>

      {/* Bottom Internal Lesson Step Navigation */}
      <div className="carrom-bottom-lesson-nav">
        <button
          type="button"
          className="carrom-nav-btn"
          onClick={handlePrevLesson}
          disabled={lessonStep <= 1}
        >
          <ChevronLeft size={15} aria-hidden="true" />
          <span>Previous Lesson Step</span>
        </button>

        <span className="carrom-bottom-indicator">
          Lesson {lessonStep} / {CARROM_STEPS.length}: {activeStepMeta.shortTitle}
        </span>

        <button
          type="button"
          className="carrom-nav-btn primary"
          onClick={handleNextLesson}
          disabled={lessonStep >= CARROM_STEPS.length}
        >
          <span>Next Lesson Step</span>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
