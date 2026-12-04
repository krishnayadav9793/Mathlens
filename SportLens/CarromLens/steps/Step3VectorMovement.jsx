import React, { useState } from 'react';
import {
  Grid,
  Play,
  RotateCcw,
  MoveRight,
  Info,
  AlertCircle
} from 'lucide-react';
import CarromBoard from '../components/CarromBoard';
import { MathView } from '../../../Mathlens/src/components/math/MathView';
import {
  INITIAL_COIN_POS,
  INITIAL_DISPLACEMENT,
  stepCoinPosition,
  formatBoardNumber
} from '../math/carrom';

export default function Step3VectorMovement({ isAdvanced }) {
  const [deltaX, setDeltaX] = useState(INITIAL_DISPLACEMENT[0]);
  const [deltaY, setDeltaY] = useState(INITIAL_DISPLACEMENT[1]);
  const [trajectory, setTrajectory] = useState([INITIAL_COIN_POS]);
  const [wasClampedLastStep, setWasClampedLastStep] = useState(false);
  const [showGrid, setShowGrid] = useState(true);

  const stepCount = trajectory.length - 1;
  const currentCoin = trajectory[trajectory.length - 1];
  const deltaR = [deltaX, deltaY];
  const stepPreview = stepCoinPosition(currentCoin, deltaR);

  const handleNextStep = () => {
    setTrajectory((prev) => {
      const latest = prev[prev.length - 1];
      const result = stepCoinPosition(latest, [deltaX, deltaY]);
      if (!result.canAdvance) {
        setWasClampedLastStep(true);
        return prev;
      }
      setWasClampedLastStep(result.wasClamped);
      return [...prev, result.nextPosition];
    });
  };

  const handleReset = () => {
    setTrajectory([INITIAL_COIN_POS]);
    setWasClampedLastStep(false);
  };

  const handleRestoreDefaultDelta = () => {
    setDeltaX(INITIAL_DISPLACEMENT[0]);
    setDeltaY(INITIAL_DISPLACEMENT[1]);
  };

  const cx = formatBoardNumber(currentCoin[0], 2);
  const cy = formatBoardNumber(currentCoin[1], 2);
  const dxStr = formatBoardNumber(deltaX, 1);
  const dyStr = formatBoardNumber(deltaY, 1);
  const prevCoin = stepCount > 0 ? trajectory[stepCount - 1] : INITIAL_COIN_POS;
  const pxStr = formatBoardNumber(prevCoin[0], 2);
  const pyStr = formatBoardNumber(prevCoin[1], 2);

  return (
    <div className="carrom-step-stack">
      {/* Toolbar */}
      <div className="carrom-card">
        <div className="carrom-toolbar-row">
          <div className="carrom-control-group">
            <span className="carrom-toolbar-label">Board &amp; Presets:</span>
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
              onClick={handleRestoreDefaultDelta}
              title="Set displacement vector Δr back to [2, 1]"
            >
              <span>Preset Δr = [2, 1]</span>
            </button>
          </div>

          <div className="carrom-action-cluster">
            <span className="carrom-step-counter-pill">
              Step <strong>n = {stepCount}</strong>
            </span>
            <button
              type="button"
              className="carrom-btn-primary"
              onClick={handleNextStep}
              disabled={!stepPreview.canAdvance}
              aria-label="Apply one displacement step"
            >
              <Play size={14} aria-hidden="true" />
              <span>Next Step</span>
            </button>
            <button
              type="button"
              className="carrom-btn-secondary"
              onClick={handleReset}
              aria-label="Reset coin to initial position and clear trajectory"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Left Board with Trajectory, Right Sliders & Vector Addition */}
      <div className="carrom-two-col">
        {/* LEFT PANEL */}
        <section className="carrom-card carrom-board-card" aria-label="Coin Movement Trajectory Board">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <MoveRight size={16} aria-hidden="true" />
                <span>Successive Coin Trajectory (Vector Addition)</span>
              </h3>
              <p className="carrom-card-sub">
                Solid arrows show completed steps; dashed arrow previews the next{' '}
                <MathView math={'\\Delta r'} /> displacement.
              </p>
            </div>
            <span className="carrom-angle-badge">
              C{stepCount} = ({cx}, {cy})
            </span>
          </div>

          <CarromBoard
            coinPos={currentCoin}
            showStriker={false}
            showGrid={showGrid}
            draggableCoin={false}
            draggableStriker={false}
            trajectory={trajectory}
            previewDelta={stepPreview.canAdvance ? deltaR : null}
            coinLabelPrefix={`C${stepCount}`}
          />
        </section>

        {/* RIGHT PANEL */}
        <section className="carrom-card" aria-label="Displacement Controls and Formulas">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">Displacement &amp; Step Controls</h3>
              <p className="carrom-card-sub">
                Adjust <MathView math={'\\Delta r = [\\Delta x, \\Delta y]^T'} /> and click{' '}
                <strong>Next Step</strong> to apply <MathView math={'C_{n+1} = C_n + \\Delta r'} />.
              </p>
            </div>
          </div>

          {/* Displacement Sliders */}
          <div className="carrom-sliders-card">
            <div className="control-slider-block">
              <div className="control-slider-header">
                <label htmlFor="carrom-dx-slider" className="control-slider-label">
                  x-Displacement (Δx)
                </label>
                <span className="control-slider-meta">{dxStr} units</span>
              </div>
              <input
                id="carrom-dx-slider"
                type="range"
                min={-5}
                max={5}
                step={0.5}
                value={deltaX}
                onChange={(e) => setDeltaX(Number(e.target.value))}
                className="glass-slider carrom-range-slider"
              />
            </div>

            <div className="control-slider-block">
              <div className="control-slider-header">
                <label htmlFor="carrom-dy-slider" className="control-slider-label">
                  y-Displacement (Δy)
                </label>
                <span className="control-slider-meta">{dyStr} units</span>
              </div>
              <input
                id="carrom-dy-slider"
                type="range"
                min={-5}
                max={5}
                step={0.5}
                value={deltaY}
                onChange={(e) => setDeltaY(Number(e.target.value))}
                className="glass-slider carrom-range-slider"
              />
            </div>
          </div>

          {/* Boundary Clamping Notice */}
          {(wasClampedLastStep || stepPreview.wasClamped) && (
            <div className="carrom-boundary-note" role="status">
              <AlertCircle size={15} aria-hidden="true" />
              <span>
                {!stepPreview.canAdvance
                  ? 'Coin is at the 10 × 10 board boundary for this Δr direction. Adjust Δr or click Reset.'
                  : stepPreview.wasClamped
                  ? 'Next step will reach the 10 × 10 board edge and be clamped within [0, 10].'
                  : 'Previous step reached the 10 × 10 board edge and was clamped within [0, 10].'}
              </span>
            </div>
          )}

          {/* Live Vector Addition Formula Cards */}
          <div className="carrom-calc-card">
            <div className="carrom-calc-title">
              Current Displacement Vector &amp; Updated Position (Step {stepCount})
            </div>
            <div className="carrom-calc-math">
              {stepCount === 0 ? (
                <MathView
                  math={`C_0 = \\begin{bmatrix} ${cx} \\\\ ${cy} \\end{bmatrix}, \\quad \\Delta r = \\begin{bmatrix} ${dxStr} \\\\ ${dyStr} \\end{bmatrix}`}
                  displayMode={true}
                />
              ) : (
                <MathView
                  math={`C_{${stepCount}} = C_{${stepCount - 1}} + \\Delta r = \\begin{bmatrix} ${pxStr} \\\\ ${pyStr} \\end{bmatrix} + \\begin{bmatrix} ${dxStr} \\\\ ${dyStr} \\end{bmatrix} = \\begin{bmatrix} ${cx} \\\\ ${cy} \\end{bmatrix}`}
                  displayMode={true}
                />
              )}
            </div>
            <div className="carrom-calc-math secondary">
              <MathView
                math={`\\text{General Rule (constant } \\Delta r \\text{): } C_n = C_0 + n\\,\\Delta r`}
                displayMode={true}
              />
            </div>
          </div>

          {/* Trajectory History */}
          <div className="carrom-trajectory-list-card">
            <div className="carrom-panel-label">
              Trajectory History ({trajectory.length} position{trajectory.length === 1 ? '' : 's'})
            </div>
            <div className="carrom-trajectory-pills">
              {trajectory.map((pt, idx) => (
                <span
                  key={idx}
                  className={`carrom-traj-pill ${idx === trajectory.length - 1 ? 'current' : ''}`}
                >
                  C<sub>{idx}</sub> = [{formatBoardNumber(pt[0], 2)}, {formatBoardNumber(pt[1], 2)}]
                </span>
              ))}
            </div>
          </div>

          {/* Educational Explanation */}
          <div className="carrom-edu-box">
            <div className="carrom-edu-header">
              <Info size={15} aria-hidden="true" />
              <span>{isAdvanced ? 'Affine Translation & Repeated Addition' : 'What Is Vector Addition Doing?'}</span>
            </div>
            <div className="carrom-edu-body">
              {isAdvanced ? (
                <p>
                  Each click applies a pure translation <MathView math={'T_{\\Delta r}(C) = C + \\Delta r'} />{' '}
                  in <MathView math={'\\mathbb{R}^2'} /> (without collision physics, friction, or spin).
                  Repeating an identical displacement <MathView math={'n'} /> times yields scalar
                  multiplication <MathView math={'C_n = C_0 + n\\,\\Delta r'} />, producing collinear points
                  along a straight ray until bounded by <MathView math={'[0, 10]^2'} />.
                </p>
              ) : (
                <p>
                  Adding <MathView math={'\\Delta r'} /> shifts the coin by <MathView math={'\\Delta x'} />{' '}
                  horizontally and <MathView math={'\\Delta y'} /> vertically in one step. Clicking{' '}
                  <strong>Next Step</strong> repeats the same jump, tracing a straight line of positions
                  without collision physics.
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
