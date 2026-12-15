// WebGLEngine/tools/ship/headToHead115Cmd.mjs -- the command for tools/ship/headToHead115.mjs (export-free on purpose). Round H115 (backlog: xpbd-compliance-sweep).
//   node tools/ship/headToHead115Cmd.mjs run [--parts 3] [--steps 300] [--out brain/rig-results]     the three scenes, 27 arms each, the report, head-to-head115.json
//   node tools/ship/headToHead115Cmd.mjs run --reference h116 [--parts 3]                           H116: the same on H101's reference with its fallback, head-to-head115-h116.json
//   node tools/ship/headToHead115Cmd.mjs mask                                                         H116 amended: write head-to-head115-control-h101.json (about 5 minutes)
//   node tools/ship/headToHead115Cmd.mjs run --from-json brain/rig-results/head-to-head115.json      report an earlier run again (no run)
//   node tools/ship/headToHead115Cmd.mjs --part 1/3 --to-file <path> [--steps 300]                  the child's mode of run (scene p of P)
// Reads brain/rig-results/head-to-head96-h101.json for check 5; writes only head-to-head115.json (head-to-head115-h116.json under --reference h116).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as X from "./headToHead115.mjs";
import { SCENES, STEPS } from "./headToHead96.mjs";
const eng = fileURLToPath(new URL("../../", import.meta.url)), self = fileURLToPath(import.meta.url);
const args = process.argv.slice(2), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, has = (k) => args.includes(k);
const RR = eng + "brain/rig-results/", steps = Number(val("--steps", STEPS));
const REF = val("--reference", X.REFERENCE), SUFFIX = REF === X.REFERENCE ? "" : "-" + REF;   // H116: --reference h116 writes head-to-head115-h116.json
if (!X.REFERENCES_ALLOWED.includes(REF)) { console.error("no reference " + REF + " (" + X.REFERENCES_ALLOWED.join(" or ") + ")"); process.exit(2); }
const prior = () => { const f = RR + "head-to-head96-h101.json"; return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null; };
const maskFile = RR + "head-to-head115-control-h101.json", mask = () => (fs.existsSync(maskFile) ? JSON.parse(fs.readFileSync(maskFile, "utf8")) : null);   // H116 amended check 5
const plain = (r) => { const { final, ...ref } = r.ref; return { ...r, ref }; };
const finish = (au, out) => {
    const lines = X.report(au, prior(), mask()); for (const l of lines) console.log(l);
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, `head-to-head115${SUFFIX}.json`), JSON.stringify({ steps: au.steps, results: au.results, constants: au.constants, report: lines }));
};
if (args[0] === "mask") {   // H116 amended: the steps H101 finishes on the control arm's own trajectory, written once
    const m = X.controlMask(); fs.writeFileSync(maskFile, JSON.stringify(m));
    console.log(`[h115] control mask: ${Object.entries(m.converged).map(([sc, a]) => `${sc} ${a.filter(Boolean).length} of ${a.length} finished${a.some((q) => !q) ? " (not: " + a.map((q, i) => (q ? null : i)).filter((i) => i !== null).join(", ") + ")" : ""}`).join("; ")} -> ${maskFile}`);
} else if (has("--part")) {
    const [p, P] = val("--part", "0/1").split("/").map(Number), file = val("--to-file", null);
    if (!file) { console.error("--part needs --to-file"); process.exit(2); }
    const results = {};
    SCENES.forEach((s, i) => { if (i % P === p) results[s] = plain(X.runScene(s, { steps, reference: REF })); });
    fs.writeFileSync(file, JSON.stringify(results));
} else if (args[0] === "run" && has("--from-json")) {
    const j = JSON.parse(fs.readFileSync(path.resolve(val("--from-json", "")), "utf8"));   // the file's own reference names what it is written back as
    if (j.constants && j.constants.reference !== REF) { console.error(`this file was run on ${j.constants.reference}: give --reference ${j.constants.reference}`); process.exit(2); }
    finish(j, path.resolve(val("--out", RR)));
} else if (args[0] === "run" || args[0] === "read") {   // "read" is the phase tools/ship/rigRunner.mjs runs
    const parts = Number(val("--parts", 3)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h115-")), files = Array.from({ length: parts }, (_, p) => path.join(tmp, `part${p}.json`));
    console.log(`[h115] ${SCENES.length} scenes x ${X.ARM_IDS.length} arms, ${steps} steps at dt 1/300, reference ${REF}, in ${parts} parts`);
    const codes = await Promise.all(files.map((f, p) => new Promise((resolve) => {
        const child = spawn(process.execPath, [self, "--part", `${p}/${parts}`, "--to-file", f, "--steps", String(steps), "--reference", REF], { stdio: ["ignore", "inherit", "inherit"] });
        child.on("close", resolve);
    })));
    if (codes.some((c) => c !== 0)) { console.error(`a part FAILED (exit codes ${codes.join(", ")})`); process.exit(1); }
    const results = {};
    for (const f of files) Object.assign(results, JSON.parse(fs.readFileSync(f, "utf8")));
    fs.rmSync(tmp, { recursive: true, force: true });
    finish({ steps, results: Object.fromEntries(SCENES.map((s) => [s, results[s]])), constants: X.constantsOf(REF) }, path.resolve(val("--out", RR)));
} else { console.error("usage: run [--parts 3] [--steps 300] | run --from-json <file>   (see the header)"); process.exit(2); }
