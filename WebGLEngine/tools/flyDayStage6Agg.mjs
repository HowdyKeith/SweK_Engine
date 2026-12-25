// WebGLEngine/tools/flyDayStage6Agg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayCpu-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 14.
//
//   node tools/flyDayStage6Agg.mjs <node json> <page json>
//
// THE ONE READER OF STAGE 6 (section 14.3), committed before the registered runs. The node file is tools/flyDayCpuRun.mjs's; the page file is tools/ship/flyDay.mjs --stage 6's.
// The files' checks come first (each file is the registered run: 14.2's 90 flights in stage 5's order, whole); a failed check means nothing is weighed. Whether the node file's modules are the files as
// they are now is reported, not checked (a later edit does not unmake the run).
//   * GF (integrity): node's re-run of the Giant Fiber on each page flight's own N_act (tools/ship/flyDay.rerunGf, computed HERE): equal spikes on all 90.
//   * EXACT: in node, the CPU eye's values bit-equal to the answer key's at every frame of all 90 flights (the node file's count, every frame compared and none differing).
//   * EXACT-PAGE: in the page, the CPU eye's values bit-equal to the page's own answer key at every stored frame of all 90 flights (every 10th frame from the end of the lead, and the takeoff frame).
//   * D3-CPU: the page's whole frame, median <= 16.7 ms and p95 <= 33 ms (stage 1's D3: flyDayStage1Agg.medianOf and nearestRank), over every frame of the 90 flights, on this machine.
//   * Predicted: SAME (the page's N_act series equal to node's at every frame of all 90), D1-SAME (the page's D1 outcome equal to node's on all 90).
//   * Reported: the page's stored values against node's CPU eye at the same views (computed here); the eye's time a frame by arm and kind; the frames over 16.7 ms by kind; D1 by arm, page and node; the
//     CPU eye's build time; the page's key time; the page run's machine (its cores and load average, as the command recorded them).
// THE VERDICT (14.3): GF missed: NOT WEIGHED. Otherwise SUPPORTED iff EXACT, EXACT-PAGE and D3-CPU hold, else NOT SUPPORTED.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as V from "../brain/flyEngineView.mjs";
import * as F from "../brain/flyEyeView.mjs";
import * as D from "../brain/flyDay.mjs";
import * as St from "../brain/flyDayStealth.mjs";
import * as Cpu from "../brain/flyDayCpuEye.mjs";
import { MODULES } from "./flyDayCpuRun.mjs";
import { rerunGf } from "./ship/flyDay.mjs";
import { medianOf, nearestRank } from "./flyDayStage1Agg.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/** 14.2's fixed numbers the files are held to: the 57 right-side units, the eye's 757 cells. */
export const STAGE6 = Object.freeze({ units: 57, cells: 757 });
const J = (x) => JSON.stringify(x), fin = Number.isFinite, int = Number.isInteger;
const idOf = (x) => `${x.arm} ${x.kind} ${x.seed}`;

/** D1 recomputed from a flight's record (stage 1's rule, brain/flyDay.d1Of). */
export const d1OfFlight = (x) => D.d1Of({ spec: { kind: x.kind }, takeoffFrame: x.takeoffFrame, frames: x.frames, spikes: x.spikes });
/** The frames every flight must store (14.2): every 10th from the end of the lead, and the takeoff frame. */
export function storedFramesOf(x) { const out = []; for (let k = 0; k < x.frames; k++) if (St.storedAt(k, x.leadFrames, x.takeoffFrame)) out.push(k); return out; }

/** One flight's record against 14.2's path: the arm, kind and seed in stage 5's order, the frame count and lead of the registered path, whole series. Returns the problems. */
function flightProblems(x, want, where, { page = false } = {}) {
    const bad = [], id = `${where} ${idOf(want)}`;
    if (!x || x.arm !== want.arm || x.kind !== want.kind || x.seed !== want.seed) return [`${where}: ${x ? idOf(x) : "nothing"} where ${idOf(want)} belongs (14.2's order)`];
    const p = D.threatPath(D.threatSpec(want.kind, want.seed), V.makePose(), Cpu.CPU_EYE.lead);
    if (x.frames !== p.rows.length || x.leadFrames !== p.leadFrames) bad.push(`${id}: ${x.frames} frames and a lead of ${x.leadFrames}, not the path's ${p.rows.length} and ${p.leadFrames}`);
    if (!Array.isArray(x.nAct) || x.nAct.length !== x.frames || !x.nAct.every(fin)) bad.push(`${id}: not a whole N_act series`);
    if (!Array.isArray(x.spikes) || !x.spikes.every(fin)) bad.push(`${id}: no spike list`);
    if (!Array.isArray(x.theta) || x.theta.length !== x.frames || !Array.isArray(x.eyes) || x.eyes.length !== x.frames || !x.eyes.every((e) => Array.isArray(e) && e.length === 3 && e.every(fin))) bad.push(`${id}: not a whole series of angles and eyes`);
    if (!(x.takeoffFrame === null || (int(x.takeoffFrame) && x.takeoffFrame >= 0 && x.takeoffFrame < x.frames)) || !(x.firstSpikeFrame === null || int(x.firstSpikeFrame))) bad.push(`${id}: a takeoff or first-spike frame that is not a frame`);
    if (typeof x.d1 !== "boolean" || (!bad.length && x.d1 !== d1OfFlight(x))) bad.push(`${id}: its own D1 is not the rule's on its own record`);
    if (bad.length) return bad;
    if (!page) {
        if (!x.exact || x.exact.frames !== x.frames || !Array.isArray(x.exact.differ)) bad.push(`${id}: EXACT's count is not every frame of the flight`);
        if (!Array.isArray(x.traced) || x.traced.length !== x.frames || !x.traced.every(int)) bad.push(`${id}: not a whole series of traced pixels`);
        return bad;
    }
    if (!Array.isArray(x.ms) || x.ms.length !== x.frames || !x.ms.every((m) => m && fin(m.values) && fin(m.frame) && fin(m.draw) && fin(m.whole))) bad.push(`${id}: not a whole series of frame times`);
    const ks = Array.isArray(x.stored) ? x.stored.map((s) => s && s.k) : null;
    if (!ks || J(ks) !== J(storedFramesOf(x))) { bad.push(`${id}: the stored frames are not 14.2's (every 10th from the end of the lead, and the takeoff frame)`); return bad; }
    for (const s of x.stored) {
        if (!Array.isArray(s.eye) || J(s.eye) !== J(x.eyes[s.k])) { bad.push(`${id}: the eye stored at frame ${s.k} is not the flight's`); break; }
        let n = -1; try { n = Cpu.b64ToF64(s.values).length; } catch (e) { n = -1; }
        if (n !== STAGE6.cells) { bad.push(`${id}: frame ${s.k} stores ${n} values, not ${STAGE6.cells}`); break; }
        if (!s.key || typeof s.key.equal !== "boolean" || !int(s.key.cells) || s.key.equal !== (s.key.cells === 0)) { bad.push(`${id}: frame ${s.k} has no comparison with the page's own key`); break; }
    }
    return bad;
}

/** The node file's checks: [] when it is the registered run of the committed code. */
export function nodeIntegrity(node) {
    if (!node || node.round !== "fly-day-stage6" || node.section !== Cpu.CPU_EYE.registration.section || node.path !== "node") return ["not stage 6's node file (round fly-day-stage6, section 14, the node run)"];
    const bad = [];
    if (node.tryout !== false) bad.push("a TRYOUT node file: not the registered experiment");
    if (J(node.cpuEye) !== J(Cpu.CPU_EYE)) bad.push("the node file's constants are not 14.2's (brain/flyDayCpuEye.CPU_EYE)");
    if (node.units !== STAGE6.units || node.n !== STAGE6.cells) bad.push(`the node run had ${node.units} units and ${node.n} cells, not ${STAGE6.units} and ${STAGE6.cells}`);
    const want = Cpu.flights6Of(false), got = Array.isArray(node.flights) ? node.flights : [];
    if (got.length !== want.length) bad.push(`${got.length} node flights, not ${want.length}`);
    else want.forEach((w, i) => bad.push(...flightProblems(got[i], w, "node")));
    if (!node.modules || J(Object.keys(node.modules)) !== J(MODULES) || !Object.values(node.modules).every((h) => /^[0-9a-f]{64}$/.test(String(h)))) bad.push("the modules' sha256s are not all there");
    return bad;
}
/** REPORTED, not a check: the modules whose sha256 now differs from the one the node file recorded. */
export const modulesChanged = (node, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => MODULES.filter((m) => createHash("sha256").update(read(m)).digest("hex") !== (node.modules || {})[m]);
/** The page file's checks: [] when it is the registered page run. */
export function pageIntegrity(page) {
    if (!page || page.round !== "fly-day-stage6" || page.section !== Cpu.CPU_EYE.registration.section || page.path !== "page") return ["not stage 6's page file (round fly-day-stage6, section 14, the page run)"];
    const bad = [];
    if (page.tryout !== false) bad.push("a TRYOUT page file: not the registered run");
    if (J(page.cpuEye) !== J(Cpu.CPU_EYE)) bad.push("the page file's constants are not 14.2's (brain/flyDayCpuEye.CPU_EYE)");
    if (page.nUnits !== STAGE6.units || page.n !== STAGE6.cells) bad.push(`not the registered page run (${STAGE6.units} units, ${STAGE6.cells} cells)`);
    if (page.device !== null) bad.push("the page run asked for a WebGPU device (14.2: none is requested)");
    const want = Cpu.flights6Of(false), got = Array.isArray(page.flights) ? page.flights : [];
    if (got.length !== want.length) bad.push(`${got.length} page flights, not ${want.length}`);
    else want.forEach((w, i) => bad.push(...flightProblems(got[i], w, "page", { page: true })));
    if (!bad.length) {
        const whole = got.flatMap((x) => x.ms.map((m) => m.whole));
        if (!Array.isArray(page.frameMs) || J(page.frameMs) !== J(whole)) bad.push("the page's frame times are not its flights' whole frames, every frame once");
    }
    if (!fin(page.keySeconds)) bad.push("the page's own key was not run");
    if (Array.isArray(page.pageErrors) && page.pageErrors.length) bad.push(`the page reported errors: ${page.pageErrors.join(" | ").slice(0, 200)}`);
    return bad;
}

const byArm = (flights, arm, kind = null) => flights.filter((x) => x.arm === arm && (kind === null || x.kind === kind));
/** GF: node's re-run of the Giant Fiber on each page flight's own N_act: { held, equal, of, differ }. */
export function gfRow(page) {
    const differ = page.flights.filter((x) => !rerunGf(x, page.nUnits).equal).map(idOf);
    return { held: differ.length === 0 && page.flights.length === 90, equal: page.flights.length - differ.length, of: page.flights.length, differ };
}
/** EXACT: node's every frame compared and none differing: { held, frames, differFrames, differ: [{ id, k, cells, max }] }. */
export function exactRow(node) {
    const differ = node.flights.flatMap((x) => x.exact.differ.map((d) => ({ id: idOf(x), ...d })));
    const frames = node.flights.reduce((s, x) => s + x.exact.frames, 0), all = node.flights.every((x) => x.exact.frames === x.frames);
    return { held: all && differ.length === 0 && node.flights.length === 90, frames, differFrames: differ.length, differ };
}
/** EXACT-PAGE: every stored frame's comparison with the page's own key: { held, frames, differ: [{ id, k, cells, max }] }. */
export function exactPageRow(page) {
    const differ = [], frames = page.flights.reduce((s, x) => s + x.stored.length, 0);
    for (const x of page.flights) for (const s of x.stored) if (!s.key.equal) differ.push({ id: idOf(x), k: s.k, cells: s.key.cells, max: s.key.max });
    return { held: differ.length === 0 && frames > 0 && page.flights.length === 90, frames, differ };
}
/** D3-CPU: the page's whole frame, stage 1's D3 bounds: { held, median, p95, n }. */
export function d3Row(page, bounds = Cpu.CPU_EYE.d3) {
    const fm = page.frameMs, median = medianOf(fm), p95 = nearestRank(fm, 0.95);
    return { held: fm.length > 0 && median <= bounds.median && p95 <= bounds.p95, median, p95, n: fm.length };
}
/** SAME: the page's N_act series against node's, flight by flight: { held, equal, of, differ: [{ id, k }] (the first frame that differs) }. */
export function sameRow(node, page) {
    const differ = [];
    page.flights.forEach((x, i) => { const y = node.flights[i]; if (J(x.nAct) !== J(y.nAct)) { let k = 0; while (k < x.nAct.length && x.nAct[k] === y.nAct[k]) k++; differ.push({ id: idOf(x), k }); } });
    return { held: differ.length === 0 && page.flights.length === 90, equal: page.flights.length - differ.length, of: page.flights.length, differ };
}
/** D1-SAME: the page's D1 outcome against node's: { held, equal, of, differ }. */
export function d1SameRow(node, page) {
    const differ = page.flights.filter((x, i) => d1OfFlight(x) !== d1OfFlight(node.flights[i])).map(idOf);
    return { held: differ.length === 0 && page.flights.length === 90, equal: page.flights.length - differ.length, of: page.flights.length, differ };
}
/** Reported: the page's stored values against node's CPU eye at the same views (the flight's scene at that frame rebuilt from the stored eye, as stage 5's reader does): { frames, unequal, max }. */
export function pageVsNode(page, { cpu = Cpu.makeCpuEye(F.makeEye()) } = {}) {
    let frames = 0, unequal = 0, max = 0;
    for (const x of page.flights) {
        const spec = D.threatSpec(x.kind, x.seed);
        for (const s of x.stored) {
            const v = cpu.view(St.viewScene(x.arm, spec, s.k, s.eye), V.makePose({ eye: s.eye })).values, c = Cpu.compareBits(Cpu.b64ToF64(s.values), v);
            frames++; if (!c.equal) unequal++; if (c.max > max) max = c.max;
        }
    }
    return { frames, unequal, max };
}
/** Reported: a time series' median and p95 (nearest rank) by arm and kind. */
export function timesBy(page, field) {
    const out = [];
    for (const arm of Cpu.CPU_EYE.arms) for (const kind of Cpu.CPU_EYE.kinds) { const a = byArm(page.flights, arm, kind).flatMap((x) => x.ms.map((m) => m[field])); out.push({ arm, kind, median: medianOf(a), p95: nearestRank(a, 0.95), max: Math.max(...a), n: a.length }); }
    return out;
}
/** Reported: the frames whose whole time is over the budget's median bound (16.7 ms), by kind. */
export const overBy = (page, bound = Cpu.CPU_EYE.d3.median) => Cpu.CPU_EYE.kinds.map((kind) => { const a = page.flights.filter((x) => x.kind === kind).flatMap((x) => x.ms.map((m) => m.whole)); return { kind, over: a.filter((v) => v > bound).length, of: a.length }; });

/** Reported: the page run's machine (14.2: this container, nothing else running), as the command recorded it: its cores, the load average before and after, the browser. */
export function machineLine(page) {
    const m = page.machine || {}, l = m.load || {}, b = page.browser || {}, la = (x) => (Array.isArray(x) && x.length === 3 && x.every(fin) ? x.map((v) => v.toFixed(2)).join(" / ") : "not recorded");
    return `the page run's machine: ${fin(m.cores) ? m.cores : "?"} cores (the page saw ${fin(b.cores) ? b.cores : "?"}); load average (1 / 5 / 15 min) before ${la(l.before)}, after ${la(l.after)}; ${b.userAgent ? String(b.userAgent).slice(0, 120) : "no browser recorded"}`;
}

export function verdictOf({ gf, exact, exactPage, d3 }) {
    if (!gf) return "NOT WEIGHED (GF missed)";
    return exact && exactPage && d3 ? "SUPPORTED" : "NOT SUPPORTED";
}

const f2 = (x) => (fin(x) ? x.toFixed(2) : String(x));
const came = (x) => (x ? "CAME" : "DID NOT COME"), holds = (x) => (x ? "HOLDS" : "MISSES");
/** All the rows as lines, and the parts. cpu: node's CPU eye for the reported page-against-node values (built here by default). */
export function rows(node, page, { cpu = null, read } = {}) {
    const lines = [], nbad = nodeIntegrity(node), pbad = pageIntegrity(page);
    if (nbad.length || pbad.length) {
        lines.push("THE FILES' CHECKS FAILED, AND NOTHING IS WEIGHED:");
        for (const x of nbad) lines.push("  node: " + x);
        for (const x of pbad) lines.push("  page: " + x);
        lines.push("VERDICT: NOT WEIGHED (the files' checks failed)");
        return { lines, verdict: "NOT WEIGHED (the files' checks failed)", checks: [...nbad, ...pbad] };
    }
    const gf = gfRow(page);
    lines.push(`GF (integrity): ${holds(gf.held)} -- node's re-run of the Giant Fiber on each page flight's own N_act gives its spikes on ${gf.equal} of ${gf.of}${gf.differ.length ? `; not: ${gf.differ.slice(0, 6).join(", ")}` : ""}`);
    if (!gf.held) { const v = verdictOf({ gf: false }); lines.push(`VERDICT: ${v}`); return { lines, verdict: v, checks: [], gf }; }
    const ex = exactRow(node), exP = exactPageRow(page), d3 = d3Row(page), same = sameRow(node, page), d1s = d1SameRow(node, page);
    const dl = (d) => d.slice(0, 6).map((z) => `${z.id} frame ${z.k} (${z.cells} cells, up to ${z.max})`).join("; ");
    lines.push(`EXACT: ${holds(ex.held)} -- in node, the CPU eye against the answer key at every frame: ${ex.frames} frames compared, ${ex.differFrames} differ${ex.differ.length ? `: ${dl(ex.differ)}` : ""}`);
    lines.push(`EXACT-PAGE: ${holds(exP.held)} -- in the page, the CPU eye against the page's own key at the stored frames: ${exP.frames} frames compared, ${exP.differ.length} differ${exP.differ.length ? `: ${dl(exP.differ)}` : ""}`);
    lines.push(`D3-CPU: ${holds(d3.held)} -- the page's whole frame on the CPU eye, on this machine: median ${f2(d3.median)} ms (bound ${Cpu.CPU_EYE.d3.median}), p95 ${f2(d3.p95)} ms (bound ${Cpu.CPU_EYE.d3.p95}) over ${d3.n} frames`);
    lines.push(`SAME (predicted equal on all 90): ${came(same.held)} -- the page's N_act series equals node's on ${same.equal} of ${same.of}${same.differ.length ? `; differ (from frame): ${same.differ.slice(0, 8).map((z) => `${z.id} at ${z.k}`).join(", ")}` : ""}`);
    lines.push(`D1-SAME (predicted equal on all 90): ${came(d1s.held)} -- the page's D1 outcome equals node's on ${d1s.equal} of ${d1s.of}${d1s.differ.length ? `; differ: ${d1s.differ.join(", ")}` : ""}`);
    const changed = modulesChanged(node, ...(read ? [read] : []));
    lines.push(`Reported: the node file's modules ${changed.length ? "DIFFER now from the files: " + changed.join(", ") : "are the files as they are now (sha256)"}`);
    const pv = pageVsNode(page, cpu ? { cpu } : {});
    lines.push(`Reported: the page's stored values against node's CPU eye at the same views: ${pv.frames} frames, ${pv.unequal} not bit-equal, the largest difference ${pv.max.toExponential(2)}`);
    lines.push("Reported: the eye's time a frame (with the frame's scene), and the whole frame, by arm and kind (ms, median / p95 / max):");
    const ev = timesBy(page, "values"), wh = timesBy(page, "whole");
    ev.forEach((e, i) => lines.push(`  ${(e.arm + " " + e.kind).padEnd(14)} eye ${f2(e.median)} / ${f2(e.p95)} / ${f2(e.max)}   whole ${f2(wh[i].median)} / ${f2(wh[i].p95)} / ${f2(wh[i].max)}   (${e.n} frames)`));
    lines.push(`Reported: frames over ${Cpu.CPU_EYE.d3.median} ms by kind: ${overBy(page).map((o) => `${o.kind} ${o.over} of ${o.of}`).join(", ")}`);
    const d1 = (fl) => Cpu.CPU_EYE.arms.map((arm) => `${arm} ${byArm(fl, arm).filter(d1OfFlight).length} of ${byArm(fl, arm).length}`).join(", ");
    lines.push(`Reported: D1 by arm -- page: ${d1(page.flights)}; node: ${d1(node.flights)}`);
    lines.push(`Reported: the CPU eye's build ${f2(page.setupMs)} ms in the page; the page's own key ${f2(page.keySeconds)} s for ${exP.frames} frames; the node run ${f2(node.seconds)} s on ${node.workers} workers`);
    lines.push(`Reported: ${machineLine(page)}`);
    const v = verdictOf({ gf: gf.held, exact: ex.held, exactPage: exP.held, d3: d3.held });
    lines.push(`VERDICT: ${v}`);
    return { lines, verdict: v, checks: [], gf, exact: ex, exactPage: exP, d3, same, d1Same: d1s, pageVsNode: pv };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [a, b] = process.argv.slice(2);
    if (!a || !b) { console.error("usage: node tools/flyDayStage6Agg.mjs <node json> <page json>"); process.exit(2); }
    const r = rows(JSON.parse(fs.readFileSync(a, "utf8")), JSON.parse(fs.readFileSync(b, "utf8")));
    for (const l of r.lines) console.log(l);
}
