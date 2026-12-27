// Searches button presses for a winning route through every room.
// Usage: node tests/solve.js index.html [firstRoom lastRoom]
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
  hazards: w.hazards.map(o => ({ ...o })), traps: w.traps.map(o => ({ ...o })) });

// Returns the button presses of a winning route (one per 5 frames), or null.
function solve({ newWorld, step }, i, budget) {
  const seen = new Set(), stack = [[newWorld(i), []]];
  let n = 0;
  while (stack.length && n < budget) {
    const [w, path] = stack.pop();
    for (let k = keys.length - 1; k >= 0; k--) {
      const c = copy(w);
      for (let f = 0; f < 5; f++) step(c, keys[k]);
      n++;
      if (c.won) return [...path, keys[k]];
      if (c.dead || c.t > 1500) continue;
      const id = [c.p.x, Math.round(c.p.y / 4), Math.round(c.p.vy), c.p.held, c.door.tx, c.flip,
        c.traps.map(t => +t.fired).join(""), c.hazards.map(h => Math.round(h.x / 12)), c.solids.map(s => [Math.round(s.y / 20), Math.round(s.x / 10), s.v > 0, s.timer >> 2])].join("|");
      if (!seen.has(id)) { seen.add(id); stack.push([c, [...path, keys[k]]]); }
    }
  }
  return null;
}

// True if a player wins without thinking: holding right, or holding right and hopping.
function mindless({ newWorld, step }, i, hop) {
  const w = newWorld(i);
  for (let f = 0; f < 900; f++) step(w, { right: true, jump: hop && f % 40 < 20 });
  return w.won;
}

module.exports = { load, solve, mindless };

if (require.main === module) {
  const game = load(process.argv[2] || "index.html");
  let bad = 0;
  const from = +process.argv[3] || 1, to = +process.argv[4] || game.LEVELS.length;
  game.LEVELS.forEach((L, i) => {
    if (i + 1 < from || i + 1 > to) return;
    const route = solve(game, i, 3000000), easy = mindless(game, i, false) || (i >= 20 && mindless(game, i, true));
    // Replaying the route must also catch the firefly.
    let caught = false;
    if (route) { const w = game.newWorld(i); for (const k of route) for (let f = 0; f < 5; f++) game.step(w, k); caught = w.won && w.got; }
    if (!route || easy || !caught) bad++;
    console.log(i + 1, L.name, route ? "solvable in " + (route.length / 12).toFixed(1) + "s" : "NO ROUTE", easy ? "| TOO EASY" : "", route && !caught ? "| FIREFLY MISSED" : "");
  });
  console.log(`rooms ${from}-${to}: ${bad} problems`);
  process.exitCode = bad ? 1 : 0;
}
