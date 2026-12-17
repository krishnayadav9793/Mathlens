
import React from "react";

export default function Board({ board, onCellClick, size }) {
  return (
    <div
      className={`tictaclens-board tictaclens-board-${size}`}
      style={{ "--board-size": size }}
      role="grid"
      aria-label={`${size} by ${size} TicTacLens board`}
    >
      {board.map((row, r) =>
        row.map((cell, c) => (
          <button
            key={`${r}-${c}`}
            type="button"
            className={`tictaclens-cell ${
              cell ? `is-${cell.toLowerCase()}` : ""
            }`}
            aria-label={`Row ${r + 1}, column ${c + 1}: ${
              cell || "empty"
            }`}
            onClick={() => onCellClick(r, c)}
          >
            {cell}
          </button>
        ))
      )}
    </div>
  );
}
