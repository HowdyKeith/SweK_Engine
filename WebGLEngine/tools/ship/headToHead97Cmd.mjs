// WebGLEngine/tools/ship/headToHead97Cmd.mjs -- the command for tools/ship/headToHead97.mjs (export-free on purpose). Round H97 of brain/HEAD_TO_HEAD.md.
//   node tools/ship/headToHead97Cmd.mjs run [--parts 3] [--steps 300] [--out brain/rig-results]     the three scenes, REF + XPBD (matched) + NEDO at 5/10/20, the report, head-to-head97.json
//   node tools/ship/headToHead97Cmd.mjs run --from-json brain/rig-results/head-to-head97.json       report an earlier run again (no run)
//   node tools/ship/headToHead97Cmd.mjs --part 1/3 --to-file <path> [--steps 300]                   the child's mode of run (scene p of P)
// Reads physics/learned/nedo/ (NeDO's converted weights and their manifest) and tools/ship/nedo-fixtures.json (made once by
// tools/ship/nedoFixtures.py from NeDO's own code); writes only head-to-head97.json.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as X96 from "./headToHead96.mjs";
import * as X from "./headToHead97.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
const eng = fileURLToPath(new URL("../../", import.meta.url)), self = fileURLToPath(import.meta.url);
const args = process.argv.slice(2), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, has = (k) => args.includes(k);
const RR = eng + "brain/rig-results/", steps = Number(val("--steps", X96.STEPS));
const REF = val("--reference", "h96"), SUFFIX = REF === "h96" ? "" : "-" + REF;   // H101: --reference h101 grades on the stronger reference
if (!X96.REFERENCES[REF]) { console.error("no reference " + REF + " (h96 or h101)"); process.exit(2); }
const fixtures = () => JSON.parse(fs.readFileSync(eng + "tools/ship/nedo-fixtures.json", "utf8"));
const weights = () => ({ manifest: JSON.parse(fs.readFileSync(eng + "physics/learned/nedo/nedo-2026-12-08.manifest.json", "utf8")), bytes: fs.readFileSync(eng + "physics/learned/nedo/nedo-2026-12-08.f32.bin") });
const plain = (r) => { const { final, ...ref } = r.ref; return { ...r, ref }; };
const finish = (au, out) => {
    const h101Line = (au) => { const c = Object.values(au.results).reduce((a, r) => [a[0] + r.solves.converged, a[1] + r.solves.count], [0, 0]); return `H101'S REFERENCE CONVERGED ON ${c[0]} OF ${c[1]} SOLVES (${(100 * c[0] / c[1]).toFixed(2)} PERCENT)`; };
    const lines = (au.constants && au.constants.reference && au.constants.reference !== "h96" ? [h101Line(au)] : []).concat(X.report(au, { steps: au.steps })); for (const l of lines) console.log(l);
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, `head-to-head97${SUFFIX}.json`), JSON.stringify({ ...au, report: lines }));
};
if (has("--part")) {
    const [p, P] = val("--part", "0/1").split("/").map(Number), file = val("--to-file", null);
    if (!file) { console.error("--part needs --to-file"); process.exit(2); }
    const w = weights(), W = loadWeights(w.manifest, w.bytes), results = {};
    X96.SCENES.forEach((s, i) => { if (i % P === p) results[s] = plain(X96.runScene(s, X.ARMS(W), { steps, reference: REF })); });
    fs.writeFileSync(file, JSON.stringify(results));
} else if ((args[0] === "run" || args[0] === "read") && has("--from-json")) {
    const j = JSON.parse(fs.readFileSync(path.resolve(val("--from-json", "")), "utf8"));
    finish(j, path.resolve(val("--out", RR)));
} else if (args[0] === "run" || args[0] === "read") {   // "read" is the phase tools/ship/rigRunner.mjs runs
    const parts = Number(val("--parts", 3)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h97-")), files = Array.from({ length: parts }, (_, p) => path.join(tmp, `part${p}.json`));
    console.log(`[h97] ${X96.SCENES.length} scenes x ${X.ARM_IDS.length} arms, ${steps} steps at dt 1/300, in ${parts} parts`);
    const codes = await Promise.all(files.map((f, p) => new Promise((resolve) => {
        const child = spawn(process.execPath, [self, "--part", `${p}/${parts}`, "--to-file", f, "--steps", String(steps), "--reference", REF], { stdio: ["ignore", "inherit", "inherit"] });
        child.on("close", resolve);
    })));
    if (codes.some((c) => c !== 0)) { console.error(`a part FAILED (exit codes ${codes.join(", ")})`); process.exit(1); }
    const results = {};
    for (const f of files) Object.assign(results, JSON.parse(fs.readFileSync(f, "utf8")));
    fs.rmSync(tmp, { recursive: true, force: true });
    finish({ steps, results: Object.fromEntries(X96.SCENES.map((s) => [s, results[s]])), ...X.agreements(fixtures(), weights()) , constants: X96.constantsOf(REF) }, path.resolve(val("--out", RR)));
} else { console.error("usage: run [--parts 3] [--steps 300] | run --from-json <file>   (see the header)"); process.exit(2); }
