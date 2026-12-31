// WebGLEngine/tools/ship/takeLplc2Release.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 171 (registered first): what an LPLC2 axon releases, and its calcium at six speeds of growth.
// No exports: the library is brain/lplc2Release.mjs, its gate brain/lplc2Release-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Release.mjs            what it would do
//   node tools/ship/takeLplc2Release.mjs --write    the checks, then the run, to brain/lplc2ReleaseRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Release.mjs --read     the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as L from "../../brain/lplc2Linger.mjs";
import * as B from "../../brain/lplc2Bend.mjs";
import * as X from "../../brain/lplc2Release.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Release]", OUT = path.join(ENG, "brain", "lplc2ReleaseRun.json"), R = X.RELEASE171, RVS = P.POP.rvs;
const IN = { speeds: "klapoetke2017FigED3.json", looms: "ache2019Fig4b.json", bend: "lplc2BendRun.json", grid: "lplc2PopulationGfGridSigmoidRight.json", coupled: "lplc2PopulationGfSigmoidLc4.json",
    calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
/** The right population's counted cells as they stand: centred on the stimulus (Klapoetke's experiment) or at their own places (the looms); both compile one list in one order, whose ids are "ids". */
function cells(where) {
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    const cellOf = (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS);
    if (where === "ids") return placed.filter((c) => c.counted).map((c) => c.bodyId);
    return where === "centred" ? O.cellsOf151(placed, cellOf, P.POP.window, { centred: true }) : O.cellsOf151(placed, cellOf, P.POP.frame);
}
const JOBS = {
    walk: ({ name }) => G.course153(D.stimulus155(name), cells("centred")),
    speed: ({ v }) => G.course153(X.stimulus171(v), cells("centred")),
    loom: ({ rv }) => { const tl = P.loomTimeline(rv); return G.course153(tl, cells("there"), { W: P.POP.frame, frameOf: (k) => P.discFrame(tl.theta(k), P.POP.frame) }); },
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
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2ReleaseRun.json exists -- the round is run once`); process.exit(2); }
    const stop = (why) => { throw new Error(`STOPPED (Part 171's checks): ${why}; nothing written`); }, fly = X.fly171(read(IN.speeds)), was = read(IN.bend), coupled = read(IN.coupled), grid = read(IN.grid), K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 };
    const flyTimes = RVS.map((rv) => read(IN.looms).points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000), without = RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t);
    const p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`);
    try {
        const ids = cells("ids"); if (new Set(ids).size !== ids.length || cells("centred").length !== ids.length || cells("there").length !== ids.length || ids.some((x) => x === undefined)) stop("the centred cells and the placed ones are not the same cells in the same order");
        const runs = R.speeds.map((v) => p.run("speed", { v })), [grow, looms, courses] = [await p.run("walk", { name: "grow" }), await Promise.all(RVS.map((rv) => p.run("loom", { rv }))), await Promise.all(runs)];
        lap("every stimulus walked");
        const fast = courses[R.speeds.indexOf(R.fast)]; if (fast.hold[1] !== grow.hold[1] || !grow.s.every((s, i) => { for (let k = 0; k <= grow.last; k++) if (s[k] !== fast.s[i][k] || grow.has[k] !== fast.has[k]) return false; return true; })) stop("the 10 degrees/s course is not Part 155's growing disc's");
        const arms = Object.fromEntries(R.arms.map((k) => {
            const row = B.revive169(was.arms[k]), totals = B.totals169(L.course167(grow, row.expo, 0)), by = (c) => X.outputs171(c, row, totals), g = by(grow), heard = looms.map(by), bend = k === "BEND" ? row.K : Infinity;
            const old = B.mean169(B.percents169(g, [g], row.tau), bend)[0]; if (!old.every((x, i) => x === row.wholeTrace[i])) stop(`${k}: the growing disc's trace is not Part 169's`);
            const timing = (n) => { const times = O.times151(heard.map((c) => X.release171(c, n)), K); return { n, times, ...O.readTiming151(times, without, flyTimes) }; };
            if (!timing(1).times.every((t, i) => t === row.timing.times[i])) stop(`${k}: at a power of 1 the looms are not Part 169's`);
            const model = X.speeds171(Object.fromEntries(R.speeds.map((v, i) => [v, by(courses[i])])), row), miss = X.misses171(model, fly); if (![...Object.values(model.curves).flat(), ...model.peaks, miss.slower, miss.peaks].every(Number.isFinite)) stop(`${k}: a reading is not finite`);
            return [k, { arm: k, expo: row.expo, tau: row.tau, K: k === "BEND" ? row.K : undefined, u: row.u, refill: row.refill, timing: [R.power, ...R.edges, R.named].map(timing), ...model, miss }];
        }));
        lap("the checks hold");
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 171", from: Object.values(IN).map((f) => `brain/${f}`), counted: grow.s.length, checked: "at a power of 1 the looms are Part 169's, the 10 degrees/s course Part 155's growing disc's and its trace Part 169's, bit for bit", arms, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2ReleaseRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Release", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2ReleaseRun.json does not exist -- run --write and commit it first`); process.exit(2); } for (const line of X.report171(JSON.parse(fs.readFileSync(OUT, "utf8")), X.fly171(read(IN.speeds)))) console.log(line); }
    else console.log(`${SAY} Part 171: would hand the Giant Fiber Part 169's two best outputs to the powers ${[R.power, ...R.edges, R.named].join(", ")}, run both at ${R.speeds.join(", ")} degrees/s of edge speed, and write brain/lplc2ReleaseRun.json. --write runs it (a minute or two), --read reads it.`);
}
