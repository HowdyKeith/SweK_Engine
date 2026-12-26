// WebGLEngine/tools/ship/headToHead100Cmd.mjs -- the command for tools/ship/nedoTrainRig.mjs (export-free on purpose). Round H100 of brain/HEAD_TO_HEAD.md.
//   node tools/ship/headToHead100Cmd.mjs read [--nedo-home <dir>] [--python <exe>] [--parts 3] [--steps 300] [--out brain/rig-results]
//        checks the five prerequisites (NOT RUN, with each missing item and its fix, when any is missing); else runs NeDO's
//        train.py --config train.yaml UNMODIFIED in <home>/nedo (resuming from its checkpoint), converts weights_500000.pt,
//        makes its network fixtures with NeDO's code, grades it on H96's scenes as NEDO-REPRO, writes head-to-head100.json.
//        ("read" is the phase tools/ship/rigRunner.mjs runs; "run" is the same.)
//   node tools/ship/headToHead100Cmd.mjs check [--nedo-home <dir>] [--python <exe>]        the prerequisite check alone; writes nothing
//   node tools/ship/headToHead100Cmd.mjs read --from-json <file>                           report an earlier run again
//   node tools/ship/headToHead100Cmd.mjs regrade --reference h101 [--parts 3]               H171: the record and its weight files graded again on another reference
//   node tools/ship/headToHead100Cmd.mjs --part 1/3 --to-file <path> --repro <stem path>    the child's mode (scene p of P)
// --variant 114 runs H114 instead (batch_size 4 for an 8 GB GPU; headToHead114Cmd.mjs passes it): train-b4.yaml, <home>/swek-h114,
// head-to-head114*. Without it the command is H100's, as registered.
// <home> is --nedo-home, else SWEK_NEDO_HOME; the Python is --python, else SWEK_NEDO_PYTHON, else python. The setup steps are in
// nedoTrainRig.mjs's header and in the NOT RUN message. The licensed data and NeDO's checkpoints stay in <home>; what returns
// is head-to-head100*.{json,jsonl} and the converted float32 weights (head-to-head100-weights.*).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as X96 from "./headToHead96.mjs";
import * as X97 from "./headToHead97.mjs";
import * as X from "./nedoTrainRig.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
const eng = fileURLToPath(new URL("../../", import.meta.url)), self = fileURLToPath(import.meta.url);
const args = process.argv.slice(2), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, has = (k) => args.includes(k);
const RR = path.resolve(val("--out", eng + "brain/rig-results/")), steps = Number(val("--steps", X96.STEPS));
const HOME = val("--nedo-home", process.env.SWEK_NEDO_HOME || ""), PY = val("--python", process.env.SWEK_NEDO_PYTHON || "python");
// --variant 114 is H114 (batch_size 4 for an 8 GB GPU; tools/ship/headToHead114Cmd.mjs passes it): its own training folder and results.
const V = X.VARIANTS[val("--variant", "100")];
if (!V) { console.error(`no recipe ${val("--variant", "")}: ${Object.keys(X.VARIANTS).join(" or ")}`); process.exit(2); }
const R = V.round, NAME = `head-to-head${R}`;
const REPO = HOME && path.join(HOME, "nedo"), TRAIN_OUT = HOME && path.join(HOME, `swek-h${R}`);
const STEM = path.join(RR, `${NAME}-weights`);
// H171 (2026-12-20): --reference h101 grades on H101's stronger reference (headToHead96.mjs REFERENCES); h96 is the default and what H100/H114 registered.
const REF = val("--reference", "h96");
if (!X96.REFERENCES[REF]) { console.error(`no reference ${REF}: ${Object.keys(X96.REFERENCES).join(" or ")}`); process.exit(2); }
const weightsOf = (stem) => ({ manifest: JSON.parse(fs.readFileSync(stem + ".manifest.json", "utf8")), bytes: fs.readFileSync(stem + ".f32.bin") });
const released = () => weightsOf(eng + "physics/learned/nedo/nedo-2026-12-08");
const W_ = (w) => loadWeights(w.manifest, w.bytes);
const plain = (r) => { const { final, ...ref } = r.ref; return { ...r, ref }; };
const run = (cmd, a, o = {}) => spawnSync(cmd, a, { encoding: "utf8", shell: false, ...o });

// 2026-12-16 (item 6, Keith: "do all 6"): the probe also reads the card's compute capability and compiles and runs one tiny Triton kernel,
// importing the libdevice module NeDO's fused kernels import (nedo/nn/fused.py). A GTX 1080 is 6.1, and whether this Triton builds for it
// is the question; an import that works says nothing about that. Triton's @jit reads its function's source, so the probe is a file, not -c.
const PROBE_PY = [
    "import json", "out = {}",
    "try:", " import torch; out['torch'] = torch.__version__; out['cuda'] = bool(torch.cuda.is_available())",
    " if out['cuda']: out['cc'] = '%d.%d' % torch.cuda.get_device_capability(0)",
    "except Exception: pass",
    "try:", " import warp; out['warp'] = warp.config.version", "except Exception: pass",
    "try:", " import triton; out['triton'] = triton.__version__", "except Exception: pass",
    "if out.get('cuda') and out.get('triton'):",
    " try:",
    "  import triton.language as tl", "  import triton.language.extra.cuda.libdevice as libdevice",
    "  @triton.jit", "  def _k(X, N: tl.constexpr):", "   i = tl.arange(0, N)", "   tl.store(X + i, libdevice.sqrt(tl.load(X + i)) + 1.0)",
    "  x = torch.full((16,), 4.0, device='cuda'); _k[(1,)](x, N=16); torch.cuda.synchronize()",
    "  out['tritonRuns'] = bool((x == 3.0).all().item())",
    "  if not out['tritonRuns']: out['tritonError'] = 'the kernel ran but returned the wrong values'",
    " except Exception as e:", "  out['tritonRuns'] = False; out['tritonError'] = (type(e).__name__ + ': ' + str(e)).replace('\\n', ' ')[:300]",
    "print(json.dumps(out))", ""].join("\n");
function probe() {
    const smi = run("nvidia-smi", ["--query-gpu=name,memory.total", "--format=csv,noheader,nounits"]);
    const pf = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "h100-probe-")), "probe.py"); fs.writeFileSync(pf, PROBE_PY);
    const py = run(PY, ["-I", pf]);
    let python = null; try { if (py.status === 0) python = JSON.parse(py.stdout.trim().split("\n").pop()); } catch (e) { python = null; }
    const head = REPO && fs.existsSync(REPO) ? (run("git", ["-C", REPO, "rev-parse", "HEAD"]).stdout || "").trim() || null : null;
    return { gpus: smi.status === 0 ? X.parseGpus(smi.stdout) : [], python, head, ...X.treeProbe(HOME) };
}
const write = (au) => {
    const lines = X.report({ ...au, variant: V }, { steps: au.steps }); for (const l of lines) console.log(l);
    fs.mkdirSync(RR, { recursive: true });
    fs.writeFileSync(path.join(RR, `${NAME}.json`), JSON.stringify({ ...au, variant: V, report: lines }));
};
const step = (what, cmd, a, o = {}) => {
    console.log(`[h${R}] ${what}: ${cmd} ${a.join(" ")}`);
    const r = spawnSync(cmd, a, { stdio: "inherit", shell: false, ...o });
    if (r.status !== 0) { console.error(`[h${R}] ${what} FAILED (exit ${r.status}${r.error ? ", " + r.error.message : ""}); run the same line again to resume`); process.exit(1); }
};

if (has("--part")) {
    const [p, P] = val("--part", "0/1").split("/").map(Number), file = val("--to-file", null), repro = val("--repro", null);
    if (!file || !repro) { console.error("--part needs --to-file and --repro"); process.exit(2); }
    const results = {}, arms = X.ARMS(W_(released()), W_(weightsOf(repro)));
    X96.SCENES.forEach((s, i) => { if (i % P === p) results[s] = plain(X96.runScene(s, arms, { steps, reference: REF })); });
    fs.writeFileSync(file, JSON.stringify(results));
} else if (args[0] === "check") {
    if (!HOME) console.log("(no --nedo-home and no SWEK_NEDO_HOME: items 3 to 5 have nowhere to look)");
    const items = X.prereqs(probe(), V);
    for (const l of X.notRunLines(items) || ["ALL FIVE PREREQUISITES PRESENT", ...items.map((i) => `PREREQ ok   ${i.id}: ${i.what}`)]) console.log(l);
} else if (args[0] === "regrade") {
    // H171: the round's own record and weight files, graded again on --reference; nothing is trained. The weight files must be the record's
    // (sha256), and every non-scene part of the record (prerequisites, weights, training log, forward agreement) is carried over unchanged.
    const rec = JSON.parse(fs.readFileSync(path.join(RR, `${NAME}.json`), "utf8")), repro = weightsOf(STEM), w = X.weightsCheck(repro.manifest, repro.bytes);
    const wOk = !!(rec.weights && w.sha === rec.weights.sha), wLine = `CHECK ${wOk ? "ok  " : "FAIL"} W THE WEIGHT FILES' SHA256 IS THE RECORD'S (${w.sha.slice(0, 16)}... against ${(rec.weights && rec.weights.sha || "none").slice(0, 16)}...)`;
    if (!wOk) { console.log(wLine); console.log("NOT WEIGHED: 1 check(s) failed -- W"); process.exit(1); }
    const parts = Number(val("--parts", 3)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h171-")), files = Array.from({ length: parts }, (_, p) => path.join(tmp, `part${p}.json`));
    console.log(`[h${R}] regrade on reference ${REF}: ${X96.SCENES.length} scenes x ${X.ARM_IDS.length} arms, ${steps} steps, in ${parts} parts`);
    const codes = await Promise.all(files.map((f, p) => new Promise((resolve) => {
        const child = spawn(process.execPath, [self, "--part", `${p}/${parts}`, "--to-file", f, "--steps", String(steps), "--repro", STEM, "--reference", REF, "--variant", R], { stdio: ["ignore", "inherit", "inherit"] });
        child.on("close", resolve);
    })));
    if (codes.some((c) => c !== 0)) { console.error(`a part FAILED (exit codes ${codes.join(", ")})`); process.exit(1); }
    const results = {};
    for (const f of files) Object.assign(results, JSON.parse(fs.readFileSync(f, "utf8")));
    fs.rmSync(tmp, { recursive: true, force: true });
    const au = { ...rec, steps, results: Object.fromEntries(X96.SCENES.map((s) => [s, results[s]])), weights: w, constants: X96.constantsOf(REF), regrade: { reference: REF, of: `${NAME}.json` } };
    delete au.report;
    const c = Object.values(au.results).reduce((a, r) => [a[0] + r.solves.converged, a[1] + r.solves.count], [0, 0]);
    const lines = [wLine, `${REF.toUpperCase()}'S REFERENCE CONVERGED ON ${c[0]} OF ${c[1]} SOLVES (${(100 * c[0] / c[1]).toFixed(2)} PERCENT)`, ...X.report(au, { steps })];
    for (const l of lines) console.log(l);
    fs.writeFileSync(path.join(RR, `${NAME}-${REF}.json`), JSON.stringify({ ...au, report: lines }));
} else if ((args[0] === "read" || args[0] === "run") && has("--from-json")) {
    const j = JSON.parse(fs.readFileSync(path.resolve(val("--from-json", "")), "utf8"));
    for (const l of X.report(j, { steps: j.steps })) console.log(l);
} else if (args[0] === "read" || args[0] === "run") {
    const pr = probe(), items = X.prereqs(pr, V);
    if (X.notRunLines(items)) { write({ steps, prereqs: items, notRun: true }); process.exit(0); }
    const env = { gpu: items[0].what, batch: V.batch, torch: pr.python.torch, warp: pr.python.warp, triton: pr.python.triton };
    // 1. NeDO's trainer, unmodified, resuming from its own checkpoint.
    fs.mkdirSync(TRAIN_OUT, { recursive: true });
    const ck = path.join(TRAIN_OUT, "checkpoint.pt"), final = path.join(TRAIN_OUT, `weights_${String(X.FULL_STEPS).padStart(6, "0")}.pt`), t0 = Date.now();
    if (V.config !== "train.yaml") {   // H114: NeDO's train.yaml with only its batch size changed, checked line by line
        const base = fs.readFileSync(path.join(REPO, "train.yaml"), "utf8"), mine = X.batchConfig(base, V.batch), d = X.configDiff(base, mine);
        if (d.length !== 1) { console.error(`[h${R}] ${V.config} would differ from train.yaml in ${d.length} lines, not one`); process.exit(1); }
        fs.writeFileSync(path.join(REPO, V.config), mine);
        console.log(`[h${R}] ${V.config}: train.yaml with line ${d[0]} set to batch_size ${V.batch}`);
    }
    if (!fs.existsSync(final)) step("train", PY, ["train.py", "--config", V.config, "--output", TRAIN_OUT, ...(fs.existsSync(ck) ? ["--resume", ck] : [])], { cwd: REPO });
    env.wallSeconds = (Date.now() - t0) / 1000;
    if (!fs.existsSync(final)) { console.error(`[h${R}] the trainer exited without ${final} (out of GPU memory? the trainer's output above says; run the same line again to resume)`); process.exit(1); }
    fs.mkdirSync(RR, { recursive: true });
    fs.copyFileSync(path.join(TRAIN_OUT, "train.jsonl"), path.join(RR, `${NAME}-train.jsonl`));
    // 2. convert, stamp, and NeDO's own network fixtures for these weights (all on the CPU, all tools/ship's scripts).
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h100-"));
    fs.copyFileSync(final, path.join(tmp, "h100.pt"));
    step("convert", PY, ["-I", eng + "tools/ship/nedoConvert.py", path.join(tmp, "h100.pt"), tmp]);
    fs.copyFileSync(path.join(tmp, "nedo-h100.f32.bin"), STEM + ".f32.bin");
    fs.copyFileSync(path.join(tmp, "nedo-h100.manifest.json"), STEM + ".manifest.json");
    step("stamp", PY, ["-I", eng + "tools/ship/nedoStamp.py", ck, final, STEM + ".manifest.json", `H${R}: NeDO's trainer (train.py --config ${V.config}, unmodified; batch_size ${V.batch}) on ${env.gpu}; ${path.basename(final)}`]);
    step("fixtures", PY, ["-I", eng + "tools/ship/nedoFixtures.py", REPO, final, path.join(RR, `${NAME}-fixtures.json`)]);
    // 3. the scenes, in parts.
    const parts = Number(val("--parts", 3)), files = Array.from({ length: parts }, (_, p) => path.join(tmp, `part${p}.json`));
    console.log(`[h${R}] ${X96.SCENES.length} scenes x ${X.ARM_IDS.length} arms, ${steps} steps at dt 1/300, in ${parts} parts`);
    const codes = await Promise.all(files.map((f, p) => new Promise((resolve) => {
        const child = spawn(process.execPath, [self, "--part", `${p}/${parts}`, "--to-file", f, "--steps", String(steps), "--repro", STEM], { stdio: ["ignore", "inherit", "inherit"] });
        child.on("close", resolve);
    })));
    if (codes.some((c) => c !== 0)) { console.error(`a part FAILED (exit codes ${codes.join(", ")})`); process.exit(1); }
    const results = {};
    for (const f of files) Object.assign(results, JSON.parse(fs.readFileSync(f, "utf8")));
    fs.rmSync(tmp, { recursive: true, force: true });
    const repro = weightsOf(STEM), fx = JSON.parse(fs.readFileSync(eng + "tools/ship/nedo-fixtures.json", "utf8"));
    write({ steps, prereqs: items, env, results: Object.fromEntries(X96.SCENES.map((s) => [s, results[s]])), weights: X.weightsCheck(repro.manifest, repro.bytes),
            train: X.trainLog(fs.readFileSync(path.join(RR, `${NAME}-train.jsonl`), "utf8")),
            forward: X97.forwardAgreement(JSON.parse(fs.readFileSync(path.join(RR, `${NAME}-fixtures.json`), "utf8")), W_(repro)),
            energy: X96.energyAgreement(fx), gradient: X96.gradientAgreement(fx), frame: X96.frameIdentity(), constants: X96.constantsOf(), h100: X.constantsOf() });
} else { console.error("usage: read | check | read --from-json <file>   (see the header)"); process.exit(2); }
