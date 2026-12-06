import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  RotateCcw,
  Undo2,
  CheckCircle2,
  XCircle,
  Sparkles,
  Info,
  ArrowRight
} from 'lucide-react';
import {
  COLOR_MAP,
  CUBE_MOVE_CONTROLS,
  createSolvedCube,
  applyCubeMoves,
  isCubeSolved,
  invertMoveNotation,
  invertMoveSequence,
  reverseDirectionOnlySequence
} from '../utils/rubikCube';
import { MathView } from '../../../shared/ui/MathView';
import {
  Rubik3DCubeView,
  RubikUnfoldedNetView,
  RubikSixMatricesView
} from './RubikCubeViews';

const PRESET_SEQUENCES = [
  { id: 'FRU', label: 'F → R → U (PDF Example)', moves: ['F', 'R', 'U'] },
  { id: 'RURp', label: "R → U → R' (3 Moves)", moves: ['R', 'U', "R'"] },
  { id: 'FRUL', label: 'F → R → U → L (4 Moves)', moves: ['F', 'R', 'U', 'L'] }
];

export default function RubikStep8ReverseSequence({ isAdvanced }) {
  const [sequence, setSequence] = useState(['F', 'R', 'U']);
  const [activeView, setActiveView] = useState('forward'); // 'forward' | 'dirOnly' | 'fullInverse'
  const [animStep, setAnimStep] = useState(null); // null = full result, or integer step index during animation
  const [showNetAndMatrices, setShowNetAndMatrices] = useState(true);
  const timerRef = useRef([]);

  const clearTimers = () => {
    timerRef.current.forEach((id) => clearTimeout(id));
    timerRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const solvedCube = useMemo(() => createSolvedCube(), []);
  const hasMinMoves = sequence.length >= 3;

  // Resulting scrambled state S' after forward sequence
  const forwardCube = useMemo(() => applyCubeMoves(solvedCube, sequence), [solvedCube, sequence]);

  // Two inverse attempts starting from S'
  const dirOnlyMoves = useMemo(() => reverseDirectionOnlySequence(sequence), [sequence]);
  const fullInverseMoves = useMemo(() => invertMoveSequence(sequence), [sequence]);

  const dirOnlyResultCube = useMemo(
    () => applyCubeMoves(forwardCube, dirOnlyMoves),
    [forwardCube, dirOnlyMoves]
  );
  const fullInverseResultCube = useMemo(
    () => applyCubeMoves(forwardCube, fullInverseMoves),
    [forwardCube, fullInverseMoves]
  );

  const dirOnlySolved = useMemo(() => isCubeSolved(dirOnlyResultCube), [dirOnlyResultCube]);
  const fullInverseSolved = useMemo(() => isCubeSolved(fullInverseResultCube), [fullInverseResultCube]);

  const animateMode = (mode) => {
    clearTimers();
    setActiveView(mode);
    const total = sequence.length;
    if (total === 0) {
      setAnimStep(null);
      return;
    }
    setAnimStep(0);
    const timers = [];
    for (let i = 1; i <= total; i++) {
      timers.push(
        setTimeout(() => {
          setAnimStep(i === total ? null : i);
        }, i * 380)
      );
    }
    timerRef.current = timers;
  };

  const handleAddMove = (notation) => {
    clearTimers();
    setAnimStep(null);
    setActiveView('forward');
    setSequence((prev) => [...prev, notation]);
  };

  const handleUndoMove = () => {
    clearTimers();
    setAnimStep(null);
    setActiveView('forward');
    setSequence((prev) => prev.slice(0, -1));
  };

  const handleResetSequence = () => {
    clearTimers();
    setAnimStep(null);
    setActiveView('forward');
    setSequence([]);
  };

  const handleLoadPreset = (moves) => {
    clearTimers();
    setAnimStep(null);
    setActiveView('forward');
    setSequence([...moves]);
  };

  // Displayed cube for the main interactive stage (supports step-by-step replay)
  const displayedCube = useMemo(() => {
    if (activeView === 'forward') {
      const slice = animStep === null ? sequence : sequence.slice(0, animStep);
      return applyCubeMoves(solvedCube, slice);
    }
    if (activeView === 'dirOnly') {
      const slice = animStep === null ? dirOnlyMoves : dirOnlyMoves.slice(0, animStep);
      return applyCubeMoves(forwardCube, slice);
    }
    const slice = animStep === null ? fullInverseMoves : fullInverseMoves.slice(0, animStep);
    return applyCubeMoves(forwardCube, slice);
  }, [activeView, animStep, sequence, dirOnlyMoves, fullInverseMoves, solvedCube, forwardCube]);

  const toOp = (m) => {
    const f = m[0];
    return m.endsWith("'") ? `T_{${f}}^{-1}` : `T_{${f}}`;
  };

  const forwardCompositionLatex =
    sequence.length > 0
      ? `S' = ${[...sequence].reverse().map(toOp).join('\\,')} S`
      : `S' = S`;

  const inverseCompositionLatex =
    sequence.length > 0
      ? `S = ${sequence.map((m) => toOp(invertMoveNotation(m))).join('\\,')} S'`
      : `S = S'`;

  return (
    <div className="rubik-step-stack">
      {/* 1. Sequence Builder & History */}
      <div className="rubik-card">
        <div className="rubik-card-head">
          <div>
            <h3 className="rubik-card-title">Build a Sequence (3+ Face Turns) &amp; Reverse It</h3>
            <p className="rubik-card-sub">
              Build a sequence <code>A → B → C</code>, inspect <code>S′</code>, then compare both ways of attempting the inverse.
            </p>
          </div>
          <div className="rubik-action-cluster">
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={() => animateMode('forward')}
              disabled={sequence.length === 0}
              aria-label="Replay forward sequence"
            >
              <Play size={14} aria-hidden="true" />
              <span>Replay Forward</span>
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={handleUndoMove}
              disabled={sequence.length === 0}
              aria-label="Remove last move from sequence"
            >
              <Undo2 size={14} aria-hidden="true" />
              <span>Undo Last</span>
            </button>
            <button
              type="button"
              className="rubik-btn-primary"
              onClick={handleResetSequence}
              disabled={sequence.length === 0}
              aria-label="Clear sequence to solved state"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Clear / Reset</span>
            </button>
          </div>
        </div>

        {/* Presets */}
        <div className="rubik-orbit-filter-row" role="group" aria-label="Sequence presets">
          <span className="rubik-toolbar-label">Presets:</span>
          {PRESET_SEQUENCES.map((p) => (
            <button
              key={p.id}
              type="button"
              className="rubik-orbit-btn"
              onClick={() => handleLoadPreset(p.moves)}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Move Builder Buttons */}
        <div className="rubik-moves-grid">
          {CUBE_MOVE_CONTROLS.map((ctrl) => {
            const color = COLOR_MAP[ctrl.colorId];
            return (
              <div key={ctrl.face} className="rubik-face-control-group">
                <div className="rubik-face-control-label">
                  <span
                    className="rubik-color-dot"
                    style={{ backgroundColor: color.hex, borderColor: color.borderHex }}
                    aria-hidden="true"
                  />
                  <span>{ctrl.label}</span>
                </div>
                <div className="rubik-face-control-btns">
                  <button
                    type="button"
                    className="rubik-move-btn"
                    onClick={() => handleAddMove(ctrl.cw)}
                    aria-label={`Add ${ctrl.cw} clockwise move to sequence`}
                  >
                    +{ctrl.cw}
                  </button>
                  <button
                    type="button"
                    className="rubik-move-btn"
                    onClick={() => handleAddMove(ctrl.ccw)}
                    aria-label={`Add ${ctrl.ccw} counterclockwise move to sequence`}
                  >
                    +{ctrl.ccw}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Move History Strip */}
        <div className="rubik-history-panel">
          <div className="rubik-history-row">
            <span className="rubik-toolbar-label">Forward Sequence ({sequence.length} moves):</span>
            {sequence.length === 0 ? (
              <span className="rubik-card-sub">No moves yet — click buttons above or pick a preset (e.g. F → R → U).</span>
            ) : (
              <div className="rubik-history-pills">
                {sequence.map((m, idx) => (
                  <React.Fragment key={`${m}-${idx}`}>
                    {idx > 0 && <ArrowRight size={12} className="rubik-history-arrow" aria-hidden="true" />}
                    <span className="rubik-history-pill">{m}</span>
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>

          {!hasMinMoves && (
            <div className="rubik-card-sub">
              Add at least <strong>{3 - sequence.length}</strong> more {3 - sequence.length === 1 ? 'move' : 'moves'} to test a 3+ move sequence.
            </div>
          )}

          {sequence.length > 0 && (
            <div className="rubik-history-formulas">
              <div className="rubik-formula-pill">
                <MathView math={forwardCompositionLatex} />
              </div>
              <div className="rubik-formula-pill">
                <MathView math={inverseCompositionLatex} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Two Inverse Scenarios Compared Side-by-Side */}
      <div className="rubik-two-col">
        {/* Attempt 1: Reverse Direction Only (Keep Order) */}
        <section
          className={`rubik-card rubik-attempt-card ${activeView === 'dirOnly' ? 'selected' : ''}`}
          aria-label="Attempt 1: Reverse Direction Only"
        >
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">Attempt 1: Reverse Direction Only (Same Order)</h3>
              <p className="rubik-card-sub">
                Apply{' '}
                <code>{dirOnlyMoves.length > 0 ? dirOnlyMoves.join(' → ') : '—'}</code>{' '}
                to <code>S′</code> (forgets to reverse the order!).
              </p>
            </div>
            <span className={`rubik-status-pill ${sequence.length === 0 || dirOnlySolved ? 'solved' : 'scrambled'}`}>
              {sequence.length === 0 ? 'Empty' : dirOnlySolved ? 'Restored' : 'Not Restored'}
            </span>
          </div>

          <Rubik3DCubeView
            cube={dirOnlyResultCube}
            compact
            title="Outcome: Same Order, Inverted Directions"
            subtitle={dirOnlySolved ? 'Solved (only happens if moves commute)' : 'Cube remains scrambled!'}
          />

          <div className="rubik-attempt-footer">
            <div className="rubik-attempt-verdict">
              {dirOnlySolved ? (
                <CheckCircle2 size={15} className="rubik-eq-icon" aria-hidden="true" />
              ) : (
                <XCircle size={15} className="rubik-diff-icon" aria-hidden="true" />
              )}
              <span>
                {sequence.length === 0
                  ? 'Add moves to test.'
                  : dirOnlySolved
                    ? 'These specific moves happened to commute, so direction-only also restored S.'
                    : 'Failed to restore S: reversing directions without reversing order leaves the cube scrambled.'}
              </span>
            </div>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={() => animateMode('dirOnly')}
              disabled={sequence.length === 0}
            >
              <Play size={13} aria-hidden="true" />
              <span>Animate Attempt 1</span>
            </button>
          </div>
        </section>

        {/* Attempt 2: Reverse Both Order & Direction */}
        <section
          className={`rubik-card rubik-attempt-card ${activeView === 'fullInverse' ? 'selected' : ''}`}
          aria-label="Attempt 2: Reverse Both Order and Direction"
        >
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">Attempt 2: Reverse Both Order &amp; Direction</h3>
              <p className="rubik-card-sub">
                Apply{' '}
                <code>{fullInverseMoves.length > 0 ? fullInverseMoves.join(' → ') : '—'}</code>{' '}
                to <code>S′</code> (shoes-and-socks inverse!).
              </p>
            </div>
            <span className={`rubik-status-pill ${fullInverseSolved ? 'solved' : 'scrambled'}`}>
              {fullInverseSolved ? 'Restored to Solved!' : 'Not Restored'}
            </span>
          </div>

          <Rubik3DCubeView
            cube={fullInverseResultCube}
            compact
            title="Outcome: Reversed Order & Directions"
            subtitle="Every face and neighbor strip returns cleanly to solved state S"
          />

          <div className="rubik-attempt-footer">
            <div className="rubik-attempt-verdict">
              <CheckCircle2 size={15} className="rubik-eq-icon" aria-hidden="true" />
              <span>
                <strong>Restored!</strong> Applying <code>(ABC)⁻¹ = C⁻¹B⁻¹A⁻¹</code> always undoes every move in
                exact reverse order.
              </span>
            </div>
            <button
              type="button"
              className="rubik-btn-primary"
              onClick={() => animateMode('fullInverse')}
              disabled={sequence.length === 0}
            >
              <Play size={13} aria-hidden="true" />
              <span>Animate Attempt 2</span>
            </button>
          </div>
        </section>
      </div>

      {/* 3. Interactive Replay Stage (Cube + Net + Matrices) & Identity */}
      <section className="rubik-card" aria-label="Active Replay Stage and Composition Identity">
        <div className="rubik-card-head">
          <div>
            <h3 className="rubik-card-title">
              <Sparkles size={16} aria-hidden="true" />
              <span>
                Live Replay Stage:{' '}
                {activeView === 'forward'
                  ? `Forward (${sequence.join(' → ') || 'Solved'})`
                  : activeView === 'dirOnly'
                    ? `Attempt 1 (${dirOnlyMoves.join(' → ') || 'Solved'})`
                    : `Attempt 2 (${fullInverseMoves.join(' → ') || 'Solved'})`}
              </span>
            </h3>
            <p className="rubik-card-sub">
              {animStep !== null
                ? `Animating step ${animStep} of ${sequence.length}...`
                : 'Showing final state of the selected sequence. Toggle net & six matrices below.'}
            </p>
          </div>

          <button
            type="button"
            className="rubik-btn-secondary"
            onClick={() => setShowNetAndMatrices((v) => !v)}
          >
            {showNetAndMatrices ? 'Hide Net & Matrices' : 'Show Net & Matrices'}
          </button>
        </div>

        {/* Composition Identity Card */}
        <div className="rubik-formula-box">
          <span className="rubik-formula-label">
            Inverse of a Product Identity (Right-to-Left Composition):
          </span>
          <MathView math={'(A B C)^{-1} = C^{-1} B^{-1} A^{-1}'} displayMode />
          <div className="rubik-insight-strip">
            <Info size={14} className="rubik-insight-icon" aria-hidden="true" />
            <span>
              {isAdvanced ? (
                <>
                  Because <MathView math={'(T_U T_R T_F)^{-1} = T_F^{-1} T_R^{-1} T_U^{-1}'} />, the last
                  transformation applied (<MathView math={'T_U'} />) must be inverted first (<MathView math={'T_U^{-1}'} />),
                  and the first applied (<MathView math={'T_F'} />) inverted last (<MathView math={'T_F^{-1}'} />).
                </>
              ) : (
                <>
                  To undo a sequence of moves, you must undo the <strong>last move first</strong> and work backward to
                  the first move — just like taking off your coat before your shirt!
                </>
              )}
            </span>
          </div>
        </div>

        {showNetAndMatrices && (
          <div className="rubik-sync-layout mode-all">
            <RubikUnfoldedNetView cube={displayedCube} />
            <RubikSixMatricesView cube={displayedCube} compact />
          </div>
        )}
      </section>
    </div>
  );
}
