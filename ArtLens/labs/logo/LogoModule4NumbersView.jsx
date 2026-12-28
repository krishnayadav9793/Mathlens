import React, { useMemo, useRef, useState } from 'react';
import { MathView } from '../../../shared/ui/MathView.jsx';
import { formatCoord } from '../../math/shapes.js';
import ArtSlider from '../../components/ArtSlider.jsx';
import { stabilizeSquareGridViewport } from '../../utils/gridViewport.js';
import {
  ALL_LETTERS,
  centreLetterMatrix,
  apply2x2ToMatrix,
  getScaleMatrix2x2,
  getRotationMatrix2x2,
  getReflectionMatrix2x2,
  getMatrixBounds
} from '../../math/logoLens.js';
import { ALL_DIGITS, buildNumberSpec, buildDualGlyphLogo } from '../../math/logoLensStudio.js';
import { LogoGridAxes, buildPolylinePoints, formatMatrixLatex } from './LogoPlotHelpers.jsx';

const M4_STEPS = [
  { id: 1, pill: '1 · Numbers 0–9', desc: 'Step 1: Represent digits 0–9 as coordinate matrices (e.g., N₇ = [[1,4,1],[5,5,0]]) and edit vertex points.' },
  { id: 2, pill: '2 · 6↔9, 8→∞ & 2↔5', desc: 'Step 2: Discover digit symmetries — rotating 6 by 180° forms 9, R(90°) + horizontal stretch turns 8 into ∞, and M_y maps 2 to 5!' },
  { id: 3, pill: '3 · Dual Digits (25)', desc: 'Step 3: Combine two transformed digits (like 2 and 5 for a 25th Anniversary logo) into L = [A′ | B′].' },
  { id: 4, pill: '4 · Letters + Numbers (F1)', desc: 'Step 4: Apply horizontal shear Hₓ and spacing to craft F1-inspired, 3M, or 7-Eleven typographic logos.' }
];

const BRAND_PRESETS = [
  { id: 'f1', label: 'F1-Inspired (Shear F & 1)', c1: 'F', c2: '1', k: 0.48, dist: 1.65, col1: '#EF4444', col2: '#EF4444', thick: 7 },
  { id: '3m', label: '3M-Inspired Bold Red', c1: '3', c2: 'M', k: 0.0, dist: 2.35, col1: '#DC2626', col2: '#DC2626', thick: 7 },
  { id: '711', label: '7-Eleven Dual Contrast', c1: '7', c2: 'E', k: 0.12, dist: 2.3, col1: '#F97316', col2: '#10B981', thick: 6 }
];

export default function LogoModule4NumbersView({ showGrid }) {
  const [step, setStep] = useState(1);
  const [digit, setDigit] = useState('7');
  const [customDigitMats, setCustomDigitMats] = useState({});

  // Step 2 relationships
  const [relDigit, setRelDigit] = useState('6');
  const [relRotDeg, setRelRotDeg] = useState(180);
  const [relSx, setRelSx] = useState(1.0);
  const [relReflect, setRelReflect] = useState('none');

  // Step 3 dual digits (2 & 5)
  const [d1, setD1] = useState('2');
  const [d2, setD2] = useState('5');
  const [dScale1, setDScale1] = useState(1.0);
  const [dRot1, setDRot1] = useState(0);
  const [dScale2, setDScale2] = useState(1.0);
  const [dRot2, setDRot2] = useState(0);
  const [dSep, setDSep] = useState(3.2);

  // Step 4 F1 letter + number
  const [lnChar, setLnChar] = useState('F');
  const [lnNum, setLnNum] = useState('1');
  const [lnShear, setLnShear] = useState(0.48);
  const [lnSpacing, setLnSpacing] = useState(1.65);
  const [lnThick, setLnThick] = useState(7);
  const [lnSameColor, setLnSameColor] = useState(true);
  const [lnColor1, setLnColor1] = useState('#EF4444');
  const [lnColor2, setLnColor2] = useState('#38BDF8');

  const prevVp = useRef(null);

  const digitSpec = useMemo(() => buildNumberSpec(digit), [digit]);
  const activeDigitMat = customDigitMats[digit] || digitSpec.matrix;

  // Step 2 transform
  const relSpec = useMemo(() => buildNumberSpec(relDigit, { samples8: 18 }), [relDigit]);
  const relOriginal = useMemo(() => centreLetterMatrix(relSpec.matrix, [2.5, 2.5]), [relSpec]);
  const relTransformed = useMemo(() => {
    let mat = relOriginal;
    if (relReflect !== 'none') mat = apply2x2ToMatrix(getReflectionMatrix2x2(relReflect), mat);
    if (relRotDeg !== 0) mat = apply2x2ToMatrix(getRotationMatrix2x2(relRotDeg), mat);
    if (relSx !== 1) mat = apply2x2ToMatrix(getScaleMatrix2x2(relSx, 1), mat);
    return mat;
  }, [relOriginal, relReflect, relRotDeg, relSx]);

  const dualNumData = useMemo(
    () =>
      buildDualGlyphLogo({
        char1: d1,
        char2: d2,
        s1: dScale1,
        r1: dRot1,
        tx1: -dSep / 2,
        s2: dScale2,
        r2: dRot2,
        tx2: dSep / 2
      }),
    [d1, d2, dScale1, dRot1, dScale2, dRot2, dSep]
  );

  const f1Data = useMemo(
    () =>
      buildDualGlyphLogo({
        char1: lnChar,
        char2: lnNum,
        hx1: lnShear,
        tx1: -lnSpacing / 2,
        hx2: lnShear,
        tx2: lnSpacing / 2
      }),
    [lnChar, lnNum, lnShear, lnSpacing]
  );

  const bounds = useMemo(() => {
    if (step === 1) {
      const b = getMatrixBounds(activeDigitMat);
      return { minX: Math.min(0, b.minX - 0.5), maxX: Math.max(5, b.maxX + 0.5), minY: Math.min(0, b.minY - 0.5), maxY: Math.max(5.5, b.maxY + 0.5) };
    }
    if (step === 2) {
      const xs = [...relOriginal[0], ...relTransformed[0]];
      const ys = [...relOriginal[1], ...relTransformed[1]];
      return { minX: Math.min(-4, ...xs), maxX: Math.max(4, ...xs), minY: Math.min(-3.5, ...ys), maxY: Math.max(3.5, ...ys) };
    }
    if (step === 3) {
      return { minX: Math.min(-5, dualNumData.bounds.minX), maxX: Math.max(5, dualNumData.bounds.maxX), minY: Math.min(-3.5, dualNumData.bounds.minY), maxY: Math.max(3.5, dualNumData.bounds.maxY) };
    }
    return { minX: Math.min(-4.5, f1Data.bounds.minX), maxX: Math.max(4.5, f1Data.bounds.maxX), minY: Math.min(-3.5, f1Data.bounds.minY), maxY: Math.max(3.5, f1Data.bounds.maxY) };
  }, [step, activeDigitMat, relOriginal, relTransformed, dualNumData, f1Data]);

  const viewport = useMemo(() => {
    const next = stabilizeSquareGridViewport(prevVp.current, bounds, {
      minSpan: step === 1 ? 6 : 8.5,
      marginRatio: 0.14,
      centerOrigin: step !== 1,
      resetKey: `m4-${step}`
    });
    prevVp.current = next;
    return next;
  }, [bounds, step]);

  const handleDigitCellEdit = (rowIdx, colIdx, raw) => {
    const v = parseFloat(raw);
    if (!Number.isFinite(v)) return;
    setCustomDigitMats((prev) => {
      const base = prev[digit] ? [prev[digit][0].slice(), prev[digit][1].slice()] : [digitSpec.matrix[0].slice(), digitSpec.matrix[1].slice()];
      base[rowIdx][colIdx] = v;
      return { ...prev, [digit]: base };
    });
  };

  return (
    <>
      <div className="art-shape-tabs" style={{ marginBottom: '12px', flexWrap: 'wrap' }}>
        {M4_STEPS.map((s) => (
          <button key={`m4s-${s.id}`} type="button" className={`art-shape-pill ${step === s.id ? 'active' : ''}`} onClick={() => setStep(s.id)}>
            {s.pill}
          </button>
        ))}
      </div>
      <div className="art2-step-banner" style={{ marginBottom: '14px' }}>
        <div className="art2-step-title">Module 4: From Numbers to Creative Logos</div>
        <p className="art-header-desc" style={{ margin: '4px 0 0' }}>{M4_STEPS[step - 1].desc}</p>
      </div>

      <div className="art-workbench-grid">
        <div className="art-card">
          <div className="art-card-header">
            <h2 className="art-card-title">
              {step === 1 && `Digit ${digit} Coordinate Matrix`}
              {step === 2 && `Digit ${relDigit} Transform Explorer`}
              {step === 3 && `Anniversary / Dual Digit Logo (${d1}${d2})`}
              {step === 4 && `Combined Typography Logo (${lnChar}${lnNum})`}
            </h2>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <LogoGridAxes viewport={viewport} showGrid={showGrid} ariaLabel="Module 4 Numbers Logo Canvas">
              {({ toSvgX, toSvgY }) => (
                <>
                  {step === 1 && (
                    <g>
                      {digitSpec.strokes.map((st, idx) => (
                        <polyline
                          key={`nd-${idx}`}
                          points={buildPolylinePoints(activeDigitMat, st, toSvgX, toSvgY)}
                          fill="none"
                          stroke="#38BDF8"
                          strokeWidth={4.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ))}
                      {activeDigitMat[0].length <= 12 &&
                        activeDigitMat[0].map((x, idx) => (
                          <circle key={`np-${idx}`} cx={toSvgX(x)} cy={toSvgY(activeDigitMat[1][idx])} r={4.5} fill="#F59E0B" />
                        ))}
                    </g>
                  )}

                  {step === 2 && (
                    <g>
                      {relSpec.strokes.map((st, idx) => (
                        <polyline
                          key={`ro-${idx}`}
                          points={buildPolylinePoints(relOriginal, st, toSvgX, toSvgY)}
                          fill="none"
                          stroke="rgba(148, 163, 184, 0.55)"
                          strokeWidth={3}
                          strokeDasharray="6 4"
                        />
                      ))}
                      {relSpec.strokes.map((st, idx) => (
                        <polyline
                          key={`rt-${idx}`}
                          points={buildPolylinePoints(relTransformed, st, toSvgX, toSvgY)}
                          fill="none"
                          stroke="#45D09E"
                          strokeWidth={4.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ))}
                    </g>
                  )}

                  {step === 3 && (
                    <g>
                      {dualNumData.glyph1.strokes.map((st, i) => (
                        <polyline key={`dg1-${i}`} points={buildPolylinePoints(dualNumData.glyph1.matrix, st, toSvgX, toSvgY)} fill="none" stroke="#38BDF8" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
                      ))}
                      {dualNumData.glyph2.strokes.map((st, i) => (
                        <polyline key={`dg2-${i}`} points={buildPolylinePoints(dualNumData.glyph2.matrix, st, toSvgX, toSvgY)} fill="none" stroke="#F59E0B" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
                      ))}
                    </g>
                  )}

                  {step === 4 && (
                    <g>
                      {f1Data.glyph1.strokes.map((st, i) => (
                        <polyline key={`ln1-${i}`} points={buildPolylinePoints(f1Data.glyph1.matrix, st, toSvgX, toSvgY)} fill="none" stroke={lnColor1} strokeWidth={lnThick} strokeLinecap="square" strokeLinejoin="miter" />
                      ))}
                      {f1Data.glyph2.strokes.map((st, i) => (
                        <polyline key={`ln2-${i}`} points={buildPolylinePoints(f1Data.glyph2.matrix, st, toSvgX, toSvgY)} fill="none" stroke={lnSameColor ? lnColor1 : lnColor2} strokeWidth={lnThick} strokeLinecap="square" strokeLinejoin="miter" />
                      ))}
                    </g>
                  )}
                </>
              )}
            </LogoGridAxes>
          </div>
        </div>

        {/* Right Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="art-card">
            <div className="art-card-header">
              <h2 className="art-card-title">
                {step === 1 && 'Digits 0 – 9 Matrix Panel'}
                {step === 2 && 'Transform Discovery & Relationships'}
                {step === 3 && 'Combine Two Numbers'}
                {step === 4 && 'Letters + Numbers Logo Presets'}
              </h2>
            </div>

            {step === 1 && (
              <>
                <div className="art-shape-tabs" style={{ marginBottom: '12px' }}>
                  {ALL_DIGITS.map((d) => (
                    <button key={`d-${d}`} type="button" className={`art-shape-pill ${digit === d ? 'active' : ''}`} onClick={() => setDigit(d)}>
                      {d}
                    </button>
                  ))}
                </div>
                {activeDigitMat[0].length <= 12 && (
                  <div className="art-matrix-table-wrap">
                    <table className="art-matrix-table">
                      <thead>
                        <tr><th>Coord</th>{activeDigitMat[0].map((_, i) => <th key={`dh-${i}`}>P{i + 1}</th>)}</tr>
                      </thead>
                      <tbody>
                        {[0, 1].map((rIdx) => (
                          <tr key={`dr-${rIdx}`}>
                            <th>{rIdx === 0 ? 'x' : 'y'}</th>
                            {activeDigitMat[rIdx].map((val, cIdx) => (
                              <td key={`dc-${rIdx}-${cIdx}`}>
                                <input
                                  type="number"
                                  step="0.5"
                                  value={val}
                                  onChange={(e) => handleDigitCellEdit(rIdx, cIdx, e.target.value)}
                                  style={{ width: '50px', padding: '3px', borderRadius: '4px', border: '1px solid var(--art-border)', background: 'var(--art-surface-board)', color: 'var(--art-text-main)', textAlign: 'center', fontFamily: 'monospace' }}
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}

            {step === 2 && (
              <>
                <div className="art-shape-tabs" style={{ marginBottom: '10px' }}>
                  {[
                    { label: '6 → 9 (180°)', d: '6', r: 180, sx: 1.0, ref: 'none' },
                    { label: '8 → ∞ (90° + Stretch)', d: '8', r: 90, sx: 1.35, ref: 'none' },
                    { label: '2 → 5 (Mirror M_y)', d: '2', r: 0, sx: 1.0, ref: 'y' }
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      className="art-shape-pill active"
                      onClick={() => {
                        setRelDigit(p.d);
                        setRelRotDeg(p.r);
                        setRelSx(p.sx);
                        setRelReflect(p.ref);
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <div className="art-shape-tabs" style={{ marginBottom: '10px' }}>
                  {ALL_DIGITS.map((d) => (
                    <button key={`rd-${d}`} type="button" className={`art-shape-pill ${relDigit === d ? 'active' : ''}`} onClick={() => setRelDigit(d)}>
                      {d}
                    </button>
                  ))}
                </div>
                <ArtSlider label="Rotation Angle (θ)" valueDisplay={`${relRotDeg}°`} value={relRotDeg} min={0} max={360} step={15} onChange={setRelRotDeg} ariaLabel="Number rotation angle" />
                <ArtSlider label="Horizontal Stretch (Sₓ)" valueDisplay={formatCoord(relSx, 2)} value={relSx} min={0.5} max={2.0} step={0.05} onChange={setRelSx} ariaLabel="Number horizontal stretch" />
                <div className="art-shape-tabs" style={{ marginTop: '6px' }}>
                  {['none', 'x', 'y', 'y=x'].map((ax) => (
                    <button key={`rx-${ax}`} type="button" className={`art-shape-pill ${relReflect === ax ? 'active' : ''}`} onClick={() => setRelReflect(ax)}>
                      {ax === 'none' ? 'No Mirror (I)' : `Mirror M_${ax}`}
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <label style={{ fontSize: '0.78rem' }}>
                    Digit A:{' '}
                    <select value={d1} onChange={(e) => setD1(e.target.value)} className="art-btn" style={{ padding: '4px 8px' }}>
                      {ALL_DIGITS.map((d) => <option key={`dd1-${d}`} value={d}>{d}</option>)}
                    </select>
                  </label>
                  <label style={{ fontSize: '0.78rem' }}>
                    Digit B:{' '}
                    <select value={d2} onChange={(e) => setD2(e.target.value)} className="art-btn" style={{ padding: '4px 8px' }}>
                      {ALL_DIGITS.map((d) => <option key={`dd2-${d}`} value={d}>{d}</option>)}
                    </select>
                  </label>
                </div>
                <ArtSlider label={`Scale ${d1} (s₁)`} valueDisplay={formatCoord(dScale1, 2)} value={dScale1} min={0.5} max={1.6} step={0.05} onChange={setDScale1} ariaLabel="Digit 1 scale" />
                <ArtSlider label={`Rotate ${d1} (R₁)`} valueDisplay={`${dRot1}°`} value={dRot1} min={-45} max={45} step={5} onChange={setDRot1} ariaLabel="Digit 1 rotate" />
                <ArtSlider label={`Scale ${d2} (s₂)`} valueDisplay={formatCoord(dScale2, 2)} value={dScale2} min={0.5} max={1.6} step={0.05} onChange={setDScale2} ariaLabel="Digit 2 scale" />
                <ArtSlider label={`Rotate ${d2} (R₂)`} valueDisplay={`${dRot2}°`} value={dRot2} min={-45} max={45} step={5} onChange={setDRot2} ariaLabel="Digit 2 rotate" />
                <ArtSlider label="Horizontal Separation" valueDisplay={formatCoord(dSep, 2)} value={dSep} min={1.0} max={5.5} step={0.2} onChange={setDSep} ariaLabel="Digit spacing" />
              </>
            )}

            {step === 4 && (
              <>
                <div className="art-shape-tabs" style={{ marginBottom: '10px', flexWrap: 'wrap' }}>
                  {BRAND_PRESETS.map((bp) => (
                    <button
                      key={bp.id}
                      type="button"
                      className="art-shape-pill active"
                      onClick={() => {
                        setLnChar(bp.c1);
                        setLnNum(bp.c2);
                        setLnShear(bp.k);
                        setLnSpacing(bp.dist);
                        setLnThick(bp.thick);
                        setLnColor1(bp.col1);
                        setLnColor2(bp.col2);
                        setLnSameColor(bp.col1 === bp.col2);
                      }}
                    >
                      {bp.label}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <label style={{ fontSize: '0.78rem' }}>
                    Char 1:{' '}
                    <select value={lnChar} onChange={(e) => setLnChar(e.target.value)} className="art-btn" style={{ padding: '4px 8px' }}>
                      {[...ALL_LETTERS, ...ALL_DIGITS].map((c) => <option key={`c1-${c}`} value={c}>{c}</option>)}
                    </select>
                  </label>
                  <label style={{ fontSize: '0.78rem' }}>
                    Char 2:{' '}
                    <select value={lnNum} onChange={(e) => setLnNum(e.target.value)} className="art-btn" style={{ padding: '4px 8px' }}>
                      {[...ALL_DIGITS, ...ALL_LETTERS].map((c) => <option key={`c2-${c}`} value={c}>{c}</option>)}
                    </select>
                  </label>
                  <button type="button" className={`art-btn ${lnSameColor ? 'primary' : ''}`} onClick={() => setLnSameColor((s) => !s)}>
                    {lnSameColor ? 'Same Colour ✓' : 'Two Colours'}
                  </button>
                </div>
                <ArtSlider label="Horizontal Shear (Hₓ factor k)" valueDisplay={formatCoord(lnShear, 2)} value={lnShear} min={-0.6} max={0.9} step={0.04} onChange={setLnShear} ariaLabel="Horizontal shear k" />
                <ArtSlider label="Spacing Between Characters" valueDisplay={formatCoord(lnSpacing, 2)} value={lnSpacing} min={1.0} max={5.0} step={0.1} onChange={setLnSpacing} ariaLabel="Spacing" />
                <ArtSlider label="Stroke Thickness" valueDisplay={`${lnThick} px`} value={lnThick} min={2} max={14} step={1} onChange={setLnThick} ariaLabel="Stroke thickness" />
              </>
            )}
          </div>

          <div className="art-card">
            <div className="art-card-header">
              <h2 className="art-card-title">Matrix Formulation</h2>
            </div>
            <div className="art-matrix-formula-box">
              {step === 1 && <MathView math={formatMatrixLatex(activeDigitMat, `N_${digit}`, 8)} displayMode={true} />}
              {step === 2 && (
                <MathView
                  math={
                    relDigit === '8' && relRotDeg === 90
                      ? `N' = S_x R(90^\\circ) N_8 \\implies \\infty\\text{-like emblem}`
                      : `N' = S_x(${formatCoord(relSx, 2)})\\,R(${relRotDeg}^\\circ)${relReflect !== 'none' ? `\\,M_${relReflect}` : ''}\\,N_${relDigit}`
                  }
                  displayMode={true}
                />
              )}
              {step === 3 && (
                <MathView math={`A' = R_1 S_1 N_${d1} + T_1, \\quad B' = R_2 S_2 N_${d2} + T_2, \\quad L = \\begin{bmatrix} A' & B' \\end{bmatrix}`} displayMode={true} />
              )}
              {step === 4 && (
                <MathView math={`H_x = \\begin{bmatrix} 1 & ${formatCoord(lnShear, 2)} \\\\ 0 & 1 \\end{bmatrix}, \\quad ${lnChar}' = H_x ${lnChar}, \\; ${lnNum}' = H_x ${lnNum}`} displayMode={true} />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
