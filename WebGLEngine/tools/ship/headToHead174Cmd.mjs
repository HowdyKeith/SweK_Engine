// WebGLEngine/tools/ship/headToHead174Cmd.mjs -- runs Round H174 (brain/HEAD_TO_HEAD.md) on this machine's CPU.
//   node tools/ship/headToHead174Cmd.mjs read [--steps N]   (writes brain/rig-results/head-to-head174.json; --steps: a smoke, head-to-head174-smoke.json)
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead174.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), DIR = path.join(ENG, "physics/learned/nedo");
const at = args.indexOf("--steps"), steps = at >= 0 ? Number(args[at + 1]) : H.STEPS, SMOKE = steps !== H.STEPS;
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head174-smoke.json" : "head-to-head174.json");
const load = (stem) => { const bin = fs.readFileSync(path.join(DIR, stem + ".f32.bin")); return { sha: crypto.createHash("sha256").update(bin).digest("hex"), W: loadWeights(JSON.parse(fs.readFileSync(path.join(DIR, stem + ".manifest.json"), "utf8")), new Uint8Array(bin)) }; };

if (args[0] === "read") {
    const t0 = Date.now(), R = load(H.FILES.R);
    let T = null, tLoaded = false, tSha = null;
    try { T = load(H.FILES.T); tLoaded = true; tSha = T.sha; } catch (e) { console.log("[h174] T did not load: " + e.message); }
    const rows = [];
    for (const set of H.WEIGHT_SETS) for (const scene of H.SCENES) H.ITERS.forEach((k, i) => {
        if (set === "T" && !T) return;
        const r = H.adjudicate(set, scene, i, (set === "R" ? R : T).W, { steps });
        console.log(`[h174] ${set} ${scene} ${k}: ${r.reason} (ref converged ${r.refConverged}/${r.ran})`); rows.push(r);
    });
    const reading = { round: "H174", smoke: SMOKE, steps, tSha, tLoaded, rows };
    const full = { ...reading, checks: H.checks(reading), verdict: H.verdictOf(reading), seconds: (Date.now() - t0) / 1000 };
    fs.writeFileSync(OUT, JSON.stringify(full) + "\n");
    for (const l of H.report(reading)) console.log(l);
} else { console.log("usage: node tools/ship/headToHead174Cmd.mjs read [--steps N]"); process.exitCode = 2; }
