import React, { useMemo, useRef, useState } from 'react';
import { MathView } from '../../../shared/ui/MathView.jsx';
import { formatCoord } from '../../math/shapes.js';
import ArtSlider from '../../components/ArtSlider.jsx';
import { stabilizeSquareGridViewport } from '../../utils/gridViewport.js';
import { ALL_LETTERS, getMatrixBounds } from '../../math/logoLens.js';
import {
  buildReflectedTranslatedLogo,
  buildRotationRepetitionLogo,
  buildShadowLogo,
  buildChanelCLogo,
  buildTiltedReflectedELogo,
  buildDualGlyphLogo
} from '../../math/logoLensStudio.js';
import {
  LOGO_PAD,
  LOGO_SVG_SIZE,
  LogoGridAxes,
  buildPolylinePoints,
  formatMatrixLatex
} from './LogoPlotHelpers.jsx';

const M3_STEPS = [
  { id: 1, pill: '1 · Reflect Copy', desc: 'Step 1: Reflect a letter across the y-axis (or x-axis / y=x) and retain both A and A\'.' },
  { id: 2, pill: '2 · Translate A₂', desc: 'Step 2: Move the reflected letter with translation matrix T = t1ᵀ so A₂ = M_y A + t1ᵀ.' },
  { id: 3, pill: '3 · Rotation Repeat', desc: 'Step 3: Retain n equally spaced rotated copies A_k = R(2πk/n) A to form radial logos.' },
  { id: 4, pill: '4 · Shadows & 3D', desc: 'Step 4: Explore Drop Shadow (A + t1ᵀ), Perspective Shadow (HSA + t1ᵀ), and 3D Extrusion (A + kt1ᵀ).' },
  { id: 5, pill: '5 · Monograms', desc: 'Step 5: Build monogram marks — All A–Z mirrors, Chanel-style C, Tilted & Reflected E, and Dual Letter (A+V).' }
];

const MONOGRAM_ACTS = [
  { id: 'act1', label: 'Act 1 · A–Z Concat' },
  { id: 'act2', label: 'Act 2 · Chanel C' },
  { id: 'act3', label: 'Act 3 · Tilted E' },
  { id: 'act4', label: 'Act 4 · Dual (A+V)' }
];

export default function LogoModule3View({ showGrid }) {
  const [step, setStep] = useState(1);
  const [letter, setLetter] = useState('A');
  const [reflectAxis, setReflectAxis] = useState('y');
  const [tx, setTx] = useState(4.0);
  const [ty, setTy] = useState(0);

  // Step 3 rotation repetition
  const [copies, setCopies] = useState(4);
  const [baseAngle, setBaseAngle] = useState(0);
  const [radialDist, setRadialDist] = useState(2.6);

  // Step 4 shadows
  const [shadowMode, setShadowMode] = useState('drop');
  const [shadowDx, setShadowDx] = useState(0.6);
  const [shadowDy, setShadowDy] = useState(-0.5);
  const [shadowLayers, setShadowLayers] = useState(10);
  const [shadowShear, setShadowShear] = useState(0.55);
  const [shadowOpacity, setShadowOpacity] = useState(0.5);
  const [shadowColor, setShadowColor] = useState('#1E293B');

  // Step 5 Monograms
  const [monoAct, setMonoAct] = useState('act2');
  const [cRadius, setCRadius] = useState(2.0);
  const [cSamples, setCSamples] = useState(18);
  const [cOpening, setCOpening] = useState(45);
  const [cSep, setCSep] = useState(1.9);
  const [cThick, setCThick] = useState(6);

  const [eAngle, setEAngle] = useState(30);
  const [eShear, setEShear] = useState(0);
  const [eTx, setETx] = useState(4.4);
  const [eTy, setETy] = useState(0);
  const [eAboutCenter, setEAboutCenter] = useState(true);

  // Act 4 Dual letters
  const [dChar1, setDChar1] = useState('A');
  const [dChar2, setDChar2] = useState('V');
  const [dS1, setDS1] = useState(1.0);
  const [dS2, setDS2] = useState(1.0);
  const [dR1, setDR1] = useState(0);
  const [dR2, setDR2] = useState(0);
  const [dTx, setDTx] = useState(1.2);
  const [dTy, setDTy] = useState(0);
  const [dColor1, setDColor1] = useState('#38BDF8');
  const [dColor2, setDColor2] = useState('#F59E0B');

  const prevVp = useRef(null);

  const reflTransData = useMemo(
    () =>
      buildReflectedTranslatedLogo({
        letterId: letter,
        axis: reflectAxis,
        tx: step === 1 ? 0 : tx,
        ty: step === 1 ? 0 : ty,
        usePdfCoords: step <= 2
      }),
    [letter, reflectAxis, tx, ty, step]
  );

  const repData = useMemo(
    () => buildRotationRepetitionLogo({ letterId: letter, copies, angleDeg: baseAngle, radialDistance: radialDist }),
    [letter, copies, baseAngle, radialDist]
  );

  const shadowData = useMemo(
    () =>
      buildShadowLogo({
        letterId: letter,
        mode: shadowMode,
        dx: shadowDx,
        dy: shadowDy,
        layers: shadowLayers,
        shearX: shadowShear
      }),
    [letter, shadowMode, shadowDx, shadowDy, shadowLayers, shadowShear]
  );

  const chanelData = useMemo(
    () => buildChanelCLogo({ radius: cRadius, samples: cSamples, openingHalfDeg: cOpening, separationTx: cSep }),
    [cRadius, cSamples, cOpening, cSep]
  );

  const tiltedEData = useMemo(
    () => buildTiltedReflectedELogo({ angleDeg: eAngle, shearX: eShear, tx: eTx, ty: eTy, aboutCenter: eAboutCenter }),
    [eAngle, eShear, eTx, eTy, eAboutCenter]
  );

  const dualData = useMemo(
    () =>
      buildDualGlyphLogo({
        char1: dChar1,
        char2: dChar2,
        s1: dS1,
        r1: dR1,
        tx1: -dTx / 2,
        ty1: -dTy / 2,
        s2: dS2,
        r2: dR2,
        tx2: dTx / 2,
        ty2: dTy / 2
      }),
    [dChar1, dChar2, dS1, dS2, dR1, dR2, dTx, dTy]
  );

  const bounds = useMemo(() => {
    if (step === 1 || step === 2) {
      const xs = [...reflTransData.original[0], ...reflTransData.transformed[0]];
      const ys = [...reflTransData.original[1], ...reflTransData.transformed[1]];
      return {
        minX: Math.min(-6, ...xs),
        maxX: Math.max(6, ...xs),
        minY: Math.min(-1, ...ys),
        maxY: Math.max(6, ...ys)
      };
    }
    if (step === 3) {
      const xs = repData.items.flatMap((it) => it.matrix[0]);
      const ys = repData.items.flatMap((it) => it.matrix[1]);
      return {
        minX: Math.min(-5, ...xs),
        maxX: Math.max(5, ...xs),
        minY: Math.min(-5, ...ys),
        maxY: Math.max(5, ...ys)
      };
    }
    if (step === 4) {
      const xs = [...shadowData.original[0], ...shadowData.shadowLayers.flatMap((l) => l.matrix[0])];
      const ys = [...shadowData.original[1], ...shadowData.shadowLayers.flatMap((l) => l.matrix[1])];
      return { minX: Math.min(-3.5, ...xs), maxX: Math.max(3.5, ...xs), minY: Math.min(-3.5, ...ys), maxY: Math.max(3.5, ...ys) };
    }
    if (monoAct === 'act2') {
      const b = getMatrixBounds(chanelData.concatenated);
      return { minX: Math.min(-4, b.minX), maxX: Math.max(4, b.maxX), minY: Math.min(-3, b.minY), maxY: Math.max(3, b.maxY) };
    }
    if (monoAct === 'act3') {
      const b = getMatrixBounds(tiltedEData.concatenated);
      return { minX: Math.min(-5, b.minX), maxX: Math.max(6, b.maxX), minY: Math.min(-4, b.minY), maxY: Math.max(5, b.maxY) };
    }
    if (monoAct === 'act4') {
      return {
        minX: Math.min(-4.5, dualData.bounds.minX),
        maxX: Math.max(4.5, dualData.bounds.maxX),
        minY: Math.min(-4, dualData.bounds.minY),
        maxY: Math.max(4, dualData.bounds.maxY)
      };
    }
    const xs = [...reflTransData.original[0], ...reflTransData.transformed[0]];
    const ys = [...reflTransData.original[1], ...reflTransData.transformed[1]];
    return { minX: Math.min(-6, ...xs), maxX: Math.max(6, ...xs), minY: Math.min(-2, ...ys), maxY: Math.max(6, ...ys) };
  }, [step, monoAct, reflTransData, repData, shadowData, chanelData, tiltedEData, dualData]);

  const viewport = useMemo(() => {
    const next = stabilizeSquareGridViewport(prevVp.current, bounds, {
      minSpan: step <= 2 ? 12 : 8.5,
      marginRatio: 0.12,
      centerOrigin: step >= 3 && !(step === 5 && monoAct === 'act1'),
      resetKey: `m3-${step}-${monoAct}`
    });
    prevVp.current = next;
    return next;
  }, [bounds, step, monoAct]);

  const activeDesc =
    step === 5 && monoAct === 'act2'
      ? 'Monogram Activity 2: Construct letter C from circle arc 45° ≤ θ ≤ 315°, reflect C′ = M_y C, translate C₂ = M_y C + t1ᵀ, and join L = [C₁ | C₂].'
      : step === 5 && monoAct === 'act3'
        ? 'Monogram Activity 3: Combine rotation/shearing with reflection E₁ = R(θ) H E, E₂ = M_y E₁ + t1ᵀ.'
        : step === 5 && monoAct === 'act4'
          ? 'Monogram Activity 4: Transform any two letters independently (A′ = R₁S₁A + T₁, V′ = R₂S₂V + T₂) into overlapping or interlocking marks.'
          : M3_STEPS[step - 1].desc;

  return (
    <>
      <div className="art-shape-tabs" style={{ marginBottom: '12px', flexWrap: 'wrap' }}>
        {M3_STEPS.map((s) => (
          <button
            key={`m3s-${s.id}`}
            type="button"
            className={`art-shape-pill ${step === s.id ? 'active' : ''}`}
            onClick={() => setStep(s.id)}
          >
            {s.pill}
          </button>
        ))}
      </div>
      <div className="art2-step-banner" style={{ marginBottom: '14px' }}>
        <div className="art2-step-title">Module 3: From Letters to Letter-Based Logos</div>
        <p className="art-header-desc" style={{ margin: '4px 0 0' }}>{activeDesc}</p>
      </div>

      <div className="art-workbench-grid">
        {/* Left: SVG Plot */}
        <div className="art-card">
          <div className="art-card-header">
            <h2 className="art-card-title">
              {step === 1 && `Reflected Pair (${letter} & ${letter}′)`}
              {step === 2 && `Translated Mirror (${letter}₂ = M_${reflectAxis} ${letter} + t1ᵀ)`}
              {step === 3 && `Rotational Repetition (${copies} copies of ${letter})`}
              {step === 4 && `${shadowMode.toUpperCase()} Shadow Logo (${letter})`}
              {step === 5 && `Monogram Studio · ${MONOGRAM_ACTS.find((a) => a.id === monoAct)?.label}`}
            </h2>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <LogoGridAxes viewport={viewport} showGrid={showGrid} ariaLabel="Module 3 Letter Logos Plot">
              {({ toSvgX, toSvgY }) => (
                <>
                  {/* Steps 1, 2 & Step 5 Act 1 */}
                  {(step === 1 || step === 2 || (step === 5 && monoAct === 'act1')) && (
                    <g>
                      {reflectAxis !== 'none' && (
                        <line
                          x1={toSvgX(reflectAxis === 'y' ? 0 : viewport.minX)}
                          y1={toSvgY(reflectAxis === 'x' ? 0 : reflectAxis === 'y=x' ? viewport.minX : viewport.maxY)}
                          x2={toSvgX(reflectAxis === 'y' ? 0 : viewport.maxX)}
                          y2={toSvgY(reflectAxis === 'x' ? 0 : reflectAxis === 'y=x' ? viewport.maxX : viewport.minY)}
                          stroke="#F472B6"
                          strokeWidth={1.6}
                          strokeDasharray="6 4"
                        />
                      )}
                      {reflTransData.strokes.map((st, idx) => (
                        <polyline
                          key={`o-${idx}`}
                          points={buildPolylinePoints(reflTransData.original, st, toSvgX, toSvgY)}
                          fill="none"
                          stroke="#38BDF8"
                          strokeWidth={4}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ))}
                      {reflTransData.strokes.map((st, idx) => (
                        <polyline
                          key={`t-${idx}`}
                          points={buildPolylinePoints(reflTransData.transformed, st, toSvgX, toSvgY)}
                          fill="none"
                          stroke="#F59E0B"
                          strokeWidth={4}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ))}
                    </g>
                  )}

                  {/* Step 3: Rotational Repetition */}
                  {step === 3 &&
                    repData.items.map((item, idx) => (
                      <g key={`rep-${item.k}`}>
                        {item.strokes.map((st, sIdx) => (
                          <polyline
                            key={`rs-${sIdx}`}
                            points={buildPolylinePoints(item.matrix, st, toSvgX, toSvgY)}
                            fill="none"
                            stroke={idx === 0 ? '#38BDF8' : '#45D09E'}
                            strokeWidth={3.5}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ))}
                      </g>
                    ))}

                  {/* Step 4: Shadows & 3D Extrusion */}
                  {step === 4 && (
                    <g>
                      {shadowData.shadowLayers.map((layer) =>
                        layer.strokes.map((st, sIdx) => (
                          <polyline
                            key={`sh-${layer.k}-${sIdx}`}
                            points={buildPolylinePoints(layer.matrix, st, toSvgX, toSvgY)}
                            fill="none"
                            stroke={shadowColor}
                            strokeOpacity={shadowMode === 'extrusion' ? layer.opacity : shadowOpacity}
                            strokeWidth={6}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ))
                      )}
                      {shadowData.strokes.map((st, sIdx) => (
                        <polyline
                          key={`fg-${sIdx}`}
                          points={buildPolylinePoints(shadowData.original, st, toSvgX, toSvgY)}
                          fill="none"
                          stroke="#38BDF8"
                          strokeWidth={6}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ))}
                    </g>
                  )}

                  {/* Step 5 Act 2: Chanel C */}
                  {step === 5 && monoAct === 'act2' && (
                    <g>
                      {chanelData.strokes.map((st, i) => (
                        <React.Fragment key={`cc-${i}`}>
                          <polyline
                            points={buildPolylinePoints(chanelData.C1, st, toSvgX, toSvgY)}
                            fill="none"
                            stroke="#38BDF8"
                            strokeWidth={cThick}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <polyline
                            points={buildPolylinePoints(chanelData.C2, st, toSvgX, toSvgY)}
                            fill="none"
                            stroke="#F59E0B"
                            strokeWidth={cThick}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </React.Fragment>
                      ))}
                    </g>
                  )}

                  {/* Step 5 Act 3: Tilted & Reflected E */}
                  {step === 5 && monoAct === 'act3' && (
                    <g>
                      <polygon
                        points={buildPolylinePoints(tiltedEData.E1, tiltedEData.strokes[0], toSvgX, toSvgY)}
                        fill="rgba(56, 189, 248, 0.72)"
                        stroke="#38BDF8"
                        strokeWidth={2}
                      />
                      <polygon
                        points={buildPolylinePoints(tiltedEData.E2, tiltedEData.strokes[0], toSvgX, toSvgY)}
                        fill="rgba(69, 208, 158, 0.72)"
                        stroke="#45D09E"
                        strokeWidth={2}
                      />
                    </g>
                  )}

                  {/* Step 5 Act 4: Dual Glyph A+V Monogram */}
                  {step === 5 && monoAct === 'act4' && (
                    <g>
                      {dualData.glyph1.strokes.map((st, i) => (
                        <polyline
                          key={`d1-${i}`}
                          points={buildPolylinePoints(dualData.glyph1.matrix, st, toSvgX, toSvgY)}
                          fill="none"
                          stroke={dColor1}
                          strokeWidth={5.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ))}
                      {dualData.glyph2.strokes.map((st, i) => (
                        <polyline
                          key={`d2-${i}`}
                          points={buildPolylinePoints(dualData.glyph2.matrix, st, toSvgX, toSvgY)}
                          fill="none"
                          stroke={dColor2}
                          strokeWidth={5.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ))}
                    </g>
                  )}
                </>
              )}
            </LogoGridAxes>
          </div>
        </div>

        {/* Right: Controls & Math */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="art-card">
            <div className="art-card-header">
              <h2 className="art-card-title">
                {step === 5 ? 'Monogram Activity Selector & Sliders' : `Step ${step} Parameters`}
              </h2>
            </div>

            {step === 5 && (
              <div className="art-shape-tabs" style={{ marginBottom: '12px', flexWrap: 'wrap' }}>
                {MONOGRAM_ACTS.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    className={`art-shape-pill ${monoAct === act.id ? 'active' : ''}`}
                    onClick={() => setMonoAct(act.id)}
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            )}

            {/* Letter Picker for Steps 1-4 & Act 1 */}
            {(step <= 4 || (step === 5 && monoAct === 'act1')) && (
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--art-text-muted)', marginBottom: '4px' }}>
                  Select Letter (A–Z · Non-symmetric like C, E, F, R, P make striking logos)
                </div>
                <div className="art-shape-tabs" style={{ flexWrap: 'wrap' }}>
                  {ALL_LETTERS.map((ch) => (
                    <button
                      key={`m3l-${ch}`}
                      type="button"
                      className={`art-shape-pill ${letter === ch ? 'active' : ''}`}
                      style={{ minWidth: '30px', padding: '4px 7px', fontSize: '0.74rem' }}
                      onClick={() => setLetter(ch)}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1 & 2 & Act 1 Mirror & Translation Controls */}
            {(step === 1 || step === 2 || (step === 5 && monoAct === 'act1')) && (
              <>
                <div className="art-shape-tabs" style={{ marginBottom: '10px' }}>
                  {[
                    { id: 'y', label: 'M_y (y-axis)' },
                    { id: 'x', label: 'Mₓ (x-axis)' },
                    { id: 'y=x', label: 'M_{y=x}' }
                  ].map((ax) => (
                    <button
                      key={ax.id}
                      type="button"
                      className={`art-shape-pill ${reflectAxis === ax.id ? 'active' : ''}`}
                      onClick={() => setReflectAxis(ax.id)}
                    >
                      {ax.label}
                    </button>
                  ))}
                </div>
                {(step === 2 || (step === 5 && monoAct === 'act1')) && (
                  <>
                    <ArtSlider label="Horizontal Translation (tₓ)" valueDisplay={formatCoord(tx, 2)} value={tx} min={-4} max={8} step={0.5} onChange={setTx} ariaLabel="Horizontal Translation tx" />
                    <ArtSlider label="Vertical Translation (tᵧ)" valueDisplay={formatCoord(ty, 2)} value={ty} min={-4} max={4} step={0.5} onChange={setTy} ariaLabel="Vertical Translation ty" />
                  </>
                )}
              </>
            )}

            {/* Step 3 Controls */}
            {step === 3 && (
              <>
                <ArtSlider label="Number of Copies (n)" valueDisplay={`${copies}`} value={copies} min={2} max={12} step={1} onChange={setCopies} ariaLabel="Copies n" />
                <ArtSlider label="Rotation Offset (θ)" valueDisplay={`${baseAngle}°`} value={baseAngle} min={0} max={360} step={5} onChange={setBaseAngle} ariaLabel="Base Angle" />
                <ArtSlider label="Distance from Centre (d)" valueDisplay={formatCoord(radialDist, 2)} value={radialDist} min={0.5} max={4.5} step={0.1} onChange={setRadialDist} ariaLabel="Distance from Centre" />
              </>
            )}

            {/* Step 4 Controls */}
            {step === 4 && (
              <>
                <div className="art-shape-tabs" style={{ marginBottom: '10px' }}>
                  {[
                    { id: 'drop', label: 'Drop Shadow (Act A)' },
                    { id: 'perspective', label: 'Perspective (Act B)' },
                    { id: 'extrusion', label: '3D Extrusion (Act C)' }
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={`art-shape-pill ${shadowMode === m.id ? 'active' : ''}`}
                      onClick={() => setShadowMode(m.id)}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <ArtSlider label="Shadow Offset Δx" valueDisplay={formatCoord(shadowDx, 2)} value={shadowDx} min={-2} max={2} step={0.05} onChange={setShadowDx} ariaLabel="Shadow dx" />
                <ArtSlider label="Shadow Offset Δy" valueDisplay={formatCoord(shadowDy, 2)} value={shadowDy} min={-2} max={2} step={0.05} onChange={setShadowDy} ariaLabel="Shadow dy" />
                <ArtSlider label="Opacity" valueDisplay={formatCoord(shadowOpacity, 2)} value={shadowOpacity} min={0.15} max={0.9} step={0.05} onChange={setShadowOpacity} ariaLabel="Shadow opacity" />
                {shadowMode === 'perspective' && (
                  <ArtSlider label="Perspective Shear (hₓ)" valueDisplay={formatCoord(shadowShear, 2)} value={shadowShear} min={-1.2} max={1.2} step={0.05} onChange={setShadowShear} ariaLabel="Perspective shear" />
                )}
                {shadowMode === 'extrusion' && (
                  <ArtSlider label="3D Extrusion Copies (k)" valueDisplay={`${shadowLayers}`} value={shadowLayers} min={3} max={20} step={1} onChange={setShadowLayers} ariaLabel="Extrusion layers" />
                )}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '6px' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--art-text-muted)' }}>Shadow Color:</span>
                  {['#1E293B', '#6366F1', '#DC2626', '#0F766E'].map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setShadowColor(col)}
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '999px',
                        background: col,
                        border: shadowColor === col ? '2px solid #F59E0B' : '1px solid #94A3B8',
                        cursor: 'pointer'
                      }}
                      aria-label={`Select shadow color ${col}`}
                    />
                  ))}
                </div>
              </>
            )}

            {/* Step 5 Act 2: Chanel C */}
            {step === 5 && monoAct === 'act2' && (
              <>
                <ArtSlider label="Radius (r)" valueDisplay={formatCoord(cRadius, 2)} value={cRadius} min={1.0} max={2.8} step={0.1} onChange={setCRadius} ariaLabel="C radius" />
                <ArtSlider label="Angular Points (n)" valueDisplay={`${cSamples} pts`} value={cSamples} min={6} max={32} step={1} onChange={setCSamples} ariaLabel="C samples" />
                <ArtSlider label="Opening Angle Half-Gap" valueDisplay={`${cOpening}° (${cOpening}°..${360 - cOpening}°)`} value={cOpening} min={15} max={75} step={5} onChange={setCOpening} ariaLabel="C opening angle" />
                <ArtSlider label="Horizontal Separation (tₓ)" valueDisplay={formatCoord(cSep, 2)} value={cSep} min={-1.5} max={4.5} step={0.1} onChange={setCSep} ariaLabel="C separation" />
                <ArtSlider label="Stroke Thickness" valueDisplay={`${cThick} px`} value={cThick} min={2} max={14} step={1} onChange={setCThick} ariaLabel="C stroke thickness" />
              </>
            )}

            {/* Step 5 Act 3: Tilted E */}
            {step === 5 && monoAct === 'act3' && (
              <>
                <ArtSlider label="Tilt Rotation Angle (θ)" valueDisplay={`${eAngle}°`} value={eAngle} min={-60} max={60} step={5} onChange={setEAngle} ariaLabel="Tilt E angle" />
                <ArtSlider label="Horizontal Shear (hₓ)" valueDisplay={formatCoord(eShear, 2)} value={eShear} min={-0.7} max={0.7} step={0.05} onChange={setEShear} ariaLabel="Tilt E shear" />
                <ArtSlider label="Mirror Shift (tₓ)" valueDisplay={formatCoord(eTx, 2)} value={eTx} min={0} max={8} step={0.2} onChange={setETx} ariaLabel="Tilt E tx" />
                <ArtSlider label="Vertical Offset (tᵧ)" valueDisplay={formatCoord(eTy, 2)} value={eTy} min={-3} max={3} step={0.2} onChange={setETy} ariaLabel="Tilt E ty" />
                <button type="button" className={`art-btn ${eAboutCenter ? 'primary' : ''}`} onClick={() => setEAboutCenter((v) => !v)}>
                  Pivot: {eAboutCenter ? 'About Own Centre ✓' : 'About Origin (0,0)'}
                </button>
              </>
            )}

            {/* Step 5 Act 4: Dual Letter A+V */}
            {step === 5 && monoAct === 'act4' && (
              <>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px', alignItems: 'center' }}>
                  <label style={{ fontSize: '0.78rem' }}>
                    Letter 1:{' '}
                    <select value={dChar1} onChange={(e) => setDChar1(e.target.value)} className="art-btn" style={{ padding: '4px 8px' }}>
                      {ALL_LETTERS.map((c) => <option key={`dc1-${c}`} value={c}>{c}</option>)}
                    </select>
                  </label>
                  <label style={{ fontSize: '0.78rem' }}>
                    Letter 2:{' '}
                    <select value={dChar2} onChange={(e) => setDChar2(e.target.value)} className="art-btn" style={{ padding: '4px 8px' }}>
                      {ALL_LETTERS.map((c) => <option key={`dc2-${c}`} value={c}>{c}</option>)}
                    </select>
                  </label>
                  <button type="button" className="art-btn" onClick={() => { setDColor1('#38BDF8'); setDColor2('#F59E0B'); }}>Contrast Colors</button>
                  <button type="button" className="art-btn" onClick={() => { setDColor1('#38BDF8'); setDColor2('#38BDF8'); }}>Unified Color</button>
                </div>
                <ArtSlider label={`${dChar1} Scale (s₁) / Rotate (R₁)`} valueDisplay={`s=${formatCoord(dS1, 2)}, ${dR1}°`} value={dS1} min={0.5} max={1.6} step={0.05} onChange={setDS1} ariaLabel="Letter 1 scale" />
                <ArtSlider label={`${dChar1} Rotation R₁`} valueDisplay={`${dR1}°`} value={dR1} min={-180} max={180} step={5} onChange={setDR1} ariaLabel="Letter 1 rotation" />
                <ArtSlider label={`${dChar2} Scale (s₂)`} valueDisplay={`${formatCoord(dS2, 2)}`} value={dS2} min={0.5} max={1.6} step={0.05} onChange={setDS2} ariaLabel="Letter 2 scale" />
                <ArtSlider label={`${dChar2} Rotation R₂`} valueDisplay={`${dR2}°`} value={dR2} min={-180} max={180} step={5} onChange={setDR2} ariaLabel="Letter 2 rotation" />
                <ArtSlider label="Pair Horizontal Spacing" valueDisplay={formatCoord(dTx, 2)} value={dTx} min={-1} max={5} step={0.1} onChange={setDTx} ariaLabel="Pair horizontal spacing" />
                <ArtSlider label="Pair Vertical Stagger" valueDisplay={formatCoord(dTy, 2)} value={dTy} min={-2.5} max={2.5} step={0.1} onChange={setDTy} ariaLabel="Pair vertical stagger" />
              </>
            )}
          </div>

          {/* Mathematical Matrix Equation Card */}
          <div className="art-card">
            <div className="art-card-header">
              <h2 className="art-card-title">Logo Matrix Equation & Concatenation</h2>
            </div>
            <div className="art-matrix-formula-box">
              {(step === 1 || step === 2 || (step === 5 && monoAct === 'act1')) && (
                <>
                  <MathView
                    math={
                      step === 1
                        ? `A' = M_{${reflectAxis}} A, \\quad L = \\begin{bmatrix} A & A' \\end{bmatrix}`
                        : `A_2 = M_{${reflectAxis}} A + t\\mathbf{1}^T, \\quad t = \\begin{bmatrix} ${formatCoord(tx, 1)} \\\\ ${formatCoord(ty, 1)} \\end{bmatrix}, \\quad L = \\begin{bmatrix} A_1 & A_2 \\end{bmatrix}`
                    }
                    displayMode={true}
                  />
                  <MathView math={formatMatrixLatex(reflTransData.concatenated, 'L', 7)} displayMode={true} />
                </>
              )}
              {step === 3 && (
                <MathView
                  math={`A_k = R\\!\\left(${baseAngle}^\\circ + \\frac{2\\pi k}{${copies}}\\right) A, \\quad k = 0, \\dots, ${copies - 1}`}
                  displayMode={true}
                />
              )}
              {step === 4 && (
                <MathView
                  math={
                    shadowMode === 'drop'
                      ? `A_{\\text{shadow}} = A + t\\mathbf{1}^T`
                      : shadowMode === 'perspective'
                        ? `A_{\\text{shadow}} = H\\,S\\,A + t\\mathbf{1}^T`
                        : `A_k = A + k\\,t\\mathbf{1}^T, \\quad k = 1, \\dots, ${shadowLayers}`
                  }
                  displayMode={true}
                />
              )}
              {step === 5 && monoAct === 'act2' && (
                <>
                  <MathView math={`C_1 = C, \\quad C_2 = M_y C + t\\mathbf{1}^T, \\quad L = \\begin{bmatrix} C_1 & C_2 \\end{bmatrix}`} displayMode={true} />
                  <MathView math={formatMatrixLatex(chanelData.concatenated, 'L', 6)} displayMode={true} />
                </>
              )}
              {step === 5 && monoAct === 'act3' && (
                <>
                  <MathView math={`E_1 = R(${eAngle}^\\circ) H E, \\quad E_2 = M_y R(${eAngle}^\\circ) H E + t\\mathbf{1}^T, \\quad L = \\begin{bmatrix} E_1 & E_2 \\end{bmatrix}`} displayMode={true} />
                </>
              )}
              {step === 5 && monoAct === 'act4' && (
                <MathView
                  math={`${dChar1}' = R_1 S_1 ${dChar1} + T_1, \\; ${dChar2}' = R_2 S_2 ${dChar2} + T_2, \\; L = \\begin{bmatrix} ${dChar1}' & ${dChar2}' \\end{bmatrix}`}
                  displayMode={true}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
