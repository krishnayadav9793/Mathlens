import React, { useState, useMemo } from "react";
import { CheckCircle2, RotateCcw, Eye, ChevronRight, AlertCircle } from "lucide-react";
import { MathView } from "../../../shared/ui/MathView.jsx";
import MatrixDisplay from "../components/MatrixDisplay";
import { createZeroMatrix } from "../math/matrix";
import { PATTERN_MASKS_3X3, compareMasks } from "../math/patternRecognition";

export default function StepThreeMaskBuilder({ isAdvanced = false }) {
  const [targetIdx, setTargetIdx] = useState(4); // Default P5: Second column
  const [userMask, setUserMask] = useState(() => createZeroMatrix(3));
  const [checked, setChecked] = useState(false);
  const [completedIds, setCompletedIds] = useState(() => new Set());
  const [hoveredCell, setHoveredCell] = useState(null);

  const targetMask = PATTERN_MASKS_3X3[targetIdx];

  const evaluation = useMemo(
    () => compareMasks(userMask, targetMask.matrix),
    [userMask, targetMask]
  );

  const correctSet = useMemo(
    () => new Set(evaluation.correctCells.map(([r, c]) => `${r},${c}`)),
    [evaluation.correctCells]
  );
  const incorrectSet = useMemo(
    () => new Set(evaluation.incorrectCells.map(([r, c]) => `${r},${c}`)),
    [evaluation.incorrectCells]
  );
  const missedSet = useMemo(
    () => new Set(evaluation.missedCells.map(([r, c]) => `${r},${c}`)),
    [evaluation.missedCells]
  );

  const handleToggleCell = (r, c) => {
    setChecked(false);
    setUserMask((prev) =>
      prev.map((row, ri) =>
        row.map((val, ci) => (ri === r && ci === c ? (val === 1 ? 0 : 1) : val))
      )
    );
  };

  const handleCheck = () => {
    setChecked(true);
    if (evaluation.isExactMatch) {
      setCompletedIds((prev) => {
        const next = new Set(prev);
        next.add(targetMask.id);
        return next;
      });
    }
  };

  const handleClear = () => {
    setUserMask(createZeroMatrix(3));
    setChecked(false);
  };

  const handleSelectTarget = (idx) => {
    setTargetIdx(idx);
    setUserMask(createZeroMatrix(3));
    setChecked(false);
  };

  const handleRevealSolution = () => {
    setUserMask(targetMask.matrix.map((row) => [...row]));
    setChecked(true);
    setCompletedIds((prev) => {
      const next = new Set(prev);
      next.add(targetMask.id);
      return next;
    });
  };

  const toBmatrix = (mat) =>
    `\\begin{bmatrix} ${mat.map((row) => row.join(" & ")).join(" \\\\ ")} \\end{bmatrix}`;

  const activeCount = userMask.flat().filter((v) => v === 1).length;

  return (
    <div className="ttl-step-workspace">
      {/* Target Selection Bar */}
      <div className="ttl-subcard">
        <div className="ttl-subcard-head">
          <div>
            <h3 className="ttl-subcard-title">
              Pattern Construction Task — {targetMask.id} ({targetMask.shortName})
            </h3>
            <p className="ttl-subcard-desc">
              <strong>Instruction:</strong> {targetMask.prompt} Click squares on the 3×3 grid to assign{" "}
              <code>1</code> to target cells and keep <code>0</code> elsewhere.
            </p>
          </div>
          <span className="ttl-status-chip">
            Completed: {completedIds.size} / {PATTERN_MASKS_3X3.length}
          </span>
        </div>

        <div className="ttl-mask-tabs" role="tablist" aria-label="Select target winning pattern P1 to P8">
          {PATTERN_MASKS_3X3.map((mask, idx) => {
            const isActive = idx === targetIdx;
            const isDone = completedIds.has(mask.id);
            return (
              <button
                key={mask.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`ttl-toggle-btn ${isActive ? "active" : ""} ${
                  isDone && !isActive ? "is-done" : ""
                }`}
                onClick={() => handleSelectTarget(idx)}
              >
                {mask.id}: {mask.shortName} {isDone ? "✓" : ""}
              </button>
            );
          })}
        </div>
      </div>

      {/* Symmetrical Enlarged Grid & Matrix Cards */}
      <div className="ttl-main-grid">
        <section className="ttl-panel-card" aria-label="Interactive Pattern Mask Grid">
          <div className="ttl-panel-head">
            <div>
              <h3 className="ttl-panel-title">Interactive Binary Mask Grid</h3>
              <p className="ttl-panel-sub">
                Click squares to toggle 0 ↔ 1 &nbsp;|&nbsp; Active cells: <strong>{activeCount} / 3</strong>
              </p>
            </div>
            <div className="ttl-action-buttons">
              <button type="button" className="ttl-nav-btn" onClick={handleClear}>
                <RotateCcw size={14} aria-hidden="true" />
                <span>Try Again</span>
              </button>
              <button type="button" className="ttl-nav-btn" onClick={handleRevealSolution}>
                <Eye size={14} aria-hidden="true" />
                <span>Show Pattern</span>
              </button>
              <button type="button" className="ttl-nav-btn primary" onClick={handleCheck}>
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>Check Mask</span>
              </button>
            </div>
          </div>

          <div className="ttl-panel-body ttl-panel-body--lg">
            <div className="ttl-board-shell">
              <div className="ttl-board-col-headers" style={{ "--board-size": 3 }} aria-hidden="true">
                <span className="ttl-axis-corner" />
                {[1, 2, 3].map((col, ci) => (
                  <span key={col} className={`ttl-axis-label ${hoveredCell?.col === ci ? "active" : ""}`}>
                    C{col}
                  </span>
                ))}
              </div>
              <div className="ttl-board-body">
                <div className="ttl-board-row-headers" style={{ "--board-size": 3 }} aria-hidden="true">
                  {[1, 2, 3].map((row, ri) => (
                    <span key={row} className={`ttl-axis-label ${hoveredCell?.row === ri ? "active" : ""}`}>
                      R{row}
                    </span>
                  ))}
                </div>

                <div className="ttl-mask-grid-editor ttl-mask-grid-editor--lg" role="grid" aria-label="Editable 3 by 3 binary mask grid">
                  {userMask.map((row, r) =>
                    row.map((val, c) => {
                      const key = `${r},${c}`;
                      const isHovered = hoveredCell?.row === r && hoveredCell?.col === c;
                      const isCorrect = checked && correctSet.has(key);
                      const isIncorrect = checked && incorrectSet.has(key);
                      const isMissed = checked && missedSet.has(key);

                      return (
                        <button
                          key={key}
                          type="button"
                          role="gridcell"
                          className={`ttl-mask-cell ${val === 1 ? "is-one" : "is-zero"} ${
                            isHovered ? "is-hovered" : ""
                          } ${isCorrect ? "feedback-correct" : ""} ${
                            isIncorrect ? "feedback-wrong" : ""
                          } ${isMissed ? "feedback-missed" : ""}`}
                          onClick={() => handleToggleCell(r, c)}
                          onMouseEnter={() => setHoveredCell({ row: r, col: c })}
                          onMouseLeave={() => setHoveredCell(null)}
                          aria-label={`Mask cell row ${r + 1} col ${c + 1}: ${val}`}
                        >
                          {val}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>

          {checked ? (
            <div className={`ttl-dim-status ${evaluation.isExactMatch ? "is-valid" : "is-invalid"}`}>
              {evaluation.isExactMatch ? (
                <>
                  <CheckCircle2 size={18} />
                  <div className="ttl-feedback-row">
                    <span>
                      <strong>Exact Match for {targetMask.id} ({targetMask.shortName}).</strong> All target{" "}
                      <code>1</code> cells align cleanly.
                    </span>
                    {targetIdx < PATTERN_MASKS_3X3.length - 1 && (
                      <button
                        type="button"
                        className="ttl-nav-btn primary"
                        onClick={() => handleSelectTarget(targetIdx + 1)}
                      >
                        <span>Next Mask</span>
                        <ChevronRight size={14} />
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <AlertCircle size={18} />
                  <div>
                    <strong>Review Needed:</strong> {evaluation.correctCells.length}/{evaluation.totalOnes} matched,{" "}
                    {evaluation.incorrectCells.length} extra, and {evaluation.missedCells.length} missed cell(s).
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="ttl-panel-foot">
              <span>Selected Cells: <strong>{activeCount}</strong></span>
              <span>Select target cells then click Check Mask</span>
            </div>
          )}
        </section>

        <section className="ttl-panel-card" aria-label="Resulting Binary Mask Matrix">
          <div className="ttl-panel-head">
            <div>
              <h3 className="ttl-panel-title">Resulting Binary Matrix</h3>
              <p className="ttl-panel-sub">
                Candidate <MathView math={`P_{\\text{candidate}} \\in \\{0, 1\\}^{3 \\times 3}`} /> synchronized live
              </p>
            </div>
            <span className="ttl-status-chip">
              vec(P)ᵀ = [{userMask.flat().join(" ")}]
            </span>
          </div>

          <div className="ttl-panel-body ttl-panel-body--lg">
            <MatrixDisplay
              matrix={userMask}
              variant="mask"
              showIndices
              large
              hoveredCell={hoveredCell}
              onHoverCell={setHoveredCell}
              onSelectCell={({ row, col }) => handleToggleCell(row, col)}
              title={`Candidate Matrix (${targetMask.id})`}
            />
          </div>

          <div className="ttl-formula-strip">
            <MathView math={`${targetMask.id}^{\\text{candidate}} = ${toBmatrix(userMask)}`} displayMode={false} />
          </div>

          {isAdvanced && (
            <div className="ttl-panel-foot">
              <span>
                Each binary mask acts as an indicator template extracting the winning subspace via dot product with{" "}
                <MathView math="A" />.
              </span>
            </div>
          )}
        </section>
      </div>

      {/* Reference Gallery of All 8 Winning Pattern Masks (P1–P8) */}
      <div className="ttl-subcard">
        <div className="ttl-subcard-head">
          <div>
            <h3 className="ttl-subcard-title">Reference Gallery: All Eight Winning Pattern Masks (P₁–P₈)</h3>
            <p className="ttl-subcard-desc">
              Three horizontal rows (P₁–P₃), three vertical columns (P₄–P₆), and two diagonals (P₇–P₈). Click any mask to construct it above.
            </p>
          </div>
        </div>

        <div className="ttl-mask-gallery">
          {PATTERN_MASKS_3X3.map((mask, idx) => (
            <button
              key={mask.id}
              type="button"
              className={`ttl-gallery-card ${idx === targetIdx ? "active" : ""}`}
              onClick={() => handleSelectTarget(idx)}
            >
              <div className="ttl-gallery-mini-grid">
                {mask.matrix.map((row, r) =>
                  row.map((val, c) => (
                    <span key={`${r}-${c}`} className={`ttl-gallery-cell ${val === 1 ? "is-one" : ""}`}>
                      {val}
                    </span>
                  ))
                )}
              </div>
              <div className="ttl-gallery-title">{mask.id}</div>
              <div className="ttl-gallery-sub">{mask.shortName}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
