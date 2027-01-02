// WebGLEngine/tools/ship/takeLplc2Both.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 181 (registered first): one f(size) and g(speed) for the speed curves and the partial growths together, and the walked model's own beside them.
// No exports: the library is brain/lplc2Both.mjs, its gate brain/lplc2Both-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Both.mjs            what it would do
//   node tools/ship/takeLplc2Both.mjs --write    the fits, the walks and the checks, to brain/lplc2BothRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Both.mjs --read     the readings, from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as L from "../../brain/lplc2Linger.mjs";
import * as N from "../../brain/lplc2Inputs.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";
import * as S from "../../brain/lplc2Speeds.mjs";
import * as W from "../../brain/lplc2Slow.mjs";
import * as X from "../../brain/lplc2Release.mjs";
import * as Y from "../../brain/lplc2Both.mjs";
import * as Z from "../../brain/lplc2BySpeed.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Both]", OUT = path.join(ENG, "brain", "lplc2BothRun.json"), R = Y.BOTH181;
const IN = { speeds: "klapoetke2017FigED3.json", traces: "klapoetke2017FigED4g.json", whole: "klapoetke2017FigED4a.json", t5: "arenz2017T5.json", alone: "lplc2BySpeedRun.json", sharp: "lplc2SpeedsRun.json", slow: "lplc2SlowRun.json", calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
const fly = X.fly171(read(IN.speeds)), part = D.fly155(read(IN.traces)), data = { curves: fly.curves, peaks: Object.fromEntries(X.RELEASE171.speeds.map((v, i) => [v, fly.peaks[i]])), traces: part.traces, pixelS: part.pixelS, whole: L.whole167(read(IN.whole)).pct };
/** The right population's counted cells as they stand: centred on the stimulus (Klapoetke's experiment). */
function cells() {
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    const cellOf = (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS);
    return O.cellsOf151(placed, cellOf, P.POP.window, { centred: true });
}
const slim = ({ f, each, ...q }) => q, JOBS = {
    fit: ({ name, tau, only }) => { let b = null, at = null; return Y.settings181(name).filter((s) => s.tau === tau).map((s) => { if (s.lag !== at) { at = s.lag; b = Y.bases181(s.tau, s.lag); } return Y.fit181(s, data, b, { only }); }); },
    read: ({ x }) => Y.read181(x, data),
    sharp: ({ v }) => ({ SHARP: S.course173("SHARP", X.stimulus171(v), cells(), (c) => c) }),
    slow: ({ v, cs }) => W.course177(X.stimulus171(v), cells(), { states: W.filters177(N.t5of175(read(IN.t5)).filters), cs }),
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
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2BothRun.json exists -- the round is run once`); process.exit(2); }
    const stop = (why) => { throw new Error(`STOPPED (Part 181's checks): ${why}; nothing written`); }, all = (xs) => Promise.all(xs), taus = Z.SPEED179.taus, least = (rows, k = "joint") => rows.reduce((a, b) => (b[k] < a[k] ? b : a));
    const p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`);
    try {
        const alone = least((await all(taus.map((tau) => p.run("fit", { name: "LEAK", tau, only: true })))).flat(), "speeds"), was = read(IN.alone).arms.LEAK.x; if (!(Math.abs(alone.speeds - was.miss) <= 1e-3 && alone.tau === was.tau && alone.lag === was.lag)) stop("LEAK on the speed curves alone is not Part 179's");
        const fits = await all(R.arms.map((name) => all(taus.map((tau) => p.run("fit", { name, tau }))).then((xs) => xs.flat()))), rows = fits.flat(); if (rows.length !== R.arms.reduce((s, k) => s + Y.settings181(k).length, 0)) stop("a setting is missing");
        if (!rows.every((x) => [x.joint, x.speeds, x.partials, ...x.f, ...Object.values(x.g), ...(x.a ?? [])].every(Number.isFinite))) stop("a number that is not finite");
        lap("every setting fitted");
        const arms = Object.fromEntries(await all(R.arms.map(async (k, i) => [k, await p.run("read", { x: least(fits[i]) })]))), at = Y.choose181(Object.fromEntries(R.arms.map((k) => [k, arms[k].x]))), x = arms[at].x, b = Y.bases181(x.tau, x.lag), m = Y.misses181(x, data, b); if (m.speeds !== x.speeds || m.partials !== x.partials) stop("the chosen setting run again misses otherwise");
        const again = Y.fit181(Y.settings181(at).find((s) => s.tau === x.tau && s.lag === x.lag && s.K === x.K), { curves: Z.curves179(x, b.curves), traces: Y.partials181(x, b) }, b); if (!Z.SPEED179.speeds.every((v) => Math.abs(again.g[v] / x.g[v] - 1) <= 0.02)) stop("the chosen arm's own output does not give its g back");
        lap("the arms read");
        const slow = read(IN.slow), sharp = read(IN.sharp), walked = await all(R.speeds.map((v) => all([p.run("sharp", { v }), p.run("slow", { v, cs: slow.cs })]).then(([a, c]) => ({ ...a, ...c })))), courses = Object.fromEntries(R.detectors.map((k) => [k, Object.fromEntries(R.speeds.map((v, i) => [v, walked[i][k]]))]));
        lap("every speed walked");
        for (const k of R.detectors) { const old = k === "SHARP" ? sharp.layers.SHARP.drives : slow.alone[k].drives; for (const v of R.speeds) if (S.drive173(courses[k][v], v) !== old[v]) stop(`${k}'s drive at ${v} is not the one on file`); }
        const own = Object.fromEntries(R.detectors.map((k) => [k, R.expos.map((e) => Y.own181(courses[k], e))])); if (!Object.values(own).flat().every((o) => [...o.f, ...Object.values(o.g), o.apart].every(Number.isFinite))) stop("a reading of the model that is not finite");
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 181", from: Object.values(IN).map((f) => `brain/${f}`), settings: rows.length, counted: courses.SHARP[10].s.length, checked: "the chosen setting run again gives its misses, its own output its g; LEAK on the speeds alone is Part 179's; all five detectors' drives are the ones on file bit for bit", arms, own, rows: rows.map(slim), seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2BothRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Both", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2BothRun.json does not exist -- run --write and commit it first`); process.exit(2); } for (const line of Y.report181(JSON.parse(fs.readFileSync(OUT, "utf8")), data)) console.log(line); }
    else console.log(`${SAY} Part 181: would fit one f and one g to both of the fly's experiments through ${R.arms.join(", ")} (${R.arms.reduce((s, k) => s + Y.settings181(k).length, 0)} settings), walk ${R.detectors.length} detectors at ${R.speeds.length} speeds, lay the model's own f and g beside them, and write brain/lplc2BothRun.json. --write runs it, --read reads it.`);
}
