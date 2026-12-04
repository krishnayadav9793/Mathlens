import React, { useMemo, useState } from "react";

import Board from "./components/Board";
import BoardSizeSelector from "./components/BoardSizeSelector";
import MatrixDisplay from "./components/MatrixDisplay";

import StepOne from "./steps/StepOne";
import StepTwo from "./steps/StepTwo";
import StepThree from "./steps/StepThree";

import { createEmptyBoard } from "./math/matrix";

import "./TicTacLens.css";


function nextSymbol(current) {
  if (current === "") return "X";
  if (current === "X") return "O";
  return "";
}


export default function TicTacLensModule() {

  const [size, setSize] = useState(3);

  const [board, setBoard] = useState(
    () => createEmptyBoard(3)
  );

  const [moves, setMoves] = useState([]);


  // Handle clicking on a board cell
  const handleCellClick = (row, col) => {

    const previous = board[row][col];

    const next = nextSymbol(previous);

    const updated = board.map(line => [...line]);

    updated[row][col] = next;

    setBoard(updated);


    // Update move history
    setMoves(history => {

      const withoutCell = history.filter(
        move => move.row !== row || move.col !== col
      );

      return next
        ? [...withoutCell, { row, col, symbol: next }]
        : withoutCell;

    });

  };


  // Count occupied cells
  const matrixMoveCount = useMemo(
    () => board.flat().filter(Boolean).length,
    [board]
  );


  // Change board dimensions
  const changeSize = (newSize) => {

    setSize(newSize);

    setBoard(createEmptyBoard(newSize));

    setMoves([]);

  };


  // Reset board
  const reset = () => {

    setBoard(createEmptyBoard(size));

    setMoves([]);

  };


  return (

    <main className="tictaclens">

      <header className="tictaclens-header">

        <div>

          <p className="tictaclens-eyebrow">
            LINEAR ALGEBRA · PATTERN REPRESENTATION
          </p>

          <h2>TicTacLens</h2>

          <p>
            Explore how a game board can be represented
            and updated using matrices.
          </p>

        </div>


        <BoardSizeSelector
          size={size}
          onChange={changeSize}
        />

      </header>


      <div className="tictaclens-workspace">

        <section className="tictaclens-panel tictaclens-board-panel">

          <div className="tictaclens-panel-heading">

            <h3>Interactive Game Board</h3>

            <button
              type="button"
              className="tictaclens-reset"
              onClick={reset}
            >
              Reset Board
            </button>

          </div>


          <Board
            board={board}
            size={size}
            onCellClick={handleCellClick}
          />


          <p className="tictaclens-hint">
            Select a cell to cycle it through X, O and Empty.
          </p>

        </section>


        <MatrixDisplay board={board} />

      </div>


      <div className="tictaclens-steps">

        <StepOne />

        <StepTwo
          size={size}
          moveCount={matrixMoveCount}
        />

        <StepThree size={size} />

      </div>

    </main>

  );

}