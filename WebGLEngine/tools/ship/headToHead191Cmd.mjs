// WebGLEngine/tools/ship/headToHead191Cmd.mjs -- runs Round H191 (brain/HEAD_TO_HEAD.md) on this box's CPU, four workers; no exports.
//   node tools/ship/headToHead191Cmd.mjs read              writes brain/rig-results/head-to-head191.json
//   node tools/ship/headToHead191Cmd.mjs smoke [--steps N]  prints only: a short run is not the round
import fs from "node:fs";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead191.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";

const at = (p) => new URL("../../" + p, import.meta.url), STEM = "physics/learned/nedo/nedo-rigid-pr8";
if (!isMainThread) {
    const W = loadWeights(JSON.parse(fs.readFileSync(at(STEM + ".manifest.json"), "utf8")), new Uint8Array(fs.readFileSync(at(STEM + ".f32.bin"))));
    const run = { own: (j) => H.ownRun(j.scene, j.id, W, j.steps), same: (j) => H.sameProblems(j.scene, W, { steps: j.steps }), gradient: (j) => H.gradientAt(j.scene), without: (j) => H.without(j.scene, j.steps) };
    parentPort.on("message", (j) => { if (!j) return process.exit(0); parentPort.postMessage({ j, out: run[j.what](j) }); });
} else {
    const [mode, ...rest] = process.argv.slice(2), i = rest.indexOf("--steps"), steps = mode === "smoke" ? (i >= 0 ? Number(rest[i + 1]) : 12) : undefined;
    if (mode !== "read" && mode !== "smoke") { console.error("usage: headToHead191Cmd.mjs read | smoke [--steps N]"); process.exit(2); }
    const t0 = Date.now(), r = { runs: {}, same: {}, gradients: {}, without: {} };
    // the long ones first: the pile's shared steps, then its converged run
    const jobs = [...["PILE", "KNOCK"].map((scene) => ({ what: "same", scene, steps })), ...["PILE", "KNOCK"].flatMap((scene) => [H.WHOLE, ...H.SHORT].map((id) => ({ what: "own", scene, id, steps }))), ...H.SCENES.flatMap((scene) => [{ what: "gradient", scene }, { what: "without", scene, steps }])];
    await Promise.all(Array.from({ length: 4 }, () => new Promise((ok, no) => {
        const w = new Worker(fileURLToPath(import.meta.url)), next = () => w.postMessage(jobs.shift() ?? null);
        w.on("message", ({ j, out }) => { if (j.what === "own") (r.runs[j.scene] ??= {})[j.id] = out; else r[{ same: "same", gradient: "gradients", without: "without" }[j.what]][j.scene] = out; console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s ${j.what} ${j.scene} ${j.id ?? ""}`); next(); });
        w.on("error", no); w.on("exit", ok); next();
    })));
    for (const s of H.SCENES) r.runs[s] = Object.fromEntries(H.ARMS.map((id) => [id, r.runs[s][id]]));
    const checks = H.checksOf(r); console.log(H.report(r, checks).join("\n"));
    if (mode === "read") fs.writeFileSync(at("brain/rig-results/head-to-head191.json"), JSON.stringify({ round: "H191", seconds: (Date.now() - t0) / 1000, node: process.version, verdict: H.verdictOf(r, checks), parts: H.partsOf(r), checks, ...r }, (k, v) => (k === "gaps" ? Object.fromEntries(Object.entries(v).map(([id, l]) => [id, { g: l.map((x) => x.g), meet: l.map((x) => (x.meet ? 1 : 0)).join("") }])) : v)));
}
