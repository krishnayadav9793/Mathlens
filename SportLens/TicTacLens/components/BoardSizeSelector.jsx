import React from "react";

const SIZES = [3, 5, 10];

export default function BoardSizeSelector({ size, onChange }) {
  return (
    <div className="tictaclens-size-selector">
      <span>Board size</span>

      {SIZES.map((n) => (
        <button
          key={n}
          type="button"
          className={size === n ? "active" : ""}
          aria-pressed={size === n}
          onClick={() => onChange(n)}
        >
          {n}×{n}
        </button>
      ))}
    </div>
  );
}
