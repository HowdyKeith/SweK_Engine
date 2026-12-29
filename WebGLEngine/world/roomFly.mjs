// WebGLEngine/world/roomFly.mjs -- 2026-12-27 -- THE FLY THAT LIVES ON THE WALLS OF YOUR SCANNED ROOM, in "My home" in Avatar Town. Keith: "Fly on room walls". Where it can stand and how it walks there is
// world/roomSurface.mjs, how it is drawn is world/roomFlyScene.mjs.
//
// WHAT OF THIS IS A FLY'S AND WHAT IS NOT, SAID PLAINLY, as world/townFly.mjs does:
//   a fly's     its body, its gait and how it cleans itself (vendor/flybody, render/flyRealPose.mjs); which cells decide a jump, and which of them talks to which (brain/townFlyBrain.mjs). That it climbs: flies do.
//   learned     how strong each of those connections is, and so when it jumps. Nothing was trained for this: it is the town's fly's circuit, asked the same question in the same measures.
//   mine        everything it does when it is not escaping, where it lands, that it goes when somebody is nearer than CLOSE, and its size.
// It keeps to what is drawn: where the walls are cut off, it turns round. Lengths here are the house's metres; `town` is how many of the town's metres one of them is.
// Pure: no picture, no clock, no Math.random. Gate: tools/ship/roomFly-selfcheck.mjs.
"use strict";
import { looks, grownBy, PERSON } from "./townFly.mjs"; import { TAKEOFF } from "../render/flyBody.mjs";
import { place, walk, turn, ahead, level, dot, unit, plus, cross } from "./roomSurface.mjs";

/** size: the town's metres for a millimetre of fly, so that it is as long as a cat's body and can be seen across the room; tall: how high its middle is taken to be; nose: how far before it it looks; pace: metres a second on foot at gait 1, when nobody says how far its legs went; fast: in the air. */
export const FLY = Object.freeze({ size: 0.11, tall: 0.12, cell: 0.05, nose: 0.17, pace: 0.29, fast: 2.4, rim: 0.1 }), CLOSE = 0.45, HAND = 0.2;   // HAND: how near a hand may come, which is not on the floor
const smooth = (x) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); }, mix = (a, b, u) => [0, 1, 2].map((k) => a[k] * (1 - u) + b[k] * u), apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FLOOR = [0, 1, 0], wallish = (up) => Math.abs(up[1]) < 0.5;

/** brain: createFlyBrain's. */
export const newRoomFly = (brain) => ({ brain, body: null, state: "rest", t: 0, left: 2, clock: 0, seen: new Map(), near: 0, jumps: 0, trip: null, bend: 0, stuck: 0, gait: 1, seed: 1 });
/** What it is on: "wall", "floor" (or a table), "ceiling", "air". */
export const onWhat = (fly) => (!fly.body ? "" : fly.trip ? "air" : wallish(fly.body.up) ? "wall" : fly.body.up[1] > 0 ? "floor" : "ceiling");

const be = (fly, state, secs, gait = 1) => { fly.state = state; fly.t = 0; fly.left = secs; fly.gait = gait; };
/** A way through the air from one standing place to another: a curve that leaves straight up from the one and comes down straight on the other. */
export function wayTo(a, b, k) { const c = [a.p, plus(a.p, a.up, k), plus(b.p, b.up, k), b.p]; return (u) => { const v = 1 - u, w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return [0, 1, 2].map((i) => w.reduce((s, x, j) => s + x * c[j][i], 0)); }; }
/** Where to: a wall for choice, away from everybody and from what frightened it, with nothing in the way. */
function away(fly, { surface, high, town, folk }, from, rand) {
    const at = fly.body.p; let last = null; for (let i = 0; i < 5; i++) {
        const to = surface.perch(rand, { high, tries: 14, good: (q) => {
            const d = apart(q.at, at) * town, near = Math.min(9, ...folk.map((p) => apart(q.at, [p.x, p.y, p.z]) * town)); if (d < 1.2 || near < 1) return null;
            return Math.min(4, near) + (wallish(q.up) ? 2 : 0) - 0.15 * d + (from ? 2 * dot(unit(plus(q.at, at, -1)) || FLOOR, unit(plus(at, [from.x, from.y, from.z], -1)) || FLOOR) : 0) + rand();
        } }); if (!to) continue; const far = apart(to.p, at), go = wayTo(fly.body, to, Math.min(0.5 * far, 0.8 / town)); last = { to, go, far };
        let free = true; for (let k = 3; k < 18 && free; k++) free = surface.room(go(k / 20), 0.14 / town); if (free) return last;
    } return last;
}
/** 2026-12-28 -- where a way o + t d first meets the surface, as a place to stand, or null: for who points at it in his own room (ui/roomFlyHere.mjs). */
export function pointed(surface, o, d, far = 9) { for (let t = 0.3; t < far; t += 0.04) { const q = surface.feel(plus(o, d, t)); if (q && q.gap < 0.07 && dot(q.up, d) < 0) { let p = q; for (let i = 0; i < 4 && p; i++) p = surface.feel(plus(p.at, p.up, surface.tall)); return p && p.held > 0.6 ? { at: p.at, up: p.up, held: p.held, p: plus(p.at, p.up, surface.tall) } : null; } } return null; }
/** It flies there. false while it is in the air, or not yet there. */
export function called(fly, room, to, rand) { if (!fly.body || fly.trip) return false; const far = apart(to.p, fly.body.p), ways = [0.5, 0.25, 0.9, 0.1].map((k) => wayTo(fly.body, to, Math.min(k * far, 1.6 * k / room.town))), free = (go) => { for (let k = 3; k < 18; k++) if (!room.surface.room(go(k / 20), 0.14 / room.town)) return false; return true; }; return leap(fly, room, null, rand, { to, go: ways.find(free) || ways[0], far }); }
/** Off it goes. false when there is nowhere to go. */
export function leap(fly, room, from, rand, w = away(fly, room, from, rand)) {
    if (!w) return false; let far = 0, was = w.go(0); for (let i = 1; i <= 12; i++) { const p = w.go(i / 12); far += apart(p, was); was = p; }
    const up = w.to.up, side = level([rand() - 0.5, 0, rand() - 0.5], up); fly.trip = { from: { ...fly.body }, to: w.to, go: w.go, far, secs: Math.max(0.8, 1.5 * far * room.town / FLY.fast), way: wallish(up) ? level(plus(FLOOR, side, 1.2 * rand()), up) : side };   // it lands on a wall with its head up, more or less
    fly.seen.clear(); fly.near = 0; fly.stuck = 0; be(fly, "takeoff", 1e9); return true;
}
/** One moment of its life. room: { surface, high (it goes no higher), town, folk: [{ n, x, y, z, wide }] (the middles of whoever walks there; wide: half the height of what is no person, a hand) }. gone: how far its legs have carried it since the last time, in the town's
 *  metres, when it is known: its feet do not slide. Returns what it did, or "". */
export function live(fly, room, dt, rand, gone = null) {
    const { surface, high, town, folk } = room, T = 1 / town; fly.t += dt; fly.clock += dt; fly.left -= dt;
    if (!fly.body) { const q = surface.perch(rand, { high, tries: 60, good: (p) => (wallish(p.up) ? 2 : 0) + (folk.some((f) => apart(p.at, [f.x, f.y, f.z]) * town < 1) ? 0 : 1) + rand() }); if (!q) return ""; fly.body = place(q, wallish(q.up) ? FLOOR : [rand() - 0.5, 0, rand() - 0.5]); fly.trip = null; fly.seen.clear(); be(fly, "rest", 1 + rand()); return "came"; }
    const b = fly.body; if (fly.trip) {
        const R = fly.trip, s = (fly.t - TAKEOFF.legsExtended) / R.secs; if (fly.state === "takeoff" && fly.t >= TAKEOFF.airborne) { be(fly, "flight", 1e9); fly.t = 0; R.done = TAKEOFF.airborne - TAKEOFF.legsExtended; } const u = fly.state === "flight" ? (fly.t + R.done) / R.secs : s; if (u <= 0) return "";
        if (u >= 1) { fly.trip = null; fly.body = place(R.to, b.ahead); fly.seed++; be(fly, "rest", 1.5 + 2 * rand()); return "landed"; }
        const p = R.go(smooth(u)), v = plus(p, b.p, -1), flat = Math.hypot(v[0], v[2]) > 1e-6 ? level([v[0], 0, v[2]], FLOOR) : null, out = smooth(u / 0.3), back = smooth((u - 0.62) / 0.38), up = unit(mix(mix(R.from.up, FLOOR, out), R.to.up, back)) || b.up;
        R.nose = flat ? unit(mix(R.nose || R.from.ahead, flat, 1 - Math.exp(-9 * dt))) || flat : R.nose || R.from.ahead; fly.body = { p, at: p, up, ahead: level(mix(R.nose, R.way, back), up) }; return "";
    }
    // whoever it sees, and whether it goes
    let near = 0, scare = null; const here = new Set(); for (const p of folk) {
        here.add(p.n); const d = apart([p.x, p.y, p.z], b.p) * town, foot = p.wide ? d * CLOSE / HAND : Math.hypot(p.x - b.p[0], p.z - b.p[2]) * town; if (!fly.seen.has(p.n)) fly.seen.set(p.n, []); const wide = looks(d, p.wide || PERSON), k = foot < CLOSE ? 9 : fly.brain.ask(wide, grownBy(fly.seen.get(p.n), fly.clock, wide)); if (k > near) { near = k; scare = p; }
    } for (const n of fly.seen.keys()) if (!here.has(n)) fly.seen.delete(n); fly.near = near;
    if (near > 1 && leap(fly, room, scare, rand)) { fly.jumps++; return "jumped"; }
    if (b.at[1] > high + 0.05 * T && leap(fly, room, null, rand)) return "went lower";   // the walls were cut lower
    if (near > 0.55) { if (fly.state !== "freeze") be(fly, "freeze", 0.8); fly.left = Math.max(fly.left, 0.4); return ""; }
    if (fly.state === "walk") {
        const go = (gone === null ? FLY.pace * fly.gait * dt : gone) * T, see = ahead(surface, b, FLY.nose * T), edge = see.held < 0.5 || (see.high > high && see.high > b.at[1]);
        if (edge) { if (!fly.stuck) { const [l, r] = [1, -1].map((s) => { const q = ahead(surface, turn({ ...b }, 1.1 * s), FLY.nose * T); return q.held - (q.high > high ? 1 : 0); }); fly.bend = l === r ? (rand() < 0.5 ? 1 : -1) : l > r ? 1 : -1; } fly.stuck += dt; turn(b, 2.4 * fly.bend * dt); if (fly.stuck > 3) { fly.stuck = 0; if (leap(fly, room, null, rand)) return "flew on"; } }
        else { if (fly.stuck) { fly.stuck = 0; fly.bend = 0.4 * Math.sign(fly.bend); } turn(b, fly.bend * dt); if (!walk(surface, b, go)) { fly.stuck += dt; turn(b, 2.4 * dt); } }
    }
    if (fly.left <= 0) {
        const r = rand(), wall = wallish(b.up); if (r < 0.12 && leap(fly, room, null, rand)) return "flew on"; if (r < 0.62) { be(fly, "walk", 2 + 4 * rand(), 0.8 + 0.6 * rand()); fly.bend = 1.1 * (rand() - 0.5); if (wall && rand() < 0.6) fly.bend = 0.6 * Math.sign(dot(cross(b.up, b.ahead), FLOOR) || 1) * Math.min(1, 2 * (1 - dot(b.ahead, FLOOR))); }   // up a wall, more often than not
        else if (r < 0.8) be(fly, "groom", 2.5 + 3 * rand()); else if (r < 0.9 && !wall && b.up[1] > 0) be(fly, "feed", 2 + 2 * rand()); else be(fly, "rest", 1.5 + 3 * rand()); fly.seed++;
    } return "";
}
