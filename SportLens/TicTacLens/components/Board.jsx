import React, { memo } from "react";

function Board({
  board,
  onCellClick,
  selectedCell = null,
  hoveredCell = null,
  onHoverCell = null,
  winningCells = null,
}) {
  const size = board.length;
  const winSet = winningCells
    ? new Set(winningCells.map(([r, c]) => `${r},${c}`))
    : null;

  return (
    <div className="ttl-board-shell">
      {/* Column axis headers (C1..Cn) aligned with grid columns */}
      <div
        className="ttl-board-col-headers"
        style={{ "--board-size": size }}
        aria-hidden="true"
      >
        <span className="ttl-axis-corner" />
        {Array.from({ length: size }, (_, c) => (
          <span
            key={c}
            className={`ttl-axis-label ${
              selectedCell?.col === c || hoveredCell?.col === c ? "active" : ""
            }`}
          >
            C{c + 1}
          </span>
        ))}
      </div>

      <div className="ttl-board-body">
        {/* Row axis headers (R1..Rn) */}
        <div
          className="ttl-board-row-headers"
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

        {/* Interactive square grid */}
        <div
          className={`ttl-board ttl-board--size-${size}`}
          style={{ "--board-size": size }}
          role="grid"
          aria-label={`${size} by ${size} Tic-Tac-Toe game board`}
        >
          {board.map((row, r) =>
            row.map((cell, c) => {
              const isSelected = selectedCell?.row === r && selectedCell?.col === c;
              const isHovered = hoveredCell?.row === r && hoveredCell?.col === c;
              const isWinning = winSet?.has(`${r},${c}`) || false;
              const symbolClass =
                cell === "X" ? "is-x" : cell === "O" ? "is-o" : "is-empty";

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  role="gridcell"
                  className={`ttl-cell ${symbolClass} ${isSelected ? "is-selected" : ""} ${
                    isHovered ? "is-hovered" : ""
                  } ${isWinning ? "is-winning" : ""}`}
                  onClick={() => onCellClick(r, c)}
                  onMouseEnter={() => onHoverCell?.({ row: r, col: c })}
                  onMouseLeave={() => onHoverCell?.(null)}
                  aria-label={`Row ${r + 1}, Column ${c + 1}: ${
                    cell || "Empty"
                  }`}
                >
                  <span className="ttl-cell-symbol">{cell || ""}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default memo(Board);
