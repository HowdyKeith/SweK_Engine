// WebGLEngine/brain/flyRoamLooks.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRoamLooks-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 18.
//
// SECTION 18'S RUNS: the roaming fly (brain/flyRoam.mjs) looks round ONCE, TWICE or STEADY (with its compass held) before it sets off, and lives two minutes in section 17's garden (brain/flyRoamRuns.mjs): how many flowers it finds, and where its compass settles
// once it has looked round. tools/ship/flyRoamRun.mjs --round 18 runs them. Units as there: cm, ticks of 10 ms, radians counterclockwise from above. Pure: no node import, no DOM.
"use strict";
import { startLife } from "./flyRoamRuns.mjs";
import { CompassFly } from "./rl/compassFly.mjs";
import { NR, GOAL, CLOCK, wrap } from "./rl/compassEnv.mjs";

const DEG = Math.PI / 180, from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i)), sum = (a) => a.reduce((s, x) => s + x, 0), two = (x) => Math.round(100 * x) / 100;
/** Section 18.3's choices. */
export const LOOKS = Object.freeze({
    page: from(983, 16), covers: Object.freeze([0, 0.7, 1]), turned: from(999, 14), by: 45, wind: 4, ticks: 12000, minute: 6000,   // the gardens in which it begins as on the page, facing ahead; their skies; those in which it begins turned to its left, by so many degrees more each time; m/s; ticks
    views: 24, left: 400,   // where its compass settles: how many ways it is turned, and the ticks it is then left to the sky
});
/** The ways to look round, as brain/flyRoam.mjs's createRoamer takes them. */
export const WAYS = Object.freeze({ ONCE: Object.freeze({}), TWICE: Object.freeze({ looks: 2 }), STEADY: Object.freeze({ steady: true }) });
/** One life of a job { seed, cover, wind, arm, facing }, as brain/flyRoamRuns.mjs's startLife gives it. arm: one of WAYS, or TOLD or SHUT. */
export const startLook = (kit, job) => startLife(kit, WAYS[job.arm] ? { ...job, ...WAYS[job.arm], arm: "KEEPS" } : job);

/**
 * Where a compass settles. The fly stands turned each of q.views ways, its compass right at first (`slip` round from its true heading), and is left for q.left ticks to what its ring neurons get there, see(heading), with no more learning and no turn of its own.
 * { lean: how far its compass has then gone, the mean, degrees counterclockwise; rough: the root mean square }. The compass it is given stays as it is.
 */
export function settles(compass, see, slip, q = LOOKS) {
    const c = new CompassFly(), o = new Float64Array(NR + 2); c.setParams(compass.getParams().map((x, i) => (i === 2 ? x : 0))); c.w.set(compass.w); let lean = 0, square = 0;
    for (let i = 0; i < q.views; i++) { const th = (2 * Math.PI * i) / q.views; o.set(see(th)); c.phi = wrap(th + slip); for (let k = 1; k <= q.left; k++) { o[CLOCK] = k; o[GOAL] = c.phi; const [turn] = c.act(o); c.phi = wrap(c.phi - turn); } const e = wrap(c.phi - th - slip) / DEG; lean += e / q.views; square += (e * e) / q.views; }
    return { lean, rough: Math.sqrt(square) };
}
/**
 * A life's line in the record: { ...job, ticks, visits [[tick, flower, bad, went in, off, searched]], homes, kept (the heading in the first and in the second minute: the mean cosine of how far it has slipped since the look-round), given, put, far } and, of a fly that sees, how it looked round the
 * first time: drag (how far its compass then was round, degrees counterclockwise), lean and rough (settles).
 */
export function runLook(kit, job, ticks = LOOKS.ticks, q = LOOKS) {
    const { roamer: { S: s }, compass, sight, tick } = startLook(kit, job), cos = [0, 0], num = [0, 0]; let slip = 0, far = 0, looked = null;
    for (let k = 0; k < ticks; k++) {
        tick(k); far = Math.max(far, Math.hypot(s.x, s.y)); if (s.mode === "look") { slip = wrap(s.phi - s.th); continue; }
        if (!looked) { looked = {}; if (sight) { const { lean, rough } = settles(compass, (th) => sight({ x: 0, y: 0, up: 0, th }, k), slip, q); looked = { drag: two(wrap(slip + (job.facing || 0) * DEG) / DEG), lean: two(lean), rough: two(rough) }; } }
        const m = k < q.minute ? 0 : 1; cos[m] += Math.cos(s.phi - s.th - slip); num[m]++;
    }
    return { ...job, ticks, visits: s.visits.map((v) => [v.k, v.flower, +v.bad, +v.go, two(v.off), +v.sought]), homes: s.homes.map(two), kept: cos.map((x, m) => (num[m] ? Math.round((1000 * x) / num[m]) / 1000 : null)), given: s.given, put: s.put, far: two(far), ...looked };
}

/** Every registered run. */
export function lookJobs(q = LOOKS) {
    const ways = Object.keys(WAYS), { wind } = q, page = q.page.flatMap((seed) => [...["TOLD", "SHUT"].map((arm) => ({ set: "PAGE", seed, cover: null, wind, arm })), ...q.covers.flatMap((cover) => ways.map((arm) => ({ set: "PAGE", seed, cover, wind, arm })))]);
    return [...page, ...q.turned.flatMap((seed, i) => ways.map((arm) => ({ set: "TURNED", seed, cover: 0, wind, arm, facing: q.by * (1 + (i % (360 / q.by - 1))) })))];
}

// ---- what the note forecasts --------------------------------------------------------------------------------------------------------------------------------------

/** Section 18.4's lines: in how many gardens; a tenth more; nine tenths; degrees. */
export const LOOK_BOUNDS = Object.freeze({ gardens: 10, more: 1.1, share: 0.9, once: 5, steady: 3 });
const is = (w) => (r) => Object.entries(w).every(([k, v]) => r[k] === v), page = (arm, cover) => ({ set: "PAGE", arm, cover }), turned = (arm) => ({ set: "TURNED", arm }), TINY = 1e-9;
/** The flowers all the lives of a kind found, before tick `until`: found(rows, { set, arm, cover }). */
export const found = (rows, w, until = Infinity) => sum(rows.filter(is(w)).map((r) => r.visits.filter((v) => v[0] < until).length));
/** Section 18.4: { id: { held (null when a set is not whole), said } }. */
export function scoreLooks(rows, q = LOOKS, b = LOOK_BOUNDS) {
    const all = lookJobs(q), out = {}, whole = (w) => rows.filter(is(w)).length === all.filter(is(w)).length, put = (id, ws, f) => { const [held, said] = ws.every(whole) ? f() : [null, "NOT READ"]; out[id] = { held, said }; }, n = (w, until) => found(rows, w, until), S = (c) => page("STEADY", c), T = (c) => page("TWICE", c), O = (c) => page("ONCE", c), [clear, clouds, full] = q.covers;
    const against = (id, A, B, test, what) => put(id, [A, B], () => { const x = n(A), y = n(B); return [test(x, y), `${what}: ${x} flowers against ${y}`]; }), size = (w) => { const a = rows.filter(is(w)); return sum(a.map((r) => Math.abs(r.lean))) / a.length; };
    put("W1", [S(clear), O(clear)], () => { const O1 = rows.filter(is(O(clear))), k = rows.filter(is(S(clear))).filter((r) => r.visits.length > O1.find((x) => x.seed === r.seed).visits.length).length; return [k >= b.gardens, `clear sky: STEADY finds more than ONCE in ${k} of ${q.page.length} gardens`]; });
    against("W2", S(clear), O(clear), (x, y) => x >= b.more * y - TINY, "clear sky, STEADY and ONCE"); against("W3", S(clouds), O(clouds), (x, y) => x > y, `clouds ${clouds}, STEADY and ONCE`); against("W4", S(full), O(full), (x, y) => x >= b.share * y - TINY, "full cloud, STEADY and ONCE");
    const shut = page("SHUT", null); put("W5", [S(clear), shut], () => { const x = n(S(clear), q.minute), y = n(shut, q.minute); return [x > y, `the first minute under a clear sky, STEADY and SHUT: ${x} flowers against ${y}`]; });
    against("T1", T(clear), O(clear), (x, y) => x > y, "clear sky, TWICE and ONCE"); against("T2", T(full), O(full), (x, y) => x < y, "full cloud, TWICE and ONCE"); put("T3", q.covers.flatMap((c) => [T(c), S(c)]), () => { const [x, y] = [T, S].map((A) => sum(q.covers.map((c) => n(A(c))))); return [x < y, `the three skies, TWICE and STEADY: ${x} flowers against ${y}`]; });
    against("F1", turned("STEADY"), turned("ONCE"), (x, y) => x >= b.share * y - TINY, "from other starts, STEADY and ONCE"); against("F2", turned("STEADY"), turned("ONCE"), (x, y) => x < b.more * y - TINY, "from other starts, STEADY and ONCE"); against("F3", turned("TWICE"), turned("ONCE"), (x, y) => x < y, "from other starts, TWICE and ONCE");
    put("M1", [O(clear)], () => { const x = size(O(clear)); return [x >= b.once, `clear sky: ONCE's compass leans by ${x.toFixed(1)} degrees`]; }); put("M2", [S(clear)], () => { const x = size(S(clear)); return [x <= b.steady, `STEADY's by ${x.toFixed(1)}`]; }); return out;
}
/** The rule of section 18.4 for the page's fly: of ONCE, TWICE and STEADY the one that finds the most flowers from the page's start, the three skies added up, if it finds more than ONCE under a clear sky and nine tenths as many everywhere else; else the next that does; else ONCE. */
export function wayFor(rows, q = LOOKS, b = LOOK_BOUNDS) {
    const n = (w) => found(rows, w), all = (arm) => sum(q.covers.map((c) => n(page(arm, c)))), [clear, ...clouds] = q.covers, enough = (arm, w) => n(w(arm)) >= b.share * n(w("ONCE")) - TINY, fits = (arm) => arm === "ONCE" || (n(page(arm, clear)) > n(page("ONCE", clear)) && clouds.every((c) => enough(arm, (a) => page(a, c))) && enough(arm, turned));
    return Object.keys(WAYS).sort((x, y) => all(y) - all(x)).find(fits);
}
