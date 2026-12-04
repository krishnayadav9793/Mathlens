import React from "react";
import { boardToMatrix } from "../math/matrix";

export default function MatrixDisplay({ board }) {
  const matrix = boardToMatrix(board);

  return (
    <section className="tictaclens-panel">
      <h3>Current Matrix Aₙ</h3>

      <div
        className="tictaclens-matrix"
        style={{ "--matrix-size": matrix.length }}
      >
        {matrix.flatMap((row, r) =>
          row.map((value, c) => (
            <span
              key={`${r}-${c}`}
              className="tictaclens-matrix-cell"
            >
              {value}
            </span>
          ))
        )}
      </div>

      <p className="tictaclens-legend">
        X = 1 &nbsp; O = −1 &nbsp; Empty = 0
      </p>
    </section>
  );
}