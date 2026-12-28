import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  RefreshCw,
  HelpCircle,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { createSolvedCube, applyCubeMoves, getAffectedStickerKeys } from '../../RubikLens/utils/rubikCube.js';
import {
  Rubik3DCubeView,
  RubikUnfoldedNetView,
  RubikSixMatricesView
} from '../../RubikLens/components/RubikCubeViews.jsx';
import { CUBE_PATTERNS } from '../utils/patternEngine.js';

export default function Module3Step1Patterns({ isAdvanced }) {
  const [patternId, setPatternId] = useState(CUBE_PATTERNS[0].id);
  const [stepIdx, setStepIdx] = useState(CUBE_PATTERNS[0].moves.length);
  const [isPlaying, setIsPlaying] = useState(false);
  const [openPrompt, setOpenPrompt] = useState(null);

  const activePattern = useMemo(
    () => CUBE_PATTERNS.find((p) => p.id === patternId) || CUBE_PATTERNS[0],
    [patternId]
  );

  useEffect(() => {
    if (!isPlaying) return undefined;
    if (stepIdx >= activePattern.moves.length) {
      return undefined;
    }
    const id = setTimeout(() => {
      setStepIdx((prev) => {
        const next = prev + 1;
        if (next >= activePattern.moves.length) {
          setIsPlaying(false);
        }
        return next;
      });
    }, 360);
    return () => clearTimeout(id);
  }, [isPlaying, stepIdx, activePattern.moves.length]);

  const appliedMoves = useMemo(
    () => activePattern.moves.slice(0, stepIdx),
    [activePattern, stepIdx]
  );

  const cube = useMemo(() => applyCubeMoves(createSolvedCube(), appliedMoves), [appliedMoves]);
  const lastMove = appliedMoves.length > 0 ? appliedMoves[appliedMoves.length - 1] : null;
  const changedKeys = useMemo(
    () => (lastMove ? getAffectedStickerKeys(lastMove[0]) : new Set()),
    [lastMove]
  );

  const handleSelectPattern = (id) => {
    const next = CUBE_PATTERNS.find((p) => p.id === id) || CUBE_PATTERNS[0];
    setIsPlaying(false);
    setPatternId(next.id);
    setStepIdx(next.moves.length);
  };

  const handleReplay = () => {
    setStepIdx(0);
    setIsPlaying(true);
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (stepIdx >= activePattern.moves.length) {
        setStepIdx(0);
      }
      setIsPlaying(true);
    }
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setStepIdx((prev) => Math.min(activePattern.moves.length, prev + 1));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIdx(0);
  };

  const prompts = [
    {
      id: 'p1',
      q: 'How can a sequence of simple rotations generate such complex patterns?',
      a: 'Each quarter-turn is a simple deterministic permutation of 21 stickers. Composing even 8–12 turns redistributes opposite and adjacent facelets globally while keeping cube symmetry intact.'
    },
    {
      id: 'p2',
      q: 'What mathematical characteristics do these patterns share?',
      a: isAdvanced
        ? 'They occupy low-order or highly symmetric elements of the Rubik’s group, preserving color balance (exactly 9 stickers per color) and repeating visual motifs across all 6 faces.'
        : 'Every pattern keeps exactly 9 stickers of each color and repeats balanced shapes (dots, stripes, alternating squares) across multiple faces.'
    }
  ];

  return (
    <div className="rubik-step-stack">
      {/* Pattern Selector & Playback Bar */}
      <div className="rubik-card">
        <div className="rubik-card-head">
          <div>
            <h3 className="rubik-card-title">{activePattern.name} Pattern</h3>
            <p className="rubik-card-sub">
              {activePattern.subtitle} — Sequence: <code>{activePattern.notation}</code>
            </p>
          </div>
          <div className="rubik-action-cluster">
            <span className="rubik-feedback-badge">
              Move {stepIdx} / {activePattern.moves.length}
            </span>
            <button type="button" className="rubik-btn-primary" onClick={handlePlayPause}>
              {isPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={handleStepForward}
              disabled={stepIdx >= activePattern.moves.length}
            >
              <SkipForward size={14} aria-hidden="true" />
              <span>Step</span>
            </button>
            <button type="button" className="rubik-btn-secondary" onClick={handleReplay}>
              <RefreshCw size={14} aria-hidden="true" />
              <span>Replay</span>
            </button>
            <button type="button" className="rubik-btn-secondary" onClick={handleReset}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="rubik-orbit-filter-row" role="tablist" aria-label="Choose cube pattern">
          {CUBE_PATTERNS.map((pat) => (
            <button
              key={pat.id}
              type="button"
              role="tab"
              aria-selected={patternId === pat.id}
              onClick={() => handleSelectPattern(pat.id)}
              className={`rubik-orbit-btn ${patternId === pat.id ? 'active' : ''}`}
            >
              {pat.name}
            </button>
          ))}
        </div>

        {/* Move History Strip */}
        <div className="rubik-history-panel">
          <div className="rubik-history-row">
            <span className="rubik-toolbar-label">Move Sequence:</span>
            <div className="rubik-history-pills">
              {activePattern.moves.map((m, idx) => (
                <React.Fragment key={`${m}-${idx}`}>
                  {idx > 0 && <ArrowRight size={11} className="rubik-history-arrow" aria-hidden="true" />}
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx(idx + 1);
                    }}
                    className={`rn-move-step-pill ${idx < stepIdx ? 'done' : ''} ${idx === stepIdx - 1 ? 'current' : ''}`}
                    aria-label={`Jump to move ${idx + 1}: ${m}`}
                  >
                    {m}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>
          <p className="rubik-card-sub">
            {activePattern.characteristics} <em>{activePattern.symmetryNote}</em>
          </p>
        </div>
      </div>

      {/* Synchronized 3D Cube + Unfolded Net */}
      <div className="rubik-sync-layout mode-all">
        <section className="rubik-card rubik-viz-card">
          <Rubik3DCubeView
            cube={cube}
            highlightKeys={stepIdx > 0 && stepIdx < activePattern.moves.length ? changedKeys : new Set()}
            title={`${activePattern.name} (3D)`}
            subtitle={lastMove ? `Last move: ${lastMove}` : 'Solved starting state'}
          />
        </section>

        <section className="rubik-card rubik-viz-card">
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">Unfolded Cube Net</h3>
              <p className="rubik-card-sub">Updated live with every move in the pattern sequence.</p>
            </div>
          </div>
          <RubikUnfoldedNetView
            cube={cube}
            highlightKeys={stepIdx > 0 && stepIdx < activePattern.moves.length ? changedKeys : new Set()}
          />
        </section>
      </div>

      {/* Synchronized Six Matrices */}
      <section className="rubik-card">
        <h3 className="rubik-card-title">Six Synchronized 3×3 Face Matrices</h3>
        <RubikSixMatricesView cube={cube} compact />
      </section>

      {/* Exploration Prompts */}
      <section className="rubik-card">
        <div className="rubik-card-head compact">
          <h3 className="rubik-card-title">
            <HelpCircle size={16} aria-hidden="true" />
            <span>Questions to Explore</span>
          </h3>
        </div>
        <div className="rubik-prompts-grid">
          {prompts.map((p) => {
            const isOpen = openPrompt === p.id;
            return (
              <div key={p.id} className={`rubik-prompt-card ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="rubik-prompt-trigger"
                  onClick={() => setOpenPrompt(isOpen ? null : p.id)}
                  aria-expanded={isOpen}
                >
                  <span>{p.q}</span>
                  <span className="rubik-prompt-toggle-tag">{isOpen ? 'Hide' : 'Reflect'}</span>
                </button>
                {isOpen && (
                  <div className="rubik-prompt-answer">
                    <CheckCircle2 size={14} className="rubik-eq-icon" aria-hidden="true" />
                    <span>{p.a}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
