import React, { useState } from 'react';
import Step1PositionVectors from './labs/Step1PositionVectors.jsx';
import Step2SignalTravelTime from './labs/Step2SignalTravelTime.jsx';
import Step3SingleSatellite from './labs/Step3SingleSatellite.jsx';
import Step4Trilateration from './labs/Step4Trilateration.jsx';
import Step6SatelliteGeometry from './labs/Step6SatelliteGeometry.jsx';
import Step7Positioning3D from './labs/Step7Positioning3D.jsx';
import Step8ClockBias from './labs/Step8ClockBias.jsx';
import Step9LeastSquares from './labs/Step9LeastSquares.jsx';
import Step9LinearLeastSquares from './labs/Step9LinearLeastSquares.jsx';
import ModuleDocumentation from '../shared/ui/ModuleDocumentation.jsx';
import StepFooter from '../shared/ui/StepFooter.jsx';
import { GPS_VISIBLE_FEATURES } from './registry.js';
import { GPS_DOCUMENTATION } from './documentation.js';
import './GPSLens.css';

const LAB_COMPONENTS = {
  'gps-position-vectors': Step1PositionVectors,
  'gps-signal-time': Step2SignalTravelTime,
  'gps-single-satellite': Step3SingleSatellite,
  'gps-trilateration': Step4Trilateration,
  'gps-geometry-stability': Step6SatelliteGeometry,
  'gps-3d-spheres': Step7Positioning3D,
  'gps-clock-bias': Step8ClockBias,
  'gps-least-squares': Step9LeastSquares,
  'gps-linear-least-squares': Step9LinearLeastSquares
};

export function GPSLensView({ labId = 'gps-position-vectors', level, onSelectLab }) {
  const [uncontrolledLabId, setUncontrolledLabId] = useState(labId);

  const currentLabId = onSelectLab ? labId : uncontrolledLabId;
  const activeId = LAB_COMPONENTS[currentLabId] ? currentLabId : 'gps-position-vectors';
  const ActiveStepComponent = LAB_COMPONENTS[activeId];
  const activeDoc = GPS_DOCUMENTATION[activeId];

  const handleSwitchLab = (nextId) => {
    if (onSelectLab) {
      onSelectLab(nextId);
    } else {
      setUncontrolledLabId(nextId);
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
            <span>{feat.stepLabel || `Step ${idx + 1}`}:</span>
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
