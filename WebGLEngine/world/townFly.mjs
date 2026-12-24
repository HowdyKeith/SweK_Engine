// WebGLEngine/world/townFly.mjs -- 2026-12-24 -- A FLY FOR AVATAR TOWN, WHOSE BRAIN RUNS ON ANOTHER COMPUTER.
//
// Keith: "Can a fly brain join the avatar town?", then "I was thinking a brain running on a different peer". So the fly is a guest like any friend: town-brain.html, open on the other
// computer, joins the room, sees where everybody is (ui/townFriends.mjs), thinks here, and says where the fly has gone. The town only draws it (world/townFlyBody.mjs).
//
// WHAT OF THIS IS A FLY'S AND WHAT IS NOT, SAID PLAINLY:
//   a fly's     how strongly its Giant Fiber, the neuron that makes a real fly jump, is driven by something of a given size growing at a given rate: the published model of Ache et al.
//               2019 (brain/flyGfLoomModel.mjs), used as printed, once for each eye.
//   mine        that it gets used to what grows slowly (USED_TO), the level at which it jumps (JUMPS), that each eye sees one half of the world, and everything it does when it is not
//               escaping: walking, washing, eating, where it lands. The published model has no spike and no memory. It was fitted to a disk filling a fly's eye in a fraction of a second,
//               and a person walking up to a fly as big as a dog is far outside that.
// Pure: no picture, no clock, no Math.random (the caller gives one). Gate: tools/ship/townBrain-selfcheck.mjs.
"use strict";
import { gfPotential } from "../brain/flyGfLoomModel.mjs";
import { blocked, move, steer, TILE, MAP } from "./avatarTown.mjs";

export const JUMPS = 1.15, USED_TO = 1.4, PERSON = 0.85, FLIES = 7, WALKS = 0.45, KIND = "fly/";   // mV over what it is used to; seconds; half a person's height in metres; metres a second
const DEG = 180 / Math.PI, HALF = MAP.length * TILE / 2 - 2;
export const sizeOf = (d, half = PERSON) => 2 * Math.atan(half / Math.max(0.05, d)) * DEG;
/** Which eye sees it: heading h faces (sin h, cos h), and its left is (cos h, -sin h). */
export const eyeFor = (fly, p) => ((p.x - fly.x) * Math.cos(fly.head) - (p.z - fly.z) * Math.sin(fly.head) >= 0 ? "left" : "right");
/** The Giant Fiber's drive (mV) for something `theta` degrees across and growing by `grows` degrees a second, both held for longer than the model's delays. */
export const driven = (theta, grows) => (theta > 0 ? gfPotential({ start: -9, theta: () => theta, thetaDot: () => Math.max(0, grows) }, 0) : 0);
export const newFly = (at = { x: 3, z: 10 }) => ({ x: at.x, y: 0, z: at.z, head: 2, state: "rest", t: 0, left: 3, eyes: { left: { v: 0, used: 0 }, right: { v: 0, used: 0 } }, seen: new Map(), to: null, jumps: 0, calm: 0 });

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
 *  sees where they are in the air and neither sings to nor walks round. Returns what it did, or "". */
export function live(fly, all, dt, rand) {
    const folk = all.filter((p) => !p.thing); fly.t += dt; fly.left -= dt; const S = fly.seen, here = new Set(); let big = { left: [0, 0, null, false], right: [0, 0, null, false] }, close = 1e9;
    for (const p of all) { here.add(p.n); const d = p.thing ? Math.max(p.half * 0.6, Math.hypot(p.x - fly.x, p.y - fly.y - 0.3, p.z - fly.z)) : Math.hypot(p.x - fly.x, p.z - fly.z), theta = sizeOf(d, p.half), e = eyeFor(fly, p), old = S.get(p.n), was = old && old.e === e ? old.theta : 0, grows = was && dt > 0 && !fly.to ? (theta - was) / dt : 0; S.set(p.n, { theta, e }); if (!p.thing) close = Math.min(close, d); if (theta > big[e][0]) big[e] = [theta, grows, p, !was]; }
    for (const n of S.keys()) if (!here.has(n)) S.delete(n); let scare = null;
    for (const k of ["left", "right"]) { const e = fly.eyes[k], v = driven(big[k][0], big[k][1]); e.theta = big[k][0]; if (big[k][3]) e.used = Math.max(e.used, v);   // what is suddenly there, or has passed from the other eye, has not grown
        e.v = v - e.used; e.used += (v - e.used) * (1 - Math.exp(-dt / USED_TO)); if (!fly.to && e.v > JUMPS && (!scare || e.v > scare[0])) scare = [e.v, big[k][2], k]; }
    const be = (s, secs) => { fly.state = s; fly.t = 0; fly.left = secs; };
    if (scare) { const to = landing(fly, folk, scare[1], rand) || { x: 0, z: 14 }; leap(fly, to); fly.jumps++; fly.fled = scare[2]; return "jumped"; }
    if (fly.to) {
        const T = fly.to, a = Math.atan2(T.x - fly.x, T.z - fly.z); fly.head = steer(fly.head, a, 9 * dt); if (fly.state === "takeoff") { if (fly.left > 0) return ""; be("flight", 1e9); }
        T.gone = Math.min(T.far, T.gone + FLIES * dt); const k = T.gone / T.far; fly.x = T.sx + (T.x - T.sx) * k; fly.z = T.sz + (T.z - T.sz) * k; fly.y = Math.min(7, 0.3 * T.far) * Math.sin(Math.PI * Math.sqrt(k));
        if (k < 1) return ""; fly.to = null; fly.y = 0; for (const e of Object.values(fly.eyes)) e.v = e.used = 0; S.clear(); be("rest", 2 + 2 * rand()); return "landed";   // it does not take fright at the ground coming up
    }
    fly.calm = close < 1.9 ? fly.calm + dt : 0; const worried = Math.max(fly.eyes.left.v, fly.eyes.right.v) > 0.55 * JUMPS;
    if (worried) { if (fly.state !== "freeze") be("freeze", 1); else fly.left = Math.max(fly.left, 0.4); return ""; }
    if (fly.calm > 3 && fly.state !== "sing") { be("sing", 4); fly.calm = -6; return "sang"; }
    if (fly.state === "walk") { fly.head = steer(fly.head, fly.want, 1.5 * dt); const to = move(fly, Math.sin(fly.head) * WALKS * dt, Math.cos(fly.head) * WALKS * dt, folk); if (Math.hypot(to.x - fly.x, to.z - fly.z) < 0.3 * WALKS * dt) fly.want += 1.2 * dt * 3; fly.x = to.x; fly.z = to.z; }
    const lab = all.find((p) => p.thing); if (fly.left <= 0 && lab && Math.hypot(lab.x - fly.x, lab.z - fly.z) > 9 && rand() < 0.1 && visit(fly, lab, rand)) return "went to look";
    if (fly.left <= 0) { const r = rand(), s = r < 0.45 ? "walk" : r < 0.65 ? "groom" : r < 0.8 ? "feed" : "rest"; be(s, 2 + 4 * rand()); if (s === "walk") fly.want = fly.head + 2.4 * (rand() - 0.5); } return "";
}
/** What the room is told: the bridge knows nothing of flies, so the kind travels in the word for what a guest is doing (world/townGuests.mjs). */
export const tells = (fly, name) => ({ name, avatar: "", x: fly.x, y: fly.y, z: fly.z, head: fly.head, doing: KIND + fly.state, aboard: false });
