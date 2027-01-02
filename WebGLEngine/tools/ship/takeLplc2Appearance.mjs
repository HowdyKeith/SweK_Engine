// WebGLEngine/tools/ship/takeLplc2Appearance.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 189 (registered first): the published fits of LPLC2's detectors with the disc's appearance counted.
// No exports: the library is brain/lplc2Appearance.mjs, its gate brain/lplc2Appearance-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Appearance.mjs            what it would do
//   node tools/ship/takeLplc2Appearance.mjs --write    the walks, the checks and the fits, to brain/lplc2AppearanceRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Appearance.mjs --read     the readings, from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as A from "../../brain/lplc2Appearance.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";
import * as S from "../../brain/lplc2Speeds.mjs";
import * as V from "../../brain/lplc2Weight.mjs";
import * as X from "../../brain/lplc2Release.mjs";
import * as Y from "../../brain/lplc2Layout.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Appearance]", OUT = path.join(ENG, "brain", "lplc2AppearanceRun.json"), R = S.SPEEDS173, Q = A.APPEAR189, STIMS = [...R.curves, "grow", ...O.STEPS151];
const IN = { t5: "arenz2017T5.json", speeds: "klapoetke2017FigED3.json", traces: "klapoetke2017FigED4g.json", cells: "klapoetke2017FigED4.json", Speeds: "lplc2SpeedsRun.json", Inputs: "lplc2InputsRun.json", Slow: "lplc2SlowRun.json", Candidates: "lplc2CandidatesRun.json",
    calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
/** The right population's counted cells as they stand: centred on the stimulus (Klapoetke's experiment) or at their own places (the looms); both compile one list in one order, whose ids are "ids". */
function cells(where) {
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    const cellOf = (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS);
    if (where === "ids") return placed.filter((c) => c.counted).map((c) => c.bodyId);
    return where === "centred" ? O.cellsOf151(placed, cellOf, P.POP.window, { centred: true }) : O.cellsOf151(placed, cellOf, P.POP.frame);
}
let flats = null; const centred = () => (flats ??= cells("centred").map((c) => V.weighted161(c, V.flat161(c))));
const every = (stim) => (typeof stim === "number" ? Y.LAYOUT187.every[stim] : Y.LAYOUT187.every.growth);
const JOBS = {
    walk: ({ name, stim, whole }) => { const c = Y.walk187(typeof stim === "number" ? X.stimulus171(stim) : D.stimulus155(stim), { it: centred() }, { model: A.model189(name, read(IN.t5).filters), every: whole ? 1 : every(stim) }).it; return whole ? c : Y.filled187(c); },
    scan: ({ name, stage, expos, layer, fly, known }) => { const rows = expos.flatMap((expo) => A.scan189(layer, fly, name, stage, expo)); return { n: rows.length, finite: rows.every((x) => Number.isFinite(x.three)), gap: A.gap189(rows.map((x) => ({ ...x, stage })), known), bests: A.bests189(rows, fly) }; },
    again: ({ name, layer, fly, rows }) => rows.map((row) => A.again189(layer, fly, name, row)),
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
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2AppearanceRun.json exists -- the round is run once`); process.exit(2); }
    const stop = (why) => { throw new Error(`STOPPED (Part 189's checks): ${why}; nothing written`); }, fly = { growths: D.fly155(read(IN.traces)).traces, curves: X.fly171(read(IN.speeds)).curves, appears: read(IN.cells).staticPct }, all = (xs) => Promise.all(xs), runs = Object.fromEntries(["Speeds", "Inputs", "Slow", "Candidates"].map((k) => [k, read(IN[k])]));
    const p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`), ids = cells("ids"), wholes = [], gaps = []; let settings = 0;
    try {
        if (new Set(ids).size !== ids.length || cells("centred").length !== ids.length) stop("the centred cells are not the counted ones");
        const parts = [0, 1, 2].map((i) => R.expos.filter((_, j) => j % 3 === i)), perStage = { PLAIN: 1, BEND: R.Ks.length, TIRE: R.us.length };
        const fit = async (d, whole) => {
            const c = await all(STIMS.map((stim) => p.run("walk", { name: d.name, stim, whole }))), of = (s) => c[STIMS.indexOf(s)], layer = { grow: of("grow"), growths: O.STEPS151.map(of), speeds: Object.fromEntries(R.curves.map((v) => [v, of(v)])) };
            if (!G.peaks153(layer.grow, 1, { tau: 1, rise: 0 }).move.every((t) => t > 0)) stop(`${d.name}: a cell has no answer to the growing disc`);
            const got = await all(Q.stages.flatMap((stage) => parts.map((expos) => p.run("scan", { name: d.name, stage, expos, layer, fly, known: runs[d.run].rows.filter((x) => x.arm === S.arm173(d.as, stage) && expos.includes(x.expo)).map((x) => ({ ...x, stage })) }).then((x) => ({ stage, ...x })))));
            if (!got.every((x) => x.finite && x.n === 3 * R.taus.length * perStage[x.stage])) stop(`${d.name}: a setting is missing or not a finite number`); return { d, layer, got, worst: Math.max(...got.map((x) => x.gap.worst)), n: got.reduce((t, x) => t + x.gap.n, 0) };
        };
        const done = await all(Q.detectors.map(async (d) => {
            let x = await fit(d, false); if (x.worst > Q.near) { wholes.push(d.name); x = await fit(d, true); if (x.worst > Q.whole) stop(`${d.name}: read whole it is ${x.worst.toFixed(3)} off its published joint miss`); } gaps.push(`${d.name} ${x.worst.toFixed(3)} over ${x.n}`); settings += x.got.reduce((t, q) => t + q.n, 0);
            const rows = Q.stages.map((s) => runs[d.run].arms[S.arm173(d.as, s)]?.row).filter(Boolean), again = await p.run("again", { name: d.name, layer: x.layer, fly, rows }); lap("a detector done");
            return { d, published: again.map((q) => [S.arm173(d.name, q.stage), q]), refit: Q.stages.map((s) => [S.arm173(d.name, s), A.merge189(x.got.filter((q) => q.stage === s).map((q) => q.bests))]) };
        }));
        if (!done.every((x) => x.published.every(([, q]) => Math.abs(q.now.joint - q.published.joint) <= Q.near))) stop("a published fit read again is not its joint miss");
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 189", from: Object.values(IN).map((f) => `brain/${f}`), counted: ids.length, settings, fly: fly.appears, checked: `the joint miss is within its published one by: ${gaps.join("; ")}; ${wholes.length ? `walked again whole: ${wholes.join(", ")}` : "none had to be walked whole"}`, whole: wholes, published: Object.fromEntries(done.flatMap((x) => x.published)), refit: Object.fromEntries(done.flatMap((x) => x.refit)), seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2AppearanceRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Appearance", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2AppearanceRun.json does not exist -- run --write and commit it first`); process.exit(2); } for (const line of A.report189(JSON.parse(fs.readFileSync(OUT, "utf8")))) console.log(line); }
    else console.log(`${SAY} Part 189: would walk ${Q.detectors.length} detectors under LPLC2's cells, read their ${Object.keys(Q.stages).length} stages' published fits again with the disc's appearance in view, fit all of them to the growths, the speeds and the appearance, and write brain/lplc2AppearanceRun.json. --write runs it, --read reads it.`);
}
