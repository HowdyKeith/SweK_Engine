#!/usr/bin/env node
// WebGLEngine/tools/ship/takePinballLanes.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE LIT LANES, the command (brain/PINBALL_LANES_WIP.md, tools/ship/pinballLanes.mjs):
//   node tools/ship/takePinballLanes.mjs baseline        the hand players on the 1,200 balls, into brain/pinballLanesBaseline.json: committed before any training
//   node tools/ship/takePinballLanes.mjs run [--jobs N]  the trainings that are not there yet, brain 1 again, then the champion's audit, into brain/pinballLanesRound.jsonl. PRINTS NO SCORE: it is committed before it is read
//   node tools/ship/takePinballLanes.mjs read            the checks and the words
//   node tools/ship/takePinballLanes.mjs brain S | recheck | audit    one job, its record on stdout (run uses these)
"use strict";
import fs from "node:fs"; import path from "node:path"; import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url"; import * as P from "./pinballLanes.mjs";
const ME = fileURLToPath(import.meta.url), ENG = path.resolve(path.dirname(ME), "..", ".."), FILE = path.join(ENG, P.RESULTS), BASE = path.join(ENG, P.BASELINE), lines = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []), base = () => (fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, "utf8")) : null);
const [cmd, ...rest] = process.argv.slice(2), say = (r) => process.stdout.write(JSON.stringify(r) + "\n"), stop = (why, code = 1) => { console.error(why); process.exitCode = code; }, whole = (v, max) => (/^\d+$/.test(v || "") && +v >= 1 && +v <= max ? +v : 0);
const job = (argv) => new Promise((ok, no) => { const c = spawn(process.execPath, [ME, ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = ""; c.stdout.on("data", (d) => { out += d; }); c.on("error", no); c.on("close", (code) => { try { if (code) throw new Error("it ended with " + code); ok(JSON.parse(out)); } catch (e) { no(new Error(`${argv.join(" ")}: ${e.message}`)); } }); });
if (cmd === "baseline" && !rest.length) { if (base()) stop(`${P.BASELINE} is there already: it is recorded once`); else { fs.writeFileSync(BASE, JSON.stringify(P.baseline()) + "\n"); console.log(`wrote ${P.BASELINE}: commit it before any training`); } }
else if (cmd === "brain" && rest.length === 1 && P.BRAIN_SEEDS.includes(whole(rest[0], 99))) say(P.trainBrain(+rest[0]));
else if (cmd === "recheck" && !rest.length) say({ ...P.trainBrain(P.BRAIN_SEEDS[0]), kind: "recheck" });
else if (cmd === "audit" && !rest.length) { const b = lines().filter((r) => r.kind === "brain"); if (b.length !== P.BRAIN_SEEDS.length) stop("the audit is played once every brain is in"); else say(P.auditOf(P.champion(b))); }
else if (cmd === "read" && !rest.length) { if (!base() || !lines().length) stop("the round has not been run"); else { const r = P.reading(lines(), base()); for (const l of P.readingLines(r)) console.log(l); if (r.checks.length) process.exitCode = 1; } }
else if (cmd === "run" && (!rest.length || (rest.length === 2 && rest[0] === "--jobs" && whole(rest[1], 32)))) {
    if (!base()) stop(`${P.BASELINE} is not there: the hand players are recorded and committed before any training`);
    else { const have = lines(), todo = [...P.BRAIN_SEEDS.filter((s) => !have.some((r) => r.kind === "brain" && r.seed === s)).map((s) => ["brain", String(s)]), ...(have.some((r) => r.kind === "recheck") ? [] : [["recheck"]])]; let failed = null; console.log(`${todo.length} trainings, then the audit; no score is printed`);
        const worker = async () => { while (todo.length && !failed) { const j = todo.shift(); try { const r = await job(j); fs.appendFileSync(FILE, JSON.stringify(r) + "\n"); console.log(`  ${j.join(" ")} done, ${r.minutes.toFixed(1)} min`); } catch (e) { failed = e; } } }; await Promise.all(Array.from({ length: rest.length ? +rest[1] : 3 }, worker));
        if (failed) stop(`stopped: ${failed.message}; run again to go on`); else { if (!lines().some((r) => r.kind === "audit")) fs.appendFileSync(FILE, JSON.stringify(await job(["audit"])) + "\n"); console.log(`done: commit ${P.RESULTS} before reading it`); } }
} else stop("usage: node tools/ship/takePinballLanes.mjs baseline | run [--jobs N] | read | brain S | recheck | audit", 2);
