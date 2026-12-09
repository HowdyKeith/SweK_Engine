// WebGLEngine/tools/ship/headToHead96Cmd.mjs -- the command for tools/ship/headToHead96.mjs (export-free on purpose). Round H96 of brain/HEAD_TO_HEAD.md.
//   node tools/ship/headToHead96Cmd.mjs run [--parts 3] [--steps 300] [--out brain/rig-results]     the three scenes, nine arms each, the report, head-to-head96.json
//   node tools/ship/headToHead96Cmd.mjs run --from-json brain/rig-results/head-to-head96.json       report an earlier run again (no run)
//   node tools/ship/headToHead96Cmd.mjs --part 1/3 --to-file <path> [--steps 300]                   the child's mode of run (scene p of P)
// Reads tools/ship/nedo-fixtures.json (made once by tools/ship/nedoFixtures.py from NeDO's own code); writes only head-to-head96.json.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as X from "./headToHead96.mjs";
const eng = fileURLToPath(new URL("../../", import.meta.url)), self = fileURLToPath(import.meta.url);
const args = process.argv.slice(2), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, has = (k) => args.includes(k);
const RR = eng + "brain/rig-results/", steps = Number(val("--steps", X.STEPS));
const REF = val("--reference", "h96"), SUFFIX = REF === "h96" ? "" : "-" + REF;   // H101: --reference h101 grades on the stronger reference
if (!X.REFERENCES[REF]) { console.error("no reference " + REF + " (h96 or h101)"); process.exit(2); }
const fixtures = () => JSON.parse(fs.readFileSync(eng + "tools/ship/nedo-fixtures.json", "utf8"));
const plain = (r) => { const { final, ...ref } = r.ref; return { ...r, ref }; };
const finish = (au, out) => {
    const h101Line = (au) => { const c = Object.values(au.results).reduce((a, r) => [a[0] + r.solves.converged, a[1] + r.solves.count], [0, 0]); return `H101'S REFERENCE CONVERGED ON ${c[0]} OF ${c[1]} SOLVES (${(100 * c[0] / c[1]).toFixed(2)} PERCENT)`; };
    const lines = (au.constants && au.constants.reference && au.constants.reference !== "h96" ? [h101Line(au)] : []).concat(X.report(au, { steps: au.steps })); for (const l of lines) console.log(l);
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, `head-to-head96${SUFFIX}.json`), JSON.stringify({ steps: au.steps, results: au.results, energy: au.energy, gradient: au.gradient, frame: au.frame, constants: au.constants, report: lines }));
};
if (has("--part")) {
    const [p, P] = val("--part", "0/1").split("/").map(Number), file = val("--to-file", null);
    if (!file) { console.error("--part needs --to-file"); process.exit(2); }
    const results = {};
    X.SCENES.forEach((s, i) => { if (i % P === p) results[s] = plain(X.runScene(s, X.XPBD_ARMS(), { steps, reference: REF })); });
    fs.writeFileSync(file, JSON.stringify(results));
} else if ((args[0] === "run" || args[0] === "read") && has("--from-json")) {
    const j = JSON.parse(fs.readFileSync(path.resolve(val("--from-json", "")), "utf8"));
    finish(j, path.resolve(val("--out", RR)));
} else if (args[0] === "run" || args[0] === "read") {   // "read" is the phase tools/ship/rigRunner.mjs runs
    const parts = Number(val("--parts", 3)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h96-")), files = Array.from({ length: parts }, (_, p) => path.join(tmp, `part${p}.json`));
    console.log(`[h96] ${X.SCENES.length} scenes x ${X.ARM_IDS.length} arms, ${steps} steps at dt 1/300, in ${parts} parts`);
    const codes = await Promise.all(files.map((f, p) => new Promise((resolve) => {
        const child = spawn(process.execPath, [self, "--part", `${p}/${parts}`, "--to-file", f, "--steps", String(steps), "--reference", REF], { stdio: ["ignore", "inherit", "inherit"] });
        child.on("close", resolve);
    })));
    if (codes.some((c) => c !== 0)) { console.error(`a part FAILED (exit codes ${codes.join(", ")})`); process.exit(1); }
    const results = {};
    for (const f of files) Object.assign(results, JSON.parse(fs.readFileSync(f, "utf8")));
    fs.rmSync(tmp, { recursive: true, force: true });
    const fx = fixtures();
    finish({ steps, results: Object.fromEntries(X.SCENES.map((s) => [s, results[s]])), energy: X.energyAgreement(fx), gradient: X.gradientAgreement(fx), frame: X.frameIdentity(), constants: X.constantsOf(REF) }, path.resolve(val("--out", RR)));
} else { console.error("usage: run [--parts 3] [--steps 300] | run --from-json <file>   (see the header)"); process.exit(2); }
