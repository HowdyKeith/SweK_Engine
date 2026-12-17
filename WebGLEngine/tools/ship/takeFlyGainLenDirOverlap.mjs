#!/usr/bin/env node
// WebGLEngine/tools/ship/takeFlyGainLenDirOverlap.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF THE LENGTH-AND-DIRECTION OVERLAP ROUND (registered in brain/FLY_GAIN_LEN_DIR_OVERLAP_WIP.md before this file existed). The arithmetic is tools/ship/flyGainLenDirOverlap.mjs.
//
//   node tools/ship/takeFlyGainLenDirOverlap.mjs run [--jobs N]   the 48 flies on K7 and K8 four ways (those the file does not hold yet), and HOMEP draw 1 on K7's first 50 lives a
//                                                                second time, into brain/flyGainLenDirOverlapRound.jsonl. PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/takeFlyGainLenDirOverlap.mjs read             the checks and the word
//   node tools/ship/takeFlyGainLenDirOverlap.mjs job ARM S K | recheck     one job's record on stdout (what `run` starts)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as FP from "./flyGainLenDirOverlap.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as SOM from "./flyGainSetOffMixed.mjs";
import * as STM from "./flyGainShortTallyMixed.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, FP.RESULTS);
const USAGE = "usage: node tools/ship/takeFlyGainLenDirOverlap.mjs run [--jobs N] | read | job ARM S K | recheck";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const allFiles = () => A.loadFiles((p) => fs.readFileSync(path.join(ENG, p)));
const args = FP.parseArgs(process.argv.slice(2));

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`${argv.join(" ")} ended with ${code}`)); try { resolve(JSON.parse(out)); } catch (e) { reject(new Error(`${argv.join(" ")} printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "job") process.stdout.write(JSON.stringify(FP.flyOne(args.arm, args.s, args.k, A.flightF(allFiles()))) + "\n");
else if (args.cmd === "recheck") process.stdout.write(JSON.stringify({ ...FP.flyOne("HOMEP", FP.SEEDS[0], 7, A.flightF(allFiles()), FP.K7.slice(0, FP.RECHECK), null), kind: "recheck" }) + "\n");
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${FP.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const R = FP.reading(linesOf(), allFiles(), FP.fileOf(fs.readFileSync(path.join(ENG, SOM.RESULTS))), FP.fileOf(fs.readFileSync(path.join(ENG, STM.RESULTS)))); for (const l of FP.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else {
    const t0 = Date.now(), have = linesOf(), todo = [];
    for (const k of [7, 8]) for (const arm of FP.ARMS) for (const s of FP.SEEDS) if (!have.some((r) => r.kind === "fly" && r.arm === arm && r.s === s && r.set === k)) todo.push(["job", arm, String(s), String(k)]);
    if (!have.some((r) => r.kind === "recheck")) todo.splice(Math.min(2, todo.length), 0, ["recheck"]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time; no score is printed`);
    let next = 0, failed = null;
    const worker = async () => { while (next < todo.length && !failed) { const argv = todo[next++], t = Date.now(); try { const rec = await jobOnce(argv);
        fs.appendFileSync(FILE, JSON.stringify(rec) + "\n"); console.log(`  ${argv.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${FP.RESULTS}. Commit it before reading it (node tools/ship/takeFlyGainLenDirOverlap.mjs read).`);
}
