import type { Difficulty } from "@/lib/types";
import { GameClient } from "@/components/chess/GameClient";

interface GamePageProps {
  searchParams?: {
    difficulty?: Difficulty;
    minutes?: string;
  };
}

export default function GamePage({ searchParams }: GamePageProps) {
  return (
    <GameClient
      difficultyParam={searchParams?.difficulty}
      minutesParam={searchParams?.minutes}
    />
  );
}
