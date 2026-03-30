"use client";

import type { PieceType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const PROMOTION_OPTIONS: PieceType[] = ["q", "r", "b", "n"];

interface PromotionModalProps {
  open: boolean;
  onSelect: (piece: PieceType) => void;
}

export function PromotionModal({ open, onSelect }: PromotionModalProps) {
  return (
    <Dialog open={open}>
      <DialogContent
        showCloseButton={false}
        className="border border-ui-border bg-ui-panel text-ui-text"
      >
        <DialogHeader>
          <DialogTitle>Choose Promotion</DialogTitle>
          <DialogDescription className="text-ui-muted">
            Your pawn reached the final rank. Pick the piece to continue.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3">
          {PROMOTION_OPTIONS.map((piece) => (
            <Button
              key={piece}
              type="button"
              variant="outline"
              className="border-ui-border bg-black/10 text-ui-text hover:bg-white/5"
              onClick={() => onSelect(piece)}
            >
              {piece.toUpperCase()}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
