// WebGLEngine/tools/ship/takeFlyEscapeCopy.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF ESCAPE ROUND 37 OF THIS SERIES (registered in brain/FLY_ESCAPE_COPY_WIP.md before this file existed). The arithmetic is tools/ship/flyEscapeCopy.mjs.
//
//   node tools/ship/takeFlyEscapeCopy.mjs run [--jobs N]   64 draws taught two ways and flown eight, 64 trainings with the delay, draw 1 done again (those the file does not hold yet), into
//                                                          brain/flyEscapeCopyRound.jsonl. PRINTS NO SCORE AND NO RETURN: the file is committed before it is read.
//   node tools/ship/takeFlyEscapeCopy.mjs read             the checks and the words
//   node tools/ship/takeFlyEscapeCopy.mjs draw K | train K | redraw | retrain     one job's record on stdout (what `run` starts)
//
// The trainings take five to seven minutes each. tools/ship/flyEscapeCopy-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as EC from "./flyEscapeCopy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, EC.RESULTS);
const USAGE = "usage: node tools/ship/takeFlyEscapeCopy.mjs run [--jobs N] | read | draw K | train K | redraw | retrain";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const files = () => { const f = EC.filesOf((p) => fs.readFileSync(path.join(ENG, p)), (b) => createHash("sha256").update(b).digest("hex")); if (f.r35sha !== EC.ON.C35_SHA256 || f.r36sha !== EC.R36_SHA256) throw new Error("round 35's or round 36's results file is not the one committed"); return f; };
const args = EC.parseArgs(process.argv.slice(2)), print = (r) => process.stdout.write(JSON.stringify(r) + "\n");

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`a job ended with ${code}`)); try { resolve(out.split("\n").filter(Boolean).map((l) => JSON.parse(l))); } catch (e) { reject(new Error(`a job printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "draw") print(EC.drawJob(args.k, files()));
else if (args.cmd === "train") print(EC.trainJob(args.k, files()));
else if (args.cmd === "redraw") print({ ...EC.drawJob(EC.KS[0], files()), kind: "redraw" });
else if (args.cmd === "retrain") print({ ...EC.trainJob(EC.KS[0], files()), kind: "retrain" });
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${EC.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const R = EC.reading(linesOf(), files()); for (const l of EC.readingLines(R)) console.log(l); if (R.checks.length) process.exitCode = 1; }
} else {
    const t0 = Date.now(), have = linesOf(), todo = []; let next = 0, failed = null, done = 0; files();
    for (const again of ["redraw", "retrain"]) if (!have.some((r) => r.kind === again)) todo.push([again]);
    for (const k of EC.KS) for (const kind of ["draw", "train"]) if (!have.some((r) => r.kind === kind && r.k === k)) todo.push([kind, String(k)]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time; no score or return is printed`);
    const worker = async () => { while (next < todo.length && !failed) { const argv = todo[next++], t = Date.now(); try { const recs = await jobOnce(argv);
        fs.appendFileSync(FILE, recs.map((r) => JSON.stringify(r) + "\n").join("")); console.log(`  ${argv.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min, ${++done} of ${todo.length})`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${EC.RESULTS}. Commit it before reading it (node tools/ship/takeFlyEscapeCopy.mjs read).`);
}
