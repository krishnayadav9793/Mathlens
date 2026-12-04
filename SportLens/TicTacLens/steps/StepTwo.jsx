import React from "react";

export default function StepTwo({ moveCount, size }) {
  return (
    <section className="tictaclens-step">
      <h3>Step 2 · Represent Moves Through Matrix Addition</h3>

      <p>
        The initial game configuration is a zero matrix A₀.
        Every move creates a move matrix Mᵢ.
        Adding these matrices produces the updated board.
      </p>

      <div className="tictaclens-equation">
        Aₙ = A₀ + M₁ + M₂ + ··· + Mₙ
      </div>

      <p className="tictaclens-muted">
        Board dimension: {size} × {size}
      </p>

      <p className="tictaclens-muted">
        Moves recorded: {moveCount}
      </p>
    </section>
  );
}