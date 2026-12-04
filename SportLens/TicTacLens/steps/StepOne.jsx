import React from "react";

export default function StepOne() {
  return (
    <section className="tictaclens-step">
      <h3>Step 1 · From Symbols to Matrices</h3>

      <p>
        Click any cell to cycle through Empty → X → O → Empty.
        Each symbol is converted into a numerical value.
      </p>

      <div className="tictaclens-value-key">
        <span><b>X</b> = 1</span>
        <span><b>O</b> = −1</span>
        <span><b>Empty</b> = 0</span>
      </div>
    </section>
  );
}