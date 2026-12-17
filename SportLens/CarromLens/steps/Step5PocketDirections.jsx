import React, { useState, useMemo } from 'react';
import {
  Grid,
  RotateCcw,
  Target,
  Info,
  AlertTriangle,
  Compass
} from 'lucide-react';
import CarromBoard from '../components/CarromBoard';
import { MathView } from '../../../shared/ui/MathView';
import {
  INITIAL_COIN_POS,
  computeAllPocketDirections,
  formatBoardNumber
} from '../math/carrom';

export default function Step5PocketDirections({ isAdvanced }) {
  const [coinPos, setCoinPos] = useState(INITIAL_COIN_POS);
  const [selectedPocketId, setSelectedPocketId] = useState(null);
  const [showGrid, setShowGrid] = useState(true);

  const pocketAnalysis = useMemo(
    () => computeAllPocketDirections(coinPos),
    [coinPos]
  );

  const { pockets, nearestIds, longestIds, minDistance, maxDistance } = pocketAnalysis;

  const selectedPocket = useMemo(
    () => pockets.find((p) => p.id === selectedPocketId) || null,
    [pockets, selectedPocketId]
  );

  const handleTogglePocket = (pocketId) => {
    setSelectedPocketId((prev) => (prev === pocketId ? null : pocketId));
  };

  const handleReset = () => {
    setCoinPos(INITIAL_COIN_POS);
    setSelectedPocketId(null);
  };

  const cx = formatBoardNumber(coinPos[0], 2);
  const cy = formatBoardNumber(coinPos[1], 2);

  return (
    <div className="carrom-step-stack">
      {/* Toolbar */}
      <div className="carrom-card">
        <div className="carrom-toolbar-row">
          <div className="carrom-control-group">
            <span className="carrom-toolbar-label">Select Pocket:</span>
            <div className="carrom-axis-toggle" role="group" aria-label="Select target pocket">
              {pockets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`carrom-toggle-btn ${selectedPocketId === p.id ? 'active' : ''}`}
                  onClick={() => handleTogglePocket(p.id)}
                  aria-pressed={selectedPocketId === p.id}
                >
                  <span>
                    {p.label} [{p.position[0]}, {p.position[1]}]
                  </span>
                </button>
              ))}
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
            <button
              type="button"
              className="carrom-btn-secondary"
              onClick={handleReset}
              aria-label="Reset coin position to (4, 4) and clear pocket selection"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset (4, 4)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Left Board, Right Sliders & Pocket Vector Calculations */}
      <div className="carrom-two-col">
        {/* LEFT PANEL */}
        <section className="carrom-card carrom-board-card" aria-label="Pocket Directions Carrom Board">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <Target size={16} aria-hidden="true" />
                <span>Directions From Coin to All Four Pockets</span>
              </h3>
              <p className="carrom-card-sub">
                {selectedPocket
                  ? `Showing solid vector d${selectedPocket.id.slice(1)} = ${selectedPocket.label} − C and angle θ${selectedPocket.id.slice(1)} from +x.`
                  : 'All four pocket rays start dotted. Click any pocket (P1–P4) on the board or toolbar to inspect its vector.'}
              </p>
            </div>
            <span className="carrom-angle-badge">
              C = ({cx}, {cy})
            </span>
          </div>

          <CarromBoard
            coinPos={coinPos}
            showStriker={false}
            showGrid={showGrid}
            draggableCoin={true}
            draggableStriker={false}
            onCoinChange={setCoinPos}
            pocketLines={pockets}
            highlightedPocketIds={selectedPocket ? [selectedPocket.id] : []}
            solidPocketIds={selectedPocket && !selectedPocket.isZeroDistance ? [selectedPocket.id] : []}
            onPocketClick={handleTogglePocket}
            showPositiveXAxisRef={true}
            pocketAngleArcTarget={
              selectedPocket && !selectedPocket.isZeroDistance
                ? {
                    angleRad: selectedPocket.angleRad,
                    label: `θ${selectedPocket.id.slice(1)}`
                  }
                : null
            }
          />
        </section>

        {/* RIGHT PANEL */}
        <section className="carrom-card" aria-label="Pocket Direction Vector Details">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <Compass size={16} aria-hidden="true" />
                <span>Coin Position &amp; Pocket Analysis</span>
              </h3>
              <p className="carrom-card-sub">
                Adjust coin coordinates <MathView math={'C = [x, y]^T'} /> or drag on the board.
              </p>
            </div>
          </div>

          {/* Coin X & Y Sliders */}
          <div className="carrom-sliders-card">
            <div className="carrom-custom-vec-row">
              <div className="control-slider-block">
                <div className="control-slider-header">
                  <label htmlFor="carrom-s5-cx-slider" className="control-slider-label">
                    Coin x-coordinate
                  </label>
                  <span className="control-slider-meta">{cx}</span>
                </div>
                <input
                  id="carrom-s5-cx-slider"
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
                  <label htmlFor="carrom-s5-cy-slider" className="control-slider-label">
                    Coin y-coordinate
                  </label>
                  <span className="control-slider-meta">{cy}</span>
                </div>
                <input
                  id="carrom-s5-cy-slider"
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

          {/* Nearest & Longest Summary */}
          <div className="carrom-summary-badges-row">
            <div className="carrom-summary-badge nearest">
              <span className="carrom-summary-lbl">Nearest Pocket{nearestIds.length > 1 ? 's' : ''}</span>
              <strong>
                {nearestIds.join(', ')} (D = {formatBoardNumber(minDistance, 3)})
              </strong>
            </div>
            <div className="carrom-summary-badge longest">
              <span className="carrom-summary-lbl">Longest Displacement</span>
              <strong>
                {longestIds.join(', ')} (D = {formatBoardNumber(maxDistance, 3)})
              </strong>
            </div>
          </div>

          {/* Selected Pocket Details Card */}
          {selectedPocket ? (
            selectedPocket.isZeroDistance ? (
              <div className="carrom-calc-card warning" role="alert">
                <div className="carrom-calc-title">
                  Selected Pocket {selectedPocket.label} [{selectedPocket.position[0]},{' '}
                  {selectedPocket.position[1]}] — Coin at Pocket
                </div>
                <div className="carrom-zero-warning">
                  <AlertTriangle size={16} aria-hidden="true" />
                  <div>
                    <strong>Zero Distance (C = {selectedPocket.label}):</strong> Displacement{' '}
                    <MathView math={'d_i = [0, 0]^T'} /> and <MathView math={'\\|d_i\\|_2 = 0'} />.
                    The unit vector <MathView math={'\\hat{d}_i = d_i / \\|d_i\\|_2'} /> and angle{' '}
                    <MathView math={'\\theta_i'} /> are undefined at zero distance (avoiding division by
                    zero).
                  </div>
                </div>
              </div>
            ) : (
              <div className="carrom-calc-card">
                <div className="carrom-calc-title">
                  Selected Pocket: {selectedPocket.label} ({selectedPocket.corner}) —{' '}
                  {selectedPocket.quadrant}
                </div>
                <div className="carrom-calc-math">
                  <MathView
                    math={`d_{${selectedPocket.id.slice(1)}} = ${selectedPocket.label} - C = \\begin{bmatrix} ${selectedPocket.position[0]} \\\\ ${selectedPocket.position[1]} \\end{bmatrix} - \\begin{bmatrix} ${cx} \\\\ ${cy} \\end{bmatrix} = \\begin{bmatrix} ${formatBoardNumber(selectedPocket.displacement[0], 2)} \\\\ ${formatBoardNumber(selectedPocket.displacement[1], 2)} \\end{bmatrix}`}
                    displayMode={true}
                  />
                </div>
                <div className="carrom-calc-math secondary">
                  <MathView
                    math={`D_{${selectedPocket.id.slice(1)}} = \\|d_{${selectedPocket.id.slice(1)}}\\|_2 = ${selectedPocket.distance.toFixed(3)}, \\quad \\hat{d}_{${selectedPocket.id.slice(1)}} = \\begin{bmatrix} ${selectedPocket.unitVector[0].toFixed(4)} \\\\ ${selectedPocket.unitVector[1].toFixed(4)} \\end{bmatrix}`}
                    displayMode={true}
                  />
                </div>
                <div className="carrom-calc-math secondary">
                  <MathView
                    math={`\\theta_{${selectedPocket.id.slice(1)}} = \\operatorname{atan2}(${formatBoardNumber(selectedPocket.displacement[1], 2)},\\,${formatBoardNumber(selectedPocket.displacement[0], 2)}) = ${formatBoardNumber(selectedPocket.angleDeg, 2)}^\\circ \\; (${formatBoardNumber(selectedPocket.angleCCWDeg, 2)}^\\circ\\text{ CCW from }+x)`}
                    displayMode={true}
                  />
                </div>
              </div>
            )
          ) : (
            <div className="carrom-calc-card">
              <div className="carrom-calc-title">Select a Pocket to Inspect Full Vector Math</div>
              <p className="carrom-calc-explain">
                Click any pocket button above (<code>P1</code>–<code>P4</code>) or click a pocket directly
                on the board to turn its dotted ray into a solid arrow and display its direction vector{' '}
                <MathView math={'d_i'} />, distance <MathView math={'\\|d_i\\|_2'} />, unit vector{' '}
                <MathView math={'\\hat{d}_i'} />, and angle <MathView math={'\\theta_i'} />.
              </p>
            </div>
          )}

          {/* All Four Pockets Overview Grid */}
          <div className="carrom-pockets-panel">
            <div className="carrom-panel-label">All Four Pockets Summary (Click any card to select)</div>
            <div className="carrom-pocket-cards-grid">
              {pockets.map((p) => {
                const isSelected = selectedPocketId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleTogglePocket(p.id)}
                    className={`carrom-pocket-detail-btn ${isSelected ? 'selected' : ''} ${
                      p.isNearest ? 'nearest' : ''
                    } ${p.isLongest ? 'longest' : ''}`}
                  >
                    <div className="carrom-pocket-detail-head">
                      <strong>
                        {p.label} [{p.position[0]}, {p.position[1]}]
                      </strong>
                      <div className="carrom-pocket-tags">
                        {p.isNearest && <span className="carrom-mini-tag nearest">Nearest</span>}
                        {p.isLongest && <span className="carrom-mini-tag longest">Longest</span>}
                      </div>
                    </div>
                    <div className="carrom-pocket-detail-meta">
                      <span>
                        d{p.id.slice(1)} = [{formatBoardNumber(p.displacement[0], 2)},{' '}
                        {formatBoardNumber(p.displacement[1], 2)}]
                      </span>
                      <span>D = {p.isZeroDistance ? '0' : p.distance.toFixed(3)}</span>
                      <span>
                        θ ={' '}
                        {p.isZeroDistance
                          ? 'Undefined'
                          : `${formatBoardNumber(p.angleDeg, 1)}° (${p.quadrant.split(' ')[0]} ${p.quadrant.split(' ')[1] || ''})`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Educational Explanation */}
          <div className="carrom-edu-box">
            <div className="carrom-edu-header">
              <Info size={15} aria-hidden="true" />
              <span>
                {isAdvanced
                  ? 'Pocket Reach Vectors & Quadrant-Aware Angle'
                  : 'Understanding Pocket Directions & Angles'}
              </span>
            </div>
            {isAdvanced ? (
              <div className="carrom-edu-body">
                <p>
                  For each corner pocket <MathView math={'P_i'} />, vector subtraction{' '}
                  <MathView math={'d_i = P_i - C'} /> translates the origin to the coin center{' '}
                  <MathView math={'C'} />. Its Euclidean norm <MathView math={'D_i = \\|d_i\\|_2'} />{' '}
                  measures travel distance, while <MathView math={'\\hat{d}_i = d_i / \\|d_i\\|_2'} />{' '}
                  isolates pure direction.
                </p>
                <p>
                  Using <MathView math={'\\operatorname{atan2}(d_{iy}, d_{ix})'} /> instead of{' '}
                  <MathView math={'\\tan^{-1}(d_{iy}/d_{ix})'} /> preserves the signs of both components so
                  angles in Quadrants II and III resolve unambiguously.
                </p>
              </div>
            ) : (
              <div className="carrom-edu-body">
                <p>
                  Subtracting the coin position from each pocket gives four arrows pointing from the coin
                  to <code>P1</code>, <code>P2</code>, <code>P3</code>, and <code>P4</code>.
                </p>
                <p>
                  As you move the coin with the sliders, distances and angles update immediately — moving
                  closer to one corner shrinks its distance while lengthening opposite corners.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
