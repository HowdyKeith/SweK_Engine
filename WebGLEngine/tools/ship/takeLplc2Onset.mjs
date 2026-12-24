// WebGLEngine/tools/ship/takeLplc2Onset.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 151 (registered first): a response to things that appear, fitted to LPLC2's own calcium
// (brain/klapoetke2017FigED4.json) and tested on Ache 2019's Figure S3B. No exports: the library is brain/lplc2Onset.mjs, its gate brain/lplc2Onset-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Onset.mjs           what it would do
//   node tools/ship/takeLplc2Onset.mjs --write   the checks at g = 0, then the run, to brain/lplc2OnsetRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Onset.mjs --read    the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Onset]";
const IN = { grid: "lplc2PopulationGfGridSigmoidRight.json", popped: "lplc2PopulationGfPopOn.json", coupled: "lplc2PopulationGfSigmoidLc4.json", cells: "klapoetke2017FigED4.json", s3b: "ache2019FigS3B.json", looms: "ache2019Fig4b.json", calibration: "flyLatticeCalibration48Run.json", geometry: "lplc2PopulationGeometryRun.json", territory: "lplc2PopulationTerritoryRun.json" };
const OUT = path.join(ENG, "brain", "lplc2OnsetRun.json"), RVS = P.POP.rvs, SIZES = P.POPON122.sizes, BAND = O.ONSET151.band, same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/** The right population's counted cells, each with its own arms (Parts 76 and 85), at Ache's position and centred on the stimulus. */
let made = null;
function cells() {
    if (made) return made;
    const geo = read(IN.geometry), field = P.builtCellValues(geo, read(IN.territory)).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c]));
    const cellOf = (c) => { const g = byId.get(c.bodyId); if (!g) throw new Error(`no geometry for counted right cell ${c.bodyId}`); return P.cellOptionsWith({ arms: P.perCellArms(g, geo.model.perLayer, "rule").arms, field }); };
    const placed = P.placeCellsCalibrated(read(IN.calibration), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    return (made = { there: O.cellsOf151(placed, cellOf, P.POP.frame), centred: O.cellsOf151(placed, cellOf, P.POP.window, { centred: true }) });
}
const JOBS = {
    loom: ({ rv, variants }) => O.population151(P.loomTimeline(rv), cells().there, variants),
    popped: ({ deg, variants }) => O.population151(P.popOnTimeline(deg), cells().there, variants),
    fit: ({ form, member }) => O.fit151(form, cells().centred, read(IN.cells), { band: [BAND[member]] })[0],
    asked: ({ form, g, member }) => O.cells151(form, g, cells().centred, BAND[member]),
};
if (!isMainThread) parentPort.on("message", ({ i, job, args }) => { try { parentPort.postMessage({ i, value: JOBS[job](args) }); } catch (e) { parentPort.postMessage({ i, error: e.stack }); } });

/** Jobs over a few workers, longest first as given; the answers come back in order. */
function pool(size) {
    const idle = [], waiting = []; let next = 0; const live = new Map(), workers = Array.from({ length: size }, () => new Worker(fileURLToPath(import.meta.url)));
    const give = () => { while (idle.length && waiting.length) { const w = idle.pop(), t = waiting.shift(); live.set(t.i, { ...t, w }); w.postMessage({ i: t.i, job: t.job, args: t.args }); } };
    for (const w of workers) { idle.push(w); w.on("message", ({ i, value, error }) => { const t = live.get(i); live.delete(i); idle.push(w); error ? t.no(new Error(error)) : t.yes(value); give(); }); w.on("error", (e) => { for (const t of live.values()) if (t.w === w) t.no(e); }); }
    return { run: (job, args) => new Promise((yes, no) => { waiting.push({ i: next++, job, args, yes, no }); give(); }), end: () => Promise.all(workers.map((w) => w.terminate())) };
}
const stop = (why) => { console.error(`${SAY} STOPPED (Part 151's checks): ${why}; nothing written`); process.exit(1); };

async function write() {
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2OnsetRun.json exists -- the round is run once`); process.exit(2); }
    const grid = read(IN.grid), pop = read(IN.popped), coupled = read(IN.coupled), fly = read(IN.cells), s3b = read(IN.s3b), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el), K = { fit: grid.fit, sv: grid.sv, delay: P.DELAY59 };
    if (!pos || grid.delay !== P.DELAY59 || pop.scale !== pos.scale || s3b.points.map((q) => q.deg).join() !== SIZES.join()) stop("the committed runs and the figure do not agree (position, delay, scale or sizes)");
    const p = pool(Math.max(1, Math.min(4, os.cpus().length))), t0 = Date.now(), lap = (what) => console.log(`${SAY} ${what} (${Math.round((Date.now() - t0) / 1000)} s)`), all = (xs) => Promise.all(xs), NONE = { form: null, g: 0 };
    try {
        // the checks, with no response: every committed trace again, frame for frame, and Part 97's peak times
        const [base, still] = await all([all(RVS.map((rv) => p.run("loom", { rv, variants: [NONE] }))), all(SIZES.map((deg) => p.run("popped", { deg, variants: [NONE] })))]), looms0 = base.map((x) => x[0]);
        RVS.forEach((rv, i) => { if (!same(looms0[i], pos.population.find((q) => q.rv === rv).trace)) stop(`the r/v ${rv * 1000} ms loom is not Part 102's`); });
        SIZES.forEach((deg, i) => { if (!same(still[i][0], pop.rows.find((q) => q.deg === deg).trace)) stop(`the ${deg} degree popped disc is not Part 122's`); });
        const times0 = O.times151(looms0, K); if (!same(times0, RVS.map((rv) => coupled.rows.find((q) => q.rv === rv).peak.t))) stop("the four peak times are not Part 97's");
        const shares0 = O.shares151(still.map((x) => x[0]), looms0[RVS.indexOf(0.04)], K); lap("the checks at g = 0 hold: the four looms and the six popped discs frame for frame, the four peak times");
        const without = await p.run("asked", { form: null, g: 0, member: 0 });
        // the fits: two forms, five calciums
        const at = O.ONSET151.forms.flatMap((form) => BAND.map((_, member) => ({ form, member }))), fits = await all(at.map((x) => p.run("fit", x))); lap("the fits are done");
        const variants = at.map((x, i) => ({ form: x.form, g: fits[i].g })), units = O.ONSET151.forms.map((form) => ({ form, g: 1 }));
        const [asked, looms, popped] = await all([all(at.map((x, i) => p.run("asked", { ...x, g: fits[i].g }))), all([...RVS].reverse().map((rv) => p.run("loom", { rv, variants }))).then((x) => x.reverse()), all(SIZES.map((deg) => p.run("popped", { deg, variants: [...units, ...variants] })))]);
        lap("the cells, the looms and the popped discs are done");
        // what S3B would ask, form by form: the r/v 40 ms loom at each g tried, in chunks over the workers
        const trace40 = async (form, gs) => (await all([0, 1, 2, 3].map((c) => p.run("loom", { rv: 0.04, variants: gs.filter((_, i) => i % 4 === c).map((g) => ({ form, g })) })))).reduce((out, part, c) => { part.forEach((t, j) => { out[4 * j + c] = t; }); return out; }, []);
        const forms = {};
        for (const [f, form] of O.ONSET151.forms.entries()) {
            const unit = popped.map((x) => x[f]), mine = at.map((x, i) => [x, i]).filter(([x]) => x.form === form).map(([, i]) => i);
            const runs = mine.map((i) => { const L4 = looms.map((x) => x[i]), held = popped.map((x) => x[units.length + i]); return { shares: O.shares151(held, L4[RVS.indexOf(0.04)], K), times: O.times151(L4, K), looms: L4, popped: held }; });
            const ask = await O.ask151(fits[mine[0]].g || 1, unit, (gs) => trace40(form, gs), s3b.points.map((q) => q.lplc2ShareMv), K), asks = await all(BAND.map((_, member) => p.run("asked", { form, g: ask.g, member })));
            forms[form] = { unit, ask, members: mine.map((i, member) => ({ ...fits[i], cells: { ...asked[i], grow: undefined }, scale: runs[member].shares.scale, shares: O.base151(runs[member].shares), others: member ? undefined : runs[0].shares.rows.map((r) => ({ div: r.div.share, sub: r.sub.share, none: r.none.share })), times: runs[member].times, looms: member ? undefined : runs[0].looms, popped: member ? undefined : runs[0].popped, implied: asks[member].circles })) };
            lap(`${form}: what S3B would ask is done`);
        }
        fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 151", from: Object.values(IN).map((f) => `brain/${f}`), flySha256: { klapoetke: fly.sha256, ache: s3b.pdfSha256 }, counted: cells().there.length, checked: { looms: looms0.map((t) => t.length), popped: SIZES.length, times: times0 }, delay: K.delay, fit: K.fit, sv: K.sv, without: { silent: without.silent, times: times0, shares: O.base151(shares0) }, forms }, null, 1) + "\n");
        lap("wrote brain/lplc2OnsetRun.json -- commit it before reading it (--read)");
    } finally { await p.end(); }
}

function show() {
    if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2OnsetRun.json does not exist -- run --write and commit it first`); process.exit(2); }
    for (const line of O.report151(JSON.parse(fs.readFileSync(OUT, "utf8")), { cells: read(IN.cells), s3b: read(IN.s3b), looms: read(IN.looms) })) console.log(line);
}

if (isMainThread) {
    const { flags } = parseOrExit("takeLplc2Onset", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) show();
    else console.log(`${SAY} Part 151: would check, with no response to things that appear, that the four looms and six popped discs are the committed ones frame for frame; fit the two forms (${O.ONSET151.forms.join(", ")}) to brain/${IN.cells}'s four circles under ${BAND.length} calciums; run the cells, the looms and Figure S3B's discs at each fit; and write brain/lplc2OnsetRun.json. Pass --write to run (once: the round is registered), then --read.`);
}
