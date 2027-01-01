// WebGLEngine/tools/ship/takeLplc2Output.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 165 (registered first): what an LPLC2 cell puts out at each size of a growing disc, read from Klapoetke et al. 2017's
// traces without a model of the cell, and the model's own output beside it. No exports: the library is brain/lplc2Output.mjs, its gate brain/lplc2Output-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Output.mjs            what it would do
//   node tools/ship/takeLplc2Output.mjs --write    the checks, then the run, to brain/lplc2OutputRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Output.mjs --read     the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as U from "../../brain/lplc2Output.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Output]";
const IN = { traces: "klapoetke2017FigED4g.json", decay: "lplc2DecayRun.json", calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" }, OUT = path.join(ENG, "brain", "lplc2OutputRun.json"), R = U.OUTPUT165;
/** The right population's counted cells as they stand, each centred on the stimulus. */
function cells() {
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    return O.cellsOf151(placed, (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS), P.POP.window, { centred: true });
}
const JOBS = { walk: ({ name, long }) => G.course153(long ? D.stimulus155(name) : O.stimulus151(name), cells()), arm: ({ arm, shiftS, traces }) => U.best165(arm, traces, U.readAt165(traces[0].length, shiftS)) };
if (!isMainThread) parentPort.on("message", ({ i, job, args }) => { try { parentPort.postMessage({ i, value: JOBS[job](args) }); } catch (e) { parentPort.postMessage({ i, error: e.stack }); } });
/** Jobs over a few workers, each to whichever is free. */
function pool(size) {
    const workers = Array.from({ length: size }, () => new Worker(fileURLToPath(import.meta.url))), live = new Map(), idle = [...workers], waiting = []; let next = 0;
    const give = () => { while (idle.length && waiting.length) { const w = idle.pop(), t = waiting.shift(); live.set(t.i, t); w.postMessage({ i: t.i, job: t.job, args: t.args }); } };
    for (const w of workers) { w.on("message", ({ i, value, error }) => { const t = live.get(i); live.delete(i); idle.push(w); error ? t.no(new Error(error)) : t.yes(value); give(); }); w.on("error", (e) => { for (const t of live.values()) t.no(e); }); }
    return { run: (job, args) => new Promise((yes, no) => { waiting.push({ i: next++, job, args, yes, no }); give(); }), end: () => Promise.all(workers.map((w) => w.terminate())) };
}
async function write() {
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2OutputRun.json exists -- the round is run once`); process.exit(2); }
    const stop = (why) => { throw new Error(`STOPPED (Part 165's checks): ${why}; nothing written`); }, fly = D.fly155(read(IN.traces)), traces = fly.traces.slice(0, 3), p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`), shifts = [0, fly.pixelS, -fly.pixelS];
    try {
        const [grow, growths, ...found] = await Promise.all([p.run("walk", { name: "grow" }), Promise.all(O.STEPS151.map((name) => p.run("walk", { name, long: true }))), ...R.arms.map((arm) => Promise.all(shifts.map((shiftS) => p.run("arm", { arm, shiftS, traces }))))]), arms = Object.fromEntries(R.arms.map((a, i) => [a, found[i]]));
        const now = D.DECAY155.now, was = read(IN.decay).rows.find((r) => r.expo === now.expo && r.tau === now.tau && r.rise === now.rise), mine = D.miss155(D.traces155(grow, growths, now), fly.traces).miss; if (mine !== was.miss) stop(`the model as it stands misses by ${mine}, Part 155's by ${was.miss}`);
        for (const [a, three] of Object.entries(arms)) three.forEach((s, i) => {
            if (s === null) return; if (![s.miss, s.whole, ...s.u.flat(), ...s.fit.flat()].every(Number.isFinite)) stop(`${a}: a reading is not a finite number`);
            const again = U.solve165(a, traces, U.readAt165(traces[0].length, shifts[i]), s.tau, s.lag); if (D.miss155(s.fit, traces).miss !== s.miss || again.miss !== s.miss || again.whole !== s.whole) stop(`${a}: run forward, its outputs do not give its miss back`);
            if ((a === "COMPRESSED" || a === "TIRING") && Math.abs(s.whole - 100) > 1e-6) stop(`${a}: its whole growth peaks at ${s.whole}`);
        });
        lap("the checks hold");
        const { sum, ...superposition } = U.sum165(traces);
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 165", from: Object.values(IN).map((f) => `brain/${f}`), checked: "the model as it stands misses as in Part 155, bit for bit; every arm run forward gives its miss back", superposition: { ...superposition, sum }, arms, model: R.expos.map((expo) => ({ expo, bins: U.model165(grow, expo) })), seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2OutputRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Output", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2OutputRun.json does not exist -- run --write and commit it first`); process.exit(2); } for (const line of U.report165(JSON.parse(fs.readFileSync(OUT, "utf8")))) console.log(line); }
    else console.log(`${SAY} Part 165: would fit ${R.arms.length} ways from output to trace (${R.arms.join(", ")}) to the fly's three partial growths at three timings, walk the model beside them, and write brain/lplc2OutputRun.json. --write runs it (a few minutes), --read reads it.`);
}
