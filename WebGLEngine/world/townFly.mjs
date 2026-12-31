// WebGLEngine/world/townFly.mjs -- 2026-12-24 -- A FLY FOR AVATAR TOWN, WHOSE BRAIN RUNS ON ANOTHER COMPUTER.
//
// Keith: "Can a fly brain join the avatar town?", then "I was thinking a brain running on a different peer". So the fly is a guest like any friend: town-brain.html, open on the other
// computer, joins the room, sees where everybody is (ui/townFriends.mjs), thinks here, and says where the fly has gone. The town only draws it (world/townFlyBody.mjs).
//
// WHAT OF THIS IS A FLY'S AND WHAT IS NOT, SAID PLAINLY:
//   a fly's     which cells decide a jump and which of them talks to which: 42 cells traced in a real fly, its Giant Fibers and those that tell them what is coming (brain/townFlyBrain.mjs).
//   learned     how strong each of those connections is, and so when it jumps. The circuit found it out for itself, elsewhere, among things that flew at it and things that flew past it.
//   mine        how long a tick of that place is here (TICK), that each eye sees one half of the world, that it is asked about one thing at a time, and everything it does when it is not escaping:
//               walking, washing, eating, holding still, singing, where it lands. A person walking up to a fly as big as a dog is nothing its circuit ever met.
// Until 2026-12-25 it jumped by the published model of the Giant Fiber (Ache et al. 2019) and two numbers of mine: a level, and how soon it got used to what grows slowly. Four hundred meetings of each kind, in
// this town's own measures: both jump from everybody who runs at it. The model with my numbers also jumped from 10 in 100 who ran past, 11 who walked past, 27 cars and everybody who strolled up to it;
// the circuit from none, none, none and 33. Neither jumps from somebody who creeps. Nothing here gets used to anything any more: the circuit minds how fast a thing grows, and hardly how big it is.
// Pure: no picture, no clock, no Math.random (the caller gives one). Gate: tools/ship/townBrain-selfcheck.mjs.
"use strict";
import { blocked, move, steer, RUN, TILE, MAP } from "./avatarTown.mjs";

export const PERSON = 0.85, FLIES = 7, WALKS = 0.45, KIND = "fly/";   // half a person's height in metres; metres a second
/** One tick of the place its circuit was trained in, in seconds of this one. What flew at it there was 0.6 cells in radius and came at 0.55 cells a tick: it covered its own radius in 1.09 ticks. Somebody who
 *  runs here covers half their height in 0.17 s. So in 0.156 s they grow in its eye as those did in a tick, wherever they are. */
export const TICK = (PERSON / RUN) / (0.6 / 0.55);
const HALF = MAP.length * TILE / 2 - 2;
/** How wide something looks from so far off, in radians. half: half its height. */
export const looks = (d, half = PERSON) => 2 * Math.atan(half / Math.max(0.05, d));
/** By how much something has grown in the eye over the last tick, from the looks it has had at it: `seen` is [when, how wide] in turn, and is kept up. 0 until it has been watched for a tick. */
export function grownBy(seen, now, wide) {
    seen.push([now, wide]); while (seen.length > 2 && seen[1][0] <= now - TICK) seen.shift(); const [t0, was] = seen[0], [t1, then] = seen[1] || seen[0]; if (now - t0 < TICK - 1e-9) return 0;
    return wide - (was + (then - was) * (now - TICK - t0) / (t1 - t0));
}
/** Which eye sees it: heading h faces (sin h, cos h), and its left is (cos h, -sin h). */
export const eyeFor = (fly, p) => ((p.x - fly.x) * Math.cos(fly.head) - (p.z - fly.z) * Math.sin(fly.head) >= 0 ? "left" : "right");
const eye = () => ({ near: 0, wide: 0, grown: 0 });
/** brain: createFlyBrain's (brain/townFlyBrain.mjs). An eye's `near` is how near what it sees has it to a jump: 0 nothing in sight, above 1 it goes. */
export const newFly = (at = { x: 3, z: 10 }, brain = null) => ({ x: at.x, y: 0, z: at.z, head: 2, state: "rest", t: 0, left: 3, clock: 0, brain, eyes: { left: eye(), right: eye() }, seen: new Map(), to: null, jumps: 0, calm: 0 });

/** Somewhere to land: open ground, far from everybody, and away from what frightened it. */
export function landing(fly, folk, from, rand) {
    let best = null, top = -1e9; for (let i = 0; i < 60; i++) {
        const x = (2 * rand() - 1) * HALF, z = (2 * rand() - 1) * HALF; if (blocked(x, z, 0.9)) continue; const d = Math.hypot(x - fly.x, z - fly.z); if (d < 7 || d > 34) continue;
        const near = Math.min(40, ...folk.map((p) => Math.hypot(p.x - x, p.z - z))), away = from ? ((x - fly.x) * (fly.x - from.x) + (z - fly.z) * (fly.z - from.z)) / (d * Math.max(0.1, Math.hypot(fly.x - from.x, fly.z - from.z))) : 0;
        let walls = 0; for (let k = 1; k < 10; k++) if (blocked(fly.x + (x - fly.x) * k / 10, fly.z + (z - fly.z) * k / 10, 0.5)) walls++; const score = Math.min(12, near) + 8 * away - 4 * walls - 0.2 * d; if (score > top) { top = score; best = { x, z }; }
    } return best;
}
/** Off it goes, to land at `to`. */
const leap = (fly, to, looks = false) => { fly.looks = looks; fly.to = { x: to.x, z: to.z, sx: fly.x, sz: fly.z, far: Math.max(1, Math.hypot(to.x - fly.x, to.z - fly.z)), gone: 0 }; fly.calm = 0; fly.state = "takeoff"; fly.t = 0; fly.left = 0.35; };
/** Flies to somewhere open within `out` metres of a place, to see what is there. That it is curious is mine. */
export function visit(fly, place, rand, out = 5) { if (fly.to) return false; for (let i = 0; i < 40; i++) { const a = 2 * Math.PI * rand(), d = out * (0.62 + 0.38 * rand()), x = place.x + d * Math.sin(a), z = place.z + d * Math.cos(a); if (!blocked(x, z, 0.6)) { leap(fly, { x, z }, true); return true; } } return false; }
/** One moment of its life. all: [{ n, x, z, half?, thing?, y? }], everybody else in the room, and as `thing`s whatever the physics lab's yard is moving (world/labYard.mjs's seenFrom), which it
 *  sees where they are in the air and neither sings to nor walks round. flowers: [{ x, z }], what is in bloom in the alien garden (2026-12-31): now and then it goes to one, and from there to another. That it likes them is mine. Returns what it did, or "". */
export function live(fly, all, dt, rand, flowers = []) {
    const folk = all.filter((p) => !p.thing); fly.t += dt; fly.left -= dt; fly.clock += dt; const S = fly.seen, here = new Set(), top = { left: eye(), right: eye() }; let close = 1e9, scare = null;
    for (const p of all) {
        here.add(p.n); const d = p.thing ? Math.max(p.half * 0.6, Math.hypot(p.x - fly.x, p.y - fly.y - 0.3, p.z - fly.z)) : Math.hypot(p.x - fly.x, p.z - fly.z), wide = looks(d, p.half); if (!p.thing) close = Math.min(close, d);
        if (fly.to) continue; if (!S.has(p.n)) S.set(p.n, []); const grown = grownBy(S.get(p.n), fly.clock, wide), near = fly.brain.ask(wide, grown), k = eyeFor(fly, p); if (near > top[k].near) top[k] = { near, wide, grown, p };
    }
    for (const n of S.keys()) if (!here.has(n)) S.delete(n);
    for (const k of ["left", "right"]) { const { p, ...e } = top[k]; fly.eyes[k] = e; if (e.near > 1 && (!scare || e.near > scare[0])) scare = [e.near, p, k]; }
    const be = (s, secs) => { fly.state = s; fly.t = 0; fly.left = secs; };
    if (scare) { const to = landing(fly, folk, scare[1], rand) || { x: 0, z: 14 }; leap(fly, to); fly.jumps++; fly.fled = scare[2]; return "jumped"; }
    if (fly.to) {
        const T = fly.to, a = Math.atan2(T.x - fly.x, T.z - fly.z); fly.head = steer(fly.head, a, 9 * dt); if (fly.state === "takeoff") { if (fly.left > 0) return ""; be("flight", 1e9); }
        T.gone = Math.min(T.far, T.gone + FLIES * dt); const k = T.gone / T.far; fly.x = T.sx + (T.x - T.sx) * k; fly.z = T.sz + (T.z - T.sz) * k; fly.y = Math.min(7, 0.3 * T.far) * Math.sin(Math.PI * Math.sqrt(k));
        if (k < 1) return ""; fly.to = null; fly.y = 0; S.clear(); be("rest", 2 + 2 * rand()); return "landed";   // it does not take fright at the ground coming up
    }
    fly.calm = close < 1.9 ? fly.calm + dt : 0; const worried = Math.max(fly.eyes.left.near, fly.eyes.right.near) > 0.55;
    if (worried) { if (fly.state !== "freeze") be("freeze", 1); else fly.left = Math.max(fly.left, 0.4); return ""; }
    if (fly.calm > 3 && fly.state !== "sing") { be("sing", 4); fly.calm = -6; return "sang"; }
    if (fly.state === "walk") { fly.head = steer(fly.head, fly.want, 1.5 * dt); const to = move(fly, Math.sin(fly.head) * WALKS * dt, Math.cos(fly.head) * WALKS * dt, folk); if (Math.hypot(to.x - fly.x, to.z - fly.z) < 0.3 * WALKS * dt) fly.want += 1.2 * dt * 3; fly.x = to.x; fly.z = to.z; }
    const lab = all.find((p) => p.thing); if (fly.left <= 0 && lab && Math.hypot(lab.x - fly.x, lab.z - fly.z) > 9 && rand() < 0.1 && visit(fly, lab, rand)) return "went to look";
    if (fly.left <= 0 && flowers.length && rand() < (fly.bloom ? 0.5 : 0.12)) { const o = flowers.filter((f) => !fly.bloom || f.x !== fly.bloom.x || f.z !== fly.bloom.z), f = o[Math.floor(rand() * o.length)], on = !!fly.bloom; if (f && visit(fly, f, rand, 1.4)) { fly.bloom = on && rand() < 0.4 ? null : { x: f.x, z: f.z }; return "went to a flower"; } }
    if (fly.left <= 0) { const r = rand(), s = r < 0.45 ? "walk" : r < 0.65 ? "groom" : r < 0.8 ? "feed" : "rest"; be(s, 2 + 4 * rand()); if (s === "walk") fly.want = fly.head + 2.4 * (rand() - 0.5); } return "";
}
/** What the room is told: the bridge knows nothing of flies, so the kind travels in the word for what a guest is doing (world/townGuests.mjs). */
export const tells = (fly, name) => ({ name, avatar: "", x: fly.x, y: fly.y, z: fly.z, head: fly.head, doing: KIND + fly.state, aboard: false });
