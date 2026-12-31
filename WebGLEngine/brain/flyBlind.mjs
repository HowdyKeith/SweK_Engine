// WebGLEngine/brain/flyBlind.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyBlind-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 25 (committed at 4afd8d4e6, before this file existed).
//
// THE FLY'S BLIND SPOTS. Two ways to mend what section 22 left: the roaming fly turns in small steps with rests between them, so that its looming cells, which start afresh in every step of a quick turn, get time to see; and the sitting fly's seat is the end of its limb, where the limb is no longer
// under it. Here are both, the flights that try them, and what the page takes. tools/ship/flyRoamRun.mjs --round 25 runs them. Pure: no node import, no DOM.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as W from "./flyWide.mjs";
import * as S from "../world/swayTree.mjs";
import { flightRows } from "./flyRain.mjs";
import { ROAM, roamPose } from "./flyRoam.mjs";
import { ROAM_RUNS, gardenOf, filmOf, startLife } from "./flyRoamRuns.mjs";
import { readHard } from "./flyHard.mjs";
import { LASTS } from "./flyLasts.mjs";

const DEG = Math.PI / 180, from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));
/** Small steps: after so many degrees of quick turn a rest of so many ticks. */
export const STEPS = Object.freeze({ by: 15, still: 8 });
/** At the end of the limb nothing counts for so many frames. */
export const END_PAUSE = 40;
/** Section 25.3's choices. */
export const BLIND_RUNS = Object.freeze({
    rays: 64, cover: 0.7, wind: 10, pause: 25, start: 20, roams: Object.freeze({ wind: ROAM_RUNS.wind, start: ROAM_RUNS.start }),   // looks a lens; the page's clouds; m/s for the sitting fly; frames that do not count; s into the garden's weather; the roaming fly has section 17's own wind and start (25.7)
    turn: from(1345, 12), after: Object.freeze([-8, 0, 6]), begins: Object.freeze([700, 2000, 3500]), least: Object.freeze([60 * DEG, 8]), within: 9000, up: 15, draw: 96,   // frames from the turn's end to the arrival; the tick after which the turn is looked for; how far it is and how many quick ticks it has at least; degrees up; the first frame that is drawn
    calm: from(1357, 12), lead: 50, tail: 40, day: from(1369, 6), ticks: 9000,
    below: from(1375, 10), ways: Object.freeze([[0, -30], [60, -45], [0, -45], [-60, -45], [30, -60], [90, -45], [-30, -60], [-90, -45], [120, -30], [-120, -30]]), level: from(1385, 4), sides: Object.freeze([60, -60, 30, -30]), sit: from(1389, 6), frames: 1000, breeze: 5,
});

/**
 * A fly's steps with rests in its quick turns. S: its state (brain/flyRoam.mjs); go(...): one tick of it. After `by` degrees of quick turn without a break the next `still` calls leave it as it is, with S.turned 0.
 * { step(...) -> S, free(): ends a rest and forgets the turn so far, resting() }
 */
export function inSteps(S, go, { by, still } = STEPS) {
    let rest = 0, far = 0; const line = by * DEG - 1e-9;
    return { step(...a) { if (rest > 0) { rest--; S.turned = 0; return S; } go(...a); const t = Math.abs(S.turned); if (t > ROAM.turn) { far += t; if (far >= line) { rest = still; far = 0; } } else far = 0; return S; }, free() { rest = far = 0; }, resting: () => rest > 0 };
}
/** createRoamer's fly, turning in small steps: { S, step(ring, wind), startle(side) }, to be handed to createGuest in its place. A jump ends a rest at once. */
export function stepping(roamer, how = STEPS) { const s = inSteps(roamer.S, roamer.step, how); return { S: roamer.S, step: s.step, startle(side) { const jumps = roamer.startle(side); if (jumps) s.free(); return jumps; } }; }

/** The last piece of the limb the fly sits on. */
export function endOf(tree) { const i = S.perchOf(tree); return tree.branches.find((b) => b.pieces.includes(i)).pieces.at(-1); }
/** The seat at the far end of that piece, as perchFrame gives its own: { eye, forward, up }. */
export function endFrame(A, t, i = endOf(A.tree)) { const f = S.perchFrame(A, t, i), far = A.tree.wood[i].len / 2; return { ...f, eye: f.eye.map((x, k) => x + f.forward[k] * far) }; }

/** The first quick turn of a life from tick `begin` on that is far enough: { first, last (its first and last quick tick), a (how far, radians, left positive), q (how many quick ticks) }. turned(k): the turn of tick k. Quick ticks with no more than `still` + 1 others between them are one turn. */
export function turnFrom(turned, begin, q = BLIND_RUNS, gap = STEPS.still + 1) {
    let run = null; for (let k = 0; k < q.within; k++) { const t = turned(k); if (Math.abs(t) > ROAM.turn) { run ||= { first: k, last: k, a: 0, q: 0 }; run.a += t; run.q++; run.last = k; } else if (run && k - run.last > gap) { if (run.first >= begin && Math.abs(run.a) >= q.least[0] && run.q >= q.least[1]) return run; run = null; } }
    return null;
}
/** TURN and CALM: the scene of a roaming fly round a quick turn, { A, only (the frames that are drawn), turns, found }. job = { seed, begin, steps, after (none: nobody comes) }. life: startLife, or for a gate what stands in for it. */
export function turnBy(kit, job, q = BLIND_RUNS, life = startLife) {
    const { G, roamer, tick } = life(kit, { seed: job.seed, cover: q.cover, wind: q.roams.wind, arm: "KEEPS", steady: true }), s = roamer.S, path = [], one = job.steps ? inSteps(s, tick).step : (k) => { tick(k); return s; };
    const at = (k) => { while (path.length <= k) { path.push({ P: roamPose(kit.home, s), turned: s.turned }); one(path.length - 1); } return path[k]; }, found = turnFrom((k) => at(k).turned, job.begin, q); if (!found) throw new Error(`turnBy: the fly of garden ${job.seed} makes no such turn`);
    const comes = job.after !== undefined, R = flightRows("loom"), last = R.length - 1, first = comes ? found.last + job.after - last : found.first - q.lead, n = comes ? R.length : found.last - first + q.tail + 1; if (first < 0) throw new Error(`turnBy: the turn of garden ${job.seed} comes too early`); at(first + n);
    // it comes from half the turn's angle to the right of where the fly is turned afterwards (to the left after a turn to the right); where it arrives before the turn's end, what is left of the turn is added
    const az = 5 * Math.round(found.a / 2 / DEG / 5), left = comes && job.after < 0 ? path.slice(found.last + job.after + 1, found.last + 1).reduce((x, p) => x + p.turned, 0) / DEG : 0, rows = comes ? R.map((r) => r && { ...r, az: az - left, el: q.up }) : Array(n).fill(null);
    const A = filmOf(G, { rows, poseAt: (k) => path[first + k].P, time: (k) => q.roams.start + (first + k) * 0.01, facing: comes ? Math.min(last, last - job.after) : 0, wind: q.roams.wind, flower: kit.flower }), only = [...rows.keys()].slice(comes ? q.draw : 0);
    return { A, only, turns: only.map((k) => path[first + k].turned), found: { az: comes ? az : null, turn: [found.first - first - only[0], found.last - first - only[0], Math.round(found.a / DEG), found.q] } };
}
/** BELOW, LEVEL and SIT: the scene of a fly on its limb. job = { seed, wind, seat ("end" or "limb"), az, el, frames }. */
export function sitBy(home, job, q = BLIND_RUNS) {
    const G = gardenOf(home, job.seed, { cover: q.cover, wind: job.wind }), i = job.seat === "end" ? endOf(G.tree) : S.perchOf(G.tree), frame = job.seat === "end" ? endFrame : S.perchFrame, rest = V.makePose(frame(S.windOn(G.tree, { speed: 0, toward: G.toward }), 0, i)), time = (k) => q.start + k * 0.01;
    const rows = job.az === undefined ? Array(job.frames).fill(null) : flightRows("loom").map((r, k) => (k < 50 ? null : { ...r, az: job.az, el: job.el })); return { A: filmOf(G, { rows, poseAt: (k) => (k === "rest" ? rest : V.makePose(frame(G.blow, time(k), i))), time, facing: "rest", wind: job.wind }), G, rest };
}
/** DAY: a life in which nobody comes: how many flowers it visits and how far from home it is, cm, each time it stops there. */
export function dayOf(kit, job, q = BLIND_RUNS, life = startLife) { const { roamer: { S: s }, tick } = life(kit, { seed: job.seed, cover: q.cover, wind: q.roams.wind, arm: "KEEPS", steady: true }), one = job.steps ? inSteps(s, tick).step : tick; for (let k = 0; k < job.frames; k++) one(k); return { ...job, n: job.frames, visits: s.visits.length, homes: s.homes.map((x) => Math.round(100 * x) / 100) }; }

/** Every registered flight. */
export function blindJobs(q = BLIND_RUNS) {
    const both = [true, false], seats = ["end", "limb"], on = { wind: q.wind };
    return [...q.turn.flatMap((seed, i) => both.map((steps) => ({ set: "TURN", seed, steps, after: q.after[i % 3], begin: q.begins[Math.floor(i / 3) % 3] }))), ...q.calm.map((seed, i) => ({ set: "CALM", seed, steps: true, begin: q.begins[i % 3] })), ...q.day.flatMap((seed) => both.map((steps) => ({ set: "DAY", seed, steps, frames: q.ticks }))),
        ...q.below.flatMap((seed, i) => seats.map((seat) => ({ set: "BELOW", seed, seat, ...on, az: q.ways[i][0], el: q.ways[i][1] }))), ...q.level.map((seed, i) => ({ set: "LEVEL", seed, seat: "end", ...on, az: q.sides[i], el: 0 })), ...q.sit.flatMap((seed) => [...seats.map((seat) => ({ set: "SIT", seed, seat, ...on, frames: q.frames })), { set: "SIT", seed, seat: "end", wind: q.breeze, frames: q.frames }])];
}
/** One flight's line: { ...job, found, n, from (the first frame that counts), seen: { RIGHT, LEFT: [[frame, width or null], ..] of the Giant Fiber's spikes } }; a DAY's is dayOf's. see: draws a scene, flyWide's sceneValues or for a gate what stands in for it. */
export function runBlind(kit, job, q = BLIND_RUNS, { see = (A, only) => W.sceneValues({ E: kit.E }, A, { only }), life = startLife } = {}) {
    if (job.set === "DAY") return dayOf(kit, job, q, life); const { A, only = null, turns = null, found = null } = job.seat ? sitBy(kit.home, job, q) : turnBy(kit, job, q, life), rows = only ? only.map((k) => A.rows[k]) : A.rows, values = see(A, only), n = rows.length, pause = pauseOf(job, q), seen = {};
    for (const [side, screen] of Object.entries(kit.screens)) { const [r] = readHard(screen, values, { turns, pauses: [pause], rules: { LASTS } }); seen[side] = r.LASTS.map((k) => { const b = rows[Math.min(k, n - 1)]; return [k, b ? Math.round(10 * b.theta) / 10 : null]; }); } return { ...job, found, n, from: pause, seen };
}
export const pauseOf = (job, q = BLIND_RUNS) => (job.seat === "end" ? END_PAUSE : q.pause);

/** The registered bounds (section 25.4), in the forecasts' order. */
export const BLIND_BOUNDS = Object.freeze({ steps: 11, whole: 2, calm: 1, visits: 0.8, homes: 0.5, limb: 3, limbNow: 1, side: 5, level: 4, sits: 2, breeze: 1 });
/** Startles: runs of spikes of either eye with more than 20 frames between them, as the page counts its escapes: [[frame, width], ..]. */
export function startlesOf(row) { const all = [...row.seen.RIGHT, ...row.seen.LEFT].sort((a, b) => a[0] - b[0]), out = []; let last = -Infinity; for (const s of all) { if (s[0] - last > 20) out.push(s); last = s[0]; } return out; }
/** The first counted startle comes with the attacker 10 to 70 degrees wide. */
export const inGoodTime = (row) => { const [s] = startlesOf(row); return !!s && s[1] !== null && s[1] >= 10 && s[1] <= 70; };
const mid = (l) => { const s = [...l].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN; }, sum = (l, f) => l.reduce((a, r) => a + f(r), 0);
/** { id: { held (null when flights are missing), said } } for B1 to B11. */
export function scoreBlind(rows, q = BLIND_RUNS, b = BLIND_BOUNDS) {
    const all = rows.filter(Boolean), out = {}, is = (set, f = () => true) => all.filter((r) => r.set === set && f(r)), timely = (l) => l.filter(inGoodTime).length, put = (id, l, n, held, said) => { out[id] = { held: l.length === n ? held : null, said: `${said} (${l.length} flights)` }; }, limb = (r) => Math.abs(r.az) <= 30, T = q.turn.length;
    { const l = is("TURN", (r) => r.steps); put("B1", l, T, timely(l) >= b.steps, `small steps, in time: ${timely(l)}`); } { const l = is("TURN", (r) => !r.steps && r.after <= 0); put("B2", l, (T * 2) / 3, timely(l) <= b.whole, `the turn as it is, before its end or at it, in time: ${timely(l)}; 0.06 s after it: ${timely(is("TURN", (r) => !r.steps && r.after > 0))}`); }
    { const l = is("CALM"), n = l.filter((r) => startlesOf(r).length).length; put("B3", l, q.calm.length, n <= b.calm, `small steps and nobody comes, false: ${n}`); }
    { const l = is("DAY"), of = (steps) => l.filter((r) => r.steps === steps), v = [true, false].map((s) => sum(of(s), (r) => r.visits)), h = [true, false].map((s) => mid(of(s).flatMap((r) => r.homes))); put("B4", l, 2 * q.day.length, v[0] >= b.visits * v[1], `flowers visited, small steps and as it is: ${v.join(" and ")}`); put("B5", l, 2 * q.day.length, h[0] <= h[1] + b.homes, `cm from home, the median: ${h.map((x) => x.toFixed(2)).join(" and ")}`); }
    const below = (seat, f) => is("BELOW", (r) => r.seat === seat && f(r)), nl = q.ways.filter(([az]) => Math.abs(az) <= 30).length;
    { const l = below("end", limb); put("B6", l, nl, timely(l) >= b.limb, `from under the branch, at the limb's end, in time: ${timely(l)}`); } { const l = below("limb", limb); put("B7", l, nl, timely(l) <= b.limbNow, `and at the seat as it is: ${timely(l)}`); }
    { const l = below("end", (r) => !limb(r)); put("B8", l, q.ways.length - nl, timely(l) >= b.side, `from below at the sides, at the limb's end, in time: ${timely(l)}; at the seat as it is: ${timely(below("limb", (r) => !limb(r)))}`); }
    { const l = is("LEVEL"); put("B9", l, q.level.length, timely(l) >= b.level, `level, at the limb's end, in time: ${timely(l)}`); }
    { const l = is("SIT", (r) => r.seat === "end" && r.wind === q.wind), n = sum(l, (r) => startlesOf(r).length); put("B10", l, q.sit.length, n <= b.sits, `ten seconds and nobody comes, startles at the limb's end: ${n}; at the seat as it is: ${sum(is("SIT", (r) => r.seat === "limb"), (r) => startlesOf(r).length)}`); }
    { const l = is("SIT", (r) => r.wind === q.breeze), n = sum(l, (r) => startlesOf(r).length); put("B11", l, q.sit.length, n <= b.breeze, `and at the limb's end in half the wind: ${n}`); } return out;
}
/** Section 25.5: what the page takes: { steps, end }. */
export function blindTakes(rows, q = BLIND_RUNS, b = BLIND_BOUNDS) { const s = scoreBlind(rows, q, b), held = (...ids) => ids.every((id) => s[id].held === true); return { steps: held("B1", "B3", "B4"), end: held("B6", "B8", "B10") }; }
