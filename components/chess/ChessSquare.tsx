"use client";

import { memo } from "react";

import { cn } from "@/lib/utils";
import type { ChessPiece, Square } from "@/lib/types";

interface ChessSquareProps {
  square: Square;
  isLight: boolean;
  isSelected: boolean;
  isValidMove: boolean;
  isLastMove: boolean;
  isCheck: boolean;
  piece: ChessPiece | null;
  rankLabel?: string;
  fileLabel?: string;
  onClick: (square: Square) => void;
  onDragOver: (event: React.DragEvent<HTMLButtonElement>) => void;
  onDrop: (square: Square) => void;
  children?: React.ReactNode;
}

function ChessSquareComponent({
  square,
  isLight,
  isSelected,
  isValidMove,
  isLastMove,
  isCheck,
  piece,
  rankLabel,
  fileLabel,
  onClick,
  onDragOver,
  onDrop,
  children,
}: ChessSquareProps) {
  return (
    <button
      type="button"
      onClick={() => onClick(square)}
      onDragOver={onDragOver}
      onDrop={() => onDrop(square)}
      className={cn(
        "relative flex aspect-square items-center justify-center overflow-hidden",
        isLight ? "bg-wood-light" : "bg-wood-dark"
      )}
    >
      {isLastMove && <span className="absolute inset-0 bg-highlight-lastmove" />}
      {isSelected && <span className="absolute inset-0 bg-highlight-selected" />}
      {isCheck && (
        <span className="absolute inset-0 bg-highlight-check shadow-[inset_0_0_20px_rgba(255,0,0,0.4)]" />
      )}

      {isValidMove && !piece && (
        <span className="absolute h-4 w-4 rounded-full bg-highlight-move" />
      )}

      {isValidMove && piece && (
        <span className="absolute inset-2 rounded-full border-4 border-highlight-capture" />
      )}

      {children}

      {rankLabel ? (
        <span className="absolute left-1 top-1 text-[10px] font-semibold text-black/60">
          {rankLabel}
        </span>
      ) : null}

      {fileLabel ? (
        <span className="absolute bottom-1 right-1 text-[10px] font-semibold text-black/60">
          {fileLabel}
        </span>
      ) : null}
    </button>
  );
}

export const ChessSquare = memo(ChessSquareComponent);
