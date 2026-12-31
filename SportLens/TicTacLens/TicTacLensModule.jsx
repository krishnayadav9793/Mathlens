import React, { useState, useMemo, useCallback } from "react";
import {
  RotateCcw,
  Undo2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Binary,
  Sparkles,
} from "lucide-react";
import { useLearnerLevel } from "../../shared/hooks/useLearnerLevel.js";
import { MathView } from "../../shared/ui/MathView.jsx";
import Board from "./components/Board";
import MatrixDisplay from "./components/MatrixDisplay";
import BoardSizeSelector from "./components/BoardSizeSelector";
import StepOne from "./steps/StepOne";
import StepTwo from "./steps/StepTwo";
import StepThreeMaskBuilder from "./steps/StepThreeMaskBuilder";
import StepFourPatternMethods from "./steps/StepFourPatternMethods";
import StepFiveMatrixVector from "./steps/StepFiveMatrixVector";
import StepSixSlidingMask from "./steps/StepSixSlidingMask";
import StepSevenCustomPatterns from "./steps/StepSevenCustomPatterns"; 
import StepEightTransformations from "./steps/StepEightTransformations";
import StepNineSymmetry from "./steps/StepNineSymmetry";

import {
  PLACEMENT_MODES,
  TICTAC_STEPS,
} from "./constants/tictacSteps";
import {
  SYMBOL_VALUES,
  createEmptyBoard,
  createZeroMatrix,
  createDeltaMatrix,
  addMatrices,
  boardToMatrix,
  evaluateLineSums,
  getPresetMoves,
} from "./math/matrix";
import "./styles/TicTacLens.css";

function buildSequentialMoves(size, rawMoves) {
  const runningBoard = createEmptyBoard(size);
  let currentMatrix = createZeroMatrix(size);
  const built = [];

  for (const mv of rawMoves) {
    const { row, col, symbol } = mv;
    if (row < 0 || row >= size || col < 0 || col >= size) continue;
    const prevSymbol = runningBoard[row][col];
    const delta = (SYMBOL_VALUES[symbol] ?? 0) - (SYMBOL_VALUES[prevSymbol] ?? 0);
    if (delta === 0) continue;

    const moveMatrix = createDeltaMatrix(size, row, col, delta);
    const matrixAfter = addMatrices(currentMatrix, moveMatrix);
    runningBoard[row][col] = symbol;

    built.push({
      row,
      col,
      prevSymbol,
      nextSymbol: symbol,
      delta,
      matrixBefore: currentMatrix,
      moveMatrix,
      matrixAfter,
    });
    currentMatrix = matrixAfter;
  }

  return built;
}

export default function TicTacLensModule({ level: controlledLevel }) {
  const { level } = useLearnerLevel(controlledLevel);
  const isAdvanced = level === "advanced";

  const [size, setSize] = useState(3);
  const [moves, setMoves] = useState(() =>
    buildSequentialMoves(3, getPresetMoves(3, "sample"))
  );
  const [placementMode, setPlacementMode] = useState("cycle");
  const [lessonStep, setLessonStep] = useState(1);
  const [selectedCell, setSelectedCell] = useState({ row: 0, col: 0 });
  const [hoveredCell, setHoveredCell] = useState(null);
  const [activePreset, setActivePreset] = useState("sample");

  const board = useMemo(() => {
    const grid = createEmptyBoard(size);
    for (const mv of moves) {
      grid[mv.row][mv.col] = mv.nextSymbol;
    }
    return grid;
  }, [size, moves]);

  const matrix = useMemo(() => boardToMatrix(board), [board]);
  const lineStats = useMemo(() => evaluateLineSums(matrix), [matrix]);

  const winningCells = useMemo(
    () => lineStats.winningLines.flatMap((line) => line.cells),
    [lineStats.winningLines]
  );

  const activeStepMeta = TICTAC_STEPS[lessonStep - 1] || TICTAC_STEPS[0];
  const progressPct = (lessonStep / TICTAC_STEPS.length) * 100;
  const isBoardWorkspaceStep = lessonStep <= 2;

  const applySymbolAt = useCallback(
    (row, col, nextSymbol) => {
      setSelectedCell({ row, col });
      const prevSymbol = board[row]?.[col] ?? "";
      const delta =
        (SYMBOL_VALUES[nextSymbol] ?? 0) - (SYMBOL_VALUES[prevSymbol] ?? 0);
      if (delta === 0) return;

      const moveMatrix = createDeltaMatrix(size, row, col, delta);
      const matrixAfter = addMatrices(matrix, moveMatrix);

      setActivePreset(null);
      setMoves((prev) => [
        ...prev,
        {
          row,
          col,
          prevSymbol,
          nextSymbol,
          delta,
          matrixBefore: matrix,
          moveMatrix,
          matrixAfter,
        },
      ]);
    },
    [board, matrix, size]
  );

  const handleCellClick = useCallback(
    (row, col) => {
      const current = board[row]?.[col] ?? "";
      let next = current;

      if (placementMode === "cycle") {
        next = current === "" ? "X" : current === "X" ? "O" : "";
      } else if (placementMode === "X") {
        next = current === "X" ? "" : "X";
      } else if (placementMode === "O") {
        next = current === "O" ? "" : "O";
      } else if (placementMode === "clear") {
        next = "";
      }

      applySymbolAt(row, col, next);
    },
    [board, placementMode, applySymbolAt]
  );

  const handleSizeChange = useCallback((nextSize) => {
    setSize(nextSize);
    setMoves([]);
    setActivePreset(null);
    setSelectedCell({ row: 0, col: 0 });
    setHoveredCell(null);
  }, []);

  const handleReset = useCallback(() => {
    setMoves([]);
    setActivePreset(null);
    setSelectedCell({ row: 0, col: 0 });
    setHoveredCell(null);
  }, []);

  const handleUndo = useCallback(() => {
    setActivePreset(null);
    setMoves((prev) => {
      if (prev.length === 0) return prev;
      const nextMoves = prev.slice(0, -1);
      const last = nextMoves[nextMoves.length - 1];
      if (last) {
        setSelectedCell({ row: last.row, col: last.col });
      }
      return nextMoves;
    });
  }, []);

  const handleApplyPreset = useCallback(
    (presetId) => {
      const built = buildSequentialMoves(size, getPresetMoves(size, presetId));
      setMoves(built);
      setActivePreset(presetId);
      const last = built[built.length - 1];
      setSelectedCell(last ? { row: last.row, col: last.col } : { row: 0, col: 0 });
    },
    [size]
  );

  const handleLoadAdditionDemo = useCallback(() => {
    const mid = Math.floor(size / 2);
    const built = buildSequentialMoves(size, [
      { row: 0, col: 0, symbol: "X" },
      { row: mid, col: mid, symbol: "O" },
    ]);
    setMoves(built);
    setActivePreset("addition");
    setSelectedCell({ row: mid, col: mid });
  }, [size]);

  const handlePrevLesson = () => setLessonStep((s) => Math.max(1, s - 1));
  const handleNextLesson = () =>
    setLessonStep((s) => Math.min(TICTAC_STEPS.length, s + 1));

  return (
    <div className="tic-tac-lens">
      {/* Unified SportLens Masthead & 6-Step Progression Bar */}
      <div className="step-header-box ttl-header-box">
        <div className="ttl-masthead-top">
          <div className="ttl-masthead-badges">
            <span className="badge-tag-mini">TicTacLens • Sport 03</span>
            <span
              className={`ttl-level-badge ${isAdvanced ? "advanced" : "basic"}`}
            >
              {isAdvanced ? (
                <Binary size={13} aria-hidden="true" />
              ) : (
                <GraduationCap size={13} aria-hidden="true" />
              )}
              <span>{isAdvanced ? "Advanced Mode" : "Basic Mode"}</span>
            </span>
          </div>

          <div
            className="ttl-progress-wrap"
            aria-label={`Step ${lessonStep} of ${TICTAC_STEPS.length}`}
          >
            <span className="ttl-progress-text">
              Step <strong>{lessonStep}</strong> of <strong>{TICTAC_STEPS.length}</strong>
            </span>
            <div
              className="ttl-progress-track"
              role="progressbar"
              aria-valuenow={lessonStep}
              aria-valuemin={1}
              aria-valuemax={TICTAC_STEPS.length}
            >
              <div
                className="ttl-progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="ttl-header-main">
          <div className="ttl-header-copy">
            <h1 className="ttl-main-title">
              Linear Algebra &amp; Pattern Recognition on Game Matrices
            </h1>
            <p className="step-description ttl-header-desc">
              Encode symbols as matrices, track turns via matrix addition, build binary pattern masks,
              compare Hadamard and vector dot products, unify detection with s = Wx, and scan larger grids using sliding masks.
            </p>
          </div>

          {isBoardWorkspaceStep && (
            <div className="ttl-header-actions">
              <BoardSizeSelector size={size} onChange={handleSizeChange} />
              <div className="ttl-action-buttons">
                <button
                  type="button"
                  className="ttl-nav-btn"
                  onClick={handleUndo}
                  disabled={moves.length === 0}
                  title="Undo last move"
                >
                  <Undo2 size={14} aria-hidden="true" />
                  <span>Undo</span>
                </button>
                <button
                  type="button"
                  className="ttl-nav-btn"
                  onClick={handleReset}
                  disabled={moves.length === 0}
                  title="Reset board to zero matrix A₀"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 6-Step Tab Bar */}
        <div
          className="ttl-stepper-bar"
          role="tablist"
          aria-label="TicTacLens 6-step curriculum progression"
        >
          {TICTAC_STEPS.map((st) => {
            const Icon = st.icon;
            const isActive = lessonStep === st.id;
            const isCompleted = lessonStep > st.id;
            return (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-current={isActive ? "step" : undefined}
                onClick={() => setLessonStep(st.id)}
                className={`sub-chapter-pill ttl-step-pill ${
                  isActive ? "active" : ""
                } ${isCompleted ? "completed" : ""}`}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{st.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Consistent Active Lesson Banner (Title + Objective + Summary + Formula + Nav) */}
      <div className="ttl-lesson-banner">
        <div className="ttl-lesson-banner-text">
          <h2 className="ttl-lesson-title">{activeStepMeta.title}</h2>
          <p className="ttl-lesson-objective">
            <strong>Objective:</strong> {activeStepMeta.objective}
          </p>
          <p className="ttl-lesson-desc">
            {isAdvanced
              ? activeStepMeta.advancedSummary
              : activeStepMeta.basicSummary}
          </p>
          <div className="ttl-lesson-formula-pill">
            <MathView math={activeStepMeta.formula} />
          </div>
        </div>

        <div className="ttl-lesson-nav" aria-label="Lesson step navigation">
          <button
            type="button"
            className="ttl-nav-btn"
            onClick={handlePrevLesson}
            disabled={lessonStep <= 1}
          >
            <ChevronLeft size={15} aria-hidden="true" />
            <span>Previous</span>
          </button>
          <button
            type="button"
            className="ttl-nav-btn primary"
            onClick={handleNextLesson}
            disabled={lessonStep >= TICTAC_STEPS.length}
          >
            <span>Next</span>
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Module I Shared Interactive Split Board + Numerical Matrix (Steps 1–2) */}
      {isBoardWorkspaceStep && (
        <>
          <div className="ttl-toolbar">
            <div className="ttl-toolbar-group" role="group" aria-label="Placement mode">
              <span className="ttl-toolbar-label">Click Action:</span>
              <div className="ttl-pill-row">
                {PLACEMENT_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    className={`ttl-toggle-btn ${
                      placementMode === mode.id ? "active" : ""
                    }`}
                    onClick={() => setPlacementMode(mode.id)}
                    aria-pressed={placementMode === mode.id}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="ttl-toolbar-group" role="group" aria-label="Starter presets">
              <span className="ttl-toolbar-label">
                <Sparkles size={13} aria-hidden="true" /> Presets:
              </span>
              <div className="ttl-pill-row">
                <button
                  type="button"
                  className={`ttl-toggle-btn ${activePreset === "sample" ? "active" : ""}`}
                  aria-pressed={activePreset === "sample"}
                  onClick={() => handleApplyPreset("sample")}
                >
                  Initial Board
                </button>
                <button
                  type="button"
                  className={`ttl-toggle-btn ${activePreset === "diag-x" ? "active" : ""}`}
                  aria-pressed={activePreset === "diag-x"}
                  onClick={() => handleApplyPreset("diag-x")}
                >
                  Diagonal X
                </button>
                <button
                  type="button"
                  className={`ttl-toggle-btn ${activePreset === "near-win" ? "active" : ""}`}
                  aria-pressed={activePreset === "near-win"}
                  onClick={() => handleApplyPreset("near-win")}
                >
                  Near Win
                </button>
              </div>
            </div>
          </div>

          <div className="ttl-main-grid">
            <section className="ttl-panel-card" aria-label="Interactive Game Board">
              <div className="ttl-panel-head">
                <div>
                  <h3 className="ttl-panel-title">Game Board ({size}×{size})</h3>
                  <p className="ttl-panel-sub">
                    Click any square to place or cycle a symbol
                  </p>
                </div>
                <span
                  className={`ttl-status-chip ${
                    lineStats.winner === "X"
                      ? "is-x"
                      : lineStats.winner === "O"
                      ? "is-o"
                      : lineStats.winner === "Both"
                      ? "is-both"
                      : ""
                  }`}
                >
                  {lineStats.winner
                    ? lineStats.winner === "Both"
                      ? "Line Win: X & O"
                      : `Complete ${lineStats.winner} Line (±${size})`
                    : `${moves.length} Move${moves.length === 1 ? "" : "s"}`}
                </span>
              </div>

              <div className="ttl-panel-body">
                <Board
                  board={board}
                  onCellClick={handleCellClick}
                  selectedCell={selectedCell}
                  hoveredCell={hoveredCell}
                  onHoverCell={setHoveredCell}
                  winningCells={winningCells}
                />
              </div>

              <div className="ttl-panel-foot">
                <span>
                  Selected: <strong>(R{selectedCell.row + 1}, C{selectedCell.col + 1})</strong>
                </span>
                <span>X = +1 &nbsp;|&nbsp; O = −1 &nbsp;|&nbsp; Empty = 0</span>
              </div>
            </section>

            <section className="ttl-panel-card" aria-label="Matrix Representation">
              <div className="ttl-panel-head">
                <div>
                  <h3 className="ttl-panel-title">Numerical Matrix A</h3>
                  <p className="ttl-panel-sub">
                    Synchronized {size}×{size} matrix ({size * size} entries)
                  </p>
                </div>
                <span className="ttl-status-chip">
                  <MathView math={`A \\in \\{-1, 0, +1\\}^{${size}\\times${size}}`} />
                </span>
              </div>

              <div className="ttl-panel-body">
                <MatrixDisplay
                  matrix={matrix}
                  variant="result"
                  showIndices
                  title={null}
                  selectedCell={selectedCell}
                  hoveredCell={hoveredCell}
                  onSelectCell={setSelectedCell}
                  onHoverCell={setHoveredCell}
                  winningCells={winningCells}
                />
              </div>

              <div className="ttl-panel-foot">
                <span>
                  Entry A[{selectedCell.row + 1},{selectedCell.col + 1}] ={" "}
                  <strong>
                    {matrix[selectedCell.row]?.[selectedCell.col] > 0
                      ? `+${matrix[selectedCell.row][selectedCell.col]}`
                      : matrix[selectedCell.row]?.[selectedCell.col] ?? 0}
                  </strong>
                </span>
                <span>Click any matrix cell to highlight its board square</span>
              </div>
            </section>
          </div>
        </>
      )}

      {/* Active Educational Step Workspace */}
      <div className="ttl-stage-body">
        {lessonStep === 1 && (
          <StepOne
            board={board}
            matrix={matrix}
            lineStats={lineStats}
            selectedCell={selectedCell}
            onSetCellSymbol={applySymbolAt}
            isAdvanced={isAdvanced}
          />
        )}
        {lessonStep === 2 && (
          <StepTwo
            size={size}
            moves={moves}
            selectedCell={selectedCell}
            onSelectCell={setSelectedCell}
            onLoadAdditionDemo={handleLoadAdditionDemo}
            isAdvanced={isAdvanced}
          />
        )}
        {lessonStep === 3 && (
          <StepThreeMaskBuilder isAdvanced={isAdvanced} />
        )}
        {lessonStep === 4 && (
          <StepFourPatternMethods isAdvanced={isAdvanced} />
        )}
        {lessonStep === 5 && (
          <StepFiveMatrixVector isAdvanced={isAdvanced} />
        )}
        {lessonStep === 6 && (
          <StepSixSlidingMask isAdvanced={isAdvanced} /> 
        )}
        {lessonStep === 7 && (
          <StepSevenCustomPatterns isAdvanced={isAdvanced} />
        )}
        {lessonStep === 8 && (
          <StepEightTransformations isAdvanced={isAdvanced} />
        )}
        {lessonStep === 9 && (
          <StepNineSymmetry isAdvanced={isAdvanced} />
        )}
      </div>
          <div className="ttl-bottom-lesson-nav">
      <button
        type="button"
        className="ttl-nav-btn"
        onClick={handlePrevLesson}
        disabled={lessonStep <= 1}
      >
        <ChevronLeft size={15} aria-hidden="true" />
        <span>Previous Lesson Step</span>
      </button>

      <span className="ttl-bottom-indicator">
        Lesson {lessonStep} / {TICTAC_STEPS.length}:
        {" "}
        {activeStepMeta.shortTitle}
      </span>

      <button
        type="button"
        className="ttl-nav-btn primary"
        onClick={handleNextLesson}
        disabled={lessonStep >= TICTAC_STEPS.length}
      >
        <span>Next Lesson Step</span>
        <ChevronRight size={15} aria-hidden="true" />
      </button>
    </div>
        </div>
  );
}
