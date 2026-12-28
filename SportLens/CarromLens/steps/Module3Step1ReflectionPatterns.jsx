import React, { useState, useMemo } from 'react';
import { RotateCcw, Plus, Trash2, Sparkles, Info } from 'lucide-react';
import { MathView } from '../../../shared/ui/MathView';
import { evaluateReflectionSequence, formatBoardNumber } from '../math/carrom';

const PRESET_SEQUENCES = [
  { label: 'V', seq: ['V'] },
  { label: 'H', seq: ['H'] },
  { label: 'V → V', seq: ['V', 'V'] },
  { label: 'H → H', seq: ['H', 'H'] },
  { label: 'V → H', seq: ['V', 'H'] },
  { label: 'H → V', seq: ['H', 'V'] },
  { label: 'V → H → V', seq: ['V', 'H', 'V'] },
  { label: 'V → H → V → H', seq: ['V', 'H', 'V', 'H'] }
];

export default function Module3Step1ReflectionPatterns({ isAdvanced }) {
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const [sequence, setSequence] = useState(['V', 'H']);

  const result = useMemo(() => evaluateReflectionSequence([a, b], sequence), [a, b, sequence]);
  const {
    vCount,
    hCount,
    vParity,
    hParity,
    cumulativeMatrix,
    finalVector,
    isIdentity,
    isNegativeIdentity,
    stages
  } = result;

  const appendOp = (op) => setSequence((prev) => (prev.length < 8 ? [...prev, op] : prev));
  const popOp = () => setSequence((prev) => prev.slice(0, -1));
  const clearSeq = () => setSequence([]);

  return (
    <div className="carrom-step-stack">
      <div className="carrom-card">
        <div className="carrom-toolbar-row">
          <div className="carrom-control-group">
            <span className="carrom-toolbar-label">Build Sequence:</span>
            <button type="button" className="carrom-btn-primary" onClick={() => appendOp('V')}>
              <Plus size={14} aria-hidden="true" />
              <span>Vertical (M_v)</span>
            </button>
            <button type="button" className="carrom-btn-primary" onClick={() => appendOp('H')}>
              <Plus size={14} aria-hidden="true" />
              <span>Horizontal (M_h)</span>
            </button>
            <button
              type="button"
              className="carrom-btn-ghost"
              onClick={popOp}
              disabled={sequence.length === 0}
            >
              <span>Undo</span>
            </button>
            <button
              type="button"
              className="carrom-btn-secondary"
              onClick={clearSeq}
              disabled={sequence.length === 0}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>

          <div className="carrom-action-cluster">
            <span className="carrom-step-counter-pill">
              m = <strong>{vCount}</strong> ({vParity}) • n = <strong>{hCount}</strong> ({hParity})
            </span>
            <button
              type="button"
              className="carrom-btn-secondary"
              onClick={() => {
                setA(3);
                setB(2);
                setSequence(['V', 'H']);
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      <div className="carrom-two-col">
        {/* LEFT: Base Vector, Matrices, Presets, Stage-by-Stage Log */}
        <section className="carrom-card" aria-label="Reflection Sequence Builder and Matrices">
          <div className="carrom-card-head compact">
            <div>
              <h3 className="carrom-card-title">
                <Sparkles size={16} aria-hidden="true" />
                <span>Successive Reflection Matrices</span>
              </h3>
              <p className="carrom-card-sub">
                Choose <MathView math={'d_0 = [a, b]^T'} /> and test preset or custom sequences.
              </p>
            </div>
          </div>

          <div className="carrom-sliders-card">
            <div className="carrom-custom-vec-row">
              <div className="control-slider-block">
                <div className="control-slider-header">
                  <label htmlFor="carrom-m3s1-a" className="control-slider-label">
                    Component a
                  </label>
                  <span className="control-slider-meta">{a}</span>
                </div>
                <input
                  id="carrom-m3s1-a"
                  type="range"
                  min={-5}
                  max={5}
                  step={1}
                  value={a}
                  onChange={(e) => setA(Number(e.target.value))}
                  className="glass-slider carrom-range-slider"
                />
              </div>
              <div className="control-slider-block">
                <div className="control-slider-header">
                  <label htmlFor="carrom-m3s1-b" className="control-slider-label">
                    Component b
                  </label>
                  <span className="control-slider-meta">{b}</span>
                </div>
                <input
                  id="carrom-m3s1-b"
                  type="range"
                  min={-5}
                  max={5}
                  step={1}
                  value={b}
                  onChange={(e) => setB(Number(e.target.value))}
                  className="glass-slider carrom-range-slider"
                />
              </div>
            </div>
          </div>

          <div className="carrom-calc-card">
            <div className="carrom-calc-title">Preset Sequences (PDF Page 11)</div>
            <div className="carrom-preset-row">
              {PRESET_SEQUENCES.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className={`carrom-preset-pill ${
                    JSON.stringify(sequence) === JSON.stringify(p.seq) ? 'active' : ''
                  }`}
                  onClick={() => setSequence(p.seq)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="carrom-calc-card">
            <div className="carrom-calc-title">Stage-by-Stage Matrix Multiplication</div>
            {stages.length === 0 ? (
              <p className="carrom-card-sub">No reflections applied yet (Identity transformation).</p>
            ) : (
              <div className="carrom-pocket-cards-grid">
                {stages.map((st) => (
                  <div key={st.step} className="carrom-pocket-detail-btn static">
                    <div className="carrom-pocket-detail-head">
                      <span>
                        Step {st.step}: {st.op === 'V' ? 'M_v (Vertical)' : 'M_h (Horizontal)'}
                      </span>
                    </div>
                    <div className="carrom-pocket-detail-meta">
                      <span>
                        d{st.step} = [{formatBoardNumber(st.vector[0], 2)},{' '}
                        {formatBoardNumber(st.vector[1], 2)}]
                      </span>
                      <span>
                        M_cum = [[{st.cumulativeMatrix[0][0]},{st.cumulativeMatrix[0][1]}],[
                        {st.cumulativeMatrix[1][0]},{st.cumulativeMatrix[1][1]}]]
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT: Cumulative Result, Parity Rule, & Pattern Discovery */}
        <section className="carrom-card" aria-label="Cumulative Matrix and Pattern Formula">
          <div className="carrom-calc-card">
            <div className="carrom-calc-title">Reflection Matrices &amp; Cumulative Result</div>
            <div className="carrom-calc-math">
              <MathView
                math={`M_v = \\begin{bmatrix} -1 & 0 \\\\ 0 & 1 \\end{bmatrix}, \\quad M_h = \\begin{bmatrix} 1 & 0 \\\\ 0 & -1 \\end{bmatrix}`}
                displayMode={true}
              />
            </div>
            <div className="carrom-calc-math secondary">
              <MathView
                math={`M_{\\text{cum}} = \\begin{bmatrix} ${cumulativeMatrix[0][0]} & ${cumulativeMatrix[0][1]} \\\\ ${cumulativeMatrix[1][0]} & ${cumulativeMatrix[1][1]} \\end{bmatrix}, \\quad d_{\\text{final}} = \\begin{bmatrix} ${finalVector[0]} \\\\ ${finalVector[1]} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>
          </div>

          <div className="carrom-best-banner" role="status">
            <div>
              <strong>
                {isIdentity
                  ? 'Identity Transformation (I)'
                  : isNegativeIdentity
                  ? 'Opposite Direction (−I)'
                  : 'Single-Axis Reflection'}
              </strong>{' '}
              — Vertical count <code>m = {vCount}</code> ({vParity}), Horizontal count{' '}
              <code>n = {hCount}</code> ({hParity}).
            </div>
          </div>

          <div className="carrom-calc-card">
            <div className="carrom-calc-title">General Closed-Form Rule</div>
            <div className="carrom-calc-math">
              <MathView
                math={`d_{\\text{final}} = \\begin{bmatrix} (-1)^m a \\\\ (-1)^n b \\end{bmatrix} = \\begin{bmatrix} (-1)^{${vCount}}(${a}) \\\\ (-1)^{${hCount}}(${b}) \\end{bmatrix} = \\begin{bmatrix} ${finalVector[0]} \\\\ ${finalVector[1]} \\end{bmatrix}`}
                displayMode={true}
              />
            </div>
          </div>

          <div className="carrom-explain-box">
            <div className="carrom-explain-head">
              <Info size={15} aria-hidden="true" />
              <span>{isAdvanced ? 'Commuting Involutions & Group Structure' : 'Key Pattern Takeaways'}</span>
            </div>
            <p>
              {isAdvanced
                ? 'Because M_v and M_h are diagonal, they commute (M_v M_h = M_h M_v = −I) and are self-inverse (M_v² = M_h² = I, (M_v M_h)² = I). Only the parity (even/odd) of m and n matters, not the order.'
                : 'Two vertical bounces cancel out (M_v² = I), two horizontal bounces cancel out (M_h² = I), and V→H gives the exact same result as H→V (−I). Only whether m and n are even or odd matters!'}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
