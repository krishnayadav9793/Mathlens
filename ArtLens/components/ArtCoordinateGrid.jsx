import React, { useId, useMemo } from 'react';
import { formatCoord } from '../math/shapes.js';
import { selectAdaptiveGridStep, computeSquareGridViewport } from '../utils/gridViewport.js';

export { selectAdaptiveGridStep, computeSquareGridViewport };

/**
 * Reusable SVG plot background, clipPath, and uniform symmetric 1-2-5 grid lines
 * with coordinate tick labels for ArtLens SVGs.
 */
export const ArtCoordinateGrid = React.memo(function ArtCoordinateGrid({
  svgSize = 500,
  pad = 42,
  viewport,
  showGrid = true,
  clipId: providedClipId,
  children
}) {
  const autoId = useId().replace(/:/g, '');
  const clipId = providedClipId || `art-plot-clip-${autoId}`;
  const plot = svgSize - pad * 2;

  const { minX, maxY, span, xTicks, yTicks } = viewport;

  const toSvgX = (x) => pad + ((x - minX) / span) * plot;
  const toSvgY = (y) => pad + ((maxY - y) / span) * plot;

  // Determine label stride so tick labels never overlap at tight spans
  const xLabelEvery = useMemo(() => (xTicks.length > 9 ? 2 : 1), [xTicks.length]);
  const yLabelEvery = useMemo(() => (yTicks.length > 9 ? 2 : 1), [yTicks.length]);

  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <rect x={pad} y={pad} width={plot} height={plot} rx={10} />
        </clipPath>
      </defs>

      <rect x={pad} y={pad} width={plot} height={plot} rx={10} className="art-plot-bg" />

      {showGrid && (
        <g pointerEvents="none">
          {xTicks.map((vx, idx) => {
            const sx = toSvgX(vx);
            const showLabel = idx % xLabelEvery === 0;
            const onBorder = sx <= pad + 0.5 || sx >= svgSize - pad - 0.5;
            return (
              <g key={`gx-${vx}`}>
                {!onBorder && (
                  <line
                    x1={sx}
                    y1={pad}
                    x2={sx}
                    y2={svgSize - pad}
                    className="art-grid-line"
                  />
                )}
                {showLabel && (
                  <text x={sx} y={svgSize - pad + 16} textAnchor="middle" className="art-tick-label">
                    {formatCoord(vx, 2)}
                  </text>
                )}
              </g>
            );
          })}
          {yTicks.map((vy, idx) => {
            const sy = toSvgY(vy);
            const showLabel = idx % yLabelEvery === 0;
            const onBorder = sy <= pad + 0.5 || sy >= svgSize - pad - 0.5;
            return (
              <g key={`gy-${vy}`}>
                {!onBorder && (
                  <line
                    x1={pad}
                    y1={sy}
                    x2={svgSize - pad}
                    y2={sy}
                    className="art-grid-line"
                  />
                )}
                {showLabel && (
                  <text x={pad - 8} y={sy + 3.5} textAnchor="end" className="art-tick-label">
                    {formatCoord(vy, 2)}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      )}

      <g clipPath={`url(#${clipId})`}>
        {children}
      </g>
    </>
  );
});

export default ArtCoordinateGrid;
