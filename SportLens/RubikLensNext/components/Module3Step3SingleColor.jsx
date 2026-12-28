import React, { useState, useMemo } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Info } from 'lucide-react';
import { COLOR_MAP } from '../../RubikLens/utils/rubikCube.js';
import { MathView } from '../../../shared/ui/MathView.jsx';
import {
  BINARY_MASK_PRESETS,
  SINGLE_COLOR_PDF_CASES,
  computeBinaryMaskAnalysis
} from '../utils/patternEngine.js';

const CHECKER_MASK = BINARY_MASK_PRESETS.checkerboard.mask;

export default function Module3Step3SingleColor({ isAdvanced }) {
  const [activeCaseId, setActiveCaseId] = useState('exact');
  const [faceMatrix, setFaceMatrix] = useState(() =>
    SINGLE_COLOR_PDF_CASES.exact.face.map((r) => [...r])
  );
  const [targetColor, setTargetColor] = useState(1);

  const activeCase = SINGLE_COLOR_PDF_CASES[activeCaseId];
  const analysis = useMemo(
    () => computeBinaryMaskAnalysis(faceMatrix, targetColor, CHECKER_MASK),
    [faceMatrix, targetColor]
  );

  // All three PDF reference cases side-by-side summary
  const pdfComparisons = useMemo(() => {
    return Object.values(SINGLE_COLOR_PDF_CASES).map((c) => ({
      ...c,
      stats: computeBinaryMaskAnalysis(c.face, c.targetColor, CHECKER_MASK)
    }));
  }, []);

  const handleSelectCase = (id) => {
    setActiveCaseId(id);
    setTargetColor(SINGLE_COLOR_PDF_CASES[id].targetColor);
    setFaceMatrix(SINGLE_COLOR_PDF_CASES[id].face.map((r) => [...r]));
  };

  const handleCycleCell = (r, c) => {
    setFaceMatrix((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = (next[r][c] % 6) + 1;
      return next;
    });
  };

  return (
    <div className="rubik-step-stack">
      {/* Three PDF Reference Cases Comparison */}
      <div className="rubik-card">
        <div className="rubik-card-head">
          <div>
            <h3 className="rubik-card-title">Why 100% Coverage Alone Is Misleading</h3>
            <p className="rubik-card-sub">
              All three PDF configurations achieve <strong>100% coverage (s = 5)</strong> for White (1) with the
              checkerboard mask — click any case to inspect <code>D = B − P</code>.
            </p>
          </div>
          <button type="button" className="rubik-btn-secondary" onClick={() => handleSelectCase(activeCaseId)}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>Reset Case</span>
          </button>
        </div>

        <div className="rn-triple-col">
          {pdfComparisons.map((c) => {
            const isSel = activeCaseId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectCase(c.id)}
                className={`rn-case-card ${isSel ? 'active' : ''}`}
                aria-pressed={isSel}
              >
                <div className="rn-case-head">
                  <strong>{c.label}</strong>
                  <span className="rubik-feedback-badge">
                    {c.stats.coveragePct.toFixed(0)}%
                  </span>
                </div>
                <div className="rn-mini-3x3">
                  {c.face.flat().map((cid, idx) => {
                    const col = COLOR_MAP[cid];
                    return (
                      <span
                        key={idx}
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
                <span className={c.stats.isExactMaskMatch ? 'rn-tag-ok' : 'rn-tag-bad'}>
                  {c.stats.isExactMaskMatch ? 'D = 0 (Mask Match)' : 'D ≠ 0 (Extra +1)'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Difference Matrix Editor */}
      <div className="rubik-card">
        <div className="rubik-card-head compact">
          <div>
            <h3 className="rubik-card-title">Live Matrix Subtraction: D = B − P</h3>
            <p className="rubik-card-sub">
              {activeCase.description} Click any cell in the face below to edit its color (1–6).
            </p>
          </div>
          <div className="rubik-control-group">
            <span className="rubik-toolbar-label">Target:</span>
            <select
              value={targetColor}
              onChange={(e) => setTargetColor(Number(e.target.value))}
              className="rubik-select"
              aria-label="Target color for single-color recognition"
            >
              {[1, 2, 3, 4, 5, 6].map((cid) => (
                <option key={cid} value={cid}>
                  {COLOR_MAP[cid].name} ({cid})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rn-math-pipeline">
          {/* Editable Face */}
          <div className="rn-face-panel">
            <span className="rubik-mini-face-title">Face A (click to edit)</span>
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
                      aria-label={`Face row ${r + 1} col ${c + 1} color ${val} (${col.name})`}
                    >
                      {val}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <span className="rn-pipe-op">→</span>

          {/* Binary B */}
          <div className="rn-face-panel">
            <span className="rubik-mini-face-title">Binary B ({COLOR_MAP[targetColor].name} = 1)</span>
            <div className="rn-grid-3x3">
              {analysis.binaryB.map((row, r) =>
                row.map((val, c) => (
                  <div key={`${r}-${c}`} className={`rn-bin-cell ${val === 1 ? 'one' : 'zero'}`}>
                    {val}
                  </div>
                ))
              )}
            </div>
          </div>

          <span className="rn-pipe-op">−</span>

          {/* Mask P */}
          <div className="rn-face-panel">
            <span className="rubik-mini-face-title">Mask P</span>
            <div className="rn-grid-3x3">
              {CHECKER_MASK.map((row, r) =>
                row.map((val, c) => (
                  <div key={`${r}-${c}`} className={`rn-bin-cell ${val === 1 ? 'mask-one' : 'zero'}`}>
                    {val}
                  </div>
                ))
              )}
            </div>
          </div>

          <span className="rn-pipe-op">=</span>

          {/* Difference D = B - P */}
          <div className="rn-face-panel">
            <span className="rubik-mini-face-title">Difference D = B − P</span>
            <div className="rn-grid-3x3">
              {analysis.diffD.map((row, r) =>
                row.map((val, c) => (
                  <div
                    key={`${r}-${c}`}
                    className={`rn-diff-cell ${val === 1 ? 'plus' : val === -1 ? 'minus' : 'zero'}`}
                    aria-label={`Difference at row ${r + 1} col ${c + 1}: ${val}`}
                  >
                    {val === 1 ? '+1' : val}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Legend for D values */}
        <div className="rubik-legend-chips">
          <span className="rubik-color-chip">
            <span className="rn-dot zero" /> <strong>0</strong> = Position matches mask
          </span>
          <span className="rubik-color-chip">
            <span className="rn-dot plus" /> <strong>+1</strong> = Extra {COLOR_MAP[targetColor].name} sticker outside mask
          </span>
          <span className="rubik-color-chip">
            <span className="rn-dot minus" /> <strong>−1</strong> = Missing required {COLOR_MAP[targetColor].name} sticker
          </span>
        </div>

        {/* Exact Match Verdict */}
        <div className={analysis.isExactMaskMatch ? 'rubik-equivalence-bar' : 'rubik-diff-banner'} aria-live="polite">
          {analysis.isExactMaskMatch ? (
            <CheckCircle2 size={16} className="rubik-eq-icon" aria-hidden="true" />
          ) : (
            <XCircle size={16} className="rubik-diff-icon" aria-hidden="true" />
          )}
          <span>
            {analysis.isExactMaskMatch
              ? `Exact ${COLOR_MAP[targetColor].name}-mask match (D = 0₃ₓ₃). Note: other colors can still vary freely in the 0-mask positions!`
              : `Not an exact ${COLOR_MAP[targetColor].name}-mask match (coverage is ${analysis.coveragePct.toFixed(1)}%, yet D contains non-zero entries).`}
          </span>
        </div>

        {isAdvanced && (
          <div className="rubik-insight-strip">
            <Info size={15} className="rubik-insight-icon" aria-hidden="true" />
            <span>
              Single-color criterion: <MathView math={'D = B - P = 0_{3\\times 3}'} /> guarantees exact placement of
              color <code>{targetColor}</code>, but says nothing about the colors mapped to 0 — which is why Case 3
              still passes! Step 4 solves this with complementary masks.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
