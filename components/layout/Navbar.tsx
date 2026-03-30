"use client";

import Link from "next/link";
import { Crown, Home, Volume2, VolumeX } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Difficulty } from "@/lib/types";

interface NavbarProps {
  difficulty?: Difficulty;
  isMuted?: boolean;
  onToggleMute?: () => void;
}

export function Navbar({ difficulty, isMuted, onToggleMute }: NavbarProps) {
  return (
    <header className="border-b border-white/10 bg-black/20 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 text-white">
          <span className="rounded-2xl bg-wood-frame p-2 text-wood-light">
            <Crown className="h-5 w-5" />
          </span>
          <div>
            <p className="text-lg font-semibold">Chess vs AI</p>
            <p className="text-xs uppercase tracking-[0.3em] text-stone-400">
              Wooden Arena
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {difficulty ? (
            <Badge className="hidden bg-white/10 text-stone-100 sm:inline-flex">
              {difficulty}
            </Badge>
          ) : null}
          {onToggleMute ? (
            <Button
              variant="outline"
              className="border-white/10 bg-white/5 text-white hover:bg-white/10"
              onClick={onToggleMute}
            >
              {isMuted ? (
                <VolumeX className="mr-2 h-4 w-4" />
              ) : (
                <Volume2 className="mr-2 h-4 w-4" />
              )}
              Sound
            </Button>
          ) : null}
          <Button
            asChild
            variant="outline"
            className="border-white/10 bg-white/5 text-white hover:bg-white/10"
          >
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Main Menu
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
