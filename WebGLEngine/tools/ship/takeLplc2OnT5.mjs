// WebGLEngine/tools/ship/takeLplc2OnT5.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 195 (registered first): LPLC2's cells on Part 194's detector, through every test.
// No exports: the library is brain/lplc2OnT5.mjs, its gate brain/lplc2OnT5-selfcheck.mjs.
//
//   node tools/ship/takeLplc2OnT5.mjs            what it would do
//   node tools/ship/takeLplc2OnT5.mjs --write    the walks, the checks and the fits, to brain/lplc2OnT5Run.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2OnT5.mjs --read     the readings, from that file
//   ... --round 197                              the same for Part 197 (brain/t5LetsGo.mjs: Tm9 lets go), to and from brain/t5LetsGoRun.json; --round 199 for Part 199 (brain/t5Patched.mjs: what its fits of T5 allow), brain/lplc2PatchedRun.json; --round 201 for Part 201 (brain/lplc2Ways.mjs: eight ways from T5's voltage to LPLC2), brain/lplc2WaysRun.json
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as A from "../../brain/lplc2Appearance.mjs";
import * as B from "../../brain/lplc2Bend.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as E from "../../brain/lplc2Beside.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as L from "../../brain/lplc2Linger.mjs";
import * as N from "../../brain/lplc2Inputs.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";
import * as S from "../../brain/lplc2Speeds.mjs";
import * as T from "../../brain/t5Voltage.mjs";
import * as X from "../../brain/lplc2Release.mjs";
import * as Y from "../../brain/lplc2Both.mjs";
import * as Z from "../../brain/lplc2OnT5.mjs";
import * as K9 from "../../brain/t5LetsGo.mjs";
import * as Q9 from "../../brain/t5Patched.mjs";
import * as Q1 from "../../brain/lplc2Ways.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2OnT5]", ASKED = isMainThread ? parseOrExit("takeLplc2OnT5", { flags: ["--write", "--read"], values: { "--round": "string" } }) : null, PART = isMainThread ? (ASKED.values["--round"] ?? "195") : workerData.part, FILE = { 195: "lplc2OnT5Run.json", 197: "t5LetsGoRun.json", 199: "lplc2PatchedRun.json", 201: "lplc2WaysRun.json" }[PART], OUT = path.join(ENG, "brain", String(FILE)), R = S.SPEEDS173, Q = { 197: K9.LETSGO197, 199: Q9.ON199, 201: Q1.ON201 }[PART] ?? Z.ONT5195, FITTED = PART === "199" || PART === "201", RVS = P.POP.rvs, ALL = X.RELEASE171.speeds;
const IN = { t5: "arenz2017T5.json", voltage: "t5VoltageRun.json", candidates: "lplc2CandidatesRun.json", both: "lplc2BothRun.json", speeds: "klapoetke2017FigED3.json", traces: "klapoetke2017FigED4g.json", whole: "klapoetke2017FigED4a.json", cells: "klapoetke2017FigED4.json", onset: "lplc2OnsetRun.json", looms: "ache2019Fig4b.json", grid: "lplc2PopulationGfGridSigmoidRight.json", coupled: "lplc2PopulationGfSigmoidLc4.json",
    calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json", ...(PART === "197" ? { tm: "kohn2021Tm10s.json", hold: "gruntman2019T5Hold.json", passing: "gruntman2019T5Passing.json", flash: "gruntman2019T5Flash.json" } : FITTED ? { cells199: "kohn2021TmFlash.json", hold: "gruntman2019T5Hold.json", passing: "gruntman2019T5Passing.json", flash: "gruntman2019T5Flash.json", fits: "t5PatchedRun.json", ...(PART === "201" ? { patched: "lplc2PatchedRun.json" } : {}) } : {}) };
const UNDER = () => { const x = Q9.under199(read(IN.fits), table(), read(IN.cells199).cells, Q9.fly199(read(IN.passing), read(IN.flash), read(IN.hold)), T.fly193(read(IN.passing), read(IN.flash), T.VOLT193.held)); if (x === null) { console.error(`${SAY} REFUSED: nothing is MET, so Part 199 does not ask LPLC2`); process.exit(2); } return x; };
const T9 = () => read(IN.tm).cells.Tm9.T, FILTERS = () => (FITTED ? UNDER().filters : PART === "197" ? K9.filters197(table(), T9()) : Z.filters195(table())), DETECTORS = () => (PART === "201" ? Q1.detectors201(UNDER()) : PART === "199" ? UNDER().detectors : PART === "197" ? K9.detectors197(read(IN.voltage)) : Z.detectors195(read(IN.voltage)));
/** The right population's counted cells as they stand: centred on the stimulus (Klapoetke's experiment) or at their own places (the looms); both compile one list in one order, whose ids are "ids". */
function cells(where) {
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    const cellOf = (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS);
    if (where === "ids") return placed.filter((c) => c.counted).map((c) => c.bodyId);
    return where === "centred" ? O.cellsOf151(placed, cellOf, P.POP.window, { centred: true }) : O.cellsOf151(placed, cellOf, P.POP.frame);
}
const KNOWN = E.BESIDE183.detectors.filter((d) => d.name === Q.known), NAMES = [...Q.detectors.map((d) => d.name), Q.known], table = () => N.t5of175(read(IN.t5)).filters;
const go = (stim, where, more = {}) => Z.walk195(stim, cells(where), { filters: FILTERS(), detectors: DETECTORS(), known: KNOWN, ...more });
/** Every setting of an arm at some powers: its least, each miss's own least, and how far the published rows are. */
function scan({ layer, fly, name, stage, expos, known }) {
    const rows = expos.flatMap((expo) => A.scan189(layer, fly, name, stage, expo)), least = (k) => Math.min(...rows.map((x) => x[k]));
    return { n: rows.length, finite: rows.every((x) => Number.isFinite(x.three)), gap: known ? A.gap189(rows.map((x) => ({ ...x, stage })), known) : null, best: Z.least195(rows), alone: { growths: least("growths"), speeds: least("speeds"), appearing: least("appearing") } };
}
const JOBS = {
    growth: ({ name }) => go(D.stimulus155(name), "centred", { every: Q.every.growth }), silent: ({ name }) => go(O.stimulus151(name), "centred", { every: Q.every.growth }), speed: ({ v }) => go(X.stimulus171(v), "centred", { every: Q.every[v] ?? 1 }),
    loom: ({ rv }) => { const tl = P.loomTimeline(rv); return go(tl, "there", { W: P.POP.frame, frameOf: (k) => P.discFrame(tl.theta(k), P.POP.frame) }); },
    scan, own: ({ courses }) => Z.own195(courses, Y.target181(read(IN.both).arms.BEND)), bare: ({ layer, fly, name, row }) => A.again189(layer, fly, name, row).bare.growths,
};
if (!isMainThread) parentPort.on("message", ({ i, job, args }) => { try { parentPort.postMessage({ i, value: JOBS[job](args) }); } catch (e) { parentPort.postMessage({ i, error: e.stack }); } });
/** Jobs over a few workers; `each` gives one job to every worker, `run` one job to whichever is free. */
function pool(size) {
    const workers = Array.from({ length: size }, () => new Worker(fileURLToPath(import.meta.url), { workerData: { part: PART } })), live = new Map(), idle = [...workers], waiting = []; let next = 0;
    const send = (w, t) => { live.set(t.i, t); w.postMessage({ i: t.i, job: t.job, args: t.args }); }, give = () => { while (idle.length && waiting.length) send(idle.pop(), waiting.shift()); };
    const made = (job, args, free) => { const t = { i: next++, job, args, free }; t.done = new Promise((yes, no) => { t.yes = yes; t.no = no; }); return t; };
    for (const w of workers) { w.on("message", ({ i, value, error }) => { const t = live.get(i); live.delete(i); if (t.free) idle.push(w); error ? t.no(new Error(error)) : t.yes(value); give(); }); w.on("error", (e) => { for (const t of live.values()) t.no(e); }); }
    return { run: (job, args) => { const t = made(job, args, true); waiting.push(t); give(); return t.done; }, each: (job, args) => Promise.all(workers.map((w) => { const t = made(job, args, false); send(w, t); return t.done; })), end: () => Promise.all(workers.map((w) => w.terminate())) };
}
/** Whether every detector's dark map is layer193's rightward less its leftward (the same line of code with the arms the other way round), bit for bit away from the border, while an edge passes. */
function mapsHold() {
    const w = 61, plain = FITTED ? DETECTORS().map((d) => ({ arr: d.plain })) : Z.detectors195(read(IN.voltage), Q), filters = FILTERS(); return DETECTORS().every((d, at) => {
        const eyes = N.inputs175({ w, h: 1, filters, r: { ...N.INPUTS175, cells: Object.keys(filters) } }), own = FITTED ? UNDER().table : PART === "197" ? K9.table197(table(), d.go === "MEASURED" ? T9() : d.go) : table(), [right, left] = [1, -1].map((s) => T.layer193(own, plain[at].arr, d.p, w, 1, d.power, { ...T.VOLT193, apart: s * T.VOLT193.apart })); let seen = 0;
        for (let k = 0; k < 600; k++) { const f = { w, h: 1, data: Float32Array.from({ length: w }, (_, i) => (i < k / 10 ? 0 : 0.5)) }, sig = eyes.step(f), a = right.step(f).maps, b = left.step(f).maps; if (!sig) continue; const m = Z.maps195({ ...d, paths: ["off"] }, sig, w, 1).dh; for (let i = 10; i < w - 10; i++) { if (m[i] !== a.dh[i] - b.dh[i]) return false; if (m[i] !== 0) seen++; } }
        return seen > 1000;
    });
}
/** Part 197's second reading: what T5's recordings allow of the winner at every speed of letting go. */
function letsGo() {
    const t = T9(), found = read(IN.voltage).found.reduce((a, x) => (x.score < a.score ? x : a)), V = T.VOLT193, of = (names) => T.fly193(read(IN.passing), read(IN.flash), names), fly = { fit: of(V.fit), held: of(V.held) };
    return { T: t, allowed: [null, "MEASURED", ...Q.faster].map((go) => ({ go, ...K9.allow197(K9.bars197(table(), go === "MEASURED" ? t : go, found), found, fly, read(IN.hold)) })) };
}
async function write() {
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/${FILE} exists -- the round is run once`); process.exit(2); }
    const stop = (why) => { throw new Error(`STOPPED (Part ${PART}'s checks): ${why}; nothing written`); }, traces = D.fly155(read(IN.traces)), speeds = X.fly171(read(IN.speeds)), whole = L.whole167(read(IN.whole)), onset = read(IN.onset), coupled = read(IN.coupled), grid = read(IN.grid), was = read(IN.candidates), K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 };
    const fly = { growths: traces.traces, curves: speeds.curves, appears: read(IN.cells).staticPct }, flyTimes = RVS.map((rv) => read(IN.looms).points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000), without = RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t), shifts = [0, traces.pixelS, -traces.pixelS], all = (xs) => Promise.all(xs);
    const p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`), timing = (looms, by) => O.times151(looms.map((c) => G.trace153(by(c), 1)), K);
    try {
        const ids = cells("ids"); if (KNOWN.length !== 1 || new Set(ids).size !== ids.length || cells("centred").length !== ids.length || cells("there").length !== ids.length || ids.some((x) => x === undefined)) stop("the detectors, or the centred cells and the placed ones, are not the registered ones");
        if (!mapsHold()) stop("a dark map is not layer193's");
        const [looms, sp, grow, growths, silent] = await all([all(RVS.slice().reverse().map((rv) => p.run("loom", { rv }))).then((xs) => xs.reverse()), all(ALL.map((v) => p.run("speed", { v }))), p.run("growth", { name: "grow" }), all(O.STEPS151.map((name) => p.run("growth", { name }))), all(O.SILENT151.map((name) => p.run("silent", { name })))]);
        lap("every stimulus walked");
        const walked = Object.fromEntries(NAMES.map((k) => [k, { speeds: Object.fromEntries(ALL.map((v, i) => [v, sp[i][k]])), looms: looms.map((q) => q[k]), grow: grow[k], growths: growths.map((q) => q[k]), silent: silent.map((q) => q[k]) }]));
        for (const k of NAMES) if (!G.peaks153(walked[k].grow, 1, { tau: 1, rise: 0 }).move.every((t) => t > 0)) stop(`${k}: a cell has no answer to the growing disc`);
        const layerOf = (k) => ({ grow: walked[k].grow, growths: walked[k].growths, speeds: Object.fromEntries(R.curves.map((v) => [v, walked[k].speeds[v]])) }), layers = Object.fromEntries(NAMES.map((k) => [k, layerOf(k)])), per = { PLAIN: 1, BEND: R.Ks.length }, parts = [0, 1, 2].map((i) => R.expos.filter((_, j) => j % 3 === i));
        const got = await all(Q.stages.slice().reverse().flatMap((stage) => NAMES.map(async (name) => {
            const arm = S.arm173(name, stage), known = name === Q.known ? was.rows.filter((x) => x.arm === arm).map((x) => ({ ...x, stage })) : null, qs = await all(parts.map((expos) => p.run("scan", { layer: layers[name], fly, name, stage, expos, known: known && known.filter((x) => expos.includes(x.expo)) })));
            if (!qs.every((q) => q.finite) || qs.reduce((n, q) => n + q.n, 0) !== R.expos.length * R.taus.length * per[stage]) stop(`${arm}: a setting is missing or not a finite number`);
            return { arm, name, n: qs.reduce((n, q) => n + q.n, 0), gap: known && { worst: Math.max(...qs.map((q) => q.gap.worst)), n: qs.reduce((n, q) => n + q.gap.n, 0) }, row: Z.least195(qs.map((q) => q.best)), alone: Object.fromEntries(["growths", "speeds", "appearing"].map((m) => [m, Math.min(...qs.map((q) => q.alone[m]))])) };
        }))), known = got.filter((g) => g.gap), gap = Math.max(...known.map((g) => g.gap.worst)), n = known.reduce((t, g) => t + g.gap.n, 0);
        if (!(gap <= Q.near && n > 0)) stop(`${Q.known} is ${gap} off Part 186's joint misses, over ${n} settings`);
        const late = Math.max(...known.map((g) => { const a = was.arms[g.arm]; return Math.max(...timing(walked[Q.known].looms, (c) => X.outputs171(c, { ...a.row, arm: "BEND", K: a.row.K ?? Infinity }, null)).map((t, i) => Math.abs(t - a.timing.times[i]))); }));
        if (!(late <= Q.loomS)) stop(`${Q.known}'s loom peaks are ${late} s off Part 186's`);
        lap("fitted, and the checks hold");
        const mine = got.filter((g) => !g.gap), arms = Object.fromEntries(await all(Q.detectors.flatMap((d) => Q.stages.map(async (stage) => {
            const k = S.arm173(d.name, stage), { row, alone } = mine.find((g) => g.arm === k), w = walked[d.name], b = { tau: row.tau, rise: 0 }, as = { ...row, arm: "BEND", K: row.K ?? Infinity }, by = (c) => X.outputs171(c, as, null), g = by(w.grow), gs = w.growths.map(by);
            const at = (cs, shiftS) => B.mean169(B.percents169(g, cs, row.tau, { shiftS }), as.K), misses = shifts.map((s) => D.miss155(at(gs, s), traces.traces)), model = X.speeds171(Object.fromEntries(ALL.map((v) => [v, by(w.speeds[v])])), as), peaks = R.fast.map((v) => model.peaks[ALL.indexOf(v)]), curves = Object.fromEntries(R.curves.map((v) => [v, model.curves[v]]));
            if (misses[0].miss !== row.growths || Math.abs(S.missSpeeds173(curves, speeds.curves) - row.speeds) > 1e-9) stop(`${k}: the scan and the traces disagree at its best setting`);
            const tops = G.peaks153(g, 1, b).move, sil = Object.fromEntries(O.SILENT151.map((name, i) => [name, B.peaksIn169(G.peaks153(by(w.silent[i]), 1, b).move, tops, as.K)])), times = timing(w.looms, by);
            return [k, { row, alone, bare: await p.run("bare", { layer: layers[d.name], fly, name: d.name, row }), misses: misses.map((q) => q.miss), traces: at(gs, 0), curves, peaks, fast: S.fast173(peaks, speeds), whole: shifts.map((s) => L.rms167(at([g], s)[0], whole.pct)), silent: sil, silence: O.readSilence151(sil, onset.without.silent, read(IN.cells)).word.replace("SILENCE ", ""), timing: { times, ...O.readTiming151(times, without, flyTimes) } }];
        }))));
        const goes = PART === "197" ? letsGo() : null, own = Object.fromEntries(await all(Q.detectors.map(async (d) => [d.name, { target: await p.run("own", { courses: walked[d.name].speeds }), stand: Z.stand195(walked[d.name].grow, walked[d.name].growths) }])));
        if (PART === "201") { const off = Q1.repeats201({ own, arms }, read(IN.patched)); if (!(off <= Q.repeats)) stop(`the voltage as it stands is ${off} off Part 200's arms`); lap(`Part 200's arms come out again within ${off}`); }
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, ...(goes ? { go: goes } : {}), registered: `brain/FLY_RETINOTOPY_RF_WIP.md Part ${PART}`, from: Object.values(IN).map((f) => `brain/${f}`), counted: ids.length, settings: mine.reduce((t, g) => t + g.n, 0), checked: `${Q.known} is within ${gap.toFixed(3)} of Part 186's joint misses over ${n} settings and within ${(1000 * late).toFixed(2)} ms of its loom peaks; the dark maps are layer193's`, own, arms, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap(`wrote brain/${FILE} -- commit it before reading it (--read)`);
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
if (isMainThread) {
    const { flags } = ASKED; if (!FILE) { console.error(`${SAY} REFUSED: --round is 195, 197, 199 or 201, not ${PART}`); process.exit(2); }
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/${FILE} does not exist -- run --write and commit it first`); process.exit(2); } const run = JSON.parse(fs.readFileSync(OUT, "utf8")), fly = { appears: read(IN.cells).staticPct, ...X.fly171(read(IN.speeds)) }; for (const line of PART === "197" ? K9.report197(run, fly, read(IN.tm), read(IN.hold)) : PART === "201" ? Q1.report201(run, fly) : Z.report195(run, fly, Q).map((l) => l.replace("PART 195", `PART ${PART}`))) console.log(line); }
    else console.log(`${SAY} Part ${PART}: would walk ${Q.detectors.length} forms of Part 194's detector and ${Q.known} under LPLC2's cells through every stimulus, fit them with the disc's appearance counted, and write brain/${FILE}. --write runs it, --read reads it.`);
}
