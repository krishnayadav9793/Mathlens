
import React, { useMemo, useState } from "react";
import { computeSlidingMaskScores } from "../math/patternRecognition.js";

const initialBoard = [
  [0, 1, 0, 0, -1, 0, 0],
  [1, 1, 1, 0, -1, 0, 0],
  [0, -1, 0, 1, 0, 0, 0],
  [1, 0, -1, 0, -1, 0, 0],
  [0, 1, 0, 1, 0, 1, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
];

const initialMask = [
  [1, 0, 0],
  [1, 0, 0],
  [1, 1, 1],
];

const symbol = (value) =>
  value === 1 ? "X" : value === -1 ? "O" : "·";

export default function StepSevenCustomPatterns() {
  const [board, setBoard] = useState(initialBoard);
  const [mask, setMask] = useState(initialMask);
  const [activeIndex, setActiveIndex] = useState(0);

  const scan = useMemo(
    () => computeSlidingMaskScores(board, mask),
    [board, mask]
  );

  const active = scan.positions[activeIndex] || null;

  const target = mask
    .flat()
    .filter((value) => value === 1).length;

  const matches = scan.positions.filter(
    (position) =>
      target > 0 && Math.abs(position.score) === target
  );

  const cycleBoard = (r, c) => {
    setBoard((old) =>
      old.map((row, ri) =>
        row.map((value, ci) => {
          if (ri !== r || ci !== c) return value;
          return value === 1 ? -1 : value === -1 ? 0 : 1;
        })
      )
    );
  };

  const toggleMask = (r, c) => {
    setMask((old) =>
      old.map((row, ri) =>
        row.map((value, ci) =>
          ri === r && ci === c ? (value ? 0 : 1) : value
        )
      )
    );
    setActiveIndex(0);
  };

  const resizeMask = (rows, cols) => {
    setMask((old) =>
      Array.from({ length: rows }, (_, r) =>
        Array.from(
          { length: cols },
          (_, c) => old[r]?.[c] || 0
        )
      )
    );
    setActiveIndex(0);
  };

  const changeActiveIndex = (index) => {
    setActiveIndex(index);
  };

  return (
    <div className="ttl-step-workspace ttl-custom-pattern-workspace">

      <section className="ttl-panel-card">
        <div className="ttl-panel-head">
          <div>
            <h3 className="ttl-panel-title">
              Build a custom pattern mask
            </h3>
            <p className="ttl-panel-sub">
              Select cells to construct your own binary pattern.
            </p>
          </div>
          <strong>{target} active cells</strong>
        </div>

        <div className="ttl-custom-controls">
          <label>
            Mask rows
            <select
              value={mask.length}
              onChange={(e) =>
                resizeMask(
                  Number(e.target.value),
                  mask[0].length
                )
              }
            >
              {[2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>

          <label>
            Mask columns
            <select
              value={mask[0].length}
              onChange={(e) =>
                resizeMask(
                  mask.length,
                  Number(e.target.value)
                )
              }
            >
              {[2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="ttl-nav-btn"
            onClick={() => {
              setMask(initialMask);
              setActiveIndex(0);
            }}
          >
            Load L-shaped example
          </button>

          <button
            type="button"
            className="ttl-nav-btn"
            onClick={() => {
              setMask(mask.map((row) => row.map(() => 0)));
              setActiveIndex(0);
            }}
          >
            Clear mask
          </button>
        </div>

        <div
          className="ttl-custom-grid"
          style={{ "--custom-cols": mask[0].length }}
          role="group"
          aria-label="Editable binary pattern mask"
        >
          {mask.flatMap((row, r) =>
            row.map((value, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                className={`ttl-custom-cell ${
                  value ? "selected" : ""
                }`}
                onClick={() => toggleMask(r, c)}
                aria-pressed={!!value}
                aria-label={`Mask row ${r + 1}, column ${c + 1}`}
              >
                {value}
              </button>
            ))
          )}
        </div>

        <p className="ttl-panel-sub">
          Maximum score = {target}.
          A score of +{target} indicates a complete X match;
          a score of −{target} indicates a complete O match.
        </p>
      </section>

      <section className="ttl-panel-card">
        <div className="ttl-panel-head">
          <div>
            <h3 className="ttl-panel-title">
              Editable input matrix ({board.length}×{board[0].length})
            </h3>
            <p className="ttl-panel-sub">
              Click cells to cycle X (+1), O (−1), and empty (0).
            </p>
          </div>

          <span className="ttl-status-chip">
            {matches.length} complete match(es)
          </span>
        </div>

        <div
          className="ttl-custom-grid"
          style={{ "--custom-cols": board[0].length }}
          role="group"
          aria-label="Editable input matrix"
        >
          {board.flatMap((row, r) =>
            row.map((value, c) => {
              const highlighted =
                active &&
                r >= active.row &&
                r < active.row + mask.length &&
                c >= active.col &&
                c < active.col + mask[0].length &&
                mask[r - active.row]?.[c - active.col] === 1;

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={`ttl-custom-cell ${
                    value === 1 ? "x-cell" :
                    value === -1 ? "o-cell" : ""
                  } ${highlighted ? "selected" : ""}`}
                  onClick={() => cycleBoard(r, c)}
                  aria-label={`Row ${r + 1}, column ${c + 1}: ${symbol(value)}`}
                >
                  {symbol(value)}
                </button>
              );
            })
          )}
        </div>
      </section>

      <section className="ttl-panel-card">
        <div className="ttl-panel-head">
          <div>
            <h3 className="ttl-panel-title">
              Pattern response matrix
            </h3>
            <p className="ttl-panel-sub">
              Cross-correlation score at every valid position.
            </p>
          </div>

          <div className="ttl-action-buttons">
            <button
              type="button"
              className="ttl-nav-btn"
              disabled={!scan.positions.length}
              onClick={() =>
                changeActiveIndex(
                  (activeIndex - 1 + scan.positions.length) %
                  scan.positions.length
                )
              }
            >
              Previous
            </button>

            <button
              type="button"
              className="ttl-nav-btn"
              disabled={!scan.positions.length}
              onClick={() =>
                changeActiveIndex(
                  (activeIndex + 1) % scan.positions.length
                )
              }
            >
              Next
            </button>
          </div>
        </div>

        {scan.scoreGrid.length > 0 ? (
          <div
            className="ttl-custom-grid"
            style={{ "--custom-cols": scan.validCols }}
          >
            {scan.scoreGrid.flatMap((row, r) =>
              row.map((score, c) => (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={`ttl-custom-cell ${
                    Math.abs(score) === target && target > 0
                      ? "selected"
                      : ""
                  } ${
                    active?.row === r && active?.col === c
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    changeActiveIndex(r * scan.validCols + c)
                  }
                  title={`Anchor row ${r + 1}, column ${c + 1}`}
                >
                  {score}
                </button>
              ))
            )}
          </div>
        ) : (
          <p className="ttl-panel-sub">
            The mask must fit inside the input matrix.
          </p>
        )}

        <p className="ttl-panel-sub">
          Selected position:{" "}
          {active
            ? `(${active.row + 1}, ${active.col + 1}), score ${active.score}`
            : "none"}.
        </p>

        <p className="ttl-panel-sub">
          Matching locations:{" "}
          {matches
            .map((p) => `(${p.row + 1}, ${p.col + 1})`)
            .join("; ") || "none"}.
        </p>
      </section>
    </div>
  );
}

