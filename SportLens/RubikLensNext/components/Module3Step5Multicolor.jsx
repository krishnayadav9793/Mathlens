import React, { useState, useMemo } from 'react';
import { CheckCircle2, XCircle, RotateCcw, AlertCircle } from 'lucide-react';
import { COLOR_MAP } from '../../RubikLens/utils/rubikCube.js';
import { MathView } from '../../../shared/ui/MathView.jsx';
import {
  MULTICOLOR_PATTERNS,
  computeMulticolorAnalysis
} from '../utils/patternEngine.js';

export default function Module3Step5Multicolor({ isAdvanced }) {
  const [patternId, setPatternId] = useState('pdfThreeColor');
  const [actualFace, setActualFace] = useState(() =>
    MULTICOLOR_PATTERNS.pdfThreeColor.sampleMismatch.map((r) => [...r])
  );

  const activePattern = MULTICOLOR_PATTERNS[patternId];
  const analysis = useMemo(
    () => computeMulticolorAnalysis(actualFace, activePattern.reference),
    [actualFace, activePattern]
  );

  const handleSelectPattern = (id) => {
    setPatternId(id);
    setActualFace(MULTICOLOR_PATTERNS[id].sampleMismatch.map((r) => [...r]));
  };

  const handleCycleCell = (r, c) => {
    setActualFace((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = (next[r][c] % 6) + 1;
      return next;
    });
  };

  return (
    <div className="rubik-step-stack">
      {/* Controls */}
      <div className="rubik-card">
        <div className="rubik-card-head">
          <div>
            <h3 className="rubik-card-title">Multicolor Pattern Recognition (3+ Colors)</h3>
            <p className="rubik-card-sub">
              Preloaded with the PDF example: reference <code>P = [[1,2,1],[3,1,3],[1,2,1]]</code> and actual{' '}
              <code>A = [[1,2,1],[3,1,5],[1,2,1]]</code>. Click any cell in <strong>A</strong> to edit!
            </p>
          </div>
          <div className="rubik-action-cluster">
            <button
              type="button"
              className="rubik-btn-primary"
              onClick={() => setActualFace(activePattern.reference.map((r) => [...r]))}
            >
              Load Exact Match
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={() => setActualFace(activePattern.sampleMismatch.map((r) => [...r]))}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Load Mismatch Sample</span>
            </button>
          </div>
        </div>

        <div className="rubik-orbit-filter-row" role="tablist" aria-label="Select multicolor reference pattern">
          {Object.values(MULTICOLOR_PATTERNS).map((pat) => (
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

        <div className={analysis.directExactMatch ? 'rubik-equivalence-bar' : 'rubik-diff-banner'} aria-live="polite">
          {analysis.directExactMatch ? (
            <CheckCircle2 size={16} className="rubik-eq-icon" aria-hidden="true" />
          ) : (
            <XCircle size={16} className="rubik-diff-icon" aria-hidden="true" />
          )}
          <span>
            {analysis.directExactMatch
              ? 'Exact multicolor match! Both binary mask checks and direct subtraction D = A − P equal zero.'
              : `Mismatch detected at ${analysis.mismatchCount} cell(s). Both methods agree the face does not match P.`}
          </span>
        </div>
      </div>

      {/* Method B: Direct Comparison D = A - P */}
      <section className="rubik-card">
        <div className="rubik-card-head compact">
          <div>
            <h3 className="rubik-card-title">Direct Method: D = A − P</h3>
            <p className="rubik-card-sub">
              Subtract the reference matrix directly without building separate binary masks.
            </p>
          </div>
        </div>

        <div className="rn-math-pipeline">
          <div className="rn-face-panel">
            <span className="rubik-mini-face-title">Actual Face A (click to edit)</span>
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
                      aria-label={`Actual face row ${r + 1} col ${c + 1} color ${val} (${col.name})`}
                    >
                      {val}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <span className="rn-pipe-op">−</span>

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

          <span className="rn-pipe-op">=</span>

          <div className="rn-face-panel">
            <span className="rubik-mini-face-title">Difference D = A − P</span>
            <div className="rn-grid-3x3">
              {analysis.directDiff.map((row, r) =>
                row.map((val, c) => (
                  <div
                    key={`${r}-${c}`}
                    className={`rn-diff-cell ${val === 0 ? 'zero' : 'plus'}`}
                  >
                    {val > 0 ? `+${val}` : val}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Important Label Warning */}
        <div className="rubik-convention-note" role="note">
          <AlertCircle size={16} className="rubik-convention-icon" aria-hidden="true" />
          <div>
            <strong>Important: Numeric color IDs are categorical labels, NOT similarity distances!</strong>{' '}
            For example, Green (<code>5</code>) minus Red (<code>3</code>) equals <code>2</code> — that non-zero
            number tells us the stickers <strong>do not match</strong>, <em>not</em> that Green is “2 units away from
            Red.”
            {isAdvanced && (
              <span>
                {' '}For distance metrics, use Hamming count <MathView math={'\\sum \\mathbf{1}[A_{ij} \\neq P_{ij}]'} />{' '}
                or per-color binary residuals <MathView math={'D_c = B_c - P_c'} />.
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Method A: Per-Color Binary Masks */}
      <section className="rubik-card">
        <div className="rubik-card-head compact">
          <div>
            <h3 className="rubik-card-title">Binary Mask Method: One Mask &amp; Difference Matrix Per Color</h3>
            <p className="rubik-card-sub">
              Exact match requires every required color’s difference matrix to be zero (AND no extra unmodeled colors on the face).
            </p>
          </div>
        </div>

        <div className="rn-per-color-grid">
          {analysis.perColor.map((entry) => {
            const meta = COLOR_MAP[entry.colorId];
            return (
              <div key={entry.colorId} className="rn-per-color-card">
                <div className="rubik-card-head compact">
                  <span className="rubik-matrix-symbol">
                    <span
                      className="rubik-color-dot"
                      style={{ backgroundColor: meta.hex, borderColor: meta.borderHex }}
                      aria-hidden="true"
                    />
                    <strong>{meta.name} ({entry.colorId})</strong>
                  </span>
                  <span className={entry.exactMatch ? 'rn-tag-ok' : 'rn-tag-bad'}>
                    {entry.exactMatch ? 'D = 0' : 'D ≠ 0'}
                  </span>
                </div>

                <div className="rn-math-pipeline compact">
                  <div className="rn-face-panel">
                    <span className="rubik-mini-face-title">P_{entry.colorId}</span>
                    <div className="rn-mini-3x3">
                      {entry.P.flat().map((v, i) => (
                        <span key={i} className={`rn-bin-cell mini ${v === 1 ? 'mask-one' : 'zero'}`}>{v}</span>
                      ))}
                    </div>
                  </div>
                  <div className="rn-face-panel">
                    <span className="rubik-mini-face-title">D_{entry.colorId}</span>
                    <div className="rn-mini-3x3">
                      {entry.D.flat().map((v, i) => (
                        <span key={i} className={`rn-diff-cell mini ${v === 1 ? 'plus' : v === -1 ? 'minus' : 'zero'}`}>
                          {v === 1 ? '+1' : v}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
