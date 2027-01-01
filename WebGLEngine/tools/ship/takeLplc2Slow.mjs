// WebGLEngine/tools/ship/takeLplc2Slow.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 177 (registered first): Tm9's slow filter, alone on T5's own edge curve and then under LPLC2.
// No exports: the library is brain/lplc2Slow.mjs, its gate brain/lplc2Slow-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Slow.mjs            what it would do
//   node tools/ship/takeLplc2Slow.mjs --write    the checks, then the run, to brain/lplc2SlowRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Slow.mjs --read     the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as L from "../../brain/lplc2Linger.mjs";
import * as B from "../../brain/lplc2Bend.mjs";
import * as N from "../../brain/lplc2Inputs.mjs";
import * as Z from "../../brain/lplc2Slow.mjs";
import * as S from "../../brain/lplc2Speeds.mjs";
import * as V from "../../brain/lplc2Weight.mjs";
import * as X from "../../brain/lplc2Release.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Slow]", OUT = path.join(ENG, "brain", "lplc2SlowRun.json"), R = S.SPEEDS173, RVS = P.POP.rvs;
const IN = { t5: "arenz2017T5.json", before: "lplc2SpeedsRun.json", inputs: "lplc2InputsRun.json", speeds: "klapoetke2017FigED3.json", traces: "klapoetke2017FigED4g.json", whole: "klapoetke2017FigED4a.json", cells: "klapoetke2017FigED4.json", onset: "lplc2OnsetRun.json", looms: "ache2019Fig4b.json", bend: "lplc2BendRun.json", grid: "lplc2PopulationGfGridSigmoidRight.json", coupled: "lplc2PopulationGfSigmoidLc4.json",
    calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
/** The right population's counted cells as they stand: centred on the stimulus (Klapoetke's experiment) or at their own places (the looms); both compile one list in one order, whose ids are "ids". */
function cells(where) {
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    const cellOf = (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS);
    if (where === "ids") return placed.filter((c) => c.counted).map((c) => c.bodyId);
    return where === "centred" ? O.cellsOf151(placed, cellOf, P.POP.window, { centred: true }) : O.cellsOf151(placed, cellOf, P.POP.frame);
}
const Q = Z.SLOW177, HZ = N.INPUTS175.hz, flat = (c) => V.weighted161(c, V.flat161(c)), ALL4 = Object.keys(Q.layers), T5 = N.t5of175(read(IN.t5)), states = Z.filters177(T5.filters); let kept = null;
const model = (det, state, w, c) => N.layer175(det, { w, h: 1, filters: states[state], c });
const JOBS = {
    walk: ({ name, long, cs }) => Z.course177(long ? D.stimulus155(name) : O.stimulus151(name), cells("centred"), { states, cs }),
    speed: ({ v, cs }) => Z.course177(X.stimulus171(v), cells("centred"), { states, cs }),
    loom: ({ rv, cs }) => { const tl = P.loomTimeline(rv); return Z.course177(tl, cells("there"), { W: P.POP.frame, states, cs, frameOf: (k) => P.discFrame(tl.theta(k), P.POP.frame) }); },
    sharp: ({ name, v }) => S.course173("SHARP", name ? D.stimulus155(name) : X.stimulus171(v), cells("centred"), flat),
    edges: ({ det, state, c }) => T5.speeds.map((v) => N.edge175(model(det, state, 151, c), v, { w: 151, h: 1 })),
    grating: ({ det, state, hz, c }) => N.grating175(model(det, state, 168, c), hz, { w: 168, h: 1 }),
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
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2SlowRun.json exists -- the round is run once`); process.exit(2); }
    const stop = (why) => { throw new Error(`STOPPED (Part 177's checks): ${why}; nothing written`); }, fly = D.fly155(read(IN.traces)), speeds = X.fly171(read(IN.speeds)), whole = L.whole167(read(IN.whole)), onset = read(IN.onset), coupled = read(IN.coupled), grid = read(IN.grid), K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 };
    const flyTimes = RVS.map((rv) => read(IN.looms).points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000), without = RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t), shifts = [0, fly.pixelS, -fly.pixelS], all = (xs) => Promise.all(xs), ALL = X.RELEASE171.speeds;
    const p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`);
    try {
        const ids = cells("ids"); if (new Set(ids).size !== ids.length || cells("centred").length !== ids.length || cells("there").length !== ids.length || ids.some((x) => x === undefined)) stop("the centred cells and the placed ones are not the same cells in the same order");
        const three = await all(Q.states.map((state) => all(Q.cs.map((c) => p.run("edges", { det: "THREE", state, c }))))), chosen = three.map((byC) => N.choose175(byC, T5.control, { ...N.INPUTS175, cs: Q.cs })), cs = Object.fromEntries(Q.states.map((state, i) => [state, chosen[i].c]));
        const alone = Object.fromEntries(await all(ALL4.map(async (k) => { const [det, state] = Q.layers[k], c = cs[state], [edges, gratings] = await all([p.run("edges", { det, state, c }), all(HZ.map((hz) => p.run("grating", { det, state, hz, c })))]); return [k, { edges, gratings }]; })));
        const was = read(IN.inputs).beside; if (JSON.stringify(alone["TM9 RAW"]) !== JSON.stringify({ edges: was["TM9 raw"].edges, gratings: was["TM9 raw"].gratings }) || JSON.stringify(three[Q.states.indexOf("RAW")][Q.cs.indexOf(0.01)]) !== JSON.stringify(was["THREE raw"].edges)) stop("TM9 RAW alone or THREE RAW at 0.01 is not Part 176's");
        lap("the detectors read alone");
        const [sGrow, sGrowths, sSpeeds, looms, sp, grow, growths, silent] = await all([p.run("sharp", { name: "grow" }), all(O.STEPS151.map((name) => p.run("sharp", { name }))), all(R.curves.map((v) => p.run("sharp", { v }))), all(RVS.slice().reverse().map((rv) => p.run("loom", { rv, cs }))).then((xs) => xs.reverse()), all(ALL.map((v) => p.run("speed", { v, cs }))), p.run("walk", { name: "grow", long: true, cs }), all(O.STEPS151.map((name) => p.run("walk", { name, long: true, cs }))), all(O.SILENT151.map((name) => p.run("walk", { name, cs })))]);
        const walked = Object.fromEntries(ALL4.map((k) => [k, { speeds: Object.fromEntries(ALL.map((v, i) => [v, sp[i][k]])), looms: looms.map((q) => q[k]), grow: grow[k], growths: growths.map((q) => q[k]), silent: silent.map((q) => q[k]) }]));
        lap("every stimulus walked");
        for (const k of ALL4) if (!G.peaks153(walked[k].grow, 1, { tau: 1, rise: 0 }).move.every((t) => t > 0)) stop(`${k}: a cell has no answer to the growing disc`);
        const fits = (w) => ({ grow: w.grow, growths: w.growths, speeds: Object.fromEntries(R.curves.map((v) => [v, w.speeds[v]])) });
        await p.each("keep", { fly: { growths: fly.traces, curves: speeds.curves }, layers: { SHARP: { grow: sGrow, growths: sGrowths, speeds: Object.fromEntries(R.curves.map((v, i) => [v, sSpeeds[i]])) }, ...Object.fromEntries(ALL4.map((k) => [k, fits(walked[k])])) } });
        const [again, scans] = await all([all(R.expos.map((expo) => p.run("scan", { layer: "SHARP", stage: "PLAIN", expo }))), all(["TIRE", "BEND", "PLAIN"].flatMap((stage) => ALL4.flatMap((layer) => R.expos.map((expo) => p.run("scan", { layer, stage, expo })))))]), rows = scans.flat(), n = R.expos.length * R.taus.length;
        if (rows.length !== ALL4.length * n * (1 + R.Ks.length + R.us.length) || !rows.every((r) => Number.isFinite(r.joint))) stop("a setting is missing or not a finite number");
        const old = read(IN.before).rows.filter((r) => r.arm === "SHARP PLAIN"); if (old.length !== n || JSON.stringify(old) !== JSON.stringify(again.flat())) stop("SHARP PLAIN's rows are not Part 174's");
        const timing = (looms, by) => { const times = O.times151(looms.map((c) => G.trace153(by(c), 1)), K); return { times, ...O.readTiming151(times, without, flyTimes) }; };
        lap("the checks hold");
        const arms = Object.fromEntries(ALL4.flatMap((layer) => R.stages.map((stage) => {
            const k = S.arm173(layer, stage), w = walked[layer], best = S.best173(rows, k), row = best.joint, b = { tau: row.tau, rise: 0 }, as = { ...row, arm: stage === "TIRE" ? "TIRE" : "BEND", K: row.K ?? Infinity, refill: null }, totals = B.totals169(L.course167(w.grow, row.expo, 0)), by = (c) => X.outputs171(c, as, totals), g = by(w.grow), gs = w.growths.map(by);
            const at = (cs, shiftS) => B.mean169(B.percents169(g, cs, row.tau, { shiftS }), as.K), misses = shifts.map((s) => D.miss155(at(gs, s), fly.traces)), model = X.speeds171(Object.fromEntries(ALL.map((v) => [v, by(w.speeds[v])])), as), peaks = R.fast.map((v) => model.peaks[ALL.indexOf(v)]), curves = Object.fromEntries(R.curves.map((v) => [v, model.curves[v]]));
            if (misses[0].miss !== row.growths || Math.abs(S.missSpeeds173(curves, speeds.curves) - row.speeds) > 1e-9) stop(`${k}: the scan and the traces disagree at its best setting`);
            const tops = G.peaks153(g, 1, b).move, sil = Object.fromEntries(O.SILENT151.map((name, i) => [name, B.peaksIn169(G.peaks153(by(w.silent[i]), 1, b).move, tops, as.K)]));
            return [k, { row, alone: { growths: best.growths, speeds: best.speeds }, misses: misses.map((q) => q.miss), each: misses[0].each, traces: at(gs, 0), curves, peaks, fast: S.fast173(peaks, speeds), whole: shifts.map((s) => L.rms167(at([g], s)[0], whole.pct)), silent: sil, silence: O.readSilence151(sil, onset.without.silent, read(IN.cells)).word.replace("SILENCE ", ""), timing: timing(w.looms, by) }];
        })));
        for (const k of ALL4) alone[k].drives = Object.fromEntries(ALL.map((v) => [v, S.drive173(walked[k].speeds[v], v)]));
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 177", from: Object.values(IN).map((f) => `brain/${f}`), counted: ids.length, checked: `bit for bit: TM9 RAW and THREE RAW alone are Part 176's, SHARP PLAIN's ${old.length} settings Part 174's`, cs, cMisses: Object.fromEntries(Q.states.map((state, i) => [state, chosen[i].misses])), alone, arms, rows, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2SlowRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Slow", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2SlowRun.json does not exist -- run --write and commit it first`); process.exit(2); } for (const line of Z.report177(JSON.parse(fs.readFileSync(OUT, "utf8")), T5, X.fly171(read(IN.speeds)))) console.log(line); }
    else console.log(`${SAY} Part 177: would read ${ALL4.join(", ")} alone on T5's edges and gratings, walk them under LPLC2, fit them as Part 173 did, and write brain/lplc2SlowRun.json. --write runs it (some minutes), --read reads it.`);
}
