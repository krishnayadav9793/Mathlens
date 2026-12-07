
import React, { useState } from "react";
import "./Module2.css";

import {
  PATTERNS,
  createMask,
  analyzePattern,
} from "./patternMath";

const initialMatrix = [
  [1, 1, 0],
  [-1, 1, 1],
  [0, -1, 0],
];

function Matrix({ data, highlight = false }) {
  return (
    <div className="m2-matrix">
      {data.map((row, i) => (
        <div className="m2-matrix-row" key={i}>
          {row.map((value, j) => (
            <div
              key={j}
              className={`m2-matrix-cell ${
                highlight && value !== 0 ? "active" : ""
              }`}
            >
              {value}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Module2() {
  const [selectedPattern, setSelectedPattern] =
    useState(0);

  const [matrix, setMatrix] = useState(initialMatrix);

  const [construction, setConstruction] = useState(
    Array(9).fill(false)
  );

  const pattern = PATTERNS[selectedPattern];

  const result = analyzePattern(matrix, pattern);

  const toggleConstruction = (index) => {
    setConstruction(prev =>
      prev.map((value, i) =>
        i === index ? !value : value
      )
    );
  };

  const updateCell = (r, c) => {
    setMatrix(prev =>
      prev.map((row, i) =>
        row.map((value, j) => {
          if (i !== r || j !== c) return value;

          return value === 1 ? 0 : value === 0 ? -1 : 1;
        })
      )
    );
  };

  const resetMatrix = () => {
    setMatrix(
      Array.from({ length: 3 }, () => [0, 0, 0])
    );
  };

  const checkConstruction = () => {
    const selected = construction
      .map((value, index) => value ? index : -1)
      .filter(index => index !== -1)
      .sort();

    const expected = pattern.cells
      .map(([r, c]) => r * 3 + c)
      .sort();

    return (
      selected.length === expected.length &&
      selected.every((value, i) => value === expected[i])
    );
  };

  return (
    <div className="module2-container">

      <header className="m2-header">
        <p className="m2-label">TICTACLENS · MODULE II</p>
        <h1>Introduction to Pattern Recognition</h1>
        <p>
          Explore how matrices, binary masks and vector
          operations can identify predefined patterns.
        </p>
      </header>

      {/* STEP 1: PATTERN CONSTRUCTION */}

      <section className="m2-section">
        <span className="m2-step">STEP 01</span>

        <h2>Construct Pattern Masks</h2>

        <p>
          A pattern mask is a binary matrix in which
          selected positions contain 1 and all other
          positions contain 0.
        </p>

        <div className="m2-control">
          <label>Select a winning pattern</label>

          <select
            value={selectedPattern}
            onChange={e => {
              setSelectedPattern(Number(e.target.value));
              setConstruction(Array(9).fill(false));
            }}
          >
            {PATTERNS.map((p, i) => (
              <option value={i} key={p.id}>
                P{p.id} - {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="m2-two-column">

          <div className="m2-panel">
            <h3>Construct your mask</h3>
            <p>Select the three cells belonging to the pattern.</p>

            <div className="m2-board">
              {construction.map((selected, index) => (
                <button
                  key={index}
                  className={selected ? "selected" : ""}
                  onClick={() => toggleConstruction(index)}
                >
                  {selected ? "1" : "0"}
                </button>
              ))}
            </div>

            <p className="m2-feedback">
              {checkConstruction()
                ? "Correct! You constructed the pattern."
                : "Select the three correct positions."}
            </p>
          </div>

          <div className="m2-panel">
            <h3>Expected Pattern Mask</h3>

            <p>
              P{pattern.id} = {pattern.name}
            </p>

            <Matrix data={createMask(pattern)} />

            <p className="m2-formula">
              Pᵢⱼ ∈ {"{0, 1}"}
            </p>
          </div>

        </div>

        <div className="m2-pattern-list">
          {PATTERNS.map((p, i) => (
            <button
              key={p.id}
              onClick={() => {
                setSelectedPattern(i);
                setConstruction(Array(9).fill(false));
              }}
              className={selectedPattern === i ? "chosen" : ""}
            >
              P{p.id}
            </button>
          ))}
        </div>
      </section>

      {/* STEP 2: PATTERN DETECTION */}

      <section className="m2-section">
        <span className="m2-step">STEP 02</span>

        <h2>Detect a Pattern Using Three Methods</h2>

        <p>
          Change the matrix elements and observe how
          each mathematical method detects the selected pattern.
        </p>

        <div className="m2-panel">
          <h3>Editable Game Matrix (A)</h3>

          <p>
            Click a cell to cycle through 1, 0 and -1.
          </p>

          <div className="m2-board">
            {matrix.flat().map((value, index) => (
              <button
                key={index}
                onClick={() =>
                  updateCell(
                    Math.floor(index / 3),
                    index % 3
                  )
                }
              >
                {value}
              </button>
            ))}
          </div>

          <div className="m2-legend">
            <span>1 = X</span>
            <span>0 = Empty</span>
            <span>-1 = O</span>
          </div>

          <button className="m2-reset" onClick={resetMatrix}>
            Reset Matrix
          </button>
        </div>

        {/* METHOD 1 */}

        <div className="m2-method">
          <span className="m2-method-number">METHOD 1</span>
          <h3>Direct Pattern Matching</h3>

          <p>
            Check whether all selected positions contain
            the same player's value.
          </p>

          <div className="m2-equation">
            [1, 1, 1] → X wins
          </div>

          <div className="m2-equation">
            [-1, -1, -1] → O wins
          </div>

          <div className="m2-result">
            {result.directResult}
          </div>
        </div>

        {/* METHOD 2 */}

        <div className="m2-method">
          <span className="m2-method-number">METHOD 2</span>
          <h3>Hadamard Product</h3>

          <p>
            Perform element-wise multiplication of A and P.
          </p>

          <div className="m2-equation">
            B = A ∘ P
          </div>

          <div className="m2-three-matrices">
            <div>
              <h4>Game Matrix A</h4>
              <Matrix data={result.A} />
            </div>

            <div>
              <h4>Pattern Mask P</h4>
              <Matrix data={result.P} />
            </div>

            <div>
              <h4>Product Matrix B</h4>
              <Matrix data={result.B} />
            </div>
          </div>

          <div className="m2-equation">
            s = Σ AᵢⱼPᵢⱼ
          </div>

          <div className="m2-score">
            <span>Pattern Score</span>
            <strong>{result.score}</strong>
          </div>

          <p className="m2-result">
            {result.interpretation}
          </p>
        </div>

        {/* METHOD 3 */}

        <div className="m2-method">
          <span className="m2-method-number">METHOD 3</span>
          <h3>Vector Dot Product</h3>

          <p>
            Convert both matrices into nine-element vectors
            using row-major order.
          </p>

          <div className="m2-vector">
            <h4>Game Vector x</h4>
            <div>[{result.x.join(", ")}]</div>
          </div>

          <div className="m2-vector">
            <h4>Pattern Vector p</h4>
            <div>[{result.p.join(", ")}]</div>
          </div>

          <div className="m2-equation">
            s = pᵀx = Σ xᵢpᵢ
          </div>

          <div className="m2-score">
            <span>Dot Product Score</span>
            <strong>{result.vectorScore}</strong>
          </div>

          <p className="m2-result">
            {result.score === result.vectorScore
              ? "Both methods produce the same result."
              : "The results do not match. Check the calculations."}
          </p>
        </div>

        {/* MATHEMATICAL EQUIVALENCE */}

        <div className="m2-panel m2-conclusion">
          <h3>Mathematical Equivalence</h3>

          <div className="m2-equation">
            pᵀx = Σ AᵢⱼPᵢⱼ = Σ(A ∘ P)ᵢⱼ
          </div>

          <p>
            This is also known as the Frobenius inner product.
          </p>

          <div className="m2-score">
            <span>Frobenius Inner Product</span>
            <strong>{result.frobeniusScore}</strong>
          </div>

          <p>
            All three mathematical approaches are compared
            using the same selected pattern and game matrix.
          </p>
        </div>

      </section>

      {/* STEP 3: WHY THESE METHODS? */}

      <section className="m2-section">
        <span className="m2-step">STEP 03</span>

        <h2>Why Do We Need Pattern Recognition?</h2>

        <p>
          For a conventional 3×3 Tic-Tac-Toe board,
          direct matching is sufficient.
        </p>

        <p>
          However, consider a larger n×n matrix containing
          several smaller patterns at unknown locations
          and orientations.
        </p>

        <div className="m2-panel">
          <h3>The Generalized Mathematical Framework</h3>

          <div className="m2-equation">
            Pattern Mask → Hadamard Product → Score
          </div>

          <div className="m2-equation">
            Matrix Representation → Vectorization → Dot Product
          </div>

          <p>
            These concepts provide the mathematical
            foundation for systematically detecting patterns
            in larger datasets.
          </p>
        </div>
      </section>

    </div>
  );
}

