// WebGLEngine/tools/ship/takeLplc2Linger.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 167 (registered first): Part 165's four arms against the whole growth's own trace, and an output that lingers on the
// model's LPLC2 cells. No exports: the library is brain/lplc2Linger.mjs, its gate brain/lplc2Linger-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Linger.mjs            what it would do
//   node tools/ship/takeLplc2Linger.mjs --write    the checks, then the run, to brain/lplc2LingerRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Linger.mjs --read     the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as L from "../../brain/lplc2Linger.mjs";
import * as U from "../../brain/lplc2Output.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Linger]", OUT = path.join(ENG, "brain", "lplc2LingerRun.json"), R = L.LINGER167, RVS = P.POP.rvs;
const IN = { whole: "klapoetke2017FigED4a.json", traces: "klapoetke2017FigED4g.json", cells: "klapoetke2017FigED4.json", looms: "ache2019Fig4b.json", decay: "lplc2DecayRun.json", arms: "lplc2OutputRun.json", onset: "lplc2OnsetRun.json", grid: "lplc2PopulationGfGridSigmoidRight.json",
    coupled: "lplc2PopulationGfSigmoidLc4.json", calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
/** The right population's counted cells as they stand: centred on the stimulus (Klapoetke's experiment) or at their own places (the looms). */
function cells(where) {
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    const cellOf = (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS);
    return where === "centred" ? O.cellsOf151(placed, cellOf, P.POP.window, { centred: true }) : O.cellsOf151(placed, cellOf, P.POP.frame);
}
const JOBS = {
    walk: ({ name, long }) => G.course153(long ? D.stimulus155(name) : O.stimulus151(name), cells("centred")),
    loom: ({ rv }) => { const tl = P.loomTimeline(rv); return G.course153(tl, cells("there"), { W: P.POP.frame, frameOf: (k) => P.discFrame(tl.theta(k), P.POP.frame) }); },
    scan: ({ grow, growths, fly, expo }) => L.scan167(grow, growths, fly, expo),
};
if (!isMainThread) parentPort.on("message", ({ i, job, args }) => { try { parentPort.postMessage({ i, value: JOBS[job](args) }); } catch (e) { parentPort.postMessage({ i, error: e.stack }); } });
/** Jobs over a few workers, each to whichever is free. */
function pool(size) {
    const workers = Array.from({ length: size }, () => new Worker(fileURLToPath(import.meta.url))), live = new Map(), idle = [...workers], waiting = []; let next = 0;
    const give = () => { while (idle.length && waiting.length) { const w = idle.pop(), t = waiting.shift(); live.set(t.i, t); w.postMessage({ i: t.i, job: t.job, args: t.args }); } };
    for (const w of workers) { w.on("message", ({ i, value, error }) => { const t = live.get(i); live.delete(i); idle.push(w); error ? t.no(new Error(error)) : t.yes(value); give(); }); w.on("error", (e) => { for (const t of live.values()) t.no(e); }); }
    return { run: (job, args) => new Promise((yes, no) => { waiting.push({ i: next++, job, args, yes, no }); give(); }), end: () => Promise.all(workers.map((w) => w.terminate())) };
}
async function write() {
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2LingerRun.json exists -- the round is run once`); process.exit(2); }
    const stop = (why) => { throw new Error(`STOPPED (Part 167's checks): ${why}; nothing written`); }, fly = D.fly155(read(IN.traces)), whole = L.whole167(read(IN.whole)), onset = read(IN.onset), coupled = read(IN.coupled), grid = read(IN.grid), K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 };
    const flyTimes = RVS.map((rv) => read(IN.looms).points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000), without = RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t), shifts = [0, fly.pixelS, -fly.pixelS], n = whole.pct.length;   // the fly's earlier is the model read later
    const p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`);
    try {
        const held = read(IN.arms).arms, arms = {}, traces = {};
        for (const [k, three] of Object.entries(held)) {
            arms[k] = three.map((s, i) => { const again = U.solve165(k, fly.traces.slice(0, 3), U.readAt165(n, shifts[i]), s.tau, s.lag); if (again.miss !== s.miss || again.whole !== s.whole) stop(`${k} does not give Part 165's miss and whole back`); return L.rms167(L.foretell167(s, U.readAt165(n, shifts[i])), whole.pct); });
            traces[k] = L.foretell167(three[0], U.readAt165(n)); if (![...arms[k], ...traces[k]].every(Number.isFinite)) stop(`${k}: a reading is not a finite number`);
        }
        const [grow, long, growths, silent, looms] = await Promise.all([p.run("walk", { name: "grow" }), p.run("walk", { name: "grow", long: true }), Promise.all(O.STEPS151.map((name) => p.run("walk", { name, long: true }))), Promise.all(O.SILENT151.map((name) => p.run("walk", { name }))), Promise.all(RVS.map((rv) => p.run("loom", { rv })))]);
        lap("every stimulus walked");
        const rows = (await Promise.all(R.expos.map((expo) => p.run("scan", { grow: long, growths, fly: fly.traces, expo })))).flat(), was = read(IN.decay).rows.filter((r) => r.rise === 0);
        if (rows.length !== R.expos.length * R.lags.length * R.taus.length || !rows.every((r) => Number.isFinite(r.miss))) stop("a setting is missing or not a finite number");
        const bare = rows.filter((r) => r.lag === 0); if (bare.length !== was.length || !bare.every((r) => was.find((q) => q.expo === r.expo && q.tau === r.tau).miss === r.miss)) stop("with no lag the misses are not Part 155's");
        const timing = (expo, lag) => { const times = O.times151(looms.map((c) => G.trace153(L.course167(c, expo, lag), 1)), K), t = O.readTiming151(times, without, flyTimes); return { times, miss: t.miss, without: t.without, word: t.word }; };
        if (!timing(2, 0).times.every((t, i) => t === without[i])) stop("with no lag the looms do not peak where Part 97's do");
        lap("the checks hold");
        const best = L.arms167(rows), heldOut = ({ best: { expo, lag, tau }, without: bareRow }) => {
            const b = { tau, rise: 0 }, by = (c) => L.course167(c, expo, lag), g = by(long), gs = growths.map(by), at = (shiftS) => D.traces155(g, gs, { expo: 1, ...b }, { shiftS }), m = shifts.map((s) => D.miss155(at(s), fly.traces)), wholes = shifts.map((s) => L.model167(g, tau, s));
            const e = G.endsAt153(g, gs, 1, b), sil = G.silentAt153(silent.map(by), e.grow, 1, b);
            return { expo, lag, tau, misses: m.map((x) => x.miss), each: m[0].each, traces: at(0), without: bareRow, whole: wholes.map((t) => L.rms167(t, whole.pct)), wholeTrace: wholes[0], silent: sil, silence: O.readSilence151(sil, onset.without.silent, read(IN.cells)).word.replace("SILENCE ", ""),
                fed: timing(expo, lag), notFed: timing(expo, 0), circlesPct: e.circles, circles: G.readCircles153(e.circles).word };
        };
        const one = heldOut(best.one), two = heldOut(best.two); if (one.misses[0] !== best.one.best.miss || two.misses[0] !== best.two.best.miss) stop("the scan and the traces disagree at a best setting");
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 167", from: Object.values(IN).map((f) => `brain/${f}`), counted: grow.s.length, checked: "with no lag 324 misses are Part 155's and the looms Part 97's, bit for bit; the arms give Part 165's misses back",
            arms, traces, one, two, rows, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2LingerRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Linger", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2LingerRun.json does not exist -- run --write and commit it first`); process.exit(2); } for (const line of L.report167(JSON.parse(fs.readFileSync(OUT, "utf8")), L.whole167(read(IN.whole)))) console.log(line); }
    else console.log(`${SAY} Part 167: would run Part 165's ${U.OUTPUT165.arms.length} arms on the whole growth, read ${R.expos.length} exponents x ${R.lags.length} lags x ${R.taus.length} decays against the fly's partial growths, and write brain/lplc2LingerRun.json. --write runs it (a few minutes), --read reads it.`);
}
