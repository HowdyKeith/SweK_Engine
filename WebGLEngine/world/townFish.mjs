// WebGLEngine/world/townFish.mjs -- 2026-12-24 -- THE FISH IN AVATAR TOWN'S POND, WITHOUT A PICTURE: what it senses, how its body answers its brain, and what it wants.
//
// Keith: "Can a peer swim their fish brain in the avatar town lake?" It runs on whichever computer has town-brain.html open. brain/townFishBrain.mjs is the brain: two halves wired like the
// part of a real young zebrafish's brain that feels the water carry it off and tells the tail to turn. It does the steering and the swimming, all the time.
//
// *** WHAT IS MINE: everything it wants. *** Where to swim next, coming to look at somebody who stands quietly at the edge, and the DART away from somebody who rushes up. A real fish darts
// with two giant cells, the Mauthner cells, which are not in this map (brain/FISH_ESCAPE_PREREAD.md), so here a dart is a rule and the brain is not asked. The size is mine too: the real one is
// four millimetres long. Pure. Gate: tools/ship/townFish-selfcheck.mjs.
"use strict";
export { POND } from "./townPond.mjs";
import { POND, WATER, DECK, share, depth, flow, sight, inland, beside, onDeck, practicePond } from "./townPond.mjs";
import { createBrain, FEATURES } from "../brain/townFishBrain.mjs";
import { kindOf } from "./townGuests.mjs";

export const LONG = 0.85, TOP = 0.85, TURNS = 2.6, STEP = 0.05;   // metres; metres a second flat out; radians a second at full tail; seconds a thought
export const EDGE = 0.93, FEELS = 2.4;                             // how much of the way out there is water enough for a fish, and how far off it feels a bank
export const NOTICES = 4.5, RUSH = 1.3, QUIET = 1.6;               // metres; a rush is somebody who would be on top of it in 1 / RUSH seconds, by their own doing; and how long somebody has to stand still
const turnTo = (v) => Math.atan2(Math.sin(v), Math.cos(v)), LOOKS = 0.62, BESIDE = Math.PI / 2;

/** What it senses, for the left half of the brain (mirrored() makes the right half's). to: where it wants to be. */
export function senses(P, f, to, out = new Float64Array(FEATURES)) {
    const near = (a) => { const d = sight(P, f.x, f.z, f.head + a, FEELS, EDGE); return (1 - d / FEELS) ** 2; }, b = turnTo(Math.atan2(to.x - f.x, to.z - f.z) - f.head), far = Math.min(1, Math.hypot(to.x - f.x, to.z - f.z) / 0.5), [u, w] = flow(P, f.x, f.z), s = Math.sin(f.head), c = Math.cos(f.head), side = (u * c - w * s) / 0.2, back = -(u * s + w * c) / 0.2;
    out[0] = 1; out[1] = near(LOOKS); out[2] = near(-LOOKS); out[3] = near(BESIDE); out[4] = near(-BESIDE); out[5] = near(0); out[6] = far * Math.max(0, Math.sin(b)); out[7] = far * Math.max(0, -Math.sin(b)); out[8] = far * Math.max(0, Math.cos(b));
    if (Math.cos(b) < 0) { const k = b > 0 ? 6 : 7; out[k] = far; }   // straight behind it is as far round as it can be, not nothing
    out[9] = Math.max(0, side); out[10] = Math.max(0, -side); out[11] = Math.max(0, back); out[12] = f.v / TOP; return out;
}
/** Its body, for dt seconds: the tail turns it and drives it, the water carries it, the bank stops it. beat: a fish swims in bursts, so its tail rests about half the time. */
export function swim(P, f, turn, go, dt) {
    f.beat = (f.beat + dt / 1.5) % 1; f.push = go * (0.3 + 0.7 * Math.max(0, Math.sin(2 * Math.PI * f.beat)) ** 0.6 * 1.35); f.spin += (turn * TURNS - f.spin) * (1 - Math.exp(-7 * dt)); f.head = turnTo(f.head + f.spin * dt); f.v += (Math.min(1, f.push) * TOP - f.v) * (1 - Math.exp(-(f.push * TOP > f.v ? 3 : 1.1) * dt));
    const [u, w] = flow(P, f.x, f.z), x = f.x + (Math.sin(f.head) * f.v + u) * dt, z = f.z + (Math.cos(f.head) * f.v + w) * dt, s = share(P, x, z), k = s > EDGE ? EDGE / s : 1; f.x = P.x + (x - P.x) * k; f.z = P.z + (z - P.z) * k; f.bumped = k < 1; if (k < 1) f.v *= Math.exp(-4 * dt); return f;
}
export const newBody = (at = {}) => ({ x: 0, z: 0, head: 0, v: 0, spin: 0, beat: 0, push: 0, bumped: false, ...at });

// ---- school: ponds that are not the town's, each with places to be ----
const from = (n, k) => Object.freeze(Array.from({ length: k }, (_, i) => n + i));
export const LEARN = from(1, 8), CHOOSE = from(101, 16), JUDGE = from(201, 24);   // the ponds each search practises in, the ones that pick between searches, and the ones that only say how good it is
/** One pond's errands. Better is more: how many places it reached, how far it got toward the next, less for the bank and for wriggling. */
export function practise(W, weights, r, { seconds = 45, cut = false, watch = null } = {}) {
    const P = practicePond(r), brain = createBrain(W, weights, { cut }), any = () => { const q = 2 * Math.PI * r(), d = Math.sqrt(r()) * 0.82; let k = 1; while (share(P, P.x + k * 9 * Math.cos(q), P.z + k * 9 * Math.sin(q)) > d) k *= 0.93; return { x: P.x + k * 9 * Math.cos(q), z: P.z + k * 9 * Math.sin(q) }; }, s = new Float64Array(FEATURES);
    const f = newBody({ ...any(), head: 2 * Math.PI * r() }); let to = any(), from = Math.hypot(to.x - f.x, to.z - f.z), left = 12, got = 0, asked = 1, bank = 0, wriggle = 0, was = 0, n = 0;
    for (let t = 0; t < seconds; t += STEP, n++) {
        const o = brain.step(senses(P, f, to, s), STEP); swim(P, f, o.turn, o.swim, STEP); if (f.bumped) bank++; wriggle += (o.turn - was) ** 2; was = o.turn; const d = Math.hypot(to.x - f.x, to.z - f.z); left -= STEP; if (watch) watch(f, o, to, P);
        if (d < 0.45) { got++; asked++; to = any(); from = Math.hypot(to.x - f.x, to.z - f.z); left = 12; } else if (left <= 0) { got += 0.3 * Math.max(0, 1 - d / Math.max(0.5, from)); asked++; to = any(); from = Math.hypot(to.x - f.x, to.z - f.z); left = 12; }
    }
    const d = Math.hypot(to.x - f.x, to.z - f.z); got += 0.5 * Math.max(0, 1 - d / Math.max(0.5, from)); return { got, asked, bank: bank / n, wriggle: wriggle / n, mark: got - 8 * bank / n - 4 * wriggle / n };
}

// ---- in the town ----
export const newFish = (at = {}) => { const f = newBody({ x: POND.x, z: POND.z, deep: 0.5, state: "swim", rest: false, held: 0, bored: 0, darts: 0, looks: 0, to: null, until: 0, at: null, seen: new Map(), tail: 0, ...at }); return f; };
/** Somewhere to be, well inside the water. */
export function somewhere(rand, P = POND) { const q = 2 * Math.PI * rand(); let k = 0.2 + 0.55 * Math.sqrt(rand()), x = P.x + k * P.a * Math.cos(q), z = P.z + k * P.b * Math.sin(q); while (share(P, x, z) > 0.78) { k *= 0.9; x = P.x + k * P.a * Math.cos(q); z = P.z + k * P.b * Math.sin(q); } return { x, z }; }
/** Where to look at somebody from: a little to one side of them (side -1 or 1), so that they do not stand between it and whoever is looking over their shoulder. */
export function lookout(p, side) { if (onDeck(p.x, p.z)) return { x: DECK.x + side * (DECK.half + 0.75), z: Math.min(DECK.to + 0.35, p.z + 0.9) }; const q = Math.atan2(p.z - POND.z, p.x - POND.x), a = beside(POND, p.x, p.z, 0.78); return beside(POND, a.x - side * Math.abs(Math.sin(q)) * 0.9, a.z + side * Math.abs(Math.cos(q)) * 0.9, 0.8); }
/** What everybody near the water is up to: who rushes at it, and who has been standing quietly by. folk: { n, x, z, doing } of everybody but itself. */
function notice(f, folk, dt) {
    let rush = null, calm = null, here = new Set(); for (const p of folk) {
        if (p.thing || kindOf(p) === "fish") continue; const d = Math.hypot(p.x - f.x, p.z - f.z), was = f.seen.get(p.n) || { X: p.x, Z: p.z, x: p.x, z: p.z, near: 0, still: 0 }; here.add(p.n);
        if (dt > 0) was.near += (((p.x - was.X) * (f.x - p.x) + (p.z - was.Z) * (f.z - p.z)) / Math.max(0.2, d) / dt - was.near) * (1 - Math.exp(-9 * dt)); was.X = p.x; was.Z = p.z;   // how fast they come on: its own swimming up to somebody is no rush
        if (Math.hypot(p.x - was.x, p.z - was.z) > 0.25) { was.x = p.x; was.z = p.z; was.still = 0; } else was.still += dt; f.seen.set(p.n, was);
        if (d < NOTICES && was.near > RUSH * Math.max(0.6, d) && (!rush || d < rush.d)) rush = { d, x: p.x, z: p.z }; const away = onDeck(p.x, p.z) ? 0 : inland(POND, p.x, p.z);
        if (!kindOf(p) && away < 1.9 && was.still > QUIET && (!calm || d < calm.d)) calm = { d, x: p.x, z: p.z, n: p.n };
    }
    for (const n of f.seen.keys()) if (!here.has(n)) f.seen.delete(n); return { rush, calm };
}
/** One thought and one stroke. Answers "darted" or "came" when it does. */
export function live(f, brain, folk, dt, rand = Math.random) {
    const { rush, calm } = notice(f, folk, dt); let did = ""; f.held += dt; f.bored = Math.max(0, f.bored - dt); const be = (s) => { if (f.state !== s) { f.state = s; f.held = 0; } };
    if (rush && f.state !== "dart" && !(f.state === "hide" && f.held < 0.8)) { be("dart"); f.darts++; did = "darted"; const away = Math.atan2(f.x - rush.x, f.z - rush.z), q = [0, 0.7, -0.7, 1.4, -1.4].map((a) => ({ a: away + a, d: sight(POND, f.x, f.z, away + a, 4, EDGE) - 0.35 * Math.abs(a) })).sort((a, b) => b.d - a.d)[0]; f.at = q.a; f.bored = 9; }
    if (f.state === "dart") {   // *** MINE: a bend, and one hard stroke the other way ***
        const e = turnTo(f.at - f.head); f.spin = Math.max(-16, Math.min(16, 14 * e)); f.head = turnTo(f.head + f.spin * dt); f.v += ((f.held < 0.08 ? 0.2 : 3) - f.v) * (1 - Math.exp(-11 * dt)); f.push = 1.6; f.beat = 0.1; const x = f.x + Math.sin(f.head) * f.v * dt, z = f.z + Math.cos(f.head) * f.v * dt, s = share(POND, x, z), k = s > EDGE ? EDGE / s : 1; f.x = POND.x + (x - POND.x) * k; f.z = POND.z + (z - POND.z) * k; brain.step(senses(POND, f, { x, z }), dt); f.out = brain.last; if (f.held > 0.55) { be("hide"); f.to = somewhere(rand); }
    } else {
        if (f.state === "hide" && f.held > 6) be("swim"); if (f.state === "look" && (!calm || f.held > 14 || f.bored > 0)) { be("swim"); f.to = null; if (calm) f.bored = 10; }
        if (f.state === "swim" && calm && !f.bored) { be("look"); f.looks++; did = "came"; } if (f.state === "look") { if (did) f.side = f.x < calm.x ? -1 : 1; f.to = lookout(calm, f.side); }
        f.until -= dt; if (!f.to || (f.state !== "look" && (Math.hypot(f.to.x - f.x, f.to.z - f.z) < 0.45 || f.until < 0))) { f.to = somewhere(rand); f.until = 14; }
        const o = brain.step(senses(POND, f, f.to), dt), d = Math.hypot(f.to.x - f.x, f.to.z - f.z); f.out = o; f.rest = f.state === "look" && d < (f.rest ? 0.8 : 0.35);
        if (f.rest) swim(POND, f, Math.max(-0.6, Math.min(0.6, 1.5 * turnTo(Math.atan2(calm.x - f.x, calm.z - f.z) - f.head))), 0.05, dt); else swim(POND, f, o.turn, o.swim * (f.state === "hide" ? 0.45 : 1), dt);   // *** mine: arrived, it stays and turns to whoever it came for, until the water has carried it off ***
    }
    const floor = Math.max(0.12, depth(POND, f.x, f.z) - 0.16), want = Math.min(floor, f.state === "look" ? 0.14 : f.state === "swim" ? 0.42 + 0.22 * Math.sin(0.21 * (f.clock = (f.clock || 0) + dt)) : 1.2); f.deep += Math.max(-0.5 * dt, Math.min((f.state === "dart" ? 1.6 : 0.6) * dt, want - f.deep)); f.deep = Math.min(f.deep, floor); return did;
}
/** What the bridge is told about it. A dart is over in half a second and the bridge is asked five times in one, so the word is held long enough for the slowest page to hear it. */
export const tells = (f, name) => ({ name, x: f.x, z: f.z, y: WATER - f.deep, head: f.head, doing: "fish/" + (f.state === "hide" && f.held < 0.9 ? "dart" : f.state) });
