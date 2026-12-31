// WebGLEngine/tools/ship/takeLplc2Beside.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 183 (registered first): twenty-six detectors read beside LPLC2's own size and speed curves.
// No exports: the library is brain/lplc2Beside.mjs, its gate brain/lplc2Beside-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Beside.mjs            what it would do
//   node tools/ship/takeLplc2Beside.mjs --write    the walks and the checks, to brain/lplc2BesideRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Beside.mjs --read     the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as E from "../../brain/lplc2Beside.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as N from "../../brain/lplc2Inputs.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";
import * as S from "../../brain/lplc2Speeds.mjs";
import * as V from "../../brain/lplc2Weight.mjs";
import * as X from "../../brain/lplc2Release.mjs";
import * as Y from "../../brain/lplc2Both.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Beside]", OUT = path.join(ENG, "brain", "lplc2BesideRun.json"), R = E.BESIDE183, SPEEDS = Y.BOTH181.speeds;
const IN = { t5: "arenz2017T5.json", both: "lplc2BothRun.json", eye: "lplc2SpeedsRun.json", calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
/** The right population's counted cells as they stand: centred on the stimulus (Klapoetke's experiment). */
function cells() {
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    const cellOf = (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS);
    return O.cellsOf151(placed, cellOf, P.POP.window, { centred: true });
}
const JOBS = {
    eye: ({ v }) => { const c = S.course173("EYE", X.stimulus171(v), cells(), (q) => V.weighted161(q, V.flat161(q))); return { parts: E.parts183(c, v, 1), drive: S.drive173(c, v) }; },
    thin: ({ v }) => Object.fromEntries(Object.entries(E.course183(X.stimulus171(v), cells(), { filters: E.filters183(N.t5of175(read(IN.t5)).filters), every: R.every[v] })).map(([k, c]) => [k, E.parts183(c, v, R.every[v])])),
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
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2BesideRun.json exists -- the round is run once`); process.exit(2); }
    const stop = (why) => { throw new Error(`STOPPED (Part 183's checks): ${why}; nothing written`); }, all = (xs) => Promise.all(xs), p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`);
    try {
        const jobs = SPEEDS.flatMap((v) => [["thin", v], ["eye", v]]), got = await all(jobs.map(([job, v]) => p.run(job, { v }).then((x) => { lap(`${job} at ${v}`); return x; }))), of = (job, v) => got[jobs.findIndex(([j, q]) => j === job && q === v)];
        const old = read(IN.eye).layers.EYE.drives; for (const v of SPEEDS) if (of("eye", v).drive !== old[v]) stop(`EYE's drive at ${v} is not Part 174's`);
        const own = { EYE: E.owns183(Object.fromEntries(SPEEDS.map((v) => [v, of("eye", v).parts]))), ...Object.fromEntries(R.detectors.map(({ name }) => [name, E.owns183(Object.fromEntries(SPEEDS.map((v) => [v, of("thin", v)[name]])))])) };
        if (!Object.values(own).flat().every((o) => [...o.f, ...Object.values(o.g), o.apart].every(Number.isFinite))) stop("a number that is not finite");
        const was = read(IN.both).own, same = Object.fromEntries(Object.entries(R.old).map(([k, q]) => [k, E.same183(own[k], was[q])])); for (const [k, q] of Object.entries(same)) if (!q.same) stop(`${k} read thinly is ${q.f.toFixed(2)} points of f and ${(100 * q.g).toFixed(2)} % of g off Part 182's`);
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 183", from: Object.values(IN).map((f) => `brain/${f}`), counted: of("eye", 10).parts[0].totals.length, checked: `EYE's drives are Part 174's bit for bit; ${Object.entries(same).map(([k, q]) => `${k} read thinly is within ${q.f.toFixed(2)} points of f and ${(100 * q.g).toFixed(2)} % of g of Part 182's`).join("; ")}`, own, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2BesideRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Beside", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2BesideRun.json does not exist -- run --write and commit it first`); process.exit(2); } const { arms } = read(IN.both); for (const line of E.report183(JSON.parse(fs.readFileSync(OUT, "utf8")), ["BEND", "BEND HELD"].map((k) => Y.target181(arms[k])))) console.log(line); }
    else console.log(`${SAY} Part 183: would walk EYE and ${R.detectors.length} other detectors at ${SPEEDS.length} speeds, read each beside the fly's own size and speed curves (brain/${IN.both}), and write brain/lplc2BesideRun.json. --write runs it, --read reads it.`);
}
