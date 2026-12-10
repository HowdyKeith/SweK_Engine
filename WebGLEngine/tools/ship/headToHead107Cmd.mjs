// WebGLEngine/tools/ship/headToHead107Cmd.mjs -- Round H107: the run (brain/HEAD_TO_HEAD.md, Round H107).
//
//   node tools/ship/headToHead107Cmd.mjs read [--steps N] [--reference h101|h108]   (one child per arm, one for the gaps; writes
//   brain/rig-results/head-to-head107.json, or head-to-head108.json under --reference h108: Round H108)
//
// --steps shortens the run for a smoke, written beside the real one (head-to-head107-short.json); check 2 then reads red.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead107.mjs";
import * as X96 from "./headToHead96.mjs";
import { loadWeights, meshGraph } from "../../physics/learned/nedoNet.mjs";
import { createState, step } from "../../physics/learned/nedoSolver.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const STEPS = +val("--steps", H.STEPS), SHORT = STEPS !== H.STEPS, REF = val("--reference", H.REFERENCE);
if (!H.REFERENCES[REF]) { console.error("no reference " + REF + " (h101 or h108)"); process.exit(2); }
const ROUND = REF === "h108" ? "108" : "107";
const OUT = path.join(ENG, "brain/rig-results", SHORT ? `head-to-head${ROUND}-short.json` : `head-to-head${ROUND}.json`);
const weights = () => loadWeights(JSON.parse(fs.readFileSync(path.join(ENG, "physics/learned/nedo/nedo-2026-12-08.manifest.json"), "utf8")),
                                  new Uint8Array(fs.readFileSync(path.join(ENG, "physics/learned/nedo/nedo-2026-12-08.f32.bin"))));

// H107 check 3: the solver without selfContact, 3 HANG steps of 20 iterations, against the file written before the round.
export function hang3Solver(W) {
    const s = X96.sceneOf("HANG"), m = X96.modelOf(s), st = createState(s.rest, new Float64Array(s.rest.length)), graph = meshGraph(m.n, m.edges), out = [];
    for (let n = 0; n < 3; n++) { step(st, m, { dt: X96.DT, gravity: s.gravity, planes: null, pinTargets: s.pinTargets((n + 1) * X96.DT) }, { iterations: 20, weights: W, graph }); out.push(...st.positions); }
    return out;
}

function child(argv, file) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv, "--to-file", file], { stdio: ["ignore", "inherit", "inherit"] });
        c.on("exit", (code) => (code === 0 ? resolve(JSON.parse(fs.readFileSync(file, "utf8"))) : reject(new Error(argv.join(" ") + " exited " + code))));
    });
}

async function read() {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h107-")), t0 = Date.now(), W = weights();
    console.log(`[h${ROUND}] FOLD, ${STEPS} steps, reference ${REF}; arms ${H.ARMS.join(", ")} and the gap pass in parallel`);
    const jobs = H.ARMS.map((a) => child(["--arm", a, "--steps", String(STEPS), "--reference", REF], path.join(tmp, a + ".json")));
    jobs.push(child(["--gaps", "--steps", String(STEPS), "--reference", REF], path.join(tmp, "gaps.json")));
    const done = await Promise.all(jobs);
    const arms = Object.fromEntries(H.ARMS.map((a, i) => [a, done[i]]));
    const d1 = H.runArm("NEDO-SC", W, { steps: 3, keepPositions: true }), d2 = H.runArm("NEDO-SC", W, { steps: 3, keepPositions: true });
    const determinism = d1.rows.every((q, i) => q.E.every((e, j) => Object.is(e, d2.rows[i].E[j])));
    const before = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/h107-hang3-solver.json"), "utf8")), now = hang3Solver(W);
    const g97 = spawnSync(process.execPath, [path.join(ENG, "tools/ship/headToHead97-selfcheck.mjs")], { encoding: "utf8" });
    const identity = { hang: before.length === now.length && before.every((e, i) => Object.is(e, now[i])), h97: g97.status === 0 && !/^  FAIL/m.test(g97.stdout) };
    const FX = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/nedo-contact-solver-fixtures.json"), "utf8"));
    const r = { round: "H" + ROUND, reference: REF, steps: STEPS, short: SHORT, arms, gaps: done[H.ARMS.length], fixtures: H.fixtureAgreement(FX, W), identity, determinism, seconds: (Date.now() - t0) / 1000 };
    r.report = H.report(r);
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1));
    for (const l of r.report) console.log(l);
    console.log(`[h${ROUND}] ${r.seconds.toFixed(0)} s; written ${path.relative(ENG, OUT).replace(/\\/g, "/")}`);
}

const MAIN = !!process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (!MAIN) { /* imported */ }
else if (args.includes("--arm")) fs.writeFileSync(val("--to-file"), JSON.stringify(H.runArm(val("--arm"), weights(), { steps: +val("--steps", H.STEPS), reference: REF })));
else if (args.includes("--gaps")) fs.writeFileSync(val("--to-file"), JSON.stringify(H.gapAlong(weights(), { steps: +val("--steps", H.STEPS), reference: REF })));
else if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead107Cmd.mjs read [--steps N] [--reference h101|h108]"); process.exitCode = 2; }
