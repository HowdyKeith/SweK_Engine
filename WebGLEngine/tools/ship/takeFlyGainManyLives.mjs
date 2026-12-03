// WebGLEngine/tools/ship/takeFlyGainManyLives.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF THE MANY-LIVES ROUND (registered in brain/FLY_GAIN_MANY_LIVES_WIP.md before this file existed). The arithmetic is tools/ship/flyGainManyLives.mjs.
//
//   node tools/ship/takeFlyGainManyLives.mjs run [--jobs N]   every fly and draw on both sets, and HOMEP draw 1 on set 1's first 50 lives a second time (those the file does not hold
//                                                            yet), into brain/flyGainManyLivesRound.jsonl. PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/takeFlyGainManyLives.mjs read             the checks and each reading's word
//   node tools/ship/takeFlyGainManyLives.mjs job ARM S K | tjob S K | recheck     one job's record on stdout (what `run` starts)
//
// About 8 minutes a job in the sandbox, 121 jobs. tools/ship/flyGainManyLives-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as PG from "./flyGainManyLives.mjs";
import * as A from "./flyAuditLifeUnit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, PG.RESULTS);
const USAGE = "usage: node tools/ship/takeFlyGainManyLives.mjs run [--jobs N] | read | job ARM S K | tjob S K | recheck";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const allFiles = () => A.loadFiles((p) => fs.readFileSync(path.join(ENG, p)));
const args = PG.parseArgs(process.argv.slice(2));

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`${argv.join(" ")} ended with ${code}`)); try { resolve(JSON.parse(out)); } catch (e) { reject(new Error(`${argv.join(" ")} printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "job") process.stdout.write(JSON.stringify(PG.flySet(args.arm, args.s, args.k, A.flightF(allFiles()))) + "\n");
else if (args.cmd === "tjob") process.stdout.write(JSON.stringify(PG.drawSet(args.s, args.k, A.flightF(allFiles()))) + "\n");
else if (args.cmd === "recheck") process.stdout.write(JSON.stringify({ ...PG.flySet("HOMEP", PG.SEEDS[0], 1, A.flightF(allFiles()), PG.SET_1.slice(0, PG.RECHECK), null), kind: "recheck" }) + "\n");
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${PG.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const R = PG.reading(linesOf(), allFiles(), PG.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS)))); for (const l of PG.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else {
    const t0 = Date.now(), have = linesOf(), todo = [], has = (k, f) => have.some((r) => r.kind === k && f(r));
    for (const k of [1, 2]) for (const arm of PG.ARMS) for (const s of PG.SEEDS) if (!has("fly", (r) => r.arm === arm && r.s === s && r.set === k)) todo.push(["job", arm, String(s), String(k)]);
    for (const k of [1, 2]) for (const s of PG.DRAWS) if (!has("tdraw", (r) => r.s === s && r.set === k)) todo.push(["tjob", String(s), String(k)]);
    if (!has("recheck", () => true)) todo.splice(Math.min(2, todo.length), 0, ["recheck"]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time; no score is printed`);
    let next = 0, failed = null;
    const worker = async () => { while (next < todo.length && !failed) { const argv = todo[next++], t = Date.now(); try { const rec = await jobOnce(argv);
        fs.appendFileSync(FILE, JSON.stringify(rec) + "\n"); console.log(`  ${argv.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${PG.RESULTS}. Commit it before reading it (node tools/ship/takeFlyGainManyLives.mjs read).`);
}
