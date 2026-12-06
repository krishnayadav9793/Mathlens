import React, { useState, useMemo } from 'react';
import { RotateCw, RotateCcw, Compass, Box, CheckCircle2, Info } from 'lucide-react';
import {
  COLOR_MAP,
  FACE_META,
  FACE_3D_AXIS_MAP,
  createInitialCubies,
  applyCubieMove,
  cubiesToCubeFaces,
  get3DRotationMatrix,
  multiply3x3ByVec3
} from '../utils/rubikCube';
import { MathView } from '../../../shared/ui/MathView';
import { Rubik3DCubeView, RubikSixMatricesView } from './RubikCubeViews';

const LAYER_OPTIONS = [
  { face: 'F', label: 'Front (z = +1)', axisLabel: 'z-axis' },
  { face: 'B', label: 'Back (z = −1)', axisLabel: 'z-axis' },
  { face: 'R', label: 'Right (x = +1)', axisLabel: 'x-axis' },
  { face: 'L', label: 'Left (x = −1)', axisLabel: 'x-axis' },
  { face: 'U', label: 'Upper (y = +1)', axisLabel: 'y-axis' },
  { face: 'D', label: 'Down (y = −1)', axisLabel: 'y-axis' }
];

// Numbered 1..9 stickers on the Front layer (z = +1) matching Step 2
const FRONT_STICKER_BY_XY = {
  '-1,1': 1,
  '0,1': 2,
  '1,1': 3,
  '-1,0': 4,
  '0,0': 5,
  '1,0': 6,
  '-1,-1': 7,
  '0,-1': 8,
  '1,-1': 9
};

export default function RubikStep6Coordinates3D({ isAdvanced }) {
  const [cubies, setCubies] = useState(() => createInitialCubies());
  const [activeFace, setActiveFace] = useState('F');
  const [direction, setDirection] = useState('cw'); // 'cw' | 'ccw'
  const [selectedCubieId, setSelectedCubieId] = useState('-1,-1,1'); // Sticker 7 on Front layer by default
  const [lastTurnInfo, setLastTurnInfo] = useState(null);

  const spec = FACE_3D_AXIS_MAP[activeFace];
  const signedAngleDeg = direction === 'cw' ? spec.cwDeg : -spec.cwDeg;
  const activeRotMatrix = useMemo(
    () => get3DRotationMatrix(spec.axis, signedAngleDeg),
    [spec.axis, signedAngleDeg]
  );

  const cubeFaces = useMemo(() => cubiesToCubeFaces(cubies), [cubies]);

  const selectedCubie = useMemo(
    () => cubies.find((c) => c.id === selectedCubieId) || cubies[0],
    [cubies, selectedCubieId]
  );

  const axisIdx = spec.axis === 'x' ? 0 : spec.axis === 'y' ? 1 : 2;
  const isInActiveLayer = selectedCubie.pos[axisIdx] === spec.layerCoord;

  // Predicted next vector for the selected cubie under the active layer turn
  const predictedNextPos = useMemo(() => {
    if (!isInActiveLayer) return [...selectedCubie.pos];
    return multiply3x3ByVec3(activeRotMatrix, selectedCubie.pos).map((v) => Math.round(v));
  }, [isInActiveLayer, activeRotMatrix, selectedCubie.pos]);

  // Slice cubies for interactive 3x3 layer selector (shows the 9 cubies in the active layer)
  const activeLayerCubies = useMemo(() => {
    const filtered = cubies.filter((c) => c.pos[axisIdx] === spec.layerCoord);
    // Sort in reading order looking directly at `activeFace`
    return filtered.sort((a, b) => {
      const [ax, ay, az] = a.pos;
      const [bx, by, bz] = b.pos;
      if (activeFace === 'F') return by !== ay ? by - ay : ax - bx;
      if (activeFace === 'B') return by !== ay ? by - ay : bx - ax;
      if (activeFace === 'R') return by !== ay ? by - ay : bz - az;
      if (activeFace === 'L') return by !== ay ? by - ay : az - bz;
      if (activeFace === 'U') return az !== bz ? az - bz : ax - bx;
      return bz !== az ? bz - az : ax - bx;
    });
  }, [cubies, axisIdx, spec.layerCoord, activeFace]);

  // Also include a sample cubie outside the active layer so learners can inspect stationary cubies
  const stationaryExampleCubie = useMemo(() => {
    return cubies.find((c) => c.pos[axisIdx] === 0 && c.id !== '0,0,0') || cubies[0];
  }, [cubies, axisIdx]);

  const handleApplyLayerTurn = () => {
    const notation = direction === 'ccw' ? `${activeFace}'` : activeFace;
    const beforePos = [...selectedCubie.pos];
    const nextCubies = applyCubieMove(cubies, notation);
    const updatedCubie = nextCubies.find((c) => c.id === selectedCubie.id);
    setCubies(nextCubies);
    setLastTurnInfo({
      notation,
      face: activeFace,
      axis: spec.axis,
      angleDeg: signedAngleDeg,
      cubieId: selectedCubie.id,
      beforePos,
      afterPos: updatedCubie ? [...updatedCubie.pos] : beforePos,
      moved: beforePos.some((v, idx) => updatedCubie && v !== updatedCubie.pos[idx])
    });
  };

  const handleReset = () => {
    setCubies(createInitialCubies());
    setLastTurnInfo(null);
    setSelectedCubieId('-1,-1,1');
  };

  const formatVec = (v) => `(${v[0]}, ${v[1]}, ${v[2]})`;
  const latexVec = (v) => `\\begin{bmatrix} ${v[0]} \\\\ ${v[1]} \\\\ ${v[2]} \\end{bmatrix}`;
  const latexMat3 = (m) =>
    `\\begin{bmatrix} ${m[0][0]} & ${m[0][1]} & ${m[0][2]} \\\\ ${m[1][0]} & ${m[1][1]} & ${m[1][2]} \\\\ ${m[2][0]} & ${m[2][1]} & ${m[2][2]} \\end{bmatrix}`;

  const fixedCoordName = spec.axis.toUpperCase();
  const changingCoords = spec.axis === 'z' ? 'x and y' : spec.axis === 'x' ? 'y and z' : 'x and z';

  return (
    <div className="rubik-step-stack">
      {/* 1. Layer Selector, Axis & Direction Controls */}
      <div className="rubik-card">
        <div className="rubik-card-head">
          <div>
            <h3 className="rubik-card-title">
              <Compass size={16} aria-hidden="true" />
              <span>3D Right-Handed Coordinate System (Origin at Cube Center)</span>
            </h3>
            <p className="rubik-card-sub">
              <strong>Convention:</strong> Origin <code>(0, 0, 0)</code> at center; <code>+x</code> Right,{' '}
              <code>+y</code> Up, <code>+z</code> Front; cubie positions are column vectors{' '}
              <code>v = [x, y, z]ᵀ ∈ {'{−1, 0, 1}'}³</code>.
            </p>
          </div>
          <button type="button" className="rubik-btn-secondary" onClick={handleReset} aria-label="Reset 3D cubies to solved state">
            <RotateCcw size={14} aria-hidden="true" />
            <span>Reset Cube</span>
          </button>
        </div>

        {/* Face Layer Selector */}
        <div className="rubik-face-selector-row" role="radiogroup" aria-label="Select 3D face layer">
          {LAYER_OPTIONS.map((opt) => {
            const meta = FACE_META[opt.face];
            const col = COLOR_MAP[meta.colorId];
            const active = activeFace === opt.face;
            return (
              <button
                key={opt.face}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setActiveFace(opt.face)}
                className={`rubik-face-select-btn ${active ? 'active' : ''}`}
              >
                <span
                  className="rubik-color-dot"
                  style={{ backgroundColor: col.hex, borderColor: col.borderHex }}
                  aria-hidden="true"
                />
                <span>
                  <strong>{opt.label}</strong> <small>({opt.axisLabel})</small>
                </span>
              </button>
            );
          })}
        </div>

        <div className="rubik-toolbar-row">
          <div className="rubik-control-group">
            <span className="rubik-toolbar-label">Turn Direction (viewed looking at {activeFace}):</span>
            <div className="rubik-pill-toggle" role="group" aria-label="3D layer turn direction">
              <button
                type="button"
                className={`rubik-pill-btn ${direction === 'cw' ? 'active' : ''}`}
                onClick={() => setDirection('cw')}
                aria-pressed={direction === 'cw'}
              >
                <RotateCw size={13} aria-hidden="true" />
                <span>Clockwise ({spec.cwDeg > 0 ? `+${spec.cwDeg}°` : `${spec.cwDeg}°`} about {spec.axis})</span>
              </button>
              <button
                type="button"
                className={`rubik-pill-btn ${direction === 'ccw' ? 'active' : ''}`}
                onClick={() => setDirection('ccw')}
                aria-pressed={direction === 'ccw'}
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Counterclockwise ({-spec.cwDeg > 0 ? `+${-spec.cwDeg}°` : `${-spec.cwDeg}°`} about {spec.axis})</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            className="rubik-btn-primary"
            onClick={handleApplyLayerTurn}
            aria-label={`Apply 3D layer rotation to ${spec.label}`}
          >
            <RotateCw size={14} aria-hidden="true" />
            <span>Apply {spec.label} Turn</span>
          </button>
        </div>

        {/* Step 2 <-> Step 6 Agreement Note */}
        <div className="rubik-convention-note" role="note">
          <Info size={16} className="rubik-convention-icon" aria-hidden="true" />
          <div>
            <strong>Agreement with Step 2:</strong> On the Front layer (<code>z = +1</code>), a clockwise 90° turn uses{' '}
            <MathView math={'R_z(-90^\\circ)'} />: the <code>x</code> and <code>y</code> coordinates follow the exact
            same 2×2 rule as Step 2, while <code>z = +1</code> stays constant. Cubies outside the active layer (where{' '}
            <code>{spec.axis} ≠ {spec.layerCoord}</code>) stay completely fixed.
          </div>
        </div>
      </div>

      {/* 2. Interactive Layer Cubie Picker + Vector Calculation */}
      <div className="rubik-two-col">
        {/* Left: Layer Cubie Selector & Stationary Comparison */}
        <section className="rubik-card" aria-label="Active Layer Cubie Selector">
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">
                <Box size={16} aria-hidden="true" />
                <span>Select a Cubie on {spec.label}</span>
              </h3>
              <p className="rubik-card-sub">
                Click any cubie to inspect its 3D vector <code>[x, y, z]ᵀ</code> before and after{' '}
                <code>R_{spec.axis}({signedAngleDeg}°)</code>.
              </p>
            </div>
          </div>

          <div className="rubik-layer-grid-3x3" role="grid" aria-label={`${spec.label} 3 by 3 cubie grid`}>
            {activeLayerCubies.map((c) => {
              const isSel = c.id === selectedCubie.id;
              const frontNum =
                activeFace === 'F' ? FRONT_STICKER_BY_XY[`${c.pos[0]},${c.pos[1]}`] : null;
              // Primary visible sticker color facing the selected face
              const targetNormal =
                activeFace === 'F' ? [0, 0, 1] :
                activeFace === 'B' ? [0, 0, -1] :
                activeFace === 'R' ? [1, 0, 0] :
                activeFace === 'L' ? [-1, 0, 0] :
                activeFace === 'U' ? [0, 1, 0] : [0, -1, 0];
              const faceSticker = c.stickers.find(
                (s) => s.normal[0] === targetNormal[0] && s.normal[1] === targetNormal[1] && s.normal[2] === targetNormal[2]
              );
              const col = faceSticker ? COLOR_MAP[faceSticker.colorId] : COLOR_MAP[5];

              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCubieId(c.id)}
                  className={`rubik-cubie-tile ${isSel ? 'selected' : ''}`}
                  style={{
                    backgroundColor: `${col.hex}2E`,
                    borderColor: isSel ? 'var(--accent-primary)' : col.borderHex
                  }}
                  aria-pressed={isSel}
                  aria-label={`Cubie at ${formatVec(c.pos)}`}
                >
                  {frontNum !== null && <span className="rubik-cubie-badge">#{frontNum}</span>}
                  <span className="rubik-cubie-coord">{formatVec(c.pos)}</span>
                  <span className="rubik-cubie-home">home {formatVec(c.home)}</span>
                </button>
              );
            })}
          </div>

          {/* Stationary outside-layer cubie button */}
          <div className="rubik-outside-layer-bar">
            <span className="rubik-card-sub">
              Test a cubie <strong>outside</strong> this layer (<code>{spec.axis} = 0</code>):
            </span>
            <button
              type="button"
              onClick={() => setSelectedCubieId(stationaryExampleCubie.id)}
              className={`rubik-orbit-btn ${selectedCubie.id === stationaryExampleCubie.id ? 'active' : ''}`}
            >
              Inspect Cubie {formatVec(stationaryExampleCubie.pos)} (outside {spec.label})
            </button>
          </div>
        </section>

        {/* Right: 3D Rotation Matrices & Live Vector Equation */}
        <section className="rubik-card" aria-label="3D Rotation Matrices and Vector Calculation">
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">3D Rotation Matrix &amp; Position Vector</h3>
              <p className="rubik-card-sub">
                {isInActiveLayer
                  ? `In layer ${spec.label}: ${changingCoords} transform, while ${fixedCoordName} = ${selectedCubie.pos[axisIdx]} remains fixed.`
                  : `Outside layer ${spec.label} (${fixedCoordName} = ${selectedCubie.pos[axisIdx]}): this cubie stays in place!`}
              </p>
            </div>
          </div>

          {/* Live Vector Multiplication */}
          <div className="rubik-vector-spotlight">
            <div className="rubik-spotlight-head">
              <span className="rubik-feedback-badge">
                {isInActiveLayer ? 'Active Layer Cubie' : 'Stationary Cubie (Outside Layer)'}
              </span>
              <span className="rubik-spotlight-desc">
                <code>v = {formatVec(selectedCubie.pos)}</code> → <code>v′ = {formatVec(predictedNextPos)}</code>
              </span>
            </div>

            <div className="rubik-spotlight-eq">
              {isInActiveLayer ? (
                <MathView
                  math={`v' = R_${spec.axis}(${signedAngleDeg}^\\circ)\\,v = ${latexMat3(activeRotMatrix)} ${latexVec(selectedCubie.pos)} = ${latexVec(predictedNextPos)}`}
                />
              ) : (
                <MathView
                  math={`v' = I\\,v = ${latexVec(selectedCubie.pos)} \\quad (\\text{since } ${spec.axis} = ${selectedCubie.pos[axisIdx]} \\neq ${spec.layerCoord})`}
                />
              )}
            </div>

            {lastTurnInfo && (
              <div className="rubik-impact-line" aria-live="polite">
                <CheckCircle2 size={13} className="rubik-eq-icon" aria-hidden="true" />{' '}
                <span>
                  Last turn <code>{lastTurnInfo.notation}</code> ({lastTurnInfo.angleDeg}° about {lastTurnInfo.axis}):
                  tracked cubie {lastTurnInfo.moved ? `moved from ${formatVec(lastTurnInfo.beforePos)} to ${formatVec(lastTurnInfo.afterPos)}` : `remained fixed at ${formatVec(lastTurnInfo.afterPos)}`}.
                </span>
              </div>
            )}
          </div>

          {/* Reference 3D Rotation Matrices Rx, Ry, Rz */}
          <div className="rubik-3d-mats-grid">
            <div className={`rubik-3d-mat-card ${spec.axis === 'x' ? 'active' : ''}`}>
              <div className="rubik-3d-mat-title">About x-axis (L / R)</div>
              <MathView math={'R_x(\\theta) = \\begin{bmatrix} 1 & 0 & 0 \\\\ 0 & \\cos\\theta & -\\sin\\theta \\\\ 0 & \\sin\\theta & \\cos\\theta \\end{bmatrix}'} />
            </div>
            <div className={`rubik-3d-mat-card ${spec.axis === 'y' ? 'active' : ''}`}>
              <div className="rubik-3d-mat-title">About y-axis (U / D)</div>
              <MathView math={'R_y(\\theta) = \\begin{bmatrix} \\cos\\theta & 0 & \\sin\\theta \\\\ 0 & 1 & 0 \\\\ -\\sin\\theta & 0 & \\cos\\theta \\end{bmatrix}'} />
            </div>
            <div className={`rubik-3d-mat-card ${spec.axis === 'z' ? 'active' : ''}`}>
              <div className="rubik-3d-mat-title">About z-axis (F / B)</div>
              <MathView math={'R_z(\\theta) = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta & 0 \\\\ \\sin\\theta & \\cos\\theta & 0 \\\\ 0 & 0 & 1 \\end{bmatrix}'} />
            </div>
          </div>

          {isAdvanced && (
            <div className="rubik-insight-strip">
              <Info size={14} className="rubik-insight-icon" aria-hidden="true" />
              <span>
                <strong>3D Block Structure:</strong> For <code>z = +1</code>,{' '}
                <MathView math={'R_z(-90^\\circ)'} /> has the exact Step 2 matrix{' '}
                <MathView math={'\\begin{bmatrix} 0 & 1 \\\\ -1 & 0 \\end{bmatrix}'} /> in its top-left 2×2 block and
                1 in the bottom-right entry to preserve <code>z</code>.
              </span>
            </div>
          )}
        </section>
      </div>

      {/* 3. Synchronized 3D Cube & Six Matrices Derived Directly From 3D Cubies */}
      <div className="rubik-sync-layout mode-all">
        <section className="rubik-card rubik-viz-card" aria-label="3D Cube View From Cubie Model">
          <Rubik3DCubeView
            cube={cubeFaces}
            subtitle="Projected directly from the 27 cubie position vectors and sticker normals"
          />
        </section>

        <section className="rubik-card rubik-viz-card" aria-label="Six Face Matrices From Cubie Model">
          <div className="rubik-card-head compact">
            <div>
              <h3 className="rubik-card-title">Six Face Matrices (Synced with 3D Cubies)</h3>
              <p className="rubik-card-sub">
                Every matrix entry is computed from the current 3D cubie positions and rotated sticker normals.
              </p>
            </div>
          </div>
          <RubikSixMatricesView cube={cubeFaces} compact />
        </section>
      </div>
    </div>
  );
}
