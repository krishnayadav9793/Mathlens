import React, { useState } from 'react';
import LogoModule3View from './logo/LogoModule3View.jsx';
import LogoModule4NumbersView from './logo/LogoModule4NumbersView.jsx';
import LogoModule5678View from './logo/LogoModule5678View.jsx';

const STUDIO_MODULES = [
  { id: 3, pill: 'M3 · Monograms & Shadows' },
  { id: 4, pill: 'M4 · Numbers & F1' },
  { id: 5, pill: 'M5 · Symbol Logos' },
  { id: 6, pill: 'M6 · Negative Space' },
  { id: 7, pill: 'M7 · Olympic Decode' },
  { id: 8, pill: 'M8 · Custom Studio' }
];

export default function Module12LogoStudio() {
  const [activeModule, setActiveModule] = useState(3);
  const [showGrid, setShowGrid] = useState(true);

  return (
    <div className="art-lab-root">
      <div className="art-header-box">
        <div className="art-header-top">
          <div>
            <span className="art-badge">Art 12 · LOGO Lens Studio</span>
            <h1 className="art-header-title">LOGO Lens II — Monograms, Numbers, Symbols & Emblem Studio</h1>
            <p className="art-header-desc">
              Design multi-copy logos using translations <code>t1ᵀ</code>, rotational repetition, drop/perspective/3D
              shadows, Chanel-inspired & tilted-E monograms, numeric matrices (0–9, <code>6↔9</code>,{' '}
              <code>8→∞</code>, <code>2↔5</code>, <code>F1</code>), negative-space subtraction, Olympic ring
              concatenation, and a 3-panel custom logo studio.
            </p>
          </div>
          <button
            type="button"
            className={`art-btn ${showGrid ? 'primary' : ''}`}
            onClick={() => setShowGrid((g) => !g)}
          >
            {showGrid ? 'Grid: ON' : 'Grid: OFF'}
          </button>
        </div>

        <div className="art2-step-nav-controls" style={{ marginTop: '14px' }}>
          <div className="art-shape-tabs" role="tablist" aria-label="LOGO Lens II Modules" style={{ flexWrap: 'wrap' }}>
            {STUDIO_MODULES.map((mod) => (
              <button
                key={mod.id}
                type="button"
                role="tab"
                aria-selected={activeModule === mod.id}
                className={`art-shape-pill ${activeModule === mod.id ? 'active' : ''}`}
                onClick={() => setActiveModule(mod.id)}
              >
                {mod.pill}
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeModule === 3 && <LogoModule3View showGrid={showGrid} />}
      {activeModule === 4 && <LogoModule4NumbersView showGrid={showGrid} />}
      {activeModule >= 5 && <LogoModule5678View activeModule={activeModule} showGrid={showGrid} />}
    </div>
  );
}
