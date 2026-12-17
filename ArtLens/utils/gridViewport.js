import { roundCoord } from '../math/shapes.js';

const GRID_STEPS = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];

/**
 * Selects a clean 1-2-5 adaptive tick step (with 0.5 for compact unit intervals)
 * so rendered Cartesian grids maintain ~5 to 10 readable lines per axis.
 */
export function selectAdaptiveGridStep(span) {
  const target = Math.max(0.5, span / 8.5);
  for (const step of GRID_STEPS) {
    if (step >= target * 0.85) return step;
  }
  return Math.ceil(span / 8 / 100) * 100;
}

/**
 * Snaps an axis window of `cells * step` width to exact `step` boundaries
 * centered on [lo, hi], returning { min, max } if both sides clear `minClearance`,
 * or null if more cells are needed.
 */
function fitAxisToGridCells(lo, hi, step, cells, minClearance, centerZero = false) {
  const totalSpan = cells * step;
  if (centerZero) {
    const start = roundCoord(-totalSpan / 2, 4);
    const end = roundCoord(totalSpan / 2, 4);
    // Keep zero-centered only if step-aligned when possible
    if (start <= lo - minClearance + 1e-6 && end >= hi + minClearance - 1e-6) {
      return { min: start, max: end };
    }
    return null;
  }

  const mid = (lo + hi) / 2;
  const center =
    cells % 2 === 0
      ? Math.round(mid / step) * step
      : (Math.round(mid / step - 0.5) + 0.5) * step;

  const start = roundCoord(center - totalSpan / 2, 4);
  const end = roundCoord(center + totalSpan / 2, 4);

  if (start <= lo - minClearance + 1e-6 && end >= hi + minClearance - 1e-6) {
    return { min: start, max: end };
  }
  return null;
}

/**
 * Computes a clean, symmetric 1:1 square viewport whose outer borders align to
 * grid cells so every cell across the canvas is uniform and unclipped.
 */
export function computeSquareGridViewport(
  bounds,
  { minSpan = 4, marginRatio = 0.14, centerOrigin = false } = {}
) {
  const rawMinX = Number.isFinite(bounds?.minX) ? bounds.minX : -2;
  const rawMaxX = Number.isFinite(bounds?.maxX) ? bounds.maxX : 2;
  const rawMinY = Number.isFinite(bounds?.minY) ? bounds.minY : -2;
  const rawMaxY = Number.isFinite(bounds?.maxY) ? bounds.maxY : 2;

  const effMinX = centerOrigin ? -Math.max(Math.abs(rawMinX), Math.abs(rawMaxX)) : rawMinX;
  const effMaxX = centerOrigin ? Math.max(Math.abs(rawMinX), Math.abs(rawMaxX)) : rawMaxX;
  const effMinY = centerOrigin ? -Math.max(Math.abs(rawMinY), Math.abs(rawMaxY)) : rawMinY;
  const effMaxY = centerOrigin ? Math.max(Math.abs(rawMinY), Math.abs(rawMaxY)) : rawMaxY;

  const rawWidth = Math.max(1, effMaxX - effMinX);
  const rawHeight = Math.max(1, effMaxY - effMinY);
  const padScale = 1 + marginRatio * 2;
  const neededSpan = Math.max(minSpan, rawWidth * padScale, rawHeight * padScale);

  const step = selectAdaptiveGridStep(neededSpan);
  const minClearance = Math.min(step * 0.45, Math.max(rawWidth, rawHeight) * marginRatio * 0.65);

  let cells = Math.max(4, Math.ceil(neededSpan / step));
  if (centerOrigin && cells % 2 !== 0) cells += 1;

  let xRange = null;
  let yRange = null;
  for (let guard = 0; guard < 12; guard++) {
    xRange = fitAxisToGridCells(effMinX, effMaxX, step, cells, minClearance, centerOrigin);
    yRange = fitAxisToGridCells(effMinY, effMaxY, step, cells, minClearance, centerOrigin);
    if (xRange && yRange) break;
    cells += centerOrigin ? 2 : 1;
  }

  if (!xRange || !yRange) {
    const cx = centerOrigin ? 0 : (effMinX + effMaxX) / 2;
    const cy = centerOrigin ? 0 : (effMinY + effMaxY) / 2;
    const fallbackSpan = cells * step;
    xRange = { min: roundCoord(cx - fallbackSpan / 2, 4), max: roundCoord(cx + fallbackSpan / 2, 4) };
    yRange = { min: roundCoord(cy - fallbackSpan / 2, 4), max: roundCoord(cy + fallbackSpan / 2, 4) };
  }

  const span = roundCoord(cells * step, 4);

  const buildTicks = (lo, hi) => {
    const start = Math.ceil(lo / step - 1e-6) * step;
    const end = Math.floor(hi / step + 1e-6) * step;
    const list = [];
    for (let v = start; v <= end + step * 1e-5 && list.length < 20; v += step) {
      const clean = roundCoord(v, 3);
      list.push(Object.is(clean, -0) ? 0 : clean);
    }
    return list;
  };

  return {
    minX: xRange.min,
    maxX: xRange.max,
    minY: yRange.min,
    maxY: yRange.max,
    span,
    step,
    xTicks: buildTicks(xRange.min, xRange.max),
    yTicks: buildTicks(yRange.min, yRange.max)
  };
}

/**
 * Hysteresis guard for square coordinate viewports: keeps the grid completely
 * constant during continuous slider drags while geometry sits comfortably
 * inside margins, preventing jittery grid jumping.
 */
export function stabilizeSquareGridViewport(
  prevViewport,
  bounds,
  { minSpan = 4, marginRatio = 0.14, centerOrigin = false, resetKey = null } = {}
) {
  if (!prevViewport || (resetKey !== null && prevViewport._resetKey !== resetKey)) {
    const vp = computeSquareGridViewport(bounds, { minSpan, marginRatio, centerOrigin });
    return resetKey !== null ? { ...vp, _resetKey: resetKey } : vp;
  }

  const edgeMargin = prevViewport.span * 0.035;
  const fits =
    bounds.minX >= prevViewport.minX + edgeMargin &&
    bounds.maxX <= prevViewport.maxX - edgeMargin &&
    bounds.minY >= prevViewport.minY + edgeMargin &&
    bounds.maxY <= prevViewport.maxY - edgeMargin;

  const rawWidth = Math.max(1, bounds.maxX - bounds.minX);
  const rawHeight = Math.max(1, bounds.maxY - bounds.minY);
  const usedFraction = Math.max(rawWidth, rawHeight) / prevViewport.span;

  if (fits && (usedFraction >= 0.34 || prevViewport.span <= minSpan + 1e-6)) {
    return prevViewport;
  }

  const vp = computeSquareGridViewport(bounds, { minSpan, marginRatio, centerOrigin });
  return resetKey !== null ? { ...vp, _resetKey: resetKey } : vp;
}

const SYMMETRIC_BOUND_BRACKETS = [4, 5, 6, 8, 10, 12, 16, 20, 25, 30, 40, 50, 60, 80, 100];

/**
 * Hysteresis guard for symmetric [-bound, +bound] canvases in Modules 2-3.
 */
export function stabilizeSymmetricBound(prevBound, requiredMaxAbs, minBound = 4) {
  const safeReq = Math.max(minBound, requiredMaxAbs);
  if (typeof prevBound === 'number' && prevBound >= minBound) {
    if (safeReq <= prevBound * 0.92 && (safeReq >= prevBound * 0.42 || prevBound <= minBound + 0.5)) {
      return prevBound;
    }
  }
  const target = safeReq * 1.14;
  return (
    SYMMETRIC_BOUND_BRACKETS.find((b) => b >= target) ??
    Math.ceil(target / 10) * 10
  );
}
