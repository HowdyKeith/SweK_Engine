// WebGLEngine/ui/flyMemory.mjs -- 2026-12-28 -- THE FLY REMEMBERS A LEVEL: where it has been, what it saw open and never went into, and where it died.
//
// Keith: "Let's do 2 through 5" (a fly that learns the level). THIS IS ADDED HERE AND IS NOT THE REAL FLY'S BRAIN. ui/flyQuake.js asks it where to go when the fly sets off; what the brain jumps at still comes first.
//   createMemory(saved?) -> { note(p, dt), died(p), way(p, ways, clear, random), blocked(), save(), size, cells }
//   ways: [{ deg, f, free }]: directions it could take, and how far each is open. way() answers { deg } or { to: a point }, or null when nothing is open.
// The level is laid out in boxes of CELL, twice as high: else every tall wall was full of new places. A direction is worth what is new along it, the near before the far; places where it died count against it, and straight on is worth more than back: without that it went to and fro and got about less than a fly that remembers nothing. Where nothing near is new, it goes back, box by box as it came, to the nearest
// opening it has not been through; one it could not get into three times it forgets. Pure. Gate: tools/ship/flyMemory-selfcheck.mjs.
"use strict";
export const CELL = 128, REACH = 640, TRIES = 3, FADE = 0.8, ENOUGH = 1, STEP = 64, STRAIGHT = 1.2;
const key = (p) => p.map((v, i) => Math.floor(v / (i === 2 ? 2 * CELL : CELL))).join(), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export function createMemory(saved = null) {
    const cells = new Map(), deaths = [], things = new Map(); let last = null, goal = null;
    if (saved && Array.isArray(saved.cells)) { for (const [k, p, t, links] of saved.cells) cells.set(k, { p, t, links: new Set(links), ahead: new Map() }); deaths.push(...(saved.deaths || [])); for (const [k, what, p, from] of saved.things || []) things.set(k, { what, p, from, gone: false, n: 0 }); }
    /** It is here, for so long. */
    function note(p, dt) {
        const k = key(p); let c = cells.get(k); if (!c) cells.set(k, c = { p: [...p], t: 0, links: new Set(), ahead: new Map() }); c.t += dt;
        if (last && last.k !== k && far(last.p, p) < 1.5 * CELL) { cells.get(last.k)?.links.add(k); if (last.p[2] - p[2] < 40) c.links.add(last.k); }   // down a ledge there is no way back
        last = { k, p: [...p] };
    }
    function died(p) { deaths.push(p.map(Math.round)); if (deaths.length > 40) deaths.shift(); last = null; }
    const fresh = (p) => { const c = cells.get(key(p)); return c ? 1 / (2 + c.t) : 1; }, bad = (p) => deaths.filter((d) => far(d, p) < 0.75 * CELL).length;
    /** It can go straight to a thing it could use from here, so it remembers which and where; there: false says that it sees the place, and the thing is not there any more. */
    function saw(what, p, at, there = true) { const k = what + "@" + p.map(Math.round).join(), t = things.get(k); if (!there) { if (t) t.gone = true; return; } if (!t) things.set(k, { what, p: [...p], from: [...at], gone: false, n: 0 }); else { t.gone = false; if (far(at, p) < far(t.from, p)) t.from = [...at]; } }
    /** The level has begun again: what was taken lies there again. */
    function anew() { for (const t of things.values()) { t.gone = false; t.n = 0; } last = goal = null; }
    /** The way to the nearest of the things it `wants`(what), as way() answers, or null: straight, or box by box over where it has been, no further than `most` boxes. One it did not get to in three times it lets be. */
    function seek(p, wants, clear, most = 40) {
        goal = null; const here = key(p), list = [...things.values()].filter((t) => !t.gone && t.n < TRIES && wants(t.what)); if (!list.length) return null;
        const near = list.filter((t) => far(t.p, p) < REACH).sort((a, b) => far(a.p, p) - far(b.p, p)).find((t) => clear(t.p)); if (near) { goal = { t: near }; return { to: near.p, how: "needs", what: near.what }; }
        for (let again = 0; again < 8; again++) {
            const from = new Map([[here, null]]), line = [here], deep = new Map([[here, 0]]); let hit = null; for (let i = 0; i < line.length && !hit; i++) { if (i && list.some((t) => key(t.from) === line[i])) { hit = line[i]; break; } const c = cells.get(line[i]); if (c && deep.get(line[i]) < most) for (const k of c.links) if (!from.has(k) && cells.has(k)) { from.set(k, line[i]); deep.set(k, deep.get(line[i]) + 1); line.push(k); } }
            if (!hit) return null; const path = []; for (let k = hit; k; k = from.get(k)) path.unshift(k); let to = null; for (const k of path.slice(1, 8)) if (clear(cells.get(k).p)) to = cells.get(k).p; if (to) { goal = { link: [here, path[1]] }; return { to, how: "needs", steps: path.length }; } cells.get(here).links.delete(path[1]);
        } return null;
    }
    /** It got nowhere: that way is not one. */
    function blocked() { if (!goal) return; if (goal.a) goal.a.n = TRIES; if (goal.t) goal.t.n++; if (goal.link) cells.get(goal.link[0])?.links.delete(goal.link[1]); goal = null; }
    function way(p, ways, clear, random) {
        goal = null;
        const me = cells.get(key(p)); let best = null, most = -Infinity; for (const w of ways) {
            if (w.free < STEP) continue; let worth = 0, weight = 1, seen = null, door = null; for (let s = STEP; s <= Math.min(w.free, REACH); s += STEP) { const q = p.map((v, i) => v + s * w.f[i]), k = key(q); if (k !== seen) { const b = bad(q); worth += weight * (fresh(q) - 1.5 * Math.min(2, b)); weight *= FADE; seen = k; if (!door && !cells.has(k) && !b) door = [k, q]; } }
            if (door && me && !me.ahead.has(door[0])) me.ahead.set(door[0], { q: door[1], n: 0 }); const v = worth + STRAIGHT * Math.cos(w.deg * Math.PI / 180) + 0.3 * random(); if (v > most) { most = v; best = { ...w, worth, door }; }
        }
        if (best && best.worth >= ENOUGH) { const a = best.door && me && me.ahead.get(best.door[0]); goal = a ? { a } : null; if (!a || ++a.n <= TRIES) return { deg: best.deg, how: "new" }; }
        // back to what it left. A step it cannot take from here is no step: it is forgotten, and the way sought again
        const here = key(p); for (let again = 0; again < 8; again++) {
            const from = new Map([[here, null]]), line = [here]; let lost = false; for (let i = 0; i < line.length && !lost; i++) {
                const c = cells.get(line[i]); if (!c) continue; let open = null; for (const [k, a] of c.ahead) if (cells.has(k) || a.n >= TRIES) c.ahead.delete(k); else open = open || a;
                if (open && i === 0) { open.n++; if (!clear(open.q)) { lost = true; continue; } goal = { a: open }; return { to: open.q, how: "left" }; }
                if (open) { const path = []; for (let k = line[i]; k; k = from.get(k)) path.unshift(k); let to = null; for (const k of path.slice(1, 8)) if (clear(cells.get(k).p)) to = cells.get(k).p; if (!to) { cells.get(here).links.delete(path[1]); lost = true; continue; } goal = { link: [here, path[1]] }; return { to, how: "back" }; }
                for (const k of c.links) if (!from.has(k) && cells.has(k) && !bad(cells.get(k).p)) { from.set(k, line[i]); line.push(k); }
            }
            if (!lost) break;
        }
        return best && { deg: best.deg, how: "old" };
    }
    return { note, died, way, blocked, saw, seek, anew, cells, deaths, things, get size() { return cells.size; }, save: () => ({ cells: [...cells].map(([k, c]) => [k, c.p.map(Math.round), Math.round(c.t), [...c.links]]), deaths, things: [...things].map(([k, t]) => [k, t.what, t.p, t.from.map(Math.round)]) }) };
}
