// WebGLEngine/tools/ship/takeFlyEscapeFishMemory.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF ESCAPE ROUND 12 (registered in brain/FLY_ESCAPE_FISH_MEMORY_WIP.md before this file existed). The arithmetic is tools/ship/flyEscapeFishMemory.mjs.
//
//   node tools/ship/takeFlyEscapeFishMemory.mjs run [--jobs N]   the floors with and without memory, every training of draws 301 to 332, and FISH+mem draw 301 a second time (those the
//                                                                  file does not hold yet), into brain/flyEscapeFishMemoryRound.jsonl. PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/takeFlyEscapeFishMemory.mjs read             the checks and the words
//   node tools/ship/takeFlyEscapeFishMemory.mjs job ARM mem|none S | recheck | floors     one job's record on stdout (what `run` starts)
//
// 96 trainings and the recheck, about 3 minutes each. tools/ship/flyEscapeFishMemory-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as FP from "./flyEscapeFishMemory.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, FP.RESULTS);
const USAGE = "usage: node tools/ship/takeFlyEscapeFishMemory.mjs run [--jobs N] | read | job ARM mem|none S | recheck | floors";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const args = FP.parseArgs(process.argv.slice(2));

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`${argv.join(" ")} ended with ${code}`)); try { resolve(out.split("\n").filter(Boolean).map((l) => JSON.parse(l))); } catch (e) { reject(new Error(`${argv.join(" ")} printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "job") process.stdout.write(JSON.stringify(FP.trainJob(args.arm, args.mem, args.s)) + "\n");
else if (args.cmd === "recheck") process.stdout.write(JSON.stringify({ ...FP.trainJob("FISH", true, FP.DRAWS[0]), kind: "recheck" }) + "\n");
else if (args.cmd === "floors") process.stdout.write(JSON.stringify(FP.floorsOf(true)) + "\n" + JSON.stringify(FP.floorsOf(false)) + "\n");
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${FP.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const R = FP.reading(linesOf()); for (const l of FP.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else {
    const t0 = Date.now(), have = linesOf(), todo = [];
    if (!have.some((r) => r.kind === "floors")) todo.push(["floors"]);
    for (const s of FP.DRAWS) for (const [arm, mem] of FP.JOBS) if (!have.some((r) => r.kind === "draw" && r.arm === arm && r.mem === mem && r.s === s)) todo.push(["job", arm, mem ? "mem" : "none", String(s)]);
    if (!have.some((r) => r.kind === "recheck")) todo.splice(Math.min(4, todo.length), 0, ["recheck"]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time; no score is printed`);
    let next = 0, failed = null;
    const worker = async () => { while (next < todo.length && !failed) { const argv = todo[next++], t = Date.now(); try { const recs = await jobOnce(argv);
        fs.appendFileSync(FILE, recs.map((r) => JSON.stringify(r) + "\n").join("")); console.log(`  ${argv.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${FP.RESULTS}. Commit it before reading it (node tools/ship/takeFlyEscapeFishMemory.mjs read).`);
}
