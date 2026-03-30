"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Move, type Square as ChessJsSquare } from "chess.js";

import { AI_MOVE_DELAY_MS, FILES, RANKS } from "@/lib/constants";
import { sleep } from "@/lib/chessUtils";
import { DIFFICULTY_SETTINGS } from "@/lib/stockfishUtils";
import type {
  BoardSquareState,
  ChessPiece,
  Difficulty,
  GameState,
  MoveRecord,
  PieceColor,
  PieceType,
  PromotionState,
  Square,
} from "@/lib/types";
import { useStockfish } from "@/hooks/useStockfish";

interface UseChessGameOptions {
  difficulty: Difficulty;
  onMoveEvent?: (event: "move" | "capture" | "castle" | "check" | "game-end" | "illegal") => void;
}

function createInitialState(difficulty: Difficulty): GameState {
  return {
    fen: new Chess().fen(),
    status: "playing",
    currentTurn: "w",
    moveHistory: [],
    capturedPieces: { w: [], b: [] },
    selectedSquare: null,
    validMoves: [],
    lastMove: null,
    isAiThinking: false,
    checkCount: { w: 0, b: 0 },
    difficulty,
    winner: null,
  };
}

function isPromotionMove(piece: ChessPiece | null, to: Square) {
  if (!piece || piece.type !== "p") {
    return false;
  }

  return (piece.color === "w" && to.endsWith("8")) || (piece.color === "b" && to.endsWith("1"));
}

function toChessPiece(piece: Move["piece"] | Move["captured"], color: PieceColor): ChessPiece {
  return {
    type: piece as PieceType,
    color,
  };
}

function deriveState(chess: Chess, difficulty: Difficulty, isAiThinking: boolean, selectedSquare: Square | null, validMoves: Square[], forcedStatus?: GameState["status"], forcedWinner?: GameState["winner"]) {
  const history = chess.history({ verbose: true });

  const moveHistory: MoveRecord[] = history.map((move, index) => ({
    id: index + 1,
    san: move.san,
    from: move.from,
    to: move.to,
    piece: toChessPiece(move.piece, move.color),
    captured: move.captured ? toChessPiece(move.captured, move.color === "w" ? "b" : "w") : undefined,
    isCheck: move.san.includes("+") || move.san.includes("#"),
    isCheckmate: move.san.includes("#"),
    timestamp: index + 1,
    playerColor: move.color,
  }));

  const capturedPieces = moveHistory.reduce<{ w: ChessPiece[]; b: ChessPiece[] }>(
    (captures, move) => {
      if (move.captured) {
        captures[move.playerColor].push(move.captured);
      }
      return captures;
    },
    { w: [], b: [] }
  );

  const checkCount = moveHistory.reduce<{ w: number; b: number }>(
    (checks, move) => {
      if (move.isCheck) {
        checks[move.playerColor] += 1;
      }
      return checks;
    },
    { w: 0, b: 0 }
  );

  const lastMove = moveHistory.at(-1)
    ? { from: moveHistory.at(-1)!.from, to: moveHistory.at(-1)!.to }
    : null;

  const status = forcedStatus
    ? forcedStatus
    : chess.isCheckmate()
      ? "checkmate"
      : chess.isDraw()
        ? "draw"
        : chess.inCheck()
          ? "check"
          : "playing";

  const winner = forcedWinner ?? (status === "checkmate" ? (chess.turn() === "w" ? "b" : "w") : status === "draw" ? "draw" : null);

  return {
    fen: chess.fen(),
    status,
    currentTurn: chess.turn(),
    moveHistory,
    capturedPieces,
    selectedSquare,
    validMoves,
    lastMove,
    isAiThinking,
    checkCount,
    difficulty,
    winner,
  } satisfies GameState;
}

function getBoardState(chess: Chess): BoardSquareState[] {
  const board = chess.board();
  const squares: BoardSquareState[] = [];

  board.forEach((row, rowIndex) => {
    row.forEach((piece, colIndex) => {
      squares.push({
        square: `${FILES[colIndex]}${RANKS[rowIndex]}`,
        row: rowIndex,
        col: colIndex,
        piece: piece ? { color: piece.color, type: piece.type } : null,
      });
    });
  });

  return squares;
}

export function useChessGame({ difficulty, onMoveEvent }: UseChessGameOptions) {
  const chessRef = useRef(new Chess());
  const { getAiMove, isThinking, stopCalculation } = useStockfish();
  const [gameState, setGameState] = useState<GameState>(() => createInitialState(difficulty));
  const [promotion, setPromotion] = useState<PromotionState | null>(null);

  const syncState = useCallback((options?: {
    isAiThinking?: boolean;
    selectedSquare?: Square | null;
    validMoves?: Square[];
    status?: GameState["status"];
    winner?: GameState["winner"];
  }) => {
    setGameState(
      deriveState(
        chessRef.current,
        difficulty,
        options?.isAiThinking ?? isThinking,
        options?.selectedSquare ?? null,
        options?.validMoves ?? [],
        options?.status,
        options?.winner
      )
    );
  }, [difficulty, isThinking]);

  useEffect(() => {
    syncState({ isAiThinking: false });
  }, [difficulty, syncState]);

  const finalizeMoveEffects = useCallback((move: Move) => {
    if (move.flags.includes("c") || move.flags.includes("e")) {
      onMoveEvent?.("capture");
    } else if (move.flags.includes("k") || move.flags.includes("q")) {
      onMoveEvent?.("castle");
    } else {
      onMoveEvent?.("move");
    }

    if (move.san.includes("+") || move.san.includes("#")) {
      onMoveEvent?.("check");
    }

    if (move.san.includes("#") || chessRef.current.isDraw()) {
      onMoveEvent?.("game-end");
    }
  }, [onMoveEvent]);

  const getValidMovesForSquare = useCallback((square: Square) => {
    try {
      return chessRef.current
        .moves({ square: square as ChessJsSquare, verbose: true })
        .map((move) => move.to);
    } catch {
      return [];
    }
  }, []);

  const handleAiTurn = useCallback(async () => {
    if (chessRef.current.turn() !== "b" || chessRef.current.isGameOver()) {
      syncState({ isAiThinking: false });
      return;
    }

    syncState({ isAiThinking: true });

    try {
      const aiMove = await getAiMove(chessRef.current.fen(), difficulty);
      const delay = AI_MOVE_DELAY_MS[difficulty] + Math.floor(Math.random() * 500);
      await sleep(delay);

      const move = chessRef.current.move({
        from: aiMove.slice(0, 2),
        to: aiMove.slice(2, 4),
        promotion: (aiMove[4] as PieceType | undefined) ?? "q",
      });

      if (!move) {
        throw new Error("AI returned an illegal move.");
      }

      finalizeMoveEffects(move);
      syncState({ isAiThinking: false });
    } catch (error) {
      console.error(error);
      syncState({ isAiThinking: false });
    }
  }, [difficulty, finalizeMoveEffects, getAiMove, syncState]);

  const makeMove = useCallback(async (from: Square, to: Square, promotionPiece?: PieceType) => {
    if (gameState.isAiThinking || gameState.currentTurn !== "w" || gameState.status === "checkmate" || gameState.status === "draw" || gameState.status === "resigned") {
      return false;
    }

    const piece = chessRef.current.get(from as ChessJsSquare);
    if (isPromotionMove(piece ? { color: piece.color, type: piece.type } : null, to) && !promotionPiece) {
      setPromotion({
        from,
        to,
        color: piece?.color ?? "w",
      });
      return false;
    }

    try {
      const move = chessRef.current.move({
        from,
        to,
        promotion: promotionPiece,
      });

      if (!move) {
        onMoveEvent?.("illegal");
        return false;
      }

      setPromotion(null);
      finalizeMoveEffects(move);
      syncState();

      if (!chessRef.current.isGameOver() && chessRef.current.turn() === "b") {
        void handleAiTurn();
      }

      return true;
    } catch {
      onMoveEvent?.("illegal");
      return false;
    }
  }, [finalizeMoveEffects, gameState.currentTurn, gameState.isAiThinking, gameState.status, handleAiTurn, onMoveEvent, syncState]);

  const selectSquare = useCallback((square: Square) => {
    if (gameState.isAiThinking || gameState.currentTurn !== "w" || gameState.status === "checkmate" || gameState.status === "draw" || gameState.status === "resigned") {
      return;
    }

    const selectedSquare = gameState.selectedSquare;
    const piece = chessRef.current.get(square as ChessJsSquare);

    if (selectedSquare && selectedSquare !== square) {
      const validMoves = getValidMovesForSquare(selectedSquare);
      if (validMoves.includes(square as ChessJsSquare)) {
        void makeMove(selectedSquare, square);
        return;
      }
    }

    if (!piece || piece.color !== "w") {
      syncState();
      return;
    }

    const validMoves = getValidMovesForSquare(square);
    syncState({ selectedSquare: square, validMoves });
  }, [gameState.currentTurn, gameState.isAiThinking, gameState.selectedSquare, gameState.status, getValidMovesForSquare, makeMove, syncState]);

  const undoMove = useCallback(() => {
    stopCalculation();
    setPromotion(null);

    if (chessRef.current.history().length === 0) {
      return;
    }

    chessRef.current.undo();
    if (chessRef.current.turn() === "b" && chessRef.current.history().length > 0) {
      chessRef.current.undo();
    }

    syncState({ isAiThinking: false });
  }, [stopCalculation, syncState]);

  const resetGame = useCallback((nextDifficulty: Difficulty) => {
    stopCalculation();
    chessRef.current = new Chess();
    setPromotion(null);
    setGameState(createInitialState(nextDifficulty));
  }, [stopCalculation]);

  const resignGame = useCallback(() => {
    stopCalculation();
    syncState({
      isAiThinking: false,
      status: "resigned",
      winner: "b",
    });
    onMoveEvent?.("game-end");
  }, [onMoveEvent, stopCalculation, syncState]);

  const timeoutGame = useCallback((color: PieceColor) => {
    stopCalculation();
    syncState({
      isAiThinking: false,
      status: "checkmate",
      winner: color === "w" ? "b" : "w",
    });
    onMoveEvent?.("game-end");
  }, [onMoveEvent, stopCalculation, syncState]);

  const board = useMemo(() => getBoardState(chessRef.current), [gameState.fen]);

  return {
    board,
    gameState,
    promotion,
    isThinking: gameState.isAiThinking,
    difficultyDetails: DIFFICULTY_SETTINGS[difficulty],
    selectSquare,
    makeMove,
    undoMove,
    resetGame,
    resignGame,
    timeoutGame,
    getValidMovesForSquare,
    submitPromotion: (piece: PieceType) =>
      promotion ? makeMove(promotion.from, promotion.to, piece) : Promise.resolve(false),
    cancelPromotion: () => setPromotion(null),
  };
}
