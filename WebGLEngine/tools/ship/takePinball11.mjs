#!/usr/bin/env node
// WebGLEngine/tools/ship/takePinball11.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// PINBALL ROUND 11's command (brain/PINBALL11_WIP.md): the 60-second limit lifted to 600, nothing trained.
//   node tools/ship/takePinball11.mjs run [--jobs N]   the meta record, the three samples (the lifted limit changes nothing before 60 seconds), then every
//                                                    audit and home ball for LONG, MANY, SCRIPTED and NONE at limit 600 (52 groups of 100 balls).
//                                                    PRINTS NO SCORE: the file is committed before it is read. A killed run is resumed by running it again.
//   node tools/ship/takePinball11.mjs read             the checks and the words
//   node tools/ship/takePinball11.mjs meta | sample PLAYER | balls PLAYER G    one job, its record on stdout (run uses these)
// Rounds 8 and 10's records are read by their sha256 (tools/ship/pinball11.mjs PRIOR8_SHA, PRIOR10_SHA, BASE10_SHA).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as P from "./pinball11.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, P.RESULTS);
const USAGE = "usage: node tools/ship/takePinball11.mjs run [--jobs N] | read | meta | sample PLAYER | balls PLAYER G";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const ctxOfFiles = () => P.ctxFrom((f) => { try { return fs.readFileSync(path.join(ENG, f)); } catch { return null; } });
const args = P.parseArgs(process.argv.slice(2));

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`${argv.join(" ")} ended with ${code}`)); try { resolve(JSON.parse(out)); } catch (e) { reject(new Error(`${argv.join(" ")} printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (["meta", "sample", "balls", "run"].includes(args.cmd) && ctxOfFiles().bad.length) { console.error(ctxOfFiles().bad.join("; ")); process.exitCode = 1; }
else if (args.cmd === "meta") process.stdout.write(JSON.stringify(P.metaOf(ctxOfFiles())) + "\n");
else if (args.cmd === "sample") process.stdout.write(JSON.stringify(P.sampleRecord(ctxOfFiles(), args.player)) + "\n");
else if (args.cmd === "balls") process.stdout.write(JSON.stringify(P.ballsRecord(ctxOfFiles(), args.player, args.g)) + "\n");
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error("the round has not been run"); process.exitCode = 1; }
    else { const R = P.reading(linesOf(), ctxOfFiles()); for (const l of P.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else {
    const t0 = Date.now(), have = linesOf(), todo = [];
    if (!have.some((r) => r.kind === "meta")) todo.push(["meta"]);
    for (const p of P.SAMPLED) if (!have.some((r) => r.kind === "sample" && r.player === p)) todo.push(["sample", p]);
    for (const p of P.PLAYERS) for (let g = 0; g < P.GROUPS; g++) if (!have.some((r) => r.kind === "balls" && r.player === p && r.g === g)) todo.push(["balls", p, String(g)]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time; no score is printed`);
    let next = 0, failed = null;
    const worker = async () => { while (next < todo.length && !failed) { const j = todo[next++], t = Date.now(); try { const rec = await jobOnce(j); fs.appendFileSync(FILE, JSON.stringify(rec) + "\n");
        console.log(`  ${j.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: Math.min(args.jobs, Math.max(1, todo.length)) }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${P.RESULTS}. Commit it before reading it (node tools/ship/takePinball11.mjs read).`);
}
