// Searches button presses for a way through every section of every level.
// Usage: node tests/solve.js index.html [firstLevel lastLevel]
const fs = require("fs");

function load(file) {
  const src = fs.readFileSync(file, "utf8").match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
  const m = { exports: {} };
  new Function("module", src)(m);
  return m.exports;
}

const keys = [];
for (const d of ["right", "left", "none"]) for (const jump of [false, true]) keys.push({ [d]: true, jump });
const copy = w => ({ ...w, p: { ...w.p }, door: { ...w.door }, solids: w.solids.map(o => ({ ...o })),
  hazards: w.hazards.map(o => ({ ...o })), traps: w.traps.map(o => ({ ...o })), buttons: w.buttons.map(o => ({ ...o })) });
const state = c => [c.p.x, Math.round(c.p.y / 4), Math.round(c.p.vy), c.p.held, c.door.tx, c.flip, c.timed ? Math.floor(c.t % 120 / 6) : 0,
  c.traps.map(t => +t.fired).join(""), c.hazards.map(h => [Math.round(h.x / 12), Math.round(h.y / 16), h.v > 0]),
  c.buttons.map(b => +b.on).join(""), c.solids.map(s => [Math.round(s.y / 12), Math.round(s.x / 10), s.v > 0, s.vy > 0, s.gone, s.timer >> 2])].join("|");

// Returns the button presses of a winning route (one per 5 frames), or null. Leaves `world` untouched.
// Always carries on from whichever attempt has got furthest, so waiting for a lift is cheap.
function solve({ step }, world, budget) {
  const seen = new Set(), buckets = [];
  const progress = w => Math.max(0, Math.round((w.p.x + 40) / 24)) + 50 * w.buttons.filter(b => b.on).length;
  let top = progress(world), n = 0;
  buckets[top] = [[world, []]];
  while (top >= 0 && n < budget) {
    if (!buckets[top] || !buckets[top].length) { top--; continue; }
    const [w, path] = buckets[top].pop();
    for (let k = keys.length - 1; k >= 0; k--) {
      const c = copy(w);
      for (let f = 0; f < 5; f++) step(c, keys[k]);
      n++;
      if (c.won) return [...path, keys[k]];
      if (c.dead || c.t > 1500) continue;
      const id = state(c);
      if (seen.has(id)) continue;
      seen.add(id);
      const at = progress(c);
      (buckets[at] = buckets[at] || []).push([c, [...path, keys[k]]]);
      if (at > top) top = at;
    }
  }
  return null;
}

// True if a player gets through without thinking: holding right, or holding right and hopping.
function mindless({ step }, world, hop) {
  const w = copy(world);
  for (let f = 0; f < 900; f++) step(w, { right: true, jump: hop && f % 40 < 20 });
  return w.won;
}

module.exports = { load, solve, mindless, copy };

if (require.main === module) {
  const game = load(process.argv[2] || "index.html");
  const from = +process.argv[3] || 1, to = +process.argv[4] || game.LEVELS.length;
  let bad = 0, sections = 0;
  for (let i = from - 1; i < to; i++) {
    let caught = false;
    game.LEVELS[i].sections.forEach((S, k) => {
      const route = solve(game, game.newWorld(i, k), 600000);
      sections++;
      if (!route) { bad++; console.log(i + 1, "section", k + 1, "NO ROUTE"); return; }
      const w = game.newWorld(i, k);
      for (const key of route) for (let f = 0; f < 5; f++) game.step(w, key);
      if (w.got) caught = true;
    });
    if (!caught) { bad++; console.log(i + 1, "FIREFLY MISSED"); }
  }
  console.log(`levels ${from}-${to}: ${sections} sections, ${bad} problems`);
  process.exitCode = bad ? 1 : 0;
}
