import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Palette
} from 'lucide-react';
import {
  VISIBLE_FEATURES,
  VISIBLE_CATEGORIES,
  TOTAL_VISIBLE_LABS,
  getVisibleFeaturesByLens,
  getVisibleCategoriesByLens
} from '../../config/features';
import { VISIBLE_LENSES, ALL_LENS_TAB } from '../../config/lenses';
import { ART_COMING_SOON } from '../../../../ArtLens/registry.js';
import { resolveIcon } from '../../../../shared/ui/iconMap.js';

export default function HeroSection({
  activeLens = 'all',
  onChangeLens,
  onStartExploring,
  onSelectStep,
  onSelectFeature,
  onOpenArtLens,
  onSelectView,
  onOpenCommandPalette
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const scrollContainerRef = useRef(null);
  const categoryRefs = useRef({});
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const lensFeatures = useMemo(() => getVisibleFeaturesByLens(activeLens), [activeLens]);
  const lensCategories = useMemo(() => getVisibleCategoriesByLens(activeLens), [activeLens]);

  const handleSelectLab = useCallback(
    (feat) => {
      if (onSelectFeature) {
        onSelectFeature(feat);
      } else if (onSelectStep && feat.stepNumber) {
        onSelectStep(feat.stepNumber);
      }
    },
    [onSelectFeature, onSelectStep]
  );

  const handleLensSwitch = (lensId) => {
    setSelectedCategory('all');
    if (onChangeLens) {
      onChangeLens(lensId);
    }
  };

  const checkScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const handleScrollBy = (offset) => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [checkScroll, lensCategories.length]);

  useEffect(() => {
    const el = categoryRefs.current[selectedCategory];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
    const timer = setTimeout(checkScroll, 100);
    return () => clearTimeout(timer);
  }, [selectedCategory, checkScroll]);

  const filteredFeatures = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return lensFeatures.filter((feat) => {
      if (selectedCategory !== 'all' && feat.category !== selectedCategory) {
        return false;
      }

      if (!query) return true;

      const titleMatch = feat.title.toLowerCase().includes(query);
      const summaryMatch = feat.summary.toLowerCase().includes(query);
      const codeMatch = feat.code.toLowerCase().includes(query);
      const formulaMatch = feat.formula.toLowerCase().includes(query);
      const categoryMatch = feat.categoryLabel?.toLowerCase().includes(query);
      const lensMatch = feat.lens?.toLowerCase().includes(query);
      const keywordMatch = feat.keywords?.some((k) => k.toLowerCase().includes(query));

      return titleMatch || summaryMatch || codeMatch || formulaMatch || categoryMatch || lensMatch || keywordMatch;
    });
  }, [lensFeatures, searchQuery, selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (filteredFeatures.length > 0) {
      handleSelectLab(filteredFeatures[0]);
    } else if (activeLens === 'art' && onOpenArtLens) {
      onOpenArtLens();
    } else {
      onStartExploring && onStartExploring();
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

  const categoryChips = useMemo(
    () => [
      { id: 'all', label: 'All', count: lensFeatures.length },
      ...lensCategories.map((cat) => ({
        id: cat.id,
        label: cat.shortLabel || cat.label,
        count: lensFeatures.filter((f) => f.category === cat.id).length
      }))
    ],
    [lensFeatures, lensCategories]
  );

  const lensTabs = useMemo(() => {
    return [
      { ...ALL_LENS_TAB, count: TOTAL_VISIBLE_LABS },
      ...VISIBLE_LENSES.map((lens) => ({
        ...lens,
        count: VISIBLE_FEATURES.filter((f) => f.lens === lens.id).length
      }))
    ];
  }, []);

  const showMultipleLenses = VISIBLE_LENSES.length > 1;

  return (
    <div className="hero-page-wrapper">
      {/* 1. Masthead Section */}
      <section className="hero-masthead-section">
        <motion.div
          className="hero-masthead-inner"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="hero-eyebrow">
            <span>INTERACTIVE MATHEMATICS &amp; LINEAR ALGEBRA LAB</span>
          </div>

          <h1 className="hero-headline">
            See the <span className="hero-headline-accent">mathematics</span> you can actually understand.
          </h1>

          <p className="hero-subheading">
            {showMultipleLenses
              ? `Bridge the gap between abstract matrix equations and tangible digital visuals through ${TOTAL_VISIBLE_LABS} real-time laboratories across ${VISIBLE_LENSES.map((l) => l.name).join(', ')}.`
              : `Bridge the gap between abstract matrix equations and tangible digital visuals through ${TOTAL_VISIBLE_LABS} real-time laboratories.`}
          </p>
        </motion.div>
      </section>

      {/* 2. All Experiments Section: Lens Switcher -> Search -> Category Tabs -> Compact Grid */}
      <section className="hero-modules-directory" id="all-experiments">
        <div className="all-experiments-container">
          {/* Lens Switcher Bar */}
          {showMultipleLenses && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '0.5rem',
                flexWrap: 'wrap',
                marginBottom: '1rem'
              }}
              role="tablist"
              aria-label="Select MathLens Section"
            >
              {lensTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeLens === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`hero-tag-pill ${isActive ? 'active' : ''}`}
                    onClick={() => handleLensSwitch(tab.id)}
                  >
                    <Icon size={14} aria-hidden="true" />
                    <span>{tab.name}</span>
                    <span className="hero-pill-badge">
                      {tab.id === 'art' && tab.count === 0 ? 'Soon' : tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 1. Search Bar */}
          <div className="hero-search-capsule-wrapper">
            <form className="hero-search-capsule" onSubmit={handleSearchSubmit}>
              <div className="search-capsule-left">
                <Search size={18} className="search-capsule-icon" aria-hidden="true" />
                <input
                  id="hero-search-input"
                  type="text"
                  className="search-capsule-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    showMultipleLenses
                      ? 'Search experiments by name, lens, operation, or concept...'
                      : 'Search experiments by name, operation, or concept...'
                  }
                  aria-label="Search experiments by name, operation, or concept"
                  autoComplete="off"
                  spellCheck="false"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick={handleClearSearch}
                    title="Clear search query"
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="search-capsule-action-btn"
                title={
                  filteredFeatures.length > 0
                    ? `Open ${filteredFeatures[0].title}`
                    : 'Explore First Module'
                }
              >
                <span>Explore Lab</span>
                <ArrowRight size={14} />
              </button>
            </form>
          </div>

          {/* 2. Responsive Category Filter Tabs */}
          {lensCategories.length > 0 && (
            <div className="hero-category-slider-wrapper">
              <button
                type="button"
                className={`category-slider-arrow left ${canScrollLeft ? 'active' : 'disabled'}`}
                onClick={() => handleScrollBy(-200)}
                aria-label="Scroll categories left"
                title="Previous categories"
                disabled={!canScrollLeft}
              >
                <ChevronLeft size={16} />
              </button>

              <div
                ref={scrollContainerRef}
                className="hero-category-slider-track"
                role="tablist"
                aria-label="Experiment Category Filters"
                onScroll={checkScroll}
              >
                {categoryChips.map((chip) => {
                  const isActive = selectedCategory === chip.id;
                  return (
                    <button
                      key={chip.id}
                      ref={(el) => (categoryRefs.current[chip.id] = el)}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`hero-tag-pill ${isActive ? 'active' : ''}`}
                      onClick={() => setSelectedCategory(chip.id)}
                    >
                      <span>{chip.label}</span>
                      <span className="hero-pill-badge">{chip.count}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className={`category-slider-arrow right ${canScrollRight ? 'active' : 'disabled'}`}
                onClick={() => handleScrollBy(200)}
                aria-label="Scroll categories right"
                title="Next categories"
                disabled={!canScrollRight}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}

          {/* 3. Compact Grid or ArtLens Roadmap Preview */}
          {activeLens === 'art' && filteredFeatures.length === 0 && !searchQuery ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="directory-cards-grid">
                {ART_COMING_SOON.map((item) => {
                  const Icon = resolveIcon(item.iconName, Palette);
                  return (
                    <motion.button
                      key={item.id}
                      className="directory-item-card"
                      onClick={() => onOpenArtLens && onOpenArtLens()}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.99 }}
                      type="button"
                      aria-label={`${item.title} (${item.code} - Coming Soon)`}
                    >
                      <div className="dir-item-left">
                        <span className="dir-item-num">{item.code}</span>
                        <span className="dir-item-title">{item.title} (Coming Soon)</span>
                      </div>
                      <div className="dir-item-arrow-wrap">
                        <Icon size={13} className="dir-item-arrow" />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ) : filteredFeatures.length > 0 ? (
            <div className="directory-cards-grid">
              {filteredFeatures.map((feat) => (
                <motion.button
                  key={feat.id}
                  className="directory-item-card"
                  onClick={() => handleSelectLab(feat)}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  type="button"
                  tabIndex={0}
                  aria-label={`${feat.title} (${feat.code})`}
                >
                  <div className="dir-item-left">
                    <span className="dir-item-num">{feat.code}</span>
                    <span className="dir-item-title">{feat.title}</span>
                  </div>
                  <div className="dir-item-arrow-wrap">
                    <ArrowUpRight size={13} className="dir-item-arrow" />
                  </div>
                </motion.button>
              ))}
            </div>
          ) : (
            <div className="experiments-empty-state">
              <div className="empty-state-icon">
                <Search size={26} />
              </div>
              <h4 className="empty-state-title">No experiments matched your search</h4>
              <p className="empty-state-desc">
                No results found for &ldquo;<strong>{searchQuery}</strong>&rdquo;
                {selectedCategory !== 'all' ? ` in category "${selectedCategory}"` : ''}.
              </p>
              <button
                type="button"
                className="empty-state-clear-btn"
                onClick={handleClearSearch}
              >
                Clear filters and view all {TOTAL_VISIBLE_LABS} experiments
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 3. Segregated Lenses or Core Curriculum Foundations */}
      <section className="hero-curriculum-overview">
        {showMultipleLenses ? (
          <>
            <div className="section-header-block">
              <span className="section-pre-tag">MathLens Ecosystem</span>
              <h2 className="section-headline">Visual Linear Algebra Across Lenses</h2>
              <p className="section-description">
                Explore interactive laboratories tailored for matrices, geometry, and visual mathematics.
              </p>
            </div>

            <div className="hero-pathways-grid">
              {VISIBLE_LENSES.map((lens, idx) => {
                const lensItems = VISIBLE_FEATURES.filter((f) => f.lens === lens.id);
                const LensIcon = lens.icon;

                return (
                  <motion.div
                    key={lens.id}
                    className="pathway-card"
                    whileHover={{ y: -3 }}
                    onClick={() => {
                      if (lensItems.length > 0) {
                        handleSelectLab(lensItems[0]);
                      } else if (lens.id === 'art' && onOpenArtLens) {
                        onOpenArtLens();
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (lensItems.length > 0) {
                          handleSelectLab(lensItems[0]);
                        } else if (lens.id === 'art' && onOpenArtLens) {
                          onOpenArtLens();
                        }
                      }
                    }}
                  >
                    <div className="pathway-card-top">
                      <div className="pathway-icon-box">
                        <LensIcon size={18} />
                      </div>
                      <span className="pathway-step-count">Lens 0{idx + 1}</span>
                    </div>

                    <h3 className="pathway-title">{lens.name}</h3>
                    <p className="pathway-desc">{lens.description}</p>

                    <div className="pathway-footer">
                      <span>{lensItems.length > 0 ? `${lensItems.length} Modules` : 'Coming Soon'}</span>
                      <ArrowRight size={14} className="pathway-arrow" />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="section-header-block">
              <span className="section-pre-tag">Core Curriculum</span>
              <h2 className="section-headline">Four Foundations of Visual Linear Algebra</h2>
              <p className="section-description">
                Structured learning tracks engineered to build intuitive and rigorous understanding of digital matrices.
              </p>
            </div>

            <div className="hero-pathways-grid">
              {VISIBLE_CATEGORIES.map((cat, idx) => {
                const catFeatures = VISIBLE_FEATURES.filter((f) => f.category === cat.id);
                const CatIcon = cat.icon;
                const firstStep = catFeatures[0]?.stepNumber || 1;

                return (
                  <motion.div
                    key={cat.id}
                    className="pathway-card"
                    whileHover={{ y: -3 }}
                    onClick={() => onSelectStep(firstStep)}
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectStep(firstStep);
                      }
                    }}
                  >
                    <div className="pathway-card-top">
                      <div className="pathway-icon-box">
                        <CatIcon size={18} />
                      </div>
                      <span className="pathway-step-count">Track 0{idx + 1}</span>
                    </div>

                    <h3 className="pathway-title">{cat.label}</h3>
                    <p className="pathway-desc">{cat.description}</p>

                    <div className="pathway-footer">
                      <span>{catFeatures.length} Modules</span>
                      <ArrowRight size={14} className="pathway-arrow" />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
