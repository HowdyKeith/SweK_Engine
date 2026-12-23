// WebGLEngine/tools/ship/headToHead187Cmd.mjs -- runs Round H187 (brain/HEAD_TO_HEAD.md), four workers, one arm each at a time; no exports.
//   node tools/ship/headToHead187Cmd.mjs read              writes brain/rig-results/head-to-head187.json
//   node tools/ship/headToHead187Cmd.mjs smoke [--steps N]  prints only: a short run is not the round
import fs from "node:fs";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead187.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";

const at = (p) => new URL("../../" + p, import.meta.url), DIR = "physics/learned/nedo/", load = (stem) => loadWeights(JSON.parse(fs.readFileSync(at(`${DIR}${stem}.manifest.json`), "utf8")), new Uint8Array(fs.readFileSync(at(`${DIR}${stem}.f32.bin`))));
if (!isMainThread) {
    const weights = { released: load("nedo-2026-12-08"), rigid: load("nedo-rigid-pr8") };
    parentPort.on("message", (j) => { if (!j) return process.exit(0); parentPort.postMessage({ j, out: j.without ? H.without(j.scene, j.steps) : H.runScene(j.scene, weights, { arms: [j.id], steps: j.steps, stride: j.stride }) }); });
} else {
    const [mode, ...rest] = process.argv.slice(2), i = rest.indexOf("--steps"), steps = mode === "smoke" ? (i >= 0 ? Number(rest[i + 1]) : 12) : undefined;
    if (mode !== "read" && mode !== "smoke") { console.error("usage: headToHead187Cmd.mjs read | smoke [--steps N]"); process.exit(2); }
    const t0 = Date.now(), res = {}, bare = {}, jobs = H.SCENES.flatMap((scene) => [...H.armsOf(scene).map((id) => ({ scene, id, steps })), { scene, without: true, steps }]).sort((a, b) => (b.scene === "BLOCKS") - (a.scene === "BLOCKS"));
    await Promise.all(Array.from({ length: 4 }, () => new Promise((ok, no) => {
        const w = new Worker(fileURLToPath(import.meta.url)), next = () => { const j = jobs.shift(); w.postMessage(j ?? null); };
        w.on("message", ({ j, out }) => { if (j.without) bare[j.scene] = out; else (res[j.scene] ??= { ...out, arms: {} }).arms[j.id] = out.arms[j.id]; console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s ${j.scene} ${j.id ?? "without contact"}`); next(); });
        w.on("error", no); w.on("exit", ok); next();
    })));
    for (const s of H.SCENES) res[s].arms = Object.fromEntries(H.armsOf(s).map((id) => [id, res[s].arms[id]]));
    const g = H.gradientAgreement(), checks = H.checksOf(res, g), lines = H.report(res, checks);
    console.log([...lines, "without contact " + JSON.stringify(bare)].join("\n"));
    if (mode === "read") fs.writeFileSync(at("brain/rig-results/head-to-head187.json"), JSON.stringify({ round: "H187", seconds: (Date.now() - t0) / 1000, node: process.version, verdict: H.verdictOf(res, checks), parts: H.partsOf(res), checks, gradients: g, without: bare, report: lines, res }, null, 1) + "\n");
}
