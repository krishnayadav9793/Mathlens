import React, { useRef, useState, useCallback, useId } from 'react';
import { BOARD_MIN, BOARD_MAX, clampCoord, roundCoord, formatCoord } from '../math/shapes.js';

const SVG_SIZE = 500;
const PAD = 38;
const PLOT_SIZE = SVG_SIZE - PAD * 2;
const SPAN = BOARD_MAX - BOARD_MIN;

function toSvgX(x) {
  return PAD + ((x - BOARD_MIN) / SPAN) * PLOT_SIZE;
}

function toSvgY(y) {
  return PAD + ((BOARD_MAX - y) / SPAN) * PLOT_SIZE;
}

function fromSvgCoords(svgX, svgY, snapStep = 0.5) {
  const rawX = BOARD_MIN + ((svgX - PAD) / PLOT_SIZE) * SPAN;
  const rawY = BOARD_MAX - ((svgY - PAD) / PLOT_SIZE) * SPAN;
  const snap = (v) =>
    snapStep > 0 ? roundCoord(Math.round(v / snapStep) * snapStep, 2) : roundCoord(v, 2);
  return [clampCoord(snap(rawX), -5.5, 5.5), clampCoord(snap(rawY), -5.5, 5.5)];
}

const RING_COLORS = ['#C59B67', '#697951', '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6'];

export default function CoordinateArtBoard({
  mode = 'point',
  points = [],
  rings = null,
  selectedIndex = 0,
  center = [0, 0],
  connectPoints = true,
  closeLoop = false,
  showGrid = true,
  showVectors = false,
  showLabels = true,
  onSelectPoint,
  onMovePoint,
  onAddPoint,
  onMoveCenter
}) {
  const svgRef = useRef(null);
  const uid = useId().replace(/:/g, '');
  const [dragTarget, setDragTarget] = useState(null); // { type: 'point', index } | { type: 'center' }
  const [hoverCoords, setHoverCoords] = useState(null);

  const isDirectEditable = mode === 'point' || mode === 'line' || mode === 'custom';

  const getBoardCoordsFromEvent = useCallback((clientX, clientY, snapStep = 0.5) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const svgX = ((clientX - rect.left) / rect.width) * SVG_SIZE;
    const svgY = ((clientY - rect.top) / rect.height) * SVG_SIZE;
    return fromSvgCoords(svgX, svgY, snapStep);
  }, []);

  const handlePointerMove = useCallback(
    (e) => {
      const coords = getBoardCoordsFromEvent(e.clientX, e.clientY, 0.5);
      if (!coords) return;
      setHoverCoords(coords);

      if (!dragTarget) return;
      if (dragTarget.type === 'point' && onMovePoint) {
        onMovePoint(dragTarget.index, coords);
      } else if (dragTarget.type === 'center' && onMoveCenter) {
        onMoveCenter(coords);
      }
    },
    [dragTarget, getBoardCoordsFromEvent, onMovePoint, onMoveCenter]
  );

  const handlePointerUp = useCallback(() => {
    setDragTarget(null);
  }, []);

  const handleBoardClick = useCallback(
    (e) => {
      if (dragTarget) return;
      if (e.target.closest('[data-draggable="true"]')) return;
      const coords = getBoardCoordsFromEvent(e.clientX, e.clientY, 0.5);
      if (!coords) return;

      if (mode === 'point' && onMovePoint) {
        onMovePoint(0, coords);
      } else if (mode === 'line' && onMovePoint) {
        onMovePoint(selectedIndex, coords);
      } else if (mode === 'custom' && onAddPoint) {
        onAddPoint(coords);
      } else if (!isDirectEditable && onMoveCenter) {
        onMoveCenter(coords);
      }
    },
    [dragTarget, getBoardCoordsFromEvent, mode, selectedIndex, isDirectEditable, onMovePoint, onAddPoint, onMoveCenter]
  );

  const ticks = [];
  for (let t = BOARD_MIN; t <= BOARD_MAX; t++) {
    ticks.push(t);
  }

  const buildPathD = (pts, close = false) => {
    if (!pts || pts.length < 2) return '';
    const cmds = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p[0])} ${toSvgY(p[1])}`);
    if (close && pts.length >= 3) cmds.push('Z');
    return cmds.join(' ');
  };

  return (
    <div className="art-board-wrapper">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
        className="art-board-svg"
        role="img"
        aria-label="Interactive 2D Cartesian Art Plane"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          setDragTarget(null);
          setHoverCoords(null);
        }}
        onClick={handleBoardClick}
      >
        <defs>
          <marker
            id={`art-vec-${uid}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--accent-primary, #C59B67)" />
          </marker>
        </defs>

        {/* Plot Background */}
        <rect
          x={PAD}
          y={PAD}
          width={PLOT_SIZE}
          height={PLOT_SIZE}
          rx={10}
          className="art-plot-bg"
        />

        {/* Grid Lines */}
        {showGrid &&
          ticks.map((t) => {
            const sx = toSvgX(t);
            const sy = toSvgY(t);
            const isAxis = t === 0;
            return (
              <g key={`grid-${t}`}>
                <line
                  x1={sx}
                  y1={PAD}
                  x2={sx}
                  y2={SVG_SIZE - PAD}
                  className={isAxis ? 'art-axis-line' : 'art-grid-line'}
                />
                <line
                  x1={PAD}
                  y1={sy}
                  x2={SVG_SIZE - PAD}
                  y2={sy}
                  className={isAxis ? 'art-axis-line' : 'art-grid-line'}
                />
                {t % 2 === 0 && (
                  <>
                    <text x={sx} y={SVG_SIZE - PAD + 16} textAnchor="middle" className="art-tick-label">
                      {t}
                    </text>
                    <text x={PAD - 10} y={sy + 3.5} textAnchor="end" className="art-tick-label">
                      {t}
                    </text>
                  </>
                )}
              </g>
            );
          })}

        {/* Axis Labels */}
        <text x={SVG_SIZE - PAD + 14} y={toSvgY(0) + 4} className="art-axis-title">
          x
        </text>
        <text x={toSvgX(0)} y={PAD - 12} textAnchor="middle" className="art-axis-title">
          y
        </text>

        {/* Origin Marker */}
        <circle cx={toSvgX(0)} cy={toSvgY(0)} r={3.5} className="art-origin-dot" />

        {/* Position Vectors from Origin */}
        {showVectors &&
          points.slice(0, 48).map((pt, idx) => {
            if (pt[0] === 0 && pt[1] === 0) return null;
            return (
              <line
                key={`vec-${idx}`}
                x1={toSvgX(0)}
                y1={toSvgY(0)}
                x2={toSvgX(pt[0])}
                y2={toSvgY(pt[1])}
                stroke="var(--accent-primary, #C59B67)"
                strokeWidth="1.25"
                strokeOpacity="0.48"
                strokeDasharray="4 3"
                markerEnd={`url(#art-vec-${uid})`}
              />
            );
          })}

        {/* Connected Geometry */}
        {connectPoints && rings && rings.length > 0 ? (
          rings.map((ringPts, rIdx) => (
            <path
              key={`ring-${rIdx}`}
              d={buildPathD(ringPts, true)}
              fill="none"
              stroke={RING_COLORS[rIdx % RING_COLORS.length]}
              strokeWidth={2.4}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))
        ) : (
          connectPoints &&
          points.length >= 2 && (
            <path
              d={buildPathD(points, closeLoop)}
              fill={closeLoop && mode !== 'spiral' ? 'rgba(197, 155, 103, 0.12)' : 'none'}
              stroke="var(--accent-primary, #C59B67)"
              strokeWidth={2.6}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )
        )}

        {/* Draggable Center Anchor for Parametric Shapes */}
        {!isDirectEditable && (
          <g
            data-draggable="true"
            style={{ cursor: 'grab' }}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture?.(e.pointerId);
              setDragTarget({ type: 'center' });
            }}
          >
            <circle
              cx={toSvgX(center[0])}
              cy={toSvgY(center[1])}
              r={10}
              fill="rgba(59, 130, 246, 0.16)"
              stroke="#3B82F6"
              strokeWidth={1.5}
              strokeDasharray="3 2"
            />
            <circle cx={toSvgX(center[0])} cy={toSvgY(center[1])} r={3.5} fill="#3B82F6" />
          </g>
        )}

        {/* Coordinate Points */}
        {points.map((pt, idx) => {
          const cx = toSvgX(pt[0]);
          const cy = toSvgY(pt[1]);
          const isSelected = idx === selectedIndex;
          const showDot = points.length <= 45 || isSelected || idx === 0 || idx === points.length - 1;
          if (!showDot) return null;

          return (
            <g
              key={`pt-${idx}`}
              data-draggable={isDirectEditable ? 'true' : 'false'}
              style={{ cursor: isDirectEditable ? 'grab' : 'pointer' }}
              onPointerDown={(e) => {
                e.stopPropagation();
                if (onSelectPoint) onSelectPoint(idx);
                if (isDirectEditable) {
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  setDragTarget({ type: 'point', index: idx });
                }
              }}
            >
              {isSelected && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={11}
                  fill="rgba(197, 155, 103, 0.18)"
                  stroke="var(--accent-primary, #C59B67)"
                  strokeWidth={1.6}
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={points.length > 24 ? 3.5 : 5.5}
                fill={isSelected ? 'var(--accent-primary, #C59B67)' : '#697951'}
                stroke="#ffffff"
                strokeWidth={1.5}
              />
              {showLabels && points.length <= 16 && (
                <text
                  x={cx + 8}
                  y={cy - 8}
                  className="art-point-label"
                >
                  P{idx + 1}({formatCoord(pt[0])}, {formatCoord(pt[1])})
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Bottom Live Hover / Hint Strip */}
      <div className="art-board-status-bar">
        <span>
          {isDirectEditable
            ? mode === 'custom'
              ? 'Click anywhere on the plane to add a point, or drag any point.'
              : 'Click or drag on the plane to reposition the active point.'
            : 'Drag the blue center anchor or use X/Y sliders to translate the shape.'}
        </span>
        <span className="art-hover-coords">
          {hoverCoords ? `Cursor: (${formatCoord(hoverCoords[0])}, ${formatCoord(hoverCoords[1])})` : 'Plane: [−6, 6]²'}
        </span>
      </div>
    </div>
  );
}
