import React, { useRef, useState, useCallback, useId } from 'react';
import {
  BOARD_SIZE,
  CARROM_POCKETS,
  clampBoardCoord,
  roundCoord,
  formatBoardNumber
} from '../math/carrom';

const VIEW_SIZE = 500;
const BOARD_LEFT = 64;
const BOARD_TOP = 36;
const BOARD_PX = 390;
const BOARD_RIGHT = BOARD_LEFT + BOARD_PX;
const BOARD_BOTTOM = BOARD_TOP + BOARD_PX;
const FRAME_THICKNESS = 18;

const GRID_TICKS = [0, 2, 4, 6, 8, 10];
const ALL_GRID_LINES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function toSvgX(x) {
  return BOARD_LEFT + (x / 10) * BOARD_PX;
}

function toSvgY(y) {
  return BOARD_BOTTOM - (y / 10) * BOARD_PX;
}

/**
 * Interactive 10x10 Cartesian Carrom Board SVG component.
 * Supports:
 * - Accurate Cartesian mapping (origin at bottom-left (0,0), top-right (10,10))
 * - Smooth mouse & touch pointer dragging for Coin and Striker
 * - Coordinate grid toggle
 * - Striker-to-Coin direction vector & right-triangle projections (Step 2)
 * - Multi-step coin trajectory with displacement arrows (Step 3)
 */
export default function CarromBoard({
  coinPos = [4, 4],
  strikerPos = [7, 1],
  showStriker = true,
  showGrid = true,
  draggableCoin = false,
  draggableStriker = false,
  onCoinChange,
  onStrikerChange,
  showDirectionArrow = false,
  showUnitArrow = false,
  unitVector = null,
  isZeroDistance = false,
  trajectory = null,
  previewDelta = null,
  coinLabelPrefix = 'C',
  snapDecimals = 1
}) {
  const svgRef = useRef(null);
  const [draggingTarget, setDraggingTarget] = useState(null); // 'coin' | 'striker' | null
  const uid = useId().replace(/:/g, '');

  const clientToBoardCoords = useCallback(
    (clientX, clientY) => {
      const svgEl = svgRef.current;
      if (!svgEl) return null;
      const rect = svgEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;

      const svgX = ((clientX - rect.left) / rect.width) * VIEW_SIZE;
      const svgY = ((clientY - rect.top) / rect.height) * VIEW_SIZE;

      const rawX = ((svgX - BOARD_LEFT) / BOARD_PX) * BOARD_SIZE;
      const rawY = ((BOARD_BOTTOM - svgY) / BOARD_PX) * BOARD_SIZE;

      const clampedX = roundCoord(clampBoardCoord(rawX), snapDecimals);
      const clampedY = roundCoord(clampBoardCoord(rawY), snapDecimals);
      return [clampedX, clampedY];
    },
    [snapDecimals]
  );

  const handlePointerDown = (target, e) => {
    if (target === 'coin' && !draggableCoin) return;
    if (target === 'striker' && !draggableStriker) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingTarget(target);
  };

  const handlePointerMove = (e) => {
    if (!draggingTarget) return;
    const coords = clientToBoardCoords(e.clientX, e.clientY);
    if (!coords) return;

    if (draggingTarget === 'coin' && onCoinChange) {
      onCoinChange(coords);
    } else if (draggingTarget === 'striker' && onStrikerChange) {
      onStrikerChange(coords);
    }
  };

  const handlePointerUp = (e) => {
    if (!draggingTarget) return;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDraggingTarget(null);
  };

  const handleKeyNudge = (target, e) => {
    const step = e.shiftKey ? 0.1 : 0.5;
    let dx = 0;
    let dy = 0;
    if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowRight') dx = step;
    else if (e.key === 'ArrowUp') dy = step;
    else if (e.key === 'ArrowDown') dy = -step;
    else return;

    e.preventDefault();
    e.stopPropagation();
    const current = target === 'coin' ? coinPos : strikerPos;
    const next = [
      roundCoord(clampBoardCoord(current[0] + dx), snapDecimals),
      roundCoord(clampBoardCoord(current[1] + dy), snapDecimals)
    ];
    if (target === 'coin' && onCoinChange) onCoinChange(next);
    if (target === 'striker' && onStrikerChange) onStrikerChange(next);
  };

  const coinSvgX = toSvgX(coinPos[0]);
  const coinSvgY = toSvgY(coinPos[1]);
  const strikerSvgX = toSvgX(strikerPos[0]);
  const strikerSvgY = toSvgY(strikerPos[1]);

  // Adjust label position near edges so text stays inside the board view
  const getLabelOffset = (pos, defaultDy = -18) => {
    const nearRight = pos[0] > 7.2;
    const dx = nearRight ? -18 : 16;
    const anchor = nearRight ? 'end' : 'start';
    const dy = pos[1] > 8.8 ? 24 : defaultDy;
    return { dx, dy, anchor };
  };

  const coinLblOffset = getLabelOffset(coinPos, -16);
  const strikerLblOffset = getLabelOffset(strikerPos, isZeroDistance ? 24 : -20);

  // Direction arrow from Striker to Coin (shortened slightly at tip so arrowhead meets coin edge cleanly)
  const dxSvg = coinSvgX - strikerSvgX;
  const dySvg = coinSvgY - strikerSvgY;
  const lenSvg = Math.hypot(dxSvg, dySvg);
  const coinRadius = 11.5;
  const strikerRadius = 16.5;

  let arrowEndX = coinSvgX;
  let arrowEndY = coinSvgY;
  if (lenSvg > coinRadius + 4) {
    arrowEndX = coinSvgX - (dxSvg / lenSvg) * (coinRadius + 2);
    arrowEndY = coinSvgY - (dySvg / lenSvg) * (coinRadius + 2);
  }

  // Unit vector arrow preview starting at Striker (scaled to 1 board unit)
  const unitTipX =
    unitVector && !isZeroDistance ? toSvgX(strikerPos[0] + unitVector[0]) : strikerSvgX;
  const unitTipY =
    unitVector && !isZeroDistance ? toSvgY(strikerPos[1] + unitVector[1]) : strikerSvgY;

  // Step 3 preview next displacement from current coin
  const hasPreview =
    previewDelta && (Math.abs(previewDelta[0]) > 1e-6 || Math.abs(previewDelta[1]) > 1e-6);
  const previewTarget = hasPreview
    ? [
        clampBoardCoord(coinPos[0] + previewDelta[0]),
        clampBoardCoord(coinPos[1] + previewDelta[1])
      ]
    : null;

  return (
    <div className="carrom-board-frame">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
        className="carrom-board-svg"
        role="img"
        aria-label="Interactive 10 by 10 Cartesian Carrom Board"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <defs>
          <marker
            id={`arrow-dir-${uid}`}
            markerWidth="9"
            markerHeight="9"
            refX="7"
            refY="4.5"
            orient="auto"
          >
            <path d="M0,1 L8,4.5 L0,8 L2,4.5 Z" className="carrom-arrow-head-primary" />
          </marker>
          <marker
            id={`arrow-unit-${uid}`}
            markerWidth="8"
            markerHeight="8"
            refX="6.5"
            refY="4"
            orient="auto"
          >
            <path d="M0,1 L7,4 L0,7 L1.8,4 Z" className="carrom-arrow-head-unit" />
          </marker>
          <marker
            id={`arrow-step-${uid}`}
            markerWidth="8"
            markerHeight="8"
            refX="6.5"
            refY="4"
            orient="auto"
          >
            <path d="M0,1 L7,4 L0,7 L1.8,4 Z" className="carrom-arrow-head-step" />
          </marker>
          <marker
            id={`arrow-preview-${uid}`}
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <path d="M0,0.8 L6.5,3.5 L0,6.2 L1.5,3.5 Z" className="carrom-arrow-head-preview" />
          </marker>
          <clipPath id={`board-clip-${uid}`}>
            <rect x={BOARD_LEFT} y={BOARD_TOP} width={BOARD_PX} height={BOARD_PX} />
          </clipPath>
        </defs>

        {/* Outer Wooden Frame */}
        <rect
          x={BOARD_LEFT - FRAME_THICKNESS}
          y={BOARD_TOP - FRAME_THICKNESS}
          width={BOARD_PX + FRAME_THICKNESS * 2}
          height={BOARD_PX + FRAME_THICKNESS * 2}
          rx={14}
          className="carrom-wood-frame"
        />

        {/* Playing Surface (0..10 x 0..10) */}
        <rect
          x={BOARD_LEFT}
          y={BOARD_TOP}
          width={BOARD_PX}
          height={BOARD_PX}
          className="carrom-surface"
        />

        {/* Subtle Traditional Carrom Center Circle & Corner Markings */}
        <g clipPath={`url(#board-clip-${uid})`} className="carrom-traditional-marks">
          <circle cx={toSvgX(5)} cy={toSvgY(5)} r={BOARD_PX * 0.12} fill="none" strokeWidth="1.2" />
          <circle cx={toSvgX(5)} cy={toSvgY(5)} r={BOARD_PX * 0.03} fill="none" strokeWidth="1" />
          <rect
            x={toSvgX(1.3)}
            y={toSvgY(8.7)}
            width={BOARD_PX * 0.74}
            height={BOARD_PX * 0.74}
            rx={18}
            fill="none"
            strokeWidth="0.9"
            strokeDasharray="4 4"
          />
        </g>

        {/* Cartesian Grid (1-unit minor, 2-unit major) */}
        {showGrid && (
          <g clipPath={`url(#board-clip-${uid})`}>
            {ALL_GRID_LINES.map((val) => {
              const isMajor = val % 2 === 0;
              const sx = toSvgX(val);
              const sy = toSvgY(val);
              return (
                <g key={val}>
                  <line
                    x1={sx}
                    y1={BOARD_TOP}
                    x2={sx}
                    y2={BOARD_BOTTOM}
                    className={isMajor ? 'carrom-grid-major' : 'carrom-grid-minor'}
                  />
                  <line
                    x1={BOARD_LEFT}
                    y1={sy}
                    x2={BOARD_RIGHT}
                    y2={sy}
                    className={isMajor ? 'carrom-grid-major' : 'carrom-grid-minor'}
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* Board Boundary Axes (x=0 and y=0) */}
        <rect
          x={BOARD_LEFT}
          y={BOARD_TOP}
          width={BOARD_PX}
          height={BOARD_PX}
          fill="none"
          className="carrom-board-border"
        />
        <line
          x1={BOARD_LEFT}
          y1={BOARD_BOTTOM}
          x2={BOARD_RIGHT}
          y2={BOARD_BOTTOM}
          className="carrom-axis-main"
        />
        <line
          x1={BOARD_LEFT}
          y1={BOARD_TOP}
          x2={BOARD_LEFT}
          y2={BOARD_BOTTOM}
          className="carrom-axis-main"
        />

        {/* Axis Ticks & Coordinate Labels */}
        {GRID_TICKS.map((tick) => {
          const sx = toSvgX(tick);
          const sy = toSvgY(tick);
          return (
            <g key={`tick-${tick}`}>
              <line x1={sx} y1={BOARD_BOTTOM} x2={sx} y2={BOARD_BOTTOM + 5} className="carrom-axis-tick" />
              <text x={sx} y={BOARD_BOTTOM + 28} textAnchor="middle" className="carrom-tick-label">
                {tick}
              </text>

              <line x1={BOARD_LEFT - 5} y1={sy} x2={BOARD_LEFT} y2={sy} className="carrom-axis-tick" />
              <text
                x={BOARD_LEFT - 24}
                y={sy + 4}
                textAnchor="end"
                className="carrom-tick-label"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Axis Titles */}
        <text
          x={BOARD_LEFT + BOARD_PX / 2}
          y={VIEW_SIZE - 8}
          textAnchor="middle"
          className="carrom-axis-title"
        >
          x-coordinate
        </text>
        <text
          x={16}
          y={BOARD_TOP + BOARD_PX / 2}
          textAnchor="middle"
          transform={`rotate(-90 16 ${BOARD_TOP + BOARD_PX / 2})`}
          className="carrom-axis-title"
        >
          y-coordinate
        </text>

        {/* Four Corner Pockets: P1=[0,10], P2=[10,10], P3=[0,0], P4=[10,0] */}
        {CARROM_POCKETS.map((pocket) => {
          const px = toSvgX(pocket.position[0]);
          const py = toSvgY(pocket.position[1]);
          const labelX = pocket.position[0] === 0 ? px + 22 : px - 22;
          const labelY = pocket.position[1] === 10 ? py + 24 : py - 15;
          return (
            <g key={pocket.id}>
              <circle cx={px} cy={py} r={14} className="carrom-pocket-outer" />
              <circle cx={px} cy={py} r={10.5} className="carrom-pocket-inner" />
              <text
                x={labelX}
                y={labelY}
                textAnchor="middle"
                className="carrom-pocket-label"
              >
                {pocket.label}
              </text>
            </g>
          );
        })}

        {/* Step 2: Right-angle component guides & Striker -> Coin Vector Arrow */}
        {showDirectionArrow && showStriker && !isZeroDistance && (
          <g>
            <line
              x1={strikerSvgX}
              y1={strikerSvgY}
              x2={coinSvgX}
              y2={strikerSvgY}
              className="carrom-component-dash"
            />
            <line
              x1={coinSvgX}
              y1={strikerSvgY}
              x2={coinSvgX}
              y2={coinSvgY}
              className="carrom-component-dash"
            />

            {lenSvg > coinRadius + 5 && (
              <line
                x1={strikerSvgX}
                y1={strikerSvgY}
                x2={arrowEndX}
                y2={arrowEndY}
                className="carrom-direction-arrow"
                markerEnd={`url(#arrow-dir-${uid})`}
              />
            )}

            {showUnitArrow && unitVector && (
              <line
                x1={strikerSvgX}
                y1={strikerSvgY}
                x2={unitTipX}
                y2={unitTipY}
                className="carrom-unit-arrow"
                markerEnd={`url(#arrow-unit-${uid})`}
              />
            )}
          </g>
        )}

        {/* Zero-distance overlap indicator */}
        {showDirectionArrow && showStriker && isZeroDistance && (
          <circle
            cx={coinSvgX}
            cy={coinSvgY}
            r={24}
            className="carrom-overlap-ring"
          />
        )}

        {/* Step 3: Coin Trajectory History & Successive Displacement Arrows */}
        {Array.isArray(trajectory) && trajectory.length > 0 && (
          <g>
            {trajectory.map((pt, idx) => {
              if (idx === trajectory.length - 1) return null;
              const nextPt = trajectory[idx + 1];
              const x1 = toSvgX(pt[0]);
              const y1 = toSvgY(pt[1]);
              const x2 = toSvgX(nextPt[0]);
              const y2 = toSvgY(nextPt[1]);
              const segLen = Math.hypot(x2 - x1, y2 - y1);
              if (segLen < 2) return null;
              const tipOffset = Math.min(11, segLen * 0.35);
              const ex = x2 - ((x2 - x1) / segLen) * tipOffset;
              const ey = y2 - ((y2 - y1) / segLen) * tipOffset;
              return (
                <line
                  key={`seg-${idx}`}
                  x1={x1}
                  y1={y1}
                  x2={ex}
                  y2={ey}
                  className="carrom-trajectory-arrow"
                  markerEnd={`url(#arrow-step-${uid})`}
                />
              );
            })}

            {trajectory.slice(0, -1).map((pt, idx) => {
              const gx = toSvgX(pt[0]);
              const gy = toSvgY(pt[1]);
              const lblY = pt[1] < 1.2 ? gy - 16 : gy + 21;
              return (
                <g key={`hist-${idx}`}>
                  <circle cx={gx} cy={gy} r={9.5} className="carrom-coin-ghost" />
                  <text x={gx} y={lblY} textAnchor="middle" className="carrom-piece-label">
                    C{idx} ({formatBoardNumber(pt[0])},{formatBoardNumber(pt[1])})
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* Step 3: Dashed preview arrow for next Δr */}
        {hasPreview && previewTarget && (
          <g>
            <line
              x1={coinSvgX}
              y1={coinSvgY}
              x2={toSvgX(previewTarget[0])}
              y2={toSvgY(previewTarget[1])}
              className="carrom-preview-arrow"
              markerEnd={`url(#arrow-preview-${uid})`}
            />
          </g>
        )}

        {/* Striker (S) — rendered before Coin so smaller Coin remains accessible even when overlapping */}
        {showStriker && (
          <g
            transform={`translate(${strikerSvgX}, ${strikerSvgY})`}
            className={`carrom-piece-group ${draggableStriker ? 'draggable' : ''} ${
              draggingTarget === 'striker' ? 'active-drag' : ''
            }`}
            onPointerDown={(e) => handlePointerDown('striker', e)}
            onKeyDown={(e) => draggableStriker && handleKeyNudge('striker', e)}
            tabIndex={draggableStriker ? 0 : -1}
            role={draggableStriker ? 'slider' : undefined}
            aria-label={`Striker at (${formatBoardNumber(strikerPos[0])}, ${formatBoardNumber(
              strikerPos[1]
            )})`}
          >
            {draggableStriker && <circle cx={0} cy={0} r={24} fill="transparent" />}
            <circle cx={0} cy={0} r={strikerRadius} className="carrom-striker-outer" />
            <circle cx={0} cy={0} r={strikerRadius * 0.62} className="carrom-striker-inner" />
            <circle cx={0} cy={0} r={2.8} className="carrom-striker-dot" />
            <text
              x={strikerLblOffset.dx}
              y={strikerLblOffset.dy}
              textAnchor={strikerLblOffset.anchor}
              className="carrom-piece-label striker"
            >
              S({formatBoardNumber(strikerPos[0])},{formatBoardNumber(strikerPos[1])})
            </text>
          </g>
        )}

        {/* Coin (C) */}
        <g
          transform={`translate(${coinSvgX}, ${coinSvgY})`}
          className={`carrom-piece-group ${draggableCoin ? 'draggable' : ''} ${
            draggingTarget === 'coin' ? 'active-drag' : ''
          }`}
          onPointerDown={(e) => handlePointerDown('coin', e)}
          onKeyDown={(e) => draggableCoin && handleKeyNudge('coin', e)}
          tabIndex={draggableCoin ? 0 : -1}
          role={draggableCoin ? 'slider' : undefined}
          aria-label={`Coin at (${formatBoardNumber(coinPos[0])}, ${formatBoardNumber(coinPos[1])})`}
        >
          {draggableCoin && <circle cx={0} cy={0} r={21} fill="transparent" />}
          <circle cx={0} cy={0} r={coinRadius} className="carrom-coin-outer" />
          <circle cx={0} cy={0} r={coinRadius * 0.62} className="carrom-coin-inner" />
          <text
            x={coinLblOffset.dx}
            y={coinLblOffset.dy}
            textAnchor={coinLblOffset.anchor}
            className="carrom-piece-label coin"
          >
            {coinLabelPrefix}({formatBoardNumber(coinPos[0])},{formatBoardNumber(coinPos[1])})
          </text>
        </g>
      </svg>
    </div>
  );
}
