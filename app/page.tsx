"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Crown } from "lucide-react";

import { DifficultySelector } from "@/components/chess/DifficultySelector";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEFAULT_TIME_MINUTES, TIME_CONTROL_OPTIONS } from "@/lib/constants";
import type { Difficulty } from "@/lib/types";

export default function HomePage() {
  const router = useRouter();
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [minutes, setMinutes] = useState(String(DEFAULT_TIME_MINUTES));

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#3a2a12,transparent_35%),linear-gradient(180deg,#0f0f0f_0%,#181818_100%)] text-white">
      <Navbar />

      <main className="mx-auto flex min-h-[calc(100vh-81px)] w-full max-w-6xl items-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid w-full gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-300">
              Classic wooden board. Browser-native AI.
            </div>
            <div className="space-y-4">
              <div className="inline-flex rounded-3xl bg-wood-frame p-4 text-wood-light shadow-board">
                <Crown className="h-12 w-12" />
              </div>
              <h1 className="max-w-3xl font-mono text-5xl font-semibold tracking-tight sm:text-6xl">
                Chess vs AI
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-stone-300">
                Play chess against an AI opponent with a richly framed wooden board,
                responsive layout, move history, timers, and game stats.
              </p>
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-[2rem] border border-white/10 bg-black/25 p-6 backdrop-blur"
          >
            <h2 className="text-2xl font-semibold">Set Up Your Match</h2>
            <p className="mt-2 text-sm text-stone-400">
              Choose a difficulty and time control, then jump straight into the game.
            </p>

            <div className="mt-6">
              <DifficultySelector value={difficulty} onChange={setDifficulty} />
            </div>

            <div className="mt-8">
              <label className="mb-3 block text-sm font-medium text-stone-300">
                Time Control
              </label>
              <Select value={minutes} onValueChange={setMinutes}>
                <SelectTrigger className="h-12 w-full border-white/10 bg-white/5 text-white">
                  <SelectValue placeholder="Choose time control" />
                </SelectTrigger>
                <SelectContent>
                  {TIME_CONTROL_OPTIONS.map((option) => (
                    <SelectItem key={option} value={String(option)}>
                      {option} minutes
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              className="mt-8 h-12 w-full bg-wood-border text-white hover:bg-wood-frame"
              onClick={() => router.push(`/game?difficulty=${difficulty}&minutes=${minutes}`)}
            >
              Start Game
            </Button>
          </motion.section>
        </div>
      </main>
    </div>
  );
}
