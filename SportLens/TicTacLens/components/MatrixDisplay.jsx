
import React from "react";
import { boardToMatrix } from "../math/matrix";

export default function MatrixDisplay({ board }) {
  const matrix = boardToMatrix(board);

  return (
    <section className="tictaclens-panel tictaclens-matrix-panel">
      <h3>Current Matrix Aₙ</h3>

      <div className="tictaclens-matrix-wrapper">
        <div
          className="tictaclens-matrix"
          style={{ "--matrix-size": matrix.length }}
          aria-label={`Numerical matrix of size ${matrix.length} by ${matrix.length}`}
        >
          {matrix.flatMap((row, r) =>
            row.map((value, c) => (
              <span
                key={`${r}-${c}`}
                className={`tictaclens-matrix-cell ${
                  value === 1
                    ? "is-x"
                    : value === -1
                      ? "is-o"
                      : ""
                }`}
              >
                {value}
              </span>
            ))
          )}
        </div>
      </div>

      <p className="tictaclens-legend">
        X = 1 &nbsp; | &nbsp; O = −1 &nbsp; | &nbsp; Empty = 0
      </p>
    </section>
  );
}
