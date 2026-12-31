// WebGLEngine/tools/ship/takeLplc2Eye.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 163 (registered first): the eye's own blur and column spacing in front of the model's LPLC2 cells, against the whole
// time courses of Klapoetke et al. 2017's four partial growths. No exports: the library is brain/lplc2Eye.mjs, its gate brain/lplc2Eye-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Eye.mjs                          what it would do
//   node tools/ship/takeLplc2Eye.mjs --write --eyemap <json>  the checks, then the run, to brain/lplc2EyeRun.json (once; prints no result: commit it unread). The map is tools/flyEyemapRead.py's output, outside this repository.
//   node tools/ship/takeLplc2Eye.mjs --read                   the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as E from "../../brain/lplc2Eye.mjs";
import * as V from "../../brain/lplc2Weight.mjs";
import * as L from "../../brain/lplc2Limit.mjs";
import * as F from "../../brain/flyLatticeCalibration.mjs";
import * as C from "../../brain/lplc2Calcium.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Eye]";
const IN = { traces: "klapoetke2017FigED4g.json", cells: "klapoetke2017FigED4.json", looms: "ache2019Fig4b.json", s3b: "ache2019FigS3B.json", decay: "lplc2DecayRun.json", onset: "lplc2OnsetRun.json", grid: "lplc2PopulationGfGridSigmoidRight.json",
    coupled: "lplc2PopulationGfSigmoidLc4.json", calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
const OUT = path.join(ENG, "brain", "lplc2EyeRun.json"), RVS = P.POP.rvs, R = E.EYE163, same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), all = (xs) => Promise.all(xs);

const insideRoot = (p, root) => { const r = path.relative(root, p); return r !== ".." && !r.startsWith(".." + path.sep) && !path.isAbsolute(r); };   // win32-ok: a boolean, nothing printed
let made = null; const kept = new Map();
/** The population as Part 151 runs it, and every cell's sites through the eye map (refused unless they give back the committed geometry). */
function population() {
    if (made) return made;
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), map0 = JSON.parse(fs.readFileSync(workerData.eyemap, "utf8")), vend = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", f), "utf8"));
    if (map0.commit !== F.CAL.eyemapCommit) throw new Error(`the map is from commit ${map0.commit}, Part 46 names ${F.CAL.eyemapCommit}`);
    const lm = vend("eye-lattice-landmarks.json"), map = F.makeMap(map0.columns), A = F.alignSide48(lm.mi1Columns.R, lm.draColumns.R, map), rec = read(IN.calibration).sides.R.fit; if (!A.fit || A.fit.g !== rec.g || A.fit.t[0] !== rec.t[0] || A.fit.t[1] !== rec.t[1]) throw new Error("the recomputed right fit is not Part 48's");
    const memo = new Map(), dirOf = (x, y) => { const k = `${x},${y}`; if (!memo.has(k)) memo.set(k, F.directionAt(map, F.mapPoint(A.T, F.conv(A, [x, y])))); return memo.get(k); }, sites = new Map(vend("lplc2-lop-subfields.json").cells.map((c) => [c.bodyId, c.counts])); let off = 0;
    for (const c of geo.cells) { const again = P.subfieldGeometry(sites.get(c.bodyId), dirOf).layers; for (const l of [1, 2, 3, 4]) { const a = again[l], b = c.layers[l]; if (a.used !== b.used || a.sites !== b.sites) throw new Error(`cell ${c.bodyId}'s layer ${l} is not Part 66's`); if (a.used) off = Math.max(off, Math.abs(a.offset - b.offset), Math.abs(a.rms - b.rms), Math.abs(a.east - b.east), Math.abs(a.north - b.north)); } }
    if (!(off <= 1e-9)) throw new Error(`the map does not give back Part 66's sub-fields (off by ${off})`);
    const placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells, counted = placed.filter((c) => c.counted), cellOf = (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS);
    const centred = O.cellsOf151(placed, cellOf, P.POP.window, { centred: true }), arms = P.armsFromLayers(geo.model.perLayer), layerOf = Object.fromEntries(Object.entries(arms).map(([a, q]) => [a, q.layer])), flat = centred.map(V.flat161);
    made = { centred, there: O.cellsOf151(placed, cellOf, P.POP.frame), flat, layerOf, used: counted.map((c) => Object.fromEntries([1, 2, 3, 4].map((l) => [l, byId.get(c.bodyId).layers[l].used]))), sites: counted.map((c) => V.sites161(sites.get(c.bodyId), dirOf)) };
    return made;
}
/** An arm of the round: its eye, and whose fields its cells have. */
const SEEN = { sharp: R.sharp, eye: { fwhm: R.fwhm, apart: R.apart }, measured: { fwhm: R.fwhm, apart: R.apart }, ...R.beside };
/** Every cell's weights, the discs' or its own synapses' (Part 161's), each made once. */
function weights(measured) {
    if (!kept.has(measured)) { const p = population(); kept.set(measured, p.flat.map((f, i) => (measured ? V.cellWeights161(f, p.sites[i], p.layerOf, p.used[i]) : f))); }
    return kept.get(measured);
}
const cells = (where, arm) => { const w = weights(arm === "measured"); return population()[where].map((c, i) => V.weighted161(c, w[i])); };
const walk = (name, arm, { form = null, g = 0, long = false, upTo = null } = {}) => E.course163(long ? D.stimulus155(name) : O.stimulus151(name), cells("centred", arm), { eye: SEEN[arm], form, g, upTo });
const disc = (tl, { arm, expo, form, g }) => G.trace153(E.course163(tl, cells("there", arm), { eye: SEEN[arm], W: P.POP.frame, form, g, frameOf: (t) => P.discFrame(tl.theta(t), P.POP.frame) }), expo);
const JOBS = {
    count: () => population().centred.length,
    walk: ({ name, arm, ...how }) => walk(name, arm, how),
    /** An arm's growing disc and four growths, walked once (a free worker each), and every exponent's and decay's miss read off them. */
    scan: ({ arm, fly, grow, growths }) => E.scan163(grow, growths, fly, arm),
    loom: ({ rv, ...how }) => disc(P.loomTimeline(rv), how),
    popped: ({ deg, ...how }) => disc(P.popOnTimeline(deg), how),
    circles: ({ arm, form, g, calcia }) => { const grow = walk("grow", arm, { form, g }), steps = O.STEPS151.map((s) => walk(s, arm, { form, g, upTo: "hold" })); return calcia.map((c) => L.circles159(steps, grow, c)); },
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
/** An arm walked, five jobs side by side, and scanned. */
async function fit(p, arm, fly) { const [grow, ...growths] = await all([p.run("walk", { name: "grow", arm }), ...O.STEPS151.map((s) => p.run("walk", { name: s, arm, long: true }))]); return { grow, growths, rows: await p.run("scan", { arm, fly, grow, growths }) }; }
const stop = (why) => { throw new Error(`STOPPED (Part 163's checks): ${why}; nothing written`); };

async function write(eyemap) {
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2EyeRun.json exists -- the round is run once`); process.exit(2); }
    const fly = D.fly155(read(IN.traces)), figure = read(IN.cells), onset = read(IN.onset), before = read(IN.decay), coupled = read(IN.coupled), grid = read(IN.grid), K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 };
    const flyShares = read(IN.s3b).points.map((q) => q.lplc2ShareMv), flyTimes = RVS.map((rv) => read(IN.looms).points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000), without = RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t);
    const p = pool(Math.max(1, Math.min(4, os.cpus().length)), { eyemap }), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`);
    const timing = (looms) => { const times = O.times151(looms, K), t = O.readTiming151(times, without, flyTimes); return { times, timingMiss: t.miss, timingWithout: t.without, timing: t.word }; }, quiet = (s) => O.readSilence151(s, onset.without.silent, figure).word.replace("SILENCE ", "");
    try {
        const [counted, { rows: free }, looms0] = await all([p.run("count", {}), fit(p, "sharp", fly.traces), all(RVS.map((rv) => p.run("loom", { rv, arm: "sharp", expo: 2, form: null, g: 0 })))]);
        for (const r of free) { const was = before.rows.find((x) => x.expo === r.expo && x.tau === r.tau && x.rise === 0); if (!was || was.miss !== r.miss) stop(`with no blur and arms a pixel apart p ${r.expo}, decay ${r.tau} misses by ${r.miss}, Part 155's by ${was && was.miss}`); }
        if (free.length !== R.expos.length * R.taus.length || !same(O.times151(looms0, K), without)) stop("the four peak times with no blur and arms a pixel apart are not Part 97's");
        lap("the checks hold: with no blur and arms a pixel apart, 135 misses are Part 155's and the four peak times Part 97's, bit for bit");
        const names = Object.keys(SEEN).filter((a) => a !== "sharp"), walked = Object.fromEntries(await all(names.map(async (a) => [a, await fit(p, a, fly.traces)]))), rows = [...free, ...names.flatMap((a) => walked[a].rows)]; lap(`${names.length} arms walked and scanned`);
        if (rows.length !== (1 + names.length) * free.length || !rows.every((r) => r.miss === null || Number.isFinite(r.miss))) stop("a setting is missing or not a finite number");
        const best = { eye: E.best163(rows, "eye"), measured: E.best163(rows, "measured"), exponent: E.best163(rows, "eye", true) }, target = O.circles151(figure, { floor: false }), less = O.circles151(figure, { floor: true }), arms = {};
        for (const name of ["eye", "measured", "exponent"]) {
            if (best[name] === null) stop(`${name} leaves a cell with no answer to the growing disc`);
            const { arm: arm0, expo, tau, miss } = best[name], c = { kind: "power", expo, tau }, calcia = [tau, ...R.bandTaus].map((t) => ({ ...c, tau: t })), { grow, growths } = walked[arm0];
            const [silents, looms] = await all([all(O.SILENT151.map((s) => p.run("walk", { name: s, arm: arm0 }))), all(RVS.map((rv) => p.run("loom", { rv, arm: arm0, expo, form: null, g: 0 })))]);
            const tops = C.tops157(grow), move = C.grow157(grow, c, tops), m = D.miss155(C.traces157(growths, move, c, tops), fly.traces); if (m.miss !== miss) stop(`the scan and the traces disagree at ${name}'s best`);
            const moved = [fly.pixelS, -fly.pixelS].map((shiftS) => D.miss155(C.traces157(growths, move, c, tops, { shiftS }), fly.traces).miss), silent = C.silent157(silents, move, c, tops);
            const arm = { expo, tau, misses: [miss, ...moved], each: m.each, ends: G.endsAt153(grow, growths, expo, { tau, rise: 0 }).ends, silent, silence: quiet(silent), ...timing(looms), forms: {} }; lap(`${name}: the growths, the silent stimuli and the looms are read`);
            const done = new Map(), at = (form, g) => { const key = `${form}/${g}`; if (!done.has(key)) done.set(key, p.run("circles", { arm: arm0, form, g, calcia })); return done.get(key); };
            await all(O.ONSET151.forms.map(async (form) => {
                const from = (q) => async (gs) => (await all(gs.map((g) => at(form, g)))).map((x) => x[q]), search = { gs: R.gs, between: R.between };
                const main = await C.search157(from(0), target, R.passes, search), band = await all([[1, target], [2, target], [0, less]].map(([q, t]) => C.search157(from(q), t, R.bandPasses, search)));
                arm.forms[form] = { ...main, misses: [main.miss, ...band.map((x) => x.miss)], bandG: band.map((x) => x.g) };
                if (!arm.forms[form].misses.every(Number.isFinite)) stop(`${name}, ${form}: at no strength of the response does every cell answer the growing disc`);
            }));
            for (const form of O.ONSET151.forms) arm.forms[form].silenced = (await all([...done].filter(([key]) => key.startsWith(`${form}/`)).map(([, x]) => x))).filter((x) => x[0].includes(Infinity)).length;
            arm.form = O.better151({ edge: arm.forms.edge.misses[0], area: arm.forms.area.misses[0] }); lap(`${name}: ${done.size} strengths of a response are walked`);
            const how = { arm: arm0, form: arm.form, g: arm.forms[arm.form].g };
            const [gr, lng, sil, lms, popped] = await all([p.run("walk", { name: "grow", ...how }), all(O.STEPS151.map((s) => p.run("walk", { name: s, long: true, ...how }))), all(O.SILENT151.map((s) => p.run("walk", { name: s, ...how }))), all(RVS.map((rv) => p.run("loom", { rv, expo, ...how }))), all(P.POPON122.sizes.map((deg) => p.run("popped", { deg, expo, ...how })))]);
            const tp = C.tops157(gr), mv = C.grow157(gr, c, tp), s2 = C.silent157(sil, mv, c, tp), g2 = D.miss155(C.traces157(lng, mv, c, tp), fly.traces).miss, shares = O.base151(O.shares151(popped, lms[RVS.indexOf(0.04)], K));
            arm.with = { silent: s2, silence: quiet(s2), growthsMiss: g2, growths: C.readGrowths157(g2, miss), ...timing(lms), shares, share: O.readShare151(shares, flyShares).word };
            if (![...arm.misses, ...arm.ends, ...arm.times, ...Object.values(silent), ...Object.values(s2), g2, ...arm.with.times, ...shares].every(Number.isFinite)) stop(`${name}: a reading is not a finite number`);
            arms[name] = arm; lap(`${name}: done`);
        }
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 163", from: [...Object.values(IN).map((f) => `brain/${f}`), "vendor/male-cns/lplc2-lop-subfields.json", "github.com/reiserlab/eyemap_T4 at 99d2a43 (GPL-3, not carried here; credited to Zhao et al. 2025)"], counted, checked: "with no blur and arms a pixel apart, 135 misses are Part 155's and the four peak times Part 97's, bit for bit", ...arms, rows, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2EyeRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
function show() {
    if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2EyeRun.json does not exist -- run --write and commit it first`); process.exit(2); }
    for (const line of E.report163(JSON.parse(fs.readFileSync(OUT, "utf8")), read(IN.cells))) console.log(line);
}
if (isMainThread) {
    const { flags, values } = parseOrExit("takeLplc2Eye", { values: { "--eyemap": "string" }, flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) {
        const em = values["--eyemap"]; if (!em) { console.error(`${SAY} REFUSED: --write needs --eyemap <json> (tools/flyEyemapRead.py's output, outside this repository)`); process.exit(2); }
        const real = fs.realpathSync(path.resolve(em)); if (insideRoot(real, fs.realpathSync(path.resolve(ENG, "..")))) { console.error(`${SAY} REFUSED: --eyemap is inside this repository; Zhao's values are kept outside it (Part 46)`); process.exit(2); }
        await write(real);
    }
    else if (flags.has("--read")) show();
    else console.log(`${SAY} Part 163: would check Parts 97 and 155 with the eye taken away, put a blur of ${R.fwhm} degrees and arms ${R.apart} degrees apart in front of the cells (and ${Object.keys(R.beside).length} settings beside them), fit the calcium's decay to the fly's traces, read what is held out, and write brain/lplc2EyeRun.json. --write --eyemap <json> runs it (half an hour or so on 4 cores), --read reads it.`);
}
