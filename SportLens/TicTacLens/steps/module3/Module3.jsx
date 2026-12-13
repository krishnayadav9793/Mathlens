
import React, { useMemo, useState } from "react";

import {
  createNumericMatrix,
  detectAllPatterns,
} from "../../math/module3Math";

function MatrixTable({ data, title }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <h4>{title}</h4>

      <div style={{ overflowX: "auto" }}>
        <table style={styles.matrix}>
          <tbody>
            {data.map((row, i) => (
              <tr key={i}>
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
    <div style={{ marginBottom: 20 }}>
      <h4>{title}</h4>

      <div style={styles.vector}>
        {values.map((value, index) => (
          <span key={index} style={styles.vectorCell}>
            {value}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Module3() {
  const [size, setSize] = useState(3);

  const [board, setBoard] = useState(() =>
    createNumericMatrix(3)
  );

  const calculations = useMemo(
    () => detectAllPatterns(board),
    [board]
  );

  const { x, W, scores, results } = calculations;

  // Change a cell: Empty -> X -> O -> Empty.
  function updateCell(row, col) {
    setBoard((previous) =>
      previous.map((currentRow, i) =>
        currentRow.map((value, j) => {
          if (i !== row || j !== col) return value;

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

  function loadExample() {
    if (size !== 3) return;

    setBoard([
      [1, 1, 1],
      [-1, 0, -1],
      [0, 0, 0],
    ]);
  }

  function resetBoard() {
    setBoard(createNumericMatrix(size));
  }

  const symbol = (value) => {
    if (value === 1) return "X";
    if (value === -1) return "O";
    return "";
  };

  return (
    <div style={styles.container}>
      <h2>Module 3: Simultaneous Pattern Detection</h2>

      <p style={styles.description}>
        Explore how multiple winning patterns can be detected
        using matrix-vector multiplication.
      </p>

      {/* BOARD SIZE */}
      <section style={styles.section}>
        <h3>1. Select Board Size</h3>

        {[3, 5].map((n) => (
          <button
            key={n}
            onClick={() => changeSize(n)}
            style={{
              ...styles.button,
              background: size === n ? "#2459a6" : "#444",
            }}
          >
            {n} × {n}
          </button>
        ))}

        <button style={styles.button} onClick={loadExample}>
          Load PDF Example
        </button>

        <button style={styles.button} onClick={resetBoard}>
          Reset
        </button>
      </section>

      {/* EDITABLE BOARD */}
      <section style={styles.section}>
        <h3>2. Game Board</h3>

        <p>
          Click a cell to cycle through X, O and Empty.
          X = 1, O = -1, Empty = 0.
        </p>

        <div
          style={{
            ...styles.board,
            gridTemplateColumns: `repeat(${size}, minmax(40px, 65px))`,
          }}
        >
          {board.map((row, i) =>
            row.map((value, j) => (
              <button
                key={`${i}-${j}`}
                onClick={() => updateCell(i, j)}
                style={{
                  ...styles.cell,
                  color: value === 1 ? "#2563eb" :
                    value === -1 ? "#e07836" : "#777",
                }}
              >
                {symbol(value) || "·"}
              </button>
            ))
          )}
        </div>
      </section>

      {/* MATRIX A */}
      <section style={styles.section}>
        <h3>3. Game Matrix A</h3>

        <p>
          Each board symbol is converted into its numerical
          representation.
        </p>

        <MatrixTable data={board} title="A =" />
      </section>

      {/* VECTOR X */}
      <section style={styles.section}>
        <h3>4. Row-wise Vectorization</h3>

        <p>
          Convert matrix A into a column vector by arranging
          its entries row by row.
        </p>

        <p><strong>x = vec(A)</strong></p>

        <VectorDisplay values={x} title={`x (${x.length} × 1)`} />
      </section>

      {/* PATTERN MATRIX W */}
      <section style={styles.section}>
        <h3>5. Combined Pattern Matrix W</h3>

        <p>
          Each row of W represents one binary pattern mask.
          The matrix remains fixed while the board changes.
        </p>

        <p>
          <strong>
            W: {W.length} × {W[0]?.length || 0}
          </strong>
        </p>

        <div style={styles.scroll}>
          <table style={styles.matrix}>
            <tbody>
              {W.map((row, i) => (
                <tr key={i}>
                  <th style={styles.rowLabel}>P{i + 1}</th>

                  {row.map((value, j) => (
                    <td key={j}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p style={styles.note}>
          W is generated from the predefined pattern positions.
          Its dimensions depend on the selected board size.
        </p>
      </section>

      {/* MATRIX MULTIPLICATION */}
      <section style={styles.section}>
        <h3>6. Matrix-Vector Multiplication</h3>

        <p style={styles.equation}>s = Wx</p>

        <p>
          Dimensions: ({W.length} × {W[0]?.length}) ×
          ({x.length} × 1) = ({scores.length} × 1)
        </p>

        <VectorDisplay
          values={scores}
          title={`Pattern Score Vector s (${scores.length} × 1)`}
        />
      </section>

      {/* INTERPRETATION */}
      <section style={styles.section}>
        <h3>7. Pattern Score Interpretation</h3>

        <p>
          Every score corresponds to one pattern in W.
        </p>

        <div style={styles.results}>
          {results.map((result, index) => (
            <div key={index} style={styles.resultCard}>
              <strong>P{index + 1}: {result.name}</strong>

              <div style={styles.score}>
                Score: {result.score}
              </div>

              <div>{result.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* MATHEMATICAL SUMMARY */}
      <section style={styles.section}>
        <h3>8. Mathematical Summary</h3>

        <p>
          The entire pattern detection process is represented
          through one matrix multiplication:
        </p>

        <p style={styles.equation}>s = Wx</p>

        <ul>
          <li>A = Numerical game matrix</li>
          <li>x = Row-wise vectorized game matrix</li>
          <li>W = Combined pattern matrix</li>
          <li>s = Vector containing all pattern scores</li>
        </ul>

        <p>
          When a board cell changes, x and s are recalculated.
          W remains unchanged.
        </p>
      </section>
    </div>
  );
}

const styles = {
  container: {
    padding: 20,
    color: "inherit",
    width: "100%",
    boxSizing: "border-box",
  },

  description: {
    lineHeight: 1.6,
    opacity: 0.8,
  },

  section: {
    marginTop: 28,
    padding: 18,
    border: "1px solid #88888844",
    borderRadius: 10,
  },

  button: {
    padding: "9px 15px",
    margin: "5px",
    border: "none",
    borderRadius: 6,
    color: "white",
    cursor: "pointer",
  },

  board: {
    display: "grid",
    gap: 5,
    marginTop: 15,
    width: "fit-content",
  },

  cell: {
    height: 55,
    border: "1px solid #88888855",
    borderRadius: 5,
    fontSize: 25,
    fontWeight: "bold",
    background: "#88888818",
    cursor: "pointer",
  },

  matrix: {
    borderCollapse: "collapse",
    marginTop: 10,
    fontFamily: "monospace",
  },

  vector: {
    display: "flex",
    flexWrap: "wrap",
    gap: 5,
    marginTop: 10,
  },

  vectorCell: {
    padding: "9px 12px",
    border: "1px solid #88888855",
    borderRadius: 5,
    fontFamily: "monospace",
    minWidth: 20,
    textAlign: "center",
  },

  scroll: {
    overflowX: "auto",
    maxHeight: 350,
    overflowY: "auto",
  },

  rowLabel: {
    padding: 8,
  },

  results: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 10,
  },

  resultCard: {
    border: "1px solid #88888855",
    padding: 12,
    borderRadius: 7,
    lineHeight: 1.7,
  },

  score: {
    fontWeight: "bold",
    marginTop: 5,
  },

  equation: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    padding: 15,
  },

  note: {
    fontSize: 13,
    opacity: 0.7,
  },
};

