# 🏰 Tower of Hanoi

A sleek, mobile-responsive [Tower of Hanoi](https://en.wikipedia.org/wiki/Tower_of_Hanoi) puzzle game — move all the rings from peg **A** to peg **C**, one at a time, never placing a larger ring on a smaller one.

![Tower of Hanoi](tower-of-hanoi.png)

## What it does & why it's useful

This is a complete, dependency-free implementation of the classic recursive puzzle. It's a great **interactive demo of recursion in action**: the **Auto-solve** button animates the textbook recursive algorithm (move n−1 via the spare peg → move the largest → repeat), letting you watch the elegant `solveHanoi(n-1, from, via, to)` pattern play out visually. The **minimum-moves hint** (`2ⁿ − 1`) tells you whether you've found the optimal path, and the **best-score persistence** turns it into a self-challenging game across sessions.

It's fully self-contained — one HTML file, vanilla JavaScript, no build step, no CDN, no dependencies.

## Features

- **3–7 rings** (adjustable selector), default 4 — from a quick warm-up to a real challenge
- **Move counter** and **best-score persistence** via `localStorage` (only overwritten when you beat your record)
- **Auto-solve** animation — the recursive algorithm, animated step-by-step
- **Win celebration** banner when the full tower reaches peg C
- **Minimum-moves hint** (`2ⁿ − 1`) displayed live in the footer
- **Mobile-responsive** — verified no horizontal overflow at a 375px viewport
- Fully **self-contained** — works straight from `file://`, no server required

## How to run

No build or install needed. The app is a single self-contained `index.html` with no external resources, so it works two ways:

**Option A — just open it (easiest):**
```bash
open index.html          # macOS
xdg-open index.html      # Linux
start index.html         # Windows
```
Because there are no ES modules, no CDN scripts, and no fetched assets, it runs correctly straight from the filesystem.

**Option B — serve the repo directory over HTTP:**
```bash
cd /path/to/daily-app-tower-of-hanoi
python3 -m http.server 8765
```
Then open <http://localhost:8765>. (`npm start` runs the same server.)

> ⚠️ Serve the **repo directory itself** — a common mistake is serving a different folder and getting a blank page.

## How to play

1. Click a peg to **lift its top ring** — the peg shows a dashed outline and the ring lifts with a glow.
2. Click another peg to **drop** the ring there (clicking the same peg cancels the select).
3. You may only move the **top** ring of a peg, and you can **never place a larger ring on a smaller one** (illegal moves are rejected with a `⛔ Can't place a big ring on a small one` message).
4. Win by moving the **entire tower** to peg C (rightmost).

### Controls

| Control | Action |
|---|---|
| Click a peg | Lift its top ring (or drop a lifted ring) |
| **Rings 3–7** selector | Set the number of disks (resets the puzzle) |
| ↺ **Reset** | Restore the full tower to peg A at 0 moves |
| ✨ **Auto-solve** | Watch the recursive optimal solution animate |

### Status messages

The game gives live feedback: `Pick a peg to lift its top ring` → `Now pick where to drop it` → `No ring on this peg` / `⛔ Can't place a big ring on a small one` on illegal moves → `🎉 Solved in N moves!` on win.

## Technical notes (from the source)

- **Data model:** `towers[p] = [bottom … top]` with the top of each stack at the array end; `move()` validates *empty source* and *larger-on-smaller* before applying.
- **Win condition:** `towers[2].length === diskCount` (entire tower on peg C).
- **Auto-solve:** resets to a fresh tower, computes the full recursive solution, and animates it with a per-step delay of `420 / (diskCount·0.7 + 1)` ms — slower and easier to follow with fewer rings.
- **Disc sizing:** width = `50 + size·(70/diskCount)·1.4` %, capped at 92%, from a 10-color cycling palette.
- **Best score:** stored under the `localStorage` key `hanoiBest`; only updated when the new move count is strictly lower (a tie doesn't clobber your record).

## Tests

The repo ships a Playwright end-to-end suite (`test.js`) covering the game hook, move rules (valid, larger-on-smaller, and empty-peg rejects), a full 3-ring manual solve (exactly 7 optimal moves), DOM peg interaction, reset, auto-solve, win overlay, best-score persistence across reload, mobile overflow, and console-error detection.

```bash
npm i playwright          # install the test framework
npx playwright install chromium
npm test                  # runs: node test.js  (expects server on :8765)
```

```bash
# or serve first, then run the suite:
python3 -m http.server 8765 &
node test.js
```

**Verified locally: `27 passed, 0 failed` (exit 0)** against Playwright + headless Chromium.

The suite drives the game through a public test hook, `window.__hanoi`:

```js
window.__hanoi.getState()            // { towers, moves, selected, diskCount, solving, win }
window.__hanoi.init(n)               // reset to n rings
window.__hanoi.move(from, to)        // attempt a move, returns new state
window.__hanoi.reset()               // reset to current ring count
```

## Repository structure

```
daily-app-tower-of-hanoi/
├── index.html        # the entire game (HTML + CSS + JS, self-contained)
├── test.js           # Playwright E2E suite (27 assertions)
├── tower-of-hanoi.png# in-game screenshot
└── package.json      # npm scripts (start / test)
```

## License

No `LICENSE` file is present in this repository, so no license badge is shown. The `package.json` declares no explicit license either — treat the code as all-rights-reserved unless the author states otherwise.
