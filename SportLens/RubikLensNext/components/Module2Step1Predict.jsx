import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  Eye,
  RotateCcw,
  Shuffle,
  ArrowRight,
  Info,
  Box,
  Grid
} from 'lucide-react';
import {
  COLOR_MAP,
  FACE_META,
  INITIAL_FACE_GRID,
  cloneCube,
  createSolvedCube
} from '../../RubikLens/utils/rubikCube.js';
import {
  Rubik3DCubeView,
  RubikSixMatricesView
} from '../../RubikLens/components/RubikCubeViews.jsx';
import { MathView } from '../../../shared/ui/MathView.jsx';
import {
  FACE_PREDICTION_CHALLENGES,
  CUBE_PREDICTION_CHALLENGES,
  buildCubePredictionChallenge,
  compareGrids3x3,
  compareCubes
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

function makeEmptyPredictionGrid() {
  return [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
  ];
}

export default function Module2Step1Predict({ isAdvanced }) {
  const [subMode, setSubMode] = useState('face'); // 'face' | 'cube'

  // Part A: Single 3x3 face prediction
  const [faceIdx, setFaceIdx] = useState(0);
  const [predictedFace, setPredictedFace] = useState(() => makeEmptyPredictionGrid());
  const [faceSubmitted, setFaceSubmitted] = useState(false);
  const [faceRevealed, setFaceRevealed] = useState(false);

  const activeFaceChallenge = FACE_PREDICTION_CHALLENGES[faceIdx];
  const faceResult = useMemo(
    () => compareGrids3x3(predictedFace, activeFaceChallenge.targetGrid),
    [predictedFace, activeFaceChallenge]
  );

  // Part B: Full cube prediction
  const [cubeIdx, setCubeIdx] = useState(0);
  const [cubePredFaceKey, setCubePredFaceKey] = useState('U');
  const [predictedCube, setPredictedCube] = useState(() => createSolvedCube());
  const [cubeSubmitted, setCubeSubmitted] = useState(false);
  const [cubeRevealed, setCubeRevealed] = useState(false);

  const activeCubeChallenge = useMemo(
    () => buildCubePredictionChallenge(CUBE_PREDICTION_CHALLENGES[cubeIdx]),
    [cubeIdx]
  );
  const cubeResult = useMemo(
    () => compareCubes(predictedCube, activeCubeChallenge.actualCube),
    [predictedCube, activeCubeChallenge]
  );

  const handleFaceCellChange = (r, c, value) => {
    const num = parseInt(value, 10);
    setPredictedFace((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = Number.isNaN(num) ? '' : Math.max(1, Math.min(9, num));
      return next;
    });
    setFaceSubmitted(false);
  };

  const handleCycleFaceCell = (r, c) => {
    setPredictedFace((prev) => {
      const next = prev.map((row) => [...row]);
      const curr = Number(next[r][c]) || 0;
      next[r][c] = (curr % 9) + 1;
      return next;
    });
    setFaceSubmitted(false);
  };

  const handleSelectFaceChallenge = (idx) => {
    setFaceIdx(idx);
    setPredictedFace(makeEmptyPredictionGrid());
    setFaceSubmitted(false);
    setFaceRevealed(false);
  };

  const handleNextFaceChallenge = () => {
    handleSelectFaceChallenge((faceIdx + 1) % FACE_PREDICTION_CHALLENGES.length);
  };

  const handleCubeCellCycle = (faceKey, r, c) => {
    setPredictedCube((prev) => {
      const next = cloneCube(prev);
      next[faceKey][r][c] = (next[faceKey][r][c] % 6) + 1;
      return next;
    });
    setCubeSubmitted(false);
  };

  const handleCubeCellSet = (faceKey, r, c, val) => {
    setPredictedCube((prev) => {
      const next = cloneCube(prev);
      next[faceKey][r][c] = val;
      return next;
    });
    setCubeSubmitted(false);
  };

  const handleSelectCubeChallenge = (idx) => {
    setCubeIdx(idx);
    setPredictedCube(cloneCube(buildCubePredictionChallenge(CUBE_PREDICTION_CHALLENGES[idx]).initialCube));
    setCubeSubmitted(false);
    setCubeRevealed(false);
  };

  const handleNextCubeChallenge = () => {
    handleSelectCubeChallenge((cubeIdx + 1) % CUBE_PREDICTION_CHALLENGES.length);
  };

  return (
    <div className="rubik-step-stack">
      {/* Mode Switcher */}
      <div className="rubik-card">
        <div className="rubik-toolbar-row">
          <div className="rubik-pill-toggle" role="tablist" aria-label="Prediction exercise mode">
            <button
              type="button"
              role="tab"
              aria-selected={subMode === 'face'}
              className={`rubik-pill-btn ${subMode === 'face' ? 'active' : ''}`}
              onClick={() => setSubMode('face')}
            >
              <Grid size={14} aria-hidden="true" />
              <span>Part A: Single 3×3 Face</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subMode === 'cube'}
              className={`rubik-pill-btn ${subMode === 'cube' ? 'active' : ''}`}
              onClick={() => setSubMode('cube')}
            >
              <Box size={14} aria-hidden="true" />
              <span>Part B: Complete 3×3 Cube</span>
            </button>
          </div>

          <div className="rubik-insight-strip rn-inline-note">
            <Info size={14} className="rubik-insight-icon" aria-hidden="true" />
            <span>
              {isAdvanced
                ? 'Clockwise quarter-turns use R(−90°) = [[0, 1], [−1, 0]] on +x right, +y up (consistent with Module 1).'
                : 'Clockwise means turning in the direction of a clock hand while looking straight at that face.'}
            </span>
          </div>
        </div>
      </div>

      {/* PART A: SINGLE 3x3 FACE PREDICTION */}
      {subMode === 'face' && (
        <div className="rubik-step-stack">
          <div className="rubik-card">
            <div className="rubik-card-head">
              <div>
                <h3 className="rubik-card-title">Exercise: {activeFaceChallenge.title}</h3>
                <p className="rubik-card-sub">
                  Enter numbers <strong>1–9</strong> (or click cells to cycle) to predict the face after{' '}
                  <strong>{activeFaceChallenge.angleLabel}</strong>.
                </p>
              </div>
              <div className="rubik-action-cluster">
                <button
                  type="button"
                  className="rubik-btn-secondary"
                  onClick={() => {
                    setPredictedFace(makeEmptyPredictionGrid());
                    setFaceSubmitted(false);
                    setFaceRevealed(false);
                  }}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  className="rubik-btn-secondary"
                  onClick={handleNextFaceChallenge}
                >
                  <Shuffle size={14} aria-hidden="true" />
                  <span>New Exercise</span>
                </button>
              </div>
            </div>

            <div className="rubik-orbit-filter-row" role="group" aria-label="Select rotation exercise">
              {FACE_PREDICTION_CHALLENGES.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleSelectFaceChallenge(idx)}
                  className={`rubik-orbit-btn ${faceIdx === idx ? 'active' : ''}`}
                  aria-pressed={faceIdx === idx}
                >
                  {ch.title}
                </button>
              ))}
            </div>
          </div>

          <div className="rubik-card">
            <div className="rn-predict-row">
              {/* Initial Face */}
              <div className="rn-face-panel">
                <span className="rubik-mini-face-title">Initial Face (S)</span>
                <div className="rn-grid-3x3">
                  {INITIAL_FACE_GRID.flat().map((num) => (
                    <div
                      key={num}
                      className="rn-sticker-cell"
                      style={{
                        backgroundColor: `${STICKER_COLORS[num]}2e`,
                        borderColor: STICKER_COLORS[num]
                      }}
                    >
                      {num}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rn-arrow-block">
                <span className="rubik-feedback-badge">{activeFaceChallenge.angleLabel}</span>
                <ArrowRight size={20} aria-hidden="true" />
                {isAdvanced && (
                  <span className="rn-small-formula">
                    <MathView math={`R^{${activeFaceChallenge.quarters}}`} />
                  </span>
                )}
              </div>

              {/* Editable Prediction Face */}
              <div className="rn-face-panel">
                <span className="rubik-mini-face-title">Your Prediction (S′)</span>
                <div className="rn-grid-3x3">
                  {predictedFace.map((row, r) =>
                    row.map((val, c) => {
                      const isCorrect =
                        faceSubmitted &&
                        Number(val) === activeFaceChallenge.targetGrid[r][c];
                      const isWrong = faceSubmitted && !isCorrect;
                      return (
                        <input
                          key={`${r}-${c}`}
                          type="number"
                          min={1}
                          max={9}
                          value={val}
                          onChange={(e) => handleFaceCellChange(r, c, e.target.value)}
                          onDoubleClick={() => handleCycleFaceCell(r, c)}
                          className={`rn-predict-input ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`}
                          aria-label={`Predicted sticker at row ${r + 1}, column ${c + 1}`}
                        />
                      );
                    })
                  )}
                </div>
              </div>

              {/* Actual Computed Result (after submit or reveal) */}
              {(faceSubmitted || faceRevealed) && (
                <div className="rn-face-panel">
                  <span className="rubik-mini-face-title">Actual Result (TS)</span>
                  <div className="rn-grid-3x3">
                    {activeFaceChallenge.targetGrid.flat().map((num, idx) => (
                      <div
                        key={idx}
                        className="rn-sticker-cell"
                        style={{
                          backgroundColor: `${STICKER_COLORS[num]}38`,
                          borderColor: STICKER_COLORS[num]
                        }}
                      >
                        {num}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rn-action-bar">
              <button
                type="button"
                className="rubik-btn-primary"
                onClick={() => setFaceSubmitted(true)}
              >
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>Submit Prediction</span>
              </button>
              <button
                type="button"
                className="rubik-btn-secondary"
                onClick={() => setFaceRevealed((v) => !v)}
              >
                <Eye size={14} aria-hidden="true" />
                <span>{faceRevealed ? 'Hide Answer' : 'Reveal Answer'}</span>
              </button>
              <span className="rn-meta-note">
                Matrix: <code>{activeFaceChallenge.matrixLabel}</code>
              </span>
            </div>

            {faceSubmitted && (
              <div
                className={faceResult.exactMatch ? 'rubik-equivalence-bar' : 'rubik-diff-banner'}
                aria-live="polite"
              >
                {faceResult.exactMatch ? (
                  <CheckCircle2 size={16} className="rubik-eq-icon" aria-hidden="true" />
                ) : (
                  <XCircle size={16} className="rubik-diff-icon" aria-hidden="true" />
                )}
                <span>
                  {faceResult.exactMatch
                    ? 'Exact match! All 9 sticker positions agree with the rotation matrix.'
                    : `${faceResult.matched} / 9 correct. Red-bordered cells differ from the actual result — adjust them and submit again!`}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PART B: COMPLETE 3x3 CUBE PREDICTION */}
      {subMode === 'cube' && (
        <div className="rubik-step-stack">
          <div className="rubik-card">
            <div className="rubik-card-head">
              <div>
                <h3 className="rubik-card-title">{activeCubeChallenge.title}</h3>
                <p className="rubik-card-sub">{activeCubeChallenge.description}</p>
              </div>
              <div className="rubik-action-cluster">
                <button
                  type="button"
                  className="rubik-btn-secondary"
                  onClick={() => {
                    setPredictedCube(cloneCube(activeCubeChallenge.initialCube));
                    setCubeSubmitted(false);
                    setCubeRevealed(false);
                  }}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Reset Prediction</span>
                </button>
                <button
                  type="button"
                  className="rubik-btn-secondary"
                  onClick={handleNextCubeChallenge}
                >
                  <Shuffle size={14} aria-hidden="true" />
                  <span>New Exercise</span>
                </button>
              </div>
            </div>

            <div className="rubik-orbit-filter-row" role="group" aria-label="Select cube prediction challenge">
              {CUBE_PREDICTION_CHALLENGES.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleSelectCubeChallenge(idx)}
                  className={`rubik-orbit-btn ${cubeIdx === idx ? 'active' : ''}`}
                  aria-pressed={cubeIdx === idx}
                >
                  {ch.title}
                </button>
              ))}
            </div>

            <div className="rubik-history-panel">
              <div className="rubik-history-row">
                <span className="rubik-toolbar-label">Move Sequence to Apply:</span>
                <div className="rubik-history-pills">
                  {activeCubeChallenge.moves.map((m, i) => (
                    <React.Fragment key={`${m}-${i}`}>
                      {i > 0 && <ArrowRight size={12} className="rubik-history-arrow" aria-hidden="true" />}
                      <span className="rubik-history-pill">{m}</span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
              <span className="rubik-card-sub">
                Color key: 1=White, 2=Yellow, 3=Red, 4=Orange, 5=Green, 6=Blue. Select a face below and click stickers to cycle colors (or use the quick number buttons).
              </span>
            </div>
          </div>

          <div className="rubik-two-col">
            {/* Initial Cube */}
            <section className="rubik-card">
              <Rubik3DCubeView
                cube={activeCubeChallenge.initialCube}
                compact
                title="Initial State (S)"
                subtitle="Starting cube before applying the move sequence"
              />
            </section>

            {/* Editable Prediction Face */}
            <section className="rubik-card">
              <div className="rubik-card-head compact">
                <div>
                  <h3 className="rubik-card-title">Edit Your Predicted Cube</h3>
                  <p className="rubik-card-sub">Pick a face to edit; click any cell to cycle 1–6.</p>
                </div>
              </div>

              <div className="rubik-face-selector-row" role="tablist" aria-label="Select face to edit prediction">
                {['U', 'L', 'F', 'R', 'B', 'D'].map((fk) => {
                  const meta = FACE_META[fk];
                  const col = COLOR_MAP[meta.colorId];
                  return (
                    <button
                      key={fk}
                      type="button"
                      role="tab"
                      aria-selected={cubePredFaceKey === fk}
                      onClick={() => setCubePredFaceKey(fk)}
                      className={`rubik-face-select-btn ${cubePredFaceKey === fk ? 'active' : ''}`}
                    >
                      <span
                        className="rubik-color-dot"
                        style={{ backgroundColor: col.hex, borderColor: col.borderHex }}
                        aria-hidden="true"
                      />
                      <span>{fk}</span>
                    </button>
                  );
                })}
              </div>

              <div className="rn-editor-wrap">
                <div className="rn-grid-3x3">
                  {predictedCube[cubePredFaceKey].map((row, r) =>
                    row.map((val, c) => {
                      const col = COLOR_MAP[val];
                      const key = `${cubePredFaceKey}-${r}-${c}`;
                      const isWrong = cubeSubmitted && cubeResult.diffKeys.has(key);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleCubeCellCycle(cubePredFaceKey, r, c)}
                          className={`rn-sticker-btn ${isWrong ? 'wrong' : ''}`}
                          style={{
                            backgroundColor: col.hex,
                            color: col.darkTextHex,
                            borderColor: isWrong ? '#EF4444' : col.borderHex
                          }}
                          aria-label={`${FACE_META[cubePredFaceKey].name} row ${r + 1} col ${c + 1}, color ${val} (${col.name}). Click to cycle.`}
                        >
                          {val}
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="rn-palette-col">
                  <span className="rubik-card-sub">Fill face {cubePredFaceKey}:</span>
                  <div className="rn-quick-palette">
                    {[1, 2, 3, 4, 5, 6].map((cid) => {
                      const col = COLOR_MAP[cid];
                      return (
                        <button
                          key={cid}
                          type="button"
                          className="rubik-orbit-btn"
                          onClick={() => {
                            for (let r = 0; r < 3; r++) {
                              for (let c = 0; c < 3; c++) {
                                handleCubeCellSet(cubePredFaceKey, r, c, cid);
                              }
                            }
                          }}
                          title={`Fill ${cubePredFaceKey} with ${col.name} (${cid})`}
                        >
                          {cid}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="rn-action-bar">
                <button
                  type="button"
                  className="rubik-btn-primary"
                  onClick={() => setCubeSubmitted(true)}
                >
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>Check Cube Prediction</span>
                </button>
                <button
                  type="button"
                  className="rubik-btn-secondary"
                  onClick={() => setCubeRevealed((v) => !v)}
                >
                  <Eye size={14} aria-hidden="true" />
                  <span>{cubeRevealed ? 'Hide Actual Cube' : 'Reveal Actual Cube'}</span>
                </button>
              </div>

              {cubeSubmitted && (
                <div
                  className={cubeResult.exactMatch ? 'rubik-equivalence-bar' : 'rubik-diff-banner'}
                  aria-live="polite"
                >
                  {cubeResult.exactMatch ? (
                    <CheckCircle2 size={16} className="rubik-eq-icon" aria-hidden="true" />
                  ) : (
                    <XCircle size={16} className="rubik-diff-icon" aria-hidden="true" />
                  )}
                  <span>
                    {cubeResult.exactMatch
                      ? 'Exact match! All 54 stickers match the computed cube.'
                      : `${cubeResult.matched} / 54 stickers match (${cubeResult.diffKeys.size} still differ).`}
                  </span>
                </div>
              )}
            </section>
          </div>

          {/* Side-by-side Predicted vs Actual Matrices */}
          <div className="rubik-card">
            <h3 className="rubik-card-title">Predicted Face Matrices</h3>
            <RubikSixMatricesView
              cube={predictedCube}
              highlightKeys={cubeSubmitted ? cubeResult.diffKeys : new Set()}
              compact
            />
          </div>

          {(cubeSubmitted || cubeRevealed) && (
            <div className="rubik-card">
              <div className="rubik-card-head compact">
                <h3 className="rubik-card-title">Actual Computed State (after {activeCubeChallenge.moves.join(' → ')})</h3>
              </div>
              <div className="rubik-two-col">
                <Rubik3DCubeView
                  cube={activeCubeChallenge.actualCube}
                  compact
                  title="Actual Result (3D)"
                  subtitle="Computed directly by SportLens/RubikLens/utils/rubikCube.js"
                />
                <RubikSixMatricesView cube={activeCubeChallenge.actualCube} compact />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
