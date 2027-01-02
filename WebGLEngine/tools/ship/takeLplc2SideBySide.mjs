// WebGLEngine/tools/ship/takeLplc2SideBySide.mjs -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it runs a round once; its library is brain/lplc2SideBySide.mjs, whose gate reads the committed run back)
//
//   node tools/ship/takeLplc2SideBySide.mjs             what the round is
//   node tools/ship/takeLplc2SideBySide.mjs --write     Part 205: eleven readings of T5's voltages on discs that appear and discs that grow, on four workers, once, to brain/lplc2SideBySideRun.json
//   node tools/ship/takeLplc2SideBySide.mjs --read      the readings, from that file
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as G from "../../brain/lplc2Growth.mjs";
import * as N from "../../brain/lplc2Inputs.mjs";
import * as O from "../../brain/lplc2Onset.mjs";
import * as P from "../../brain/lplc2Population.mjs";
import * as X from "../../brain/lplc2Release.mjs";
import * as B from "../../brain/lplc2SideBySide.mjs";
import * as V from "../../brain/lplc2Ways.mjs";
import * as Z from "../../brain/lplc2OnT5.mjs";
import * as Q from "../../brain/t5Patched.mjs";
import * as T from "../../brain/t5Voltage.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), at = (f) => path.join(ENG, "brain", f), read = (f) => JSON.parse(fs.readFileSync(at(f), "utf8")), SAY = "[takeLplc2SideBySide]", OUT = "lplc2SideBySideRun.json", R = B.SIDE205;
const fly = () => B.fly205(read("klapoetke2017FigED4.json"), read("klapoetke2017FigED4g.json"), X.fly171(read("klapoetke2017FigED3.json")).peaks);
function detectors() {
    const p = read("gruntman2019T5Passing.json"), f = read("gruntman2019T5Flash.json"), under = Q.under199(read("t5PatchedRun.json"), N.t5of175(read("arenz2017T5.json")).filters, read("kohn2021TmFlash.json").cells, Q.fly199(p, f, read("gruntman2019T5Hold.json")), T.fly193(p, f, T.VOLT193.held)), ways = V.detectors201(under);
    const mine = B.detectors205(ways), used = new Set(mine.flatMap((d) => [d.arr.X, d.arr.Y, d.arr.Z])); return { filters: Object.fromEntries(Object.entries(under.filters).filter(([k]) => used.has(k))), mine, was: Object.entries(R.as).map(([k, name]) => ({ ...ways.find((d) => d.name === name), name: `was ${k}` })) };
}
/** The right population's counted cells as they stand, centred on the stimulus: Part 201's own. */
function cells() {
    const geo = read("lplc2PopulationGeometryRun.json"), field = P.builtCellValues(geo, read("lplc2PopulationTerritoryRun.json")).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), placed = P.placeCellsCalibrated(read("flyLatticeCalibration48Run.json"), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells;
    return O.cellsOf151(placed, (c) => G.cellOptionsFor153(P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field, G.AS_IT_STANDS), P.POP.window, { centred: true });
}
const walk = ({ kind, of }) => { const d = detectors(), grow = kind === "growth" && of === "grow"; return Z.walk195(kind === "growth" ? D.stimulus155(of) : X.stimulus171(of), cells(), { filters: d.filters, detectors: grow ? [...d.mine, ...d.was] : d.mine, every: kind === "growth" ? R.every.growth : R.every[of] ?? 1 }); };
async function write() {
    if (fs.existsSync(at(OUT))) { console.error(`${SAY} REFUSED: brain/${OUT} exists -- the round is run once`); process.exit(2); }
    const t0 = Date.now(), lap = () => Math.round((Date.now() - t0) / 1000), jobs = [...[2.5, 5, 10, 200, 100, 50].map((of) => ({ kind: "speed", of })), { kind: "growth", of: "grow" }, ...O.STEPS151.map((of) => ({ kind: "growth", of }))], got = new Map(), queue = [...jobs], ws = Array.from({ length: 4 }, () => new Worker(fileURLToPath(import.meta.url)));
    await Promise.all(ws.map((w) => new Promise((yes, no) => { let now; const next = () => { now = queue.shift(); if (now) w.postMessage(now); else { w.terminate(); yes(); } }; w.on("message", (m) => { got.set(now.of, m); next(); }); w.on("error", no); next(); }))); console.log(`${SAY} every stimulus walked (${lap()} s)`);
    const stop = (why) => { console.error(`${SAY} STOPPED: ${why}; nothing written`); process.exit(1); }, layer = (n) => ({ grow: got.get("grow")[n], growths: O.STEPS151.map((s) => got.get(s)[n]), speeds: Object.fromEntries([R.ref, ...R.speeds].map((v) => [v, got.get(v)[n]])) });
    for (const k of Object.keys(R.as)) if (!got.get("grow")[k].s.every((s, i) => s.every((x, t) => x === got.get("grow")[`was ${k}`].s[i][t]))) stop(`${k} is not Part 201's own`);
    if (!G.peaks153(got.get("grow").SUM, 1, { tau: 1, rise: 0 }).move.every((x) => x > 0)) stop("a cell has no answer to the growing disc under SUM");
    const numbers = Object.fromEntries(R.names.map((n) => [n, R.taus.map((tau) => B.numbers205(layer(n), tau))])); for (const [n, xs] of Object.entries(numbers)) if (!xs.every((x) => [...x.appear, ...x.grow, ...x.speed].every(Number.isFinite))) stop(`${n} gives a number that is not finite`);
    fs.writeFileSync(at(OUT), JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 205", counted: got.get("grow").SUM.s.length, seconds: lap(), numbers, beside: B.beside205(layer("SUM")) }, null, 1) + "\n"); console.log(`${SAY} wrote brain/${OUT}; the checks held; commit it unread (${lap()} s)`);
}
if (!isMainThread) parentPort.on("message", (job) => parentPort.postMessage(walk(job)));
else {
    const { flags } = parseOrExit("takeLplc2SideBySide", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(at(OUT))) { console.error(`${SAY} brain/${OUT} does not exist -- run --write and commit it first`); process.exit(2); } console.log(B.report205(read(OUT), fly()).join("\n")); }
    else console.log(`${SAY} Part 205: would read ${R.names.length} things off T5's voltages on ${R.sizes.length} discs that appear and grow and on ${R.speeds.length + 1} speeds. --write runs it, --read reads it.`);
}
