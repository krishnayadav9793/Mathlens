import React, { useState, useMemo } from "react";
import { Plus, Equal, CheckCircle2, AlertTriangle, ChevronLeft, ChevronRight } from "lucide-react";
import { MathView } from "../../../shared/ui/MathView.jsx";
import MatrixDisplay from "./MatrixDisplay";
import {
  createZeroMatrix,
  addMatrices,
  validateSameDimension,
} from "../math/matrix";

const formatSigned = (v) => (v > 0 ? `+${v}` : `${v}`);

function toBmatrixLatex(matrix) {
  const rows = matrix.map((row) => row.join(" & ")).join(" \\\\ ");
  return `\\begin{bmatrix} ${rows} \\end{bmatrix}`;
}

export default function MatrixAdditionPanel({
  size,
  moves,
  selectedCell,
  onSelectCell,
  isAdvanced = false,
}) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [prevTrack, setPrevTrack] = useState({ count: moves.length, size });
  const [dimensionMode, setDimensionMode] = useState("valid"); // "valid" | "mismatch"

  if (prevTrack.count !== moves.length || prevTrack.size !== size) {
    setPrevTrack({ count: moves.length, size });
    setSelectedIndex(null);
  }

  const activeIndex =
    moves.length === 0
      ? 0
      : selectedIndex === null
      ? moves.length - 1
      : Math.min(Math.max(0, selectedIndex), moves.length - 1);

  const setActiveIndex = (updater) => {
    setSelectedIndex((prev) => {
      const base = prev === null ? Math.max(0, moves.length - 1) : prev;
      return typeof updater === "function" ? updater(base) : updater;
    });
  };

  const currentMove = moves[activeIndex] || null;
  const targetCoord =
    selectedCell ||
    (currentMove ? { row: currentMove.row, col: currentMove.col } : { row: 0, col: 0 });

  const prevMatrix = useMemo(() => {
    if (!currentMove) return createZeroMatrix(size);
    return currentMove.matrixBefore;
  }, [currentMove, size]);

  const moveMatrix = useMemo(() => {
    if (!currentMove) return createZeroMatrix(size);
    return currentMove.moveMatrix;
  }, [currentMove, size]);

  const resultMatrix = useMemo(() => {
    if (!currentMove) return createZeroMatrix(size);
    return currentMove.matrixAfter;
  }, [currentMove, size]);

  const inspectRow = Math.min(targetCoord.row, size - 1);
  const inspectCol = Math.min(targetCoord.col, size - 1);
  const aVal = prevMatrix[inspectRow]?.[inspectCol] ?? 0;
  const mVal = moveMatrix[inspectRow]?.[inspectCol] ?? 0;
  const rVal = resultMatrix[inspectRow]?.[inspectCol] ?? 0;

  const fullBmatrixEquation = useMemo(() => {
    return `${toBmatrixLatex(prevMatrix)} + ${toBmatrixLatex(moveMatrix)} = ${toBmatrixLatex(resultMatrix)}`;
  }, [prevMatrix, moveMatrix, resultMatrix]);

  const mismatchSize = size === 3 ? 5 : 3;
  const testLeftMatrix = resultMatrix;
  const testRightMatrix = useMemo(() => {
    const dim = dimensionMode === "valid" ? size : mismatchSize;
    const mat = createZeroMatrix(dim);
    mat[0][0] = 1;
    if (dim > 1) mat[1][1] = -1;
    return mat;
  }, [dimensionMode, size, mismatchSize]);

  const dimCheck = useMemo(
    () => validateSameDimension(testLeftMatrix, testRightMatrix),
    [testLeftMatrix, testRightMatrix]
  );

  const testSumMatrix = useMemo(() => {
    if (!dimCheck.valid) return null;
    return addMatrices(testLeftMatrix, testRightMatrix);
  }, [dimCheck.valid, testLeftMatrix, testRightMatrix]);

  const prevLabelMath = activeIndex === 0 ? "A_0" : `A_${activeIndex}`;
  const moveLabelMath = `M_${activeIndex + 1}`;
  const nextLabelMath = `A_${activeIndex + 1}`;

  return (
    <div className="ttl-addition-panel">
      {/* Top: Move History Replay & Equation Decomposition */}
      <div className="ttl-subcard">
        <div className="ttl-subcard-head">
          <div>
            <h3 className="ttl-subcard-title">
              Sparse Move Addition: <MathView math="A_k = A_{k-1} + M_k" />
            </h3>
            <p className="ttl-subcard-desc">
              {moves.length === 0 ? (
                "Click any square on the board above (or click Matrix Addition above) to record moves onto A₀."
              ) : isAdvanced ? (
                <>
                  Inspecting transition <MathView math={`k = ${activeIndex + 1}`} /> of {moves.length}. Each sparse move matrix{" "}
                  <MathView math="M_k" /> modifies a single coordinate <MathView math="(r, c)" /> while leaving all other entries zero.
                </>
              ) : (
                <>
                  Select any recorded move below to see how sparse move matrix <MathView math="M_k" /> adds entry-by-entry onto{" "}
                  <MathView math="A_{k-1}" />.
                </>
              )}
            </p>
          </div>

          {moves.length > 0 && (
            <div className="ttl-step-mini-nav">
              <button
                type="button"
                className="ttl-mini-btn"
                onClick={() => setActiveIndex((idx) => Math.max(0, idx - 1))}
                disabled={activeIndex <= 0}
                aria-label="Inspect previous move"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="ttl-mini-counter">
                Move {activeIndex + 1} / {moves.length}
              </span>
              <button
                type="button"
                className="ttl-mini-btn"
                onClick={() => setActiveIndex((idx) => Math.min(moves.length - 1, idx + 1))}
                disabled={activeIndex >= moves.length - 1}
                aria-label="Inspect next move"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>

        {moves.length > 0 && (
          <div className="ttl-move-chips" role="listbox" aria-label="Move history">
            {moves.map((mv, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  className={`ttl-move-chip ${isActive ? "active" : ""}`}
                  onClick={() => {
                    setActiveIndex(idx);
                    onSelectCell?.({ row: mv.row, col: mv.col });
                  }}
                >
                  <span className="ttl-move-chip-idx">M{idx + 1}</span>
                  <span className="ttl-move-chip-meta">
                    (R{mv.row + 1},C{mv.col + 1}) {mv.nextSymbol || "0"} [{formatSigned(mv.delta)}]
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* 3-Matrix Visual Interactive Equation: A_{k-1} + M_k = A_k */}
        <div className="ttl-equation-strip">
          <div className="ttl-eq-operand">
            <MatrixDisplay
              matrix={prevMatrix}
              variant="input"
              title={activeIndex === 0 ? "A₀ (Initial)" : `A${activeIndex} (Previous)`}
              selectedCell={{ row: inspectRow, col: inspectCol }}
              highlightMoveCell={currentMove ? { row: currentMove.row, col: currentMove.col } : null}
              onSelectCell={onSelectCell}
              compact
            />
          </div>

          <div className="ttl-eq-operator" aria-label="plus">
            <Plus size={16} />
          </div>

          <div className="ttl-eq-operand">
            <MatrixDisplay
              matrix={moveMatrix}
              variant="move"
              title={currentMove ? `M${activeIndex + 1} (Move)` : "M₁ (Zero Move)"}
              selectedCell={{ row: inspectRow, col: inspectCol }}
              highlightMoveCell={currentMove ? { row: currentMove.row, col: currentMove.col } : null}
              onSelectCell={onSelectCell}
              compact
            />
          </div>

          <div className="ttl-eq-operator" aria-label="equals">
            <Equal size={16} />
          </div>

          <div className="ttl-eq-operand">
            <MatrixDisplay
              matrix={resultMatrix}
              variant="result"
              title={currentMove ? `A${activeIndex + 1} (Updated)` : "A₀ (Result)"}
              selectedCell={{ row: inspectRow, col: inspectCol }}
              highlightMoveCell={currentMove ? { row: currentMove.row, col: currentMove.col } : null}
              onSelectCell={onSelectCell}
              compact
            />
          </div>
        </div>

        {/* Formal Typeset Algebraic Matrix Equation (3×3 and 5×5 display full matrices cleanly) */}
        {size <= 5 && (
          <div className="ttl-formula-strip ttl-bmatrix-box">
            <div className="ttl-bmatrix-caption">
              <MathView math={`${prevLabelMath} + ${moveLabelMath} = ${nextLabelMath}`} />
            </div>
            <div className="ttl-bmatrix-math">
              <MathView math={fullBmatrixEquation} displayMode={true} />
            </div>
          </div>
        )}

        {/* Element-wise verification pill */}
        <div className="ttl-entry-equation-bar">
          <span className="ttl-entry-coord">
            Inspecting Cell (R{inspectRow + 1}, C{inspectCol + 1}):
          </span>
          <span className="ttl-entry-formula">
            <MathView
              math={`(${prevLabelMath})_{${inspectRow + 1},${inspectCol + 1}} + (${moveLabelMath})_{${inspectRow + 1},${inspectCol + 1}} = ${formatSigned(aVal)} + (${formatSigned(mVal)}) = ${formatSigned(rVal)}`}
            />
          </span>
        </div>
      </div>

      {/* Bottom: Dimension Compatibility Checker */}
      <div className="ttl-subcard">
        <div className="ttl-subcard-head">
          <div>
            <h3 className="ttl-subcard-title">Dimension Compatibility Rule</h3>
            <p className="ttl-subcard-desc">
              Matrix addition <MathView math="A + B" /> is only defined when both matrices have identical dimensions{" "}
              <MathView math="n \times n" />.
            </p>
          </div>

          <div className="ttl-dim-toggle" role="group" aria-label="Test matrix addition dimensions">
            <button
              type="button"
              className={`ttl-toggle-btn ${dimensionMode === "valid" ? "active" : ""}`}
              onClick={() => setDimensionMode("valid")}
            >
              Valid: {size}×{size} + {size}×{size}
            </button>
            <button
              type="button"
              className={`ttl-toggle-btn ${dimensionMode === "mismatch" ? "active" : ""}`}
              onClick={() => setDimensionMode("mismatch")}
            >
              Invalid: {size}×{size} + {mismatchSize}×{mismatchSize}
            </button>
          </div>
        </div>

        <div className={`ttl-dim-status ${dimCheck.valid ? "is-valid" : "is-invalid"}`}>
          {dimCheck.valid ? (
            <>
              <CheckCircle2 size={18} />
              <div>
                <strong>Valid Addition ({dimCheck.rowsA}×{dimCheck.colsA} + {dimCheck.rowsB}×{dimCheck.colsB}):</strong>{" "}
                Dimensions match. Entry-wise summation produces a valid {dimCheck.rowsA}×{dimCheck.colsA} board matrix with{" "}
                {testSumMatrix ? testSumMatrix.flat().filter((v) => v !== 0).length : 0} nonzero entries.
              </div>
            </>
          ) : (
            <>
              <AlertTriangle size={18} />
              <div>
                <strong>Addition Undefined:</strong> {dimCheck.error}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
