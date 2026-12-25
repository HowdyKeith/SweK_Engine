// WebGLEngine/brain/flyEscapeJump.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WATCH THE JUMP: FLIES THAT TAKE OFF MEET THE SAME STRIKE, SIDE BY SIDE, IN SLOW MOTION (Keith, 2026-12-25). The second picture of fly-escape.html; the first, one fly for a whole life, is
// brain/flyEscapeShow.mjs's. Nothing here trains or measures: the escape rounds did (tools/ship/flyEscapeOn.mjs, flyEscapeCopy.mjs and flyEscapeOpenEye.mjs), and this file plays their flies in their
// scene, the take-off scene of brain/rl/escapeEnv.mjs, from the weights in the rounds' own committed results files. Two sets of three: the flies whose eye stops telling them how big a strike looks at 29 degrees,
// and, since round 38, the flies whose eye does not.
//
// THE SAME STRIKE. What a fly does early in a life changes everything that comes after, so two flies in one life soon meet different things. The first thing that comes is the same for all of them, so the
// lives shown are those whose first visitor is a strike (strikeLives), and only that meeting is shown. The scene lets a strike come through the house, where nobody could see it: those lives are left out.
//
// WHAT IS DRAWN AND NOT IN THE SCENE: how high the fly goes (the scene only knows it is out of reach for eight ticks), and where the strike goes after the fly has gone (the scene takes it away; here it
// flies straight on). saidJump() says so on the page.
//
//   SETS                                 the sets of three flies: { label, scene, stops, draw, flies: [{ id, label, short, file, pick(records, k), late, model }] }
//   filesOf(set), drawsIn(set, files)    the results files a set's flies are read from; the draws every one of its trained flies has. `files` is a Map from a file to its records
//   circuitAct(weights, late)            the 42-cell circuit with a committed fly's weights: act(obs) -> [number]; act.said is its last answer (above 0 it jumps)
//   modelAct(volts, tick)                the published Giant Fiber model as the rounds fly it; act.said is its last potential in mV, less the threshold
//   actOf(fly, files, k)                 a fresh act for one of a set's flies, draw k
//   strikeLives(n, from)                 the first n lives from seed `from` whose first visitor is a strike that comes in the open; throughHouse(m) is the other kind
//   meet(act, seed, scene)               one fly's first meeting: { seed, plan, food, frames, jump: { t, dist } | null, caught, spawn, over }
//   meeting(set, files, k, seed)         the set's three meets, the one of a fly that never jumps (stay), and the tick that one is caught: { set, k, seed, contact, from, to, stay, meets: [{ fly, ...meet }] }
//   between(m, u), lookAt(m, u)          the meet at a time between two ticks, for slow motion: its frame, and that frame as brain/flyEscapeShow.mjs's pictures take it
//   cameraFor(M), spotOn(cam, w, h, p)   the side the strike and the fly are best seen from; where a point lies on that picture
//   over(set, files, k, seeds)           each fly over many strikes: how far off it jumps on the mean, and how many caught it
//   sizeOf(dist)                         how much of the view a mover fills at a distance, in degrees
//   saidJump(set)                        what the page says of it
// Pure: no I/O, no clock, no Math.random.
"use strict";
import { EscapeEnv, BIRD_RADIUS, CATCH, AWAY } from "./rl/escapeEnv.mjs";
import { MaskedCircuitPolicy } from "./rl/maskedCircuitPolicy.mjs";
import * as GFT from "./gfVisualTopology.mjs";
import { CONSTANTS as K } from "./flyGfLoomModel.mjs";
import { unpackWeights } from "./voxelHomeShow.mjs";
import { VISION, view3d } from "./flyEscapeShow.mjs";

export { CATCH };
export const MAX_STEPS = 160, AFTER = 10, LEAD = 9, DEG = 180 / Math.PI;
const ON = "brain/flyEscapeOnRound.jsonl", COPY = "brain/flyEscapeCopyRound.jsonl", OPEN = "brain/flyEscapeOpenEyeRound.jsonl";
/** See the header. The draw k is the rounds' own number of a training; `draw` is the one shown first, the middle one of the 64 by when its trained fly jumps (the lower of the two middle ones): in round 37 for the
 *  held eye, in round 38 for the open one. A set's scene is the one its flies were trained in; the strike is the same strike in both, because the eye changes only what a fly is told. */
export const SETS = Object.freeze({
    held: Object.freeze({
        label: "stops at 29 degrees", scene: Object.freeze({ near: true }), stops: true, draw: 64,
        flies: Object.freeze([
            Object.freeze({ id: "trained", short: "trained", label: "trained by trial and error (round 36)", file: ON, late: 0, pick: (R, k) => R.find((r) => r.kind === "fly" && r.arm === "FINER" && r.k === k)?.weights }),
            Object.freeze({ id: "shown", short: "shown the jump", label: "shown the model's jump, with the model's short delay (round 37)", file: COPY, late: 2, pick: (R, k) => R.find((r) => r.kind === "draw" && r.k === k)?.taught?.DCOPY?.weights }),
            Object.freeze({ id: "model", short: "the model", label: "the published Giant Fiber model", model: Object.freeze({ volts: 1.2, tick: 0.01 }) }),
        ]),
    }),
    open: Object.freeze({
        label: "does not stop", scene: Object.freeze({ near: true, open: true }), stops: false, draw: 36,
        flies: Object.freeze([
            Object.freeze({ id: "trained", short: "trained", label: "trained by trial and error, with this eye (round 38)", file: OPEN, late: 0, pick: (R, k) => R.find((r) => r.kind === "finer" && r.k === k)?.weights }),
            Object.freeze({ id: "shown", short: "shown the jump", label: "shown the model's jump, with this eye and no delay (round 38)", file: OPEN, late: 0, pick: (R, k) => R.find((r) => r.kind === "draw" && r.k === k)?.shown?.weights }),
            Object.freeze({ id: "model", short: "the model", label: "the published Giant Fiber model, tuned for this eye", model: Object.freeze({ volts: 2.3, tick: 0.02 }) }),
        ]),
    }),
});
/** The files a set's flies are read from, each once. */
export const filesOf = (set) => [...new Set(SETS[set].flies.map((f) => f.file).filter(Boolean))];
/** The draws a set has: those every one of its trained flies has a record of. `files` is a Map from a file to its records. */
export function drawsIn(set, files) { const F = SETS[set].flies.filter((f) => f.file), all = new Set(files.get(F[0].file).map((r) => r.k)); return [...all].filter((k) => F.every((f) => f.pick(files.get(f.file), k))).sort((a, b) => a - b); }

export function circuitAct(weights, late = 0) {
    const net = new MaskedCircuitPolicy({ obsDim: 14, units: GFT.NEURON_ORDER.length, inputs: [...GFT.LC4.map((u) => [u, VISION.loom]), ...GFT.LPLC2.map((u) => [u, VISION.size])], edges: GFT.EDGES.map((e) => [e[0], e[1]]), outputs: [...GFT.GF], edgeStart: GFT.SYNAPSES.map((n) => n * VISION.gain), seed: 1 });
    const w = unpackWeights(weights); if (w.length !== net.getParams().length) throw new Error(`flyEscapeJump.circuitAct: ${w.length} weights, and the circuit takes ${net.getParams().length}`);
    net.setParams(w); let told = [];
    const act = (o) => {
        // a late fly hears the size and the looming rate of `late` ticks ago, and 0 until there are that many (tools/ship/flyEscapeCopy.mjs's Late)
        let x = o; if (o[10] === 0 || o[0] === 0) told = [];
        if (late && o[0] !== 0) { told.push([o[VISION.size], o[VISION.loom]]); if (told.length > late + 1) told.shift(); const then = told.length > late ? told[0] : [0, 0]; x = Float32Array.from(o); x[VISION.size] = then[0]; x[VISION.loom] = then[1]; }
        const a = net.act(x); act.said = a[0]; return a;
    };
    act.said = 0; return act;
}
/** The model's potential from a history of [degrees, degrees a second], newest last, each part at its own delay: tools/ship/flyEscapeGfModel.mjs's potentialOf, which a page cannot load. */
function potentialOf(hist, tick) {
    const n = hist.length, at = (j, d) => { const x = n - 1 - d / tick; if (x < 0) return null; const i = Math.floor(x), f = x - i; return i + 1 < n ? hist[i][j] * (1 - f) + hist[i + 1][j] * f : hist[i][j]; };
    const a1 = at(1, K.d1), a2 = at(0, K.d2), a3 = at(0, K.d3), a4 = at(0, K.d4);
    return K.W_LPLC2 * (a2 === null || a2 <= 0 ? 0 : K.C2 * Math.exp(-((Math.log(a2) - Math.log(K.C3)) ** 2) / (2 * K.C4 * K.C4))) + K.W_LC4 * (a1 === null ? 0 : K.C1 * a1)
        + K.W_i1 * (a3 === null ? 0 : K.C5 + K.C6 / (1 + Math.exp(-(a3 - K.C7) / K.C8))) + K.W_i2 * (a4 === null ? 0 : K.C9 * Math.exp(-((a4 - K.C10) ** 2) / (2 * K.C11 * K.C11)));
}
export function modelAct(volts, tick) {
    let hist = [], jumped = false;
    const act = (o) => {
        if (o[10] === 0 || o[0] === 0) { hist = []; jumped = false; act.said = -volts; }
        if (o[0] === 0) return [-1];
        hist.push([o[1] / 2 * DEG, o[2] / 20 * DEG / tick]); const v = potentialOf(hist, tick); act.said = v - volts;
        if (v >= volts) jumped = true;
        return [jumped ? 1 : -1];
    };
    act.said = -volts; return act;
}
export function actOf(fly, files, k) {
    if (fly.model) return modelAct(fly.model.volts, fly.model.tick);
    const w = fly.pick(files.get(fly.file) || [], k); if (!w) throw new Error(`flyEscapeJump.actOf: ${fly.file} holds no fly of draw ${k}`);
    return circuitAct(w, fly.late);
}

const never = () => [-1];
/** How high the fly is drawn n ticks after it jumped. */
export const LIFT = Object.freeze([0, 1.5, 2.5, 3.1, 3.4, 3.4, 3.1, 2.4, 1.3]);
export const sizeOf = (dist) => 2 * Math.atan(BIRD_RADIUS / dist) * DEG;
export function meet(act, seed, scene = {}) {
    const env = new EscapeEnv({ maxSteps: MAX_STEPS, takeoff: true, ...scene }), frames = []; let o = env.reset(seed), done = false, it = null, spawn = null, over = null, jump = null, on = [0, 0];
    const heading = Math.atan2(env.facing[1], env.facing[0]), q = env.plan;
    const snap = (mover) => frames.push({ t: env.t, x: env.x, z: env.z, heading, away: env.away, lift: LIFT[Math.min(env.away, AWAY)], fed: env.fed, caught: env.caught, gone: over !== null, mover, dist: mover ? Math.hypot(mover.x - env.x, mover.z - env.z) : null, told: it && over === null ? [o[1], o[2]] : null, said: null });
    snap(null);
    while (!done && (over === null || env.t < over + AFTER)) {
        const f = frames.at(-1), was = env.away > 0, at = it ? [it.x, it.z] : null, a = act(o); f.said = act.said ?? null;
        const r = env.step(a); o = r.obs; done = r.done;
        if (!was && env.away > 0 && !jump) jump = { t: f.t, dist: f.dist };
        if (over !== null) { const m = f.mover; snap({ kind: m.kind, x: m.x + on[0], z: m.z + on[1] }); continue; }   // drawn on: the scene has taken it away
        if (!it) { if (env.mover) { it = env.mover; spawn = env.t; } snap(it ? { kind: it.kind, x: it.x, z: it.z } : null); continue; }
        if (env.mover !== it) { over = env.t; const d = Math.hypot(it.x - at[0], it.z - at[1]) || 1; on = [(it.x - at[0]) / d * it.speed, (it.z - at[1]) / d * it.speed]; }
        snap({ kind: it.kind, x: it.x, z: it.z });
    }
    return { seed, plan: { w: q.w, d: q.d, hash: q.hash, cells: q.cells.map((c) => ({ x: c.x, y: c.y, z: c.z, id: c.id })), door: q.door.map((c) => ({ x: c.x, y: c.y, z: c.z })) }, food: [env.food[0], env.food[1]], kind: it ? it.kind : null, frames, jump, caught: env.caught, spawn, over };
}
/** Whether anything that flies in a meet touches a wall of the house on its way. */
export const throughHouse = (m) => { const walls = m.plan.cells.filter((c) => c.y <= 1); return m.frames.some((f) => f.mover && walls.some((c) => Math.hypot(Math.max(0, Math.abs(c.x - f.mover.x) - 0.5), Math.max(0, Math.abs(c.z - f.mover.z) - 0.5)) < BIRD_RADIUS)); };
/** See the header. */
export function strikeLives(n, from = 1) {
    const out = []; for (let seed = from; out.length < n; seed++) { const m = meet(never, seed); if (m.kind === "strike" && m.caught && !throughHouse(m)) out.push(seed); }
    return out;
}
/** See the header. `from` and `to` are the ticks the page plays: LEAD ticks before the catch, and until the last fly is back. */
export function meeting(set, files, k, seed) {
    const S = SETS[set]; if (!S) throw new Error(`flyEscapeJump.meeting: no set ${set} (the sets are ${Object.keys(SETS).join(", ")})`);
    const stay = meet(never, seed, S.scene); if (stay.kind !== "strike" || !stay.caught) throw new Error(`flyEscapeJump.meeting: the first visitor of life ${seed} is not a strike`);
    const contact = stay.over, meets = S.flies.map((fly) => ({ fly, ...meet(actOf(fly, files, k), seed, S.scene) })), first = Math.min(...meets.map((m) => (m.jump ? m.jump.t : contact)));
    return { set, k, seed, contact, from: Math.max(stay.spawn, Math.min(first - 3, contact - LEAD)), to: Math.max(...meets.map((m) => m.frames.at(-1).t)), stay, meets };
}
const mix = (a, b, f) => a + (b - a) * f;
/** See the header: a picture's frame at time u (ticks), the strike and the fly moved along between two ticks. After its last tick a meet stays as it is. */
export function between(m, u) {
    const last = m.frames.length - 1, x = Math.max(0, Math.min(last, u)), k = Math.floor(x), f = x - k, a = m.frames[k], b = m.frames[Math.min(last, k + 1)];
    return { ...a, lift: mix(a.lift, b.lift, f), mover: a.mover && b.mover ? { kind: a.mover.kind, x: mix(a.mover.x, b.mover.x, f), z: mix(a.mover.z, b.mover.z, f) } : a.mover };
}
/** The look of a meet at time u: an episode of one frame, for brain/flyEscapeShow.mjs's view3d and eyeView. */
export function lookAt(m, u) { return { plan: m.plan, food: m.food, frames: [between(m, u)] }; }
/** See the header: of the views across the strike's path, near and far side, low and high, the first that shows nearly as much of the fly and the strike as the best does. */
export function cameraFor(M) {
    const f = M.stay.frames[M.from], way = Math.atan2(f.mover.z - f.z, f.mover.x - f.x), at = [f.x + 1.2 * Math.cos(way), 1.1, f.z + 1.2 * Math.sin(way)], cams = [];
    for (const el of [0.3, 0.55, 0.85, 1.15]) for (const turn of [0.5, -0.5, 0.36, -0.36, 0.64, -0.64]) cams.push({ az: way + turn * Math.PI, el, dist: 5, fov: 0.9, at });
    const seen = cams.map((cam) => { let n = 0; for (const u of [M.contact - 5, M.contact - 3, M.contact - 1.5]) { const c = view3d(lookAt(M.stay, Math.max(M.from, u)), 0, cam, 64, 48).counts; n += Math.min(c.fly, 12) * 4 + Math.min(c.mover, 60); } return n; }), best = Math.max(...seen);
    return cams[seen.findIndex((n) => n >= 0.9 * best)];
}
/** Where a point lies on a picture of view3d's: [x, y] in pixels, or null behind the camera. */
export function spotOn(cam, width, height, [x, y, z]) {
    const [tx, ty, tz] = cam.at, ce = Math.cos(cam.el), se = Math.sin(cam.el), ca = Math.cos(cam.az), sa = Math.sin(cam.az), f = [-ce * ca, -se, -ce * sa], r = [sa, 0, -ca], up = [-se * ca, ce, -se * sa];
    const d = [x - tx - cam.dist * ce * ca, y - ty - cam.dist * se, z - tz - cam.dist * ce * sa], dot = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], deep = dot(f); if (deep <= 0.01) return null;
    const half = Math.tan(cam.fov / 2); return [(dot(r) / deep / half / (width / height) + 1) / 2 * width, (1 - dot(up) / deep / half) / 2 * height];
}
/** Each of a set's flies over many strikes: how far off the strike is when it jumps (the mean), and how many caught it. */
export function over(set, files, k, seeds) {
    return SETS[set].flies.map((fly) => { const v = seeds.map((s) => meet(actOf(fly, files, k), s, SETS[set].scene)), d = v.filter((m) => m.jump).map((m) => m.jump.dist); return { id: fly.id, strikes: seeds.length, jumped: d.length, dist: d.length ? d.reduce((a, b) => a + b, 0) / d.length : null, caught: v.filter((m) => m.caught).length }; });
}

/** See the header. */
export function saidJump(set) {
    const S = SETS[set], m = S.flies.find((f) => f.model).model, ms = Math.round(m.tick * 1000);
    return [
        "Three flies in the same life, so the same strike comes at each of them, at the same speed and from the same side. Each takes off when its own circuit says so. The ring on the ground is how near a strike has to come to catch a fly.",
        "A late jump is the better one, if it is in time. Every jump costs a fly eight ticks of feeding, and the next visitor sets out only when this one is gone, so a fly that waits longer has to jump fewer times in its life. "
            + (S.stops ? "The published model waits longest." : "On the mean the published model waits longest. Of the round's 64 trained flies 15 wait longer still, and 9 of those 15 are caught now and then."),
        S.stops ? "The dashed line is where the scene stops telling a fly how big the strike looks: at 29 degrees of its view, about two and a third cells away. From about there on the two numbers a fly is told do not change, and it remembers nothing, so a circuit has to jump as the strike crosses the line, if it is to jump at all. The model gets past that by hearing everything a moment late. The middle fly was given the same delay, two ticks, and shown the model's jump; the trained one has no delay."
            : "The strike is the same as with the other eye. Only what the flies are told is different: how big it looks, and how fast it grows, go on growing past 29 degrees until it is there. So a circuit that remembers nothing can wait for it. The trained fly learned with this eye from nothing, and neither of the two has a delay. Over the round's 64 draws the flies trained with this eye jump at 1.43 cells on the mean, where those trained with the other go at 2.56, and each of the 64 scores higher than the other eye's fly of the same draw on the same lives.",
        `Slowed down: the model takes a tick for ${{ 10: "a hundredth of a second", 20: "two hundredths of a second" }[ms]}.`,
        "Drawn and not in the scene: how high a fly goes, and where the strike goes once the fly has left. The scene only knows that the fly is out of reach for eight ticks, and it takes the strike away. It also lets a strike come through the house; those are left out here, because nobody could see them coming.",
        "The trained fly and the one shown the jump are the same small network of 42 cells, wired as the fruit fly's Giant Fiber circuit, with different weights. None of this is a fly's nervous system at work.",
    ];
}
