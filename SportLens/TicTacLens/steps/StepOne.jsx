import React from "react";
import { MathView } from "../../../shared/ui/MathView.jsx";

export default function StepOne({
  board,
  matrix,
  lineStats,
  selectedCell,
  onSetCellSymbol,
  isAdvanced = false,
}) {
  const size = board.length;
  const r = Math.min(selectedCell?.row ?? 0, size - 1);
  const c = Math.min(selectedCell?.col ?? 0, size - 1);
  const currentSymbol = board[r]?.[c] || "";
  const currentVal = matrix[r]?.[c] ?? 0;
  const netBalance = lineStats.xCount - lineStats.oCount;

  return (
    <div className="ttl-step-workspace">
      <div className="ttl-step1-grid">
        {/* Encoding Rule Cards */}
        <div className="ttl-subcard">
          <h3 className="ttl-subcard-title">Symbol-to-Number Mapping</h3>
          <p className="ttl-subcard-desc">
            {isAdvanced ? (
              <>
                The map <MathView math="f : \{X, O, \varnothing\} \to \{+1, -1, 0\}" /> assigns opposing signs to players so matrix sums preserve turn counts and winning alignments.
              </>
            ) : (
              "Computers translate board symbols into signed numbers (+1, −1, 0) so every turn updates a numerical matrix immediately."
            )}
          </p>

          <div className="ttl-legend-grid">
            <div className="ttl-legend-item is-x">
              <span className="ttl-legend-sym">X</span>
              <span className="ttl-legend-arrow">maps to</span>
              <span className="ttl-legend-num">+1</span>
              <span className="ttl-legend-tag">Player X</span>
            </div>
            <div className="ttl-legend-item is-o">
              <span className="ttl-legend-sym">O</span>
              <span className="ttl-legend-arrow">maps to</span>
              <span className="ttl-legend-num">−1</span>
              <span className="ttl-legend-tag">Player O</span>
            </div>
            <div className="ttl-legend-item is-empty">
              <span className="ttl-legend-sym">∅</span>
              <span className="ttl-legend-arrow">maps to</span>
              <span className="ttl-legend-num">0</span>
              <span className="ttl-legend-tag">Empty Cell</span>
            </div>
          </div>

          <div className="ttl-formula-strip">
            <MathView
              math={`A \\in \\{-1, 0, +1\\}^{${size}\\times${size}}, \\quad A_{r,c} = \\begin{cases} +1 & \\text{if } X \\\\ -1 & \\text{if } O \\\\ 0 & \\text{if Empty} \\end{cases}`}
            />
          </div>
        </div>

        {/* Selected Cell Inspector + Counts */}
        <div className="ttl-subcard">
          <h3 className="ttl-subcard-title">
            Selected Cell Inspector — (R{r + 1}, C{c + 1})
          </h3>
          <p className="ttl-subcard-desc">
            Click any cell on the board or numerical matrix to inspect its coordinates, or set its symbol directly.
          </p>

          <div className="ttl-inspector-box">
            <div className="ttl-inspector-metric">
              <span className="ttl-metric-label">Matrix Entry</span>
              <span className="ttl-metric-val">
                A[{r + 1}, {c + 1}]
              </span>
            </div>
            <div className="ttl-inspector-metric">
              <span className="ttl-metric-label">Board Symbol</span>
              <span
                className={`ttl-metric-val ${
                  currentSymbol === "X"
                    ? "val-pos"
                    : currentSymbol === "O"
                    ? "val-neg"
                    : "val-zero"
                }`}
              >
                {currentSymbol || "Empty"}
              </span>
            </div>
            <div className="ttl-inspector-metric">
              <span className="ttl-metric-label">Numeric Value</span>
              <span
                className={`ttl-metric-val ${
                  currentVal > 0 ? "val-pos" : currentVal < 0 ? "val-neg" : "val-zero"
                }`}
              >
                {currentVal > 0 ? "+1" : String(currentVal)}
              </span>
            </div>
          </div>

          <div className="ttl-quick-actions" role="group" aria-label="Set selected cell value">
            <button
              type="button"
              className={`ttl-toggle-btn ${currentSymbol === "X" ? "active" : ""}`}
              onClick={() => onSetCellSymbol(r, c, "X")}
            >
              Set X (+1)
            </button>
            <button
              type="button"
              className={`ttl-toggle-btn ${currentSymbol === "O" ? "active" : ""}`}
              onClick={() => onSetCellSymbol(r, c, "O")}
            >
              Set O (−1)
            </button>
            <button
              type="button"
              className={`ttl-toggle-btn ${currentSymbol === "" ? "active" : ""}`}
              onClick={() => onSetCellSymbol(r, c, "")}
            >
              Leave Empty (0)
            </button>
          </div>

          <div className="ttl-stats-row">
            <span>Grid: <strong>{size}×{size} ({size * size})</strong></span>
            <span>X (+1): <strong>{lineStats.xCount}</strong></span>
            <span>O (−1): <strong>{lineStats.oCount}</strong></span>
            <span>Empty (0): <strong>{lineStats.emptyCount}</strong></span>
            <span>
              Net Sum: <strong>{netBalance > 0 ? `+${netBalance}` : netBalance}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
