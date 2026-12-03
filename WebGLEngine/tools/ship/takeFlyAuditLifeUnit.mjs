// WebGLEngine/tools/ship/takeFlyAuditLifeUnit.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE EARLIER FLY VERDICTS WITH THE LIFE AS THE UNIT: THE COMMAND (registered in brain/FLY_AUDIT_LIFE_UNIT_WIP.md; the arithmetic is tools/ship/flyAuditLifeUnit.mjs).
//
//   node tools/ship/takeFlyAuditLifeUnit.mjs run [--jobs N]   the 48 flies a life at a time on their three sets, the 24 scene-lift draws, the 12 tally-trained draws, and HOMEP draw 1 a
//                                                          second time (those brain/flyAuditLifeUnitRound.jsonl does not hold yet). PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/takeFlyAuditLifeUnit.mjs read     the checks and each reading's verdict
//   node tools/ship/takeFlyAuditLifeUnit.mjs job ARM S | liftjob ARM S | tjob S   one job's record on stdout (what `run` starts)
//
// About 7 minutes a fly job in the sandbox. tools/ship/flyAuditLifeUnit-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as PF from "./flyAuditLifeUnit.mjs";
import * as TT from "./flyTallyTrained.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, PF.RESULTS);
const USAGE = "usage: node tools/ship/takeFlyAuditLifeUnit.mjs run [--jobs N] | read | job ARM S | liftjob ARM S | tjob S";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const allFiles = () => PF.loadFiles((p) => fs.readFileSync(path.join(ENG, p)));
const args = PF.parseArgs(process.argv.slice(2));

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`${argv.join(" ")} ended with ${code}`)); try { resolve(JSON.parse(out)); } catch (e) { reject(new Error(`${argv.join(" ")} printed no record (${e.message})`)); } });
    });
}

if (!args || (args.cmd === "run" && !(args.jobs >= 1))) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "job") process.stdout.write(JSON.stringify(PF.flyOne(args.arm, args.s, PF.flightF(allFiles()))) + "\n");
else if (args.cmd === "liftjob") process.stdout.write(JSON.stringify(PF.liftOne(args.arm, args.s, PF.flightF(allFiles()))) + "\n");
else if (args.cmd === "tjob") process.stdout.write(JSON.stringify(PF.trainedOne(args.s, PF.flightF(allFiles()))) + "\n");
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${PF.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const R = PF.reading(linesOf(), allFiles()); for (const l of PF.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else {
    const t0 = Date.now(), have = linesOf(), todo = [], has = (k, f) => have.some((r) => r.kind === k && f(r));
    for (const arm of PF.ARMS) for (const s of PF.SEEDS) if (!has("fly", (r) => r.arm === arm && r.s === s)) todo.push([["job", arm, String(s)], null]);
    if (!have.some((r) => r.kind === "recheck")) todo.splice(Math.min(2, todo.length), 0, [["job", "HOMEP", String(PF.SEEDS[0])], (rec) => ({ ...rec, kind: "recheck" })]);
    for (const arm of ["HOMET", "HOMEP"]) for (const s of PF.LIFT_SEEDS) if (!has("liftdraw", (r) => r.arm === arm && r.s === s)) todo.push([["liftjob", arm, String(s)], null]);
    for (const s of TT.SEEDS) if (!has("tdraw", (r) => r.s === s)) todo.push([["tjob", String(s)], null]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time; no score is printed`);
    let next = 0, failed = null;
    const worker = async () => { while (next < todo.length && !failed) { const [argv, wrapRec] = todo[next++], t = Date.now(); try { const rec = await jobOnce(argv);
        fs.appendFileSync(FILE, JSON.stringify(wrapRec ? wrapRec(rec) : rec) + "\n"); console.log(`  ${argv.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${PF.RESULTS}. Commit it before reading it (node tools/ship/takeFlyAuditLifeUnit.mjs read).`);
}
