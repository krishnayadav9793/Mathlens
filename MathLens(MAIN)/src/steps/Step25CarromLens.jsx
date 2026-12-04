import React from 'react';
import CarromLensModule from '../../../SportLens/CarromLens/CarromLensModule.jsx';
import ModuleDocumentation from '../components/experiment/ModuleDocumentation';
import StepFooter from '../components/layout/StepFooter';

export default function Step25CarromLens({ onSelectStep }) {
  return (
    <>
      <CarromLensModule />
      <div style={{ marginTop: '1.25rem' }}>
        <ModuleDocumentation stepNumber={25} defaultOpen={false} />
      </div>
      <StepFooter stepNumber={25} onSelectStep={onSelectStep} />
    </>
  );
}
