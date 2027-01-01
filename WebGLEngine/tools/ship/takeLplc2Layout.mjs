// WebGLEngine/tools/ship/takeLplc2Layout.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 187 (registered first): LPLC2's own layout varied under the three-cell detector.
// No exports: the library is brain/lplc2Layout.mjs, its gate brain/lplc2Layout-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Layout.mjs                            what it would do
//   node tools/ship/takeLplc2Layout.mjs --write --eyemap <json>   the screen, the full tests and the checks, to brain/lplc2LayoutRun.json (once; prints no result: commit it unread). The map is tools/flyEyemapRead.py's output, outside this repository.
//   node tools/ship/takeLplc2Layout.mjs --read                     the readings, from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as A from "../../brain/lplc2Layout.mjs";
import * as B from "../../brain/lplc2Bend.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as F from "../../brain/flyLatticeCalibration.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as L from "../../brain/lplc2Linger.mjs";
import * as N from "../../brain/lplc2Inputs.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";
import * as S from "../../brain/lplc2Speeds.mjs";
import * as V from "../../brain/lplc2Weight.mjs";
import * as X from "../../brain/lplc2Release.mjs";
import * as Z from "../../brain/lplc2Slow.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Layout]", OUT = path.join(ENG, "brain", "lplc2LayoutRun.json"), R = S.SPEEDS173, Q = A.LAYOUT187, RVS = P.POP.rvs, ALL = X.RELEASE171.speeds, STAGES = ["PLAIN", "BEND"];
const IN = { t5: "arenz2017T5.json", slow: "lplc2SlowRun.json", speeds: "klapoetke2017FigED3.json", traces: "klapoetke2017FigED4g.json", whole: "klapoetke2017FigED4a.json", cells: "klapoetke2017FigED4.json", onset: "lplc2OnsetRun.json", looms: "ache2019Fig4b.json", grid: "lplc2PopulationGfGridSigmoidRight.json", coupled: "lplc2PopulationGfSigmoidLc4.json",
    calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
const insideRoot = (p, root) => { const r = path.relative(root, p); return r !== ".." && !r.startsWith(".." + path.sep) && !path.isAbsolute(r); };   // win32-ok: a boolean, nothing printed
let made = null, last = null, kept = null;
/** The population, and every cell's sites through the eye map (refused unless they give back the committed geometry). */
function population() {
    if (made) return made;
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), map0 = JSON.parse(fs.readFileSync(workerData.eyemap, "utf8")), vend = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", f), "utf8"));
    if (map0.commit !== F.CAL.eyemapCommit) throw new Error(`the map is from commit ${map0.commit}, Part 46 names ${F.CAL.eyemapCommit}`);
    const lm = vend("eye-lattice-landmarks.json"), map = F.makeMap(map0.columns), A = F.alignSide48(lm.mi1Columns.R, lm.draColumns.R, map), rec = read(IN.calibration).sides.R.fit; if (!A.fit || A.fit.g !== rec.g || A.fit.t[0] !== rec.t[0] || A.fit.t[1] !== rec.t[1]) throw new Error("the recomputed right fit is not Part 48's");
    const memo = new Map(), dirOf = (x, y) => { const k = `${x},${y}`; if (!memo.has(k)) memo.set(k, F.directionAt(map, F.mapPoint(A.T, F.conv(A, [x, y])))); return memo.get(k); }, sites = new Map(vend("lplc2-lop-subfields.json").cells.map((c) => [c.bodyId, c.counts])); let off = 0;
    for (const c of geo.cells) { const again = P.subfieldGeometry(sites.get(c.bodyId), dirOf).layers; for (const l of [1, 2, 3, 4]) { const a = again[l], b = c.layers[l]; if (a.used !== b.used || a.sites !== b.sites) throw new Error(`cell ${c.bodyId}'s layer ${l} is not Part 66's`); if (a.used) off = Math.max(off, Math.abs(a.offset - b.offset), Math.abs(a.rms - b.rms), Math.abs(a.east - b.east), Math.abs(a.north - b.north)); } }
    if (!(off <= 1e-9)) throw new Error(`the map does not give back Part 66's sub-fields (off by ${off})`);
    const placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells, counted = placed.filter((c) => c.counted), of = P.armsFromLayers(geo.model.perLayer), layerOf = Object.fromEntries(Object.entries(of).map(([a, q]) => [a, q.layer]));
    made = { field, placed, ids: counted.map((c) => c.bodyId), layerOf, arms: (c) => P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, used: counted.map((c) => Object.fromEntries([1, 2, 3, 4].map((l) => [l, byId.get(c.bodyId).layers[l].used]))), sites: counted.map((c) => V.sites161(sites.get(c.bodyId), dirOf)) };
    return made;
}
/** A layout's weighted cells, centred on the stimulus or at their own places; the last set asked for is kept. */
function cells(name, where = "centred") {
    if (last && last.name === name && last.where === where) return last.cells; const p = population(), l = Q.layouts.find((x) => x.name === name); if (!l) throw new Error(`no layout named ${name}`);
    const flat = O.cellsOf151(p.placed, (c) => A.options187(p.arms(c), p.field, l), where === "centred" ? P.POP.window : P.POP.frame, { centred: where === "centred" });
    last = { name, where, cells: flat.map((c, i) => V.weighted161(c, l.kind === "measured" ? V.cellWeights161(V.flat161(c), p.sites[i], p.layerOf, p.used[i]) : V.flat161(c))) }; return last.cells;
}
const filters = () => Z.filters177(N.t5of175(read(IN.t5)).filters)[Q.state], stimulus = (name) => (typeof name === "number" ? X.stimulus171(name) : D.stimulus155(name)), whole = (stim, name, where, more = {}) => { const W = more.W ?? P.POP.window; return V.course161(stim, cells(name, where), { model: N.layer175(Q.detector, { w: W, filters: filters(), c: Q.c }), ...more }); };
const JOBS = {
    ids: () => ({ ids: population().ids, cells: cells(Q.stands).length, there: cells(Q.stands, "there").length }), rings: ({ name }) => V.shares161(cells(name).map((c) => c.w)).rings,
    thin: ({ stim, names }) => A.walk187(stimulus(stim), Object.fromEntries(names.map((k) => [k, cells(k)])), { model: A.model187(filters()), every: typeof stim === "number" ? Q.every[stim] : Q.every.growth }),
    screen: ({ name, grow, growths, speeds, fly, appeared }) => { const full = A.filled187, layer = { grow: full(grow), growths: growths.map(full), speeds: Object.fromEntries(Object.entries(speeds).map(([v, c]) => [v, full(c)])) }, nought = { grow: A.without187(layer.grow), growths: layer.growths.map(A.without187), speeds: Object.fromEntries(R.curves.map((v) => [v, A.without187(layer.speeds[v])])) }, rows = A.screen187(layer, fly, name), bare = A.screen187(nought, fly, name); if (!rows || !bare) return null; const row = A.least187(bare), kept = A.least187(rows), curves = S.curves173(Object.fromEntries(R.curves.map((v) => [v, X.calcium171(L.course167(nought.speeds[v], row.expo, 0), row.tau, X.frames171(v))])), Infinity); return { row, kept, rows, bare, appears: A.appears187(layer.grow, layer.growths, kept, appeared), curves, thirds: A.thirds187(curves, fly.curves) }; },
    walk: ({ stim, name }) => whole(stimulus(stim), name), silent: ({ stim, name }) => whole(O.stimulus151(stim), name),
    loom: ({ rv, name }) => { const tl = P.loomTimeline(rv); return whole(tl, name, "there", { W: P.POP.frame, frameOf: (k) => P.discFrame(tl.theta(k), P.POP.frame) }); },
    scan: ({ name, stage, fly, layer, expos }) => expos.flatMap((expo) => S.scan173(layer, fly, name, stage, expo)),
};
if (!isMainThread) parentPort.on("message", ({ i, job, args }) => { try { parentPort.postMessage({ i, value: JOBS[job](args) }); } catch (e) { parentPort.postMessage({ i, error: e.stack }); } });

/** Jobs over a few workers; `run` gives one job to whichever is free. */
function pool(size, data) {
    const workers = Array.from({ length: size }, () => new Worker(fileURLToPath(import.meta.url), { workerData: data })), live = new Map(), idle = [...workers], waiting = []; let next = 0;
    const send = (w, t) => { live.set(t.i, t); w.postMessage({ i: t.i, job: t.job, args: t.args }); }, give = () => { while (idle.length && waiting.length) send(idle.pop(), waiting.shift()); };
    const made = (job, args, free) => { const t = { i: next++, job, args, free }; t.done = new Promise((yes, no) => { t.yes = yes; t.no = no; }); return t; };
    for (const w of workers) { w.on("message", ({ i, value, error }) => { const t = live.get(i); live.delete(i); if (t.free) idle.push(w); error ? t.no(new Error(error)) : t.yes(value); give(); }); w.on("error", (e) => { for (const t of live.values()) t.no(e); }); }
    return { run: (job, args) => { const t = made(job, args, true); waiting.push(t); give(); return t.done; }, end: () => Promise.all(workers.map((w) => w.terminate())) };
}
async function write(eyemap) {
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2LayoutRun.json exists -- the round is run once`); process.exit(2); }
    const stop = (why) => { throw new Error(`STOPPED (Part 187's checks): ${why}; nothing written`); }, fly = D.fly155(read(IN.traces)), speeds = X.fly171(read(IN.speeds)), whole167 = L.whole167(read(IN.whole)), onset = read(IN.onset), coupled = read(IN.coupled), grid = read(IN.grid), K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 }, toFit = { growths: fly.traces, curves: speeds.curves }, appeared = read(IN.cells).staticPct;
    const flyTimes = RVS.map((rv) => read(IN.looms).points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000), without = RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t), shifts = [0, fly.pixelS, -fly.pixelS], all = (xs) => Promise.all(xs), names = Q.layouts.map((l) => l.name), finite = (r) => Number.isFinite(r.joint);
    const p = pool(Math.max(1, Math.min(4, os.cpus().length)), { eyemap }), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`);
    try {
        const { ids, cells: n, there } = await p.run("ids", {}); if (new Set(ids).size !== ids.length || ids.length !== n || n !== there) stop("the centred cells and the placed ones are not the same cells");
        // 1. the screen
        const rings = Object.fromEntries(await all(names.map((name) => p.run("rings", { name }).then((r) => [name, r])))), groups = [0, 6, 12].map((i) => names.slice(i, i + 6)), stims = [...R.curves, "grow", ...O.STEPS151], thin = Object.fromEntries(await all(stims.map((stim) => all(groups.map((g) => p.run("thin", { stim, names: g }))).then((xs) => [stim, Object.assign({}, ...xs)]))));
        lap("the screen walked");
        const full = Object.fromEntries(await all(names.map((name) => p.run("screen", { name, fly: toFit, appeared, grow: thin.grow[name], growths: O.STEPS151.map((s) => thin[s][name]), speeds: Object.fromEntries(R.curves.map((v) => [v, thin[v][name]])) }).then((x) => [name, x])))); if (!full[Q.stands]) stop("a cell as it stands does not answer the growing disc");
        if (!Object.values(full).every((x) => x === null || (x.rows.every(finite) && x.bare.every(finite)))) stop("a number that is not finite");
        const gap = A.gap187(full[Q.stands].rows, read(IN.slow).rows.filter((r) => r.arm === "THREE MIXED PLAIN")); if (!gap.n || gap.worst > Q.near) stop(`the screen of AS IT STANDS is up to ${gap.worst.toFixed(2)} off Part 178's joint miss over ${gap.n} settings`);
        const screen = Object.fromEntries(names.map((k) => { if (!full[k]) return [k, null]; const { rows, bare, ...x } = full[k]; return [k, { ...x, apart: A.apart187(rings[k], rings[Q.measured]), rings: rings[k] }]; })), chosen = A.choose187(screen); for (const k of Object.keys(thin)) delete thin[k];
        lap(`screened; ${chosen.full.length} layouts go on`);
        // 2. every test
        const arms = {}, rowsOut = [], near = [];
        for (const name of chosen.full) {
            const [looms, sp, grow, growths, silent] = await all([all(RVS.slice().reverse().map((rv) => p.run("loom", { rv, name }))).then((xs) => xs.reverse()), all(ALL.map((stim) => p.run("walk", { stim, name }))), p.run("walk", { stim: "grow", name }), all(O.STEPS151.map((stim) => p.run("walk", { stim, name }))), all(O.SILENT151.map((stim) => p.run("silent", { stim, name })))]);
            const layer = { grow, growths, speeds: Object.fromEntries(R.curves.map((v) => [v, sp[ALL.indexOf(v)]])) }, thirds = [0, 1, 2].map((i) => R.expos.filter((_, j) => j % 3 === i)), rows = (await all(STAGES.flatMap((stage) => thirds.map((expos) => p.run("scan", { name, stage, fly: toFit, layer, expos }))))).flat(); if (rows.length !== R.expos.length * R.taus.length * (1 + R.Ks.length) || !rows.every(finite)) stop(`${name}: a setting is missing or not a finite number`); rowsOut.push(...rows);
            for (const stage of STAGES) {
                const k = S.arm173(name, stage), best = S.best173(rows, k), row = best.joint, b = { tau: row.tau, rise: 0 }, as = { ...row, arm: "BEND", K: row.K ?? Infinity }, by = (c) => X.outputs171(c, as, null), g = by(grow), gs = growths.map(by);
                const at = (cs, shiftS) => B.mean169(B.percents169(g, cs, row.tau, { shiftS }), as.K), misses = shifts.map((s) => D.miss155(at(gs, s), fly.traces)), model = X.speeds171(Object.fromEntries(ALL.map((v, i) => [v, by(sp[i])])), as), peaks = R.fast.map((v) => model.peaks[ALL.indexOf(v)]), curves = Object.fromEntries(R.curves.map((v) => [v, model.curves[v]]));
                if (misses[0].miss !== row.growths || Math.abs(S.missSpeeds173(curves, speeds.curves) - row.speeds) > 1e-9) stop(`${k}: the scan and the traces disagree at its best setting`);
                if (stage === "PLAIN") { const off = Math.abs(row.joint - screen[name].kept.joint); if (off > Q.near) stop(`${name}: read whole its joint miss is ${off.toFixed(2)} off the screen's`); near.push(off); }
                const tops = G.peaks153(g, 1, b).move, sil = Object.fromEntries(O.SILENT151.map((s, i) => [s, B.peaksIn169(G.peaks153(by(silent[i]), 1, b).move, tops, as.K)])), times = O.times151(looms.map((c) => G.trace153(by(c), 1)), K);
                arms[k] = { row, alone: { growths: best.growths, speeds: best.speeds }, misses: misses.map((q) => q.miss), each: misses[0].each, traces: at(gs, 0), curves, peaks, fast: S.fast173(peaks, speeds), whole: shifts.map((s) => L.rms167(at([g], s)[0], whole167.pct)), silent: sil, silence: O.readSilence151(sil, onset.without.silent, read(IN.cells)).word.replace("SILENCE ", ""), timing: { times, ...O.readTiming151(times, without, flyTimes) }, appears: A.appears187(grow, growths, row, appeared) };
            }
            lap("a layout through every test");
        }
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 187", from: [...Object.values(IN).map((f) => `brain/${f}`), "vendor/male-cns/lplc2-lop-subfields.json", "github.com/reiserlab/eyemap_T4 at 99d2a43 (GPL-3, not carried here; credited to Zhao et al. 2025)"], counted: ids.length, checked: `the screen of AS IT STANDS is within ${gap.worst.toFixed(3)} of Part 178's joint miss over ${gap.n} settings; read whole, the layouts taken on are within ${Math.max(...near).toFixed(3)} of the screen's`, screen, arms, rows: rowsOut, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2LayoutRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
if (isMainThread) {
    const { flags, values } = parseOrExit("takeLplc2Layout", { values: { "--eyemap": "string" }, flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) {
        const em = values["--eyemap"]; if (!em) { console.error(`${SAY} REFUSED: --write needs --eyemap <json> (tools/flyEyemapRead.py's output, outside this repository)`); process.exit(2); }
        const real = fs.realpathSync(path.resolve(em)); if (insideRoot(real, fs.realpathSync(path.resolve(ENG, "..")))) { console.error(`${SAY} REFUSED: --eyemap is inside this repository; Zhao's values are kept outside it (Part 46)`); process.exit(2); }
        await write(real);
    } else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2LayoutRun.json does not exist -- run --write and commit it first`); process.exit(2); } for (const line of A.report187(JSON.parse(fs.readFileSync(OUT, "utf8")), X.fly171(read(IN.speeds)))) console.log(line); }
    else console.log(`${SAY} Part 187: would screen ${Q.layouts.length} layouts of LPLC2's sub-fields under ${Q.detector} ${Q.state} ${Q.c}, take the best allowed one, the measured one and the best of all through every test, and write brain/lplc2LayoutRun.json. --write --eyemap <json> runs it, --read reads it.`);
}
