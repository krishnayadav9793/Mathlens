import React, { useMemo, useRef, useState } from 'react';
import { MathView } from '../../shared/ui/MathView.jsx';
import { useLearnerLevel } from '../../shared/hooks/useLearnerLevel.js';
import { formatCoord } from '../math/shapes.js';
import ArtSlider from '../components/ArtSlider.jsx';
import ArtCoordinateGrid from '../components/ArtCoordinateGrid.jsx';
import { stabilizeSquareGridViewport } from '../utils/gridViewport.js';
import {
  ALL_LETTERS,
  STRAIGHT_LETTERS,
  CURVED_LETTERS,
  FONT_STYLE_PRESETS,
  DEFAULT_THICK_E_PARAMS,
  roundNum,
  buildLetterSpec,
  buildThickLetterSpec,
  getMatrixBounds,
  centreLetterMatrix,
  apply2x2ToMatrix,
  applyFontStylePreset,
  getScaleMatrix2x2,
  getRotationMatrix2x2,
  getReflectionMatrix2x2,
  getShearMatrix2x2,
  multiply2x2Matrices,
  det2x2,
  compareTransformOrder,
  checkCentredReflectionSymmetry,
  buildReflectedLogo
} from '../math/logoLens.js';

const SVG_SIZE = 500;
const PAD = 42;
const PLOT = SVG_SIZE - PAD * 2;

const MODULE_TABS = [
  { id: 1, pill: 'Module 1 · Letter Matrices', title: 'Module 1: Can We Represent Every Letter Using a Matrix?' },
  { id: 2, pill: 'Module 2 · Artistic Transforms', title: 'Module 2: Transforming Letters into Artistic Designs' },
  { id: 3, pill: 'Module 3 · Reflected Logos', title: 'Module 3: From Letters to Letter-Based Logos' }
];

const M1_STEPS = [
  { id: 1, pill: '1 · Coordinate A', desc: 'Step 1: Represent letter A with 5 coordinate points in R^(2 x 5) plus stroke connectivity.' },
  { id: 2, pill: '2 · A–Z Alphabet', desc: 'Step 2: Explore straight-line letters (A,E,F,H,I,K,L,M,N,T,V,W,X,Y,Z) and curved parametric letters (B,C,D,G,J,O,P,Q,R,S,U).' },
  { id: 3, pill: '3 · Own Font', desc: 'Step 3: Drag any vertex on the canvas, edit matrix entries directly, or apply Original / Wide / Slanted / Narrow font presets.' },
  { id: 4, pill: '4 · Bold E (Thick)', desc: 'Step 4: Build thick solid letters from closed polygon matrices and vary stroke thickness t dynamically.' }
];

const M2_STEPS = [
  { id: 1, pill: '1 · Scaling', desc: 'Step 1: Scale letters independently horizontally (sₓ) and vertically (sᵧ) with matrix S.' },
  { id: 2, pill: '2 · Rotation', desc: 'Step 2: Rotate letters by θ ∈ [0°, 360°] with R(θ) while retaining the dashed original reference.' },
  { id: 3, pill: '3 · Reflection', desc: 'Step 3: Reflect across x-axis, y-axis, or y = x and discover vertical-symmetry letters (A, H, M, T, U, V, W, X, Y).' },
  { id: 4, pill: '4 · Shearing', desc: 'Step 4: Apply horizontal or vertical shear matrix H to synthesize italic and slanted typography.' },
  { id: 5, pill: '5 · Combine & Commute', desc: 'Step 5: Compose multiple transforms and test whether transform order is commutative plus area & shape invariance.' }
];

function cloneMatrix(mat) {
  return [mat[0].slice(), mat[1].slice()];
}

function buildPolylinePoints(matrix, indices, toSvgX, toSvgY) {
  return indices.map((idx) => `${toSvgX(matrix[0][idx]).toFixed(2)},${toSvgY(matrix[1][idx]).toFixed(2)}`).join(' ');
}

function formatMatrixLatex(mat, label, maxCols = 7) {
  if (!mat || !mat[0] || !mat[0].length) return `${label} = [\\,]`;
  const n = mat[0].length;
  const showAll = n <= maxCols;
  const head = showAll ? n : 5;
  const xs = mat[0].slice(0, head).map((v) => formatCoord(v, 2));
  const ys = mat[1].slice(0, head).map((v) => formatCoord(v, 2));
  if (!showAll) {
    xs.push('\\dots', formatCoord(mat[0][n - 1], 2));
    ys.push('\\dots', formatCoord(mat[1][n - 1], 2));
  }
  return `${label} = \\begin{bmatrix} ${xs.join(' & ')} \\\\ ${ys.join(' & ')} \\end{bmatrix}`;
}

function format2x2Latex(M, label) {
  return `${label} = \\begin{bmatrix} ${formatCoord(M[0][0], 2)} & ${formatCoord(M[0][1], 2)} \\\\ ${formatCoord(M[1][0], 2)} & ${formatCoord(M[1][1], 2)} \\end{bmatrix}`;
}

export default function Module11LogoLens({ level: propLevel }) {
  const ctxLevel = useLearnerLevel();
  const level = propLevel || (typeof ctxLevel === 'string' ? ctxLevel : ctxLevel?.level) || 'basic';

  const [activeModule, setActiveModule] = useState(1);
  const [m1Step, setM1Step] = useState(1);
  const [m2Step, setM2Step] = useState(1);

  // Module 1 state
  const [selectedLetter, setSelectedLetter] = useState('A');
  const [curveSamples, setCurveSamples] = useState(16);
  const [ellipseA, setEllipseA] = useState(2.0);
  const [ellipseB, setEllipseB] = useState(2.0);

  // Module 1 Step 3 Custom Font state (keyed by letter so edits persist per glyph)
  const [customOverrides, setCustomOverrides] = useState({});
  const [activeFontPreset, setActiveFontPreset] = useState('original');
  const [showGhostOriginal, setShowGhostOriginal] = useState(true);
  const [dragPointIdx, setDragPointIdx] = useState(null);

  // Module 1 Step 4 Bold E state
  const [thickLetter, setThickLetter] = useState('E');
  const [thickParams, setThickParams] = useState(DEFAULT_THICK_E_PARAMS);

  // Module 2 state (Transforms & Commutativity)
  const [m2Letter, setM2Letter] = useState('A');
  const [m2CentreOrigin, setM2CentreOrigin] = useState(true);
  const [m2ScaleX, setM2ScaleX] = useState(1.25);
  const [m2ScaleY, setM2ScaleY] = useState(0.85);
  const [m2RotDeg, setM2RotDeg] = useState(30);
  const [m2ReflectAxis, setM2ReflectAxis] = useState('y');
  const [m2ShearX, setM2ShearX] = useState(0.45);
  const [m2ShearY, setM2ShearY] = useState(0);
  const [commutePair, setCommutePair] = useState('rot-scale');

  // Module 3 state (Reflected Letter Logos)
  const [logoLetter, setLogoLetter] = useState('R');
  const [mirrorMode, setMirrorMode] = useState('horizontal');
  const [logoDistance, setLogoDistance] = useState(0.8);
  const [logoScale, setLogoScale] = useState(1.0);
  const [logoSlant, setLogoSlant] = useState(0);
  const [showMirrorAxis, setShowMirrorAxis] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  const svgRef = useRef(null);
  const prevViewportRef = useRef(null);

  // Base glyph spec for Module 1 Steps 1-3
  const baseSpec = useMemo(() => {
    const ch = activeModule === 1 && m1Step === 1 ? 'A' : selectedLetter;
    return buildLetterSpec(ch, { curveSamples, ellipseA, ellipseB });
  }, [activeModule, m1Step, selectedLetter, curveSamples, ellipseA, ellipseB]);

  const activeM1Matrix = useMemo(() => {
    if (activeModule === 1 && m1Step === 3 && customOverrides[baseSpec.letter]) {
      return customOverrides[baseSpec.letter];
    }
    return baseSpec.matrix;
  }, [activeModule, m1Step, customOverrides, baseSpec]);

  const thickSpec = useMemo(
    () => buildThickLetterSpec({ letter: thickLetter, ...thickParams }),
    [thickLetter, thickParams]
  );

  // Module 2 computation
  const m2Spec = useMemo(() => buildLetterSpec(m2Letter, { curveSamples: 16 }), [m2Letter]);
  const m2SourceMatrix = useMemo(
    () => (m2CentreOrigin ? centreLetterMatrix(m2Spec.matrix) : m2Spec.matrix),
    [m2Spec, m2CentreOrigin]
  );

  const m2TransformData = useMemo(() => {
    const S = getScaleMatrix2x2(m2ScaleX, m2ScaleY);
    const R = getRotationMatrix2x2(m2RotDeg);
    const Ref = getReflectionMatrix2x2(m2ReflectAxis);
    const H = getShearMatrix2x2(m2ShearX, m2ShearY);

    let primaryM = S;
    let secondaryM = null;
    let orderLabelA = 'Transformed';
    let orderLabelB = '';
    let commuteInfo = null;

    if (m2Step === 1) {
      primaryM = S;
      orderLabelA = `S(${formatCoord(m2ScaleX, 2)}, ${formatCoord(m2ScaleY, 2)})`;
    } else if (m2Step === 2) {
      primaryM = R;
      orderLabelA = `R(${m2RotDeg}°)`;
    } else if (m2Step === 3) {
      primaryM = Ref;
      orderLabelA = m2ReflectAxis === 'none' ? 'I' : `M_${m2ReflectAxis}`;
    } else if (m2Step === 4) {
      primaryM = H;
      orderLabelA = `H(${formatCoord(m2ShearX, 2)}, ${formatCoord(m2ShearY, 2)})`;
    } else {
      // Step 5: Combined pipeline & Commutativity pair
      let A = R;
      let B = S;
      let nameA = `R(${m2RotDeg}°)`;
      let nameB = 'S';
      if (commutePair === 'shear-rot') {
        A = R;
        B = H;
        nameA = `R(${m2RotDeg}°)`;
        nameB = 'H';
      } else if (commutePair === 'reflect-scale') {
        A = Ref;
        B = S;
        nameA = m2ReflectAxis === 'none' ? 'I' : `M_${m2ReflectAxis}`;
        nameB = 'S';
      } else if (commutePair === 'full-chain') {
        // Compare (H * Ref * R * S) vs reverse (S * R * Ref * H)
        A = multiply2x2Matrices(H, Ref);
        B = multiply2x2Matrices(R, S);
        nameA = '(H·Ref)';
        nameB = '(R·S)';
      }

      commuteInfo = compareTransformOrder(A, B);
      primaryM = commuteInfo.order21; // B * A (apply A first, then B)
      secondaryM = commuteInfo.order12; // A * B (apply B first, then A)
      orderLabelA = `${nameB} · ${nameA}`;
      orderLabelB = `${nameA} · ${nameB}`;
    }

    const transformedPrimary = apply2x2ToMatrix(primaryM, m2SourceMatrix);
    const transformedSecondary = secondaryM ? apply2x2ToMatrix(secondaryM, m2SourceMatrix) : null;
    const isInvariant =
      m2Step === 3 ? checkCentredReflectionSymmetry(m2Letter, m2ReflectAxis) : false;

    return {
      S,
      R,
      Ref,
      H,
      primaryM,
      secondaryM,
      orderLabelA,
      orderLabelB,
      commuteInfo,
      transformedPrimary,
      transformedSecondary,
      determinant: det2x2(primaryM),
      isInvariant
    };
  }, [
    m2Step,
    m2ScaleX,
    m2ScaleY,
    m2RotDeg,
    m2ReflectAxis,
    m2ShearX,
    m2ShearY,
    commutePair,
    m2SourceMatrix,
    m2Letter
  ]);

  // Module 3 computation
  const logoData = useMemo(
    () =>
      buildReflectedLogo({
        letterId: logoLetter,
        mirrorMode,
        distance: logoDistance,
        scale: logoScale,
        slant: logoSlant
      }),
    [logoLetter, mirrorMode, logoDistance, logoScale, logoSlant]
  );

  // Viewport bounds calculation per active module & step
  const activeBounds = useMemo(() => {
    if (activeModule === 1) {
      if (m1Step === 4) {
        const b = getMatrixBounds(thickSpec.matrix);
        return {
          minX: Math.min(-0.5, b.minX - 0.3),
          maxX: Math.max(6, b.maxX + 0.5),
          minY: Math.min(-0.5, b.minY - 0.3),
          maxY: Math.max(7.5, b.maxY + 0.5)
        };
      }
      const b = getMatrixBounds(activeM1Matrix);
      return {
        minX: Math.min(0, b.minX - 0.4),
        maxX: Math.max(6, b.maxX + 0.4),
        minY: Math.min(0, b.minY - 0.4),
        maxY: Math.max(6, b.maxY + 0.4)
      };
    }

    if (activeModule === 2) {
      const xs = [
        ...m2SourceMatrix[0],
        ...m2TransformData.transformedPrimary[0],
        ...(m2TransformData.transformedSecondary ? m2TransformData.transformedSecondary[0] : [])
      ];
      const ys = [
        ...m2SourceMatrix[1],
        ...m2TransformData.transformedPrimary[1],
        ...(m2TransformData.transformedSecondary ? m2TransformData.transformedSecondary[1] : [])
      ];
      return {
        minX: Math.min(-3.5, ...xs),
        maxX: Math.max(3.5, ...xs),
        minY: Math.min(-3.5, ...ys),
        maxY: Math.max(3.5, ...ys)
      };
    }

    return {
      minX: Math.min(-4, logoData.bounds.minX),
      maxX: Math.max(4, logoData.bounds.maxX),
      minY: Math.min(-3.5, logoData.bounds.minY),
      maxY: Math.max(3.5, logoData.bounds.maxY)
    };
  }, [activeModule, m1Step, activeM1Matrix, thickSpec, m2SourceMatrix, m2TransformData, logoData]);

  const viewport = useMemo(() => {
    const next = stabilizeSquareGridViewport(prevViewportRef.current, activeBounds, {
      minSpan: activeModule === 1 ? (m1Step === 4 ? 8 : 6) : 7.5,
      marginRatio: 0.12,
      centerOrigin: activeModule !== 1,
      resetKey: `${activeModule}-${activeModule === 1 ? m1Step : m2Step}-${selectedLetter}`
    });
    prevViewportRef.current = next;
    return next;
  }, [activeBounds, activeModule, m1Step, m2Step, selectedLetter]);

  const toSvgX = (x) => PAD + ((x - viewport.minX) / viewport.span) * PLOT;
  const toSvgY = (y) => PAD + ((viewport.maxY - y) / viewport.span) * PLOT;

  // Step 3 Drag & Direct Cell Edit handlers
  const handleSelectFontPreset = (presetId) => {
    setActiveFontPreset(presetId);
    const styled = applyFontStylePreset(baseSpec.matrix, presetId);
    setCustomOverrides((prev) => ({ ...prev, [baseSpec.letter]: styled }));
  };

  const handleEditFontCell = (rowIdx, colIdx, raw) => {
    const val = parseFloat(raw);
    if (!Number.isFinite(val)) return;
    setCustomOverrides((prev) => {
      const current = prev[baseSpec.letter] ? cloneMatrix(prev[baseSpec.letter]) : cloneMatrix(baseSpec.matrix);
      current[rowIdx][colIdx] = roundNum(val, 2);
      return { ...prev, [baseSpec.letter]: current };
    });
  };

  const handleResetCustomLetter = () => {
    setActiveFontPreset('original');
    setCustomOverrides((prev) => {
      const next = { ...prev };
      delete next[baseSpec.letter];
      return next;
    });
  };

  const handleSvgPointerMove = (e) => {
    if (dragPointIdx === null || activeModule !== 1 || m1Step !== 3 || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const sx = ((e.clientX - rect.left) / rect.width) * SVG_SIZE;
    const sy = ((e.clientY - rect.top) / rect.height) * SVG_SIZE;
    const mx = roundNum(viewport.minX + ((sx - PAD) / PLOT) * viewport.span, 2);
    const my = roundNum(viewport.maxY - ((sy - PAD) / PLOT) * viewport.span, 2);

    setCustomOverrides((prev) => {
      const current = prev[baseSpec.letter] ? cloneMatrix(prev[baseSpec.letter]) : cloneMatrix(baseSpec.matrix);
      current[0][dragPointIdx] = mx;
      current[1][dragPointIdx] = my;
      return { ...prev, [baseSpec.letter]: current };
    });
  };

  const zeroX = toSvgX(0);
  const zeroY = toSvgY(0);
  const showXAxis = viewport.minY <= 0 && viewport.maxY >= 0;
  const showYAxis = viewport.minX <= 0 && viewport.maxX >= 0;

  return (
    <div className="art-lab-root">
      {/* Header */}
      <div className="art-header-box">
        <div className="art-header-top">
          <div>
            <span className="art-badge">Art 11 · LOGO Lens</span>
            <h1 className="art-header-title">LOGO Lens — Typography, Fonts & Reflected Logo Design</h1>
            <p className="art-header-desc">
              Explore the mathematics behind visual identity: encode every letter A–Z as a{' '}
              <code>2 × n</code> coordinate matrix with stroke connectivity, design custom and bold fonts, test
              geometric transformations & commutativity, and mirror letters into symmetric logos.
            </p>
          </div>
        </div>

        {/* 3 PDF Modules Switcher */}
        <div className="art2-step-nav-controls" style={{ marginTop: '14px' }}>
          <div className="art-shape-tabs" role="tablist" aria-label="LOGO Lens Modules">
            {MODULE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeModule === tab.id}
                className={`art-shape-pill ${activeModule === tab.id ? 'active' : ''}`}
                onClick={() => setActiveModule(tab.id)}
              >
                {tab.pill}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Steps Row for Module 1 or Module 2 */}
        {activeModule === 1 && (
          <div className="art-shape-tabs" style={{ marginTop: '10px' }} role="tablist" aria-label="Module 1 Steps">
            {M1_STEPS.map((s) => (
              <button
                key={`m1s-${s.id}`}
                type="button"
                className={`art-shape-pill ${m1Step === s.id ? 'active' : ''}`}
                onClick={() => setM1Step(s.id)}
              >
                {s.pill}
              </button>
            ))}
          </div>
        )}

        {activeModule === 2 && (
          <div className="art-shape-tabs" style={{ marginTop: '10px' }} role="tablist" aria-label="Module 2 Steps">
            {M2_STEPS.map((s) => (
              <button
                key={`m2s-${s.id}`}
                type="button"
                className={`art-shape-pill ${m2Step === s.id ? 'active' : ''}`}
                onClick={() => setM2Step(s.id)}
              >
                {s.pill}
              </button>
            ))}
          </div>
        )}

        {/* Active Banner */}
        <div className="art2-step-banner">
          <div className="art2-step-title">{MODULE_TABS[activeModule - 1].title}</div>
          <p className="art-header-desc" style={{ margin: '4px 0 0' }}>
            {activeModule === 1 && M1_STEPS[m1Step - 1].desc}
            {activeModule === 2 && M2_STEPS[m2Step - 1].desc}
            {activeModule === 3 &&
              'Objective: Transform and mirror a letter with M_y or M_x, retain both copies, and vary the separation distance to craft logo marks.'}
          </p>
          {level === 'advanced' && (
            <div style={{ marginTop: '6px', fontSize: '0.8rem', color: 'var(--art-text-muted)' }}>
              <strong>Formal Representation:</strong> Point set <code>X ∈ ℝ²ˣⁿ</code> paired with polyline edge list{' '}
              <code>E</code>; affine/linear typography transforms map columns as <code>X&apos; = T X + t</code>.
            </div>
          )}
        </div>
      </div>

      {/* Main Split Workbench */}
      <div className="art-workbench-grid">
        {/* Left: Interactive Coordinate Grid Plot */}
        <div className="art-card">
          <div className="art-card-header">
            <h2 className="art-card-title">
              {activeModule === 1 && m1Step === 1 && 'Letter A Coordinate Structure (P₁..P₅)'}
              {activeModule === 1 && m1Step === 2 && `Letter ${baseSpec.letter} Geometry (${baseSpec.kind})`}
              {activeModule === 1 && m1Step === 3 && `Custom Font Editor — Drag Points for ${baseSpec.letter}`}
              {activeModule === 1 && m1Step === 4 && `Thick Bold Letter ${thickSpec.letter} (t = ${formatCoord(thickParams.thickness, 2)})`}
              {activeModule === 2 && `Transform Preview (${m2Letter} → ${m2TransformData.orderLabelA})`}
              {activeModule === 3 && `Reflected Logo Geometry (${logoLetter}, d = ${formatCoord(logoDistance, 2)})`}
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
              {activeModule === 1 && m1Step === 3 && (
                <button
                  type="button"
                  className={`art-btn ${showGhostOriginal ? 'primary' : ''}`}
                  style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  onClick={() => setShowGhostOriginal((g) => !g)}
                >
                  Ghost Original
                </button>
              )}
              {activeModule === 3 && (
                <button
                  type="button"
                  className={`art-btn ${showMirrorAxis ? 'primary' : ''}`}
                  style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  onClick={() => setShowMirrorAxis((m) => !m)}
                >
                  Mirror Axis
                </button>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="art-board-svg"
              style={{
                width: '100%',
                maxWidth: '500px',
                height: 'auto',
                touchAction: activeModule === 1 && m1Step === 3 ? 'none' : 'auto',
                cursor: dragPointIdx !== null ? 'grabbing' : 'default'
              }}
              onPointerMove={handleSvgPointerMove}
              onPointerUp={() => setDragPointIdx(null)}
              onPointerLeave={() => setDragPointIdx(null)}
              role="img"
              aria-label="LOGO Lens Mathematical Coordinate Canvas"
            >
              <ArtCoordinateGrid svgSize={SVG_SIZE} pad={PAD} viewport={viewport} showGrid={showGrid}>
                {showXAxis && (
                  <line
                    x1={PAD}
                    y1={zeroY}
                    x2={SVG_SIZE - PAD}
                    y2={zeroY}
                    stroke="rgba(148, 163, 184, 0.4)"
                    strokeWidth={1.25}
                  />
                )}
                {showYAxis && (
                  <line
                    x1={zeroX}
                    y1={PAD}
                    x2={zeroX}
                    y2={SVG_SIZE - PAD}
                    stroke="rgba(148, 163, 184, 0.4)"
                    strokeWidth={1.25}
                  />
                )}

                {/* MODULE 1 PLOTS */}
                {activeModule === 1 && m1Step !== 4 && (
                  <g>
                    {/* Ghost original in Step 3 */}
                    {m1Step === 3 &&
                      showGhostOriginal &&
                      baseSpec.strokes.map((indices, sIdx) => (
                        <polyline
                          key={`ghost-${sIdx}`}
                          points={buildPolylinePoints(baseSpec.matrix, indices, toSvgX, toSvgY)}
                          fill="none"
                          stroke="rgba(148, 163, 184, 0.45)"
                          strokeWidth={2.5}
                          strokeDasharray="6 4"
                        />
                      ))}

                    {/* Active letter strokes */}
                    {baseSpec.strokes.map((indices, sIdx) => (
                      <polyline
                        key={`stroke-${sIdx}`}
                        points={buildPolylinePoints(activeM1Matrix, indices, toSvgX, toSvgY)}
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth={4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}

                    {/* Vertex Markers (all for straight or <=10 pts; sparse/draggable for curved) */}
                    {activeM1Matrix[0].map((px, idx) => {
                      const showLabel = activeM1Matrix[0].length <= 12;
                      const isDraggable = m1Step === 3;
                      return (
                        <g
                          key={`pt-${idx}`}
                          style={{ cursor: isDraggable ? 'grab' : 'default' }}
                          onPointerDown={(e) => {
                            if (isDraggable) {
                              e.stopPropagation();
                              setDragPointIdx(idx);
                            }
                          }}
                        >
                          <circle
                            cx={toSvgX(px)}
                            cy={toSvgY(activeM1Matrix[1][idx])}
                            r={isDraggable ? 6.5 : activeM1Matrix[0].length <= 14 ? 5 : 3}
                            fill={dragPointIdx === idx ? '#38BDF8' : '#F59E0B'}
                            stroke="#0F172A"
                            strokeWidth={1.2}
                          />
                          {showLabel && (
                            <text
                              x={toSvgX(px) + 8}
                              y={toSvgY(activeM1Matrix[1][idx]) - 7}
                              fontSize="11"
                              fontWeight="600"
                              fill="#FBBF24"
                              pointerEvents="none"
                            >
                              P{idx + 1}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </g>
                )}

                {/* MODULE 1 STEP 4: THICK BOLD LETTER */}
                {activeModule === 1 && m1Step === 4 && (
                  <g>
                    <polygon
                      points={buildPolylinePoints(
                        thickSpec.matrix,
                        Array.from({ length: thickSpec.matrix[0].length }, (_, i) => i),
                        toSvgX,
                        toSvgY
                      )}
                      fill="rgba(59, 130, 246, 0.35)"
                      stroke="#60A5FA"
                      strokeWidth={3}
                      strokeLinejoin="miter"
                    />
                    {thickSpec.matrix[0].map((px, idx) => (
                      <g key={`tk-${idx}`}>
                        <circle cx={toSvgX(px)} cy={toSvgY(thickSpec.matrix[1][idx])} r={4.5} fill="#F59E0B" />
                        <text
                          x={toSvgX(px) + (px >= thickParams.width * 0.8 ? 7 : -22)}
                          y={toSvgY(thickSpec.matrix[1][idx]) + (idx % 2 === 0 ? 14 : -7)}
                          fontSize="10"
                          fontWeight="600"
                          fill="#FBBF24"
                        >
                          P{idx + 1}
                        </text>
                      </g>
                    ))}
                  </g>
                )}

                {/* MODULE 2 PLOTS */}
                {activeModule === 2 && (
                  <g>
                    {/* Reflection mirror line in Step 3 */}
                    {m2Step === 3 && m2ReflectAxis !== 'none' && (
                      <line
                        x1={toSvgX(m2ReflectAxis === 'y' ? 0 : viewport.minX)}
                        y1={toSvgY(m2ReflectAxis === 'x' ? 0 : m2ReflectAxis === 'y=x' ? viewport.minX : viewport.maxY)}
                        x2={toSvgX(m2ReflectAxis === 'y' ? 0 : viewport.maxX)}
                        y2={toSvgY(m2ReflectAxis === 'x' ? 0 : m2ReflectAxis === 'y=x' ? viewport.maxX : viewport.minY)}
                        stroke="#F472B6"
                        strokeWidth={1.8}
                        strokeDasharray="6 4"
                      />
                    )}

                    {/* Original dashed letter */}
                    {m2Spec.strokes.map((indices, sIdx) => (
                      <polyline
                        key={`m2orig-${sIdx}`}
                        points={buildPolylinePoints(m2SourceMatrix, indices, toSvgX, toSvgY)}
                        fill="none"
                        stroke="rgba(148, 163, 184, 0.55)"
                        strokeWidth={2.5}
                        strokeDasharray="6 4"
                      />
                    ))}

                    {/* Order B (Commutativity comparison) in Step 5 */}
                    {m2Step === 5 &&
                      m2TransformData.transformedSecondary &&
                      m2Spec.strokes.map((indices, sIdx) => (
                        <polyline
                          key={`m2sec-${sIdx}`}
                          points={buildPolylinePoints(m2TransformData.transformedSecondary, indices, toSvgX, toSvgY)}
                          fill="none"
                          stroke="#F59E0B"
                          strokeWidth={3.2}
                          strokeDasharray="7 4"
                        />
                      ))}

                    {/* Primary Transformed letter */}
                    {m2Spec.strokes.map((indices, sIdx) => (
                      <polyline
                        key={`m2pri-${sIdx}`}
                        points={buildPolylinePoints(m2TransformData.transformedPrimary, indices, toSvgX, toSvgY)}
                        fill="none"
                        stroke="#45D09E"
                        strokeWidth={3.8}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
                  </g>
                )}

                {/* MODULE 3 LOGO PLOTS */}
                {activeModule === 3 && (
                  <g>
                    {showMirrorAxis && (mirrorMode === 'horizontal' || mirrorMode === 'quad') && (
                      <line
                        x1={toSvgX(0)}
                        y1={PAD}
                        x2={toSvgX(0)}
                        y2={SVG_SIZE - PAD}
                        stroke="#F472B6"
                        strokeWidth={1.6}
                        strokeDasharray="6 4"
                      />
                    )}
                    {showMirrorAxis && (mirrorMode === 'vertical' || mirrorMode === 'quad') && (
                      <line
                        x1={PAD}
                        y1={toSvgY(0)}
                        x2={SVG_SIZE - PAD}
                        y2={toSvgY(0)}
                        stroke="#F472B6"
                        strokeWidth={1.6}
                        strokeDasharray="6 4"
                      />
                    )}

                    {logoData.copies.map((copy, cIdx) => {
                      const strokeColor = cIdx === 0 ? '#38BDF8' : cIdx === 1 ? '#45D09E' : '#F59E0B';
                      return (
                        <g key={copy.id}>
                          {copy.strokes.map((indices, sIdx) => (
                            <polyline
                              key={`${copy.id}-s-${sIdx}`}
                              points={buildPolylinePoints(copy.matrix, indices, toSvgX, toSvgY)}
                              fill="none"
                              stroke={strokeColor}
                              strokeWidth={4.2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          ))}
                        </g>
                      );
                    })}
                  </g>
                )}
              </ArtCoordinateGrid>
            </svg>
          </div>

          {/* Plot Legend Footer */}
          <div style={{ marginTop: '10px', fontSize: '0.8rem', color: 'var(--art-text-muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            {activeModule === 1 && m1Step === 3 && <span>Tip: Drag any amber dot directly or edit the matrix table →</span>}
            {activeModule === 2 && m2Step === 5 && (
              <span>
                <strong style={{ color: '#45D09E' }}>■ {m2TransformData.orderLabelA}</strong> vs{' '}
                <strong style={{ color: '#F59E0B' }}>┈ {m2TransformData.orderLabelB}</strong>
              </span>
            )}
            {activeModule === 3 && (
              <span>
                <strong style={{ color: '#38BDF8' }}>■ Original L₁</strong> ·{' '}
                <strong style={{ color: '#45D09E' }}>■ Reflected Mirror</strong>
              </span>
            )}
            <span>Grid step: {viewport.step}</span>
          </div>

          {/* Module 3 Live Emblem Brand Badge Preview */}
          {activeModule === 3 && (
            <div
              style={{
                marginTop: '12px',
                padding: '12px 16px',
                borderRadius: '12px',
                background: 'var(--art-surface-board)',
                border: '1px solid var(--art-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap'
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Brand Emblem Preview</div>
                <div style={{ fontSize: '0.76rem', color: 'var(--art-text-muted)' }}>
                  Clean vector mark generated from {logoData.copies.length} reflected copies of {logoLetter} (d ={' '}
                  {formatCoord(logoDistance, 2)})
                </div>
              </div>
              <svg
                width="96"
                height="96"
                viewBox={`${logoData.bounds.minX - 0.8} ${-logoData.bounds.maxY - 0.8} ${Math.max(2, logoData.bounds.width + 1.6)} ${Math.max(2, logoData.bounds.height + 1.6)}`}
                style={{
                  borderRadius: '18px',
                  background: 'linear-gradient(135deg, #0F172A, #1E293B)',
                  border: '1px solid rgba(56, 189, 248, 0.35)'
                }}
                aria-label="Clean Brand Emblem Preview"
              >
                {logoData.copies.map((copy, cIdx) => (
                  <g key={`emblem-${copy.id}`} transform="scale(1, -1)">
                    {copy.strokes.map((indices, sIdx) => (
                      <polyline
                        key={`es-${sIdx}`}
                        points={indices.map((i) => `${copy.matrix[0][i]},${copy.matrix[1][i]}`).join(' ')}
                        fill="none"
                        stroke={cIdx === 0 ? '#38BDF8' : '#45D09E'}
                        strokeWidth={0.34}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
                  </g>
                ))}
              </svg>
            </div>
          )}
        </div>

        {/* Right: Controls, Alphabet / Matrices / Commutativity */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* MODULE 1 CONTROLS */}
          {activeModule === 1 && (
            <>
              {(m1Step === 2 || m1Step === 3) && (
                <div className="art-card">
                  <div className="art-card-header">
                    <h2 className="art-card-title">Interactive Alphabet Panel (A – Z)</h2>
                    {m1Step === 3 && (
                      <button type="button" className="art-btn" onClick={handleResetCustomLetter}>
                        Reset {baseSpec.letter}
                      </button>
                    )}
                  </div>

                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--art-text-muted)', marginBottom: '4px' }}>
                    Straight-Line Letters ({STRAIGHT_LETTERS.length})
                  </div>
                  <div className="art-shape-tabs" style={{ marginBottom: '10px', flexWrap: 'wrap' }}>
                    {STRAIGHT_LETTERS.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        className={`art-shape-pill ${selectedLetter === ch ? 'active' : ''}`}
                        style={{ minWidth: '34px', padding: '5px 8px' }}
                        onClick={() => {
                          setSelectedLetter(ch);
                          setActiveFontPreset('original');
                        }}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>

                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--art-text-muted)', marginBottom: '4px' }}>
                    Curved / Parametric Letters ({CURVED_LETTERS.length})
                  </div>
                  <div className="art-shape-tabs" style={{ flexWrap: 'wrap' }}>
                    {CURVED_LETTERS.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        className={`art-shape-pill ${selectedLetter === ch ? 'active' : ''}`}
                        style={{ minWidth: '34px', padding: '5px 8px' }}
                        onClick={() => {
                          setSelectedLetter(ch);
                          setActiveFontPreset('original');
                        }}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>

                  {baseSpec.kind === 'curved' && m1Step === 2 && (
                    <div style={{ marginTop: '12px' }}>
                      <ArtSlider
                        label="Parametric Curve Samples (n)"
                        valueDisplay={`${curveSamples} pts`}
                        value={curveSamples}
                        min={6}
                        max={32}
                        step={2}
                        onChange={(v) => setCurveSamples(v)}
                        ariaLabel="Curve Samples"
                      />
                      <ArtSlider
                        label="Horizontal Radius (a)"
                        valueDisplay={formatCoord(ellipseA, 2)}
                        value={ellipseA}
                        min={0.8}
                        max={2.5}
                        step={0.1}
                        onChange={(v) => setEllipseA(v)}
                        ariaLabel="Ellipse Semi Axis a"
                      />
                      <ArtSlider
                        label="Vertical Radius (b)"
                        valueDisplay={formatCoord(ellipseB, 2)}
                        value={ellipseB}
                        min={0.8}
                        max={2.5}
                        step={0.1}
                        onChange={(v) => setEllipseB(v)}
                        ariaLabel="Ellipse Semi Axis b"
                      />
                    </div>
                  )}

                  {m1Step === 3 && (
                    <div style={{ marginTop: '12px' }}>
                      <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--art-text-muted)', marginBottom: '6px' }}>
                        Font Style Presets (Applies Matrix Transform to {baseSpec.letter})
                      </div>
                      <div className="art-shape-tabs">
                        {FONT_STYLE_PRESETS.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            className={`art-shape-pill ${activeFontPreset === preset.id ? 'active' : ''}`}
                            onClick={() => handleSelectFontPreset(preset.id)}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {m1Step === 4 && (
                <div className="art-card">
                  <div className="art-card-header">
                    <h2 className="art-card-title">Thick Bold Letter Parameters</h2>
                    <button
                      type="button"
                      className="art-btn primary"
                      onClick={() => {
                        setThickLetter('E');
                        setThickParams(DEFAULT_THICK_E_PARAMS);
                      }}
                    >
                      Reset PDF Bold E
                    </button>
                  </div>
                  <div className="art-shape-tabs" style={{ marginBottom: '10px' }}>
                    {['E', 'L', 'F', 'T'].map((ch) => (
                      <button
                        key={`thick-${ch}`}
                        type="button"
                        className={`art-shape-pill ${thickLetter === ch ? 'active' : ''}`}
                        onClick={() => setThickLetter(ch)}
                      >
                        Bold {ch}
                      </button>
                    ))}
                  </div>
                  <ArtSlider
                    label="Stroke Thickness (t)"
                    valueDisplay={formatCoord(thickParams.thickness, 2)}
                    value={thickParams.thickness}
                    min={0.3}
                    max={1.8}
                    step={0.05}
                    onChange={(v) => setThickParams((p) => ({ ...p, thickness: v }))}
                    ariaLabel="Stroke Thickness t"
                  />
                  <ArtSlider
                    label="Height (H)"
                    valueDisplay={formatCoord(thickParams.height, 2)}
                    value={thickParams.height}
                    min={4}
                    max={9}
                    step={0.5}
                    onChange={(v) => setThickParams((p) => ({ ...p, height: v }))}
                    ariaLabel="Bold Letter Height"
                  />
                  <ArtSlider
                    label="Width (W)"
                    valueDisplay={formatCoord(thickParams.width, 2)}
                    value={thickParams.width}
                    min={3}
                    max={8}
                    step={0.5}
                    onChange={(v) => setThickParams((p) => ({ ...p, width: v }))}
                    ariaLabel="Bold Letter Width"
                  />
                  {(thickLetter === 'E' || thickLetter === 'F') && (
                    <ArtSlider
                      label="Middle Arm Length"
                      valueDisplay={formatCoord(thickParams.middleArm, 2)}
                      value={thickParams.middleArm}
                      min={1.5}
                      max={thickParams.width}
                      step={0.25}
                      onChange={(v) => setThickParams((p) => ({ ...p, middleArm: v }))}
                      ariaLabel="Middle Arm Length"
                    />
                  )}
                </div>
              )}

              {/* Matrix & Connectivity Card */}
              <div className="art-card">
                <div className="art-card-header">
                  <h2 className="art-card-title">
                    {m1Step === 4
                      ? `Bold Matrix ${thickSpec.letter} (2 × ${thickSpec.matrix[0].length})`
                      : `Coordinate Matrix ${baseSpec.letter} (2 × ${activeM1Matrix[0].length}) & Connectivity`}
                  </h2>
                </div>

                {m1Step === 4 ? (
                  <>
                    <div className="art-matrix-formula-box">
                      <MathView math={formatMatrixLatex(thickSpec.matrix, thickSpec.letter, 12)} displayMode={true} />
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--art-text-muted)', marginTop: '8px' }}>
                      Closed boundary polygon connecting <code>P₁ → P₂ → … → P{thickSpec.matrix[0].length} → P₁</code>.
                      Default <strong>E</strong> gives height 7, width 5, thickness 1, middle arm 4.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="art-matrix-formula-box">
                      {baseSpec.parametricNote && (
                        <MathView math={baseSpec.parametricNote} displayMode={true} />
                      )}
                      <MathView math={formatMatrixLatex(activeM1Matrix, baseSpec.letter, 7)} displayMode={true} />
                    </div>

                    <div style={{ marginTop: '10px', fontSize: '0.78rem', color: 'var(--art-text-muted)' }}>
                      <strong>Connectivity (Edges):</strong>{' '}
                      {baseSpec.strokes.map((st, idx) => (
                        <span key={`st-${idx}`} style={{ marginRight: '10px' }}>
                          <code>
                            S{idx + 1}: {st.map((i) => `P${i + 1}`).join('→')}
                          </code>
                        </span>
                      ))}
                    </div>

                    {/* Editable Table in Step 3, Read-Only Table in Steps 1-2 */}
                    <div className="art-matrix-table-wrap" style={{ marginTop: '10px', maxHeight: '190px' }}>
                      <table className="art-matrix-table">
                        <thead>
                          <tr>
                            <th>Coord</th>
                            {activeM1Matrix[0].slice(0, m1Step === 3 ? 16 : 10).map((_, i) => (
                              <th key={`mh-${i}`}>P{i + 1}</th>
                            ))}
                            {activeM1Matrix[0].length > (m1Step === 3 ? 16 : 10) && <th>…</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {[0, 1].map((rowIdx) => (
                            <tr key={`mr-${rowIdx}`}>
                              <th>{rowIdx === 0 ? 'x' : 'y'}</th>
                              {activeM1Matrix[rowIdx].slice(0, m1Step === 3 ? 16 : 10).map((val, colIdx) => (
                                <td key={`mc-${rowIdx}-${colIdx}`}>
                                  {m1Step === 3 ? (
                                    <input
                                      type="number"
                                      step="0.2"
                                      value={val}
                                      aria-label={`Letter ${baseSpec.letter} row ${rowIdx + 1} P${colIdx + 1}`}
                                      onChange={(e) => handleEditFontCell(rowIdx, colIdx, e.target.value)}
                                      style={{
                                        width: '54px',
                                        padding: '3px 4px',
                                        borderRadius: '5px',
                                        border: '1px solid var(--art-border)',
                                        background: 'var(--art-surface-board)',
                                        color: 'var(--art-text-main)',
                                        fontFamily: 'monospace',
                                        fontSize: '0.78rem',
                                        textAlign: 'center'
                                      }}
                                    />
                                  ) : (
                                    formatCoord(val, 2)
                                  )}
                                </td>
                              ))}
                              {activeM1Matrix[rowIdx].length > (m1Step === 3 ? 16 : 10) && <td>…</td>}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </>
          )}

          {/* MODULE 2 CONTROLS */}
          {activeModule === 2 && (
            <>
              <div className="art-card">
                <div className="art-card-header">
                  <h2 className="art-card-title">Letter & Transformation Controls</h2>
                  <button
                    type="button"
                    className={`art-btn ${m2CentreOrigin ? 'primary' : ''}`}
                    style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                    onClick={() => setM2CentreOrigin((c) => !c)}
                  >
                    {m2CentreOrigin ? 'Origin-Centred ✓' : 'Corner Aligned'}
                  </button>
                </div>

                {/* Compact A-Z Picker */}
                <div className="art-shape-tabs" style={{ marginBottom: '12px', flexWrap: 'wrap' }}>
                  {ALL_LETTERS.map((ch) => (
                    <button
                      key={`m2-${ch}`}
                      type="button"
                      className={`art-shape-pill ${m2Letter === ch ? 'active' : ''}`}
                      style={{ minWidth: '30px', padding: '4px 7px', fontSize: '0.75rem' }}
                      onClick={() => setM2Letter(ch)}
                    >
                      {ch}
                    </button>
                  ))}
                </div>

                {(m2Step === 1 || m2Step === 5) && (
                  <>
                    <ArtSlider
                      label="Horizontal Scaling (sₓ)"
                      valueDisplay={formatCoord(m2ScaleX, 2)}
                      value={m2ScaleX}
                      min={0.3}
                      max={2.0}
                      step={0.05}
                      onChange={(v) => setM2ScaleX(v)}
                      ariaLabel="Horizontal Scale sx"
                    />
                    <ArtSlider
                      label="Vertical Scaling (sᵧ)"
                      valueDisplay={formatCoord(m2ScaleY, 2)}
                      value={m2ScaleY}
                      min={0.3}
                      max={2.0}
                      step={0.05}
                      onChange={(v) => setM2ScaleY(v)}
                      ariaLabel="Vertical Scale sy"
                    />
                  </>
                )}

                {(m2Step === 2 || m2Step === 5) && (
                  <ArtSlider
                    label="Rotation Angle (θ)"
                    valueDisplay={`${m2RotDeg}°`}
                    value={m2RotDeg}
                    min={0}
                    max={360}
                    step={5}
                    onChange={(v) => setM2RotDeg(v)}
                    ariaLabel="Rotation Angle theta"
                  />
                )}

                {(m2Step === 3 || m2Step === 5) && (
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--art-text-muted)', marginBottom: '6px' }}>
                      Reflection Axis
                    </div>
                    <div className="art-shape-tabs">
                      {[
                        { id: 'none', label: 'Identity (I)' },
                        { id: 'x', label: 'x-axis (Mₓ)' },
                        { id: 'y', label: 'y-axis (M_y)' },
                        { id: 'y=x', label: 'Line y = x' }
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`art-shape-pill ${m2ReflectAxis === opt.id ? 'active' : ''}`}
                          onClick={() => setM2ReflectAxis(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    {m2Step === 3 && (
                      <div
                        style={{
                          marginTop: '10px',
                          padding: '10px',
                          borderRadius: '10px',
                          background: m2TransformData.isInvariant ? 'rgba(69, 208, 158, 0.14)' : 'rgba(245, 158, 11, 0.12)',
                          border: `1px solid ${m2TransformData.isInvariant ? 'rgba(69, 208, 158, 0.45)' : 'rgba(245, 158, 11, 0.35)'}`,
                          fontSize: '0.8rem'
                        }}
                      >
                        <strong>Symmetry Check:</strong> Centred letter <strong>{m2Letter}</strong> is{' '}
                        <strong>{m2TransformData.isInvariant ? 'UNCHANGED (Symmetric ✓)' : 'CHANGED (Asymmetric)'}</strong>{' '}
                        under <code>{m2ReflectAxis === 'none' ? 'I' : `M_${m2ReflectAxis}`}</code>. Try vertical-symmetry
                        letters <code>A, H, M, T, U, V, W, X, Y</code> under <strong>y-axis</strong>!
                      </div>
                    )}
                  </div>
                )}

                {(m2Step === 4 || m2Step === 5) && (
                  <>
                    <ArtSlider
                      label="Horizontal Shear (hₓ — Italic / Slant)"
                      valueDisplay={formatCoord(m2ShearX, 2)}
                      value={m2ShearX}
                      min={-1.0}
                      max={1.0}
                      step={0.05}
                      onChange={(v) => setM2ShearX(v)}
                      ariaLabel="Horizontal Shear hx"
                    />
                    <ArtSlider
                      label="Vertical Shear (hᵧ)"
                      valueDisplay={formatCoord(m2ShearY, 2)}
                      value={m2ShearY}
                      min={-1.0}
                      max={1.0}
                      step={0.05}
                      onChange={(v) => setM2ShearY(v)}
                      ariaLabel="Vertical Shear hy"
                    />
                  </>
                )}

                {m2Step === 5 && (
                  <div style={{ marginTop: '8px' }}>
                    <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--art-text-muted)', marginBottom: '6px' }}>
                      Commutativity Comparison Pair
                    </div>
                    <div className="art-shape-tabs">
                      {[
                        { id: 'rot-scale', label: 'Rotate ↔ Scale' },
                        { id: 'shear-rot', label: 'Shear ↔ Rotate' },
                        { id: 'reflect-scale', label: 'Reflect ↔ Scale' },
                        { id: 'full-chain', label: 'Full Chain ↔ Reverse' }
                      ].map((cp) => (
                        <button
                          key={cp.id}
                          type="button"
                          className={`art-shape-pill ${commutePair === cp.id ? 'active' : ''}`}
                          onClick={() => setCommutePair(cp.id)}
                        >
                          {cp.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Matrix & Exploration Verdict Card */}
              <div className="art-card">
                <div className="art-card-header">
                  <h2 className="art-card-title">
                    {m2Step === 5 ? 'Commutativity & Geometry Properties' : 'Operator Matrix T'}
                  </h2>
                </div>
                <div className="art-matrix-formula-box">
                  <MathView math={format2x2Latex(m2TransformData.primaryM, 'T_1')} displayMode={true} />
                  {m2Step === 5 && m2TransformData.secondaryM && (
                    <MathView math={format2x2Latex(m2TransformData.secondaryM, 'T_2')} displayMode={true} />
                  )}
                </div>

                {m2Step === 5 && m2TransformData.commuteInfo ? (
                  <div style={{ marginTop: '10px', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div>
                      <strong>1. Is Order Commutative (T₁ = T₂)?</strong>{' '}
                      <span style={{ color: m2TransformData.commuteInfo.isCommutative ? '#45D09E' : '#F59E0B', fontWeight: 700 }}>
                        {m2TransformData.commuteInfo.isCommutative
                          ? 'Yes (Matrices Match)'
                          : `No — ||T₁ - T₂|| = ${m2TransformData.commuteInfo.frobeniusDiff}`}
                      </span>
                    </div>
                    <div>
                      <strong>2. Does it Preserve Area (|det T₁| = 1)?</strong>{' '}
                      <code>
                        |det| = {formatCoord(Math.abs(m2TransformData.commuteInfo.determinant), 2)} →{' '}
                        {m2TransformData.commuteInfo.preservesArea ? 'Area Preserved ✓' : 'Area Scaled'}
                      </code>
                    </div>
                    <div>
                      <strong>3. Does it Preserve Shape (T₁ᵀT₁ = I)?</strong>{' '}
                      <code>{m2TransformData.commuteInfo.preservesShape ? 'Congruent Shape ✓' : 'Shape Stretched / Sheared'}</code>
                    </div>
                  </div>
                ) : (
                  <div style={{ marginTop: '10px', fontSize: '0.8rem', color: 'var(--art-text-muted)' }}>
                    Area factor <code>|det(T)| = {formatCoord(Math.abs(m2TransformData.determinant), 3)}</code> · Angles &
                    distances stay congruent only when <code>T</code> is orthogonal (Rotation or Reflection).
                  </div>
                )}
              </div>
            </>
          )}

          {/* MODULE 3 CONTROLS */}
          {activeModule === 3 && (
            <>
              <div className="art-card">
                <div className="art-card-header">
                  <h2 className="art-card-title">Reflected Letter Logo Builder</h2>
                </div>

                <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--art-text-muted)', marginBottom: '6px' }}>
                  Select Base Letter (Monogram Source)
                </div>
                <div className="art-shape-tabs" style={{ marginBottom: '12px', flexWrap: 'wrap' }}>
                  {ALL_LETTERS.map((ch) => (
                    <button
                      key={`logo-${ch}`}
                      type="button"
                      className={`art-shape-pill ${logoLetter === ch ? 'active' : ''}`}
                      style={{ minWidth: '30px', padding: '4px 7px', fontSize: '0.75rem' }}
                      onClick={() => setLogoLetter(ch)}
                    >
                      {ch}
                    </button>
                  ))}
                </div>

                <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--art-text-muted)', marginBottom: '6px' }}>
                  Reflection Symmetry Mode
                </div>
                <div className="art-shape-tabs" style={{ marginBottom: '12px' }}>
                  {[
                    { id: 'horizontal', label: 'Horizontal Mirror (M_y)' },
                    { id: 'vertical', label: 'Vertical Mirror (Mₓ)' },
                    { id: 'quad', label: '4-Way Kaleidoscope' }
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      className={`art-shape-pill ${mirrorMode === mode.id ? 'active' : ''}`}
                      onClick={() => setMirrorMode(mode.id)}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <ArtSlider
                  label="Separation Distance Between Original & Reflected (d)"
                  valueDisplay={formatCoord(logoDistance, 2)}
                  value={logoDistance}
                  min={-0.8}
                  max={4.5}
                  step={0.1}
                  onChange={(v) => setLogoDistance(v)}
                  ariaLabel="Separation Distance between reflected letters"
                />
                <ArtSlider
                  label="Logo Scale"
                  valueDisplay={`${formatCoord(logoScale, 2)}×`}
                  value={logoScale}
                  min={0.5}
                  max={1.6}
                  step={0.05}
                  onChange={(v) => setLogoScale(v)}
                  ariaLabel="Logo Scale"
                />
                <ArtSlider
                  label="Stylistic Italic Slant (hₓ)"
                  valueDisplay={formatCoord(logoSlant, 2)}
                  value={logoSlant}
                  min={-0.5}
                  max={0.5}
                  step={0.05}
                  onChange={(v) => setLogoSlant(v)}
                  ariaLabel="Logo Slant"
                />
              </div>

              <div className="art-card">
                <div className="art-card-header">
                  <h2 className="art-card-title">Concatenated Logo Matrix M_logo</h2>
                </div>
                <div className="art-matrix-formula-box">
                  <MathView
                    math={
                      mirrorMode === 'quad'
                        ? `M_{\\text{logo}} = \\begin{bmatrix} L_1 & M_y L_1 & M_x L_1 & -L_1 \\end{bmatrix} \\in \\mathbb{R}^{2 \\times ${logoData.totalColumns}}`
                        : mirrorMode === 'vertical'
                          ? `M_{\\text{logo}} = \\begin{bmatrix} L_1 & M_x L_1 \\end{bmatrix} \\in \\mathbb{R}^{2 \\times ${logoData.totalColumns}}`
                          : `M_{\\text{logo}} = \\begin{bmatrix} L_1 & M_y L_1 \\end{bmatrix} \\in \\mathbb{R}^{2 \\times ${logoData.totalColumns}}`
                    }
                    displayMode={true}
                  />
                  <MathView math={formatMatrixLatex(logoData.logoMatrix, 'M_{\\text{logo}}', 6)} displayMode={true} />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
