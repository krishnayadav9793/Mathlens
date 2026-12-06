import React, { useState, useMemo } from 'react';
import {
  RotateCw,
  RotateCcw,
  Undo2,
  Eye,
  HelpCircle,
  CheckCircle2,
  Info
} from 'lucide-react';
import {
  COLOR_MAP,
  FACE_META,
  OPPOSITE_FACE,
  ADJACENT_FACES,
  createSolvedCube,
  applyTurnByQuarterCount,
  isCubeSolved,
  getAffectedStickerKeys,
  analyzeTurnFaceImpact
} from '../utils/rubikCube';
import {
  Rubik3DCubeView,
  RubikUnfoldedNetView,
  RubikSixMatricesView
} from './RubikCubeViews';

const FACE_LIST = ['F', 'U', 'R', 'L', 'B', 'D'];
const ANGLE_OPTIONS = [
  { quarters: 1, deg: 90, label: '90° (1×)' },
  { quarters: 2, deg: 180, label: '180° (2×)' },
  { quarters: 3, deg: 270, label: '270° (3×)' },
  { quarters: 4, deg: 360, label: '360° (4×)' }
];

export default function RubikStep5Interconnected({ isAdvanced }) {
  const [cube, setCube] = useState(() => createSolvedCube());
  const [selectedFace, setSelectedFace] = useState('F');
  const [selectedQuarters, setSelectedQuarters] = useState(1);
  const [direction, setDirection] = useState('cw'); // 'cw' | 'ccw'
  const [showPreTurnHighlight, setShowPreTurnHighlight] = useState(true);
  const [history, setHistory] = useState([]); // Array of { cubeBefore, face, quarters, direction }
  const [revealedPrompts, setRevealedPrompts] = useState({});

  const lastEntry = history.length > 0 ? history[history.length - 1] : null;
  const solved = useMemo(() => isCubeSolved(cube), [cube]);

  // Pre-turn preview keys for the currently selected face + its 4 adjoining strips
  const previewKeys = useMemo(
    () => (showPreTurnHighlight ? getAffectedStickerKeys(selectedFace) : new Set()),
    [selectedFace, showPreTurnHighlight]
  );

  // Post-turn changed keys from the most recent turn
  const lastChangedKeys = useMemo(
    () => (lastEntry ? getAffectedStickerKeys(lastEntry.face) : new Set()),
    [lastEntry]
  );

  const impactSummary = useMemo(() => {
    if (!lastEntry) return null;
    return analyzeTurnFaceImpact(lastEntry.cubeBefore, cube, lastEntry.face);
  }, [lastEntry, cube]);

  const handleApplyTurn = (overrideDir = direction, overrideQuarters = selectedQuarters) => {
    const nextCube = applyTurnByQuarterCount(cube, selectedFace, overrideQuarters, overrideDir);
    setHistory((prev) => [
      ...prev,
      { cubeBefore: cube, face: selectedFace, quarters: overrideQuarters, direction: overrideDir }
    ]);
    setCube(nextCube);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prevEntry = history[history.length - 1];
    setCube(prevEntry.cubeBefore);
    setHistory((prev) => prev.slice(0, -1));
  };

  const handleReset = () => {
    setCube(createSolvedCube());
    setHistory([]);
  };

  const togglePrompt = (id) => {
    setRevealedPrompts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeMeta = FACE_META[selectedFace];
  const oppositeMeta = FACE_META[OPPOSITE_FACE[selectedFace]];
  const neighborNames = ADJACENT_FACES[selectedFace].map((k) => `${k} (${FACE_META[k].colorName})`).join(', ');

  const reflectionPrompts = [
    {
      id: 'q1',
      question: '1. How many faces change in one turn?',
      answer: `5 faces change: the turned face (${selectedFace}) rotates completely, and the 4 neighboring faces (${ADJACENT_FACES[selectedFace].join(', ')}) each update one 3-sticker edge strip.`
    },
    {
      id: 'q2',
      question: '2. Does the opposite face change?',
      answer: `No! When ${activeMeta.name} (${selectedFace}) turns, the opposite face ${oppositeMeta.name} (${oppositeMeta.key}) remains completely unchanged.`
    },
    {
      id: 'q3',
      question: '3. Do neighboring faces rotate fully or only change along one edge?',
      answer: 'Neighboring faces only change along the single 3-sticker edge strip touching the turned face — their remaining 6 stickers stay fixed.'
    },
    {
      id: 'q4',
      question: '4. How many quarter-turns return the entire cube to its starting state?',
      answer: '4 quarter-turns (360°) of the same face restore both that face and all four neighboring edge strips to the starting configuration.'
    }
  ];

  return (
    <div className="rubik-step-stack">
      {/* 1. Face Selector, Angle & Direction Controls */}
      <div className="rubik-card">
        <div className="rubik-card-head">
          <div>
            <h3 className="rubik-card-title">Select Face, Angle &amp; Direction</h3>
            <p className="rubik-card-sub">
              <strong>Orientation Rule:</strong> Clockwise and counterclockwise are judged while looking directly at the selected face.
            </p>
          </div>
          <div className="rubik-action-cluster">
            <span className={`rubik-status-pill ${solved ? 'solved' : 'scrambled'}`}>
              {solved ? 'Solved State' : `${history.length} ${history.length === 1 ? 'Turn' : 'Turns'} Applied`}
            </span>
            <button
              type="button"
              className={`rubik-chip-toggle ${showPreTurnHighlight ? 'active' : ''}`}
              onClick={() => setShowPreTurnHighlight((v) => !v)}
              aria-pressed={showPreTurnHighlight}
            >
              <Eye size={13} aria-hidden="true" />
              <span>{showPreTurnHighlight ? 'Preview Highlight On' : 'Preview Highlight Off'}</span>
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={handleUndo}
              disabled={history.length === 0}
              aria-label="Undo last turn"
            >
              <Undo2 size={14} aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              className="rubik-btn-primary"
              onClick={handleReset}
              disabled={solved && history.length === 0}
              aria-label="Reset cube to solved state"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Six Faces Selector */}
        <div className="rubik-face-selector-row" role="radiogroup" aria-label="Select cube face to turn">
          {FACE_LIST.map((fKey) => {
            const meta = FACE_META[fKey];
            const col = COLOR_MAP[meta.colorId];
            const active = selectedFace === fKey;
            return (
              <button
                key={fKey}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelectedFace(fKey)}
                className={`rubik-face-select-btn ${active ? 'active' : ''}`}
              >
                <span
                  className="rubik-color-dot"
                  style={{ backgroundColor: col.hex, borderColor: col.borderHex }}
                  aria-hidden="true"
                />
                <span>
                  <strong>{fKey}</strong> • {meta.colorName}
                </span>
              </button>
            );
          })}
        </div>

        {/* Angle (90, 180, 270, 360) + Direction (CW/CCW) + Apply */}
        <div className="rubik-toolbar-row">
          <div className="rubik-control-group">
            <span className="rubik-toolbar-label">Turn Angle:</span>
            <div className="rubik-pill-toggle" role="group" aria-label="Select turn angle">
              {ANGLE_OPTIONS.map((opt) => (
                <button
                  key={opt.quarters}
                  type="button"
                  onClick={() => setSelectedQuarters(opt.quarters)}
                  className={`rubik-pill-btn ${selectedQuarters === opt.quarters ? 'active' : ''}`}
                  aria-pressed={selectedQuarters === opt.quarters}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rubik-control-group">
            <span className="rubik-toolbar-label">Direction:</span>
            <div className="rubik-pill-toggle" role="group" aria-label="Select turn direction">
              <button
                type="button"
                onClick={() => setDirection('cw')}
                className={`rubik-pill-btn ${direction === 'cw' ? 'active' : ''}`}
                aria-pressed={direction === 'cw'}
              >
                <RotateCw size={13} aria-hidden="true" />
                <span>Clockwise</span>
              </button>
              <button
                type="button"
                onClick={() => setDirection('ccw')}
                className={`rubik-pill-btn ${direction === 'ccw' ? 'active' : ''}`}
                aria-pressed={direction === 'ccw'}
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Counterclockwise</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            className="rubik-btn-primary"
            onClick={() => handleApplyTurn(direction, selectedQuarters)}
            aria-label={`Apply ${selectedQuarters * 90} degree ${direction === 'cw' ? 'clockwise' : 'counterclockwise'} turn to ${activeMeta.name} face`}
          >
            {direction === 'cw' ? <RotateCw size={14} aria-hidden="true" /> : <RotateCcw size={14} aria-hidden="true" />}
            <span>
              Turn {selectedFace} ({selectedQuarters * 90}° {direction === 'cw' ? 'CW' : 'CCW'})
            </span>
          </button>
        </div>

        {/* Pre-turn & Post-turn Coupling Explanation */}
        <div className="rubik-insight-strip" aria-live="polite">
          <Info size={15} className="rubik-insight-icon" aria-hidden="true" />
          <div>
            <strong>Selected: {activeMeta.name} ({activeMeta.colorName})</strong> — Turning{' '}
            <code>{selectedFace}</code> rotates its 3×3 matrix and cycles the 4 adjoining edge strips on{' '}
            <span>{neighborNames}</span>. Opposite face{' '}
            <strong>{oppositeMeta.name} ({oppositeMeta.key})</strong> stays completely unchanged.
            {impactSummary && (
              <div className="rubik-impact-line">
                Last turn changed <strong>{impactSummary.changedFaces.length}</strong> faces (
                <code>{impactSummary.changedFaces.join(', ') || 'none — 360° restored!'}</code>); opposite face{' '}
                <code>{impactSummary.oppositeFace}</code>{' '}
                {impactSummary.unchangedFaces.includes(impactSummary.oppositeFace) ? 'remained unchanged.' : 'changed.'}
              </div>
            )}
            {isAdvanced && (
              <div className="rubik-impact-line">
                Algebraic coupling: a single turn acts on 9 facelets of <code>{selectedFace}</code> plus 4 × 3 = 12
                adjacent edge facelets (21 of 54 total stickers).
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Synchronized 3D Cube + Unfolded Net */}
      <div className="rubik-sync-layout mode-all">
        <section className="rubik-card rubik-viz-card" aria-label="Synchronized 3D Cube">
          <Rubik3DCubeView
            cube={cube}
            highlightKeys={showPreTurnHighlight ? previewKeys : lastChangedKeys}
            subtitle={`Highlighted: ${selectedFace} (${activeMeta.colorName}) & its 4 neighbor edge strips`}
          />
        </section>

        <section className="rubik-card rubik-viz-card" aria-label="Synchronized Unfolded Net">
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">Unfolded Cube Net</h3>
              <p className="rubik-card-sub">
                Dashed outline = strips that will move on <code>{selectedFace}</code>; solid border = last moved stickers.
              </p>
            </div>
          </div>
          <RubikUnfoldedNetView
            cube={cube}
            highlightKeys={lastChangedKeys}
            previewKeys={previewKeys}
          />
        </section>
      </div>

      {/* 3. Synchronized Six 3x3 Face Matrices */}
      <section className="rubik-card" aria-label="Six Synchronized Face Matrices">
        <div className="rubik-card-head compact">
          <div>
            <h3 className="rubik-card-title">Six Synchronized 3×3 Face Matrices</h3>
            <p className="rubik-card-sub">
              Observe how <code>{oppositeMeta.key}</code> ({oppositeMeta.colorName}) stays untouched while{' '}
              <code>{selectedFace}</code> and 4 neighbor edge strips update.
            </p>
          </div>
        </div>
        <RubikSixMatricesView
          cube={cube}
          highlightKeys={lastChangedKeys}
          previewKeys={previewKeys}
        />
      </section>

      {/* 4. Interactive Reflection Prompts (from Rubik2.pdf Page 6) */}
      <section className="rubik-card" aria-label="Observation Questions">
        <div className="rubik-card-head compact">
          <div>
            <h3 className="rubik-card-title">
              <HelpCircle size={16} aria-hidden="true" />
              <span>Observation Checkpoints</span>
            </h3>
            <p className="rubik-card-sub">
              Test turns on the cube above, then click each question to verify your observation.
            </p>
          </div>
        </div>

        <div className="rubik-prompts-grid">
          {reflectionPrompts.map((p) => {
            const isOpen = !!revealedPrompts[p.id];
            return (
              <div key={p.id} className={`rubik-prompt-card ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="rubik-prompt-trigger"
                  onClick={() => togglePrompt(p.id)}
                  aria-expanded={isOpen}
                >
                  <span>{p.question}</span>
                  <span className="rubik-prompt-toggle-tag">{isOpen ? 'Hide' : 'Reveal Answer'}</span>
                </button>
                {isOpen && (
                  <div className="rubik-prompt-answer">
                    <CheckCircle2 size={14} className="rubik-eq-icon" aria-hidden="true" />
                    <span>{p.answer}</span>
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
