// WebGLEngine/tools/ship/takeFlyLifeSetsFresh.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF THE FRESH-SETS ROUND (registered in brain/FLY_LIFE_SETS_FRESH_WIP.md before this file existed). The arithmetic is tools/ship/flyLifeSetsFresh.mjs.
//
//   node tools/ship/takeFlyLifeSetsFresh.mjs run [--jobs N]   each fly on each fresh set, each fly on SET_1's first 3 lives, and HOMEP on F1's first 50 a second time (those the file does not
//                                                             hold yet), into brain/flyLifeSetsFreshRound.jsonl. PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/takeFlyLifeSetsFresh.mjs read             the checks and the word
//   node tools/ship/takeFlyLifeSetsFresh.mjs job ARM K | tie ARM | recheck      one job's record on stdout (what `run` starts)
//
// About 4 minutes a job, 37 jobs. tools/ship/flyLifeSetsFresh-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as LF from "./flyLifeSetsFresh.mjs";
import * as PG from "./flyGainManyLives.mjs";
import * as A from "./flyAuditLifeUnit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, LF.RESULTS);
const USAGE = "usage: node tools/ship/takeFlyLifeSetsFresh.mjs run [--jobs N] | read | job ARM K | tie ARM | recheck";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const allFiles = () => A.loadFiles((p) => fs.readFileSync(path.join(ENG, p)));
const args = LF.parseArgs(process.argv.slice(2));

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`${argv.join(" ")} ended with ${code}`)); try { resolve(JSON.parse(out)); } catch (e) { reject(new Error(`${argv.join(" ")} printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "job") process.stdout.write(JSON.stringify(LF.flyOwn(args.arm, args.k, A.flightF(allFiles()))) + "\n");
else if (args.cmd === "tie") process.stdout.write(JSON.stringify(LF.flyOwn(args.arm, "tie", A.flightF(allFiles()), PG.SET_1.slice(0, LF.TIE))) + "\n");
else if (args.cmd === "recheck") process.stdout.write(JSON.stringify(LF.flyOwn("HOMEP", "recheck", A.flightF(allFiles()), LF.FRESH[0].slice(0, LF.RECHECK))) + "\n");
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${LF.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const ALL = allFiles(), mf = LF.fileOf(fs.readFileSync(path.join(ENG, LF.MANY))), af = PG.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS))), R = LF.reading(linesOf(), ALL, mf, PG.checkRecords(mf.lines, ALL, af));
        for (const l of LF.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else {
    const t0 = Date.now(), have = linesOf(), todo = [];
    for (let k = 1; k <= 8; k++) for (const [arm] of LF.FLIES) if (!have.some((r) => r.kind === "own" && r.arm === arm && r.set === k)) todo.push(["job", arm, String(k)]);
    for (const [arm] of LF.FLIES) if (!have.some((r) => r.kind === "tie" && r.arm === arm)) todo.unshift(["tie", arm]);
    if (!have.some((r) => r.kind === "recheck")) todo.unshift(["recheck"]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time; no score is printed`);
    let next = 0, failed = null;
    const worker = async () => { while (next < todo.length && !failed) { const argv = todo[next++], t = Date.now(); try { const rec = await jobOnce(argv);
        fs.appendFileSync(FILE, JSON.stringify(rec) + "\n"); console.log(`  ${argv.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${LF.RESULTS}. Commit it before reading it (node tools/ship/takeFlyLifeSetsFresh.mjs read).`);
}
