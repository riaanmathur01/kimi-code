"use client";

import { getMaterialAdvantage } from "@/lib/chessUtils";
import type { GameState } from "@/lib/types";

interface GameStatsProps {
  gameState: GameState;
  elapsedTime: number;
}

export function GameStats({ gameState, elapsedTime }: GameStatsProps) {
  const material = getMaterialAdvantage(gameState.capturedPieces);

  return (
    <div className="rounded-2xl border border-ui-border bg-ui-panel p-4 text-ui-text">
      <h2 className="text-lg font-semibold">Game Stats</h2>

      <div className="mt-4 space-y-4">
        <div>
          <div className="mb-2 flex items-center justify-between text-sm text-ui-muted">
            <span>Material Advantage</span>
            <span>
              {material >= 0 ? `White +${material}` : `Black +${Math.abs(material)}`}
            </span>
          </div>
          <div className="h-2 rounded-full bg-black/20">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-wood-light to-emerald-400"
              style={{ width: `${Math.min(100, Math.max(0, 50 + material * 5))}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-black/10 p-3">
            <p className="text-ui-muted">Move Count</p>
            <p className="mt-1 text-xl font-semibold">{gameState.moveHistory.length}</p>
          </div>
          <div className="rounded-xl bg-black/10 p-3">
            <p className="text-ui-muted">Game Time</p>
            <p className="mt-1 text-xl font-semibold">
              {Math.floor(elapsedTime / 60)}m {elapsedTime % 60}s
            </p>
          </div>
          <div className="rounded-xl bg-black/10 p-3">
            <p className="text-ui-muted">White Checks</p>
            <p className="mt-1 text-xl font-semibold">{gameState.checkCount.w}</p>
          </div>
          <div className="rounded-xl bg-black/10 p-3">
            <p className="text-ui-muted">Black Checks</p>
            <p className="mt-1 text-xl font-semibold">{gameState.checkCount.b}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
