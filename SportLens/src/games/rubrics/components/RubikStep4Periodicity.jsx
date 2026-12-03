import React, { useState, useMemo } from 'react';
import { RotateCw, RotateCcw, RefreshCw, CheckCircle2, Sparkles } from 'lucide-react';
import {
  COLOR_MAP,
  ROTATION_MATRICES,
  getClockwisePowerMatrix,
  getFaceGridAfterTurns,
  transpose2x2
} from '../utils/rubikCube';
import { MathView } from '../../../components/common/MathView';

/**
 * Patterned Rubik's face (numeric color IDs 1..6) so each sticker position
 * has a distinct visual Rubik's color pattern whose orientation clearly reveals 90°, 180°, 270°, 360° turns.
 * Position 1..9 -> White, Yellow, Red, Orange, Green, Blue, Red, Orange, Blue
 */
const RUBIK_PATTERN_COLORS = {
  1: 3, // Red corner
  2: 1, // White edge
  3: 6, // Blue corner
  4: 4, // Orange edge
  5: 5, // Green center
  6: 2, // Yellow edge
  7: 2, // Yellow corner
  8: 6, // Blue edge
  9: 1  // White corner
};

const MILESTONES = [
  { mod: 0, label: '0° / 360°', symbol: 'I = R⁴', desc: 'Identity (Solved)' },
  { mod: 1, label: '90° CW', symbol: 'R', desc: '1 quarter-turn CW' },
  { mod: 2, label: '180°', symbol: 'R²', desc: '2 quarter-turns (Half turn)' },
  { mod: 3, label: '270° CW', symbol: 'R³ = R⁻¹ = Rᵀ', desc: '3 CW = 1 CCW turn' }
];

export default function RubikStep4Periodicity({ isAdvanced }) {
  const [netCwTurns, setNetCwTurns] = useState(0);
  const [totalClicks, setTotalClicks] = useState(0);
  const [lastAction, setLastAction] = useState('Initial state (I)');
  const [visualDegrees, setVisualDegrees] = useState(0);

  const modTurns = ((netCwTurns % 4) + 4) % 4;
  const activePowerMatrix = useMemo(() => getClockwisePowerMatrix(netCwTurns), [netCwTurns]);
  const activeStickerGrid = useMemo(() => getFaceGridAfterTurns(netCwTurns), [netCwTurns]);
  const activeColorGrid = useMemo(
    () => activeStickerGrid.map((row) => row.map((id) => RUBIK_PATTERN_COLORS[id])),
    [activeStickerGrid]
  );

  // Explicit verification: R^3 == R^-1 == R^T
  const rCW = ROTATION_MATRICES.CW_90;
  const rCCW = ROTATION_MATRICES.CCW_90;
  const r3 = useMemo(() => getClockwisePowerMatrix(3), []);
  const rTranspose = useMemo(() => transpose2x2(rCW), [rCW]);
  const grid3CW = useMemo(() => getFaceGridAfterTurns(3), []);
  const grid1CCW = useMemo(() => getFaceGridAfterTurns(-1), []);

  const handleTurn = (deltaCw, label) => {
    setNetCwTurns((prev) => prev + deltaCw);
    setTotalClicks((prev) => prev + 1);
    setVisualDegrees((prev) => prev + deltaCw * 90);
    setLastAction(label);
  };

  const handleReset = () => {
    setNetCwTurns(0);
    setTotalClicks(0);
    setVisualDegrees(0);
    setLastAction('Reset to Identity (I)');
  };

  const handleJumpTo = (targetMod) => {
    const stepDiff = targetMod - modTurns;
    setNetCwTurns(targetMod);
    setTotalClicks((prev) => prev + Math.abs(stepDiff));
    setVisualDegrees(targetMod * 90);
    setLastAction(`Jumped to ${targetMod * 90}° (R^${targetMod === 0 ? 4 : targetMod})`);
  };

  const isBackAtIdentity = modTurns === 0 && totalClicks > 0;
  const displayAngle =
    isBackAtIdentity && netCwTurns !== 0 && netCwTurns % 4 === 0
      ? `${Math.abs(netCwTurns * 90)}° ≡ 0° (mod 360°)`
      : `${modTurns * 90}°`;

  const activePowerLabel =
    modTurns === 0
      ? isBackAtIdentity
        ? 'R⁴ = I'
        : 'I (R⁰)'
      : modTurns === 1
        ? 'R¹'
        : modTurns === 2
          ? 'R²'
          : 'R³ = R⁻¹ = Rᵀ';

  return (
    <div className="rubik-step-stack">
      {/* 1. Repeated Turn Controls & Turn Counter */}
      <div className="rubik-card">
        <div className="rubik-toolbar-row">
          <div className="rubik-action-cluster">
            <button
              type="button"
              className="rubik-btn-primary"
              onClick={() => handleTurn(1, 'Applied +90° Clockwise (R)')}
              aria-label="Apply one 90 degree clockwise turn"
            >
              <RotateCw size={14} aria-hidden="true" />
              <span>Clockwise +90° (R)</span>
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={() => handleTurn(-1, 'Applied −90° Counterclockwise (R⁻¹)')}
              aria-label="Apply one 90 degree counterclockwise turn"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Counterclockwise −90° (R⁻¹)</span>
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={() => handleTurn(3, 'Applied 3× Clockwise (R³)')}
              aria-label="Apply three 90 degree clockwise turns"
            >
              <RefreshCw size={14} aria-hidden="true" />
              <span>Apply 3× CW (R³)</span>
            </button>
            <button
              type="button"
              className="rubik-btn-ghost"
              onClick={handleReset}
              aria-label="Reset rotation counter and face to identity"
            >
              <span>Reset (I)</span>
            </button>
          </div>

          <div className="rubik-counter-group" aria-live="polite">
            <div className="rubik-counter-chip">
              <span className="rubik-counter-lbl">Turns Applied</span>
              <strong className="rubik-counter-val">{totalClicks}</strong>
            </div>
            <div className="rubik-counter-chip">
              <span className="rubik-counter-lbl">Net Angle</span>
              <strong className="rubik-counter-val">{displayAngle}</strong>
            </div>
            <div className="rubik-counter-chip highlight">
              <span className="rubik-counter-lbl">Matrix Power</span>
              <strong className="rubik-counter-val">{activePowerLabel}</strong>
            </div>
          </div>
        </div>

        {/* 90° / 180° / 270° / 360° Milestone Strip */}
        <div className="rubik-milestones-grid" role="group" aria-label="Periodicity angle milestones">
          {MILESTONES.map((m) => {
            const active = modTurns === m.mod;
            return (
              <button
                key={m.mod}
                type="button"
                onClick={() => handleJumpTo(m.mod)}
                className={`rubik-milestone-card ${active ? 'active' : ''}`}
                aria-pressed={active}
              >
                <div className="rubik-milestone-top">
                  <span className="rubik-milestone-deg">{m.label}</span>
                  <span className="rubik-milestone-sym">{m.symbol}</span>
                </div>
                <span className="rubik-milestone-desc">{m.desc}</span>
              </button>
            );
          })}
        </div>

        <div className="rubik-move-feedback" aria-live="polite">
          <span className="rubik-feedback-badge">{lastAction}</span>
          <span className="rubik-feedback-text">
            {isBackAtIdentity
              ? 'Full 360° cycle completed! Because R⁴ = I, the Rubik face and all matrices returned to their starting state.'
              : modTurns === 3
                ? 'At 270° CW (R³), the face and matrix match a single 90° counterclockwise turn (R⁻¹ = R³ = Rᵀ).'
                : 'Apply repeated turns to watch the face cycle through 90°, 180°, 270°, and back to 360° = I.'}
          </span>
        </div>
      </div>

      {/* 2. Synchronized Rubik Face + Sticker Matrix + 2x2 Power Matrix */}
      <div className="rubik-two-col">
        {/* Left: Synchronized Visual Face */}
        <section className="rubik-card" aria-label="Synchronized Rubik Face">
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">Rubik&apos;s Face After {modTurns * 90}°</h3>
              <p className="rubik-card-sub">
                Visual rotation ({visualDegrees}°) synced with sticker IDs (1–9) and Rubik color codes (1–6).
              </p>
            </div>
          </div>

          <div className="rubik-periodicity-face-wrap">
            {/* Animated visual face */}
            <div className="rubik-face-stage">
              <div
                className="rubik-rotatable-face"
                style={{ transform: `rotate(${visualDegrees}deg)` }}
                aria-hidden="true"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((id) => {
                  const colId = RUBIK_PATTERN_COLORS[id];
                  const col = COLOR_MAP[colId];
                  return (
                    <div
                      key={id}
                      className="rubik-pattern-tile"
                      style={{
                        backgroundColor: col.hex,
                        color: col.darkTextHex,
                        borderColor: col.borderHex
                      }}
                    >
                      <span className="rubik-pattern-id" style={{ transform: `rotate(${-visualDegrees}deg)` }}>
                        {id}
                      </span>
                    </div>
                  );
                })}
              </div>
              <span className="rubik-stage-caption">Smooth Animated Rubik Face</span>
            </div>

            {/* Exact 3x3 Sticker Matrix & Color-Code Matrix */}
            <div className="rubik-synced-matrices-col">
              <div className="rubik-mini-face-block">
                <span className="rubik-mini-face-title">Sticker Position Matrix</span>
                <div className="rubik-bracket-matrix inline">
                  <span className="rubik-bracket left" aria-hidden="true" />
                  <div className="rubik-matrix-table">
                    {activeStickerGrid.map((row, r) => (
                      <div key={r} className="rubik-matrix-row">
                        {row.map((val, c) => (
                          <span key={c} className="rubik-matrix-cell small">
                            {val}
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                  <span className="rubik-bracket right" aria-hidden="true" />
                </div>
              </div>

              <div className="rubik-mini-face-block">
                <span className="rubik-mini-face-title">Rubik Color-Number Matrix (1–6)</span>
                <div className="rubik-bracket-matrix inline">
                  <span className="rubik-bracket left" aria-hidden="true" />
                  <div className="rubik-matrix-table">
                    {activeColorGrid.map((row, r) => (
                      <div key={r} className="rubik-matrix-row">
                        {row.map((colId, c) => {
                          const col = COLOR_MAP[colId];
                          return (
                            <span
                              key={c}
                              className="rubik-matrix-cell small"
                              style={{
                                backgroundColor: `${col.hex}33`,
                                borderColor: col.borderHex
                              }}
                            >
                              {colId}
                            </span>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                  <span className="rubik-bracket right" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Matrix Powers & Algebraic Identities */}
        <section className="rubik-card" aria-label="Rotation Matrix Powers and Identities">
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">Matrix Power &amp; Group Periodicity</h3>
              <p className="rubik-card-sub">
                {isAdvanced
                  ? 'Cyclic subgroup ⟨R⟩ ⊂ SO(2) of order 4: R⁴ = I and R⁻¹ = R³ = Rᵀ.'
                  : 'Every 4 quarter-turns bring the rotation matrix back to the Do-Nothing Identity matrix I.'}
              </p>
            </div>
          </div>

          {/* Current 2x2 Matrix Power */}
          <div className="rubik-formula-box">
            <span className="rubik-formula-label">Current Transformation Matrix ({activePowerLabel}):</span>
            <MathView
              displayMode
              math={`${activePowerLabel.split(' ')[0]} = \\begin{bmatrix} ${activePowerMatrix[0][0]} & ${activePowerMatrix[0][1]} \\\\ ${activePowerMatrix[1][0]} & ${activePowerMatrix[1][1]} \\end{bmatrix}`}
            />
          </div>

          {/* Key Identities Grid */}
          <div className="rubik-identities-grid">
            <div className="rubik-identity-card">
              <div className="rubik-identity-title">
                <Sparkles size={14} aria-hidden="true" />
                <span>Order 4 Periodicity: R⁴ = I</span>
              </div>
              <MathView
                math={'R^4 = R \\cdot R \\cdot R \\cdot R = \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix} = I'}
                displayMode
              />
              <p>
                {isAdvanced
                  ? 'Applying R four times sums to −360° ≡ 0°, yielding the identity matrix I.'
                  : 'Four 90° turns make a full 360° circle, returning every sticker and coordinate home.'}
              </p>
            </div>

            <div className="rubik-identity-card">
              <div className="rubik-identity-title">
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>Orthogonal Inverse: R⁻¹ = R³ = Rᵀ</span>
              </div>
              <MathView
                math={'R^{-1} = R^3 = R^T = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}'}
                displayMode
              />
              <p>
                {isAdvanced
                  ? 'Because R is orthogonal (RᵀR = I) and has order 4, its inverse equals both R³ and its transpose Rᵀ.'
                  : 'Undoing a clockwise turn (1 CCW turn) gives the exact same result as turning clockwise 3 times!'}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* 3. Explicit Side-by-Side Proof: 3 Clockwise Turns = 1 Counterclockwise Turn */}
      <section className="rubik-card" aria-label="Proof that three clockwise turns equal one counterclockwise turn">
        <div className="rubik-card-head compact">
          <div>
            <h3 className="rubik-card-title">Side-by-Side Proof: 3 Clockwise Turns = 1 Counterclockwise Turn</h3>
            <p className="rubik-card-sub">
              Compare the Rubik&apos;s face and matrices after <strong>R³</strong> (three 90° CW turns) versus{' '}
              <strong>R⁻¹</strong> (one 90° CCW turn) and <strong>Rᵀ</strong> (matrix transpose).
            </p>
          </div>
        </div>

        <div className="rubik-three-compare">
          {/* 3x CW = R^3 */}
          <div className="rubik-compare-panel">
            <div className="rubik-compare-head">
              <strong>3× Clockwise (R³)</strong>
              <span>270° CW</span>
            </div>
            <div className="rubik-mini-3x3 centered">
              {grid3CW.flat().map((id) => {
                const col = COLOR_MAP[RUBIK_PATTERN_COLORS[id]];
                return (
                  <span
                    key={id}
                    className="rubik-mini-cell"
                    style={{
                      backgroundColor: col.hex,
                      color: col.darkTextHex,
                      borderColor: col.borderHex
                    }}
                  >
                    {id}
                  </span>
                );
              })}
            </div>
            <div className="rubik-compare-math">
              <MathView math={`R^3 = \\begin{bmatrix} ${r3[0][0]} & ${r3[0][1]} \\\\ ${r3[1][0]} & ${r3[1][1]} \\end{bmatrix}`} />
            </div>
          </div>

          <div className="rubik-compare-equals" aria-hidden="true">=</div>

          {/* 1x CCW = R^-1 */}
          <div className="rubik-compare-panel">
            <div className="rubik-compare-head">
              <strong>1× Counterclockwise (R⁻¹)</strong>
              <span>90° CCW</span>
            </div>
            <div className="rubik-mini-3x3 centered">
              {grid1CCW.flat().map((id) => {
                const col = COLOR_MAP[RUBIK_PATTERN_COLORS[id]];
                return (
                  <span
                    key={id}
                    className="rubik-mini-cell"
                    style={{
                      backgroundColor: col.hex,
                      color: col.darkTextHex,
                      borderColor: col.borderHex
                    }}
                  >
                    {id}
                  </span>
                );
              })}
            </div>
            <div className="rubik-compare-math">
              <MathView math={`R^{-1} = \\begin{bmatrix} ${rCCW[0][0]} & ${rCCW[0][1]} \\\\ ${rCCW[1][0]} & ${rCCW[1][1]} \\end{bmatrix}`} />
            </div>
          </div>

          <div className="rubik-compare-equals" aria-hidden="true">=</div>

          {/* Transpose R^T */}
          <div className="rubik-compare-panel">
            <div className="rubik-compare-head">
              <strong>Transpose of R (Rᵀ)</strong>
              <span>Rows ↔ Columns</span>
            </div>
            <div className="rubik-compare-math" style={{ padding: '1rem 0' }}>
              <MathView
                math={`\\begin{bmatrix} ${rCW[0][0]} & ${rCW[0][1]} \\\\ ${rCW[1][0]} & ${rCW[1][1]} \\end{bmatrix}^T = \\begin{bmatrix} ${rTranspose[0][0]} & ${rTranspose[0][1]} \\\\ ${rTranspose[1][0]} & ${rTranspose[1][1]} \\end{bmatrix}`}
              />
            </div>
            <p className="rubik-compare-note">
              Swapping rows and columns of <code>R</code> immediately gives the inverse counterclockwise rotation!
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
