/**
 * ArtLens UI Helpers
 * Pure color-contrast and slider step-precision utilities.
 */

function parseHexToRgb(hex) {
  if (typeof hex !== 'string') return null;
  const cleaned = hex.trim().replace(/^#/, '');
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? null : { r, g, b };
  }
  if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? null : { r, g, b };
  }
  return null;
}

/**
 * Returns a high-contrast foreground color (#0B0D12 or #FFFFFF) for any hex fill.
 */
export function getReadableTextColor(bgColor) {
  const rgb = parseHexToRgb(bgColor);
  if (!rgb) return '#FFFFFF';
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const luminance =
    0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
  return luminance > 0.36 ? '#0B0D12' : '#FFFFFF';
}

/**
 * Clamps a numeric slider value to [min, max] and rounds to the step precision
 * to prevent floating-point drift during continuous dragging.
 */
export function snapSliderValue(rawValue, min, max, step = 1) {
  const numeric = typeof rawValue === 'number' ? rawValue : parseFloat(rawValue);
  if (!Number.isFinite(numeric)) return min;
  const clamped = Math.max(min, Math.min(max, numeric));
  const stepStr = String(step);
  const dotIdx = stepStr.indexOf('.');
  const decimals = dotIdx === -1 ? 0 : stepStr.length - dotIdx - 1;
  const factor = 10 ** decimals;
  const rounded = Math.round(clamped * factor) / factor;
  return Object.is(rounded, -0) ? 0 : Math.max(min, Math.min(max, rounded));
}
