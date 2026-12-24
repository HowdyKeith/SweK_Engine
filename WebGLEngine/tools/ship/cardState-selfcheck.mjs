// WebGLEngine/tools/ship/cardState-selfcheck.mjs
//
// Run: node tools/ship/cardState-selfcheck.mjs      (brain/CARD_STATE_2026-12-22.md)
//
// The card's state around a GPU timing run: the parse, the reading, the rule, the printed line, the command with a stand-in nvidia-smi, the round runner, and that every command that times a GPU kernel records it.
// The last line prints THIS box's card and asserts nothing about it: on Greener that line is the registered reading of R1 to R3.
//
// NOT CHECKED: that 10 percent and half the memory are the right limits (chosen, not measured), and that a quiet card gives a true time.
//
// SABOTAGES (2026-12-22, each run in a separate checkout, red by the row named, put back, md5 the same):
//   cardState.mjs: K1 an unanswered field read as 0 -> 1, 2b, 3d. K2 the last use and not the median -> 2. K3 the last memory and not the largest -> 2. K4 a failed sample skipped -> the gate stops on a TypeError (exit 1, no row);
//   K4b only a later one read as an empty answer -> 2b. K5 the use limit at 25 -> 3, 3c, 3e. K6, K7 at a limit counts as busy -> 3b. K8 missing is QUIET -> 3d, 4, 6b. K9 the second reading not judged -> 3c, 3d, 3e and others.
//   K10 UNKNOWN beats BUSY -> 3e. K11 BUSY without its warning -> 4. K12 a hang waits for ever -> 6c. K13 the absent tool not named -> 6b. K20 samples back to back -> 2. K21 end() keeps the first reading -> 4, 4b, 7.
//   K22 another field asked for -> 6. K23 the host in the record -> 2c. K24 the card's number lost -> 3f.
//   The wiring: K14 the runner's second reading taken at once -> 7. K15 no card in the timing row -> 7. K16 H119 without startCard() -> 5. K17 H143 not printing the line -> 5. K26 the peer's log without the line -> peerJobs-selfcheck's own row.
//   The scan: K18 blind to every device -> 5, 5b, 5c, 5d. K19 H119 left out by name -> 5b, 5c. K25 imports not followed -> 5b, 5c, 5d.
//   K27 the shortened copy of rows 6 to 7 also moves the use limit -> 6a. After rows 6 to 7 went onto the copy, K5, K8, K12 to K15, K21 and K22 were run again: each red as above.
// 2026-12-23, the stop handed to node's own spawn timeout (boundaryLint named the kill nothing re-checked): the timeout option left out 6c | nothing answering for an output left open 6d | a stopped one said as an exit 6c.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as C from "./cardState.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "../.."), WIN = process.platform === "win32", J = JSON.stringify;
let fails = 0;
const ok = (name, pass, detail = "") => { if (!pass) fails++; console.log(`  ${pass ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const row = (use, used, { i = 0, total = 8192, name = "NVIDIA GeForce GTX 1080" } = {}) => `${i}, ${name}, ${use}, ${used}, ${total}, 1607, 1911, P2, 45`;
const feed = (answers) => { let i = 0; return async () => { const a = answers[Math.min(i++, answers.length - 1)]; return typeof a === "string" ? { ok: true, out: a } : a; }; };
const read = (answers, o = {}) => { const slept = []; let t = 1e12; return C.readCard({ query: feed(answers), sleep: async (ms) => { slept.push(ms); t += ms; }, now: () => t, ...o }).then((r) => ({ r, slept })); };
const at = async (use, used, o) => (await read([row(use, used, o)])).r;

{   // 1: the parse
    const two = C.parseCard(`${row(3, 700)}\r\n${row(55, 4000, { i: 1, name: "NVIDIA RTX A2000" })}\r\n`), na = C.parseCard("0, NVIDIA GeForce GT 710, [N/A], 312, 2048, [Not Supported], 954, P8, 40\n");
    ok("1 nvidia-smi's line is read field by field, each card its own; a field it will not answer is null and never 0", J(two[0]) === J({ index: 0, name: "NVIDIA GeForce GTX 1080", usePct: 3, usedMiB: 700, totalMiB: 8192, clockMHz: 1607, clockMaxMHz: 1911, pstate: "P2", tempC: 45 }) && two.length === 2 && two[1].index === 1 && two[1].usePct === 55 && na[0].usePct === null && na[0].clockMHz === null && na[0].usedMiB === 312, J(na[0]));
    ok("1b words that are not a card's line are not a card", C.parseCard("No devices were found\n").length === 0 && C.parseCard("").length === 0 && C.parseCard("0, short, 3\n").length === 0);
}
{   // 2: one reading
    const { r, slept } = await read([row(0, 700), row(90, 900), row(4, 700), row(6, 650), row(2, 640), row(8, 640)]);
    ok("2 a reading is six answers half a second apart: the median use, the largest memory taken, every sample kept", r.ok && r.samples === 6 && J(slept) === J([500, 500, 500, 500, 500]) && r.gpus[0].usePct === 5 && r.gpus[0].usedMiB === 900 && J(r.gpus[0].usePcts) === J([0, 90, 4, 6, 2, 8]) && r.seconds === 2.5 && r.at === new Date(1e12).toISOString(), J([r.gpus[0].usePct, r.gpus[0].usedMiB, r.seconds]));
    const none = await read([{ ok: false, why: "no nvidia-smi on this box" }]), late = await read([row(1, 600), row(1, 600), { ok: false, why: "nvidia-smi exited 9" }]), empty = await read(["No devices were found"]), gap = await read([row(1, 600), row("[N/A]", 600), row(1, 600)]);
    ok("2b a sample that fails, first or later, or lists no card, makes the reading NOT READ with the reason; one unanswered use makes the use unknown", !none.r.ok && none.r.why === "no nvidia-smi on this box" && none.slept.length === 0 && !late.r.ok && late.r.why === "nvidia-smi exited 9" && !empty.r.ok && /no card/.test(empty.r.why) && gap.r.ok && gap.r.gpus[0].usePct === null);
    ok("2c a reading carries no process, user, host or path: these are pushed to the repository", J(Object.keys(r)) === J(["ok", "at", "seconds", "samples", "gpus"]) && J(Object.keys(r.gpus[0]).sort()) === J(["clockMHz", "clockMaxMHz", "index", "name", "pstate", "tempC", "totalMiB", "usePct", "usePcts", "usedMiB"]));
}
{   // 3: the rule
    ok("3 the limits are the registered ones: 10 percent, half the memory, six samples half a second apart", C.RULE.busyPct === 10 && C.RULE.freeShare === 0.5 && C.RULE.samples === 6 && C.RULE.everyMs === 500 && Object.isFrozen(C.RULE));
    const q = await at(2, 700), edge = await at(10, 4096), use = await at(11, 700), mem = await at(2, 4097), na = await at("[N/A]", 700), naMem = await at(2, "[N/A]"), no = { ok: false, why: "no nvidia-smi on this box" }, v = (a, b) => C.judgeCard(a, b);
    ok("3b QUIET needs both readings and no busy sign in either; exactly at a limit is quiet", v(q, q).verdict === "QUIET" && v(edge, edge).verdict === "QUIET" && v(q, q).why.length === 0);
    ok("3c !! BUSY from either reading, by use or by memory, saying which and when", v(use, q).verdict === "BUSY" && J(v(use, q).why) === J(["before: 11% in use"]) && J(v(q, use).why) === J(["after: 11% in use"]) && v(mem, q).verdict === "BUSY" && J(v(q, mem).why) === J(["after: 4097 of 8192 MiB taken"]), J(v(mem, q).why));
    ok("3d !! a missing reading or a card that will not say is UNKNOWN, never QUIET", [v(no, no), v(q, no), v(no, q), v(q, null), v(na, q), v(q, naMem)].every((x) => x.verdict === "UNKNOWN" && x.why.length > 0), J(v(q, no).why));
    ok("3e a busy sign beside a missing reading is still BUSY", v(use, no).verdict === "BUSY" && v(no, mem).verdict === "BUSY");
    const pair = (await read([row(1, 600) + "\n" + row(70, 600, { i: 1 })])).r;
    ok("3f with two cards the busy one is named, for which of them the run used is not known here", v(pair, pair).verdict === "BUSY" && /card 1/.test(v(pair, pair).why[0]) && !v(pair, pair).why.some((w) => /card 0/.test(w)));
    const line = async (a, b) => { let k = 0; const s = await C.startCard({ query: async () => ({ ok: true, out: k++ < C.RULE.samples ? a : b }), sleep: async () => {} }); return s.end(); };
    const L1 = await line(row(2, 700), row(3, 710)), L2 = await line(row(2, 700), row(63, 710)), L3 = await (await C.startCard({ query: async () => no, sleep: async () => {} })).end();
    ok("4 the printed line: QUIET with both readings; BUSY says why and that the times are not to be cited alone; UNKNOWN says the card was not shown to be free", L1.verdict === "QUIET" && L1.line === "CARD QUIET; before 2% in use, 700 of 8192 MiB, 1607 MHz P2; after 3% in use, 710 of 8192 MiB, 1607 MHz P2" && /^CARD BUSY \(after: 63% in use\): DO NOT CITE THESE TIMES ALONE/.test(L2.line) && /^CARD UNKNOWN \(before: no nvidia-smi on this box; after: no nvidia-smi on this box\): nothing here says the card was free$/.test(L3.line) && !L3.line.includes("QUIET"), L2.line);
    ok("4b the record keeps the line, the verdict, the reasons and both readings", J(Object.keys(L2)) === J(["line", "verdict", "why", "before", "after"]) && L2.before.gpus[0].usePct === 2 && L2.after.gpus[0].usePct === 63);
}

// 5: every command that times a GPU through node-webgpu. A command opens the device itself and is run, not imported (no export, or its own main); it times when it, or a module it imports directly, reads a clock.
const bare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/[^\n]*/g, "$1"), CLOCK = /performance\.now\b|now = \(\) => Date\.now\(\)/, text = (f) => { try { return bare(fs.readFileSync(f, "utf8")); } catch { return ""; } };
const NO_GPU_TIME = Object.freeze({
    "headToHead111Cmd.mjs": "imports H109 for its identity check; reports agreement, no time",
    "headToHead120Cmd.mjs": "the GPU is only compared with on three fixtures; the times it reports are its CPU arms'",
    "headToHead131Cmd.mjs": "imports H125 for its pinned cases; reports gradients and steps, no time",
    "headToHead138Cmd.mjs": "imports H135 for its scenes; reports crossings, no time",
});
/** null when `src` is no GPU timing command, else what it lacks of: the card read, read again, the line printed. */
const lacks = (src, dir = HERE) => { const s = bare(src);
    if (!/\bresolveWebgpu\(/.test(s) || (/^export /m.test(s) && !/process\.argv\[1\]/.test(s))) return null;
    if (!CLOCK.test(s) && ![...s.matchAll(/^import[^;]*?from\s*["'](\.[^"']+)["']/gm)].some((m) => CLOCK.test(text(path.join(dir, m[1]))))) return null;
    return [[/\bstartCard\(\)/, "startCard()"], [/\.end\(\)/, ".end()"], [/\.line\b/, "the card's line printed"]].filter(([re]) => !re.test(s)).map(([, n]) => n); };
{
    const files = fs.readdirSync(HERE).filter((f) => f.endsWith(".mjs") && !f.endsWith("-selfcheck.mjs")), all = files.map((f) => [f, lacks(fs.readFileSync(path.join(HERE, f), "utf8"))]).filter(([, l]) => l), found = all.filter(([f]) => !(f in NO_GPU_TIME));
    ok("5 !! every command that times the GPU reads the card before and after and prints the line: const card = await startCard(); ... r.card = await card.end(); ... console.log(r.card.line)", found.length > 0 && found.every(([, l]) => l.length === 0), found.filter(([, l]) => l.length).map(([f, l]) => `${f} lacks ${l.join(", ")}`).join("; ") || `${found.length} commands`);
    const known = [98, 103, 109, 113, 119, 125, 133, 134, 135, 136, 139, 140, 141, 142, 143].map((h) => `headToHead${h}Cmd.mjs`).concat("flyGatherBench.mjs", "takeLifScale.mjs", "takeReservoirGpu.mjs", "takeSnowFrameTiming.mjs"), lost = known.filter((k) => !found.some(([f]) => f === k));
    ok("5b the scan finds the nineteen it was built on, so it is not green by finding nothing", lost.length === 0, lost.join(", "));
    const stale = Object.keys(NO_GPU_TIME).filter((f) => { const l = (all.find(([x]) => x === f) || [])[1]; return !l || l.length < 3; });
    ok("5c each of the four left out by name is still a command the scan would ask, and still records no card", stale.length === 0, stale.join(", "));
    const src = fs.readFileSync(path.join(HERE, "headToHead119Cmd.mjs"), "utf8"), was = src.replace(/^.*(startCard|card\.end|card\.line).*\n/gm, "");
    ok("5d control: H119's command as it stood when it ran slow is named by the scan, all three missing; a mention in a comment does not count", J(lacks(was)) === J(["startCard()", ".end()", "the card's line printed"]) && lacks(src.replace("const card = await startCard();", "// startCard()")).includes("startCard()"), J(lacks(was)));
}

// 6: the command and the round runner, with a stand-in nvidia-smi first on PATH (a shell script, so not on Windows, where only the real one is asked: the last line)
if (WIN) console.log("  SKIP  6, 6b, 6c, 7: the stand-in nvidia-smi is a shell script; this box is Windows");
else {
    const T = fs.mkdtempSync(path.join(os.tmpdir(), "card-state-")), bin = path.join(T, "bin"), log = path.join(T, "asked"); fs.mkdirSync(bin);
    const stand = (body) => { fs.writeFileSync(path.join(bin, "nvidia-smi"), "#!/bin/sh\n" + body, { mode: 0o755 }); fs.writeFileSync(log, ""); }, env = { ...process.env, PATH: bin + path.delimiter + "/usr/bin" + path.delimiter + "/bin" };
    // the same module with its half-second waits at 20 ms, in the temporary folder only: rows 6 to 7 ask what is run and said, row 2 asks for the half second. There is no switch for it in the module.
    const real = fs.readFileSync(path.join(HERE, "cardState.mjs"), "utf8"), quick = real.replace("everyMs: 500", "everyMs: 20"), copy = path.join(T, "cardState.mjs"); fs.writeFileSync(copy, quick);
    ok("6a the copy the next rows run differs from the module by the one wait", real.split("everyMs: 500").length === 2 && quick.replace("everyMs: 20", "everyMs: 500") === real);
    const cmd = (args, e = env) => spawnSync(process.execPath, [copy, ...args], { encoding: "utf8", env: e, timeout: 60000 });
    stand(`echo "$@" >> ${log}\necho "${row(4, 812)}"\n`);
    const r = cmd([]), asked = fs.readFileSync(log, "utf8").trim().split("\n"), js = JSON.parse(cmd(["--json"]).stdout);
    ok("6 the command asks nvidia-smi six times for the nine fields as plain numbers and prints the card", r.status === 0 && asked.length === 6 && asked.every((a) => a === "--query-gpu=index,name,utilization.gpu,memory.used,memory.total,clocks.sm,clocks.max.sm,pstate,temperature.gpu --format=csv,noheader,nounits") && /^CARD NOW QUIET: 4% in use, 812 of 8192 MiB/.test(r.stdout) && js.verdict === "QUIET" && js.reading.gpus[0].usedMiB === 812, r.stdout.trim() + r.stderr);
    const absent = cmd([], { ...env, PATH: path.join(T, "empty") }); stand("exit 9\n"); const nine = cmd([]);
    ok("6b no nvidia-smi, and one that fails, are each said and are UNKNOWN", /^CARD NOW UNKNOWN: no nvidia-smi on this box/.test(absent.stdout) && absent.status === 0 && /^CARD NOW UNKNOWN: nvidia-smi exited 9/.test(nine.stdout), absent.stdout.trim() + " | " + nine.stdout.trim());
    stand("exec sleep 30\n"); const t0 = Date.now(), old = process.env.PATH; process.env.PATH = env.PATH; const hung = await C.readCard({ rule: { ...C.RULE, timeoutMs: 400 } }); process.env.PATH = old;
    ok("6c one that hangs is stopped at the limit and said", !hung.ok && /did not answer in 0.4 s$/.test(hung.why) && Date.now() - t0 < 2000, hung.why);
    stand("sleep 6\n"); const t1 = Date.now(); process.env.PATH = env.PATH; const held = await C.readCard({ rule: { ...C.RULE, timeoutMs: 400 } }); process.env.PATH = old;
    ok("6d one that leaves its output open behind it is given 2 s more, then said, and the run goes on", !held.ok && /did not answer in 0.4 s, and its output was still open/.test(held.why) && Date.now() - t1 >= 2300 && Date.now() - t1 < 5000, held.why);
    // 7: the runner, with its own test queue
    const W = path.join(T, "eng", "tools", "ship"); fs.mkdirSync(W, { recursive: true }); fs.copyFileSync(path.join(HERE, "rigRunner.mjs"), path.join(W, "rigRunner.mjs")); fs.copyFileSync(copy, path.join(W, "cardState.mjs"));
    fs.writeFileSync(path.join(W, "headToHead99Cmd.mjs"), 'import fs from "node:fs"; const args = process.argv.slice(2); if (args[0] === "read") { fs.appendFileSync(process.env.ASKED, "RUN\\n"); console.log("ran"); }\n');
    stand(`echo ask >> ${log}\nn=$(wc -l < ${log})\nif [ $n -gt 7 ]; then echo "${row(63, 812)}"; else echo "${row(4, 812)}"; fi\n`);
    const rr = spawnSync(process.execPath, ["tools/ship/rigRunner.mjs", "--rounds", "99", "--workers", "1"], { cwd: path.join(T, "eng"), encoding: "utf8", env: { ...env, ASKED: log }, timeout: 60000 });
    const tl = path.join(T, "eng", "brain", "rig-results", "rig-timings.jsonl"), rec = fs.existsSync(tl) ? JSON.parse(fs.readFileSync(tl, "utf8").trim()) : {}, order = fs.readFileSync(log, "utf8").trim().split("\n"), phaseLog = path.join(T, "eng", "rig-out", "H99-read.log");
    ok("7 !! the round runner reads the card before the phase and after it, never during, and the timing row, the phase log and the console carry it", rr.status === 0 && order.indexOf("RUN") === 6 && order.length === 13 && rec.code === 0 && rec.card && rec.card.verdict === "BUSY" && rec.card.before.gpus[0].usePct === 4 && rec.card.after.gpus[0].usePct === 63 && /finished in \d+ s \(exit 0\); CARD BUSY/.test(rr.stdout) && fs.readFileSync(phaseLog, "utf8").includes("CARD BUSY"), J([order.indexOf("RUN"), order.length, rec.card && rec.card.verdict]) + rr.stderr.slice(0, 300));
    fs.rmSync(T, { recursive: true, force: true });
}

const here = await C.readCard(), hj = C.judgeCard(here, here);
console.log(`  ----  THIS BOX'S CARD, printed and not asserted: ${hj.verdict} ${here.ok ? J({ seconds: here.seconds, gpus: here.gpus }) : here.why}`);
console.log(fails ? `${fails} FAILED` : "all checks pass"); process.exitCode = fails ? 1 : 0;
