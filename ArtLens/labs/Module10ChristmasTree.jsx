import React, { useMemo, useRef, useState } from 'react';
import { MathView } from '../../shared/ui/MathView.jsx';
import { useLearnerLevel } from '../../shared/hooks/useLearnerLevel.js';
import { formatCoord } from '../math/shapes.js';
import {
  TREE_SHAPE_TYPES,
  DEFAULT_TRUNK_MATRIX,
  DEFAULT_TRUNK_PARAMS,
  buildTrunkMatrix,
  buildChristmasTree,
  matrixToPointPairs
} from '../math/christmasTree.js';
import ArtSlider from '../components/ArtSlider.jsx';
import ArtCoordinateGrid from '../components/ArtCoordinateGrid.jsx';
import { stabilizeSquareGridViewport } from '../utils/gridViewport.js';

const SVG_SIZE = 500;
const PAD = 42;
const PLOT = SVG_SIZE - PAD * 2;
const SQRT3 = Math.sqrt(3);

const STEPS = [
  {
    id: 1,
    pill: '1 · Single Circle Matrix A',
    title: 'Step 1 — Represent a Single Shape as a Coordinate Matrix A',
    desc: 'Sample θ ∈ [0, 2π] on a circle of radius r to form the 2 × n coordinate matrix A (default r = 1). Switch between Circle, Hexagon, Triangle, Square, and Diamond using the exact same matrix representation.'
  },
  {
    id: 2,
    pill: '2 · Tree Translation',
    title: 'Step 2 — Construct the Tree Canopy via Matrix Translation Aᵢ = A + Tᵢ',
    desc: 'Arrange closely packed rows with horizontal separation 2r and vertical separation √3 r. Translate A to each centre Cᵢ(tₓ, tᵧ) and vary radius, rows, spacing, shape, and rotation angle α.'
  },
  {
    id: 3,
    pill: '3 · Trunk Matrix B',
    title: 'Step 3 — Construct the Tree Trunk with Trapezium Matrix B',
    desc: 'Model the tapered trunk as a closed 5-column matrix B ∈ ℝ²ˣ⁵. Adjust the geometric trunk sliders or edit any entry directly in the 2 × 5 matrix table.'
  },
  {
    id: 4,
    pill: '4 · Combined Matrix M',
    title: 'Step 4 — Concatenate All Shape & Trunk Matrices into M = [A₁ … Aₖ B]',
    desc: 'Horizontally concatenate every translated canopy matrix A₁…Aₖ and trunk matrix B into one unified 2 × N matrix M representing the entire Christmas tree.'
  }
];

function cloneMatrix2D(mat) {
  return [mat[0].slice(), mat[1].slice()];
}

function buildPolygonPointsStr(pairs, toSvgX, toSvgY) {
  return pairs.map(([x, y]) => `${toSvgX(x).toFixed(2)},${toSvgY(y).toFixed(2)}`).join(' ');
}

function formatMatrixLatex(mat, label, maxCols = 6) {
  if (!mat || !mat[0] || !mat[0].length) return `${label} = [\\,]`;
  const n = mat[0].length;
  const showAll = n <= maxCols;
  const headCount = showAll ? n : 4;
  const xs = mat[0].slice(0, headCount).map((v) => formatCoord(v, 2));
  const ys = mat[1].slice(0, headCount).map((v) => formatCoord(v, 2));
  if (!showAll) {
    xs.push('\\dots', formatCoord(mat[0][n - 1], 2));
    ys.push('\\dots', formatCoord(mat[1][n - 1], 2));
  }
  return `${label} = \\begin{bmatrix} ${xs.join(' & ')} \\\\ ${ys.join(' & ')} \\end{bmatrix} \\in \\mathbb{R}^{2 \\times ${n}}`;
}

export default function Module10ChristmasTree({ level: propLevel }) {
  const ctxLevel = useLearnerLevel();
  const level = propLevel || ctxLevel?.level || 'basic';

  const [step, setStep] = useState(1);
  const [shapeType, setShapeType] = useState('circle');
  const [radius, setRadius] = useState(1.0);
  const [circleSamples, setCircleSamples] = useState(32);
  const [rows, setRows] = useState(4);
  const [hSepRel, setHSepRel] = useState(2.0);
  const [vSepRel, setVSepRel] = useState(Number(SQRT3.toFixed(3)));
  const [rotationDeg, setRotationDeg] = useState(0);
  const [rotateWholeTree, setRotateWholeTree] = useState(false);

  const [trunkParams, setTrunkParams] = useState(DEFAULT_TRUNK_PARAMS);
  const [trunkMatrix, setTrunkMatrix] = useState(() => cloneMatrix2D(DEFAULT_TRUNK_MATRIX));

  const [showGrid, setShowGrid] = useState(true);
  const [showCentres, setShowCentres] = useState(true);
  const [fillShapes, setFillShapes] = useState(true);
  const [selectedCanopyIdx, setSelectedCanopyIdx] = useState(0);
  const [selectedBlockIdx, setSelectedBlockIdx] = useState(0);

  const prevViewportRef = useRef(null);

  const treeData = useMemo(
    () =>
      buildChristmasTree({
        shapeType,
        radius,
        rows,
        hSepRel,
        vSepRel,
        rotationDeg,
        rotateWholeTree,
        circleSamples,
        trunkMatrix
      }),
    [shapeType, radius, rows, hSepRel, vSepRel, rotationDeg, rotateWholeTree, circleSamples, trunkMatrix]
  );

  // Clamp selection indices when row count changes
  const safeCanopyIdx = Math.min(selectedCanopyIdx, Math.max(0, treeData.canopyItems.length - 1));
  const safeBlockIdx = Math.min(selectedBlockIdx, Math.max(0, treeData.blockSlices.length - 1));

  // Bounds focus on single base shape A in Step 1, or full canopy / tree in Steps 2-4
  const activeBounds = useMemo(() => {
    if (step === 1) {
      const xs = treeData.baseMatrix[0];
      const ys = treeData.baseMatrix[1];
      return {
        minX: Math.min(...xs),
        maxX: Math.max(...xs),
        minY: Math.min(...ys),
        maxY: Math.max(...ys)
      };
    }
    if (step === 2) {
      const xs = treeData.canopyItems.flatMap((c) => c.matrix[0]);
      const ys = treeData.canopyItems.flatMap((c) => c.matrix[1]);
      return {
        minX: xs.length ? Math.min(...xs) : -4,
        maxX: xs.length ? Math.max(...xs) : 4,
        minY: ys.length ? Math.min(...ys) : -1,
        maxY: ys.length ? Math.max(...ys) : 6
      };
    }
    return treeData.bounds;
  }, [step, treeData]);

  const viewport = useMemo(() => {
    const next = stabilizeSquareGridViewport(prevViewportRef.current, activeBounds, {
      minSpan: step === 1 ? 3.2 : 8.5,
      marginRatio: 0.14,
      centerOrigin: step === 1,
      resetKey: `${step}-${rows}`
    });
    prevViewportRef.current = next;
    return next;
  }, [activeBounds, step, rows]);

  const toSvgX = (x) => PAD + ((x - viewport.minX) / viewport.span) * PLOT;
  const toSvgY = (y) => PAD + ((viewport.maxY - y) / viewport.span) * PLOT;

  const basePairs = useMemo(() => matrixToPointPairs(treeData.baseMatrix), [treeData.baseMatrix]);
  const trunkPairs = useMemo(() => matrixToPointPairs(treeData.trunkMatrix), [treeData.trunkMatrix]);

  const selectedCanopy = treeData.canopyItems[safeCanopyIdx] || treeData.canopyItems[0];
  const currentStepMeta = STEPS[step - 1];

  const handleTrunkSliderChange = (field, val) => {
    const nextParams = { ...trunkParams, [field]: val };
    setTrunkParams(nextParams);
    setTrunkMatrix(buildTrunkMatrix(nextParams));
  };

  const handleTrunkCellChange = (rowIdx, colIdx, rawValue) => {
    const parsed = parseFloat(rawValue);
    if (!Number.isFinite(parsed)) return;
    setTrunkMatrix((prev) => {
      const next = cloneMatrix2D(prev);
      next[rowIdx][colIdx] = parsed;
      return next;
    });
  };

  const handleResetTrunk = () => {
    setTrunkParams(DEFAULT_TRUNK_PARAMS);
    setTrunkMatrix(cloneMatrix2D(DEFAULT_TRUNK_MATRIX));
  };

  const handleSnapTrunkToRadius = () => {
    const nextParams = {
      topHalfW: Number((0.6 * radius).toFixed(2)),
      bottomHalfW: Number((0.8 * radius).toFixed(2)),
      topY: Number((-0.9 * radius).toFixed(2)),
      bottomY: Number((-2.2 * radius).toFixed(2))
    };
    setTrunkParams(nextParams);
    setTrunkMatrix(buildTrunkMatrix(nextParams));
  };

  const handleResetAll = () => {
    setStep(1);
    setShapeType('circle');
    setRadius(1.0);
    setCircleSamples(32);
    setRows(4);
    setHSepRel(2.0);
    setVSepRel(Number(SQRT3.toFixed(3)));
    setRotationDeg(0);
    setRotateWholeTree(false);
    handleResetTrunk();
    setSelectedCanopyIdx(0);
    setSelectedBlockIdx(0);
  };

  const step1MatrixLatex = useMemo(
    () => formatMatrixLatex(treeData.baseMatrix, 'A', 6),
    [treeData.baseMatrix]
  );

  const step2TranslationLatex = useMemo(() => {
    if (!selectedCanopy) return '';
    return `A_{${selectedCanopy.index}} = A + T_{${selectedCanopy.index}}, \\quad t_x = ${formatCoord(selectedCanopy.tx, 3)}, \\; t_y = ${formatCoord(selectedCanopy.ty, 3)}`;
  }, [selectedCanopy]);

  const step3TrunkLatex = useMemo(
    () => formatMatrixLatex(treeData.trunkMatrix, 'B', 5),
    [treeData.trunkMatrix]
  );

  const step4ConcatLatex = useMemo(() => {
    const k = treeData.canopyItems.length;
    const prefix = k <= 4 ? Array.from({ length: k }, (_, i) => `A_{${i + 1}}`).join(' \\; ') : `A_1 \\; A_2 \\; A_3 \\; \\dots \\; A_{${k}}`;
    return `M = \\begin{bmatrix} ${prefix} & B \\end{bmatrix} \\in \\mathbb{R}^{2 \\times ${treeData.totalColumns}}`;
  }, [treeData.canopyItems.length, treeData.totalColumns]);

  const selectedBlockSlice = treeData.blockSlices[safeBlockIdx];
  const isSelectedBlockTrunk = safeBlockIdx === treeData.canopyItems.length;
  const selectedBlockMatrix = useMemo(() => {
    if (isSelectedBlockTrunk) return treeData.trunkMatrix;
    return treeData.canopyItems[safeBlockIdx]?.matrix || treeData.baseMatrix;
  }, [isSelectedBlockTrunk, safeBlockIdx, treeData]);

  // Axis coordinate positions in SVG space
  const zeroX = toSvgX(0);
  const zeroY = toSvgY(0);
  const showXAxis = viewport.minY <= 0 && viewport.maxY >= 0;
  const showYAxis = viewport.minX <= 0 && viewport.maxX >= 0;

  // Compute sample columns to preview for Step 4 M table
  const fullPreviewCols = useMemo(() => {
    const n = treeData.totalColumns;
    if (n <= 12) return Array.from({ length: n }, (_, i) => i);
    return [0, 1, 2, 3, -1, n - 5, n - 4, n - 3, n - 2, n - 1];
  }, [treeData.totalColumns]);

  return (
    <div className="art-lab-root">
      {/* Header */}
      <div className="art-header-box">
        <div className="art-header-top">
          <div>
            <span className="art-badge">Art 10 · Linear Algebra Tree Construction</span>
            <h1 className="art-header-title">Creating a Christmas Tree Using Linear Algebra</h1>
            <p className="art-header-desc">
              Build a complete geometric Christmas tree purely with 2D coordinate matrices: start with a single
              matrix <code>A</code>, translate copies onto a triangular lattice <code>Aᵢ = A + Tᵢ</code>, craft a
              tapered trunk matrix <code>B</code>, and concatenate everything into <code>M = [A₁ … Aₖ B]</code>.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="art-btn" onClick={handleResetAll}>
              Reset All Defaults
            </button>
          </div>
        </div>

        {/* 4-Step Navigator Pills */}
        <div className="art2-step-nav-controls" style={{ marginTop: '14px' }}>
          <div className="art-shape-tabs" role="tablist" aria-label="Christmas Tree Linear Algebra Steps">
            {STEPS.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={step === s.id}
                className={`art-shape-pill ${step === s.id ? 'active' : ''}`}
                onClick={() => setStep(s.id)}
              >
                {s.pill}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="art-btn"
              disabled={step === 1}
              onClick={() => setStep((prev) => Math.max(1, prev - 1))}
            >
              ← Prev Step
            </button>
            <button
              type="button"
              className="art-btn primary"
              disabled={step === 4}
              onClick={() => setStep((prev) => Math.min(4, prev + 1))}
            >
              Next Step →
            </button>
          </div>
        </div>

        {/* Step Banner */}
        <div className="art2-step-banner">
          <div className="art2-step-title">{currentStepMeta.title}</div>
          <p className="art-header-desc" style={{ margin: '4px 0 0' }}>
            {currentStepMeta.desc}
          </p>
          {level === 'advanced' && (
            <div style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--art-text-muted)' }}>
              <strong>Formal Summary:</strong> Total vertices ={' '}
              <code>
                {treeData.canopyItems.length} × {treeData.baseMatrix[0].length} + 5 = {treeData.totalColumns}
              </code>{' '}
              columns in <code>M ∈ ℝ²ˣⁿ</code> · Packing ratio{' '}
              <code>
                Δx = {formatCoord(hSepRel, 2)}r, Δy = {formatCoord(vSepRel, 3)}r
              </code>
              .
            </div>
          )}
        </div>
      </div>

      {/* Main Workbench Grid: Plot + Controls/Matrices */}
      <div className="art-workbench-grid">
        {/* Left: Interactive Coordinate Grid Plot */}
        <div className="art-card">
          <div className="art-card-header">
            <h2 className="art-card-title">
              {step === 1 && `Base Shape A (${shapeType}, r = ${formatCoord(radius, 2)})`}
              {step === 2 && `Translated Canopy (${rows} rows, ${treeData.canopyItems.length} shapes)`}
              {step === 3 && 'Tree Canopy + Editable Trunk Matrix B'}
              {step === 4 && `Concatenated Tree M (2 × ${treeData.totalColumns})`}
            </h2>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`art-btn ${showGrid ? 'primary' : ''}`}
                style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                onClick={() => setShowGrid((g) => !g)}
              >
                Grid
              </button>
              <button
                type="button"
                className={`art-btn ${fillShapes ? 'primary' : ''}`}
                style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                onClick={() => setFillShapes((f) => !f)}
              >
                Fill
              </button>
              {step >= 2 && (
                <button
                  type="button"
                  className={`art-btn ${showCentres ? 'primary' : ''}`}
                  style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  onClick={() => setShowCentres((c) => !c)}
                >
                  Centres Cᵢ
                </button>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="art-board-svg"
              style={{ width: '100%', maxWidth: '500px', height: 'auto' }}
              role="img"
              aria-label="Christmas Tree Linear Algebra Coordinate Plot"
            >
              <ArtCoordinateGrid svgSize={SVG_SIZE} pad={PAD} viewport={viewport} showGrid={showGrid}>
                {/* Axes */}
                {showXAxis && (
                  <line
                    x1={PAD}
                    y1={zeroY}
                    x2={SVG_SIZE - PAD}
                    y2={zeroY}
                    stroke="rgba(148, 163, 184, 0.45)"
                    strokeWidth={1.25}
                  />
                )}
                {showYAxis && (
                  <line
                    x1={zeroX}
                    y1={PAD}
                    x2={zeroX}
                    y2={SVG_SIZE - PAD}
                    stroke="rgba(148, 163, 184, 0.45)"
                    strokeWidth={1.25}
                  />
                )}

                {/* Step 1: Single shape A centered at origin */}
                {step === 1 && (
                  <g>
                    <polygon
                      points={buildPolygonPointsStr(basePairs, toSvgX, toSvgY)}
                      fill={fillShapes ? 'rgba(69, 208, 158, 0.28)' : 'none'}
                      stroke="var(--art-shape-green, #45D09E)"
                      strokeWidth={2.5}
                    />
                    {/* Radius vector from (0,0) to p1 */}
                    {basePairs.length > 0 && (
                      <>
                        <line
                          x1={toSvgX(0)}
                          y1={toSvgY(0)}
                          x2={toSvgX(basePairs[0][0])}
                          y2={toSvgY(basePairs[0][1])}
                          stroke="#F59E0B"
                          strokeWidth={2}
                          strokeDasharray="4 3"
                        />
                        <circle cx={toSvgX(0)} cy={toSvgY(0)} r={4.5} fill="#F59E0B" />
                        <text
                          x={toSvgX(0) + 8}
                          y={toSvgY(0) - 6}
                          fontSize="11"
                          fontWeight="600"
                          fill="#F59E0B"
                        >
                          O(0, 0)
                        </text>
                        <circle cx={toSvgX(basePairs[0][0])} cy={toSvgY(basePairs[0][1])} r={4.5} fill="#38BDF8" />
                        <text
                          x={toSvgX(basePairs[0][0]) + 7}
                          y={toSvgY(basePairs[0][1]) - 6}
                          fontSize="11"
                          fontWeight="600"
                          fill="#38BDF8"
                        >
                          p₁({formatCoord(basePairs[0][0], 2)}, {formatCoord(basePairs[0][1], 2)})
                        </text>
                      </>
                    )}
                  </g>
                )}

                {/* Steps 2, 3, 4: Trunk B (shown in Steps 3 & 4) */}
                {step >= 3 && (
                  <g
                    style={{ cursor: step === 4 ? 'pointer' : 'default' }}
                    onClick={() => {
                      if (step === 4) setSelectedBlockIdx(treeData.canopyItems.length);
                    }}
                  >
                    <polygon
                      points={buildPolygonPointsStr(trunkPairs, toSvgX, toSvgY)}
                      fill={
                        step === 4 && isSelectedBlockTrunk
                          ? 'rgba(245, 158, 11, 0.45)'
                          : fillShapes
                            ? 'rgba(200, 138, 85, 0.48)'
                            : 'none'
                      }
                      stroke={
                        step === 3 || (step === 4 && isSelectedBlockTrunk)
                          ? '#F59E0B'
                          : 'var(--art-trunk-color, #C88A55)'
                      }
                      strokeWidth={step === 3 || (step === 4 && isSelectedBlockTrunk) ? 3 : 2}
                    />
                    {/* Trunk vertices labeled in Step 3 */}
                    {step === 3 &&
                      trunkPairs.slice(0, 4).map(([vx, vy], idx) => (
                        <g key={`tv-${idx}`}>
                          <circle cx={toSvgX(vx)} cy={toSvgY(vy)} r={4} fill="#F59E0B" />
                          <text
                            x={toSvgX(vx) + (vx >= 0 ? 7 : -38)}
                            y={toSvgY(vy) + (idx < 2 ? -6 : 14)}
                            fontSize="10"
                            fontWeight="600"
                            fill="#FBBF24"
                          >
                            v{idx + 1}({formatCoord(vx, 2)},{formatCoord(vy, 2)})
                          </text>
                        </g>
                      ))}
                  </g>
                )}

                {/* Steps 2, 3, 4: Canopy shapes A1..AK */}
                {step >= 2 &&
                  treeData.canopyItems.map((item, idx) => {
                    const pairs = matrixToPointPairs(item.matrix);
                    const isHighlighted =
                      (step === 2 && idx === safeCanopyIdx) ||
                      (step === 4 && !isSelectedBlockTrunk && idx === safeBlockIdx);

                    return (
                      <g
                        key={item.label}
                        style={{ cursor: step === 2 || step === 4 ? 'pointer' : 'default' }}
                        onClick={() => {
                          if (step === 2) setSelectedCanopyIdx(idx);
                          if (step === 4) setSelectedBlockIdx(idx);
                        }}
                      >
                        <polygon
                          points={buildPolygonPointsStr(pairs, toSvgX, toSvgY)}
                          fill={
                            isHighlighted
                              ? 'rgba(56, 189, 248, 0.36)'
                              : fillShapes
                                ? 'rgba(69, 208, 158, 0.28)'
                                : 'none'
                          }
                          stroke={isHighlighted ? '#38BDF8' : 'var(--art-shape-green, #45D09E)'}
                          strokeWidth={isHighlighted ? 2.8 : 1.9}
                        />
                        {showCentres && (
                          <>
                            <circle
                              cx={toSvgX(item.tx)}
                              cy={toSvgY(item.ty)}
                              r={isHighlighted ? 4 : 2.8}
                              fill={isHighlighted ? '#38BDF8' : '#E2E8F0'}
                            />
                            <text
                              x={toSvgX(item.tx)}
                              y={toSvgY(item.ty) - 6}
                              textAnchor="middle"
                              fontSize="10"
                              fontWeight="600"
                              fill={isHighlighted ? '#38BDF8' : 'rgba(226, 232, 240, 0.9)'}
                            >
                              {item.label}
                            </text>
                          </>
                        )}
                      </g>
                    );
                  })}
              </ArtCoordinateGrid>
            </svg>
          </div>

          {/* Caption / Hint below plot */}
          <div
            style={{
              marginTop: '10px',
              fontSize: '0.8rem',
              color: 'var(--art-text-muted)',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px'
            }}
          >
            <span>
              {step === 1 && `Points n = ${treeData.baseMatrix[0].length} · Radius r = ${formatCoord(radius, 2)}`}
              {step === 2 && 'Click any canopy shape to inspect its translation equation Aᵢ = A + Tᵢ.'}
              {step === 3 && 'Drag sliders or edit B cells below to reshape the trapezium trunk.'}
              {step === 4 && 'Click any shape on the plot or block chip to highlight its columns inside M.'}
            </span>
            <span>Grid step: {viewport.step}</span>
          </div>
        </div>

        {/* Right: Controls & Mathematical Matrix Inspector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Geometry & Arrangement Controls Card (Always accessible for Shape/Radius, extended per step) */}
          <div className="art-card">
            <div className="art-card-header">
              <h2 className="art-card-title">
                {step === 3 ? 'Step 3 · Trunk Parameters & Quick Shape' : 'Geometry & Tree Controls'}
              </h2>
              {step === 2 && (
                <button
                  type="button"
                  className="art-btn"
                  style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  onClick={() => {
                    setHSepRel(2.0);
                    setVSepRel(Number(SQRT3.toFixed(3)));
                    setRotationDeg(0);
                  }}
                >
                  Close-Pack (2r, √3r)
                </button>
              )}
            </div>

            {/* Shape selector pills: Circle, Hexagon, Triangle, Square, Diamond */}
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: '6px', color: 'var(--art-text-muted)' }}>
                Base Shape Type (Same Matrix Methodology)
              </div>
              <div className="art-shape-tabs">
                {TREE_SHAPE_TYPES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className={`art-shape-pill ${shapeType === st.id ? 'active' : ''}`}
                    onClick={() => setShapeType(st.id)}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Shared Radius & Rotation sliders */}
            <ArtSlider
              label="Radius (r)"
              valueDisplay={formatCoord(radius, 2)}
              value={radius}
              min={0.4}
              max={1.8}
              step={0.05}
              onChange={(v) => setRadius(v)}
              ariaLabel="Shape Radius r"
            />

            {shapeType === 'circle' && (step === 1 || step === 4) && (
              <ArtSlider
                label="Circle Samples (n)"
                valueDisplay={`${circleSamples} pts`}
                value={circleSamples}
                min={8}
                max={48}
                step={4}
                onChange={(v) => setCircleSamples(v)}
                ariaLabel="Circle Sample Count n"
              />
            )}

            {step !== 3 && (
              <ArtSlider
                label="Rotation Angle (α)"
                valueDisplay={`${rotationDeg}°`}
                value={rotationDeg}
                min={-180}
                max={180}
                step={5}
                onChange={(v) => setRotationDeg(v)}
                ariaLabel="Rotation Angle alpha"
              />
            )}

            {/* Step 2 Tree Translation Sliders */}
            {step >= 2 && step !== 3 && (
              <>
                <ArtSlider
                  label="Number of Rows"
                  valueDisplay={`${rows} rows (${(rows * (rows + 1)) / 2} shapes)`}
                  value={rows}
                  min={1}
                  max={6}
                  step={1}
                  onChange={(v) => setRows(v)}
                  ariaLabel="Number of Canopy Rows"
                />
                <ArtSlider
                  label="Relative Horizontal Separation (Δx / r)"
                  valueDisplay={`${formatCoord(hSepRel, 2)}r (= ${formatCoord(hSepRel * radius, 2)})`}
                  value={hSepRel}
                  min={1.0}
                  max={3.5}
                  step={0.05}
                  onChange={(v) => setHSepRel(v)}
                  ariaLabel="Relative Horizontal Separation"
                />
                <ArtSlider
                  label="Relative Vertical Separation (Δy / r)"
                  valueDisplay={`${formatCoord(vSepRel, 3)}r (= ${formatCoord(vSepRel * radius, 2)})`}
                  value={vSepRel}
                  min={0.8}
                  max={3.0}
                  step={0.02}
                  onChange={(v) => setVSepRel(v)}
                  ariaLabel="Relative Vertical Separation"
                />
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--art-text-muted)', fontWeight: 600 }}>
                    Rotation Scope:
                  </span>
                  <button
                    type="button"
                    className={`art-shape-pill ${!rotateWholeTree ? 'active' : ''}`}
                    onClick={() => setRotateWholeTree(false)}
                  >
                    Rotate Base Shape A
                  </button>
                  <button
                    type="button"
                    className={`art-shape-pill ${rotateWholeTree ? 'active' : ''}`}
                    onClick={() => setRotateWholeTree(true)}
                  >
                    Rotate Whole Tree
                  </button>
                </div>
              </>
            )}

            {/* Step 3 Trunk Sliders */}
            {step === 3 && (
              <>
                <ArtSlider
                  label="Top Half-Width"
                  valueDisplay={formatCoord(trunkParams.topHalfW, 2)}
                  value={trunkParams.topHalfW}
                  min={0.2}
                  max={1.6}
                  step={0.05}
                  onChange={(v) => handleTrunkSliderChange('topHalfW', v)}
                  ariaLabel="Trunk Top Half Width"
                />
                <ArtSlider
                  label="Bottom Half-Width"
                  valueDisplay={formatCoord(trunkParams.bottomHalfW, 2)}
                  value={trunkParams.bottomHalfW}
                  min={0.2}
                  max={2.0}
                  step={0.05}
                  onChange={(v) => handleTrunkSliderChange('bottomHalfW', v)}
                  ariaLabel="Trunk Bottom Half Width"
                />
                <ArtSlider
                  label="Trunk Top y"
                  valueDisplay={formatCoord(trunkParams.topY, 2)}
                  value={trunkParams.topY}
                  min={-2.0}
                  max={1.0}
                  step={0.05}
                  onChange={(v) => handleTrunkSliderChange('topY', v)}
                  ariaLabel="Trunk Top Y"
                />
                <ArtSlider
                  label="Trunk Bottom y"
                  valueDisplay={formatCoord(trunkParams.bottomY, 2)}
                  value={trunkParams.bottomY}
                  min={-3.5}
                  max={-0.5}
                  step={0.05}
                  onChange={(v) => handleTrunkSliderChange('bottomY', v)}
                  ariaLabel="Trunk Bottom Y"
                />
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                  <button type="button" className="art-btn primary" onClick={handleResetTrunk}>
                    Reset Default PDF Matrix B
                  </button>
                  <button type="button" className="art-btn" onClick={handleSnapTrunkToRadius}>
                    Scale Trunk to Radius r
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Step-Specific Mathematical Matrix Inspector Card */}
          <div className="art-card">
            <div className="art-card-header">
              <h2 className="art-card-title">
                {step === 1 && 'Coordinate Matrix A'}
                {step === 2 && 'Translation Equations & Centres Table'}
                {step === 3 && 'Direct 2 × 5 Trunk Matrix Editor (B)'}
                {step === 4 && 'Concatenated Matrix M & Block Inspector'}
              </h2>
            </div>

            {/* STEP 1 MATH */}
            {step === 1 && (
              <>
                <div className="art-matrix-formula-box">
                  <MathView
                    math={`x = r\\cos\\theta,\\quad y = r\\sin\\theta,\\quad \\theta \\in [0, 2\\pi]`}
                    displayMode={true}
                  />
                  <MathView math={step1MatrixLatex} displayMode={true} />
                </div>
                <div className="art-matrix-table-wrap" style={{ marginTop: '10px', maxHeight: '190px' }}>
                  <table className="art-matrix-table">
                    <thead>
                      <tr>
                        <th>Coord</th>
                        {treeData.baseMatrix[0].slice(0, 8).map((_, i) => (
                          <th key={`h-${i}`}>p{i + 1}</th>
                        ))}
                        {treeData.baseMatrix[0].length > 8 && <th>… p{treeData.baseMatrix[0].length}</th>}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <th>x</th>
                        {treeData.baseMatrix[0].slice(0, 8).map((v, i) => (
                          <td key={`x-${i}`}>{formatCoord(v, 3)}</td>
                        ))}
                        {treeData.baseMatrix[0].length > 8 && (
                          <td>{formatCoord(treeData.baseMatrix[0][treeData.baseMatrix[0].length - 1], 3)}</td>
                        )}
                      </tr>
                      <tr>
                        <th>y</th>
                        {treeData.baseMatrix[1].slice(0, 8).map((v, i) => (
                          <td key={`y-${i}`}>{formatCoord(v, 3)}</td>
                        ))}
                        {treeData.baseMatrix[1].length > 8 && (
                          <td>{formatCoord(treeData.baseMatrix[1][treeData.baseMatrix[1].length - 1], 3)}</td>
                        )}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* STEP 2 MATH & CENTRES TABLE */}
            {step === 2 && (
              <>
                <div className="art-matrix-formula-box">
                  <MathView math={step2TranslationLatex} displayMode={true} />
                  <MathView
                    math={formatMatrixLatex(selectedCanopy?.matrix, `A_{${selectedCanopy?.index || 1}}`, 5)}
                    displayMode={true}
                  />
                </div>
                <div className="art-shape-tabs" style={{ marginTop: '10px', flexWrap: 'wrap' }}>
                  {treeData.canopyItems.map((c, idx) => (
                    <button
                      key={c.label}
                      type="button"
                      className={`art-shape-pill ${idx === safeCanopyIdx ? 'active' : ''}`}
                      onClick={() => setSelectedCanopyIdx(idx)}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                <div className="art-matrix-table-wrap" style={{ marginTop: '10px', maxHeight: '200px', overflowY: 'auto' }}>
                  <table className="art-matrix-table">
                    <thead>
                      <tr>
                        <th>Row</th>
                        <th>Centre</th>
                        <th>tₓ</th>
                        <th>tᵧ</th>
                        <th>Exact Formula Check</th>
                      </tr>
                    </thead>
                    <tbody>
                      {treeData.canopyItems.map((c, idx) => (
                        <tr
                          key={c.label}
                          onClick={() => setSelectedCanopyIdx(idx)}
                          style={{
                            cursor: 'pointer',
                            background: idx === safeCanopyIdx ? 'rgba(56, 189, 248, 0.12)' : undefined
                          }}
                        >
                          <td className={idx === safeCanopyIdx ? 'selected-col' : ''}>{c.row}</td>
                          <td className={idx === safeCanopyIdx ? 'selected-col' : ''}>{c.label}</td>
                          <td>{formatCoord(c.tx, 3)}</td>
                          <td>{formatCoord(c.ty, 3)}</td>
                          <td style={{ fontSize: '0.72rem' }}>
                            ({formatCoord(c.tx, 2)}, {formatCoord(rows - c.row, 0)}·{formatCoord(vSepRel * radius, 2)})
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* STEP 3 TRUNK MATRIX EDITOR */}
            {step === 3 && (
              <>
                <div className="art-matrix-formula-box">
                  <MathView math={step3TrunkLatex} displayMode={true} />
                </div>
                <div className="art-matrix-table-wrap" style={{ marginTop: '10px' }}>
                  <table className="art-matrix-table">
                    <thead>
                      <tr>
                        <th>Row</th>
                        <th>Col 1 (Top-L)</th>
                        <th>Col 2 (Top-R)</th>
                        <th>Col 3 (Bot-R)</th>
                        <th>Col 4 (Bot-L)</th>
                        <th>Col 5 (Close)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[0, 1].map((rowIdx) => (
                        <tr key={`tr-${rowIdx}`}>
                          <th>{rowIdx === 0 ? 'x' : 'y'}</th>
                          {treeData.trunkMatrix[rowIdx].map((val, colIdx) => (
                            <td key={`tc-${rowIdx}-${colIdx}`}>
                              <input
                                type="number"
                                step="0.1"
                                value={val}
                                aria-label={`Trunk matrix B row ${rowIdx + 1} column ${colIdx + 1}`}
                                onChange={(e) => handleTrunkCellChange(rowIdx, colIdx, e.target.value)}
                                style={{
                                  width: '62px',
                                  padding: '4px 6px',
                                  borderRadius: '6px',
                                  border: '1px solid var(--art-border)',
                                  background: 'var(--art-surface-board)',
                                  color: 'var(--art-text-main)',
                                  fontFamily: 'monospace',
                                  fontSize: '0.8rem',
                                  textAlign: 'center'
                                }}
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* STEP 4 CONCATENATION INSPECTOR */}
            {step === 4 && (
              <>
                <div className="art-matrix-formula-box">
                  <MathView math={step4ConcatLatex} displayMode={true} />
                </div>
                <div style={{ marginTop: '10px', fontSize: '0.78rem', fontWeight: 600, color: 'var(--art-text-muted)' }}>
                  Click a Block inside M:
                </div>
                <div className="art-shape-tabs" style={{ marginTop: '6px', flexWrap: 'wrap' }}>
                  {treeData.blockSlices.map((slice, idx) => {
                    const isTrunk = idx === treeData.canopyItems.length;
                    const label = isTrunk ? 'B' : `A${idx + 1}`;
                    return (
                      <button
                        key={`blk-${label}`}
                        type="button"
                        className={`art-shape-pill ${idx === safeBlockIdx ? 'active' : ''}`}
                        onClick={() => setSelectedBlockIdx(idx)}
                      >
                        {label} [{slice.startCol + 1}..{slice.endCol + 1}]
                      </button>
                    );
                  })}
                </div>

                {selectedBlockSlice && (
                  <div style={{ marginTop: '10px' }}>
                    <div style={{ fontSize: '0.78rem', marginBottom: '6px', color: 'var(--art-text-muted)' }}>
                      Selected Submatrix{' '}
                      <strong>{isSelectedBlockTrunk ? 'B (Trunk)' : `A${safeBlockIdx + 1} (Canopy)`}</strong> — spans
                      columns <code>{selectedBlockSlice.startCol + 1}</code> to{' '}
                      <code>{selectedBlockSlice.endCol + 1}</code> ({selectedBlockSlice.cols} cols):
                    </div>
                    <div className="art-matrix-table-wrap">
                      <table className="art-matrix-table">
                        <thead>
                          <tr>
                            <th>Row</th>
                            {selectedBlockMatrix[0].slice(0, 6).map((_, i) => (
                              <th key={`sh-${i}`} className="selected-col">
                                c{selectedBlockSlice.startCol + i + 1}
                              </th>
                            ))}
                            {selectedBlockMatrix[0].length > 6 && (
                              <th className="selected-col">… c{selectedBlockSlice.endCol + 1}</th>
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {[0, 1].map((rIdx) => (
                            <tr key={`sr-${rIdx}`}>
                              <th>{rIdx === 0 ? 'x' : 'y'}</th>
                              {selectedBlockMatrix[rIdx].slice(0, 6).map((v, i) => (
                                <td key={`sv-${rIdx}-${i}`} className="selected-col">
                                  {formatCoord(v, 2)}
                                </td>
                              ))}
                              {selectedBlockMatrix[rIdx].length > 6 && (
                                <td className="selected-col">
                                  {formatCoord(selectedBlockMatrix[rIdx][selectedBlockMatrix[rIdx].length - 1], 2)}
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <div style={{ marginTop: '12px', fontSize: '0.78rem', fontWeight: 600, color: 'var(--art-text-muted)' }}>
                  Unified Concatenated Matrix M Preview (2 × {treeData.totalColumns}):
                </div>
                <div className="art-matrix-table-wrap" style={{ marginTop: '4px' }}>
                  <table className="art-matrix-table">
                    <thead>
                      <tr>
                        <th>M</th>
                        {fullPreviewCols.map((col, i) =>
                          col === -1 ? <th key={`gap-${i}`}>…</th> : <th key={`mc-${col}`}>c{col + 1}</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {[0, 1].map((rIdx) => (
                        <tr key={`mr-${rIdx}`}>
                          <th>{rIdx === 0 ? 'x' : 'y'}</th>
                          {fullPreviewCols.map((col, i) =>
                            col === -1 ? (
                              <td key={`mg-${rIdx}-${i}`}>…</td>
                            ) : (
                              <td key={`mv-${rIdx}-${col}`}>{formatCoord(treeData.fullMatrix[rIdx][col], 2)}</td>
                            )
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
