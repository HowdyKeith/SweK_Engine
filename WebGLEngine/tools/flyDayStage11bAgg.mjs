// WebGLEngine/tools/flyDayStage11bAgg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayPlume-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 20
// (committed at 2a9b226e3, before this file existed).
//
//   node tools/flyDayStage11bAgg.mjs <node json> <page json>
//
// THE ONE READER OF STAGE 11b (20.3): tools/flyDayPlumeRun.mjs's node file and tools/ship/flyDay.mjs --stage 11b's page file, read once, against the two committed records they are held to (11a's node
// record and stage 8's, read from their own places by 20.2's sha256s).
//   * FILES (integrity): the page's copy and node's are the committed one by both sha256s; node's 2000 NO-ODOUR trials are 11a's, every field equal; node's file holds 2000 trials of each condition, whole
//     (flyPlume.runShapeOk), and walks 0 to 19 five ways, each its own trial's; the page's holds walks 0 to 19 five ways and days 0 to 9; both in order, neither a try-out; 11a's and stage 8's records are
//     the committed ones. As a build choice (20.7) FILES also asks that each record is whole for what the rows read: the shown walks' samples each timed, walks 0 and 1 with every sample (its bytes give the
//     walk's sha256), and every day whole by stage 8's own check (its clock apart, which is DAY's), so that a broken file misses FILES rather than breaking the read.
//   * COPY: 19.3's four weighed rules on the plume, in the copy (flyDayPlume.copyOf). WALKS: the page's 100 walks are node's bit for bit (flyDayPlume.sameWalk).
//   * DAY: on each of days 0 to 9: the six-act clock is stage 8's with node's walk in it (flyDayPlume.clockWithWalk); the walk is node's walk k; forage by C1, the threat by stage 6's SAME and the chase by
//     C1' (stage 8's sameDayRow, 16.3); the six orient fields, `out` too, and every tick's phi within 1e-9 (stage 8's orientDiffs).
//   * D3-PLUME: over every sample of the 20 shown walks, its drawing with its share of the walk's computing: median <= 6.67 ms, p95 <= 13.3 ms; and the copy ready within 2 s.
//   * THE CLAIM, IN-DAY: flyDayPlume.claimOf; THE BRIER SCORE: flyDayPlume.brierOf (6 terms; FILES alone if FILES missed).
//   * REPORTED (20.3, not rows): FULL by 3 and by 4 min against 11a's, and the trials that changed outcome; OFFx0's gain by 4 min; how many of walks 0 to 99 find the source and when; the loading time by
//     part; each act's share of a day; the files' sizes; the browser; and (a build choice) a shown sample's whole time on the page, the largest differences on DAY, and the modules changed since the run.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../brain/flyDayPlume.mjs";
import * as P from "../brain/flyPlume.mjs";
import * as Wh from "../brain/flyDayWhole.mjs";
import { COPY } from "../brain/flyPlumeCopy.mjs";
import { SIX, orientDiffs, pageIntegrity, sameDayRow } from "./flyDayStage8Agg.mjs";
import { medianOf, nearestRank } from "./flyDayStage1Agg.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const X = D.DAY_PLUME, B = X.bounds, J = (x) => JSON.stringify(x), int = Number.isInteger, fin = (x) => typeof x === "number" && Number.isFinite(x), hex64 = (h) => /^[0-9a-f]{64}$/.test(String(h));
const sha256 = (b) => createHash("sha256").update(b).digest("hex"), ms = (x) => fin(x) && x >= 0;
const HOLD = (b) => (b ? "HOLDS" : "MISSES"), c0 = (n) => n.toLocaleString("en-US"), ms2 = (x) => (fin(x) ? x.toFixed(2) : "-"), e2 = (x) => (x === 0 ? "0" : fin(x) ? x.toExponential(2) : String(x));
const some = (list, n = 6) => list.slice(0, n).join("; ") + (list.length > n ? `; and ${list.length - n} more` : "");
const maxOf = (a) => { let m = null; for (const x of a) if (m === null || x > m) m = x; return m; };
/** What the registered files must be (20.2); the gate reads made-up ones of its own size. */
export const WANT = Object.freeze({ copy: COPY, held: X.held, trials: X.trials.n, seed0: X.seed0, samples: X.trials.samples, walks: D.runWalks(false), shown: D.pageWalks(false), days: X.days });

// ---- FILES ---------------------------------------------------------------------------------------------------------------------------------------
const sameCopy = (c, want) => !!c && ["gzip", "unpacked"].every((k) => !!c[k] && c[k].bytes === want[k].bytes && c[k].sha256 === want[k].sha256);
/** A walk's record is one (its own numbers agree), and is the walk asked for: the reasons it is not. */
export function walkWhy(w, ask) {
    if (!w || typeof w !== "object") return ["no record"];
    const why = [];
    if (w.k !== ask.k || w.seed !== ask.seed || w.cond !== ask.cond) why.push(`not walk ${ask.k} ${ask.cond} (seed ${ask.seed})`);
    if (!int(w.n) || w.n < 1 || w.n > X.samples || typeof w.found !== "boolean" || (!w.found && w.n !== X.samples) || w.ticks !== D.ticksOf(w.n) || !fin(w.left) || (w.found !== (w.left <= P.PLUME.successCm)) || !hex64(w.sha256))
        why.push("its samples, outcome, ticks, last distance or sha256");
    return why;
}
/** Node's file is the registered run, whole: the reasons it is not. */
export function nodeWhy(node, want = WANT) {
    const why = [], N = node || {};
    if (N.round !== X.round || N.section !== X.registration.section || N.path !== "node" || !N.registration || N.registration.registeredAt !== X.registration.registeredAt) why.push("node's file is not stage 11b's node run (its round, section or registration)");
    if (N.tryout !== false) why.push("a TRYOUT node file: not the registered run");
    if (!sameCopy(N.copy, want.copy)) why.push("node's copy of the plume is not the committed one");
    const shape = P.runShapeOk({ ...N, stage: "11a" }, { trials: want.trials, seed0: want.seed0, samples: want.samples });
    if (shape.length) why.push(`node's trials: ${some(shape, 4)}`);
    const ws = Array.isArray(N.walks) ? N.walks : [];
    if (ws.length !== want.walks.length) why.push(`node's ${ws.length} walks, not ${want.walks.length}`);
    else ws.forEach((w, i) => {
        const a = want.walks[i], bad = walkWhy(w, a), list = N.conditions && N.conditions[a.cond] && N.conditions[a.cond].trials, t = Array.isArray(list) ? list[a.seed - want.seed0] : null;
        if (!bad.length && (!t || w.found !== P.successBy(t) || (w.found && w.n !== t.found))) bad.push("not its trial's");
        if (bad.length) why.push(`node's walk ${a.k} ${a.cond}: ${bad.join("; ")}`);
    });
    return why;
}
/** A page day as stage 8's reader takes one: the walk apart, and a clock made of the day's own acts (whether the page's own clock is right is DAY's). */
export function asStage8Day(d) {
    const len = (x) => (int(x) && x >= 0 ? x : 0), acts = [["morning", Wh.DAY_WHOLE.homeAt], ["forage", len(d && d.forage && d.forage.ticks)], ["threat", len(d && d.threat && d.threat.frames)], ["chase", len(d && d.chase && d.chase.ticks)], ["evening", 1500 - Wh.DAY_WHOLE.homeAt]];
    let at = 0; const clock = acts.map(([a, n]) => { const s = Wh.spanOf(a, at, n); at += n; return s; });
    const { walk, ...rest } = d || {};
    return { ...rest, clock };
}
/** The page's file is the registered run, whole: the reasons it is not. dayCheck: stage 8's own check of page days (the gate's made-up days have their own). */
export function pageWhy(page, want = WANT, { dayCheck = pageIntegrity } = {}) {
    const why = [], Q = page || {};
    if (Q.round !== X.round || Q.section !== X.registration.section || Q.path !== "page" || !Q.registration || Q.registration.registeredAt !== X.registration.registeredAt) why.push("the page's file is not stage 11b's page run (its round, section or registration)");
    if (Q.tryout !== false) why.push("a TRYOUT page file: not the registered run");
    if (Q.device !== null) why.push("the page run asked for a device (20.2: none)");
    if (!Array.isArray(Q.pageErrors) || Q.pageErrors.length) why.push("the page reported errors");
    if (!sameCopy(Q.copy, want.copy)) why.push("the page's copy of the plume is not the committed one");
    if (!Q.copy || !Q.copy.ms || !["fetch", "check", "unpack", "checkUnpacked", "total"].every((k) => ms(Q.copy.ms[k]))) why.push("the copy's loading times");
    const ws = Array.isArray(Q.walks) ? Q.walks : [];
    if (ws.length !== want.shown.length) why.push(`the page's ${ws.length} walks, not ${want.shown.length}`);
    else ws.forEach((w, i) => {
        const a = want.shown[i], bad = walkWhy(w, a);
        if (!bad.length) {
            if (!ms(w.computeMs)) bad.push("its computing's time");
            if (a.show ? w.shown !== w.n || w.early !== false || !Array.isArray(w.draw) || w.draw.length !== w.n || !w.draw.every(ms) || !ms(w.wallMs) : w.shown !== undefined || w.draw !== undefined) bad.push(a.show ? "not every sample shown and timed" : "shown, not computed only");
            if (a.every) { const b = typeof w.every === "string" ? Buffer.from(w.every, "base64") : Buffer.alloc(0); if (b.length !== 49 * w.n || sha256(b) !== w.sha256) bad.push("its every sample is not its sha256's"); }
            else if (w.every !== undefined) bad.push("every sample, on a walk that is not 0 or 1");
        }
        if (bad.length) why.push(`the page's walk ${a.k} ${a.cond}: ${bad.join("; ")}`);
    });
    const ds = Array.isArray(Q.days) ? Q.days : [];
    if (J(ds.map((d) => d && d.k)) !== J(want.days)) why.push(`the page's days are not ${want.days[0]} to ${want.days[want.days.length - 1]} in order (${ds.length} days)`);
    else {
        const c = dayCheck({ ...Q, round: "fly-day-stage8", section: 16, days: ds.map(asStage8Day) });
        if (!c.ok) why.push(`the page's days are not whole: ${some(c.bad, 3)}`);
        ds.forEach((d) => { const w = d.walk; if (!w || w.early !== false || w.shown !== w.n || walkWhy(w, { k: w.k, seed: w.seed, cond: w.cond }).length) why.push(`day ${d.k} has no whole walk in it`); });
    }
    return why;
}
/** FILES (integrity, 20.3): { held, miss }. sha11a, sha8: the two held records' bytes' sha256s. */
export function filesRow({ node, page, node11a, sha11a, sha8 }, want = WANT, opts = {}) {
    const miss = [];
    if (sha11a !== want.held.node11a.sha256) miss.push(`11a's record is not the committed one (sha256 ${String(sha11a).slice(0, 16)}...)`);
    if (sha8 !== want.held.node8.sha256) miss.push(`stage 8's record is not the committed one (sha256 ${String(sha8).slice(0, 16)}...)`);
    miss.push(...nodeWhy(node, want));
    const own = (r) => r && r.conditions && r.conditions["NO-ODOUR"] && r.conditions["NO-ODOUR"].trials;
    if (!Array.isArray(own(node)) || J(own(node)) !== J(own(node11a))) miss.push("node's NO-ODOUR trials are not 11a's");
    miss.push(...pageWhy(page, want, opts));
    return { held: miss.length === 0, miss };
}

// ---- WALKS, DAY, D3-PLUME ------------------------------------------------------------------------------------------------------------------------
/** WALKS: { n (the page's walks that are node's), of, differ: [{ k, cond }] }. */
export function walksRow(node, page) {
    const differ = page.walks.filter((w, i) => !D.sameWalk(node.walks[i], w)).map((w) => ({ k: w.k, cond: w.cond }));
    return { n: page.walks.length - differ.length, of: page.walks.length, differ };
}
/** DAY: { n (the days that held), of, days: [{ k, held, why, orient, phi, chase }] }, against stage 8's node days and node's walks. */
export function dayRow(node, page, node8, tol = B.tol) {
    const byK = new Map(node.walks.filter((w) => w.cond === "FULL").map((w) => [w.k, w]));
    const days = page.days.map((d) => {
        const n = node8.days[d.k], w = byK.get(d.k), why = [];
        if (!n || !n.full || !w) return { k: d.k, held: false, why: ["no such day in stage 8's record, or no such walk in node's"] };
        if (!D.clockOk6(d.clock)) why.push("the clock is not six acts, whole from tick 0");
        if (J(d.clock) !== J(D.clockWithWalk(n.clock, w.ticks))) why.push(`the clock is not stage 8's with the walk's ${w.ticks} ticks in it`);
        if (!D.sameWalk(w, d.walk)) why.push(`the walk is not node's walk ${d.k}`);
        const s = sameDayRow(node8, { days: [{ ...d, clock: n.clock }] }).days[0], o = orientDiffs(d, n);
        if (!s.forage) why.push("forage (C1)");
        if (!s.threat) why.push(`the threat (${s.threatMiss.join(", ")})`);
        if (!s.chase) why.push("the chase (C1')");
        for (const f of SIX) if (!(o.fields[f] <= tol)) why.push(`the orient life's ${f} (by ${e2(o.fields[f])})`);
        if (o.phi.ticks !== 1500 || !(o.phi.largest <= tol)) why.push(`phi (by ${e2(o.phi.largest)} over ${o.phi.ticks} ticks)`);
        return { k: d.k, held: why.length === 0, why, orient: o.fields, phi: o.phi.largest, chase: s.chaseLargest };
    });
    return { n: days.filter((x) => x.held).length, of: days.length, days };
}
/** D3-PLUME: every shown sample's time (its drawing and its share of the computing) and the copy's: { n, median, p95, max, ready }. */
export function d3Row(page) {
    const a = page.walks.filter((w) => w.draw).flatMap((w) => D.drawOf(w));
    return { n: a.length, median: a.length ? medianOf(a) : null, p95: a.length ? nearestRank(a, 0.95) : null, max: maxOf(a), ready: page.copy.ms.total };
}

// ---- the read ------------------------------------------------------------------------------------------------------------------------------------
/** The whole read: { lines, rows, claim, brier }. */
export function readStage11b({ node, page, node11a, node8, sha11a, sha8, bytes = {}, modulesNow = null, want = WANT, opts = {} }) {
    const F = X.forecasts, lines = [`STAGE 11b (brain/FLY_DAY_DEMO_WIP.md section 20, registered at ${X.registration.registeredAt}): the walk up the measured plume, in the day and on the page`];
    const fr = filesRow({ node, page, node11a, sha11a, sha8 }, want, opts);
    lines.push(`FILES ${HOLD(fr.held)} (integrity): the page's copy and node's are the committed one; node's ${c0(want.trials)} NO-ODOUR trials are 11a's; node holds ${c0(want.trials)} trials of each condition and ${want.walks.length} walks; the page holds ${want.shown.length} walks and ${want.days.length} days; `
        + `neither is a try-out; 11a's record and stage 8's are the committed ones (${want.held.node11a.sha256.slice(0, 16)}..., ${want.held.node8.sha256.slice(0, 16)}...)` + (fr.miss.length ? `; missed: ${some(fr.miss, 12)}` : ""));
    if (!fr.held) {
        const rows = { FILES: false }, claim = D.claimOf(rows), brier = D.brierOf(rows, claim);
        lines.push("FILES MISSED: nothing else is weighed (20.3).", `THE CLAIM: IN-DAY ${claim["IN-DAY"]}`, `BRIER over ${brier.terms} (FILES alone): ${brier.score.toFixed(4)} (FILES ${F.FILES} -> 0)`);
        return { lines, rows, claim, brier };
    }
    const cp = D.copyOf(node), wk = walksRow(node, page), dy = dayRow(node, page, node8), d3 = d3Row(page), n = node.seeds.trials, b = cp.bounds, C = cp.counts;
    const rows = D.rowsOf({ files: true, copy: cp.held, walks: wk.n, walksOf: wk.of, days: dy.n, daysOf: dy.of, median: d3.median, p95: d3.p95, ready: d3.ready }), claim = D.claimOf(rows), brier = D.brierOf(rows, claim);
    lines.push(`COPY ${HOLD(rows.COPY)}: in the copy, of ${c0(n)} trials by 3 min: PORT ${HOLD(cp.rows.PORT)} (FULL ${C.FULL}, bounds ${b.port[0]} to ${b.port[1]}); WIND-OFF ${HOLD(cp.rows["WIND-OFF"])} (${C["WIND-OFF"]}, at most ${b.windOff}); `
        + `ON×0 ${HOLD(cp.rows["ON×0"])} (${C.ONx0}, at most ${b.onX0}); OFF×0 ${HOLD(cp.rows["OFF×0"])} (${C.OFFx0}, ${C.FULL - C.OFFx0} fewer than FULL, at least ${b.offX0})`);
    lines.push(`WALKS ${HOLD(rows.WALKS)}: the page's walks that are node's, bit for bit: ${wk.n} of ${wk.of}` + (wk.differ.length ? ` (not: ${some(wk.differ.map((x) => `${x.k} ${x.cond}`), 12)})` : ""));
    lines.push(`DAY ${HOLD(rows.DAY)}: days with the walk that are stage 8's node days, the walk node's and the clock moved by it: ${dy.n} of ${dy.of}`);
    for (const x of dy.days) if (!x.held) lines.push(`  missed: day ${x.k}: ${some(x.why)}`);
    lines.push(`D3-PLUME ${HOLD(rows["D3-PLUME"])}: a shown sample's drawing, with its share of the walk's computing, over ${c0(d3.n)} samples: median ${ms2(d3.median)} ms, p95 ${ms2(d3.p95)} ms (bounds ${B.median} and ${B.p95}), max ${ms2(d3.max)} ms; the copy ready in ${ms2(d3.ready)} ms (bound ${c0(B.readyMs)})`);
    lines.push(`THE CLAIM: IN-DAY ${claim["IN-DAY"]} (COPY, WALKS, DAY and D3-PLUME ${X.registration.weighed.every((r) => rows[r]) ? "all hold" : "do not all hold"})`);
    lines.push(`BRIER over ${brier.terms} (the five rows and IN-DAY): ${brier.score.toFixed(4)} (` + Object.keys(brier.each).map((k) => `${k} ${F[k]} -> ${k === "IN-DAY" ? (claim["IN-DAY"] === "SUPPORTED" ? 1 : 0) : rows[k] ? 1 : 0}`).join(", ") + ")");
    // reported (20.3)
    const T = (r, c) => r.conditions[c].trials, by = [[P.PLUME.scoreAt, "3 min"], [P.PLUME.samples, "4 min"]];
    lines.push("(reported) FULL in the copy against 11a's in the whole plume, the same seeds:");
    for (const [at, name] of by) {
        const a = T(node, "FULL").map((t) => P.successBy(t, at)), z = T(node11a, "FULL").map((t) => P.successBy(t, at)), lost = z.filter((x, i) => x && !a[i]).length, won = z.filter((x, i) => !x && a[i]).length;
        lines.push(`  by ${name}: ${a.filter(Boolean).length} against ${z.filter(Boolean).length}; ${lost + won} trials changed outcome (${lost} found it only in the whole plume, ${won} only in the copy); OFF×0's gain ${P.countBy(T(node, "FULL"), at) - P.countBy(T(node, "OFFx0"), at)} against ${P.countBy(T(node11a, "FULL"), at) - P.countBy(T(node11a, "OFFx0"), at)}`);
    }
    const hundred = T(node, "FULL").slice(0, X.walks), when = hundred.filter((t) => P.successBy(t)).map((t) => t.found / X.hz);
    lines.push(`(reported) walks 0 to ${hundred.length - 1}, the whole walker: ${when.length} find the source` + (when.length ? `, after a median of ${medianOf(when).toFixed(1)} s of the fly's time (${Math.min(...when).toFixed(1)} to ${maxOf(when).toFixed(1)})` : ""));
    const L = page.copy.ms;
    lines.push(`(reported) the copy's loading: fetched in ${ms2(L.fetch)} ms, its sha256 ${ms2(L.check)}, unpacked in ${ms2(L.unpack)}, its levels' sha256 ${ms2(L.checkUnpacked)}: ${ms2(L.total)} ms in all, from this machine's own server`);
    const acts = [...X.acts, "portrait"], tot = Object.fromEntries(acts.map((a) => [a, page.days.reduce((s, d) => s + ((d.actMs && d.actMs[a]) || 0), 0)])), all = acts.reduce((s, a) => s + tot[a], 0);
    lines.push(`(reported) each act's share of a day's time on the page, unpaced, over ${page.days.length} days: ${acts.map((a) => `${a} ${(tot[a] / 1000 / page.days.length).toFixed(2)} s (${all ? (100 * tot[a] / all).toFixed(0) : "-"}%)`).join(", ")}; the threat's holds the page's own key`);
    const sh = page.walks.filter((w) => w.draw), wall = sh.reduce((s, w) => s + w.wallMs, 0), ns = sh.reduce((s, w) => s + w.n, 0);
    lines.push(`(reported) a shown sample's whole time on the page, with the page's own turn after each: ${ns ? ms2(wall / ns) : "-"} ms on average over ${c0(ns)} samples (the drawing's time above is its calls', and a browser may draw later)`);
    const big = (f) => maxOf(dy.days.filter((x) => x.orient).map(f));
    lines.push(`(reported) the days' largest differences from stage 8's node days: ${SIX.map((f) => `${f} ${e2(big((x) => x.orient[f]))}`).join(", ")}, phi ${e2(big((x) => x.phi))}, the chase's ${e2(big((x) => x.chase))}`);
    lines.push(`(reported) the files: node's ${c0(bytes.node ?? 0)} bytes, the page's ${c0(bytes.page ?? 0)}, the copy ${c0(want.copy.gzip.bytes)}; the browser: ${page.browser ? `${page.browser.userAgent} (${page.browser.cores} cores, navigator.gpu ${page.browser.gpu})` : "-"}`);
    for (const [who, r, s] of [["node's run", node, fin(node.runMs) ? node.runMs / 1000 : null], ["the page's run", page, page.seconds]])
        if (r.machine) lines.push(`(reported) ${who}: ${fin(s) ? s.toFixed(0) : "-"} s on ${r.machine.cores} cores; load before ${(r.machine.load.before || []).map((x) => x.toFixed(2)).join(" ")}, after ${(r.machine.load.after || []).map((x) => x.toFixed(2)).join(" ")}`);
    if (modulesNow) lines.push(`(reported) the runs' modules that differ from the files as they are now: ${modulesNow.length ? modulesNow.join(", ") : "none"}`);
    return { lines, rows, claim, brier, copy: cp, walks: wk, day: dy, d3 };
}
/** The modules either run recorded whose files are not the same now. */
export function modulesChanged(runs, read = (rel) => fs.readFileSync(path.join(ENG, rel))) {
    const out = new Set();
    for (const r of runs) for (const [m, h] of Object.entries((r && r.modules) || {})) { let now = null; try { now = sha256(read(m)); } catch { /* gone */ } if (now !== h) out.add(m); }
    return [...out].sort();
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [nf, pf, ...rest] = process.argv.slice(2);
    if (!nf || !pf || rest.length) { console.error("usage: node tools/flyDayStage11bAgg.mjs <node json> <page json>"); process.exit(2); }
    const [nb, pb, b11, b8] = [nf, pf, path.join(ENG, X.held.node11a.file), path.join(ENG, X.held.node8.file)].map((f) => fs.readFileSync(f)), [node, page, node11a, node8] = [nb, pb, b11, b8].map((b) => JSON.parse(b.toString("utf8")));
    const r = readStage11b({ node, page, node11a, node8, sha11a: sha256(b11), sha8: sha256(b8), bytes: { node: nb.length, page: pb.length }, modulesNow: modulesChanged([node, page]) });
    for (const l of r.lines) console.log(l);
}
