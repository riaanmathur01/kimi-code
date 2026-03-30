export type PieceColor = "w" | "b";
export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";
export type Difficulty = "easy" | "medium" | "hard";
export type GameStatus =
  | "setup"
  | "playing"
  | "check"
  | "checkmate"
  | "draw"
  | "resigned";
export type Square = string;

export interface ChessPiece {
  type: PieceType;
  color: PieceColor;
}

export interface MoveRecord {
  id: number;
  san: string;
  from: Square;
  to: Square;
  piece: ChessPiece;
  captured?: ChessPiece;
  isCheck: boolean;
  isCheckmate: boolean;
  timestamp: number;
  playerColor: PieceColor;
}

export interface GameState {
  fen: string;
  status: GameStatus;
  currentTurn: PieceColor;
  moveHistory: MoveRecord[];
  capturedPieces: {
    w: ChessPiece[];
    b: ChessPiece[];
  };
  selectedSquare: Square | null;
  validMoves: Square[];
  lastMove: { from: Square; to: Square } | null;
  isAiThinking: boolean;
  checkCount: { w: number; b: number };
  difficulty: Difficulty;
  winner: PieceColor | "draw" | null;
}

export interface TimerState {
  white: number;
  black: number;
  isRunning: boolean;
  activeColor: PieceColor;
}

export interface GameStats {
  materialAdvantage: number;
  capturedByWhite: ChessPiece[];
  capturedByBlack: ChessPiece[];
  totalMoves: number;
  checksGiven: number;
  gameDuration: number;
}

export interface DifficultyOption {
  value: Difficulty;
  label: string;
  elo: number;
  description: string;
  emoji: string;
}

export interface BoardSquareState {
  square: Square;
  row: number;
  col: number;
  piece: ChessPiece | null;
}

export interface PromotionState {
  from: Square;
  to: Square;
  color: PieceColor;
}
