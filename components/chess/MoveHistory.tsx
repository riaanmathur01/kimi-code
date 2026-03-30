"use client";

import { useEffect, useRef } from "react";

import type { MoveRecord } from "@/lib/types";

interface MoveHistoryProps {
  moves: MoveRecord[];
}

export function MoveHistory({ moves }: MoveHistoryProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    containerRef.current?.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [moves]);

  const rows = [];
  for (let index = 0; index < moves.length; index += 2) {
    rows.push({
      number: index / 2 + 1,
      white: moves[index],
      black: moves[index + 1],
    });
  }

  return (
    <div className="rounded-2xl border border-ui-border bg-ui-panel p-4 text-ui-text">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Move History</h2>
        <span className="text-xs uppercase tracking-[0.3em] text-ui-muted">
          SAN
        </span>
      </div>

      <div ref={containerRef} className="max-h-72 space-y-2 overflow-y-auto pr-1">
        {rows.map((row) => (
          <div
            key={row.number}
            className="grid grid-cols-[auto_1fr_1fr] items-center gap-2 rounded-xl bg-black/10 px-3 py-2"
          >
            <span className="text-sm text-ui-muted">{row.number}.</span>
            <span
              className={
                row.white?.id === moves.at(-1)?.id
                  ? "font-semibold text-emerald-300"
                  : ""
              }
            >
              {row.white?.san ?? "—"}
            </span>
            <span
              className={
                row.black?.id === moves.at(-1)?.id
                  ? "font-semibold text-emerald-300"
                  : ""
              }
            >
              {row.black?.san ?? "—"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
