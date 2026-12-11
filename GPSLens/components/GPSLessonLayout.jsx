import React, { useState } from 'react';
import { GraduationCap, Lightbulb, HelpCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import { useLearnerLevel } from '../../shared/hooks/useLearnerLevel.js';

/**
 * GPSLessonLayout
 * Shared educational layout for all GPSLens steps, ensuring every step contains:
 * 1. Learning objective & learner-level badge
 * 2. Concept explanation (Basic & Advanced)
 * 3. Interactive visualization + Controls + Live equations/results
 * 4. Key observation
 * 5. Questions for students
 * 6. Short conclusion
 */
export default function GPSLessonLayout({
  stepCode,
  title,
  learningObjective,
  basicExplanation,
  advancedExplanation,
  visualization,
  controls,
  equations,
  results,
  keyObservation,
  questions = [],
  conclusion,
  onReset,
  controlledLevel
}) {
  const { level, toggleLevel } = useLearnerLevel(controlledLevel);
  const isAdvanced = level === 'advanced';
  const [openQuestionIdx, setOpenQuestionIdx] = useState(null);

  return (
    <div className="gps-lab-root">
      {/* Header & Learning Objective */}
      <section className="glass-level-2 gps-header-card">
        <div className="gps-header-top">
          <div>
            <div className="gps-eyebrow-row">
              <span className="badge-tag-mini">{stepCode}</span>
              <button
                type="button"
                className={`gps-level-pill ${isAdvanced ? 'advanced' : 'basic'}`}
                onClick={toggleLevel}
                title="Switch between Basic and Advanced explanations"
              >
                <GraduationCap size={13} />
                <span>{isAdvanced ? 'Advanced Track' : 'Basic Track'}</span>
              </button>
            </div>
            <h1 className="step-heading gps-main-title">{title}</h1>
          </div>

          {onReset && (
            <button type="button" className="gps-reset-btn" onClick={onReset}>
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          )}
        </div>

        <div className="gps-objective-box">
          <span className="gps-section-kicker">Learning Objective</span>
          <p className="gps-body-text">{learningObjective}</p>
        </div>

        <div className="gps-concept-box">
          <span className="gps-section-kicker">
            Concept Explanation ({isAdvanced ? 'Advanced' : 'Basic'})
          </span>
          <p className="gps-body-text">
            {isAdvanced && advancedExplanation ? advancedExplanation : basicExplanation}
          </p>
        </div>
      </section>

      {/* Interactive Workbench: Visualization + Controls/Equations/Results */}
      <section className="gps-workbench-grid">
        <div className="gps-card">{visualization}</div>

        <div className="gps-side-stack">
          {controls && <div className="gps-card">{controls}</div>}
          {equations && <div className="gps-card">{equations}</div>}
          {results && <div className="gps-card">{results}</div>}
        </div>
      </section>

      {/* Key Observation & Conclusion */}
      <section className="gps-insights-grid">
        <div className="gps-card gps-callout-card">
          <div className="gps-callout-header">
            <Lightbulb size={16} />
            <h3>Key Observation</h3>
          </div>
          <p className="gps-body-text">{keyObservation}</p>
        </div>

        <div className="gps-card gps-callout-card">
          <div className="gps-callout-header">
            <CheckCircle2 size={16} />
            <h3>Conclusion</h3>
          </div>
          <p className="gps-body-text">{conclusion}</p>
        </div>
      </section>

      {/* Questions for Students */}
      {questions.length > 0 && (
        <section className="gps-card">
          <div className="gps-callout-header" style={{ marginBottom: '0.75rem' }}>
            <HelpCircle size={16} />
            <h3>Questions for Students</h3>
          </div>
          <div className="gps-questions-list">
            {questions.map((item, idx) => {
              const isOpen = openQuestionIdx === idx;
              return (
                <div key={item.question} className="gps-question-item">
                  <button
                    type="button"
                    className="gps-question-trigger"
                    onClick={() => setOpenQuestionIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>
                      {idx + 1}. {item.question}
                    </span>
                    <span className="gps-question-toggle">{isOpen ? 'Hide Hint' : 'Show Hint'}</span>
                  </button>
                  {isOpen && <p className="gps-question-hint">{item.hint}</p>}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
