import React from 'react';
import { STRAIGHT_LETTERS, CURVED_LETTERS, ALL_DIGITS } from '../math/glyphLibrary.js';

/**
 * Interactive selector bar/grid for A–Z (grouped into Straight & Curved) and 0–9.
 */
export function AlphabetPicker({
  mode = 'letters', // 'letters' | 'digits' | 'both'
  value = 'A',
  onChange,
  grouped = true
}) {
  const renderChip = (ch) => (
    <button
      key={ch}
      type="button"
      className={`logo-glyph-chip ${value === ch ? 'active' : ''}`}
      onClick={() => onChange && onChange(ch)}
    >
      {ch}
    </button>
  );

  return (
    <div className="logo-picker-wrap">
      {(mode === 'letters' || mode === 'both') &&
        (grouped ? (
          <>
            <div className="logo-picker-section">
              <span className="logo-picker-label">Straight-line Letters</span>
              <div className="logo-glyph-grid">{STRAIGHT_LETTERS.map(renderChip)}</div>
            </div>
            <div className="logo-picker-section">
              <span className="logo-picker-label">Curved Letters (Parametric)</span>
              <div className="logo-glyph-grid">{CURVED_LETTERS.map(renderChip)}</div>
            </div>
          </>
        ) : (
          <div className="logo-glyph-grid">
            {[...STRAIGHT_LETTERS, ...CURVED_LETTERS].sort().map(renderChip)}
          </div>
        ))}

      {(mode === 'digits' || mode === 'both') && (
        <div className="logo-picker-section">
          <span className="logo-picker-label">Digits (0–9)</span>
          <div className="logo-glyph-grid">{ALL_DIGITS.map(renderChip)}</div>
        </div>
      )}
    </div>
  );
}

export default AlphabetPicker;
