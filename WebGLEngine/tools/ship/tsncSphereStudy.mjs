// WebGLEngine/tools/ship/tsncSphereStudy.mjs -- UNNUMBERED. Export-free command (logic: tools/ship/tsncSphere.mjs, gate: tools/ship/tsncSphere-selfcheck.mjs).
//   node tools/ship/tsncSphereStudy.mjs [--cache <folder>] [--limit <n>] [--frame <W>x<H>]     (--frame is for a trial on a slow machine; the report says it is one)
// Bundles: photo__brick_wall_005 and proc__metal from ~/.swek/peerjobs/cache/tsnc-own-sets-{low,high} (SWEK_TSNC_BUNDLES = one folder holding them all). Hardware launch flags (SWEK_LAUNCH_ARGS overrides).
// Prints a line as each bundle starts and ends. Writes render/tsnc-sphere.json; exits 1 if a bundle gave no measurement.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./tsncSphere.mjs";
import { runInEngineOrigin, HARDWARE_ARGS } from "./webgpuHarness.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = parseOrExit("tsncSphereStudy", { values: { "--cache": "path", "--limit": "number", "--frame": "string" } }), arg = (k, d) => cli.values[k] ?? d;
const root = path.join(os.homedir(), ".swek", "peerjobs", "cache"), cache = arg("--cache", path.join(root, "tsnc-sphere")), limit = Number(arg("--limit", "0")) || 0;
const frame = /^(\d+)x(\d+)$/.exec(arg("--frame", "")), settings = frame ? { ...W.SETTINGS, W: Number(frame[1]), H: Number(frame[2]) } : W.SETTINGS;
const sources = W.SOURCES.map((s) => ({ preset: s.preset, dir: process.env.SWEK_TSNC_BUNDLES || path.join(root, s.study) }));
const launchArgs = process.env.SWEK_LAUNCH_ARGS ? process.env.SWEK_LAUNCH_ARGS.split(/\s+/).filter(Boolean) : [...HARDWARE_ARGS];
const io = { list: (d) => (fs.existsSync(d) ? fs.readdirSync(d) : null), read: (p) => fs.readFileSync(p), exists: (p) => fs.existsSync(p), readJson: (p) => JSON.parse(fs.readFileSync(p, "utf8")),
    write: (p, t) => fs.writeFileSync(p, t), mkdir: (p) => fs.mkdirSync(p, { recursive: true }), say: (s) => console.log("  " + s),
    browse: (o) => runInEngineOrigin({ engineRoot: ENG, timeoutMs: o.timeoutMs, launchArgs, script: o.script, args: o.args }) };
const report = { ...(await W.runStudy({ sources, sets: W.SETS, settings, cache, limit }, io)), host: os.hostname(), platform: process.platform, node: process.version, launchArgs, at: new Date().toISOString() };
fs.mkdirSync(path.join(ENG, "render"), { recursive: true });
fs.writeFileSync(path.join(ENG, "render", "tsnc-sphere.json"), JSON.stringify(report, null, 1) + "\n");
const s = report.summary;
console.log(`tsncSphereStudy: ${report.ok ? "OK" : "FAILED"}; ${s.ok}/${s.bundles} bundles; live sphere held on ${s.liveAlive}; adapter ${report.adapter ? [report.adapter.vendor, report.adapter.architecture].filter(Boolean).join(" ") : "none"}${report.software ? " (SOFTWARE)" : ""}; ${report.problems.length} problems`);
for (const p of [...report.problems, ...report.notes]) console.log("  " + p);
for (const [p, o] of Object.entries(s.byPreset)) for (const [view, v] of Object.entries(o.views)) console.log(`  ${p} ${view}: ${Object.entries(v).map(([w, x]) => `${w} ${x.ms} ms${x.usable ? "" : " (NOT THE SAME PICTURE)"}`).join(", ")}`);
for (const r of report.rows) for (const f of r.findings || []) console.log(`  finding ${r.preset}__${r.set}: ${f}`);
process.exit(report.ok ? 0 : 1);
