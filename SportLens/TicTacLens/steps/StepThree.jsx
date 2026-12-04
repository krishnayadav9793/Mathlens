import React from "react";

export default function StepThree({ size }) {
  return (
    <section className="tictaclens-step">
      <h3>Step 3 · Explore Different Board Dimensions</h3>

      <p>
        Switch between 3×3, 5×5 and 10×10 boards.
        Observe how the matrix representation changes
        according to the selected dimensions.
      </p>

      <p className="tictaclens-muted">
        Current dimension: {size} × {size}
      </p>
    </section>
  );
}