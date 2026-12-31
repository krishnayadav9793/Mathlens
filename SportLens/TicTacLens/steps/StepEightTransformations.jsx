
import React, { useMemo, useState } from "react";
import {
  generatePatternTransformations,
  scanPatternOrientations,
} from "../math/patternRecognition.js";

const INITIAL_PATTERN = [
  [1, 0, 0],
  [1, 0, 0],
  [1, 1, 1],
];

const INITIAL_BOARD = [
  [1, 0, 0, 1, 1, 1, 0],
  [1, 0, 0, 0, 1, 0, 0],
  [1, 1, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 1, 0],
  [1, 1, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
];

const formatValue = (value) =>
  value > 0 ? `+${value}` : String(value);

function MatrixGrid({
  matrix,
  title,
  editable = false,
  onCellClick,
}) {
  const cols = matrix[0]?.length || 1;

  return (
    <section className="ttl-panel-card">
      <div className="ttl-panel-head">
        <h3 className="ttl-panel-title">{title}</h3>
        <span className="ttl-status-chip">
          {matrix.length} × {cols}
        </span>
      </div>

      <div
        className="ttl-custom-grid"
        style={{ "--custom-cols": cols }}
      >
        {matrix.flatMap((row, r) =>
          row.map((value, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              disabled={!editable}
              className={`ttl-custom-cell ${
                value === 1 ? "selected" : ""
              }`}
              onClick={() => onCellClick?.(r, c)}
              aria-label={`Row ${r + 1}, column ${c + 1}: ${value}`}
            >
              {value}
            </button>
          ))
        )}
      </div>
    </section>
  );
}

export default function StepEightTransformations({
  isAdvanced = false,
}) {
  const [pattern, setPattern] = useState(INITIAL_PATTERN);
  const [board, setBoard] = useState(INITIAL_BOARD);
  const [selectedId, setSelectedId] = useState("original");
  const [detectionMode, setDetectionMode] = useState("all");

  const transformations = useMemo(
    () => generatePatternTransformations(pattern),
    [pattern]
  );

  const selected =
    transformations.find((item) => item.id === selectedId) ||
    transformations[0];

  const results = useMemo(
    () => scanPatternOrientations(board, pattern),
    [board, pattern]
  );

  const visibleResults = results.filter((item) => {
    if (detectionMode === "original") {
      return item.id === "original";
    }

    if (detectionMode === "rotated") {
      return (
        item.id === "original" ||
        item.id.startsWith("rotate")
      );
    }

    return true;
  });

  const activeResult =
    visibleResults.find((item) => item.id === selectedId) ||
    visibleResults[0];

  const target = pattern.flat().filter(Boolean).length;

  const togglePatternCell = (r, c) => {
    setPattern((old) =>
      old.map((row, ri) =>
        row.map((value, ci) =>
          ri === r && ci === c ? 1 - value : value
        )
      )
    );
  };

  const cycleBoardCell = (r, c) => {
    setBoard((old) =>
      old.map((row, ri) =>
        row.map((value, ci) => {
          if (ri !== r || ci !== c) return value;
          return value === 1 ? -1 : value === -1 ? 0 : 1;
        })
      )
    );
  };

  return (
    <div className="ttl-step-workspace">

      <section className="ttl-panel-card">
        <div className="ttl-panel-head">
          <div>
            <h3 className="ttl-panel-title">
              1. Original pattern mask P
            </h3>
            <p className="ttl-panel-sub">
              Select cells to edit the original pattern.
            </p>
          </div>
          <span className="ttl-status-chip">
            {target} active cells
          </span>
        </div>

        <div className="ttl-custom-grid"
          style={{ "--custom-cols": 3 }}>
          {pattern.flatMap((row, r) =>
            row.map((value, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                className={`ttl-custom-cell ${
                  value ? "selected" : ""
                }`}
                onClick={() => togglePatternCell(r, c)}
              >
                {value}
              </button>
            ))
          )}
        </div>
      </section>

      <section className="ttl-panel-card">
        <div className="ttl-panel-head">
          <div>
            <h3 className="ttl-panel-title">
              2. Matrix transformations
            </h3>
            <p className="ttl-panel-sub">
              Select an operation to see how the mask changes.
            </p>
          </div>
        </div>

        <div className="ttl-pill-row">
          {transformations.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`ttl-toggle-btn ${
                selectedId === item.id ? "active" : ""
              }`}
              onClick={() => setSelectedId(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="ttl-main-grid">
          <MatrixGrid
            matrix={pattern}
            title="Original P"
          />

          <MatrixGrid
            matrix={selected.matrix}
            title={`${selected.label} — ${selected.operation}`}
          />
        </div>

        <p className="ttl-panel-sub">
          J is the reversal matrix. Multiplication from the
          left reverses rows; multiplication from the right
          reverses columns.
        </p>

        {isAdvanced && (
          <div className="ttl-panel-foot">
            <span>
              Selected operation: {selected.operation}
            </span>
            <span>
              Maximum score: {target}
            </span>
          </div>
        )}
      </section>

      <section className="ttl-panel-card">
        <div className="ttl-panel-head">
          <div>
            <h3 className="ttl-panel-title">
              3. Detect transformed patterns
            </h3>
            <p className="ttl-panel-sub">
              Choose which orientations should be included.
            </p>
          </div>
        </div>

        <div className="ttl-pill-row">
          <button
            type="button"
            className={`ttl-toggle-btn ${
              detectionMode === "original" ? "active" : ""
            }`}
            onClick={() => setDetectionMode("original")}
          >
            Original only
          </button>

          <button
            type="button"
            className={`ttl-toggle-btn ${
              detectionMode === "rotated" ? "active" : ""
            }`}
            onClick={() => setDetectionMode("rotated")}
          >
            Original + rotations
          </button>

          <button
            type="button"
            className={`ttl-toggle-btn ${
              detectionMode === "all" ? "active" : ""
            }`}
            onClick={() => setDetectionMode("all")}
          >
            Original + rotations + reflections
          </button>
        </div>

        <p className="ttl-panel-sub">
          Maximum possible score = {target}. A complete
          X match has score +{target}; a complete O match
          has score −{target}.
        </p>
      </section>

      <section className="ttl-panel-card">
        <div className="ttl-panel-head">
          <div>
            <h3 className="ttl-panel-title">
              4. Editable input matrix
            </h3>
            <p className="ttl-panel-sub">
              Click cells to cycle X (+1), O (−1) and empty (0).
            </p>
          </div>
        </div>

        <div
          className="ttl-custom-grid"
          style={{ "--custom-cols": board[0].length }}
        >
          {board.flatMap((row, r) =>
            row.map((value, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                className={`ttl-custom-cell ${
                  value === 1 ? "x-cell" :
                  value === -1 ? "o-cell" : ""
                }`}
                onClick={() => cycleBoardCell(r, c)}
              >
                {value === 1 ? "X" : value === -1 ? "O" : "·"}
              </button>
            ))
          )}
        </div>
      </section>

      <section className="ttl-panel-card">
        <div className="ttl-panel-head">
          <div>
            <h3 className="ttl-panel-title">
              5. Pattern response matrices
            </h3>
            <p className="ttl-panel-sub">
              Every orientation produces its own spatial score matrix.
            </p>
          </div>
          <span className="ttl-status-chip">
            {visibleResults.length} unique orientations
          </span>
        </div>

        <div className="ttl-action-buttons">
          {visibleResults.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`ttl-toggle-btn ${
                activeResult?.id === item.id ? "active" : ""
              }`}
              onClick={() => setSelectedId(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {activeResult && (
          <>
            <h4 className="ttl-panel-title">
              {activeResult.label}
            </h4>

            <p className="ttl-panel-sub">
              Operation: {activeResult.operation}
            </p>

            <div
              className="ttl-custom-grid"
              style={{
                "--custom-cols":
                  activeResult.validCols || 1,
              }}
            >
              {activeResult.responseMatrix.flatMap(
                (row, r) =>
                  row.map((score, c) => (
                    <div
                      key={`${r}-${c}`}
                      className={`ttl-custom-cell ${
                        Math.abs(score) === target &&
                        target > 0
                          ? "selected"
                          : ""
                      }`}
                    >
                      {formatValue(score)}
                    </div>
                  ))
              )}
            </div>

            <p className="ttl-panel-sub">
              Complete matches: {activeResult.matchCount}
            </p>

            <p className="ttl-panel-sub">
              Locations:{" "}
              {activeResult.matches.map((match) =>
                `(${match.row + 1}, ${match.col + 1})`
              ).join(", ") || "No complete matches"}
            </p>
          </>
        )}
      </section>
    </div>
  );
}
