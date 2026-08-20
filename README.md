# 🏰 Tower of Hanoi

A sleek, mobile-responsive [Tower of Hanoi](https://en.wikipedia.org/wiki/Tower_of_Hanoi) puzzle game. Move all the rings from peg A to peg C — you may only move the top ring of a peg, and you can never place a larger ring on top of a smaller one.

## Features

- **3–7 rings** (adjustable) with a colorful animated board
- **Move counter** and **best-score persistence** (localStorage)
- **Auto-solve** animation (recursive algorithm, animated step-by-step)
- **Win celebration** banner when you reach the goal peg
- **Minimum-moves hint** (`2ⁿ − 1`) so you know if you found the optimal path
- Fully **self-contained** — vanilla HTML/CSS/JS, no external dependencies, no CDN
- **Mobile-responsive** — works great on phones and desktop

## How to run

Serve the directory over HTTP (ES modules / local files need a server):

```bash
cd /tmp/daily-app
python3 -m http.server 8765
```

Then open <http://localhost:8765>.

## How to play

1. Click a peg to **lift its top ring** (it highlights and the peg shows a dashed outline).
2. Click another peg to **drop** the ring there.
3. You cannot place a larger ring on a smaller one.
4. Win by moving the **entire tower** to peg C (rightmost).

## Tests

Run the Playwright end-to-end suite:

```bash
npm run test
```

The suite drives headless Chromium — verifies the game hook, move rules (valid + invalid), a full 3-ring manual solve, DOM peg clicking, auto-solve, and captures a screenshot.
