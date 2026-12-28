import React, { useState, useEffect, useMemo } from "react";
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw, Info } from "lucide-react";
import { MathView } from "../../../shared/ui/MathView.jsx";
import MatrixDisplay from "../components/MatrixDisplay";
import {
  SLIDING_MASKS,
  SLIDING_SAMPLE_MATRICES,
  computeSlidingMaskScores,
} from "../math/patternRecognition";

const cloneMatrix = (m) => m.map((r) => [...r]);
const formatSigned = (v) => (v > 0 ? `+${v}` : String(v));

export default function StepSixSlidingMask({ isAdvanced = false }) {
  const [presetKey, setPresetKey] = useState("hidden-patterns-5");
  const [largeMatrix, setLargeMatrix] = useState(() =>
    cloneMatrix(SLIDING_SAMPLE_MATRICES["hidden-patterns-5"].matrix)
  );
  const [maskId, setMaskId] = useState("row-3");
  const [windowIndex, setWindowIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const selectedMask = useMemo(
    () => SLIDING_MASKS.find((m) => m.id === maskId) || SLIDING_MASKS[0],
    [maskId]
  );

  const scan = useMemo(
    () => computeSlidingMaskScores(largeMatrix, selectedMask.matrix),
    [largeMatrix, selectedMask]
  );

  const safeIndex =
    scan.positions.length > 0 ? windowIndex % scan.positions.length : 0;
  const activePos = scan.positions[safeIndex] || null;

  useEffect(() => {
    if (!isPlaying || scan.positions.length <= 1) return;
    const id = setInterval(() => {
      setWindowIndex((prev) => (prev + 1) % scan.positions.length);
    }, 850);
    return () => clearInterval(id);
  }, [isPlaying, scan.positions.length]);

  const kh = selectedMask.matrix.length;
  const kw = selectedMask.matrix[0]?.length || 0;
  const gridRows = largeMatrix.length;
  const gridCols = largeMatrix[0]?.length || 5;

  const handleLoadPreset = (key) => {
    setIsPlaying(false);
    setPresetKey(key);
    setLargeMatrix(cloneMatrix(SLIDING_SAMPLE_MATRICES[key].matrix));
    setWindowIndex(0);
  };

  const handleCycleCell = (r, c) => {
    setIsPlaying(false);
    setLargeMatrix((prev) =>
      prev.map((row, ri) =>
        row.map((val, ci) => {
          if (ri !== r || ci !== c) return val;
          return val === 1 ? -1 : val === -1 ? 0 : 1;
        })
      )
    );
  };

  const matchesList = useMemo(
    () =>
      scan.positions.filter(
        (p) => p.classification.winner === "X" || p.classification.winner === "O"
      ),
    [scan.positions]
  );

  // Active masked product terms for concise formula breakdown
  const nonzeroTerms = useMemo(() => {
    if (!activePos) return "0";
    const terms = [];
    for (let r = 0; r < activePos.productMatrix.length; r++) {
      for (let c = 0; c < activePos.productMatrix[r].length; c++) {
        if (selectedMask.matrix[r][c] === 1) {
          terms.push(formatSigned(activePos.productMatrix[r][c]));
        }
      }
    }
    return terms.length > 0 ? terms.join(" + ") : "0";
  }, [activePos, selectedMask]);

  return (
    <div className="ttl-step-workspace ttl-slide-workspace">
      {/* Compact Search Concept & Kernel Selector Header */}
      <div className="ttl-subcard ttl-slide-controls-card">
        <div className="ttl-subcard-head">
          <div>
            <h3 className="ttl-subcard-title">Search Matrix &amp; Sliding Pattern Mask</h3>
            <p className="ttl-subcard-desc">
              {isAdvanced ? (
                <>
                  Scanning <MathView math={`${scan.validRows} \\times ${scan.validCols} = ${scan.positions.length}`} /> valid windows across{" "}
                  <MathView math={`${gridRows} \\times ${gridCols}`} /> matrix <MathView math="M" /> using kernel <MathView math="K" />.
                </>
              ) : (
                "Edit cells in Matrix M (+1 / −1 / 0), select a compact mask K, and step or scan across valid sub-windows."
              )}
            </p>
          </div>

          <div className="ttl-action-buttons">
            {Object.entries(SLIDING_SAMPLE_MATRICES).map(([key, cfg]) => (
              <button
                key={key}
                type="button"
                className={`ttl-toggle-btn ${presetKey === key ? "active" : ""}`}
                onClick={() => handleLoadPreset(key)}
              >
                {cfg.label}
              </button>
            ))}
            <button
              type="button"
              className="ttl-nav-btn"
              onClick={() => handleLoadPreset(presetKey)}
              title="Reset preset values"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="ttl-slide-toolbar-row">
          <div className="ttl-mask-tabs" role="tablist" aria-label="Select smaller sliding pattern mask">
            {SLIDING_MASKS.map((mk) => (
              <button
                key={mk.id}
                type="button"
                role="tab"
                aria-selected={maskId === mk.id}
                className={`ttl-toggle-btn ${maskId === mk.id ? "active" : ""}`}
                onClick={() => {
                  setIsPlaying(false);
                  setMaskId(mk.id);
                  setWindowIndex(0);
                }}
              >
                {mk.name}
              </button>
            ))}
          </div>

          <div className="ttl-slide-info-pill">
            <Info size={14} aria-hidden="true" />
            <span>
              <MathView math="s(r,c) = \sum (S_{r,c} \circ K)_{ij}" />
            </span>
          </div>
        </div>
      </div>

      {/* Main Content-Sized Two-Column Workspace (Top Aligned, Zero Empty Stretch) */}
      <div className="ttl-slide-main-grid">
        {/* LEFT COLUMN: Enlarged Editable Matrix M */}
        <section className="ttl-panel-card ttl-slide-left-card" aria-label="Editable Matrix M">
          <div className="ttl-panel-head">
            <div>
              <h3 className="ttl-panel-title">
                Editable Matrix M ({gridRows}×{gridCols})
              </h3>
              <p className="ttl-panel-sub">
                {activePos
                  ? `Active Window: (R${activePos.row + 1}, C${activePos.col + 1}) | Click cells to cycle +1 / −1 / 0`
                  : "No valid window"}
              </p>
            </div>

            <div className="ttl-action-buttons ttl-slide-nav-group">
              <button
                type="button"
                className="ttl-nav-btn ttl-slide-step-btn"
                onClick={() => {
                  setIsPlaying(false);
                  setWindowIndex((i) =>
                    scan.positions.length > 0
                      ? (i - 1 + scan.positions.length) % scan.positions.length
                      : 0
                  );
                }}
                aria-label="Previous window position"
              >
                <ChevronLeft size={14} aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                className="ttl-nav-btn primary ttl-slide-step-btn"
                onClick={() => setIsPlaying((p) => !p)}
              >
                {isPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                <span>{isPlaying ? "Pause" : "Scan"}</span>
              </button>
              <button
                type="button"
                className="ttl-nav-btn ttl-slide-step-btn"
                onClick={() => {
                  setIsPlaying(false);
                  setWindowIndex((i) =>
                    scan.positions.length > 0 ? (i + 1) % scan.positions.length : 0
                  );
                }}
                aria-label="Next window position"
              >
                <span>Next</span>
                <ChevronRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="ttl-panel-body ttl-panel-body--auto ttl-slide-matrix-stage">
            <div className="ttl-board-shell">
              <div
                className="ttl-board-col-headers"
                style={{ "--board-size": gridCols }}
                aria-hidden="true"
              >
                <span className="ttl-axis-corner" />
                {Array.from({ length: gridCols }, (_, c) => (
                  <span
                    key={c}
                    className={`ttl-axis-label ${
                      activePos && c >= activePos.col && c < activePos.col + kw ? "active" : ""
                    }`}
                  >
                    C{c + 1}
                  </span>
                ))}
              </div>
              <div className="ttl-board-body">
                <div
                  className="ttl-board-row-headers"
                  style={{ "--board-size": gridRows }}
                  aria-hidden="true"
                >
                  {Array.from({ length: gridRows }, (_, r) => (
                    <span
                      key={r}
                      className={`ttl-axis-label ${
                        activePos && r >= activePos.row && r < activePos.row + kh ? "active" : ""
                      }`}
                    >
                      R{r + 1}
                    </span>
                  ))}
                </div>

                <div
                  className={`ttl-sliding-grid ttl-sliding-grid--cols-${gridCols}`}
                  style={{ "--slide-cols": gridCols }}
                  role="grid"
                  aria-label="Larger editable matrix with active sliding mask frame"
                >
                  {largeMatrix.map((row, r) =>
                    row.map((val, c) => {
                      const inWindow =
                        activePos &&
                        r >= activePos.row &&
                        r < activePos.row + kh &&
                        c >= activePos.col &&
                        c < activePos.col + kw;
                      const maskBit = inWindow
                        ? selectedMask.matrix[r - activePos.row][c - activePos.col]
                        : 0;
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          role="gridcell"
                          className={`ttl-mcell is-interactive ttl-slide-cell ${
                            val > 0 ? "val-pos" : val < 0 ? "val-neg" : "val-zero"
                          } ${inWindow ? "in-window" : ""} ${
                            inWindow && maskBit === 1 ? "in-mask-weight" : ""
                          }`}
                          onClick={() => handleCycleCell(r, c)}
                          title={`M[${r + 1},${c + 1}] = ${formatSigned(val)}`}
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

          <div className="ttl-panel-foot">
            <span>
              Exact matches:{" "}
              <strong>{matchesList.length}</strong>
              {matchesList.length > 0 &&
                ` (${matchesList
                  .map((m) => `R${m.row + 1},C${m.col + 1}: ${m.classification.winner}`)
                  .join(" · ")})`}
            </span>
            <span>
              Window <strong>{safeIndex + 1}</strong> / {scan.positions.length}
            </span>
          </div>
        </section>

        {/* RIGHT COLUMN: Organized Hierarchy — (A) S & K -> (B) Product S∘K -> (C) Score Grid + (D) Equation */}
        <section className="ttl-panel-card ttl-slide-right-card" aria-label="Extracted Window and Score Map">
          <div className="ttl-panel-head">
            <div>
              <h3 className="ttl-panel-title">Extracted Window &amp; Score Map</h3>
              <p className="ttl-panel-sub">
                Submatrix extraction, Hadamard product, and spatial score grid
              </p>
            </div>
            {activePos && (
              <span
                className={`ttl-status-chip ${
                  activePos.classification.winner === "X"
                    ? "is-x"
                    : activePos.classification.winner === "O"
                    ? "is-o"
                    : ""
                }`}
              >
                {activePos.classification.label} (s = {formatSigned(activePos.score)})
              </span>
            )}
          </div>

          {activePos && (
            <div className="ttl-slide-viz-stack">
              {/* 4.A + 4.B: Side-by-Side (S ∘ K) above Centered Product (S ∘ K) */}
              <div className="ttl-slide-hadamard-box">
                <div className="ttl-slide-inputs-row">
                  <div className="ttl-eq-operand">
                    <MatrixDisplay
                      matrix={activePos.submatrix}
                      variant="input"
                      title={`Slice S(${activePos.row + 1}, ${activePos.col + 1})`}
                    />
                  </div>
                  <div className="ttl-eq-operator" title="Hadamard element-wise product">
                    ∘
                  </div>
                  <div className="ttl-eq-operand">
                    <MatrixDisplay
                      matrix={selectedMask.matrix}
                      variant="mask"
                      title="Mask K"
                    />
                  </div>
                </div>

                <div className="ttl-slide-equals-divider" aria-hidden="true">
                  <span className="ttl-slide-equals-pill">=</span>
                </div>

                <div className="ttl-slide-product-row">
                  <MatrixDisplay
                    matrix={activePos.productMatrix}
                    variant="product"
                    title="Element-Wise Product (S ∘ K)"
                  />
                </div>
              </div>

              {/* 4.C + 4.D: Score Grid & Score Equation cleanly paired */}
              <div className="ttl-slide-bottom-grid">
                <div className="ttl-slide-heatmap-card">
                  <div className="ttl-sum-group-label ttl-centered-label">
                    Anchor Score Grid ({scan.validRows}×{scan.validCols})
                  </div>
                  <div
                    className="ttl-heatmap-grid"
                    style={{ "--hm-cols": scan.validCols }}
                    role="grid"
                    aria-label="Sliding mask scores across valid anchor positions"
                  >
                    {scan.positions.map((pos, idx) => {
                      const isActive = idx === safeIndex;
                      const isWinX = pos.classification.winner === "X";
                      const isWinO = pos.classification.winner === "O";
                      return (
                        <button
                          key={`${pos.row}-${pos.col}`}
                          type="button"
                          className={`ttl-hm-cell ${isActive ? "is-active" : ""} ${
                            isWinX ? "is-win-x" : isWinO ? "is-win-o" : ""
                          }`}
                          onClick={() => {
                            setIsPlaying(false);
                            setWindowIndex(idx);
                          }}
                          title={`Anchor (R${pos.row + 1}, C${pos.col + 1}): Score ${formatSigned(
                            pos.score
                          )} — ${pos.classification.label}`}
                        >
                          {pos.score}
                        </button>
                      );
                    })}
                  </div>
                  <div className="ttl-slide-hm-caption">
                    Win Match Target: ±{scan.maskTargetSum}
                  </div>
                </div>

                <div className="ttl-slide-equation-card">
                  <div className="ttl-sum-group-label">Pattern Score Equation</div>
                  <div className="ttl-slide-eq-math">
                    <MathView math="s(r, c) = \sum_{i,j} (S_{r,c} \circ K)_{ij}" displayMode={true} />
                  </div>
                  <div className="ttl-slide-eq-eval">
                    <MathView
                      math={`s(${activePos.row + 1},${activePos.col + 1}) = ${nonzeroTerms} = ${activePos.score}`}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
