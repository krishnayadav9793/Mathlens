import React, { useState, useMemo } from 'react';
import { Grid, RotateCcw, Compass, Info, CheckCircle2, AlertTriangle } from 'lucide-react';
import CarromBoard from '../components/CarromBoard';
import { MathView } from '../../../shared/ui/MathView';
import {
  computeMultiReboundTrajectory,
  predictUnfoldedPeriodicity,
  formatBoardNumber
} from '../math/carrom';

const SLOPE_PRESETS = [
  { label: '(1,0) • m=0', spec: { kind: 'rational', p: 1, q: 0 } },
  { label: '(3,1) • m=1/3', spec: { kind: 'rational', p: 3, q: 1 } },
  { label: '(2,1) • m=1/2', spec: { kind: 'rational', p: 2, q: 1 } },
  { label: '(1,1) • m=1', spec: { kind: 'rational', p: 1, q: 1 } },
  { label: '(1,2) • m=2', spec: { kind: 'rational', p: 1, q: 2 } },
  { label: '(1,√2) • Irrational', spec: { kind: 'irrational', value: Math.SQRT2, label: '√2' } }
];

const SEGMENT_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#A855F7', '#EC4899', '#14B8A6'];

export default function Module3Step3UnfoldedBoard({ isAdvanced }) {
  const [coinPos, setCoinPos] = useState([5, 5]);
  const [slopeSpec, setSlopeSpec] = useState({ kind: 'rational', p: 2, q: 1 });
  const [customSlopeStr, setCustomSlopeStr] = useState('0.5');
  const [showGrid, setShowGrid] = useState(true);

  const prediction = useMemo(
    () => predictUnfoldedPeriodicity(coinPos, slopeSpec),
    [coinPos, slopeSpec]
  );

  const foldedTrajectory = useMemo(
    () =>
      computeMultiReboundTrajectory(
        coinPos,
        prediction.angleDeg,
        prediction.totalReflections ? Math.min(12, prediction.totalReflections) : 6
      ),
    [coinPos, prediction.angleDeg, prediction.totalReflections]
  );

  const boardSegments = useMemo(
    () =>
      foldedTrajectory.segments.map((seg, idx) => ({
        from: seg.from,
        to: seg.to,
        color: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
        strikeLabel: `B${seg.index}`
      })),
    [foldedTrajectory.segments]
  );

  // Unfolded SVG grid coordinates: show [0, 50] x [0, 30] (5x3 copies of 10x10 board)
  const unfoldedSvg = useMemo(() => {
    const W = 380;
    const H = 228;
    const maxX = 50;
    const maxY = 30;
    const toX = (x) => (x / maxX) * W;
    const toY = (y) => H - (y / maxY) * H;
    const [x0, y0] = coinPos;

    // Straight ray endpoint clipped to [0, 50] x [0, 30]
    const rad = (prediction.angleDeg * Math.PI) / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    let tEnd = 60;
    if (dx > 1e-6) tEnd = Math.min(tEnd, (maxX - x0) / dx);
    if (dy > 1e-6) tEnd = Math.min(tEnd, (maxY - y0) / dy);
    const endX = x0 + tEnd * dx;
    const endY = y0 + tEnd * dy;

    const latticePoints = [];
    for (let p = 0; p <= 2; p++) {
      for (let q = 0; q <= 1; q++) {
        latticePoints.push({ p, q, x: x0 + 20 * p, y: y0 + 20 * q });
      }
    }

    return { W, H, toX, toY, endX, endY, latticePoints };
  }, [coinPos, prediction.angleDeg]);

  const handleApplyCustomSlope = () => {
    const trimmed = customSlopeStr.trim();
    if (trimmed.includes('/')) {
      const [qStr, pStr] = trimmed.split('/');
      const q = Number(qStr);
      const p = Number(pStr);
      if (Number.isInteger(q) && Number.isInteger(p) && (p !== 0 || q !== 0)) {
        setSlopeSpec({ kind: 'rational', p, q });
        return;
      }
    }
    const num = Number(trimmed);
    if (Number.isFinite(num)) {
      setSlopeSpec({ kind: 'numeric', value: num });
    }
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
          </div>
          <div className="carrom-action-cluster">
            <span className="carrom-step-counter-pill">
              m = <strong>{prediction.slopeLabel}</strong> ({prediction.angleDeg.toFixed(2)}°)
            </span>
            <button
              type="button"
              className="carrom-btn-secondary"
              onClick={() => {
                setCoinPos([5, 5]);
                setSlopeSpec({ kind: 'rational', p: 2, q: 1 });
                setCustomSlopeStr('0.5');
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset (5,5 • m=1/2)</span>
            </button>
          </div>
        </div>
      </div>

      <div className="carrom-two-col">
        {/* LEFT: Folded + Unfolded Boards */}
        <section className="carrom-card carrom-board-card" aria-label="Folded and Unfolded Boards">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <Compass size={16} aria-hidden="true" />
                <span>Folded Board vs. Unfolded Lattice</span>
              </h3>
              <p className="carrom-card-sub">
                Top: folded trajectory on [0,10]². Bottom: straight line through reflected boards hitting{' '}
                <code>C_pq = (x₀ + 20p, y₀ + 20q)</code>.
              </p>
            </div>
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

          <div className="carrom-calc-card" style={{ marginTop: '0.75rem' }}>
            <div className="carrom-calc-title">Unfolded Reflected Boards ([0, 50] × [0, 30])</div>
            <svg
              viewBox={`0 0 ${unfoldedSvg.W} ${unfoldedSvg.H}`}
              className="carrom-unfolded-svg"
              role="img"
              aria-label="Unfolded carrom board lattice"
            >
              {[0, 10, 20, 30, 40, 50].map((gx) => (
                <line
                  key={`ux-${gx}`}
                  x1={unfoldedSvg.toX(gx)}
                  y1={0}
                  x2={unfoldedSvg.toX(gx)}
                  y2={unfoldedSvg.H}
                  stroke="currentColor"
                  strokeOpacity={gx === 10 ? 0.55 : 0.22}
                  strokeDasharray={gx > 10 ? '4 3' : undefined}
                />
              ))}
              {[0, 10, 20, 30].map((gy) => (
                <line
                  key={`uy-${gy}`}
                  x1={0}
                  y1={unfoldedSvg.toY(gy)}
                  x2={unfoldedSvg.W}
                  y2={unfoldedSvg.toY(gy)}
                  stroke="currentColor"
                  strokeOpacity={gy === 10 ? 0.55 : 0.22}
                  strokeDasharray={gy > 10 ? '4 3' : undefined}
                />
              ))}
              <line
                x1={unfoldedSvg.toX(coinPos[0])}
                y1={unfoldedSvg.toY(coinPos[1])}
                x2={unfoldedSvg.toX(unfoldedSvg.endX)}
                y2={unfoldedSvg.toY(unfoldedSvg.endY)}
                stroke="#3B82F6"
                strokeWidth={2.5}
              />
              {unfoldedSvg.latticePoints.map((pt) => {
                const isTarget =
                  prediction.targetLatticePoint &&
                  pt.p === prediction.p &&
                  pt.q === prediction.q &&
                  (pt.p !== 0 || pt.q !== 0);
                return (
                  <g key={`lat-${pt.p}-${pt.q}`}>
                    <circle
                      cx={unfoldedSvg.toX(pt.x)}
                      cy={unfoldedSvg.toY(pt.y)}
                      r={isTarget ? 5.5 : 3.8}
                      fill={isTarget ? '#10B981' : '#F59E0B'}
                    />
                    <text
                      x={unfoldedSvg.toX(pt.x) + 6}
                      y={unfoldedSvg.toY(pt.y) - 5}
                      fontSize="10"
                      fill="currentColor"
                    >
                      ({formatBoardNumber(pt.x, 1)},{formatBoardNumber(pt.y, 1)})
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* RIGHT: Slope Selector, Lattice Prediction & Reflection Counts */}
        <section className="carrom-card" aria-label="Slope Controls and Periodicity Prediction">
          <div className="carrom-calc-card">
            <div className="carrom-calc-title">Predefined Slopes (PDF Page 16)</div>
            <div className="carrom-preset-row">
              {SLOPE_PRESETS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className={`carrom-preset-pill ${
                    JSON.stringify(slopeSpec) === JSON.stringify(item.spec) ? 'active' : ''
                  }`}
                  onClick={() => setSlopeSpec(item.spec)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="carrom-custom-slope-row">
              <input
                type="text"
                value={customSlopeStr}
                onChange={(e) => setCustomSlopeStr(e.target.value)}
                placeholder="e.g. 1/2 or 0.75"
                className="carrom-text-input"
                aria-label="Custom slope input"
              />
              <button type="button" className="carrom-btn-primary" onClick={handleApplyCustomSlope}>
                Apply Slope
              </button>
            </div>
          </div>

          <div
            className={`carrom-best-banner ${prediction.classification === 'periodic' ? '' : 'miss'}`}
            role="status"
          >
            {prediction.classification === 'periodic' ? (
              <CheckCircle2 size={16} aria-hidden="true" />
            ) : (
              <AlertTriangle size={16} aria-hidden="true" />
            )}
            <div>
              <strong>
                {prediction.classification === 'periodic'
                  ? 'Periodic Trajectory (Exact Rational Slope)'
                  : prediction.classification === 'non-periodic'
                  ? 'Non-Periodic Trajectory (Irrational Slope)'
                  : 'Numerically Inconclusive (Floating-Point Input)'}
              </strong>{' '}
              —{' '}
              {prediction.classification === 'periodic'
                ? `Hits equivalent lattice point (${formatBoardNumber(prediction.targetLatticePoint[0], 1)}, ${formatBoardNumber(prediction.targetLatticePoint[1], 1)}) with p=${prediction.p}, q=${prediction.q}.`
                : prediction.classification === 'non-periodic'
                ? 'An irrational slope never intersects another equivalent lattice point (x₀+20p, y₀+20q) exactly.'
                : 'A decimal approximation cannot prove irrationality with certainty; enter an exact fraction p/q or select √2.'}
            </div>
          </div>

          {prediction.classification === 'periodic' && (
            <div className="carrom-calc-card">
              <div className="carrom-calc-title">Predicted Reflection Counts</div>
              <div className="carrom-calc-math">
                <MathView
                  math={`p = ${prediction.p}, \\; q = ${prediction.q} \\implies \\text{Vertical} = 2|p| = ${prediction.verticalReflections}, \\; \\text{Horizontal} = 2|q| = ${prediction.horizontalReflections}, \\; \\text{Total} = ${prediction.totalReflections}`}
                  displayMode={true}
                />
              </div>
            </div>
          )}

          <div className="carrom-explain-box">
            <div className="carrom-explain-head">
              <Info size={15} aria-hidden="true" />
              <span>{isAdvanced ? 'Rational vs. Irrational Slopes on the Torus' : 'Why Unfolding Predicts Repeats'}</span>
            </div>
            <p>
              {isAdvanced
                ? 'Unfolding reflects the board across x = 10k and y = 10k, mapping equivalent initial states to C_{p,q} = [x₀ + 20p, y₀ + 20q]. A straight line of slope m = q/p hits C_{p,q} iff m is rational.'
                : 'Instead of bouncing the coin, imagine flipping the carrom board like a mirror! Whenever the straight line hits an identical starting point on a mirrored board, the real coin repeats both position and direction.'}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
