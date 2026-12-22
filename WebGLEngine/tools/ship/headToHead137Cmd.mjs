// WebGLEngine/tools/ship/headToHead137Cmd.mjs -- run H137 (brain/HEAD_TO_HEAD.md): why DRAPE passes through itself.
//   node tools/ship/headToHead137Cmd.mjs read [--steps N]   (--steps: a smoke run, written beside, never the result)
// CPU only. Writes brain/rig-results/head-to-head137.json (or head-to-head137-smoke.json).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead137.mjs";
import * as H35 from "./headToHead135.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeBestForward } from "../../physics/learned/nedoNetSimd.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
if (args[0] !== "read") { console.log("usage: node tools/ship/headToHead137Cmd.mjs read [--steps N]"); process.exit(2); }
const k = args.indexOf("--steps"), SMOKE = k >= 0, steps = SMOKE ? Number(args[k + 1]) : H.STEPS;
if (!(steps > 0)) { console.log("[h137] --steps needs a positive number"); process.exit(2); }
const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
const W = loadWeights(manifest, new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))));
const S = H35.sceneFor(H.SCENE), forward = makeBestForward(W, S.model.n, S.graph);
const t0 = Date.now(), runs = [];
let identical = null;
for (const seed of H.SEEDS) {
    const r = await H.runSeed(seed, forward, { steps, onStep: (q) => { if (q.step % 25 === 0) console.log(`[h137] seed ${seed} step ${q.step}: ${q.crossings} crossings in reach, ${q.onsets} onsets so far`); } });
    if (seed === 0) { identical = H.sameRun(r.finals, H.runPlain(0, forward, { steps })); console.log(`[h137] seed 0 instrumented vs plain: ${identical ? "bit-identical" : "DIFFERENT"}`); }
    delete r.finals;
    runs.push(r);
    console.log(`[h137] seed ${seed}: ${r.onsets.length} onsets, ${r.crossSteps} crossing-steps in reach`);
}
const reading = { round: "H137", smoke: SMOKE, steps, identical, runs, seconds: Math.round((Date.now() - t0) / 1000) };
reading.verdict = H.verdictOf(reading);
const out = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head137-smoke.json" : "head-to-head137.json");
fs.writeFileSync(out, JSON.stringify(reading, null, 1) + "\n");
for (const l of H.report(reading)) console.log(l);
console.log("[h137] wrote " + path.relative(ENG, out).replace(/\\/g, "/"));
