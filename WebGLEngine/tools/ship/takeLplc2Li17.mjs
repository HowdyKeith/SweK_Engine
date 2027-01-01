// WebGLEngine/tools/ship/takeLplc2Li17.mjs -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it runs a round once; its library is brain/lplc2Li17.mjs, whose gate reads the committed run back)
//
//   node tools/ship/takeLplc2Li17.mjs             what the round is
//   node tools/ship/takeLplc2Li17.mjs --write     Part 209: an inhibition like Li17's at every strength, on four workers, once, to brain/lplc2Li17Run.json
//   node tools/ship/takeLplc2Li17.mjs --read      the readings, from that file
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as L from "../../brain/lplc2Li17.mjs";
import * as N from "../../brain/lplc2Inputs.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";
import * as X from "../../brain/lplc2Release.mjs";
import * as B from "../../brain/lplc2SideBySide.mjs";
import * as V from "../../brain/lplc2Ways.mjs";
import * as Z from "../../brain/lplc2OnT5.mjs";
import * as Q from "../../brain/t5Patched.mjs";
import * as T from "../../brain/t5Voltage.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), at = (f) => path.join(ENG, "brain", f), read = (f) => JSON.parse(fs.readFileSync(at(f), "utf8")), SAY = "[takeLplc2Li17]", OUT = "lplc2Li17Run.json", R = L.LI17209, S5 = B.SIDE205;
const fly = () => B.fly205(read("klapoetke2017FigED4.json"), read("klapoetke2017FigED4g.json"), X.fly171(read("klapoetke2017FigED3.json")).peaks);
const table = () => N.t5of175(read("arenz2017T5.json")).filters, placed = () => P.placeCellsCalibrated(read("flyLatticeCalibration48Run.json"), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
const under = () => { const p = read("gruntman2019T5Passing.json"), f = read("gruntman2019T5Flash.json"); return Q.under199(read("t5PatchedRun.json"), table(), read("kohn2021TmFlash.json").cells, Q.fly199(p, f, read("gruntman2019T5Hold.json")), T.fly193(p, f, T.VOLT193.held)); };
/** The right population's counted cells as they stand, centred on the stimulus: Part 205's. */
function cells() {
    const geo = read("lplc2PopulationGeometryRun.json"), field = P.builtCellValues(geo, read("lplc2PopulationTerritoryRun.json")).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c]));
    return O.cellsOf151(placed(), (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS), P.POP.window, { centred: true });
}
const JOBS = {
    walk({ kind, of, sigmas }) {
        const u = under(), ways = V.detectors201(u), d = B.detectors205(ways).filter((x) => R.bases.includes(x.name)), used = new Set(d.flatMap((x) => [x.arr.X, x.arr.Y, x.arr.Z])), stim = () => (kind === "growth" ? D.stimulus155(of) : X.stimulus171(of)), every = kind === "growth" ? S5.every.growth : S5.every[of] ?? 1;
        const got = Z.walk195(stim(), cells(), { filters: Object.fromEntries(Object.entries(u.filters).filter(([k]) => used.has(k))), detectors: d, every }); return { got, pools: L.pool209(stim(), { filters: { VOLTAGE: Q.patched199(table(), read("kohn2021TmFlash.json").cells).control.Tm4, IMAGED: table().control.Tm4 }, sigmas, every }) };
    },
    scan: ({ layer, pools, way }) => L.scan209(layer, pools, way, fly()),
};
/** Jobs over four workers, each answer in its job's place. */
async function pool(jobs) {
    const ws = Array.from({ length: 4 }, () => new Worker(fileURLToPath(import.meta.url))), got = []; let next = 0;
    try { await Promise.all(ws.map((w) => new Promise((yes, no) => { let now; const give = () => { now = next++; if (now < jobs.length) w.postMessage(jobs[now]); else yes(); }; w.on("message", (m) => { got[now] = m; give(); }); w.on("error", no); give(); }))); } finally { await Promise.all(ws.map((w) => w.terminate())); } return got;
}
async function write() {
    if (fs.existsSync(at(OUT))) { console.error(`${SAY} REFUSED: brain/${OUT} exists -- the round is run once`); process.exit(2); }
    const t0 = Date.now(), lap = () => Math.round((Date.now() - t0) / 1000), stop = (why) => { console.error(`${SAY} STOPPED: ${why}; nothing written`); process.exit(1); };
    const field = L.field209(JSON.parse(fs.readFileSync(path.join(ENG, "vendor/male-cns/lc-inhibition.json"), "utf8")).inputs.LPLC2.inhib, new Map(placed().map((c) => [c.bodyId, c]))), sigma = Math.SQRT2 * field.s, sigmas = R.widths.map((w) => w * sigma); if (!(sigma > 0)) stop("no spread");
    const stims = [...[2.5, 5, 10, 50, 100, 200].map((of) => ({ kind: "speed", of })), { kind: "growth", of: "grow" }, ...O.STEPS151.map((of) => ({ kind: "growth", of }))], walked = await pool(stims.map((args) => ({ job: "walk", args: { ...args, sigmas } }))), of = (s) => walked[stims.findIndex((x) => x.of === s)]; console.log(`${SAY} every stimulus walked (${lap()} s)`);
    const shape = (f) => ({ grow: f(of("grow")), growths: O.STEPS151.map((s) => f(of(s))), speeds: Object.fromEntries([S5.ref, ...S5.speeds].map((v) => [v, f(of(v))])) }), layers = Object.fromEntries(R.bases.map((b) => [b, shape((w) => w.got[b])])), was = read("lplc2SideBySideRun.json").numbers, flat = (x) => [...x.appear, ...x.grow, ...x.speed], alone = {};
    for (const b of R.bases) { alone[b] = B.numbers205(layers[b], S5.taus[0]); if (flat(alone[b]).some((v, i) => !(Math.abs(v - flat(was[b][0])[i]) <= R.repeats * Math.max(1, v)))) stop(`${b} alone is not Part 206's`); }
    if (of("grow").pools.VOLTAGE[0].every((v, k) => v === of("grow").pools.IMAGED[0][k])) stop("the two forms of Tm4 are one");
    const arms = R.widths.flatMap((width, i) => R.bases.flatMap((base) => R.forms.flatMap((form) => R.ways.map((way) => ({ base, form, way, width, i }))))), rows = await pool(arms.map((a) => ({ job: "scan", args: { layer: layers[a.base], pools: shape((w) => w.pools[a.form][a.i]), way: a.way } })));
    if (!rows.flat().every((q) => q.separations.every(Number.isFinite) && flat(q.numbers).every(Number.isFinite))) stop("a number is not finite");
    fs.writeFileSync(at(OUT), JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 209", counted: layers.SUM.grow.s.length, seconds: lap(), field, sigma, alone, arms: Object.fromEntries(arms.map(({ i, ...a }, j) => [`${a.base} ${a.way} ${a.form} x${a.width}`, { ...a, rows: rows[j] }])) }) + "\n"); console.log(`${SAY} wrote brain/${OUT}; the checks held; commit it unread (${lap()} s)`);
}
if (!isMainThread) parentPort.on("message", ({ job, args }) => parentPort.postMessage(JOBS[job](args)));
else {
    const { flags } = parseOrExit("takeLplc2Li17", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(at(OUT))) { console.error(`${SAY} brain/${OUT} does not exist -- run --write and commit it first`); process.exit(2); } console.log(L.report209(read(OUT), fly()).join("\n")); }
    else console.log(`${SAY} Part 209: would put an inhibition like Li17's on ${R.bases.length} drives, ${R.forms.length} forms, ${R.ways.length} ways, ${R.widths.length} widths and ${R.ks.length} strengths. --write runs it, --read reads it.`);
}
