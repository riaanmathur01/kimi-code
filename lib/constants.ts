import type { Difficulty, DifficultyOption, PieceType } from "@/lib/types";

export const PIECE_VALUES: Record<PieceType, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

export const BOARD_SIZE = 8;
export const DEFAULT_TIME_MINUTES = 10;
export const AI_MOVE_DELAY_MS: Record<Difficulty, number> = {
  easy: 800,
  medium: 500,
  hard: 300,
};
export const STOCKFISH_TIMEOUT_MS = 5000;
export const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
export const RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"] as const;
export const TIME_CONTROL_OPTIONS = [3, 5, 10, 15, 30] as const;

export const DIFFICULTY_OPTIONS: DifficultyOption[] = [
  {
    value: "easy",
    label: "Easy",
    elo: 800,
    description: "Perfect for beginners",
    emoji: "🟢",
  },
  {
    value: "medium",
    label: "Medium",
    elo: 1500,
    description: "A decent challenge",
    emoji: "🟡",
  },
  {
    value: "hard",
    label: "Hard",
    elo: 2200,
    description: "Only for experts",
    emoji: "🔴",
  },
];
