import React from 'react';
import { Palette, Sparkles, ArrowLeft } from 'lucide-react';
import { ART_COMING_SOON } from './registry.js';
import { MathView } from '../shared/ui/MathView.jsx';
import { resolveIcon } from '../shared/ui/iconMap.js';

export function ArtLabView({ onBackToOverview }) {
  return (
    <div className="math-step-view" style={{ maxWidth: '1120px', margin: '0 auto', padding: '1.25rem 1rem' }}>
      <div className="step-header-box" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
          <span className="badge-tag-mini">ArtLens • Visual Art &amp; Geometry</span>
          <span className="badge-tag-mini">Upcoming Modules (Art 01+)</span>
        </div>
        <h1 className="step-heading" style={{ marginTop: '0.35rem' }}>
          ArtLens — Mathematics of Pattern, Color &amp; Symmetry
        </h1>
        <p className="step-description">
          ArtLens is ready for your upcoming creative linear algebra laboratories (<code>Art 01</code>,{' '}
          <code>Art 02</code>, ...). Add modules under <code>ArtLens/labs/</code> and register them in{' '}
          <code>ArtLens/registry.js</code>.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
          gap: '1rem'
        }}
      >
        {ART_COMING_SOON.map((item) => {
          const Icon = resolveIcon(item.iconName, Palette);
          return (
            <div
              key={item.id}
              className="glass-level-2"
              style={{
                padding: '1.25rem',
                borderRadius: '16px',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-card)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="badge-tag-mini">{item.code}</span>
                <Icon size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
              </div>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                {item.title}
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                {item.description}
              </p>
              <div
                style={{
                  marginTop: 'auto',
                  padding: '0.5rem 0.7rem',
                  borderRadius: '10px',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.82rem',
                  overflowX: 'auto'
                }}
              >
                <MathView formula={item.formula} />
              </div>
            </div>
          );
        })}
      </div>

      {onBackToOverview && (
        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center' }}>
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
  );
}
