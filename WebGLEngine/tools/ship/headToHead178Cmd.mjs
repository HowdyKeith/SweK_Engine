// WebGLEngine/tools/ship/headToHead178Cmd.mjs -- runs Round H178 (brain/HEAD_TO_HEAD.md), one worker per scene; no exports.
//   node tools/ship/headToHead178Cmd.mjs read             writes brain/rig-results/head-to-head178.json
//   node tools/ship/headToHead178Cmd.mjs smoke [--steps N] prints only: a short run is not the round
import fs from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead178.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";

const at = (p) => new URL("../../" + p, import.meta.url), json = (p) => JSON.parse(fs.readFileSync(at(p), "utf8")), DIR = "physics/learned/nedo/";
const load = (stem) => loadWeights(json(`${DIR}${stem}.manifest.json`), new Uint8Array(fs.readFileSync(at(`${DIR}${stem}.f32.bin`))));
const weights = { released: load("nedo-2026-12-08"), local: load("nedo-local-pr8"), rigid: load("nedo-rigid-pr8") };
if (!isMainThread) parentPort.postMessage({ done: H.runScene(workerData.scene, weights, { steps: workerData.steps, log: (line) => parentPort.postMessage({ line }) }) });
else {
    const [mode, ...rest] = process.argv.slice(2), i = rest.indexOf("--steps"), steps = mode === "smoke" ? (i >= 0 ? Number(rest[i + 1]) : 5) : undefined;
    if (mode !== "read" && mode !== "smoke") { console.error("usage: headToHead178Cmd.mjs read | smoke [--steps N]"); process.exit(2); }
    const t0 = Date.now(), one = (scene) => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { scene, steps } }); w.on("message", (m) => (m.done ? ok(m.done) : console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s ${m.line}`))); w.on("error", no); });
    const runs = await Promise.all(H.SCENES.map(one)), res = Object.fromEntries(runs.map((r) => [r.scene, r])), a = H.networkAgreement(json(DIR + "nedo-bodies-parity.json"), weights), g = H.gradientAgreement();
    const checks = H.checksOf(res, { networks: Math.max(a.soft, a.rigid), gradients: Math.max(g.SOFT, g.CHAIN, g.TUMBLE) }), lines = H.report(res, checks);
    console.log(lines.join("\n")); console.log("agreement", JSON.stringify(a), JSON.stringify(g));
    if (mode === "read") { fs.writeFileSync(at("brain/rig-results/head-to-head178.json"), JSON.stringify({ round: "H178", seconds: (Date.now() - t0) / 1000, node: process.version, verdict: H.verdictOf(res, checks), checks, agreement: a, gradients: g, report: lines, res }) + "\n"); }
}
