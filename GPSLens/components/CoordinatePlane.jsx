import React, { useRef, useState, useCallback, useMemo, useEffect } from 'react';
import { createPlaneProjector, placeSvgLabels } from './planeUtils.js';

/**
 * CoordinatePlane
 * Responsive SVG 2D Cartesian coordinate plane for GPSLens visualizations.
 * Supports satellite & receiver markers, draggable points, displacement vectors,
 * circle loci, and clickable reference positions using MathLens theme variables.
 */
export default function CoordinatePlane({
  minCoord = -2,
  maxCoord = 10,
  satellite,
  receiver,
  displacementLabel,
  dashedDisplacement = false,
  circle = null, // { center: { x, y }, radius: number }
  referencePoints = [], // [{ key, x, y, active, onSelect }]
  onDragSatellite = null,
  onDragReceiver = null,
  dragSnap = 0.5,
  ariaLabel = '2D GPS Coordinate Plane'
}) {
  const svgRef = useRef(null);
  const [draggingTarget, setDraggingTarget] = useState(null); // 'satellite' | 'receiver' | null

  const { size, padding, plotSize, span, toSvgX, toSvgY, toWorldCoords } = useMemo(
    () => createPlaneProjector(minCoord, maxCoord, dragSnap),
    [minCoord, maxCoord, dragSnap]
  );

  const handlePointerMove = useCallback(
    (e) => {
      if (!draggingTarget) return;
      const coords = toWorldCoords(svgRef.current, e.clientX, e.clientY);
      if (!coords) return;
      if (draggingTarget === 'satellite' && onDragSatellite) {
        onDragSatellite(coords.x, coords.y);
      } else if (draggingTarget === 'receiver' && onDragReceiver) {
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
  const step = span > 14 ? 2 : 1;
  for (let v = Math.ceil(minCoord); v <= Math.floor(maxCoord); v += step) {
    ticks.push(v);
  }

  const satSvg = satellite ? { x: toSvgX(satellite.x), y: toSvgY(satellite.y) } : null;
  const recSvg = receiver ? { x: toSvgX(receiver.x), y: toSvgY(receiver.y) } : null;
  const axisXZero = minCoord <= 0 && maxCoord >= 0 ? toSvgY(0) : null;
  const axisYZero = minCoord <= 0 && maxCoord >= 0 ? toSvgX(0) : null;

  const circleSvgRadius = circle ? (circle.radius / span) * plotSize : 0;
  const circleCenterSvg = circle
    ? { x: toSvgX(circle.center.x), y: toSvgY(circle.center.y) }
    : null;

  const midPoint =
    satSvg && recSvg
      ? { x: (satSvg.x + recSvg.x) / 2, y: (satSvg.y + recSvg.y) / 2 }
      : null;

  const pillPos = useMemo(() => {
    if (
      !displacementLabel ||
      !midPoint ||
      !satSvg ||
      !recSvg ||
      (satellite.x === receiver.x && satellite.y === receiver.y)
    ) {
      return null;
    }
    const segDx = satSvg.x - recSvg.x;
    const segDy = satSvg.y - recSvg.y;
    const segLen = Math.hypot(segDx, segDy) || 1;
    const isShort = segLen < 95;
    const clampX = (x) => Math.max(padding + 40, Math.min(size - padding - 40, x));
    const clampY = (y) => Math.max(padding + 14, Math.min(size - padding - 14, y));

    if (!isShort) {
      return { x: clampX(midPoint.x), y: clampY(midPoint.y - 10) };
    }

    const nx = -segDy / segLen;
    const ny = segDx / segLen;
    const satBelow = Math.abs(recSvg.x - satSvg.x) < 48 && recSvg.y < satSvg.y;
    const satLblY = satSvg.y + (satBelow ? 24 : -17);
    const recLblY = recSvg.y + (recSvg.y < satSvg.y ? -16 : 22);
    const obstacles = [
      { x: satSvg.x, y: satSvg.y, hw: 16, hh: 16 },
      { x: recSvg.x, y: recSvg.y, hw: 14, hh: 14 },
      { x: satSvg.x, y: satLblY - 4, hw: 34, hh: 11 },
      { x: recSvg.x, y: recLblY - 4, hw: 34, hh: 11 }
    ];
    const candidates = [
      { x: clampX(midPoint.x + nx * 44), y: clampY(midPoint.y + ny * 44) },
      { x: clampX(midPoint.x - nx * 44), y: clampY(midPoint.y - ny * 44) },
      { x: clampX(midPoint.x - 64), y: clampY(midPoint.y) },
      { x: clampX(midPoint.x + 64), y: clampY(midPoint.y) },
      { x: clampX(midPoint.x + nx * 58), y: clampY(midPoint.y + ny * 58) },
      { x: clampX(midPoint.x - nx * 58), y: clampY(midPoint.y - ny * 58) }
    ];
    const overlapScore = (c) =>
      obstacles.reduce((acc, o) => {
        const ox = Math.max(0, 39 + o.hw - Math.abs(c.x - o.x));
        const oy = Math.max(0, 10 + o.hh - Math.abs(c.y - o.y));
        return acc + ox * oy;
      }, 0);
    candidates.sort((a, b) => overlapScore(a) - overlapScore(b));
    return candidates[0];
  }, [displacementLabel, midPoint, satSvg, recSvg, satellite, receiver, padding, size]);

  const labelPlacements = useMemo(() => {
    const items = [];
    const markerObstacles = [];

    if (satSvg && satellite) {
      items.push({
        id: 'sat',
        ax: satSvg.x,
        ay: satSvg.y,
        text: `${satellite.label || 'S'} (${Number(satellite.x.toFixed(2))}, ${Number(satellite.y.toFixed(2))})`,
        fontSize: 11,
        priority: 1
      });
      markerObstacles.push({ x: satSvg.x, y: satSvg.y, r: 14 });
    }

    if (recSvg && receiver) {
      items.push({
        id: 'rec',
        ax: recSvg.x,
        ay: recSvg.y,
        text: `${receiver.label || 'R'} (${Number(receiver.x.toFixed(2))}, ${Number(receiver.y.toFixed(2))})`,
        fontSize: 11,
        priority: 2
      });
      markerObstacles.push({ x: recSvg.x, y: recSvg.y, r: 12 });
    }

    if (pillPos) {
      markerObstacles.push(
        { x: pillPos.x - 24, y: pillPos.y - 2, r: 13 },
        { x: pillPos.x, y: pillPos.y - 2, r: 13 },
        { x: pillPos.x + 24, y: pillPos.y - 2, r: 13 }
      );
    }

    referencePoints.forEach((pt) => {
      const px = toSvgX(pt.x);
      const py = toSvgY(pt.y);
      markerObstacles.push({ x: px, y: py, r: 10 });
    });

    return placeSvgLabels(items, markerObstacles, {
      minX: padding + 4,
      maxX: size - padding - 4,
      minY: padding + 4,
      maxY: size - padding - 4
    });
  }, [satSvg, recSvg, satellite, receiver, pillPos, referencePoints, toSvgX, toSvgY, padding, size]);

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
          <marker
            id="gps-arrow-head"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="4"
            orient="auto"
          >
            <path d="M0,1 L7,4 L0,7 Z" fill="var(--accent-primary)" />
          </marker>
        </defs>

        {/* Background */}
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

        {/* Grid lines & tick labels */}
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
              <text
                x={gx}
                y={size - padding + 16}
                textAnchor="middle"
                className="gps-axis-tick"
              >
                {t}
              </text>
              <text
                x={padding - 10}
                y={gy + 4}
                textAnchor="end"
                className="gps-axis-tick"
              >
                {t}
              </text>
            </g>
          );
        })}

        {/* Primary X & Y axes */}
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

        {/* Axis names */}
        <text x={size - padding + 12} y={axisXZero !== null ? axisXZero + 4 : size - padding} className="gps-axis-label">
          x
        </text>
        <text x={axisYZero !== null ? axisYZero : padding} y={padding - 12} textAnchor="middle" className="gps-axis-label">
          y
        </text>

        {/* Single-satellite locus circle */}
        {circle && circleCenterSvg && (
          <g>
            {circle.radius > 0 ? (
              <circle
                cx={circleCenterSvg.x}
                cy={circleCenterSvg.y}
                r={circleSvgRadius}
                fill="var(--accent-subtle)"
                stroke="var(--accent-primary)"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            ) : (
              <circle
                cx={circleCenterSvg.x}
                cy={circleCenterSvg.y}
                r={5}
                fill="var(--accent-primary)"
              />
            )}
          </g>
        )}

        {/* Displacement vector / line */}
        {satSvg && recSvg && (satellite.x !== receiver.x || satellite.y !== receiver.y) && (
          <g>
            <line
              x1={recSvg.x}
              y1={recSvg.y}
              x2={satSvg.x}
              y2={satSvg.y}
              stroke="var(--accent-primary)"
              strokeWidth="2.2"
              strokeDasharray={dashedDisplacement ? '5 4' : undefined}
              markerEnd={dashedDisplacement ? undefined : 'url(#gps-arrow-head)'}
            />
            {pillPos && (
              <g transform={`translate(${pillPos.x}, ${pillPos.y})`}>
                <rect
                  x="-38"
                  y="-11"
                  width="76"
                  height="18"
                  rx="6"
                  fill="var(--bg-primary)"
                  stroke="var(--border-color)"
                  strokeWidth="1"
                />
                <text x="0" y="2" textAnchor="middle" className="gps-svg-pill-text">
                  {displacementLabel}
                </text>
              </g>
            )}
          </g>
        )}

        {/* Visual reference points (A, B, C, D) */}
        {referencePoints.map((pt) => {
          const px = toSvgX(pt.x);
          const py = toSvgY(pt.y);
          return (
            <g
              key={pt.key}
              transform={`translate(${px}, ${py})`}
              className="gps-ref-point"
            >
              <circle
                r={pt.active ? 8 : 6}
                fill={pt.active ? 'var(--accent-primary)' : 'var(--bg-primary)'}
                stroke="var(--accent-primary)"
                strokeWidth="2"
              />
              <text
                x="10"
                y="-8"
                className="gps-marker-label"
              >
                {pt.key}({pt.x},{pt.y})
              </text>
            </g>
          );
        })}

        {/* Satellite Marker */}
        {satSvg && (() => {
          const satLbl = labelPlacements.sat;
          return (
            <g>
              <g
                transform={`translate(${satSvg.x}, ${satSvg.y})`}
                className={onDragSatellite ? 'gps-draggable-marker' : ''}
                onPointerDown={(e) => {
                  if (!onDragSatellite) return;
                  e.preventDefault();
                  window.getSelection?.()?.removeAllRanges?.();
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  setDraggingTarget('satellite');
                }}
              >
                <circle r="13" fill="var(--bg-primary)" stroke="var(--accent-primary)" strokeWidth="2.2" />
                {/* Simple satellite icon */}
                <rect x="-4" y="-4" width="8" height="8" rx="1.5" fill="var(--accent-primary)" />
                <line x1="-10" y1="0" x2="-5" y2="0" stroke="var(--accent-primary)" strokeWidth="2" />
                <line x1="5" y1="0" x2="10" y2="0" stroke="var(--accent-primary)" strokeWidth="2" />
              </g>
              {satLbl && (
                <text x={satLbl.x} y={satLbl.y} textAnchor={satLbl.anchor} className="gps-marker-label">
                  {satellite.label || 'S'} ({satellite.x}, {satellite.y})
                </text>
              )}
            </g>
          );
        })()}

        {/* Receiver Marker */}
        {recSvg && (() => {
          const recLbl = labelPlacements.rec;
          return (
            <g>
              <g
                transform={`translate(${recSvg.x}, ${recSvg.y})`}
                className={onDragReceiver ? 'gps-draggable-marker' : ''}
                onPointerDown={(e) => {
                  if (!onDragReceiver) return;
                  e.preventDefault();
                  window.getSelection?.()?.removeAllRanges?.();
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  setDraggingTarget('receiver');
                }}
              >
                <circle r="10" fill="var(--accent-primary)" stroke="var(--bg-primary)" strokeWidth="2.2" />
                <circle r="3.5" fill="var(--bg-primary)" />
              </g>
              {recLbl && (
                <text x={recLbl.x} y={recLbl.y} textAnchor={recLbl.anchor} className="gps-marker-label">
                  {receiver.label || 'R'} ({Number(receiver.x.toFixed(2))}, {Number(receiver.y.toFixed(2))})
                </text>
              )}
            </g>
          );
        })()}
      </svg>

      {/* Native HTML button hit targets for keyboard-accessible reference points */}
      {referencePoints.map((pt) => {
        const leftPct = (toSvgX(pt.x) / size) * 100;
        const topPct = (toSvgY(pt.y) / size) * 100;
        return (
          <button
            key={`btn-${pt.key}`}
            type="button"
            className="gps-ref-hit-btn"
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            onClick={() => {
              if (pt.onSelect) pt.onSelect(pt);
            }}
            aria-pressed={Boolean(pt.active)}
            aria-label={`Select reference point ${pt.key} (${pt.x}, ${pt.y})`}
          />
        );
      })}
    </div>
  );
}
