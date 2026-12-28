import React from 'react';
import { ArrowLeft, CheckCircle2, Sparkles } from 'lucide-react';
import ModuleDocumentation from '../shared/ui/ModuleDocumentation.jsx';
import StepFooter from '../shared/ui/StepFooter.jsx';
import { MathView } from '../shared/ui/MathView.jsx';
import { resolveIcon } from '../shared/ui/iconMap.js';
import { LOGO_VISIBLE_FEATURES } from './registry.js';
import { LOGO_DOCUMENTATION } from './documentation.js';
import './LogoLens.css';

export function LogoLabView({ labId = 'glyph-matrices', onSelectLab, onBackToOverview }) {
  const normalizedId = labId && labId !== 'logo-hub' ? labId : 'glyph-matrices';
  const activeLab =
    LOGO_VISIBLE_FEATURES.find((f) => f.id === normalizedId || f.labId === normalizedId || f.slug === normalizedId);

  if (activeLab) {
    const Icon = resolveIcon(activeLab.iconName, Sparkles);
    const documentation = LOGO_DOCUMENTATION[activeLab.id];

    return (
      <div className="logo-lens-shell">
        <div className="logo-placeholder-card">
          <div className="logo-eyebrow-row">
            <span className="badge-tag-mini">{activeLab.code}</span>
            <span className="badge-tag-mini">{activeLab.categoryLabel}</span>
            <Icon size={16} className="logo-accent-icon" />
          </div>

          <h1 className="logo-placeholder-title">{activeLab.title}</h1>
          <p className="logo-placeholder-summary">{activeLab.summary}</p>

          <div className="logo-placeholder-formula">
            <MathView math={activeLab.rawFormula || activeLab.formula} />
          </div>

          <div className="logo-concepts-grid">
            {activeLab.concepts.map((concept) => (
              <div key={concept} className="logo-concept-chip">
                <CheckCircle2 size={15} className="logo-accent-icon" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{concept}</span>
              </div>
            ))}
          </div>

          <div className="logo-phase-note">
            <Sparkles size={14} className="logo-accent-icon" />
            <span>Phase 0 scaffold active — interactive lab engine arrives in upcoming phases.</span>
          </div>
        </div>

        {documentation && (
          <div className="logo-docs-wrap">
            <ModuleDocumentation documentation={documentation} defaultOpen={false} />
          </div>
        )}

        <StepFooter
          features={LOGO_VISIBLE_FEATURES}
          currentId={activeLab.id}
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  return (
    <div className="logo-lens-shell">
      <div className="logo-placeholder-card">
        <div className="logo-eyebrow-row">
          <span className="badge-tag-mini">LogoLens • All Modules</span>
        </div>
        <h1 className="logo-placeholder-title">
          LogoLens — Mathematics of Typography, Visual Identity &amp; Topology
        </h1>
        <p className="logo-placeholder-summary">
          Progress from representing letters as coordinate matrices to transforming typography, crafting negative-space emblems, analyzing Betti numbers, and designing your own logo.
        </p>

        <div className="logo-roadmap-grid">
          {LOGO_VISIBLE_FEATURES.map((item) => {
            const Icon = resolveIcon(item.iconName, Sparkles);
            return (
              <button
                key={item.id}
                type="button"
                className="logo-roadmap-card"
                onClick={() => onSelectLab && onSelectLab(item.id)}
              >
                <div className="logo-roadmap-card-top">
                  <span className="badge-tag-mini">{item.code}</span>
                  <Icon size={16} className="logo-accent-icon" />
                </div>
                <h2 className="logo-roadmap-title">{item.shortTitle}</h2>
                <p className="logo-roadmap-desc">{item.summary}</p>
              </button>
            );
          })}
        </div>

        {onBackToOverview && (
          <div style={{ marginTop: '1.5rem' }}>
            <button
              type="button"
              className="step-footer-nav-btn"
              onClick={onBackToOverview}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <ArrowLeft size={15} />
              <span>Back to All Lenses</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
