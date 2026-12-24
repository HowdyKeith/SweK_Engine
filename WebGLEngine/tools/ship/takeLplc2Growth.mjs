// WebGLEngine/tools/ship/takeLplc2Growth.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 153 (registered first): why the model's LPLC2 cells answer the middle of a disc's growth and
// little of its beginning or end, and whether one change to the cell mends it. No exports: the library is brain/lplc2Growth.mjs, its gate brain/lplc2Growth-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Growth.mjs           what it would do
//   node tools/ship/takeLplc2Growth.mjs --write   the checks, then the run, to brain/lplc2GrowthRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Growth.mjs --read    the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Growth]";
const IN = { cells: "klapoetke2017FigED4.json", looms: "ache2019Fig4b.json", onset: "lplc2OnsetRun.json", grid: "lplc2PopulationGfGridSigmoidRight.json", coupled: "lplc2PopulationGfSigmoidLc4.json",
    calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
const OUT = path.join(ENG, "brain", "lplc2GrowthRun.json"), RVS = P.POP.rvs, BAND = G.GROWTH153.band, same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/** The right population's counted cells at a knob setting: centred on the stimulus (Klapoetke's experiment) and at their own places (the looms). */
let base = null;
function cellsAt(at, where) {
    if (!base) {
        const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c]));
        const placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
        base = { placed, field, armsOf: (c) => { const g = byId.get(c.bodyId); if (!g) throw new Error(`no geometry for counted right cell ${c.bodyId}`); return P.perCellArms(g, geo.model.perLayer, "rule").arms; } };
    }
    const cellOf = (c) => G.cellOptionsFor153(base.armsOf(c), base.field, at);
    return where === "centred" ? O.cellsOf151(base.placed, cellOf, P.POP.window, { centred: true }) : O.cellsOf151(base.placed, cellOf, P.POP.frame);
}
const stepCourses = (cells) => G.GROWTH153.steps.map((s) => G.course153(O.stimulus151(s), cells));
const JOBS = {
    /** One setting: the growing disc and the four growths walked once, then every exponent and calcium read off the kept sums. */
    ends: ({ at }) => {
        const cells = cellsAt(at, "centred"), grow = G.course153(O.stimulus151("grow"), cells), steps = stepCourses(cells), rows = [];
        for (const expo of G.GROWTH153.expos) BAND.forEach((b, member) => { const r = G.endsAt153(grow, steps, expo, b); rows.push({ expo, member, ends: r.ends, circles: r.circles, noAnswer: r.noAnswer }); });
        return rows;
    },
    /** One setting's five silent stimuli, as a per cent of its growing disc, at one exponent and calcium. */
    silent: ({ at, expo, member }) => {
        const cells = cellsAt(at, "centred"), grow = G.peaks153(G.course153(O.stimulus151("grow"), cells), expo, BAND[member]);
        return G.silentAt153(G.GROWTH153.silent.map((s) => G.course153(O.stimulus151(s), cells)), grow.move, expo, BAND[member]);
    },
    /** One loom's population trace at a setting and exponent. */
    loom: ({ at, rv, expo }) => { const tl = P.loomTimeline(rv); return G.trace153(G.course153(tl, cellsAt(at, "there"), { W: P.POP.frame, frameOf: (k) => P.discFrame(tl.theta(k), P.POP.frame) }), expo); },
    /** The checks, Part 151's own way: the four growths' ends and the five silent stimuli at the knobs as they stand, exponent 2, the first calcium. */
    asPart151: () => {
        const cells = cellsAt(G.AS_IT_STANDS, "centred"), v = [{ form: null, g: 0, calcium: [BAND[0]] }], one = (name) => O.centred151(O.stimulus151(name), cells, v)[0][0];
        const grow = one("grow").move;
        return { ends: G.GROWTH153.steps.map((s) => O.percent151(one(s).end, grow)), silent: Object.fromEntries(G.GROWTH153.silent.map((s) => [s, O.percent151(one(s).move, grow)])) };
    },
};
if (!isMainThread) parentPort.on("message", ({ i, job, args }) => { try { parentPort.postMessage({ i, value: JOBS[job](args) }); } catch (e) { parentPort.postMessage({ i, error: e.stack }); } });

/** Jobs over a few workers, in the order given; the answers come back in order. */
function pool(size) {
    const idle = [], waiting = []; let next = 0; const live = new Map(), workers = Array.from({ length: size }, () => new Worker(fileURLToPath(import.meta.url)));
    const give = () => { while (idle.length && waiting.length) { const w = idle.pop(), t = waiting.shift(); live.set(t.i, { ...t, w }); w.postMessage({ i: t.i, job: t.job, args: t.args }); } };
    for (const w of workers) { idle.push(w); w.on("message", ({ i, value, error }) => { const t = live.get(i); live.delete(i); idle.push(w); error ? t.no(new Error(error)) : t.yes(value); give(); }); w.on("error", (e) => { for (const t of live.values()) t.no(e); }); }
    return { run: (job, args) => new Promise((yes, no) => { waiting.push({ i: next++, job, args, yes, no }); give(); }), end: () => Promise.all(workers.map((w) => w.terminate())) };
}
const stop = (why) => { console.error(`${SAY} STOPPED (Part 153's checks): ${why}; nothing written`); process.exit(1); };

async function write() {
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2GrowthRun.json exists -- the round is run once`); process.exit(2); }
    const fly = G.flyEnds153(read(IN.cells)), onset = read(IN.onset), coupled = read(IN.coupled), grid = read(IN.grid);
    const K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 }, flyTimes = RVS.map((rv) => read(IN.looms).points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000);
    const without = RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t);
    if (onset.registered !== "brain/FLY_RETINOTOPY_RF_WIP.md Part 151" || !onset.without || !onset.without.silent) stop("brain/lplc2OnsetRun.json is not Part 151's run with its no-response silent stimuli");
    const list = G.settings153(), p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`);
    try {
        for (const s of list) cellsAt(s.at, "centred");   // every setting's cells must compile inside the cell's window
        lap(`${list.length} settings compile inside the window`);
        const [mine, theirs] = await Promise.all([p.run("ends", { at: G.AS_IT_STANDS }), p.run("asPart151", {})]);
        const asIs = mine.find((r) => r.expo === G.GROWTH153.expoNow && r.member === 0);
        if (!same(asIs.ends, theirs.ends)) stop(`the four ends differ from Part 151's own path (${asIs.ends.join(", ")} against ${theirs.ends.join(", ")})`);
        const sil = await p.run("silent", { at: G.AS_IT_STANDS, expo: G.GROWTH153.expoNow, member: 0 });
        if (!same(G.GROWTH153.silent.map((s) => sil[s]), G.GROWTH153.silent.map((s) => onset.without.silent[s]))) stop("the five silent stimuli are not Part 151's committed ones");
        lap(`the checks hold: the ends ${asIs.ends.map((x) => x.toFixed(2)).join(", ")} are Part 151's bit for bit, and so are the silent stimuli`);
        const rest = await Promise.all(list.slice(1).map((s) => p.run("ends", { at: s.at })));
        const rows = [{ s: list[0], r: mine }, ...rest.map((r, i) => ({ s: list[i + 1], r }))].flatMap(({ s, r }) => r.map((x) => ({ knob: s.knob, f: s.f, at: s.at, ...x })));
        if (!rows.every((r) => r.ends.every((x) => Number.isFinite(x)) && r.circles.every((x) => Number.isFinite(x)))) stop("a setting gave something that is not a finite number");
        lap(`${rows.length} readings over ${list.length} settings`);
        // held out: the settings that fit, at most the three whose miss is smallest
        const first = rows.filter((r) => r.member === 0).map((r) => ({ ...r, ...G.readEnds153(r.ends, fly) }));
        const fits = first.filter((r) => r.word === "FITS").sort((a, b) => a.miss - b.miss).slice(0, G.GROWTH153.held);
        const heldOut = [];
        for (const h of fits) {
            const [silent, looms] = await Promise.all([p.run("silent", { at: h.at, expo: h.expo, member: h.member }), Promise.all(RVS.map((rv) => p.run("loom", { at: h.at, rv, expo: h.expo })))]);
            const times = O.times151(looms, K), t = O.readTiming151(times, without, flyTimes);
            heldOut.push({ knob: h.knob, f: h.f, at: h.at, expo: h.expo, miss: h.miss, ends: h.ends, circles: h.circles, silent,
                silence: O.readSilence151(silent, onset.without.silent, read(IN.cells)).word, times, timingMiss: t.miss, timingWithout: t.without, timing: t.word });
            lap(`held out: p ${h.expo} ${h.knob} ${h.f}`);
        }
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 153", from: Object.values(IN).map((f) => `brain/${f}`), counted: cellsAt(G.AS_IT_STANDS, "centred").length,
            settings: list.length, checked: `the four ends and the five silent stimuli are Part 151's bit for bit`, asItStands: { ends: asIs.ends, circles: asIs.circles }, rows: rows.map(({ at, ...r }) => r), heldOut, seconds: Math.round((Date.now() - t0) / 1000) }));
        lap("wrote brain/lplc2GrowthRun.json -- commit it before reading it (--read)");
    } finally { await p.end(); }
}

function show() {
    if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2GrowthRun.json does not exist -- run --write and commit it first`); process.exit(2); }
    for (const line of G.report153(JSON.parse(fs.readFileSync(OUT, "utf8")), { cells: read(IN.cells) })) console.log(line);
}

if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Growth", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) show();
    else console.log(`${SAY} Part 153: would check that the four growths' ends and the five silent stimuli at the knobs as they stand are Part 151's bit for bit, then walk ${G.settings153().length} knob settings (${Object.keys(G.GROWTH153.knobs).join(", ")}) and read every one at ${G.GROWTH153.expos.length} exponents and ${BAND.length} calciums, then run the settings that fit (at most ${G.GROWTH153.held}) against the five silent stimuli, the four looms' peak times and panel h's circles; --write does it and writes brain/lplc2GrowthRun.json once`);
}
