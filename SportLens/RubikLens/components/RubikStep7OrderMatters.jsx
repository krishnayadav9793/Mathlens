import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Play, RotateCcw, ArrowLeftRight, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import {
  createSolvedCube,
  applyCubeMove,
  countDifferingStickers,
  OPPOSITE_FACE
} from '../utils/rubikCube';
import { MathView } from '../../../shared/ui/MathView';
import { Rubik3DCubeView, RubikSixMatricesView } from './RubikCubeViews';

const MOVE_CHOICES = ['F', "F'", 'R', "R'", 'U', "U'", 'L', "L'", 'B', "B'", 'D', "D'"];

const PAIR_PRESETS = [
  { id: 'FR', label: 'Front (F) & Right (R) — Intersecting', move1: 'F', move2: 'R' },
  { id: 'FB', label: 'Front (F) & Back (B) — Opposite', move1: 'F', move2: 'B' },
  { id: 'UD', label: 'Upper (U) & Down (D) — Opposite', move1: 'U', move2: 'D' },
  { id: 'UR', label: 'Upper (U) & Right (R) — Intersecting', move1: 'U', move2: 'R' }
];

export default function RubikStep7OrderMatters({ isAdvanced }) {
  const [move1, setMove1] = useState('F');
  const [move2, setMove2] = useState('R');
  const [stage, setStage] = useState(2); // 0 = initial, 1 = after 1st move, 2 = after 2nd move
  const [isAnimating, setIsAnimating] = useState(false);
  const timerRef = useRef([]);

  const clearTimers = () => {
    timerRef.current.forEach((id) => clearTimeout(id));
    timerRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const triggerAnimate = (m1 = move1, m2 = move2) => {
    clearTimers();
    setMove1(m1);
    setMove2(m2);
    setIsAnimating(true);
    setStage(0);

    const t1 = setTimeout(() => setStage(1), 360);
    const t2 = setTimeout(() => {
      setStage(2);
      setIsAnimating(false);
    }, 900);
    timerRef.current = [t1, t2];
  };

  const handleReset = () => {
    clearTimers();
    setIsAnimating(false);
    setStage(0);
  };

  const handleSwapOrder = () => {
    triggerAnimate(move2, move1);
  };

  // Compute Cube A (move1 -> move2) and Cube B (move2 -> move1) from the same solved state
  const { cubeA, cubeB } = useMemo(() => {
    const solved = createSolvedCube();
    if (stage === 0) return { cubeA: solved, cubeB: solved };
    const a1 = applyCubeMove(solved, move1);
    const b1 = applyCubeMove(solved, move2);
    if (stage === 1) return { cubeA: a1, cubeB: b1 };
    return {
      cubeA: applyCubeMove(a1, move2),
      cubeB: applyCubeMove(b1, move1)
    };
  }, [stage, move1, move2]);

  const { diffCount, diffKeys } = useMemo(
    () => countDifferingStickers(cubeA, cubeB),
    [cubeA, cubeB]
  );

  const isOppositePair = OPPOSITE_FACE[move1[0]] === move2[0];
  const isSameFace = move1[0] === move2[0];
  const commutes = diffCount === 0;

  // Format move symbol for LaTeX (e.g. "F'" -> "F^{-1}" or "F")
  const toOp = (m) => {
    const f = m[0];
    return m.endsWith("'") ? `T_{${f}}^{-1}` : `T_{${f}}`;
  };

  return (
    <div className="rubik-step-stack">
      {/* 1. Pair Presets, Custom Move Selectors & Playback Controls */}
      <div className="rubik-card">
        <div className="rubik-card-head">
          <div>
            <h3 className="rubik-card-title">Compare Two Rotation Orders Side by Side</h3>
            <p className="rubik-card-sub">
              <strong>Composition Convention (Right-to-Left):</strong> Applying <code>{move1}</code> first and{' '}
              <code>{move2}</code> second writes <MathView math={`${toOp(move2)}${toOp(move1)}S`} />.
            </p>
          </div>
          <div className="rubik-action-cluster">
            <button
              type="button"
              className="rubik-btn-primary"
              onClick={() => triggerAnimate(move1, move2)}
              aria-label="Animate both move sequences side by side"
            >
              <Play size={14} aria-hidden="true" />
              <span>{isAnimating ? 'Animating...' : 'Animate Both'}</span>
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={handleSwapOrder}
              aria-label="Swap move 1 and move 2"
            >
              <ArrowLeftRight size={14} aria-hidden="true" />
              <span>Swap Order</span>
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={handleReset}
              aria-label="Reset both cubes to solved state"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset (0°)</span>
            </button>
          </div>
        </div>

        {/* Presets */}
        <div className="rubik-orbit-filter-row" role="group" aria-label="Preset face pairs">
          {PAIR_PRESETS.map((p) => {
            const active = move1 === p.move1 && move2 === p.move2;
            return (
              <button
                key={p.id}
                type="button"
                className={`rubik-orbit-btn ${active ? 'active' : ''}`}
                onClick={() => triggerAnimate(p.move1, p.move2)}
                aria-pressed={active}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Custom Selectors + Step Scrubber */}
        <div className="rubik-toolbar-row">
          <div className="rubik-control-group">
            <label className="rubik-select-label">
              <span>Move 1:</span>
              <select
                value={move1}
                onChange={(e) => triggerAnimate(e.target.value, move2)}
                className="rubik-select"
                aria-label="Select first move"
              >
                {MOVE_CHOICES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            <label className="rubik-select-label">
              <span>Move 2:</span>
              <select
                value={move2}
                onChange={(e) => triggerAnimate(move1, e.target.value)}
                className="rubik-select"
                aria-label="Select second move"
              >
                {MOVE_CHOICES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="rubik-pill-toggle" role="group" aria-label="Sequence progress stage">
            {[
              { id: 0, label: 'Start (I)' },
              { id: 1, label: 'After 1st Turn' },
              { id: 2, label: 'After 2nd Turn' }
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                className={`rubik-pill-btn ${stage === s.id ? 'active' : ''}`}
                onClick={() => {
                  clearTimers();
                  setIsAnimating(false);
                  setStage(s.id);
                }}
                aria-pressed={stage === s.id}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Commutativity Verdict Banner */}
        {stage === 2 ? (
          <div className={commutes ? 'rubik-equivalence-bar' : 'rubik-diff-banner'} aria-live="polite">
            {commutes ? (
              <CheckCircle2 size={16} className="rubik-eq-icon" aria-hidden="true" />
            ) : (
              <AlertTriangle size={16} className="rubik-diff-icon" aria-hidden="true" />
            )}
            <div>
              {commutes ? (
                <>
                  <strong>Commutative (0 differing stickers):</strong>{' '}
                  <MathView math={`${toOp(move2)}${toOp(move1)} = ${toOp(move1)}${toOp(move2)}`} />.{' '}
                  {isOppositePair
                    ? `${move1[0]} and ${move2[0]} are opposite faces, so their layers are completely disjoint and never interfere!`
                    : isSameFace
                      ? 'Both moves act on the same face, so order does not change the result.'
                      : 'Both sequences produce the exact same state.'}
                </>
              ) : (
                <>
                  <strong>Non-Commutative ({diffCount} stickers differ!):</strong>{' '}
                  <MathView math={`${toOp(move2)}${toOp(move1)} \\neq ${toOp(move1)}${toOp(move2)}`} />.{' '}
                  Because layers <code>{move1[0]}</code> and <code>{move2[0]}</code> share cubies along an intersecting
                  edge, applying them in opposite orders leaves the cubes in different states.
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="rubik-insight-strip">
            <Info size={15} className="rubik-insight-icon" aria-hidden="true" />
            <span>
              {stage === 0
                ? 'Both Cube A and Cube B start in the identical solved state. Click "Animate Both" or "After 2nd Turn" to compare.'
                : `After 1st turn: Cube A applied ${move1}, while Cube B applied ${move2}. Next, each applies the other move.`}
            </span>
          </div>
        )}
      </div>

      {/* 2. Side-by-Side Cube A vs Cube B */}
      <div className="rubik-two-col">
        {/* Cube A */}
        <section className="rubik-card" aria-label={`Cube A: ${move1} then ${move2}`}>
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">
                Cube A: {move1} → {move2}
              </h3>
              <p className="rubik-card-sub">
                Right-to-left composition: <MathView math={`S_A = ${toOp(move2)}${toOp(move1)}S`} />
              </p>
            </div>
            <span className="rubik-feedback-badge">
              {stage === 0 ? 'Solved' : stage === 1 ? `After ${move1}` : `${move1} → ${move2}`}
            </span>
          </div>

          <Rubik3DCubeView
            cube={cubeA}
            highlightKeys={stage === 2 ? diffKeys : new Set()}
            compact
            title="Cube A (3D)"
            subtitle={stage === 2 && diffCount > 0 ? 'Highlighted stickers differ from Cube B' : 'Top=White, Front=Green, Right=Red'}
          />

          <RubikSixMatricesView
            cube={cubeA}
            highlightKeys={stage === 2 ? diffKeys : new Set()}
            compact
          />
        </section>

        {/* Cube B */}
        <section className="rubik-card" aria-label={`Cube B: ${move2} then ${move1}`}>
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">
                Cube B: {move2} → {move1}
              </h3>
              <p className="rubik-card-sub">
                Right-to-left composition: <MathView math={`S_B = ${toOp(move1)}${toOp(move2)}S`} />
              </p>
            </div>
            <span className="rubik-feedback-badge">
              {stage === 0 ? 'Solved' : stage === 1 ? `After ${move2}` : `${move2} → ${move1}`}
            </span>
          </div>

          <Rubik3DCubeView
            cube={cubeB}
            highlightKeys={stage === 2 ? diffKeys : new Set()}
            compact
            title="Cube B (3D)"
            subtitle={stage === 2 && diffCount > 0 ? 'Highlighted stickers differ from Cube A' : 'Top=White, Front=Green, Right=Red'}
          />

          <RubikSixMatricesView
            cube={cubeB}
            highlightKeys={stage === 2 ? diffKeys : new Set()}
            compact
          />
        </section>
      </div>

      {/* 3. Mathematical Summary */}
      <div className="rubik-card">
        <div className="rubik-insight-strip">
          <Info size={15} className="rubik-insight-icon" aria-hidden="true" />
          <span>
            {isAdvanced ? (
              <>
                <strong>Group-Theoretic Insight:</strong> Matrix multiplication and 3D layer permutations are generally{' '}
                <strong>non-abelian</strong> (<MathView math={'T_F T_R \\neq T_R T_F'} />). Only operations on{' '}
                <strong>disjoint layers</strong> (such as opposite faces <MathView math={'T_F T_B = T_B T_F'} />)
                commute.
              </>
            ) : (
              <>
                <strong>Key Takeaway:</strong> Just like putting on socks then shoes is different from shoes then socks,
                adjacent Rubik’s Cube turns share edge pieces, so order matters! Opposite faces (like Front and Back)
                never touch, so their turns can happen in either order.
              </>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
