import React, { useState, useMemo } from 'react';
import {
  Grid,
  RotateCcw,
  Navigation,
  AlertTriangle,
  Target,
  Info,
  Eye
} from 'lucide-react';
import CarromBoard from '../components/CarromBoard';
import { MathView } from '../../../Mathlens/src/components/math/MathView';
import {
  INITIAL_COIN_POS,
  INITIAL_STRIKER_POS,
  computeDirectionAnalysis,
  formatBoardNumber
} from '../math/carrom';

export default function Step2DirectionVector({ isAdvanced }) {
  const [coinPos, setCoinPos] = useState(INITIAL_COIN_POS);
  const [strikerPos, setStrikerPos] = useState(INITIAL_STRIKER_POS);
  const [showGrid, setShowGrid] = useState(true);
  const [showUnitArrow, setShowUnitArrow] = useState(true);

  const analysis = useMemo(
    () => computeDirectionAnalysis(coinPos, strikerPos),
    [coinPos, strikerPos]
  );

  const { displacement, distance, unitVector, isZeroDistance } = analysis;

  const handleReset = () => {
    setCoinPos(INITIAL_COIN_POS);
    setStrikerPos(INITIAL_STRIKER_POS);
  };

  const handleOverlapTest = () => {
    setStrikerPos([...coinPos]);
  };

  const cx = formatBoardNumber(coinPos[0], 1);
  const cy = formatBoardNumber(coinPos[1], 1);
  const sx = formatBoardNumber(strikerPos[0], 1);
  const sy = formatBoardNumber(strikerPos[1], 1);
  const dx = formatBoardNumber(displacement[0], 2);
  const dy = formatBoardNumber(displacement[1], 2);
  const distStr = isZeroDistance ? '0' : distance.toFixed(3);
  const ux = unitVector ? unitVector[0].toFixed(4) : '—';
  const uy = unitVector ? unitVector[1].toFixed(4) : '—';

  return (
    <div className="carrom-step-stack">
      {/* Toolbar */}
      <div className="carrom-card">
        <div className="carrom-toolbar-row">
          <div className="carrom-control-group">
            <span className="carrom-toolbar-label">Visual Guides:</span>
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
              className={`carrom-toggle-btn ${showUnitArrow ? 'active' : ''}`}
              onClick={() => setShowUnitArrow((prev) => !prev)}
              aria-pressed={showUnitArrow}
            >
              <Eye size={14} aria-hidden="true" />
              <span>{showUnitArrow ? 'Unit Vector d̂ On' : 'Unit Vector d̂ Off'}</span>
            </button>
          </div>

          <div className="carrom-action-cluster">
            <button
              type="button"
              className="carrom-btn-ghost"
              onClick={handleOverlapTest}
              title="Move Striker directly onto Coin to inspect zero-distance handling"
            >
              <Target size={14} aria-hidden="true" />
              <span>Overlap (S = C)</span>
            </button>
            <button
              type="button"
              className="carrom-btn-secondary"
              onClick={handleReset}
              aria-label="Reset coin to (4,4) and striker to (7,1)"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset Initial</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Left Board, Right Vector Subtraction & Norms */}
      <div className="carrom-two-col">
        {/* LEFT PANEL */}
        <section className="carrom-card carrom-board-card" aria-label="Striker to Coin Direction Board">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <Navigation size={16} aria-hidden="true" />
                <span>Striker → Coin Direction Vector</span>
              </h3>
              <p className="carrom-card-sub">
                Drag <code>C</code> or <code>S</code>. The arrow shows{' '}
                <MathView math={'\\mathbf{d} = C - S'} /> and dashed lines show <code>dx</code> and{' '}
                <code>dy</code>.
              </p>
            </div>
            <span className="carrom-angle-badge">‖d‖₂ = {distStr}</span>
          </div>

          <CarromBoard
            coinPos={coinPos}
            strikerPos={strikerPos}
            showStriker={true}
            showGrid={showGrid}
            draggableCoin={true}
            draggableStriker={true}
            onCoinChange={setCoinPos}
            onStrikerChange={setStrikerPos}
            showDirectionArrow={true}
            showUnitArrow={showUnitArrow}
            unitVector={unitVector}
            isZeroDistance={isZeroDistance}
          />
        </section>

        {/* RIGHT PANEL */}
        <section className="carrom-card" aria-label="Vector Subtraction Calculations">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">Live Vector Calculations</h3>
              <p className="carrom-card-sub">
                Coin <code>C({cx}, {cy})</code> and Striker <code>S({sx}, {sy})</code>
              </p>
            </div>
          </div>

          {/* Current Coordinates Summary */}
          <div className="carrom-mini-coords-row">
            <div className="carrom-mini-coord coin">
              <span>Coin C</span>
              <code>({cx}, {cy})</code>
            </div>
            <div className="carrom-mini-coord striker">
              <span>Striker S</span>
              <code>({sx}, {sy})</code>
            </div>
          </div>

          {/* A. Displacement Vector */}
          <div className="carrom-calc-card">
            <div className="carrom-calc-title">A. Displacement Vector (Vector Subtraction)</div>
            <div className="carrom-calc-math">
              <MathView
                math={`\\mathbf{d} = C - S = \\begin{bmatrix} ${cx} \\\\ ${cy} \\end{bmatrix} - \\begin{bmatrix} ${sx} \\\\ ${sy} \\end{bmatrix} = \\begin{bmatrix} ${dx} \\\\ ${dy} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>
            <p className="carrom-calc-explain">
              {isAdvanced
                ? 'Subtracting the striker position vector S from the coin position vector C translates the origin to S, giving the exact relative offset [dx, dy]ᵀ.'
                : `To go from Striker to Coin, move ${dx} units horizontally and ${dy} units vertically.`}
            </p>
          </div>

          {/* B. Euclidean Distance (L2 Norm) */}
          <div className="carrom-calc-card">
            <div className="carrom-calc-title">B. Euclidean Distance (L₂ Norm)</div>
            <div className="carrom-calc-math">
              <MathView
                math={`\\|\\mathbf{d}\\|_2 = \\sqrt{(${dx})^2 + (${dy})^2} = ${distStr}`}
                displayMode={true}
              />
            </div>
            <p className="carrom-calc-explain">
              {isAdvanced
                ? 'The L₂ norm measures the straight-line Euclidean distance between S and C via the Pythagorean theorem.'
                : 'This is the straight-line distance the striker must travel to reach the center of the coin.'}
            </p>
          </div>

          {/* C. Unit Direction Vector (with Zero-Distance Guard) */}
          <div className={`carrom-calc-card ${isZeroDistance ? 'warning' : ''}`}>
            <div className="carrom-calc-title">C. Unit Direction Vector (Normalization)</div>
            {isZeroDistance ? (
              <div className="carrom-zero-warning" role="alert">
                <AlertTriangle size={16} aria-hidden="true" />
                <div>
                  <strong>Zero Distance (C = S):</strong> Since <MathView math={'\\|\\mathbf{d}\\|_2 = 0'} />,
                  the striker and coin occupy the exact same position. Dividing{' '}
                  <MathView math={'\\mathbf{d} / \\|\\mathbf{d}\\|_2'} /> is undefined (division by zero), so
                  no unit direction vector exists until you separate them.
                </div>
              </div>
            ) : (
              <>
                <div className="carrom-calc-math">
                  <MathView
                    math={`\\hat{\\mathbf{d}} = \\frac{\\mathbf{d}}{\\|\\mathbf{d}\\|_2} = \\frac{1}{${distStr}} \\begin{bmatrix} ${dx} \\\\ ${dy} \\end{bmatrix} \\approx \\begin{bmatrix} ${ux} \\\\ ${uy} \\end{bmatrix}`}
                    displayMode={true}
                  />
                </div>
                <p className="carrom-calc-explain">
                  {isAdvanced
                    ? 'Dividing by ||d||₂ scales the vector to unit length (||d̂||₂ = 1), isolating pure aim orientation independent of distance.'
                    : 'Dividing by the distance gives an arrow of length 1 pointing purely in the aim direction.'}
                </p>
              </>
            )}
          </div>

          {/* Educational Summary */}
          <div className="carrom-edu-box">
            <div className="carrom-edu-header">
              <Info size={15} aria-hidden="true" />
              <span>How This Connects to Linear Algebra</span>
            </div>
            <div className="carrom-edu-body">
              {isAdvanced ? (
                <p>
                  Every aim line decomposes into a scalar magnitude <MathView math={'\\|\\mathbf{d}\\|_2'} />{' '}
                  and a unit direction vector <MathView math={'\\hat{\\mathbf{d}} \\in S^1'} />, so{' '}
                  <MathView math={'\\mathbf{d} = \\|\\mathbf{d}\\|_2 \\,\\hat{\\mathbf{d}}'} />. Dragging{' '}
                  <code>C</code> or <code>S</code> updates both components simultaneously.
                </p>
              ) : (
                <p>
                  Vector subtraction tells you <em>where</em> to aim, the L₂ norm tells you <em>how far</em>{' '}
                  away the coin is, and the unit vector gives the pure <em>compass direction</em> with
                  length 1.
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
