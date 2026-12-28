import React, { useState, useMemo } from "react";
import { RotateCcw, HelpCircle } from "lucide-react";
import { MathView } from "../../../shared/ui/MathView.jsx";
import MatrixDisplay from "../components/MatrixDisplay";
import { createZeroMatrix } from "../math/matrix";
import {
  PDF_EXAMPLE_MODULE2_A,
  PATTERN_MASKS_3X3,
  SCORE_INTERPRETATION_EXAMPLES,
  vectorizeRowWise,
  hadamardProduct,
  dotProduct,
  classifyMaskedPattern,
} from "../math/patternRecognition";

const formatSigned = (v) => (v > 0 ? `+${v}` : `${v}`);
const cloneMatrix = (m) => m.map((r) => [...r]);

export default function StepFourPatternMethods({ isAdvanced = false }) {
  const [matrixA, setMatrixA] = useState(() => cloneMatrix(PDF_EXAMPLE_MODULE2_A));
  const [maskIdx, setMaskIdx] = useState(0); // Default P1: First row (PDF page 3)

  const selectedMask = PATTERN_MASKS_3X3[maskIdx];

  const productB = useMemo(
    () => hadamardProduct(matrixA, selectedMask.matrix),
    [matrixA, selectedMask]
  );

  const vecX = useMemo(() => vectorizeRowWise(matrixA), [matrixA]);
  const vecP = selectedMask.vector;
  const dotScore = useMemo(() => dotProduct(vecP, vecX), [vecP, vecX]);
  const classification = useMemo(
    () => classifyMaskedPattern(matrixA, selectedMask.matrix),
    [matrixA, selectedMask]
  );

  const handleCycleMatrixCell = (r, c) => {
    setMatrixA((prev) =>
      prev.map((row, ri) =>
        row.map((val, ci) => {
          if (ri !== r || ci !== c) return val;
          return val === 1 ? -1 : val === -1 ? 0 : 1;
        })
      )
    );
  };

  const handleLoadPatternDetection = () => {
    setMatrixA(cloneMatrix(PDF_EXAMPLE_MODULE2_A));
    setMaskIdx(0);
  };

  const handleClearMatrix = () => {
    setMatrixA(createZeroMatrix(3));
  };

  const maskedCoords = useMemo(() => {
    const coords = new Set();
    selectedMask.matrix.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v === 1) coords.add(`${r},${c}`);
      })
    );
    return coords;
  }, [selectedMask]);

  const activeTerms = useMemo(
    () =>
      vecP
        .map((pv, i) => (pv === 1 ? formatSigned(vecX[i]) : null))
        .filter(Boolean)
        .join(" + "),
    [vecP, vecX]
  );

  return (
    <div className="ttl-step-workspace">
      {/* Mask Switch & Example Controls */}
      <div className="ttl-subcard">
        <div className="ttl-subcard-head">
          <div>
            <h3 className="ttl-subcard-title">
              Interactive Matrix A &amp; Mask Selector ({selectedMask.id}: {selectedMask.shortName})
            </h3>
            <p className="ttl-subcard-desc">
              Click any cell in the board or Matrix A to cycle values (+1 → −1 → 0), then switch among the eight winning pattern masks.
            </p>
          </div>
          <div className="ttl-action-buttons">
            <button type="button" className="ttl-nav-btn primary" onClick={handleLoadPatternDetection}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Hadamard Product</span>
            </button>
            <button type="button" className="ttl-nav-btn" onClick={handleClearMatrix}>
              Clear A
            </button>
          </div>
        </div>

        <div className="ttl-mask-tabs" role="tablist" aria-label="Choose pattern mask P1 to P8">
          {PATTERN_MASKS_3X3.map((mask, idx) => (
            <button
              key={mask.id}
              type="button"
              role="tab"
              aria-selected={idx === maskIdx}
              className={`ttl-toggle-btn ${idx === maskIdx ? "active" : ""}`}
              onClick={() => setMaskIdx(idx)}
            >
              {mask.id}: {mask.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Symmetrical Asymmetric-Ratio Split: Board (Left) + Hadamard Product (Right) */}
      <div className="ttl-split-40-60">
        <section className="ttl-panel-card" aria-label="Method 1 Direct Matching">
          <div className="ttl-panel-head">
            <div>
              <h3 className="ttl-panel-title">Method 1: Direct Matching</h3>
              <p className="ttl-panel-sub">
                Inspects masked cells directly for [1, 1, 1] or [−1, −1, −1]
              </p>
            </div>
            <span
              className={`ttl-status-chip ${
                classification.winner === "X"
                  ? "is-x"
                  : classification.winner === "O"
                  ? "is-o"
                  : ""
              }`}
            >
              {classification.label}
            </span>
          </div>

          <div className="ttl-panel-body">
            <div className="ttl-board ttl-board--size-3" role="grid" aria-label="Interactive board with selected mask overlay">
              {matrixA.map((row, r) =>
                row.map((val, c) => {
                  const inMask = maskedCoords.has(`${r},${c}`);
                  const sym = val === 1 ? "X" : val === -1 ? "O" : "";
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      role="gridcell"
                      onClick={() => handleCycleMatrixCell(r, c)}
                      className={`ttl-cell ${
                        val === 1 ? "is-x" : val === -1 ? "is-o" : "is-empty"
                      } ${inMask ? "is-masked-highlight" : ""}`}
                      aria-label={`Cell (${r + 1},${c + 1}) ${sym || "Empty"}`}
                    >
                      <span>{sym}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="ttl-dim-status is-valid">
            <div>
              <strong>Extracted Entries:</strong> [{classification.maskedValues.join(", ")}] —{" "}
              {classification.directMatchText}.
            </div>
          </div>
        </section>

        <section className="ttl-panel-card" aria-label="Method 2 Hadamard Product">
          <div className="ttl-panel-head">
            <div>
              <h3 className="ttl-panel-title">
                Method 2: Hadamard Product (<MathView math={`B = A \\circ ${selectedMask.id}`} />)
              </h3>
              <p className="ttl-panel-sub">Click entries in Matrix A to toggle +1 / −1 / 0</p>
            </div>
            <span className="ttl-status-chip">Score s = {classification.score}</span>
          </div>

          <div className="ttl-panel-body ttl-panel-body--auto">
            <div className="ttl-equation-strip">
              <div className="ttl-eq-operand">
                <MatrixDisplay
                  matrix={matrixA}
                  variant="input"
                  title="Input Matrix A"
                  onSelectCell={({ row, col }) => handleCycleMatrixCell(row, col)}
                  compact
                />
              </div>

              <div className="ttl-eq-operator" title="Hadamard product">
                ∘
              </div>

              <div className="ttl-eq-operand">
                <MatrixDisplay
                  matrix={selectedMask.matrix}
                  variant="mask"
                  title={`Mask ${selectedMask.id}`}
                  compact
                />
              </div>

              <div className="ttl-eq-operator">=</div>

              <div className="ttl-eq-operand">
                <MatrixDisplay
                  matrix={productB}
                  variant="product"
                  title="Product B"
                  compact
                />
              </div>
            </div>
          </div>

          <div className="ttl-formula-strip">
            <MathView
              math={`s = \\sum_{i,j} A_{ij} P_{ij} = ${activeTerms} = ${classification.score}`}
            />
          </div>
        </section>
      </div>

      {/* Method 3: Vector Dot Product & Frobenius Inner Product */}
      <div className="ttl-subcard">
        <div className="ttl-subcard-head">
          <div>
            <h3 className="ttl-subcard-title">Method 3: Vector Dot Product (Frobenius Inner Product)</h3>
            <p className="ttl-subcard-desc">
              Flatten both matrices row-wise into 9-element vectors <MathView math="x = \operatorname{vec}(A)" /> and{" "}
              <MathView math={`p = \\operatorname{vec}(${selectedMask.id})`} />, then compute <MathView math="s = p^T x" />.
            </p>
          </div>
          <span className="ttl-status-chip">
            Dot Product = {dotScore} {dotScore === classification.score ? "✓ Matches Hadamard" : ""}
          </span>
        </div>

        <div className="ttl-vec-compare">
          <div className="ttl-vec-row">
            <span className="ttl-vec-label">
              <MathView math="x^T =" />
            </span>
            <span className="ttl-vec-bracket">
              [{vecX.map((v, i) => (
                <span key={i} className={`ttl-vec-entry ${vecP[i] === 1 ? "is-active" : ""}`}>
                  {v}
                </span>
              ))}]
            </span>
          </div>

          <div className="ttl-vec-row">
            <span className="ttl-vec-label">
              <MathView math="p^T =" />
            </span>
            <span className="ttl-vec-bracket">
              [{vecP.map((v, i) => (
                <span key={i} className={`ttl-vec-entry ${v === 1 ? "is-active" : ""}`}>
                  {v}
                </span>
              ))}]
            </span>
          </div>
        </div>

        <div className="ttl-formula-strip">
          <MathView
            math={`s = p^T x = \\sum_{i,j} A_{ij} P_{ij} = \\sum_{i,j} (A \\circ P)_{ij} = ${activeTerms} = ${dotScore}`}
            displayMode={isAdvanced}
          />
        </div>
      </div>

      {/* Score Interpretation Guide & Conceptual Bridge */}
      <div className="ttl-subcard">
        <div className="ttl-subcard-head">
          <div>
            <h3 className="ttl-subcard-title">Pattern Score Interpretation (Why Context Matters)</h3>
            <p className="ttl-subcard-desc">
              Notice that <strong>Single X</strong> (<code>[1, 0, 0]</code>) and <strong>Blocked pattern</strong> (<code>[1, 1, −1]</code>)
              both evaluate to score <strong>1</strong>. Combining the numeric score with actual cell values prevents misclassification.
            </p>
          </div>
        </div>

        <div className="ttl-interp-grid">
          {SCORE_INTERPRETATION_EXAMPLES.map((ex) => (
            <div key={ex.id} className="ttl-interp-card">
              <div className="ttl-interp-cells">
                {ex.cells.map((sym, idx) => (
                  <span
                    key={idx}
                    className={`ttl-interp-cell ${
                      sym === "X" ? "is-x" : sym === "O" ? "is-o" : "is-empty"
                    }`}
                  >
                    {sym || "·"}
                  </span>
                ))}
              </div>
              <div className="ttl-interp-score">Score = {ex.score}</div>
              <div className="ttl-interp-label">{ex.label}</div>
            </div>
          ))}
        </div>

        <div className="ttl-question-box">
          <HelpCircle size={18} aria-hidden="true" />
          <div>
            <strong>Why explore three methods when a 3×3 board can be checked directly?</strong>
            <p className="ttl-question-copy">
              Direct matching suffices on a small 3×3 Tic-Tac-Toe board. However, on larger{" "}
              <MathView math="n \times n" /> matrices containing smaller motifs at unknown locations and orientations,
              mask inner products generalize into a unified matrix-vector detection system.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
