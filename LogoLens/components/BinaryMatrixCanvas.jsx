import React from 'react';

const COMP_PALETTE = [
  '#2563eb',
  '#d97706',
  '#059669',
  '#dc2626',
  '#7c3aed',
  '#0891b2',
  '#db2777',
  '#65a30d'
];

const HOLE_PALETTE = ['#f43f5e', '#fb923c', '#a855f7', '#06b6d4', '#facc15'];

/**
 * Renders binary (0/1), superposition (0/1/2), or topology-labeled grids cleanly via SVG.
 * Supports interactive click-to-toggle for small teaching matrices.
 */
export function BinaryMatrixCanvas({
  grid = [],
  componentLabels = null,
  holeLabels = null,
  showValues = false,
  showOverlay = false,
  onToggleCell = null,
  fgColor = '#1e293b',
  bgColor = '#f1f5f9',
  overlapColor = '#e11d48',
  maxSize = 260,
  gap = 1,
  label = null
}) {
  const rows = grid?.length || 0;
  const cols = grid?.[0]?.length || 0;
  if (rows === 0 || cols === 0) return null;

  const cellSize = Math.max(2, Math.floor(maxSize / Math.max(rows, cols)));
  const svgW = cols * cellSize;
  const svgH = rows * cellSize;
  const showText = showValues && cellSize >= 18;

  const getCellFill = (r, c, val) => {
    if (showOverlay && componentLabels?.[r]?.[c] > 0) {
      return COMP_PALETTE[(componentLabels[r][c] - 1) % COMP_PALETTE.length];
    }
    if (showOverlay && holeLabels?.[r]?.[c] > 0) {
      return HOLE_PALETTE[(holeLabels[r][c] - 1) % HOLE_PALETTE.length];
    }
    if (val === 2) return overlapColor;
    if (val >= 1) return fgColor;
    return bgColor;
  };

  return (
    <div className="logo-binary-wrap">
      {label && <div className="logo-binary-label">{label}</div>}
      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="logo-binary-svg"
        style={{ width: Math.min(maxSize, svgW), height: 'auto', maxWidth: '100%' }}
        role="img"
        aria-label={label || 'Binary matrix grid'}
      >
        {grid.map((row, r) =>
          row.map((val, c) => {
            const fill = getCellFill(r, c, val);
            const isHole = showOverlay && holeLabels?.[r]?.[c] > 0;
            const textFill = val >= 1 || isHole ? '#ffffff' : '#64748b';
            return (
              <g
                key={`${r}-${c}`}
                onClick={onToggleCell ? () => onToggleCell(r, c) : undefined}
                style={{ cursor: onToggleCell ? 'pointer' : 'default' }}
              >
                <rect
                  x={c * cellSize + gap * 0.5}
                  y={r * cellSize + gap * 0.5}
                  width={Math.max(1, cellSize - gap)}
                  height={Math.max(1, cellSize - gap)}
                  rx={cellSize >= 12 ? 3 : 0}
                  fill={fill}
                />
                {showText && (
                  <text
                    x={c * cellSize + cellSize / 2}
                    y={r * cellSize + cellSize / 2 + 4}
                    textAnchor="middle"
                    fontSize={Math.min(13, cellSize * 0.45)}
                    fontWeight="600"
                    fill={textFill}
                  >
                    {val}
                  </text>
                )}
              </g>
            );
          })
        )}
      </svg>
    </div>
  );
}

export default BinaryMatrixCanvas;
