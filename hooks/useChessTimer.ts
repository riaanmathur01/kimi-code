"use client";

import { useCallback, useEffect, useState } from "react";

import type { PieceColor } from "@/lib/types";

interface UseChessTimerOptions {
  initialSeconds: number;
  activeColor: PieceColor;
  isPaused: boolean;
  onTimeout: (color: PieceColor) => void;
}

export function useChessTimer({
  initialSeconds,
  activeColor,
  isPaused,
  onTimeout,
}: UseChessTimerOptions) {
  const [whiteTime, setWhiteTime] = useState(initialSeconds);
  const [blackTime, setBlackTime] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(true);

  useEffect(() => {
    setWhiteTime(initialSeconds);
    setBlackTime(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (isPaused || !isRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      if (activeColor === "w") {
        setWhiteTime((time) => {
          if (time <= 1) {
            window.clearInterval(intervalId);
            onTimeout("w");
            return 0;
          }

          return time - 1;
        });
        return;
      }

      setBlackTime((time) => {
        if (time <= 1) {
          window.clearInterval(intervalId);
          onTimeout("b");
          return 0;
        }

        return time - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [activeColor, isPaused, isRunning, onTimeout]);

  const resetTimer = useCallback((seconds: number = initialSeconds) => {
    setWhiteTime(seconds);
    setBlackTime(seconds);
    setIsRunning(true);
  }, [initialSeconds]);

  const pauseTimer = useCallback(() => {
    setIsRunning(false);
  }, []);

  const resumeTimer = useCallback(() => {
    setIsRunning(true);
  }, []);

  return {
    whiteTime,
    blackTime,
    resetTimer,
    pauseTimer,
    resumeTimer,
  };
}
