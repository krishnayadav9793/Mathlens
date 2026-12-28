import React, { useState, useMemo } from 'react';
import { Grid, RotateCcw, Crosshair, Info, Sparkles } from 'lucide-react';
import CarromBoard from '../components/CarromBoard';
import { MathView } from '../../../shared/ui/MathView';
import {
  computeSingleReboundTrajectory,
  formatBoardNumber
} from '../math/carrom';

// PDF example: C0 = [4, 3], d_theta = [0.8, 0.6] -> atan2(0.6, 0.8) ≈ 36.87°
const PDF_ORIGIN = [4, 3];
const PDF_ANGLE = 36.87;

export default function Module2Step2BoundaryStrike({ isAdvanced }) {
  const [coinPos, setCoinPos] = useState(PDF_ORIGIN);
  const [angleDeg, setAngleDeg] = useState(PDF_ANGLE);
  const [showGrid, setShowGrid] = useState(true);

  const result = useMemo(
    () => computeSingleReboundTrajectory(coinPos, angleDeg),
    [coinPos, angleDeg]
  );

  const { dTheta, hit, afterPoint } = result;

  const segments = useMemo(() => {
    if (!hit) return [];
    const list = [
      {
        from: coinPos,
        to: hit.strikePoint,
        color: '#3B82F6',
        strikeLabel: `B(${formatBoardNumber(hit.strikePoint[0], 2)}, ${formatBoardNumber(hit.strikePoint[1], 2)})`
      }
    ];
    if (afterPoint) {
      list.push({
        from: hit.strikePoint,
        to: afterPoint,
        color: '#10B981',
        dashed: true
      });
    }
    return list;
  }, [coinPos, hit, afterPoint]);

  const handleReset = () => {
    setCoinPos(PDF_ORIGIN);
    setAngleDeg(PDF_ANGLE);
  };

  const cx = formatBoardNumber(coinPos[0], 2);
  const cy = formatBoardNumber(coinPos[1], 2);
  const dxStr = formatBoardNumber(dTheta[0], 4);
  const dyStr = formatBoardNumber(dTheta[1], 4);

  return (
    <div className="carrom-step-stack">
      <div className="carrom-card">
        <div className="carrom-toolbar-row">
          <div className="carrom-control-group">
            <button
              type="button"
              className={`carrom-toggle-btn ${showGrid ? 'active' : ''}`}
              onClick={() => setShowGrid((prev) => !prev)}
              aria-pressed={showGrid}
            >
              <Grid size={14} aria-hidden="true" />
              <span>{showGrid ? 'Hide Grid' : 'Show Grid'}</span>
            </button>
            <button type="button" className="carrom-btn-ghost" onClick={handleReset}>
              <Sparkles size={14} aria-hidden="true" />
              <span>PDF Example: C₀=[4,3], d=[0.8, 0.6]</span>
            </button>
          </div>

          <div className="carrom-action-cluster">
            {hit && (
              <span className="carrom-step-counter-pill">
                First Hit: <strong>{hit.boundaryLabel}</strong>
              </span>
            )}
            <button type="button" className="carrom-btn-secondary" onClick={handleReset}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      <div className="carrom-two-col">
        <section className="carrom-card carrom-board-card" aria-label="First Boundary Strike Board">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <Crosshair size={16} aria-hidden="true" />
                <span>Parametric Ray &amp; First Boundary Strike</span>
              </h3>
              <p className="carrom-card-sub">
                Solid blue: <MathView math={'C(t) = C_0 + t d_\\theta'} />; dashed green: reflected path{' '}
                <MathView math={"C'(t) = B + t d'"} />.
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
            reboundSegments={segments}
            coinLabelPrefix="C0"
          />
        </section>

        <section className="carrom-card" aria-label="Parametric Intersection Calculations">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">Parametric Strike &amp; Reflection</h3>
              <p className="carrom-card-sub">
                Finds the smallest forward <MathView math={'t > 0'} /> hitting <MathView math={'x=0,10'} /> or{' '}
                <MathView math={'y=0,10'} />.
              </p>
            </div>
          </div>

          <div className="carrom-sliders-card">
            <div className="control-slider-block">
              <div className="control-slider-header">
                <label htmlFor="carrom-m2s2-theta" className="control-slider-label">
                  Direction Angle (θ)
                </label>
                <span className="control-slider-meta">{angleDeg}°</span>
              </div>
              <input
                id="carrom-m2s2-theta"
                type="range"
                min={0}
                max={360}
                step={0.01}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="glass-slider carrom-range-slider"
              />
            </div>

            <div className="carrom-custom-vec-row">
              <div className="control-slider-block">
                <div className="control-slider-header">
                  <label htmlFor="carrom-m2s2-cx" className="control-slider-label">
                    Initial x₀
                  </label>
                  <span className="control-slider-meta">{cx}</span>
                </div>
                <input
                  id="carrom-m2s2-cx"
                  type="range"
                  min={0.5}
                  max={9.5}
                  step={0.5}
                  value={coinPos[0]}
                  onChange={(e) => setCoinPos([Number(e.target.value), coinPos[1]])}
                  className="glass-slider carrom-range-slider"
                />
              </div>

              <div className="control-slider-block">
                <div className="control-slider-header">
                  <label htmlFor="carrom-m2s2-cy" className="control-slider-label">
                    Initial y₀
                  </label>
                  <span className="control-slider-meta">{cy}</span>
                </div>
                <input
                  id="carrom-m2s2-cy"
                  type="range"
                  min={0.5}
                  max={9.5}
                  step={0.5}
                  value={coinPos[1]}
                  onChange={(e) => setCoinPos([coinPos[0], Number(e.target.value)])}
                  className="glass-slider carrom-range-slider"
                />
              </div>
            </div>
          </div>

          {hit && (
            <div className="carrom-calc-card">
              <div className="carrom-calc-title">
                First Intersection: {hit.boundaryLabel} (t = {hit.t.toFixed(3)})
              </div>
              <div className="carrom-calc-math">
                <MathView
                  math={`C(t) = \\begin{bmatrix} ${cx} \\\\ ${cy} \\end{bmatrix} + t\\begin{bmatrix} ${dxStr} \\\\ ${dyStr} \\end{bmatrix}, \\quad B = C(${hit.t.toFixed(2)}) = \\begin{bmatrix} ${formatBoardNumber(hit.strikePoint[0], 3)} \\\\ ${formatBoardNumber(hit.strikePoint[1], 3)} \\end{bmatrix}`}
                  displayMode={true}
                />
              </div>
              <div className="carrom-calc-math secondary">
                <MathView
                  math={`d' = \\begin{bmatrix} ${hit.reflectionMatrix[0][0]} & ${hit.reflectionMatrix[0][1]} \\\\ ${hit.reflectionMatrix[1][0]} & ${hit.reflectionMatrix[1][1]} \\end{bmatrix} \\begin{bmatrix} ${dxStr} \\\\ ${dyStr} \\end{bmatrix} = \\begin{bmatrix} ${formatBoardNumber(hit.reflectedDir[0], 4)} \\\\ ${formatBoardNumber(hit.reflectedDir[1], 4)} \\end{bmatrix}`}
                  displayMode={true}
                />
              </div>
            </div>
          )}

          <div className="carrom-explain-box">
            <div className="carrom-explain-head">
              <Info size={15} aria-hidden="true" />
              <span>{isAdvanced ? 'Forward Ray-Box Intersection' : 'Finding Where the Coin Hits First'}</span>
            </div>
            <p>
              {isAdvanced
                ? 'Because ||d_θ||₂ = 1, parameter t equals exact Euclidean distance travelled. We solve each boundary line for t > 0 and choose t_min = min(t_x, t_y).'
                : 'A coin cannot hit a wall behind it. We calculate the forward distance t to each wall and pick the smallest positive t to find the exact strike point B.'}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
