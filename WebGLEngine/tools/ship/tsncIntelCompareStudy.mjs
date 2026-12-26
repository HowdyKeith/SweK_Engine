// WebGLEngine/tools/ship/tsncIntelCompareStudy.mjs -- UNNUMBERED. Export-free command (logic: tools/ship/tsncIntelCompare.mjs, gate: tools/ship/tsncIntelCompare-selfcheck.mjs).
//   node tools/ship/tsncIntelCompareStudy.mjs [--cache <folder>] [--limit <n>] [--which low|high|both]
// Bundles: ~/.swek/peerjobs/cache/tsnc-own-sets-{low,high}. Intel's decoder: SWEK_TSNC_BIN (default ~/.swek/tsnc/bin). Hardware launch flags (SWEK_LAUNCH_ARGS overrides). Prints one line per bundle as it finishes.
// Writes render/tsnc-intel-compare.json; exits 1 if anything failed.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as W from "./tsncIntelCompare.mjs";
import { runInEngineOrigin, HARDWARE_ARGS } from "./webgpuHarness.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = parseOrExit("tsncIntelCompareStudy", { values: { "--cache": "path", "--limit": "number", "--which": "string" } }), arg = (k, d) => cli.values[k] ?? d;
const root = path.join(os.homedir(), ".swek", "peerjobs", "cache"), cache = arg("--cache", path.join(root, "tsnc-intel-compare")), which = arg("--which", "both"), limit = Number(arg("--limit", "0")) || 0;
if (!["low", "high", "both"].includes(which)) { console.error("tsncIntelCompareStudy: --which needs low, high or both"); process.exit(2); }
const sources = W.SOURCES.filter((s) => which === "both" || s.preset === which).map((s) => ({ preset: s.preset, dir: process.env.SWEK_TSNC_BUNDLES || path.join(root, s.study) }));
const bin = process.env.SWEK_TSNC_BIN || path.join(os.homedir(), ".swek", "tsnc", "bin"), work = path.join(cache, "_work");
const launchArgs = process.env.SWEK_LAUNCH_ARGS ? process.env.SWEK_LAUNCH_ARGS.split(/\s+/).filter(Boolean) : [...HARDWARE_ARGS];
const run = (cmd, args, { timeoutS }) => { const t = Date.now(), r = spawnSync(cmd, args, { encoding: "utf8", timeout: timeoutS * 1000, maxBuffer: 256 * 1024 * 1024, windowsHide: true }); return { code: r.status === null ? 1 : r.status, stdout: r.stdout || "", stderr: (r.stderr || "") + (r.error ? `\n${r.error.message}` : ""), ms: Date.now() - t, timedOut: !!(r.error && r.error.code === "ETIMEDOUT") }; };
const io = { list: (d) => (fs.existsSync(d) ? fs.readdirSync(d) : null), read: (p) => fs.readFileSync(p), exists: (p) => fs.existsSync(p), readJson: (p) => JSON.parse(fs.readFileSync(p, "utf8")),
    write: (p, t) => { fs.writeFileSync(p, t); console.log(`  done ${path.basename(p).replace(".done.json", "")}`); }, mkdir: (p) => fs.mkdirSync(p, { recursive: true }), rmdir: (p) => fs.rmSync(p, { recursive: true, force: true }), run,
    browse: (o) => runInEngineOrigin({ engineRoot: ENG, timeoutMs: o.timeoutMs, launchArgs, script: o.script, args: o.args }) };
const report = { ...(await W.runStudy({ sources, bin, work, cache, limit }, io)), host: os.hostname(), platform: process.platform, node: process.version, launchArgs, at: new Date().toISOString() };
try { fs.rmSync(work, { recursive: true, force: true }); } catch { /* scratch */ }
fs.mkdirSync(path.join(ENG, "render"), { recursive: true });
fs.writeFileSync(path.join(ENG, "render", "tsnc-intel-compare.json"), JSON.stringify(report, null, 1) + "\n");
console.log(`tsncIntelCompareStudy: ${report.ok ? "OK" : "FAILED"}; ${report.summary.ok}/${report.summary.bundles} bundles; adapter ${report.adapter ? [report.adapter.vendor, report.adapter.architecture].filter(Boolean).join(" ") : "none"}${report.software ? " (SOFTWARE)" : ""}; ${report.problems.length} problems`);
for (const p of report.problems) console.log("  " + p);
for (const [pre, o] of Object.entries(report.summary.byPreset)) for (const [k, v] of Object.entries(o.pairs)) if (v) console.log(`  ${pre} ${k}: lowest PSNR ${v.lowestPsnr} dB, largest difference ${v.largestDiff}, ${v.identicalImages}/${v.images} images identical`);
process.exit(report.ok ? 0 : 1);
