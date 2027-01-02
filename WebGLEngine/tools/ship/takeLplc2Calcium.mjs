// WebGLEngine/tools/ship/takeLplc2Calcium.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 157 (registered first): LPLC2's calcium compressed apart from its output, and Part 151's responses to
// things that appear fitted again through it. No exports: the library is brain/lplc2Calcium.mjs, its gate brain/lplc2Calcium-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Calcium.mjs           what it would do
//   node tools/ship/takeLplc2Calcium.mjs --write   the checks, then the run, to brain/lplc2CalciumRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Calcium.mjs --read    the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as C from "../../brain/lplc2Calcium.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Calcium]";
const IN = { traces: "klapoetke2017FigED4g.json", cells: "klapoetke2017FigED4.json", looms: "ache2019Fig4b.json", s3b: "ache2019FigS3B.json", decay: "lplc2DecayRun.json", onset: "lplc2OnsetRun.json", grid: "lplc2PopulationGfGridSigmoidRight.json",
    coupled: "lplc2PopulationGfSigmoidLc4.json", calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
const OUT = path.join(ENG, "brain", "lplc2CalciumRun.json"), RVS = P.POP.rvs, R = C.CALCIUM157, same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

let made = null;
function cells(where) {
    if (!made) {
        const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c]));
        const placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
        const cellOf = (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS);
        made = { centred: O.cellsOf151(placed, cellOf, P.POP.window, { centred: true }), there: O.cellsOf151(placed, cellOf, P.POP.frame) };
    }
    return made[where];
}
let kept = null;
const walk = (name, { form = null, g = 0, long = false, upTo = null } = {}) => G.course153(long ? D.stimulus155(name) : O.stimulus151(name), cells("centred"), { form, g, upTo });
const JOBS = {
    walk: ({ name, ...how }) => walk(name, how),
    loom: ({ rv, form, g }) => { const tl = P.loomTimeline(rv); return G.trace153(G.course153(tl, cells("there"), { W: P.POP.frame, form, g, frameOf: (k) => P.discFrame(tl.theta(k), P.POP.frame) }), 2); },
    popped: ({ deg, form, g }) => O.population151(P.popOnTimeline(deg), cells("there"), [{ form, g }])[0],
    keep: (x) => { kept = x; return true; },
    scan: ({ f }) => C.scan157(kept.grow, kept.growths, kept.fly, f),
    /** One strength of one form: the growing disc and the four held discs walked once, and every calcium's four circles read off them. */
    circles: ({ form, g, calcia, tops }) => { const grow = walk("grow", { form, g }), steps = O.STEPS151.map((s) => walk(s, { form, g, upTo: "hold" })); return calcia.map((c) => C.circles157(steps, C.grow157(grow, c, tops), c, tops)); },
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
const stop = (why) => { throw new Error(`STOPPED (Part 157's checks): ${why}; nothing written`); }, all = (xs) => Promise.all(xs);

async function write() {
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2CalciumRun.json exists -- the round is run once`); process.exit(2); }
    const fly = D.fly155(read(IN.traces)), figure = read(IN.cells), onset = read(IN.onset), before = read(IN.decay), coupled = read(IN.coupled), grid = read(IN.grid), K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 };
    const flyShares = read(IN.s3b).points.map((q) => q.lplc2ShareMv), flyTimes = RVS.map((rv) => read(IN.looms).points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000), without = RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t);
    const p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`), old = onset.forms.edge.members[0];
    try {
        // the checks, on walks with no response to things that appear
        const [grow, growths, looms0] = await all([p.run("walk", { name: "grow" }), all(O.STEPS151.map((name) => p.run("walk", { name, long: true }))), all(RVS.map((rv) => p.run("loom", { rv, form: null, g: 0 })))]), tops = C.tops157(grow);
        const missOf = (c, t = growths, o = {}) => D.miss155(C.traces157(t, C.grow157(grow, c, tops), c, tops, o), fly.traces);
        const power = missOf(R.power).miss; if (power !== before.two.misses[0] || before.two.expo !== R.power.expo || before.two.tau !== R.power.tau) stop(`the power's miss is ${power}, Part 156's ${before.two.misses[0]}`);
        if (!same(O.times151(looms0, K), without)) stop("the four peak times are not Part 97's");
        const again = (await p.run("circles", { form: "edge", g: old.g, calcia: [{ kind: "square", tau: 1.87 }], tops }))[0]; if (!same(again, old.cells.circles)) stop(`EDGE at Part 151's strength gives ${again.join(", ")}, not its committed ${old.cells.circles.join(", ")}`);
        lap("the checks hold: Part 156's miss, Part 97's peak times and Part 151's four circles, bit for bit");
        // the saturation's two constants
        await p.each("keep", { grow, growths, fly: fly.traces }); const rows = (await all(R.fs.map((f) => p.run("scan", { f })))).flat();
        if (rows.length !== R.fs.length * R.taus.length || !rows.every((r) => Number.isFinite(r.miss))) stop("a saturation is missing or not a finite number");
        const b = C.best157(rows), sat = { kind: "saturation", f: b.f, tau: b.tau }, m0 = missOf(sat); if (m0.miss !== b.miss) stop("the scan and the traces disagree at the best saturation");
        const calcium = { ...sat, misses: [m0.miss, ...[fly.pixelS, -fly.pixelS].map((shiftS) => missOf(sat, growths, { shiftS }).miss)], each: m0.each, power }; lap(`${rows.length} saturations read`);
        // the strengths: every walk serves both compressions and the band's decays
        const kinds = { saturation: sat, power: R.power }, calcia = Object.values(kinds).flatMap((c) => [c.tau, ...R.bandTaus].map((tau) => ({ ...c, tau }))), done = new Map();
        const at = (form, g) => { const k = `${form}/${g}`; if (!done.has(k)) done.set(k, p.run("circles", { form, g, calcia, tops })); return done.get(k); };
        const target = O.circles151(figure, { floor: false }), less = O.circles151(figure, { floor: true }), sides = {};
        await all(Object.keys(kinds).flatMap((kind, i) => O.ONSET151.forms.map(async (form) => {
            const from = (j) => async (gs) => (await all(gs.map((g) => at(form, g)))).map((x) => x[3 * i + j]);
            const main = await C.search157(from(0), target, R.passes), band = await all([[1, target], [2, target], [0, less]].map(([j, t]) => C.search157(from(j), t, R.bandPasses)));
            (sides[kind] = sides[kind] || { forms: {} }).forms[form] = { ...main, misses: [main.miss, ...band.map((x) => x.miss)], bandG: band.map((x) => x.g) };
        })));
        lap(`${done.size} walks of a strength are done`);
        // held out, at each fitted strength
        for (const [kind, c] of Object.entries(kinds)) for (const form of O.ONSET151.forms) {
            const q = sides[kind].forms[form], how = { form, g: q.g };
            const [gr, lng, sil, looms, popped] = await all([p.run("walk", { name: "grow", ...how }), all(O.STEPS151.map((name) => p.run("walk", { name, long: true, ...how }))), all(O.SILENT151.map((name) => p.run("walk", { name, ...how }))), all(RVS.map((rv) => p.run("loom", { rv, ...how }))), all(P.POPON122.sizes.map((deg) => p.run("popped", { deg, ...how })))]);
            const move = C.grow157(gr, c, tops), silent = C.silent157(sil, move, c, tops), miss = D.miss155(C.traces157(lng, move, c, tops), fly.traces).miss, times = O.times151(looms, K), t = O.readTiming151(times, without, flyTimes), shares = O.base151(O.shares151(popped, looms[RVS.indexOf(0.04)], K));
            if (![...Object.values(silent), miss, ...times, ...shares].every(Number.isFinite)) stop(`${kind}, ${form}: a held-out reading is not a finite number`);
            q.heldOut = { silent, silence: O.readSilence151(silent, onset.without.silent, figure).word.replace("SILENCE ", ""), growthsMiss: miss, growths: C.readGrowths157(miss, kind === "power" ? power : calcium.misses[0]), times, timingMiss: t.miss, timingWithout: t.without, timing: t.word, shares, share: O.readShare151(shares, flyShares).word };
            lap(`held out: ${kind}, ${form}`);
        }
        for (const s of Object.values(sides)) { s.form = O.better151({ edge: s.forms.edge.misses[0], area: s.forms.area.misses[0] }); const { silence, growths: gw, timing, share } = s.forms[s.form].heldOut; Object.assign(s, { silence, growths: gw, timing, share }); }
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 157", from: Object.values(IN).map((f) => `brain/${f}`), counted: tops.length, checked: "Part 156's miss, Part 97's peak times and Part 151's four circles came back bit for bit", calcium, saturation: sides.saturation, power: sides.power, rows, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2CalciumRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
function show() {
    if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2CalciumRun.json does not exist -- run --write and commit it first`); process.exit(2); }
    for (const line of C.report157(JSON.parse(fs.readFileSync(OUT, "utf8")), read(IN.cells))) console.log(line);
}
if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Calcium", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) show();
    else console.log(`${SAY} Part 157: would check Parts 97, 151 and 156, fit a saturating calcium over ${R.fs.length} x ${R.taus.length} settings, fit two forms of a response to things that appear through two calciums over ${R.gs.length} strengths and finer ones, read what is held out, and write brain/lplc2CalciumRun.json. --write runs it (about a quarter of an hour on 4 cores), --read reads it.`);
}
