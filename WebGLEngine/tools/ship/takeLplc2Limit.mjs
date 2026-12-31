// WebGLEngine/tools/ship/takeLplc2Limit.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 159 (registered first): one limit on each local motion signal the model's LPLC2 cells read, fitted to the
// whole time courses of Klapoetke et al. 2017's four partial growths. No exports: the library is brain/lplc2Limit.mjs, its gate brain/lplc2Limit-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Limit.mjs           what it would do
//   node tools/ship/takeLplc2Limit.mjs --write   the checks, then the run, to brain/lplc2LimitRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Limit.mjs --read    the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as L from "../../brain/lplc2Limit.mjs";
import * as C from "../../brain/lplc2Calcium.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Limit]";
const IN = { traces: "klapoetke2017FigED4g.json", cells: "klapoetke2017FigED4.json", looms: "ache2019Fig4b.json", s3b: "ache2019FigS3B.json", decay: "lplc2DecayRun.json", onset: "lplc2OnsetRun.json", grid: "lplc2PopulationGfGridSigmoidRight.json",
    coupled: "lplc2PopulationGfSigmoidLc4.json", calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
const OUT = path.join(ENG, "brain", "lplc2LimitRun.json"), RVS = P.POP.rvs, R = L.LIMIT159, same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), all = (xs) => Promise.all(xs);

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
const lim = (k) => (k === null ? Infinity : k);   // JSON and the messages carry a limit without end as null
const walk = (name, k, { form = null, g = 0, long = false, upTo = null } = {}) => L.course159(long ? D.stimulus155(name) : O.stimulus151(name), cells("centred"), lim(k), { form, g, upTo });
const JOBS = {
    walk: ({ name, k, ...how }) => walk(name, k, how),
    /** One limit: the growing disc and the four growths walked once, and every exponent's and decay's miss read off them. */
    fit: ({ k, fly }) => L.scan159(walk("grow", k), O.STEPS151.map((s) => walk(s, k, { long: true })), fly, lim(k)),
    loom: ({ rv, k, expo, form, g }) => { const tl = P.loomTimeline(rv); return G.trace153(L.course159(tl, cells("there"), lim(k), { W: P.POP.frame, form, g, frameOf: (t) => P.discFrame(tl.theta(t), P.POP.frame) }), expo); },
    popped: ({ deg, k, expo, form, g }) => { const tl = P.popOnTimeline(deg); return G.trace153(L.course159(tl, cells("there"), lim(k), { W: P.POP.frame, form, g, frameOf: (t) => P.discFrame(tl.theta(t), P.POP.frame) }), expo); },
    circles: ({ k, form, g, calcia }) => { const grow = walk("grow", k, { form, g }), steps = O.STEPS151.map((s) => walk(s, k, { form, g, upTo: "hold" })); return calcia.map((c) => L.circles159(steps, grow, c)); },
    above: ({ ks }) => L.above159(O.stimulus151("grow"), ks),
};
if (!isMainThread) parentPort.on("message", ({ i, job, args }) => { try { parentPort.postMessage({ i, value: JOBS[job](args) }); } catch (e) { parentPort.postMessage({ i, error: e.stack }); } });

/** Jobs over a few workers; `run` gives one job to whichever is free. */
function pool(size) {
    const workers = Array.from({ length: size }, () => new Worker(fileURLToPath(import.meta.url))), live = new Map(), idle = [...workers], waiting = []; let next = 0;
    const send = (w, t) => { live.set(t.i, t); w.postMessage({ i: t.i, job: t.job, args: t.args }); }, give = () => { while (idle.length && waiting.length) send(idle.pop(), waiting.shift()); };
    const made = (job, args, free) => { const t = { i: next++, job, args, free }; t.done = new Promise((yes, no) => { t.yes = yes; t.no = no; }); return t; };
    for (const w of workers) { w.on("message", ({ i, value, error }) => { const t = live.get(i); live.delete(i); if (t.free) idle.push(w); error ? t.no(new Error(error)) : t.yes(value); give(); }); w.on("error", (e) => { for (const t of live.values()) t.no(e); }); }
    return { run: (job, args) => { const t = made(job, args, true); waiting.push(t); give(); return t.done; }, end: () => Promise.all(workers.map((w) => w.terminate())) };
}
const stop = (why) => { throw new Error(`STOPPED (Part 159's checks): ${why}; nothing written`); };

async function write() {
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2LimitRun.json exists -- the round is run once`); process.exit(2); }
    const fly = D.fly155(read(IN.traces)), figure = read(IN.cells), onset = read(IN.onset), before = read(IN.decay), coupled = read(IN.coupled), grid = read(IN.grid), K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 };
    const flyShares = read(IN.s3b).points.map((q) => q.lplc2ShareMv), flyTimes = RVS.map((rv) => read(IN.looms).points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000), without = RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t);
    const p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (w) => console.log(`${SAY} ${w} (${Math.round((Date.now() - t0) / 1000)} s)`);
    const timing = (looms) => { const times = O.times151(looms, K), t = O.readTiming151(times, without, flyTimes); return { times, timingMiss: t.miss, timingWithout: t.without, timing: t.word }; }, quiet = (s) => O.readSilence151(s, onset.without.silent, figure).word.replace("SILENCE ", "");
    try {
        const [free, looms0] = await all([p.run("fit", { k: null, fly: fly.traces }), all(RVS.map((rv) => p.run("loom", { rv, k: null, expo: 2, form: null, g: 0 })))]);
        for (const r of free) { const was = before.rows.find((x) => x.expo === r.expo && x.tau === r.tau && x.rise === 0); if (!was || was.miss !== r.miss) stop(`with no limit p ${r.expo}, decay ${r.tau} misses by ${r.miss}, Part 155's by ${was && was.miss}`); }
        if (free.length !== R.expos.length * R.taus.length || !same(O.times151(looms0, K), without)) stop("the four peak times with no limit are not Part 97's");
        lap("the checks hold: with no limit, 135 misses are Part 155's and the four peak times Part 97's, bit for bit");
        const rows = (await all(R.ks.map((k) => p.run("fit", { k, fly: fly.traces })))).flat(); lap(`${R.ks.length} limits walked`);
        const first = L.arms159(rows), more = [...new Set([first.limit, first.exponent].flatMap((b) => L.next159(rows, b)))]; rows.push(...(await all(more.map((k) => p.run("fit", { k, fly: fly.traces })))).flat());
        if (rows.length !== (R.ks.length + more.length) * free.length || !rows.every((r) => Number.isFinite(r.miss))) stop("a setting is missing or not a finite number"); lap(`${more.length} finer limits walked`);
        const best = L.arms159(rows), above = await p.run("above", { ks: [best.limit.k, best.exponent.k] }), target = O.circles151(figure, { floor: false }), less = O.circles151(figure, { floor: true }), arms = {};
        for (const [j, name] of ["limit", "exponent"].entries()) {
            const { k, expo, tau, miss } = best[name], c = { kind: "power", expo, tau }, calcia = [tau, ...R.bandTaus].map((t) => ({ ...c, tau: t }));
            const [grow, growths, silents, looms] = await all([p.run("walk", { name: "grow", k }), all(O.STEPS151.map((s) => p.run("walk", { name: s, k, long: true }))), all(O.SILENT151.map((s) => p.run("walk", { name: s, k }))), all(RVS.map((rv) => p.run("loom", { rv, k, expo, form: null, g: 0 })))]);
            const tops = C.tops157(grow), move = C.grow157(grow, c, tops), m = D.miss155(C.traces157(growths, move, c, tops), fly.traces); if (m.miss !== miss) stop(`the scan and the traces disagree at ${name}'s best`);
            const moved = [fly.pixelS, -fly.pixelS].map((shiftS) => D.miss155(C.traces157(growths, move, c, tops, { shiftS }), fly.traces).miss), silent = C.silent157(silents, move, c, tops);
            const arm = { k, expo, tau, misses: [miss, ...moved], each: m.each, ends: G.endsAt153(grow, growths, expo, { tau, rise: 0 }).ends, above: above[j], silent, silence: quiet(silent), ...timing(looms), forms: {} }; lap(`${name}: the growths, the silent stimuli and the looms are read`);
            const done = new Map(), at = (form, g) => { const key = `${form}/${g}`; if (!done.has(key)) done.set(key, p.run("circles", { k, form, g, calcia })); return done.get(key); };
            await all(O.ONSET151.forms.map(async (form) => {
                const from = (q) => async (gs) => (await all(gs.map((g) => at(form, g)))).map((x) => x[q]), search = { gs: R.gs, between: R.between };
                const main = await C.search157(from(0), target, R.passes, search), band = await all([[1, target], [2, target], [0, less]].map(([q, t]) => C.search157(from(q), t, R.bandPasses, search)));
                arm.forms[form] = { ...main, misses: [main.miss, ...band.map((x) => x.miss)], bandG: band.map((x) => x.g) };
                if (!arm.forms[form].misses.every(Number.isFinite)) stop(`${name}, ${form}: at no strength of the response does every cell answer the growing disc`);
            }));
            for (const form of O.ONSET151.forms) arm.forms[form].silenced = (await all([...done].filter(([key]) => key.startsWith(`${form}/`)).map(([, x]) => x))).filter((x) => x[0].includes(Infinity)).length;
            arm.form = O.better151({ edge: arm.forms.edge.misses[0], area: arm.forms.area.misses[0] }); lap(`${name}: ${done.size} strengths of a response are walked`);
            const how = { k, form: arm.form, g: arm.forms[arm.form].g };
            const [gr, lng, sil, lms, popped] = await all([p.run("walk", { name: "grow", ...how }), all(O.STEPS151.map((s) => p.run("walk", { name: s, long: true, ...how }))), all(O.SILENT151.map((s) => p.run("walk", { name: s, ...how }))), all(RVS.map((rv) => p.run("loom", { rv, expo, ...how }))), all(P.POPON122.sizes.map((deg) => p.run("popped", { deg, expo, ...how })))]);
            const tp = C.tops157(gr), mv = C.grow157(gr, c, tp), s2 = C.silent157(sil, mv, c, tp), g2 = D.miss155(C.traces157(lng, mv, c, tp), fly.traces).miss, shares = O.base151(O.shares151(popped, lms[RVS.indexOf(0.04)], K));
            arm.with = { silent: s2, silence: quiet(s2), growthsMiss: g2, growths: C.readGrowths157(g2, miss), ...timing(lms), shares, share: O.readShare151(shares, flyShares).word };
            if (![...arm.misses, ...arm.ends, arm.above, ...arm.times, ...Object.values(silent), ...Object.values(s2), g2, ...arm.with.times, ...shares].every(Number.isFinite)) stop(`${name}: a reading is not a finite number`);
            arms[name] = arm; lap(`${name}: done`);
        }
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 159", from: Object.values(IN).map((f) => `brain/${f}`), counted: cells("centred").length, checked: "with no limit, 135 misses are Part 155's and the four peak times Part 97's, bit for bit", ...arms, rows, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
        lap("wrote brain/lplc2LimitRun.json -- commit it before reading it (--read)");
    } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } finally { await p.end(); }
}
function show() {
    if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2LimitRun.json does not exist -- run --write and commit it first`); process.exit(2); }
    for (const line of L.report159(JSON.parse(fs.readFileSync(OUT, "utf8")), read(IN.cells))) console.log(line);
}
if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Limit", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) show();
    else console.log(`${SAY} Part 159: would check Parts 97 and 155 with no limit, walk ${R.ks.length} limits and finer ones against the fly's traces, read what is held out, fit two forms of a response to things that appear, and write brain/lplc2LimitRun.json. --write runs it (about twenty minutes on 4 cores), --read reads it.`);
}
