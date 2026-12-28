import React from 'react';
import { formatCoord } from '../../math/shapes.js';
import ArtCoordinateGrid from '../../components/ArtCoordinateGrid.jsx';

export const LOGO_SVG_SIZE = 500;
export const LOGO_PAD = 42;
export const LOGO_PLOT = LOGO_SVG_SIZE - LOGO_PAD * 2;

export function buildPolylinePoints(matrix, indices, toSvgX, toSvgY) {
  return indices
    .map((idx) => `${toSvgX(matrix[0][idx]).toFixed(2)},${toSvgY(matrix[1][idx]).toFixed(2)}`)
    .join(' ');
}

export function buildAllPolygonPoints(matrix, toSvgX, toSvgY) {
  if (!matrix || !matrix[0] || !matrix[0].length) return '';
  return matrix[0]
    .map((x, idx) => `${toSvgX(x).toFixed(2)},${toSvgY(matrix[1][idx]).toFixed(2)}`)
    .join(' ');
}

export function formatMatrixLatex(mat, label, maxCols = 7) {
  if (!mat || !mat[0] || !mat[0].length) return `${label} = [\\,]`;
  const n = mat[0].length;
  const showAll = n <= maxCols;
  const head = showAll ? n : 5;
  const xs = mat[0].slice(0, head).map((v) => formatCoord(v, 2));
  const ys = mat[1].slice(0, head).map((v) => formatCoord(v, 2));
  if (!showAll) {
    xs.push('\\dots', formatCoord(mat[0][n - 1], 2));
    ys.push('\\dots', formatCoord(mat[1][n - 1], 2));
  }
  return `${label} = \\begin{bmatrix} ${xs.join(' & ')} \\\\ ${ys.join(' & ')} \\end{bmatrix}`;
}

export function format2x2Latex(M, label) {
  return `${label} = \\begin{bmatrix} ${formatCoord(M[0][0], 2)} & ${formatCoord(M[0][1], 2)} \\\\ ${formatCoord(M[1][0], 2)} & ${formatCoord(M[1][1], 2)} \\end{bmatrix}`;
}

export function LogoGridAxes({ viewport, showGrid = true, children, svgRef, svgProps = {}, ariaLabel = 'LOGO Lens Canvas' }) {
  const toSvgX = (x) => LOGO_PAD + ((x - viewport.minX) / viewport.span) * LOGO_PLOT;
  const toSvgY = (y) => LOGO_PAD + ((viewport.maxY - y) / viewport.span) * LOGO_PLOT;
  const zeroX = toSvgX(0);
  const zeroY = toSvgY(0);
  const showXAxis = viewport.minY <= 0 && viewport.maxY >= 0;
  const showYAxis = viewport.minX <= 0 && viewport.maxX >= 0;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${LOGO_SVG_SIZE} ${LOGO_SVG_SIZE}`}
      className="art-board-svg"
      style={{ width: '100%', maxWidth: '500px', height: 'auto', ...(svgProps.style || {}) }}
      role="img"
      aria-label={ariaLabel}
      {...svgProps}
    >
      <ArtCoordinateGrid svgSize={LOGO_SVG_SIZE} pad={LOGO_PAD} viewport={viewport} showGrid={showGrid}>
        {showXAxis && (
          <line
            x1={LOGO_PAD}
            y1={zeroY}
            x2={LOGO_SVG_SIZE - LOGO_PAD}
            y2={zeroY}
            stroke="rgba(148, 163, 184, 0.4)"
            strokeWidth={1.25}
          />
        )}
        {showYAxis && (
          <line
            x1={zeroX}
            y1={LOGO_PAD}
            x2={zeroX}
            y2={LOGO_SVG_SIZE - LOGO_PAD}
            stroke="rgba(148, 163, 184, 0.4)"
            strokeWidth={1.25}
          />
        )}
        {typeof children === 'function' ? children({ toSvgX, toSvgY }) : children}
      </ArtCoordinateGrid>
    </svg>
  );
}
