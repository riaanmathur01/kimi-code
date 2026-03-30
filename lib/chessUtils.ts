import { FILES } from "@/lib/constants";
import type { ChessPiece, PieceType } from "@/lib/types";

const WHITE_SYMBOLS: Record<PieceType, string> = {
  p: "♙",
  n: "♘",
  b: "♗",
  r: "♖",
  q: "♕",
  k: "♔",
};

const BLACK_SYMBOLS: Record<PieceType, string> = {
  p: "♟",
  n: "♞",
  b: "♝",
  r: "♜",
  q: "♛",
  k: "♚",
};

export function getMaterialAdvantage(capturedPieces: {
  w: ChessPiece[];
  b: ChessPiece[];
}) {
  const white = capturedPieces.w.reduce((sum, piece) => sum + getPieceValue(piece.type), 0);
  const black = capturedPieces.b.reduce((sum, piece) => sum + getPieceValue(piece.type), 0);

  return white - black;
}

export function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = Math.max(seconds % 60, 0)
    .toString()
    .padStart(2, "0");

  return `${minutes}:${secs}`;
}

export function getPieceSymbol(piece: ChessPiece) {
  return piece.color === "w" ? WHITE_SYMBOLS[piece.type] : BLACK_SYMBOLS[piece.type];
}

export function squareToIndex(square: string) {
  const file = square[0];
  const rank = square[1];

  return {
    row: 8 - Number(rank),
    col: FILES.indexOf(file as (typeof FILES)[number]),
  };
}

export function isLightSquare(row: number, col: number) {
  return (row + col) % 2 === 0;
}

export function sleep(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function getPieceValue(piece: PieceType) {
  switch (piece) {
    case "p":
      return 1;
    case "n":
    case "b":
      return 3;
    case "r":
      return 5;
    case "q":
      return 9;
    default:
      return 0;
  }
}
