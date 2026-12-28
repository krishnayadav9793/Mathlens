import React, { useState, useMemo } from 'react';
import {
  Grid,
  RotateCcw,
  Target,
  Info,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import CarromBoard from '../components/CarromBoard';
import { MathView } from '../../../shared/ui/MathView';
import {
  INITIAL_COIN_POS,
  computePocketEntryAnalysis,
  formatBoardNumber
} from '../math/carrom';

const ANGLE_PRESETS = [0, 45, 90, 180, 270];

export default function Step7PocketEntry({ isAdvanced }) {
  const [coinPos, setCoinPos] = useState(INITIAL_COIN_POS);
  const [angleDeg, setAngleDeg] = useState(40);
  const [captureRadius, setCaptureRadius] = useState(0.8);
  const [selectedPocketId, setSelectedPocketId] = useState('P2');
  const [showGrid, setShowGrid] = useState(true);

  const analysis = useMemo(
    () => computePocketEntryAnalysis(coinPos, angleDeg, captureRadius),
    [coinPos, angleDeg, captureRadius]
  );

  const { dTheta, pockets, enteringPocketIds } = analysis;
  const selectedPocket = useMemo(
    () => pockets.find((p) => p.id === selectedPocketId) || pockets[0],
    [pockets, selectedPocketId]
  );

  const handleReset = () => {
    setCoinPos(INITIAL_COIN_POS);
    setAngleDeg(40);
    setCaptureRadius(0.8);
    setSelectedPocketId('P2');
  };

  const cx = formatBoardNumber(coinPos[0], 2);
  const cy = formatBoardNumber(coinPos[1], 2);
  const dxStr = formatBoardNumber(dTheta[0], 4);
  const dyStr = formatBoardNumber(dTheta[1], 4);

  const statusLabel = (p) => {
    if (p.status === 'at-pocket') return 'At Pocket';
    if (p.status === 'enters') return 'Enters Pocket';
    if (p.status === 'misses-behind') return 'Behind Coin (d·dθ ≤ 0)';
    return 'Misses (h > r)';
  };

  return (
    <div className="carrom-step-stack">
      <div className="carrom-card">
        <div className="carrom-toolbar-row">
          <div className="carrom-control-group">
            <span className="carrom-toolbar-label">Inspect Pocket:</span>
            <div className="carrom-axis-toggle" role="group" aria-label="Select pocket for projection">
              {pockets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`carrom-toggle-btn ${selectedPocket.id === p.id ? 'active' : ''}`}
                  onClick={() => setSelectedPocketId(p.id)}
                  aria-pressed={selectedPocket.id === p.id}
                >
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className={`carrom-toggle-btn ${showGrid ? 'active' : ''}`}
              onClick={() => setShowGrid((prev) => !prev)}
              aria-pressed={showGrid}
            >
              <Grid size={14} aria-hidden="true" />
              <span>{showGrid ? 'Hide Grid' : 'Show Grid'}</span>
            </button>
          </div>

          <div className="carrom-action-cluster">
            <span className="carrom-step-counter-pill">
              Entering:{' '}
              <strong>{enteringPocketIds.length > 0 ? enteringPocketIds.join(', ') : 'None'}</strong>
            </span>
            <button type="button" className="carrom-btn-secondary" onClick={handleReset}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      <div className="carrom-two-col">
        <section className="carrom-card carrom-board-card" aria-label="Pocket Entry Projection Board">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <Target size={16} aria-hidden="true" />
                <span>Vector Projection &amp; Pocket Capture Check</span>
              </h3>
              <p className="carrom-card-sub">
                Blue arrow: <MathView math={'d_\\theta'} />; dashed circles: capture radius{' '}
                <code>r = {captureRadius.toFixed(1)}</code>; perpendicular segment:{' '}
                <code>h = {selectedPocket.perpDistance.toFixed(3)}</code>.
              </p>
            </div>
            <span className="carrom-angle-badge">
              θ = {angleDeg}° • r = {captureRadius.toFixed(1)}
            </span>
          </div>

          <CarromBoard
            coinPos={coinPos}
            showStriker={false}
            showGrid={showGrid}
            draggableCoin={true}
            draggableStriker={false}
            onCoinChange={setCoinPos}
            pocketLines={pockets}
            highlightedPocketIds={[selectedPocket.id]}
            solidPocketIds={[selectedPocket.id]}
            onPocketClick={(id) => setSelectedPocketId(id)}
            movementVector={dTheta}
            movementAngleDeg={angleDeg}
            pocketCaptureRadius={captureRadius}
            projectionTarget={
              !selectedPocket.isZeroDistance
                ? {
                    pocketPos: selectedPocket.position,
                    closestPointOnRay: selectedPocket.closestPointOnRay,
                    perpDistance: selectedPocket.perpDistance,
                    canEnter: selectedPocket.canEnter,
                    label: `h${selectedPocket.id.slice(1)} = ${selectedPocket.perpDistance.toFixed(2)}`
                  }
                : null
            }
          />
        </section>

        <section className="carrom-card" aria-label="Projection Controls and Entry Evaluation">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">Projection &amp; Capture Controls</h3>
              <p className="carrom-card-sub">
                Coin enters {selectedPocket.label} iff{' '}
                <MathView math={'h_i \\le r \\text{ and } d_i \\cdot d_\\theta > 0'} />.
              </p>
            </div>
          </div>

          <div className="carrom-sliders-card">
            <div className="control-slider-block">
              <div className="control-slider-header">
                <label htmlFor="carrom-s7-theta" className="control-slider-label">
                  Direction Angle (θ)
                </label>
                <span className="control-slider-meta">{angleDeg}°</span>
              </div>
              <input
                id="carrom-s7-theta"
                type="range"
                min={0}
                max={360}
                step={1}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="glass-slider carrom-range-slider"
              />
            </div>

            <div className="carrom-preset-row">
              {ANGLE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`carrom-preset-pill ${angleDeg === preset ? 'active' : ''}`}
                  onClick={() => setAngleDeg(preset)}
                >
                  {preset}°
                </button>
              ))}
            </div>

            <div className="control-slider-block">
              <div className="control-slider-header">
                <label htmlFor="carrom-s7-radius" className="control-slider-label">
                  Effective Pocket Radius (r)
                </label>
                <span className="control-slider-meta">{captureRadius.toFixed(1)}</span>
              </div>
              <input
                id="carrom-s7-radius"
                type="range"
                min={0.1}
                max={2.0}
                step={0.1}
                value={captureRadius}
                onChange={(e) => setCaptureRadius(Number(e.target.value))}
                className="glass-slider carrom-range-slider"
              />
            </div>

            <div className="carrom-custom-vec-row">
              <div className="control-slider-block">
                <div className="control-slider-header">
                  <label htmlFor="carrom-s7-cx" className="control-slider-label">
                    Coin x
                  </label>
                  <span className="control-slider-meta">{cx}</span>
                </div>
                <input
                  id="carrom-s7-cx"
                  type="range"
                  min={0}
                  max={10}
                  step={0.5}
                  value={coinPos[0]}
                  onChange={(e) => setCoinPos([Number(e.target.value), coinPos[1]])}
                  className="glass-slider carrom-range-slider"
                />
              </div>

              <div className="control-slider-block">
                <div className="control-slider-header">
                  <label htmlFor="carrom-s7-cy" className="control-slider-label">
                    Coin y
                  </label>
                  <span className="control-slider-meta">{cy}</span>
                </div>
                <input
                  id="carrom-s7-cy"
                  type="range"
                  min={0}
                  max={10}
                  step={0.5}
                  value={coinPos[1]}
                  onChange={(e) => setCoinPos([coinPos[0], Number(e.target.value)])}
                  className="glass-slider carrom-range-slider"
                />
              </div>
            </div>
          </div>

          <div
            className={`carrom-best-banner ${selectedPocket.canEnter ? '' : 'miss'}`}
            role="status"
          >
            {selectedPocket.canEnter ? (
              <CheckCircle2 size={16} aria-hidden="true" />
            ) : (
              <XCircle size={16} aria-hidden="true" />
            )}
            <div>
              <strong>
                {selectedPocket.label}: {statusLabel(selectedPocket)}
              </strong>{' '}
              — <MathView math={`h_${selectedPocket.id.slice(1)} = ${selectedPocket.perpDistance.toFixed(3)}`} />{' '}
              vs <MathView math={`r = ${captureRadius.toFixed(1)}`} />, forward projection{' '}
              <MathView math={`d_${selectedPocket.id.slice(1)} \\cdot d_\\theta = ${selectedPocket.projScalar.toFixed(3)}`} />.
            </div>
          </div>

          <div className="carrom-calc-card">
            <div className="carrom-calc-title">
              Projection Math for {selectedPocket.label} [{selectedPocket.position[0]},{' '}
              {selectedPocket.position[1]}]
            </div>
            <div className="carrom-calc-math">
              <MathView
                math={`d_\\theta = \\begin{bmatrix} ${dxStr} \\\\ ${dyStr} \\end{bmatrix}, \\quad d_${selectedPocket.id.slice(1)}^{\\parallel} = (${selectedPocket.projScalar.toFixed(3)})\\, d_\\theta = \\begin{bmatrix} ${selectedPocket.dParallel[0].toFixed(3)} \\\\ ${selectedPocket.dParallel[1].toFixed(3)} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>
            <div className="carrom-calc-math secondary">
              <MathView
                math={`d_${selectedPocket.id.slice(1)}^{\\perp} = d_${selectedPocket.id.slice(1)} - d_${selectedPocket.id.slice(1)}^{\\parallel} = \\begin{bmatrix} ${selectedPocket.dPerp[0].toFixed(3)} \\\\ ${selectedPocket.dPerp[1].toFixed(3)} \\end{bmatrix}, \\quad h_${selectedPocket.id.slice(1)} = \\|d_${selectedPocket.id.slice(1)}^{\\perp}\\|_2 = ${selectedPocket.perpDistance.toFixed(3)}`}
                displayMode={true}
              />
            </div>
          </div>

          <div className="carrom-explain-box">
            <div className="carrom-explain-head">
              <Info size={15} aria-hidden="true" />
              <span>{isAdvanced ? 'Projection & Capture Condition' : 'Why Alignment Alone Is Not Enough'}</span>
            </div>
            <p>
              {isAdvanced
                ? 'Orthogonal projection decomposes dᵢ into dᵢ∥ along d_θ and perpendicular miss vector dᵢ⊥. Entry requires both hᵢ = ||dᵢ⊥||₂ ≤ r and forward travel dᵢ · d_θ > 0.'
                : 'Even if the line of motion passes close to a pocket, the coin only enters if the perpendicular gap h is within the pocket radius r AND the pocket lies ahead of the coin (not behind it).'}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
