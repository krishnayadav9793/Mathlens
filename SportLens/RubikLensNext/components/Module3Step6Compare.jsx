import React, { useState, useMemo } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Sparkles, Info, Scale } from 'lucide-react';
import { COLOR_MAP, rotateFaceMatrixCW } from '../../RubikLens/utils/rubikCube.js';
import {
  MULTICOLOR_PATTERNS,
  computeMulticolorAnalysis,
  findBestD4Match,
  reflectHorizontal3x3
} from '../utils/patternEngine.js';

const FUTURE_QUESTIONS = [
  'Detect a small pattern within a 1000 × 1000 matrix?',
  'Identify thousands of patterns simultaneously?',
  'Recognize a pattern that is rotated, reflected, or partially distorted?',
  'Identify the closest matching pattern when an exact match does not exist?',
  'Recognize the same geometrical arrangement irrespective of its colors?'
];

export default function Module3Step6Compare({ isAdvanced }) {
  const [method, setMethod] = useState('both'); // 'binary' | 'direct' | 'both'
  const [patternId, setPatternId] = useState('pdfThreeColor');
  const [actualFace, setActualFace] = useState(() =>
    rotateFaceMatrixCW(MULTICOLOR_PATTERNS.pdfThreeColor.reference)
  );

  const activePattern = MULTICOLOR_PATTERNS[patternId];
  const analysis = useMemo(
    () => computeMulticolorAnalysis(actualFace, activePattern.reference),
    [actualFace, activePattern]
  );

  const d4Result = useMemo(
    () => findBestD4Match(actualFace, activePattern.reference),
    [actualFace, activePattern]
  );

  const handleCycleCell = (r, c) => {
    setActualFace((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = (next[r][c] % 6) + 1;
      return next;
    });
  };

  return (
    <div className="rubik-step-stack">
      {/* Method Toggle & Reference Selector */}
      <div className="rubik-card">
        <div className="rubik-card-head">
          <div>
            <h3 className="rubik-card-title">
              <Scale size={16} aria-hidden="true" />
              <span>Compare Binary Mask vs Direct Matrix Comparison</span>
            </h3>
            <p className="rubik-card-sub">
              Test exact matches, single-sticker edits, and rotated/reflected patterns (D₄ symmetry demo).
            </p>
          </div>
          <div className="rubik-pill-toggle" role="tablist" aria-label="Choose comparison method">
            {[
              { id: 'both', label: 'Compare Both' },
              { id: 'binary', label: 'Binary Masks' },
              { id: 'direct', label: 'Direct A − P' }
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={method === m.id}
                onClick={() => setMethod(m.id)}
                className={`rubik-pill-btn ${method === m.id ? 'active' : ''}`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rubik-toolbar-row">
          <div className="rubik-orbit-filter-row" role="group" aria-label="Reference pattern">
            {Object.values(MULTICOLOR_PATTERNS).map((pat) => (
              <button
                key={pat.id}
                type="button"
                className={`rubik-orbit-btn ${patternId === pat.id ? 'active' : ''}`}
                onClick={() => {
                  setPatternId(pat.id);
                  setActualFace(pat.reference.map((r) => [...r]));
                }}
              >
                {pat.name}
              </button>
            ))}
          </div>

          <div className="rubik-action-cluster">
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={() => setActualFace((prev) => rotateFaceMatrixCW(prev))}
            >
              Rotate A 90° CW
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={() => setActualFace((prev) => reflectHorizontal3x3(prev))}
            >
              Flip A Horizontally
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={() => setActualFace(activePattern.reference.map((r) => [...r]))}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset Exact</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Face A vs Reference P */}
      <div className="rubik-two-col">
        <section className="rubik-card">
          <div className="rn-math-pipeline compact">
            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">Face A (click to edit)</span>
              <div className="rn-grid-3x3">
                {actualFace.map((row, r) =>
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
                      >
                        {val}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">Reference P</span>
              <div className="rn-grid-3x3">
                {activePattern.reference.flat().map((val, idx) => {
                  const col = COLOR_MAP[val];
                  return (
                    <div
                      key={idx}
                      className="rn-sticker-cell"
                      style={{
                        backgroundColor: col.hex,
                        color: col.darkTextHex,
                        borderColor: col.borderHex
                      }}
                    >
                      {val}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className={analysis.directExactMatch ? 'rubik-equivalence-bar' : 'rubik-diff-banner'}>
            {analysis.directExactMatch ? (
              <CheckCircle2 size={16} className="rubik-eq-icon" aria-hidden="true" />
            ) : (
              <XCircle size={16} className="rubik-diff-icon" aria-hidden="true" />
            )}
            <span>
              Exact Unrotated Match: <strong>{analysis.directExactMatch ? 'Yes (0 mismatches)' : `No (${analysis.mismatchCount} mismatches)`}</strong>.
              {' '}Best D₄ Symmetry Match: <strong>{d4Result.best.label}</strong> ({d4Result.best.mismatches} mismatches).
            </span>
          </div>
        </section>

        {/* Active Method Result Panel */}
        <section className="rubik-card">
          {(method === 'direct' || method === 'both') && (
            <div className="rn-method-block">
              <div className="rubik-card-head compact">
                <h4 className="rubik-card-title">Direct Method (D = A − P)</h4>
                <span className={analysis.directExactMatch ? 'rn-tag-ok' : 'rn-tag-bad'}>
                  {analysis.directExactMatch ? 'EXACT' : `${analysis.mismatchCount} mismatch`}
                </span>
              </div>
              <div className="rn-mini-3x3">
                {analysis.directDiff.flat().map((v, i) => (
                  <span key={i} className={`rn-diff-cell mini ${v === 0 ? 'zero' : 'plus'}`}>
                    {v > 0 ? `+${v}` : v}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(method === 'binary' || method === 'both') && (
            <div className="rn-method-block">
              <div className="rubik-card-head compact">
                <h4 className="rubik-card-title">Binary Masks (One per Color)</h4>
                <span className={analysis.maskExactMatch ? 'rn-tag-ok' : 'rn-tag-bad'}>
                  {analysis.maskExactMatch ? 'ALL ZERO' : 'NON-ZERO'}
                </span>
              </div>
              <div className="rubik-legend-chips">
                {analysis.perColor.map((entry) => (
                  <span key={entry.colorId} className="rubik-color-chip">
                    <span
                      className="rubik-color-dot"
                      style={{
                        backgroundColor: COLOR_MAP[entry.colorId].hex,
                        borderColor: COLOR_MAP[entry.colorId].borderHex
                      }}
                    />
                    <span>
                      {COLOR_MAP[entry.colorId].name}: <strong>{entry.exactMatch ? 'D=0' : 'D≠0'}</strong>
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="rubik-insight-strip">
            <Info size={14} className="rubik-insight-icon" aria-hidden="true" />
            <span>
              {isAdvanced
                ? 'Both methods decide exact equality identically (D = 0 iff every D_c = 0 and all entries belong to the reference palette). Binary masks also isolate per-color coverage and partial errors.'
                : 'For a tiny 3×3 grid, eyes are fast — but on 15×15 or 1000×1000 grids, matrix subtraction and masks let computers spot every mismatch instantly.'}
            </span>
          </div>
        </section>
      </div>

      {/* D4 Rotation & Reflection Symmetry Table */}
      <section className="rubik-card">
        <h3 className="rubik-card-title">
          <Sparkles size={16} aria-hidden="true" />
          <span>Symmetry Check: All 8 Rotations &amp; Reflections (D₄)</span>
        </h3>
        <div className="rn-d4-grid">
          {d4Result.results.map((sym) => (
            <div
              key={sym.id}
              className={`rn-d4-card ${sym.exact ? 'exact' : ''} ${d4Result.best.id === sym.id ? 'best' : ''}`}
            >
              <div className="rn-case-head">
                <strong>{sym.label}</strong>
                <span className={sym.exact ? 'rn-tag-ok' : 'rn-tag-bad'}>
                  {sym.mismatches} diff
                </span>
              </div>
              <div className="rn-mini-3x3">
                {sym.matrix.flat().map((cid, i) => {
                  const col = COLOR_MAP[cid];
                  return (
                    <span
                      key={i}
                      className="rubik-mini-cell"
                      style={{
                        backgroundColor: col.hex,
                        color: col.darkTextHex,
                        borderColor: col.borderHex
                      }}
                    >
                      {cid}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Future Extension Questions from PDF Page 18 */}
      <section className="rubik-card">
        <h3 className="rubik-card-title">Why Systematic Pattern Math Matters (Future Extensions)</h3>
        <p className="rubik-card-sub">
          For a 3×3 face, visual inspection is easy — but how do algorithms handle larger and noisier problems?
        </p>
        <ul className="rn-future-list">
          {FUTURE_QUESTIONS.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
