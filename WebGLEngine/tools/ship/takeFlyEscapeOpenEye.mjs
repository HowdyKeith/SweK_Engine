// WebGLEngine/tools/ship/takeFlyEscapeOpenEye.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF ESCAPE ROUND 38 OF THIS SERIES (registered in brain/FLY_ESCAPE_OPEN_EYE_WIP.md before any fly of it was trained). The arithmetic is tools/ship/flyEscapeOpenEye.mjs.
//
//   node tools/ship/takeFlyEscapeOpenEye.mjs run [--jobs N]   64 draws: the tries the rule asks for, the finer training, the teaching and the flights, draw 1 done again (those the file does not hold
//                                                             yet), into brain/flyEscapeOpenEyeRound.jsonl. PRINTS NO SCORE, NO RETURN AND NOT WHICH DRAW: the file is committed before it is read.
//   node tools/ship/takeFlyEscapeOpenEye.mjs read             the checks and the words
//   node tools/ship/takeFlyEscapeOpenEye.mjs try K T | finer K | draw K | retry | refiner | redraw     one job's record on stdout (what `run` starts)
//
// A try takes two to three minutes, a finer training five to seven. tools/ship/flyEscapeOpenEye-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as OE from "./flyEscapeOpenEye.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, OE.RESULTS), FIRST = OE.KS[0];
const USAGE = "usage: node tools/ship/takeFlyEscapeOpenEye.mjs run [--jobs N] | read | try K T | finer K | draw K | retry | refiner | redraw";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const files = () => { const f = OE.EC.filesOf((p) => fs.readFileSync(path.join(ENG, p)), (b) => createHash("sha256").update(b).digest("hex")); if (f.r35sha !== OE.EC.ON.C35_SHA256 || f.r36sha !== OE.EC.R36_SHA256) throw new Error("round 35's or round 36's results file is not the one committed"); return f; };
const args = OE.parseArgs(process.argv.slice(2)), print = (r) => process.stdout.write(JSON.stringify(r) + "\n");

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`a job ended with ${code}`)); try { resolve(out.split("\n").filter(Boolean).map((l) => JSON.parse(l))); } catch (e) { reject(new Error(`a job printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "try") print(OE.tryJob(args.k, args.t));
else if (args.cmd === "finer") print(OE.finerJob(args.k, linesOf()));
else if (args.cmd === "draw") print(OE.drawJob(args.k, linesOf(), files()));
else if (args.cmd === "retry") print({ ...OE.tryJob(FIRST, 0), kind: "retry" });
else if (args.cmd === "refiner") print({ ...OE.finerJob(FIRST, linesOf()), kind: "refiner" });
else if (args.cmd === "redraw") print({ ...OE.drawJob(FIRST, linesOf(), files()), kind: "redraw" });
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${OE.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const R = OE.reading(linesOf(), files()); for (const l of OE.readingLines(R)) console.log(l); if (R.checks.length) process.exitCode = 1; }
} else {
    const t0 = Date.now(), have = linesOf(), busy = new Set(), wait = (ms) => new Promise((r) => setTimeout(r, ms)); let failed = null, done = 0; files();
    console.log(`${have.length} records held; ${args.jobs} jobs at a time; no score, return or draw is printed`);
    // which job is next depends on the records so far (a draw's next try, its finer training, its flights), so each worker asks again after every job
    const worker = async () => { while (!failed) {
        const argv = OE.dueOf(have).find((a) => !busy.has(a.join(" "))); if (!argv) { if (!busy.size) return; await wait(500); continue; }
        const id = argv.join(" "), t = Date.now(); busy.add(id);
        try { const recs = await jobOnce(argv); fs.appendFileSync(FILE, recs.map((r) => JSON.stringify(r) + "\n").join("")); have.push(...recs); console.log(`  ${++done} done (a ${argv[0]}, ${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; }
        busy.delete(id);
    } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${OE.RESULTS}. Commit it before reading it (node tools/ship/takeFlyEscapeOpenEye.mjs read).`);
}
