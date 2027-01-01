import {
  LINEAR_LS_DEFAULTS,
  MAX_MULTI_SATELLITES,
  MULTI_SAT_EXTRA_COORDS
} from '../math/linearLeastSquares.js';

function deleteCoordKeys(record, idx) {
  const xKey = `${idx}-x`;
  const yKey = `${idx}-y`;
  if (!(xKey in record) && !(yKey in record)) return record;
  const next = { ...record };
  delete next[xKey];
  delete next[yKey];
  return next;
}

export function buildInitialMultiSatEntries() {
  return LINEAR_LS_DEFAULTS.satellites.map((s, i) => ({
    x: s.x,
    y: s.y,
    label: s.label,
    error: LINEAR_LS_DEFAULTS.errors[i] ?? 0
  }));
}

export function createInitialMultiSatState() {
  return {
    entries: buildInitialMultiSatEntries(),
    coordDrafts: {},
    coordErrors: {},
    announcement: ''
  };
}

/**
 * Pure reducer for Step 9 Section 9.10 multi-satellite state.
 * Keeps satellite entries, paired measurement errors, coordinate drafts/validation
 * errors, and live-region announcements strictly consistent across rapid queued
 * synchronous actions without reading stale closure state or triggering side effects.
 */
export function multiSatReducer(state, action) {
  switch (action.type) {
    case 'add': {
      if (state.entries.length >= MAX_MULTI_SATELLITES) return state;
      const extraIdx = state.entries.length - 4;
      const fallback =
        extraIdx >= 0 && extraIdx < MULTI_SAT_EXTRA_COORDS.length
          ? MULTI_SAT_EXTRA_COORDS[extraIdx]
          : { x: 3, y: 4 };
      const nextNum = state.entries.length + 1;
      const nextEntry = {
        x: fallback.x,
        y: fallback.y,
        label: `S${nextNum}`,
        error: 0
      };
      const entries = [...state.entries, nextEntry];
      return {
        ...state,
        entries,
        announcement: `Added satellite S${nextNum} at (${fallback.x}, ${fallback.y}). ${entries.length} satellites total.`
      };
    }

    case 'remove': {
      const { idx } = action;
      if (state.entries.length <= 2) return state;
      if (!Number.isInteger(idx) || idx < 0 || idx >= state.entries.length) return state;
      const removed = state.entries[idx];
      const entries = state.entries
        .filter((_, i) => i !== idx)
        .map((entry, i) => ({ ...entry, label: `S${i + 1}` }));
      return {
        entries,
        coordDrafts: {},
        coordErrors: {},
        announcement: `Removed satellite ${removed.label}. ${entries.length} satellites remain.`
      };
    }

    case 'applyPreset': {
      const { preset } = action;
      const entries = preset.satellites.map((s, i) => ({
        x: s.x,
        y: s.y,
        label: s.label,
        error: preset.errors[i] ?? 0
      }));
      return {
        entries,
        coordDrafts: {},
        coordErrors: {},
        announcement: `Loaded ${preset.label} preset with ${entries.length} satellites.`
      };
    }

    case 'reset':
      return {
        ...createInitialMultiSatState(),
        announcement: 'Satellite positions reset to their default coordinates.'
      };

    case 'setError': {
      const { idx, value } = action;
      if (!Number.isFinite(value) || !Number.isInteger(idx) || idx < 0 || idx >= state.entries.length) {
        return state;
      }
      if (state.entries[idx].error === value) return state;
      return {
        ...state,
        entries: state.entries.map((entry, i) => (i === idx ? { ...entry, error: value } : entry))
      };
    }

    case 'setCoordDraft': {
      const { idx, axis, rawValue, validation } = action;
      if (!Number.isInteger(idx) || idx < 0 || idx >= state.entries.length) return state;
      if (axis !== 'x' && axis !== 'y') return state;
      const key = `${idx}-${axis}`;
      const coordDrafts = { ...state.coordDrafts, [key]: rawValue };
      if (!validation.valid) {
        return {
          ...state,
          coordDrafts,
          coordErrors: { ...state.coordErrors, [key]: validation.message }
        };
      }
      const coordErrors =
        key in state.coordErrors
          ? Object.fromEntries(Object.entries(state.coordErrors).filter(([k]) => k !== key))
          : state.coordErrors;
      return {
        ...state,
        coordDrafts,
        coordErrors,
        entries: state.entries.map((entry, i) =>
          i === idx ? { ...entry, [axis]: validation.value } : entry
        )
      };
    }

    case 'moveTo': {
      const { idx, x, y } = action;
      const current = state.entries[idx];
      if (!current) return state;
      const entries = state.entries.map((entry, i) =>
        i === idx ? { ...entry, x, y } : entry
      );
      return {
        ...state,
        entries,
        coordDrafts: deleteCoordKeys(state.coordDrafts, idx),
        coordErrors: deleteCoordKeys(state.coordErrors, idx)
      };
    }

    case 'moveBy': {
      const { idx, dx, dy, clamp, format } = action;
      const current = state.entries[idx];
      if (!current) return state;
      const x = clamp(current.x + dx);
      const y = clamp(current.y + dy);
      if (x === current.x && y === current.y) return state;
      const entries = state.entries.map((entry, i) =>
        i === idx ? { ...entry, x, y } : entry
      );
      return {
        entries,
        coordDrafts: deleteCoordKeys(state.coordDrafts, idx),
        coordErrors: deleteCoordKeys(state.coordErrors, idx),
        announcement: `Satellite ${current.label} moved to X ${format(x)}, Y ${format(y)}.`
      };
    }

    default:
      return state;
  }
}
