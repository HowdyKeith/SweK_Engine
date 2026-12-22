// WebGLEngine/tools/flyDayStage10Agg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayEscape-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 18.
//
//   node tools/flyDayStage10Agg.mjs <node json> <page json>
//
// THE ONE READER OF STAGE 10 (section 18.3), committed before the registered runs. The node file is tools/flyDayEscapeRun.mjs's; the page file is tools/ship/flyDay.mjs --stage 10's. It also reads
// stage 8's two committed files (brain/flyDay-stage8.node.json, by the sha256 the node run recorded, and brain/flyDay-stage8-page.json, for the one-eyed times beside these).
// The files' checks come first (each file is the registered run, whole); a failed check means nothing is weighed. Whether the node file's modules are the files as they are now is reported, not checked.
//   * ACTS-SAME (integrity): node's 100 days against stage 8's node run: the seeds, the clock, the orient life's six fields, forage's decisions, flowers, bad flower, return and ticks, the chase's scores,
//     and days 0 to 9's full records (every tick's phi, the forage day, the chase's scores and every tick), each equal as JSON. On 100 of 100.
//   * THREAT-SAME (integrity): the 20 day flights with the read-out and the circuit's jump against stage 9's jump on the same path (brain/flyDayEscape.threatSameRow: each side's N_act and spikes up to
//     and including the takeoff frame, the first-spike frames in that window, the takeoff frame and its fibers). On 20 of 20.
//   * CALL-R, CALL-L: the call on the 10 right day LOOMs, and on the 10 mirrored ones: BACKWARD on at least 9 (flyDayEscape.callRow).
//   * ESCAPE: D4 (section 6) on the 20 day flights with the circuit's jump (flyDayEscape.escapeRow). On 20 of 20.
//   * PAGE: the page's BOTH days 0 to 19 against node's same days: the day's threat record (the side, frames, both sides' units at every frame and both fibers' spike frames, the call with its window
//     and drives) and the takeoff frame (flyDayEscape.sameThreat). On 20 of 20.
//   * D3-BOTH: the page's whole threat frames over the 20 days (both eyes' values, bridges, models, layers and fibers, and the drawing): median <= 16.7 ms and p95 <= 33 ms (flyDayStage1Agg.medianOf and
//     nearestRank). This machine's.
//   * Reported (18.3): each flight's drives on each side, D02 / D11 and the call; each of the 20 flights' D4 frame, closest approach after the takeoff and last distance, with the circuit's jump and with
//     stage 9's; THREAT-SAME with the whole flights' first-spike frames; the 100 days' sides and calls, and each day's threat against its flight; the two-eyed portraits; the page's other acts against
//     node's (forage by 10.3's C1, the chase by 11.7's C1', the orient life by 16.7's reading of ORIENT); the page's tick and frame times beside stage 8's one-eyed page; the CPU eyes' build; the machines.
//   * The Brier score of 18.4's forecasts over the rows that came (SUPPORTED's only when the verdict is weighed).
// THE VERDICT (18.3): ACTS-SAME or THREAT-SAME missed: NOT WEIGHED. Otherwise SUPPORTED iff CALL-R, CALL-L, ESCAPE, PAGE and D3-BOTH hold, else NOT SUPPORTED.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../brain/flyDay.mjs";
import * as E from "../brain/flyDayEscape.mjs";
import * as Wh from "../brain/flyDayWhole.mjs";
import * as Fo from "../brain/flyDayForage.mjs";
import * as C from "../brain/flyDayChase.mjs";
import { MODULES } from "./flyDayEscapeRun.mjs";
import { cardRows as card3Rows } from "./flyDayStage3Agg.mjs";
import { cardNear as card4Near } from "./flyDayStage4aAgg.mjs";
import { medianOf, nearestRank } from "./flyDayStage1Agg.mjs";
import { orientDiffs } from "./flyDayStage8Agg.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const X = E.ESCAPE, DW = Wh.DAY_WHOLE, LEAD = D.DAY_THREAT.leadFrames;
export const SIX = Object.freeze(["orient", "home", "out", "closest", "offset", "wobble"]), SEVEN = Object.freeze(["inFront", "scored", "sumAbsE", "first", "never", "stood", "least"]);
export const FORAGE5 = Object.freeze(["g", "flowers", "bad", "ret", "ticks"]), SEEDS = Object.freeze(["orient", "forage", "threat", "chase"]);
export const STAGE10 = Object.freeze({ units: Object.freeze({ R: 57, L: 58 }), lc4: Object.freeze({ R: 31, L: 42 }), morning: DW.homeAt, evening: 1500 - DW.homeAt, ticks: 1500, visits: Fo.DAY_FORAGE.visits,
    chaseTicks: C.DAY_CHASE.ticks });
const J = (x) => JSON.stringify(x), int = Number.isInteger, fin = (x) => typeof x === "number" && Number.isFinite(x), hex64 = (h) => /^[0-9a-f]{64}$/.test(String(h));
const sameSeeds = (a, b) => !!a && !!b && Object.keys(a).length === SEEDS.length && SEEDS.every((f) => a[f] === b[f]);
const numList = (a, n) => Array.isArray(a) && a.length === n && a.every(fin);
const frameList = (a, n) => Array.isArray(a) && a.every((x, i) => int(x) && x >= 0 && x < n && (i === 0 || x > a[i - 1]));
const okBy = (by) => !!by && X.sides.every((s) => !!by[s] && (by[s].DNp02 === null || fin(by[s].DNp02)) && (by[s].DNp11 === null || fin(by[s].DNp11)));
const okCall = (c, takeoffFrame, leadFrames) => (takeoffFrame === null ? c === null : !!c && X.calls.includes(c.call) && c.from === leadFrames && c.to === takeoffFrame && okBy(c.by));
const okSix = (o) => !!o && SIX.every((f) => fin(o[f]));
const okForage = (f) => !!f && typeof f.g === "string" && typeof f.flowers === "string" && f.g.length === STAGE10.visits && f.flowers.length === STAGE10.visits && int(f.bad) && fin(f.ret) && int(f.ticks) && f.ticks > 0;
const okFull = (f) => !!f && !!f.phi && numList(f.phi.morning, STAGE10.morning) && numList(f.phi.evening, STAGE10.evening) && !!f.forage && Array.isArray(f.forage.visits) && f.forage.visits.length === STAGE10.visits
    && !!f.chase && !!f.chase.scores && !!f.chase.trace && Array.isArray(f.chase.trace.e) && f.chase.trace.e.length === STAGE10.chaseTicks;
/** A two-eyed day record of the LOOM at `seed` on `side` (flyDayWhole.threatOk2, the takeoff on), each side's units the right count. */
const okRecord = (r, seed, side) => !!r && Wh.threatOk2({ ...r, seed, takeoff: true }, seed, true, side) && r.sides.every((s) => s.active[0].length === STAGE10.units[s.label]);
const okSide = (s, label, n) => !!s && s.label === label && Array.isArray(s.nAct) && s.nAct.length === n && s.nAct.every((x) => int(x) && x >= 0 && x <= STAGE10.units[label]) && Array.isArray(s.spikes) && s.spikes.every(fin)
    && (s.firstSpikeFrame === null || (int(s.firstSpikeFrame) && s.firstSpikeFrame >= 0 && s.firstSpikeFrame < n));
/** A flight, whole: the LOOM at `seed` on `side` with `jump`. */
export function flightOk(f, side, seed, jump) {
    if (!f || f.kind !== "flight" || f.side !== side || f.seed !== seed || f.jump !== jump || !int(f.frames) || f.frames < 2 || f.leadFrames !== LEAD) return false;
    const n = f.frames, t = f.takeoffFrame;
    if (!(t === null || (int(t) && t >= 0 && t < n)) || !Array.isArray(f.sides) || f.sides.length !== 2 || !okSide(f.sides[0], "R", n) || !okSide(f.sides[1], "L", n)) return false;
    if (t === null ? f.takeoffBy !== null : !(Array.isArray(f.takeoffBy) && f.takeoffBy.length >= 1 && f.takeoffBy.every((l) => X.sides.includes(l)))) return false;
    if (!numList(f.theta, n) || !numList(f.thetaLoom, n) || !numList(f.dist, n) || !f.d4 || typeof f.d4.held !== "boolean" || (f.closest !== null && !fin(f.closest)) || !fin(f.last)) return false;
    if (jump === "circuit") return okCall(f.call, t, f.leadFrames) && (t === null ? f.vel === null : numList(f.vel, 3)) && f.sides.every((s) => frameList(s.spikeFrames, n));
    return f.call === null && f.vel === null;
}
/** The node file is stage 10's registered node run, whole: { ok, bad }. */
export function nodeIntegrity(node) {
    const bad = [], N = node || {};
    if (N.round !== "fly-day-stage10" || N.section !== X.section || N.path !== "node") bad.push("not stage 10's node run (fly-day-stage10, section 18, node)");
    if (N.tryout !== false) bad.push("a TRYOUT node file: not the registered experiment");
    if (!N.registration || N.registration.registeredAt !== X.registeredAt) bad.push("the node file's registration is not section 18's");
    if (!N.modules || MODULES.some((m) => !hex64(N.modules[m]))) bad.push("the node file does not record its modules' sha256s");
    if (!N.stage8 || N.stage8.path !== X.files.stage8 || !hex64(N.stage8.sha256)) bad.push("the node file does not record stage 8's node file and its sha256");
    if (J(N.fullDays) !== J(X.fullDays)) bad.push("the node file's full days are not 0 to 9");
    if (J(N.nUnits) !== J(STAGE10.units) || J(N.nLc4) !== J(STAGE10.lc4)) bad.push("the node run's units are not the right's 57 and the left's 58, or its LC4 units not the right's 31 and the left's 42");
    const fl = Array.isArray(N.flights) ? N.flights : [], want = [];
    for (const side of X.sides) for (const seed of X.daySeeds) for (const jump of X.jumps) want.push({ side, seed, jump });
    if (fl.length !== want.length || fl.some((f, i) => !flightOk(f, want[i].side, want[i].seed, want[i].jump)))
        bad.push(`the flights are not the 20 day LOOMs on each side, each with the circuit's jump and with stage 9's, in order and whole (${fl.length} flights)`);
    const days = Array.isArray(N.days) ? N.days : [];
    const dayOk = (d, k) => !!d && d.kind === "day" && d.k === k && sameSeeds(d.seeds, Wh.daySeeds(k)) && d.side === E.daySide(k) && Wh.clockOk(d.clock) && !d.clock[2].absent && !!d.threat
        && okRecord(d.threat.record, d.seeds.threat, d.side) && d.clock[2].ticks === d.threat.record.frames && (d.threat.takeoffFrame === null || int(d.threat.takeoffFrame))
        && okCall(d.threat.record.call, d.threat.takeoffFrame, LEAD) && !!d.threat.d4 && typeof d.threat.d4.held === "boolean"
        && okSix(d.orient) && okForage(d.forage) && !!d.chase && SEVEN.every((f) => f in d.chase) && !!d.portrait && typeof d.portrait.hash === "string" && int(d.portrait.segments)
        && (X.fullDays.includes(k) ? okFull(d.full) : d.full === undefined);
    if (days.length !== X.nodeDays || days.some((d, k) => !dayOk(d, k))) bad.push(`the days are not 0 to 99 in order, each whole with its two-eyed threat on its side, days 0 to 9 in full (${days.length} days)`);
    return { ok: bad.length === 0, bad };
}
/** The page file is stage 10's registered page run, whole: { ok, bad }. */
export function pageIntegrity(page) {
    const bad = [], P = page || {};
    if (P.round !== "fly-day-stage10" || P.section !== X.section || P.path !== "page") bad.push("not stage 10's page run (fly-day-stage10, section 18, page)");
    if (P.tryout !== false) bad.push("a TRYOUT page file: not the registered run");
    if (!P.registration || P.registration.registeredAt !== X.registeredAt) bad.push("the page file's registration is not section 18's");
    if (P.device !== null) bad.push("the page run asked for a device (18.2: BOTH runs on the CPU eye)");
    if (J(P.nUnits) !== J(STAGE10.units) || P.middleAt !== DW.homeAt || P.ticksCut !== null) bad.push("the page run's units, middle or cut are not 18.2's");
    if (!Array.isArray(P.pageErrors) || P.pageErrors.length) bad.push("the page reported errors");
    const days = Array.isArray(P.days) ? P.days : [];
    const okMs = (a, n) => numList(a, n);
    const dayOk = (d, i) => !!d && d.k === X.pageDays[i] && sameSeeds(d.seeds, Wh.daySeeds(d.k)) && d.eye === "cpu" && d.eyes === "both" && d.early === false && !!d.lesion && d.lesion.gfCut === false
        && Array.isArray(d.lesion.chase) && !d.lesion.chase.length && Array.isArray(d.lesion.forage) && !d.lesion.forage.length && Wh.clockOk(d.clock) && !d.clock[2].absent
        && okSix(d.orient) && okMs(d.orient.whole, STAGE10.ticks) && !!d.forage && Array.isArray(d.forage.visits) && d.forage.visits.length === STAGE10.visits && !!d.chase && !!d.chase.scores && !!d.chase.trace
        && !!d.threat && d.threat.eyes === "both" && d.threat.seed === d.seeds.threat && d.threat.side === E.daySide(d.k) && int(d.threat.frames) && d.clock[2].ticks === d.threat.frames
        && Array.isArray(d.threat.ms) && d.threat.ms.length === d.threat.frames && d.threat.ms.every((m) => !!m && fin(m.frame) && fin(m.draw) && fin(m.whole)) && fin(d.threat.setupMs)
        && !!d.record && !!d.record.morning && okMs(d.record.morning.phi, STAGE10.morning) && !!d.record.evening && okMs(d.record.evening.phi, STAGE10.evening)
        && okRecord(d.record.threat, d.seeds.threat, d.threat.side) && d.record.threat.frames === d.threat.frames
        && !!d.portrait && typeof d.portrait.hash === "string" && int(d.portrait.segments);
    if (days.length !== X.pageDays.length || days.some((d, i) => !dayOk(d, i))) bad.push(`the days are not 18.2's page days 0 to 19 in order, each whole and intact, BOTH on the CPU (${days.length} days)`);
    return { ok: bad.length === 0, bad };
}
/** Stage 8's node file, as the node run recorded it: { ok, bad }. */
export function stage8Ok(s8, sha, node) {
    const bad = [];
    if (!node || !node.stage8 || sha !== node.stage8.sha256) bad.push("stage 8's node file is not the one the node run recorded (its sha256 differs)");
    if (!s8 || s8.round !== "fly-day-stage8" || s8.path !== "node" || s8.tryout !== false || !Array.isArray(s8.days) || s8.days.length !== X.nodeDays) bad.push("stage 8's node file is not stage 8's registered node run of 100 days");
    return { ok: bad.length === 0, bad };
}
export const modulesChanged = (node, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => MODULES.filter((m) => createHash("sha256").update(read(m)).digest("hex") !== (node.modules || {})[m]);

/** ACTS-SAME: { held, days: [{ k, held, miss: [the parts that differ] }] }. */
export function actsSameRow(node, s8) {
    const days = node.days.map((d, k) => {
        const o = s8.days[k], miss = [];
        if (!o || o.k !== k) return { k, held: false, miss: ["no stage-8 day"] };
        if (J(d.seeds) !== J(o.seeds)) miss.push("seeds");
        if (J(d.clock) !== J(o.clock)) miss.push("clock");
        if (J(d.orient) !== J(o.orient)) miss.push("orient");
        if (J(d.forage) !== J(o.forage)) miss.push("forage");
        if (J(d.chase) !== J(o.chase)) miss.push("chase");
        if (X.fullDays.includes(k) && J(d.full) !== J(o.full)) miss.push("full");
        return { k, held: miss.length === 0, miss };
    });
    return { held: days.length === X.nodeDays && days.every((x) => x.held), days };
}
/** PAGE: { held, days: [{ k, held }] }. */
export function pageRow(node, page) {
    const days = page.days.map((d) => { const n = node.days[d.k]; return { k: d.k, held: !!n && E.sameThreat({ record: d.record.threat, takeoffFrame: d.threat.takeoffFrame }, { record: n.threat.record, takeoffFrame: n.threat.takeoffFrame }) }; });
    return { held: days.length === X.pageDays.length && days.every((x) => x.held), days };
}
const stats = (a) => (a.length ? { n: a.length, median: medianOf(a), p95: nearestRank(a, 0.95), max: Math.max(...a) } : { n: 0, median: null, p95: null, max: null });
/** D3-BOTH: { held, n, median, p95, max, over (frames over the median's bound) }. */
export function d3BothRow(page, bounds = X.bounds) {
    const a = page.days.flatMap((d) => d.threat.ms.map((m) => m.whole)), s = stats(a);
    return { held: s.n > 0 && s.median <= bounds.frameMedian && s.p95 <= bounds.frameP95, ...s, over: a.filter((x) => x > bounds.frameMedian).length };
}
/** The Brier score over the forecasts whose rows came: { score, n, terms: [{ row, p, o }] }. SUPPORTED's term only when the verdict was weighed. */
export function brierOf(rows, verdict, forecasts = X.forecasts) {
    const terms = X.rows.map((row) => ({ row, p: forecasts[row], o: rows[row] ? 1 : 0 }));
    if (verdict !== "NOT WEIGHED") terms.push({ row: "SUPPORTED", p: forecasts.SUPPORTED, o: verdict === "SUPPORTED" ? 1 : 0 });
    return { score: terms.reduce((s, t) => s + (t.p - t.o) ** 2, 0) / terms.length, n: terms.length, terms };
}
const f4 = (x) => (fin(x) ? x.toFixed(4) : String(x)), f2 = (x) => (fin(x) ? x.toFixed(2) : String(x)), f1 = (x) => (fin(x) ? x.toFixed(1) : String(x));
const HOLD = (h) => (h ? "HOLDS" : "MISSES");
const flightOf = (node, side, seed, jump) => node.flights.find((f) => f.side === side && f.seed === seed && f.jump === jump);

/** The one reading: { lines, verdict, rows }. s8: stage 8's node file (s8Sha its bytes' sha256); s8page: stage 8's page file (or null: its times are then not said); modulesNow: modulesChanged's list. */
export function readStage10({ node, page, s8, s8Sha, s8page = null, modulesNow = null }) {
    const lines = [`STAGE 10 (brain/FLY_DAY_DEMO_WIP.md section 18, registered at ${X.registeredAt}): the day's threat act with both eyes and the circuit's direction`];
    const ni = nodeIntegrity(node), pi = pageIntegrity(page), si = ni.ok ? stage8Ok(s8, s8Sha, node) : { ok: false, bad: ["not checked: the node file failed its checks"] };
    if (!ni.ok || !pi.ok || !si.ok) {
        lines.push("THE FILES' CHECKS FAILED: nothing is weighed.", ...ni.bad.map((b) => "  node: " + b), ...pi.bad.map((b) => "  page: " + b), ...(ni.ok ? si.bad.map((b) => "  stage 8: " + b) : []));
        return { lines, verdict: "NOT WEIGHED", rows: null };
    }
    if (modulesNow && modulesNow.length) lines.push(`(reported) the node run's modules that differ from the files as they are now: ${modulesNow.join(", ")}`);
    const acts = actsSameRow(node, s8), same = E.threatSameRow(node.flights), cr = E.callRow(node.flights, "R"), cl = E.callRow(node.flights, "L"), es = E.escapeRow(node.flights), pg = pageRow(node, page), d3 = d3BothRow(page);
    const rows = { "ACTS-SAME": acts.held, "THREAT-SAME": same.held, "CALL-R": cr.held, "CALL-L": cl.held, ESCAPE: es.held, PAGE: pg.held, "D3-BOTH": d3.held };
    const verdict = E.verdictOf({ actsSame: acts.held, threatSame: same.held, callR: cr.held, callL: cl.held, escape: es.held, page: pg.held, d3: d3.held });
    const missed = (a) => a.filter((x) => !x.held);
    lines.push(`ACTS-SAME ${HOLD(acts.held)} (integrity): node's days equal to stage 8's (the seeds, the clock, orient, forage, the chase, and days 0 to 9 in full) on ${acts.days.filter((x) => x.held).length} of ${acts.days.length}`
        + (missed(acts.days).length ? `; missed: ${missed(acts.days).slice(0, 12).map((x) => `day ${x.k} (${x.miss.join(", ")})`).join(", ")}` : ""));
    lines.push(`THREAT-SAME ${HOLD(same.held)} (integrity): the circuit's jump against stage 9's, up to and including the takeoff frame, on ${same.per.filter((x) => x.held).length} of ${same.per.length}`
        + (missed(same.per).length ? `; missed: ${missed(same.per).map((x) => `${x.side} ${x.seed} (${["nAct", "spikes", "first", "takeoff"].filter((f) => !x[f]).join(", ")})`).join(", ")}` : ""));
    lines.push(`CALL-R ${HOLD(cr.held)}: BACKWARD on ${cr.backward} of ${cr.of} right day LOOMs (bound ${X.callMin}): ${cr.per.map((x) => `${x.seed} ${x.call}`).join(", ")}`);
    lines.push(`CALL-L ${HOLD(cl.held)}: BACKWARD on ${cl.backward} of ${cl.of} mirrored day LOOMs (bound ${X.callMin}): ${cl.per.map((x) => `${x.seed} ${x.call}`).join(", ")}`);
    lines.push(`ESCAPE ${HOLD(es.held)}: D4 on ${es.per.filter((x) => x.held).length} of ${es.of} flights with the circuit's jump` + (missed(es.per).length ? `; missed: ${missed(es.per).map((x) => `${x.side} ${x.seed}`).join(", ")}` : ""));
    lines.push(`PAGE ${HOLD(pg.held)}: the page's threat record, call, drives and takeoff equal node's on ${pg.days.filter((x) => x.held).length} of ${pg.days.length} days` + (missed(pg.days).length ? `; missed: days ${missed(pg.days).map((x) => x.k).join(", ")}` : ""));
    lines.push(`D3-BOTH ${HOLD(d3.held)}: the page's whole threat frames with both eyes: median ${f2(d3.median)} ms (bound ${X.bounds.frameMedian}), p95 ${f2(d3.p95)} ms (bound ${X.bounds.frameP95}), max ${f2(d3.max)} ms, `
        + `${d3.over} over ${X.bounds.frameMedian} ms, over ${d3.n} frames`);
    lines.push(`VERDICT: ${verdict}`);
    const B = brierOf(rows, verdict);
    lines.push(`Brier score of 18.4's forecasts: ${f4(B.score)} over ${B.n} (${B.terms.map((t) => `${t.row} ${t.p} -> ${t.o}`).join(", ")})`);
    // reported
    lines.push("Reported, not rows:");
    for (const side of X.sides) for (const seed of X.daySeeds) {
        const c = flightOf(node, side, seed, "circuit"), t = flightOf(node, side, seed, "true"), by = c.call ? c.call.by : null;
        const drv = by ? X.sides.map((s) => `${s} ${f1(by[s].DNp02)}/${f1(by[s].DNp11)}`).join(", ") : "no takeoff";
        const sp = c.call ? c.takeoffBy.reduce((a, l) => ({ d02: a.d02 + by[l].DNp02, d11: a.d11 + by[l].DNp11 }), { d02: 0, d11: 0 }) : null;
        lines.push(`  ${side} ${seed}: takeoff ${c.takeoffFrame} by ${c.takeoffBy ? c.takeoffBy.join("+") : "-"}; drives (DNp02/DNp11) ${drv}; D02/D11 ${sp && sp.d11 > 0 ? f4(sp.d02 / sp.d11) : "-"}; ${c.call ? c.call.call : "no call"}`
            + `; D4 frame ${c.d4.frame} (stage 9's jump: ${t.d4.frame}); closest after the takeoff ${f2(c.closest)} cm (${f2(t.closest)}); last ${f2(c.last)} cm (${f2(t.last)}) [eye to the ball's centre]`);
    }
    const fw = same.per.filter((x) => !x.firstWhole);
    lines.push(`  THREAT-SAME with the whole flights' first-spike frames (after the takeoff the jumps differ): equal on ${same.per.length - fw.length} of ${same.per.length}` + (fw.length ? `; differ: ${fw.map((x) => `${x.side} ${x.seed}`).join(", ")}` : ""));
    const calls = node.days.map((d) => (d.threat.record.call ? d.threat.record.call.call : "none")), tally = (side) => { const o = {}; node.days.filter((d) => d.side === side).forEach((d) => { const c = d.threat.record.call ? d.threat.record.call.call : "none"; o[c] = (o[c] || 0) + 1; }); return o; };
    lines.push(`  the 100 days: right ${J(tally("R"))}, left ${J(tally("L"))}; each day's call: ${calls.map((c) => c[0]).join("")}`);
    const asFlight = node.days.filter((d) => { const f = flightOf(node, d.side, d.seeds.threat, "circuit"); return f && f.takeoffFrame === d.threat.takeoffFrame && J(f.call) === J(d.threat.record.call); });
    lines.push(`  each day's threat against its seed's flight on its side (the takeoff frame and the call with its drives): equal on ${asFlight.length} of ${node.days.length}`);
    const ph = node.days.map((d) => `${d.k}:${d.portrait.hash}/${d.portrait.segments}`);
    lines.push(`  the two-eyed portraits (day: hash/segments): ${ph.join(" ")}`);
    lines.push(`  the portraits against stage 8's one-eyed ones: the same hash on ${node.days.filter((d, k) => s8.days[k].portrait.hash === d.portrait.hash).length} of ${node.days.length}`);
    // the page's other acts (forage by 10.3's C1, the chase by 11.7's C1', the orient life by 16.7's reading of ORIENT)
    const other = page.days.map((d) => {
        const n = node.days[d.k];
        if (!n.full) return { k: d.k, forage: null, chase: null, orient: null };
        const fo = card3Rows({ card: { days: [n.full.forage] } }, { lives: [d.forage] }), ch = card4Near({ card: { lives: [n.full.chase] } }, { lives: [d.chase] }), o = orientDiffs(d, n);
        return { k: d.k, forage: fo.held, chase: ch.held, orient: o.outEqual && SIX.filter((x) => x !== "out").every((x) => o.fields[x] <= 1e-9) && o.phi.largest <= 1e-9, outEqual: o.outEqual, phiLargest: o.phi.largest };
    });
    const full = other.filter((x) => x.forage !== null);
    lines.push(`  the page's other acts against node's, on the ${full.length} page days node ran in full (0 to 9): forage (C1) ${full.filter((x) => x.forage).length}, the chase (C1') ${full.filter((x) => x.chase).length}, `
        + `the orient life (16.7's ORIENT) ${full.filter((x) => x.orient).length}; out bit for bit on ${full.filter((x) => x.outEqual).length}; phi's largest angle ${full.map((x) => x.phiLargest.toExponential(1)).join(" ")}`);
    const ticks = stats(page.days.flatMap((d) => d.orient.whole)), setup = page.days.map((d) => d.threat.setupMs);
    lines.push(`  the page's ticks (the morning and the evening, whole): median ${f2(ticks.median)} ms, p95 ${f2(ticks.p95)} ms over ${ticks.n}; the threat's frames ${f2(d3.median)} / ${f2(d3.p95)} ms over ${d3.n}`
        + `; the two CPU eyes' build ${f1(Math.min(...setup))} to ${f1(Math.max(...setup))} ms`);
    if (s8page && Array.isArray(s8page.days)) {
        const t8 = stats(s8page.days.flatMap((d) => d.orient.whole)), f8 = stats(s8page.days.flatMap((d) => d.threat.ms.map((m) => m.whole)));
        lines.push(`  beside stage 8's one-eyed page (its 10 days): ticks ${f2(t8.median)} / ${f2(t8.p95)} ms over ${t8.n}; the threat's frames ${f2(f8.median)} / ${f2(f8.p95)} ms over ${f8.n}`);
    }
    const m = (x) => (x && x.load ? `${x.cores} cores, load ${x.load.before.map(f2).join("/")} before, ${x.load.after.map(f2).join("/")} after` : "not recorded");
    lines.push(`  the machines: node's run ${m(node.machine)}, ${f1(node.seconds)} s on ${node.workers} workers; the page's ${m(page.machine)}; the page's browser ${page.browser ? page.browser.userAgent : "not said"}`);
    return { lines, verdict, rows };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [nodePath, pagePath] = process.argv.slice(2);
    if (!nodePath || !pagePath) { console.error("usage: node tools/flyDayStage10Agg.mjs <node json> <page json>"); process.exit(2); }
    const node = JSON.parse(fs.readFileSync(nodePath, "utf8")), page = JSON.parse(fs.readFileSync(pagePath, "utf8"));
    const rd = (rel) => fs.readFileSync(path.join(ENG, rel)), s8Text = rd(X.files.stage8), s8pagePath = "brain/flyDay-stage8-page.json";
    const r = readStage10({ node, page, s8: JSON.parse(s8Text.toString("utf8")), s8Sha: createHash("sha256").update(s8Text).digest("hex"),
        s8page: fs.existsSync(path.join(ENG, s8pagePath)) ? JSON.parse(rd(s8pagePath).toString("utf8")) : null, modulesNow: modulesChanged(node) });
    console.log(r.lines.join("\n"));
}
