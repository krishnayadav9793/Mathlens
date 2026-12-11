import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  VISIBLE_CATEGORIES,
  VISIBLE_FEATURES,
  TOTAL_VISIBLE_LABS,
  getVisibleFeaturesByLens,
  getVisibleCategoriesByLens
} from '../config/features';
import { VISIBLE_LENSES, ALL_LENS_TAB, isLensVisible } from '../config/lenses';

export default function CurriculumScreen({ onSelectStep, onSelectFeature, onOpenArtLens }) {
  const [selectedLens, setSelectedLens] = useState('all');

  const showMultipleLenses = VISIBLE_LENSES.length > 1;
  const activeCategories = getVisibleCategoriesByLens(selectedLens);
  const activeFeatures = getVisibleFeaturesByLens(selectedLens);

  const handleOpen = (feat) => {
    if (onSelectFeature) {
      onSelectFeature(feat);
    } else if (onSelectStep && feat.stepNumber) {
      onSelectStep(feat.stepNumber);
    }
  };

  return (
    <div className="curriculum-page-container">
      {/* Refined Editorial Masthead */}
      <header className="curriculum-masthead">
        <h1 className="curriculum-title">Learning Path</h1>
        <p className="curriculum-subtitle">
          {showMultipleLenses
            ? `A structured visual journey across ${VISIBLE_LENSES.map((l) => l.name).join(', ')} — transforming numbers into interactive linear algebra.`
            : 'A structured visual journey transforming numbers into grayscale pixels, RGB colors, geometric transformations, and ray optics.'}
        </p>

        {/* Lens Filter Strip */}
        {showMultipleLenses && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '0.5rem',
              flexWrap: 'wrap',
              marginTop: '1.1rem'
            }}
            role="tablist"
            aria-label="Filter Curriculum by Lens"
          >
            {[ALL_LENS_TAB, ...VISIBLE_LENSES].map((lens) => {
              const Icon = lens.icon;
              const isActive = selectedLens === lens.id;
              const count =
                lens.id === 'all'
                  ? TOTAL_VISIBLE_LABS
                  : VISIBLE_FEATURES.filter((f) => f.lens === lens.id).length;

              return (
                <button
                  key={lens.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`hero-tag-pill ${isActive ? 'active' : ''}`}
                  onClick={() => setSelectedLens(lens.id)}
                >
                  <Icon size={14} aria-hidden="true" />
                  <span>{lens.name}</span>
                  <span className="hero-pill-badge">
                    {lens.id === 'art' && count === 0 ? 'Soon' : count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Delicate Metric / Scope Strip */}
        <div className="curriculum-stats-strip">
          <div className="curriculum-stat-item">
            <span className="stat-number">{activeFeatures.length}</span>
            <span className="stat-label">Interactive Experiments</span>
          </div>
          <span className="curriculum-stat-divider" aria-hidden="true" />
          <div className="curriculum-stat-item">
            <span className="stat-number">{activeCategories.length}</span>
            <span className="stat-label">Thematic Chapters</span>
          </div>
          <span className="curriculum-stat-divider" aria-hidden="true" />
          <div className="curriculum-stat-item">
            <span className="stat-number">{showMultipleLenses ? VISIBLE_LENSES.length : 'Real-Time'}</span>
            <span className="stat-label">{showMultipleLenses ? 'MathLens Domains' : 'Matrix Computations'}</span>
          </div>
        </div>
      </header>

      {/* Chapters / Sections List */}
      <div className="curriculum-chapters-list">
        {activeCategories.map((cat, idx) => {
          const catFeatures = activeFeatures.filter((f) => f.category === cat.id);

          return (
            <section key={cat.id} className="curriculum-chapter-section">
              <div className="chapter-header-row">
                <div className="chapter-header-left">
                  <span className="chapter-index-pill">{String(idx + 1).padStart(2, '0')}</span>
                  <div className="chapter-header-info">
                    <div className="chapter-title-group">
                      <h2 className="chapter-headline">{cat.label}</h2>
                      <span className="chapter-count-pill">{catFeatures.length} Experiments</span>
                    </div>
                    <p className="chapter-desc">{cat.description}</p>
                  </div>
                </div>
              </div>

              <div className="chapter-steps-grid">
                {catFeatures.map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <motion.div
                      key={feat.id}
                      className="chapter-step-item"
                      whileHover={{ y: -3 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      onClick={() => handleOpen(feat)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleOpen(feat);
                        }
                      }}
                      aria-label={`Open experiment ${feat.code}: ${feat.title}`}
                    >
                      <div className="step-item-header">
                        <div className="step-item-tag">
                          <span className="step-icon-bubble">
                            <Icon size={14} />
                          </span>
                          <span className="step-code-text">{feat.code}</span>
                        </div>
                        <ArrowUpRight size={15} className="step-arrow-icon" />
                      </div>

                      <h3 className="step-item-title">{feat.title}</h3>
                      <p className="step-item-summary">{feat.summary}</p>

                      <div className="step-item-footer">
                        <code className="step-item-formula">{feat.formula}</code>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {isLensVisible('art') && (selectedLens === 'all' || selectedLens === 'art') && (
          <section className="curriculum-chapter-section">
            <div className="chapter-header-row">
              <div className="chapter-header-left">
                <span className="chapter-index-pill">Art</span>
                <div className="chapter-header-info">
                  <div className="chapter-title-group">
                    <h2 className="chapter-headline">ArtLens Roadmap (Art 03+)</h2>
                    <span className="chapter-count-pill">Upcoming</span>
                  </div>
                  <p className="chapter-desc">
                    Upcoming ArtLens modules (Art 03, Art 04, ...) exploring symmetry tessellations, color mixing spaces, and Fourier line art.
                  </p>
                </div>
              </div>
              {onOpenArtLens && (
                <button
                  type="button"
                  className="hero-tag-pill active"
                  onClick={onOpenArtLens}
                >
                  <span>Open Art 01</span>
                  <ArrowUpRight size={14} />
                </button>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
