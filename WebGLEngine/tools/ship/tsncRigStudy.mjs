// WebGLEngine/tools/ship/tsncRigStudy.mjs -- UNNUMBERED. Export-free command (the logic is tools/ship/tsncRig.mjs, held by tools/ship/tsncRig-selfcheck.mjs): one preset of Intel's TSNC encoder and decoder on the nine texture sets.
//   node tools/ship/tsncRigStudy.mjs --preset smoke|low|high|smoke-mips|low-mips [--cache <folder kept between attempts>]
// Reads SWEK_TSNC_BIN (the folder with tsnc-encoder and tsnc-decoder; default ~/.swek/tsnc/bin), SWEK_TSNC_SETS (the nine sets made by tools/ship/tsncSets/prep.py; default ~/.swek/tsnc/sets) and SWEK_PYTHON (default `py -3` on
// Windows, else python3; without numpy, pillow and scikit-image the bundles are made and timed but not scored). Writes render/tsnc-own-sets-<preset>.json (the one file a study job hands back) and exits 1 if anything failed.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as R from "./tsncRig.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
// v4951 (the ship): through cliArgs.parseOrExit -- an unknown or misspelt option, or one with no value, is refused with exit 2 before anything runs,
// where the old indexOf reader ran on a silent default (cliArgs-selfcheck section 7 found it at the merge).
const CLI = parseOrExit("tsncRigStudy", { values: { "--preset": "string", "--cache": "string" } }).values;
const arg = (k, d) => (k in CLI ? CLI[k] : d);
const preset = arg("--preset", ""), cache = arg("--cache", path.join(os.homedir(), ".swek", "peerjobs", "cache", "tsnc-own-sets-" + preset));
if (!R.PRESETS[preset]) { console.error(`tsncRigStudy: --preset needs one of ${Object.keys(R.PRESETS).join(", ")}`); process.exit(2); }
const home = path.join(os.homedir(), ".swek", "tsnc");
const run = (cmd, args, { timeoutS }) => {
    const t = Date.now(), r = spawnSync(cmd, args, { encoding: "utf8", timeout: timeoutS * 1000, maxBuffer: 256 * 1024 * 1024, windowsHide: true });
    return { code: r.status === null ? 1 : r.status, stdout: r.stdout || "", stderr: (r.stderr || "") + (r.error ? `\n${r.error.message}` : ""), ms: Date.now() - t, timedOut: !!(r.error && r.error.code === "ETIMEDOUT") };
};
const io = { run, exists: (p) => fs.existsSync(p), read: (p) => (p.endsWith(".json") ? fs.readFileSync(p, "utf8") : fs.readFileSync(p)), write: (p, d) => fs.writeFileSync(p, d), rmdir: (p) => fs.rmSync(p, { recursive: true, force: true }), size: (p) => fs.statSync(p).size, mkdir: (p) => fs.mkdirSync(p, { recursive: true }) };
const py = process.env.SWEK_PYTHON ? { cmd: process.env.SWEK_PYTHON, args: [] } : process.platform === "win32" ? { cmd: "py", args: ["-3"] } : { cmd: "python3", args: [] };
const probe = run(py.cmd, [...py.args, "-c", "import numpy, PIL, skimage"], { timeoutS: 60 });
const env = { bin: process.env.SWEK_TSNC_BIN || path.join(home, "bin"), sets: process.env.SWEK_TSNC_SETS || path.join(home, "sets"), cache, python: probe.code === 0 ? py : null, scoreScript: path.join(ENG, "tools", "ship", "tsncSets", "score_tsnc.py") };
const report = { ...R.runStudy(preset, env, io), host: os.hostname(), cpu: (os.cpus()[0] || {}).model || "", platform: process.platform, node: process.version, binDir: env.bin, scored: !!env.python, at: new Date().toISOString() };
if (!env.python) report.notes.push("python with numpy, pillow and scikit-image was not found: the bundles were made and timed, not scored");
fs.mkdirSync(path.join(ENG, "render"), { recursive: true });
const out = path.join(ENG, "render", `tsnc-own-sets-${preset}.json`);
fs.writeFileSync(out, JSON.stringify(report, null, 1) + "\n");
console.log(`tsncRigStudy ${preset}: ${report.ok ? "OK" : "FAILED"}; ${report.sets.length} sets; GPUs ${report.gpuList.map((g) => g.description || g.name).join(" | ") || "none"}; ${report.problems.length} problems${report.problems.length ? ":\n  " + report.problems.join("\n  ") : ""}\nwrote ${path.relative(ENG, out).replace(/\\/g, "/")}`);
process.exit(report.ok ? 0 : 1);
