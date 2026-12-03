import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Binary
} from 'lucide-react';
import ModuleDocumentation from '../../../components/common/ModuleDocumentation';
import { useLearnerLevel } from '../../../hooks/useLearnerLevel';
import { LESSON_STEPS } from '../constants/lessonSteps';
import { RUBRICS_DOCUMENTATION } from '../constants/documentation';
import RubikStep1CubeMatrices from './RubikStep1CubeMatrices';
import RubikStep2CoordinateRotation from './RubikStep2CoordinateRotation';
import RubikStep3CyclicMovement from './RubikStep3CyclicMovement';
import RubikStep4Periodicity from './RubikStep4Periodicity';
import '../styles/rubrics.css';

export default function RubricsLab({ level: controlledLevel }) {
  const [lessonStep, setLessonStep] = useState(1);
  const { level: storedLevel } = useLearnerLevel();

  const level = controlledLevel || storedLevel;
  const isAdvanced = level === 'advanced';
  const activeStepMeta = LESSON_STEPS[lessonStep - 1];
  const progressPct = (lessonStep / LESSON_STEPS.length) * 100;

  const handlePrevLesson = () => {
    setLessonStep((prev) => Math.max(1, prev - 1));
  };

  const handleNextLesson = () => {
    setLessonStep((prev) => Math.min(LESSON_STEPS.length, prev + 1));
  };

  return (
    <div className="math-step-view rubik-lab-root">
      {/* Lab Masthead */}
      <div className="step-header-box rubik-header-box">
        <div className="rubik-header-top">
          <div>
            <div className="rubik-eyebrow-row">
              <span className="badge-tag-mini">RubikLens • Interactive Matrix &amp; Symmetry Lab</span>
              <span className={`rubik-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                {isAdvanced ? <Binary size={12} aria-hidden="true" /> : <GraduationCap size={12} aria-hidden="true" />}
                <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
              </span>
            </div>
            <h1 className="step-heading rubik-main-title">
              RubikLens: Cube Transformations &amp; Rotation Matrices
            </h1>
          </div>

          <div className="rubik-progress-summary" aria-label={`Lesson progress: step ${lessonStep} of 4`}>
            <span className="rubik-progress-text">
              Step <strong>{lessonStep}</strong> of <strong>{LESSON_STEPS.length}</strong>
            </span>
            <div
              className="rubik-progress-track"
              role="progressbar"
              aria-valuenow={lessonStep}
              aria-valuemin={1}
              aria-valuemax={LESSON_STEPS.length}
            >
              <div className="rubik-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>

        <p className="step-description rubik-header-desc">
          Explore how a few simple deterministic transformations generate billions of cube states — and how linear
          algebra lets us represent, predict, and reverse them.
        </p>

        {/* 4-Step Interactive Tab Bar */}
        <div className="rubik-stepper-bar" role="tablist" aria-label="RubikLens 4-step lesson sequence">
          {LESSON_STEPS.map((st) => {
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
                className={`sub-chapter-pill rubik-step-pill ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{st.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Internal Step Context Banner & Prev/Next Controls */}
      <div className="rubik-lesson-banner">
        <div className="rubik-lesson-banner-text">
          <h2 className="rubik-lesson-title">{activeStepMeta.title}</h2>
          <p className="rubik-lesson-desc">
            {isAdvanced ? activeStepMeta.advancedSummary : activeStepMeta.basicSummary}
          </p>
        </div>

        <div className="rubik-lesson-nav" aria-label="Internal lesson step navigation">
          <button
            type="button"
            className="rubik-nav-btn"
            onClick={handlePrevLesson}
            disabled={lessonStep <= 1}
            aria-label="Previous lesson step"
          >
            <ChevronLeft size={15} aria-hidden="true" />
            <span>Previous</span>
          </button>
          <button
            type="button"
            className="rubik-nav-btn primary"
            onClick={handleNextLesson}
            disabled={lessonStep >= LESSON_STEPS.length}
            aria-label="Next lesson step"
          >
            <span>Next</span>
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Active Interactive Step Workspace */}
      <div className="rubik-stage-body">
        {lessonStep === 1 && <RubikStep1CubeMatrices isAdvanced={isAdvanced} />}
        {lessonStep === 2 && <RubikStep2CoordinateRotation isAdvanced={isAdvanced} />}
        {lessonStep === 3 && <RubikStep3CyclicMovement isAdvanced={isAdvanced} />}
        {lessonStep === 4 && <RubikStep4Periodicity isAdvanced={isAdvanced} />}
      </div>

      {/* Bottom Internal Lesson Step Navigation */}
      <div className="rubik-bottom-lesson-nav">
        <button
          type="button"
          className="rubik-nav-btn"
          onClick={handlePrevLesson}
          disabled={lessonStep <= 1}
        >
          <ChevronLeft size={15} aria-hidden="true" />
          <span>Previous Lesson Step</span>
        </button>

        <span className="rubik-bottom-indicator">
          Lesson {lessonStep} / {LESSON_STEPS.length}: {activeStepMeta.shortTitle}
        </span>

        <button
          type="button"
          className="rubik-nav-btn primary"
          onClick={handleNextLesson}
          disabled={lessonStep >= LESSON_STEPS.length}
        >
          <span>Next Lesson Step</span>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>

      {/* Standardized Educational Documentation */}
      <div style={{ marginTop: '1.25rem' }}>
        <ModuleDocumentation documentation={RUBRICS_DOCUMENTATION} defaultOpen={false} />
      </div>
    </div>
  );
}
