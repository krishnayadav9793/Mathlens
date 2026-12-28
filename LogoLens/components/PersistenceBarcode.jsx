import React from 'react';

/**
 * SVG Persistence Barcode chart visualizing birth–death intervals for β₀ and β₁
 * against growing disk radius ε, with a live vertical playhead marker.
 */
export function PersistenceBarcode({
  barsBeta0 = [],
  barsBeta1 = [],
  maxRadius = 3.2,
  currentEpsilon = 0.5,
  width = 460
}) {
  const padL = 44;
  const padR = 18;
  const padT = 22;
  const barH = 7;
  const rowGap = 11;

  const shownB0 = barsBeta0.slice(0, 10);
  const shownB1 = barsBeta1.slice(0, 6);
  const totalRows = Math.max(4, shownB0.length + shownB1.length + 1);
  const height = padT + totalRows * rowGap + 28;
  const plotW = width - padL - padR;

  const toX = (eps) => padL + (Math.min(maxRadius, Math.max(0, eps)) / Math.max(0.01, maxRadius)) * plotW;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Number((t * maxRadius).toFixed(2)));

  return (
    <div className="logo-panel-box">
      <div className="logo-panel-header">
        <span className="logo-panel-title">Persistence Barcode</span>
        <div className="logo-inline-badges">
          <span className="logo-barcode-legend"><i style={{ background: '#2563eb' }} /> β₀ (components)</span>
          <span className="logo-barcode-legend"><i style={{ background: '#d97706' }} /> β₁ (holes)</span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="logo-barcode-svg" role="img" aria-label="Persistence barcode">
        {/* Background ticks */}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={toX(t)} y1={padT - 6} x2={toX(t)} y2={height - 24} stroke="rgba(148,163,184,0.28)" strokeWidth={1} />
            <text x={toX(t)} y={height - 8} textAnchor="middle" className="logo-axis-tick">
              {t}
            </text>
          </g>
        ))}

        {/* β₀ bars */}
        {shownB0.map((bar, i) => {
          const y = padT + i * rowGap;
          return (
            <rect
              key={`b0-${i}`}
              x={toX(bar.birth)}
              y={y}
              width={Math.max(3, toX(bar.death) - toX(bar.birth))}
              height={barH}
              rx={3}
              fill="#2563eb"
              opacity={0.85}
            />
          );
        })}

        {/* β₁ bars */}
        {shownB1.map((bar, i) => {
          const y = padT + (shownB0.length + 1 + i) * rowGap;
          return (
            <rect
              key={`b1-${i}`}
              x={toX(bar.birth)}
              y={y}
              width={Math.max(4, toX(bar.death) - toX(bar.birth))}
              height={barH}
              rx={3}
              fill="#d97706"
              opacity={0.92}
            />
          );
        })}

        {/* Current ε playhead */}
        <line
          x1={toX(currentEpsilon)}
          y1={padT - 10}
          x2={toX(currentEpsilon)}
          y2={height - 22}
          stroke="#ef4444"
          strokeWidth={2}
          strokeDasharray="4 3"
        />
        <text x={toX(currentEpsilon)} y={10} textAnchor="middle" fontSize={10} fontWeight="700" fill="#ef4444">
          ε = {currentEpsilon.toFixed(2)}
        </text>
      </svg>
    </div>
  );
}

export default PersistenceBarcode;
