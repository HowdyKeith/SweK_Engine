// WebGLEngine/tools/ship/flyMemory-selfcheck.mjs -- 2026-12-28 -- the gate for WHAT THE FLY REMEMBERS OF A LEVEL (ui/flyMemory.mjs). Keith: "Let's do 2 through 5".
// Run: node tools/ship/flyMemory-selfcheck.mjs (a few seconds). In a maze made up here; what it does in the game was measured by hand and stands in ui/flyQuake.js. The game's own rows are in flyQuake-selfcheck.mjs.
"use strict";
import { createMemory, CELL, TRIES } from "../../ui/flyMemory.mjs"; import { holds } from "./shrink.mjs";
const J = JSON.stringify; let fails = 0; const ok = (name, cond, detail) => { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }, dice = (s) => () => ((s = (s * 48271) % 2147483647) / 2147483647);
/** A maze of rooms CELL wide: which walls are open. line(p, q): how far one gets from p towards q. */
function maze(N, rand, loops) {
    const open = new Set(), seen = new Set(["0,0"]), way = [[0, 0]], pass = (a, b) => open.has(a + "|" + b) || open.has(b + "|" + a); while (way.length) { const [x, y] = way[way.length - 1], next = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([i, j]) => i >= 0 && j >= 0 && i < N && j < N && !seen.has(i + "," + j)); if (!next.length) { way.pop(); continue; } const q = next[Math.floor(rand() * next.length)]; open.add(`${x},${y}|${q}`); seen.add(q.join()); way.push(q); }
    for (let i = 0; i < loops; i++) { const x = Math.floor(rand() * (N - 1)), y = Math.floor(rand() * N); open.add(`${x},${y}|${x + 1},${y}`); }
    const room = (p) => [Math.floor(p[0] / CELL), Math.floor(p[1] / CELL)], line = (p, d, long) => { let was = room(p), s = 0; while (s < long) { s += 4; const q = [p[0] + s * d[0], p[1] + s * d[1]], r = room([q[0] + 12 * Math.sign(d[0]), q[1] + 12 * Math.sign(d[1])]); if (r.join() !== was.join() && !(Math.abs(r[0] - was[0]) + Math.abs(r[1] - was[1]) === 1 && pass(was.join(), r.join()))) return Math.max(0, s - 8); was = r; } return long; };
    return { line, room, N };
}
const WAYS = Array.from({ length: 12 }, (_, i) => -180 + 30 * i);
/** It goes about for so many stretches, as in the game: 230 a stretch, and what it bumps into turns it. how: "memory", "open" (the same choice with nothing remembered), "straight" (on until it bumps). */
function stroll(m, how, steps, rand) {
    let p = [CELL / 2, CELL / 2, 24], yaw = 0; const mem = createMemory(), been = new Set(); let not = null; for (let k = 0; k < steps; k++) {
        const f = (d) => { const a = (yaw + d) * Math.PI / 180; return [Math.cos(a), Math.sin(a), 0]; }; if (how === "straight") { if (not !== null) yaw += (rand() < 0.5 ? -1 : 1) * (90 + 90 * rand()); }
        else { if (how === "open") { mem.cells.clear(); } mem.note(p, 1); if (not !== null) mem.blocked(); const w = mem.way(p, WAYS.filter((d) => not === null || Math.abs(d) >= 50).map((d) => ({ deg: d, f: f(d), free: m.line(p, f(d), 640) })), (q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return d < 1 || m.line(p, [(q[0] - p[0]) / d, (q[1] - p[1]) / d, 0], d) >= d; }, rand); if (w && w.to) yaw = Math.atan2(w.to[1] - p[1], w.to[0] - p[0]) * 180 / Math.PI; else if (w) yaw += w.deg; }
        const d = f(0), go = m.line(p, d, 230); for (let s = 0; s < go; s += 32) { const q = [p[0] + s * d[0], p[1] + s * d[1], 24]; mem.note(q, 0.1); been.add(m.room(q).join()); } p = [p[0] + go * d[0], p[1] + go * d[1], 24]; not = go < 40 ? 0 : null;
    } return been.size;
}
{
    const sum = { memory: 0, open: 0, straight: 0 }; for (let s = 1; s <= 12; s++) for (const how of Object.keys(sum)) sum[how] += stroll(maze(9, dice(s * 77), 6), how, 160, dice(s * 13)); ok("!! *** IN A MAZE IT SEES MORE THAN ONE THAT REMEMBERS NOTHING ***, and more than one that goes straight on until it bumps", sum.memory > 1.25 * sum.open && sum.memory > 1.25 * sum.straight, J(sum));
}
{
    const m = createMemory(), W = (deg, free) => ({ deg, f: [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180), 0], free }), none = () => 0.5; for (let x = -600; x <= 0; x += 32) m.note([x + 5, 5, 24], 0.2); const a = m.way([5, 5, 24], [W(0, 600), W(180, 600)], () => true, none); ok("it goes where it has not been", a.deg === 0 && a.how === "new", J(a));
    const d = createMemory(); d.note([5, 5, 24], 1); d.died([300, 5, 24]); const b = d.way([5, 5, 24], [W(0, 600), W(90, 600)], () => true, none); ok("!! and not where it died", b.deg === 90, J(b));
    const c = createMemory(); for (let x = 0; x <= 900; x += 32) { c.note([x + 5, 5, 24], 2); if (x === 256) c.way([x + 5, 5, 24], [W(0, 600), W(90, 300)], () => true, none); } const back = c.way([901, 5, 24], [W(180, 600)], (q) => q[0] > 500, none); ok("!! where nothing near is new it goes back to an opening it passed, by a point it can get to", back.how === "back" && back.to[0] > 500 && back.to[0] < 800, J(back));
    c.blocked(); let tries = 0; for (let i = 0; i < 40; i++) { const w = c.way([901, 5, 24], [W(180, 600)], (q) => q[0] > 500, none); if (w && w.how === "back") tries++; c.blocked(); } ok("!! and what it cannot get to it gives up, instead of running at it for ever", back.how === "back" && tries < 8, String(1 + tries)); ok("nothing open: it says nothing", c.way([901, 5, 24], [W(0, 10)], () => false, none) === null);
    const e = createMemory(JSON.parse(JSON.stringify(c.save()))), bad = [null, {}, { cells: 7 }].map((x) => createMemory(x).size); ok("what it remembers can be kept and read again", e.size === c.size && J(e.save()) === J(c.save()) && J(bad) === "[0,0,0]", J([e.size, TRIES]));
}
holds(ok, "whatever it is asked, it answers with a direction it was offered, a point, or nothing", (d) => { const m = createMemory(), r = dice(d.int(1, 9999)), p = () => [d.int(-900, 900), d.int(-900, 900), d.int(-200, 400)]; for (let i = 0; i < 30; i++) { const o = p(); if (d.int(0, 9) === 0) m.died(o); else m.note(o, 0.1 * d.int(0, 20)); if (d.int(0, 3) === 0) m.blocked(); const ways = Array.from({ length: d.int(0, 6) }, () => ({ deg: d.int(-180, 180), f: [1, 0, 0], free: d.int(0, 700) })), w = m.way(o, ways, () => d.int(0, 1) === 1, r); if (w && !(w.to ? w.to.length === 3 && w.to.every(Number.isFinite) : ways.some((x) => x.deg === w.deg && x.free >= 64))) return false; } return true; }, { runs: 200 });
console.log(fails ? `\n${fails} FAILED` : "\nALL PASS"); process.exit(fails ? 1 : 0);
