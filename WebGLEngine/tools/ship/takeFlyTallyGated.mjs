// WebGLEngine/tools/ship/takeFlyTallyGated.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF THE GATED-TALLY ROUND (registered in brain/FLY_TALLY_GATED_WIP.md before this file existed). The arithmetic is tools/ship/flyTallyGated.mjs.
//
//   node tools/ship/takeFlyTallyGated.mjs dev [--jobs N]    every fly's gated home on DEV at each setting (those the file does not hold yet), into brain/flyTallyGatedDev.jsonl.
//                                                            PRINTS NO SCORE AND NO CHOICE: the file is committed before HELD is flown.
//   node tools/ship/takeFlyTallyGated.mjs held [--jobs N]   at DEV's D, every fly on H1 and H2 three ways, and HOMEP draw 1 on H1's first 50 lives a second time, into
//                                                            brain/flyTallyGatedRound.jsonl. Refuses if DEV does not pass its checks or chose pi. PRINTS NO SCORE.
//   node tools/ship/takeFlyTallyGated.mjs read              the checks and the words
//   node tools/ship/takeFlyTallyGated.mjs devjob ARM S | job ARM S K | recheck     one job's record on stdout (what dev and held start)
//
// DEV: 48 jobs of about 4 minutes; HELD: 97 jobs of about 9 minutes. tools/ship/flyTallyGated-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as FP from "./flyTallyGated.mjs";
import * as A from "./flyAuditLifeUnit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, FP.RESULTS), DEVFILE = path.join(ENG, FP.DEV_RESULTS);
const USAGE = "usage: node tools/ship/takeFlyTallyGated.mjs dev [--jobs N] | held [--jobs N] | read | devjob ARM S | job ARM S K | recheck";
const linesIn = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const allFiles = () => A.loadFiles((p) => fs.readFileSync(path.join(ENG, p)));
const args = FP.parseArgs(process.argv.slice(2));
const devD = () => { const dev = linesIn(DEVFILE), bad = FP.checkDev(dev, allFiles()); if (bad.length) throw new Error(`DEV does not pass: ${bad[0]}`); return FP.choose(dev).D; };

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`${argv.join(" ")} ended with ${code}`)); try { resolve(JSON.parse(out)); } catch (e) { reject(new Error(`${argv.join(" ")} printed no record (${e.message})`)); } });
    });
}
async function runAll(todo, file, jobs, name) {
    const t0 = Date.now(); console.log(`${todo.length} jobs to run, ${jobs} at a time; no score is printed`);
    let next = 0, failed = null;
    const worker = async () => { while (next < todo.length && !failed) { const argv = todo[next++], t = Date.now(); try { const rec = await jobOnce(argv);
        fs.appendFileSync(file, JSON.stringify(rec) + "\n"); console.log(`  ${argv.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${name}. Commit it before going on.`);
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "devjob") process.stdout.write(JSON.stringify(FP.devOne(args.arm, args.s, A.flightF(allFiles()))) + "\n");
else if (args.cmd === "job") process.stdout.write(JSON.stringify(FP.heldOne(args.arm, args.s, args.k, A.flightF(allFiles()), devD())) + "\n");
else if (args.cmd === "recheck") process.stdout.write(JSON.stringify({ ...FP.heldOne("HOMEP", FP.SEEDS[0], 1, A.flightF(allFiles()), devD(), FP.H1.slice(0, FP.RECHECK)), kind: "recheck" }) + "\n");
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${FP.RESULTS} is not there: HELD has not been flown`); process.exitCode = 1; }
    else { const R = FP.reading(linesIn(FILE), linesIn(DEVFILE), allFiles()); for (const l of FP.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else if (args.cmd === "dev") {
    const have = linesIn(DEVFILE), todo = [];
    for (const arm of FP.ARMS) for (const s of FP.SEEDS) if (!have.some((r) => r.kind === "dev" && r.arm === arm && r.s === s)) todo.push(["devjob", arm, String(s)]);
    await runAll(todo, DEVFILE, args.jobs, FP.DEV_RESULTS);
} else {
    let D = null; try { D = devD(); } catch (e) { console.error(e.message); process.exitCode = 1; }
    if (D === Math.PI) { console.log(`DEV chose pi: ${FP.WORDS.NOTHING}. HELD is not flown.`); }
    else if (D !== null) {
        const have = linesIn(FILE), todo = [];
        for (const k of [1, 2]) for (const arm of FP.ARMS) for (const s of FP.SEEDS) if (!have.some((r) => r.kind === "fly" && r.arm === arm && r.s === s && r.set === k)) todo.push(["job", arm, String(s), String(k)]);
        if (!have.some((r) => r.kind === "recheck")) todo.splice(Math.min(2, todo.length), 0, ["recheck"]);
        await runAll(todo, FILE, args.jobs, FP.RESULTS);
    }
}
