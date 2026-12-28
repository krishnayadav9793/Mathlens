import React, { useState, useMemo } from "react";
import { RotateCcw, ArrowLeftRight } from "lucide-react";
import { MathView } from "../../../shared/ui/MathView.jsx";
import Board from "../components/Board";
import MatrixDisplay from "../components/MatrixDisplay";
import { createZeroMatrix } from "../math/matrix";
import {
  PDF_EXAMPLE_MODULE3_A,
  vectorizeRowWise,
  buildCombinedPatternMatrix,
  multiplyMatrixVector,
  classifyMaskedPattern,
} from "../math/patternRecognition";

const cloneMatrix = (m) => m.map((r) => [...r]);
const formatSigned = (v) => (v > 0 ? `+${v}` : String(v));

function create5x5Sample() {
  return [
    [1, 1, 1, 1, 1],
    [-1, 0, -1, 0, 0],
    [0, -1, 0, 0, 0],
    [0, 0, 0, 1, 0],
    [-1, 0, 0, 0, 0],
  ];
}

export default function StepFiveMatrixVector({ isAdvanced = false }) {
  const [dim, setDim] = useState(3); // 3 (W: 8×9) | 5 (W: 12×25)
  const [matrixA, setMatrixA] = useState(() => cloneMatrix(PDF_EXAMPLE_MODULE3_A));
  const [inspectedMaskIdx, setInspectedMaskIdx] = useState(0);
  const [selectedCell, setSelectedCell] = useState({ row: 0, col: 0 });
  const [hoveredCell, setHoveredCell] = useState(null);

  const combined = useMemo(() => buildCombinedPatternMatrix(dim), [dim]);
  const xVector = useMemo(() => vectorizeRowWise(matrixA), [matrixA]);
  const scoreVector = useMemo(
    () => multiplyMatrixVector(combined.W, xVector),
    [combined.W, xVector]
  );

  const boardSymbols = useMemo(
    () =>
      matrixA.map((row) =>
        row.map((v) => (v === 1 ? "X" : v === -1 ? "O" : ""))
      ),
    [matrixA]
  );

  const rowClassifications = useMemo(
    () =>
      combined.masks.map((mask) =>
        classifyMaskedPattern(matrixA, mask.matrix)
      ),
    [matrixA, combined.masks]
  );

  const inspectedMask = combined.masks[inspectedMaskIdx] || combined.masks[0];
  const inspectedClassification =
    rowClassifications[inspectedMaskIdx] || rowClassifications[0];

  const winningCells = useMemo(() => {
    const coords = [];
    inspectedMask.matrix.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v === 1) coords.push([r, c]);
      })
    );
    return coords;
  }, [inspectedMask]);

  const handleSwitchDim = (nextDim) => {
    setDim(nextDim);
    setInspectedMaskIdx(0);
    setSelectedCell({ row: 0, col: 0 });
    setHoveredCell(null);
    setMatrixA(nextDim === 3 ? cloneMatrix(PDF_EXAMPLE_MODULE3_A) : create5x5Sample());
  };

  const handleCycleCell = (r, c) => {
    setSelectedCell({ row: r, col: c });
    setMatrixA((prev) =>
      prev.map((row, ri) =>
        row.map((v, ci) => {
          if (ri !== r || ci !== c) return v;
          return v === 1 ? -1 : v === -1 ? 0 : 1;
        })
      )
    );
  };

  const handleSelectCellOnly = ({ row, col }) => {
    setSelectedCell({ row, col });
  };

  const handleLoadSample = () => {
    setInspectedMaskIdx(0);
    setSelectedCell({ row: 0, col: 0 });
    setMatrixA(dim === 3 ? cloneMatrix(PDF_EXAMPLE_MODULE3_A) : create5x5Sample());
  };

  const handleClear = () => {
    setSelectedCell({ row: 0, col: 0 });
    setMatrixA(createZeroMatrix(dim));
  };

  const selectedFlatIdx = selectedCell.row * dim + selectedCell.col;
  const maxEntries = dim * dim;

  return (
    <div className="ttl-step-workspace">
      {/* Top Operator & Dimension Summary Bar */}
      <div className="ttl-subcard">
        <div className="ttl-subcard-head">
          <div>
            <h3 className="ttl-subcard-title">
              Combined Pattern Operator:{" "}
              <MathView
                math={`A \\in \\mathbb{R}^{${dim}\\times${dim}}, \\; x = \\operatorname{vec}_r(A) \\in \\mathbb{R}^{${maxEntries}\\times 1}, \\; W \\in \\mathbb{R}^{${combined.rows}\\times${combined.cols}}, \\; s = Wx \\in \\mathbb{R}^{${combined.rows}\\times 1}`}
              />
            </h3>
            <p className="ttl-subcard-desc">
              {isAdvanced
                ? `Row-wise vectorization vec_r(A) preserves row order into x ∈ ℝ^{${maxEntries}×1}. Template matrix W remains fixed across edits while x and score vector s update together.`
                : `Read matrix A row by row into column vector x = vecᵣ(A), then multiply by invariant pattern matrix W to evaluate all ${combined.rows} winning lines at once.`}
            </p>
          </div>

          <div className="ttl-action-buttons">
            <div className="ttl-size-pills" role="group" aria-label="Matrix-Vector board dimension">
              <button
                type="button"
                className={`ttl-toggle-btn ${dim === 3 ? "active" : ""}`}
                aria-pressed={dim === 3}
                onClick={() => handleSwitchDim(3)}
              >
                3×3 (<MathView math="W_{8\times 9}" />)
              </button>
              <button
                type="button"
                className={`ttl-toggle-btn ${dim === 5 ? "active" : ""}`}
                aria-pressed={dim === 5}
                onClick={() => handleSwitchDim(5)}
              >
                5×5 (<MathView math="W_{12\times 25}" />)
              </button>
            </div>
            <button type="button" className="ttl-nav-btn primary" onClick={handleLoadSample}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>{dim === 3 ? "Multi-Pattern Detection" : "5×5 Multi-Pattern"}</span>
            </button>
            <button type="button" className="ttl-nav-btn" onClick={handleClear}>
              Reset Grid
            </button>
          </div>
        </div>
      </div>

      {/* Section 1 + 2: Balanced Top Split — [Board + Matrix A] (Left) & [Column Vector x] (Right) */}
      <div className="ttl-split-68-32">
        <section className="ttl-panel-card" aria-label="Editable Board and Matrix A">
          <div className="ttl-panel-head">
            <div>
              <h3 className="ttl-panel-title">
                1. Editable Board &amp; Matrix <MathView math={`A \\in \\mathbb{R}^{${dim}\\times${dim}}`} />
              </h3>
              <p className="ttl-panel-sub">
                Click board cells to cycle X (+1) → O (−1) → Empty (0), or click Matrix A to inspect/sync entries
              </p>
            </div>
            <span className="ttl-status-chip">
              Active Line: {inspectedMask.id} ({inspectedMask.shortName})
            </span>
          </div>

          <div className="ttl-panel-body ttl-panel-body--auto">
            <div className="ttl-wx-board-pair">
              <div className="ttl-wx-side-block">
                <div className="ttl-matrix-card-title">Game Board ({dim}×{dim})</div>
                <Board
                  board={boardSymbols}
                  onCellClick={handleCycleCell}
                  selectedCell={selectedCell}
                  hoveredCell={hoveredCell}
                  onHoverCell={setHoveredCell}
                  winningCells={winningCells}
                />
              </div>

              <div className="ttl-wx-sync-arrow" aria-hidden="true" title="Synchronized matrix representation">
                <ArrowLeftRight size={16} />
              </div>

              <div className="ttl-wx-side-block">
                <MatrixDisplay
                  matrix={matrixA}
                  variant="input"
                  showIndices
                  title={`Matrix A (${dim}×${dim})`}
                  selectedCell={selectedCell}
                  hoveredCell={hoveredCell}
                  onSelectCell={handleSelectCellOnly}
                  onHoverCell={setHoveredCell}
                  winningCells={winningCells}
                />
              </div>
            </div>
          </div>

          <div className="ttl-panel-foot">
            <span>
              Selected: <strong>(R{selectedCell.row + 1}, C{selectedCell.col + 1})</strong> →{" "}
              <MathView math={`x_{${selectedFlatIdx + 1}} = ${formatSigned(xVector[selectedFlatIdx] ?? 0)}`} />
            </span>
            <span>X = +1 &nbsp;|&nbsp; O = −1 &nbsp;|&nbsp; Empty = 0</span>
          </div>
        </section>

        {/* Section 2: Column Vector x = vec_r(A) showing ALL n^2 elements cleanly */}
        <section className="ttl-panel-card" aria-label="Row-wise Column Vector x">
          <div className="ttl-panel-head">
            <div>
              <h3 className="ttl-panel-title">
                2. Column Vector <MathView math="x = \operatorname{vec}_r(A)" />
              </h3>
              <p className="ttl-panel-sub">
                Reads A row by row (not column-major): <MathView math={`x \\in \\mathbb{R}^{${maxEntries} \\times 1}`} />
              </p>
            </div>
            <span className="ttl-status-chip">
              {maxEntries} × 1
            </span>
          </div>

          <div className="ttl-panel-body ttl-panel-body--auto">
            <div className="ttl-colvec-wrap">
              <div className="ttl-matrix-bracket-wrap">
                <span className="ttl-matrix-bracket left" aria-hidden="true" />
                <div
                  className={`ttl-colvec-stack ${dim === 5 ? "is-25" : ""}`}
                  role="list"
                  aria-label={`Column vector x with all ${maxEntries} row-wise entries`}
                >
                  {xVector.map((val, i) => {
                    const r = Math.floor(i / dim);
                    const c = i % dim;
                    const isCellSelected = selectedCell.row === r && selectedCell.col === c;
                    const usedByRow = inspectedMask.vector[i] === 1;
                    const isRowBoundary = c === 0 && r > 0;
                    return (
                      <button
                        key={i}
                        type="button"
                        role="listitem"
                        className={`ttl-colvec-entry ${
                          val > 0 ? "val-pos" : val < 0 ? "val-neg" : "val-zero"
                        } ${usedByRow ? "is-mask-member" : ""} ${
                          isCellSelected ? "is-highlighted" : ""
                        } ${isRowBoundary ? "is-row-start" : ""}`}
                        onClick={() => setSelectedCell({ row: r, col: c })}
                        title={`x[${i + 1}] from A[R${r + 1}, C${c + 1}] = ${formatSigned(val)}`}
                      >
                        <span className="ttl-colvec-idx">x{i + 1}</span>
                        <span className="ttl-colvec-val">{val}</span>
                      </button>
                    );
                  })}
                </div>
                <span className="ttl-matrix-bracket right" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="ttl-panel-foot">
            <span>
              Row-wise order: R1 → … → R{dim}
            </span>
            <span>{maxEntries} entries</span>
          </div>
        </section>
      </div>

      {/* Section 3: Full-Width Combined Pattern Matrix W & Score Vector s = Wx */}
      <div className="ttl-subcard">
        <div className="ttl-subcard-head">
          <div>
            <h3 className="ttl-subcard-title">
              3. Simultaneous Multi-Pattern Matrix:{" "}
              <MathView math={`W \\in \\mathbb{R}^{${combined.rows}\\times${combined.cols}}, \\quad s = Wx \\in \\mathbb{R}^{${combined.rows}\\times 1}`} />
            </h3>
            <p className="ttl-subcard-desc">
              <strong>Invariant W:</strong> Every row encodes one predefined pattern mask ({dim === 3
                ? "P₁–P₃ rows, P₄–P₆ cols, P₇–P₈ diagonals"
                : "P₁–P₅ rows, P₆–P₁₀ cols, P₁₁ principal diag, P₁₂ opposite diag"}). Only{" "}
              <MathView math="x" /> and <MathView math="s" /> change when editing the board. Click any row to highlight it above.
            </p>
          </div>
          <span
            className={`ttl-status-chip ${
              inspectedClassification.winner === "X"
                ? "is-x"
                : inspectedClassification.winner === "O"
                ? "is-o"
                : ""
            }`}
          >
            {inspectedMask.id}: {inspectedClassification.label} (s = {scoreVector[inspectedMaskIdx]})
          </span>
        </div>

        <div className={`ttl-wx-table-wrap ${dim === 5 ? "is-dense" : ""}`}>
          <table className="ttl-wx-table" aria-label="Combined pattern matrix W and resulting score vector s">
            <thead>
              <tr className="ttl-wx-group-row">
                <th rowSpan={2}>Mask</th>
                <th rowSpan={2}>Pattern</th>
                {Array.from({ length: dim }, (_, rGroup) => (
                  <th
                    key={rGroup}
                    colSpan={dim}
                    className="ttl-wx-rowgroup-th"
                  >
                    R{rGroup + 1} (x{rGroup * dim + 1}–x{(rGroup + 1) * dim})
                  </th>
                ))}
                <th rowSpan={2}>· x</th>
                <th rowSpan={2}>Score s</th>
                <th rowSpan={2}>Interpretation</th>
              </tr>
              <tr>
                {Array.from({ length: combined.cols }, (_, cIdx) => (
                  <th
                    key={cIdx}
                    className={`ttl-wx-colnum ${
                      cIdx > 0 && cIdx % dim === 0 ? "is-group-start" : ""
                    }`}
                  >
                    {cIdx + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {combined.masks.map((mask, rIdx) => {
                const score = scoreVector[rIdx];
                const info = rowClassifications[rIdx];
                const isSelected = rIdx === inspectedMaskIdx;
                const isWinX = info.winner === "X";
                const isWinO = info.winner === "O";
                return (
                  <tr
                    key={mask.id}
                    className={`${rIdx % 2 === 1 ? "is-alt-row" : ""} ${
                      isSelected ? "is-selected-row" : ""
                    } ${isWinX ? "is-win-x" : isWinO ? "is-win-o" : ""}`}
                    onClick={() => setInspectedMaskIdx(rIdx)}
                  >
                    <td className="ttl-wx-id">{mask.id}</td>
                    <td className="ttl-wx-name">{mask.shortName}</td>
                    {mask.vector.map((bit, cIdx) => (
                      <td
                        key={cIdx}
                        className={`ttl-wx-bit ${bit === 1 ? "is-one" : "is-zero"} ${
                          cIdx > 0 && cIdx % dim === 0 ? "is-group-start" : ""
                        }`}
                      >
                        {bit}
                      </td>
                    ))}
                    <td className="ttl-wx-eq">=</td>
                    <td
                      className={`ttl-wx-score ${
                        isWinX ? "val-pos" : isWinO ? "val-neg" : ""
                      }`}
                    >
                      <strong>{formatSigned(score)}</strong>
                    </td>
                    <td
                      className={`ttl-wx-interp ${
                        isWinX ? "val-pos" : isWinO ? "val-neg" : info.status === "blocked" ? "is-blocked" : ""
                      }`}
                    >
                      {info.label}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Score Interpretation Rule for Active Dimension (3×3 vs 5×5 thresholds) */}
        <div className="ttl-threshold-guide">
          <span className="ttl-threshold-badge is-x">
            Score +{dim}: Complete X pattern
          </span>
          <span className="ttl-threshold-badge is-o">
            Score −{dim}: Complete O pattern
          </span>
          <span className="ttl-threshold-badge">
            Other scores: Incomplete, Blocked (mixed X &amp; O), or Empty — verified from actual cell entries
          </span>
        </div>
      </div>
    </div>
  );
}
