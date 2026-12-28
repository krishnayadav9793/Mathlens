import React, { useState, useMemo } from 'react';
import {
  Grid,
  RotateCcw,
  Sparkles,
  Info,
  AlertTriangle,
  Scale
} from 'lucide-react';
import CarromBoard from '../components/CarromBoard';
import { MathView } from '../../../shared/ui/MathView';
import {
  INITIAL_COIN_POS,
  computePocketAlignments,
  formatBoardNumber
} from '../math/carrom';

const ANGLE_PRESETS = [0, 45, 90, 180, 270];
const INITIAL_STEP6_ANGLE = 30;

export default function Step6DotProductAlignment({ isAdvanced }) {
  const [coinPos, setCoinPos] = useState(INITIAL_COIN_POS);
  const [angleDeg, setAngleDeg] = useState(INITIAL_STEP6_ANGLE);
  const [showGrid, setShowGrid] = useState(true);

  const alignment = useMemo(
    () => computePocketAlignments(coinPos, angleDeg),
    [coinPos, angleDeg]
  );

  const { dTheta, pockets, bestPocketIds, maxDot, minPhiDeg, coinAtPocketId } = alignment;

  const alignmentArcs = useMemo(
    () =>
      pockets
        .filter((p) => p.isBestAligned && !p.isZeroDistance && Number.isFinite(p.angleRad))
        .map((p) => ({
          pocketId: p.id,
          targetRad: p.angleRad,
          phiDeg: p.phiDeg
        })),
    [pockets]
  );

  const handleReset = () => {
    setCoinPos(INITIAL_COIN_POS);
    setAngleDeg(INITIAL_STEP6_ANGLE);
  };

  const handleEqualAlignmentDemo = () => {
    setCoinPos([5, 5]);
    setAngleDeg(0);
  };

  const cx = formatBoardNumber(coinPos[0], 2);
  const cy = formatBoardNumber(coinPos[1], 2);
  const dxStr = formatBoardNumber(dTheta[0], 4);
  const dyStr = formatBoardNumber(dTheta[1], 4);
  const hasTie = bestPocketIds.length > 1;

  return (
    <div className="carrom-step-stack">
      {/* Toolbar */}
      <div className="carrom-card">
        <div className="carrom-toolbar-row">
          <div className="carrom-control-group">
            <span className="carrom-toolbar-label">Presets &amp; Grid:</span>
            <button
              type="button"
              className={`carrom-toggle-btn ${showGrid ? 'active' : ''}`}
              onClick={() => setShowGrid((prev) => !prev)}
              aria-pressed={showGrid}
            >
              <Grid size={14} aria-hidden="true" />
              <span>{showGrid ? 'Hide Grid' : 'Show Grid'}</span>
            </button>
            <button
              type="button"
              className="carrom-btn-ghost"
              onClick={handleEqualAlignmentDemo}
              title="Set C = (5, 5) and θ = 0° where P2 and P4 tie for best alignment"
            >
              <Scale size={14} aria-hidden="true" />
              <span>Equal Alignment Demo (5,5 • 0°)</span>
            </button>
          </div>

          <div className="carrom-action-cluster">
            <span className="carrom-step-counter-pill">
              Best: <strong>{bestPocketIds.length > 0 ? bestPocketIds.join(' & ') : '—'}</strong>
            </span>
            <button
              type="button"
              className="carrom-btn-secondary"
              onClick={handleReset}
              aria-label="Reset coin position and direction angle"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Left Board, Right Sliders & Dot Product Ranking */}
      <div className="carrom-two-col">
        {/* LEFT PANEL */}
        <section className="carrom-card carrom-board-card" aria-label="Dot Product Alignment Board">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <Sparkles size={16} aria-hidden="true" />
                <span>Pocket Alignment via Dot Product</span>
              </h3>
              <p className="carrom-card-sub">
                Blue arrow shows coin direction <MathView math={'d_\\theta'} />; green highlight marks the
                best-aligned pocket{hasTie ? 's (tie)' : ''}.
              </p>
            </div>
            <span className="carrom-angle-badge">
              θ = {angleDeg}° • C = ({cx}, {cy})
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
            highlightedPocketIds={bestPocketIds}
            solidPocketIds={bestPocketIds}
            showPositiveXAxisRef={true}
            movementVector={dTheta}
            movementAngleDeg={angleDeg}
            alignmentArcs={alignmentArcs}
          />

          {coinAtPocketId && (
            <div className="carrom-oob-alert" role="alert">
              <AlertTriangle size={16} aria-hidden="true" />
              <div>
                <strong>Coin at {coinAtPocketId}:</strong> Because <code>C = {coinAtPocketId}</code>,
                the displacement toward {coinAtPocketId} is zero (<code>‖d‖₂ = 0</code>), so dot-product
                alignment is evaluated against the remaining pockets.
              </div>
            </div>
          )}
        </section>

        {/* RIGHT PANEL */}
        <section className="carrom-card" aria-label="Angle, Coin Sliders, and Dot Product Table">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">Direction Angle &amp; Coin Controls</h3>
              <p className="carrom-card-sub">
                Choose direction <MathView math={'d_\\theta = [\\cos\\theta, \\sin\\theta]^T'} /> and coin
                position <MathView math={'C = [x, y]^T'} />.
              </p>
            </div>
          </div>

          {/* Three Sliders: Direction Angle theta, Coin x, Coin y */}
          <div className="carrom-sliders-card">
            <div className="control-slider-block">
              <div className="control-slider-header">
                <label htmlFor="carrom-s6-theta-slider" className="control-slider-label">
                  Direction Angle (θ)
                </label>
                <span className="control-slider-meta">{angleDeg}°</span>
              </div>
              <input
                id="carrom-s6-theta-slider"
                type="range"
                min={0}
                max={360}
                step={1}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="glass-slider carrom-range-slider"
              />
            </div>

            <div className="carrom-preset-row" aria-label="Quick direction angle presets">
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

            <div className="carrom-custom-vec-row">
              <div className="control-slider-block">
                <div className="control-slider-header">
                  <label htmlFor="carrom-s6-cx-slider" className="control-slider-label">
                    Coin x-coordinate
                  </label>
                  <span className="control-slider-meta">{cx}</span>
                </div>
                <input
                  id="carrom-s6-cx-slider"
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
                  <label htmlFor="carrom-s6-cy-slider" className="control-slider-label">
                    Coin y-coordinate
                  </label>
                  <span className="control-slider-meta">{cy}</span>
                </div>
                <input
                  id="carrom-s6-cy-slider"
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

          {/* Current Coin & Movement Vector Formula */}
          <div className="carrom-calc-card">
            <div className="carrom-calc-title">Coin Position &amp; Unit Movement Vector</div>
            <div className="carrom-calc-math">
              <MathView
                math={`C = \\begin{bmatrix} ${cx} \\\\ ${cy} \\end{bmatrix}, \\quad d_{${angleDeg}^\\circ} = \\begin{bmatrix} \\cos(${angleDeg}^\\circ) \\\\ \\sin(${angleDeg}^\\circ) \\end{bmatrix} = \\begin{bmatrix} ${dxStr} \\\\ ${dyStr} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>
            <div className="carrom-calc-math secondary">
              <MathView
                math={'\\cos\\phi_i = \\hat{d}_i \\cdot d_\\theta, \\qquad \\phi_i = \\cos^{-1}(\\hat{d}_i \\cdot d_\\theta)'}
                displayMode={true}
              />
            </div>
          </div>

          {/* Tie / Best-Aligned Callout */}
          {bestPocketIds.length > 0 && (
            <div className="carrom-best-banner" role="status">
              <Sparkles size={15} aria-hidden="true" />
              <span>
                <strong>
                  Best-Aligned Pocket{hasTie ? 's (Equal Alignment Tie)' : ''}:{' '}
                  {bestPocketIds.join(' & ')}
                </strong>{' '}
                — Maximum dot product{' '}
                <code>{maxDot !== null ? maxDot.toFixed(4) : '—'}</code>, minimum angle{' '}
                <code>φ = {minPhiDeg !== null ? `${minPhiDeg.toFixed(2)}°` : '—'}</code>.
              </span>
            </div>
          )}

          {/* All Four Pockets Alignment Cards */}
          <div className="carrom-pockets-panel">
            <div className="carrom-panel-label">Dot Product &amp; Alignment Angle for All Pockets</div>
            <div className="carrom-pocket-cards-grid">
              {pockets.map((p) => (
                <div
                  key={p.id}
                  className={`carrom-pocket-detail-btn static ${p.isBestAligned ? 'best-aligned' : ''}`}
                >
                  <div className="carrom-pocket-detail-head">
                    <strong>
                      {p.label} [{p.position[0]}, {p.position[1]}]
                    </strong>
                    <div className="carrom-pocket-tags">
                      {p.isBestAligned && (
                        <span className="carrom-mini-tag best">
                          {hasTie ? 'Tied Best' : 'Best Aligned'}
                        </span>
                      )}
                      {p.isZeroDistance && <span className="carrom-mini-tag warn">At Pocket</span>}
                    </div>
                  </div>
                  {p.isZeroDistance ? (
                    <div className="carrom-pocket-detail-meta">
                      <span>d = [0, 0] (zero distance)</span>
                      <span>d̂ · dθ = Undefined</span>
                      <span>φ = Undefined</span>
                    </div>
                  ) : (
                    <div className="carrom-pocket-detail-meta">
                      <span>
                        d̂{p.id.slice(1)} = [{p.unitVector[0].toFixed(3)}, {p.unitVector[1].toFixed(3)}]
                      </span>
                      <span>
                        d̂{p.id.slice(1)} · dθ = <strong>{p.dotProduct.toFixed(4)}</strong>
                      </span>
                      <span>
                        φ{p.id.slice(1)} = <strong>{p.phiDeg.toFixed(2)}°</strong>
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Educational Explanation */}
          <div className="carrom-edu-box">
            <div className="carrom-edu-header">
              <Info size={15} aria-hidden="true" />
              <span>
                {isAdvanced
                  ? 'Inner Product Alignment & Angular Proximity'
                  : 'Why the Dot Product Finds the Best Pocket'}
              </span>
            </div>
            {isAdvanced ? (
              <div className="carrom-edu-body">
                <p>
                  Because both <MathView math={'\\hat{d}_i'} /> and <MathView math={'d_\\theta'} /> are
                  unit vectors, their Euclidean dot product equals{' '}
                  <MathView math={'\\cos\\phi_i = \\hat{d}_i \\cdot d_\\theta \\in [-1, 1]'} />.
                </p>
                <p>
                  Since <MathView math={'\\cos\\phi'} /> decreases strictly on{' '}
                  <MathView math={'[0^\\circ, 180^\\circ]'} />, maximizing the dot product is
                  mathematically equivalent to minimizing the angular deviation{' '}
                  <MathView math={'\\phi_i = \\cos^{-1}(\\hat{d}_i \\cdot d_\\theta)'} />. When two
                  pockets lie symmetrically across <MathView math={'d_\\theta'} />, both share the same
                  maximum dot product and are highlighted together.
                </p>
              </div>
            ) : (
              <div className="carrom-edu-body">
                <p>
                  The <strong>dot product</strong> compares two unit direction arrows: it equals{' '}
                  <code>+1</code> when they point in the exact same direction (<code>φ = 0°</code>),{' '}
                  <code>0</code> when perpendicular (<code>φ = 90°</code>), and <code>−1</code> when
                  opposite (<code>φ = 180°</code>).
                </p>
                <p>
                  So the pocket with the <strong>largest dot product</strong> has the{' '}
                  <strong>smallest angle φ</strong> from the coin&apos;s travel direction. If two pockets
                  sit symmetrically on either side of the arrow, both tie and both light up!
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
