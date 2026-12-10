import React, { useState, useEffect } from 'react';
import Step1PositionVectors from './labs/Step1PositionVectors.jsx';
import Step2SignalTravelTime from './labs/Step2SignalTravelTime.jsx';
import Step3SingleSatellite from './labs/Step3SingleSatellite.jsx';
import ModuleDocumentation from '../shared/ui/ModuleDocumentation.jsx';
import StepFooter from '../shared/ui/StepFooter.jsx';
import { GPS_VISIBLE_FEATURES } from './registry.js';
import { GPS_DOCUMENTATION } from './documentation.js';
import './GPSLens.css';

const LAB_COMPONENTS = {
  'gps-position-vectors': Step1PositionVectors,
  'gps-signal-time': Step2SignalTravelTime,
  'gps-single-satellite': Step3SingleSatellite
};

export function GPSLensView({ labId = 'gps-position-vectors', level, onSelectLab }) {
  const [internalLabId, setInternalLabId] = useState(labId);

  useEffect(() => {
    setInternalLabId(labId);
  }, [labId]);

  const activeId = LAB_COMPONENTS[internalLabId] ? internalLabId : 'gps-position-vectors';
  const ActiveStepComponent = LAB_COMPONENTS[activeId];
  const activeDoc = GPS_DOCUMENTATION[activeId];

  const handleSwitchLab = (nextId) => {
    setInternalLabId(nextId);
    if (onSelectLab) {
      onSelectLab(nextId);
    }
  };

  return (
    <div className="gps-module-shell">
      <nav className="gps-step-tabs" aria-label="GPSLens Steps">
        {GPS_VISIBLE_FEATURES.map((feat, idx) => (
          <button
            key={feat.id}
            type="button"
            className={`gps-step-pill ${activeId === feat.id ? 'active' : ''}`}
            onClick={() => handleSwitchLab(feat.id)}
          >
            <span>Step {idx + 1}:</span>
            <span>{feat.shortTitle}</span>
          </button>
        ))}
      </nav>

      <ActiveStepComponent level={level} />

      {activeDoc && (
        <div style={{ marginTop: '1.25rem' }}>
          <ModuleDocumentation documentation={activeDoc} defaultOpen={false} />
        </div>
      )}

      <StepFooter
        features={GPS_VISIBLE_FEATURES}
        currentId={activeId}
        onSelectFeature={(feat) => handleSwitchLab(feat.id)}
      />
    </div>
  );
}

export default GPSLensView;
