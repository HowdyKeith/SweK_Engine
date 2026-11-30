#!/usr/bin/env node
// WebGLEngine/tools/ship/takeLplc2Population.mjs -- UNNUMBERED (the version is chosen at ship time). Export-free on purpose: the library is brain/lplc2Population.mjs, held by its gate.
//
//   node tools/ship/takeLplc2Population.mjs            the dry run: what it would run and write
//   node tools/ship/takeLplc2Population.mjs --write    Part 42's population round, run ONCE to brain/lplc2PopulationRun.json (refused if it exists)
//   node tools/ship/takeLplc2Population.mjs --read     reads the committed file once: each r/v's peak, the fit, the reading (writes nothing)
// The registration is Part 42 of brain/FLY_RETINOTOPY_RF_WIP.md.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), out = path.join(ENG, "brain", "lplc2PopulationRun.json"), rel = (f) => path.relative(ENG, f).replace(/\\/g, "/");
const cli = parseOrExit("takeLplc2Population", { values: {}, flags: ["--write", "--read"] });
const data = () => JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "giant-fiber-visual-retinotopy.json"), "utf8"));

if (cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), pts = run.peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })), fit = P.fitPeaks(pts);
    console.log(`[takeLplc2Population] PART 42: ${run.counted} of ${run.cells.length} cells counted`);
    for (const p of run.peaks) console.log(`  r/v ${(p.rv * 1000).toFixed(0).padStart(2)} ms: peak at ${(p.tPeak * 1000).toFixed(1)} ms from contact, the disc ${p.theta.toFixed(1)} degrees, height ${p.height.toPrecision(4)}${p.inMotion ? "" : " (in a hold)"}`);
    console.log(`  the fit t_peak = a (r/v) + b: a ${fit.a.toFixed(3)}, b ${(fit.b * 1000).toFixed(1)} ms, R^2 ${fit.r2.toFixed(4)}; theta* ${fit.thetaStar === null ? "none (a >= 0)" : fit.thetaStar.toFixed(1) + " degrees"}; delay ${(fit.delay * 1000).toFixed(1)} ms (Ache's d2 19 ms)`);
    console.log(`[takeLplc2Population] READING: ${P.readPopulation(fit)}`);
    process.exit(0);
}
if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] would run Part 42's population round (r/v ${P.POP.rvs.map((x) => x * 1000).join(", ")} ms) and write ${rel(out)}; pass --write to run (once: the round is registered)`); process.exit(0); }
if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
const cells = P.placeCells(data()), peaks = [];
for (const rv of P.POP.rvs) { const run = P.runLoom(rv, cells), pk = P.peakOf(run, rv); peaks.push({ rv, ...pk, trace: run.trace }); console.log(`[takeLplc2Population] r/v ${rv * 1000} ms done`); }
fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 42", pop: P.POP, reading: P.READING, cells, counted: cells.filter((c) => c.counted).length, peaks }, null, 1) + "\n");
console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--read)`);
