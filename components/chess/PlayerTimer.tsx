"use client";

import { motion } from "framer-motion";

import { formatTime } from "@/lib/chessUtils";
import { cn } from "@/lib/utils";
import type { ChessPiece, PieceColor } from "@/lib/types";

interface PlayerTimerProps {
  label: string;
  color: PieceColor;
  time: number;
  isActive: boolean;
  capturedPieces: ChessPiece[];
}

export function PlayerTimer({
  label,
  color,
  time,
  isActive,
  capturedPieces,
}: PlayerTimerProps) {
  const lowTime = time <= 60;

  return (
    <div
      className={cn(
        "rounded-2xl border border-ui-border bg-ui-panel p-4 text-ui-text",
        isActive ? "shadow-[0_0_0_1px_rgba(240,217,181,0.18)]" : ""
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-ui-muted">
            <span
              className={cn(
                "h-2.5 w-2.5 rounded-full",
                color === "w" ? "bg-white" : "bg-zinc-800 ring-1 ring-white/30"
              )}
            />
            {label}
          </div>
          <motion.p
            animate={lowTime ? { opacity: [1, 0.55, 1] } : { opacity: 1 }}
            transition={lowTime ? { repeat: Infinity, duration: 1.1 } : undefined}
            className={cn(
              "mt-2 font-mono text-3xl font-semibold tracking-tight",
              lowTime ? "text-red-400" : "text-ui-text"
            )}
          >
            {time === 0 ? "OUT OF TIME" : formatTime(time)}
          </motion.p>
        </div>

        <div className="flex max-w-[10rem] flex-wrap justify-end gap-1">
          {capturedPieces.map((piece, index) => (
            <span
              key={`${piece.color}-${piece.type}-${index}`}
              className="rounded bg-black/20 px-2 py-1 text-sm"
            >
              {piece.type.toUpperCase()}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
