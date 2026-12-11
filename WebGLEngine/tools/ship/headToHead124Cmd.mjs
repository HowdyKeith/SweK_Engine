// WebGLEngine/tools/ship/headToHead124Cmd.mjs -- Round H124: the run (brain/HEAD_TO_HEAD.md, Round H124).
//
//   node tools/ship/headToHead124Cmd.mjs run [--steps N]      (one child per iteration count; writes brain/rig-results/head-to-head124.json)
//   node tools/ship/headToHead124Cmd.mjs --from-json [file]   (the report from a saved run)
//
// --steps shortens the run for a smoke, written beside the real one (head-to-head124-short.json) and marked short.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead124.mjs";
import { weightsCheck } from "./headToHead97.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import * as C from "../../physics/learned/nedoClothProposer.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (k) => args.includes(k), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const STEPS = +val("--steps", H.STEPS), SHORT = STEPS !== H.STEPS;
const OUT = path.join(ENG, "brain/rig-results", SHORT ? "head-to-head124-short.json" : "head-to-head124.json");
const H121 = path.join(ENG, "brain/rig-results/head-to-head121.json"), H123F = path.join(ENG, "brain/rig-results/head-to-head123.json");
const h123 = () => JSON.parse(fs.readFileSync(H123F, "utf8"));
const control = () => JSON.parse(fs.readFileSync(H121, "utf8")).table[H.CONTROL.iterations].gaps;

function weights() {
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, C.WEIGHTS_FILES.manifest), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, C.WEIGHTS_FILES.bin)));
    return { W: loadWeights(manifest, bytes), check: weightsCheck(manifest, bytes) };
}

function one(k, file) {
    const t0 = Date.now(), v = H.runArm(C.nedoArm(k, weights().W), STEPS);
    fs.writeFileSync(file, JSON.stringify({ ...v, seconds: (Date.now() - t0) / 1000 }));
}

async function run() {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h124-")), t0 = Date.now();
    console.log(`[h124] ${H.SCENE} at ${H.ITERS.join(", ")} iterations in parallel; references h101 and NeDO's fixed point; ${STEPS} steps`);
    const rows = await Promise.all(H.ITERS.map((k) => new Promise((resolve, reject) => {
        const file = path.join(tmp, k + ".json");
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), "--count", String(k), "--to-file", file, "--steps", String(STEPS)], { stdio: ["ignore", "inherit", "inherit"] });
        c.on("exit", (code) => (code === 0 ? resolve([k, JSON.parse(fs.readFileSync(file, "utf8"))]) : reject(new Error(k + " exited " + code))));
    })));
    const r = { steps: STEPS, short: SHORT, table: Object.fromEntries(rows), weights: weights().check, seconds: (Date.now() - t0) / 1000,
                constants: { KEY: H.KEY, ITERS: H.ITERS, ACCEPT: H.ACCEPT, ROUNDS: H.ROUNDS, BAR: H.BAR, POLISH: H.POLISH, CONTROL: H.CONTROL } };
    r.report = H.report(r, control(), h123());
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n");
    for (const l of r.report) console.log(l);
    console.log(`[h124] ${r.seconds.toFixed(0)} s; written ${path.relative(ENG, OUT).replace(/\\/g, "/")}`);
}

const MAIN = !!process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (!MAIN) { /* imported by a gate: nothing runs */ }
else if (flag("--count")) one(+val("--count"), val("--to-file"));
else if (args[0] === "run") await run();
else if (flag("--from-json")) { const r = JSON.parse(fs.readFileSync(val("--from-json") || OUT, "utf8")); for (const l of H.report(r, control(), h123())) console.log(l); }
else { console.log("usage: node tools/ship/headToHead124Cmd.mjs run [--steps N] | --from-json [file]"); process.exitCode = 2; }
