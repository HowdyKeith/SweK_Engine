// WebGLEngine/tools/ship/takeT5Standing.mjs -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it runs a round once; its library is brain/t5Standing.mjs, whose gate reads the committed run back)
//
//   node tools/ship/takeT5Standing.mjs             what the round is
//   node tools/ship/takeT5Standing.mjs --write     Part 203: Part 200's detectors on every recorded cell's gratings and wide bars, on four workers, once, to brain/t5StandingRun.json
//   node tools/ship/takeT5Standing.mjs --read      the readings, from that file
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as N from "../../brain/lplc2Inputs.mjs";
import * as Q from "../../brain/t5Patched.mjs";
import * as R from "../../brain/t5Standing.mjs";
import * as T from "../../brain/t5Voltage.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), at = (f) => path.join(ENG, "brain", f), read = (f) => JSON.parse(fs.readFileSync(at(f), "utf8")), SAY = "[takeT5Standing]", OUT = "t5StandingRun.json", r = R.STAND203;
const passing = read("gruntman2019T5Passing.json"), flash = read("gruntman2019T5Flash.json"), fits = read("t5PatchedRun.json"), fly = read("gruntman2019T5Standing.json");
const under = Q.under199(fits, N.t5of175(read("arenz2017T5.json")).filters, read("kohn2021TmFlash.json").cells, Q.fly199(passing, flash, read("gruntman2019T5Hold.json")), T.fly193(passing, flash, T.VOLT193.held));
async function write() {
    if (fs.existsSync(at(OUT))) { console.error(`${SAY} REFUSED: brain/${OUT} exists -- the round is run once`); process.exit(2); }
    const t0 = Date.now(), zeros = under.detectors.map((d) => R.zero203(d, under.filters)), detectors = under.detectors, walks = new Map(), needs = [];
    // a pattern is walked once for each offset that stands under it, whichever cell showed it
    for (const c of fly.cells) for (const [name, shows] of Object.entries(R.shows203(c))) for (const place of r.places) detectors.forEach((d, i) => { const off = place * r.pixel + zeros[i], key = JSON.stringify([shows, off]); if (!walks.has(key)) walks.set(key, { shows, off, trace: null }); needs.push({ c: c.cell, name, place, i, key }); });
    // check: the widths, speeds and flashes Part 199 fitted come out of this round's own walk
    const pass = (w, ms) => R.walk203(Array.from({ length: 13 }, (_, k) => [R.frame203([[k - 6, w]]), ms]), detectors, under.filters), top = (v) => v.reduce((a, b) => Math.max(a, b), 0), refs = pass(4, 160).map(top), again = pass(4, 40).map((v, i) => top(v) / refs[i]), was = detectors.map((d) => Q.best199(fits.sets[under.goes].filter((x) => x.arr.Y === d.mid)).fit[Q.PATCH199.fit.indexOf("PD 4 40")]);
    if (again.some((x, i) => Math.abs(x - was[i]) > 1e-9)) { console.error(`${SAY} STOPPED: the passing bar does not come out of this walk as Part 199 had it: ${again} against ${was}`); process.exit(1); }
    const ws = Array.from({ length: 4 }, () => new Worker(fileURLToPath(import.meta.url))), queue = [...walks.values()].sort((a, b) => b.shows.length * b.shows[0][1] - a.shows.length * a.shows[0][1]); console.log(`${SAY} the check holds; ${queue.length} walks (${Math.round((Date.now() - t0) / 1000)} s)`);
    await Promise.all(ws.map((w) => new Promise((yes, no) => { let now = null; const next = () => { now = queue.shift(); if (now) w.postMessage([now.shows, now.off]); else { w.terminate(); yes(); } }; w.on("message", (t) => { now.trace = t; next(); }); w.on("error", no); next(); })));
    const out = detectors.map((d, i) => ({ mid: d.mid, zero: zeros[i], ref: refs[i], model: Object.fromEntries(r.places.map((place) => [place, fly.cells.map((c) => ({ cell: c.cell, over: R.numbers203(c, Object.fromEntries(needs.filter((n) => n.c === c.cell && n.place === place && n.i === i).map((n) => [n.name, walks.get(n.key).trace[i]])), refs[i]) }))])) })), seconds = Math.round((Date.now() - t0) / 1000);
    fs.writeFileSync(at(OUT), JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 203", seconds, detectors: out }, null, 1) + "\n"); console.log(`${SAY} wrote brain/${OUT}: ${walks.size} walks in ${seconds} s; commit it unread`);
}
if (!isMainThread) parentPort.on("message", ([shows, off]) => parentPort.postMessage(R.walk203(shows.map(([bars, ms]) => [R.frame203(bars, off), ms]), under.detectors, under.filters)));
else {
    const { flags } = parseOrExit("takeT5Standing", { flags: ["--write", "--read"] });
    if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
    if (flags.has("--write")) await write();
    else if (flags.has("--read")) { if (!fs.existsSync(at(OUT))) { console.error(`${SAY} brain/${OUT} does not exist -- run --write and commit it first`); process.exit(2); } console.log(R.report203(read(OUT), fly).join("\n")); }
    else console.log(`${SAY} Part 203: would show ${under.detectors.length} detectors the standing gratings, moving gratings and 18 degree bars of ${fly.cells.length} T5 cells, at ${r.places.length} places. --write runs it, --read reads it.`);
}
