// WebGLEngine/brain/flyAdaptRuns.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyAdapt-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 27.
//
// DOES THE GARDEN'S FLY SEE MORE WITH AN EYE THAT GETS USED TO LIGHT? Every flight is drawn once and read twice, by the page's fly as it is and by the same fly behind brain/flyAdapt.mjs's eye, so the two are told apart by the eye alone.
// tools/ship/flyRoamRun.mjs --round 27 runs them. Pure: no node import, no DOM.
"use strict";
import * as W from "./flyWide.mjs";
import { flightRows } from "./flyRain.mjs";
import { ROAM_RUNS, stretchOf } from "./flyRoamRuns.mjs";
import { cloudScene, CLOUD_RUNS } from "./flyClouds.mjs";
import { HARD_RUNS, hardJobs, hardFlight, readHard } from "./flyHard.mjs";
import { BLIND_RUNS, sitBy, turnBy, pauseOf, startlesOf, inGoodTime } from "./flyBlind.mjs";
import { LASTS } from "./flyLasts.mjs";
import { adapted } from "./flyAdapt.mjs";

const from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));
/** Section 27.3's choices. */
export const ADAPT_RUNS = Object.freeze({
    wind: BLIND_RUNS.wind, below: from(1454, 40), ways: BLIND_RUNS.ways, level: from(1494, 8), sides: BLIND_RUNS.sides, sit: from(1502, 12), frames: 1000, turn: from(1514, 12), calm: from(1526, 6), cloud: from(1532, 16), pale: from(1548, 10), share: 0.2, earlier: 1558,   // the first garden of each kind; frames of a sit; how much of its contrast a pale one keeps
});
/** Section 27.4's bounds. */
export const ADAPT_BOUNDS = Object.freeze({ below: 33, more: 3, comes: 1, width: 4, pale: 0 });

/** Every registered flight. CLOUD: the sun goes or comes back fastest just as the attacker arrives, or with nobody there. EARLIER: one each of section 22's earlier kinds, in gardens of their own. */
export function adaptJobs(q = ADAPT_RUNS) {
    const on = { wind: q.wind, seat: "end" }, way = (i) => q.ways[i % q.ways.length], old = hardJobs({ ...HARD_RUNS, before: q.earlier }).filter((j) => j.set === "BEFORE");
    return [...q.below.map((seed, i) => ({ set: "BELOW", seed, ...on, az: way(i)[0], el: way(i)[1] })), ...q.level.map((seed, i) => ({ set: "LEVEL", seed, ...on, az: q.sides[i % q.sides.length], el: 0 })), ...q.sit.map((seed) => ({ set: "SIT", seed, ...on, frames: q.frames })),
        ...q.turn.map((seed, i) => ({ set: "TURN", seed, steps: true, after: BLIND_RUNS.after[i % 3], begin: BLIND_RUNS.begins[Math.floor(i / 3) % 3] })), ...q.calm.map((seed, i) => ({ set: "CALM", seed, steps: true, begin: BLIND_RUNS.begins[i % 3] })),
        ...q.cloud.map((seed, i) => ({ set: "CLOUD", seed, on: "ground", cover: 0.5, U: CLOUD_RUNS.high, edge: i % 2 ? "rise" : "fall", kind: i % 4 < 2 ? "loom" : "alone" })), ...q.pale.map((seed, i) => ({ set: "PALE", seed, ...on, az: q.sides[i % q.sides.length], el: i % 2 ? 30 : 0 })), ...old.map((j) => ({ ...j, set: "EARLIER" }))];
}
/** What the earlier kinds are: does a dark attacker come in it (then it is to be fled from in time), or nobody, or something that is not to be fled from? */
export const COMES = Object.freeze(["SHADE", "SHADE LEFT", "SHADE GUSTY", "DIVE", "PERCH LOOM", "FAST", "BELOW", "AROUND", "AGAIN", "SUN OUT", "COME"]), SAME = Object.freeze(["PALE", "LIGHT"]);
/** How a flight counts: "comes", "quiet" (every startle is a false one), or "told" (told, in no forecast: a grey attacker in rain and light ones, which the fly may leave or not). */
export const countsAs = (job) => { const x = job.was ? job.was.set : null; return job.set === "PALE" ? "pale" : x ? (COMES.includes(x) ? "comes" : SAME.includes(x) ? "told" : "quiet") : job.set === "SIT" || job.set === "CALM" || (job.set === "CLOUD" && job.kind === "alone") ? "quiet" : "comes"; };

/** turnBy's scene of the job's garden, or where its fly makes no such turn, or too early, of the one 200 further on, and so on: { ...scene, garden (the one it came to) }. */
export function nextTurn(kit, job, turn = turnBy, tries = 10) { for (let i = 0, last; ; i++) { const garden = job.seed + 200 * i; try { return { ...turn(kit, { ...job, seed: garden }), garden }; } catch (e) { last = e; if (i + 1 >= tries || !/makes no such turn|comes too early/.test(last.message)) throw last; } } }
/** One flight drawn: { rows, values, turns, pause, garden (a turn's, null else) }. `see`: draws a scene, flyWide's sceneValues or for a gate what stands in for it. */
export function adaptFlight(kit, job, q = ADAPT_RUNS, { see = (A, only) => W.sceneValues({ E: kit.E }, A, { only }), earlier = hardFlight, turn = turnBy } = {}) {
    if (job.was) { const f = earlier(kit, { ...job, set: "BEFORE" }); return { rows: f.rows, values: Object.values(f.views)[0], turns: f.turns, pause: f.from }; }
    if (job.set === "CLOUD") { const A = cloudScene(kit.home, job); return { rows: A.rows, values: see(A, null), turns: null, pause: BLIND_RUNS.pause }; }
    if (!job.seat) { const { A, only, turns, garden } = nextTurn(kit, job, turn); return { garden, rows: only.map((k) => A.rows[k]), values: see(A, only), turns, pause: BLIND_RUNS.pause }; }
    const { A } = sitBy(kit.home, job), dark = see(A, null), pause = pauseOf(job); if (job.set !== "PALE") return { rows: A.rows, values: dark, turns: null, pause };
    const nobody = see({ ...A, at: (k) => ({ ...A.at(k), ball: null, shade: null }) }, null); return { rows: A.rows, values: nobody.map((v, k) => v.map((x, c) => x + q.share * (dark[k][c] - x))), turns: null, pause };
}
export const EYES = Object.freeze({ "as it is": (v) => v, "gets used": (v) => adapted(v) });
/** One flight's line: { ...job, garden, n, from, eyes: { "as it is", "gets used": { RIGHT, LEFT: [[frame, width or null], ..] of the Giant Fiber's spikes } } }. */
export function runAdapt(kit, job, q = ADAPT_RUNS, how = {}) {
    const { rows, values, turns, pause, garden = null } = adaptFlight(kit, job, q, how), n = rows.length, eyes = {};
    for (const [name, eye] of Object.entries(EYES)) { const v = eye(values); eyes[name] = {}; for (const [side, screen] of Object.entries(kit.screens)) { const [r] = readHard(screen, v, { turns, pauses: [pause], rules: { LASTS } }); eyes[name][side] = r.LASTS.map((k) => { const b = rows[Math.min(k, n - 1)]; return [k, b ? Math.round(10 * b.theta) / 10 : null]; }); } }
    return { ...job, garden, n, from: pause, eyes };
}
const mid = (l) => { const s = [...l].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN; };
/** { id: { held (null when flights are missing), said } } for U1 to U6. */
export function scoreAdapt(rows, q = ADAPT_RUNS, b = ADAPT_BOUNDS) {
    const jobs = adaptJobs(q), all = rows.filter(Boolean), names = Object.keys(EYES), out = {}, by = (r, e) => ({ ...r, seen: r.eyes[e] }), is = (f) => all.filter(f), want = (f) => jobs.filter(f).length, timely = (l) => names.map((e) => l.filter((r) => inGoodTime(by(r, e))).length), starts = (l) => names.map((e) => l.reduce((n, r) => n + startlesOf(by(r, e)).length, 0));
    const put = (id, f, test) => { const l = is(f), r = test(l); out[id] = { held: l.length === want(f) ? r[0] : null, said: `${r[1]} (${l.length} flights)` }; }, two = (x) => `as it is ${x[0]}, gets used ${x[1]}`;
    put("U1", (r) => r.set === "BELOW", (l) => { const t = timely(l); return [t[1] >= b.below && t[1] >= t[0] + b.more, `from below, in time: ${two(t)}`]; });
    put("U2", (r) => countsAs(r) === "comes" && r.set !== "BELOW", (l) => { const t = timely(l); return [t[1] >= t[0] - b.comes, `every other way a dark one comes, in time: ${two(t)}`]; });
    put("U3", (r) => countsAs(r) === "quiet", (l) => { const t = starts(l); return [t[1] <= t[0], `nobody comes, or something that is not to be fled from, startles: ${two(t)}`]; });
    put("U4", (r) => r.set === "CLOUD" && r.kind === "loom", (l) => { const t = timely(l); return [t[1] >= t[0], `as the sun goes or comes back, in time: ${two(t)}`]; });
    put("U5", (r) => countsAs(r) === "comes", (l) => { const both = l.filter((r) => names.every((e) => inGoodTime(by(r, e)))), w = names.map((e) => mid(both.map((r) => startlesOf(by(r, e))[0][1]))); return [w[1] - w[0] <= b.width, `how wide the attacker is when it is fled from, degrees, in the ${both.length} both saw in time: ${two(w)}`]; });
    put("U6", (r) => r.set === "PALE", (l) => { const t = timely(l); return [t[1] >= t[0] + b.pale, `a fifth of the contrast, in time: ${two(t)}`]; });
    return out;
}
/** Section 27.5: whether the page's fly gets this eye. */
export function eyeTaken(rows, q = ADAPT_RUNS, b = ADAPT_BOUNDS) { const s = scoreAdapt(rows, q, b); return s.U1.held === true && s.U2.held === true && s.U3.held === true; }
