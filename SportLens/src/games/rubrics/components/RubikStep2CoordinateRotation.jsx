import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Play, RotateCcw, AlertCircle, Compass, ArrowRight } from 'lucide-react';
import {
  STICKER_POSITIONS,
  COORDINATE_MATRIX_C,
  INITIAL_FACE_GRID,
  ROTATION_MATRICES,
  get2DRotationMatrix,
  multiply2x2By2xN,
  reconstructFaceFromCoords
} from '../utils/rubikCube';
import { MathView } from '../../../components/common/MathView';

const STICKER_COLORS = {
  1: { bg: 'rgba(239, 68, 68, 0.22)', border: '#EF4444' },
  2: { bg: 'rgba(249, 115, 22, 0.22)', border: '#F97316' },
  3: { bg: 'rgba(234, 179, 8, 0.22)', border: '#EAB308' },
  4: { bg: 'rgba(34, 197, 94, 0.22)', border: '#22C55E' },
  5: { bg: 'rgba(148, 163, 184, 0.22)', border: '#94A3B8' },
  6: { bg: 'rgba(20, 184, 166, 0.22)', border: '#14B8A6' },
  7: { bg: 'rgba(59, 130, 246, 0.22)', border: '#3B82F6' },
  8: { bg: 'rgba(139, 92, 246, 0.22)', border: '#8B5CF6' },
  9: { bg: 'rgba(236, 72, 153, 0.22)', border: '#EC4899' }
};

export default function RubikStep2CoordinateRotation({ isAdvanced }) {
  const [direction, setDirection] = useState('cw'); // 'cw' (-90°) | 'ccw' (+90°)
  const [progress, setProgress] = useState(1); // 0 = initial, 1 = rotated
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedStickerId, setSelectedStickerId] = useState(1);
  const rafRef = useRef(null);

  const targetDeg = direction === 'cw' ? -90 : 90;
  const targetMatrix = direction === 'cw' ? ROTATION_MATRICES.CW_90 : ROTATION_MATRICES.CCW_90;

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const triggerAnimation = (nextDir = direction) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setDirection(nextDir);
    setIsAnimating(true);
    setProgress(0);

    const start = performance.now();
    const duration = 750;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      // Cubic ease-in-out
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

  const handleReset = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setIsAnimating(false);
    setProgress(0);
  };

  const currentAngleDeg = progress * targetDeg;
  const liveMatrix = useMemo(() => get2DRotationMatrix(currentAngleDeg), [currentAngleDeg]);
  const liveCoords = useMemo(() => multiply2x2By2xN(liveMatrix, COORDINATE_MATRIX_C), [liveMatrix]);
  const targetCoords = useMemo(() => multiply2x2By2xN(targetMatrix, COORDINATE_MATRIX_C), [targetMatrix]);
  const reconstructedGrid = useMemo(() => reconstructFaceFromCoords(targetCoords), [targetCoords]);
  const activeGrid = progress >= 0.99 ? reconstructedGrid : INITIAL_FACE_GRID;

  const selectedIdx = selectedStickerId - 1;
  const selX = COORDINATE_MATRIX_C[0][selectedIdx];
  const selY = COORDINATE_MATRIX_C[1][selectedIdx];
  const selTargetX = targetCoords[0][selectedIdx];
  const selTargetY = targetCoords[1][selectedIdx];
  const selLiveX = liveCoords[0][selectedIdx];
  const selLiveY = liveCoords[1][selectedIdx];

  // SVG Coordinate projection: (-1..1) -> SVG (cx ± 76)
  const SVG_SIZE = 320;
  const CENTER = SVG_SIZE / 2;
  const SCALE = 76;
  const toSvgX = (x) => CENTER + x * SCALE;
  const toSvgY = (y) => CENTER - y * SCALE; // +y points UP

  const fmtNum = (n) => {
    const rounded = Math.round(n * 100) / 100;
    return Object.is(rounded, -0) ? '0' : Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
  };

  return (
    <div className="rubik-step-stack">
      {/* 1. Direction, Animation Controls & Sign Convention Callout */}
      <div className="rubik-card">
        <div className="rubik-toolbar-row">
          <div className="rubik-control-group">
            <span className="rubik-toolbar-label">Quarter-Turn Direction:</span>
            <div className="rubik-pill-toggle" role="group" aria-label="Rotation direction">
              <button
                type="button"
                className={`rubik-pill-btn ${direction === 'cw' ? 'active' : ''}`}
                onClick={() => triggerAnimation('cw')}
                aria-pressed={direction === 'cw'}
              >
                Clockwise 90° (θ = −90°)
              </button>
              <button
                type="button"
                className={`rubik-pill-btn ${direction === 'ccw' ? 'active' : ''}`}
                onClick={() => triggerAnimation('ccw')}
                aria-pressed={direction === 'ccw'}
              >
                Counterclockwise 90° (θ = +90°)
              </button>
            </div>
          </div>

          <div className="rubik-action-cluster">
            <button
              type="button"
              className="rubik-btn-primary"
              onClick={() => triggerAnimation(direction)}
              aria-label={`Animate 90 degree ${direction === 'cw' ? 'clockwise' : 'counterclockwise'} rotation`}
            >
              <Play size={14} aria-hidden="true" />
              <span>{isAnimating ? 'Animating...' : 'Animate Quarter-Turn'}</span>
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={handleReset}
              aria-label="Reset face to 0 degrees"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Initial (0°)</span>
            </button>
          </div>
        </div>

        {/* Sign Convention Explanation */}
        <div className="rubik-convention-note" role="note">
          <AlertCircle size={16} className="rubik-convention-icon" aria-hidden="true" />
          <div>
            <strong>Sign Convention (+x right, +y up):</strong> In standard Cartesian coordinates, positive angles{' '}
            <MathView math={'\\theta > 0'} /> rotate <strong>counterclockwise</strong>, so{' '}
            <MathView math={'R(+90^\\circ) = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}'} /> is a{' '}
            <strong>counterclockwise</strong> quarter-turn. To rotate <strong>clockwise</strong> by 90°, we use{' '}
            <MathView math={'\\theta = -90^\\circ'} />, giving{' '}
            <MathView math={'R(-90^\\circ) = \\begin{bmatrix} 0 & 1 \\\\ -1 & 0 \\end{bmatrix}'} /> — which sends
            sticker <code>1</code> at <code>(-1, 1)</code> to <code>(1, 1)</code> (position <code>3</code>), agreeing
            with the clockwise cycle <code>1 → 3 → 9 → 7 → 1</code>.
          </div>
        </div>
      </div>

      {/* 2. Interactive Cartesian Plane + Matrix Multiplication Split */}
      <div className="rubik-two-col">
        {/* Left: Animated Coordinate Plane */}
        <section className="rubik-card" aria-label="2D Coordinate Face Visualizer">
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">
                <Compass size={16} aria-hidden="true" />
                <span>Isolated 3×3 Face on Coordinate Axes</span>
              </h3>
              <p className="rubik-card-sub">
                Center <code>5</code> is at <code>(0, 0)</code>. Click or hover any sticker (1–9) to trace its vector.
              </p>
            </div>
            <span className="rubik-angle-badge">θ = {Math.round(currentAngleDeg)}°</span>
          </div>

          <div className="rubik-svg-frame">
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="rubik-coord-svg"
              role="img"
              aria-label={`3 by 3 face rotated by ${Math.round(currentAngleDeg)} degrees`}
            >
              {/* Subtle reference circles for edges (r=1) and corners (r=sqrt(2)) */}
              <circle
                cx={CENTER}
                cy={CENTER}
                r={SCALE}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeDasharray="4 4"
              />
              <circle
                cx={CENTER}
                cy={CENTER}
                r={SCALE * Math.SQRT2}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.12"
                strokeDasharray="4 4"
              />

              {/* Cartesian Axes (+x right, +y up) */}
              <line x1={18} y1={CENTER} x2={SVG_SIZE - 18} y2={CENTER} className="rubik-axis-line" />
              <line x1={CENTER} y1={SVG_SIZE - 18} x2={CENTER} y2={18} className="rubik-axis-line" />
              {/* Arrowheads */}
              <polygon points={`${SVG_SIZE - 14},${CENTER} ${SVG_SIZE - 23},${CENTER - 4} ${SVG_SIZE - 23},${CENTER + 4}`} className="rubik-axis-arrow" />
              <polygon points={`${CENTER},14 ${CENTER - 4},23 ${CENTER + 4},23`} className="rubik-axis-arrow" />
              <text x={SVG_SIZE - 14} y={CENTER - 10} className="rubik-axis-label">+x</text>
              <text x={CENTER + 10} y={20} className="rubik-axis-label">+y</text>

              {/* Ghost target markers for selected sticker */}
              <line
                x1={CENTER}
                y1={CENTER}
                x2={toSvgX(selLiveX)}
                y2={toSvgY(selLiveY)}
                stroke={STICKER_COLORS[selectedStickerId].border}
                strokeWidth="2"
                strokeDasharray="3 3"
                opacity="0.8"
              />

              {/* 9 Animated Sticker Tiles */}
              {STICKER_POSITIONS.map((st, idx) => {
                const lx = liveCoords[0][idx];
                const ly = liveCoords[1][idx];
                const px = toSvgX(lx);
                const py = toSvgY(ly);
                const isSelected = st.id === selectedStickerId;
                const style = STICKER_COLORS[st.id];
                const tileSize = 48;

                return (
                  <g
                    key={st.id}
                    transform={`translate(${px}, ${py})`}
                    className="rubik-svg-sticker"
                    onClick={() => setSelectedStickerId(st.id)}
                    onMouseEnter={() => setSelectedStickerId(st.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Sticker ${st.id}, initial coordinate (${st.x}, ${st.y})`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedStickerId(st.id);
                      }
                    }}
                  >
                    <rect
                      x={-tileSize / 2}
                      y={-tileSize / 2}
                      width={tileSize}
                      height={tileSize}
                      rx={8}
                      fill={style.bg}
                      stroke={style.border}
                      strokeWidth={isSelected ? 2.8 : 1.5}
                    />
                    <text y={-3} textAnchor="middle" className="rubik-svg-sticker-num">
                      {st.id}
                    </text>
                    <text y={14} textAnchor="middle" className="rubik-svg-sticker-coord">
                      ({fmtNum(lx)}, {fmtNum(ly)})
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Initial -> Final 3x3 Face Reconstruction */}
          <div className="rubik-reconstruct-row">
            <div className="rubik-mini-face-block">
              <span className="rubik-mini-face-title">Initial Face (0°)</span>
              <div className="rubik-mini-3x3">
                {INITIAL_FACE_GRID.flat().map((num) => (
                  <span
                    key={num}
                    className={`rubik-mini-cell ${num === selectedStickerId ? 'selected' : ''}`}
                    style={{
                      backgroundColor: STICKER_COLORS[num].bg,
                      borderColor: STICKER_COLORS[num].border
                    }}
                  >
                    {num}
                  </span>
                ))}
              </div>
            </div>

            <div className="rubik-reconstruct-arrow">
              <MathView math={"C' = R C"} />
              <ArrowRight size={18} aria-hidden="true" />
            </div>

            <div className="rubik-mini-face-block">
              <span className="rubik-mini-face-title">
                {progress >= 0.99 ? `Reconstructed (${direction === 'cw' ? 'CW 90°' : 'CCW 90°'})` : 'Initial (0°)'}
              </span>
              <div className="rubik-mini-3x3">
                {activeGrid.flat().map((num) => (
                  <span
                    key={num}
                    className={`rubik-mini-cell ${num === selectedStickerId ? 'selected' : ''}`}
                    style={{
                      backgroundColor: STICKER_COLORS[num].bg,
                      borderColor: STICKER_COLORS[num].border
                    }}
                  >
                    {num}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Right: Matrix Multiplication C' = R * C */}
        <section className="rubik-card" aria-label="Coordinate Matrix Multiplication">
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">2×9 Coordinate Matrix Multiplication</h3>
              <p className="rubik-card-sub">
                <strong>Convention:</strong> Each column in <code>C</code> is one sticker&apos;s{' '}
                <code>[x, y]ᵀ</code> vector (columns #1 through #9).
              </p>
            </div>
          </div>

          {/* Selected Sticker Single-Vector Multiplication */}
          <div className="rubik-vector-spotlight">
            <div className="rubik-spotlight-head">
              <span
                className="rubik-sticker-pill"
                style={{
                  backgroundColor: STICKER_COLORS[selectedStickerId].bg,
                  borderColor: STICKER_COLORS[selectedStickerId].border
                }}
              >
                Sticker #{selectedStickerId}
              </span>
              <span className="rubik-spotlight-desc">
                {isAdvanced ? 'Single column transformation:' : 'Where sticker #' + selectedStickerId + ' moves:'}
              </span>
            </div>

            <div className="rubik-spotlight-eq">
              <MathView
                displayMode={false}
                math={`\\begin{bmatrix} ${targetMatrix[0][0]} & ${targetMatrix[0][1]} \\\\ ${targetMatrix[1][0]} & ${targetMatrix[1][1]} \\end{bmatrix} \\begin{bmatrix} ${selX} \\\\ ${selY} \\end{bmatrix} = \\begin{bmatrix} ${selTargetX} \\\\ ${selTargetY} \\end{bmatrix}`}
              />
            </div>

            <p className="rubik-spotlight-caption">
              {isAdvanced ? (
                <>
                  Column <code>c_{selectedStickerId} = [{selX}, {selY}]ᵀ</code> maps to{' '}
                  <code>[{selTargetX}, {selTargetY}]ᵀ</code> under{' '}
                  <code>R({targetDeg}°)</code>.
                </>
              ) : (
                <>
                  Starting at <code>({selX}, {selY})</code>, the rotation moves sticker{' '}
                  <strong>#{selectedStickerId}</strong> to <code>({selTargetX}, {selTargetY})</code>.
                </>
              )}
            </p>
          </div>

          {/* Rotation Matrix R(θ) */}
          <div className="rubik-matrix-panel">
            <div className="rubik-matrix-panel-label">
              1. Rotation Matrix{' '}
              <MathView
                math={
                  direction === 'cw'
                    ? 'R(-90^\\circ) = \\begin{bmatrix} \\cos(-90^\\circ) & -\\sin(-90^\\circ) \\\\ \\sin(-90^\\circ) & \\cos(-90^\\circ) \\end{bmatrix}'
                    : 'R(+90^\\circ) = \\begin{bmatrix} \\cos(90^\\circ) & -\\sin(90^\\circ) \\\\ \\sin(90^\\circ) & \\cos(90^\\circ) \\end{bmatrix}'
                }
              />
            </div>
            <div className="rubik-live-r-row">
              <div className="rubik-bracket-matrix inline">
                <span className="rubik-bracket left" aria-hidden="true" />
                <div className="rubik-matrix-table">
                  {liveMatrix.map((row, r) => (
                    <div key={r} className="rubik-matrix-row">
                      {row.map((val, c) => (
                        <span key={c} className="rubik-matrix-cell small">
                          {fmtNum(val)}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
                <span className="rubik-bracket right" aria-hidden="true" />
              </div>
              <span className="rubik-live-r-note">
                {progress < 0.99 && progress > 0.01
                  ? `Interpolating R(${Math.round(currentAngleDeg)}°)`
                  : `Exact ${direction === 'cw' ? 'Clockwise (−90°)' : 'Counterclockwise (+90°)'} Matrix`}
              </span>
            </div>
          </div>

          {/* 2x9 Input Coordinate Matrix C */}
          <div className="rubik-matrix-panel">
            <div className="rubik-matrix-panel-label">
              2. Input Coordinate Matrix <code>C</code> (2×9, columns = stickers 1..9)
            </div>
            <div className="rubik-2x9-scroll">
              <div className="rubik-2x9-grid">
                <div className="rubik-2x9-header-row">
                  <span className="rubik-2x9-row-lbl" />
                  {STICKER_POSITIONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`rubik-2x9-col-tag ${s.id === selectedStickerId ? 'active' : ''}`}
                      onClick={() => setSelectedStickerId(s.id)}
                    >
                      #{s.id}
                    </button>
                  ))}
                </div>
                {['x', 'y'].map((axis, rIdx) => (
                  <div key={axis} className="rubik-2x9-data-row">
                    <span className="rubik-2x9-row-lbl">{axis}</span>
                    {COORDINATE_MATRIX_C[rIdx].map((val, cIdx) => (
                      <span
                        key={cIdx}
                        className={`rubik-2x9-cell ${cIdx + 1 === selectedStickerId ? 'active' : ''}`}
                        onClick={() => setSelectedStickerId(cIdx + 1)}
                      >
                        {val}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 2x9 Resulting Coordinate Matrix C' = R C */}
          <div className="rubik-matrix-panel">
            <div className="rubik-matrix-panel-label">
              3. Resulting Coordinate Matrix <code>C&apos; = R · C</code> (2×9)
            </div>
            <div className="rubik-2x9-scroll">
              <div className="rubik-2x9-grid">
                <div className="rubik-2x9-header-row">
                  <span className="rubik-2x9-row-lbl" />
                  {STICKER_POSITIONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`rubik-2x9-col-tag ${s.id === selectedStickerId ? 'active' : ''}`}
                      onClick={() => setSelectedStickerId(s.id)}
                    >
                      #{s.id}
                    </button>
                  ))}
                </div>
                {["x'", "y'"].map((axis, rIdx) => (
                  <div key={axis} className="rubik-2x9-data-row">
                    <span className="rubik-2x9-row-lbl">{axis}</span>
                    {liveCoords[rIdx].map((val, cIdx) => (
                      <span
                        key={cIdx}
                        className={`rubik-2x9-cell result ${cIdx + 1 === selectedStickerId ? 'active' : ''}`}
                        onClick={() => setSelectedStickerId(cIdx + 1)}
                      >
                        {fmtNum(val)}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
