// WebGLEngine/brain/flySurgeRuns.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySurge-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md sections 33 and 34.
//
// SECTION 33'S RUNS: the fly that follows a smell (brain/flySurge.mjs), without a picture (flyBlind: nothing but the fly, the smell and the birch) and with its eyes open in the rain garden's own loop, by 14a's answer key (runSurge).
// Section 34's runs (FAIR) are at the foot. tools/ship/flySurgeRun.mjs runs them. Units: cm, ticks of 10 ms. Pure: no node import, no DOM.
"use strict";
import * as V from "./flyEngineView.mjs";
import { treeBy, windToward, SWAY_RUNS } from "./flySway.mjs";
import { poseTree, windOn } from "../world/swayTree.mjs";
import { nearestPart } from "./flyFlight.mjs";
import { FLIGHT_RUNS, gardenFor, keyValues } from "./flyFlightRuns.mjs";
import * as N from "./flySurge.mjs";

const DT = 0.01, from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));
/** Section 33.3's choices. */
export const SURGE_RUNS = Object.freeze({ rays: FLIGHT_RUNS.rays, open: from(2001, 400), ticks: 2500, soon: 1000, wild: 0.4, dry: from(2001, 6), wet: from(2007, 6), rain: 25, birches: 16, birchFrom: 3001, birchTicks: 1500, trunk: 90, off: 190, touch: FLIGHT_RUNS.touch });
/** Where a seed's source is and how far downwind the fly begins: in the middle of the garden, or SURGE_RUNS.trunk upwind of the birch's trunk. */
export function layOut(seed, tree = null, q = SURGE_RUNS) { const toward = windToward(seed); return { seed, toward, source: tree ? [tree.at[0] - q.trunk * toward[0], tree.at[1] - q.trunk * toward[1]] : [0, 0], off: tree ? q.off : N.SURGE.off }; }
const two = (x) => Math.round(100 * x) / 100, rowOf = (job, S, k, touched) => ({ ...job, found: S.found, touched, flown: k, near: two(S.near), met: S.met, casts: S.casts, eyes: S.turns.filter((t) => t[1] !== "smell") });
const noseOf = (job) => ({ nose: job.fly, q: job.gusts ? { ...N.SURGE, gusts: job.gusts } : N.SURGE });

/** One flight without a picture, and without the garden: the same line as runSurge's with the eyes shut. */
export function flyBlind(job, q = SURGE_RUNS) {
    const tree = job.set === "BIRCH" ? treeBy(V.makePose(), job.seed, SWAY_RUNS.mid) : null, blow = tree && windOn(tree, { speed: N.SURGE.wind, toward: windToward(job.seed) }), f = N.createSurger({ ...layOut(job.seed, tree, q), ...noseOf(job) }); let k = 0, touched = null;
    for (; k < job.ticks && touched === null && f.S.found === null; k++) { const g = f.step({ t: (k + 1) * DT }); if (tree && nearestPart(poseTree(blow, (k + 1) * DT), g.P.eye) < q.touch) touched = k; } return rowOf(job, f.S, k, touched);
}
/** One flight in the garden's own loop. see: what gives the eyes' values; null: 14a's answer key; false: the eyes stay shut. */
export async function runSurge(kit, job, see = null, q = SURGE_RUNS) {
    const none = new Float64Array(kit.eye.n), tree = job.set === "BIRCH", a = gardenFor(kit, { seed: job.seed, tree, rate: job.rate || 0 }, see === false ? () => none : see || keyValues(kit), { ...FLIGHT_RUNS, wind: N.SURGE.wind });
    const f = N.createSurger({ ...layOut(job.seed, a.state.tree, q), ...noseOf(job), eye: see === false ? null : kit.eye }); a.setGuest(f); let k = 0, touched = null;
    for (; k < job.ticks && touched === null && f.S.found === null; k++) { await a.step(); if (tree && nearestPart(poseTree(a.state.blow, a.state.t), a.state.P.eye) < q.touch) touched = k; } return rowOf(job, f.S, k, touched);
}
/** The first SURGE_RUNS.birches seeds from birchFrom on whose flight without a picture touches the birch. */
export function birchSeeds(q = SURGE_RUNS) { const out = []; for (let seed = q.birchFrom; out.length < q.birches; seed++) { if (seed >= q.birchFrom + 200) throw new Error("birchSeeds: too few gardens in 200"); if (flyBlind({ set: "BIRCH", seed, fly: "LAG", ticks: q.birchTicks }, q).touched !== null) out.push(seed); } return out; }
/** Every registered run, in the record's order. eyes: whether they are open. */
export function surgeJobs(seeds = birchSeeds(), q = SURGE_RUNS) {
    const each = (set, fly, more = {}) => q.open.map((seed) => ({ set, seed, fly, ticks: q.ticks, ...more }));
    return [...["LAG", "EAGER", "NOCAST", "NOSMELL", "SEES"].flatMap((fly) => each("OPEN", fly)), ...["LAG", "EAGER"].flatMap((fly) => each("WILD", fly, { gusts: q.wild })),
        ...q.dry.map((seed) => ({ set: "EYES", seed, fly: "LAG", ticks: q.ticks, rate: 0 })), ...q.wet.map((seed) => ({ set: "EYES", seed, fly: "LAG", ticks: q.ticks, rate: q.rain })), ...seeds.map((seed) => ({ set: "BIRCH", seed, fly: "LAG", ticks: q.birchTicks, rate: 0 }))];
}
/** One registered run: its eyes are open in EYES and BIRCH. */
export const runJob = async (kit, job) => (job.set === "EYES" || job.set === "BIRCH" ? runSurge(kit, job) : flyBlind(job));

/** Section 33.4's lines. */
export const SURGE_BOUNDS = Object.freeze({ lag: 240, nocast: 60, more: 60, sooner: 60, past: 0.85, sees: 360, seesSooner: 100, wild: 160, turned: 3, open: 6, touch: 11, round: 3 });
/** Section 33.4: { id: { held (null when its runs are not all there), said } }, and the claims as `surge` and `wait`. */
export function scoreSurges(rows, jobs = surgeJobs(), q = SURGE_RUNS, b = SURGE_BOUNDS) {
    const is = (w) => (r) => r && r.set === w[0] && r.fly === w[1], of = (w) => rows.filter(is(w)), got = (a) => a.filter((r) => r.found !== null).length, soon = (a) => a.filter((r) => r.found !== null && r.found < q.soon).length, out = {};
    const put = (id, sets, f) => { const whole = sets.every((w) => of(w).length > 0 && of(w).length === jobs.filter(is(w)).length), [held, said] = whole ? f(...sets.map(of)) : [null, "NOT READ"]; out[id] = { held, said }; };
    const LAG = ["OPEN", "LAG"], EAGER = ["OPEN", "EAGER"], SEES = ["OPEN", "SEES"], EYES = ["EYES", "LAG"], BIRCH = ["BIRCH", "LAG"];
    put("P1", [LAG], (a) => [got(a) >= b.lag, `LAG finds the source in ${got(a)} of ${a.length}`]); put("P2", [["OPEN", "NOCAST"]], (a) => [got(a) <= b.nocast, `NOCAST in ${got(a)}`]); put("P3", [["OPEN", "NOSMELL"]], (a) => [got(a) === 0, `NOSMELL in ${got(a)}`]);
    put("P4", [LAG, EAGER], (a, e) => [got(e) - got(a) >= b.more, `in 25 s EAGER ${got(e)}, LAG ${got(a)}`]); put("P5", [LAG, EAGER], (a, e) => [soon(a) - soon(e) >= b.sooner, `within 10 s LAG ${soon(a)}, EAGER ${soon(e)}`]);
    put("P6", [LAG], (a) => { const m = a.filter((r) => r.found === null), n = m.filter((r) => r.near < N.SURGE.sees).length; return [m.length > 0 && n >= b.past * m.length, `${n} of LAG's ${m.length} misses came within ${N.SURGE.sees} cm`]; });
    put("P7", [SEES], (a) => [got(a) >= b.sees, `SEES finds it in ${got(a)}`]); put("P8", [SEES, EAGER], (a, e) => [soon(a) - soon(e) >= b.seesSooner, `within 10 s SEES ${soon(a)}, EAGER ${soon(e)}`]);
    put("W1", [["WILD", "LAG"]], (a) => [got(a) >= b.wild, `gusts doubled: LAG ${got(a)}`]); put("W2", [["WILD", "LAG"], ["WILD", "EAGER"]], (a, e) => [got(e) > got(a), `gusts doubled: EAGER ${got(e)}, LAG ${got(a)}`]);
    const turned = (a) => a.filter((r) => r.eyes.length).length, touched = (a) => a.filter((r) => r.touched !== null).length; put("E1", [EYES], (a) => [turned(a) <= b.turned, `the eyes turn it in ${turned(a)} of ${a.length} flights in open air`]);
    put("E2", [EYES], (a) => [got(a) >= b.open, `with them open it finds the source in ${got(a)} of ${a.length}`]); put("B1", [BIRCH], (a) => [touched(a) <= b.touch, `it touches the birch in ${touched(a)} of ${a.length}`]); put("B2", [BIRCH], (a) => [got(a) <= b.round, `and finds the source in ${got(a)}`]);
    const h = (id) => out[id].held, say = (held) => (held === null ? "UNDECIDED" : held ? "SUPPORTED" : "REFUTED"), claim = (id, name, ids, f) => { const w = ids.map(h), held = w.includes(null) ? null : f(w); out[id] = { held, said: `${name} ${w.includes(null) ? "NOT READ" : say(held)}` }; };
    claim("surge", "SURGE-AND-CAST", ["P1", "P2", "E2"], (w) => { const lost = w.filter((x) => !x).length; return lost === 0 ? true : lost >= 2 ? false : null; }); claim("wait", "THE WAIT PAYS", ["P5", "P7", "P8"], (w) => (!w[0] ? false : w[1] && w[2] ? true : null)); return out;
}

// ---- section 34: the wait, with both flies helped -----------------------------------------------------------------------------------------------------------------
/** Section 34.3's choices, and 34.4's lines. */
export const FAIR = Object.freeze({ seeds: from(4001, 400), ticks: 2500, wild: 0.4 }), FAIR_BOUNDS = Object.freeze({ sooner: 100, keen: 380, fewer: 12, seconds: 3, lagHelped: 80, eagerHelped: 20, wild: 360, wildSooner: 60 });
/** Every run of section 34, in the record's order. */
export const fairJobs = (q = FAIR) => [...["LAG", "EAGER", "SEES", "KEEN"].flatMap((fly) => q.seeds.map((seed) => ({ set: "FAIR", seed, fly, ticks: q.ticks }))), ...["SEES", "KEEN"].flatMap((fly) => q.seeds.map((seed) => ({ set: "FAIR WILD", seed, fly, ticks: q.ticks, gusts: q.wild })))];
/** Section 34.4: { id: { held (null when its runs are not all there), said } }, and the claim as `claim`. */
export function scoreFair(rows, jobs = fairJobs(), b = FAIR_BOUNDS, soonBy = SURGE_RUNS.soon) {
    const is = (w) => (r) => r && r.set === w[0] && r.fly === w[1], of = (w) => rows.filter(is(w)), hits = (a) => a.filter((r) => r.found !== null), got = (a) => hits(a).length, soon = (a) => hits(a).filter((r) => r.found < soonBy).length, out = {};
    const middle = (a) => { const t = hits(a).map((r) => r.found).sort((x, y) => x - y); return t.length ? t[t.length >> 1] : Infinity; }, sec = (t) => (t / 100).toFixed(2), whole = (sets) => sets.every((w) => of(w).length > 0 && of(w).length === jobs.filter(is(w)).length);
    const put = (id, sets, f) => { const [held, said] = whole(sets) ? f(...sets.map(of)) : [null, "NOT READ"]; out[id] = { held, said }; }, [LAG, EAGER, SEES, KEEN] = ["LAG", "EAGER", "SEES", "KEEN"].map((fly) => ["FAIR", fly]), wild = [["FAIR WILD", "SEES"], ["FAIR WILD", "KEEN"]];
    put("K1", [SEES, KEEN], (s, k) => [soon(s) - soon(k) >= b.sooner, `within 10 s SEES ${soon(s)}, KEEN ${soon(k)}`]); put("K2", [KEEN], (k) => [got(k) >= b.keen, `KEEN finds the source in ${got(k)} of ${k.length}`]);
    put("K3", [SEES, KEEN], (s, k) => [got(k) - got(s) <= b.fewer, `in 25 s SEES ${got(s)}, KEEN ${got(k)}`]); put("K4", [SEES, KEEN], (s, k) => [middle(k) - middle(s) >= 100 * b.seconds, `the middle find: SEES ${sec(middle(s))} s, KEEN ${sec(middle(k))} s`]);
    put("K5", [LAG, SEES], (a, s) => [got(s) - got(a) >= b.lagHelped, `the help takes LAG from ${got(a)} to ${got(s)}`]); put("K6", [EAGER, KEEN], (e, k) => [got(k) - got(e) <= b.eagerHelped, `and EAGER from ${got(e)} to ${got(k)}`]);
    put("K7", [wild[0]], (s) => [got(s) >= b.wild, `gusts doubled: SEES ${got(s)}`]); put("K8", wild, (s, k) => [soon(s) - soon(k) >= b.wildSooner, `gusts doubled, within 10 s: SEES ${soon(s)}, KEEN ${soon(k)}`]);
    const ready = whole([SEES, KEEN]), held = !ready ? null : soon(of(SEES)) <= soon(of(KEEN)) ? false : out.K1.held && out.K3.held ? true : null;
    out.claim = { held, said: `THE WAIT PAYS, BOTH HELPED ${!ready ? "NOT READ" : held === null ? "UNDECIDED" : held ? "SUPPORTED" : "REFUTED"}` }; return out;
}
