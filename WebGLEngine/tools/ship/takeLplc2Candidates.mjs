// WebGLEngine/tools/ship/takeLplc2Candidates.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 185 (registered first): the two detectors Part 184 read out, under LPLC2 through every test.
// No exports: the library is brain/lplc2Candidates.mjs, its gate brain/lplc2Candidates-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Candidates.mjs            what it would do
//   node tools/ship/takeLplc2Candidates.mjs --write    the walks, the checks and the fits, to brain/lplc2CandidatesRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Candidates.mjs --read     the readings, from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as B from "../../brain/lplc2Bend.mjs";
import * as C from "../../brain/lplc2Candidates.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as E from "../../brain/lplc2Beside.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as L from "../../brain/lplc2Linger.mjs";
import * as N from "../../brain/lplc2Inputs.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";
import * as S from "../../brain/lplc2Speeds.mjs";
import * as X from "../../brain/lplc2Release.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Candidates]", OUT = path.join(ENG, "brain", "lplc2CandidatesRun.json"), R = S.SPEEDS173, Q = C.CANDIDATES185, RVS = P.POP.rvs, ALL = X.RELEASE171.speeds;
const IN = { t5: "arenz2017T5.json", slow: "lplc2SlowRun.json", beside: "lplc2BesideRun.json", speeds: "klapoetke2017FigED3.json", traces: "klapoetke2017FigED4g.json", whole: "klapoetke2017FigED4a.json", cells: "klapoetke2017FigED4.json", onset: "lplc2OnsetRun.json", looms: "ache2019Fig4b.json", grid: "lplc2PopulationGfGridSigmoidRight.json", coupled: "lplc2PopulationGfSigmoidLc4.json",
    calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
/** The right population's counted cells as they stand: centred on the stimulus (Klapoetke's experiment) or at their own places (the looms); both compile one list in one order, whose ids are "ids". */
function cells(where) {
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    const cellOf = (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS);
    if (where === "ids") return placed.filter((c) => c.counted).map((c) => c.bodyId);
    return where === "centred" ? O.cellsOf151(placed, cellOf, P.POP.window, { centred: true }) : O.cellsOf151(placed, cellOf, P.POP.frame);
}
const NAMES = [...Q.layers, Q.known], detectors = E.BESIDE183.detectors.filter((d) => NAMES.includes(d.name)), go = (stim, where, more = {}) => E.course183(stim, cells(where), { filters: E.filters183(N.t5of175(read(IN.t5)).filters), every: 1, detectors, ...more }); let kept = null;
const JOBS = {
    walk: ({ name, long }) => go(long ? D.stimulus155(name) : O.stimulus151(name), "centred"),
    speed: ({ v }) => go(X.stimulus171(v), "centred"),
    loom: ({ rv }) => { const tl = P.loomTimeline(rv); return go(tl, "there", { W: P.POP.frame, frameOf: (k) => P.discFrame(tl.theta(k), P.POP.frame) }); },
    parts: ({ v, course }) => ({ whole: E.parts183(course, v, 1), thin: E.parts183(E.thin183(course, E.BESIDE183.every[v]), v, E.BESIDE183.every[v]) }),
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
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2CandidatesRun.json exists -- the round is run once`); process.exit(2); }
    const stop = (why) => { throw new Error(`STOPPED (Part 185's checks): ${why}; nothing written`); }, fly = D.fly155(read(IN.traces)), speeds = X.fly171(read(IN.speeds)), whole = L.whole167(read(IN.whole)), onset = read(IN.onset), coupled = read(IN.coupled), grid = read(IN.grid), K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 };
    const flyTimes = RVS.map((rv) => read(IN.looms).points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000), without = RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t), shifts = [0, fly.pixelS, -fly.pixelS], all = (xs) => Promise.all(xs);
    const p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`);
    try {
        const ids = cells("ids"); if (detectors.length !== NAMES.length || new Set(ids).size !== ids.length || cells("centred").length !== ids.length || cells("there").length !== ids.length || ids.some((x) => x === undefined)) stop("the detectors, or the centred cells and the placed ones, are not the registered ones");
        const [looms, sp, grow, growths, silent] = await all([all(RVS.slice().reverse().map((rv) => p.run("loom", { rv }))).then((xs) => xs.reverse()), all(ALL.map((v) => p.run("speed", { v }))), p.run("walk", { name: "grow", long: true }), all(O.STEPS151.map((name) => p.run("walk", { name, long: true }))), all(O.SILENT151.map((name) => p.run("walk", { name })))]);
        lap("every stimulus walked");
        const walked = Object.fromEntries(NAMES.map((k) => [k, { speeds: Object.fromEntries(ALL.map((v, i) => [v, sp[i][k]])), looms: looms.map((q) => q[k]), grow: grow[k], growths: growths.map((q) => q[k]), silent: silent.map((q) => q[k]) }]));
        for (const k of NAMES) if (!G.peaks153(walked[k].grow, 1, { tau: 1, rise: 0 }).move.every((t) => t > 0)) stop(`${k}: a cell has no answer to the growing disc`);
        const beside = read(IN.beside).own, owns = await all(Q.layers.map((k) => all(ALL.map((v) => p.run("parts", { v, course: walked[k].speeds[v] }))).then((ps) => ({ whole: E.owns183(Object.fromEntries(ALL.map((v, i) => [v, ps[i].whole]))), thin: E.owns183(Object.fromEntries(ALL.map((v, i) => [v, ps[i].thin]))) })))), near = Q.layers.map((k, i) => E.same183(owns[i].whole, beside[k])); Q.layers.forEach((k, i) => { if (JSON.stringify(owns[i].thin) !== JSON.stringify(beside[k])) stop(`${k}'s walks, read on Part 184's frames, do not give Part 184's f and g`); });
        await p.each("keep", { fly: { growths: fly.traces, curves: speeds.curves }, layers: Object.fromEntries(NAMES.map((k) => [k, { grow: walked[k].grow, growths: walked[k].growths, speeds: Object.fromEntries(R.curves.map((v) => [v, walked[k].speeds[v]])) }])) });
        const scans = (await all(Q.stages.slice().reverse().flatMap((stage) => NAMES.flatMap((layer) => R.expos.map((expo) => p.run("scan", { layer, stage, expo })))))).flat(), known = (k) => k.startsWith(`${Q.known} `), rows = scans.filter((r) => !known(r.arm)), strip = (r) => { const { arm, ...q } = r; return JSON.stringify(q); };
        for (const stage of Q.stages) { const now = scans.filter((r) => r.arm === S.arm173(Q.known, stage)).map(strip), was = read(IN.slow).rows.filter((r) => r.arm === S.arm173(Q.knownAs, stage)).map(strip); if (!was.length || now.length !== was.length || now.some((x, i) => x !== was[i])) stop(`${Q.known} ${stage}'s fits are not Part 178's`); }
        if (rows.length !== Q.layers.length * R.expos.length * R.taus.length * (1 + R.Ks.length) || !rows.every((r) => Number.isFinite(r.joint))) stop("a setting is missing or not a finite number");
        lap("fitted, and the checks hold");
        const arms = Object.fromEntries(Q.layers.flatMap((layer) => Q.stages.map((stage) => {
            const k = S.arm173(layer, stage), w = walked[layer], best = S.best173(rows, k), row = best.joint, b = { tau: row.tau, rise: 0 }, as = { ...row, arm: "BEND", K: row.K ?? Infinity }, by = (c) => X.outputs171(c, as, null), g = by(w.grow), gs = w.growths.map(by);
            const at = (cs, shiftS) => B.mean169(B.percents169(g, cs, row.tau, { shiftS }), as.K), misses = shifts.map((s) => D.miss155(at(gs, s), fly.traces)), model = X.speeds171(Object.fromEntries(ALL.map((v) => [v, by(w.speeds[v])])), as), peaks = R.fast.map((v) => model.peaks[ALL.indexOf(v)]), curves = Object.fromEntries(R.curves.map((v) => [v, model.curves[v]]));
            if (misses[0].miss !== row.growths || Math.abs(S.missSpeeds173(curves, speeds.curves) - row.speeds) > 1e-9) stop(`${k}: the scan and the traces disagree at its best setting`);
            const tops = G.peaks153(g, 1, b).move, sil = Object.fromEntries(O.SILENT151.map((name, i) => [name, B.peaksIn169(G.peaks153(by(w.silent[i]), 1, b).move, tops, as.K)])), times = O.times151(w.looms.map((c) => G.trace153(by(c), 1)), K);
            return [k, { row, alone: { growths: best.growths, speeds: best.speeds }, misses: misses.map((q) => q.miss), each: misses[0].each, traces: at(gs, 0), curves, peaks, fast: S.fast173(peaks, speeds), whole: shifts.map((s) => L.rms167(at([g], s)[0], whole.pct)), silent: sil, silence: O.readSilence151(sil, onset.without.silent, read(IN.cells)).word.replace("SILENCE ", ""), timing: { times, ...O.readTiming151(times, without, flyTimes) } }];
        })));
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 185", from: Object.values(IN).map((f) => `brain/${f}`), counted: ids.length, checked: `${Q.known}'s fits are Part 178's bit for bit; ${Q.layers.map((k, i) => `${k}'s own curves are Part 184's bit for bit on its frames (read whole they move by up to ${near[i].f.toFixed(2)} points and ${(100 * near[i].g).toFixed(2)} %)`).join("; ")}`, arms, rows, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2CandidatesRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Candidates", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2CandidatesRun.json does not exist -- run --write and commit it first`); process.exit(2); } for (const line of C.report185(JSON.parse(fs.readFileSync(OUT, "utf8")), X.fly171(read(IN.speeds)))) console.log(line); }
    else console.log(`${SAY} Part 185: would walk ${Q.layers.join(" and ")} under LPLC2 through the partial growths, six speeds, five patterns and four looms, fit them ${Q.stages.join(" and ")} as Part 173 did, and write brain/lplc2CandidatesRun.json. --write runs it (some minutes), --read reads it.`);
}
