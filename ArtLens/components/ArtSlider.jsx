import React, { useCallback } from 'react';
import { snapSliderValue } from '../utils/colorContrast.js';

/**
 * Smooth, theme-aware range slider for ArtLens.
 * Syncs --art-slider-pct with the clamped value and avoids CSS transition lag.
 */
const ArtSlider = React.memo(function ArtSlider({
  label,
  valueDisplay,
  value,
  min,
  max,
  step = 1,
  onChange,
  disabled = false,
  ariaLabel,
  className = '',
  style
}) {
  const span = max - min;
  const clamped = Math.max(min, Math.min(max, Number(value) || 0));
  const pct = span > 0 ? Math.max(0, Math.min(100, ((clamped - min) / span) * 100)) : 0;

  const handleChange = useCallback(
    (e) => {
      if (disabled || !onChange) return;
      onChange(snapSliderValue(e.target.value, min, max, step));
    },
    [disabled, onChange, min, max, step]
  );

  return (
    <div className={`art-slider-group ${disabled ? 'is-disabled' : ''} ${className}`} style={style}>
      {(label || valueDisplay !== undefined) && (
        <div className="art-slider-label-row">
          <span>{label}</span>
          {valueDisplay !== undefined && <span className="art-slider-val">{valueDisplay}</span>}
        </div>
      )}
      <input
        type="range"
        className="art-slider"
        min={min}
        max={max}
        step={step}
        value={clamped}
        disabled={disabled}
        onChange={handleChange}
        aria-label={ariaLabel || (typeof label === 'string' ? label : undefined)}
        style={{ '--art-slider-pct': `${pct}%` }}
      />
    </div>
  );
});

export { ArtSlider };
export default ArtSlider;
