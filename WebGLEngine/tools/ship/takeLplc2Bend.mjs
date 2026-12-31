// WebGLEngine/tools/ship/takeLplc2Bend.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 169 (registered first): a recording that bends, or a cell that tires, on the model's own LPLC2 cells.
// No exports: the library is brain/lplc2Bend.mjs, its gate brain/lplc2Bend-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Bend.mjs            what it would do
//   node tools/ship/takeLplc2Bend.mjs --write    the checks, then the run, to brain/lplc2BendRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Bend.mjs --read     the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as L from "../../brain/lplc2Linger.mjs";
import * as B from "../../brain/lplc2Bend.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Bend]", OUT = path.join(ENG, "brain", "lplc2BendRun.json"), R = B.BEND169, RVS = P.POP.rvs;
const IN = { whole: "klapoetke2017FigED4a.json", traces: "klapoetke2017FigED4g.json", cells: "klapoetke2017FigED4.json", looms: "ache2019Fig4b.json", decay: "lplc2DecayRun.json", onset: "lplc2OnsetRun.json", grid: "lplc2PopulationGfGridSigmoidRight.json",
    coupled: "lplc2PopulationGfSigmoidLc4.json", calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
/** The right population's counted cells as they stand: centred on the stimulus (Klapoetke's experiment) or at their own places (the looms); both compile one list in one order, whose ids are "ids". */
function cells(where) {
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    const cellOf = (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS);
    if (where === "ids") return placed.filter((c) => c.counted).map((c) => c.bodyId);
    return where === "centred" ? O.cellsOf151(placed, cellOf, P.POP.window, { centred: true }) : O.cellsOf151(placed, cellOf, P.POP.frame);
}
let kept = null;
const JOBS = {
    walk: ({ name, long }) => G.course153(long ? D.stimulus155(name) : O.stimulus151(name), cells("centred")),
    loom: ({ rv }) => { const tl = P.loomTimeline(rv); return G.course153(tl, cells("there"), { W: P.POP.frame, frameOf: (k) => P.discFrame(tl.theta(k), P.POP.frame) }); },
    keep: (all) => { kept = all; return true; },
    scan: ({ expo, arm }) => B.scan169(kept.grow, kept.growths, kept.fly, expo, arm),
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
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2BendRun.json exists -- the round is run once`); process.exit(2); }
    const stop = (why) => { throw new Error(`STOPPED (Part 169's checks): ${why}; nothing written`); }, fly = D.fly155(read(IN.traces)), whole = L.whole167(read(IN.whole)), onset = read(IN.onset), coupled = read(IN.coupled), grid = read(IN.grid), K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 };
    const flyTimes = RVS.map((rv) => read(IN.looms).points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000), without = RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t), shifts = [0, fly.pixelS, -fly.pixelS];   // the fly's earlier is the model read later
    const p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`);
    try {
        const ids = cells("ids"), n83 = cells("centred").length; if (new Set(ids).size !== ids.length || n83 !== ids.length || cells("there").length !== n83 || ids.some((x) => x === undefined)) stop("the centred cells and the placed ones are not the same cells in the same order");
        const [grow, growths, silent, looms] = await Promise.all([p.run("walk", { name: "grow", long: true }), Promise.all(O.STEPS151.map((name) => p.run("walk", { name, long: true }))), Promise.all(O.SILENT151.map((name) => p.run("walk", { name }))), Promise.all(RVS.map((rv) => p.run("loom", { rv })))]);
        lap("every stimulus walked");
        await p.each("keep", { grow, growths, fly: fly.traces });
        const rows = (await Promise.all(R.arms.slice().reverse().flatMap((arm) => R.expos.map((expo) => p.run("scan", { expo, arm }))))).flat(), was = read(IN.decay).rows.filter((r) => r.rise === 0), n = R.expos.length * R.taus.length;
        if (rows.length !== n * (R.Ks.length + R.us.length + (R.us.length - 1) * R.refills.length) || !rows.every((r) => Number.isFinite(r.miss))) stop("a setting is missing or not a finite number");
        for (const bare of [rows.filter((r) => r.K === Infinity), rows.filter((r) => r.u === 0)]) if (bare.length !== n || !bare.every((r) => was.find((q) => q.expo === r.expo && q.tau === r.tau).miss === r.miss)) stop("with neither stage the misses are not Part 155's");
        const outputs = (c, x) => L.course167(c, x.expo, 0), timing = (x, totals) => { const times = O.times151(looms.map((c) => G.trace153(x.arm === "BEND" ? outputs(c, x) : B.tire169(outputs(c, x), x.u, totals, x.refill), 1)), K), t = O.readTiming151(times, without, flyTimes); return { times, miss: t.miss, without: t.without, word: t.word }; };
        if (!timing({ arm: "TIRE", expo: 2, u: 0, refill: null }, B.totals169(outputs(grow, { expo: 2 }))).times.every((t, i) => t === without[i])) stop("with neither stage the looms do not peak where Part 97's do");
        lap("the checks hold");
        const best = B.best169(rows), arms = Object.fromEntries(R.arms.map((k) => {
            const x = best[k], b = { tau: x.tau, rise: 0 }, totals = B.totals169(outputs(grow, x)), by = (c) => (x.arm === "BEND" ? outputs(c, x) : B.tire169(outputs(c, x), x.u, totals, x.refill)), bend = x.arm === "BEND" ? x.K : Infinity, g = by(grow), gs = growths.map(by), at = (cs, shiftS) => B.mean169(B.percents169(g, cs, x.tau, { shiftS }), bend);
            const m = shifts.map((s) => D.miss155(at(gs, s), fly.traces)), wholes = shifts.map((s) => at([g], s)[0]), tops = G.peaks153(g, 1, b).move; if (m[0].miss !== x.miss) stop(`${k}: the scan and the traces disagree at its best setting`);
            const sil = Object.fromEntries(O.SILENT151.map((name, i) => [name, B.peaksIn169(G.peaks153(by(silent[i]), 1, b).move, tops, bend)])), circlesPct = gs.map((c) => B.peaksIn169(G.peaks153(c, 1, b).hold, tops, bend));
            return [k, { ...x, misses: m.map((q) => q.miss), each: m[0].each, traces: at(gs, 0), whole: wholes.map((t) => L.rms167(t, whole.pct)), wholeTrace: wholes[0], silent: sil, silence: O.readSilence151(sil, onset.without.silent, read(IN.cells)).word.replace("SILENCE ", ""), timing: timing(x, totals), circlesPct, circles: G.readCircles153(circlesPct).word }];
        }));
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 169", from: Object.values(IN).map((f) => `brain/${f}`), counted: grow.s.length, checked: "with neither stage 216 misses are Part 155's, twice, and the looms Part 97's, bit for bit; K null is no bend",
            without: best.without, arms, rows, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2BendRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Bend", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2BendRun.json does not exist -- run --write and commit it first`); process.exit(2); } for (const line of B.report169(JSON.parse(fs.readFileSync(OUT, "utf8")), L.whole167(read(IN.whole)))) console.log(line); }
    else console.log(`${SAY} Part 169: would read ${R.arms.join(", ")} at ${R.expos.length} exponents and ${R.taus.length} decays against the fly's partial growths, hold out the whole growth, the silent stimuli and the looms, and write brain/lplc2BendRun.json. --write runs it (a few minutes), --read reads it.`);
}
