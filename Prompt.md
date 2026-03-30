# ♟️ Chess vs AI — Claude Code Starting Prompt

> Copy and paste this into Claude Code after running `claude` in your project folder.

---

## 📋 THE PROMPT (copy everything below this line)

---

Hey Claude! I want you to build a fully playable Chess vs AI web app from scratch. I have a CLAUDE.md file in this folder — please read it first before doing anything else, as it has ALL the rules, conventions, and decisions for this project.

After reading CLAUDE.md, work through these steps in order:

---

### STEP 1 — Read CLAUDE.md

Read the CLAUDE.md file completely. Confirm you've read it by summarizing:
- The tech stack we're using
- How Stockfish difficulty levels are configured
- The color palette for the wooden board
- The TypeScript types we'll need

---

### STEP 2 — Run Initial Setup

Run all setup commands from CLAUDE.md in order:
1. Create Next.js app with TypeScript, Tailwind, ESLint, App Router
2. Install chess.js, stockfish, framer-motion, use-sound, lucide-react
3. Initialize shadcn/ui with Stone base color
4. Add shadcn components: button, card, badge, dialog, separator, tooltip, select
5. Create all folders and placeholder files
6. Add the required Cross-Origin headers to next.config.js for Stockfish WASM

---

### STEP 3 — Build Foundation Files

**`lib/types.ts`**
All TypeScript types from CLAUDE.md exactly:
PieceColor, PieceType, Difficulty, GameStatus, Square, ChessPiece, MoveRecord, GameState, TimerState, GameStats, DifficultyOption

**`lib/constants.ts`**
```typescript
export const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
export const BOARD_SIZE = 8
export const DEFAULT_TIME_MINUTES = 10
export const AI_MOVE_DELAY_MS = { easy: 800, medium: 500, hard: 300 }
export const STOCKFISH_TIMEOUT_MS = 5000
export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
export const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1']
```

**`lib/chessUtils.ts`**
- `getMaterialAdvantage(capturedPieces)` — calculates point difference
- `formatTime(seconds)` — converts to "MM:SS" format
- `getPieceSymbol(piece)` — returns unicode chess symbol ♙♟♘♞etc
- `squareToIndex(square)` — converts "e4" to {row, col}
- `isLightSquare(row, col)` — returns boolean for square color

**`lib/stockfishUtils.ts`**
- Export DIFFICULTY_SETTINGS object exactly as defined in CLAUDE.md
- `getStockfishCommand(difficulty, fen)` — returns UCI commands array
- `parseStockfishMove(output)` — extracts best move from Stockfish output

**`tailwind.config.ts`**
Add all custom colors from CLAUDE.md: wood (light, dark, border, frame, deep), highlight (selected, move, lastmove, check, capture), ui (bg, panel, border, text, muted)

---

### STEP 4 — Build the Stockfish Hook

**`hooks/useStockfish.ts`**

This is the most critical hook. Build it carefully:
- Initialize Stockfish as a Web Worker using `new Worker('/stockfish.js')`
- Copy stockfish.js to public/ folder during setup
- Expose: `{ getAiMove, isThinking, stopCalculation }`
- `getAiMove(fen, difficulty)` returns a Promise<string> (the move in UCI format e.g. "e2e4")
- Send UCI commands: `uci`, `isready`, `setoption name Skill Level value X`, `position fen X`, `go depth X`
- Parse the `bestmove` response from Stockfish output
- Implement 5 second timeout — reject promise if Stockfish takes too long
- Clean up worker on component unmount

---

### STEP 5 — Build the Chess Game Hook

**`hooks/useChessGame.ts`**

Core game logic using chess.js:
- Initialize with `new Chess()`
- State: full GameState object as defined in types.ts
- Expose these functions:
  - `selectSquare(square)` — handles piece selection and move execution
  - `makeMove(from, to, promotion?)` — validates and applies move via chess.js
  - `undoMove()` — undoes last 2 moves (player + AI)
  - `resetGame(difficulty)` — starts fresh game
  - `resignGame()` — player resigns
  - `getValidMovesForSquare(square)` — returns array of valid destination squares
- After every player move: trigger AI move via useStockfish
- Track: move history, captured pieces, check count, last move highlights
- Detect: checkmate, stalemate, draw (50-move rule, insufficient material, threefold repetition)

**`hooks/useChessTimer.ts`**
- Both players start with DEFAULT_TIME_MINUTES * 60 seconds
- Count down active player's time every second using setInterval
- Pause when: AI is thinking, game is over, promotion modal is open
- `onTimeout(color)` callback when timer hits 0
- Expose: `{ whiteTime, blackTime, resetTimer, pauseTimer, resumeTimer }`

**`hooks/useChessSounds.ts`**
- Use `use-sound` for all sound effects
- Expose: `{ playMove, playCapture, playCheck, playCastle, playGameEnd, playIllegal, isMuted, toggleMute }`
- Load mute preference from localStorage on init
- Wrap all sound plays in try/catch

---

### STEP 6 — Build UI Components

**`components/chess/ChessSquare.tsx`**
- Renders one square of the board
- Props: square name, isLight, isSelected, isValidMove, isLastMove, isCheck, piece
- Apply correct highlight overlay based on props
- Show green dot for valid empty square moves
- Show green ring for valid capture moves
- onClick and onDragOver/onDrop handlers

**`components/chess/ChessPiece.tsx`**
- Renders a chess piece image using Next.js Image
- Props: piece (type + color), square, isSelected
- Draggable — lift effect on drag (scale 1.1, shadow)
- Framer Motion: subtle bounce animation when piece lands
- Use Cburnett SVG pieces from public/pieces/cburnett/

**`components/chess/ChessBoard.tsx`**
- 8x8 CSS Grid
- Render ChessSquare for each of 64 squares
- Handle click-to-move and drag-to-move
- Show coordinate labels (a-h on bottom, 1-8 on left)
- Thick wooden frame border around board
- Wooden gradient background for frame using CSS
- Board flips based on player color (always show player's pieces at bottom)

**`components/chess/PlayerTimer.tsx`**
- Digital clock display for one player
- Shows player name ("You" or "Stockfish"), color indicator
- Large time display (MM:SS) in monospace font
- Turns red and pulses when under 60 seconds
- Shows "OUT OF TIME" when timer hits 0

**`components/chess/MoveHistory.tsx`**
- Scrollable panel showing all moves
- Two columns: White moves | Black moves
- Move number on left: "1.", "2." etc.
- Current move highlighted in green
- Auto-scrolls to bottom on new move
- Uses SAN notation from chess.js

**`components/chess/GameStats.tsx`**
- Material advantage bar (white vs black)
- Captured pieces display (small piece icons)
- Move counter, check count, game time elapsed

**`components/chess/GameControls.tsx`**
- Undo button (disabled if no moves or AI thinking)
- Resign button (opens confirmation dialog)
- New Game button
- Sound mute/unmute toggle
- Difficulty badge showing current level

**`components/chess/PromotionModal.tsx`**
- Opens automatically when pawn reaches last rank
- Shows 4 piece options: Queen, Rook, Bishop, Knight
- Player clicks to choose promotion piece
- Blocks all other interaction until chosen

**`components/chess/DifficultySelector.tsx`**
- Three cards: Easy 🟢, Medium 🟡, Hard 🔴
- Each shows difficulty name, ELO rating, description
- Selected card highlighted with green border
- Used on the home/setup page

**`components/layout/Navbar.tsx`**
- App name "Chess vs AI" with chess piece icon
- Current difficulty badge
- Sound toggle button
- "New Game" button

---

### STEP 7 — Build Pages

**`app/globals.css`**
- Tailwind base, components, utilities
- CSS variables for wood colors
- Dark scrollbar styles
- Wooden texture using CSS gradients for board frame:
```css
.wood-frame {
  background: linear-gradient(135deg, #8b6914 0%, #6b4f12 50%, #4a3009 100%);
  box-shadow: inset 0 0 20px rgba(0,0,0,0.5), 0 10px 40px rgba(0,0,0,0.8);
}
```

**`app/page.tsx`** — Setup/Home Screen
- Game title with large chess piece icon
- Subtitle: "Play chess against an AI opponent"
- DifficultySelector component
- Time control selector: 3 | 5 | 10 | 15 | 30 minutes
- Large "Start Game" button
- Background: dark with subtle chess pattern overlay
- Framer Motion: staggered fade-in for all elements

**`app/game/page.tsx`** — Main Game Page
- Full game layout as shown in CLAUDE.md responsive spec
- Desktop: board in center-left, panels on right
- Mobile: stacked vertically
- Game over overlay when game ends (checkmate/draw/resign/timeout):
  - Winner announcement
  - Game stats summary
  - "Play Again" and "Main Menu" buttons
  - Confetti animation on win (use canvas-confetti: `npm install canvas-confetti @types/canvas-confetti`)

**`app/layout.tsx`**
- Dark background (#1a1a1a)
- Import Geist Mono for timer/piece displays
- Metadata: title "Chess vs AI", description

---

### STEP 8 — Final Checks

1. Run `npx tsc --noEmit` — fix ALL TypeScript errors
2. Test: can you make a legal move? Does AI respond?
3. Test: does check get highlighted in red?
4. Test: does checkmate end the game?
5. Test: does undo work correctly?
6. Test: does pawn promotion modal appear?
7. Test: do timers count down correctly?
8. Test: does the board look correct on mobile?
9. Make sure no `any` types anywhere
10. Verify Stockfish worker loads without CORS errors

---

### WHAT SUCCESS LOOKS LIKE

When done, I should be able to:
1. Open http://localhost:3000 and see a beautiful setup screen
2. Choose difficulty (Easy/Medium/Hard) and time control
3. Click "Start Game" and see a gorgeous wooden chess board
4. Click a white piece and see valid moves highlighted in green
5. Make a move and hear a sound effect
6. See the AI "thinking..." and then make its move automatically
7. See moves appear in the move history panel
8. Click undo and have both my move and AI's move reversed
9. Get checkmated and see a game over screen
10. Click "Play Again" and start a new game

Please read AGENTS.md first, then we'll start building.

Please start with STEP 1 and work through each step in order.
Ask me before doing anything destructive. Show me what you're building as you go!