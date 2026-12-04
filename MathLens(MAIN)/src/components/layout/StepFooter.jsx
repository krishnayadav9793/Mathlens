import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { VISIBLE_FEATURES, TOTAL_VISIBLE_LABS } from '../../config/features';

export default function StepFooter({ stepNumber, onSelectStep }) {
  const visibleIdx = VISIBLE_FEATURES.findIndex(f => f.stepNumber === stepNumber);
  const totalSteps = TOTAL_VISIBLE_LABS;
  const displayStep = visibleIdx !== -1 ? visibleIdx + 1 : stepNumber;
  const currentNumStr = displayStep < 10 ? `0${displayStep}` : `${displayStep}`;
  const totalNumStr = totalSteps < 10 ? `0${totalSteps}` : `${totalSteps}`;

  const prevStep = visibleIdx !== -1
    ? (visibleIdx > 0 ? VISIBLE_FEATURES[visibleIdx - 1].stepNumber : null)
    : (stepNumber > 1 ? stepNumber - 1 : null);

  const nextStep = visibleIdx !== -1
    ? (visibleIdx < VISIBLE_FEATURES.length - 1 ? VISIBLE_FEATURES[visibleIdx + 1].stepNumber : null)
    : (stepNumber < totalSteps ? stepNumber + 1 : null);

  return (
    <footer className="step-navigation-footer glass-level-2" style={{ marginTop: '2.5rem' }}>
      <button
        className="step-footer-nav-btn prev"
        onClick={() => onSelectStep && prevStep !== null && onSelectStep(prevStep)}
        disabled={prevStep === null}
        type="button"
      >
        <ChevronLeft size={16} />
        <span>Previous Experiment</span>
      </button>

      <div className="step-footer-middle-indicator">
        <span className="indicator-curr">{currentNumStr}</span>
        <span className="indicator-sep">/</span>
        <span className="indicator-tot">{totalNumStr}</span>
      </div>

      <button
        className="step-footer-nav-btn next"
        onClick={() => onSelectStep && nextStep !== null && onSelectStep(nextStep)}
        disabled={nextStep === null}
        type="button"
      >
        <span>Next Experiment</span>
        <ChevronRight size={16} />
      </button>
    </footer>
  );
}
