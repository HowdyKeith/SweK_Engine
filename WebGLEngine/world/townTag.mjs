// WebGLEngine/world/townTag.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// *** TAG IN AVATAR TOWN, ON FOOT OR IN CARS. *** 2026-12-30, the owner: "lets do 1 through 4", the third of which was tag with friends.
//
// Nobody is the referee, for there is only a bridge between the pages, which passes on what each says. What a page says is its word on the game, "count.it.by": how often the tag has been passed, who has it, and from whom. The word with
// the higher count holds, and between two of one count the one with the lower number, so all pages come to one word whatever order they hear it in. Only two may add to the count:
//   whoever has the tag    when their own page sees them touch somebody. Friends are drawn half a second late, so what the chaser sees decides, as whoever runs away cannot see how near the other is
//   the lowest number      when whoever had it has gone, and takes it over
// Whoever gets it stands off for WAIT seconds, so that the others can run. Up a stair or at sea is out of reach. Pure: no picture, no clock, no Math.random. Gate: tools/ship/townTag-selfcheck.mjs.
"use strict";
import { SIZE } from "./townRace.mjs";

export const TOUCH = 1.1, ARM = 0.95, WAIT = 3, GONE = 1.5, PACE = 1.25, MOST = 999999;   // metres between two on foot; and from a car's side; seconds; seconds before the tag of one who left is taken over; how much faster the chaser runs, for two who run alike never meet
export const pack = (g) => `${g.count}.${g.it}.${g.by}`;
export function unpack(t) { const m = /^(\d{1,6})\.(\d{1,9})\.(\d{1,9})$/.exec(typeof t === "string" ? t : ""); return m && +m[1] > 0 && +m[2] > 0 ? { count: +m[1], it: +m[2], by: +m[3] } : null; }
/** Whether word a holds over word b. */
export const holds = (a, b) => !b || a.count > b.count || (a.count === b.count && (a.it < b.it || (a.it === b.it && a.by < b.by)));

const inCar = (p, c) => { const s = Math.sin(c.head), k = Math.cos(c.head), x = p.x - c.x, z = p.z - c.z; return Math.hypot(Math.max(0, Math.abs(x * k - z * s) - SIZE.wide), Math.max(0, Math.abs(x * s + z * k) - SIZE.long)); };
const round = (c) => { const s = Math.sin(c.head), k = Math.cos(c.head), out = [c]; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) out.push({ x: c.x + k * a * SIZE.wide + s * b * SIZE.long, z: c.z - s * a * SIZE.wide + k * b * SIZE.long }); return out; };
/** Metres between two, { x, z, y, head, car }: from a car it is from its side. */
export function between(a, b) { if (a.car && b.car) return Math.min(...round(a).map((p) => inCar(p, b)), ...round(b).map((p) => inCar(p, a))); return a.car ? inCar(b, a) : b.car ? inCar(a, b) : Math.hypot(a.x - b.x, a.z - b.z); }
export const touches = (a, b) => !a.aboard && !b.aboard && Math.abs((a.y || 0) - (b.y || 0)) < 1.6 && between(a, b) < (a.car || b.car ? ARM : TOUCH);

/** The game as one page has it. Until join(you) nobody plays here. */
export function createTag() {
    let you = 0, g = null, wait = 0, gone = 0, had = 0, passed = 0;
    const take = (n) => { const was = g; g = n; gone = 0; if (!was || was.it !== n.it) wait = WAIT; };
    const api = {
        get on() { return you > 0; }, get you() { return you; }, get game() { return g; }, get mine() { return !!g && g.it === you; }, get wait() { return wait; }, get had() { return had; }, get passed() { return passed; }, get pace() { return api.mine ? PACE : 1; },
        /** others: the words of whoever plays already. */
        join(n, others = []) { you = n; g = null; had = passed = 0; for (const t of others) { const w = unpack(t); if (w && holds(w, g)) g = w; } if (!g) g = { count: 1, it: n, by: 0 }; wait = WAIT; gone = 0; },
        leave() { you = 0; g = null; }, told: () => (g ? pack(g) : ""),
        /** me: where you are; folk: the friends who play, [{ n, word, x, z, y, head, car, aboard }]. What has come about: null, { got, by } when the tag has changed hands. */
        step(dt, me, folk) {
            if (!g) return null; const was = g; for (const p of folk) { const w = unpack(p.word); if (w && holds(w, g)) take(w); }
            if (!folk.length) { wait = WAIT; gone = 0; if (g.it !== you) take({ count: Math.min(MOST, g.count + 1), it: you, by: 0 }); return g.it !== was.it ? { got: g.it, by: g.by } : null; }   // alone: it is yours until somebody comes
            if (g.it !== you && !folk.some((p) => p.n === g.it)) { gone += dt; if (gone > GONE && folk.every((p) => p.n > you)) take({ count: Math.min(MOST, g.count + 1), it: you, by: 0 }); } else gone = 0;
            if (g.it === you) { had += dt; if (wait > 0) wait = Math.max(0, wait - dt); else { const near = folk.filter((p) => touches(me, p)).sort((a, b) => between(me, a) - between(me, b))[0]; if (near) { passed++; take({ count: Math.min(MOST, g.count + 1), it: near.n, by: you }); } } } else wait = Math.max(0, wait - dt);
            return g.it !== was.it ? { got: g.it, by: g.by } : null;
        },
    }; return api;
}
