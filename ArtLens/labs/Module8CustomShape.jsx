import React, { useState, useMemo, useRef, useCallback } from 'react';
import {
  PenTool,
  Sliders,
  RotateCcw,
  Plus,
  Trash2,
  GraduationCap,
  Binary,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import { useLearnerLevel } from '../../shared/hooks/useLearnerLevel.js';
import ArtSlider from '../components/ArtSlider.jsx';
import ArtCoordinateGrid from '../components/ArtCoordinateGrid.jsx';
import { stabilizeSquareGridViewport } from '../utils/gridViewport.js';
import { formatCoord, roundCoord, formatCoordinateMatrixLatex } from '../math/shapes.js';
import { format2x2MatrixLatex } from '../math/patternTransforms.js';
import {
  CUSTOM_SHAPE_STORAGE_KEY,
  applyCustomAffineTransform
} from '../math/customShapeFractal.js';
import '../ArtLens.css';

const MODULE8_STEPS = [
  {
    id: 1,
    shortTitle: '1. Draw Shape',
    title: 'Step 1: Draw a Shape on the Coordinate Plane',
    basicSummary:
      'Click anywhere on the 2D plane to place vertices sequentially and connect them into your own custom shape, or start from a template.',
    advancedSummary:
      'Construct a 2 × N polygon matrix A by appending column vectors pᵢ = [xᵢ, yᵢ]ᵀ directly on the Cartesian plane.'
  },
  {
    id: 2,
    shortTitle: '2. Edit Matrix',
    title: 'Step 2: Visualize & Modify the Coordinate Matrix',
    basicSummary:
      'Drag any vertex on the plane OR edit numbers inside the coordinate matrix below—both stay synced in real time.',
    advancedSummary:
      'Bi-directionally synchronize geometric vertex dragging with algebraic entry edits in A ∈ ℝ^{2×N}.'
  },
  {
    id: 3,
    shortTitle: '3. Transform & Superpose',
    title: 'Step 3: Apply Scaling, Rotation, Reflection, Shearing & Superposition',
    basicSummary:
      'Transform your custom shape with scaling, rotation, reflection, shearing, and translation while superposing copies—then send it to Module 9!',
    advancedSummary:
      'Evaluate A′ = R(θ) H M S A + T and superpose cumulative iterations or export A as the initiator for Module 9.'
  }
];

const CUSTOM_TEMPLATES = [
  {
    id: 'house',
    label: 'House',
    points: [
      [-1.5, -1.5],
      [1.5, -1.5],
      [1.5, 0.8],
      [0, 2.3],
      [-1.5, 0.8]
    ]
  },
  {
    id: 'arrow',
    label: 'Arrow',
    points: [
      [-1.5, -0.6],
      [0.4, -0.6],
      [0.4, -1.4],
      [2.2, 0],
      [0.4, 1.4],
      [0.4, 0.6],
      [-1.5, 0.6]
    ]
  },
  {
    id: 'diamond',
    label: 'Diamond',
    points: [
      [0, -2],
      [1.6, 0],
      [0, 2],
      [-1.6, 0]
    ]
  }
];

const SVG_SIZE = 500;
const PAD = 42;
const PLOT = SVG_SIZE - PAD * 2;
const BASE_BOUND = 5;

function buildPath(pts, toX, toY, closed = true) {
  if (!pts || pts.length < 2) return '';
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p[0]).toFixed(2)} ${toY(p[1]).toFixed(2)}`).join(' ');
  return closed && pts.length >= 3 ? `${d} Z` : d;
}

export default function Module8CustomShape({ level: controlledLevel, onSelectLab }) {
  const { level } = useLearnerLevel(controlledLevel);
  const isAdvanced = level === 'advanced';

  const [activeStep, setActiveStep] = useState(1);
  const [points, setPoints] = useState(CUSTOM_TEMPLATES[0].points);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [draggingIdx, setDraggingIdx] = useState(null);
  const [hoverCoords, setHoverCoords] = useState(null);
  const [closed, setClosed] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  // Step 3 transformation controls
  const [sx, setSx] = useState(0.8);
  const [sy, setSy] = useState(0.8);
  const [angleDeg, setAngleDeg] = useState(25);
  const [reflection, setReflection] = useState('none');
  const [hx, setHx] = useState(0);
  const [hy, setHy] = useState(0);
  const [tx, setTx] = useState(1.5);
  const [ty, setTy] = useState(0.5);
  const [superposeOriginal, setSuperposeOriginal] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  const svgRef = useRef(null);

  const transformResult = useMemo(
    () =>
      applyCustomAffineTransform(points, {
        sx,
        sy,
        angleDeg,
        reflection,
        hx,
        hy,
        tx,
        ty
      }),
    [points, sx, sy, angleDeg, reflection, hx, hy, tx, ty]
  );

  const viewportRef = useRef(null);
  const viewport = useMemo(() => {
    let minX = -BASE_BOUND;
    let maxX = BASE_BOUND;
    let minY = -BASE_BOUND;
    let maxY = BASE_BOUND;
    const scan = (pt) => {
      if (pt[0] < minX) minX = pt[0];
      if (pt[0] > maxX) maxX = pt[0];
      if (pt[1] < minY) minY = pt[1];
      if (pt[1] > maxY) maxY = pt[1];
    };
    points.forEach(scan);
    if (activeStep === 3) {
      transformResult.transformedPoints.forEach(scan);
    }
    const next = stabilizeSquareGridViewport(
      viewportRef.current,
      { minX, maxX, minY, maxY },
      { minSpan: 10, marginRatio: 0.08, centerOrigin: true, resetKey: activeStep === 3 ? 't' : 'draw' }
    );
    viewportRef.current = next;
    return next;
  }, [points, activeStep, transformResult.transformedPoints]);

  const toSvgX = useCallback((x) => PAD + ((x - viewport.minX) / viewport.span) * PLOT, [viewport]);
  const toSvgY = useCallback((y) => PAD + ((viewport.maxY - y) / viewport.span) * PLOT, [viewport]);

  const getPointerWorld = useCallback(
    (e) => {
      const svg = svgRef.current;
      if (!svg) return null;
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const sxPx = ((e.clientX - rect.left) / rect.width) * SVG_SIZE;
      const syPx = ((e.clientY - rect.top) / rect.height) * SVG_SIZE;
      const wx = roundCoord(viewport.minX + ((sxPx - PAD) / PLOT) * viewport.span, 1);
      const wy = roundCoord(viewport.maxY - ((syPx - PAD) / PLOT) * viewport.span, 1);
      return [
        Math.max(-5, Math.min(5, Object.is(wx, -0) ? 0 : wx)),
        Math.max(-5, Math.min(5, Object.is(wy, -0) ? 0 : wy))
      ];
    },
    [viewport]
  );

  const handleSvgClick = (e) => {
    if (draggingIdx !== null) return;
    if (points.length >= 16) return;
    const coords = getPointerWorld(e);
    if (!coords) return;
    setPoints((prev) => {
      const next = [...prev, coords];
      setSelectedIdx(next.length - 1);
      return next;
    });
  };

  const handlePointerMove = (e) => {
    const coords = getPointerWorld(e);
    if (!coords) return;
    setHoverCoords(coords);
    if (draggingIdx === null) return;
    setPoints((prev) => prev.map((p, i) => (i === draggingIdx ? coords : p)));
  };

  const handleResetTransforms = useCallback(() => {
    setSx(0.8);
    setSy(0.8);
    setAngleDeg(25);
    setReflection('none');
    setHx(0);
    setHy(0);
    setTx(1.5);
    setTy(0.5);
    setSuperposeOriginal(true);
  }, []);

  const handleMatrixCellChange = (rowIdx, colIdx, rawVal) => {
    const val = parseFloat(rawVal);
    if (Number.isNaN(val)) return;
    const clamped = Math.max(-5, Math.min(5, roundCoord(val, 2)));
    setPoints((prev) =>
      prev.map((pt, i) =>
        i === colIdx ? (rowIdx === 0 ? [clamped, pt[1]] : [pt[0], clamped]) : pt
      )
    );
  };

  const handleSaveForFractal = () => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(CUSTOM_SHAPE_STORAGE_KEY, JSON.stringify(points));
      }
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch {
      // Ignore storage error in restricted environments
    }
    if (onSelectLab) {
      onSelectLab('custom-fractal');
    }
  };

  const stepMeta = MODULE8_STEPS[activeStep - 1];

  return (
    <div className="math-step-view art-lab-root">
      {/* Masthead */}
      <div className="step-header-box art-header-box">
        <div className="art-header-top">
          <div>
            <div className="art-eyebrow-row">
              <span className="badge-tag-mini">ArtLens • Module 8 • Step {activeStep}</span>
              <span className={`art-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                {isAdvanced ? <Binary size={12} /> : <GraduationCap size={12} />}
                <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
              </span>
            </div>
            <h1 className="step-heading art-main-title">
              Module 8: Create Your Own Shape &amp; Transformations
            </h1>
          </div>

          <div className="art2-step-nav-controls">
            <button
              type="button"
              className="art-btn"
              disabled={activeStep <= 1}
              onClick={() => setActiveStep((s) => Math.max(1, s - 1))}
            >
              <ChevronLeft size={14} />
              <span>Prev Step</span>
            </button>
            <button
              type="button"
              className="art-btn primary"
              disabled={activeStep >= MODULE8_STEPS.length}
              onClick={() => setActiveStep((s) => Math.min(MODULE8_STEPS.length, s + 1))}
            >
              <span>Next Step</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="art-shape-tabs" role="tablist" aria-label="Module 8 steps">
          {MODULE8_STEPS.map((st) => (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={activeStep === st.id}
              className={`art-shape-pill ${activeStep === st.id ? 'active' : ''}`}
              onClick={() => setActiveStep(st.id)}
            >
              <span>{st.shortTitle}</span>
            </button>
          ))}
        </div>

        <div className="art2-step-banner">
          <h2 className="art2-step-title">{stepMeta.title}</h2>
          <p className="step-description art-header-desc">
            {isAdvanced ? stepMeta.advancedSummary : stepMeta.basicSummary}
          </p>
        </div>
      </div>

      {/* Main Workbench */}
      <div className="art-workbench-grid">
        {/* LEFT: Interactive Drawing + Transformation Plane */}
        <section className="art-card" aria-label="Custom Shape Plane">
          <div className="art-card-header">
            <span className="art-card-title">
              <PenTool size={16} className="art-accent-icon" />
              <span>Click to Add Vertices • Drag to Reshape</span>
            </span>

            <div className="art-toggle-row">
              <button
                type="button"
                className={`art-mini-toggle ${closed ? 'active' : ''}`}
                onClick={() => setClosed((v) => !v)}
              >
                Closed Loop
              </button>
              {activeStep === 3 && (
                <button
                  type="button"
                  className={`art-mini-toggle ${superposeOriginal ? 'active' : ''}`}
                  onClick={() => setSuperposeOriginal((v) => !v)}
                >
                  Superpose Original
                </button>
              )}
              <button
                type="button"
                className={`art-mini-toggle ${showGrid ? 'active' : ''}`}
                onClick={() => setShowGrid((v) => !v)}
              >
                Grid
              </button>
            </div>
          </div>

          <div className="art-board-wrapper">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="art-board-svg"
              style={{ cursor: draggingIdx !== null ? 'grabbing' : 'crosshair', touchAction: 'none' }}
              onClick={handleSvgClick}
              onPointerMove={handlePointerMove}
              onPointerUp={() => setDraggingIdx(null)}
              onPointerLeave={() => {
                setDraggingIdx(null);
                setHoverCoords(null);
              }}
              role="img"
              aria-label="Interactive custom shape drawing plane"
            >
              <ArtCoordinateGrid
                svgSize={SVG_SIZE}
                pad={PAD}
                viewport={viewport}
                showGrid={showGrid}
              >
                {/* Original shape A */}
                {(activeStep < 3 || superposeOriginal) && (
                  <path
                    d={buildPath(points, toSvgX, toSvgY, closed)}
                    fill="var(--art-shape-blue)"
                    fillOpacity={activeStep === 3 ? 0.12 : 0.22}
                    stroke="var(--art-shape-blue)"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                )}

                {/* Transformed shape A' in Step 3 */}
                {activeStep === 3 && (
                  <path
                    d={buildPath(transformResult.transformedPoints, toSvgX, toSvgY, closed)}
                    fill="var(--art-shape-amber)"
                    fillOpacity="0.22"
                    stroke="var(--art-shape-amber)"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                )}

                {/* Draggable vertices of A */}
                {points.map((pt, idx) => (
                  <g key={`pt-${idx}`}>
                    <circle
                      cx={toSvgX(pt[0])}
                      cy={toSvgY(pt[1])}
                      r={idx === selectedIdx ? 6.5 : 5}
                      fill={idx === selectedIdx ? 'var(--art-shape-amber)' : 'var(--art-shape-blue)'}
                      stroke="var(--art-point-stroke)"
                      strokeWidth="1.5"
                      style={{ cursor: 'grab' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedIdx(idx);
                      }}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setDraggingIdx(idx);
                        setSelectedIdx(idx);
                      }}
                    />
                  </g>
                ))}
              </ArtCoordinateGrid>
            </svg>

            <div className="art-board-status-bar">
              <span>Vertices: {points.length}/16 {activeStep === 3 ? '• Auto-fits transformed shape A′' : ''}</span>
              <span className="art-hover-coords">
                {hoverCoords ? `(${formatCoord(hoverCoords[0], 1)}, ${formatCoord(hoverCoords[1], 1)})` : 'Hover plane'}
              </span>
            </div>
          </div>

          <div className="art-action-row" style={{ flexWrap: 'wrap' }}>
            {CUSTOM_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                className="art-btn"
                onClick={() => {
                  setPoints(tpl.points);
                  setSelectedIdx(0);
                }}
              >
                <Sparkles size={13} />
                <span>{tpl.label}</span>
              </button>
            ))}
            <button
              type="button"
              className="art-btn"
              disabled={points.length <= 2}
              onClick={() => {
                setPoints((prev) => prev.filter((_, i) => i !== selectedIdx));
                setSelectedIdx(0);
              }}
            >
              <Trash2 size={13} />
              <span>Remove Selected</span>
            </button>
            <button
              type="button"
              className="art-btn"
              onClick={() => {
                setPoints([
                  [-1, -1],
                  [1, -1]
                ]);
                setSelectedIdx(0);
              }}
            >
              <RotateCcw size={13} />
              <span>Clear to Line</span>
            </button>
          </div>
        </section>

        {/* RIGHT: Matrix Editor + Step 3 Transform Controls */}
        <div className="art-right-col">
          {/* Bi-directional Editable Coordinate Matrix */}
          <section className="art-card" aria-label="Editable Coordinate Matrix">
            <div className="art-card-header">
              <span className="art-card-title">
                <span>Live Editable Coordinate Matrix A</span>
              </span>
              <span className="badge-tag-mini">2 × {points.length}</span>
            </div>

            <div className="art-matrix-formula-box">
              <MathView math={formatCoordinateMatrixLatex(points, 'A', 6)} displayMode={true} />
            </div>

            <div className="art-matrix-table-wrap">
              <table className="art-matrix-table">
                <thead>
                  <tr>
                    <th>Coord</th>
                    {points.map((_, idx) => (
                      <th key={`col-${idx}`}>P{idx + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>x</th>
                    {points.map((pt, idx) => (
                      <td key={`ex-${idx}`}>
                        <input
                          type="number"
                          className="art-number-input"
                          step="0.2"
                          min="-5"
                          max="5"
                          value={pt[0]}
                          onChange={(e) => handleMatrixCellChange(0, idx, e.target.value)}
                          aria-label={`Point ${idx + 1} x-coordinate`}
                        />
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>y</th>
                    {points.map((pt, idx) => (
                      <td key={`ey-${idx}`}>
                        <input
                          type="number"
                          className="art-number-input"
                          step="0.2"
                          min="-5"
                          max="5"
                          value={pt[1]}
                          onChange={(e) => handleMatrixCellChange(1, idx, e.target.value)}
                          aria-label={`Point ${idx + 1} y-coordinate`}
                        />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Step 3 Full Transform Controls */}
          <section className="art-card" aria-label="Custom Shape Transformations">
            <div className="art-card-header">
              <span className="art-card-title">
                <Sliders size={16} className="art-accent-icon" />
                <span>Affine Transformations &amp; Shearing</span>
              </span>
              <div className="art-toggle-row">
                <button type="button" className="art-btn" onClick={handleResetTransforms}>
                  <RotateCcw size={13} />
                  <span>Reset</span>
                </button>
                {activeStep < 3 && (
                  <button type="button" className="art-btn primary" onClick={() => setActiveStep(3)}>
                    <span>Preview Transforms</span>
                  </button>
                )}
              </div>
            </div>

            <div className="art2-two-sliders">
              <ArtSlider
                label="Scale X (sₓ)"
                valueDisplay={formatCoord(sx, 2)}
                min={0.25}
                max={1.8}
                step={0.05}
                value={sx}
                onChange={(v) => { setSx(v); setActiveStep(3); }}
                ariaLabel="Scale X"
              />
              <ArtSlider
                label="Scale Y (sᵧ)"
                valueDisplay={formatCoord(sy, 2)}
                min={0.25}
                max={1.8}
                step={0.05}
                value={sy}
                onChange={(v) => { setSy(v); setActiveStep(3); }}
                ariaLabel="Scale Y"
              />
            </div>

            <div className="art2-two-sliders">
              <ArtSlider
                label="Shear X (hₓ)"
                valueDisplay={formatCoord(hx, 2)}
                min={-1}
                max={1}
                step={0.05}
                value={hx}
                onChange={(v) => { setHx(v); setActiveStep(3); }}
                ariaLabel="Shear X"
              />
              <ArtSlider
                label="Shear Y (hᵧ)"
                valueDisplay={formatCoord(hy, 2)}
                min={-1}
                max={1}
                step={0.05}
                value={hy}
                onChange={(v) => { setHy(v); setActiveStep(3); }}
                ariaLabel="Shear Y"
              />
            </div>

            <ArtSlider
              label="Rotation (θ)"
              valueDisplay={`${angleDeg}°`}
              min={-180}
              max={180}
              step={5}
              value={angleDeg}
              onChange={(v) => { setAngleDeg(Math.round(v)); setActiveStep(3); }}
              ariaLabel="Rotation angle"
            />

            <div className="art2-two-sliders">
              <ArtSlider
                label="Translate X (tₓ)"
                valueDisplay={formatCoord(tx, 2)}
                min={-3.5}
                max={3.5}
                step={0.25}
                value={tx}
                onChange={(v) => { setTx(v); setActiveStep(3); }}
                ariaLabel="Translate X"
              />
              <ArtSlider
                label="Translate Y (tᵧ)"
                valueDisplay={formatCoord(ty, 2)}
                min={-3.5}
                max={3.5}
                step={0.25}
                value={ty}
                onChange={(v) => { setTy(v); setActiveStep(3); }}
                ariaLabel="Translate Y"
              />
            </div>

            <div className="art-toggle-row">
              {[
                { id: 'none', label: 'No Reflection' },
                { id: 'x', label: 'Reflect X' },
                { id: 'y', label: 'Reflect Y' },
                { id: 'diag', label: 'Reflect y = x' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`art-mini-toggle ${reflection === opt.id ? 'active' : ''}`}
                  onClick={() => {
                    setReflection(opt.id);
                    setActiveStep(3);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="art-matrix-formula-box">
              <MathView
                math={format2x2MatrixLatex(transformResult.totalLinear, 'R(\\theta) H M S')}
                displayMode={true}
              />
            </div>

            <div className="art-action-row">
              <button type="button" className="art-btn primary" onClick={handleSaveForFractal}>
                <Plus size={14} />
                <span>Use Custom Shape in Module 9 Fractal Builder</span>
                <ArrowRight size={14} />
              </button>
              {savedNotice && <span className="badge-tag-mini">Saved!</span>}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
