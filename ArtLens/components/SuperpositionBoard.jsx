import React, { useRef, useState, useCallback } from 'react';
import { GRID_MIN, GRID_MAX } from '../math/shapeAddition.js';
import { roundCoord, formatCoord } from '../math/shapes.js';
import { getReadableTextColor } from '../utils/colorContrast.js';

const SVG_SIZE = 500;
const PAD = 38;
const PLOT_SIZE = SVG_SIZE - PAD * 2;
const SPAN = GRID_MAX - GRID_MIN;

function toSvgX(x) {
  return PAD + ((x - GRID_MIN) / SPAN) * PLOT_SIZE;
}

function toSvgY(y) {
  return PAD + ((GRID_MAX - y) / SPAN) * PLOT_SIZE;
}

function fromSvgCoords(svgX, svgY) {
  const rawX = GRID_MIN + ((svgX - PAD) / PLOT_SIZE) * SPAN;
  const rawY = GRID_MAX - ((svgY - PAD) / PLOT_SIZE) * SPAN;
  const clamp = (v) => Math.max(-5.5, Math.min(5.5, roundCoord(Math.round(v * 4) / 4, 2)));
  return [clamp(rawX), clamp(rawY)];
}

function buildOutlinePath(pts) {
  if (!pts || pts.length < 2) return '';
  return (
    pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p[0])} ${toSvgY(p[1])}`).join(' ') + ' Z'
  );
}

const SuperpositionBoard = React.memo(function SuperpositionBoard({
  superposition,
  allShapes = [],
  selectedShapeId,
  overlapColor = '#F59E0B',
  viewMode = 'hybrid', // 'hybrid' | 'grid' | 'art'
  showAxes = true,
  showHandles = true,
  hoveredCell,
  onHoverCell,
  onSelectShape,
  onMoveShape
}) {
  const svgRef = useRef(null);
  const [dragShapeId, setDragShapeId] = useState(null);
  const [cursorCoords, setCursorCoords] = useState(null);

  const { gridSize, layers, resultantMatrix, contributorsGrid } = superposition;
  const cellPx = PLOT_SIZE / gridSize;

  const getBoardCoords = useCallback((clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const svgX = ((clientX - rect.left) / rect.width) * SVG_SIZE;
    const svgY = ((clientY - rect.top) / rect.height) * SVG_SIZE;
    return {
      coords: fromSvgCoords(svgX, svgY),
      svgX,
      svgY
    };
  }, []);

  const handlePointerMove = useCallback(
    (e) => {
      const res = getBoardCoords(e.clientX, e.clientY);
      if (!res) return;
      setCursorCoords(res.coords);

      const col = Math.floor(((res.svgX - PAD) / PLOT_SIZE) * gridSize);
      const row = Math.floor(((res.svgY - PAD) / PLOT_SIZE) * gridSize);
      if (row >= 0 && row < gridSize && col >= 0 && col < gridSize) {
        onHoverCell?.({ row, col });
      } else {
        onHoverCell?.(null);
      }

      if (dragShapeId && onMoveShape) {
        onMoveShape(dragShapeId, res.coords);
      }
    },
    [getBoardCoords, gridSize, onHoverCell, dragShapeId, onMoveShape]
  );

  const handlePointerUp = useCallback(() => {
    setDragShapeId(null);
  }, []);

  const ticks = [];
  for (let t = GRID_MIN; t <= GRID_MAX; t += 2) {
    ticks.push(t);
  }

  const showPixelCells = viewMode === 'hybrid' || viewMode === 'grid';
  const showSmoothCurves = viewMode === 'hybrid' || viewMode === 'art';

  return (
    <div className="art-board-wrapper">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
        className="art-board-svg"
        role="img"
        aria-label="Superposition Coordinate Plane and Common Pixel Grid"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          setDragShapeId(null);
          setCursorCoords(null);
          onHoverCell?.(null);
        }}
      >
        {/* Plot Background */}
        <rect
          x={PAD}
          y={PAD}
          width={PLOT_SIZE}
          height={PLOT_SIZE}
          rx={10}
          className="art-plot-bg"
        />

        {/* Common Pixel Grid Cells */}
        {showPixelCells &&
          resultantMatrix.map((rowArr, r) =>
            rowArr.map((sumVal, c) => {
              const owners = contributorsGrid[r][c] || [];
              const isHovered = hoveredCell && hoveredCell.row === r && hoveredCell.col === c;
              let fill = 'transparent';
              let fillOpacity = 0;

              if (owners.length === 1) {
                fill = layers[owners[0]]?.shape?.color || '#3B82F6';
                fillOpacity = viewMode === 'grid' ? 0.72 : 0.24;
              } else if (owners.length >= 2) {
                fill = overlapColor;
                fillOpacity = viewMode === 'grid' ? 0.88 : 0.56;
              }

              return (
                <g key={`cell-${r}-${c}`}>
                  <rect
                    x={PAD + c * cellPx}
                    y={PAD + r * cellPx}
                    width={cellPx}
                    height={cellPx}
                    fill={fill}
                    fillOpacity={fillOpacity}
                    stroke="var(--border-color)"
                    strokeWidth={isHovered ? 1.6 : 0.45}
                    strokeOpacity={isHovered ? 1 : 0.45}
                  />
                  {viewMode === 'grid' && sumVal > 0 && gridSize <= 17 && (
                    <text
                      x={PAD + (c + 0.5) * cellPx}
                      y={PAD + (r + 0.5) * cellPx + 3.2}
                      textAnchor="middle"
                      fontSize={gridSize >= 17 ? 8.5 : 10}
                      fontWeight={700}
                      fontFamily="var(--font-mono)"
                      fill={getReadableTextColor(fill)}
                      pointerEvents="none"
                    >
                      {sumVal}
                    </text>
                  )}
                </g>
              );
            })
          )}

        {/* Coordinate Axes & Tick Labels */}
        {showAxes && (
          <g pointerEvents="none">
            <line
              x1={toSvgX(0)}
              y1={PAD}
              x2={toSvgX(0)}
              y2={SVG_SIZE - PAD}
              className="art-axis-line"
            />
            <line
              x1={PAD}
              y1={toSvgY(0)}
              x2={SVG_SIZE - PAD}
              y2={toSvgY(0)}
              className="art-axis-line"
            />
            {ticks.map((t) => (
              <g key={`tick-${t}`}>
                <text x={toSvgX(t)} y={SVG_SIZE - PAD + 15} textAnchor="middle" className="art-tick-label">
                  {t}
                </text>
                <text x={PAD - 9} y={toSvgY(t) + 3.5} textAnchor="end" className="art-tick-label">
                  {t}
                </text>
              </g>
            ))}
            <text x={SVG_SIZE - PAD + 13} y={toSvgY(0) + 4} className="art-axis-title">
              x
            </text>
            <text x={toSvgX(0)} y={PAD - 12} textAnchor="middle" className="art-axis-title">
              y
            </text>
          </g>
        )}

        {/* Smooth Geometric Curves Overlay */}
        {showSmoothCurves &&
          layers.map(({ shape, outline }) => {
            const d = buildOutlinePath(outline);
            if (!d) return null;
            const isSelected = shape.id === selectedShapeId;
            return (
              <path
                key={`curve-${shape.id}`}
                d={d}
                fill={shape.filled || shape.type === 'dot' ? shape.color : 'none'}
                fillOpacity={shape.filled || shape.type === 'dot' ? 0.28 : 0}
                stroke={shape.color}
                strokeWidth={isSelected ? 3.2 : 2.3}
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{ cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectShape?.(shape.id);
                }}
              />
            );
          })}

        {/* Overlap Highlight Dots in Pure Art Mode */}
        {viewMode === 'art' &&
          resultantMatrix.map((rowArr, r) =>
            rowArr.map((_, c) => {
              const owners = contributorsGrid[r][c] || [];
              if (owners.length < 2) return null;
              return (
                <circle
                  key={`ov-${r}-${c}`}
                  cx={PAD + (c + 0.5) * cellPx}
                  cy={PAD + (r + 0.5) * cellPx}
                  r={Math.max(2.6, cellPx * 0.16)}
                  fill={overlapColor}
                  fillOpacity={0.85}
                  pointerEvents="none"
                />
              );
            })
          )}

        {/* Draggable Center Handles for Visible Shapes */}
        {showHandles &&
          allShapes
            .filter((s) => s.visible !== false)
            .map((shape, idx) => {
              const sx = toSvgX(shape.x);
              const sy = toSvgY(shape.y);
              const isSelected = shape.id === selectedShapeId;
              return (
                <g
                  key={`handle-${shape.id}`}
                  style={{ cursor: 'grab' }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    onSelectShape?.(shape.id);
                    setDragShapeId(shape.id);
                  }}
                >
                  {isSelected && (
                    <circle
                      cx={sx}
                      cy={sy}
                      r={11}
                      fill={shape.color}
                      fillOpacity={0.18}
                      stroke={shape.color}
                      strokeWidth={1.6}
                    />
                  )}
                  <circle
                    cx={sx}
                    cy={sy}
                    r={isSelected ? 5.2 : 4}
                    fill={shape.color}
                    stroke="var(--art-point-stroke)"
                    strokeWidth={1.5}
                  />
                  {isSelected && (
                    <text
                      x={shape.x > 3.1 ? sx - 9 : sx + 9}
                      y={shape.y > 4.5 ? sy + 14 : sy - 8}
                      textAnchor={shape.x > 3.1 ? 'end' : 'start'}
                      className="art-point-label"
                    >
                      S{idx + 1} ({formatCoord(shape.x)}, {formatCoord(shape.y)})
                    </text>
                  )}
                </g>
              );
            })}
      </svg>

      {/* Bottom Live Status Bar */}
      <div className="art-board-status-bar">
        <span>
          Drag any shape&apos;s center handle to reposition it on the common {gridSize} × {gridSize} grid.
        </span>
        <span className="art-hover-coords">
          {hoveredCell
            ? `Cell [${hoveredCell.row}, ${hoveredCell.col}] = ${resultantMatrix[hoveredCell.row]?.[hoveredCell.col] ?? 0}`
            : cursorCoords
              ? `Cursor: (${formatCoord(cursorCoords[0])}, ${formatCoord(cursorCoords[1])})`
              : `Grid: ${gridSize} × ${gridSize}`}
        </span>
      </div>
    </div>
  );
});

export default SuperpositionBoard;
