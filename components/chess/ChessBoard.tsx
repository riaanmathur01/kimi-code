"use client";

import { useMemo, useState } from "react";

import { FILES } from "@/lib/constants";
import { isLightSquare } from "@/lib/chessUtils";
import type { BoardSquareState, Square } from "@/lib/types";
import { ChessPiece } from "@/components/chess/ChessPiece";
import { ChessSquare } from "@/components/chess/ChessSquare";

interface ChessBoardProps {
  board: BoardSquareState[];
  selectedSquare: Square | null;
  validMoves: Square[];
  lastMove: { from: Square; to: Square } | null;
  checkSquare: Square | null;
  currentTurn: "w" | "b";
  onSquareClick: (square: Square) => void;
  onMovePiece: (from: Square, to: Square) => void;
}

export function ChessBoard({
  board,
  selectedSquare,
  validMoves,
  lastMove,
  checkSquare,
  currentTurn,
  onSquareClick,
  onMovePiece,
}: ChessBoardProps) {
  const [draggedSquare, setDraggedSquare] = useState<Square | null>(null);
  const squares = useMemo(() => board, [board]);

  return (
    <div className="wood-frame rounded-[2rem] p-4 shadow-board">
      <div className="grid grid-cols-8 overflow-hidden border-4 border-wood-border bg-wood-frame">
        {squares.map((cell) => {
          const fileLabel = cell.row === 7 ? FILES[cell.col] : undefined;
          const rankLabel = cell.col === 0 ? String(8 - cell.row) : undefined;

          return (
            <ChessSquare
              key={cell.square}
              square={cell.square}
              isLight={isLightSquare(cell.row, cell.col)}
              isSelected={selectedSquare === cell.square}
              isValidMove={validMoves.includes(cell.square)}
              isLastMove={
                lastMove?.from === cell.square || lastMove?.to === cell.square
              }
              isCheck={checkSquare === cell.square}
              piece={cell.piece}
              rankLabel={rankLabel}
              fileLabel={fileLabel}
              onClick={onSquareClick}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(square) => {
                if (draggedSquare) {
                  onMovePiece(draggedSquare, square);
                }
                setDraggedSquare(null);
              }}
            >
              {cell.piece ? (
                <ChessPiece
                  piece={cell.piece}
                  square={cell.square}
                  isSelected={selectedSquare === cell.square}
                  draggable={cell.piece.color === "w" && currentTurn === "w"}
                  onDragStart={setDraggedSquare}
                />
              ) : null}
            </ChessSquare>
          );
        })}
      </div>
    </div>
  );
}
