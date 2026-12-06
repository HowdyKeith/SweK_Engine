// WebGLEngine/tools/ship/runMutateIsolated.mjs -- UNNUMBERED (the version is chosen at ship time). THE COMMAND of the sabotage harness (no exports, on purpose; the library is tools/ship/mutateIsolated.mjs and its gate tools/ship/mutateIsolated-selfcheck.mjs).
//   node tools/ship/runMutateIsolated.mjs <gate> <target> [--hand hand.json] [--jobs 4] [--timeout 180000] [--out report.json] [--only names.json] [--eng dir] [--iso dir] [--no-guard]
// <gate> and <target> are files of tools/ship (names or paths; only the base name is used). The token mutants of <target> plus the hand mutants of --hand ([{ "name", "find", "replace" }], `find` exactly once in the target) are run one at a time against <gate> in isolated trees (see the library's header); the real tree is never touched. --only names.json: run only the mutants whose names are listed (a JSON array, the names the report prints: how a survivor is re-run after a gate row is added). --eng names another engine directory (the gate's own fixture tests use it); --iso where the farms are built (default: a fresh directory under the system's temp directory, removed at the end). The gate processes run under a WRITE GUARD (see the library's header: no write whose real path is inside the real tree gets through, a mutant that tries is killed as a crash); --no-guard runs without it, for a gate that writes into the real tree on purpose (the snapshot of the real tree still watches).
// EXIT: 0 when the run was made (survivors are printed and are the reader's to triage: REAL, or EQUIVALENT with the reason), 2 for a usage error, 3 when the unmutated gate is not green in the farm (nothing is run), 4 when the run was made but the REAL tree changed while it went (a mutant may have written through a symlinked directory: the files are listed, nothing is deleted).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tokenMutants, handMutants, runMutants } from "./mutateIsolated.mjs";

const BOOLS = ["--no-guard"], args = process.argv.slice(2).filter((a) => !BOOLS.includes(a)), noGuard = process.argv.includes("--no-guard"), flag = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const pos = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
const [gateArg, targetArg] = pos;
if (!gateArg || !targetArg) { console.log("usage: node tools/ship/runMutateIsolated.mjs <gate> <target> [--hand f] [--jobs n] [--timeout ms] [--out f] [--only f] [--eng dir] [--iso dir] [--no-guard]"); process.exit(2); }
const eng = path.resolve(flag("--eng", fileURLToPath(new URL("../../", import.meta.url)).replace(/[\\/]$/, "")));
const gate = path.basename(gateArg), target = path.basename(targetArg), srcPath = path.join(eng, "tools", "ship", target);
if (!fs.existsSync(srcPath) || !fs.existsSync(path.join(eng, "tools", "ship", gate))) { console.log(`runMutateIsolated: ${!fs.existsSync(srcPath) ? srcPath : path.join(eng, "tools", "ship", gate)} does not exist`); process.exit(2); }
const jobs = Number(flag("--jobs", "4")), timeout = Number(flag("--timeout", "180000"));
if (!(jobs >= 1) || !(timeout >= 1)) { console.log("runMutateIsolated: --jobs and --timeout must be positive numbers"); process.exit(2); }
const src = fs.readFileSync(srcPath, "utf8"), outFile = flag("--out", null), onlyFile = flag("--only", null), handFile = flag("--hand", null);
let mutants = tokenMutants(src);
if (handFile) mutants = mutants.concat(handMutants(src, JSON.parse(fs.readFileSync(handFile, "utf8"))));
if (onlyFile) { const want = new Set(JSON.parse(fs.readFileSync(onlyFile, "utf8"))); mutants = mutants.filter((m) => want.has(m.name)); }
const own = !flag("--iso", null), iso = flag("--iso", null) || fs.mkdtempSync(path.join(os.tmpdir(), "mutiso-"));
/** The files a run changed in the real tree, for the warning: the first 20 as `<change> <path>` and, if there are more, `, and N more`. */
const listTouched = (t) => `${t.slice(0, 20).map((x) => `${x.change} ${x.path}`).join(", ")}${t.length > 20 ? `, and ${t.length - 20} more` : ""}`;
const t0 = Date.now();
console.log(`[mutate] gate ${gate}, target ${target}: ${mutants.length} mutants, ${jobs} jobs`);
const res = await runMutants({ eng, iso, gate, target, mutants, jobs, timeout, guard: !noGuard, log: (l) => console.log(l) });
if (own) fs.rmSync(iso, { recursive: true, force: true });
console.log(`[mutate] control (the unmutated gate in the isolated tree): ${res.control.status}${res.control.detail ? " " + res.control.detail : ""}`);
if (res.control.status !== "alive") { console.log("[mutate] the control is not green: every verdict would be garbage; refusing"); if (res.touched.length) console.log(`[mutate] THE REAL TREE CHANGED DURING THE RUN: ${listTouched(res.touched)}`); process.exit(3); }
const c = res.counts;
console.log(`[mutate] ${c.total} mutants: ${c.red} red, ${c.crash} crash, ${c.hang} hang, ${c.alive} ALIVE, ${c.invalid} invalid (${Math.round((Date.now() - t0) / 1000)} s)`);
for (const r of res.results.filter((x) => x.status === "alive")) console.log(`  ALIVE: ${r.name}`);
if (outFile) fs.writeFileSync(outFile, JSON.stringify({ gate, target, control: res.control, counts: c, touched: res.touched, results: res.results }, null, 1));
if (res.touched.length) { console.log(`[mutate] THE REAL TREE CHANGED DURING THE RUN (a mutant may have written through a symlinked directory): ${listTouched(res.touched)}`); process.exit(4); }
