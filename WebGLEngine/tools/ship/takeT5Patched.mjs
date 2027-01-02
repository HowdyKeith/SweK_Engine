// WebGLEngine/tools/ship/takeT5Patched.mjs -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it runs a round once; its library is brain/t5Patched.mjs, whose gate reads the committed run back)
//
//   node tools/ship/takeT5Patched.mjs             what the round is
//   node tools/ship/takeT5Patched.mjs --write     Part 199's fits of T5 on four workers, once, to brain/t5PatchedRun.json
//   node tools/ship/takeT5Patched.mjs --read      the readings, from that file (and from brain/lplc2PatchedRun.json when LPLC2 has been asked: tools/ship/takeLplc2OnT5.mjs --round 199)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as N from "../../brain/lplc2Inputs.mjs";
import * as Q from "../../brain/t5Patched.mjs";
import * as T from "../../brain/t5Voltage.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), at = (f) => path.join(ENG, "brain", f), read = (f) => JSON.parse(fs.readFileSync(at(f), "utf8")), SAY = "[takeT5Patched]", OUT = "t5PatchedRun.json", R = Q.PATCH199;
const t5 = N.t5of175(read("arenz2017T5.json")), tm = read("kohn2021TmFlash.json"), passing = read("gruntman2019T5Passing.json"), flash = read("gruntman2019T5Flash.json"), ff = Q.fly199(passing, flash, read("gruntman2019T5Hold.json")), fh = T.fly193(passing, flash, R.held);
const tables = { PATCHED: Q.patched199(t5.filters, tm.cells), IMAGED: t5.filters }, walks = {}, laidOf = (set, arr) => T.laid193((walks[set] ??= T.walks193(tables[set], R)), arr, R);
const JOBS = {
    search({ set, arr }) { const laid = laidOf(set, arr), got = T.search193(laid, ff, { r: R }), of = (names) => T.numbers193((c) => T.volts193(laid[c], got.p), names, R); return { arr, ...got, fit: of(R.fit), held: of(R.held) }; },
    edges({ set, arr, p, power, speed }) { return N.edge175(T.layer193(tables[set], arr, p, 151, 1, power), speed, { w: 151, h: 1 }); },
};
async function write() {
    if (fs.existsSync(at(OUT))) { console.error(`${SAY} REFUSED: brain/${OUT} exists -- the round is run once`); process.exit(2); }
    const t0 = Date.now(), ws = Array.from({ length: 4 }, () => new Worker(fileURLToPath(import.meta.url)));
    const all = (jobs) => { const out = [], queue = jobs.map((j, i) => [i, j]); return Promise.all(ws.map((w) => new Promise((yes, no) => { const next = () => { const j = queue.shift(); if (j) w.postMessage(j); else { w.off("message", took); w.off("error", no); yes(); } }, took = ([i, r]) => { out[i] = r; next(); }; w.on("message", took); w.on("error", no); next(); }))).then(() => out); };
    // check: Part 194's winner, its numbers unmoved, comes out of this round's reader with its own fifteen and twelve
    const was = Q.best199(read("t5VoltageRun.json").found), laid = laidOf("IMAGED", was.arr), again = (names) => T.numbers193((c) => T.volts193(laid[c], was.p), names, R);
    if (JSON.stringify([again(T.VOLT193.fit), again(R.held)]) !== JSON.stringify([was.fit, was.held])) { console.error(`${SAY} STOPPED: Part 194's winner does not come out of this reader as it was`); process.exit(1); }
    const jobs = R.sets.flatMap((set) => Q.arrangements199(set).map((arr) => ["search", { set, arr }])), got = await all(jobs), sets = Object.fromEntries(R.sets.map((s) => [s, got.filter((_, i) => jobs[i][1].set === s)]));
    const e = await all(R.sets.flatMap((set) => { const b = Q.best199(sets[set]); return R.powers.flatMap((power) => t5.speeds.map((speed) => ["edges", { set, arr: b.arr, p: b.p, power, speed }])); })), k = t5.speeds.length, edges = Object.fromEntries(R.sets.map((s, i) => [s, R.powers.map((_, j) => e.slice((3 * i + j) * k, (3 * i + j + 1) * k))])); await Promise.all(ws.map((w) => w.terminate()));
    fs.writeFileSync(at(OUT), JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 199", seconds: Math.round((Date.now() - t0) / 1000), before: again(R.fit), sets, edges }, null, 1) + "\n"); console.log(`${SAY} wrote brain/${OUT}: ${jobs.length} arrangements in ${Math.round((Date.now() - t0) / 1000)} s; the check held; commit it unread`);
}
if (!isMainThread) parentPort.on("message", ([i, [kind, x]]) => parentPort.postMessage([i, JOBS[kind](x)]));
else {
    const { flags } = parseOrExit("takeT5Patched", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(at(OUT))) { console.error(`${SAY} brain/${OUT} does not exist -- run --write and commit it first`); process.exit(2); } console.log(Q.report199(read(OUT), tm, ff, fh, t5.control, N.missEdges175, fs.existsSync(at("lplc2PatchedRun.json")) ? read("lplc2PatchedRun.json") : null).join("\n")); }
    else console.log(`${SAY} Part 199: would fit ${Q.arrangements199("PATCHED").length} arrangements of patched input cells and ${Q.arrangements199("IMAGED").length} of imaged ones to ${R.fit.length} of T5's numbers and try them on ${R.held.length} more. --write runs it, --read reads it.`);
}
