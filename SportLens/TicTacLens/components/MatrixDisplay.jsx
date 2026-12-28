import React, { memo } from "react";

function MatrixDisplay({
  matrix,
  title = "Matrix State A",
  variant = "default", // "default" | "input" | "mask" | "move" | "product" | "result"
  showIndices = false,
  large = false,
  selectedCell = null,
  hoveredCell = null,
  onSelectCell = null,
  onHoverCell = null,
  winningCells = null,
  highlightMoveCell = null,
  compact = false,
}) {
  const size = matrix.length;
  const cols = matrix[0]?.length || size;
  const winSet = winningCells
    ? new Set(winningCells.map(([r, c]) => `${r},${c}`))
    : null;

  return (
    <div
      className={`ttl-matrix-card ttl-matrix-card--${variant} ${
        compact ? "is-compact" : ""
      } ${large ? "is-large" : ""} ${showIndices ? "has-indices" : ""}`}
    >
      {title && <div className="ttl-matrix-card-title">{title}</div>}

      <div className="ttl-matrix-aligned-frame">
        {showIndices && (
          <div
            className="ttl-matrix-col-headers"
            style={{ "--matrix-cols": cols }}
            aria-hidden="true"
          >
            <span className="ttl-axis-corner" />
            <span className="ttl-axis-bracket-spacer" />
            {Array.from({ length: cols }, (_, c) => (
              <span
                key={c}
                className={`ttl-axis-label ${
                  selectedCell?.col === c || hoveredCell?.col === c ? "active" : ""
                }`}
              >
                C{c + 1}
              </span>
            ))}
            <span className="ttl-axis-bracket-spacer" />
          </div>
        )}

        <div className="ttl-matrix-row-wrap">
          {showIndices && (
            <div
              className="ttl-matrix-row-headers"
              style={{ "--board-size": size }}
              aria-hidden="true"
            >
              {Array.from({ length: size }, (_, r) => (
                <span
                  key={r}
                  className={`ttl-axis-label ${
                    selectedCell?.row === r || hoveredCell?.row === r ? "active" : ""
                  }`}
                >
                  R{r + 1}
                </span>
              ))}
            </div>
          )}

          <div className="ttl-matrix-bracket-wrap">
            <span className="ttl-matrix-bracket left" aria-hidden="true" />
            <div
              className={`ttl-matrix-grid ttl-matrix--size-${size} ${
                compact ? "is-compact" : ""
              }`}
              style={{ "--matrix-cols": cols }}
              role="table"
              aria-label={title || "Numerical matrix"}
            >
              {matrix.map((row, r) => (
                <div key={r} className="ttl-matrix-row" role="row">
                  {row.map((val, c) => {
                    const isSelected =
                      selectedCell?.row === r && selectedCell?.col === c;
                    const isHovered =
                      hoveredCell?.row === r && hoveredCell?.col === c;
                    const isMoveHighlight =
                      highlightMoveCell?.row === r && highlightMoveCell?.col === c;
                    const isWinning = winSet?.has(`${r},${c}`) || false;

                    const valClass =
                      val > 0 ? "val-pos" : val < 0 ? "val-neg" : "val-zero";

                    const formatted = val > 0 ? `+${val}` : String(val);

                    if (onSelectCell) {
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          role="cell"
                          className={`ttl-mcell is-interactive ${valClass} ${
                            isSelected ? "is-selected" : ""
                          } ${isHovered ? "is-hovered" : ""} ${
                            isMoveHighlight ? "is-move-target" : ""
                          } ${isWinning ? "is-winning" : ""}`}
                          onClick={() => onSelectCell({ row: r, col: c })}
                          onMouseEnter={() => onHoverCell?.({ row: r, col: c })}
                          onMouseLeave={() => onHoverCell?.(null)}
                          title={`Entry [${r + 1}, ${c + 1}] = ${formatted}`}
                          aria-label={`Matrix entry row ${r + 1} column ${c + 1}: ${formatted}`}
                        >
                          {formatted}
                        </button>
                      );
                    }

                    return (
                      <span
                        key={`${r}-${c}`}
                        role="cell"
                        className={`ttl-mcell ${valClass} ${
                          isSelected ? "is-selected" : ""
                        } ${isHovered ? "is-hovered" : ""} ${
                          isMoveHighlight ? "is-move-target" : ""
                        } ${isWinning ? "is-winning" : ""}`}
                        title={`[${r + 1}, ${c + 1}] = ${formatted}`}
                      >
                        {formatted}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
            <span className="ttl-matrix-bracket right" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(MatrixDisplay);
