export const SVG_PLANE_SIZE = 460;
export const SVG_PLANE_PADDING = 42;

/**
 * Creates coordinate-to-SVG and pointer-to-world projection helpers for GPSLens 2D planes.
 * @param {number} minCoord
 * @param {number} maxCoord
 * @param {number} [dragSnap=0.5]
 */
export function createPlaneProjector(minCoord, maxCoord, dragSnap = 0.5) {
  const size = SVG_PLANE_SIZE;
  const padding = SVG_PLANE_PADDING;
  const plotSize = size - padding * 2;
  const span = maxCoord - minCoord;

  const toSvgX = (x) => padding + ((x - minCoord) / span) * plotSize;
  const toSvgY = (y) => size - padding - ((y - minCoord) / span) * plotSize;

  const toWorldCoords = (svgElement, clientX, clientY) => {
    if (!svgElement) return null;
    const rect = svgElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    const svgX = ((clientX - rect.left) / rect.width) * size;
    const svgY = ((clientY - rect.top) / rect.height) * size;

    const rawX = minCoord + ((svgX - padding) / plotSize) * span;
    const rawY = minCoord + ((size - padding - svgY) / plotSize) * span;

    const clamped = (val) => Math.max(minCoord, Math.min(maxCoord, val));
    const snap = (val) =>
      dragSnap > 0 ? Math.round(clamped(val) / dragSnap) * dragSnap : Number(clamped(val).toFixed(2));

    return { x: snap(rawX), y: snap(rawY) };
  };

  return { size, padding, plotSize, span, toSvgX, toSvgY, toWorldCoords };
}

const LABEL_CANDIDATES = [
  { dx: 0, dy: -16, anchor: 'middle' },
  { dx: 0, dy: 24, anchor: 'middle' },
  { dx: 15, dy: 4, anchor: 'start' },
  { dx: -15, dy: 4, anchor: 'end' },
  { dx: 13, dy: -14, anchor: 'start' },
  { dx: -13, dy: -14, anchor: 'end' },
  { dx: 13, dy: 22, anchor: 'start' },
  { dx: -13, dy: 22, anchor: 'end' },
  { dx: 0, dy: -36, anchor: 'middle' },
  { dx: 0, dy: 42, anchor: 'middle' },
  { dx: 20, dy: -22, anchor: 'start' },
  { dx: -20, dy: -22, anchor: 'end' },
  { dx: 20, dy: 30, anchor: 'start' },
  { dx: -20, dy: 30, anchor: 'end' }
];

function rectOverlapArea(a, b, margin = 2) {
  const ox = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left) + margin);
  const oy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) + margin);
  return ox * oy;
}

/**
 * Deterministic greedy 2D label placer that avoids collisions with other labels,
 * marker circles, and plot boundaries.
 *
 * @param {Array<{ id: string, ax: number, ay: number, text: string, fontSize?: number, priority?: number }>} items
 * @param {Array<{ x: number, y: number, r: number }>} markerObstacles
 * @param {{ minX: number, maxX: number, minY: number, maxY: number }} bounds
 * @returns {Record<string, { x: number, y: number, anchor: 'start' | 'middle' | 'end' }>}
 */
export function placeSvgLabels(items, markerObstacles = [], bounds) {
  const sorted = [...items].sort((a, b) => (a.priority ?? 10) - (b.priority ?? 10));
  const placedBoxes = [];
  const placements = {};

  for (const item of sorted) {
    const fontSize = item.fontSize ?? 11;
    const charWidth = fontSize * 0.63;
    const width = Math.max(24, item.text.length * charWidth + 6);
    const height = fontSize + 5;

    let best = null;
    let bestScore = Infinity;

    for (let i = 0; i < LABEL_CANDIDATES.length; i++) {
      const cand = LABEL_CANDIDATES[i];
      let x = item.ax + cand.dx;
      let y = item.ay + cand.dy;

      // Compute horizontal span for anchor and clamp inside plot bounds
      let left =
        cand.anchor === 'middle' ? x - width / 2 : cand.anchor === 'start' ? x : x - width;
      let right = left + width;

      if (left < bounds.minX) {
        const shift = bounds.minX - left;
        left += shift;
        right += shift;
        x += shift;
      } else if (right > bounds.maxX) {
        const shift = right - bounds.maxX;
        left -= shift;
        right -= shift;
        x -= shift;
      }

      let top = y - height + 3;
      let bottom = y + 3;
      if (top < bounds.minY) {
        const shift = bounds.minY - top;
        top += shift;
        bottom += shift;
        y += shift;
      } else if (bottom > bounds.maxY) {
        const shift = bottom - bounds.maxY;
        top -= shift;
        bottom -= shift;
        y -= shift;
      }

      const box = { left, right, top, bottom };

      let labelPenalty = 0;
      for (const prev of placedBoxes) {
        labelPenalty += rectOverlapArea(box, prev, 3) * 100;
      }

      let markerPenalty = 0;
      for (const m of markerObstacles) {
        const mBox = {
          left: m.x - m.r,
          right: m.x + m.r,
          top: m.y - m.r,
          bottom: m.y + m.r
        };
        markerPenalty += rectOverlapArea(box, mBox, 2) * 12;
      }

      const score = labelPenalty + markerPenalty + i * 0.5;
      if (score < bestScore) {
        bestScore = score;
        best = { x, y, anchor: cand.anchor, box };
        if (labelPenalty === 0 && markerPenalty === 0) {
          break;
        }
      }
    }

    placedBoxes.push(best.box);
    placements[item.id] = { x: best.x, y: best.y, anchor: best.anchor };
  }

  return placements;
}
