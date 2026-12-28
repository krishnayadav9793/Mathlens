import React, { useState, useMemo } from 'react';
import { Grid, RotateCcw, Repeat, Info } from 'lucide-react';
import CarromBoard from '../components/CarromBoard';
import { MathView } from '../../../shared/ui/MathView';
import {
  INITIAL_COIN_POS,
  computeMultiReboundTrajectory,
  formatBoardNumber
} from '../math/carrom';

const SEGMENT_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#A855F7', '#EC4899', '#14B8A6'];

export default function Module2Step3MultipleRebounds({ isAdvanced }) {
  const [coinPos, setCoinPos] = useState(INITIAL_COIN_POS);
  const [angleDeg, setAngleDeg] = useState(37);
  const [reflectionsCount, setReflectionsCount] = useState(4);
  const [showGrid, setShowGrid] = useState(true);

  const trajectory = useMemo(
    () => computeMultiReboundTrajectory(coinPos, angleDeg, reflectionsCount),
    [coinPos, angleDeg, reflectionsCount]
  );

  const { segments, finalDirection, finalCumulativeMatrix } = trajectory;

  const boardSegments = useMemo(
    () =>
      segments.map((seg, idx) => ({
        from: seg.from,
        to: seg.to,
        color: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
        strikeLabel: `B${seg.index}`
      })),
    [segments]
  );

  const handleReset = () => {
    setCoinPos(INITIAL_COIN_POS);
    setAngleDeg(37);
    setReflectionsCount(4);
  };

  const cx = formatBoardNumber(coinPos[0], 2);
  const cy = formatBoardNumber(coinPos[1], 2);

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
          </div>

          <div className="carrom-action-cluster">
            <span className="carrom-step-counter-pill">
              Reflections: <strong>{segments.length}</strong>
            </span>
            <button type="button" className="carrom-btn-secondary" onClick={handleReset}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      <div className="carrom-two-col">
        <section className="carrom-card carrom-board-card" aria-label="Multiple Rebounds Board">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <Repeat size={16} aria-hidden="true" />
                <span>Multi-Rebound Trajectory &amp; Matrix Composition</span>
              </h3>
              <p className="carrom-card-sub">
                Each color traces a successive leg between boundary strikes{' '}
                <code>B₁, B₂, ...</code>
              </p>
            </div>
            <span className="carrom-angle-badge">
              θ = {angleDeg}° • k = {reflectionsCount}
            </span>
          </div>

          <CarromBoard
            coinPos={coinPos}
            showStriker={false}
            showGrid={showGrid}
            draggableCoin={true}
            draggableStriker={false}
            onCoinChange={setCoinPos}
            reboundSegments={boardSegments}
            coinLabelPrefix="C0"
          />
        </section>

        <section className="carrom-card" aria-label="Multi-Rebound Controls and Cumulative Matrix">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">Rebound Controls &amp; Transformation Log</h3>
              <p className="carrom-card-sub">
                Successive reflections multiply: <MathView math={'M_{\\text{cum}} = M_k \\cdots M_2 M_1'} />.
              </p>
            </div>
          </div>

          <div className="carrom-sliders-card">
            <div className="control-slider-block">
              <div className="control-slider-header">
                <label htmlFor="carrom-m2s3-reflections" className="control-slider-label">
                  Number of Reflections (k)
                </label>
                <span className="control-slider-meta">{reflectionsCount}</span>
              </div>
              <input
                id="carrom-m2s3-reflections"
                type="range"
                min={1}
                max={8}
                step={1}
                value={reflectionsCount}
                onChange={(e) => setReflectionsCount(Number(e.target.value))}
                className="glass-slider carrom-range-slider"
              />
            </div>

            <div className="control-slider-block">
              <div className="control-slider-header">
                <label htmlFor="carrom-m2s3-theta" className="control-slider-label">
                  Initial Direction Angle (θ)
                </label>
                <span className="control-slider-meta">{angleDeg}°</span>
              </div>
              <input
                id="carrom-m2s3-theta"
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
                  <label htmlFor="carrom-m2s3-cx" className="control-slider-label">
                    Initial x₀
                  </label>
                  <span className="control-slider-meta">{cx}</span>
                </div>
                <input
                  id="carrom-m2s3-cx"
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
                  <label htmlFor="carrom-m2s3-cy" className="control-slider-label">
                    Initial y₀
                  </label>
                  <span className="control-slider-meta">{cy}</span>
                </div>
                <input
                  id="carrom-m2s3-cy"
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

          <div className="carrom-calc-card">
            <div className="carrom-calc-title">Final Cumulative Matrix &amp; Direction</div>
            <div className="carrom-calc-math">
              <MathView
                math={`M_{\\text{cum}} = \\begin{bmatrix} ${finalCumulativeMatrix[0][0]} & ${finalCumulativeMatrix[0][1]} \\\\ ${finalCumulativeMatrix[1][0]} & ${finalCumulativeMatrix[1][1]} \\end{bmatrix}, \\quad d_{${segments.length}} = \\begin{bmatrix} ${formatBoardNumber(finalDirection[0], 4)} \\\\ ${formatBoardNumber(finalDirection[1], 4)} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>
          </div>

          <div className="carrom-pocket-cards-grid">
            {segments.map((seg) => (
              <div key={seg.index} className="carrom-pocket-detail-btn static">
                <div className="carrom-pocket-detail-head">
                  <span>
                    B{seg.index}: [{formatBoardNumber(seg.to[0], 2)}, {formatBoardNumber(seg.to[1], 2)}]
                  </span>
                  <span className="carrom-mini-tag best">{seg.boundaryType}</span>
                </div>
                <div className="carrom-pocket-detail-meta">
                  <span>
                    d{seg.index} = [{formatBoardNumber(seg.dirAfter[0], 3)},{' '}
                    {formatBoardNumber(seg.dirAfter[1], 3)}]
                  </span>
                  <span>
                    M = [[{seg.reflectionMatrix[0][0]},{seg.reflectionMatrix[0][1]}],[
                    {seg.reflectionMatrix[1][0]},{seg.reflectionMatrix[1][1]}]]
                  </span>
                  <span>
                    M_cum = [[{seg.cumulativeMatrix[0][0]},{seg.cumulativeMatrix[0][1]}],[
                    {seg.cumulativeMatrix[1][0]},{seg.cumulativeMatrix[1][1]}]]
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="carrom-explain-box">
            <div className="carrom-explain-head">
              <Info size={15} aria-hidden="true" />
              <span>{isAdvanced ? 'Matrix Composition M_h M_v = −I' : 'Why Rebounds Multiply Matrices'}</span>
            </div>
            <p>
              {isAdvanced
                ? 'Each collision multiplies the cumulative matrix on the left: M_h M_v = [[-1, 0], [0, -1]] = −I, reversing the direction vector after one vertical and one horizontal bounce.'
                : 'Each wall bounce applies a reflection matrix. Bouncing off one vertical wall and one horizontal wall reverses the coin completely (d₂ = −d₀).'}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
