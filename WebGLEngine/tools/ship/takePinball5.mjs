// WebGLEngine/tools/ship/takePinball5.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF PINBALL ROUND 5 (registered in brain/PINBALL5_WIP.md before this file existed). The arithmetic is tools/ship/pinball5.mjs.
//
//   node tools/ship/takePinball5.mjs baseline         SCRIPTED, NONE and RANDOM on the 600 audit balls, into brain/pinball5Baseline.json. Run and
//                                                    committed BEFORE any training: it is the bar, and it is read.
//   node tools/ship/takePinball5.mjs run [--jobs N]   the eight TIME and eight MIX brains and brain 1 of each a second time (those the file does not hold yet), then each
//                                                    group's champion on the audit balls, into brain/pinball5Round.jsonl. PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/takePinball5.mjs read             the checks and the words
//   node tools/ship/takePinball5.mjs brain G S | recheck G | audit G     one job's record on stdout (what `run` starts)
//
// tools/ship/pinball5-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as P from "./pinball5.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, P.RESULTS), BASE = path.join(ENG, P.BASELINE);
const USAGE = "usage: node tools/ship/takePinball5.mjs baseline | run [--jobs N] | read | brain G S | recheck G | audit G   (G is TIME or MIX)";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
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
    if (fs.existsSync(BASE)) { console.error(`${P.BASELINE} is there already: the bar is recorded once`); process.exitCode = 1; }
    else { const b = P.baseline(); fs.writeFileSync(BASE, JSON.stringify(b) + "\n"); console.log(`wrote ${P.BASELINE} (table ${b.simHash.slice(0, 16)}...): commit it, then read it`); }
} else if (args.cmd === "brain") process.stdout.write(JSON.stringify(P.trainBrain(args.group, args.seed)) + "\n");
else if (args.cmd === "recheck") process.stdout.write(JSON.stringify({ ...P.trainBrain(args.group, P.BRAIN_SEEDS[0]), kind: "recheck" }) + "\n");
else if (args.cmd === "audit") {
    const brains = linesOf().filter((r) => r.kind === "brain" && r.group === args.group);
    if (brains.length !== P.BRAIN_SEEDS.length) { console.error(`the ${args.group} audit is played only once every ${args.group} brain is in`); process.exitCode = 1; }
    else process.stdout.write(JSON.stringify(P.auditOf(P.champion(brains, args.group))) + "\n");
} else if (args.cmd === "read") {
    if (!fs.existsSync(FILE) || !fs.existsSync(BASE)) { console.error("the round has not been run"); process.exitCode = 1; }
    else { const R = P.reading(linesOf(), JSON.parse(fs.readFileSync(BASE, "utf8"))); for (const l of P.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else {
    if (!fs.existsSync(BASE)) { console.error(`${P.BASELINE} is not there: the bar is recorded and committed before any training`); process.exitCode = 1; }
    else {
        const t0 = Date.now(), have = linesOf(), todo = [];
        for (const g of P.GROUPS) for (const s of P.BRAIN_SEEDS) if (!have.some((r) => r.kind === "brain" && r.group === g && r.seed === s)) todo.push(["brain", g, String(s)]);
        for (const g of P.GROUPS) if (!have.some((r) => r.kind === "recheck" && r.group === g)) todo.push(["recheck", g]);
        console.log(`${todo.length} trainings to run, ${args.jobs} at a time, then the audits; no score is printed`);
        let next = 0, failed = null;
        const worker = async () => { while (next < todo.length && !failed) { const j = todo[next++], t = Date.now(); try { const rec = await jobOnce(j); fs.appendFileSync(FILE, JSON.stringify(rec) + "\n");
            console.log(`  ${j.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
        await Promise.all(Array.from({ length: Math.min(args.jobs, Math.max(1, todo.length)) }, worker));
        if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
        else {
            for (const g of P.GROUPS) if (!linesOf().some((r) => r.kind === "audit" && r.group === g)) { const rec = await jobOnce(["audit", g]); fs.appendFileSync(FILE, JSON.stringify(rec) + "\n"); console.log(`  audit ${g} done`); }
            console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${P.RESULTS}. Commit it before reading it (node tools/ship/takePinball5.mjs read).`);
        }
    }
}
