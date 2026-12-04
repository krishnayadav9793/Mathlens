import React, { useState, useMemo } from 'react';
import {
  Palette,
  Sliders,
  Grid,
  RotateCcw,
  Plus,
  Trash2,
  GraduationCap,
  Binary,
  Sparkles,
  Dot,
  Minus,
  Hexagon,
  Orbit,
  Flower2,
  CircleDot
} from 'lucide-react';
import CoordinateArtBoard from '../components/CoordinateArtBoard.jsx';
import { MathView } from '../../shared/ui/MathView.jsx';
import { useLearnerLevel } from '../../shared/hooks/useLearnerLevel.js';
import {
  SHAPE_MODES,
  formatCoord,
  roundCoord,
  pointsToMatrix,
  formatCoordinateMatrixLatex,
  generatePolygonPoints,
  generateSpiralPoints,
  generatePetalPoints,
  generateConcentricCircles
} from '../math/shapes.js';
import '../ArtLens.css';

const SHAPE_ICONS = {
  point: Dot,
  line: Minus,
  custom: Sparkles,
  polygon: Hexagon,
  spiral: Orbit,
  petal: Flower2,
  concentric: CircleDot
};

const DEFAULT_CUSTOM_POINTS = [
  [0, 0],
  [2, 0],
  [2, 2],
  [0, 2]
];

export default function Module1BasicShapes({ level: controlledLevel }) {
  const { level } = useLearnerLevel(controlledLevel);
  const isAdvanced = level === 'advanced';

  const [mode, setMode] = useState('point');

  // Direct point/line/custom states
  const [pointCoords, setPointCoords] = useState([[0, 0]]);
  const [lineCoords, setLineCoords] = useState([
    [0, 0],
    [1, 1]
  ]);
  const [customPoints, setCustomPoints] = useState(DEFAULT_CUSTOM_POINTS);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Parametric shape controls (X, Y center + N points + shape params)
  const [center, setCenter] = useState([0, 0]);
  const [polyN, setPolyN] = useState(5);
  const [polyRadius, setPolyRadius] = useState(3.2);
  const [polyStar, setPolyStar] = useState(false);

  const [spiralN, setSpiralN] = useState(40);
  const [spiralTurns, setSpiralTurns] = useState(2.5);
  const [spiralRadius, setSpiralRadius] = useState(4.2);

  const [petalN, setPetalN] = useState(60);
  const [petalCount, setPetalCount] = useState(5);
  const [petalRadius, setPetalRadius] = useState(3.8);

  const [circleN, setCircleN] = useState(24);
  const [circleRings, setCircleRings] = useState(3);
  const [circleSpacing, setCircleSpacing] = useState(1.1);

  // Display toggles
  const [connectPoints, setConnectPoints] = useState(true);
  const [closeLoop, setCloseLoop] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showVectors, setShowVectors] = useState(false);
  const [showLabels, setShowLabels] = useState(true);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setSelectedIndex(0);
    if (nextMode === 'point') {
      setCloseLoop(false);
    } else if (nextMode === 'line') {
      setSelectedIndex(1);
      setCloseLoop(false);
    } else if (nextMode === 'custom') {
      setCloseLoop(true);
    } else if (nextMode === 'polygon' || nextMode === 'petal' || nextMode === 'concentric') {
      setCloseLoop(true);
    } else if (nextMode === 'spiral') {
      setCloseLoop(false);
    }
  };

  // Compute active points & rings
  const shapeData = useMemo(() => {
    if (mode === 'point') {
      return { points: pointCoords, rings: null, label: 'Point (2 × 1 Vector)' };
    }
    if (mode === 'line') {
      return { points: lineCoords, rings: null, label: 'Line Segment (2 × 2 Matrix)' };
    }
    if (mode === 'custom') {
      return {
        points: customPoints,
        rings: null,
        label: `Custom Shape (${customPoints.length} ${customPoints.length === 1 ? 'Point' : 'Points'})`
      };
    }
    if (mode === 'polygon') {
      const pts = generatePolygonPoints({
        centerX: center[0],
        centerY: center[1],
        numPoints: polyN,
        radius: polyRadius,
        isStar: polyStar
      });
      return {
        points: pts,
        rings: null,
        label: polyStar ? `${polyN}-Point Star` : `${polyN}-Sided Polygon`
      };
    }
    if (mode === 'spiral') {
      const pts = generateSpiralPoints({
        centerX: center[0],
        centerY: center[1],
        numPoints: spiralN,
        turns: spiralTurns,
        maxRadius: spiralRadius
      });
      return { points: pts, rings: null, label: `Archimedean Spiral (${spiralN} pts)` };
    }
    if (mode === 'petal') {
      const pts = generatePetalPoints({
        centerX: center[0],
        centerY: center[1],
        numPoints: petalN,
        petals: petalCount,
        radius: petalRadius
      });
      return {
        points: pts,
        rings: null,
        label: `${petalCount === 1 ? 'Single Flower Petal' : `${petalCount}-Petal Flower`} (${petalN} pts)`
      };
    }
    const { rings, allPoints } = generateConcentricCircles({
      centerX: center[0],
      centerY: center[1],
      numPointsPerRing: circleN,
      ringCount: circleRings,
      innerRadius: 1.0,
      stepRadius: circleSpacing
    });
    return {
      points: allPoints,
      rings,
      label: `${circleRings} Concentric Circles (${circleN} pts/ring)`
    };
  }, [
    mode,
    pointCoords,
    lineCoords,
    customPoints,
    center,
    polyN,
    polyRadius,
    polyStar,
    spiralN,
    spiralTurns,
    spiralRadius,
    petalN,
    petalCount,
    petalRadius,
    circleN,
    circleRings,
    circleSpacing
  ]);

  const points = shapeData.points;
  const safeSelectedIndex = Math.min(selectedIndex, Math.max(0, points.length - 1));
  const activePoint = points[safeSelectedIndex] || [0, 0];
  const coordMatrix = useMemo(() => pointsToMatrix(points), [points]);
  const matrixLatex = useMemo(() => formatCoordinateMatrixLatex(points, 'A', 6), [points]);

  const isDirectEditable = mode === 'point' || mode === 'line' || mode === 'custom';

  const handleMovePoint = (idx, nextCoords) => {
    const clean = [roundCoord(nextCoords[0], 1), roundCoord(nextCoords[1], 1)];
    if (mode === 'point') {
      setPointCoords([clean]);
      setSelectedIndex(0);
    } else if (mode === 'line') {
      setLineCoords((prev) => prev.map((p, i) => (i === idx ? clean : p)));
      setSelectedIndex(idx);
    } else if (mode === 'custom') {
      setCustomPoints((prev) => prev.map((p, i) => (i === idx ? clean : p)));
      setSelectedIndex(idx);
    }
  };

  const handleAddCustomPoint = (coords) => {
    if (mode !== 'custom') return;
    const clean = [roundCoord(coords[0], 1), roundCoord(coords[1], 1)];
    setCustomPoints((prev) => {
      if (prev.length >= 24) return prev;
      const next = [...prev, clean];
      setSelectedIndex(next.length - 1);
      return next;
    });
  };

  const handleCustomCountChange = (nextCount) => {
    const target = Math.max(1, Math.min(24, Math.round(nextCount)));
    setCustomPoints((prev) => {
      if (target === prev.length) return prev;
      if (target < prev.length) {
        const sliced = prev.slice(0, target);
        setSelectedIndex((curr) => Math.min(curr, sliced.length - 1));
        return sliced;
      }
      // Append points arranged radially so adding points immediately reveals a clear shape
      const next = [...prev];
      while (next.length < target) {
        const angle = (2 * Math.PI * next.length) / target;
        next.push([roundCoord(2.5 * Math.cos(angle), 1), roundCoord(2.5 * Math.sin(angle), 1)]);
      }
      return next;
    });
  };

  const handleResetMode = () => {
    setSelectedIndex(0);
    setCenter([0, 0]);
    if (mode === 'point') {
      setPointCoords([[0, 0]]);
    } else if (mode === 'line') {
      setLineCoords([
        [0, 0],
        [1, 1]
      ]);
      setSelectedIndex(1);
    } else if (mode === 'custom') {
      setCustomPoints(DEFAULT_CUSTOM_POINTS);
    } else if (mode === 'polygon') {
      setPolyN(5);
      setPolyRadius(3.2);
      setPolyStar(false);
    } else if (mode === 'spiral') {
      setSpiralN(40);
      setSpiralTurns(2.5);
      setSpiralRadius(4.2);
    } else if (mode === 'petal') {
      setPetalN(60);
      setPetalCount(5);
      setPetalRadius(3.8);
    } else if (mode === 'concentric') {
      setCircleN(24);
      setCircleRings(3);
      setCircleSpacing(1.1);
    }
  };

  const xSliderVal = isDirectEditable ? activePoint[0] : center[0];
  const ySliderVal = isDirectEditable ? activePoint[1] : center[1];

  const handleXSlider = (val) => {
    const nextX = parseFloat(val);
    if (isDirectEditable) {
      handleMovePoint(safeSelectedIndex, [nextX, activePoint[1]]);
    } else {
      setCenter(([_, cy]) => [nextX, cy]);
    }
  };

  const handleYSlider = (val) => {
    const nextY = parseFloat(val);
    if (isDirectEditable) {
      handleMovePoint(safeSelectedIndex, [activePoint[0], nextY]);
    } else {
      setCenter(([cx]) => [cx, nextY]);
    }
  };

  // Number of Points slider metadata for modes that support changing N
  const nSliderConfig = (() => {
    if (mode === 'custom') return { min: 1, max: 24, step: 1, value: customPoints.length, onChange: handleCustomCountChange, label: 'Number of Points (N)' };
    if (mode === 'polygon') return { min: 3, max: 24, step: 1, value: polyN, onChange: setPolyN, label: 'Number of Vertices (N)' };
    if (mode === 'spiral') return { min: 6, max: 80, step: 1, value: spiralN, onChange: setSpiralN, label: 'Number of Points (N)' };
    if (mode === 'petal') return { min: 12, max: 120, step: 2, value: petalN, onChange: setPetalN, label: 'Number of Points (N)' };
    if (mode === 'concentric') return { min: 4, max: 48, step: 2, value: circleN, onChange: setCircleN, label: 'Points per Circle (N)' };
    return null;
  })();

  const displayedCols = points.slice(0, 10);

  return (
    <div className="math-step-view art-lab-root">
      {/* 1. Lab Masthead */}
      <div className="step-header-box art-header-box">
        <div className="art-header-top">
          <div>
            <div className="art-eyebrow-row">
              <span className="badge-tag-mini">ArtLens • Module 1 • Step 1</span>
              <span className={`art-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                {isAdvanced ? <Binary size={12} /> : <GraduationCap size={12} />}
                <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
              </span>
            </div>
            <h1 className="step-heading art-main-title">
              From Coordinate Points to Geometric Shapes &amp; Matrices
            </h1>
          </div>
          <span className="badge-tag-mini">{shapeData.label}</span>
        </div>

        <p className="step-description art-header-desc">
          {isAdvanced
            ? 'Represent any 2D drawing as a 2 × N coordinate matrix A = [p₁ | p₂ | … | pₙ] ∈ ℝ²ˣᴺ. Varying N and coordinate entries transforms a single column vector into lines, polygons, spirals, flower petals, and concentric circles.'
            : 'Choose (x, y) coordinates and the number of points to draw shapes on a 2D plane. One point forms a 2 × 1 column vector, two points form a line, and more points create polygons, spirals, flower petals, and concentric circles.'}
        </p>

        {/* Shape Selector Pills */}
        <div className="art-shape-tabs" role="tablist" aria-label="Geometric shape modes">
          {SHAPE_MODES.map((m) => {
            const Icon = SHAPE_ICONS[m.id] || Palette;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`art-shape-pill ${active ? 'active' : ''}`}
                onClick={() => handleModeChange(m.id)}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Interactive 2-Column Workbench */}
      <div className="art-workbench-grid">
        {/* LEFT: Interactive 2D Cartesian Plane */}
        <section className="art-card" aria-label="Interactive 2D Coordinate Plane">
          <div className="art-card-header">
            <span className="art-card-title">
              <Grid size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
              <span>2D Coordinate Art Plane</span>
            </span>

            <div className="art-toggle-row">
              <button
                type="button"
                className={`art-mini-toggle ${connectPoints ? 'active' : ''}`}
                onClick={() => setConnectPoints((v) => !v)}
              >
                Connect
              </button>
              {mode === 'custom' && (
                <button
                  type="button"
                  className={`art-mini-toggle ${closeLoop ? 'active' : ''}`}
                  onClick={() => setCloseLoop((v) => !v)}
                >
                  Close Loop
                </button>
              )}
              <button
                type="button"
                className={`art-mini-toggle ${showVectors ? 'active' : ''}`}
                onClick={() => setShowVectors((v) => !v)}
              >
                Vectors
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${showLabels ? 'active' : ''}`}
                onClick={() => setShowLabels((v) => !v)}
              >
                Labels
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${showGrid ? 'active' : ''}`}
                onClick={() => setShowGrid((v) => !v)}
              >
                Grid
              </button>
            </div>
          </div>

          <CoordinateArtBoard
            mode={mode}
            points={points}
            rings={shapeData.rings}
            selectedIndex={safeSelectedIndex}
            center={center}
            connectPoints={connectPoints}
            closeLoop={closeLoop}
            showGrid={showGrid}
            showVectors={showVectors}
            showLabels={showLabels}
            onSelectPoint={setSelectedIndex}
            onMovePoint={handleMovePoint}
            onAddPoint={handleAddCustomPoint}
            onMoveCenter={(nextC) => setCenter([roundCoord(nextC[0], 1), roundCoord(nextC[1], 1)])}
          />
        </section>

        {/* RIGHT: Sliders + Live Coordinate Matrix */}
        <div className="art-right-col">
          {/* Controls Card */}
          <section className="art-card" aria-label="Coordinate and Point Sliders">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Coordinates &amp; Point Controls</span>
              </span>
              <button type="button" className="art-btn" onClick={handleResetMode}>
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            </div>

            {/* Point Selector Chips for Point / Line / Custom */}
            {isDirectEditable && (
              <div className="art-point-chips">
                {points.map((pt, idx) => (
                  <button
                    key={`chip-${idx}`}
                    type="button"
                    className={`art-point-chip ${idx === safeSelectedIndex ? 'active' : ''}`}
                    onClick={() => setSelectedIndex(idx)}
                  >
                    P{idx + 1}({formatCoord(pt[0])}, {formatCoord(pt[1])})
                  </button>
                ))}
              </div>
            )}

            {/* Quick PDF Demo Buttons in Point/Line Mode */}
            {mode === 'point' && (
              <div className="art-action-row">
                <button
                  type="button"
                  className="art-btn primary"
                  onClick={() => handleModeChange('line')}
                >
                  <span>Add Point (1, 1) → Make Line</span>
                </button>
              </div>
            )}

            {mode === 'custom' && (
              <div className="art-action-row">
                <button
                  type="button"
                  className="art-btn primary"
                  disabled={customPoints.length >= 24}
                  onClick={() =>
                    handleAddCustomPoint([
                      roundCoord(((customPoints.length * 1.3) % 4) - 2, 1),
                      roundCoord(((customPoints.length * 1.7) % 4) - 2, 1)
                    ])
                  }
                >
                  <Plus size={13} />
                  <span>Add Point</span>
                </button>
                <button
                  type="button"
                  className="art-btn"
                  disabled={customPoints.length <= 1}
                  onClick={() => {
                    setCustomPoints((prev) => prev.filter((_, i) => i !== safeSelectedIndex));
                    setSelectedIndex((idx) => Math.max(0, idx - 1));
                  }}
                >
                  <Trash2 size={13} />
                  <span>Remove P{safeSelectedIndex + 1}</span>
                </button>
              </div>
            )}

            {/* X Coordinate Slider */}
            <div className="art-slider-group">
              <div className="art-slider-label-row">
                <span>{isDirectEditable ? `Point P${safeSelectedIndex + 1} — X Coordinate` : 'Center X Coordinate'}</span>
                <span className="art-slider-val">x = {formatCoord(xSliderVal)}</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={-5}
                max={5}
                step={0.5}
                value={xSliderVal}
                onChange={(e) => handleXSlider(e.target.value)}
                aria-label="X Coordinate"
              />
            </div>

            {/* Y Coordinate Slider */}
            <div className="art-slider-group">
              <div className="art-slider-label-row">
                <span>{isDirectEditable ? `Point P${safeSelectedIndex + 1} — Y Coordinate` : 'Center Y Coordinate'}</span>
                <span className="art-slider-val">y = {formatCoord(ySliderVal)}</span>
              </div>
              <input
                type="range"
                className="art-slider"
                min={-5}
                max={5}
                step={0.5}
                value={ySliderVal}
                onChange={(e) => handleYSlider(e.target.value)}
                aria-label="Y Coordinate"
              />
            </div>

            {/* Number of Points Slider */}
            {nSliderConfig && (
              <div className="art-slider-group">
                <div className="art-slider-label-row">
                  <span>{nSliderConfig.label}</span>
                  <span className="art-slider-val">N = {nSliderConfig.value}</span>
                </div>
                <input
                  type="range"
                  className="art-slider"
                  min={nSliderConfig.min}
                  max={nSliderConfig.max}
                  step={nSliderConfig.step}
                  value={nSliderConfig.value}
                  onChange={(e) => nSliderConfig.onChange(Number(e.target.value))}
                  aria-label={nSliderConfig.label}
                />
              </div>
            )}

            {/* Shape-Specific Sliders */}
            {mode === 'polygon' && (
              <>
                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Polygon Radius</span>
                    <span className="art-slider-val">R = {formatCoord(polyRadius)}</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={1}
                    max={4.5}
                    step={0.2}
                    value={polyRadius}
                    onChange={(e) => setPolyRadius(Number(e.target.value))}
                  />
                </div>
                <div className="art-action-row">
                  <button
                    type="button"
                    className={`art-btn ${polyStar ? 'primary' : ''}`}
                    onClick={() => setPolyStar((v) => !v)}
                  >
                    <span>{polyStar ? 'Star Mode: ON' : 'Toggle Star Polygon'}</span>
                  </button>
                </div>
              </>
            )}

            {mode === 'spiral' && (
              <>
                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Spiral Turns</span>
                    <span className="art-slider-val">{spiralTurns} turns</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={1}
                    max={5}
                    step={0.5}
                    value={spiralTurns}
                    onChange={(e) => setSpiralTurns(Number(e.target.value))}
                  />
                </div>
                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Outer Radius</span>
                    <span className="art-slider-val">R = {formatCoord(spiralRadius)}</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={1.5}
                    max={5}
                    step={0.25}
                    value={spiralRadius}
                    onChange={(e) => setSpiralRadius(Number(e.target.value))}
                  />
                </div>
              </>
            )}

            {mode === 'petal' && (
              <>
                <div className="art-action-row">
                  {[1, 3, 4, 5, 6, 8].map((k) => (
                    <button
                      key={`petal-${k}`}
                      type="button"
                      className={`art-btn ${petalCount === k ? 'primary' : ''}`}
                      onClick={() => setPetalCount(k)}
                    >
                      {k} {k === 1 ? 'Petal' : 'Petals'}
                    </button>
                  ))}
                </div>
                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Petal Length (Radius)</span>
                    <span className="art-slider-val">R = {formatCoord(petalRadius)}</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={1.5}
                    max={5}
                    step={0.25}
                    value={petalRadius}
                    onChange={(e) => setPetalRadius(Number(e.target.value))}
                  />
                </div>
              </>
            )}

            {mode === 'concentric' && (
              <>
                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Number of Concentric Circles</span>
                    <span className="art-slider-val">{circleRings} rings</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={2}
                    max={5}
                    step={1}
                    value={circleRings}
                    onChange={(e) => setCircleRings(Number(e.target.value))}
                  />
                </div>
                <div className="art-slider-group">
                  <div className="art-slider-label-row">
                    <span>Ring Spacing (Δr)</span>
                    <span className="art-slider-val">{formatCoord(circleSpacing)}</span>
                  </div>
                  <input
                    type="range"
                    className="art-slider"
                    min={0.6}
                    max={1.4}
                    step={0.1}
                    value={circleSpacing}
                    onChange={(e) => setCircleSpacing(Number(e.target.value))}
                  />
                </div>
              </>
            )}
          </section>

          {/* Matrix Representation Card */}
          <section className="art-card" aria-label="Matrix Representation">
            <div className="art-card-header">
              <span className="art-card-title">
                <Palette size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
                <span>Coordinate Matrix Representation</span>
              </span>
              <span className="badge-tag-mini">2 × {points.length} Matrix</span>
            </div>

            <div className="art-matrix-formula-box">
              <MathView formula={matrixLatex} block />
            </div>

            <div className="art-matrix-table-wrap">
              <table className="art-matrix-table">
                <thead>
                  <tr>
                    <th>Coord</th>
                    {displayedCols.map((_, idx) => (
                      <th
                        key={`th-${idx}`}
                        className={idx === safeSelectedIndex ? 'selected-col' : ''}
                        onClick={() => setSelectedIndex(idx)}
                        style={{ cursor: 'pointer' }}
                      >
                        p{idx + 1}
                      </th>
                    ))}
                    {points.length > displayedCols.length && <th>… ({points.length})</th>}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>x</th>
                    {displayedCols.map((_, idx) => (
                      <td
                        key={`rx-${idx}`}
                        className={idx === safeSelectedIndex ? 'selected-col' : ''}
                        onClick={() => setSelectedIndex(idx)}
                        style={{ cursor: 'pointer' }}
                      >
                        {formatCoord(coordMatrix[0][idx])}
                      </td>
                    ))}
                    {points.length > displayedCols.length && <td>…</td>}
                  </tr>
                  <tr>
                    <th>y</th>
                    {displayedCols.map((_, idx) => (
                      <td
                        key={`ry-${idx}`}
                        className={idx === safeSelectedIndex ? 'selected-col' : ''}
                        onClick={() => setSelectedIndex(idx)}
                        style={{ cursor: 'pointer' }}
                      >
                        {formatCoord(coordMatrix[1][idx])}
                      </td>
                    ))}
                    {points.length > displayedCols.length && <td>…</td>}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="art-insight-box">
              {mode === 'point' && (
                <span>
                  A single coordinate <strong>({formatCoord(points[0][0])}, {formatCoord(points[0][1])})</strong> forms a{' '}
                  <strong>2 × 1 column vector</strong>. With only 1 column, there is no second point to connect.
                </span>
              )}
              {mode === 'line' && (
                <span>
                  Adding a second column turns the 2 × 1 point into a <strong>2 × 2 matrix</strong> whose columns are the two endpoints connected by a line segment.
                </span>
              )}
              {mode === 'custom' && (
                <span>
                  Each point adds another column to <strong>A ∈ ℝ²ˣᴺ</strong>. Connect them in order to draw open paths or closed polygons.
                </span>
              )}
              {mode === 'polygon' && (
                <span>
                  Evenly spacing <strong>N = {polyN}</strong> vertices around a circle creates a closed {polyN}-gon matrix; increasing N makes the polygon look smoother!
                </span>
              )}
              {mode === 'spiral' && (
                <span>
                  Increasing <strong>N = {spiralN}</strong> samples along <code>r(θ) = aθ</code> turns coarse polygonal segments into a smooth spiral.
                </span>
              )}
              {mode === 'petal' && (
                <span>
                  Polar rose equations <code>r(θ) = R cos(kθ)</code> generate flower petals directly inside a 2 × {points.length} coordinate matrix.
                </span>
              )}
              {mode === 'concentric' && (
                <span>
                  Each ring is a scaled 2 × {circleN} matrix centered at ({formatCoord(center[0])}, {formatCoord(center[1])}). Try lowering N to 4 to see diamonds, then raising N to see circles!
                </span>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
