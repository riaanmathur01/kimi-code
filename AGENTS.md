# ♟️ Chess vs AI — CLAUDE.md
> This file is automatically read by Kimi Code at the start of every session.
> It contains ALL the rules, conventions, architecture decisions, and context
> needed to build and maintain this project. Follow everything here precisely.

---

## 🧠 Project Overview

**Name:** Chess vs AI
**Type:** Full-stack web application
**Purpose:** A beautiful, fully playable chess game where users can play against
an AI opponent with multiple difficulty levels. Features a classic wooden board
aesthetic, move history, undo functionality, a timer, and game stats.

**Target Audience:** Chess players of all skill levels who want a clean,
beautiful chess experience in the browser.

**Core User Goals:**
- Play chess against an AI with 3 difficulty levels (Easy, Medium, Hard)
- See a beautiful classic wooden chessboard
- Track moves in a move history panel
- Undo moves when they make a mistake
- Play with a timer (per player clock)
- View game stats (captures, check count, time taken)
- Have a great experience on both desktop and mobile

---

## 🛠️ Tech Stack (STRICT — Do NOT deviate)

| Layer            | Technology                          |
|------------------|-------------------------------------|
| Framework        | **Next.js 14+ (App Router)**        |
| Language         | **TypeScript** (strict mode ON)     |
| Styling          | **Tailwind CSS v3**                 |
| UI Components    | **shadcn/ui** (built on Radix UI)   |
| Icons            | **lucide-react**                    |
| Chess Logic      | **chess.js** (game rules, validation, check/checkmate) |
| AI Engine        | **Stockfish via stockfish.js** (WASM version for browser) |
| Animations       | **Framer Motion**                   |
| Sound Effects    | **use-sound** npm package           |
| State Management | **React useState + useReducer**     |

**Do NOT use:**
- No Python backend
- No external chess APIs (all logic runs in the browser)
- No Redux
- No class components (always functional + hooks)
- No `any` TypeScript type
- No inline styles (Tailwind only)

**Key packages to install:**
```bash
npm install chess.js stockfish framer-motion use-sound lucide-react
npm install --save-dev @types/stockfish
npx shadcn@latest add button card badge dialog separator tooltip
```

---

## 📁 Project Structure

```
chess-vs-ai/
├── app/
│   ├── layout.tsx                # Root layout, fonts, metadata
│   ├── page.tsx                  # Home page → game setup screen
│   ├── globals.css               # Tailwind base + wooden theme CSS vars
│   └── game/
│       └── page.tsx              # Main game page
│
├── components/
│   ├── ui/                       # shadcn/ui components (DO NOT edit)
│   ├── chess/
│   │   ├── ChessBoard.tsx        # The main board rendering component
│   │   ├── ChessSquare.tsx       # Individual square component
│   │   ├── ChessPiece.tsx        # Piece rendering with drag support
│   │   ├── MoveHistory.tsx       # Scrollable move history panel
│   │   ├── GameStats.tsx         # Captures, checks, material advantage
│   │   ├── PlayerTimer.tsx       # Chess clock for each player
│   │   ├── DifficultySelector.tsx # Easy/Medium/Hard picker
│   │   ├── GameControls.tsx      # Undo, New Game, Resign buttons
│   │   └── PromotionModal.tsx    # Pawn promotion piece picker
│   └── layout/
│       └── Navbar.tsx            # Top bar with game title
│
├── hooks/
│   ├── useChessGame.ts           # Core game state and chess.js integration
│   ├── useStockfish.ts           # Stockfish AI engine hook
│   ├── useChessTimer.ts          # Chess clock logic
│   └── useChessSounds.ts         # Sound effects hook
│
├── lib/
│   ├── types.ts                  # All TypeScript types
│   ├── constants.ts              # Board constants, piece values, etc.
│   ├── stockfishUtils.ts         # Stockfish depth/skill level mapping
│   └── chessUtils.ts             # Helper functions (notation, formatting)
│
├── public/
│   ├── sounds/
│   │   ├── move.mp3              # Piece move sound
│   │   ├── capture.mp3           # Piece capture sound
│   │   ├── check.mp3             # Check sound
│   │   └── game-end.mp3          # Checkmate/draw sound
│   └── pieces/                   # Chess piece SVG images (use lichess pieces)
│       (download from: https://github.com/lichess-org/lila/tree/master/public/piece/cburnett)
│
├── AGENTS.md                     ← YOU ARE HERE
├── .env.local
└── tailwind.config.ts
```

---

## 🎨 Design System — Classic Wooden Board

### Color Palette

```typescript
// tailwind.config.ts
colors: {
  wood: {
    light:  '#f0d9b5',   // Light squares (classic chess.com light)
    dark:   '#b58863',   // Dark squares (classic chess.com dark)
    border: '#8b6914',   // Board border
    frame:  '#6b4f12',   // Outer wooden frame
    deep:   '#4a3009',   // Deepest wood tone
  },
  highlight: {
    selected:  'rgba(20, 85, 30, 0.5)',   // Green — selected piece
    move:      'rgba(20, 85, 30, 0.3)',   // Green dot — valid move
    lastmove:  'rgba(155, 199, 0, 0.41)', // Yellow — last move highlight
    check:     'rgba(255, 0, 0, 0.5)',    // Red — king in check
    capture:   'rgba(20, 85, 30, 0.3)',   // Green circle — capturable piece
  },
  ui: {
    bg:      '#1a1a1a',   // App background
    panel:   '#242424',   // Side panels
    border:  '#333333',   // Panel borders
    text:    '#e8e8e8',   // Primary text
    muted:   '#888888',   // Secondary text
  }
}
```

### Board Visual Rules

1. **Board frame** — thick wooden border (`wood-frame` color), with coordinate labels (a-h, 1-8)
2. **Squares** — alternate `wood-light` and `wood-dark`, no border-radius
3. **Selected piece** — green semi-transparent overlay on the square
4. **Valid moves** — small green dot in center of empty squares, green ring on capturable pieces
5. **Last move** — yellow highlight on both from and to squares
6. **King in check** — red glow/highlight on king's square
7. **Piece size** — pieces should fill ~80% of the square size
8. **Board coordinates** — show file letters (a-h) on bottom, rank numbers (1-8) on left side

### UI Panel Rules

- Dark theme for all panels around the board (`ui-bg` background)
- Board should be the visual centerpiece — large and prominent
- Move history panel on the right (desktop) or below (mobile)
- Player info (name, timer, captured pieces) above and below the board
- All panels use `rounded-2xl` and subtle borders

---

## ♟️ Chess Pieces

Use the **Cburnett** piece set from Lichess (open source, beautiful, classic).

Download SVGs from:
`https://github.com/lichess-org/lila/tree/master/public/piece/cburnett`

Files needed:
```
wK.svg, wQ.svg, wR.svg, wB.svg, wN.svg, wP.svg  (white pieces)
bK.svg, bQ.svg, bR.svg, bB.svg, bN.svg, bP.svg  (black pieces)
```

Place in `public/pieces/cburnett/`

Piece rendering rules:
- Use Next.js `<Image>` component for pieces
- Pieces animate smoothly when moved (framer-motion)
- Captured pieces shown as small icons above/below the board
- Dragging a piece should lift it slightly (scale: 1.1, z-index high)

---

## 🤖 AI Difficulty Levels (Stockfish)

Use **stockfish.js** (WebAssembly version) which runs entirely in the browser.

Map difficulty to Stockfish skill level and search depth:

```typescript
// lib/stockfishUtils.ts
export const DIFFICULTY_SETTINGS = {
  easy: {
    label: 'Easy',
    skillLevel: 1,      // Stockfish UCI_LimitStrength + UCI_Elo
    depth: 3,           // Search depth (moves ahead)
    moveTime: 500,      // ms to think
    elo: 800,
    description: 'Perfect for beginners',
    emoji: '🟢'
  },
  medium: {
    label: 'Medium',
    skillLevel: 10,
    depth: 8,
    moveTime: 1000,
    elo: 1500,
    description: 'A decent challenge',
    emoji: '🟡'
  },
  hard: {
    label: 'Hard',
    skillLevel: 20,     // Maximum skill
    depth: 15,
    moveTime: 2000,
    elo: 2200,
    description: 'Only for experts',
    emoji: '🔴'
  }
}
```

Stockfish integration rules:
- Run Stockfish in a Web Worker to avoid blocking the UI
- Always validate AI moves through chess.js before applying
- Show a "thinking..." indicator with animated dots when AI is calculating
- AI plays as Black by default (player is White)
- Add a small random delay (300-800ms) even on Easy so it feels natural

---

## 📋 TypeScript Types

```typescript
// lib/types.ts

export type PieceColor = 'w' | 'b'
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type GameStatus = 'setup' | 'playing' | 'check' | 'checkmate' | 'draw' | 'resigned'
export type Square = string // e.g. 'e4', 'a1'

export interface ChessPiece {
  type: PieceType
  color: PieceColor
}

export interface MoveRecord {
  id: number
  san: string           // Standard Algebraic Notation e.g. "Nf3"
  from: Square
  to: Square
  piece: ChessPiece
  captured?: ChessPiece
  isCheck: boolean
  isCheckmate: boolean
  timestamp: number
  playerColor: PieceColor
}

export interface GameState {
  fen: string                    // Current board position
  status: GameStatus
  currentTurn: PieceColor
  moveHistory: MoveRecord[]
  capturedPieces: {
    w: ChessPiece[]              // Pieces captured by white
    b: ChessPiece[]              // Pieces captured by black
  }
  selectedSquare: Square | null
  validMoves: Square[]
  lastMove: { from: Square; to: Square } | null
  isAiThinking: boolean
  checkCount: { w: number; b: number }
  difficulty: Difficulty
  winner: PieceColor | 'draw' | null
}

export interface TimerState {
  white: number                  // Remaining seconds
  black: number
  isRunning: boolean
  activeColor: PieceColor
}

export interface GameStats {
  materialAdvantage: number      // Positive = white winning
  capturedByWhite: ChessPiece[]
  capturedByBlack: ChessPiece[]
  totalMoves: number
  checksGiven: number
  gameDuration: number           // seconds
}

export interface DifficultyOption {
  value: Difficulty
  label: string
  elo: number
  description: string
  emoji: string
}
```

---

## 🎮 Game Features — Detailed Spec

### Chess Board
- 8x8 grid, rendered as CSS Grid
- Squares are perfectly square (use `aspect-square`)
- Board flips when playing as Black (optional toggle)
- Coordinate labels: letters a-h along bottom, numbers 1-8 along left side
- Responsive: fills available space, maintains square aspect ratio

### Move Interaction
1. **Click to move:** click piece → valid moves highlight → click destination
2. **Drag to move:** drag piece to destination square
3. **Invalid move:** piece snaps back with subtle shake animation
4. **Pawn promotion:** modal appears automatically when pawn reaches last rank
5. **En passant + castling:** handled automatically by chess.js

### Move History Panel
- Shows moves in pairs (White / Black columns)
- Uses Standard Algebraic Notation (SAN): "e4", "Nf3", "O-O" (castling)
- Current move highlighted
- Auto-scrolls to latest move
- Click any move to jump to that position (with undo up to that point)
- Shows move number on left: "1.", "2.", etc.

### Undo Button
- Undoes the last 2 moves (player + AI) so it's always the player's turn
- Disabled if no moves have been made
- Shows confirmation if game is almost over
- Updates move history panel instantly

### Chess Timer
- Both players start with 10 minutes (configurable: 3, 5, 10, 15, 30 min)
- Timer counts down when it's that player's turn
- When a player runs out of time → they lose
- Timer pauses when AI is thinking
- Visual: large digital-clock style display
- Turns red when under 1 minute remaining

### Game Stats Panel
- **Material advantage:** show +3 for white if white has 3 points more material
  - Piece values: Pawn=1, Knight=3, Bishop=3, Rook=5, Queen=9
- **Captured pieces:** show captured piece icons grouped by type
- **Move count:** total half-moves (plies) played
- **Check count:** how many times each player gave check
- **Game time:** elapsed time since game started

### Game End States
- **Checkmate:** winner banner with celebration animation (confetti)
- **Stalemate / Draw:** draw banner explaining why (stalemate, insufficient material, 50-move rule, threefold repetition)
- **Resignation:** player can click "Resign" button → confirmation dialog
- **Timeout:** when timer hits 0 → opponent wins
- All end states show: "Play Again" and "Main Menu" buttons

---

## 🎵 Sound Effects

Use `use-sound` package. Sound files go in `public/sounds/`.

| Event | Sound file | Description |
|-------|-----------|-------------|
| Piece moved | `move.mp3` | Soft wooden tap |
| Piece captured | `capture.mp3` | Slightly harder tap |
| King in check | `check.mp3` | Alert tone |
| Castling | `castle.mp3` | Double tap |
| Game over | `game-end.mp3` | Victory/defeat tone |
| Illegal move | `illegal.mp3` | Subtle error sound |

Sound rules:
- All sounds optional, user can mute via toggle button in navbar
- Default: sounds ON
- Store mute preference in localStorage

---

## 🏗️ Initial Setup Commands

```bash
# 1. Create Next.js project
npx create-next-app@latest chess-vs-ai --typescript --tailwind --eslint --app --src-dir=no --import-alias="@/*"

cd chess-vs-ai

# 2. Install dependencies
npm install chess.js framer-motion use-sound lucide-react
npm install stockfish

# 3. Install shadcn/ui
npx shadcn@latest init
# Choose: Default style, Stone base color, CSS variables YES

# 4. Add shadcn components
npx shadcn@latest add button card badge dialog separator tooltip select

# 5. Create folder structure
mkdir -p components/{ui,chess,layout} hooks lib public/{sounds,pieces/cburnett} app/game

# 6. Create placeholder files
touch lib/types.ts lib/constants.ts lib/chessUtils.ts lib/stockfishUtils.ts
touch hooks/useChessGame.ts hooks/useStockfish.ts hooks/useChessTimer.ts hooks/useChessSounds.ts
touch components/chess/ChessBoard.tsx components/chess/ChessSquare.tsx
touch components/chess/ChessPiece.tsx components/chess/MoveHistory.tsx
touch components/chess/GameStats.tsx components/chess/PlayerTimer.tsx
touch components/chess/DifficultySelector.tsx components/chess/GameControls.tsx
touch components/chess/PromotionModal.tsx components/layout/Navbar.tsx
```

---

## ✅ Code Quality Rules

- Every component must have TypeScript props interface
- No `any` type anywhere
- All chess moves must be validated through chess.js before applying
- Stockfish runs in a Web Worker — never block the main thread
- useEffect cleanups required for timers and Stockfish worker
- Components max ~150 lines — split if larger
- All sounds wrapped in try/catch (autoplay can be blocked by browsers)

### Naming Conventions

| Thing | Convention | Example |
|-------|-----------|---------|
| Components | PascalCase | `ChessBoard.tsx` |
| Hooks | camelCase with `use` | `useChessGame.ts` |
| Types | PascalCase | `GameState` |
| Constants | UPPER_SNAKE_CASE | `PIECE_VALUES` |
| Event handlers | `handle` prefix | `handleSquareClick` |
| Boolean state | `is/has/can` prefix | `isAiThinking` |

---

## 🐛 Common Issues & Solutions

| Issue | Cause | Fix |
|-------|-------|-----|
| Stockfish not loading | WASM blocked | Add `headers` in `next.config.js` for SharedArrayBuffer |
| Illegal move from AI | Race condition | Always validate with `chess.move()` before applying |
| Board not square | CSS issue | Use `aspect-square` + `w-full` on board container |
| Pieces wrong color | FEN parsing | Use chess.js `board()` method, check `.color` property |
| Timer keeps running | Cleanup missing | Clear interval in `useEffect` return function |
| Drag not working on mobile | Touch events | Use `pointer` events not `mouse` events |

### next.config.js — Required for Stockfish WASM

```javascript
// next.config.js
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
        ],
      },
    ]
  },
}
module.exports = nextConfig
```

---

## 📐 Responsive Layout

```
Desktop (lg+):
┌─────────────────────────────────────────────┐
│                   Navbar                     │
├──────────────────────┬──────────────────────┤
│   Black Player Info  │                      │
│   (timer + captures) │   Move History       │
├──────────────────────┤   Panel              │
│                      │                      │
│    Chess Board       │   Game Stats         │
│    (square, large)   │                      │
│                      │   Game Controls      │
├──────────────────────┤   (Undo, Resign)     │
│   White Player Info  │                      │
│   (timer + captures) │                      │
└──────────────────────┴──────────────────────┘

Mobile:
┌─────────────────┐
│     Navbar      │
│  Black Timer    │
│  Chess Board    │
│  White Timer    │
│  Game Controls  │
│  Move History   │
│  Game Stats     │
└─────────────────┘
```

---

## 🔒 Security & Performance

- Stockfish always runs in a Web Worker (never main thread)
- Chess move validation always done server-side via chess.js (never trust UI)
- No external API calls — everything runs offline in the browser
- Piece images use Next.js Image optimization
- Board re-renders optimized with `React.memo` on `ChessSquare`

---

## 📝 Notes for Kimi

- chess.js handles ALL game rules — never implement chess logic manually
- Always use chess.js `moves({ square })` to get valid moves for a piece
- Stockfish skill level 0-20, depth 1-20 — use DIFFICULTY_SETTINGS constants
- The board position comes from `chess.board()` — it returns an 8x8 array
- FEN string is the source of truth for game state
- When player makes a move, wait for chess.js to confirm it's legal before updating UI
- After player moves, trigger Stockfish to calculate AI response
- Always handle the case where Stockfish takes too long (timeout after 5 seconds)
- Test castling, en passant, and pawn promotion edge cases specifically

---

*Last updated: 2026 | Project: Chess vs AI | Stack: Next.js + Tailwind + chess.js + Stockfish*