// WebGLEngine/brain/flyFlightRuns.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyFlight-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 32.
//
// SECTION 32'S RUNS: the flying fly (brain/flyFlight.mjs) in the rain garden's own loop, with the answer key for eyes: at the birch, in open air, and with a predator on its way to it. tools/ship/flyFlightRun.mjs runs them. Pure: no node import, no DOM.
"use strict";
import * as F from "./flyEyeView.mjs";
import * as V from "./flyEngineView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as Y from "./flyRain.mjs";
import * as R from "../world/rainGarden.mjs";
import { createRainLife } from "./flyRainLife.mjs";
import { sceneValues } from "./flyWide.mjs";
import { bothEyes, eyeScreens } from "./flyBothEyes.mjs";
import { makeTallEye } from "./flyTallEye.mjs";
import { treeBy, windToward, SWAY_RUNS } from "./flySway.mjs";
import { poseTree, windOn } from "../world/swayTree.mjs";
import * as L from "./flyFlight.mjs";

const DEG = Math.PI / 180, DT = 0.01, from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));
/** Section 32.3's choices. */
export const FLIGHT_RUNS = Object.freeze({
    rays: 32, wind: 4, cover: 0.7, rain: 25, low: 30, high: 90,   // looks a lens; m/s; share of the sky; mm/h; cm
    trees: 16, treesFrom: 1001, off: 90, aside: 15, treeTicks: 420, fast: 40, fastTicks: 263, wet: 8, touch: 1.5,   // the gardens a blind fly hits the birch in; cm from the trunk it begins, and past it it aims at most; ticks; cm/s; how many of them in rain; cm
    openDry: from(1201, 10), openWet: from(1211, 10), openTicks: 500,
    comeDry: from(1301, 11), comeWet: from(1321, 11), behindDry: from(1341, 2), behindWet: from(1343, 2), ways: Object.freeze([-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150]), skip: 100, past: 30, hit: 1.75,   // from where, degrees to its right; frames of the loom flight left out; ticks it goes on past; cm between the centres
});
/** What every run needs: kit({ lattice }) from the text of brain/flyLatticeCalibration48Run.json. */
export function makeFlightKit({ lattice, rays = FLIGHT_RUNS.rays }) { const tall = makeTallEye(), eye = bothEyes(tall); return { eye, screens: eyeScreens(tall, lattice), E: Y.makeConeEye(eye, rays) }; }
/** What both eyes see of the world the garden's loop hands out, from the answer key. The birch is not mirrored in the pond. */
export const keyValues = (kit) => ({ P, world: w, opts }) => sceneValues(kit, { rows: [null], rain: w.rain, water: w.rain ? w.water : null, at: () => ({ t: opts.t, P, parts: w.tree, ball: opts.ball, sky: w.sky, pond: w.pond, rings: w.rain ? w.rings : null, shade: w.shade, leaves: w.leaves }) })[0];
/** The garden of a seed as the page opens it, with the flying fly's eyes. see: what gives the values. */
export function gardenFor(kit, { seed, tree = false, rate = 0 }, see = keyValues(kit), q = FLIGHT_RUNS) {
    const { RIGHT, LEFT } = kit.screens, a = createRainLife({ units: RIGHT.units, map: RIGHT.map, wide: RIGHT, left: LEFT, values: see, seed, shadeHere: true });
    a.setWind(q.wind); if (tree) a.setTree(true); a.setCover(q.cover); a.setPond(true); a.setWide(true); a.setLeft(true); a.setCalm(true); a.setRain(rate); if (rate) a.skip(1); return a;
}
/** Where a seed's fly begins and which way it flies: at the birch's trunk, give or take FLIGHT_RUNS.aside, from FLIGHT_RUNS.off away; without a tree from as far from the middle of the garden. */
export function startOf(seed, tree, q = FLIGHT_RUNS) {
    const r = (i) => R.hash3(seed, i, 1414), th = 2 * Math.PI * r(2), aside = (2 * r(3) - 1) * q.aside, [x, z] = tree ? tree.at : [0, 0], c = Math.cos(th), s = Math.sin(th);
    return { start: [x - c * q.off + s * aside, q.low + (q.high - q.low) * r(1), z + s * q.off + c * aside], heading: th };
}
const treeOf = (seed) => treeBy(V.makePose(), seed, SWAY_RUNS.mid), two = (x) => Math.round(100 * x) / 100;

/**
 * The predator of a flight, as the garden's loop takes one: { rows, now(k, eye) }. It flies the garden's loom flight at where a fly from `start` along `heading` would be if it never turned, from az degrees to its right, and on past; now(k, eye) puts in row k how that looks from `eye`,
 * by the fly's first heading (as the loop reads it), and answers with the distance between the centres.
 */
export function predatorAt({ start, heading, az, speed = L.FLIGHT.speed, q = FLIGHT_RUNS }) {
    const loom = Y.flightRows("loom").slice(q.skip), n = loom.length, by = loom[1].dist - loom[0].dist, far = [...loom.map((r) => r.dist), ...Array.from({ length: q.past }, (_, i) => loom[n - 1].dist + by * (i + 1))], rows = far.map((dist) => ({ az, el: 0, dist, theta: 0 })), base = L.poseOf(start, heading), u = V.toWorld(base, F.dirOf(az, 0));
    return { rows, base, now(k, eye) {
        const d = [0, 1, 2].map((i) => start[i] + base.f[i] * speed * DT * k + u[i] * far[k] - eye[i]), D = Math.hypot(...d), a = F.azelOf(V.toFly(base, d.map((x) => x / D))); rows[k] = { az: a.az, el: a.el, dist: Math.max(D, B.STIM.r + 0.05), theta: (2 * Math.asin(Math.min(1, B.STIM.r / D))) / DEG }; return D;
    } };
}

/** One flight: its line in the record. BLIND flies without a picture. turns: [tick, by, side, cm to the nearest leaf or wood or null, the predator's width or null]. */
export async function runFlight(kit, job, see = null, q = FLIGHT_RUNS) {
    const { set, seed, fly, rate = 0, speed = L.FLIGHT.speed, ticks, az } = job, tree = set.startsWith("TREE"), none = new Float64Array(kit.eye.n), a = gardenFor(kit, { seed, tree, rate }, fly === "BLIND" ? () => none : see || keyValues(kit), q), s0 = startOf(seed, a.state.tree, q), f = L.createFlyer({ eye: kit.eye, fly, speed, ...s0 }), S = f.S;
    const hunter = az === undefined ? null : predatorAt({ ...s0, az, speed, q }), n = hunter ? hunter.rows.length : ticks, wide = []; let least = Infinity, most = 0;
    if (hunter) { a.send("loom"); Object.assign(a.state.flight, { rows: hunter.rows, i: 0, from: hunter.base }); }
    a.setGuest({ step(x) { const g = f.step(x); if (hunter && S.k <= n) { least = Math.min(least, hunter.now(S.k - 1, g.P.eye)); wide.push(hunter.rows[S.k - 1].theta); } return g; } });
    const turns = []; let touched = null, near = Infinity, k = 0; for (; k < n && touched === null; k++) {
        await a.step(); if (S.flow && S.k > L.FLIGHT.settle) most = Math.max(most, S.flow[0] + S.flow[1]); const d = tree ? L.nearestPart(poseTree(a.state.blow, a.state.t), a.state.P.eye) : null; if (tree) near = Math.min(near, d);
        while (turns.length < S.turns.length) { const t = S.turns[turns.length]; turns.push([t.k, t.by, t.side, d === null ? null : two(d), hunter && t.k ? two(wide[t.k - 1]) : null]); } if (tree && d < q.touch) touched = k;
    }
    return { ...job, high: two(s0.start[1]), flown: k, touched, near: tree ? two(near) : null, least: hunter ? two(least) : null, most: two(most), turns };
}

/** The tick at which a seed's blind fly touches the birch, or null: runFlight's BLIND without the garden round it. */
export function blindTouch(seed, q = FLIGHT_RUNS) {
    const tree = treeOf(seed), blow = windOn(tree, { speed: q.wind, toward: windToward(seed) }), { start, heading } = startOf(seed, tree, q), c = Math.cos(heading), s = Math.sin(heading);
    for (let k = 0; k < q.treeTicks; k++) { const d = L.FLIGHT.speed * DT * k; if (L.nearestPart(poseTree(blow, (k + 1) * DT), [start[0] + c * d, start[1], start[2] - s * d]) < q.touch) return k; } return null;
}
/** The first FLIGHT_RUNS.trees seeds from treesFrom on whose blind flight touches the birch. */
export function treeSeeds(q = FLIGHT_RUNS) { const out = []; for (let seed = q.treesFrom; out.length < q.trees; seed++) { if (seed >= q.treesFrom + 200) throw new Error("treeSeeds: too few gardens in 200"); if (blindTouch(seed, q) !== null) out.push(seed); } return out; }
/** Every registered run, in the record's order. seeds: treeSeeds'. */
export function flightJobs(seeds = treeSeeds(), q = FLIGHT_RUNS) {
    const rates = (dry, wet, f) => [...dry.map((s, i) => f(s, i, 0)), ...wet.map((s, i) => f(s, i, q.rain))];
    return [
        ...["LOOM", "BOTH", "WRONG"].flatMap((fly) => seeds.map((seed) => ({ set: "TREE", seed, fly, ticks: q.treeTicks }))),
        ...seeds.slice(0, q.wet).map((seed) => ({ set: "TREE RAIN", seed, fly: "BOTH", ticks: q.treeTicks, rate: q.rain })), ...seeds.map((seed) => ({ set: "TREE FAST", seed, fly: "BOTH", ticks: q.fastTicks, speed: q.fast })),
        ...rates(q.openDry, q.openWet, (seed, i, rate) => ({ set: "OPEN", seed, fly: "BOTH", ticks: q.openTicks, rate })),
        ...rates(q.comeDry, q.comeWet, (seed, i, rate) => ({ set: "COME", seed, fly: "BOTH", az: q.ways[i], rate })), ...rates(q.behindDry, q.behindWet, (seed, i, rate) => ({ set: "BEHIND", seed, fly: "BOTH", az: 180, rate })),
    ];
}

/** Section 32.4's lines. */
export const FLIGHT_BOUNDS = Object.freeze({ loom: 12, both: 2, more: 3, near: 3, far: 15, first: 13, wet: 2, fast: 4, dry: 2, rain: 5, escape: 20, away: 18, less: 2, behind: 3 });
/** Whether the predator of a run never got it. */
export const escaped = (r, q = FLIGHT_RUNS) => r.least >= q.hit;
/** Section 32.4: { id: { held (null when its runs are not all there), said } }, and the claim as `claim`. */
export function scoreFlights(rows, jobs = flightJobs(), q = FLIGHT_RUNS, b = FLIGHT_BOUNDS) {
    const is = (w) => (r) => Object.entries(w).every(([k, v]) => r[k] === v), of = (w) => rows.filter((r) => r && is(w)(r)), hits = (a) => a.filter((r) => r.touched !== null).length, count = (a) => a.reduce((n, r) => n + r.turns.length, 0), out = {};
    const put = (id, sets, f) => { const whole = sets.every((w) => of(w).length > 0 && of(w).length === jobs.filter(is(w)).length); const [held, said] = whole ? f(...sets.map(of)) : [null, "NOT READ"]; out[id] = { held, said }; }, fly = (f) => ({ set: "TREE", fly: f }), rain = (set, rate) => ({ set, rate });
    put("T1", [fly("LOOM")], (a) => [hits(a) >= b.loom, `the Giant Fiber alone: touches the birch in ${hits(a)} of ${a.length}`]);
    put("T2", [fly("BOTH")], (a) => [hits(a) <= b.both, `with the flow too: in ${hits(a)} of ${a.length}`]);
    put("T3", [fly("BOTH"), fly("WRONG")], (a, w) => [hits(w) - hits(a) >= b.more, `turning the wrong way: in ${hits(w)}, against ${hits(a)}`]);
    put("T4", [fly("BOTH"), fly("WRONG")], (a, w) => [count(w) > count(a), `turns in all: the wrong way ${count(w)}, the right way ${count(a)}`]);
    put("T5", [fly("BOTH")], (a) => { const d = a.map((r) => r.turns.find((t) => t[1] === "flow")).map((t) => (t ? t[3] : null)), n = d.filter((x) => x !== null && x >= b.near && x <= b.far).length; return [n >= b.first, `its first turn by flow came ${b.near} to ${b.far} cm from the birch in ${n} of ${a.length} (${d.map((x) => (x === null ? "none" : x.toFixed(1))).join(", ")})`]; });
    put("T6", [{ set: "TREE RAIN" }], (a) => [hits(a) <= b.wet, `in rain: touches in ${hits(a)} of ${a.length}`]);
    put("T7", [{ set: "TREE FAST" }], (a) => [hits(a) <= b.fast, `at ${q.fast} cm/s: touches in ${hits(a)} of ${a.length}`]);
    const calm = (a) => a.filter((r) => r.turns.length).length; put("O1", [rain("OPEN", 0)], (a) => [calm(a) <= b.dry, `open air, dry: a turn in ${calm(a)} of ${a.length}`]); put("O2", [rain("OPEN", q.rain)], (a) => [calm(a) <= b.rain, `open air, rain: a turn in ${calm(a)} of ${a.length}`]);
    const safe = (a) => a.filter((r) => escaped(r, q)).length; put("C1", [{ set: "COME" }], (a) => [safe(a) >= b.escape, `escapes ${safe(a)} of ${a.length} predators`]);
    put("C2", [{ set: "COME" }], (a) => { const side = a.filter((r) => r.az !== 0), n = side.filter((r) => r.turns.length && r.turns[0][2] === (r.az > 0 ? "right" : "left")).length; return [n >= b.away, `its first turn is away from it in ${n} of the ${side.length} that come from a side`]; });
    put("C3", [rain("COME", 0), rain("COME", q.rain)], (d, w) => [safe(d) - safe(w) <= b.less, `dry ${safe(d)}, in rain ${safe(w)}`]); put("C4", [{ set: "BEHIND" }], (a) => [a.length - safe(a) >= b.behind, `from straight behind ${a.length - safe(a)} of ${a.length} get it`]);
    const three = ["T2", "C1", "C2"].map((id) => out[id].held), lost = three.filter((h) => h === false).length; out.claim = { held: three.includes(null) ? null : lost === 0 ? true : lost >= 2 ? false : null, said: three.includes(null) ? "NOT READ" : `AWAY-IN-FLIGHT ${lost === 0 ? "SUPPORTED" : lost >= 2 ? "REFUTED" : "UNDECIDED"}` }; return out;
}
