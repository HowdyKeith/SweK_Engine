#!/usr/bin/env node
// WebGLEngine/tools/ship/takePinball12.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// PINBALL ROUND 12's command (brain/PINBALL12_WIP.md): brains trained with the limit at 600 seconds.
//   node tools/ship/takePinball12.mjs baseline         LONG, MANY, SCRIPTED and NONE on the 1,200 audit and 100 home balls at limit 600 (and LONG on the validation balls), into
//                                                    brain/pinball12Baseline.json. Run and committed BEFORE any training: it is the bar, and it is read.
//   node tools/ship/takePinball12.mjs run [--jobs N]   R0, every brain not yet in brain/pinball12Round.jsonl, brain 1 again, then the champion's audit.
//                                                    PRINTS NO SCORE: the file is committed before it is read. A killed run is resumed by running it again.
//   node tools/ship/takePinball12.mjs read             the checks and the words
//   node tools/ship/takePinball12.mjs brain S | recheck | audit | r0    one job, its record on stdout (run uses these)
// Rounds 8 and 10's records are read by their sha256 (tools/ship/pinball11.mjs PRIOR8_SHA, PRIOR10_SHA, BASE10_SHA).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as P from "./pinball12.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, P.RESULTS), BASE = path.join(ENG, P.BASELINE);
const USAGE = "usage: node tools/ship/takePinball12.mjs baseline | run [--jobs N] | read | brain S | recheck | audit | r0";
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
else if (args.cmd === "baseline") {
    const ctx = ctxOfFiles();
    if (fs.existsSync(BASE)) { console.error(`${P.BASELINE} is there already: the bar is recorded once`); process.exitCode = 1; }
    else if (ctx.bad.length) { console.error("the prior records are not the committed files: " + ctx.bad.join("; ")); process.exitCode = 1; }
    else { const b = P.baseline(ctx); fs.writeFileSync(BASE, JSON.stringify(b) + "\n"); console.log(`wrote ${P.BASELINE} (simulation and tables ${b.simHash.slice(0, 16)}...): commit it, then read it`); }
} else if (args.cmd === "brain") process.stdout.write(JSON.stringify(P.trainBrain(args.seed)) + "\n");
else if (args.cmd === "recheck") process.stdout.write(JSON.stringify({ ...P.trainBrain(P.BRAIN_SEEDS[0]), kind: "recheck" }) + "\n");
else if (args.cmd === "r0") process.stdout.write(JSON.stringify(P.sameAsRound8()) + "\n");
else if (args.cmd === "audit") {
    const brains = linesOf().filter((r) => r.kind === "brain");
    if (brains.length !== P.BRAIN_SEEDS.length) { console.error("the audit is played only once every brain is in"); process.exitCode = 1; }
    else process.stdout.write(JSON.stringify(P.auditOf(P.champion(brains))) + "\n");
} else if (args.cmd === "read") {
    if (!fs.existsSync(FILE) || !fs.existsSync(BASE)) { console.error("the round has not been run"); process.exitCode = 1; }
    else { const R = P.reading(linesOf(), JSON.parse(fs.readFileSync(BASE, "utf8")), ctxOfFiles()); for (const l of P.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else {
    if (!fs.existsSync(BASE)) { console.error(`${P.BASELINE} is not there: the bar is recorded and committed before any training`); process.exitCode = 1; }
    else {
        const t0 = Date.now(), have = linesOf(), todo = [];
        if (!have.some((r) => r.kind === "r0")) todo.push(["r0"]);
        for (const s of P.BRAIN_SEEDS) if (!have.some((r) => r.kind === "brain" && r.seed === s)) todo.push(["brain", String(s)]);
        if (!have.some((r) => r.kind === "recheck")) todo.push(["recheck"]);
        console.log(`${todo.length} jobs to run, ${args.jobs} at a time, then the audit; no score is printed`);
        let next = 0, failed = null;
        const worker = async () => { while (next < todo.length && !failed) { const j = todo[next++], t = Date.now(); try { const rec = await jobOnce(j); fs.appendFileSync(FILE, JSON.stringify(rec) + "\n");
            console.log(`  ${j.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
        await Promise.all(Array.from({ length: Math.min(args.jobs, Math.max(1, todo.length)) }, worker));
        if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
        else {
            if (!linesOf().some((r) => r.kind === "audit")) { const rec = await jobOnce(["audit"]); fs.appendFileSync(FILE, JSON.stringify(rec) + "\n"); console.log("  audit done"); }
            console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${P.RESULTS}. Commit it before reading it (node tools/ship/takePinball12.mjs read).`);
        }
    }
}
