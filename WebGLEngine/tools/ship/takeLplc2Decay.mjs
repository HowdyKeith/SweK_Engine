// WebGLEngine/tools/ship/takeLplc2Decay.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 155 (registered first): the output's exponent and the calcium's decay of the model's LPLC2 cells,
// fitted together to the whole time courses of Klapoetke et al. 2017's four partial growths. No exports: the library is brain/lplc2Decay.mjs, its gate brain/lplc2Decay-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Decay.mjs           what it would do
//   node tools/ship/takeLplc2Decay.mjs --write   the checks, then the run, to brain/lplc2DecayRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Decay.mjs --read    the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Decay]";
const IN = { traces: "klapoetke2017FigED4g.json", cells: "klapoetke2017FigED4.json", looms: "ache2019Fig4b.json", before: "lplc2GrowthRun.json", onset: "lplc2OnsetRun.json", grid: "lplc2PopulationGfGridSigmoidRight.json",
    coupled: "lplc2PopulationGfSigmoidLc4.json", calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
const OUT = path.join(ENG, "brain", "lplc2DecayRun.json"), RVS = P.POP.rvs, d = D.DECAY155;

/** The right population's counted cells as they stand: centred on the stimulus (Klapoetke's experiment) or at their own places (the looms). */
function cells(where) {
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c]));
    const placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    const cellOf = (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS);
    return where === "centred" ? O.cellsOf151(placed, cellOf, P.POP.window, { centred: true }) : O.cellsOf151(placed, cellOf, P.POP.frame);
}
let kept = null;
const JOBS = {
    walk: ({ name, long }) => G.course153(long ? D.stimulus155(name) : O.stimulus151(name), cells("centred")),
    loom: ({ rv }) => { const tl = P.loomTimeline(rv); return G.course153(tl, cells("there"), { W: P.POP.frame, frameOf: (k) => P.discFrame(tl.theta(k), P.POP.frame) }); },
    keep: (courses) => { kept = courses; return true; },
    scan: ({ expo }) => D.scan155(kept.grow, kept.growths, kept.fly, expo),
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
const stop = (why) => { console.error(`${SAY} STOPPED (Part 155's checks): ${why}; nothing written`); process.exit(1); };

async function write() {
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2DecayRun.json exists -- the round is run once`); process.exit(2); }
    const fly = D.fly155(read(IN.traces)), before = read(IN.before), onset = read(IN.onset), coupled = read(IN.coupled), grid = read(IN.grid), K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 };
    const flyTimes = RVS.map((rv) => read(IN.looms).points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000), without = RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t);
    const p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`);
    try {
        const [grow, growths, silent, looms] = await Promise.all([p.run("walk", { name: "grow" }), Promise.all(O.STEPS151.map((name) => p.run("walk", { name, long: true }))),
            Promise.all(O.SILENT151.map((name) => p.run("walk", { name }))), Promise.all(RVS.map((rv) => p.run("loom", { rv })))]);
        lap("every stimulus walked");
        for (const expo of [2, 0.25]) for (const member of [0, 1, 2]) {
            const row = before.rows.find((r) => r.knob === "as it stands" && r.expo === expo && r.member === member), mine = G.endsAt153(grow, growths, expo, G.GROWTH153.band[member]);
            if (!mine.ends.every((x, i) => x === row.ends[i])) stop(`p ${expo}, calcium ${member}: the four ends are ${mine.ends.join(", ")}, not Part 154's ${row.ends.join(", ")}`);
        }
        lap("the checks hold: the four ends are Part 154's bit for bit at two exponents and three decays");
        await p.each("keep", { grow, growths, fly: fly.traces });
        const rows = (await Promise.all(d.expos.map((expo) => p.run("scan", { expo })))).flat();
        if (rows.length !== d.expos.length * d.taus.length * d.rises.length || !rows.every((r) => Number.isFinite(r.miss))) stop("a setting is missing or not a finite number");
        lap(`${rows.length} settings read`);
        const best = D.arms155(rows), heldOut = (row) => {
            const { expo, tau, rise } = row, at = { expo, tau, rise }, b = { tau, rise }, traces = D.traces155(grow, growths, at), m = D.miss155(traces, fly.traces);
            if (m.miss !== row.miss) stop("the scan and the traces disagree at a best setting");
            const moved = [fly.pixelS, -fly.pixelS].map((shiftS) => D.miss155(D.traces155(grow, growths, at, { shiftS }), fly.traces).miss);   // the fly's earlier is the model read later
            const e = G.endsAt153(grow, growths, expo, b), sil = G.silentAt153(silent, e.grow, expo, b), times = O.times151(looms.map((c) => G.trace153(c, expo)), K), t = O.readTiming151(times, without, flyTimes);
            return { ...at, misses: [m.miss, ...moved], each: m.each, traces, ends: e.ends, silent: sil, silence: O.readSilence151(sil, onset.without.silent, read(IN.cells)).word.replace("SILENCE ", ""),
                times, timingMiss: t.miss, timingWithout: t.without, timing: t.word, circlesPct: e.circles, circles: G.readCircles153(e.circles).word };
        };
        const two = heldOut(best.two), three = heldOut(best.three);
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 155", from: Object.values(IN).map((f) => `brain/${f}`), counted: grow.s.length, checked: "the four ends are Part 154's bit for bit at two exponents and three decays",
            two, three, rows, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2DecayRun.json -- commit it before reading it (--read)");
    } finally { await p.end(); }
}
function show() {
    if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2DecayRun.json does not exist -- run --write and commit it first`); process.exit(2); }
    for (const line of D.report155(JSON.parse(fs.readFileSync(OUT, "utf8")), D.fly155(read(IN.traces)))) console.log(line);
}
if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Decay", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) show();
    else console.log(`${SAY} Part 155: would check four ends against Part 154's run, then read ${d.expos.length} exponents x ${d.taus.length} decays x ${d.rises.length} rises against the fly's traces and write brain/lplc2DecayRun.json. --write runs it (about two minutes on 4 cores), --read reads it.`);
}
