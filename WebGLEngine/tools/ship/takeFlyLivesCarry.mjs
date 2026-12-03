// WebGLEngine/tools/ship/takeFlyLivesCarry.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// DO THE LIVES CARRY A COMPARISON? THE COMMAND (registered in brain/FLY_LIVES_CARRY_WIP.md; the arithmetic is tools/ship/flyLivesCarry.mjs).
//
//   node tools/ship/takeFlyLivesCarry.mjs run [--jobs N]   the 48 flies, each life of the 800 kept three ways; HOMEP draw 1 a second time; and HOMEP draw 1's scorers over all 800 (the
//                                                    whole-set check) (those brain/flyLivesCarryRound.jsonl does not hold yet). PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/takeFlyLivesCarry.mjs read          the checks, the decomposition of V and W, and the rule's decision
//   node tools/ship/takeFlyLivesCarry.mjs job ARM S | wholejob   one job's record on stdout (what `run` starts)
//
// About 7 minutes a job in the sandbox. tools/ship/flyLivesCarry-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as PF from "./flyLivesCarry.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as S from "./flySceneTypes.mjs";
import * as T from "./flyTrainedHome.mjs";
import * as G from "./flyTallyCorrect.mjs";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, PF.RESULTS);
const USAGE = "usage: node tools/ship/takeFlyLivesCarry.mjs run [--jobs N] | read | job ARM S | wholejob";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const committedFiles = () => Object.fromEntries(Object.entries(PF.FILES).map(([k, f]) => [k, PF.fileOf(fs.readFileSync(path.join(ENG, f)))]));
const raw = process.argv.slice(2), args = raw[0] === "wholejob" && raw.length === 1 ? { cmd: "wholejob" } : PF.parseArgs(raw);

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`${argv.join(" ")} ended with ${code}`)); try { resolve(JSON.parse(out)); } catch (e) { reject(new Error(`${argv.join(" ")} printed no record (${e.message})`)); } });
    });
}

if (!args || (args.cmd === "run" && !(args.jobs >= 1))) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "job") process.stdout.write(JSON.stringify(PF.perLife(args.arm, args.s, committedFiles())) + "\n");
else if (args.cmd === "wholejob") {
    const F = committedFiles(), s = PF.SEEDS[0], c = N.committedOf("HOMEP", s, F), inner = () => T.flyOf("HOMEP", s, c.weights);
    process.stdout.write(JSON.stringify({ kind: "whole", arm: "HOMEP", s, t100: G.homeOf(() => new CorrectingTally(inner(), 2, 100), PF.LIVES, "type"), t175: G.homeOf(() => new CorrectingTally(inner(), 2, 175), PF.LIVES, "type"), own: S.homeIn(inner(), PF.LIVES, "type") }) + "\n");
} else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${PF.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const R = PF.reading(linesOf(), committedFiles()); for (const l of PF.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else {
    const t0 = Date.now(), have = linesOf(), done = new Set(have.filter((r) => r.kind === "fly").map((r) => r.arm + "/" + r.s)), todo = [];
    if (!have.some((r) => r.kind === "whole")) todo.push([["wholejob"], null]);
    for (const arm of PF.ARMS) for (const s of PF.SEEDS) if (!done.has(arm + "/" + s)) todo.push([["job", arm, String(s)], null]);
    if (!have.some((r) => r.kind === "recheck")) todo.splice(Math.min(2, todo.length), 0, [["job", "HOMEP", String(PF.SEEDS[0])], (rec) => ({ kind: "recheck", arm: rec.arm, s: rec.s, t100: rec.t100, t175: rec.t175, own: rec.own })]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time; no score is printed`);
    let next = 0, failed = null;
    const worker = async () => { while (next < todo.length && !failed) { const [argv, wrapRec] = todo[next++], t = Date.now(); try { const rec = await jobOnce(argv);
        fs.appendFileSync(FILE, JSON.stringify(wrapRec ? wrapRec(rec) : rec) + "\n"); console.log(`  ${argv.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${PF.RESULTS}. Commit it before reading it (node tools/ship/takeFlyLivesCarry.mjs read).`);
}
