// WebGLEngine/tools/ship/takeFlyEscapeLateJump.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF ESCAPE ROUND 34 OF THIS SERIES (registered in brain/FLY_ESCAPE_LATE_JUMP_WIP.md before this file existed). The arithmetic is tools/ship/flyEscapeLateJump.mjs.
//
//   node tools/ship/takeFlyEscapeLateJump.mjs run [--jobs N]   each of draws 3501 to 3548 trained three ways, and draw 3501 of each way a second time (those the file does not hold yet), into
//                                                              brain/flyEscapeLateJumpRound.jsonl. PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/takeFlyEscapeLateJump.mjs read             the checks and the words
//   node tools/ship/takeFlyEscapeLateJump.mjs job ARM S | recheck ARM     one job's record on stdout (what `run` starts)
//
// 144 trainings and three rechecks, about 2.5 minutes each. tools/ship/flyEscapeLateJump-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as FP from "./flyEscapeLateJump.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, FP.RESULTS);
const USAGE = "usage: node tools/ship/takeFlyEscapeLateJump.mjs run [--jobs N] | read | job ARM S | recheck ARM";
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
else if (args.cmd === "job") process.stdout.write(JSON.stringify(FP.trainJob(args.arm, args.s)) + "\n");
else if (args.cmd === "recheck") process.stdout.write(JSON.stringify({ ...FP.trainJob(args.arm, FP.DRAWS[0]), kind: "recheck" }) + "\n");
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${FP.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const r23 = fs.readFileSync(path.join(ENG, FP.C23.RESULTS)), R = FP.reading(linesOf(), r23.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), createHash("sha256").update(r23).digest("hex")); for (const l of FP.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else {
    const t0 = Date.now(), have = linesOf(), todo = [];
    for (const s of FP.DRAWS) for (const arm of FP.ARMS) if (!have.some((r) => r.kind === "draw" && r.arm === arm && r.s === s)) todo.push(["job", arm, String(s)]);
    for (const arm of FP.ARMS) if (!have.some((r) => r.kind === "recheck" && r.arm === arm)) todo.push(["recheck", arm]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time; no score is printed`);
    let next = 0, failed = null;
    const worker = async () => { while (next < todo.length && !failed) { const argv = todo[next++], t = Date.now(); try { const recs = await jobOnce(argv);
        fs.appendFileSync(FILE, recs.map((r) => JSON.stringify(r) + "\n").join("")); console.log(`  ${argv.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${FP.RESULTS}. Commit it before reading it (node tools/ship/takeFlyEscapeLateJump.mjs read).`);
}
