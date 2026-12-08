// WebGLEngine/tools/ship/takeFlyGainSetOffMixed.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF THE SET-OFF ROUND ON MIXED LIVES (registered in brain/FLY_GAIN_SET_OFF_MIXED_WIP.md before this file existed). The arithmetic is tools/ship/flyGainSetOffMixed.mjs over
// tools/ship/flyGainSetOff.mjs; this command is that round's, with the lives K1 and K2 and its own results file.
//
//   node tools/ship/takeFlyGainSetOffMixed.mjs run [--jobs N]   every fly on K1 and K2, and HOMEP draw 1 on K1's first 50 lives a second time (those the file does not hold yet), into
//                                                            brain/flyGainSetOffMixedRound.jsonl. PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/takeFlyGainSetOffMixed.mjs read             the checks and the words
//   node tools/ship/takeFlyGainSetOffMixed.mjs job ARM S K | recheck     one job's record on stdout (what `run` starts)
//
// About 12 minutes a job, 97 jobs. tools/ship/flyGainSetOff-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as FP from "./flyGainSetOff.mjs";
import * as X from "./flyGainSetOffMixed.mjs";
import * as A from "./flyAuditLifeUnit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, X.RESULTS);
const USAGE = "usage: node tools/ship/takeFlyGainSetOffMixed.mjs run [--jobs N] | read | job ARM S K | recheck";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const allFiles = () => A.loadFiles((p) => fs.readFileSync(path.join(ENG, p)));
const args = X.parseArgs(process.argv.slice(2));

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`${argv.join(" ")} ended with ${code}`)); try { resolve(JSON.parse(out)); } catch (e) { reject(new Error(`${argv.join(" ")} printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "job") process.stdout.write(JSON.stringify(X.flyOne(args.arm, args.s, args.k, A.flightF(allFiles()))) + "\n");
else if (args.cmd === "recheck") process.stdout.write(JSON.stringify(X.recheckOf(A.flightF(allFiles()))) + "\n");
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${X.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const R = X.reading(linesOf(), allFiles(), FP.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS)))); for (const l of X.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else {
    const t0 = Date.now(), have = linesOf(), todo = [];
    for (const k of [1, 2]) for (const arm of FP.ARMS) for (const s of FP.SEEDS) if (!have.some((r) => r.kind === "fly" && r.arm === arm && r.s === s && r.set === k)) todo.push(["job", arm, String(s), String(k)]);
    if (!have.some((r) => r.kind === "recheck")) todo.splice(Math.min(2, todo.length), 0, ["recheck"]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time; no score is printed`);
    let next = 0, failed = null;
    const worker = async () => { while (next < todo.length && !failed) { const argv = todo[next++], t = Date.now(); try { const rec = await jobOnce(argv);
        fs.appendFileSync(FILE, JSON.stringify(rec) + "\n"); console.log(`  ${argv.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${X.RESULTS}. Commit it before reading it (node tools/ship/takeFlyGainSetOffMixed.mjs read).`);
}
