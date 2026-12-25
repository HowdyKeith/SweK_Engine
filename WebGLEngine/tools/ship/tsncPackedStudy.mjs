// WebGLEngine/tools/ship/tsncPackedStudy.mjs -- UNNUMBERED. Export-free command (logic: tools/ship/tsncPackedDecode.mjs, gate: tools/ship/tsncPackedDecode-selfcheck.mjs).
//   node tools/ship/tsncPackedStudy.mjs [--cache <folder>] [--limit <n>] [--sizes <a,b,c>]     (--sizes is for a trial on a slow machine; the report says it is one)
// Bundles: every <preset>__*.tsnc in ~/.swek/peerjobs/cache/tsnc-own-sets-{low,high} (SWEK_TSNC_BUNDLES = one folder holding them all). Hardware launch flags (SWEK_LAUNCH_ARGS overrides).
// Prints a line as each bundle starts and ends. Writes render/tsnc-packed-decode.json; exits 1 if a bundle gave no measurement.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./tsncPackedDecode.mjs";
import { runInEngineOrigin, HARDWARE_ARGS } from "./webgpuHarness.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = parseOrExit("tsncPackedStudy", { values: { "--cache": "path", "--limit": "number", "--sizes": "string" } }), arg = (k, d) => cli.values[k] ?? d;
const root = path.join(os.homedir(), ".swek", "peerjobs", "cache"), cache = arg("--cache", path.join(root, "tsnc-packed-decode")), limit = Number(arg("--limit", "0")) || 0;
const sizes = arg("--sizes", "").split(",").map(Number).filter((n) => Number.isInteger(n) && n >= 4), settings = sizes.length ? { ...W.SETTINGS, sizes, cpuN: Math.min(...sizes) } : W.SETTINGS;
const sources = W.SOURCES.map((s) => ({ preset: s.preset, dir: process.env.SWEK_TSNC_BUNDLES || path.join(root, s.study) }));
const launchArgs = process.env.SWEK_LAUNCH_ARGS ? process.env.SWEK_LAUNCH_ARGS.split(/\s+/).filter(Boolean) : [...HARDWARE_ARGS];
const io = { list: (d) => (fs.existsSync(d) ? fs.readdirSync(d) : null), read: (p) => fs.readFileSync(p), exists: (p) => fs.existsSync(p), readJson: (p) => JSON.parse(fs.readFileSync(p, "utf8")),
    write: (p, t) => fs.writeFileSync(p, t), mkdir: (p) => fs.mkdirSync(p, { recursive: true }), say: (s) => console.log("  " + s),
    browse: (o) => runInEngineOrigin({ engineRoot: ENG, timeoutMs: o.timeoutMs, launchArgs, script: o.script, args: o.args }) };
const report = { ...(await W.runStudy({ sources, settings, cache, limit }, io)), host: os.hostname(), platform: process.platform, node: process.version, launchArgs, at: new Date().toISOString() };
fs.mkdirSync(path.join(ENG, "render"), { recursive: true });
fs.writeFileSync(path.join(ENG, "render", "tsnc-packed-decode.json"), JSON.stringify(report, null, 1) + "\n");
const s = report.summary;
console.log(`tsncPackedStudy: ${report.ok ? "OK" : "FAILED"}; ${s.ok}/${s.bundles} bundles; images the same on ${s.rule.imagesHeld}; adapter ${report.adapter ? [report.adapter.vendor, report.adapter.architecture].filter(Boolean).join(" ") : "none"}${report.software ? " (software)" : ""}; the registered rule says ${s.rule.adopt ? "ADOPT packed" : "do not adopt yet"}`);
for (const p of [...report.problems, ...report.notes, ...s.findings]) console.log("  " + p);
for (const [p, o] of Object.entries(s.byPreset)) if (o.sizes) {
    for (const [N, v] of Object.entries(o.sizes)) console.log(`  ${p} ${N}: loops ${v.loops.ms} ms, packed ${v.packed.ms} ms (${v.faster} times faster), packed with ${o.activation.other} ${v.swapped.ms} ms`);
    console.log(`  ${p}: compile loops ${o.compileMs.loops} ms, packed ${o.compileMs.packed} ms; 30 sets: loops ${o.loadMs[30].loops} ms, packed ${o.loadMs[30].packed} ms`);
}
for (const r of report.rows) for (const f of r.findings || []) console.log(`  finding ${r.preset}__${r.set}: ${f}`);
process.exit(report.ok ? 0 : 1);
