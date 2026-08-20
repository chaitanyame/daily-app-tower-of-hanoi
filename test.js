// Tower of Hanoi — Playwright E2E suite
const { chromium } = require('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:8765';
let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) { pass++; console.log('  ✅ ' + msg); }
  else      { fail++; console.log('  ❌ ' + msg); }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 420, height: 720 } });

  const consoleErrors = [];
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', e => consoleErrors.push(e.message));

  await page.goto(BASE, { waitUntil: 'networkidle' });
  console.log('Loaded ' + BASE);

  // ---- Title & structure ----
  ok(await page.title() === 'Tower of Hanoi', 'Title is "Tower of Hanoi" (' + await page.title() + ')');
  ok(await page.locator('.peg').count() === 3, 'Renders 3 pegs');

  const s0 = await page.evaluate(() => window.__hanoi.getState());
  ok(s0.diskCount === 4, 'Default 4 rings (got ' + s0.diskCount + ')');
  ok(s0.moves === 0, 'Starts at 0 moves');
  ok(JSON.stringify(s0.towers[0]) === '[4,3,2,1]', 'Tower A starts [4,3,2,1]');
  ok(s0.towers[1].length === 0 && s0.towers[2].length === 0, 'Pegs B & C empty');
  ok(s0.win === false, 'Not a win at start');

  // ---- Valid move: ring 1 (top of A) -> C ----
  let s = await page.evaluate(() => window.__hanoi.move(0, 2));
  ok(s.moves === 1, 'Move A->C increments moves to 1');
  ok(JSON.stringify(s.towers[0]) === '[4,3,2]' && JSON.stringify(s.towers[2]) === '[1]', 'Ring 1 moved A->C');

  // ---- Invalid move: put ring 2 on top of 1 (larger on smaller) ----
  s = await page.evaluate(() => window.__hanoi.move(0, 2));
  ok(s.moves === 1, 'Invalid larger-on-smaller move rejected (moves stays 1)');
  ok(JSON.stringify(s.towers[2]) === '[1]', 'Peg C unchanged');

  // ---- Invalid move: lift from empty peg ----
  s = await page.evaluate(() => window.__hanoi.move(1, 2));
  ok(s.moves === 1, 'Move from empty peg rejected');

  // ---- Full 3-ring manual solve via hook (7 optimal moves) ----
  await page.evaluate(() => window.__hanoi.init(3));
  const seq = [[0,2],[0,1],[2,1],[0,2],[1,0],[1,2],[0,2]];
  for (const [f, t] of seq) { s = await page.evaluate(([f,t]) => window.__hanoi.move(f,t), [f,t]); }
  ok(s.towers[2].length === 3 && JSON.stringify(s.towers[2]) === '[3,2,1]', '3-ring solve moves all to C');
  ok(s.moves === 7, '3-ring solve uses exactly 7 moves (got ' + s.moves + ')');
  ok(s.win === true, 'Win flag is true after solve');

  // ---- DOM peg interaction (click A then C) ----
  await page.evaluate(() => window.__hanoi.init(4));
  await page.locator('.peg[data-peg="0"]').click();          // lift top of A
  await page.locator('.peg[data-peg="2"]').click();          // drop on C
  const domMoves = await page.locator('#moves').textContent();
  ok(domMoves.trim() === '1', 'DOM move counter shows 1 after click A->C (got "' + domMoves.trim() + '")');
  const s2 = await page.evaluate(() => window.__hanoi.getState());
  ok(JSON.stringify(s2.towers[2]) === '[1]', 'DOM click moved ring 1 onto C');

  // ---- Click same peg twice = no move ----
  await page.locator('.peg[data-peg="1"]').click();
  await page.locator('.peg[data-peg="1"]').click();
  const domMoves2 = await page.locator('#moves').textContent();
  ok(domMoves2.trim() === '1', 'Self-click does not increment moves (got "' + domMoves2.trim() + '")');

  // ---- Reset button clears board ----
  await page.click('#btnReset');
  const sR = await page.evaluate(() => window.__hanoi.getState());
  ok(sR.moves === 0 && JSON.stringify(sR.towers[0]) === '[4,3,2,1]', 'Reset restores full tower on A');

  // ---- Auto-solve with 3 rings completes to win ----
  await page.evaluate(() => window.__hanoi.init(3));
  await page.click('#btnSolve');
  await page.waitForTimeout(2600); // let animation finish (7 steps * ~330ms)
  const sSol = await page.evaluate(() => window.__hanoi.getState());
  ok(sSol.win === true, 'Auto-solve reaches win');
  ok(sSol.moves === 7, 'Auto-solve uses minimal 7 moves');
  ok(sSol.solving === false, 'Solving state cleared after animation');

  // ---- Win overlay visible ----
  await page.waitForTimeout(600);
  const overlay = await page.locator('.winlay.show');
  ok(await overlay.count() === 1, 'Win celebration banner shown');
  ok((await overlay.textContent()).includes('SOLVED'), 'Banner says SOLVED');

  // ---- Best score persists across reload (localStorage) ----
  await page.reload({ waitUntil: 'networkidle' });
  const best = await page.locator('#best').textContent();
  ok(best.trim() === '7', 'Best score persisted as 7 after reload (got "' + best.trim() + '")');

  // ---- Mobile responsive: no horizontal overflow at 375px ----
  await page.setViewportSize({ width: 375, height: 667 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  ok(!overflow, 'No horizontal overflow at 375px viewport');

  // ---- Screenshot ----
  await page.setViewportSize({ width: 420, height: 720 });
  await page.evaluate(() => window.__hanoi.init(4));
  await page.screenshot({ path: '/tmp/daily-app/screenshot.png', fullPage: true });

  // ---- No console/page errors ----
  ok(consoleErrors.length === 0, 'No console/page errors (' + consoleErrors.length + ')');
  if (consoleErrors.length) console.log('  errors:', consoleErrors);

  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
})();
