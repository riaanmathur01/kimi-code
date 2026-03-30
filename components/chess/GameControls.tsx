"use client";

import { Flag, Plus, RotateCcw, Volume2, VolumeX } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Difficulty } from "@/lib/types";

interface GameControlsProps {
  difficulty: Difficulty;
  isMuted: boolean;
  canUndo: boolean;
  isAiThinking: boolean;
  onUndo: () => void;
  onResign: () => void;
  onNewGame: () => void;
  onToggleMute: () => void;
}

export function GameControls({
  difficulty,
  isMuted,
  canUndo,
  isAiThinking,
  onUndo,
  onResign,
  onNewGame,
  onToggleMute,
}: GameControlsProps) {
  return (
    <div className="rounded-2xl border border-ui-border bg-ui-panel p-4 text-ui-text">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Controls</h2>
        <Badge className="bg-emerald-700/30 text-emerald-200">{difficulty}</Badge>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button
          onClick={onUndo}
          disabled={!canUndo || isAiThinking}
          className="bg-wood-frame text-white hover:bg-wood-deep"
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          Undo
        </Button>
        <Button
          onClick={onNewGame}
          variant="outline"
          className="border-ui-border text-ui-text hover:bg-white/5"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Game
        </Button>
        <Button
          onClick={onResign}
          variant="outline"
          className="border-ui-border text-ui-text hover:bg-white/5"
        >
          <Flag className="mr-2 h-4 w-4" />
          Resign
        </Button>
        <Button
          onClick={onToggleMute}
          variant="outline"
          className="border-ui-border text-ui-text hover:bg-white/5"
        >
          {isMuted ? (
            <VolumeX className="mr-2 h-4 w-4" />
          ) : (
            <Volume2 className="mr-2 h-4 w-4" />
          )}
          {isMuted ? "Muted" : "Sound On"}
        </Button>
      </div>
    </div>
  );
}
