import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Play, RotateCcw, CheckCircle2, Grid, Repeat } from 'lucide-react';
import {
  INITIAL_FACE_GRID,
  COORDINATE_MATRIX_C,
  ROTATION_MATRICES,
  STICKER_POSITIONS,
  CYCLES_CW,
  applyCyclicQuarterTurn,
  multiply2x2By2xN,
  reconstructFaceFromCoords
} from '../utils/rubikCube';
import { MathView } from '../../../components/common/MathView';

const ORBIT_STYLES = {
  corner: {
    label: 'Corners',
    cycleText: '1 → 3 → 9 → 7 → 1',
    bg: 'rgba(239, 68, 68, 0.2)',
    border: '#EF4444',
    accent: '#EF4444'
  },
  edge: {
    label: 'Edges',
    cycleText: '2 → 6 → 8 → 4 → 2',
    bg: 'rgba(59, 130, 246, 0.2)',
    border: '#3B82F6',
    accent: '#3B82F6'
  },
  center: {
    label: 'Center',
    cycleText: '5 → 5',
    bg: 'rgba(148, 163, 184, 0.22)',
    border: '#64748B',
    accent: '#64748B'
  }
};

// Map sticker id -> target id under 90° CW turn
const CW_TARGET_ID = {
  1: 3,
  3: 9,
  9: 7,
  7: 1,
  2: 6,
  6: 8,
  8: 4,
  4: 2,
  5: 5
};

export default function RubikStep3CyclicMovement({ isAdvanced }) {
  const [explanationMode, setExplanationMode] = useState('cyclic'); // 'cyclic' | 'coordinate'
  const [orbitFilter, setOrbitFilter] = useState('all'); // 'all' | 'corner' | 'edge' | 'center'
  const [progress, setProgress] = useState(1); // 0 = initial, 1 = rotated CW 90°
  const [isAnimating, setIsAnimating] = useState(false);
  const rafRef = useRef(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const cyclicResult = useMemo(() => applyCyclicQuarterTurn(INITIAL_FACE_GRID, 'cw'), []);
  const matrixResult = useMemo(() => {
    const cPrime = multiply2x2By2xN(ROTATION_MATRICES.CW_90, COORDINATE_MATRIX_C);
    return reconstructFaceFromCoords(cPrime);
  }, []);

  const matchesStep2 = useMemo(() => {
    return cyclicResult.every((row, r) => row.every((val, c) => val === matrixResult[r][c]));
  }, [cyclicResult, matrixResult]);

  const animateTurn = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setIsAnimating(true);
    setProgress(0);

    const start = performance.now();
    const duration = 850;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setProgress(eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setProgress(1);
        setIsAnimating(false);
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const resetTurn = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setIsAnimating(false);
    setProgress(0);
  };

  // SVG Layout
  const SVG_SIZE = 340;
  const CENTER = SVG_SIZE / 2;
  const CELL_STEP = 74;

  const posMap = useMemo(() => {
    const map = {};
    for (const s of STICKER_POSITIONS) {
      map[s.id] = {
        x: CENTER + s.x * CELL_STEP,
        y: CENTER - s.y * CELL_STEP,
        kind: s.kind,
        coordX: s.x,
        coordY: s.y
      };
    }
    return map;
  }, [CENTER]);

  // Interpolate sticker position:
  // In 'coordinate' mode: circular arc around (0,0) with R(theta).
  // In 'cyclic' mode: smooth curved jump along the cycle path (quadratic Bezier arc toward/away from center).
  const getAnimatedPosition = (id) => {
    const start = posMap[id];
    const targetId = CW_TARGET_ID[id];
    const end = posMap[targetId];

    if (id === 5) return { x: start.x, y: start.y };

    if (explanationMode === 'coordinate') {
      const angle = (-Math.PI / 2) * progress; // CW in +x right, +y up
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const rx = start.coordX * cos - start.coordY * sin;
      const ry = start.coordX * sin + start.coordY * cos;
      return {
        x: CENTER + rx * CELL_STEP,
        y: CENTER - ry * CELL_STEP
      };
    }

    // Cyclic Bezier path: pushes outward slightly for corners, slightly curved for edges
    const mx = (start.x + end.x) / 2;
    const my = (start.y + end.y) / 2;
    const dx = mx - CENTER;
    const dy = my - CENTER;
    const bulge = start.kind === 'corner' ? 1.42 : 1.32;
    const ctrlX = CENTER + dx * bulge;
    const ctrlY = CENTER + dy * bulge;

    const u = 1 - progress;
    return {
      x: u * u * start.x + 2 * u * progress * ctrlX + progress * progress * end.x,
      y: u * u * start.y + 2 * u * progress * ctrlY + progress * progress * end.y
    };
  };

  const displayedGrid = progress >= 0.99 ? cyclicResult : INITIAL_FACE_GRID;

  return (
    <div className="rubik-step-stack">
      {/* 1. Explanation Mode Toggle & Playback Controls */}
      <div className="rubik-card">
        <div className="rubik-toolbar-row">
          <div className="rubik-control-group">
            <span className="rubik-toolbar-label">Explanation View:</span>
            <div className="rubik-pill-toggle" role="tablist" aria-label="Explanation mode toggle">
              <button
                type="button"
                role="tab"
                aria-selected={explanationMode === 'cyclic'}
                className={`rubik-pill-btn ${explanationMode === 'cyclic' ? 'active' : ''}`}
                onClick={() => setExplanationMode('cyclic')}
              >
                <Repeat size={14} aria-hidden="true" />
                <span>Cyclic-Position View</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={explanationMode === 'coordinate'}
                className={`rubik-pill-btn ${explanationMode === 'coordinate' ? 'active' : ''}`}
                onClick={() => setExplanationMode('coordinate')}
              >
                <Grid size={14} aria-hidden="true" />
                <span>Coordinate-Matrix View</span>
              </button>
            </div>
          </div>

          <div className="rubik-action-cluster">
            <button
              type="button"
              className="rubik-btn-primary"
              onClick={animateTurn}
              aria-label="Animate clockwise sticker movement"
            >
              <Play size={14} aria-hidden="true" />
              <span>{isAnimating ? 'Animating...' : 'Animate 90° CW'}</span>
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={resetTurn}
              aria-label="Reset face to initial positions"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset (0°)</span>
            </button>
          </div>
        </div>

        {/* Equivalence Banner */}
        <div className="rubik-equivalence-bar">
          <CheckCircle2 size={16} className="rubik-eq-icon" aria-hidden="true" />
          <span>
            {matchesStep2
              ? 'Verified: Both the cyclic sticker orbits and the coordinate matrix R(−90°)·C produce the exact same result [[7, 4, 1], [8, 5, 2], [9, 6, 3]].'
              : 'Cycle mismatch detected.'}
          </span>
        </div>
      </div>

      {/* 2. Main Split Stage */}
      <div className="rubik-two-col">
        {/* Left: Animated Face with Cycle Arrows */}
        <section className="rubik-card" aria-label="Animated 3x3 Sticker Cycle Face">
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">
                {explanationMode === 'cyclic'
                  ? 'Disjoint Sticker Cycles on the 3×3 Face'
                  : 'Same Rotation via Coordinate Matrix C′ = R(−90°)·C'}
              </h3>
              <p className="rubik-card-sub">
                {explanationMode === 'cyclic'
                  ? 'Outer arrows show the corner cycle (1→3→9→7→1); inner arrows show the edge cycle (2→6→8→4→2).'
                  : 'Each sticker moves along a circular arc around (0, 0) via R(−90°) = [[0, 1], [−1, 0]].'}
              </p>
            </div>
          </div>

          {explanationMode === 'cyclic' && (
            <div className="rubik-orbit-filter-row" role="group" aria-label="Highlight sticker orbit">
              {[
                { id: 'all', label: 'All Orbits' },
                { id: 'corner', label: 'Corners (1→3→9→7→1)' },
                { id: 'edge', label: 'Edges (2→6→8→4→2)' },
                { id: 'center', label: 'Center (5→5)' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setOrbitFilter(opt.id)}
                  className={`rubik-orbit-btn ${orbitFilter === opt.id ? 'active' : ''}`}
                  aria-pressed={orbitFilter === opt.id}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          <div className="rubik-svg-frame">
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="rubik-coord-svg"
              role="img"
              aria-label="3 by 3 face showing clockwise sticker cycles"
            >
              <defs>
                <marker id="arrow-corner" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,1 L7,4 L0,7 Z" fill="#EF4444" />
                </marker>
                <marker id="arrow-edge" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,1 L7,4 L0,7 Z" fill="#3B82F6" />
                </marker>
              </defs>

              {/* Background Ghost Grid Slots (1..9 reference positions) */}
              {STICKER_POSITIONS.map((slot) => {
                const p = posMap[slot.id];
                return (
                  <g key={`slot-${slot.id}`}>
                    <rect
                      x={p.x - 27}
                      y={p.y - 27}
                      width={54}
                      height={54}
                      rx={8}
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.16"
                      strokeDasharray="3 3"
                    />
                  </g>
                );
              })}

              {/* Cycle Arcs in Cyclic Mode */}
              {explanationMode === 'cyclic' && (orbitFilter === 'all' || orbitFilter === 'corner') && (
                <g opacity={orbitFilter === 'all' || orbitFilter === 'corner' ? 0.92 : 0.15}>
                  {/* 1 -> 3 (top arc) */}
                  <path
                    d={`M ${posMap[1].x + 10} ${posMap[1].y - 30} Q ${CENTER} ${posMap[1].y - 62} ${posMap[3].x - 10} ${posMap[3].y - 30}`}
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="2.4"
                    markerEnd="url(#arrow-corner)"
                  />
                  {/* 3 -> 9 (right arc) */}
                  <path
                    d={`M ${posMap[3].x + 30} ${posMap[3].y + 10} Q ${posMap[3].x + 62} ${CENTER} ${posMap[9].x + 30} ${posMap[9].y - 10}`}
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="2.4"
                    markerEnd="url(#arrow-corner)"
                  />
                  {/* 9 -> 7 (bottom arc) */}
                  <path
                    d={`M ${posMap[9].x - 10} ${posMap[9].y + 30} Q ${CENTER} ${posMap[9].y + 62} ${posMap[7].x + 10} ${posMap[7].y + 30}`}
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="2.4"
                    markerEnd="url(#arrow-corner)"
                  />
                  {/* 7 -> 1 (left arc) */}
                  <path
                    d={`M ${posMap[7].x - 30} ${posMap[7].y - 10} Q ${posMap[7].x - 62} ${CENTER} ${posMap[1].x - 30} ${posMap[1].y + 10}`}
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="2.4"
                    markerEnd="url(#arrow-corner)"
                  />
                </g>
              )}

              {explanationMode === 'cyclic' && (orbitFilter === 'all' || orbitFilter === 'edge') && (
                <g opacity={orbitFilter === 'all' || orbitFilter === 'edge' ? 0.92 : 0.15}>
                  {/* 2 -> 6 */}
                  <path
                    d={`M ${posMap[2].x + 22} ${posMap[2].y + 8} Q ${CENTER + 52} ${CENTER - 52} ${posMap[6].x - 8} ${posMap[6].y - 22}`}
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="2.2"
                    markerEnd="url(#arrow-edge)"
                  />
                  {/* 6 -> 8 */}
                  <path
                    d={`M ${posMap[6].x - 8} ${posMap[6].y + 22} Q ${CENTER + 52} ${CENTER + 52} ${posMap[8].x + 22} ${posMap[8].y - 8}`}
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="2.2"
                    markerEnd="url(#arrow-edge)"
                  />
                  {/* 8 -> 4 */}
                  <path
                    d={`M ${posMap[8].x - 22} ${posMap[8].y - 8} Q ${CENTER - 52} ${CENTER + 52} ${posMap[4].x + 8} ${posMap[4].y + 22}`}
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="2.2"
                    markerEnd="url(#arrow-edge)"
                  />
                  {/* 4 -> 2 */}
                  <path
                    d={`M ${posMap[4].x + 8} ${posMap[4].y - 22} Q ${CENTER - 52} ${CENTER - 52} ${posMap[2].x - 22} ${posMap[2].y + 8}`}
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="2.2"
                    markerEnd="url(#arrow-edge)"
                  />
                </g>
              )}

              {/* Reference Axes in Coordinate Mode */}
              {explanationMode === 'coordinate' && (
                <g opacity="0.55">
                  <line x1={22} y1={CENTER} x2={SVG_SIZE - 22} y2={CENTER} className="rubik-axis-line" />
                  <line x1={CENTER} y1={SVG_SIZE - 22} x2={CENTER} y2={22} className="rubik-axis-line" />
                  <circle cx={CENTER} cy={CENTER} r={CELL_STEP} fill="none" stroke="currentColor" strokeDasharray="4 4" strokeOpacity="0.35" />
                  <circle cx={CENTER} cy={CENTER} r={CELL_STEP * Math.SQRT2} fill="none" stroke="currentColor" strokeDasharray="4 4" strokeOpacity="0.35" />
                </g>
              )}

              {/* Moving Sticker Tiles */}
              {STICKER_POSITIONS.map((st) => {
                const pos = getAnimatedPosition(st.id);
                const orb = ORBIT_STYLES[st.kind];
                const isHighlighted =
                  explanationMode === 'coordinate' || orbitFilter === 'all' || orbitFilter === st.kind;

                return (
                  <g
                    key={st.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    opacity={isHighlighted ? 1 : 0.28}
                  >
                    <rect
                      x={-24}
                      y={-24}
                      width={48}
                      height={48}
                      rx={8}
                      fill={orb.bg}
                      stroke={orb.border}
                      strokeWidth={isHighlighted ? 2.2 : 1.2}
                    />
                    <text y={5} textAnchor="middle" className="rubik-svg-sticker-num large">
                      {st.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* Right: Structured Explanation & Orbit Breakdown */}
        <section className="rubik-card" aria-label="Orbit and Matrix Comparison">
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">
                {explanationMode === 'cyclic'
                  ? 'Three Disjoint Sticker Categories'
                  : 'Coordinate-Matrix Equivalence'}
              </h3>
              <p className="rubik-card-sub">
                {explanationMode === 'cyclic'
                  ? 'Why corners only swap with corners, edges with edges, and center stays fixed.'
                  : 'How multiplying C by R(−90°) creates the exact same three sticker cycles.'}
              </p>
            </div>
          </div>

          {explanationMode === 'cyclic' ? (
            <div className="rubik-cycles-list">
              <div className="rubik-cycle-card corner">
                <div className="rubik-cycle-head">
                  <span className="rubik-cycle-badge corner">Corner Positions (4-cycle)</span>
                  <code>{CYCLES_CW.corners.join(' → ')} → 1</code>
                </div>
                <p>
                  {isAdvanced
                    ? 'The 4 corner vectors lie at radius √2 from (0, 0). R(−90°) permutes them in a single 4-cycle (1 3 9 7).'
                    : 'The four corner stickers travel around the outer corners of the face: 1 moves to 3, 3 to 9, 9 to 7, and 7 back to 1.'}
                </p>
              </div>

              <div className="rubik-cycle-card edge">
                <div className="rubik-cycle-head">
                  <span className="rubik-cycle-badge edge">Edge Positions (4-cycle)</span>
                  <code>{CYCLES_CW.edges.join(' → ')} → 2</code>
                </div>
                <p>
                  {isAdvanced
                    ? 'The 4 edge vectors lie at radius 1 on the coordinate axes. R(−90°) permutes them in the disjoint 4-cycle (2 6 8 4).'
                    : 'The four middle-edge stickers trade places in an inner ring: 2 moves to 6, 6 to 8, 8 to 4, and 4 back to 2.'}
                </p>
              </div>

              <div className="rubik-cycle-card center">
                <div className="rubik-cycle-head">
                  <span className="rubik-cycle-badge center">Center Position (Fixed Point)</span>
                  <code>5 → 5</code>
                </div>
                <p>
                  {isAdvanced
                    ? 'At the origin (0, 0), R(−90°)·[0, 0]ᵀ = [0, 0]ᵀ — the center sticker is an invariant fixed point (1-cycle).'
                    : 'Sticker 5 sits right at the center of rotation (0, 0), so it spins in place and never changes position!'}
                </p>
              </div>

              {isAdvanced && (
                <div className="rubik-formula-box">
                  <span className="rubik-formula-label">Cycle Decomposition in S₉:</span>
                  <MathView math={'\\sigma_{\\text{CW}} = (1\\;3\\;9\\;7)(2\\;6\\;8\\;4)(5)'} displayMode />
                </div>
              )}
            </div>
          ) : (
            <div className="rubik-cycles-list">
              <div className="rubik-formula-box">
                <span className="rubik-formula-label">Clockwise 90° Linear Map (θ = −90°):</span>
                <MathView
                  math={
                    "C' = R(-90^\\circ)C = \\begin{bmatrix} 0 & 1 \\\\ -1 & 0 \\end{bmatrix} \\begin{bmatrix} -1 & 0 & 1 & -1 & 0 & 1 & -1 & 0 & 1 \\\\ 1 & 1 & 1 & 0 & 0 & 0 & -1 & -1 & -1 \\end{bmatrix}"
                  }
                  displayMode
                />
              </div>
              <p className="rubik-card-sub" style={{ lineHeight: 1.55 }}>
                {isAdvanced
                  ? 'Because rotation around (0, 0) preserves Euclidean norm ‖r‖₂, stickers at ‖r‖₂ = √2 (corners), ‖r‖₂ = 1 (edges), and ‖r‖₂ = 0 (center) form three invariant orbits under R(−90°).'
                  : 'Multiplying every coordinate by the rotation matrix moves points on the outer ring (corners) to other corners, points on the inner ring (edges) to other edges, and leaves (0, 0) fixed — the exact same cyclic swap!'}
              </p>
            </div>
          )}

          {/* Current Face Result Matrix */}
          <div className="rubik-result-compare">
            <div className="rubik-mini-face-block">
              <span className="rubik-mini-face-title">
                {progress >= 0.99 ? 'Resulting Face (90° CW)' : 'Starting Face (0°)'}
              </span>
              <div className="rubik-mini-3x3">
                {displayedGrid.map((row, r) =>
                  row.map((num, c) => {
                    const kind = STICKER_POSITIONS.find((s) => s.id === num)?.kind || 'center';
                    const orb = ORBIT_STYLES[kind];
                    return (
                      <span
                        key={`${r}-${c}`}
                        className="rubik-mini-cell"
                        style={{ backgroundColor: orb.bg, borderColor: orb.border }}
                      >
                        {num}
                      </span>
                    );
                  })
                )}
              </div>
            </div>

            <div className="rubik-mini-face-block">
              <span className="rubik-mini-face-title">Step 2 Matrix Reference</span>
              <div className="rubik-mini-3x3">
                {matrixResult.map((row, r) =>
                  row.map((num, c) => {
                    const kind = STICKER_POSITIONS.find((s) => s.id === num)?.kind || 'center';
                    const orb = ORBIT_STYLES[kind];
                    return (
                      <span
                        key={`${r}-${c}`}
                        className="rubik-mini-cell"
                        style={{ backgroundColor: orb.bg, borderColor: orb.border }}
                      >
                        {num}
                      </span>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
