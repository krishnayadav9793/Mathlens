import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Eye,
  RotateCcw,
  Undo2,
  Shuffle,
  ArrowRight,
  Info,
  Box,
  Grid
} from 'lucide-react';
import { COLOR_MAP, CUBE_MOVE_CONTROLS } from '../../RubikLens/utils/rubikCube.js';
import { Rubik3DCubeView, RubikSixMatricesView } from '../../RubikLens/components/RubikCubeViews.jsx';
import { MathView } from '../../../shared/ui/MathView.jsx';
import {
  IDENTIFY_FACE_CHALLENGES,
  IDENTIFY_CUBE_CHALLENGES,
  buildIdentifyCubeChallenge,
  evaluateFaceTurnChoice,
  verifyProposedSequence,
  generateRandomIdentifyChallenge
} from '../utils/predictionEngine.js';

const STICKER_COLORS = {
  1: '#EF4444',
  2: '#F97316',
  3: '#EAB308',
  4: '#22C55E',
  5: '#64748B',
  6: '#14B8A6',
  7: '#3B82F6',
  8: '#8B5CF6',
  9: '#EC4899'
};

export default function Module2Step2Identify({ isAdvanced }) {
  const [subMode, setSubMode] = useState('cube'); // 'face' | 'cube'

  // Single-face inverse problem
  const [faceChallengeIdx, setFaceChallengeIdx] = useState(0);
  const [selectedQuarters, setSelectedQuarters] = useState(1);
  const [faceChecked, setFaceChecked] = useState(false);
  const [faceShowHint, setFaceShowHint] = useState(false);
  const [faceRevealed, setFaceRevealed] = useState(false);

  const activeFaceCh = IDENTIFY_FACE_CHALLENGES[faceChallengeIdx];
  const faceEval = useMemo(
    () => evaluateFaceTurnChoice(activeFaceCh.initialGrid, selectedQuarters, activeFaceCh.targetGrid),
    [activeFaceCh, selectedQuarters]
  );

  // Full-cube inverse problem
  const [cubeChallenges, setCubeChallenges] = useState(() =>
    IDENTIFY_CUBE_CHALLENGES.map(buildIdentifyCubeChallenge)
  );
  const [cubeChallengeIdx, setCubeChallengeIdx] = useState(0);
  const [proposal, setProposal] = useState([]);
  const [cubeChecked, setCubeChecked] = useState(false);
  const [cubeShowHint, setCubeShowHint] = useState(false);
  const [cubeRevealed, setCubeRevealed] = useState(false);

  const activeCubeCh = cubeChallenges[cubeChallengeIdx];
  const cubeEval = useMemo(
    () => verifyProposedSequence(activeCubeCh.initialCube, activeCubeCh.targetCube, proposal),
    [activeCubeCh, proposal]
  );

  const handleSelectCubeChallenge = (idx) => {
    setCubeChallengeIdx(idx);
    setProposal([]);
    setCubeChecked(false);
    setCubeShowHint(false);
    setCubeRevealed(false);
  };

  const handleAddProposedMove = (move) => {
    setProposal((prev) => [...prev, move]);
    setCubeChecked(false);
  };

  const handleUndoProposedMove = () => {
    setProposal((prev) => prev.slice(0, -1));
    setCubeChecked(false);
  };

  const handleResetProposal = () => {
    setProposal([]);
    setCubeChecked(false);
    setCubeRevealed(false);
  };

  const handleGenerateRandom = (len) => {
    const ch = generateRandomIdentifyChallenge(len);
    setCubeChallenges((prev) => [...prev, ch]);
    setCubeChallengeIdx(cubeChallenges.length);
    setProposal([]);
    setCubeChecked(false);
    setCubeShowHint(false);
    setCubeRevealed(false);
  };

  return (
    <div className="rubik-step-stack">
      {/* Header Controls */}
      <div className="rubik-card">
        <div className="rubik-toolbar-row">
          <div className="rubik-pill-toggle" role="tablist" aria-label="Identify transformation mode">
            <button
              type="button"
              role="tab"
              aria-selected={subMode === 'face'}
              className={`rubik-pill-btn ${subMode === 'face' ? 'active' : ''}`}
              onClick={() => setSubMode('face')}
            >
              <Grid size={14} aria-hidden="true" />
              <span>Single 3×3 Face</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subMode === 'cube'}
              className={`rubik-pill-btn ${subMode === 'cube' ? 'active' : ''}`}
              onClick={() => setSubMode('cube')}
            >
              <Box size={14} aria-hidden="true" />
              <span>Complete Cube (S′ = TS)</span>
            </button>
          </div>

          <div className="rubik-insight-strip rn-inline-note">
            <Info size={14} className="rubik-insight-icon" aria-hidden="true" />
            <span>
              {isAdvanced ? (
                <>
                  Inverse problem: given <MathView math={'S'} /> and <MathView math={'S\''} />, find{' '}
                  <MathView math={'T'} /> such that <MathView math={"S' = TS"} />.
                </>
              ) : (
                'Instead of predicting the end, work backward: find the move(s) that turn the start into the target.'
              )}
            </span>
          </div>
        </div>
      </div>

      {/* SINGLE FACE MODE */}
      {subMode === 'face' && (
        <div className="rubik-card">
          <div className="rubik-card-head">
            <div>
              <h3 className="rubik-card-title">{activeFaceCh.title}</h3>
              <p className="rubik-card-sub">{activeFaceCh.prompt}</p>
            </div>
            <div className="rubik-action-cluster">
              <button type="button" className="rubik-btn-secondary" onClick={() => setFaceShowHint((v) => !v)}>
                <HelpCircle size={14} aria-hidden="true" />
                <span>{faceShowHint ? 'Hide Hint' : 'Hint'}</span>
              </button>
              <button type="button" className="rubik-btn-secondary" onClick={() => setFaceRevealed((v) => !v)}>
                <Eye size={14} aria-hidden="true" />
                <span>{faceRevealed ? 'Hide Answer' : 'Reveal'}</span>
              </button>
            </div>
          </div>

          <div className="rubik-orbit-filter-row">
            {IDENTIFY_FACE_CHALLENGES.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                className={`rubik-orbit-btn ${faceChallengeIdx === idx ? 'active' : ''}`}
                onClick={() => {
                  setFaceChallengeIdx(idx);
                  setFaceChecked(false);
                  setFaceShowHint(false);
                  setFaceRevealed(false);
                }}
              >
                {ch.title}
              </button>
            ))}
          </div>

          <div className="rn-predict-row">
            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">Initial (S)</span>
              <div className="rn-grid-3x3">
                {activeFaceCh.initialGrid.flat().map((num) => (
                  <div
                    key={num}
                    className="rn-sticker-cell"
                    style={{ backgroundColor: `${STICKER_COLORS[num]}2e`, borderColor: STICKER_COLORS[num] }}
                  >
                    {num}
                  </div>
                ))}
              </div>
            </div>

            <div className="rn-arrow-block">
              <span className="rubik-feedback-badge">T = ?</span>
              <ArrowRight size={20} aria-hidden="true" />
            </div>

            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">Target (S′)</span>
              <div className="rn-grid-3x3">
                {activeFaceCh.targetGrid.flat().map((num, idx) => (
                  <div
                    key={idx}
                    className="rn-sticker-cell"
                    style={{ backgroundColor: `${STICKER_COLORS[num]}38`, borderColor: STICKER_COLORS[num] }}
                  >
                    {num}
                  </div>
                ))}
              </div>
            </div>

            <div className="rn-face-panel">
              <span className="rubik-mini-face-title">Your T({selectedQuarters * 90}° CW)</span>
              <div className="rn-grid-3x3">
                {faceEval.transformed.flat().map((num, idx) => (
                  <div
                    key={idx}
                    className="rn-sticker-cell"
                    style={{ backgroundColor: `${STICKER_COLORS[num]}26`, borderColor: STICKER_COLORS[num] }}
                  >
                    {num}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rubik-pill-toggle" role="radiogroup" aria-label="Candidate rotation">
            {[
              { q: 1, label: '90° Clockwise (R)' },
              { q: 2, label: '180° Half-Turn (R²)' },
              { q: 3, label: '270° Clockwise / 90° CCW (R³)' }
            ].map((opt) => (
              <button
                key={opt.q}
                type="button"
                role="radio"
                aria-checked={selectedQuarters === opt.q}
                className={`rubik-pill-btn ${selectedQuarters === opt.q ? 'active' : ''}`}
                onClick={() => {
                  setSelectedQuarters(opt.q);
                  setFaceChecked(false);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="rn-action-bar">
            <button type="button" className="rubik-btn-primary" onClick={() => setFaceChecked(true)}>
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>Check Answer</span>
            </button>
            {faceShowHint && <span className="rn-meta-note">Hint: {activeFaceCh.hint}</span>}
            {faceRevealed && (
              <span className="rn-meta-note">
                Answer: <strong>{activeFaceCh.canonicalAnswer * 90}° clockwise</strong> (R^{activeFaceCh.canonicalAnswer}).
              </span>
            )}
          </div>

          {faceChecked && (
            <div className={faceEval.exactMatch ? 'rubik-equivalence-bar' : 'rubik-diff-banner'} aria-live="polite">
              {faceEval.exactMatch ? (
                <CheckCircle2 size={16} className="rubik-eq-icon" aria-hidden="true" />
              ) : (
                <XCircle size={16} className="rubik-diff-icon" aria-hidden="true" />
              )}
              <span>
                {faceEval.exactMatch
                  ? 'Correct! Applying your rotation to S produces the exact target S′.'
                  : `${faceEval.matched} / 9 stickers match. Try a different rotation angle!`}
              </span>
            </div>
          )}
        </div>
      )}

      {/* FULL CUBE MODE */}
      {subMode === 'cube' && (
        <div className="rubik-step-stack">
          <div className="rubik-card">
            <div className="rubik-card-head">
              <div>
                <h3 className="rubik-card-title">{activeCubeCh.title}</h3>
                <p className="rubik-card-sub">{activeCubeCh.description}</p>
              </div>
              <div className="rubik-action-cluster">
                <button type="button" className="rubik-btn-secondary" onClick={() => handleGenerateRandom(1)}>
                  <Shuffle size={14} aria-hidden="true" />
                  <span>Random 1-Move</span>
                </button>
                <button type="button" className="rubik-btn-secondary" onClick={() => handleGenerateRandom(2)}>
                  <Shuffle size={14} aria-hidden="true" />
                  <span>Random 2-Move</span>
                </button>
              </div>
            </div>

            <div className="rubik-orbit-filter-row">
              {cubeChallenges.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleSelectCubeChallenge(idx)}
                  className={`rubik-orbit-btn ${cubeChallengeIdx === idx ? 'active' : ''}`}
                >
                  {ch.difficulty}: {ch.title.replace(/^Identify /, '')}
                </button>
              ))}
            </div>
          </div>

          {/* Initial vs Target vs Proposed Result */}
          <div className="rn-triple-col">
            <section className="rubik-card">
              <Rubik3DCubeView
                cube={activeCubeCh.initialCube}
                compact
                title="Initial Cube (S)"
                subtitle="Starting state"
              />
            </section>
            <section className="rubik-card">
              <Rubik3DCubeView
                cube={activeCubeCh.targetCube}
                compact
                title="Target Cube (S′)"
                subtitle="Hidden T produced this state"
              />
            </section>
            <section className="rubik-card">
              <Rubik3DCubeView
                cube={cubeEval.resultCube}
                highlightKeys={proposal.length > 0 ? cubeEval.diffKeys : new Set()}
                compact
                title="Your Result (T_try · S)"
                subtitle={
                  proposal.length === 0
                    ? 'Build a sequence below'
                    : cubeEval.exactMatch
                      ? 'Matches target exactly!'
                      : `${cubeEval.diffKeys.size} stickers still differ from S′`
                }
              />
            </section>
          </div>

          {/* Candidate Move Builder */}
          <div className="rubik-card">
            <div className="rubik-card-head compact">
              <div>
                <h3 className="rubik-card-title">Build Proposed Transformation T</h3>
                <p className="rubik-card-sub">
                  Any valid move sequence that transforms S into S′ is accepted (multiple valid answers may exist).
                </p>
              </div>
              <div className="rubik-action-cluster">
                <button type="button" className="rubik-btn-secondary" onClick={handleUndoProposedMove} disabled={proposal.length === 0}>
                  <Undo2 size={14} aria-hidden="true" />
                  <span>Undo Move</span>
                </button>
                <button type="button" className="rubik-btn-secondary" onClick={handleResetProposal}>
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Reset</span>
                </button>
                <button type="button" className="rubik-btn-secondary" onClick={() => setCubeShowHint((v) => !v)}>
                  <HelpCircle size={14} aria-hidden="true" />
                  <span>{cubeShowHint ? 'Hide Hint' : 'Hint'}</span>
                </button>
                <button type="button" className="rubik-btn-secondary" onClick={() => setCubeRevealed((v) => !v)}>
                  <Eye size={14} aria-hidden="true" />
                  <span>{cubeRevealed ? 'Hide Answer' : 'Reveal'}</span>
                </button>
              </div>
            </div>

            <div className="rubik-moves-grid">
              {CUBE_MOVE_CONTROLS.map((ctrl) => {
                const col = COLOR_MAP[ctrl.colorId];
                return (
                  <div key={ctrl.face} className="rubik-face-control-group">
                    <div className="rubik-face-control-label">
                      <span
                        className="rubik-color-dot"
                        style={{ backgroundColor: col.hex, borderColor: col.borderHex }}
                        aria-hidden="true"
                      />
                      <span>{ctrl.label}</span>
                    </div>
                    <div className="rubik-face-control-btns">
                      <button type="button" className="rubik-move-btn" onClick={() => handleAddProposedMove(ctrl.cw)}>
                        +{ctrl.cw}
                      </button>
                      <button type="button" className="rubik-move-btn" onClick={() => handleAddProposedMove(ctrl.ccw)}>
                        +{ctrl.ccw}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rubik-history-panel">
              <div className="rubik-history-row">
                <span className="rubik-toolbar-label">Proposed Move History:</span>
                {proposal.length === 0 ? (
                  <span className="rubik-card-sub">No moves proposed yet.</span>
                ) : (
                  <div className="rubik-history-pills">
                    {proposal.map((m, i) => (
                      <React.Fragment key={`${m}-${i}`}>
                        {i > 0 && <ArrowRight size={12} className="rubik-history-arrow" aria-hidden="true" />}
                        <span className="rubik-history-pill">{m}</span>
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
              {cubeShowHint && <span className="rn-meta-note">Hint: {activeCubeCh.hint}</span>}
              {cubeRevealed && (
                <span className="rn-meta-note">
                  One valid sequence: <strong>{activeCubeCh.hiddenSequence.join(' → ')}</strong>
                </span>
              )}
            </div>

            <div className="rn-action-bar">
              <button type="button" className="rubik-btn-primary" onClick={() => setCubeChecked(true)}>
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>Submit &amp; Verify Proposal</span>
              </button>
            </div>

            {cubeChecked && (
              <div className={cubeEval.exactMatch ? 'rubik-equivalence-bar' : 'rubik-diff-banner'} aria-live="polite">
                {cubeEval.exactMatch ? (
                  <CheckCircle2 size={16} className="rubik-eq-icon" aria-hidden="true" />
                ) : (
                  <XCircle size={16} className="rubik-diff-icon" aria-hidden="true" />
                )}
                <span>
                  {cubeEval.exactMatch
                    ? `Verified! Applying ${proposal.join(' → ') || 'I'} to S produces the exact target S′ (54/54 stickers match).`
                    : `${cubeEval.matchedStickers} / 54 stickers match (${cubeEval.diffKeys.size} differ). Undo/adjust your sequence and retry!`}
                </span>
              </div>
            )}
          </div>

          <div className="rubik-card">
            <h3 className="rubik-card-title">Target Face Matrices (S′)</h3>
            <RubikSixMatricesView cube={activeCubeCh.targetCube} compact />
          </div>
        </div>
      )}
    </div>
  );
}
