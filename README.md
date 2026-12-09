# Memory Game

A responsive, multi-theme two-player Memory card game built with **Angular 21**, **TypeScript**, **Signals**, and **SCSS**.

---

## Features

- **4 Visual Themes:** Switch seamlessly between **Code vibes**, **Gaming**, **DA Projects**, and **Foods** with custom card backs, illustrations, color palettes, and typography (`Almarai`, `Red Rose`, `Orbitron`, `Figtree`, `Klee One`, `Delius Unicase`).
- **Configurable Game Settings:** Choose the starting player (**Blue** or **Orange**), board size (**16 cards / 4×4**, **24 cards / 4×6**, or **36 cards / 6×6**), and preview themes before starting.
- **Two-Player Gameplay:** Turn-based pair matching with automatic score tracking, turn switching on mismatches, and smooth card-flip states.
- **Fullscreen Endscreen:** Displays the winning player with confetti animation or a draw screen on tie games, plus **Play again** and **Back to start** actions.
- **Safe Exit & Timer Cleanup:** Confirmation dialog before leaving an active round and automatic cleanup of pending match timers.
- **Responsive Design:** Optimized from **320px** mobile screens (including a mobile settings overlay) up to desktop viewports.

---

## Tech Stack

- **Framework:** Angular 21 (Standalone Components, Signals, Computed State, Router)
- **Language:** TypeScript (strict typing, explicit return types, TSDoc comments)
- **Styling:** SCSS with custom `@font-face` rules and responsive layouts

---

## Getting Started

### Prerequisites

- **Node.js** (v20 or higher recommended)
- **npm** (included with Node.js)

### Installation

```bash
git clone [https://github.com/tchocpet/Memory.git](https://github.com/tchocpet/Memory.git)
cd Memory
npm install
```
