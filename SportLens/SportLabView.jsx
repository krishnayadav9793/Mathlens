import React from 'react';
import RubricsLab from './RubikLens/components/RubricsLab.jsx';
import CarromLensModule from './CarromLens/CarromLensModule.jsx';
import TicTacLensModule from './TicTacLens/TicTacLensModule.jsx';
import ModuleDocumentation from '../shared/ui/ModuleDocumentation.jsx';
import StepFooter from '../shared/ui/StepFooter.jsx';
import { SPORT_VISIBLE_FEATURES } from './registry.js';
import { CARROM_DOCUMENTATION, TICTAC_DOCUMENTATION } from './documentation.js';

export function SportLabView({ labId = 'rubik', level, onSelectLab }) {
  const normalizedId =
    labId === 'carrom' ? 'carrom' : labId === 'tictac' ? 'tictac' : 'rubik';

  return (
    <>
      {normalizedId === 'carrom' ? (
        <>
          <CarromLensModule isAdvanced={level === 'advanced'} />
          <div style={{ marginTop: '1.25rem' }}>
            <ModuleDocumentation documentation={CARROM_DOCUMENTATION} defaultOpen={false} />
          </div>
        </>
      ) : normalizedId === 'tictac' ? (
        <>
          <TicTacLensModule level={level} />
          <div style={{ marginTop: '1.25rem' }}>
            <ModuleDocumentation documentation={TICTAC_DOCUMENTATION} defaultOpen={false} />
          </div>
        </>
      ) : (
        <RubricsLab level={level} />
      )}

      <StepFooter
        features={SPORT_VISIBLE_FEATURES}
        currentId={normalizedId}
        onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
      />
    </>
  );
}
