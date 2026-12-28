import React, { useState, useMemo } from 'react';
import { RotateCcw, Info, HelpCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import { COLOR_MAP, FACE_META, FACE_KEYS } from '../../RubikLens/utils/rubikCube.js';
import { MathView } from '../../../shared/ui/MathView.jsx';
import {
  BINARY_MASK_PRESETS,
  computeBinaryMaskAnalysis
} from '../utils/patternEngine.js';

const DEFAULT_FACE = [
  [1, 2, 1],
  [2, 1, 2],
  [1, 2, 1]
];

export default function Module3Step2BinaryMasks({ isAdvanced }) {
  const [selectedFaceKey, setSelectedFaceKey] = useState('U');
  const [targetColor, setTargetColor] = useState(1); // White = 1
  const [maskPresetId, setMaskPresetId] = useState('checkerboard');
  const [mask, setMask] = useState(() => BINARY_MASK_PRESETS.checkerboard.mask.map((r) => [...r]));
  const [faceMatrix, setFaceMatrix] = useState(() => DEFAULT_FACE.map((r) => [...r]));
  const [showAnswer, setShowAnswer] = useState(false);

  const analysis = useMemo(
    () => computeBinaryMaskAnalysis(faceMatrix, targetColor, mask),
    [faceMatrix, targetColor, mask]
  );

  const handleCycleFaceCell = (r, c) => {
    setFaceMatrix((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = (next[r][c] % 6) + 1;
      return next;
    });
  };

  const handleToggleMaskCell = (r, c) => {
    setMaskPresetId('custom');
    setMask((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = next[r][c] === 1 ? 0 : 1;
      return next;
    });
  };

  const handleSelectMaskPreset = (id) => {
    setMaskPresetId(id);
    setMask(BINARY_MASK_PRESETS[id].mask.map((r) => [...r]));
  };

  const handleClearMask = () => {
    setMaskPresetId('custom');
    setMask([
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0]
    ]);
  };

  const targetMeta = COLOR_MAP[targetColor];

  return (
    <div className="rubik-step-stack">
      {/* Controls */}
      <div className="rubik-card">
        <div className="rubik-card-head">
          <div>
            <h3 className="rubik-card-title">Binary Mask &amp; Hadamard Product Analyzer</h3>
            <p className="rubik-card-sub">
              Click any sticker in <strong>Face A</strong> to cycle its color (1–6), or click any entry in{' '}
              <strong>Mask P</strong> to toggle 1/0 (including testing an empty mask).
            </p>
          </div>
          <button
            type="button"
            className="rubik-btn-secondary"
            onClick={() => {
              setFaceMatrix(DEFAULT_FACE.map((r) => [...r]));
              setTargetColor(1);
              handleSelectMaskPreset('checkerboard');
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Reset Example</span>
          </button>
        </div>

        <div className="rubik-toolbar-row">
          <div className="rubik-control-group">
            <span className="rubik-toolbar-label">Face Label:</span>
            <select
              value={selectedFaceKey}
              onChange={(e) => setSelectedFaceKey(e.target.value)}
              className="rubik-select"
              aria-label="Select cube face label"
            >
              {FACE_KEYS.map((fk) => (
                <option key={fk} value={fk}>
                  {fk} ({FACE_META[fk].colorName})
                </option>
              ))}
            </select>
          </div>

          <div className="rubik-control-group">
            <span className="rubik-toolbar-label">Target Color:</span>
            <div className="rubik-orbit-filter-row" role="radiogroup" aria-label="Target color">
              {[1, 2, 3, 4, 5, 6].map((cid) => {
                const col = COLOR_MAP[cid];
                return (
                  <button
                    key={cid}
                    type="button"
                    role="radio"
                    aria-checked={targetColor === cid}
                    onClick={() => setTargetColor(cid)}
                    className={`rubik-face-select-btn ${targetColor === cid ? 'active' : ''}`}
                  >
                    <span
                      className="rubik-color-dot"
                      style={{ backgroundColor: col.hex, borderColor: col.borderHex }}
                      aria-hidden="true"
                    />
                    <span>{col.name} ({cid})</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rubik-orbit-filter-row" role="group" aria-label="Pattern mask presets">
          <span className="rubik-toolbar-label">Mask Presets:</span>
          {Object.values(BINARY_MASK_PRESETS).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectMaskPreset(preset.id)}
              className={`rubik-orbit-btn ${maskPresetId === preset.id ? 'active' : ''}`}
              aria-pressed={maskPresetId === preset.id}
            >
              {preset.name}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClearMask}
            className="rubik-orbit-btn"
          >
            Empty Mask (All 0)
          </button>
        </div>
      </div>

      {/* Interactive Matrices Row: A -> B, P, H = B ⊙ P */}
      <div className="rubik-card">
        <div className="rn-math-pipeline">
          {/* Original Face A */}
          <div className="rn-face-panel">
            <span className="rubik-mini-face-title">Face A ({selectedFaceKey}) — click to edit</span>
            <div className="rn-grid-3x3">
              {faceMatrix.map((row, r) =>
                row.map((val, c) => {
                  const col = COLOR_MAP[val];
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => handleCycleFaceCell(r, c)}
                      className="rn-sticker-btn"
                      style={{
                        backgroundColor: col.hex,
                        color: col.darkTextHex,
                        borderColor: col.borderHex
                      }}
                      aria-label={`Face cell row ${r + 1} col ${c + 1}, color ${val} (${col.name})`}
                    >
                      {val}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <span className="rn-pipe-op">→</span>

          {/* Binary Matrix B */}
          <div className="rn-face-panel">
            <span className="rubik-mini-face-title">Binary B ({targetMeta.name} = 1)</span>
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

          <span className="rn-pipe-op">⊙</span>

          {/* Editable Mask P */}
          <div className="rn-face-panel">
            <span className="rubik-mini-face-title">Mask P — click to toggle</span>
            <div className="rn-grid-3x3">
              {mask.map((row, r) =>
                row.map((val, c) => (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => handleToggleMaskCell(r, c)}
                    className={`rn-bin-cell clickable ${val === 1 ? 'mask-one' : 'zero'}`}
                    aria-label={`Mask cell row ${r + 1} col ${c + 1}, value ${val}`}
                  >
                    {val}
                  </button>
                ))
              )}
            </div>
          </div>

          <span className="rn-pipe-op">=</span>

          {/* Hadamard Product H */}
          <div className="rn-face-panel">
            <span className="rubik-mini-face-title">Hadamard H = B ⊙ P</span>
            <div className="rn-grid-3x3">
              {analysis.hadamardH.map((row, r) =>
                row.map((val, c) => (
                  <div key={`${r}-${c}`} className={`rn-bin-cell ${val === 1 ? 'hit' : 'zero'}`}>
                    {val}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="rn-metrics-grid">
          <div className="rn-metric-card">
            <span className="rubik-counter-lbl">Frobenius Inner Product</span>
            <strong className="rn-metric-val">s = {analysis.frobeniusS}</strong>
            <span className="rubik-card-sub">
              <MathView math={'s = \\sum_{i,j} B_{ij} P_{ij}'} />
            </span>
          </div>
          <div className="rn-metric-card">
            <span className="rubik-counter-lbl">Required Positions in Mask</span>
            <strong className="rn-metric-val">ΣP = {analysis.maskTotal}</strong>
            <span className="rubik-card-sub">Count of 1s inside mask P</span>
          </div>
          <div className="rn-metric-card highlight">
            <span className="rubik-counter-lbl">Pattern Coverage Score</span>
            <strong className="rn-metric-val">
              {analysis.isEmptyMask ? 'Undefined (0 / 0)' : `${analysis.coveragePct.toFixed(1)}%`}
            </strong>
            <span className="rubik-card-sub">
              <MathView math={'S = 100 \\cdot \\frac{s}{\\sum P_{ij}}'} />
            </span>
          </div>
        </div>

        {analysis.isEmptyMask && (
          <div className="rubik-diff-banner" role="alert">
            <AlertCircle size={16} className="rubik-diff-icon" aria-hidden="true" />
            <span>
              <strong>Empty mask detected (ΣP = 0):</strong> Coverage cannot be divided by zero, so it is safely
              reported as Undefined. Select a preset or toggle at least one 1 in mask P.
            </span>
          </div>
        )}

        {isAdvanced && (
          <div className="rubik-insight-strip">
            <Info size={15} className="rubik-insight-icon" aria-hidden="true" />
            <span>
              The Hadamard product <MathView math={'H = B \\odot P'} /> multiplies entrywise, so wherever{' '}
              <MathView math={'P_{ij} = 0'} />, extra target-color stickers in <MathView math={'B'} /> are multiplied
              by 0 and disappear from the sum <MathView math={'s'} />!
            </span>
          </div>
        )}
      </div>

      {/* Guiding Question */}
      <div className="rubik-card">
        <div className="rubik-prompt-card open">
          <button
            type="button"
            className="rubik-prompt-trigger"
            onClick={() => setShowAnswer((v) => !v)}
            aria-expanded={showAnswer}
          >
            <span>
              <HelpCircle size={15} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6 }} aria-hidden="true" />
              Does a 100% pattern coverage score always guarantee an exact pattern match?
            </span>
            <span className="rubik-prompt-toggle-tag">{showAnswer ? 'Hide' : 'Reveal Answer'}</span>
          </button>
          {showAnswer && (
            <div className="rubik-prompt-answer">
              <CheckCircle2 size={15} className="rubik-eq-icon" aria-hidden="true" />
              <span>
                <strong>No!</strong> Try filling all 9 cells of Face A with White (1). Coverage is still{' '}
                <strong>100%</strong> because multiplying by 0 in mask P ignores extra target-color stickers outside
                the mask. Step 3 solves this with the difference matrix <code>D = B − P</code>.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
