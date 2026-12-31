// WebGLEngine/tools/ship/takeT5Voltage.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 193 (registered first): a motion detector settled on T5's own recordings.
// No exports: the library is brain/t5Voltage.mjs, its gate brain/t5Voltage-selfcheck.mjs.
//
//   node tools/ship/takeT5Voltage.mjs            what it would do
//   node tools/ship/takeT5Voltage.mjs --write    the search and the checks, to brain/t5VoltageRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeT5Voltage.mjs --read     the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as N from "../../brain/lplc2Inputs.mjs";
import * as T from "../../brain/t5Voltage.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeT5Voltage]", OUT = path.join(ENG, "brain", "t5VoltageRun.json"), R = T.VOLT193;
const t5 = N.t5of175(read("arenz2017T5.json")), passing = read("gruntman2019T5Passing.json"), flash = read("gruntman2019T5Flash.json"), fly = T.fly193(passing, flash, R.fit); let walks = null;
const laidOf = (arr) => T.laid193((walks ??= T.walks193(t5.filters)), arr), both = (volts) => ({ fit: T.numbers193(volts, R.fit), held: T.numbers193(volts, R.held) });
const JOBS = {
    search({ arr, off = null }) { const laid = laidOf(arr), got = T.search193(laid, fly, { off }), at = (p) => T.score193(T.numbers193((c) => T.volts193(laid[c], p), R.fit), fly); return { arr, off, ...got, ...both((c) => T.volts193(laid[c], got.p)), near: T.steps193(got.p).map((p) => ({ p, score: at(p) })) }; },
    old({ name, cut }) { return { name, cut, ...both(T.old193(name, t5.filters, cut)) }; },
    fine({ name, names }) { const r = { ...R, every: 1 }; return T.numbers193(T.old193(name, t5.filters, null, r), names, r); },
    edges({ arr, p, power, speed }) { return N.edge175(T.layer193(t5.filters, arr, p, 151, 1, power), speed, { w: 151, h: 1 }); },
};
/** Jobs on four workers, the answers in the jobs' order. */
function crew() {
    const ws = Array.from({ length: 4 }, () => new Worker(fileURLToPath(import.meta.url)));
    return { all: (jobs) => { const out = [], queue = jobs.map((j, i) => [i, j]); return Promise.all(ws.map((w) => new Promise((yes, no) => { const next = () => { const j = queue.shift(); if (j) w.postMessage(j); else { w.off("message", took); w.off("error", no); yes(); } }, took = ([i, r]) => { out[i] = r; next(); }; w.on("message", took); w.on("error", no); next(); }))).then(() => out); }, end: () => Promise.all(ws.map((w) => w.terminate())) };
}
async function write() {
    if (fs.existsSync(OUT)) { console.error(`${SAY} brain/t5VoltageRun.json is there: the round runs once`); process.exit(1); }
    const t0 = Date.now(), stop = (m) => { console.error(`${SAY} STOPPED: ${m}`); process.exit(1); }, near = (a, b, e) => Math.abs(a - b) <= e;
    for (const c of read("gruntman2019T5.json").conditions) { const k = `${c.widthDeg / R.pixel} ${c.stepMs}`; for (const x of c.perCell) { const o = passing.cells.find((y) => y.cell === x.cell)?.over; if (o && !near(o[`FLASH ${k}`] / o[`PD ${k}`], x.ratio, 2e-3 * x.ratio)) stop(`cell ${x.cell}'s flash over its passing bar at ${k} is not December's`); } }
    const team = crew(), old = await team.all(T.OLD193.map((x) => ["old", x])), was = read("lplc2FlashRun.json").units;
    const names = [40, 160].flatMap((ms) => [`AREA 4 ${ms}`, `POOL 4 ${ms}`]), off = (x, now) => (now === null ? 0 : Math.max(...now.map((v, i) => { const [k, , ms] = names[i].split(" "), then = k === "AREA" ? was[x.name][ms].area : was[x.name][ms].pool[1]; return Math.abs(v - then) / Math.max(then, 0.05); })));
    const plain = old.filter((x) => !x.cut), coarse = Math.max(...plain.map((x) => off(x, x.fit && names.map((n) => x.fit[R.fit.indexOf(n)])))), fine = Math.max(...(await team.all(plain.map((x) => ["fine", { name: x.name, names }]))).map((v, i) => off(plain[i], v)));
    if (!(coarse < 0.05 && fine < 1e-6)) stop(`this reader's AREA and POOL are not Part 191's (${coarse} at 5 ms, ${fine} at 1 ms)`);
    const found = await team.all(T.ARRANGEMENTS193.map((arr) => ["search", { arr }])), win = found.reduce((b, x) => (x.score < b.score ? x : b)), without = await team.all(["a", "m", "i"].map((off) => ["search", { arr: win.arr, off }])), e = await team.all([1, 2].flatMap((power) => t5.speeds.map((speed) => ["edges", { arr: win.arr, p: win.p, power, speed }]))); await team.end();
    const slim = ({ near: _, ...x }) => x; fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 193", seconds: Math.round((Date.now() - t0) / 1000), reader: { coarse, fine }, found: found.map(slim), near: win.near, without: without.map(slim), edges: e.slice(0, 7), edges2: e.slice(7), old }, null, 1) + "\n");
    console.log(`${SAY} wrote brain/t5VoltageRun.json: ${found.length} arrangements in ${Math.round((Date.now() - t0) / 1000)} s; the checks held; commit it unread`);
}
if (!isMainThread) parentPort.on("message", ([i, [kind, x]]) => parentPort.postMessage([i, JOBS[kind](x)]));
else {
    const { flags } = parseOrExit("takeT5Voltage", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write(); else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/t5VoltageRun.json does not exist -- run --write and commit it first`); process.exit(2); } console.log(T.report193(read("t5VoltageRun.json"), passing, flash, t5).join("\n")); }
    else console.log(`${SAY} ${T.ARRANGEMENTS193.length} arrangements of measured input cells fitted to ${R.fit.length} of T5's numbers and tried on ${R.held.length} more; --write runs it once, --read reads it`);
}
