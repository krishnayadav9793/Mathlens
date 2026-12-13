import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Shared footer navigation across sequential labs within a Lens.
 * Works with either `features` + `currentId` / `stepNumber` or `onSelectFeature` / `onSelectStep`.
 */
export default function StepFooter({
  features = [],
  stepNumber,
  currentId,
  onSelectStep,
  onSelectFeature
}) {
  const visibleIdx = currentId
    ? features.findIndex((f) => f.id === currentId || f.slug === currentId)
    : features.findIndex((f) => f.stepNumber === stepNumber);

  const totalSteps = features.length;
  const displayStep = visibleIdx !== -1 ? visibleIdx + 1 : stepNumber || 1;
  const currentNumStr = displayStep < 10 ? `0${displayStep}` : `${displayStep}`;
  const totalNumStr = totalSteps < 10 ? `0${totalSteps}` : `${totalSteps}`;

  const prevFeature = visibleIdx > 0 ? features[visibleIdx - 1] : null;
  const nextFeature =
    visibleIdx !== -1 && visibleIdx < features.length - 1 ? features[visibleIdx + 1] : null;

  const handleNavigate = (targetFeature) => {
    if (!targetFeature) return;
    if (onSelectFeature) {
      onSelectFeature(targetFeature);
    } else if (onSelectStep && targetFeature.stepNumber !== undefined) {
      onSelectStep(targetFeature.stepNumber);
    }
  };

  return (
    <footer className="step-navigation-footer glass-level-2" style={{ marginTop: '2.5rem' }}>
      <button
        className="step-footer-nav-btn prev"
        onClick={() => handleNavigate(prevFeature)}
        disabled={!prevFeature}
        aria-label={
          prevFeature ? `Previous: ${prevFeature.title}` : 'Previous Experiment (unavailable)'
        }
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
        onClick={() => handleNavigate(nextFeature)}
        disabled={!nextFeature}
        aria-label={
          nextFeature ? `Next: ${nextFeature.title}` : 'Next Experiment (unavailable)'
        }
        type="button"
      >
        <span>Next Experiment</span>
        <ChevronRight size={16} />
      </button>
    </footer>
  );
}
