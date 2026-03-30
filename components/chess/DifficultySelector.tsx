"use client";

import { motion } from "framer-motion";

import { DIFFICULTY_OPTIONS } from "@/lib/constants";
import type { Difficulty } from "@/lib/types";
import { cn } from "@/lib/utils";

interface DifficultySelectorProps {
  value: Difficulty;
  onChange: (difficulty: Difficulty) => void;
}

export function DifficultySelector({
  value,
  onChange,
}: DifficultySelectorProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {DIFFICULTY_OPTIONS.map((option, index) => (
        <motion.button
          key={option.value}
          type="button"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.08 }}
          onClick={() => onChange(option.value)}
          className={cn(
            "rounded-3xl border p-5 text-left transition-all",
            value === option.value
              ? "border-emerald-400 bg-emerald-400/10 shadow-[0_0_0_1px_rgba(52,211,153,0.35)]"
              : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/[0.08]"
          )}
        >
          <div className="text-3xl">{option.emoji}</div>
          <h3 className="mt-4 text-xl font-semibold text-white">{option.label}</h3>
          <p className="mt-1 text-sm text-stone-300">Approx. ELO {option.elo}</p>
          <p className="mt-4 text-sm leading-6 text-stone-400">
            {option.description}
          </p>
        </motion.button>
      ))}
    </div>
  );
}
