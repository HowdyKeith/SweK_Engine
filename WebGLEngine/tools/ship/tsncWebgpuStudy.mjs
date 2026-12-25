// WebGLEngine/tools/ship/tsncWebgpuStudy.mjs -- UNNUMBERED. Export-free command (the logic is tools/ship/tsncWebgpuDecode.mjs, held by tools/ship/tsncWebgpuDecode-selfcheck.mjs).
//   node tools/ship/tsncWebgpuStudy.mjs [--cache <folder kept between attempts>] [--limit <n bundles>] [--which low|high|both]
// Reads the bundles the `tsnc-own-sets-low` and `tsnc-own-sets-high` studies left in ~/.swek/peerjobs/cache (override: SWEK_TSNC_BUNDLES = a folder holding <preset>__<set>.tsnc). Launches the browser with
// hardware flags (SWEK_LAUNCH_ARGS overrides). Writes render/tsnc-webgpu-decode.json; exits 1 if anything failed.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./tsncWebgpuDecode.mjs";
import { runInEngineOrigin, HARDWARE_ARGS } from "./webgpuHarness.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = parseOrExit("tsncWebgpuStudy", { values: { "--cache": "path", "--limit": "number", "--which": "string" } }), arg = (k, d) => cli.values[k] ?? d;
const root = path.join(os.homedir(), ".swek", "peerjobs", "cache"), cache = arg("--cache", path.join(root, "tsnc-webgpu-decode")), which = arg("--which", "both"), limit = Number(arg("--limit", "0")) || 0;
if (!["low", "high", "both"].includes(which)) { console.error("tsncWebgpuStudy: --which needs low, high or both"); process.exit(2); }
const sources = W.SOURCES.filter((s) => which === "both" || s.preset === which).map((s) => ({ preset: s.preset, dir: process.env.SWEK_TSNC_BUNDLES || path.join(root, s.study) }));
const launchArgs = process.env.SWEK_LAUNCH_ARGS ? process.env.SWEK_LAUNCH_ARGS.split(/\s+/).filter(Boolean) : [...HARDWARE_ARGS];
const io = { list: (d) => (fs.existsSync(d) ? fs.readdirSync(d) : null), read: (p) => fs.readFileSync(p), exists: (p) => fs.existsSync(p), readJson: (p) => JSON.parse(fs.readFileSync(p, "utf8")),
    write: (p, t) => fs.writeFileSync(p, t), mkdir: (p) => fs.mkdirSync(p, { recursive: true }),
    browse: (o) => runInEngineOrigin({ engineRoot: ENG, timeoutMs: o.timeoutMs, launchArgs, script: o.script, args: o.args }) };
const report = { ...(await W.runStudy({ sources, cache, limit }, io)), host: os.hostname(), platform: process.platform, node: process.version, launchArgs, at: new Date().toISOString() };
fs.mkdirSync(path.join(ENG, "render"), { recursive: true });
fs.writeFileSync(path.join(ENG, "render", "tsnc-webgpu-decode.json"), JSON.stringify(report, null, 1) + "\n");
const s = report.summary;
console.log(`tsncWebgpuStudy: ${report.ok ? "OK" : "FAILED"}; ${s.ok}/${s.bundles} bundles; parity held on ${s.parityHeld}, worst parity diff ${s.worstParityDiff}, worst hardware BC1 read diff ${s.worstProbeDiff}; adapter ${report.adapter ? [report.adapter.vendor, report.adapter.architecture, report.adapter.description].filter(Boolean).join(" ") : "none"}${report.software ? " (SOFTWARE)" : ""}; ${report.problems.length} problems`);
for (const p of report.problems) console.log("  " + p);
for (const r of report.rows) for (const f of r.findings || []) console.log(`  finding ${r.preset}__${r.set}: ${f}`);
process.exit(report.ok ? 0 : 1);
