import React, { useState, useMemo } from 'react';
import { Grid, RotateCcw, Repeat, Info, Sparkles } from 'lucide-react';
import CarromBoard from '../components/CarromBoard';
import { MathView } from '../../../shared/ui/MathView';
import { analyzeTrajectoryPeriodicity, formatBoardNumber } from '../math/carrom';

const SEGMENT_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#A855F7', '#EC4899', '#14B8A6'];

const PATTERN_PRESETS = [
  { label: 'Horizontal (0° • 5,5)', pos: [5, 5], angle: 0, k: 4 },
  { label: 'Diamond (45° • 3,5)', pos: [3, 5], angle: 45, k: 6 },
  { label: 'Zigzag (26.565° • 5,5)', pos: [5, 5], angle: 26.565, k: 8 },
  { label: 'Rotated Zigzag (63.435° • 5,5)', pos: [5, 5], angle: 63.435, k: 8 },
  { label: 'Complex Periodic (18.435° • 4,5)', pos: [4, 5], angle: 18.435, k: 10 },
  { label: 'Non-Periodic (54.736° • 5,5)', pos: [5, 5], angle: 54.736, k: 12 }
];

const PERIODICITY_STAGES = [
  { stage: 1, pos: '[5, 5]', dir: '[1, 0]', note: 'Initial position C₀ and direction d₀.' },
  { stage: 2, pos: '[10, 5]', dir: '[−1, 0]', note: 'First reflection at right boundary x = 10.' },
  { stage: 3, pos: '[5, 5]', dir: '[−1, 0]', note: 'Position C = C₀ repeats, but direction is opposite (d ≠ d₀)!' },
  { stage: 4, pos: '[0, 5]', dir: '[1, 0]', note: 'Second reflection at left boundary x = 0.' },
  { stage: 5, pos: '[5, 5]', dir: '[1, 0]', note: 'BOTH C = C₀ AND d = d₀ satisfied — Periodic!' }
];

export default function Module3Step2TrajectoryPatterns({ isAdvanced }) {
  const [coinPos, setCoinPos] = useState([3, 5]);
  const [angleDeg, setAngleDeg] = useState(45);
  const [reflectionsCount, setReflectionsCount] = useState(6);
  const [showGrid, setShowGrid] = useState(true);

  const analysis = useMemo(
    () => analyzeTrajectoryPeriodicity(coinPos, angleDeg, reflectionsCount),
    [coinPos, angleDeg, reflectionsCount]
  );

  const boardSegments = useMemo(
    () =>
      analysis.segments.map((seg, idx) => ({
        from: seg.from,
        to: seg.to,
        color: SEGMENT_COLORS[idx % SEGMENT_COLORS.length]
      })),
    [analysis.segments]
  );

  const handleReset = () => {
    setCoinPos([3, 5]);
    setAngleDeg(45);
    setReflectionsCount(6);
  };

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
            <span className="carrom-hint-chip">Pockets temporarily disabled</span>
          </div>

          <div className="carrom-action-cluster">
            <span className="carrom-step-counter-pill">
              {analysis.isPeriodicWithinWindow
                ? `Periodic (repeats at B${analysis.periodicAtStep})`
                : 'Open / Exploring'}
            </span>
            <button type="button" className="carrom-btn-secondary" onClick={handleReset}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      <div className="carrom-two-col">
        <section className="carrom-card carrom-board-card" aria-label="Geometrical Trajectory Pattern Board">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <Repeat size={16} aria-hidden="true" />
                <span>Geometrical Trajectory Pattern</span>
              </h3>
              <p className="carrom-card-sub">
                All {analysis.segments.length} reflection segments retained on the pocket-free board.
              </p>
            </div>
            <span className="carrom-angle-badge">
              θ = {angleDeg}° • C₀ = ({formatBoardNumber(coinPos[0], 1)}, {formatBoardNumber(coinPos[1], 1)})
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
            hidePockets={true}
          />
        </section>

        <section className="carrom-card" aria-label="Pattern Presets and Periodicity Walkthrough">
          <div className="carrom-sliders-card">
            <div className="control-slider-block">
              <div className="control-slider-header">
                <label htmlFor="carrom-m3s2-theta" className="control-slider-label">
                  Direction Angle (θ)
                </label>
                <span className="control-slider-meta">{angleDeg}°</span>
              </div>
              <input
                id="carrom-m3s2-theta"
                type="range"
                min={0}
                max={360}
                step={0.001}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="glass-slider carrom-range-slider"
              />
            </div>

            <div className="control-slider-block">
              <div className="control-slider-header">
                <label htmlFor="carrom-m3s2-k" className="control-slider-label">
                  Boundary Encounters (k)
                </label>
                <span className="control-slider-meta">{reflectionsCount}</span>
              </div>
              <input
                id="carrom-m3s2-k"
                type="range"
                min={1}
                max={16}
                step={1}
                value={reflectionsCount}
                onChange={(e) => setReflectionsCount(Number(e.target.value))}
                className="glass-slider carrom-range-slider"
              />
            </div>

            <div className="carrom-custom-vec-row">
              <div className="control-slider-block">
                <div className="control-slider-header">
                  <label htmlFor="carrom-m3s2-cx" className="control-slider-label">
                    Initial x₀
                  </label>
                  <span className="control-slider-meta">{formatBoardNumber(coinPos[0], 1)}</span>
                </div>
                <input
                  id="carrom-m3s2-cx"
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
                  <label htmlFor="carrom-m3s2-cy" className="control-slider-label">
                    Initial y₀
                  </label>
                  <span className="control-slider-meta">{formatBoardNumber(coinPos[1], 1)}</span>
                </div>
                <input
                  id="carrom-m3s2-cy"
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
            <div className="carrom-calc-title">Predefined Patterns (PDF Page 13) &amp; Initial Position Effect (45°)</div>
            <div className="carrom-preset-row">
              {PATTERN_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className={`carrom-preset-pill ${
                    Math.abs(angleDeg - p.angle) < 0.01 &&
                    coinPos[0] === p.pos[0] &&
                    coinPos[1] === p.pos[1]
                      ? 'active'
                      : ''
                  }`}
                  onClick={() => {
                    setCoinPos(p.pos);
                    setAngleDeg(p.angle);
                    setReflectionsCount(p.k);
                  }}
                >
                  {p.label}
                </button>
              ))}
              {[2, 3, 4].map((x) => (
                <button
                  key={`pos-${x}`}
                  type="button"
                  className="carrom-preset-pill"
                  onClick={() => {
                    setCoinPos([x, 5]);
                    setAngleDeg(45);
                    setReflectionsCount(6);
                  }}
                >
                  45° @ ({x}, 5)
                </button>
              ))}
            </div>
          </div>

          <div className="carrom-calc-card">
            <div className="carrom-calc-title">
              <Sparkles size={14} aria-hidden="true" /> What Does Periodic Mean? (C = C₀ AND d = d₀)
            </div>
            <div className="carrom-pocket-cards-grid">
              {PERIODICITY_STAGES.map((st) => (
                <div
                  key={st.stage}
                  className={`carrom-pocket-detail-btn static ${st.stage === 5 ? 'best-aligned' : ''}`}
                >
                  <div className="carrom-pocket-detail-head">
                    <span>Stage {st.stage}: C={st.pos}</span>
                    <span className={`carrom-mini-tag ${st.stage === 5 ? 'best' : 'longest'}`}>
                      d={st.dir}
                    </span>
                  </div>
                  <div className="carrom-pocket-detail-meta">
                    <span>{st.note}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="carrom-explain-box">
            <div className="carrom-explain-head">
              <Info size={15} aria-hidden="true" />
              <span>{isAdvanced ? 'Questions to Investigate' : 'Key Pattern Questions'}</span>
            </div>
            <p>
              Do all angles close? Does changing C₀ from (2,5) to (3,5) or (4,5) at 45° reshape the pattern?
              In Step 3, we predict periodicity mathematically without drawing every bounce!
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
