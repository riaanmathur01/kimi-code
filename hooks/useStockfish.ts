"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getStockfishCommand, parseStockfishMove, STOCKFISH_TIMEOUT_MS } from "@/lib/stockfishUtils";
import type { Difficulty } from "@/lib/types";

interface PendingRequest {
  id: number;
  resolve: (move: string) => void;
  reject: (error: Error) => void;
  timeoutId: number;
}

const STOCKFISH_WASM_PATH = "/stockfish-17.1-single-a496a04.wasm";
const READY_SIGNAL = "readyok";
const UCI_SIGNAL = "uciok";

export function useStockfish() {
  const workerRef = useRef<Worker | null>(null);
  const pendingRef = useRef<PendingRequest | null>(null);
  const requestIdRef = useRef(0);
  const isReadyRef = useRef(false);
  const readyPromiseRef = useRef<Promise<void> | null>(null);
  const [isThinking, setIsThinking] = useState(false);

  useEffect(() => {
    let resolveReady: (() => void) | null = null;
    let rejectReady: ((error: Error) => void) | null = null;
    readyPromiseRef.current = new Promise<void>((resolve, reject) => {
      resolveReady = resolve;
      rejectReady = reject;
    });

    const worker = new Worker(`/stockfish.js#${encodeURIComponent(STOCKFISH_WASM_PATH)},worker`);
    workerRef.current = worker;
    isReadyRef.current = false;

    worker.onmessage = (event: MessageEvent<string>) => {
      const output = String(event.data);
      if (output.includes(UCI_SIGNAL)) {
        worker.postMessage("isready");
        return;
      }

      if (output.includes(READY_SIGNAL)) {
        isReadyRef.current = true;
        resolveReady?.();
        resolveReady = null;
        rejectReady = null;
        return;
      }

      const move = parseStockfishMove(output);

      if (!move || !pendingRef.current) {
        return;
      }

      window.clearTimeout(pendingRef.current.timeoutId);
      pendingRef.current.resolve(move);
      pendingRef.current = null;
      setIsThinking(false);
    };

    worker.onerror = (event) => {
      console.error("Stockfish worker error:", event);
      rejectReady?.(new Error("Stockfish worker crashed during startup."));
      resolveReady = null;
      rejectReady = null;

      if (!pendingRef.current) {
        return;
      }

      window.clearTimeout(pendingRef.current.timeoutId);
      pendingRef.current.reject(new Error("Stockfish worker crashed."));
      pendingRef.current = null;
      setIsThinking(false);
    };

    worker.postMessage("uci");

    return () => {
      if (pendingRef.current) {
        window.clearTimeout(pendingRef.current.timeoutId);
        pendingRef.current.reject(new Error("Stockfish calculation aborted."));
      }

      rejectReady?.(new Error("Stockfish worker was terminated."));
      pendingRef.current = null;
      readyPromiseRef.current = null;
      isReadyRef.current = false;
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  const stopCalculation = useCallback(() => {
    if (!pendingRef.current || !workerRef.current) {
      return;
    }

    workerRef.current.postMessage("stop");
    window.clearTimeout(pendingRef.current.timeoutId);
    pendingRef.current.reject(new Error("Stockfish calculation stopped."));
    pendingRef.current = null;
    setIsThinking(false);
  }, []);

  const getAiMove = useCallback(async (fen: string, difficulty: Difficulty) => {
    if (!workerRef.current || !readyPromiseRef.current) {
      throw new Error("Stockfish worker is not available.");
    }

    if (!isReadyRef.current) {
      await readyPromiseRef.current;
    }

    stopCalculation();
    setIsThinking(true);

    return new Promise<string>((resolve, reject) => {
      const id = ++requestIdRef.current;
      const timeoutId = window.setTimeout(() => {
        if (pendingRef.current?.id !== id) {
          return;
        }

        workerRef.current?.postMessage("stop");
        pendingRef.current.reject(new Error("Stockfish timed out."));
        pendingRef.current = null;
        setIsThinking(false);
      }, STOCKFISH_TIMEOUT_MS);

      pendingRef.current = { id, resolve, reject, timeoutId };

      for (const command of getStockfishCommand(difficulty, fen)) {
        workerRef.current?.postMessage(command);
      }
    });
  }, [stopCalculation]);

  return {
    getAiMove,
    isThinking,
    stopCalculation,
  };
}
