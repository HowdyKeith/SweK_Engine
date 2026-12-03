// WebGLEngine/tools/ship/headToHead87Cmd.mjs -- the command for tools/ship/headToHead87.mjs (export-free on purpose). Round H87 of brain/HEAD_TO_HEAD.md.
//   node tools/ship/headToHead87Cmd.mjs search [--workers 4] [--out brain/rig-results/head-to-head87-search.jsonl] [--smoke]     the 4 continuations (H75's four searches at 0.32, seeds 26011-26014, from their stored states at 1800 to 3600 iterations, checkpoints added at 2400/3000/3600), one process each, each RESUMING from brain/rig-results/head-to-head87-state-<seed>.json when it exists and otherwise starting from H75's brain/rig-results/head-to-head75-state-<seed>.json (read, never written)
//   node tools/ship/headToHead87Cmd.mjs fly [--in brain/rig-results/head-to-head87-search.jsonl] [--parts 4] [--from 107200 --to 107399] [--seconds 160] [--out brain/rig-results]     the thirteen arms flown dark and lit, the report, head-to-head87.json
//   node tools/ship/headToHead87Cmd.mjs fly --from-json brain/rig-results/head-to-head87.json     report the runs of an earlier flight again (no audit flight)
//   node tools/ship/headToHead87Cmd.mjs --one SEED [--smoke]     the child's mode: one resumable continuation, printed as one JSON line
//   node tools/ship/headToHead87Cmd.mjs --part 2/4 --sets-file <path> [--from ... --to ... --seconds ...] --to-file <path>     the child's mode of fly
// `--smoke` first runs a 4-iteration search of H75's loop (checkpoints 2 and 4, state every 2, 4 train ids at 40 s) into a temporary state directory and continues it to 8 iterations (checkpoints 6 and 8 added): the plumbing of the continuation, not the recipe; its records are marked and `fly` refuses them.
// Reads H27's, H32's, H61's and H75's stored results (H61's champion, H75's four 1800-iteration networks, search and states, H32's search and resume proof) and network-Wip; nothing of theirs is written.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as X from "./headToHead87.mjs";
import * as X32 from "./headToHead32.mjs";
import * as X61 from "./headToHead61.mjs";
import * as X75 from "./headToHead75.mjs";
const eng = fileURLToPath(new URL("../../", import.meta.url)), self = fileURLToPath(import.meta.url);
const args = process.argv.slice(2), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, has = (k) => args.includes(k);
const smoke = has("--smoke");
const RR = eng + "brain/rig-results/";
const SMOKE = { pre: 4, preCheckpoints: [2, 4], iters: 8, checkpoints: [2, 4, 6, 8], stateEvery: 2, train: [{ from: 26000, to: 26003 }], held: { from: X.HELD.from, to: X.HELD.from + 1 }, seconds: 40 };
const readRows = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const loadWip = () => JSON.parse(fs.readFileSync(eng + "brain/pilotSubWeightsWip.json", "utf8")).weights;
const readJ = (f) => JSON.parse(fs.readFileSync(RR + f, "utf8"));
const h27Sets = () => { const f = readJ("head-to-head27.json").fresh; return { laws: [f.laws[3]] }; };
const h32Rows = () => readRows(RR + "head-to-head32-search.jsonl");
const h61Rows = () => readRows(RR + "head-to-head61-search.jsonl");
const h75Rows = () => readRows(RR + "head-to-head75-search.jsonl");
const oldSets = () => ({ p16: X61.champion(h61Rows(), 1800).weights, p32: X75.SEEDS.P32.map((s) => h75Rows().find((r) => r.group === "P32" && r.seed === s).checkpoints.find((k) => k.iter === 1800).weights) });
const allSeeds = () => [...new Set(fs.readdirSync(RR).filter((f) => /^head-to-head\d+-search\.jsonl$/.test(f) && f !== "head-to-head87-search.jsonl").flatMap((f) => readRows(RR + f).map((x) => x.seed)))];
const originals = () => ({ original: { search: readRows(RR + "head-to-head27-search.jsonl") }, h32: { search: h32Rows() }, h61: { search: h61Rows() }, h75: { search: h75Rows() }, earlier: allSeeds(), proof32: readJ("head-to-head32-proof.json") });
const armsOfPart = (p, P) => X.ARM_IDS.filter((a, i) => a === "autopilot" || i % P === p);
const range = { from: Number(val("--from", X.IDS.from)), to: Number(val("--to", X.IDS.to)) }, seconds = Number(val("--seconds", X.SECONDS));
const freshOf = (rows) => ({ nets: X.SEEDS.P32.map((s) => rows.find((r) => r.seed === s && r.group === "P32").checkpoints.find((k) => k.iter === 3600).weights) });
const stateDir = () => (smoke ? (process.env.H87_SMOKE_STATE || path.join(os.tmpdir(), "h87-smoke-state")) : RR), stateFile = (seed) => path.join(stateDir(), `head-to-head87-state-${seed}.json`);
const finish = (au, out) => {
    const lines = X.report(au); for (const l of lines) console.log(l);
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, "head-to-head87.json"), JSON.stringify({ range: au.range, seconds: au.seconds, fresh: au.fresh, search: au.search, fixture: au.fixture, report: lines, dark: au.dark, lit: au.lit }));
};
if (has("--one")) {
    const seed = Number(val("--one", "")), file = stateFile(seed);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const save = (st) => X.saveStateAtomic(fs, file, st);
    let rec;
    if (smoke) {
        // the plumbing: a short finished search of H75's loop, then its state lifted to SMOKE.iters and continued with H87's continueSearch
        const pre = path.join(stateDir(), `pre-${seed}.json`), o = { stateEvery: SMOKE.stateEvery, train: SMOKE.train, held: SMOKE.held, seconds: SMOKE.seconds };
        if (!fs.existsSync(file)) { if (!fs.existsSync(pre)) X75.longSearch(seed, "P32", loadWip(), { ...o, iters: SMOKE.pre, checkpoints: SMOKE.preCheckpoints, save: (st) => X.saveStateAtomic(fs, pre, st) }); }
        const st = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : { ...JSON.parse(fs.readFileSync(pre, "utf8")), iters: SMOKE.iters };
        rec = X.continueSearch(seed, st, { ...o, iters: SMOKE.iters, checkpoints: SMOKE.checkpoints, save });
    } else {
        const st = X.loadState(fs, file, { seed }) || X.liftState(JSON.parse(fs.readFileSync(RR + `head-to-head75-state-${seed}.json`, "utf8")), seed);
        rec = X.continueSearch(seed, st, { save });
    }
    console.log(JSON.stringify({ ...rec, smoke }));
} else if (args[0] === "search") {
    const outFile = path.resolve(val("--out", smoke ? path.join(os.tmpdir(), "h87-smoke-search.jsonl") : RR + "head-to-head87-search.jsonl")), done = new Set(readRows(outFile).map((r) => `${r.seed}:${r.group}`)), workers = Number(val("--workers", 4));
    const todo = X.SEEDS.P32.map((s) => [s, "P32"]).filter(([s, g]) => !done.has(`${s}:${g}`));
    console.log(`[h87 search] ${todo.length} searches to run, ${done.size} already in ${outFile}, ${workers} workers${smoke ? " (SMOKE)" : ""}`);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    let running = 0, next = 0, failed = 0;
    await new Promise((resolve) => {
        const launch = () => {
            while (running < workers && next < todo.length) {
                const [seed, group] = todo[next++], t0 = Date.now(); running++;
                const child = spawn(process.execPath, [self, "--one", `${seed}`, ...(smoke ? ["--smoke"] : [])], { stdio: ["ignore", "pipe", "inherit"] });
                let buf = ""; child.stdout.on("data", (d) => { buf += d; });
                child.on("close", (code) => {
                    running--;
                    const line = buf.split("\n").filter(Boolean).pop();
                    if (code === 0 && line) { fs.appendFileSync(outFile, line + "\n"); const r = JSON.parse(line); console.log(`[h87 search] ${group} seed ${seed}: start ${r.startTrain.toFixed(4)}; ${r.checkpoints.map((k) => `${k.iter}: train ${k.trainScore.toFixed(4)} held ${k.heldScore.toFixed(4)} acc ${k.accepted}`).join("; ")}; lost-flights ${r.lostFlights} (${Math.round((Date.now() - t0) / 1000)} s)`); }
                    else { failed++; console.log(`[h87 search] ${group} seed ${seed} FAILED (exit ${code})`); }
                    if (next >= todo.length && running === 0) resolve(); else launch();
                });
            }
            if (!todo.length) resolve();
        };
        launch();
    });
    console.log(`[h87 search] done${failed ? `, ${failed} FAILED (run again to resume)` : ""}`); process.exitCode = failed ? 1 : 0;
} else if (has("--part")) {
    const [p, P] = val("--part", "0/1").split("/").map(Number), file = val("--to-file", null), sf = val("--sets-file", null);
    if (!file || !sf) { console.error("--part needs --to-file and --sets-file"); process.exit(2); }
    const sets = JSON.parse(fs.readFileSync(sf, "utf8")), au = X.audit(loadWip(), sets.h27, sets.old, sets.fresh, { range, seconds, arms: armsOfPart(p, P) });
    fs.writeFileSync(file, JSON.stringify({ dark: au.dark, lit: au.lit }));
} else if (args[0] === "fly" && has("--from-json")) {
    const j = JSON.parse(fs.readFileSync(path.resolve(val("--from-json", "")), "utf8")), wip = loadWip();
    finish({ dark: j.dark, lit: j.lit, range: j.range, seconds: j.seconds, wip, h27: h27Sets(), old: oldSets(), fresh: j.fresh, search: j.search, ...originals(), fixture: j.fixture,  c02: X.LAW_C02.slice() }, path.resolve(val("--out", RR)));
} else if (args[0] === "fly") {
    const inFile = path.resolve(val("--in", RR + "head-to-head87-search.jsonl")), rows = readRows(inFile);
    if (!rows.length) { console.error(`no search file at ${inFile} (run search first)`); process.exit(2); }
    if (rows.some((r) => r.smoke)) { console.error("the search file holds SMOKE records: fly refuses them (search again without --smoke)"); process.exit(2); }
    let fresh; try { fresh = freshOf(rows); X.champion(rows, 3600); } catch (e) { console.error(String(e.message)); process.exit(2); }
    const wip = loadWip(), h27 = h27Sets(), old = oldSets(), fixture = X.fixtureOf();
    const parts = Number(val("--parts", 4)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h87-")), files = Array.from({ length: parts }, (_, p) => path.join(tmp, `part${p}.json`)), sfile = path.join(tmp, "sets.json");
    fs.writeFileSync(sfile, JSON.stringify({ h27, old, fresh }));
    console.log(`[h87] 3600-iteration champion: seed ${X.champion(rows, 3600).seed}; flying ${X.ARM_IDS.length} arms on ids ${range.from}-${range.to}, ${seconds} s, dark and lit, in ${parts} parts`);
    const codes = await Promise.all(files.map((f, p) => new Promise((resolve) => {
        const child = spawn(process.execPath, [self, "--part", `${p}/${parts}`, "--sets-file", sfile, "--to-file", f, "--from", String(range.from), "--to", String(range.to), "--seconds", String(seconds)], { stdio: ["ignore", "inherit", "inherit"] });
        child.on("close", resolve);
    })));
    if (codes.some((c) => c !== 0)) { console.error(`a part FAILED (exit codes ${codes.join(", ")})`); process.exit(1); }
    const dark = {}, lit = {};
    for (const f of files) { const d = JSON.parse(fs.readFileSync(f, "utf8")); for (const [a, runs] of Object.entries(d.dark)) if (!(a in dark)) dark[a] = runs; for (const [a, runs] of Object.entries(d.lit)) if (!(a in lit)) lit[a] = runs; }
    fs.rmSync(tmp, { recursive: true, force: true });
    const ordered = [...rows].sort((a, b) => a.seed - b.seed);
    finish({ dark, lit, range, seconds, wip, h27, old, fresh, search: ordered, ...originals(), fixture, c02: X.LAW_C02.slice() }, path.resolve(val("--out", RR)));
} else { console.error("usage: search | fly | --one SEED   (see the header)"); process.exit(2); }
