import React from "react";
import { Play } from "lucide-react";
import { MathView } from "../../../shared/ui/MathView.jsx";
import MatrixAdditionPanel from "../components/MatrixAdditionPanel";

export default function StepTwo({
  size,
  moves,
  selectedCell,
  onSelectCell,
  onLoadAdditionDemo,
  isAdvanced = false,
}) {
  return (
    <div className="ttl-step-workspace">
      <div className="ttl-subcard ttl-addition-demo-bar">
        <div className="ttl-subcard-head">
          <div>
            <h3 className="ttl-subcard-title">
              Matrix Addition Sequence: <MathView math="A_0 \to A_1 = A_0 + M_1 \to A_2 = A_1 + M_2" />
            </h3>
            <p className="ttl-subcard-desc">
              Start from zero matrix <MathView math="A_0" />, add <MathView math="M_1" /> for X (<MathView math="+1" />) at top-left (R1, C1),
              then add <MathView math="M_2" /> for O (<MathView math="-1" />) at center. After{" "}
              <MathView math="n" /> moves, <MathView math="A_n = A_0 + \sum_{i=1}^n M_i" />.
            </p>
          </div>
          <button
            type="button"
            className="ttl-nav-btn primary"
            onClick={onLoadAdditionDemo}
          >
            <Play size={14} aria-hidden="true" />
            <span>Matrix Addition (M₁, M₂)</span>
          </button>
        </div>
      </div>

      <MatrixAdditionPanel
        size={size}
        moves={moves}
        selectedCell={selectedCell}
        onSelectCell={onSelectCell}
        isAdvanced={isAdvanced}
      />
    </div>
  );
}
