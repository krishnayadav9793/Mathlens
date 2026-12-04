import React from 'react';
import SharedStepFooter from '../../../shared/ui/StepFooter';
import { MATRIX_VISIBLE_FEATURES } from '../../registry';

export default function StepFooter({ stepNumber, onSelectStep }) {
  return (
    <SharedStepFooter
      features={MATRIX_VISIBLE_FEATURES}
      stepNumber={stepNumber}
      onSelectStep={onSelectStep}
    />
  );
}
