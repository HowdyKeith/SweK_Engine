// WebGLEngine/tools/flyDayStage12bAgg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDaySong-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 22
// (committed at 3ee2b6e0b, before this file existed).
//
//   node tools/flyDayStage12bAgg.mjs <node json> <page json>
//
// THE ONE READER OF STAGE 12b (22.3): tools/flyDaySongRun.mjs --registered's file and tools/ship/flyDay.mjs --stage 12b's, read once. It also reads, at their fixed paths, the circuit
// (vendor/male-cns/ear-circuit.json) and 12a's fetch record (for NET), stage 10's node file (for CHASE-SAME) and stage 10's page file (its chase ticks, reported beside the song's).
//   * NET (integrity), counted again here from the circuit's text, with this file's own code: its sha256 (12a's, as 12a's fetch record keeps it, and the node run's), 865 cells and 10483 edges, and
//     every edge's signed count by 22.2's rule (negative when the source is predicted gaba or glutamate) against the network the node run recorded, edge by edge in the file's order.
//   * CHASE-SAME (integrity): the 100 chases with the song against stage 10's node file: every chase's seven scores, and every tick of days 0 to 9's traces, each value by Object.is.
//   * HEARS, SAFE, GF-LEFT, GF-FIRST, RIGHT-QUIET, VPN1, PC1-QUIET, DNA02-QUIET, A1-QUIET: brain/flyDaySong.rowsOf on node's days and grid.
//   * PAGE: the page's days 0 to 19 against node's same days: every tick's s_L and s_R, every recorded spike (cell, step) by group and side, the JO counts (whole and a tick), the samples' sha256,
//     each exactly; and the chase's every tick by 11.7's C1' (tools/flyDayStage4aAgg.cardNear). Equal on 20 of 20.
//   * D3-SONG: the page's chase ticks with the song, whole (the chase's step, the ear, the model's 100 steps, the samples and the drawing), over the 20 days: median <= 10 ms and p95 <= 20 ms
//     (tools/flyDayStage1Agg.medianOf and nearestRank, as stage 10's reader takes them).
//   * THE CLAIMS (22.3): NET or CHASE-SAME missed: neither is weighed. HEARD is SUPPORTED iff HEARS, PAGE and D3-SONG hold; SAFE iff its row holds.
//   * THE BRIER SCORE (22.4): the thirteen rows and HEARD (14 terms); NET and CHASE-SAME alone if an integrity row missed.
//   * REPORTED (22.3, not rows): each day's groups by side with their first spikes (tick, distance, bearing), the JO cells' mean rates and the chase's least distance; the grid's every case; the page's
//     chase ticks with the song's share, beside stage 10's chase steps; the song's loudness over the chase.
// It refuses a try-out file, a file of another stage, and a file that is not whole: then nothing is weighed.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as SG from "../brain/flyDaySong.mjs";
import * as C from "../brain/flyDayChase.mjs";
import * as Wh from "../brain/flyDayWhole.mjs";
import * as EAR from "../brain/flyEar.mjs";
import { MODULES } from "./flyDaySongRun.mjs";
import { cardNear } from "./flyDayStage4aAgg.mjs";
import { medianOf, nearestRank } from "./flyDayStage1Agg.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const X = SG.SONG, J = (x) => JSON.stringify(x), int = Number.isInteger, fin = (x) => typeof x === "number" && Number.isFinite(x), hex64 = (h) => /^[0-9a-f]{64}$/.test(String(h));
export const SEVEN = Object.freeze(["inFront", "scored", "sumAbsE", "first", "never", "stood", "least"]);
const SIDE3 = Object.freeze(["L", "R", "none"]), TICKS = C.DAY_CHASE.ticks, STEPS = TICKS * X.stepsPerTick;
/** The page run's fixed facts, stage 10's (18.2): the right eye's 57 LPLC2 units and the left's 58, the day's middle, no cut. */
export const PAGE_FACTS = Object.freeze({ units: Object.freeze({ R: 57, L: 58 }), middleAt: Wh.DAY_WHOLE.homeAt });
const SEEDS = Object.freeze(Object.keys(Wh.daySeeds(0))), sameSeeds = (a, b) => !!a && !!b && Object.keys(a).length === SEEDS.length && SEEDS.every((f) => a[f] === b[f]);
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const HOLD = (b) => (b ? "HOLDS" : "MISSES"), f1 = (x) => (x === null || x === undefined ? "-" : x.toFixed(1)), f2 = (x) => (x === null || x === undefined ? "-" : x.toFixed(2));
const f3 = (x) => (x === null || x === undefined ? "-" : x.toFixed(3)), deg = (e) => (e * 180 / Math.PI).toFixed(1);

// ---- the files' checks -------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const numList = (a, n, lo = -Infinity, hi = Infinity) => Array.isArray(a) && a.length === n && a.every((x) => fin(x) && x >= lo && x <= hi);
const okJo = (jo) => !!jo && SIDE3.every((s) => !!jo[s] && ["joA", "joB", "joOther"].every((g) => int(jo[s][g]) && jo[s][g] >= 0));
const okJoTicks = (jt, n) => !!jt && ["L", "R"].every((s) => !!jt[s] && numList(jt[s].joA, n, 0) && numList(jt[s].joB, n, 0) && jt[s].joA.every(int) && jt[s].joB.every(int));
const okSpikes = (sp, steps) => !!sp && X.recorded.every((g) => !!sp[g] && SIDE3.every((s) => Array.isArray(sp[g][s]) && sp[g][s].every((x, i, a) => Array.isArray(x) && x.length === 2 && int(x[0])
    && int(x[1]) && x[1] >= 0 && x[1] < steps && (i === 0 || x[1] >= a[i - 1][1]))));
const okFirst = (fi, sp) => !!fi && X.recorded.every((g) => !!fi[g] && SIDE3.every((s) => (sp[g][s].length === 0 ? fi[g][s] === null
    : !!fi[g][s] && fi[g][s].step === sp[g][s][0][1] && fi[g][s].cell === sp[g][s][0][0] && fi[g][s].tick === Math.floor(fi[g][s].step / X.stepsPerTick) && fin(fi[g][s].r) && fin(fi[g][s].e))));
/** A song record of a whole chase: { ok, why }. */
export function songOk(s, full) {
    const why = [];
    if (!s || s.ticks !== TICKS) why.push("not 800 ticks");
    else {
        if (!numList(s.sL, TICKS, 0, 1) || !numList(s.sR, TICKS, 0, 1) || ![...s.sL, ...s.sR].every((x) => Math.fround(x) === x)) why.push("s_L or s_R is not 800 float32 drives in [0, 1]");
        if (!okJo(s.jo)) why.push("the JO counts");
        if (full ? !okJoTicks(s.joTicks, TICKS) : s.joTicks !== null) why.push(full ? "the JO counts a tick" : "JO counts a tick on a day that is not full");
        if (!okSpikes(s.spikes, STEPS)) why.push("the spikes");
        else if (!okFirst(s.first, s.spikes)) why.push("the first spikes");
    }
    return { ok: why.length === 0, why };
}
/** The node file is the registered node run, whole: { ok, bad }. */
export function nodeIntegrity(node) {
    const bad = [], N = node || {};
    if (N.round !== "fly-day-stage12b" || N.section !== X.registration.section || N.path !== "node") bad.push("not stage 12b's node run (fly-day-stage12b, section 22, node)");
    if (N.tryout !== false) bad.push("a TRYOUT node file: not the registered experiment");
    if (!N.registration || N.registration.registeredAt !== X.registration.registeredAt) bad.push("the node file's registration is not section 22's");
    if (!N.modules || MODULES.some((m) => !hex64(N.modules[m]))) bad.push("the node file does not record its modules' sha256s");
    if (!N.circuit || N.circuit.path !== X.circuit.file || !hex64(N.circuit.sha256)) bad.push("the node file does not record the circuit and its sha256");
    const net = N.net || {};
    if (!int(net.n) || !int(net.E) || !Array.isArray(net.ids) || net.ids.length !== net.n || ["pre", "post", "cnt"].some((f) => !Array.isArray(net[f]) || net[f].length !== net.E))
        bad.push("the node file does not record the model's network whole");
    const days = Array.isArray(N.days) ? N.days : [];
    const dayOk = (d, k) => !!d && d.kind === "day" && d.k === k && d.seed === C.DAY_CHASE.lives[k] && d.lifSeed === X.seeds.day + X.seeds.stride * k && d.full === (k < X.fullDays)
        && !!d.chase && d.chase.seed === d.seed && !!d.chase.scores && SEVEN.every((f) => f in d.chase.scores)
        && (d.full ? !!d.chase.trace && C.TRACE_FIELDS.every((f) => Array.isArray(d.chase.trace[f]) && d.chase.trace[f].length === TICKS) : d.chase.trace === undefined)
        && songOk(d.song, d.full).ok && hex64(d.samples);
    if (days.length !== X.days || days.some((d, k) => !dayOk(d, k))) bad.push(`the days are not 0 to 99 in order, each its own chase with the song, days 0 to 19 in full (${days.length} days)`);
    const want = SG.gridCases(false), grid = Array.isArray(N.grid) ? N.grid : [];
    const caseOk = (c, w) => !!c && c.kind === "grid" && c.j === w.j && c.r === w.r && c.bearingDeg === w.bearingDeg && c.seed === w.seed && fin(c.sL) && fin(c.sR)
        && !!c.counts && X.recorded.every((g) => !!c.counts[g] && SIDE3.every((s) => int(c.counts[g][s]) && c.counts[g][s] >= 0)) && okJo(c.jo);
    if (grid.length !== want.length || grid.some((c, i) => !caseOk(c, want[i]))) bad.push(`the grid is not 22.2's 64 cases in order (${grid.length} cases)`);
    return { ok: bad.length === 0, bad };
}
/** The page file is the registered page run, whole: { ok, bad }. `want`: the circuit (22.2's; the gate's made-up one). */
export function pageIntegrity(page, want = X.circuit) {
    const bad = [], P = page || {};
    if (P.round !== "fly-day-stage12b" || P.section !== X.registration.section || P.path !== "page") bad.push("not stage 12b's page run (fly-day-stage12b, section 22, page)");
    if (P.tryout !== false) bad.push("a TRYOUT page file: not the registered run");
    if (!P.registration || P.registration.registeredAt !== X.registration.registeredAt) bad.push("the page file's registration is not section 22's");
    if (P.device !== null) bad.push("the page run asked for a device (22.2: the BOTH day on the CPU eye)");
    if (J(P.nUnits) !== J(PAGE_FACTS.units) || P.middleAt !== PAGE_FACTS.middleAt || P.ticksCut !== null) bad.push("the page run's units, middle or cut are not stage 10's (18.2)");
    if (!P.circuit || P.circuit.sha256 !== want.sha256) bad.push("the page's circuit is not 12a's");
    if (!Array.isArray(P.pageErrors) || P.pageErrors.length) bad.push("the page reported errors");
    const days = Array.isArray(P.days) ? P.days : [];
    const msOk = (m) => !!m && numList(m.whole, TICKS, 0) && numList(m.song, TICKS, 0);
    const dayOk = (d, i) => !!d && d.k === X.pageDays[i] && sameSeeds(d.seeds, Wh.daySeeds(d.k)) && d.eye === "cpu" && d.eyes === "both" && d.early === false && !!d.lesion && d.lesion.gfCut === false
        && Array.isArray(d.lesion.chase) && !d.lesion.chase.length && Array.isArray(d.lesion.forage) && !d.lesion.forage.length && !!d.threat && d.threat.eyes === "both"
        && !!d.chase && d.chase.seed === C.DAY_CHASE.lives[d.k] && d.chase.early === false && d.chase.ticks === TICKS && !!d.chase.scores && !!d.chase.trace
        && C.TRACE_FIELDS.every((f) => Array.isArray(d.chase.trace[f]) && d.chase.trace[f].length === TICKS)
        && d.chase.lifSeed === X.seeds.day + X.seeds.stride * d.k && songOk(d.chase.song, true).ok && msOk(d.chase.song.ms) && hex64(d.chase.samples) && fin(d.chase.msMedian);
    if (days.length !== X.pageDays.length || days.some((d, i) => !dayOk(d, i))) bad.push(`the days are not 22.2's page days 0 to 19 in order, each whole and intact, BOTH on the CPU, with the song (${days.length} days)`);
    return { ok: bad.length === 0, bad };
}
export const modulesChanged = (node, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => MODULES.filter((m) => sha256(read(m)) !== (node.modules || {})[m]);

// ---- the rows the files carry ------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** NET (integrity), counted again from the circuit's text with this file's own code: { held, miss, sha, cells, edges, negatives, negativeSources }. `want`: the circuit's sha256, cells and edges
 *  (22.2's; the gate's made-up one). */
export function netRow(node, circuitText, fetchRecord, want = X.circuit) {
    const miss = [], sha = sha256(circuitText), c = JSON.parse(String(circuitText)), Ns = Array.isArray(c.neurons) ? c.neurons : [], Es = Array.isArray(c.edges) ? c.edges : [], net = (node && node.net) || {};
    if (sha !== want.sha256) miss.push(`the circuit's sha256 is ${sha}, not 12a's`);
    if (!fetchRecord || !fetchRecord.circuit || fetchRecord.circuit.sha256 !== sha) miss.push("the circuit's sha256 is not the one 12a's fetch record keeps");
    if (!node || !node.circuit || node.circuit.sha256 !== sha) miss.push("the node run's circuit is not this file");
    if (Ns.length !== want.cells) miss.push(`the file has ${Ns.length} cells, not ${want.cells}`);
    if (Es.length !== want.edges) miss.push(`the file has ${Es.length} edges, not ${want.edges}`);
    if (net.n !== Ns.length || J(net.ids) !== J(Ns.map((x) => x.bodyId))) miss.push("the model's cells are not the file's, in its order");
    const nt = new Map(Ns.map((x) => [x.bodyId, x.nt])), type = new Map(Ns.map((x) => [x.bodyId, x.type])), ids = Array.isArray(net.ids) ? net.ids : [];
    let wrong = 0, firstWrong = null, negatives = 0;
    const sources = new Map();
    if (net.E !== Es.length) miss.push(`the model has ${net.E} edges, the file ${Es.length}`);
    else Es.forEach(([a, b, w], e) => {
        const inhib = nt.get(a) === "gaba" || nt.get(a) === "glutamate", want = inhib ? -w : w;
        if (inhib) { negatives++; sources.set(type.get(a), (sources.get(type.get(a)) || 0) + 1); }
        if (ids[net.pre[e]] !== a || ids[net.post[e]] !== b || net.cnt[e] !== want) { wrong++; if (firstWrong === null) firstWrong = e; }
    });
    if (wrong) miss.push(`${wrong} edges are not the file's with 22.2's sign (the first: edge ${firstWrong})`);
    return { held: miss.length === 0, miss, sha, cells: Ns.length, edges: Es.length, negatives, negativeSources: Object.fromEntries([...sources].sort((x, y) => String(x[0]).localeCompare(String(y[0])))) };
}
/** CHASE-SAME (integrity): node's 100 chases against stage 10's node file. { held, days: [{ k, held, miss }] }. */
export function chaseSameRow(node, s10) {
    const days = node.days.map((d, k) => {
        const t = s10 && Array.isArray(s10.days) ? s10.days[k] : null, miss = [];
        if (!t || !t.seeds || t.seeds.chase !== d.seed || !t.chase) miss.push("stage 10's day");
        else {
            for (const f of SEVEN) if (!Object.is(t.chase[f], d.chase.scores[f])) miss.push(`the score ${f}`);
            if (k < X.stage10Full) {
                const a = t.full && t.full.chase ? t.full.chase.trace : null, b = d.chase.trace;
                if (!a || !b) miss.push("the trace");
                else for (const f of C.TRACE_FIELDS) { const n = !Array.isArray(a[f]) || a[f].length !== b[f].length ? -1 : a[f].filter((v, j) => !Object.is(v, b[f][j])).length; if (n) miss.push(`${f} (${n < 0 ? "length" : n + " ticks"})`); }
            }
        }
        return { k, held: miss.length === 0, miss };
    });
    return { held: days.length === X.days && days.every((x) => x.held), days };
}
/** PAGE: { held, days: [{ k, held, miss, largest }] }. */
export function pageRow(node, page) {
    const days = page.days.map((d, i) => {
        const k = X.pageDays[i], n = node.days[k], miss = [], s = d.chase.song, ns = n.song;
        if (J(s.sL) !== J(ns.sL)) miss.push("s_L");
        if (J(s.sR) !== J(ns.sR)) miss.push("s_R");
        if (J(s.spikes) !== J(ns.spikes)) miss.push("the spikes");
        if (J(s.jo) !== J(ns.jo) || J(s.joTicks) !== J(ns.joTicks)) miss.push("the JO counts");
        if (d.chase.samples !== n.samples) miss.push("the samples' sha256");
        const c1 = cardNear({ card: { lives: [n.chase] } }, { lives: [{ seed: d.chase.seed, trace: d.chase.trace, scores: d.chase.scores }] });
        if (!c1.held) miss.push("the chase (C1')");
        return { k, held: miss.length === 0, miss, largest: c1.largest };
    });
    return { held: days.length === X.bounds.pageDays && days.every((x) => x.held), days };
}
const stats = (a) => (a.length ? { n: a.length, median: medianOf(a), p95: nearestRank(a, 0.95), max: Math.max(...a) } : { n: 0, median: null, p95: null, max: null });
/** D3-SONG: { held, n, median, p95, max, song (the song's share: the ear, the model, the samples and the ear's panel) }. */
export function d3SongRow(page, bounds = X.bounds) {
    const s = stats(page.days.flatMap((d) => d.chase.song.ms.whole));
    return { held: s.n > 0 && s.median <= bounds.tickMedianMs && s.p95 <= bounds.tickP95Ms, ...s, song: stats(page.days.flatMap((d) => d.chase.song.ms.song)) };
}

// ---- the read --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const firstWords = (fi) => (fi ? `t${fi.tick} ${f2(fi.r)} cm ${deg(fi.e)} deg` : "-");
const groupWords = (sp, fi) => X.recorded.map((g) => `${g} ${sp[g].L.length}/${sp[g].R.length}${sp[g].none.length ? "/" + sp[g].none.length : ""}`
    + (sp[g].L.length || sp[g].R.length || sp[g].none.length ? ` (${["L", "R", "none"].filter((s) => fi[g][s]).map((s) => `${s} ${firstWords(fi[g][s])}`).join(", ")})` : "")).join("; ");
/** The whole read: { lines, rows, claims, brier } (rows null when the files fail their checks). */
export function readStage12b({ node, page, s10, s10Page = null, circuitText, fetchRecord, modulesNow = null, want = X.circuit }) {
    const lines = [`STAGE 12b (brain/FLY_DAY_DEMO_WIP.md section 22, registered at ${X.registration.registeredAt}): the song in the day, through the ear's circuit`];
    const ni = nodeIntegrity(node), pi = pageIntegrity(page, want);
    if (!ni.ok || !pi.ok) {
        lines.push("THE FILES' CHECKS FAILED: nothing is weighed.", ...ni.bad.map((b) => "  node: " + b), ...pi.bad.map((b) => "  page: " + b));
        return { lines, rows: null, claims: { weighed: false, HEARD: "NOT WEIGHED", SAFE: "NOT WEIGHED" }, brier: null };
    }
    if (modulesNow && modulesNow.length) lines.push(`(reported) the node run's modules that differ from the files as they are now: ${modulesNow.join(", ")}`);
    const net = netRow(node, circuitText, fetchRecord, want), cs = chaseSameRow(node, s10), pg = pageRow(node, page), d3 = d3SongRow(page);
    const R = SG.rowsOf({ net: net.held, chaseSame: cs.held, page: pg.held, d3: d3.held, days: node.days, grid: node.grid }), rows = R.rows, K = R.counts;
    const claims = SG.claimsOf(rows), brier = SG.brierOf(rows, claims), missed = (a) => a.filter((x) => !x.held);
    // the groups counted again from the file by brain/flyEar.groupsOf (reported beside NET)
    const G = EAR.groupsOf(JSON.parse(String(circuitText))), sideN = (ids, s) => ids.filter((b) => G.side.get(b) === s).length;
    lines.push(`NET ${HOLD(net.held)} (integrity): the circuit's sha256 ${net.sha.slice(0, 16)}... (12a's), ${net.cells} cells, ${net.edges} edges, every edge's signed count by 22.2's rule against the node run's network`
        + `; ${net.negatives} edges negative, from ${Object.entries(net.negativeSources).map(([t, n]) => `${t} ${n}`).join(", ") || "none"}` + (net.miss.length ? `; missed: ${net.miss.join("; ")}` : ""));
    lines.push(`  the driven cells (the node run's): left JO-A ${node.driven.L.joA}, JO-B ${node.driven.L.joB}; right JO-A ${node.driven.R.joA}, JO-B ${node.driven.R.joB} (22.2: ${X.driven.L.joA}, ${X.driven.L.joB}; ${X.driven.R.joA}, ${X.driven.R.joB})`
        + `; by brain/flyEar.groupsOf on the file: left ${sideN(G.joA, "L")}, ${sideN(G.joB, "L")}; right ${sideN(G.joA, "R")}, ${sideN(G.joB, "R")}`);
    lines.push(`  the recorded groups (the node run's, left/right/none): ${X.recorded.map((g) => `${g} ${node.cells[g].L}/${node.cells[g].R}/${node.cells[g].none}`).join(", ")}`
        + `; by flyEar.groupsOf: ${X.recorded.map((g) => `${g} ${sideN(G[g], "L")}/${sideN(G[g], "R")}/${G[g].length - sideN(G[g], "L") - sideN(G[g], "R")}`).join(", ")}`);
    lines.push(`CHASE-SAME ${HOLD(cs.held)} (integrity): the chases with the song equal stage 10's on ${cs.days.filter((x) => x.held).length} of ${cs.days.length} (the seven scores; days 0 to 9's every tick)`
        + (missed(cs.days).length ? `; missed: ${missed(cs.days).slice(0, 12).map((x) => `day ${x.k} (${x.miss.join(", ")})`).join(", ")}` : ""));
    const B = X.bounds;
    lines.push(`HEARS ${HOLD(rows.HEARS)}: days with a spike of the song relay (either side): ${K.hears} of ${K.days} (bound ${B.hears})`);
    lines.push(`SAFE ${HOLD(rows.SAFE)}: days with no spike of either Giant Fiber: ${K.safe} of ${K.days} (bound ${B.safe})`);
    lines.push(`PAGE ${HOLD(rows.PAGE)}: the page's days 0 to 19 equal node's on ${pg.days.filter((x) => x.held).length} of ${pg.days.length} (s_L and s_R, the spikes, the JO counts, the samples' sha256; the chase by C1')`
        + `; the chase's largest difference ${Math.max(...pg.days.map((x) => x.largest)).toExponential(1)}` + (missed(pg.days).length ? `; missed: ${missed(pg.days).map((x) => `day ${x.k} (${x.miss.join(", ")})`).join(", ")}` : ""));
    lines.push(`D3-SONG ${HOLD(rows["D3-SONG"])}: the page's chase ticks with the song, whole: median ${f2(d3.median)} ms (bound ${B.tickMedianMs}), p95 ${f2(d3.p95)} ms (bound ${B.tickP95Ms}), max ${f2(d3.max)} ms, over ${d3.n} ticks`);
    lines.push(`GF-LEFT ${HOLD(rows["GF-LEFT"])}: of the ${K.gfDays} days with a GF spike, the left GF spiked first or alone on ${K.gfLeftFirst}` + (K.gfDays === 0 ? " (no day had one: the row asks nothing, 22.7)" : ""));
    const g1 = K.gfFirst;
    lines.push(`GF-FIRST ${HOLD(rows["GF-FIRST"])}: the grid at 0 deg: the left GF spikes at ${g1.gfAt.length ? g1.gfAt.join(", ") + " cm" : "no distance"}`
        + (g1.farthest !== null ? `; farthest ${g1.farthest} cm; a left relay cell spikes beyond it at ${g1.relayBeyond.length ? g1.relayBeyond.join(", ") + " cm" : "no distance"}` : ""));
    lines.push(`RIGHT-QUIET ${HOLD(rows["RIGHT-QUIET"])}: days with a spike of the right relay (${node.cells.relay.R} cells): ${K.relayR}`);
    lines.push(`VPN1 ${HOLD(rows.VPN1)}: days with a vPN1 spike: ${K.vpn1} (bound ${B.vpn1})`);
    lines.push(`PC1-QUIET ${HOLD(rows["PC1-QUIET"])}: days with no pC1 spike: ${K.pc1Quiet} (bound ${B.pc1Quiet})`);
    lines.push(`DNA02-QUIET ${HOLD(rows["DNA02-QUIET"])}: days with no DNa02 spike: ${K.dna02Quiet} (bound ${B.dna02Quiet})`);
    lines.push(`A1-QUIET ${HOLD(rows["A1-QUIET"])}: days with no AMMC-A1 spike: ${K.a1Quiet} (bound ${B.a1Quiet})`);
    lines.push(`THE CLAIMS (22.3): HEARD ${claims.HEARD}; SAFE ${claims.SAFE}`);
    lines.push(`THE BRIER SCORE (22.4) over ${brier.terms} terms: ${brier.score.toFixed(4)} (50% on every term would score 0.2500): ${Object.entries(brier.each).map(([k, v]) => `${k} ${v.toFixed(4)}`).join(", ")}`);
    // reported
    lines.push("REPORTED (22.3; not rows):");
    const rate = (n, cells) => (cells ? n / (cells * TICKS * X.tickMs / 1000) : 0);
    for (const d of node.days) {
        const s = d.song, jo = s.jo;
        lines.push(`  day ${d.k}: ${groupWords(s.spikes, s.first)}; JO Hz left A ${f1(rate(jo.L.joA, node.driven.L.joA))} B ${f1(rate(jo.L.joB, node.driven.L.joB))}, right A ${f1(rate(jo.R.joA, node.driven.R.joA))} B ${f1(rate(jo.R.joB, node.driven.R.joB))}`
            + `${jo.L.joOther + jo.R.joOther + jo.none.joOther ? `, other JO spikes ${jo.L.joOther}/${jo.R.joOther}/${jo.none.joOther}` : ""}; least ${f3(d.chase.scores.least)} cm`);
    }
    for (const c of node.grid) lines.push(`  grid ${c.j} (${c.r} cm, ${c.bearingDeg} deg): s_L ${f3(c.sL)} s_R ${f3(c.sR)}; ${X.recorded.map((g) => `${g} ${c.counts[g].L}/${c.counts[g].R}${c.counts[g].none ? "/" + c.counts[g].none : ""}`).join(", ")}`
        + `; JO left ${c.jo.L.joA}+${c.jo.L.joB}, right ${c.jo.R.joA}+${c.jo.R.joB}`);
    const s10ms = s10Page && Array.isArray(s10Page.days) ? s10Page.days.map((d) => d.chase && d.chase.msMedian).filter(fin) : [];
    lines.push(`  the page's chase ticks with the song: whole median ${f2(d3.median)} ms, p95 ${f2(d3.p95)} ms; the song's share median ${f2(d3.song.median)} ms, p95 ${f2(d3.song.p95)} ms over ${d3.song.n} ticks`
        + `; beside stage 10's page chase steps (the step alone, each day's median): ${s10ms.length ? `${f3(Math.min(...s10ms))} to ${f3(Math.max(...s10ms))} ms over ${s10ms.length} days` : "not in its file"}`
        + `; this page's steps alone ${f3(Math.min(...page.days.map((d) => d.chase.msMedian)))} to ${f3(Math.max(...page.days.map((d) => d.chase.msMedian)))} ms`);
    const sL = node.days.flatMap((d) => d.song.sL), sR = node.days.flatMap((d) => d.song.sR), full = sL.filter((x, i) => x === 1 || sR[i] === 1).length;
    lines.push(`  the song's loudness over the 100 chases: ${full} of ${sL.length} ticks with s_L or s_R at 1; median s_L ${f3(medianOf(sL))}, s_R ${f3(medianOf(sR))}`);
    return { lines, rows, claims, brier, counts: K };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [nodePath, pagePath] = process.argv.slice(2);
    if (!nodePath || !pagePath) { console.error("usage: node tools/flyDayStage12bAgg.mjs <node json> <page json>"); process.exit(2); }
    const node = JSON.parse(fs.readFileSync(nodePath, "utf8")), page = JSON.parse(fs.readFileSync(pagePath, "utf8")), rd = (rel) => fs.readFileSync(path.join(ENG, rel));
    const s10 = JSON.parse(rd(X.files.stage10Node).toString("utf8")), s10Page = fs.existsSync(path.join(ENG, X.files.stage10Page)) ? JSON.parse(rd(X.files.stage10Page).toString("utf8")) : null;
    const r = readStage12b({ node, page, s10, s10Page, circuitText: rd(X.circuit.file), fetchRecord: JSON.parse(rd(X.circuit.fetch).toString("utf8")), modulesNow: modulesChanged(node) });
    console.log(r.lines.join("\n"));
}
