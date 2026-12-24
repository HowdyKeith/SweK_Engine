// WebGLEngine/tools/flyDayStage8Agg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayCpuDay-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 16.
//
//   node tools/flyDayStage8Agg.mjs <node json> <page json>
//
// THE ONE READER OF STAGE 8 (section 16.3), committed before the registered runs. The node file is tools/flyDayCpuDayRun.mjs's; the page file is tools/ship/flyDay.mjs --stage 8's.
// The files' checks come first (each file is the registered run, whole); a failed check means nothing is weighed. Whether the node file's modules are the files as they are now is reported, not checked.
//   * NODE-DAY (integrity): node's 100 days against stage 4b's key file (brain/flyDay-stage4b.key.json, by the sha256 the node run recorded): the seeds, the orient life's six fields, the forage
//     day's decisions, flowers, bad flower, return and ticks, the chase's scores, bit for bit (Object.is); the clock 4b's with the threat's span (its frames) in place of the absent one and the chase and
//     the evening moved by as many ticks; every day's threat the same as its seed's flight (one of the ten EXACT-DAY flights).
//   * GF (integrity): node's re-run of the Giant Fiber on each page day's threat N_act (tools/ship/flyDay.rerunGf, computed HERE): equal spikes on all 10.
//   * EXACT-DAY: the ten flights' CPU eye values bit-equal to the answer key's at every frame (the node file's count: every frame compared, none differing).
//   * SAME-DAY: each page day against node's same day: forage by 10.3's C1 (flyDayStage3Agg.cardRows), the chase by 11.7's C1' (flyDayStage4aAgg.cardNear), the threat's N_act series, spikes,
//     first-spike and takeoff frames equal, the clock equal. On all 10 days.
//   * ORIENT: the morning and the evening against node's. `out` must be equal (read as written, 16.7: bit for bit); orient, home, closest and wobble by their difference; offset (degrees) and every
//     tick's phi (radians) by the angle between; each within 1e-9. On all 10 days.
//   * D3-DAY: the page's morning and evening whole ticks (the ring view, the step and the drawing), median <= 10 ms and p95 <= 20 ms; the threat's whole frames, median <= 16.7 ms and p95 <= 33 ms;
//     over the 10 days (flyDayStage1Agg.medianOf and nearestRank). This machine's.
//   * Reported: ORIENT's parts on each day (out bit for bit and by its difference, each field's difference, phi's largest angle and the first tick past 1e-9 and past 1e-6); the stored threat frames
//     against the page's own key; forage's and the chase's tick times; each act's time and share; the CPU eye's build and the page's key time; the portrait's time; the CPU threat against the card's on
//     the same seeds (stage 1b's sky file); D1 on node's 100 threats; the portraits' hashes and segment counts, node's against the page's; the CPU days 0 and 1 against stage 4b's card days; node's day
//     clock; the machine.
// THE VERDICT (16.3): NODE-DAY or GF missed: NOT WEIGHED. Otherwise SUPPORTED iff EXACT-DAY, SAME-DAY, ORIENT and D3-DAY hold, else NOT SUPPORTED.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Wh from "../brain/flyDayWhole.mjs";
import * as CD from "../brain/flyDayCpuDay.mjs";
import * as Fo from "../brain/flyDayForage.mjs";
import * as C from "../brain/flyDayChase.mjs";
import * as St from "../brain/flyDayStealth.mjs";
import { MODULES } from "./flyDayCpuDayRun.mjs";
import { cardRows as card3Rows } from "./flyDayStage3Agg.mjs";
import { cardNear as card4Near } from "./flyDayStage4aAgg.mjs";
import { medianOf, nearestRank } from "./flyDayStage1Agg.mjs";
import { rerunGf } from "./ship/flyDay.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const U = CD.CPU_DAY, DW = Wh.DAY_WHOLE, B8 = U.bounds;
export const SIX = Object.freeze(["orient", "home", "out", "closest", "offset", "wobble"]), SEVEN = Object.freeze(["inFront", "scored", "sumAbsE", "first", "never", "stood", "least"]);
export const FORAGE5 = Object.freeze(["g", "flowers", "bad", "ret", "ticks"]), SEEDS = Object.freeze(["orient", "forage", "threat", "chase"]);
export const THREAT_SAME = Object.freeze(["frames", "spikes", "nAct", "firstSpikeFrame", "takeoffFrame", "leadFrames", "d1", "active", "spikeFrames"]);
export const STAGE8 = Object.freeze({ units: 57, morning: DW.homeAt, evening: 1500 - DW.homeAt, ticks: 1500, visits: Fo.DAY_FORAGE.visits, chaseTicks: C.DAY_CHASE.ticks });
const J = (x) => JSON.stringify(x), int = Number.isInteger, fin = (x) => typeof x === "number" && Number.isFinite(x), hex64 = (h) => /^[0-9a-f]{64}$/.test(String(h));
const sum = (a) => a.reduce((s, x) => s + x, 0);
const sameSeeds = (a, b) => !!a && !!b && Object.keys(a).length === SEEDS.length && SEEDS.every((f) => a[f] === b[f]);
/** The angle between two angles: radians, or degrees with `deg`. */
export const angleDiff = (a, b, deg = false) => { const r = deg ? Math.PI / 180 : 1, d = (a - b) * r; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) / r; };
/** The frames a page flight stores (stage 5's rule: every 10th from the end of the lead, and the takeoff frame). */
export function storedFramesOf(x) { const out = []; for (let k = 0; k < x.frames; k++) if (St.storedAt(k, x.leadFrames, x.takeoffFrame)) out.push(k); return out; }

// ---- the files ------------------------------------------------------------------------------------------------------------------------------------
const okThreat = (t, seed) => !!t && Wh.threatOk(t, seed, true) && t.active.every((u) => u.length === STAGE8.units) && Array.isArray(t.nAct) && t.nAct.length === t.frames && t.nAct.every((x) => int(x) && x >= 0 && x <= STAGE8.units)
    && Array.isArray(t.spikes) && int(t.leadFrames) && (t.takeoffFrame === null || int(t.takeoffFrame)) && (t.firstSpikeFrame === null || int(t.firstSpikeFrame)) && typeof t.d1 === "boolean";
const okSix = (o) => !!o && SIX.every((f) => fin(o[f]));
const okForage = (f) => !!f && typeof f.g === "string" && typeof f.flowers === "string" && f.g.length === STAGE8.visits && f.flowers.length === STAGE8.visits && int(f.bad) && fin(f.ret) && int(f.ticks) && f.ticks > 0;
const okFull = (f) => !!f && !!f.phi && Array.isArray(f.phi.morning) && f.phi.morning.length === STAGE8.morning && Array.isArray(f.phi.evening) && f.phi.evening.length === STAGE8.evening
    && [...f.phi.morning, ...f.phi.evening].every(fin) && !!f.forage && Array.isArray(f.forage.visits) && f.forage.visits.length === STAGE8.visits
    && !!f.chase && !!f.chase.scores && !!f.chase.trace && Array.isArray(f.chase.trace.e) && f.chase.trace.e.length === STAGE8.chaseTicks;
/** The node file is stage 8's registered node run, whole: { ok, bad }. */
export function nodeIntegrity(node) {
    const bad = [], N = node || {};
    if (N.round !== "fly-day-stage8" || N.section !== U.section || N.path !== "node") bad.push("not stage 8's node run (fly-day-stage8, section 16, node)");
    if (N.tryout !== false) bad.push("a TRYOUT node file: not the registered experiment");
    if (!N.modules || MODULES.some((m) => !hex64(N.modules[m]))) bad.push("the node file does not record its modules' sha256s");
    if (!N.key4b || N.key4b.path !== U.files.key4b || !hex64(N.key4b.sha256)) bad.push("the node file does not record stage 4b's key file and its sha256");
    if (J(N.fullDays) !== J(U.fullDays)) bad.push("the node file's full days are not 16.2's 0 to 9");
    if (N.nUnits !== STAGE8.units) bad.push("the node run's units are not stage 1's 57");
    const fl = Array.isArray(N.flights) ? N.flights : [];
    if (fl.length !== U.threat.seeds.length || fl.some((f, i) => !f || f.kind !== "flight" || f.seed !== U.threat.seeds[i] || !okThreat(f, U.threat.seeds[i]) || !f.exact || !int(f.exact.frames) || !Array.isArray(f.exact.differ)))
        bad.push(`the flights are not the ten LOOMs at seeds 11 to 20 in order, whole, with their key counts (${fl.length} flights)`);
    const days = Array.isArray(N.days) ? N.days : [];
    const dayOk = (d, k) => !!d && d.kind === "day" && d.k === k && sameSeeds(d.seeds, Wh.daySeeds(k)) && Wh.clockOk(d.clock) && !d.clock[2].absent && !!d.threat && d.clock[2].ticks === d.threat.frames
        && okSix(d.orient) && okForage(d.forage) && !!d.chase && SEVEN.every((f) => f in d.chase) && !!d.portrait && typeof d.portrait.hash === "string" && int(d.portrait.segments)
        && okThreat(d.threat, d.seeds.threat) && (U.fullDays.includes(k) ? okFull(d.full) : d.full === undefined);
    if (days.length !== U.nodeDays || days.some((d, k) => !dayOk(d, k))) bad.push(`the days are not 0 to 99 in order, each whole with its threat in its place, days 0 to 9 in full (${days.length} days)`);
    return { ok: bad.length === 0, bad };
}
/** The page file is stage 8's registered page run, whole: { ok, bad }. */
export function pageIntegrity(page) {
    const bad = [], P = page || {};
    if (P.round !== "fly-day-stage8" || P.section !== U.section || P.path !== "page") bad.push("not stage 8's page run (fly-day-stage8, section 16, page)");
    if (P.tryout !== false) bad.push("a TRYOUT page file: not the registered run");
    if (P.device !== null) bad.push("the page run asked for a device (16.2: none)");
    if (P.nUnits !== STAGE8.units || P.middleAt !== DW.homeAt || P.ticksCut !== null) bad.push("the page run's units, middle or cut are not 16.2's");
    if (!Array.isArray(P.pageErrors) || P.pageErrors.length) bad.push("the page reported errors");
    const days = Array.isArray(P.days) ? P.days : [];
    const okMs = (a, n) => Array.isArray(a) && a.length === n && a.every(fin);
    const dayOk = (d, i) => !!d && d.k === U.pageDays[i] && sameSeeds(d.seeds, Wh.daySeeds(d.k)) && d.eye === "cpu" && d.early === false && !!d.lesion && d.lesion.gfCut === false
        && Array.isArray(d.lesion.chase) && !d.lesion.chase.length && Array.isArray(d.lesion.forage) && !d.lesion.forage.length && Wh.clockOk(d.clock) && !d.clock[2].absent
        && okSix(d.orient) && okMs(d.orient.whole, STAGE8.ticks) && okMs(d.orient.ms, STAGE8.ticks) && okMs(d.orient.draw, STAGE8.ticks)
        && !!d.forage && Array.isArray(d.forage.visits) && d.forage.visits.length === STAGE8.visits && !!d.chase && !!d.chase.scores && !!d.chase.trace
        && !!d.threat && d.threat.seed === d.seeds.threat && Array.isArray(d.threat.nAct) && d.threat.nAct.length === d.threat.frames && d.clock[2].ticks === d.threat.frames
        && Array.isArray(d.threat.ms) && d.threat.ms.length === d.threat.frames && d.threat.ms.every((m) => !!m && fin(m.whole))
        && Array.isArray(d.threat.stored) && J(d.threat.stored.map((s) => s && s.k)) === J(storedFramesOf(d.threat)) && d.threat.stored.every((s) => !!s.key && typeof s.key.equal === "boolean")
        && !!d.threatCpu && fin(d.threatCpu.setupMs) && fin(d.threatCpu.keySeconds)
        && !!d.record && !!d.record.morning && okMs(d.record.morning.phi, STAGE8.morning) && !!d.record.evening && okMs(d.record.evening.phi, STAGE8.evening)
        && !!d.record.threat && Wh.threatOk({ ...d.record.threat, seed: d.seeds.threat, takeoff: true }, d.seeds.threat, true) && d.record.threat.frames === d.threat.frames
        && !!d.portrait && typeof d.portrait.hash === "string" && int(d.portrait.segments);
    if (days.length !== U.pageDays.length || days.some((d, i) => !dayOk(d, i))) bad.push(`the days are not 16.2's page days 0 to 9 in order, each whole and intact, on the CPU (${days.length} days)`);
    return { ok: bad.length === 0, bad };
}
export const modulesChanged = (node, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => MODULES.filter((m) => createHash("sha256").update(read(m)).digest("hex") !== (node.modules || {})[m]);

// ---- the rows -------------------------------------------------------------------------------------------------------------------------------------
/** The clock stage 4b's key day would have with the threat's frames in the absent threat's place, and the chase and the evening moved by as many ticks. */
export function clockWithThreat(clock4b, frames) {
    const c = clock4b.map((s) => ({ ...s }));
    c[2] = Wh.spanOf("threat", c[2].from, frames);
    for (const i of [3, 4]) c[i] = Wh.spanOf(c[i].act, c[i].from + frames, c[i].ticks);
    return c;
}
/** NODE-DAY (integrity): { held, miss, keyFile } */
export function nodeDayRow(node, key4b, key4bSha) {
    const miss = [], flightOf = new Map(node.flights.map((f) => [f.seed, f])), keyFile = key4bSha === node.key4b.sha256;
    if (!keyFile) miss.push(`stage 4b's key file is not the one the node run recorded (${String(key4bSha).slice(0, 12)} against ${String(node.key4b.sha256).slice(0, 12)})`);
    const kd = key4b && Array.isArray(key4b.days) ? key4b.days : [];
    node.days.forEach((d, k) => {
        const b = kd[k];
        if (!b || b.k !== k) { miss.push(`day ${k}: not in stage 4b's key file`); return; }
        if (!sameSeeds(d.seeds, b.seeds)) miss.push(`day ${k}: the seeds`);
        for (const f of SIX) if (!Object.is(d.orient[f], b.orient[f])) miss.push(`day ${k}: the orient life's ${f}`);
        for (const f of FORAGE5) if (!Object.is(d.forage[f], b.forage[f])) miss.push(`day ${k}: forage's ${f}`);
        for (const f of SEVEN) if (!Object.is(d.chase[f], b.chase[f])) miss.push(`day ${k}: the chase's ${f}`);
        if (!Array.isArray(b.clock) || J(d.clock) !== J(clockWithThreat(b.clock, d.threat.frames))) miss.push(`day ${k}: the clock is not 4b's with the threat's ${d.threat.frames} frames in its place`);
        const f = flightOf.get(d.seeds.threat);
        if (!f || THREAT_SAME.some((x) => J(d.threat[x]) !== J(f[x]))) miss.push(`day ${k}: its threat is not its seed's flight (seed ${d.seeds.threat})`);
    });
    return { held: miss.length === 0, miss, keyFile };
}
/** GF (integrity): { held, differ, n } */
export function gfRow(page) {
    const differ = page.days.filter((d) => !rerunGf(d.threat, page.nUnits).equal).map((d) => d.k);
    return { held: differ.length === 0, differ, n: page.days.length };
}
/** EXACT-DAY: { held, frames, per: [{ seed, frames, differ, whole }] } */
export function exactDayRow(node) {
    const per = node.flights.map((f) => ({ seed: f.seed, frames: f.exact.frames, differ: f.exact.differ.length, whole: f.exact.frames === f.frames }));
    return { held: per.length === U.threat.seeds.length && per.every((x) => x.whole && x.differ === 0), frames: sum(per.map((x) => x.frames)), per };
}
/** SAME-DAY: { held, days: [{ k, forage, chase, chaseLargest, threat, threatMiss, clock, held }] } */
export function sameDayRow(node, page) {
    const days = page.days.map((d) => {
        const n = node.days[d.k];
        const fo = card3Rows({ card: { days: [n.full.forage] } }, { lives: [d.forage] }), ch = card4Near({ card: { lives: [n.full.chase] } }, { lives: [d.chase] });
        const th = ["nAct", "spikes", "firstSpikeFrame", "takeoffFrame", "frames"].filter((f) => J(d.threat[f]) !== J(n.threat[f])), clock = J(d.clock) === J(n.clock);
        return { k: d.k, forage: fo.held, chase: ch.held, chaseLargest: ch.largest, threat: th.length === 0, threatMiss: th, clock, held: fo.held && ch.held && th.length === 0 && clock };
    });
    return { held: days.length === U.pageDays.length && days.every((x) => x.held), days };
}
/** One page day's orient numbers against node's: each field's difference (offset as the angle between, in degrees), out bit for bit, and phi's largest angle with the first ticks past 1e-9 and 1e-6. */
export function orientDiffs(d, n) {
    const fields = {};
    for (const x of SIX) fields[x] = x === "offset" ? angleDiff(d.orient[x], n.orient[x], true) : Math.abs(d.orient[x] - n.orient[x]);
    const p = [...d.record.morning.phi, ...d.record.evening.phi], q = [...n.full.phi.morning, ...n.full.phi.evening];
    let largest = 0, over9 = null, over6 = null, notBits = 0;
    p.forEach((x, t) => { const e = angleDiff(x, q[t]); if (!(e <= largest)) largest = e; if (!(e <= 1e-9) && over9 === null) over9 = t + 1; if (!(e <= 1e-6) && over6 === null) over6 = t + 1; if (!Object.is(x, q[t])) notBits++; });
    return { fields, outEqual: Object.is(d.orient.out, n.orient.out), phi: { ticks: p.length, largest, over9, over6, notBits }, sixBits: SIX.every((x) => Object.is(d.orient[x], n.orient[x])) };
}
/** ORIENT (16.3, read as 16.7 says): out bit for bit; orient, home, closest, wobble and offset within 1e-9; every tick's phi within 1e-9. On all 10 days. */
export function orientRow(node, page, tol = B8.tol) {
    const days = page.days.map((d) => {
        const o = orientDiffs(d, node.days[d.k]), five = SIX.filter((x) => x !== "out").every((x) => o.fields[x] <= tol), phi = o.phi.ticks === STAGE8.ticks && o.phi.largest <= tol;
        return { k: d.k, ...o, five, phiHeld: phi, outWithin: o.fields.out <= tol, held: o.outEqual && five && phi };
    });
    return { held: days.length === U.pageDays.length && days.every((x) => x.held), days, largest: Object.fromEntries(SIX.map((x) => [x, Math.max(...days.map((y) => y.fields[x]))])) };
}
/** D3-DAY: { held, ticks: { n, median, p95, max, over, held }, frames: { ... } } */
export function d3DayRow(page) {
    const st = (a, med, p95) => (a.length ? { n: a.length, median: medianOf(a), p95: nearestRank(a, 0.95), max: Math.max(...a), over: a.filter((x) => x > med).length, held: medianOf(a) <= med && nearestRank(a, 0.95) <= p95 }
        : { n: 0, median: null, p95: null, max: null, over: 0, held: false });
    const ticks = st(page.days.flatMap((d) => d.orient.whole), B8.tickMedian, B8.tickP95), frames = st(page.days.flatMap((d) => d.threat.ms.map((m) => m.whole)), B8.frameMedian, B8.frameP95);
    return { held: ticks.held && frames.held, ticks, frames };
}
/** The verdict (16.3). */
export function verdictOf({ nodeDay, gf, exact, same, orient, d3 }) {
    if (!nodeDay || !gf) return "NOT WEIGHED";
    return exact && same && orient && d3 ? "SUPPORTED" : "NOT SUPPORTED";
}

// ---- the reading ----------------------------------------------------------------------------------------------------------------------------------
const e2 = (x) => (x === 0 ? "0" : fin(x) ? x.toExponential(2) : String(x)), ms2 = (x) => (fin(x) ? x.toFixed(2) : String(x)), cnt = (a, f) => a.filter(f).length;
/** The whole reading: { lines, verdict, rows }. */
export function readStage8({ node, page, key4b, key4bSha, sky = null, card4b = null, modulesNow = null }) {
    const lines = ["[flyDayStage8Agg] stage 8 (section 16): the whole day without WebGPU"];
    const ni = nodeIntegrity(node), pi = pageIntegrity(page);
    lines.push("THE RUN FILES:", ...(ni.ok ? ["  ok     the node file is stage 8's registered node run: the ten flights with their key counts, the 100 days with their threats, days 0 to 9 in full"] : ni.bad.map((b) => "  MISS   " + b)),
        ...(pi.ok ? ["  ok     the page file is stage 8's registered page run: days 0 to 9 on the CPU, whole and intact, no device asked for"] : pi.bad.map((b) => "  MISS   " + b)));
    if (!ni.ok || !pi.ok) { lines.push("VERDICT: NOT WEIGHED (a run file is not the registered run)"); return { lines, verdict: "NOT WEIGHED", rows: null }; }
    if (modulesNow !== null) lines.push(`  the node run's modules are the files as they are now: ${modulesNow.length ? "NO (" + modulesNow.join(", ") + ")" : "yes"} (reported, not checked)`);
    const nd = nodeDayRow(node, key4b, key4bSha), gf = gfRow(page);
    lines.push(`NODE-DAY (integrity) ${nd.held ? "HOLDS" : "MISSES"}: node's 100 days against stage 4b's key file, the threat in its place${nd.held ? ": all bit-equal, and every threat its seed's flight" : ": " + nd.miss.slice(0, 6).join("; ") + (nd.miss.length > 6 ? ` (and ${nd.miss.length - 6} more)` : "")}`);
    lines.push(`GF (integrity) ${gf.held ? "HOLDS" : "MISSES"}: node's re-run of the Giant Fiber on each page day's N_act gives its spikes on ${gf.n - gf.differ.length} of ${gf.n}${gf.differ.length ? " (they differ on days " + gf.differ.join(", ") + ")" : ""}`);
    if (!nd.held || !gf.held) { lines.push("VERDICT: NOT WEIGHED (an integrity row missed)"); return { lines, verdict: "NOT WEIGHED", rows: { nodeDay: nd, gf } }; }
    const ex = exactDayRow(node), same = sameDayRow(node, page), or = orientRow(node, page), d3 = d3DayRow(page);
    lines.push(`EXACT-DAY ${ex.held ? "HOLDS" : "MISSES"}: the CPU eye against the answer key at every frame of the ten flights: ${ex.frames} frames compared, ${sum(ex.per.map((x) => x.differ))} differ${ex.per.every((x) => x.whole) ? "" : " (a flight was not compared at every frame)"}`);
    lines.push(`SAME-DAY ${same.held ? "HOLDS" : "MISSES"}: forage (10.3's C1), the chase (11.7's C1'), the threat and the clock equal node's on ${cnt(same.days, (x) => x.held)} of ${same.days.length} days`
        + (same.held ? "" : ": " + same.days.filter((x) => !x.held).map((x) => `day ${x.k} (${[!x.forage && "forage", !x.chase && "the chase", !x.threat && "the threat's " + x.threatMiss.join(", "), !x.clock && "the clock"].filter(Boolean).join("; ")})`).join(", ")));
    lines.push(`ORIENT ${or.held ? "HOLDS" : "MISSES"}: on ${cnt(or.days, (x) => x.held)} of ${or.days.length} days. out bit-equal on ${cnt(or.days, (x) => x.outEqual)}; orient, home, closest, wobble and offset within ${B8.tol} on ${cnt(or.days, (x) => x.five)};`
        + ` every tick's phi within ${B8.tol} on ${cnt(or.days, (x) => x.phiHeld)}`);
    lines.push(`D3-DAY ${d3.held ? "HOLDS" : "MISSES"}: the morning's and evening's whole ticks: median ${ms2(d3.ticks.median)} ms (bound ${B8.tickMedian}), p95 ${ms2(d3.ticks.p95)} ms (bound ${B8.tickP95}), over ${d3.ticks.n} ticks;`
        + ` the threat's whole frames: median ${ms2(d3.frames.median)} ms (bound ${B8.frameMedian}), p95 ${ms2(d3.frames.p95)} ms (bound ${B8.frameP95}), over ${d3.frames.n} frames`);
    const verdict = verdictOf({ nodeDay: nd.held, gf: gf.held, exact: ex.held, same: same.held, orient: or.held, d3: d3.held });
    lines.push(`VERDICT: ${verdict}`);
    // reported (16.3's last line; nothing below is a row)
    lines.push("REPORTED:");
    lines.push(`  ORIENT's largest differences over the 10 days: ${SIX.map((x) => `${x} ${e2(or.largest[x])}`).join(", ")} (offset and wobble in degrees); out within ${B8.tol} by its difference on ${cnt(or.days, (x) => x.outWithin)} of ${or.days.length} days`);
    for (const d of page.days) {
        const o = or.days.find((x) => x.k === d.k), st = d.threat.stored, s = same.days.find((x) => x.k === d.k);
        lines.push(`  day ${d.k}: the clock ${d.clock.map((c) => c.ticks).join("/")}; the threat (seed ${d.seeds.threat}) ${d.threat.frames} frames, ${d.threat.spikes.length} spikes, takeoff at ${d.threat.takeoffFrame}; ${cnt(st, (x) => x.key.equal)} of ${st.length} stored frames equal to the page's key;`
            + ` phi's largest angle ${e2(o.phi.largest)} rad, first past 1e-9 at tick ${o.phi.over9 === null ? "none" : o.phi.over9} and past 1e-6 at ${o.phi.over6 === null ? "none" : o.phi.over6}, ${o.phi.notBits} of ${o.phi.ticks} ticks not bit-equal;`
            + ` out ${e2(o.fields.out)} apart; the six bit-equal: ${o.sixBits ? "yes" : "no"}; C1''s largest difference ${e2(s.chaseLargest)}`);
    }
    const tm = (a) => (a.length ? `median ${ms2(medianOf(a))} / p95 ${ms2(nearestRank(a, 0.95))} / max ${ms2(Math.max(...a))}` : "none");
    lines.push(`  the ticks over ${B8.tickMedian} ms: ${d3.ticks.over} of ${d3.ticks.n} (largest ${ms2(d3.ticks.max)}); the frames over ${B8.frameMedian} ms: ${d3.frames.over} of ${d3.frames.n} (largest ${ms2(d3.frames.max)})`);
    lines.push(`  the morning's and evening's ticks in parts (ms): the ring view and the step ${tm(page.days.flatMap((d) => d.orient.ms))}; the drawing ${tm(page.days.flatMap((d) => d.orient.draw))}`);
    lines.push(`  forage's tick (ms, each day's median/p95): ${page.days.map((d) => `${ms2(d.forage.msMedian)}/${ms2(d.forage.msP95)}`).join(" ")}; the chase's: ${page.days.map((d) => `${ms2(d.chase.msMedian)}/${ms2(d.chase.msP95)}`).join(" ")}`);
    const acts = ["morning", "forage", "threat", "chase", "evening", "portrait"], actOf = (d, a) => (d.actMs && fin(d.actMs[a]) ? d.actMs[a] : 0), all = sum(page.days.map((d) => sum(acts.map((a) => actOf(d, a)))));
    lines.push(`  each act's time (s) and share of the day's, summed over the 10 days: ${acts.map((a) => { const t = sum(page.days.map((d) => actOf(d, a))); return `${a} ${(t / 1000).toFixed(1)} (${all > 0 ? ((100 * t) / all).toFixed(1) : "-"}%)`; }).join(", ")} (the threat's holds the CPU eye's build and the page's key)`);
    lines.push(`  the CPU eye's build (ms): ${page.days.map((d) => d.threatCpu.setupMs.toFixed(0)).join(" ")}; the page's key (s): ${page.days.map((d) => d.threatCpu.keySeconds.toFixed(1)).join(" ")}; the portrait (ms): ${page.days.map((d) => (fin(d.portrait.ms) ? d.portrait.ms.toFixed(0) : "-")).join(" ")}`);
    lines.push(`  the portraits, page against node: ${page.days.map((d) => { const n = node.days[d.k].portrait; return `day ${d.k} ${d.portrait.hash === n.hash ? "the same hash" : "hashes " + d.portrait.hash + "/" + n.hash}, ${d.portrait.segments === n.segments ? "the same " + n.segments : d.portrait.segments + "/" + n.segments} segments`; }).join("; ")}`);
    lines.push(`  D1 on node's 100 threats: ${cnt(node.days, (d) => d.threat.d1 === true)} true; the ten flights' takeoff frames ${node.flights.map((f) => `${f.seed}:${f.takeoffFrame}`).join(" ")}`);
    if (sky && sky.page && Array.isArray(sky.page.runs)) {
        const card = U.threat.seeds.map((s) => { const c = sky.page.runs.find((r) => r.kind === U.threat.kind && r.seed === s), f = node.flights.find((x) => x.seed === s); return c ? `${s}: spikes ${f.spikes.length}/${c.spikes.length}, takeoff ${f.takeoffFrame}/${c.takeoffFrame}, frames ${f.frames}/${c.frames}` : `${s}: not in the sky file`; });
        lines.push(`  the CPU threat against the card's (stage 1b's sky file, CPU/card): ${card.join("; ")}`);
    }
    if (card4b && Array.isArray(card4b.days)) for (const c of card4b.days) {
        const d = page.days.find((x) => x.k === c.k); if (!d) continue;
        const fo = card3Rows({ card: { days: [c.forage] } }, { lives: [d.forage] }).held, ch = J(d.chase.scores) === J(c.chase.scores) && J(d.chase.trace) === J(c.chase.trace);
        lines.push(`  the CPU day ${c.k} against stage 4b's card day: forage ${fo ? "the same by C1" : "not the same by C1"}; the chase ${ch ? "bit-equal" : "not bit-equal"}; the orient life's home ${d.orient.home} against ${c.orient.home}; the threat's spikes ${d.threat.spikes.length}/${c.threat.spikes.length} and takeoff ${d.threat.takeoffFrame}/${c.threat.takeoffFrame}`);
    }
    const fo = node.days.map((d) => d.clock[1].ticks), tf = node.days.map((d) => d.clock[2].ticks), len = node.days.map((d) => d.clock[4].to + 1);
    lines.push(`  node's day clock: forage ${Math.min(...fo)} to ${Math.max(...fo)} ticks, the threat ${Math.min(...tf)} to ${Math.max(...tf)} frames, the day ${Math.min(...len)} to ${Math.max(...len)} ticks; the node run ${fin(node.seconds) ? node.seconds.toFixed(1) : "-"} s on ${node.workers} workers`);
    if (page.machine) lines.push(`  the page run's machine: ${page.machine.cores} cores; the load average ${J(page.machine.load && page.machine.load.before)} before and ${J(page.machine.load && page.machine.load.after)} after; ${page.browser ? page.browser.userAgent : "no browser recorded"}`);
    return { lines, verdict, rows: { nodeDay: nd, gf, exact: ex, same, orient: or, d3 } };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [nodePath, pagePath] = process.argv.slice(2);
    if (!nodePath || !pagePath) { console.error("usage: node tools/flyDayStage8Agg.mjs <node json> <page json>"); process.exit(2); }
    const node = JSON.parse(fs.readFileSync(nodePath, "utf8")), page = JSON.parse(fs.readFileSync(pagePath, "utf8"));
    const rd = (rel) => fs.readFileSync(path.join(ENG, rel)), keyText = rd(U.files.key4b);
    const r = readStage8({ node, page, key4b: JSON.parse(keyText.toString("utf8")), key4bSha: createHash("sha256").update(keyText).digest("hex"),
        sky: JSON.parse(rd(U.files.sky).toString("utf8")), card4b: JSON.parse(rd(U.files.card4b).toString("utf8")), modulesNow: modulesChanged(node) });
    console.log(r.lines.join("\n"));
}
