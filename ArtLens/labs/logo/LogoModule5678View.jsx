import React, { useMemo, useRef, useState } from 'react';
import { MathView } from '../../../shared/ui/MathView.jsx';
import { formatCoord } from '../../math/shapes.js';
import ArtSlider from '../../components/ArtSlider.jsx';
import { stabilizeSquareGridViewport } from '../../utils/gridViewport.js';
import { ALL_LETTERS, getMatrixBounds } from '../../math/logoLens.js';
import {
  ALL_DIGITS,
  SYMBOL_SHAPES,
  buildSymbolShapeMatrix,
  buildSymbolSeriesLogo,
  buildRotationalSymbolLogo,
  buildNegativeSpaceBinaryMatrices,
  buildOlympicRingsLogo,
  buildCustomStudioLogo
} from '../../math/logoLensStudio.js';
import {
  LogoGridAxes,
  buildAllPolygonPoints,
  buildPolylinePoints,
  formatMatrixLatex
} from './LogoPlotHelpers.jsx';

export default function LogoModule5678View({ activeModule, showGrid }) {
  // MODULE 5: Symbols
  const [m5Step, setM5Step] = useState(1);
  const [m5Shape, setM5Shape] = useState('petal');
  const [m5SeriesCopies, setM5SeriesCopies] = useState(3);
  const [m5SeriesScaleStep, setM5SeriesScaleStep] = useState(0.45);
  const [m5SeriesSpacing, setM5SeriesSpacing] = useState(2.1);
  const [m5RotCopies, setM5RotCopies] = useState(4);
  const [m5RotOffset, setM5RotOffset] = useState(1.4);

  // MODULE 6: Negative Space
  const [holeType, setHoleType] = useState('heart');
  const [holeScale, setHoleScale] = useState(1.0);
  const [matrixTab, setMatrixTab] = useState('result');

  // MODULE 7: Olympic Rings
  const [olyRadius, setOlyRadius] = useState(1.05);
  const [olySpacingX, setOlySpacingX] = useState(2.25);
  const [olyDropY, setOlyDropY] = useState(1.08);
  const [olyStroke, setOlyStroke] = useState(6);
  const [selectedRingIdx, setSelectedRingIdx] = useState(0);
  const [showCenters, setShowCenters] = useState(true);

  // MODULE 8: Design Your Own Logo Studio
  const [studioCategory, setStudioCategory] = useState('Letters + Symbols');
  const [layers, setLayers] = useState([
    { id: 1, kind: 'shape', symbolId: 'hexagon', char: 'A', scale: 1.45, rotDeg: 0, shearX: 0, reflect: 'none', tx: 0, ty: 0, color: '#38BDF8', visible: true },
    { id: 2, kind: 'glyph', symbolId: 'star', char: 'M', scale: 0.72, rotDeg: 0, shearX: 0.15, reflect: 'none', tx: 0, ty: 0, color: '#F59E0B', visible: true },
    { id: 3, kind: 'shape', symbolId: 'star', char: '7', scale: 0.38, rotDeg: 0, shearX: 0, reflect: 'none', tx: 0, ty: 2.35, color: '#45D09E', visible: false }
  ]);
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);

  const prevVp = useRef(null);

  const m5Single = useMemo(() => buildSymbolShapeMatrix(m5Shape, { radius: 2.2 }), [m5Shape]);
  const m5Series = useMemo(
    () => buildSymbolSeriesLogo({ shapeId: m5Shape, copies: m5SeriesCopies, scaleStep: m5SeriesScaleStep, spacingX: m5SeriesSpacing }),
    [m5Shape, m5SeriesCopies, m5SeriesScaleStep, m5SeriesSpacing]
  );
  const m5Rot = useMemo(
    () => buildRotationalSymbolLogo({ shapeId: m5Shape, copies: m5RotCopies, radialOffset: m5RotOffset }),
    [m5Shape, m5RotCopies, m5RotOffset]
  );

  const negData = useMemo(
    () => buildNegativeSpaceBinaryMatrices({ size: 25, holeType, holeScale }),
    [holeType, holeScale]
  );

  const olyData = useMemo(
    () => buildOlympicRingsLogo({ radius: olyRadius, spacingX: olySpacingX, dropY: olyDropY }),
    [olyRadius, olySpacingX, olyDropY]
  );

  const studioData = useMemo(() => buildCustomStudioLogo(layers), [layers]);

  const bounds = useMemo(() => {
    if (activeModule === 5) {
      const mats = m5Step === 1 ? [m5Single] : (m5Step === 2 ? m5Series : m5Rot).map((i) => i.matrix);
      const xs = mats.flatMap((m) => m[0]);
      const ys = mats.flatMap((m) => m[1]);
      return { minX: Math.min(-4, ...xs), maxX: Math.max(4, ...xs), minY: Math.min(-4, ...ys), maxY: Math.max(4, ...ys) };
    }
    if (activeModule === 7) {
      return {
        minX: Math.min(-4.5, olyData.bounds.minX),
        maxX: Math.max(4.5, olyData.bounds.maxX),
        minY: Math.min(-2.5, olyData.bounds.minY),
        maxY: Math.max(2.5, olyData.bounds.maxY)
      };
    }
    return {
      minX: Math.min(-4.5, studioData.bounds.minX),
      maxX: Math.max(4.5, studioData.bounds.maxX),
      minY: Math.min(-4.5, studioData.bounds.minY),
      maxY: Math.max(4.5, studioData.bounds.maxY)
    };
  }, [activeModule, m5Step, m5Single, m5Series, m5Rot, olyData, studioData]);

  const viewport = useMemo(() => {
    const next = stabilizeSquareGridViewport(prevVp.current, bounds, {
      minSpan: 8,
      marginRatio: 0.14,
      centerOrigin: true,
      resetKey: `m${activeModule}-${m5Step}`
    });
    prevVp.current = next;
    return next;
  }, [bounds, activeModule, m5Step]);

  const applyStudioPreset = (cat) => {
    setStudioCategory(cat);
    if (cat === 'Letter-Based') {
      setLayers([
        { id: 1, kind: 'glyph', symbolId: 'circle', char: 'R', scale: 1.0, rotDeg: 0, shearX: 0.25, reflect: 'none', tx: -1.1, ty: 0, color: '#38BDF8', visible: true },
        { id: 2, kind: 'glyph', symbolId: 'circle', char: 'R', scale: 1.0, rotDeg: 0, shearX: 0.25, reflect: 'y', tx: 1.1, ty: 0, color: '#45D09E', visible: true },
        { id: 3, kind: 'shape', symbolId: 'circle', char: 'A', scale: 1.8, rotDeg: 0, shearX: 0, reflect: 'none', tx: 0, ty: 0, color: '#94A3B8', visible: false }
      ]);
    } else if (cat === 'Monogram') {
      setLayers([
        { id: 1, kind: 'glyph', symbolId: 'circle', char: 'A', scale: 1.1, rotDeg: 0, shearX: 0, reflect: 'none', tx: -0.65, ty: 0.2, color: '#38BDF8', visible: true },
        { id: 2, kind: 'glyph', symbolId: 'circle', char: 'V', scale: 1.1, rotDeg: 0, shearX: 0, reflect: 'none', tx: 0.65, ty: -0.2, color: '#F59E0B', visible: true },
        { id: 3, kind: 'shape', symbolId: 'diamond', char: '1', scale: 2.0, rotDeg: 0, shearX: 0, reflect: 'none', tx: 0, ty: 0, color: '#94A3B8', visible: false }
      ]);
    } else if (cat === 'Geometrical') {
      setLayers([
        { id: 1, kind: 'shape', symbolId: 'square', char: 'A', scale: 1.8, rotDeg: 0, shearX: 0, reflect: 'none', tx: 0, ty: 0, color: '#38BDF8', visible: true },
        { id: 2, kind: 'shape', symbolId: 'square', char: 'A', scale: 1.8, rotDeg: 45, shearX: 0, reflect: 'none', tx: 0, ty: 0, color: '#F59E0B', visible: true },
        { id: 3, kind: 'shape', symbolId: 'circle', char: 'A', scale: 0.6, rotDeg: 0, shearX: 0, reflect: 'none', tx: 0, ty: 0, color: '#45D09E', visible: true }
      ]);
    } else if (cat === 'Symbol-Based') {
      setLayers([
        { id: 1, kind: 'shape', symbolId: 'petal', char: 'A', scale: 1.4, rotDeg: 0, shearX: 0, reflect: 'none', tx: 0, ty: 1.2, color: '#38BDF8', visible: true },
        { id: 2, kind: 'shape', symbolId: 'petal', char: 'A', scale: 1.4, rotDeg: 120, shearX: 0, reflect: 'none', tx: -1.04, ty: -0.6, color: '#45D09E', visible: true },
        { id: 3, kind: 'shape', symbolId: 'petal', char: 'A', scale: 1.4, rotDeg: 240, shearX: 0, reflect: 'none', tx: 1.04, ty: -0.6, color: '#F59E0B', visible: true }
      ]);
    } else {
      setLayers([
        { id: 1, kind: 'shape', symbolId: 'hexagon', char: 'A', scale: 1.45, rotDeg: 0, shearX: 0, reflect: 'none', tx: 0, ty: 0, color: '#38BDF8', visible: true },
        { id: 2, kind: 'glyph', symbolId: 'star', char: 'M', scale: 0.72, rotDeg: 0, shearX: 0.15, reflect: 'none', tx: 0, ty: 0, color: '#F59E0B', visible: true },
        { id: 3, kind: 'shape', symbolId: 'star', char: '7', scale: 0.38, rotDeg: 0, shearX: 0, reflect: 'none', tx: 0, ty: 2.35, color: '#45D09E', visible: false }
      ]);
    }
  };

  const updateLayer = (patch) => {
    setLayers((prev) => prev.map((l, idx) => (idx === activeLayerIdx ? { ...l, ...patch } : l)));
  };

  const activeLayer = layers[activeLayerIdx] || layers[0];

  // MODULE 6 BINARY MATRIX VIEW
  if (activeModule === 6) {
    const gridToShow = matrixTab === 'outer' ? negData.outerA : matrixTab === 'mask' ? negData.mask : negData.result;
    return (
      <>
        <div className="art2-step-banner" style={{ marginBottom: '14px' }}>
          <div className="art2-step-title">Module 6: The Art of Negative Space in Logo Design</div>
          <p className="art-header-desc" style={{ margin: '4px 0 0' }}>
            Begin with a thick binary matrix for letter <strong>A</strong> (<code>1</code> = ink) and subtract a{' '}
            <strong>Heart</strong> (or Triangle) binary mask: <code>M_logo = M_A − M_mask</code>.
          </p>
        </div>

        <div className="art-workbench-grid">
          <div className="art-card">
            <div className="art-card-header">
              <h2 className="art-card-title">Binary Matrix Subtraction Render ({negData.size} × {negData.size})</h2>
            </div>
            <div className="art-shape-tabs" style={{ marginBottom: '10px' }}>
              {[
                { id: 'outer', label: 'M_A (Outer Letter)' },
                { id: 'mask', label: `M_${holeType} (Mask)` },
                { id: 'result', label: 'M_A − M_mask (Negative Space ✓)' }
              ].map((tb) => (
                <button key={tb.id} type="button" className={`art-shape-pill ${matrixTab === tb.id ? 'active' : ''}`} onClick={() => setMatrixTab(tb.id)}>
                  {tb.label}
                </button>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${negData.size}, 1fr)`, gap: '1px', maxWidth: '420px', margin: '0 auto', background: 'var(--art-border)', padding: '2px', borderRadius: '8px' }}>
              {gridToShow.flatMap((row, r) =>
                row.map((cell, c) => (
                  <div
                    key={`cell-${r}-${c}`}
                    title={`(${r + 1},${c + 1}) = ${cell}`}
                    style={{
                      aspectRatio: '1',
                      background:
                        cell === 1
                          ? matrixTab === 'mask'
                            ? '#F43F5E'
                            : '#38BDF8'
                          : negData.mask[r][c] === 1 && matrixTab === 'result'
                            ? 'rgba(244, 63, 94, 0.2)'
                            : 'var(--art-surface-board)'
                    }}
                  />
                ))
              )}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="art-card">
              <div className="art-card-header">
                <h2 className="art-card-title">Negative Space Mask Controls</h2>
              </div>
              <div className="art-shape-tabs" style={{ marginBottom: '12px' }}>
                {[
                  { id: 'heart', label: 'Hidden Heart Cutout ♥' },
                  { id: 'triangle', label: 'Standard Triangle Hole ▲' },
                  { id: 'diamond', label: 'Diamond Cutout ◆' }
                ].map((ht) => (
                  <button key={ht.id} type="button" className={`art-shape-pill ${holeType === ht.id ? 'active' : ''}`} onClick={() => setHoleType(ht.id)}>
                    {ht.label}
                  </button>
                ))}
              </div>
              <ArtSlider label="Mask Scale" valueDisplay={formatCoord(holeScale, 2)} value={holeScale} min={0.65} max={1.35} step={0.05} onChange={setHoleScale} ariaLabel="Mask scale" />
              <div className="art-matrix-formula-box" style={{ marginTop: '12px' }}>
                <MathView math={`M_{\\text{logo}} = M_{A} - M_{\\text{${holeType}}} \\in \\{0, 1\\}^{${negData.size} \\times ${negData.size}}`} displayMode={true} />
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--art-text-muted)', marginTop: '8px' }}>
                Active ink cells: Outer <code>{negData.outerA.flat().filter((v) => v === 1).length}</code> − Mask{' '}
                <code>{negData.mask.flat().filter((v) => v === 1).length}</code> = Remaining{' '}
                <code>{negData.result.flat().filter((v) => v === 1).length}</code>.
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {activeModule === 5 && (
        <div className="art-shape-tabs" style={{ marginBottom: '12px' }}>
          {[
            { id: 1, label: '1 · 8-Shape Library' },
            { id: 2, label: '2 · Scaled Sequence (A_k = S_k A + t1ᵀ)' },
            { id: 3, label: '3 · Rotational Symmetry' }
          ].map((s) => (
            <button key={`m5s-${s.id}`} type="button" className={`art-shape-pill ${m5Step === s.id ? 'active' : ''}`} onClick={() => setM5Step(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
      )}

      <div className="art2-step-banner" style={{ marginBottom: '14px' }}>
        <div className="art2-step-title">
          {activeModule === 5 && 'Module 5: From Geometrical Shapes to Symbol-Based Logos'}
          {activeModule === 7 && 'Module 7: Decoding Famous Logos — Olympic Rings'}
          {activeModule === 8 && `Module 8: 3-Panel Logo Design Studio (${studioCategory})`}
        </div>
        <p className="art-header-desc" style={{ margin: '4px 0 0' }}>
          {activeModule === 5 && 'Create recognizable brand symbols using an 8-primitive library, scaled sequences, and rotational symmetry.'}
          {activeModule === 7 && 'Are we looking at a logo, or 5 translated copies of a single circle matrix C₁..C₅ concatenated together?'}
          {activeModule === 8 && 'Choose a category, combine up to 3 typographic/geometric layers, apply linear transformations, and export.'}
        </p>
      </div>

      <div className="art-workbench-grid">
        <div className="art-card">
          <div className="art-card-header">
            <h2 className="art-card-title">
              {activeModule === 5 && `Symbol Plot (${m5Shape})`}
              {activeModule === 7 && `Olympic 5-Ring Model (M = [C₁ … C₅])`}
              {activeModule === 8 && `Panel 3 · Live Custom Logo Canvas`}
            </h2>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <LogoGridAxes viewport={viewport} showGrid={showGrid} ariaLabel="LOGO Lens Canvas">
              {({ toSvgX, toSvgY }) => (
                <>
                  {activeModule === 5 && m5Step === 1 && (
                    <polygon points={buildAllPolygonPoints(m5Single, toSvgX, toSvgY)} fill="rgba(56, 189, 248, 0.28)" stroke="#38BDF8" strokeWidth={3} />
                  )}
                  {activeModule === 5 && m5Step === 2 && m5Series.map((it) => (
                    <polygon key={`s-${it.k}`} points={buildAllPolygonPoints(it.matrix, toSvgX, toSvgY)} fill="rgba(56, 189, 248, 0.36)" stroke="#38BDF8" strokeWidth={2.5} />
                  ))}
                  {activeModule === 5 && m5Step === 3 && m5Rot.map((it, idx) => (
                    <polygon key={`r-${it.k}`} points={buildAllPolygonPoints(it.matrix, toSvgX, toSvgY)} fill={idx % 2 === 0 ? 'rgba(56, 189, 248, 0.42)' : 'rgba(69, 208, 158, 0.42)'} stroke="#38BDF8" strokeWidth={2} />
                  ))}

                  {activeModule === 7 && olyData.rings.map((ring, idx) => {
                    const isSel = idx === selectedRingIdx;
                    return (
                      <g key={ring.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedRingIdx(idx)}>
                        <polygon points={buildAllPolygonPoints(ring.matrix, toSvgX, toSvgY)} fill="none" stroke={ring.color} strokeWidth={isSel ? olyStroke + 2.5 : olyStroke} />
                        {showCenters && (
                          <>
                            <circle cx={toSvgX(ring.tx)} cy={toSvgY(ring.ty)} r={3.5} fill={ring.color} />
                            <text x={toSvgX(ring.tx)} y={toSvgY(ring.ty) - 7} textAnchor="middle" fontSize="10" fontWeight="700" fill={ring.color}>C{idx + 1}</text>
                          </>
                        )}
                      </g>
                    );
                  })}

                  {activeModule === 8 && studioData.layers.map((layer) => (
                    <g key={`sl-${layer.id}`}>
                      {layer.closed ? (
                        <polygon points={buildAllPolygonPoints(layer.matrix, toSvgX, toSvgY)} fill="none" stroke={layer.color} strokeWidth={4} />
                      ) : (
                        layer.strokes.map((st, sIdx) => (
                          <polyline key={`ss-${sIdx}`} points={buildPolylinePoints(layer.matrix, st, toSvgX, toSvgY)} fill="none" stroke={layer.color} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
                        ))
                      )}
                    </g>
                  ))}
                </>
              )}
            </LogoGridAxes>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* MODULE 5 RIGHT PANEL */}
          {activeModule === 5 && (
            <div className="art-card">
              <div className="art-card-header"><h2 className="art-card-title">Shape Library & Symmetry</h2></div>
              <div className="art-shape-tabs" style={{ marginBottom: '12px', flexWrap: 'wrap' }}>
                {SYMBOL_SHAPES.map((s) => (
                  <button key={s.id} type="button" className={`art-shape-pill ${m5Shape === s.id ? 'active' : ''}`} onClick={() => setM5Shape(s.id)}>
                    {s.label}
                  </button>
                ))}
              </div>
              {m5Step === 2 && (
                <>
                  <ArtSlider label="Number of Copies" valueDisplay={`${m5SeriesCopies}`} value={m5SeriesCopies} min={2} max={6} step={1} onChange={setM5SeriesCopies} ariaLabel="Series copies" />
                  <ArtSlider label="Scale Growth Step" valueDisplay={formatCoord(m5SeriesScaleStep, 2)} value={m5SeriesScaleStep} min={0.1} max={0.7} step={0.05} onChange={setM5SeriesScaleStep} ariaLabel="Scale growth" />
                  <ArtSlider label="Spacing X" valueDisplay={formatCoord(m5SeriesSpacing, 2)} value={m5SeriesSpacing} min={1.0} max={3.0} step={0.1} onChange={setM5SeriesSpacing} ariaLabel="Series spacing" />
                </>
              )}
              {m5Step === 3 && (
                <>
                  <div className="art-shape-tabs" style={{ marginBottom: '10px' }}>
                    {[{ n: 3, lbl: '120° (3)' }, { n: 4, lbl: '90° (4)' }, { n: 6, lbl: '60° (6)' }, { n: 8, lbl: '45° (8)' }].map((q) => (
                      <button key={q.n} type="button" className={`art-shape-pill ${m5RotCopies === q.n ? 'active' : ''}`} onClick={() => setM5RotCopies(q.n)}>{q.lbl}</button>
                    ))}
                  </div>
                  <ArtSlider label="Rotated Copies (n)" valueDisplay={`${m5RotCopies} (step ${formatCoord(360 / m5RotCopies, 1)}°)`} value={m5RotCopies} min={2} max={12} step={1} onChange={setM5RotCopies} ariaLabel="Rotated copies" />
                  <ArtSlider label="Radial Offset" valueDisplay={formatCoord(m5RotOffset, 2)} value={m5RotOffset} min={0.4} max={2.5} step={0.1} onChange={setM5RotOffset} ariaLabel="Radial offset" />
                </>
              )}
              <div className="art-matrix-formula-box" style={{ marginTop: '10px' }}>
                <MathView
                  math={
                    m5Step === 2
                      ? `A_k = S_k A + t_k\\mathbf{1}^T`
                      : m5Step === 3
                        ? `A_k = R\\!\\left(\\frac{360^\\circ k}{${m5RotCopies}}\\right) A`
                        : formatMatrixLatex(m5Single, 'A', 6)
                  }
                  displayMode={true}
                />
              </div>
            </div>
          )}

          {/* MODULE 7 RIGHT PANEL */}
          {activeModule === 7 && (
            <div className="art-card">
              <div className="art-card-header">
                <h2 className="art-card-title">Olympic Rings Decoder</h2>
                <button type="button" className={`art-btn ${showCenters ? 'primary' : ''}`} onClick={() => setShowCenters((c) => !c)}>Centres Cᵢ</button>
              </div>
              <ArtSlider label="Ring Radius (r)" valueDisplay={formatCoord(olyRadius, 2)} value={olyRadius} min={0.6} max={1.5} step={0.05} onChange={setOlyRadius} ariaLabel="Ring radius" />
              <ArtSlider label="Horizontal Spacing (Δx)" valueDisplay={formatCoord(olySpacingX, 2)} value={olySpacingX} min={1.6} max={3.2} step={0.05} onChange={setOlySpacingX} ariaLabel="Horizontal spacing" />
              <ArtSlider label="Bottom Row Drop (Δy)" valueDisplay={formatCoord(olyDropY, 2)} value={olyDropY} min={0.4} max={2.0} step={0.05} onChange={setOlyDropY} ariaLabel="Vertical drop" />
              <ArtSlider label="Stroke Width" valueDisplay={`${olyStroke} px`} value={olyStroke} min={3} max={12} step={1} onChange={setOlyStroke} ariaLabel="Ring stroke width" />
              <div className="art-shape-tabs" style={{ marginTop: '10px' }}>
                {olyData.rings.map((r, i) => (
                  <button key={r.id} type="button" className={`art-shape-pill ${selectedRingIdx === i ? 'active' : ''}`} onClick={() => setSelectedRingIdx(i)}>
                    {r.label}
                  </button>
                ))}
              </div>
              <div className="art-matrix-formula-box" style={{ marginTop: '10px' }}>
                <MathView
                  math={`C_${selectedRingIdx + 1} = C + T_${selectedRingIdx + 1}, \\; t = \\begin{bmatrix} ${formatCoord(olyData.rings[selectedRingIdx]?.tx, 2)} \\\\ ${formatCoord(olyData.rings[selectedRingIdx]?.ty, 2)} \\end{bmatrix}, \\; M = \\begin{bmatrix} C_1 & C_2 & C_3 & C_4 & C_5 \\end{bmatrix}`}
                  displayMode={true}
                />
              </div>
            </div>
          )}

          {/* MODULE 8 RIGHT PANEL (Panels 1 & 2 of the 3-Panel Logo Studio) */}
          {activeModule === 8 && (
            <>
              <div className="art-card">
                <div className="art-card-header"><h2 className="art-card-title">Panel 1 · Category & Layer Picker</h2></div>
                <div className="art-shape-tabs" style={{ marginBottom: '12px', flexWrap: 'wrap' }}>
                  {['Letter-Based', 'Monogram', 'Geometrical', 'Symbol-Based', 'Letters + Symbols'].map((cat) => (
                    <button key={cat} type="button" className={`art-shape-pill ${studioCategory === cat ? 'active' : ''}`} onClick={() => applyStudioPreset(cat)}>
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="art-shape-tabs" style={{ marginBottom: '10px' }}>
                  {layers.map((l, idx) => (
                    <button key={l.id} type="button" className={`art-shape-pill ${activeLayerIdx === idx ? 'active' : ''}`} onClick={() => setActiveLayerIdx(idx)}>
                      Layer {idx + 1} ({l.visible ? 'ON' : 'OFF'})
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button type="button" className={`art-btn ${activeLayer.visible ? 'primary' : ''}`} onClick={() => updateLayer({ visible: !activeLayer.visible })}>
                    {activeLayer.visible ? 'Visible ✓' : 'Hidden'}
                  </button>
                  <button type="button" className={`art-btn ${activeLayer.kind === 'glyph' ? 'primary' : ''}`} onClick={() => updateLayer({ kind: 'glyph' })}>Letter / Digit</button>
                  <button type="button" className={`art-btn ${activeLayer.kind === 'shape' ? 'primary' : ''}`} onClick={() => updateLayer({ kind: 'shape' })}>Shape</button>
                  {activeLayer.kind === 'glyph' ? (
                    <select value={activeLayer.char} onChange={(e) => updateLayer({ char: e.target.value })} className="art-btn" style={{ padding: '4px 8px' }}>
                      {[...ALL_LETTERS, ...ALL_DIGITS].map((c) => <option key={`sg-${c}`} value={c}>{c}</option>)}
                    </select>
                  ) : (
                    <select value={activeLayer.symbolId} onChange={(e) => updateLayer({ symbolId: e.target.value })} className="art-btn" style={{ padding: '4px 8px' }}>
                      {SYMBOL_SHAPES.map((s) => <option key={`ss-${s.id}`} value={s.id}>{s.label}</option>)}
                    </select>
                  )}
                </div>
              </div>

              <div className="art-card">
                <div className="art-card-header"><h2 className="art-card-title">Panel 2 · Linear Transform Controls (Layer {activeLayerIdx + 1})</h2></div>
                <ArtSlider label="Scale (s)" valueDisplay={formatCoord(activeLayer.scale, 2)} value={activeLayer.scale} min={0.25} max={2.5} step={0.05} onChange={(v) => updateLayer({ scale: v })} ariaLabel="Layer scale" />
                <ArtSlider label="Rotation (θ)" valueDisplay={`${activeLayer.rotDeg}°`} value={activeLayer.rotDeg} min={-180} max={180} step={5} onChange={(v) => updateLayer({ rotDeg: v })} ariaLabel="Layer rotation" />
                <ArtSlider label="Shear (hₓ)" valueDisplay={formatCoord(activeLayer.shearX, 2)} value={activeLayer.shearX} min={-0.8} max={0.8} step={0.05} onChange={(v) => updateLayer({ shearX: v })} ariaLabel="Layer shear" />
                <ArtSlider label="Translate X (tₓ)" valueDisplay={formatCoord(activeLayer.tx, 2)} value={activeLayer.tx} min={-3.5} max={3.5} step={0.1} onChange={(v) => updateLayer({ tx: v })} ariaLabel="Layer tx" />
                <ArtSlider label="Translate Y (tᵧ)" valueDisplay={formatCoord(activeLayer.ty, 2)} value={activeLayer.ty} min={-3.5} max={3.5} step={0.1} onChange={(v) => updateLayer({ ty: v })} ariaLabel="Layer ty" />
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '6px' }}>
                  {['#38BDF8', '#45D09E', '#F59E0B', '#F472B6', '#A78BFA'].map((col) => (
                    <button key={col} type="button" onClick={() => updateLayer({ color: col })} style={{ width: '22px', height: '22px', borderRadius: '999px', background: col, border: activeLayer.color === col ? '2px solid #FFFFFF' : '1px solid #94A3B8', cursor: 'pointer' }} aria-label={`Color ${col}`} />
                  ))}
                </div>
                <div className="art-matrix-formula-box" style={{ marginTop: '10px' }}>
                  <MathView math={`M_{\\text{studio}} = \\begin{bmatrix} L_1 & \\dots & L_{${studioData.layers.length}} \\end{bmatrix} \\in \\mathbb{R}^{2 \\times ${studioData.totalColumns}}`} displayMode={true} />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
