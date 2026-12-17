
import React, { useMemo, useState } from "react";

import "./Module3.css";

import {
  createNumericMatrix,
  detectAllPatterns,
} from "../../math/module3Math";

function MatrixTable({ data, title, rowLabels = false }) {
  return (
    <div className="module3-matrix-block">
      <h4>{title}</h4>

      <div className="module3-table-wrapper">
        <table className="module3-table">
          <tbody>
            {data.map((row, i) => (
              <tr key={i}>
                {rowLabels && <th>P{i + 1}</th>}

                {row.map((value, j) => (
                  <td key={j}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function VectorDisplay({ values, title }) {
  return (
    <div className="module3-vector-block">
      <h4>{title}</h4>

      <div className="module3-vector">
        {values.map((value, index) => (
          <span
            className="module3-vector-cell"
            key={index}
          >
            {value}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Module3() {
  const [size, setSize] = useState(3);

  const [board, setBoard] = useState(
    () => createNumericMatrix(3)
  );

  const calculations = useMemo(
    () => detectAllPatterns(board),
    [board]
  );

  const { x, W, scores, results } = calculations;

  function updateCell(row, col) {
    setBoard((previous) =>
      previous.map((currentRow, i) =>
        currentRow.map((value, j) => {
          if (i !== row || j !== col) {
            return value;
          }

          return value === 0
            ? 1
            : value === 1
              ? -1
              : 0;
        })
      )
    );
  }

  function changeSize(newSize) {
    setSize(newSize);
    setBoard(createNumericMatrix(newSize));
  }

  function resetBoard() {
    setBoard(createNumericMatrix(size));
  }

  function loadExample() {
    if (size !== 3) return;

    setBoard([
      [1, 1, 1],
      [-1, 0, -1],
      [0, 0, 0],
    ]);
  }

  function symbol(value) {
    if (value === 1) return "X";
    if (value === -1) return "O";
    return "";
  }

  return (
    <main className="module3-container">

      {/* HEADER */}

      <header className="module3-header">
        <p className="module3-label">
          TICTACLENS · MODULE III
        </p>

        <h2>Simultaneous Pattern Detection</h2>

        <p>
          Explore how multiple winning patterns can be
          detected using matrix-vector multiplication.
        </p>
      </header>

      {/* BOARD SIZE */}

      <section className="module3-section">
        <h3>1. Select Board Size</h3>

        <div className="module3-controls">
          {[3, 5].map((n) => (
            <button
              type="button"
              key={n}
              className={`module3-button ${
                size === n ? "active" : ""
              }`}
              aria-pressed={size === n}
              onClick={() => changeSize(n)}
            >
              {n} × {n}
            </button>
          ))}

          <button
            type="button"
            className="module3-button"
            onClick={loadExample}
            disabled={size !== 3}
          >
            Load PDF Example
          </button>

          <button
            type="button"
            className="module3-button"
            onClick={resetBoard}
          >
            Reset Board
          </button>
        </div>
      </section>

      {/* GAME BOARD */}

      <section className="module3-section">
        <h3>2. Interactive Game Board</h3>

        <p className="module3-description">
          Click a cell to cycle through X, O and Empty.
        </p>

        <div
          className="module3-board"
          style={{ "--board-size": size }}
          role="group"
          aria-label={`${size} by ${size} game board`}
        >
          {board.map((row, i) =>
            row.map((value, j) => (
              <button
                type="button"
                key={`${i}-${j}`}
                className={`module3-cell ${
                  value === 1
                    ? "is-x"
                    : value === -1
                      ? "is-o"
                      : ""
                }`}
                aria-label={`Row ${i + 1}, column ${j + 1}: ${
                  symbol(value) || "empty"
                }`}
                onClick={() => updateCell(i, j)}
              >
                {symbol(value) || "·"}
              </button>
            ))
          )}
        </div>

        <p className="module3-description">
          X = 1 &nbsp; | &nbsp; O = −1 &nbsp; | &nbsp; Empty = 0
        </p>
      </section>

      {/* GAME MATRIX */}

      <section className="module3-section">
        <h3>3. Numerical Game Matrix A</h3>

        <p className="module3-description">
          The symbols are converted into numerical values.
        </p>

        <MatrixTable
          data={board}
          title={`A (${size} × ${size})`}
        />
      </section>

      {/* VECTOR */}

      <section className="module3-section">
        <h3>4. Row-wise Vectorization</h3>

        <p className="module3-description">
          Arrange the matrix elements row by row to
          construct a column vector.
        </p>

        <div className="module3-equation">
          x = vec(A)
        </div>

        <VectorDisplay
          values={x}
          title={`Game Vector x (${x.length} × 1)`}
        />
      </section>

      {/* PATTERN MATRIX */}

      <section className="module3-section">
        <h3>5. Combined Pattern Matrix W</h3>

        <p className="module3-description">
          Each row represents one predefined winning
          pattern. W remains unchanged when the board
          configuration changes.
        </p>

        <div className="module3-equation">
          W = [p₁ᵀ ; p₂ᵀ ; ... ; pₘᵀ]
        </div>

        <p>
          Dimensions: {W.length} × {W[0]?.length || 0}
        </p>

        <MatrixTable
          data={W}
          title="Combined Pattern Matrix W"
          rowLabels
        />
      </section>

      {/* MULTIPLICATION */}

      <section className="module3-section">
        <h3>6. Simultaneous Pattern Detection</h3>

        <div className="module3-equation">
          s = Wx
        </div>

        <p className="module3-description">
          Multiply the combined pattern matrix W by the
          game vector x. Each resulting value represents
          one pattern score.
        </p>

        <p>
          ({W.length} × {W[0]?.length}) ×
          ({x.length} × 1) = ({scores.length} × 1)
        </p>

        <VectorDisplay
          values={scores}
          title="Pattern Score Vector s"
        />
      </section>

      {/* RESULTS */}

      <section className="module3-section">
        <h3>7. Pattern Score Interpretation</h3>

        <p className="module3-description">
          Each score is interpreted using the corresponding
          pattern positions.
        </p>

        <div className="module3-results">
          {results.map((result, index) => (
            <article
              className="module3-result-card"
              key={index}
            >
              <strong>
                P{index + 1}: {result.name}
              </strong>

              <p className="module3-score">
                {result.score}
              </p>

              <p>{result.label}</p>
            </article>
          ))}
        </div>
      </section>

      {/* SUMMARY */}

      <section className="module3-section">
        <h3>8. Mathematical Summary</h3>

        <div className="module3-equation">
          s = Wx
        </div>

        <ul>
          <li>A: Numerical game matrix</li>
          <li>x: Row-wise vectorized game matrix</li>
          <li>W: Combined pattern matrix</li>
          <li>s: Pattern score vector</li>
        </ul>

        <p className="module3-description">
          Whenever the game board changes, the input
          vector and resulting scores are recalculated.
          The predefined pattern matrix remains fixed.
        </p>
      </section>

    </main>
  );
}
