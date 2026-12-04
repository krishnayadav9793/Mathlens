import React, { useState } from 'react';
import { Grid, RotateCcw, Crosshair, Info, Compass } from 'lucide-react';
import CarromBoard from '../components/CarromBoard';
import { MathView } from '../../../Mathlens/src/components/math/MathView';
import {
  CARROM_POCKETS,
  INITIAL_COIN_POS,
  INITIAL_STRIKER_POS,
  formatBoardNumber
} from '../math/carrom';

export default function Step1CoordinateBoard({ isAdvanced }) {
  const [coinPos, setCoinPos] = useState(INITIAL_COIN_POS);
  const [strikerPos, setStrikerPos] = useState(INITIAL_STRIKER_POS);
  const [showGrid, setShowGrid] = useState(true);

  const handleReset = () => {
    setCoinPos(INITIAL_COIN_POS);
    setStrikerPos(INITIAL_STRIKER_POS);
  };

  const cx = formatBoardNumber(coinPos[0], 1);
  const cy = formatBoardNumber(coinPos[1], 1);
  const sx = formatBoardNumber(strikerPos[0], 1);
  const sy = formatBoardNumber(strikerPos[1], 1);

  return (
    <div className="carrom-step-stack">
      {/* Toolbar */}
      <div className="carrom-card">
        <div className="carrom-toolbar-row">
          <div className="carrom-control-group">
            <span className="carrom-toolbar-label">Board Controls:</span>
            <button
              type="button"
              className={`carrom-toggle-btn ${showGrid ? 'active' : ''}`}
              onClick={() => setShowGrid((prev) => !prev)}
              aria-pressed={showGrid}
            >
              <Grid size={14} aria-hidden="true" />
              <span>{showGrid ? 'Hide Coordinate Grid' : 'Show Coordinate Grid'}</span>
            </button>
          </div>

          <div className="carrom-action-cluster">
            <span className="carrom-hint-chip">
              <Crosshair size={13} aria-hidden="true" />
              <span>Drag Coin (C) or Striker (S)</span>
            </span>
            <button
              type="button"
              className="carrom-btn-secondary"
              onClick={handleReset}
              aria-label="Reset coin and striker to initial coordinates"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset Initial (4,4) &amp; (7,1)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Left Board, Right Vectors & Explanations */}
      <div className="carrom-two-col">
        {/* LEFT PANEL: Virtual Carrom Board */}
        <section className="carrom-card carrom-board-card" aria-label="Virtual 10 by 10 Carrom Board">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <Compass size={16} aria-hidden="true" />
                <span>10 × 10 Cartesian Carrom Board</span>
              </h3>
              <p className="carrom-card-sub">
                Origin <code>(0, 0)</code> is at the bottom-left pocket <code>P3</code>; boundaries span{' '}
                <code>[0, 10] × [0, 10]</code>.
              </p>
            </div>
            <span className="carrom-angle-badge">10 × 10 Units</span>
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
          />
        </section>

        {/* RIGHT PANEL: Position Vectors, Pockets & Learning Guide */}
        <section className="carrom-card" aria-label="Position Vectors and Coordinate System">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">Position Vectors in ℝ²</h3>
              <p className="carrom-card-sub">
                Every piece and pocket on the board is represented as a 2D column vector{' '}
                <code>[x, y]ᵀ</code>.
              </p>
            </div>
          </div>

          {/* Live Coin & Striker Vectors */}
          <div className="carrom-vector-cards">
            <div className="carrom-vector-box coin">
              <div className="carrom-vector-head">
                <span className="carrom-piece-dot coin" aria-hidden="true" />
                <span className="carrom-vector-name">Coin Position Vector (C)</span>
              </div>
              <div className="carrom-vector-math">
                <MathView math={`C = \\begin{bmatrix} ${cx} \\\\ ${cy} \\end{bmatrix}`} displayMode={true} />
              </div>
              <div className="carrom-coord-meta">
                x = <strong>{cx}</strong>, y = <strong>{cy}</strong>
              </div>
            </div>

            <div className="carrom-vector-box striker">
              <div className="carrom-vector-head">
                <span className="carrom-piece-dot striker" aria-hidden="true" />
                <span className="carrom-vector-name">Striker Position Vector (S)</span>
              </div>
              <div className="carrom-vector-math">
                <MathView math={`S = \\begin{bmatrix} ${sx} \\\\ ${sy} \\end{bmatrix}`} displayMode={true} />
              </div>
              <div className="carrom-coord-meta">
                x = <strong>{sx}</strong>, y = <strong>{sy}</strong>
              </div>
            </div>
          </div>

          {/* Four Corner Pockets */}
          <div className="carrom-pockets-panel">
            <div className="carrom-panel-label">Four Corner Pockets (Fixed Reference Vectors)</div>
            <div className="carrom-pockets-grid">
              {CARROM_POCKETS.map((pocket) => (
                <div key={pocket.id} className="carrom-pocket-chip">
                  <span className="carrom-pocket-id">{pocket.label}</span>
                  <MathView
                    math={`\\begin{bmatrix} ${pocket.position[0]} \\\\ ${pocket.position[1]} \\end{bmatrix}`}
                  />
                  <span className="carrom-pocket-corner">{pocket.corner}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Educational Explanation (Basic vs Advanced) */}
          <div className="carrom-edu-box">
            <div className="carrom-edu-header">
              <Info size={15} aria-hidden="true" />
              <span>{isAdvanced ? 'Linear Algebra Formulation' : 'Why Use Coordinates?'}</span>
            </div>
            {isAdvanced ? (
              <div className="carrom-edu-body">
                <p>
                  We embed the physical 10 × 10 carrom surface into the Euclidean plane{' '}
                  <MathView math={'\\mathbb{R}^2'} /> restricted to the compact domain{' '}
                  <MathView math={'[0, 10] \\times [0, 10]'} />. Each game piece is modeled as a position
                  vector <MathView math={'\\vec{p} = [x, y]^T'} /> measured from the bottom-left origin{' '}
                  <MathView math={'P_3 = [0, 0]^T'} />.
                </p>
                <p>
                  Unlike browser screen pixels where <MathView math={'+y'} /> points downward, Cartesian
                  board coordinates orient <MathView math={'+y'} /> upward so standard linear algebra
                  formulas (vector subtraction, norms, and matrix transforms) apply directly without sign
                  distortion.
                </p>
              </div>
            ) : (
              <div className="carrom-edu-body">
                <p>
                  By placing a 10 × 10 number grid over the carrom board with <code>(0, 0)</code> at the
                  bottom-left corner, every spot on the board gets a unique address <code>(x, y)</code>.
                </p>
                <p>
                  <strong>x</strong> tells how far right you go from the left edge (0 to 10), and{' '}
                  <strong>y</strong> tells how far up you go from the bottom edge (0 to 10). Drag the
                  coin or striker to watch its position vector update in real time — and notice the board
                  boundaries clamp values between 0 and 10.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
