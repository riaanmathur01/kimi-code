"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

import { ChessBoard } from "@/components/chess/ChessBoard";
import { GameControls } from "@/components/chess/GameControls";
import { GameStats } from "@/components/chess/GameStats";
import { MoveHistory } from "@/components/chess/MoveHistory";
import { PlayerTimer } from "@/components/chess/PlayerTimer";
import { PromotionModal } from "@/components/chess/PromotionModal";
import { Navbar } from "@/components/layout/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEFAULT_TIME_MINUTES } from "@/lib/constants";
import type { Difficulty } from "@/lib/types";
import { useChessGame } from "@/hooks/useChessGame";
import { useChessSounds } from "@/hooks/useChessSounds";
import { useChessTimer } from "@/hooks/useChessTimer";

const VALID_DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

function getCheckSquare(fen: string) {
  const [placement] = fen.split(" ");
  const rows = placement.split("/");
  let whiteKing = "";
  let blackKing = "";

  rows.forEach((row, rowIndex) => {
    let file = 0;
    row.split("").forEach((char) => {
      if (/\d/.test(char)) {
        file += Number(char);
        return;
      }

      const square = `${String.fromCharCode(97 + file)}${8 - rowIndex}`;
      if (char === "K") {
        whiteKing = square;
      }
      if (char === "k") {
        blackKing = square;
      }
      file += 1;
    });
  });

  return { whiteKing, blackKing };
}

interface GameClientProps {
  difficultyParam?: Difficulty;
  minutesParam?: string;
}

export function GameClient({ difficultyParam, minutesParam }: GameClientProps) {
  const router = useRouter();
  const difficulty: Difficulty = VALID_DIFFICULTIES.includes(difficultyParam as Difficulty)
    ? (difficultyParam as Difficulty)
    : "medium";
  const minutes = Number(minutesParam ?? DEFAULT_TIME_MINUTES);

  const [elapsedTime, setElapsedTime] = useState(0);
  const {
    isMuted,
    toggleMute,
    playCapture,
    playCastle,
    playCheck,
    playGameEnd,
    playIllegal,
    playMove,
  } = useChessSounds();

  const {
    board,
    gameState,
    promotion,
    selectSquare,
    makeMove,
    undoMove,
    resignGame,
    resetGame,
    timeoutGame,
    submitPromotion,
  } = useChessGame({
    difficulty,
    onMoveEvent: (event) => {
      if (event === "capture") playCapture();
      if (event === "castle") playCastle();
      if (event === "check") playCheck();
      if (event === "game-end") playGameEnd();
      if (event === "illegal") playIllegal();
      if (event === "move") playMove();
    },
  });

  const timerPaused =
    gameState.isAiThinking ||
    gameState.status === "draw" ||
    gameState.status === "checkmate" ||
    gameState.status === "resigned" ||
    Boolean(promotion);

  const initialSeconds = Math.max(1, minutes) * 60;
  const { whiteTime, blackTime, resetTimer } = useChessTimer({
    initialSeconds,
    activeColor: gameState.currentTurn,
    isPaused: timerPaused,
    onTimeout: timeoutGame,
  });

  useEffect(() => {
    resetTimer(initialSeconds);
    setElapsedTime(0);
  }, [initialSeconds, resetTimer]);

  useEffect(() => {
    if (timerPaused) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setElapsedTime((time) => time + 1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [timerPaused]);

  useEffect(() => {
    if (gameState.winner === "w") {
      confetti({
        particleCount: 160,
        spread: 90,
        origin: { y: 0.35 },
      });
    }
  }, [gameState.winner]);

  const checkSquare = useMemo(() => {
    if (gameState.status !== "check") {
      return null;
    }

    const { whiteKing, blackKing } = getCheckSquare(gameState.fen);
    return gameState.currentTurn === "w" ? whiteKing : blackKing;
  }, [gameState.currentTurn, gameState.fen, gameState.status]);

  const gameOver =
    ["draw", "checkmate", "resigned"].includes(gameState.status) ||
    whiteTime === 0 ||
    blackTime === 0;

  return (
    <div className="min-h-screen bg-ui-bg text-ui-text">
      <Navbar difficulty={difficulty} isMuted={isMuted} onToggleMute={toggleMute} />

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="space-y-4">
            <PlayerTimer
              label="Stockfish"
              color="b"
              time={blackTime}
              isActive={gameState.currentTurn === "b" && !timerPaused}
              capturedPieces={gameState.capturedPieces.b}
            />

            <div className="relative">
              <ChessBoard
                board={board}
                selectedSquare={gameState.selectedSquare}
                validMoves={gameState.validMoves}
                lastMove={gameState.lastMove}
                checkSquare={checkSquare}
                currentTurn={gameState.currentTurn}
                onSquareClick={selectSquare}
                onMovePiece={(from, to) => {
                  void makeMove(from, to);
                }}
              />

              {gameState.isAiThinking ? (
                <div className="absolute inset-x-6 top-6 rounded-full border border-white/10 bg-black/70 px-4 py-2 text-center text-sm uppercase tracking-[0.4em] text-stone-200 backdrop-blur">
                  Stockfish thinking...
                </div>
              ) : null}
            </div>

            <PlayerTimer
              label="You"
              color="w"
              time={whiteTime}
              isActive={gameState.currentTurn === "w" && !timerPaused}
              capturedPieces={gameState.capturedPieces.w}
            />
          </section>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-ui-border bg-ui-panel p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Current Game</h2>
                <Badge className="bg-white/10 text-stone-100">{difficulty}</Badge>
              </div>
              <p className="mt-2 text-sm text-ui-muted">
                {gameState.status === "playing" || gameState.status === "check"
                  ? `${gameState.currentTurn === "w" ? "Your" : "Stockfish"} turn`
                  : `Game status: ${gameState.status}`}
              </p>
            </div>

            <MoveHistory moves={gameState.moveHistory} />
            <GameStats gameState={gameState} elapsedTime={elapsedTime} />
            <GameControls
              difficulty={difficulty}
              isMuted={isMuted}
              canUndo={gameState.moveHistory.length > 0}
              isAiThinking={gameState.isAiThinking}
              onUndo={undoMove}
              onResign={resignGame}
              onToggleMute={toggleMute}
              onNewGame={() => {
                resetGame(difficulty);
                resetTimer(initialSeconds);
                setElapsedTime(0);
                router.refresh();
              }}
            />
          </aside>
        </div>
      </main>

      <PromotionModal
        open={Boolean(promotion)}
        onSelect={(piece) => {
          void submitPromotion(piece);
        }}
      />

      {gameOver ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[2rem] border border-white/10 bg-ui-panel p-8 text-center text-ui-text shadow-board">
            <p className="text-sm uppercase tracking-[0.35em] text-stone-400">
              Game Over
            </p>
            <h2 className="mt-3 text-4xl font-semibold">
              {gameState.winner === "draw"
                ? "Draw"
                : gameState.winner === "w"
                  ? "You Win"
                  : "Stockfish Wins"}
            </h2>
            <p className="mt-3 text-stone-300">
              {gameState.status === "checkmate" && "Checkmate ended the game."}
              {gameState.status === "draw" && "The game finished as a draw."}
              {gameState.status === "resigned" && "The player resigned."}
              {whiteTime === 0 || blackTime === 0 ? " Time ran out." : ""}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button
                className="flex-1 bg-wood-border text-white hover:bg-wood-frame"
                onClick={() => {
                  resetGame(difficulty);
                  resetTimer(initialSeconds);
                  setElapsedTime(0);
                  router.refresh();
                }}
              >
                Play Again
              </Button>
              <Button
                asChild
                variant="outline"
                className="flex-1 border-white/10 bg-white/5 text-white hover:bg-white/10"
              >
                <Link href="/">Main Menu</Link>
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
