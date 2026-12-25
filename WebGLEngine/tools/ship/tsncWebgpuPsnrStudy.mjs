// WebGLEngine/tools/ship/tsncWebgpuPsnrStudy.mjs -- UNNUMBERED. Export-free command (logic: tools/ship/tsncWebgpuPsnr.mjs, gate: tools/ship/tsncWebgpuPsnr-selfcheck.mjs).
//   node tools/ship/tsncWebgpuPsnrStudy.mjs [--cache <folder>] [--limit <n>] [--which low|high|both]
// Reads the bundles in ~/.swek/peerjobs/cache/tsnc-own-sets-{low,high}, the sources in ~/.swek/tsnc/sets (SWEK_TSNC_SETS), and Intel's own scores for the control from the committed results
// brain/tsnc_rig_low_rerun (NOT brain/tsnc_rig_low: the `low` bundles in the runner's cache are the REPEAT run's, RESULT 8; run 1's scores differ on three sets) and brain/tsnc_rig_high. Hardware launch flags (SWEK_LAUNCH_ARGS overrides). Writes render/tsnc-webgpu-psnr.json; exits 1 if anything failed.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./tsncWebgpuPsnr.mjs";
import { runInEngineOrigin, HARDWARE_ARGS } from "./webgpuHarness.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = parseOrExit("tsncWebgpuPsnrStudy", { values: { "--cache": "path", "--limit": "number", "--which": "string" } }), arg = (k, d) => cli.values[k] ?? d;
const root = path.join(os.homedir(), ".swek", "peerjobs", "cache"), cache = arg("--cache", path.join(root, "tsnc-webgpu-psnr")), which = arg("--which", "both"), limit = Number(arg("--limit", "0")) || 0;
if (!["low", "high", "both"].includes(which)) { console.error("tsncWebgpuPsnrStudy: --which needs low, high or both"); process.exit(2); }
const sources = W.SOURCES.filter((s) => which === "both" || s.preset === which).map((s) => ({ preset: s.preset, dir: process.env.SWEK_TSNC_BUNDLES || path.join(root, s.study) }));
const sets = process.env.SWEK_TSNC_SETS || path.join(os.homedir(), ".swek", "tsnc", "sets");
const intelFile = { low: "brain/tsnc_rig_low_rerun/tsnc-own-sets-low--tsnc-own-sets-low.json", high: "brain/tsnc_rig_high/tsnc-own-sets-high--tsnc-own-sets-high.json" };
const intelRows = {}; for (const [p, f] of Object.entries(intelFile)) { try { intelRows[p] = JSON.parse(fs.readFileSync(path.join(ENG, f), "utf8")).sets; } catch { intelRows[p] = []; } }
const intel = (preset, set) => { const r = (intelRows[preset] || []).find((x) => x.set === set); return r && r.score ? r.score : null; };
const launchArgs = process.env.SWEK_LAUNCH_ARGS ? process.env.SWEK_LAUNCH_ARGS.split(/\s+/).filter(Boolean) : [...HARDWARE_ARGS];
const io = { list: (d) => (fs.existsSync(d) ? fs.readdirSync(d) : null), read: (p) => fs.readFileSync(p), exists: (p) => fs.existsSync(p), readJson: (p) => JSON.parse(fs.readFileSync(p, "utf8")),
    write: (p, t) => fs.writeFileSync(p, t), mkdir: (p) => fs.mkdirSync(p, { recursive: true }),
    browse: (o) => runInEngineOrigin({ engineRoot: ENG, timeoutMs: o.timeoutMs, launchArgs, script: o.script, args: o.args }) };
const report = { ...(await W.runStudy({ sources, sets, intel, cache, limit }, io)), host: os.hostname(), platform: process.platform, node: process.version, launchArgs, at: new Date().toISOString() };
fs.mkdirSync(path.join(ENG, "render"), { recursive: true });
fs.writeFileSync(path.join(ENG, "render", "tsnc-webgpu-psnr.json"), JSON.stringify(report, null, 1) + "\n");
const s = report.summary;
console.log(`tsncWebgpuPsnrStudy: ${report.ok ? "OK" : "FAILED"}; ${s.ok}/${s.bundles} bundles; worst control difference ${s.worstControlDiff} dB; adapter ${report.adapter ? [report.adapter.vendor, report.adapter.architecture].filter(Boolean).join(" ") : "none"}${report.software ? " (SOFTWARE)" : ""}; ${report.problems.length} problems`);
for (const p of report.problems) console.log("  " + p);
for (const r of report.rows) if (r.ok) console.log(`  ${r.preset}__${r.set}: GPU minus CPU against the source ${["diff", "norm", "arm"].map((c) => `${c} ${r.images[c].gpuMinusCpu}`).join(", ")} dB; GPU against CPU ${["diff", "norm", "arm"].map((c) => r.images[c].gpuVsCpu).join("/")} dB`);
process.exit(report.ok ? 0 : 1);
