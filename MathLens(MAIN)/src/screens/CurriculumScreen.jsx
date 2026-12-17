import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  VISIBLE_FEATURES,
  TOTAL_VISIBLE_LABS,
  getVisibleFeaturesByLens,
  getVisibleCategoriesByLens
} from '../config/features';
import { VISIBLE_LENSES, ALL_LENS_TAB } from '../config/lenses';

export default function CurriculumScreen({ onSelectStep, onSelectFeature }) {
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
            className="curriculum-lens-filter"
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

      {/* Unified Experiment Cards Grid */}
      <div className="chapter-steps-grid curriculum-unified-grid">
        {activeFeatures.map((feat) => {
          const Icon = feat.icon;
          return (
            <motion.div
              key={feat.id}
              className="chapter-step-item"
              whileHover={{ y: -2 }}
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
                  {feat.categoryLabel && (
                    <span className="step-category-pill" title={feat.categoryLabel}>
                      {feat.categoryLabel}
                    </span>
                  )}
                </div>
                <span className="step-item-arrow-wrap" aria-hidden="true">
                  <ArrowUpRight size={15} className="step-arrow-icon" />
                </span>
              </div>

              <div className="step-item-body">
                <h3 className="step-item-title">{feat.title}</h3>
                <p className="step-item-summary">{feat.summary}</p>
              </div>

              <div className="step-item-footer">
                <code className="step-item-formula">{feat.formula}</code>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
