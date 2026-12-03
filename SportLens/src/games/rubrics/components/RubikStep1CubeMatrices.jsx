import React, { useState, useRef, useMemo } from 'react';
import {
  Box,
  Grid,
  LayoutGrid,
  RotateCcw,
  RotateCw,
  Shuffle,
  Undo2,
  Eye,
  Compass,
  Info
} from 'lucide-react';
import {
  COLOR_MAP,
  FACE_META,
  CUBE_MOVE_CONTROLS,
  createSolvedCube,
  applyCubeMove,
  isCubeSolved,
  getAffectedStickerKeys,
  getMoveDescription
} from '../utils/rubikCube';
import { MathView } from '../../../components/common/MathView';

const VIEW_MODES = [
  { id: 'all', label: 'All Views Synced', icon: LayoutGrid },
  { id: 'cube', label: '3D Cube', icon: Box },
  { id: 'net', label: 'Unfolded Net', icon: Compass },
  { id: 'matrices', label: '6 Face Matrices', icon: Grid }
];

const NET_LAYOUT = [
  { face: 'U', gridRow: 1, gridCol: 2 },
  { face: 'L', gridRow: 2, gridCol: 1 },
  { face: 'F', gridRow: 2, gridCol: 2 },
  { face: 'R', gridRow: 2, gridCol: 3 },
  { face: 'B', gridRow: 2, gridCol: 4 },
  { face: 'D', gridRow: 3, gridCol: 2 }
];

const SCRAMBLE_POOL = ['U', "U'", 'D', "D'", 'F', "F'", 'B', "B'", 'R', "R'", 'L', "L'"];

export default function RubikStep1CubeMatrices({ isAdvanced }) {
  const [cube, setCube] = useState(() => createSolvedCube());
  const [moveHistory, setMoveHistory] = useState([]);
  const [viewMode, setViewMode] = useState('all');
  const [showNumbersOnCube, setShowNumbersOnCube] = useState(true);
  const [rotX, setRotX] = useState(-26);
  const [rotY, setRotY] = useState(-36);
  const [turnPulse, setTurnPulse] = useState(0);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseX: -26, baseY: -36 });

  const lastMove = moveHistory.length > 0 ? moveHistory[moveHistory.length - 1] : null;
  const solved = useMemo(() => isCubeSolved(cube), [cube]);
  const affectedKeys = useMemo(
    () => (lastMove ? getAffectedStickerKeys(lastMove[0]) : new Set()),
    [lastMove]
  );

  const handleApplyMove = (notation) => {
    setCube((prev) => applyCubeMove(prev, notation));
    setMoveHistory((prev) => [...prev, notation]);
    setTurnPulse((p) => p + 1);
  };

  const handleUndo = () => {
    if (moveHistory.length === 0) return;
    const last = moveHistory[moveHistory.length - 1];
    const inverse = last.endsWith("'") ? last[0] : `${last[0]}'`;
    setCube((prev) => applyCubeMove(prev, inverse));
    setMoveHistory((prev) => prev.slice(0, -1));
    setTurnPulse((p) => p + 1);
  };

  const handleReset = () => {
    setCube(createSolvedCube());
    setMoveHistory([]);
    setTurnPulse(0);
  };

  const handleScramble = () => {
    let next = cube;
    const picked = [];
    let prevFace = lastMove ? lastMove[0] : '';
    for (let i = 0; i < 5; i++) {
      const candidates = SCRAMBLE_POOL.filter((m) => m[0] !== prevFace);
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      picked.push(chosen);
      next = applyCubeMove(next, chosen);
      prevFace = chosen[0];
    }
    setCube(next);
    setMoveHistory((prev) => [...prev, ...picked]);
    setTurnPulse((p) => p + 1);
  };

  const handlePointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: rotX,
      baseY: rotY
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setRotY(dragRef.current.baseY + dx * 0.6);
    setRotX(Math.max(-85, Math.min(85, dragRef.current.baseX - dy * 0.6)));
  };

  const handlePointerUp = (e) => {
    dragRef.current.active = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const renderCubeFaceStickers = (faceKey) => {
    const faceMatrix = cube[faceKey];
    return (
      <div className="rubik-3d-grid">
        {faceMatrix.map((row, r) =>
          row.map((val, c) => {
            const color = COLOR_MAP[val];
            const isChanged = affectedKeys.has(`${faceKey}-${r}-${c}`);
            return (
              <div
                key={`${faceKey}-${r}-${c}-${turnPulse}`}
                className={`rubik-3d-sticker ${isChanged ? 'changed' : ''}`}
                style={{
                  backgroundColor: color.hex,
                  color: color.darkTextHex,
                  borderColor: color.borderHex
                }}
              >
                {showNumbersOnCube ? val : ''}
              </div>
            );
          })
        )}
      </div>
    );
  };

  const showCube = viewMode === 'all' || viewMode === 'cube';
  const showNet = viewMode === 'all' || viewMode === 'net';
  const showMatrices = viewMode === 'all' || viewMode === 'matrices';

  return (
    <div className="rubik-step-stack">
      {/* 1. Numeric Color Legend & View Switcher */}
      <div className="rubik-card">
        <div className="rubik-toolbar-row">
          <div className="rubik-legend-chips" aria-label="Color to number mapping">
            <span className="rubik-toolbar-label">Number Mapping:</span>
            {Object.values(COLOR_MAP).map((col) => (
              <span key={col.id} className="rubik-color-chip">
                <span
                  className="rubik-color-dot"
                  style={{ backgroundColor: col.hex, borderColor: col.borderHex }}
                  aria-hidden="true"
                />
                <span>
                  {col.name} = <strong>{col.id}</strong>
                </span>
              </span>
            ))}
          </div>

          <div className="rubik-view-switcher" role="tablist" aria-label="Synchronized cube views">
            {VIEW_MODES.map((m) => {
              const Icon = m.icon;
              const active = viewMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setViewMode(m.id)}
                  className={`rubik-view-btn ${active ? 'active' : ''}`}
                >
                  <Icon size={14} aria-hidden="true" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Adaptive Learner Insight */}
        <div className="rubik-insight-strip">
          <Info size={15} className="rubik-insight-icon" aria-hidden="true" />
          {isAdvanced ? (
            <span>
              <strong>Matrix State Representation:</strong> Each face is a matrix{' '}
              <MathView math={'M \\in \\{1,\\dots,6\\}^{3\\times 3}'} />. Every quarter-turn updates both the
              rotated face matrix and the four adjoining 3-element edge vectors on neighboring faces.
            </span>
          ) : (
            <span>
              <strong>Intuition:</strong> Replacing colors with numbers 1–6 turns the Rubik&apos;s Cube into six{' '}
              <code>3×3</code> tables. Turning any face twists that face <em>and</em> slides the ring of stickers
              touching its four edges!
            </span>
          )}
        </div>
      </div>

      {/* 2. Face-Turn Controls & Move Log */}
      <div className="rubik-card">
        <div className="rubik-card-head">
          <div>
            <h3 className="rubik-card-title">Face-Turn Controls (90° Quarter-Turns)</h3>
            <p className="rubik-card-sub">
              Each turn rotates that face and updates the adjoining edge strips on its four neighboring faces across all views.
            </p>
          </div>
          <div className="rubik-action-cluster">
            <span className={`rubik-status-pill ${solved ? 'solved' : 'scrambled'}`}>
              {solved ? 'Solved State' : `${moveHistory.length} ${moveHistory.length === 1 ? 'Move' : 'Moves'} Applied`}
            </span>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={handleScramble}
              aria-label="Apply 5 random face turns"
            >
              <Shuffle size={14} aria-hidden="true" />
              <span>Scramble (5)</span>
            </button>
            <button
              type="button"
              className="rubik-btn-secondary"
              onClick={handleUndo}
              disabled={moveHistory.length === 0}
              aria-label="Undo last move"
            >
              <Undo2 size={14} aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              className="rubik-btn-primary"
              onClick={handleReset}
              disabled={solved && moveHistory.length === 0}
              aria-label="Reset cube to solved state"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset to Solved</span>
            </button>
          </div>
        </div>

        <div className="rubik-moves-grid">
          {CUBE_MOVE_CONTROLS.map((ctrl) => {
            const color = COLOR_MAP[ctrl.colorId];
            return (
              <div key={ctrl.face} className="rubik-face-control-group">
                <div className="rubik-face-control-label">
                  <span
                    className="rubik-color-dot"
                    style={{ backgroundColor: color.hex, borderColor: color.borderHex }}
                    aria-hidden="true"
                  />
                  <span>{ctrl.label}</span>
                  <span className="rubik-face-color-tag">{ctrl.colorName}</span>
                </div>
                <div className="rubik-face-control-btns">
                  <button
                    type="button"
                    className={`rubik-move-btn ${lastMove === ctrl.cw ? 'last' : ''}`}
                    onClick={() => handleApplyMove(ctrl.cw)}
                    aria-label={`Turn ${ctrl.label} (${ctrl.colorName}) 90 degrees clockwise`}
                  >
                    <RotateCw size={13} aria-hidden="true" />
                    <span>{ctrl.cw} CW</span>
                  </button>
                  <button
                    type="button"
                    className={`rubik-move-btn ${lastMove === ctrl.ccw ? 'last' : ''}`}
                    onClick={() => handleApplyMove(ctrl.ccw)}
                    aria-label={`Turn ${ctrl.label} (${ctrl.colorName}) 90 degrees counterclockwise`}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>{ctrl.ccw} CCW</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Last move feedback & sequence */}
        <div className="rubik-move-feedback" aria-live="polite">
          {lastMove ? (
            <>
              <span className="rubik-feedback-badge">Last Turn: {lastMove}</span>
              <span className="rubik-feedback-text">
                {getMoveDescription(lastMove)} — highlighted stickers show the rotated face and its 4 adjoining neighbor edge strips.
              </span>
            </>
          ) : (
            <span className="rubik-feedback-text">
              Cube is in its solved state. Click any face turn above (for example <strong>R CW</strong> or{' '}
              <strong>U CW</strong>) to watch the 3D cube, unfolded net, and six 3×3 matrices update together.
            </span>
          )}
        </div>
      </div>

      {/* 3. Synchronized Visualizations */}
      <div className={`rubik-sync-layout mode-${viewMode}`}>
        {/* 3D Interactive Cube */}
        {showCube && (
          <section className="rubik-card rubik-viz-card" aria-label="3D Rubik's Cube View">
            <div className="rubik-card-head compact">
              <div>
                <h3 className="rubik-card-title">Interactive 3D Cube</h3>
                <p className="rubik-card-sub">Drag to orbit • Top = White (1), Front = Green (5), Right = Red (3)</p>
              </div>
              <button
                type="button"
                className={`rubik-chip-toggle ${showNumbersOnCube ? 'active' : ''}`}
                onClick={() => setShowNumbersOnCube((s) => !s)}
                aria-pressed={showNumbersOnCube}
              >
                <Eye size={13} aria-hidden="true" />
                <span>{showNumbersOnCube ? 'Numbers On' : 'Colors Only'}</span>
              </button>
            </div>

            <div
              className="rubik-3d-stage"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              role="region"
              aria-label="Interactive 3D Rubik's Cube canvas. Use camera buttons below or drag to rotate view."
            >
              <div
                className="rubik-3d-cube"
                style={{ transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)` }}
              >
                <div className="rubik-3d-face face-F">{renderCubeFaceStickers('F')}</div>
                <div className="rubik-3d-face face-B">{renderCubeFaceStickers('B')}</div>
                <div className="rubik-3d-face face-R">{renderCubeFaceStickers('R')}</div>
                <div className="rubik-3d-face face-L">{renderCubeFaceStickers('L')}</div>
                <div className="rubik-3d-face face-U">{renderCubeFaceStickers('U')}</div>
                <div className="rubik-3d-face face-D">{renderCubeFaceStickers('D')}</div>
              </div>
            </div>

            <div className="rubik-orbit-bar">
              <button
                type="button"
                className="rubik-orbit-btn"
                onClick={() => {
                  setRotX(-26);
                  setRotY(-36);
                }}
              >
                Front-Top-Right (U, F, R)
              </button>
              <button
                type="button"
                className="rubik-orbit-btn"
                onClick={() => {
                  setRotX(26);
                  setRotY(144);
                }}
              >
                Back-Bottom-Left (D, B, L)
              </button>
              <button
                type="button"
                className="rubik-orbit-btn"
                onClick={() => setRotY((y) => y - 45)}
                aria-label="Orbit cube right"
              >
                Orbit ↻ 45°
              </button>
              <button
                type="button"
                className="rubik-orbit-btn"
                onClick={() => setRotY((y) => y + 45)}
                aria-label="Orbit cube left"
              >
                Orbit ↺ 45°
              </button>
            </div>
          </section>
        )}

        {/* Unfolded Net View */}
        {showNet && (
          <section className="rubik-card rubik-viz-card" aria-label="Unfolded Cube Net View">
            <div className="rubik-card-head compact">
              <div>
                <h3 className="rubik-card-title">Unfolded Cube Net</h3>
                <p className="rubik-card-sub">
                  Consistent orientation: Top = U (1), Left = L (4), Front = F (5), Right = R (3), Back = B (6), Bottom = D (2)
                </p>
              </div>
            </div>

            <div className="rubik-net-scroll">
              <div className="rubik-net-grid">
                {NET_LAYOUT.map(({ face, gridRow, gridCol }) => {
                  const meta = FACE_META[face];
                  return (
                    <div
                      key={face}
                      className="rubik-net-face"
                      style={{ gridRow, gridColumn: gridCol }}
                    >
                      <div className="rubik-net-face-label">
                        <strong>{face}</strong> ({meta.colorName})
                      </div>
                      <div className="rubik-net-cells">
                        {cube[face].map((row, r) =>
                          row.map((val, c) => {
                            const col = COLOR_MAP[val];
                            const isChanged = affectedKeys.has(`${face}-${r}-${c}`);
                            return (
                              <div
                                key={`${face}-${r}-${c}`}
                                className={`rubik-net-cell ${isChanged ? 'changed' : ''}`}
                                style={{
                                  backgroundColor: col.hex,
                                  color: col.darkTextHex,
                                  borderColor: col.borderHex
                                }}
                                title={`${meta.name} [${r},${c}] = ${val} (${col.name})`}
                              >
                                {val}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Six 3x3 Numerical Matrices */}
      {showMatrices && (
        <section className="rubik-card" aria-label="Six 3x3 Numerical Face Matrices">
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">Six Numerical 3×3 Face Matrices</h3>
              <p className="rubik-card-sub">
                Every matrix mirrors its exact face orientation in the unfolded net and 3D cube.
              </p>
            </div>
            {isAdvanced && (
              <span className="rubik-formula-pill">
                <MathView math={'W, O, G, R, B, Y \\in \\{1,2,3,4,5,6\\}^{3\\times 3}'} />
              </span>
            )}
          </div>

          <div className="rubik-matrices-grid">
            {['U', 'L', 'F', 'R', 'B', 'D'].map((faceKey) => {
              const meta = FACE_META[faceKey];
              const faceColor = COLOR_MAP[meta.colorId];
              return (
                <div key={faceKey} className="rubik-matrix-box">
                  <div className="rubik-matrix-box-header">
                    <span className="rubik-matrix-symbol">
                      <span
                        className="rubik-color-dot"
                        style={{ backgroundColor: faceColor.hex, borderColor: faceColor.borderHex }}
                        aria-hidden="true"
                      />
                      <strong>{meta.matrixSymbol}</strong> ({faceKey} • {meta.colorName})
                    </span>
                    <span className="rubik-matrix-dim">3×3</span>
                  </div>

                  <div className="rubik-bracket-matrix" role="table" aria-label={`${meta.colorName} 3 by 3 matrix`}>
                    <span className="rubik-bracket left" aria-hidden="true" />
                    <div className="rubik-matrix-table">
                      {cube[faceKey].map((row, r) => (
                        <div key={r} className="rubik-matrix-row" role="row">
                          {row.map((val, c) => {
                            const cellCol = COLOR_MAP[val];
                            const isChanged = affectedKeys.has(`${faceKey}-${r}-${c}`);
                            return (
                              <span
                                key={c}
                                role="cell"
                                className={`rubik-matrix-cell ${isChanged ? 'changed' : ''}`}
                                style={{
                                  backgroundColor: `${cellCol.hex}26`,
                                  borderColor: isChanged ? 'var(--accent-primary)' : `${cellCol.borderHex}66`
                                }}
                              >
                                {val}
                              </span>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                    <span className="rubik-bracket right" aria-hidden="true" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
