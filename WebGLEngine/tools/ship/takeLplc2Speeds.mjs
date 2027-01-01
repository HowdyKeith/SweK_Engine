// WebGLEngine/tools/ship/takeLplc2Speeds.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 173 (registered first): LPLC2 fitted to six speeds of growth as well as the partial growths, on two layers of motion detectors.
// No exports: the library is brain/lplc2Speeds.mjs, its gate brain/lplc2Speeds-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Speeds.mjs            what it would do
//   node tools/ship/takeLplc2Speeds.mjs --write    the checks, then the run, to brain/lplc2SpeedsRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Speeds.mjs --read     the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as L from "../../brain/lplc2Linger.mjs";
import * as B from "../../brain/lplc2Bend.mjs";
import * as S from "../../brain/lplc2Speeds.mjs";
import * as V from "../../brain/lplc2Weight.mjs";
import * as X from "../../brain/lplc2Release.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Speeds]", OUT = path.join(ENG, "brain", "lplc2SpeedsRun.json"), R = S.SPEEDS173, RVS = P.POP.rvs;
const IN = { speeds: "klapoetke2017FigED3.json", traces: "klapoetke2017FigED4g.json", whole: "klapoetke2017FigED4a.json", cells: "klapoetke2017FigED4.json", decay: "lplc2DecayRun.json", eye: "lplc2EyeRun.json", onset: "lplc2OnsetRun.json", looms: "ache2019Fig4b.json", bend: "lplc2BendRun.json", grid: "lplc2PopulationGfGridSigmoidRight.json", coupled: "lplc2PopulationGfSigmoidLc4.json",
    calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
/** The right population's counted cells as they stand: centred on the stimulus (Klapoetke's experiment) or at their own places (the looms); both compile one list in one order, whose ids are "ids". */
function cells(where) {
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    const cellOf = (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS);
    if (where === "ids") return placed.filter((c) => c.counted).map((c) => c.bodyId);
    return where === "centred" ? O.cellsOf151(placed, cellOf, P.POP.window, { centred: true }) : O.cellsOf151(placed, cellOf, P.POP.frame);
}
const flat = (c) => V.weighted161(c, V.flat161(c)); let kept = null;
const JOBS = {
    walk: ({ layer, name, long }) => S.course173(layer, long ? D.stimulus155(name) : O.stimulus151(name), cells("centred"), flat),
    speed: ({ layer, v }) => S.course173(layer, X.stimulus171(v), cells("centred"), flat),
    loom: ({ layer, rv }) => { const tl = P.loomTimeline(rv); return S.course173(layer, tl, cells("there"), flat, { W: P.POP.frame, frameOf: (k) => P.discFrame(tl.theta(k), P.POP.frame) }); },
    grating: ({ layer, hz }) => S.grating173(S.layer173(layer, P.POP.window), hz),
    keep: (all) => { kept = all; return true; },
    scan: ({ layer, stage, expo }) => S.scan173(kept.layers[layer], kept.fly, layer, stage, expo),
};
if (!isMainThread) parentPort.on("message", ({ i, job, args }) => { try { parentPort.postMessage({ i, value: JOBS[job](args) }); } catch (e) { parentPort.postMessage({ i, error: e.stack }); } });
/** Jobs over a few workers; `each` gives one job to every worker, `run` one job to whichever is free. */
function pool(size) {
    const workers = Array.from({ length: size }, () => new Worker(fileURLToPath(import.meta.url))), live = new Map(), idle = [...workers], waiting = []; let next = 0;
    const send = (w, t) => { live.set(t.i, t); w.postMessage({ i: t.i, job: t.job, args: t.args }); }, give = () => { while (idle.length && waiting.length) send(idle.pop(), waiting.shift()); };
    const made = (job, args, free) => { const t = { i: next++, job, args, free }; t.done = new Promise((yes, no) => { t.yes = yes; t.no = no; }); return t; };
    for (const w of workers) { w.on("message", ({ i, value, error }) => { const t = live.get(i); live.delete(i); if (t.free) idle.push(w); error ? t.no(new Error(error)) : t.yes(value); give(); }); w.on("error", (e) => { for (const t of live.values()) t.no(e); }); }
    return { run: (job, args) => { const t = made(job, args, true); waiting.push(t); give(); return t.done; }, each: (job, args) => Promise.all(workers.map((w) => { const t = made(job, args, false); send(w, t); return t.done; })), end: () => Promise.all(workers.map((w) => w.terminate())) };
}
async function write() {
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2SpeedsRun.json exists -- the round is run once`); process.exit(2); }
    const stop = (why) => { throw new Error(`STOPPED (Part 173's checks): ${why}; nothing written`); }, fly = D.fly155(read(IN.traces)), speeds = X.fly171(read(IN.speeds)), whole = L.whole167(read(IN.whole)), onset = read(IN.onset), coupled = read(IN.coupled), grid = read(IN.grid), K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 };
    const flyTimes = RVS.map((rv) => read(IN.looms).points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000), without = RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t), shifts = [0, fly.pixelS, -fly.pixelS], all = (xs) => Promise.all(xs), ALL = X.RELEASE171.speeds;
    const p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`);
    try {
        const ids = cells("ids"); if (new Set(ids).size !== ids.length || cells("centred").length !== ids.length || cells("there").length !== ids.length || ids.some((x) => x === undefined)) stop("the centred cells and the placed ones are not the same cells in the same order");
        const walked = Object.fromEntries(await all(R.layers.slice().reverse().map(async (layer) => {
            const [sp, looms, grow, growths, silent, gratings] = await all([all(ALL.map((v) => p.run("speed", { layer, v }))), all(RVS.map((rv) => p.run("loom", { layer, rv }))), p.run("walk", { layer, name: "grow", long: true }), all(O.STEPS151.map((name) => p.run("walk", { layer, name, long: true }))), all(O.SILENT151.map((name) => p.run("walk", { layer, name }))), all(R.hz.map((hz) => p.run("grating", { layer, hz })))]);
            return [layer, { speeds: Object.fromEntries(ALL.map((v, i) => [v, sp[i]])), looms, grow, growths, silent, gratings }];
        })));
        lap("every stimulus walked");
        await p.each("keep", { fly: { growths: fly.traces, curves: speeds.curves }, layers: Object.fromEntries(R.layers.map((k) => [k, { grow: walked[k].grow, growths: walked[k].growths, speeds: Object.fromEntries(R.curves.map((v) => [v, walked[k].speeds[v]])) }])) });
        const rows = (await all(["TIRE", "BEND", "PLAIN"].flatMap((stage) => R.layers.flatMap((layer) => R.expos.map((expo) => p.run("scan", { layer, stage, expo })))))).flat(), n = R.expos.length * R.taus.length;
        if (rows.length !== 2 * n * (1 + R.Ks.length + R.us.length) || !rows.every((r) => Number.isFinite(r.joint))) stop("a setting is missing or not a finite number");
        const agree = (old, what, atLeast) => { let shared = 0; for (const r of rows) { const o = old(r); if (!o) continue; shared++; if (o.miss !== r.growths) stop(`${r.arm}'s misses on the growths are not ${what}'s`); } if (shared < atLeast) stop(`only ${shared} settings are shared with ${what}`); return shared; }, index = (rs, key) => { const m = new Map(rs.map((r) => [key(r), r])); return (r) => m.get(key(r)); };
        const dec = index(read(IN.decay).rows.filter((r) => r.rise === 0), (r) => `${r.expo} ${r.tau}`), eyes = index(read(IN.eye).rows.filter((r) => r.arm === "eye"), (r) => `${r.expo} ${r.tau}`), bent = index(read(IN.bend).rows.filter((r) => r.refill === undefined || r.refill === null), (r) => `${r.arm.replace("SHARP ", "")} ${r.expo} ${r.tau} ${r.K ?? r.u}`);
        const shared = [agree((r) => (r.arm === "SHARP PLAIN" ? dec(r) : null), "Part 155", 216), agree((r) => (r.arm === "EYE PLAIN" ? eyes(r) : null), "Part 163", 135), agree((r) => (r.arm === "SHARP BEND" || r.arm === "SHARP TIRE" ? bent(r) : null), "Part 169", 216 * (R.Ks.length + R.us.length))];
        const timing = (looms, by) => { const times = O.times151(looms.map((c) => G.trace153(by(c), 1)), K); return { times, ...O.readTiming151(times, without, flyTimes) }; };
        if (!timing(walked.SHARP.looms, (c) => L.course167(c, 2, 0)).times.every((t, i) => t === without[i])) stop("at the exponent 2 the looms do not peak where Part 97's do");
        lap("the checks hold");
        const arms = Object.fromEntries(R.layers.flatMap((layer) => R.stages.map((stage) => {
            const k = S.arm173(layer, stage), w = walked[layer], best = S.best173(rows, k), row = best.joint, b = { tau: row.tau, rise: 0 }, as = { ...row, arm: stage === "TIRE" ? "TIRE" : "BEND", K: row.K ?? Infinity, refill: null }, totals = B.totals169(L.course167(w.grow, row.expo, 0)), by = (c) => X.outputs171(c, as, totals), g = by(w.grow), gs = w.growths.map(by);
            const at = (cs, shiftS) => B.mean169(B.percents169(g, cs, row.tau, { shiftS }), as.K), misses = shifts.map((s) => D.miss155(at(gs, s), fly.traces)), model = X.speeds171(Object.fromEntries(ALL.map((v) => [v, by(w.speeds[v])])), as), peaks = R.fast.map((v) => model.peaks[ALL.indexOf(v)]), curves = Object.fromEntries(R.curves.map((v) => [v, model.curves[v]]));
            if (misses[0].miss !== row.growths || Math.abs(S.missSpeeds173(curves, speeds.curves) - row.speeds) > 1e-9) stop(`${k}: the scan and the traces disagree at its best setting`);
            const tops = G.peaks153(g, 1, b).move, sil = Object.fromEntries(O.SILENT151.map((name, i) => [name, B.peaksIn169(G.peaks153(by(w.silent[i]), 1, b).move, tops, as.K)]));
            return [k, { row, alone: { growths: best.growths, speeds: best.speeds }, misses: misses.map((q) => q.miss), each: misses[0].each, traces: at(gs, 0), curves, peaks, fast: S.fast173(peaks, speeds), whole: shifts.map((s) => L.rms167(at([g], s)[0], whole.pct)), silent: sil, silence: O.readSilence151(sil, onset.without.silent, read(IN.cells)).word.replace("SILENCE ", ""), timing: timing(w.looms, by) }];
        })));
        const layers = Object.fromEntries(R.layers.map((k) => [k, { gratings: walked[k].gratings, drives: Object.fromEntries(ALL.map((v) => [v, S.drive173(walked[k].speeds[v], v)])) }]));
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 173", from: Object.values(IN).map((f) => `brain/${f}`), counted: ids.length, checked: `bit for bit: ${shared[0]} misses are Part 155's, ${shared[1]} Part 163's, ${shared[2]} Part 169's, and the looms Part 97's`, layers, arms, rows, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2SpeedsRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Speeds", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2SpeedsRun.json does not exist -- run --write and commit it first`); process.exit(2); } for (const line of S.report173(JSON.parse(fs.readFileSync(OUT, "utf8")), X.fly171(read(IN.speeds)))) console.log(line); }
    else console.log(`${SAY} Part 173: would walk ${R.layers.join(" and ")} over ${X.RELEASE171.speeds.length} speeds, the partial growths, gratings and looms, fit ${R.stages.join(", ")} at ${R.expos.length} exponents and ${R.taus.length} decays to both sets, and write brain/lplc2SpeedsRun.json. --write runs it (a few minutes), --read reads it.`);
}
