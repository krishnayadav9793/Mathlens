import React, { useState, useMemo } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Info } from 'lucide-react';
import { COLOR_MAP } from '../../RubikLens/utils/rubikCube.js';
import { MathView } from '../../../shared/ui/MathView.jsx';
import {
  BINARY_MASK_PRESETS,
  computeTwoColorAnalysis
} from '../utils/patternEngine.js';

const CHECKER_MASK = BINARY_MASK_PRESETS.checkerboard.mask;

function makeCheckerboard(c1, c2) {
  return CHECKER_MASK.map((row) => row.map((v) => (v === 1 ? c1 : c2)));
}

function makeMixedSecondary(c1, c2) {
  const others = [1, 2, 3, 4, 5, 6].filter((id) => id !== c1 && id !== c2);
  let k = 0;
  return CHECKER_MASK.map((row) =>
    row.map((v) => {
      if (v === 1) return c1;
      const picked = k === 0 ? c2 : others[(k - 1) % others.length];
      k++;
      return picked;
    })
  );
}

export default function Module3Step4TwoColor({ isAdvanced }) {
  const [color1, setColor1] = useState(1); // White
  const [color2, setColor2] = useState(2); // Yellow
  const [faceMatrix, setFaceMatrix] = useState(() => makeCheckerboard(1, 2));

  const analysis = useMemo(
    () => computeTwoColorAnalysis(faceMatrix, color1, color2, CHECKER_MASK),
    [faceMatrix, color1, color2]
  );

  const handleChangeColor1 = (next) => {
    setColor1(next);
    if (next === color2) {
      const alt = [1, 2, 3, 4, 5, 6].find((id) => id !== next) || 2;
      setColor2(alt);
    }
  };

  const handleChangeColor2 = (next) => {
    setColor2(next);
    if (next === color1) {
      const alt = [1, 2, 3, 4, 5, 6].find((id) => id !== next) || 1;
      setColor1(alt);
    }
  };

  const handleCycleCell = (r, c) => {
    setFaceMatrix((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = (next[r][c] % 6) + 1;
      return next;
    });
  };

  const c1Meta = COLOR_MAP[color1];
  const c2Meta = COLOR_MAP[color2];

  return (
    <div className="rubik-step-stack">
      {/* Controls */}
      <div className="rubik-card">
        <div className="rubik-card-head">
          <div>
            <h3 className="rubik-card-title">Complete Two-Color Pattern With Complementary Masks</h3>
            <p className="rubik-card-sub">
              Pick two distinct colors. A true checkerboard requires <strong>both</strong>{' '}
              <code>D₁ = B₁ − P₁ = 0</code> and <code>D₂ = B₂ − P₂ = 0</code> where{' '}
              <code>P₂ = J − P₁</code>.
            </p>
          </div>
          <div className="rubik-action-cluster">
            <button
              type="button"
              className="rubik-btn-primary"
              onClick={() => setFaceMatrix(makeCheckerboard(color1, color2))}
            >
              Load True Checkerboard
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={() => setFaceMatrix(makeMixedSecondary(color1, color2))}
            >
              Load Mixed Background
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={() => setFaceMatrix(makeCheckerboard(1, 2))}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="rubik-toolbar-row">
          <div className="rubik-control-group">
            <label className="rubik-select-label">
              <span>Color 1 (Mask P₁):</span>
              <select
                value={color1}
                onChange={(e) => handleChangeColor1(Number(e.target.value))}
                className="rubik-select"
                aria-label="Select first color"
              >
                {[1, 2, 3, 4, 5, 6].map((id) => (
                  <option key={id} value={id}>
                    {COLOR_MAP[id].name} ({id})
                  </option>
                ))}
              </select>
            </label>

            <label className="rubik-select-label">
              <span>Color 2 (Mask P₂ = J − P₁):</span>
              <select
                value={color2}
                onChange={(e) => handleChangeColor2(Number(e.target.value))}
                className="rubik-select"
                aria-label="Select second color"
              >
                {[1, 2, 3, 4, 5, 6].map((id) => (
                  <option key={id} value={id}>
                    {COLOR_MAP[id].name} ({id})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <span className="rubik-formula-pill">
            <MathView math={'P_1 + P_2 = J_{3\\times 3}'} />
          </span>
        </div>

        <div className={analysis.isExactTwoColorMatch ? 'rubik-equivalence-bar' : 'rubik-diff-banner'} aria-live="polite">
          {analysis.isExactTwoColorMatch ? (
            <CheckCircle2 size={16} className="rubik-eq-icon" aria-hidden="true" />
          ) : (
            <XCircle size={16} className="rubik-diff-icon" aria-hidden="true" />
          )}
          <span>
            {analysis.isExactTwoColorMatch
              ? `Exact ${c1Meta.name}–${c2Meta.name} checkerboard detected! Both D₁ = 0 and D₂ = 0 simultaneously.`
              : `Not a complete ${c1Meta.name}–${c2Meta.name} checkerboard (D₁ = 0: ${analysis.match1 ? 'Yes' : 'No'}, D₂ = 0: ${analysis.match2 ? 'Yes' : 'No'}).`}
          </span>
        </div>
      </div>

      {/* Editable Face + Complementary Masks Identity */}
      <div className="rubik-two-col">
        <section className="rubik-card">
          <h3 className="rubik-card-title">Editable Face A (click stickers to cycle 1–6)</h3>
          <div className="rn-center-grid">
            <div className="rn-grid-3x3">
              {faceMatrix.map((row, r) =>
                row.map((val, c) => {
                  const col = COLOR_MAP[val];
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => handleCycleCell(r, c)}
                      className="rn-sticker-btn"
                      style={{
                        backgroundColor: col.hex,
                        color: col.darkTextHex,
                        borderColor: col.borderHex
                      }}
                      aria-label={`Face cell row ${r + 1} col ${c + 1} color ${val} (${col.name})`}
                    >
                      {val}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </section>

        <section className="rubik-card">
          <h3 className="rubik-card-title">Complementary Masks: P₁ + P₂ = J</h3>
          <div className="rn-math-pipeline compact">
            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">P₁ ({c1Meta.name})</span>
              <div className="rn-mini-3x3">
                {analysis.P1.flat().map((v, i) => (
                  <span key={i} className={`rn-bin-cell mini ${v === 1 ? 'mask-one' : 'zero'}`}>
                    {v}
                  </span>
                ))}
              </div>
            </div>
            <span className="rn-pipe-op">+</span>
            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">P₂ ({c2Meta.name})</span>
              <div className="rn-mini-3x3">
                {analysis.P2.flat().map((v, i) => (
                  <span key={i} className={`rn-bin-cell mini ${v === 1 ? 'one' : 'zero'}`}>
                    {v}
                  </span>
                ))}
              </div>
            </div>
            <span className="rn-pipe-op">=</span>
            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">J (All Ones)</span>
              <div className="rn-mini-3x3">
                {[1, 1, 1, 1, 1, 1, 1, 1, 1].map((v, i) => (
                  <span key={i} className="rn-bin-cell mini hit">
                    {v}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Both Binary Matrices & Difference Matrices */}
      <div className="rubik-two-col">
        <section className="rubik-card">
          <div className="rubik-card-head compact">
            <h3 className="rubik-card-title">Color 1 Check: {c1Meta.name} ({color1})</h3>
            <span className={analysis.match1 ? 'rn-tag-ok' : 'rn-tag-bad'}>
              {analysis.match1 ? 'D₁ = 0' : 'D₁ ≠ 0'}
            </span>
          </div>
          <div className="rn-math-pipeline compact">
            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">B₁</span>
              <div className="rn-mini-3x3">
                {analysis.B1.flat().map((v, i) => (
                  <span key={i} className={`rn-bin-cell mini ${v === 1 ? 'one' : 'zero'}`}>{v}</span>
                ))}
              </div>
            </div>
            <span className="rn-pipe-op">−</span>
            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">P₁</span>
              <div className="rn-mini-3x3">
                {analysis.P1.flat().map((v, i) => (
                  <span key={i} className={`rn-bin-cell mini ${v === 1 ? 'mask-one' : 'zero'}`}>{v}</span>
                ))}
              </div>
            </div>
            <span className="rn-pipe-op">=</span>
            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">D₁</span>
              <div className="rn-mini-3x3">
                {analysis.D1.flat().map((v, i) => (
                  <span key={i} className={`rn-diff-cell mini ${v === 1 ? 'plus' : v === -1 ? 'minus' : 'zero'}`}>
                    {v === 1 ? '+1' : v}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="rubik-card">
          <div className="rubik-card-head compact">
            <h3 className="rubik-card-title">Color 2 Check: {c2Meta.name} ({color2})</h3>
            <span className={analysis.match2 ? 'rn-tag-ok' : 'rn-tag-bad'}>
              {analysis.match2 ? 'D₂ = 0' : 'D₂ ≠ 0'}
            </span>
          </div>
          <div className="rn-math-pipeline compact">
            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">B₂</span>
              <div className="rn-mini-3x3">
                {analysis.B2.flat().map((v, i) => (
                  <span key={i} className={`rn-bin-cell mini ${v === 1 ? 'one' : 'zero'}`}>{v}</span>
                ))}
              </div>
            </div>
            <span className="rn-pipe-op">−</span>
            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">P₂</span>
              <div className="rn-mini-3x3">
                {analysis.P2.flat().map((v, i) => (
                  <span key={i} className={`rn-bin-cell mini ${v === 1 ? 'mask-one' : 'zero'}`}>{v}</span>
                ))}
              </div>
            </div>
            <span className="rn-pipe-op">=</span>
            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">D₂</span>
              <div className="rn-mini-3x3">
                {analysis.D2.flat().map((v, i) => (
                  <span key={i} className={`rn-diff-cell mini ${v === 1 ? 'plus' : v === -1 ? 'minus' : 'zero'}`}>
                    {v === 1 ? '+1' : v}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {isAdvanced && (
        <div className="rubik-card">
          <div className="rubik-insight-strip">
            <Info size={15} className="rubik-insight-icon" aria-hidden="true" />
            <span>
              Because <MathView math={'P_1 + P_2 = J'} /> covers every position of the 3×3 matrix, requiring both{' '}
              <MathView math={'D_1 = 0'} /> and <MathView math={'D_2 = 0'} /> guarantees no third color can appear
              anywhere on the face.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
