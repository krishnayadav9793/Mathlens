
import React, { useMemo, useState } from "react";
import {
  analyzePatternSymmetry,
} from "../math/patternRecognition.js";

const EXAMPLES = {
  cross: {
    label: "Cross pattern",
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 1, 0],
    ],
    expected: 1,
  },

  symmetric: {
    label: "Symmetric pattern",
    matrix: [
      [1, 0, 1],
      [0, 1, 0],
      [1, 0, 1],
    ],
    expected: 4,
  },

  asymmetric: {
    label: "Asymmetric L pattern",
    matrix: [
      [1, 0, 0],
      [1, 0, 0],
      [1, 1, 1],
    ],
    expected: 8,
  },
};

export default function StepNineSymmetry() {
  const [example, setExample] = useState("cross");

  const pattern = EXAMPLES[example].matrix;

  const analysis = useMemo(
    () => analyzePatternSymmetry(pattern),
    [pattern]
  );

  const [showUnique, setShowUnique] = useState(true);

  return (
    <div className="ttl-step-workspace">

      <section className="ttl-panel-card">
        <div className="ttl-panel-head">
          <div>
            <h3 className="ttl-panel-title">
              Explore pattern symmetry
            </h3>
            <p className="ttl-panel-sub">
              Compare how different patterns behave under
              rotations and reflections.
            </p>
          </div>
        </div>

        <div className="ttl-pill-row">
          {Object.entries(EXAMPLES).map(([key, item]) => (
            <button
              key={key}
              type="button"
              className={`ttl-toggle-btn ${
                example === key ? "active" : ""
              }`}
              onClick={() => setExample(key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="ttl-custom-grid"
          style={{ "--custom-cols": 3 }}>
          {pattern.flatMap((row, r) =>
            row.map((value, c) => (
              <div
                key={`${r}-${c}`}
                className={`ttl-custom-cell ${
                  value ? "selected" : ""
                }`}
              >
                {value}
              </div>
            ))
          )}
        </div>
      </section>

      <section className="ttl-panel-card">
        <h3 className="ttl-panel-title">
          Eight possible transformations
        </h3>

        <div className="ttl-main-grid">
          <div className="ttl-subcard">
            <p className="ttl-panel-sub">
              Total transformations
            </p>
            <strong className="ttl-main-title">
              {analysis.totalTransformations}
            </strong>
          </div>

          <div className="ttl-subcard">
            <p className="ttl-panel-sub">
              Unique patterns
            </p>
            <strong className="ttl-main-title">
              {analysis.uniqueTransformations}
            </strong>
          </div>

          <div className="ttl-subcard">
            <p className="ttl-panel-sub">
              Symmetries of original
            </p>
            <strong className="ttl-main-title">
              {analysis.stabilizerSize}
            </strong>
          </div>
        </div>

        <p className="ttl-panel-sub">
          The stabilizer contains the transformations that
          leave the original pattern unchanged.
        </p>

        <p className="ttl-panel-sub">
          Orbit-stabilizer relationship:
          {" "}
          8 = {analysis.stabilizerSize} ×
          {" "}
          {analysis.uniqueTransformations}
        </p>
      </section>

      <section className="ttl-panel-card">
        <div className="ttl-panel-head">
          <h3 className="ttl-panel-title">
            Unique transformed masks
          </h3>

          <button
            type="button"
            className="ttl-toggle-btn"
            onClick={() => setShowUnique((v) => !v)}
          >
            {showUnique ? "Show fewer details" : "Show all details"}
          </button>
        </div>

        <div className="ttl-main-grid">
          {(showUnique
            ? analysis.uniquePatterns
            : analysis.uniquePatterns
          ).map((item) => (
            <div
              key={item.id}
              className="ttl-subcard"
            >
              <h4 className="ttl-panel-title">
                {item.label}
              </h4>

              <p className="ttl-panel-sub">
                {item.operation}
              </p>

              <div
                className="ttl-custom-grid"
                style={{
                  "--custom-cols":
                    item.matrix[0]?.length || 1,
                }}
              >
                {item.matrix.flatMap((row, r) =>
                  row.map((value, c) => (
                    <div
                      key={`${r}-${c}`}
                      className={`ttl-custom-cell ${
                        value ? "selected" : ""
                      }`}
                    >
                      {value}
                    </div>
                  ))
                )}
              </div>

              <p className="ttl-panel-sub">
                Equivalent operations:
                {" "}
                {item.equivalentOperations.join(", ")}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="ttl-panel-card">
        <h3 className="ttl-panel-title">
          Mathematical observations
        </h3>

        <ul>
          <li>
            Rotations and reflections preserve the number
            of active cells.
          </li>
          <li>
            A symmetric pattern may remain unchanged
            under multiple transformations.
          </li>
          <li>
            An asymmetric L pattern generates eight
            distinct orientations.
          </li>
          <li>
            Duplicate transformations can be removed
            before performing pattern detection.
          </li>
        </ul>
      </section>
    </div>
  );
}
