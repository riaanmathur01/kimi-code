"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import type { ChessPiece as ChessPieceType, Square } from "@/lib/types";

interface ChessPieceProps {
  piece: ChessPieceType;
  square: Square;
  isSelected: boolean;
  size?: number;
  draggable?: boolean;
  onDragStart?: (square: Square) => void;
}

export function ChessPiece({
  piece,
  square,
  isSelected,
  size = 64,
  draggable = true,
  onDragStart,
}: ChessPieceProps) {
  const pieceSrc = `/pieces/cburnett/${piece.color}${piece.type.toUpperCase()}.svg`;

  return (
    <motion.div
      layout
      animate={{ scale: isSelected ? 1.06 : 1, y: isSelected ? -2 : 0 }}
      whileDrag={{ scale: 1.1, zIndex: 30 }}
      transition={{ type: "spring", stiffness: 340, damping: 24 }}
      className="relative h-[80%] w-[80%] cursor-grab active:cursor-grabbing"
      draggable={draggable}
      onDragStart={() => onDragStart?.(square)}
    >
      <Image
        src={pieceSrc}
        alt={`${piece.color === "w" ? "White" : "Black"} ${piece.type}`}
        fill
        sizes={`${size}px`}
        priority
      />
    </motion.div>
  );
}
