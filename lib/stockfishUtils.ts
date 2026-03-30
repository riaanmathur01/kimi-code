import { STOCKFISH_TIMEOUT_MS } from "@/lib/constants";
import type { Difficulty } from "@/lib/types";

export const DIFFICULTY_SETTINGS = {
  easy: {
    label: "Easy",
    skillLevel: 1,
    depth: 3,
    moveTime: 500,
    elo: 800,
    description: "Perfect for beginners",
    emoji: "🟢",
  },
  medium: {
    label: "Medium",
    skillLevel: 10,
    depth: 8,
    moveTime: 1000,
    elo: 1500,
    description: "A decent challenge",
    emoji: "🟡",
  },
  hard: {
    label: "Hard",
    skillLevel: 20,
    depth: 15,
    moveTime: 2000,
    elo: 2200,
    description: "Only for experts",
    emoji: "🔴",
  },
} as const;

export function getStockfishCommand(difficulty: Difficulty, fen: string) {
  const settings = DIFFICULTY_SETTINGS[difficulty];

  return [
    "uci",
    "isready",
    "setoption name UCI_LimitStrength value true",
    `setoption name UCI_Elo value ${settings.elo}`,
    `setoption name Skill Level value ${settings.skillLevel}`,
    `position fen ${fen}`,
    `go depth ${settings.depth}`,
  ];
}

export function parseStockfishMove(output: string) {
  const match = output.match(/bestmove\s([a-h][1-8][a-h][1-8][qrbn]?)/i);
  return match?.[1] ?? null;
}

export { STOCKFISH_TIMEOUT_MS };
