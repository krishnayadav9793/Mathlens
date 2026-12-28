import React, { useState, useEffect, useCallback } from 'react';
import Footer from './components/common/Footer';
import Navbar from './components/layout/Navbar';
import LevelSelectorModal from './components/common/LevelSelectorModal';
import FeatureSheet from './components/navigation/FeatureSheet';
import CommandPalette from './components/navigation/CommandPalette';
import MathBackground from './components/background/MathBackground';
import FetchSimulationLoader from './components/common/FetchSimulationLoader';

import HeroSection from './components/home/HeroSection';
import CurriculumScreen from './screens/CurriculumScreen';
import AboutScreen from './screens/AboutScreen';
import ContactScreen from './screens/ContactScreen';
import RightNavRail from './components/navigation/RightNavRail';
import BackButton from '../../shared/ui/BackButton';

import { MatrixLabView } from '../../MatrixLens/index.js';
import { SportLabView } from '../../SportLens/index.js';
import { ArtLabView } from '../../ArtLens/index.js';
import { GPSLensView } from '../../GPSLens/index.js';
import { LogoLabView } from '../../LogoLens/index.js';

import {
  getFeatureByStep,
  getFeatureBySelection,
  getAdjacentVisibleFeature,
  FEATURES,
  MAX_VISIBLE_STEP
} from './config/features';
import { isLensVisible } from './config/lenses';
import './index.css';
import './App.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: '2.5rem 1.5rem',
            maxWidth: '640px',
            margin: '3rem auto',
            textAlign: 'center',
            background: 'var(--bg-card, #ffffff)',
            border: '1px solid var(--border-color, #e5e7eb)',
            borderRadius: '14px',
            boxShadow: '0 8px 30px rgba(0,0,0,0.12)'
          }}
        >
          <h3 style={{ color: '#EF4444', marginBottom: '0.6rem', fontSize: '1.1rem', fontWeight: 700 }}>
            Something went wrong rendering this module
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary, #6b7280)', marginBottom: '1.25rem', lineHeight: 1.5 }}>
            {this.state.error?.message || 'An unexpected runtime error occurred.'}
          </p>
          <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                if (this.props.onNavigateHome) {
                  this.props.onNavigateHome();
                } else {
                  window.location.href = window.location.pathname;
                }
              }}
              style={{
                padding: '0.55rem 1.25rem',
                borderRadius: '8px',
                background: 'var(--accent-primary, #C59B67)',
                color: '#ffffff',
                border: 'none',
                fontWeight: 600,
                fontSize: '0.82rem',
                cursor: 'pointer'
              }}
            >
              Return to Home
            </button>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                if (this.props.onSelectStep) {
                  this.props.onSelectStep(1);
                }
              }}
              style={{
                padding: '0.55rem 1.25rem',
                borderRadius: '8px',
                background: 'var(--bg-secondary, #f3f4f6)',
                color: 'var(--text-primary, #111827)',
                border: '1px solid var(--border-color, #e5e7eb)',
                fontWeight: 600,
                fontSize: '0.82rem',
                cursor: 'pointer'
              }}
            >
              Go to Step 01
            </button>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              style={{
                padding: '0.55rem 1.25rem',
                borderRadius: '8px',
                background: 'transparent',
                color: 'var(--text-secondary, #6b7280)',
                border: '1px solid var(--border-color, #e5e7eb)',
                fontWeight: 600,
                fontSize: '0.82rem',
                cursor: 'pointer'
              }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function parseInitialSelection() {
  const params = new URLSearchParams(window.location.search);
  const lensParam = params.get('lens');
  const labParam = params.get('lab');
  const stepParam = params.get('step');

  if (lensParam === 'sports' && isLensVisible('sports')) {
    return {
      lens: 'sports',
      step: 1,
      lab: labParam === 'carrom' ? 'carrom' : labParam === 'tictac' ? 'tictac' : 'rubik'
    };
  }
  if (lensParam === 'art' && isLensVisible('art')) {
    return {
      lens: 'art',
      step: 1,
      lab: labParam || 'basic-shapes'
    };
  }
  if (lensParam === 'gps' && isLensVisible('gps')) {
    const validGpsLabs = [
      'gps-position-vectors',
      'gps-signal-time',
      'gps-single-satellite',
      'gps-trilateration',
      'gps-geometry-stability',
      'gps-3d-spheres',
      'gps-clock-bias',
      'gps-least-squares',
      'gps-linear-least-squares'
    ];
    return {
      lens: 'gps',
      step: 1,
      lab: validGpsLabs.includes(labParam) ? labParam : 'gps-position-vectors'
    };
  }
  if (lensParam === 'logo' && isLensVisible('logo')) {
    return {
      lens: 'logo',
      step: 1,
      lab: labParam || 'glyph-matrices'
    };
  }

  if (stepParam) {
    const parsed = parseInt(stepParam, 10);
    if (parsed === 25 && isLensVisible('sports')) return { lens: 'sports', step: 1, lab: 'carrom' };
    if (!isNaN(parsed) && parsed >= 1) {
      const isMatrixStep = FEATURES.some((f) => f.lens === 'matrix' && f.stepNumber === parsed);
      return {
        lens: 'matrix',
        step: isMatrixStep ? parsed : Math.min(MAX_VISIBLE_STEP, parsed),
        lab: null
      };
    }
  }

  const savedLens = localStorage.getItem('mathlens_lens');
  const savedLab = localStorage.getItem('mathlens_lab');
  if (savedLens === 'sports' && savedLab && isLensVisible('sports')) {
    return { lens: 'sports', step: 1, lab: savedLab };
  }
  if (savedLens === 'gps' && savedLab && isLensVisible('gps')) {
    return { lens: 'gps', step: 1, lab: savedLab };
  }
  if (savedLens === 'logo' && savedLab && isLensVisible('logo')) {
    return { lens: 'logo', step: 1, lab: savedLab };
  }

  const savedStep = localStorage.getItem('mathlens_step');
  const parsedSaved = savedStep ? parseInt(savedStep, 10) : 1;
  return {
    lens: 'matrix',
    step: !isNaN(parsedSaved) && parsedSaved >= 1 ? Math.min(MAX_VISIBLE_STEP, parsedSaved) : 1,
    lab: null
  };
}

function syncUrlForModule(selection, push = false) {
  const url = new URL(window.location.href);
  url.searchParams.delete('view');
  if (selection.lens === 'sports') {
    url.searchParams.set('lens', 'sports');
    url.searchParams.set('lab', selection.lab || 'rubik');
    url.searchParams.delete('step');
  } else if (selection.lens === 'art') {
    url.searchParams.set('lens', 'art');
    if (selection.lab && selection.lab !== 'art-hub') {
      url.searchParams.set('lab', selection.lab);
    } else {
      url.searchParams.delete('lab');
    }
    url.searchParams.delete('step');
  } else if (selection.lens === 'gps') {
    url.searchParams.set('lens', 'gps');
    url.searchParams.set('lab', selection.lab || 'gps-position-vectors');
    url.searchParams.delete('step');
  } else if (selection.lens === 'logo') {
    url.searchParams.set('lens', 'logo');
    if (selection.lab && selection.lab !== 'logo-hub') {
      url.searchParams.set('lab', selection.lab);
    } else {
      url.searchParams.delete('lab');
    }
    url.searchParams.delete('step');
  } else {
    url.searchParams.set('lens', 'matrix');
    url.searchParams.set('step', String(selection.step || 1));
    url.searchParams.delete('lab');
  }
  const nextUrl = url.toString();
  if (nextUrl !== window.location.href) {
    if (push) {
      window.history.pushState({}, '', nextUrl);
    } else {
      window.history.replaceState({}, '', nextUrl);
    }
  }
}

export default function App() {
  const [currentLevel, setCurrentLevel] = useState(() => {
    return (typeof window !== 'undefined' && localStorage.getItem('mathlens_level')) || 'basic';
  });

  const handleSelectLevel = useCallback((lvl) => {
    setCurrentLevel(lvl);
    localStorage.setItem('mathlens_level', lvl);
    window.dispatchEvent(new CustomEvent('mathlens_level_change', { detail: lvl }));
  }, []);

  useEffect(() => {
    const syncLevel = (e) => {
      const next = e?.detail;
      if (next === 'basic' || next === 'advanced') {
        setCurrentLevel((prev) => (prev === next ? prev : next));
      }
    };
    window.addEventListener('mathlens_level_change', syncLevel);
    return () => window.removeEventListener('mathlens_level_change', syncLevel);
  }, []);

  const [isLevelModalOpen, setIsLevelModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRightRailOpen, setIsRightRailOpen] = useState(false);

  const [currentView, setCurrentView] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view');
    if (viewParam && ['home', 'module', 'learn', 'about', 'contact'].includes(viewParam)) {
      return viewParam;
    }
    if (params.get('step') || params.get('lab') || params.get('lens')) {
      return 'module';
    }
    return 'home';
  });

  const [selection, setSelection] = useState(parseInitialSelection);
  const [homeLensFilter, setHomeLensFilter] = useState('all');

  const [navHistory, setNavHistory] = useState(() => [
    { view: currentView, selection }
  ]);

  const [theme, setTheme] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const themeParam = params.get('theme');
    if (themeParam === 'light' || themeParam === 'dark') return themeParam;
    return localStorage.getItem('mathlens_theme') || 'light';
  });

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('mathlens_theme', nextTheme);
  }, [theme]);

  const openSelection = useCallback((nextSelection) => {
    setSelection(nextSelection);
    setCurrentView('module');
    setNavHistory((prev) => [...prev, { view: 'module', selection: nextSelection }]);
    localStorage.setItem('mathlens_lens', nextSelection.lens);
    if (nextSelection.lens === 'matrix') {
      localStorage.setItem('mathlens_step', String(nextSelection.step || 1));
    } else if (nextSelection.lab) {
      localStorage.setItem('mathlens_lab', nextSelection.lab);
    }
    syncUrlForModule(nextSelection, true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectStep = useCallback(
    (step) => {
      const parsedStep = typeof step === 'number' ? step : parseInt(step, 10);
      if (parsedStep === 25 && isLensVisible('sports')) {
        openSelection({ lens: 'sports', step: 1, lab: 'carrom' });
        return;
      }
      const isMatrixStep = FEATURES.some((f) => f.lens === 'matrix' && f.stepNumber === parsedStep);
      const validStep = !isNaN(parsedStep)
        ? isMatrixStep
          ? parsedStep
          : Math.max(1, Math.min(MAX_VISIBLE_STEP, parsedStep))
        : 1;
      openSelection({ lens: 'matrix', step: validStep, lab: null });
    },
    [openSelection]
  );

  const handleSelectFeature = useCallback(
    (feat) => {
      if (!feat) return;
      if (typeof feat === 'number') {
        handleSelectStep(feat);
        return;
      }
      if (feat.lens === 'sports' && isLensVisible('sports')) {
        openSelection({ lens: 'sports', step: 1, lab: feat.labId || feat.id });
      } else if (feat.lens === 'art' && isLensVisible('art')) {
        openSelection({ lens: 'art', step: 1, lab: feat.labId || feat.id || 'art-hub' });
      } else if (feat.lens === 'gps' && isLensVisible('gps')) {
        openSelection({ lens: 'gps', step: 1, lab: feat.labId || feat.id || 'gps-position-vectors' });
      } else if (feat.lens === 'logo' && isLensVisible('logo')) {
        openSelection({ lens: 'logo', step: 1, lab: feat.labId || feat.id || 'glyph-matrices' });
      } else {
        handleSelectStep(feat.stepNumber || 1);
      }
    },
    [handleSelectStep, openSelection]
  );

  const handleSelectLens = useCallback(
    (lensId, labId = null) => {
      if (lensId === 'sports' && isLensVisible('sports')) {
        openSelection({ lens: 'sports', step: 1, lab: labId || 'rubik' });
      } else if (lensId === 'art' && isLensVisible('art')) {
        openSelection({ lens: 'art', step: 1, lab: labId || 'basic-shapes' });
      } else if (lensId === 'gps' && isLensVisible('gps')) {
        openSelection({ lens: 'gps', step: 1, lab: labId || 'gps-position-vectors' });
      } else if (lensId === 'logo' && isLensVisible('logo')) {
        openSelection({ lens: 'logo', step: 1, lab: labId || 'glyph-matrices' });
      } else {
        openSelection({ lens: 'matrix', step: Math.min(MAX_VISIBLE_STEP, selection.step || 1), lab: null });
      }
    },
    [openSelection, selection.step]
  );

  const handleSelectView = useCallback(
    (view) => {
      setCurrentView(view);
      setNavHistory((prev) => [...prev, { view, selection }]);
      const url = new URL(window.location.href);
      if (view === 'module') {
        syncUrlForModule(selection, true);
      } else {
        url.searchParams.set('view', view);
        url.searchParams.delete('step');
        url.searchParams.delete('lens');
        url.searchParams.delete('lab');
        const nextUrl = url.toString();
        if (nextUrl !== window.location.href) {
          window.history.pushState({}, '', nextUrl);
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [selection]
  );

  const handleBack = useCallback(() => {
    if (navHistory.length > 1) {
      const nextStack = [...navHistory];
      nextStack.pop();
      const prevEntry = nextStack[nextStack.length - 1];
      setNavHistory(nextStack);
      if (prevEntry.view === 'module') {
        const targetSel = prevEntry.selection || { lens: 'matrix', step: 1, lab: null };
        setSelection(targetSel);
        setCurrentView('module');
        syncUrlForModule(targetSel);
      } else {
        const targetView = prevEntry.view || 'home';
        setCurrentView(targetView);
        const url = new URL(window.location.href);
        url.searchParams.set('view', targetView);
        url.searchParams.delete('step');
        url.searchParams.delete('lens');
        url.searchParams.delete('lab');
        window.history.replaceState({}, '', url.toString());
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleSelectView('home');
    }
  }, [navHistory, handleSelectView]);

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const viewParam = params.get('view');
      if (viewParam && ['home', 'module', 'learn', 'about', 'contact'].includes(viewParam)) {
        setCurrentView(viewParam);
        if (viewParam === 'module') {
          setSelection(parseInitialSelection());
        }
      } else if (params.get('step') || params.get('lab') || params.get('lens')) {
        setCurrentView('module');
        setSelection(parseInitialSelection());
      } else {
        setCurrentView('home');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const updateRange = (input) => {
      if (!input || input.type !== 'range') return;
      const min = !isNaN(parseFloat(input.min)) ? parseFloat(input.min) : 0;
      const max = !isNaN(parseFloat(input.max)) ? parseFloat(input.max) : 100;
      const val = !isNaN(parseFloat(input.value)) ? parseFloat(input.value) : 0;
      const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
      input.style.setProperty('--slider-pct', `${pct}%`);
    };

    const handleInput = (e) => {
      if (e.target && e.target.type === 'range') {
        updateRange(e.target);
      }
    };

    document.addEventListener('input', handleInput, { passive: true });
    document.addEventListener('change', handleInput, { passive: true });

    const updateAllRanges = () => {
      document.querySelectorAll('input[type="range"]').forEach(updateRange);
    };
    updateAllRanges();

    const observer = new MutationObserver(() => {
      updateAllRanges();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.removeEventListener('input', handleInput);
      document.removeEventListener('change', handleInput);
      observer.disconnect();
    };
  }, []);

  const activeFeature = getFeatureBySelection(selection) || FEATURES[0];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.defaultPrevented) return;
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }

      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        toggleTheme();
        return;
      }

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setIsRightRailOpen((prev) => !prev);
        return;
      }

      if (currentView === 'module') {
        if (e.key === 'ArrowLeft') {
          const prevFeat = getAdjacentVisibleFeature(activeFeature, -1);
          if (prevFeat) {
            e.preventDefault();
            handleSelectFeature(prevFeat);
          }
        } else if (e.key === 'ArrowRight') {
          const nextFeat = getAdjacentVisibleFeature(activeFeature, 1);
          if (nextFeat) {
            e.preventDefault();
            handleSelectFeature(nextFeat);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentView, activeFeature, handleSelectFeature, toggleTheme]);

  const renderModuleStepContent = () => {
    if (selection.lens === 'sports') {
      return (
        <SportLabView
          labId={selection.lab || 'rubik'}
          level={currentLevel}
          onSelectLab={(labId) => handleSelectLens('sports', labId)}
        />
      );
    }
    if (selection.lens === 'art') {
      return (
        <ArtLabView
          labId={selection.lab || 'basic-shapes'}
          level={currentLevel}
          onSelectLab={(labId) => handleSelectLens('art', labId)}
          onBackToOverview={() => {
            setHomeLensFilter('art');
            handleSelectView('home');
          }}
        />
      );
    }
    if (selection.lens === 'gps') {
      return (
        <GPSLensView
          labId={selection.lab || 'gps-position-vectors'}
          level={currentLevel}
          onSelectLab={(labId) => handleSelectLens('gps', labId)}
        />
      );
    }
    if (selection.lens === 'logo') {
      return (
        <LogoLabView
          labId={selection.lab || 'glyph-matrices'}
          level={currentLevel}
          onSelectLab={(labId) => handleSelectLens('logo', labId)}
          onBackToOverview={() => {
            setHomeLensFilter('logo');
            handleSelectView('home');
          }}
        />
      );
    }
    return <MatrixLabView stepNumber={selection.step} onSelectStep={handleSelectStep} />;
  };

  const renderMainContent = () => {
    if (currentView === 'home') {
      return (
        <HeroSection
          activeLens={homeLensFilter}
          onChangeLens={setHomeLensFilter}
          onStartExploring={() => handleSelectStep(1)}
          onSelectStep={handleSelectStep}
          onSelectFeature={handleSelectFeature}
          onOpenArtLens={() => handleSelectLens('art')}
          onSelectView={handleSelectView}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        />
      );
    }
    if (currentView === 'learn') {
      return (
        <CurriculumScreen
          onSelectStep={handleSelectStep}
          onSelectFeature={handleSelectFeature}
          onOpenArtLens={() => handleSelectLens('art')}
        />
      );
    }
    if (currentView === 'about') {
      return <AboutScreen />;
    }
    if (currentView === 'contact') {
      return <ContactScreen />;
    }
    return renderModuleStepContent();
  };

  const resetKey = `${currentView}-${selection.lens}-${selection.step}-${selection.lab || ''}`;

  return (
    <div className="app-shell-root">
      <FetchSimulationLoader isOpen={isLoading} onComplete={() => setIsLoading(false)} />

      <MathBackground />

      <div className="app-main-viewport">
        <Navbar
          currentView={currentView}
          onSelectView={handleSelectView}
          currentStep={selection.step}
          activeFeature={activeFeature}
          onSelectStep={handleSelectStep}
          onSelectFeature={handleSelectFeature}
          currentLevel={currentLevel}
          onSelectLevel={handleSelectLevel}
          onOpenLevelModal={() => setIsLevelModalOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onToggleRightRail={() => setIsRightRailOpen((prev) => !prev)}
          isRightRailOpen={isRightRailOpen}
        />

        <main className="main-content-area" id="main-content">
          {currentView !== 'home' && (
            <BackButton
              onBack={handleBack}
              contextText={
                currentView === 'module'
                  ? `${activeFeature.lens === 'sports' ? 'GameLens' : activeFeature.lens === 'art' ? 'ArtLens' : activeFeature.lens === 'gps' ? 'GPSLens' : activeFeature.lens === 'logo' ? 'LogoLens' : 'ImageLens'} • ${activeFeature.code}: ${activeFeature.title}`
                  : currentView === 'learn'
                    ? 'Curriculum & Lenses'
                    : currentView === 'contact'
                      ? 'Contact Us & Direct Email Dispatch'
                      : 'About Platform Architecture'
              }
            />
          )}

          <ErrorBoundary
            key={resetKey}
            resetKey={resetKey}
            onNavigateHome={() => handleSelectView('home')}
            onSelectStep={handleSelectStep}
          >
            {renderMainContent()}
          </ErrorBoundary>
        </main>

        <Footer onSelectStep={handleSelectStep} onSelectView={handleSelectView} />
      </div>

      <RightNavRail
        isOpen={isRightRailOpen}
        onToggle={() => setIsRightRailOpen((prev) => !prev)}
        onClose={() => setIsRightRailOpen(false)}
        currentStep={selection.step}
        activeFeature={activeFeature}
        onSelectStep={handleSelectStep}
        onSelectFeature={handleSelectFeature}
        onOpenArtLens={() => handleSelectLens('art')}
        currentView={currentView}
        onSelectView={handleSelectView}
      />

      <FeatureSheet
        isOpen={isMobileSheetOpen}
        onClose={() => setIsMobileSheetOpen(false)}
        currentStep={selection.step}
        activeFeature={activeFeature}
        onSelectStep={handleSelectStep}
        onSelectFeature={handleSelectFeature}
        onSelectView={handleSelectView}
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectFeature={handleSelectFeature}
      />

      <LevelSelectorModal
        isOpen={isLevelModalOpen}
        currentLevel={currentLevel}
        onSelectLevel={handleSelectLevel}
        onClose={() => setIsLevelModalOpen(false)}
      />
    </div>
  );
}
