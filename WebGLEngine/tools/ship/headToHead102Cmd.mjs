// WebGLEngine/tools/ship/headToHead102Cmd.mjs -- Round H102: the run (brain/HEAD_TO_HEAD.md, Round H102).
//
//   node tools/ship/headToHead102Cmd.mjs run [--reference h101|h96] [--part1 run|not-run --why "<reason>"] [--steps N] [--part1-steps N]
//        (one child process per sheet; writes brain/rig-results/head-to-head102.json)
//   node tools/ship/headToHead102Cmd.mjs read | --from-json [file]      (the report from a saved run)
//
// H102 §2's precondition is decided by whoever reads H101 and is passed in: `--part1 not-run --why ...` writes part I
// as NOT RUN and runs part II only. --steps / --part1-steps shorten a run for a check; a shortened run is written
// beside the real one (head-to-head102-short.json), and its checks 2 and 4 read red, by design.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead102.mjs";
import * as X96 from "./headToHead96.mjs";
import { weightsCheck } from "./headToHead97.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import * as C from "../../physics/learned/nedoClothProposer.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (k) => args.includes(k), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const REF = val("--reference", "h101"), P1 = val("--part1", "run"), WHY = val("--why", null);
const STEPS = +val("--steps", H.PART2_STEPS), P1STEPS = +val("--part1-steps", C.KEY.steps);
const SHORT = STEPS !== H.PART2_STEPS || P1STEPS !== C.KEY.steps;
const OUT = path.join(ENG, "brain/rig-results", SHORT ? "head-to-head102-short.json" : "head-to-head102.json");

function weights() {
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, C.WEIGHTS_FILES.manifest), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, C.WEIGHTS_FILES.bin)));
    return { W: loadWeights(manifest, bytes), check: weightsCheck(manifest, bytes) };
}

// One sheet, in its own process.
function sheet(name, file) {
    if (!X96.REFERENCES[REF]) throw new Error("no reference " + REF);
    C.setReference(REF);
    const { W } = weights();
    const out = { scene: name };
    if (P1 === "run") out.partOne = H.partOne(name, W, { steps: P1STEPS, reference: REF });
    out.partTwo = H.partTwo(name, W, { steps: STEPS, reference: REF });
    fs.writeFileSync(file, JSON.stringify(out));
}

// The child's arguments: the parent's without its leading `run` verb. (The first build filtered out every "run",
// which took the value of `--part1 run` with it: the children read --part1 as missing, skipped part I, and the
// report fell over on the empty sheets. Only the verb in first place is the verb.)
export function childArgs(a) { return a[0] === "run" ? a.slice(1) : a.slice(); }

async function run() {
    if (!["run", "not-run"].includes(P1)) throw new Error("--part1 is run or not-run");
    if (P1 === "not-run" && !WHY) throw new Error("--part1 not-run needs --why (H102 §2: part I goes back to the user, and the reason is printed)");
    const tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || "/tmp"), "h102-"));
    console.log(`[h102] ${X96.SCENES.length} sheets in parallel; reference ${REF}; part I ${P1} (${P1STEPS} steps); part II ${STEPS} steps`);
    const t0 = Date.now();
    const kids = X96.SCENES.map((s) => new Promise((resolve, reject) => {
        const file = path.join(tmp, s + ".json");
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), "--sheet", s, "--to-file", file, ...childArgs(args)], { stdio: ["ignore", "inherit", "inherit"] });
        c.on("exit", (code) => (code === 0 ? resolve(JSON.parse(fs.readFileSync(file, "utf8"))) : reject(new Error(s + " exited " + code))));
    }));
    const parts = await Promise.all(kids);
    const w = weights().check;
    const r = {
        reference: REF, part2Steps: STEPS, part1Steps: P1STEPS, partOneStatus: P1 === "run" ? "RUN" : "NOT RUN", partOneWhy: WHY,
        partOne: P1 === "run" ? parts.map((p) => p.partOne) : [], partTwo: parts.map((p) => p.partTwo),
        weightsOk: !!(w.binOk && w.checkpointOk && w.countOk), weightsSha: w.sha, seconds: (Date.now() - t0) / 1000,
        constants: { KEY: C.KEY, CLOTH_ITERS: C.CLOTH_ITERS, WARM_ITERS: H.WARM_ITERS, AGREE: H.AGREE, CPU_MS_PER_ITERATION: C.CPU_MS_PER_ITERATION, REFERENCE: X96.REFERENCES[REF] },
    };
    r.partTwoSummary = H.partTwoSummary(r.partTwo);
    r.report = H.report(r);
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1));
    for (const l of r.report) console.log(l);
    console.log(`[h102] ${r.seconds.toFixed(0)} s; written ${path.relative(ENG, OUT)}`);
}

const MAIN = !!process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (!MAIN) { /* imported by a gate: nothing runs */ }
else if (flag("--sheet")) sheet(val("--sheet"), val("--to-file"));
else if (args[0] === "run") await run();
else if (args[0] === "read" || flag("--from-json")) { const f = val("--from-json") || OUT; const r = JSON.parse(fs.readFileSync(f, "utf8")); for (const l of H.report(r)) console.log(l); }
else { console.log("usage: headToHead102Cmd.mjs run [--reference h101|h96] [--part1 run|not-run --why <reason>] [--steps N] [--part1-steps N] | read | --from-json [file]"); process.exitCode = 2; }
