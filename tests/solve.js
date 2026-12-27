// Searches button presses for a winning route through every room.
const fs = require("fs");
const src = fs.readFileSync(process.argv[2], "utf8").match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const m = { exports: {} };
new Function("module", src)(m);
const { LEVELS, newWorld, step } = m.exports;
const keys = [];
for (const d of ["right", "left", "none"]) for (const jump of [false, true]) keys.push({ [d]: true, jump });
LEVELS.forEach((L, i) => {
  const seen = new Set(), stack = [[newWorld(i), 0]];
  let found = 0, n = 0, best = 0;
  while (stack.length && !found && n < 3000000) {
    const [w, frames] = stack.pop();
    for (let k = keys.length - 1; k >= 0 && !found; k--) {
      const c = structuredClone(w);
      for (let f = 0; f < 5; f++) step(c, keys[k]);
      n++; if (!c.dead) best = Math.max(best, c.traps.filter(t => t.fired).length);
      if (c.won) found = frames + 5;
      if (c.dead || c.won || c.t > 900) continue;
      const id = [c.p.x, Math.round(c.p.y / 4), Math.round(c.p.vy), c.p.held, c.door.tx, c.flip,
        c.traps.map(t => +t.fired).join(""), c.hazards.map(h => Math.round(h.x / 12)), c.solids.map(s => Math.round(s.y / 20))].join("|");
      if (!seen.has(id)) { seen.add(id); stack.push([c, frames + 5]); }
    }
  }
  // Just holding right must NOT win: each room needs a trick.
  const naive = newWorld(i);
  for (let f = 0; f < 900; f++) step(naive, { right: true });
  console.log(i + 1, L.name, found ? "solvable in " + (found / 60).toFixed(1) + "s" : "NO ROUTE (traps passed " + best + ", tries " + n + ")", "| hold-right wins:", naive.won);
});
