import React, { useState, useMemo } from 'react';
import {
  Grid,
  Play,
  RotateCcw,
  RotateCw,
  Info,
  AlertTriangle,
  Compass
} from 'lucide-react';
import CarromBoard from '../components/CarromBoard';
import { MathView } from '../../../shared/ui/MathView';
import {
  INITIAL_COIN_POS,
  INITIAL_ROTATION_VECTOR,
  Y_AXIS_VECTOR,
  computeRotatedDisplacement,
  computeRotatedTrajectory,
  computeNthPosition,
  isWithinBoard,
  formatBoardNumber
} from '../math/carrom';

const ANGLE_PRESETS = [0, 45, 90, 135, 180, 270];
const DEFAULT_STEP_COUNT = 3;

export default function Step4RotationMatrix({ isAdvanced }) {
  const [angleDeg, setAngleDeg] = useState(0);
  const [axisDirection, setAxisDirection] = useState('x'); // 'x' | 'y' | 'custom'
  const [baseVector, setBaseVector] = useState(INITIAL_ROTATION_VECTOR);
  const [stepCount, setStepCount] = useState(DEFAULT_STEP_COUNT);
  const [showGrid, setShowGrid] = useState(true);

  const { rotationMatrix, rotatedVector } = useMemo(
    () => computeRotatedDisplacement(baseVector, angleDeg),
    [baseVector, angleDeg]
  );

  const trajectoryResult = useMemo(
    () => computeRotatedTrajectory(INITIAL_COIN_POS, rotatedVector, stepCount),
    [rotatedVector, stepCount]
  );

  const {
    steps,
    validPositions,
    firstOutOfBoundsStep,
    boundaryExitPoint,
    hasOutOfBounds
  } = trajectoryResult;

  // Check whether adding 1 more step from the last valid position would exit the board
  const nextStepProbe = useMemo(
    () => computeNthPosition(INITIAL_COIN_POS, rotatedVector, validPositions.length),
    [rotatedVector, validPositions.length]
  );
  const nextStepInBounds = !hasOutOfBounds && isWithinBoard(nextStepProbe);

  const currentCoin = validPositions[validPositions.length - 1] || INITIAL_COIN_POS;
  const activeStepIdx = validPositions.length - 1;

  const baseMagnitude = useMemo(
    () => Math.hypot(baseVector[0], baseVector[1]),
    [baseVector]
  );

  const handleSelectAxis = (axis) => {
    const mag = baseMagnitude > 1e-6 ? baseMagnitude : 1;
    setAxisDirection(axis);
    if (axis === 'x') {
      setBaseVector([INITIAL_ROTATION_VECTOR[0] * mag, INITIAL_ROTATION_VECTOR[1] * mag]);
    } else {
      setBaseVector([Y_AXIS_VECTOR[0] * mag, Y_AXIS_VECTOR[1] * mag]);
    }
  };

  const handleMagnitudeChange = (nextMag) => {
    if (axisDirection === 'x') {
      setBaseVector([nextMag, 0]);
    } else if (axisDirection === 'y') {
      setBaseVector([0, nextMag]);
    } else {
      const currentMag = Math.hypot(baseVector[0], baseVector[1]);
      if (currentMag > 1e-6) {
        const ratio = nextMag / currentMag;
        setBaseVector([
          Number((baseVector[0] * ratio).toFixed(2)),
          Number((baseVector[1] * ratio).toFixed(2))
        ]);
      } else {
        setAxisDirection('x');
        setBaseVector([nextMag, 0]);
      }
    }
  };

  const handleComponentChange = (index, val) => {
    const next = [...baseVector];
    next[index] = val;
    setBaseVector(next);
    if (Math.abs(next[1]) < 1e-9 && next[0] > 0) {
      setAxisDirection('x');
    } else if (Math.abs(next[0]) < 1e-9 && next[1] > 0) {
      setAxisDirection('y');
    } else {
      setAxisDirection('custom');
    }
  };

  const handleNextStep = () => {
    if (hasOutOfBounds) return;
    setStepCount((prev) => prev + 1);
  };

  const handleReset = () => {
    setAngleDeg(0);
    setAxisDirection('x');
    setBaseVector(INITIAL_ROTATION_VECTOR);
    setStepCount(0);
  };

  const r00 = formatBoardNumber(rotationMatrix[0][0], 4);
  const r01 = formatBoardNumber(rotationMatrix[0][1], 4);
  const r10 = formatBoardNumber(rotationMatrix[1][0], 4);
  const r11 = formatBoardNumber(rotationMatrix[1][1], 4);

  const d0x = formatBoardNumber(baseVector[0], 2);
  const d0y = formatBoardNumber(baseVector[1], 2);
  const rvx = formatBoardNumber(rotatedVector[0], 4);
  const rvy = formatBoardNumber(rotatedVector[1], 4);
  const radStr = ((angleDeg * Math.PI) / 180).toFixed(3);

  const curX = formatBoardNumber(currentCoin[0], 4);
  const curY = formatBoardNumber(currentCoin[1], 4);

  const isBaseZero = baseMagnitude < 1e-6;

  return (
    <div className="carrom-step-stack">
      {/* Toolbar */}
      <div className="carrom-card">
        <div className="carrom-toolbar-row">
          <div className="carrom-control-group">
            <span className="carrom-toolbar-label">Initial Direction:</span>
            <div className="carrom-axis-toggle" role="group" aria-label="Initial direction vector">
              <button
                type="button"
                className={`carrom-toggle-btn ${axisDirection === 'x' ? 'active' : ''}`}
                onClick={() => handleSelectAxis('x')}
                aria-pressed={axisDirection === 'x'}
              >
                <span>X-axis [1, 0]</span>
              </button>
              <button
                type="button"
                className={`carrom-toggle-btn ${axisDirection === 'y' ? 'active' : ''}`}
                onClick={() => handleSelectAxis('y')}
                aria-pressed={axisDirection === 'y'}
              >
                <span>Y-axis [0, 1]</span>
              </button>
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
              Steps <strong>n = {stepCount}</strong>
            </span>
            <button
              type="button"
              className="carrom-btn-primary"
              onClick={handleNextStep}
              disabled={hasOutOfBounds || isBaseZero}
              aria-label="Apply one rotated displacement step"
            >
              <Play size={14} aria-hidden="true" />
              <span>Next Step</span>
            </button>
            <button
              type="button"
              className="carrom-btn-secondary"
              onClick={handleReset}
              aria-label="Reset rotation angle, displacement, and trajectory"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Left Board with Rotated Trajectory, Right Matrix & Controls */}
      <div className="carrom-two-col">
        {/* LEFT PANEL */}
        <section className="carrom-card carrom-board-card" aria-label="Rotated Trajectory Carrom Board">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <RotateCw size={16} aria-hidden="true" />
                <span>Rotated Coin Trajectory</span>
              </h3>
              <p className="carrom-card-sub">
                Rotating <MathView math={'d_0'} /> by <MathView math={`\\theta = ${angleDeg}^\\circ`} />{' '}
                steers the trajectory <MathView math={'C_n = C_0 + n\\,d_\\theta'} /> dynamically.
              </p>
            </div>
            <span className="carrom-angle-badge">
              θ = {angleDeg}° • C{activeStepIdx} = ({curX}, {curY})
            </span>
          </div>

          <CarromBoard
            coinPos={currentCoin}
            showStriker={false}
            showGrid={showGrid}
            draggableCoin={false}
            draggableStriker={false}
            trajectory={validPositions}
            previewDelta={nextStepInBounds ? rotatedVector : null}
            coinLabelPrefix={`C${activeStepIdx}`}
            referenceOrigin={INITIAL_COIN_POS}
            referenceVector={baseVector}
            rotatedDirectionVector={rotatedVector}
            rotationAngleDeg={angleDeg}
            boundaryStopPoint={boundaryExitPoint}
          />

          {hasOutOfBounds && firstOutOfBoundsStep && (
            <div className="carrom-oob-alert" role="alert">
              <AlertTriangle size={16} aria-hidden="true" />
              <div>
                <strong>Outside Board Boundary:</strong> Step{' '}
                <code>
                  C{firstOutOfBoundsStep.step} = [
                  {formatBoardNumber(firstOutOfBoundsStep.position[0], 4)},{' '}
                  {formatBoardNumber(firstOutOfBoundsStep.position[1], 4)}]
                </code>{' '}
                falls outside <code>[0, 10] × [0, 10]</code> and is not plotted on the board. Visual
                positions stop at <code>C{activeStepIdx}</code> (no rebound physics in this step).
              </div>
            </div>
          )}
        </section>

        {/* RIGHT PANEL */}
        <section className="carrom-card" aria-label="Rotation Matrix Controls and Calculations">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <Compass size={16} aria-hidden="true" />
                <span>Rotation Matrix &amp; Displacement</span>
              </h3>
              <p className="carrom-card-sub">
                Adjust angle <MathView math={'\\theta'} /> and base vector <MathView math={'d_0'} /> to
                compute <MathView math={'d_\\theta = R(\\theta)d_0'} />.
              </p>
            </div>
          </div>

          {/* Angle & Displacement Sliders */}
          <div className="carrom-sliders-card">
            <div className="control-slider-block">
              <div className="control-slider-header">
                <label htmlFor="carrom-angle-slider" className="control-slider-label">
                  Rotation Angle (θ)
                </label>
                <span className="control-slider-meta">
                  {angleDeg}° ({radStr} rad)
                </span>
              </div>
              <input
                id="carrom-angle-slider"
                type="range"
                min={0}
                max={360}
                step={1}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="glass-slider carrom-range-slider"
              />
            </div>

            <div className="carrom-preset-row" aria-label="Quick rotation angle presets">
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
                <label htmlFor="carrom-mag-slider" className="control-slider-label">
                  Displacement Magnitude (‖d₀‖)
                </label>
                <span className="control-slider-meta">{formatBoardNumber(baseMagnitude, 2)} units</span>
              </div>
              <input
                id="carrom-mag-slider"
                type="range"
                min={0.5}
                max={3}
                step={0.5}
                value={Math.min(3, Math.max(0.5, Number(baseMagnitude.toFixed(1))))}
                onChange={(e) => handleMagnitudeChange(Number(e.target.value))}
                className="glass-slider carrom-range-slider"
              />
            </div>

            <div className="carrom-custom-vec-row">
              <div className="control-slider-block">
                <div className="control-slider-header">
                  <label htmlFor="carrom-d0x-slider" className="control-slider-label">
                    Base d₀x
                  </label>
                  <span className="control-slider-meta">{d0x}</span>
                </div>
                <input
                  id="carrom-d0x-slider"
                  type="range"
                  min={-3}
                  max={3}
                  step={0.5}
                  value={baseVector[0]}
                  onChange={(e) => handleComponentChange(0, Number(e.target.value))}
                  className="glass-slider carrom-range-slider"
                />
              </div>

              <div className="control-slider-block">
                <div className="control-slider-header">
                  <label htmlFor="carrom-d0y-slider" className="control-slider-label">
                    Base d₀y
                  </label>
                  <span className="control-slider-meta">{d0y}</span>
                </div>
                <input
                  id="carrom-d0y-slider"
                  type="range"
                  min={-3}
                  max={3}
                  step={0.5}
                  value={baseVector[1]}
                  onChange={(e) => handleComponentChange(1, Number(e.target.value))}
                  className="glass-slider carrom-range-slider"
                />
              </div>
            </div>
          </div>

          {/* Rotation Matrix Card */}
          <div className="carrom-calc-card">
            <div className="carrom-calc-title">
              D. 2×2 Rotation Matrix R({angleDeg}°)
            </div>
            <div className="carrom-calc-math">
              <MathView
                math={`R(${angleDeg}^\\circ) = \\begin{bmatrix} \\cos(${angleDeg}^\\circ) & -\\sin(${angleDeg}^\\circ) \\\\ \\sin(${angleDeg}^\\circ) & \\cos(${angleDeg}^\\circ) \\end{bmatrix} = \\begin{bmatrix} ${r00} & ${r01} \\\\ ${r10} & ${r11} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>
          </div>

          {/* Transformed Displacement Vector Card */}
          <div className="carrom-calc-card">
            <div className="carrom-calc-title">
              E. Transformed Displacement Vector (d_θ = R(θ) × d₀)
            </div>
            <div className="carrom-calc-math">
              <MathView
                math={`d_{${angleDeg}^\\circ} = \\begin{bmatrix} ${r00} & ${r01} \\\\ ${r10} & ${r11} \\end{bmatrix} \\begin{bmatrix} ${d0x} \\\\ ${d0y} \\end{bmatrix} = \\begin{bmatrix} ${rvx} \\\\ ${rvy} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>
            <p className="carrom-calc-explain">
              Original <MathView math={`d_0 = [${d0x}, ${d0y}]^T`} /> (
              {axisDirection === 'y'
                ? 'Y-axis'
                : axisDirection === 'x'
                ? 'X-axis'
                : 'custom'}
              ) rotates counterclockwise by <MathView math={`${angleDeg}^\\circ`} /> into{' '}
              <MathView math={`d_\\theta = [${rvx}, ${rvy}]^T`} /> while preserving vector length{' '}
              <MathView math={`\\|d_\\theta\\|_2 = ${formatBoardNumber(Math.hypot(rotatedVector[0], rotatedVector[1]), 4)}`} />.
            </p>
          </div>

          {/* Successive Coin Positions */}
          <div className="carrom-trajectory-list-card">
            <div className="carrom-panel-label">
              F. Successive Coin Positions (Cₙ = C₀ + n · d_θ)
            </div>
            <div className="carrom-calc-math secondary">
              <MathView
                math={`C_n = C_{n-1} + d_\\theta = C_0 + n\\,d_\\theta = \\begin{bmatrix} ${INITIAL_COIN_POS[0]} \\\\ ${INITIAL_COIN_POS[1]} \\end{bmatrix} + n \\begin{bmatrix} ${rvx} \\\\ ${rvy} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>
            <div className="carrom-trajectory-pills">
              {steps.map((entry) => (
                <span
                  key={entry.step}
                  className={`carrom-traj-pill ${
                    !entry.inBounds
                      ? 'oob'
                      : entry.step === activeStepIdx
                      ? 'current'
                      : ''
                  }`}
                >
                  C<sub>{entry.step}</sub> = [{formatBoardNumber(entry.position[0], 4)},{' '}
                  {formatBoardNumber(entry.position[1], 4)}]
                  {!entry.inBounds ? ' (outside board)' : ''}
                </span>
              ))}
            </div>
          </div>

          {/* Educational Explanation */}
          <div className="carrom-edu-box">
            <div className="carrom-edu-header">
              <Info size={15} aria-hidden="true" />
              <span>
                {isAdvanced
                  ? 'Orthogonal Rotation Matrices in SO(2)'
                  : 'How Rotation Matrices Steer the Coin'}
              </span>
            </div>
            {isAdvanced ? (
              <div className="carrom-edu-body">
                <p>
                  The 2×2 matrix <MathView math={'R(\\theta) \\in SO(2)'} /> is orthogonal (
                  <MathView math={'R(\\theta)^T R(\\theta) = I'} />,{' '}
                  <MathView math={'\\det R(\\theta) = 1'} />), so multiplying{' '}
                  <MathView math={'d_\\theta = R(\\theta)d_0'} /> rotates the displacement vector
                  counterclockwise by <MathView math={'\\theta'} /> without stretching or shrinking its
                  magnitude.
                </p>
                <p>
                  Repeated vector addition <MathView math={'C_n = C_0 + n\\,d_\\theta'} /> then generates
                  equally spaced positions along the rotated ray until a point exceeds the{' '}
                  <MathView math={'[0, 10]^2'} /> board domain (checked without rebound physics).
                </p>
              </div>
            ) : (
              <div className="carrom-edu-body">
                <p>
                  A <strong>rotation matrix</strong> <MathView math={'R(\\theta)'} /> is a 2×2 grid of{' '}
                  <code>cos θ</code> and <code>sin θ</code> values that turns any direction arrow{' '}
                  <MathView math={'d_0'} /> by angle <MathView math={'\\theta'} /> without changing its
                  length.
                </p>
                <p>
                  For example, starting from <code>[1, 0]</code> and turning 45° changes{' '}
                  <code>[1, 0]</code> into <code>[0.7071, 0.7071]</code>. Stepping forward by{' '}
                  <MathView math={'d_\\theta'} /> moves the coin diagonally from <code>(4, 4)</code>{' '}
                  through <code>(4.7071, 4.7071)</code>, <code>(5.4142, 5.4142)</code>, and{' '}
                  <code>(6.1213, 6.1213)</code> until it reaches the edge of the 10×10 board.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
