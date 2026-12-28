import React, { useState, useMemo } from 'react';
import { Grid, RotateCcw, FlipHorizontal, Info } from 'lucide-react';
import CarromBoard from '../components/CarromBoard';
import { MathView } from '../../../shared/ui/MathView';
import {
  INITIAL_COIN_POS,
  computeBoundaryReflection,
  clampVectorToBoard,
  formatBoardNumber
} from '../math/carrom';

export default function Module2Step1Reflection({ isAdvanced }) {
  const [coinPos, setCoinPos] = useState(INITIAL_COIN_POS);
  const [angleDeg, setAngleDeg] = useState(35);
  const [boundaryType, setBoundaryType] = useState('vertical');
  const [showGrid, setShowGrid] = useState(true);

  const reflection = useMemo(
    () => computeBoundaryReflection(angleDeg, boundaryType),
    [angleDeg, boundaryType]
  );

  const { dTheta, matrix, reflectedVector } = reflection;

  // Compute an illustrative strike point on the selected boundary so the student
  // sees the incoming and reflected arrows cleanly on the board.
  const demo = useMemo(() => {
    const strikePoint =
      boundaryType === 'vertical'
        ? [dTheta[0] >= 0 ? 10 : 0, clampVectorToBoard([0, coinPos[1] + dTheta[1] * 2])[1]]
        : [clampVectorToBoard([coinPos[0] + dTheta[0] * 2, 0])[0], dTheta[1] >= 0 ? 10 : 0];
    const reflectedEnd = clampVectorToBoard([
      strikePoint[0] + reflectedVector[0] * 3,
      strikePoint[1] + reflectedVector[1] * 3
    ]);
    return {
      boundaryType,
      strikePoint,
      reflectedEnd
    };
  }, [boundaryType, coinPos, dTheta, reflectedVector]);

  const handleReset = () => {
    setCoinPos(INITIAL_COIN_POS);
    setAngleDeg(35);
    setBoundaryType('vertical');
  };

  const cx = formatBoardNumber(coinPos[0], 2);
  const cy = formatBoardNumber(coinPos[1], 2);
  const dxStr = formatBoardNumber(dTheta[0], 4);
  const dyStr = formatBoardNumber(dTheta[1], 4);
  const rxStr = formatBoardNumber(reflectedVector[0], 4);
  const ryStr = formatBoardNumber(reflectedVector[1], 4);

  return (
    <div className="carrom-step-stack">
      <div className="carrom-card">
        <div className="carrom-toolbar-row">
          <div className="carrom-control-group">
            <span className="carrom-toolbar-label">Boundary Type:</span>
            <div className="carrom-axis-toggle" role="group" aria-label="Select reflection boundary">
              <button
                type="button"
                className={`carrom-toggle-btn ${boundaryType === 'vertical' ? 'active' : ''}`}
                onClick={() => setBoundaryType('vertical')}
                aria-pressed={boundaryType === 'vertical'}
              >
                <span>Vertical (M_v)</span>
              </button>
              <button
                type="button"
                className={`carrom-toggle-btn ${boundaryType === 'horizontal' ? 'active' : ''}`}
                onClick={() => setBoundaryType('horizontal')}
                aria-pressed={boundaryType === 'horizontal'}
              >
                <span>Horizontal (M_h)</span>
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
            <button type="button" className="carrom-btn-secondary" onClick={handleReset}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      <div className="carrom-two-col">
        <section className="carrom-card carrom-board-card" aria-label="Boundary Reflection Board">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <FlipHorizontal size={16} aria-hidden="true" />
                <span>
                  {boundaryType === 'vertical'
                    ? 'Vertical Boundary Reflection (x = 0 or x = 10)'
                    : 'Horizontal Boundary Reflection (y = 0 or y = 10)'}
                </span>
              </h3>
              <p className="carrom-card-sub">
                Blue arrow: original <MathView math={'d_\\theta'} />; green arrow: reflected{' '}
                <MathView math={"d' = M d_\\theta"} />.
              </p>
            </div>
            <span className="carrom-angle-badge">θ = {angleDeg}°</span>
          </div>

          <CarromBoard
            coinPos={coinPos}
            showStriker={false}
            showGrid={showGrid}
            draggableCoin={true}
            draggableStriker={false}
            onCoinChange={setCoinPos}
            reflectionDemo={demo}
          />
        </section>

        <section className="carrom-card" aria-label="Reflection Matrix and Controls">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">Reflection Matrix Transformation</h3>
              <p className="carrom-card-sub">
                Adjust coin position and angle <MathView math={'\\theta'} /> to see{' '}
                <MathView math={"d' = M d_\\theta"} />.
              </p>
            </div>
          </div>

          <div className="carrom-sliders-card">
            <div className="control-slider-block">
              <div className="control-slider-header">
                <label htmlFor="carrom-m2s1-theta" className="control-slider-label">
                  Direction Angle (θ)
                </label>
                <span className="control-slider-meta">{angleDeg}°</span>
              </div>
              <input
                id="carrom-m2s1-theta"
                type="range"
                min={0}
                max={360}
                step={1}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="glass-slider carrom-range-slider"
              />
            </div>

            <div className="carrom-custom-vec-row">
              <div className="control-slider-block">
                <div className="control-slider-header">
                  <label htmlFor="carrom-m2s1-cx" className="control-slider-label">
                    Coin x
                  </label>
                  <span className="control-slider-meta">{cx}</span>
                </div>
                <input
                  id="carrom-m2s1-cx"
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
                  <label htmlFor="carrom-m2s1-cy" className="control-slider-label">
                    Coin y
                  </label>
                  <span className="control-slider-meta">{cy}</span>
                </div>
                <input
                  id="carrom-m2s1-cy"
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

          <div className="carrom-calc-card">
            <div className="carrom-calc-title">
              {boundaryType === 'vertical' ? 'Vertical Reflection Matrix M_v' : 'Horizontal Reflection Matrix M_h'}
            </div>
            <div className="carrom-calc-math">
              <MathView
                math={`d' = \\begin{bmatrix} ${matrix[0][0]} & ${matrix[0][1]} \\\\ ${matrix[1][0]} & ${matrix[1][1]} \\end{bmatrix} \\begin{bmatrix} ${dxStr} \\\\ ${dyStr} \\end{bmatrix} = \\begin{bmatrix} ${rxStr} \\\\ ${ryStr} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>
          </div>

          <div className="carrom-explain-box">
            <div className="carrom-explain-head">
              <Info size={15} aria-hidden="true" />
              <span>{isAdvanced ? 'Reflection Operator Properties' : 'How Boundary Reflection Works'}</span>
            </div>
            <p>
              {isAdvanced
                ? 'Reflection matrices M_v and M_h are orthogonal (det = −1) and involutory (M² = I). M_v negates the x-component while preserving y; M_h negates y while preserving x.'
                : 'Hitting a left or right wall flips the horizontal (x) direction while keeping vertical (y) motion unchanged. Hitting a top or bottom wall flips the vertical (y) direction.'}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
