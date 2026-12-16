// WebGLEngine/tools/ship/headToHead128Cmd.mjs -- Round H128: the run (brain/HEAD_TO_HEAD.md, Round H128).
//
//   node tools/ship/headToHead128Cmd.mjs run [--steps N]      (one child per arm; writes brain/rig-results/head-to-head128.json)
//   node tools/ship/headToHead128Cmd.mjs --from-json [file]   (the report from a saved run)
//
// --steps shortens the run for a smoke, written beside the real one (head-to-head128-short.json) and marked short.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead128.mjs";
import { weightsCheck } from "./headToHead97.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import * as C from "../../physics/learned/nedoClothProposer.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (k) => args.includes(k), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const STEPS = +val("--steps", H.STEPS), SHORT = STEPS !== H.STEPS;
const OUT = path.join(ENG, "brain/rig-results", SHORT ? "head-to-head128-short.json" : "head-to-head128.json");
const H121 = path.join(ENG, "brain/rig-results/head-to-head121.json");

function weights() {
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, C.WEIGHTS_FILES.manifest), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, C.WEIGHTS_FILES.bin)));
    return { W: loadWeights(manifest, bytes), check: weightsCheck(manifest, bytes) };
}

function one(id, file) {
    const { gradient, iterations: k } = H.armOf(id);
    C.setReference(H.REFERENCE);
    const t0 = Date.now(), v = C.adjudicateOn(H.SCENE, { iterations: k, arm: C.nedoArm(k, weights().W, { gradient }) }, { steps: STEPS, reference: H.REFERENCE, keepGaps: true, yardstick: "full" });
    fs.writeFileSync(file, JSON.stringify({ ...v, seconds: (Date.now() - t0) / 1000 }));
}

async function run() {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h128-")), t0 = Date.now();
    console.log(`[h128] ${H.SCENE} arms ${H.ARMS.join(", ")} in parallel; reference ${H.REFERENCE}; ${STEPS} steps`);
    const rows = await Promise.all(H.ARMS.map((k) => new Promise((resolve, reject) => {
        const file = path.join(tmp, k + ".json");
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), "--arm", k, "--to-file", file, "--steps", String(STEPS)], { stdio: ["ignore", "inherit", "inherit"] });
        c.on("exit", (code) => (code === 0 ? resolve([k, JSON.parse(fs.readFileSync(file, "utf8"))]) : reject(new Error(k + " exited " + code))));
    })));
    const r = { reference: H.REFERENCE, steps: STEPS, short: SHORT, table: Object.fromEntries(rows), weights: weights().check, seconds: (Date.now() - t0) / 1000,
                constants: { KEY: C.KEY, ARMS: H.ARMS, REFERENCE: H.REFERENCE } };
    const h121 = JSON.parse(fs.readFileSync(H121, "utf8"));
    r.report = H.report(r, h121);
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n");
    for (const l of r.report) console.log(l);
    console.log(`[h128] ${r.seconds.toFixed(0)} s; written ${path.relative(ENG, OUT).replace(/\\/g, "/")}`);
}

const MAIN = !!process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (!MAIN) { /* imported by a gate: nothing runs */ }
else if (flag("--arm")) one(val("--arm"), val("--to-file"));
else if (args[0] === "run") await run();
else if (flag("--from-json")) { const r = JSON.parse(fs.readFileSync(val("--from-json") || OUT, "utf8")); for (const l of H.report(r, JSON.parse(fs.readFileSync(H121, "utf8")))) console.log(l); }
else { console.log("usage: node tools/ship/headToHead128Cmd.mjs run [--steps N] | --from-json [file]"); process.exitCode = 2; }
