import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Binary,
  Sun,
  Moon
} from 'lucide-react';
import { RubricsLab } from '../../RubikLens/index.js';
import { NEXT_MODULES, MODULE_2_STEPS, MODULE_3_STEPS } from '../constants/nextLessons.js';
import Module2Step1Predict from './Module2Step1Predict.jsx';
import Module2Step2Identify from './Module2Step2Identify.jsx';
import Module3Step1Patterns from './Module3Step1Patterns.jsx';
import Module3Step2BinaryMasks from './Module3Step2BinaryMasks.jsx';
import Module3Step3SingleColor from './Module3Step3SingleColor.jsx';
import Module3Step4TwoColor from './Module3Step4TwoColor.jsx';
import Module3Step5Multicolor from './Module3Step5Multicolor.jsx';
import Module3Step6Compare from './Module3Step6Compare.jsx';
import '../../RubikLens/styles/rubrics.css';
import '../styles/rubikNext.css';

export default function RubikLensNextApp() {
  const [activeModule, setActiveModule] = useState('module-2'); // 'module-1' | 'module-2' | 'module-3'
  const [stepIdx, setStepIdx] = useState(1);
  const [level, setLevel] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('mathlens_level') || 'basic' : 'basic'
  );
  const [theme, setTheme] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('mathlens_theme') || 'light' : 'light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('mathlens_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('mathlens_level', level);
    window.dispatchEvent(new CustomEvent('mathlens_level_change', { detail: level }));
  }, [level]);

  const isAdvanced = level === 'advanced';
  const activeSteps = activeModule === 'module-2' ? MODULE_2_STEPS : activeModule === 'module-3' ? MODULE_3_STEPS : [];
  const activeStepMeta = activeSteps[stepIdx - 1];
  const progressPct = activeSteps.length > 0 ? (stepIdx / activeSteps.length) * 100 : 100;

  const handleSelectModule = (modId) => {
    setActiveModule(modId);
    setStepIdx(1);
  };

  return (
    <div className="rn-app-shell">
      {/* Top Bar */}
      <header className="rn-topbar">
        <div className="rn-topbar-inner">
          <div className="rn-brand">
            <strong>MathLens</strong>
            <span className="rn-brand-tag">RubikLensNext • Modules 2 &amp; 3</span>
          </div>

          <div className="rn-topbar-actions">
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={() => setLevel((l) => (l === 'advanced' ? 'basic' : 'advanced'))}
              aria-label={`Switch learner level. Current: ${level}`}
            >
              {isAdvanced ? <Binary size={14} aria-hidden="true" /> : <GraduationCap size={14} aria-hidden="true" />}
              <span>{isAdvanced ? 'Advanced' : 'Basic'}</span>
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="rubik-lab-root">
        {/* Module Selector */}
        <section className="step-header-box rubik-header-box" aria-label="RubikLens Module Selector">
          <div className="rubik-header-top">
            <div>
              <div className="rubik-eyebrow-row">
                <span className="badge-tag-mini">SportLens • RubikLens Extension</span>
                <span className={`rubik-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                  {isAdvanced ? <Binary size={12} aria-hidden="true" /> : <GraduationCap size={12} aria-hidden="true" />}
                  <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
                </span>
              </div>
              <h1 className="step-heading rubik-main-title">
                RubikLens: Prediction, Patterns &amp; Symmetry
              </h1>
            </div>

            {activeSteps.length > 0 && (
              <div className="rubik-progress-summary" aria-label={`Module progress: step ${stepIdx} of ${activeSteps.length}`}>
                <span className="rubik-progress-text">
                  Step <strong>{stepIdx}</strong> of <strong>{activeSteps.length}</strong>
                </span>
                <div
                  className="rubik-progress-track"
                  role="progressbar"
                  aria-valuenow={stepIdx}
                  aria-valuemin={1}
                  aria-valuemax={activeSteps.length}
                >
                  <div className="rubik-progress-fill" style={{ width: `${progressPct}%` }} />
                </div>
              </div>
            )}
          </div>

          <div className="rubik-stepper-bar" role="tablist" aria-label="Choose RubikLens module">
            {NEXT_MODULES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={activeModule === m.id}
                onClick={() => handleSelectModule(m.id)}
                className={`sub-chapter-pill rubik-step-pill ${activeModule === m.id ? 'active' : ''}`}
              >
                <span>{m.shortLabel}</span>
              </button>
            ))}
          </div>

          {/* Step Tabs for Module 2 or 3 */}
          {activeSteps.length > 0 && (
            <div className="rubik-stepper-bar" role="tablist" aria-label="Lesson steps in active module">
              {activeSteps.map((st) => {
                const Icon = st.icon;
                const isActive = stepIdx === st.id;
                const isDone = stepIdx > st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setStepIdx(st.id)}
                    className={`sub-chapter-pill rubik-step-pill ${isActive ? 'active' : ''} ${isDone ? 'completed' : ''}`}
                  >
                    <Icon size={13} aria-hidden="true" />
                    <span>{st.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Active Module Body */}
        {activeModule === 'module-1' ? (
          <RubricsLab level={level} />
        ) : (
          <>
            <div className="rubik-lesson-banner">
              <div className="rubik-lesson-banner-text">
                <h2 className="rubik-lesson-title">{activeStepMeta.title}</h2>
                <p className="rubik-lesson-desc">
                  {isAdvanced ? activeStepMeta.advancedSummary : activeStepMeta.basicSummary}
                </p>
              </div>
              <div className="rubik-lesson-nav">
                <button
                  type="button"
                  className="rubik-nav-btn"
                  onClick={() => setStepIdx((s) => Math.max(1, s - 1))}
                  disabled={stepIdx <= 1}
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  className="rubik-nav-btn primary"
                  onClick={() => setStepIdx((s) => Math.min(activeSteps.length, s + 1))}
                  disabled={stepIdx >= activeSteps.length}
                >
                  <span>Next</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="rubik-stage-body">
              {activeModule === 'module-2' && stepIdx === 1 && <Module2Step1Predict isAdvanced={isAdvanced} />}
              {activeModule === 'module-2' && stepIdx === 2 && <Module2Step2Identify isAdvanced={isAdvanced} />}
              {activeModule === 'module-3' && stepIdx === 1 && <Module3Step1Patterns isAdvanced={isAdvanced} />}
              {activeModule === 'module-3' && stepIdx === 2 && <Module3Step2BinaryMasks isAdvanced={isAdvanced} />}
              {activeModule === 'module-3' && stepIdx === 3 && <Module3Step3SingleColor isAdvanced={isAdvanced} />}
              {activeModule === 'module-3' && stepIdx === 4 && <Module3Step4TwoColor isAdvanced={isAdvanced} />}
              {activeModule === 'module-3' && stepIdx === 5 && <Module3Step5Multicolor isAdvanced={isAdvanced} />}
              {activeModule === 'module-3' && stepIdx === 6 && <Module3Step6Compare isAdvanced={isAdvanced} />}
            </div>

            <div className="rubik-bottom-lesson-nav">
              <button
                type="button"
                className="rubik-nav-btn"
                onClick={() => setStepIdx((s) => Math.max(1, s - 1))}
                disabled={stepIdx <= 1}
              >
                <ChevronLeft size={15} aria-hidden="true" />
                <span>Previous Step</span>
              </button>
              <span className="rubik-bottom-indicator">
                {activeModule === 'module-2' ? 'Module 2' : 'Module 3'} • Step {stepIdx} / {activeSteps.length}
              </span>
              <button
                type="button"
                className="rubik-nav-btn primary"
                onClick={() => setStepIdx((s) => Math.min(activeSteps.length, s + 1))}
                disabled={stepIdx >= activeSteps.length}
              >
                <span>Next Step</span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
