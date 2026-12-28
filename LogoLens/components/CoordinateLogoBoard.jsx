import React, { useRef, useState, useCallback } from 'react';

/**
 * Interactive 2D Cartesian SVG Board for LogoLens.
 * Renders grids, axes, multiple glyph layers, optional ghost layer,
 * labeled vertices (P₁, P₂…), and supports pointer-dragging vertices.
 */
export function CoordinateLogoBoard({
  layers = [],
  xMin = -2,
  xMax = 7,
  yMin = -1,
  yMax = 7,
  width = 480,
  height = 380,
  showGrid = true,
  showAxes = true,
  showLabels = false,
  showPoints = true,
  editableLayerIndex = -1,
  snapStep = 0.5,
  onVertexChange = null,
  extraSvg = null,
  ariaLabel = 'LogoLens coordinate plane'
}) {
  const svgRef = useRef(null);
  const [draggingIdx, setDraggingIdx] = useState(null);

  const pad = 34;
  const plotW = Math.max(40, width - pad * 2);
  const plotH = Math.max(40, height - pad * 2);
  const spanX = Math.max(1, xMax - xMin);
  const spanY = Math.max(1, yMax - yMin);

  const toSvgX = useCallback((x) => pad + ((x - xMin) / spanX) * plotW, [pad, xMin, spanX, plotW]);
  const toSvgY = useCallback((y) => pad + ((yMax - y) / spanY) * plotH, [pad, yMax, spanY, plotH]);

  const fromClientPoint = useCallback(
    (clientX, clientY) => {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return [0, 0];
      const sx = ((clientX - rect.left) / rect.width) * width;
      const sy = ((clientY - rect.top) / rect.height) * height;
      let wx = xMin + ((sx - pad) / plotW) * spanX;
      let wy = yMax - ((sy - pad) / plotH) * spanY;
      if (snapStep > 0) {
        wx = Math.round(wx / snapStep) * snapStep;
        wy = Math.round(wy / snapStep) * snapStep;
      }
      wx = Math.max(xMin, Math.min(xMax, Number(wx.toFixed(2))));
      wy = Math.max(yMin, Math.min(yMax, Number(wy.toFixed(2))));
      return [wx, wy];
    },
    [width, height, xMin, xMax, yMin, yMax, pad, plotW, plotH, spanX, spanY, snapStep]
  );

  const handlePointerMove = useCallback(
    (e) => {
      if (draggingIdx === null || !onVertexChange) return;
      const [wx, wy] = fromClientPoint(e.clientX, e.clientY);
      onVertexChange(draggingIdx, [wx, wy]);
    },
    [draggingIdx, onVertexChange, fromClientPoint]
  );

  const handlePointerUp = useCallback(() => {
    setDraggingIdx(null);
  }, []);

  const gridStep = spanX > 16 || spanY > 16 ? 2 : 1;
  const xTicks = [];
  for (let x = Math.ceil(xMin / gridStep) * gridStep; x <= xMax; x += gridStep) xTicks.push(x);
  const yTicks = [];
  for (let y = Math.ceil(yMin / gridStep) * gridStep; y <= yMax; y += gridStep) yTicks.push(y);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      className="logo-coord-board"
      role="img"
      aria-label={ariaLabel}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{ touchAction: draggingIdx !== null ? 'none' : 'auto' }}
    >
      {/* Grid */}
      {showGrid && (
        <g className="logo-grid-lines">
          {xTicks.map((x) => (
            <line key={`gx-${x}`} x1={toSvgX(x)} y1={toSvgY(yMin)} x2={toSvgX(x)} y2={toSvgY(yMax)} />
          ))}
          {yTicks.map((y) => (
            <line key={`gy-${y}`} x1={toSvgX(xMin)} y1={toSvgY(y)} x2={toSvgX(xMax)} y2={toSvgY(y)} />
          ))}
        </g>
      )}

      {/* Axes */}
      {showAxes && (
        <g className="logo-axes">
          {yMin <= 0 && yMax >= 0 && (
            <line x1={toSvgX(xMin)} y1={toSvgY(0)} x2={toSvgX(xMax)} y2={toSvgY(0)} className="logo-axis-line" />
          )}
          {xMin <= 0 && xMax >= 0 && (
            <line x1={toSvgX(0)} y1={toSvgY(yMin)} x2={toSvgX(0)} y2={toSvgY(yMax)} className="logo-axis-line" />
          )}
          {xTicks.map((x) => (
            <text
              key={`tx-${x}`}
              x={toSvgX(x)}
              y={toSvgY(yMin) + 16}
              textAnchor="middle"
              className="logo-axis-tick"
            >
              {x}
            </text>
          ))}
          {yTicks.map((y) => (
            <text
              key={`ty-${y}`}
              x={toSvgX(xMin) - 8}
              y={toSvgY(y) + 4}
              textAnchor="end"
              className="logo-axis-tick"
            >
              {y}
            </text>
          ))}
        </g>
      )}

      {/* Optional custom SVG overlay (e.g. wave curve, reflection line) */}
      {extraSvg && extraSvg({ toSvgX, toSvgY, xMin, xMax, yMin, yMax })}

      {/* Layers */}
      {layers.map((layer, layerIdx) => {
        const pts = layer.points || [];
        const edges = layer.edges || [];
        const stroke = layer.color || '#2563eb';
        const strokeWidth = layer.strokeWidth ?? 3.2;
        const opacity = layer.opacity ?? 1;
        const dash = layer.dashed ? '6 5' : undefined;
        const isEditable = layerIdx === editableLayerIndex && Boolean(onVertexChange);
        const showLayerPoints = layer.showPoints ?? showPoints;
        const showLayerLabels = layer.showLabels ?? showLabels;

        return (
          <g key={layer.id || `layer-${layerIdx}`} opacity={opacity}>
            {layer.filled && pts.length >= 3 && (
              <polygon
                points={pts.map(([x, y]) => `${toSvgX(x)},${toSvgY(y)}`).join(' ')}
                fill={layer.fillColor || stroke}
                fillOpacity={layer.fillOpacity ?? 0.22}
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeLinejoin="round"
              />
            )}

            {!layer.filled &&
              edges.map(([a, b], ei) => {
                const p1 = pts[a];
                const p2 = pts[b];
                if (!p1 || !p2) return null;
                return (
                  <line
                    key={`e-${ei}`}
                    x1={toSvgX(p1[0])}
                    y1={toSvgY(p1[1])}
                    x2={toSvgX(p2[0])}
                    y2={toSvgY(p2[1])}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={dash}
                  />
                );
              })}

            {showLayerPoints &&
              pts.map(([x, y], pi) => (
                <g key={`p-${pi}`}>
                  <circle
                    cx={toSvgX(x)}
                    cy={toSvgY(y)}
                    r={isEditable ? 6.5 : 4}
                    fill={isEditable ? '#f59e0b' : layer.pointColor || '#f59e0b'}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                    style={{ cursor: isEditable ? 'grab' : 'default' }}
                    onPointerDown={
                      isEditable
                        ? (e) => {
                            e.preventDefault();
                            setDraggingIdx(pi);
                          }
                        : undefined
                    }
                  />
                  {showLayerLabels && (
                    <text
                      x={toSvgX(x) + 8}
                      y={toSvgY(y) - 6}
                      className="logo-point-label"
                    >
                      P{pi + 1}
                    </text>
                  )}
                </g>
              ))}
          </g>
        );
      })}
    </svg>
  );
}

export default CoordinateLogoBoard;
