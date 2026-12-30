// WebGLEngine/brain/flySurgeRuns.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySurge-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md sections 33 to 40.
//
// SECTION 33'S RUNS: the fly that follows a smell (brain/flySurge.mjs), without a picture (flyBlind: nothing but the fly, the smell and the birch) and with its eyes open in the rain garden's own loop, by 14a's answer key (runSurge).
// Section 34's runs (FAIR) section 35's (DETOUR, the way round the birch) and section 36's (RETURN, back down the wind) and section 37's (SOON, turning sooner) and section 38's (BEYOND, past the birch) and section 39's (AHEAD, seeing the birch in time) and section 40's (SEEK, looking nearer) are at the foot. tools/ship/flySurgeRun.mjs runs them. Units: cm, ticks of 10 ms. Pure: no node import, no DOM.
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
const two = (x) => Math.round(100 * x) / 100, rowOf = (job, S, k, touched) => ({ ...job, found: S.found, touched, flown: k, near: two(S.near), met: S.met, casts: S.casts, eyes: S.turns.filter((t) => t[1] !== "smell"), ...(["DETOUR", "RETURN", "SOON", "SOON OPEN", "BEYOND", "AHEAD", "AHEAD OPEN", "SEEK", "HEED"].includes(job.set) ? { least: two(S.least), end: [two(S.x), two(S.y)], rounds: S.rounds, ...(job.set === "DETOUR" ? {} : { downs: S.downs }), ...(["BEYOND", "AHEAD", "AHEAD OPEN", "SEEK", "HEED"].includes(job.set) ? { pasts: S.pasts } : {}) } : {}) }), treed = (job) => ["BIRCH", "DETOUR", "RETURN", "SOON", "BEYOND", "AHEAD", "SEEK", "HEED"].includes(job.set);
const noseOf = (job) => ({ nose: job.fly, q: job.gusts ? { ...N.SURGE, gusts: job.gusts } : N.SURGE });

// flights without a picture that are remembered, by their whole job: off unless BLIND.kept is given a Map, as the gate does where two lists are drawn from the same flights
export const BLIND = { kept: null };
/** One flight without a picture, and without the garden: the same line as runSurge's with the eyes shut. */
export function flyBlind(job, q = SURGE_RUNS) {
    if (!BLIND.kept || q !== SURGE_RUNS) return flownBlind(job, q);
    const key = JSON.stringify(job); if (!BLIND.kept.has(key)) BLIND.kept.set(key, JSON.stringify(flownBlind(job, q))); return JSON.parse(BLIND.kept.get(key));
}
function flownBlind(job, q) {
    const tree = treed(job) ? treeBy(V.makePose(), job.seed, SWAY_RUNS.mid) : null, blow = tree && windOn(tree, { speed: N.SURGE.wind, toward: windToward(job.seed) }), f = N.createSurger({ ...layOut(job.seed, tree, q), ...noseOf(job) }); let k = 0, touched = null;
    for (; k < job.ticks && touched === null && f.S.found === null; k++) { const g = f.step({ t: (k + 1) * DT }); if (tree && nearestPart(poseTree(blow, (k + 1) * DT), g.P.eye) < q.touch) touched = k; } return rowOf(job, f.S, k, touched);
}
/** One flight in the garden's own loop. see: what gives the eyes' values; null: 14a's answer key; false: the eyes stay shut. */
export async function runSurge(kit, job, see = null, q = SURGE_RUNS) {
    const none = new Float64Array(kit.eye.n), tree = treed(job), a = gardenFor(kit, { seed: job.seed, tree, rate: job.rate || 0 }, see === false ? () => none : see || keyValues(kit), { ...FLIGHT_RUNS, wind: N.SURGE.wind });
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
/** One registered run: its eyes are open in EYES, in SOON OPEN and AHEAD OPEN and wherever the birch is. */
export const runJob = async (kit, job) => (job.set === "EYES" || job.set === "SOON OPEN" || job.set === "AHEAD OPEN" || treed(job) ? runSurge(kit, job) : flyBlind(job));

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

// ---- section 35: a way round the birch ----------------------------------------------------------------------------------------------------------------------------
/** Section 35.4's choices, and 35.5's lines. past: cm downwind of the source, nearer than which a flight is past the birch. */
export const DETOUR = Object.freeze({ gardens: 24, from: 5001, ticks: 2500, past: 40 }), DETOUR_BOUNDS = Object.freeze({ round: 12, sees: 7, found: 5, seesFound: 4, more: 4, touch: 2, forget: 3, upwind: 0.5 });
/** The first DETOUR.gardens seeds on whose flight without a picture SEES touches the birch. */
export function detourSeeds(q = DETOUR) { const out = []; for (let seed = q.from; out.length < q.gardens; seed++) { if (seed >= q.from + 300) throw new Error("detourSeeds: too few gardens in 300"); if (flyBlind({ set: "DETOUR", seed, fly: "SEES", ticks: q.ticks }).touched !== null) out.push(seed); } return out; }
/** Every run of section 35, in the record's order. */
export const detourJobs = (seeds = detourSeeds(), q = DETOUR) => ["SEES", "ROUND", "FORGET"].flatMap((fly) => seeds.map((seed) => ({ set: "DETOUR", seed, fly, ticks: q.ticks, rate: 0 })));
/** Section 35.5: { id: { held (null when its runs are not all there), said } }, and the claim as `claim`. */
export function scoreDetour(rows, jobs = detourJobs(), q = DETOUR, b = DETOUR_BOUNDS) {
    const of = (fly) => rows.filter((r) => r && r.set === "DETOUR" && r.fly === fly), whole = (flies) => flies.every((f) => of(f).length > 0 && of(f).length === jobs.filter((j) => j.fly === f).length), out = {};
    const got = (a) => a.filter((r) => r.found !== null).length, hit = (a) => a.filter((r) => r.touched !== null).length, past = (a) => a.filter((r) => r.least < q.past).length;
    const put = (id, flies, f) => { const [held, said] = whole(flies) ? f(...flies.map(of)) : [null, "NOT READ"]; out[id] = { held, said }; };
    put("G1", ["ROUND"], (r) => [past(r) >= b.round, `ROUND gets past the birch in ${past(r)} of ${r.length}`]); put("G2", ["SEES"], (s) => [past(s) <= b.sees, `SEES in ${past(s)}`]);
    put("G3", ["ROUND"], (r) => [got(r) >= b.found, `ROUND finds the source in ${got(r)}`]); put("G4", ["SEES"], (s) => [got(s) <= b.seesFound, `SEES in ${got(s)}`]);
    put("G5", ["ROUND", "SEES"], (r, s) => [got(r) - got(s) >= b.more, `the source: ROUND ${got(r)}, SEES ${got(s)}`]); put("G6", ["ROUND", "SEES"], (r, s) => [hit(s) - hit(r) >= b.touch, `touches: ROUND ${hit(r)}, SEES ${hit(s)}`]);
    put("G7", ["FORGET", "ROUND"], (f, r) => [got(r) - got(f) >= b.forget, `the source: FORGET ${got(f)}, ROUND ${got(r)}`]);
    put("G8", ["ROUND"], (r) => { const m = r.filter((x) => x.least < q.past && x.touched === null && x.found === null), n = m.filter((x) => x.end[0] < 0).length; return [m.length > 0 && n >= b.upwind * m.length, `${n} of ROUND's ${m.length} flights past the birch without the source end upwind of it`]; });
    const ready = whole(["ROUND", "SEES"]), held = !ready ? null : got(of("ROUND")) <= got(of("SEES")) ? false : out.G1.held && out.G5.held ? true : null;
    out.claim = { held, said: `A WAY ROUND ${!ready ? "NOT READ" : held === null ? "UNDECIDED" : held ? "SUPPORTED" : "REFUTED"}` }; return out;
}

// ---- section 36: back down the wind -------------------------------------------------------------------------------------------------------------------------------
/** Section 36.4's choices, and 36.5's lines. drawn: the time in which the flight that draws a garden must touch the birch. */
export const RETURN = Object.freeze({ gardens: 40, from: 6001, ticks: 4000, drawn: 2500, past: DETOUR.past }), RETURN_BOUNDS = Object.freeze({ more: 4, found: 22, lost: 1, stuck: 4, mended: 0.5, touch: 2 });
/** Every run of section 36, in the record's order. */
export const returnJobs = (seeds = detourSeeds({ ...RETURN, ticks: RETURN.drawn }), q = RETURN) => ["ROUND", "BACK"].flatMap((fly) => seeds.map((seed) => ({ set: "RETURN", seed, fly, ticks: q.ticks, rate: 0 })));
/** Section 36.5: { id: { held (null when its runs are not all there), said } }, and the claim as `claim`. */
export function scoreReturn(rows, jobs = returnJobs(), b = RETURN_BOUNDS) {
    const of = (fly) => rows.filter((r) => r && r.set === "RETURN" && r.fly === fly), whole = (flies) => flies.every((f) => of(f).length > 0 && of(f).length === jobs.filter((j) => j.fly === f).length), out = {};
    const got = (a) => a.filter((r) => r.found !== null), hit = (a) => a.filter((r) => r.touched !== null).length, has = (a, seed) => got(a).some((r) => r.seed === seed), stuck = (a) => a.filter((r) => r.found === null && r.touched === null && r.end[0] < 0);
    const put = (id, flies, f) => { const [held, said] = whole(flies) ? f(...flies.map(of)) : [null, "NOT READ"]; out[id] = { held, said }; }, two = ["ROUND", "BACK"];
    put("J1", two, (r, k) => [got(k).length - got(r).length >= b.more, `the source: BACK ${got(k).length}, ROUND ${got(r).length}`]); put("J2", ["BACK"], (k) => [got(k).length >= b.found, `BACK finds it in ${got(k).length} of ${k.length}`]);
    put("J3", two, (r, k) => { const n = got(r).filter((x) => !has(k, x.seed)).length; return [n <= b.lost, `ROUND finds it and BACK does not in ${n}`]; });
    put("J4", ["ROUND"], (r) => [stuck(r).length >= b.stuck, `${stuck(r).length} of ROUND's flights end upwind of the source without it`]);
    put("J5", two, (r, k) => { const m = stuck(r), n = m.filter((x) => has(k, x.seed)).length; return [m.length > 0 && n >= b.mended * m.length, `BACK finds it in ${n} of those ${m.length}`]; });
    put("J6", two, (r, k) => [hit(k) - hit(r) <= b.touch, `touches: BACK ${hit(k)}, ROUND ${hit(r)}`]);
    const ready = whole(two), held = !ready ? null : got(of("BACK")).length <= got(of("ROUND")).length ? false : out.J1.held && out.J3.held ? true : null;
    out.claim = { held, said: `THE WAY BACK PAYS ${!ready ? "NOT READ" : held === null ? "UNDECIDED" : held ? "SUPPORTED" : "REFUTED"}` }; return out;
}

// ---- section 37: turning sooner -----------------------------------------------------------------------------------------------------------------------------------
/** Section 37.4's choices, and 37.5's lines. early: the ticks within which a touch is an early one; open: the seeds without a birch. */
export const SOON = Object.freeze({ gardens: 40, from: 7001, ticks: 4000, drawn: 2500, early: 1000, open: from(7501, 12), openTicks: 2500 }), SOON_BOUNDS = Object.freeze({ fewer: 4, early: 6, lost: 2, touch: 12, later: 1, turned: 3 });
/** Every run of section 37, in the record's order. */
export const soonJobs = (seeds = detourSeeds({ ...SOON, ticks: SOON.drawn }), q = SOON) => [...["BACK", "WARY"].flatMap((fly) => seeds.map((seed) => ({ set: "SOON", seed, fly, ticks: q.ticks, rate: 0 }))), ...q.open.map((seed) => ({ set: "SOON OPEN", seed, fly: "WARY", ticks: q.openTicks, rate: 0 }))];
/** Section 37.5: { id: { held (null when its runs are not all there), said } }, and the claim as `claim`. */
export function scoreSoon(rows, jobs = soonJobs(), b = SOON_BOUNDS) {
    const is = (w) => (r) => r && r.set === w[0] && r.fly === w[1], of = (w) => rows.filter(is(w)), whole = (sets) => sets.every((w) => of(w).length > 0 && of(w).length === jobs.filter(is(w)).length), out = {}, B = ["SOON", "BACK"], W = ["SOON", "WARY"];
    const got = (a) => a.filter((r) => r.found !== null).length, hit = (a) => a.filter((r) => r.touched !== null).length, early = (a) => a.filter((r) => r.touched !== null && r.touched < SOON.early).length, middle = (t) => (t.length ? [...t].sort((x, y) => x - y)[t.length >> 1] : NaN);
    const put = (id, sets, f) => { const [held, said] = whole(sets) ? f(...sets.map(of)) : [null, "NOT READ"]; out[id] = { held, said }; };
    put("V1", [B, W], (k, w) => [early(k) - early(w) >= b.fewer, `touches in the first 10 s: WARY ${early(w)}, BACK ${early(k)}`]); put("V2", [W], (w) => [early(w) <= b.early, `WARY ${early(w)} of ${w.length}`]);
    put("V3", [B, W], (k, w) => [got(k) - got(w) <= b.lost, `the source: WARY ${got(w)}, BACK ${got(k)}`]); put("V4", [W], (w) => [hit(w) <= b.touch, `WARY touches the birch in ${hit(w)} of ${w.length}`]);
    put("V5", [B, W], (k, w) => { const p = w.map((r) => [r, k.find((x) => x.seed === r.seed)]).filter(([x, y]) => y && x.found !== null && y.found !== null), a = middle(p.map(([x]) => x.found)), c = middle(p.map(([, y]) => y.found)); return [a - c >= 100 * b.later, `the middle find of the ${p.length} both find: WARY ${(a / 100).toFixed(2)} s, BACK ${(c / 100).toFixed(2)} s`]; });
    put("V6", [["SOON OPEN", "WARY"]], (a) => { const n = a.filter((r) => r.eyes.length).length; return [n <= b.turned, `in open air its eyes turn WARY in ${n} of ${a.length}`]; });
    const ready = whole([B, W]), held = !ready ? null : early(of(W)) >= early(of(B)) ? false : out.V1.held && out.V3.held ? true : null;
    out.claim = { held, said: `TURNING SOONER PAYS ${!ready ? "NOT READ" : held === null ? "UNDECIDED" : held ? "SUPPORTED" : "REFUTED"}` }; return out;
}

// ---- section 38: past the birch, up the wind ----------------------------------------------------------------------------------------------------------------------
/** Section 38.4's choices, and 38.5's lines. early: a touch from this tick on is a late one. */
export const BEYOND = Object.freeze({ gardens: 60, from: 8001, ticks: 4000, drawn: 2500, early: SOON.early }), BEYOND_BOUNDS = Object.freeze({ fewer: 3, late: 3, more: 2, found: 46, lost: 3, plays: 20, sooner: 4 });
/** Every run of section 38, in the record's order; PAST's are flown first. */
export const beyondJobs = (seeds = detourSeeds({ ...BEYOND, ticks: BEYOND.drawn }), q = BEYOND) => ["PAST", "WARY"].flatMap((fly) => seeds.map((seed) => ({ set: "BEYOND", seed, fly, ticks: q.ticks, rate: 0 })));
/** WARY's line in a garden where PAST's rule never came into play, from PAST's: until then the two are one fly. Null where it did, and where there is no line of PAST's: WARY must fly. */
export const spared = (job, rows) => { const p = job.set === "BEYOND" && job.fly === "WARY" ? rows.find((r) => r && r.set === "BEYOND" && r.fly === "PAST" && r.seed === job.seed) : null; return p && p.pasts === 0 ? { ...p, fly: "WARY", same: true } : null; };
/** Section 38.5: { id: { held (null when its runs are not all there), said } }, and the claim as `claim`. */
export function scoreBeyond(rows, jobs = beyondJobs(), b = BEYOND_BOUNDS) {
    const of = (fly) => rows.filter((r) => r && r.set === "BEYOND" && r.fly === fly), whole = ["PAST", "WARY"].every((f) => of(f).length > 0 && of(f).length === jobs.filter((j) => j.fly === f).length), out = {}, P = of("PAST"), W = of("WARY");
    const got = (a) => a.filter((r) => r.found !== null).length, late = (a) => a.filter((r) => r.touched !== null && r.touched >= BEYOND.early).length, pairs = P.map((p) => [p, W.find((w) => w.seed === p.seed)]).filter(([, w]) => w);
    const put = (id, f) => { const [held, said] = whole ? f() : [null, "NOT READ"]; out[id] = { held, said }; };
    put("Z1", () => [late(W) - late(P) >= b.fewer, `touches after the first 10 s: PAST ${late(P)}, WARY ${late(W)}`]); put("Z2", () => [late(P) <= b.late, `PAST ${late(P)} of ${P.length}`]);
    put("Z3", () => [got(P) - got(W) >= b.more, `the source: PAST ${got(P)}, WARY ${got(W)}`]); put("Z4", () => [got(P) >= b.found, `PAST finds it in ${got(P)} of ${P.length}`]);
    put("Z5", () => { const n = pairs.filter(([p, w]) => w.found !== null && p.found === null).length; return [n <= b.lost, `WARY finds it and PAST does not in ${n}`]; });
    put("Z6", () => { const n = P.filter((p) => p.pasts > 0).length; return [n >= b.plays, `the rule comes into play in ${n} of ${P.length}`]; });
    put("Z7", () => { const d = pairs.filter(([p, w]) => p.pasts > 0 && p.found !== null && w.found !== null).map(([p, w]) => w.found - p.found).sort((x, y) => x - y), m = d.length ? d[d.length >> 1] : NaN; return [m >= 100 * b.sooner, `in the ${d.length} of those where both find it the middle difference is ${(m / 100).toFixed(2)} s in PAST's favour`]; });
    const held = !whole ? null : late(P) >= late(W) && got(P) <= got(W) ? false : out.Z1.held && out.Z3.held ? true : null;
    out.claim = { held, said: `KNOWING IT IS PAST PAYS ${!whole ? "NOT READ" : held === null ? "UNDECIDED" : held ? "SUPPORTED" : "REFUTED"}` }; return out;
}

// ---- section 39: seeing the birch in time -------------------------------------------------------------------------------------------------------------------------
/** Section 39.4's choices, and 39.5's lines. open: the seeds without a birch. */
export const AHEAD = Object.freeze({ gardens: 60, from: 9001, ticks: 4000, drawn: 2500, open: from(9501, 12), openTicks: 2500 }), AHEAD_BOUNDS = Object.freeze({ fewer: 6, touch: 6, found: 47, later: 6, plays: 50, turned: 3 });
/** Every run of section 39, in the record's order. */
export const aheadJobs = (seeds = detourSeeds({ ...AHEAD, ticks: AHEAD.drawn }), q = AHEAD) => [...["PAST", "AHEAD"].flatMap((fly) => seeds.map((seed) => ({ set: "AHEAD", seed, fly, ticks: q.ticks, rate: 0 }))), ...q.open.map((seed) => ({ set: "AHEAD OPEN", seed, fly: "AHEAD", ticks: q.openTicks, rate: 0 }))];
/** Section 39.5: { id: { held (null when its runs are not all there), said } }, and the claim as `claim`. */
export function scoreAhead(rows, jobs = aheadJobs(), b = AHEAD_BOUNDS) {
    const is = (w) => (r) => r && r.set === w[0] && r.fly === w[1], of = (w) => rows.filter(is(w)), whole = (sets) => sets.every((w) => of(w).length > 0 && of(w).length === jobs.filter(is(w)).length), out = {}, P = ["AHEAD", "PAST"], A = ["AHEAD", "AHEAD"];
    const got = (a) => a.filter((r) => r.found !== null).length, hit = (a) => a.filter((r) => r.touched !== null).length, put = (id, sets, f) => { const [held, said] = whole(sets) ? f(...sets.map(of)) : [null, "NOT READ"]; out[id] = { held, said }; };
    put("A1", [P, A], (p, a) => [hit(p) - hit(a) >= b.fewer, `touches of the birch: AHEAD ${hit(a)}, PAST ${hit(p)}`]); put("A2", [A], (a) => [hit(a) <= b.touch, `AHEAD touches it in ${hit(a)} of ${a.length}`]);
    put("A3", [P, A], (p, a) => [got(a) >= got(p), `the source: AHEAD ${got(a)}, PAST ${got(p)}`]); put("A4", [A], (a) => [got(a) >= b.found, `AHEAD finds it in ${got(a)} of ${a.length}`]);
    put("A5", [P, A], (p, a) => { const d = a.map((r) => [r, p.find((x) => x.seed === r.seed)]).filter(([x, y]) => y && x.found !== null && y.found !== null).map(([x, y]) => x.found - y.found).sort((x, y) => x - y), m = d.length ? d[d.length >> 1] : NaN; return [m <= 100 * b.later, `in the ${d.length} gardens where both find it the middle difference is ${(m / 100).toFixed(2)} s in PAST's favour`]; });
    put("A6", [A], (a) => { const n = a.filter((r) => r.eyes.some((t) => t[1] === "front")).length; return [n >= b.plays, `what is dead ahead turns it in ${n} of ${a.length}`]; });
    put("A7", [["AHEAD OPEN", "AHEAD"]], (a) => { const n = a.filter((r) => r.eyes.length).length; return [n <= b.turned, `in open air its eyes turn AHEAD in ${n} of ${a.length}`]; });
    const ready = whole([P, A]), held = !ready ? null : hit(of(A)) >= hit(of(P)) ? false : out.A1.held && out.A3.held ? true : null;
    out.claim = { held, said: `SEEING AHEAD PAYS ${!ready ? "NOT READ" : held === null ? "UNDECIDED" : held ? "SUPPORTED" : "REFUTED"}` }; return out;
}

// ---- section 40: the flights that run out of time -----------------------------------------------------------------------------------------------------------------
/** Section 40.4's choices, and 40.5's lines. */
export const SEEK = Object.freeze({ gardens: 80, from: 10001, ticks: 4000, drawn: 2500 }), SEEK_BOUNDS = Object.freeze({ fewer: 3, out: 2, found: 64, touch: 2, later: 1.5 });
/** Every run of section 40, in the record's order. */
export const seekJobs = (seeds = detourSeeds({ ...SEEK, ticks: SEEK.drawn }), q = SEEK) => ["AHEAD", "SEEK"].flatMap((fly) => seeds.map((seed) => ({ set: "SEEK", seed, fly, ticks: q.ticks, rate: 0 })));
/** Section 40.5: { id: { held (null when its runs are not all there), said } }, and the claim as `claim`. */
export function scoreSeek(rows, jobs = seekJobs(), b = SEEK_BOUNDS) {
    const of = (fly) => rows.filter((r) => r && r.set === "SEEK" && r.fly === fly), whole = (flies) => flies.every((f) => of(f).length > 0 && of(f).length === jobs.filter((j) => j.fly === f).length), out = {}, both = ["AHEAD", "SEEK"];
    const got = (a) => a.filter((r) => r.found !== null).length, hit = (a) => a.filter((r) => r.touched !== null).length, late = (a) => a.filter((r) => r.found === null && r.touched === null).length, put = (id, flies, f) => { const [held, said] = whole(flies) ? f(...flies.map(of)) : [null, "NOT READ"]; out[id] = { held, said }; };
    put("S1", both, (a, s) => [late(a) - late(s) >= b.fewer, `out of time: SEEK ${late(s)}, AHEAD ${late(a)}`]); put("S2", ["SEEK"], (s) => [late(s) <= b.out, `SEEK runs out of time in ${late(s)} of ${s.length}`]);
    put("S3", both, (a, s) => [got(s) >= got(a), `the source: SEEK ${got(s)}, AHEAD ${got(a)}`]); put("S4", ["SEEK"], (s) => [got(s) >= b.found, `SEEK finds it in ${got(s)} of ${s.length}`]);
    put("S5", both, (a, s) => [hit(s) - hit(a) <= b.touch, `touches of the birch: SEEK ${hit(s)}, AHEAD ${hit(a)}`]);
    put("S6", both, (a, s) => { const d = s.map((r) => [r, a.find((x) => x.seed === r.seed)]).filter(([x, y]) => y && x.found !== null && y.found !== null).map(([x, y]) => x.found - y.found).sort((x, y) => x - y), m = d.length ? d[d.length >> 1] : NaN; return [m <= 100 * b.later, `in the ${d.length} gardens where both find it the middle difference is ${(m / 100).toFixed(2)} s in AHEAD's favour`]; });
    const ready = whole(both), held = !ready ? null : late(of("SEEK")) >= late(of("AHEAD")) ? false : out.S1.held && out.S3.held ? true : null;
    out.claim = { held, said: `LOOKING NEARER PAYS ${!ready ? "NOT READ" : held === null ? "UNDECIDED" : held ? "SUPPORTED" : "REFUTED"}` }; return out;
}

// ---- section 42: heeding what is ahead -----------------------------------------------------------------------------------------------------------------------------
/** Section 42.4's choices, and 42.5's lines. */
export const HEED = Object.freeze({ gardens: 240, from: 11001, ticks: 4000, drawn: 2500, rays: 4 }), HEED_BOUNDS = Object.freeze({ fewer: 4, touch: 19, out: 4, later: 1 });
/** The seeds from 11001 on that were passed over, as steps from it: their SEES flight without a picture touches no birch in 25 s. Drawing all 368 takes minutes, so it was done once (2026-12-29); the gate draws the first 48 again. */
const PASSED = new Set([0, 2, 7, 8, 10, 11, 13, 15, 16, 17, 18, 25, 27, 28, 31, 34, 36, 39, 40, 49, 50, 53, 54, 55, 56, 57, 59, 64, 66, 67, 69, 70, 72, 74, 78, 85, 90, 91, 94, 95, 96, 98, 102, 103, 105, 110, 111, 112, 116, 118, 120, 124, 126, 127, 131, 133, 136, 138, 145, 146, 148, 149, 152, 153, 157, 158, 159, 162, 164, 176, 177, 181, 190, 192, 194, 196, 198, 200, 202, 206, 217, 220, 224, 225, 227, 241, 246, 248, 252, 256, 257, 262, 267, 268, 269, 272, 273, 275, 282, 283, 284, 288, 290, 294, 296, 297, 298, 299, 301, 306, 307, 311, 312, 314, 317, 318, 322, 330, 332, 338, 342, 346, 351, 360, 362, 363, 364, 365]);
export const heedSeeds = (q = HEED) => { const out = []; for (let i = 0; out.length < q.gardens; i++) if (!PASSED.has(i)) out.push(q.from + i); return out; };
/** Every run of section 42, in the record's order. */
export const heedJobs = (seeds = heedSeeds(), q = HEED) => ["SEEK", "HEED"].flatMap((fly) => seeds.map((seed) => ({ set: "HEED", seed, fly, ticks: q.ticks, rate: 0 })));
/** Section 42.5: { id: { held (null when its runs are not all there), said } }, and the claim as `claim`. */
export function scoreHeed(rows, jobs = heedJobs(), b = HEED_BOUNDS) {
    const of = (fly) => rows.filter((r) => r && r.set === "HEED" && r.fly === fly), s = of("SEEK"), h = of("HEED"), whole = ["SEEK", "HEED"].every((f) => jobs.some((j) => j.fly === f) && jobs.filter((j) => j.fly === f).every((j) => of(f).filter((r) => r.seed === j.seed).length === 1));
    const got = (l) => l.filter((r) => r.found !== null).length, hit = (l) => l.filter((r) => r.touched !== null).length, late = (l) => l.filter((r) => r.found === null && r.touched === null).length, out = {}, put = (id, held, said) => { out[id] = { held: whole ? held : null, said: whole ? said : "its runs are not all there" }; };
    const d = h.map((r) => [r, s.find((x) => x.seed === r.seed)]).filter(([x, y]) => y && x.found !== null && y.found !== null).map(([x, y]) => x.found - y.found).sort((x, y) => x - y), m = d.length ? d[d.length >> 1] : NaN;
    put("T1", hit(s) - hit(h) >= b.fewer, `touches of the birch: HEED ${hit(h)}, SEEK ${hit(s)}`); put("T2", hit(h) <= b.touch, `HEED touches it in ${hit(h)} of ${h.length}`); put("T3", got(h) >= got(s), `the source: HEED ${got(h)}, SEEK ${got(s)}`); put("T4", late(h) <= b.out, `HEED runs out of time in ${late(h)} of ${h.length}, SEEK in ${late(s)}`);
    put("T5", m <= 100 * b.later, `in the ${d.length} gardens where both find it the middle difference is ${(m / 100).toFixed(2)} s in SEEK's favour`);
    const held = !whole ? null : hit(h) >= hit(s) ? false : out.T1.held && out.T3.held ? true : null; out.claim = { held, said: `HEEDING PAYS ${!whole ? "NOT READ" : held === null ? "UNDECIDED" : held ? "SUPPORTED" : "REFUTED"}` }; return out;
}
