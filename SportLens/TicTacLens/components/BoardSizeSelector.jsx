import React from "react";
import { BOARD_SIZES } from "../constants/tictacSteps";

export default function BoardSizeSelector({ size, onChange, sizes = BOARD_SIZES }) {
  return (
    <div className="ttl-size-selector" role="group" aria-label="Board dimension selector">
      <span className="ttl-size-label">Board Size:</span>
      <div className="ttl-size-pills">
        {sizes.map((option) => {
          const isActive = size === option;
          return (
            <button
              key={option}
              type="button"
              className={`ttl-size-btn ${isActive ? "active" : ""}`}
              onClick={() => onChange(option)}
              aria-pressed={isActive}
              title={`${option}×${option} board (${option * option} matrix entries)`}
            >
              {option}×{option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
