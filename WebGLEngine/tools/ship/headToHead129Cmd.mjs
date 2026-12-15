// WebGLEngine/tools/ship/headToHead129Cmd.mjs -- Round H129: the run (brain/HEAD_TO_HEAD.md, Round H129).
//
//   node tools/ship/headToHead129Cmd.mjs run [--steps N]      (writes brain/rig-results/head-to-head129.json)
//   node tools/ship/headToHead129Cmd.mjs --from-json [file]   (the report from a saved run)
//
// The three 300-step runs go in parallel children first; the timing runs after they exit, alone, once the one-minute load
// is below H127's QUIET (NOT RUN if it stays above for 15 minutes).
// --steps shortens the runs for a smoke, written beside the real one (head-to-head129-short.json).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead129.mjs";
import * as X96 from "./headToHead96.mjs";
import * as C from "../../physics/learned/nedoClothProposer.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { evaluate } from "../../physics/xpbd/incrementalPotential.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (k) => args.includes(k), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const STEPS = +val("--steps", H.STEPS), SHORT = STEPS !== H.STEPS;
const OUT = path.join(ENG, "brain/rig-results", SHORT ? "head-to-head129-short.json" : "head-to-head129.json");
const weights = () => { const d = path.join(ENG, "physics/learned/nedo"); return loadWeights(JSON.parse(fs.readFileSync(path.join(d, C.WEIGHTS_FILES.manifest), "utf8")), new Uint8Array(fs.readFileSync(path.join(d, C.WEIGHTS_FILES.bin)))); };

async function one(scene, file) { fs.writeFileSync(file, JSON.stringify(await H.trajectoryIdentity(scene, weights(), STEPS))); }

async function run() {
    const W = weights(), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h129-")), t0 = Date.now();
    console.log(`[h129] ${X96.SCENES.join(", ")}: ${STEPS} steps at ${H.ITERATIONS} iterations in parallel, then the timing alone once the box is quiet`);
    const trajectories = await Promise.all(X96.SCENES.map((s) => new Promise((resolve, reject) => {
        const file = path.join(tmp, s + ".json");
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), "--scene", s, "--to-file", file, "--steps", String(STEPS)], { stdio: ["ignore", "inherit", "inherit"] });
        c.on("exit", (code) => (code === 0 ? resolve(JSON.parse(fs.readFileSync(file, "utf8"))) : reject(new Error(s + " exited " + code))));
    })));
    const fixtures = H.fixtureIdentity(JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/nedo-fixtures.json"), "utf8")), W), contact = H.contactIdentity(W, evaluate);
    // H127's rule: wait for the one-minute load to fall below QUIET (polled every 10 s, NOT RUN after 15 minutes)
    const tw = Date.now();
    while (os.loadavg()[0] >= H.QUIET) {
        if ((Date.now() - tw) / 1000 > 900) { finish({ notRun: `the one-minute load stayed at or above ${H.QUIET} for 900 s (now ${os.loadavg()[0].toFixed(2)})`, steps: STEPS, short: SHORT }, t0); return; }
        await new Promise((res) => setTimeout(res, 10000));
    }
    const waitedS = Math.round((Date.now() - tw) / 1000), startLoad = os.loadavg()[0];
    const r = { steps: STEPS, short: SHORT, cores: os.cpus().length, fixtures, contact, trajectories, waitedS, startLoad, timing: H.timing(W), seconds: 0,
                constants: { SIDES: H.SIDES, REPS: H.REPS, WARMUP: H.WARMUP, ITERATIONS: H.ITERATIONS, FASTER: H.FASTER, LOAD_SHARE: H.LOAD_SHARE, QUIET: H.QUIET } };
    finish(r, t0);
}

function finish(r, t0) {
    r.seconds = (Date.now() - t0) / 1000;
    r.report = H.report(r);
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n");
    for (const l of r.report) console.log(l);
    console.log(`[h129] ${r.seconds.toFixed(0)} s; written ${path.relative(ENG, OUT).replace(/\\/g, "/")}`);
}

const MAIN = !!process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (!MAIN) { /* imported by a gate: nothing runs */ }
else if (flag("--scene")) await one(val("--scene"), val("--to-file"));
else if (args[0] === "run") await run();
else if (flag("--from-json")) { for (const l of H.report(JSON.parse(fs.readFileSync(val("--from-json") || OUT, "utf8")))) console.log(l); }
else { console.log("usage: node tools/ship/headToHead129Cmd.mjs run [--steps N] | --from-json [file]"); process.exitCode = 2; }
