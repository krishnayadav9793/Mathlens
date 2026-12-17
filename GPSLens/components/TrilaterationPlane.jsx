import React, { useRef, useState, useCallback, useMemo, useEffect } from 'react';
import { createPlaneProjector, placeSvgLabels } from './planeUtils.js';

const SAT_STROKES = [
  { color: 'var(--accent-primary)', dash: undefined },
  { color: 'var(--accent-blue, var(--accent-primary))', dash: '8 4' },
  { color: 'var(--accent-amber, var(--accent-primary))', dash: '3 3' }
];

/**
 * TrilaterationPlane
 * Interactive 2D SVG coordinate plane for 1, 2, or 3 satellites, their range circles,
 * pairwise circle intersections, unique common solution, and draggable receiver/satellites.
 */
export default function TrilaterationPlane({
  minCoord = -8,
  maxCoord = 14,
  satellites = [],
  distances = [],
  receiver = null,
  candidatePoints = [],
  commonSolution = null,
  onDragSatellite = null,
  onDragReceiver = null,
  dragSnap = 0.5,
  ariaLabel = '2D Trilateration Coordinate Plane'
}) {
  const svgRef = useRef(null);
  const [draggingTarget, setDraggingTarget] = useState(null); // { type: 'sat', index } | { type: 'receiver' }

  const { size, padding, plotSize, span, toSvgX, toSvgY, toWorldCoords } = useMemo(
    () => createPlaneProjector(minCoord, maxCoord, dragSnap),
    [minCoord, maxCoord, dragSnap]
  );

  const handlePointerMove = useCallback(
    (e) => {
      if (!draggingTarget) return;
      const coords = toWorldCoords(svgRef.current, e.clientX, e.clientY);
      if (!coords) return;
      if (draggingTarget.type === 'sat' && onDragSatellite) {
        onDragSatellite(draggingTarget.index, coords.x, coords.y);
      } else if (draggingTarget.type === 'receiver' && onDragReceiver) {
        onDragReceiver(coords.x, coords.y);
      }
    },
    [draggingTarget, toWorldCoords, onDragSatellite, onDragReceiver]
  );

  const handlePointerUp = useCallback(() => {
    setDraggingTarget(null);
  }, []);

  useEffect(() => {
    if (!draggingTarget) return undefined;
    window.getSelection?.()?.removeAllRanges?.();
    document.body.classList.add('gps-dragging-active');
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      document.body.classList.remove('gps-dragging-active');
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [draggingTarget, handlePointerUp]);

  const ticks = [];
  for (let v = Math.ceil(minCoord); v <= Math.floor(maxCoord); v += 2) {
    ticks.push(v);
  }

  const axisXZero = minCoord <= 0 && maxCoord >= 0 ? toSvgY(0) : null;
  const axisYZero = minCoord <= 0 && maxCoord >= 0 ? toSvgX(0) : null;

  const isSamePoint = (a, b) =>
    a && b && Math.hypot(a.x - b.x, a.y - b.y) < 1e-4;

  const fmt = (n) => Number(n.toFixed(2));

  const distinctCandidates = useMemo(
    () => candidatePoints.filter((pt) => !isSamePoint(pt, commonSolution)),
    [candidatePoints, commonSolution]
  );

  const labelPlacements = useMemo(() => {
    const items = [];
    const markerObstacles = [];

    satellites.forEach((sat, idx) => {
      const sx = toSvgX(sat.x);
      const sy = toSvgY(sat.y);
      const label = sat.label || `S${idx + 1}`;
      items.push({
        id: `sat-${label}`,
        ax: sx,
        ay: sy,
        text: `${label} (${fmt(sat.x)}, ${fmt(sat.y)})`,
        fontSize: 11,
        priority: 1
      });
      markerObstacles.push({ x: sx, y: sy, r: 12 });
    });

    if (commonSolution) {
      const cx = toSvgX(commonSolution.x);
      const cy = toSvgY(commonSolution.y);
      items.push({
        id: 'solution',
        ax: cx,
        ay: cy,
        text: `Solution (${fmt(commonSolution.x)}, ${fmt(commonSolution.y)})`,
        fontSize: 11,
        priority: 2
      });
      markerObstacles.push({ x: cx, y: cy, r: 12 });
    }

    if (receiver) {
      const rx = toSvgX(receiver.x);
      const ry = toSvgY(receiver.y);
      items.push({
        id: 'receiver',
        ax: rx,
        ay: ry,
        text: `R (${fmt(receiver.x)}, ${fmt(receiver.y)})`,
        fontSize: 11,
        priority: 3
      });
      markerObstacles.push({ x: rx, y: ry, r: 9 });
    }

    distinctCandidates.forEach((pt, idx) => {
      const px = toSvgX(pt.x);
      const py = toSvgY(pt.y);
      items.push({
        id: `cand-${idx}`,
        ax: px,
        ay: py,
        text: `(${fmt(pt.x)}, ${fmt(pt.y)})`,
        fontSize: 10,
        priority: 4
      });
      markerObstacles.push({ x: px, y: py, r: 7 });
    });

    return placeSvgLabels(items, markerObstacles, {
      minX: padding + 4,
      maxX: size - padding - 4,
      minY: padding + 4,
      maxY: size - padding - 4
    });
  }, [satellites, commonSolution, receiver, distinctCandidates, toSvgX, toSvgY, padding, size]);

  return (
    <div className="gps-plane-wrapper">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${size} ${size}`}
        className="gps-plane-svg"
        role="img"
        aria-label={ariaLabel}
        onPointerDown={(e) => {
          if (onDragSatellite || onDragReceiver) {
            e.preventDefault();
          }
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
      >
        <defs>
          <clipPath id="gps-trilat-clip">
            <rect x={padding} y={padding} width={plotSize} height={plotSize} rx="8" />
          </clipPath>
        </defs>

        {/* Plot Area */}
        <rect
          x={padding}
          y={padding}
          width={plotSize}
          height={plotSize}
          rx="8"
          fill="var(--bg-secondary)"
          stroke="var(--border-color)"
          strokeWidth="1"
        />

        {/* Grid & Ticks */}
        {ticks.map((t) => {
          const gx = toSvgX(t);
          const gy = toSvgY(t);
          return (
            <g key={`tick-${t}`}>
              <line
                x1={gx}
                y1={padding}
                x2={gx}
                y2={size - padding}
                stroke="var(--border-subtle)"
                strokeWidth="1"
              />
              <line
                x1={padding}
                y1={gy}
                x2={size - padding}
                y2={gy}
                stroke="var(--border-subtle)"
                strokeWidth="1"
              />
              <text x={gx} y={size - padding + 16} textAnchor="middle" className="gps-axis-tick">
                {t}
              </text>
              <text x={padding - 10} y={gy + 4} textAnchor="end" className="gps-axis-tick">
                {t}
              </text>
            </g>
          );
        })}

        {/* Axes */}
        {axisXZero !== null && (
          <line
            x1={padding}
            y1={axisXZero}
            x2={size - padding}
            y2={axisXZero}
            stroke="var(--text-muted)"
            strokeWidth="1.5"
          />
        )}
        {axisYZero !== null && (
          <line
            x1={axisYZero}
            y1={padding}
            x2={axisYZero}
            y2={size - padding}
            stroke="var(--text-muted)"
            strokeWidth="1.5"
          />
        )}

        <text
          x={size - padding + 12}
          y={axisXZero !== null ? axisXZero + 4 : size - padding}
          className="gps-axis-label"
        >
          x
        </text>
        <text
          x={axisYZero !== null ? axisYZero : padding}
          y={padding - 12}
          textAnchor="middle"
          className="gps-axis-label"
        >
          y
        </text>

        {/* Satellite Range Circles (clipped to plot box) */}
        <g clipPath="url(#gps-trilat-clip)">
          {satellites.map((sat, idx) => {
            const r = distances[idx] ?? 0;
            const cx = toSvgX(sat.x);
            const cy = toSvgY(sat.y);
            const svgR = (r / span) * plotSize;
            const style = SAT_STROKES[idx] || SAT_STROKES[0];
            return (
              <g key={`circle-${sat.label || idx}`}>
                {r > 0 && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={svgR}
                    fill="none"
                    stroke={style.color}
                    strokeWidth="2"
                    strokeDasharray={style.dash}
                    opacity="0.88"
                  />
                )}
                {receiver && (
                  <line
                    x1={cx}
                    y1={cy}
                    x2={toSvgX(receiver.x)}
                    y2={toSvgY(receiver.y)}
                    stroke={style.color}
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    opacity="0.45"
                  />
                )}
              </g>
            );
          })}
        </g>

        {/* Pairwise Candidate Intersections (distinct from common solution) */}
        {distinctCandidates.map((pt, idx) => {
          const px = toSvgX(pt.x);
          const py = toSvgY(pt.y);
          const lbl = labelPlacements[`cand-${idx}`];
          return (
            <g key={`cand-${idx}`}>
              <circle
                cx={px}
                cy={py}
                r="6"
                fill="var(--bg-primary)"
                stroke="var(--text-secondary)"
                strokeWidth="2"
              />
              {lbl && (
                <text x={lbl.x} y={lbl.y} textAnchor={lbl.anchor} className="gps-axis-tick">
                  ({fmt(pt.x)}, {fmt(pt.y)})
                </text>
              )}
            </g>
          );
        })}

        {/* Unique Common Solution Marker */}
        {commonSolution && (() => {
          const cx = toSvgX(commonSolution.x);
          const cy = toSvgY(commonSolution.y);
          const lbl = labelPlacements.solution;
          return (
            <g>
              <circle
                cx={cx}
                cy={cy}
                r="11"
                fill="var(--accent-subtle)"
                stroke="var(--accent-primary)"
                strokeWidth="2.2"
              />
              <circle cx={cx} cy={cy} r="4.5" fill="var(--accent-primary)" />
              {lbl && (
                <text x={lbl.x} y={lbl.y} textAnchor={lbl.anchor} className="gps-marker-label">
                  Solution ({fmt(commonSolution.x)}, {fmt(commonSolution.y)})
                </text>
              )}
            </g>
          );
        })()}

        {/* Draggable Satellites */}
        {satellites.map((sat, idx) => {
          const sx = toSvgX(sat.x);
          const sy = toSvgY(sat.y);
          const style = SAT_STROKES[idx] || SAT_STROKES[0];
          const label = sat.label || `S${idx + 1}`;
          const lbl = labelPlacements[`sat-${label}`];
          return (
            <g key={`sat-${label}`}>
              <g
                transform={`translate(${sx}, ${sy})`}
                className={onDragSatellite ? 'gps-draggable-marker' : ''}
                onPointerDown={(e) => {
                  if (!onDragSatellite) return;
                  e.preventDefault();
                  window.getSelection?.()?.removeAllRanges?.();
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  setDraggingTarget({ type: 'sat', index: idx });
                }}
              >
                <circle r="11" fill="var(--bg-primary)" stroke={style.color} strokeWidth="2.2" />
                <rect x="-3.5" y="-3.5" width="7" height="7" rx="1" fill={style.color} />
              </g>
              {lbl && (
                <text x={lbl.x} y={lbl.y} textAnchor={lbl.anchor} className="gps-marker-label">
                  {label} ({fmt(sat.x)}, {fmt(sat.y)})
                </text>
              )}
            </g>
          );
        })}

        {/* Draggable Receiver */}
        {receiver && (() => {
          const rx = toSvgX(receiver.x);
          const ry = toSvgY(receiver.y);
          const lbl = labelPlacements.receiver;
          return (
            <g>
              <g
                transform={`translate(${rx}, ${ry})`}
                className={onDragReceiver ? 'gps-draggable-marker' : ''}
                onPointerDown={(e) => {
                  if (!onDragReceiver) return;
                  e.preventDefault();
                  window.getSelection?.()?.removeAllRanges?.();
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  setDraggingTarget({ type: 'receiver' });
                }}
              >
                <circle r="7" fill="var(--accent-primary)" stroke="var(--bg-primary)" strokeWidth="2" />
              </g>
              {lbl && (
                <text x={lbl.x} y={lbl.y} textAnchor={lbl.anchor} className="gps-marker-label">
                  R ({fmt(receiver.x)}, {fmt(receiver.y)})
                </text>
              )}
            </g>
          );
        })()}
      </svg>
    </div>
  );
}
