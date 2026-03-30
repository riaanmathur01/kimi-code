"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import useSound from "use-sound";

const STORAGE_KEY = "chess-vs-ai-muted";

export function useChessSounds() {
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    setIsMuted(stored === "true");
  }, []);

  const soundOptions = useMemo(() => ({ soundEnabled: !isMuted, volume: 0.5 }), [isMuted]);

  const [playMoveSound] = useSound("/sounds/move.mp3", soundOptions);
  const [playCaptureSound] = useSound("/sounds/capture.mp3", soundOptions);
  const [playCheckSound] = useSound("/sounds/check.mp3", soundOptions);
  const [playCastleSound] = useSound("/sounds/castle.mp3", soundOptions);
  const [playGameEndSound] = useSound("/sounds/game-end.mp3", soundOptions);
  const [playIllegalSound] = useSound("/sounds/illegal.mp3", soundOptions);

  const safePlay = useCallback((play: () => void) => {
    try {
      play();
    } catch (error) {
      console.warn("Sound playback was blocked.", error);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((current) => {
      const next = !current;
      window.localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  }, []);

  return {
    playMove: () => safePlay(playMoveSound),
    playCapture: () => safePlay(playCaptureSound),
    playCheck: () => safePlay(playCheckSound),
    playCastle: () => safePlay(playCastleSound),
    playGameEnd: () => safePlay(playGameEndSound),
    playIllegal: () => safePlay(playIllegalSound),
    isMuted,
    toggleMute,
  };
}
