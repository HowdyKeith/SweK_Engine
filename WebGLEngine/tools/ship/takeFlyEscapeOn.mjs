// WebGLEngine/tools/ship/takeFlyEscapeOn.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF ESCAPE ROUND 36 OF THIS SERIES (registered in brain/FLY_ESCAPE_ON_WIP.md before this file existed). The arithmetic is tools/ship/flyEscapeOn.mjs.
//
//   node tools/ship/takeFlyEscapeOn.mjs run [--jobs N]   the model's flights, 64 flies trained on in two arms and the two rechecks (those the file does not hold yet), into
//                                                        brain/flyEscapeOnRound.jsonl. PRINTS NO SCORE AND NO RETURN: the file is committed before it is read.
//   node tools/ship/takeFlyEscapeOn.mjs read             the checks and the words
//   node tools/ship/takeFlyEscapeOn.mjs job ARM K | recheck ARM | model     one job's record on stdout (what `run` starts)
//
// 128 trainings of 2.5 to 4 minutes. tools/ship/flyEscapeOn-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as FP from "./flyEscapeOn.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, FP.RESULTS);
const USAGE = "usage: node tools/ship/takeFlyEscapeOn.mjs run [--jobs N] | read | job ARM K | recheck ARM | model";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const files = () => { const f = FP.filesOf((p) => fs.readFileSync(path.join(ENG, p)), (b) => createHash("sha256").update(b).digest("hex")); if (f.r35sha !== FP.C35_SHA256) throw new Error("round 35's results file is not the one committed"); return f; };
const args = FP.parseArgs(process.argv.slice(2)), print = (r) => process.stdout.write(JSON.stringify(r) + "\n");

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`a job ended with ${code}`)); try { resolve(out.split("\n").filter(Boolean).map((l) => JSON.parse(l))); } catch (e) { reject(new Error(`a job printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "job") print(FP.trainJob(args.arm, args.k, files().r35));
else if (args.cmd === "recheck") print({ ...FP.trainJob(args.arm, FP.KS[0], files().r35), kind: "recheck" });
else if (args.cmd === "model") print(FP.modelJob());
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${FP.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const R = FP.reading(linesOf(), files()); for (const l of FP.readingLines(R)) console.log(l); if (R.checks.length) process.exitCode = 1; }
} else {
    const t0 = Date.now(), have = linesOf(), todo = []; let next = 0, failed = null, done = 0;
    if (!have.some((r) => r.kind === "model")) todo.push(["model"]);
    for (const arm of FP.ARMS) if (!have.some((r) => r.kind === "recheck" && r.arm === arm)) todo.push(["recheck", arm]);
    for (const k of FP.KS) for (const arm of FP.ARMS) if (!have.some((r) => r.kind === "fly" && r.arm === arm && r.k === k)) todo.push(["job", arm, String(k)]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time; no score or return is printed`);
    const worker = async () => { while (next < todo.length && !failed) { const argv = todo[next++], t = Date.now(); try { const recs = await jobOnce(argv);
        fs.appendFileSync(FILE, recs.map((r) => JSON.stringify(r) + "\n").join("")); console.log(`  ${argv.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min, ${++done} of ${todo.length})`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${FP.RESULTS}. Commit it before reading it (node tools/ship/takeFlyEscapeOn.mjs read).`);
}
