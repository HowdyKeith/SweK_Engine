// WebGLEngine/tools/ship/takeFlyEscapeAgain.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF ESCAPE ROUND 35 OF THIS SERIES (registered in brain/FLY_ESCAPE_AGAIN_WIP.md before this file existed). The arithmetic is tools/ship/flyEscapeAgain.mjs.
//
//   node tools/ship/takeFlyEscapeAgain.mjs run [--jobs N]   the first try of each of 128 draws in both arms and the two rechecks, then the second tries the rule asks for, then the third (those the
//                                                           file does not hold yet), into brain/flyEscapeAgainRound.jsonl. PRINTS NO SCORE, NO RETURN AND NO DRAW: the file is committed before it is read.
//   node tools/ship/takeFlyEscapeAgain.mjs read             the checks and the words
//   node tools/ship/takeFlyEscapeAgain.mjs job ARM S | recheck ARM     one job's record on stdout (what `run` starts)
//
// About 390 trainings of about 2.4 minutes each. tools/ship/flyEscapeAgain-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as FP from "./flyEscapeAgain.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, FP.RESULTS);
const USAGE = "usage: node tools/ship/takeFlyEscapeAgain.mjs run [--jobs N] | read | job ARM S | recheck ARM";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const args = FP.parseArgs(process.argv.slice(2));

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`a job ended with ${code}`)); try { resolve(out.split("\n").filter(Boolean).map((l) => JSON.parse(l))); } catch (e) { reject(new Error(`a job printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "job") process.stdout.write(JSON.stringify(FP.trainJob(args.arm, args.s)) + "\n");
else if (args.cmd === "recheck") process.stdout.write(JSON.stringify({ ...FP.trainJob(args.arm, FP.SEEDS[0]), kind: "recheck" }) + "\n");
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${FP.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const r23 = fs.readFileSync(path.join(ENG, FP.C23.RESULTS)), R = FP.reading(linesOf(), r23.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), createHash("sha256").update(r23).digest("hex")); for (const l of FP.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else {
    const t0 = Date.now(); let failed = null, done = 0;
    const todoOf = () => { const have = linesOf(); return [...FP.ARMS.filter((arm) => !have.some((r) => r.kind === "recheck" && r.arm === arm)).map((arm) => ["recheck", arm]), ...FP.dueOf(have).map(([arm, s]) => ["job", arm, String(s)])]; };
    for (let todo = todoOf(); todo.length && !failed; todo = todoOf()) {
        console.log(`${todo.length} jobs asked for so far, ${args.jobs} at a time; no score, return or draw is printed`);
        let next = 0;
        const worker = async () => { while (next < todo.length && !failed) { const argv = todo[next++], t = Date.now(); try { const recs = await jobOnce(argv);
            fs.appendFileSync(FILE, recs.map((r) => JSON.stringify(r) + "\n").join("")); console.log(`  ${++done} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
        await Promise.all(Array.from({ length: args.jobs }, worker));
    }
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${FP.RESULTS}. Commit it before reading it (node tools/ship/takeFlyEscapeAgain.mjs read).`);
}
