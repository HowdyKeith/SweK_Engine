// WebGLEngine/tools/ship/nedoTrainRig-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/nedoTrainRig-selfcheck.mjs      (seconds: a fake <home> tree, hand-built probes and runs, a two-step real run)
//
// THE GATE OF tools/ship/nedoTrainRig.mjs (Round H100 of brain/HEAD_TO_HEAD.md: NeDO's full training on the rig's GPU on
// NeDO's own data, graded as NEDO-REPRO on H96's scenes).
//   1 CONSTANTS AND ARMS   2 THE GPU LIST   3 THE FAKE TREE, EACH ITEM MISSING IN TURN   4 NOT RUN
//   5 THE WEIGHTS AND THE LOG   6 A REAL RUN (two steps, H99's weights standing in)   7 READINGS   8 CHECKS   9 REPORT
// SABOTAGE LOG (2026-12-09, a serial mutation pass in an isolated copy, one mutant per code line and operator, restored and compared
//   byte for byte): nedoTrainRig.mjs, 82 mutants, 68 red on the first pass. Of the 14 alive, six were gaps and got rows: the Python
//   line's text (CUDA or not, `missing`), the 0.01 display boundary (the drift is now 0.0100 in the golden line), a run with no scene
//   results (it now fails as `4.4.1-10` rather than borrowing H96's check-4 label, a name the first pass showed was ambiguous), and the
//   1e-12 edge. Re-run whole: 74 of 82 red. The 8 left are equivalent: `!!` dropped where only truthiness is read (6), `&&` inside the
//   clone command's text, and `1e-12` inside a check's name.
// NOT CHECKED, said plainly: the training (no GPU and no licensed data here: headToHead100Cmd.mjs check on this box
//   prints NOT RUN with items 1, 2, 4 and 5 missing, which is the right answer here); the command's nvidia-smi and Python
//   probes (they run only in the command); nedoStamp.py (its lines stamped H99's manifest by hand, here, once).
// SABOTAGE, H114's additions (2026-12-10, isolated worktree): 14 mutants, 12 red by name first -- the count check loosened, the minimum
//   ignored or moved, the default recipe swapped, configDiff ignoring extra lines, the RECIPE line dropped, H114's command passing 100, H100's
//   command training on train.yaml, skipping the one-line check, or probing without the recipe (both modes). NULL, then fixed: the batch value
//   written as a constant 4 (row now asks for 2 as well); the regex unanchored (row: eval_batch_size must survive).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
let fails = 0, finished = false;
const died = (e) => { console.log("  FAIL  !! THE GATE THREW before it finished: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); process.exitCode = 1; };
process.on("uncaughtException", died); process.on("unhandledRejection", died);
process.on("exit", () => { if (!finished) { console.log("  FAIL  !! THE GATE ENDED BEFORE IT FINISHED"); process.exitCode = 1; } });
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const sec = (t) => console.log("\n" + t);
const J = JSON.stringify;
import * as X96 from "./headToHead96.mjs";
import * as X97 from "./headToHead97.mjs";
import * as X from "./nedoTrainRig.mjs";
import * as NN from "../../physics/learned/nedoNet.mjs";
const rd = (p) => fs.readFileSync(new URL(p, import.meta.url));
const H99W = { manifest: JSON.parse(rd("../../physics/learned/nedo/nedo-h99-sheets.manifest.json")), bytes: new Uint8Array(rd("../../physics/learned/nedo/nedo-h99-sheets.f32.bin")) };
const RELW = { manifest: JSON.parse(rd("../../physics/learned/nedo/nedo-2026-12-08.manifest.json")), bytes: new Uint8Array(rd("../../physics/learned/nedo/nedo-2026-12-08.f32.bin")) };
console.log("nedoTrainRig-selfcheck -- Round H100\n");

sec("1. CONSTANTS AND ARMS");
ok("!! the registered numbers: NeDO at 5f9e94f, a GPU of 10 GB, 500000 steps, 113574 parameters, within 2x; the four datasets; train.yaml's 7 + 8 garments and vto-dataset's 55 motions (NeDO's README says 56)",
    J(X.constantsOf()) === J({ NEDO_COMMIT: "5f9e94f", MIN_GPU_MIB: 10240, FULL_STEPS: 500000, PARAMETERS: 113574, WITHIN: 2, DATASETS: ["SMPL_python_v.1.1.0", "hood_data", "ccraft_data", "vto-dataset"], CACHES: { hood: 7, ccraft: 8, motions: 55 }, REPRO_IDS: ["NEDO-REPRO-5", "NEDO-REPRO-10", "NEDO-REPRO-20"] }));
ok("!! ten arms: H97's seven then NEDO-REPRO at 5/10/20; ARMS builds the nine non-REF ones", J(X.ARM_IDS) === J([...X97.ARM_IDS, ...X.REPRO_IDS]) && J(X.ARMS(NN.loadWeights(RELW.manifest, RELW.bytes), NN.loadWeights(H99W.manifest, H99W.bytes)).map((a) => a.id)) === J(X.ARM_IDS.slice(1)));

sec("2. THE GPU LIST");
{
    const g = X.parseGpus("NVIDIA GeForce RTX 4090, 24564\r\nNVIDIA T400, 2048\n\n");
    ok("!! nvidia-smi's csv: two GPUs with their MiB (a name with a comma keeps it: the last comma splits)", J(g) === J([{ name: "NVIDIA GeForce RTX 4090", mib: 24564 }, { name: "NVIDIA T400", mib: 2048 }]) && X.parseGpus("A, B card, 12000")[0].name === "A, B card");
    ok("!! nothing, an error line and a blank are no GPU", X.parseGpus("").length === 0 && X.parseGpus(undefined).length === 0 && X.parseGpus("NVIDIA-SMI has failed because it couldn't communicate with the driver").length === 0);
}

// ---------- a fake <home> ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h100gate-"));
const touch = (p) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, ""); };
function fullTree(home) {
    for (const d of X.DATASETS) fs.mkdirSync(path.join(home, "datasets", d), { recursive: true });
    for (let i = 0; i < 7; i++) touch(path.join(home, "datasets", "hood_data", "nedo_garments", `g${i}.pt`));
    for (let i = 0; i < 8; i++) touch(path.join(home, "datasets", "ccraft_data", "nedo_garments", `c${i}.pt`));
    for (let i = 0; i < 55; i++) touch(path.join(home, "datasets", "vto-dataset", "motions_dress_shape01_30hz", `m${i}.npz`));
    touch(path.join(home, "datasets", "hood_data", "nedo_garments", "notes.txt"));
}
const GOOD = { gpus: [{ name: "NVIDIA GeForce RTX 4090", mib: 24564 }], python: { torch: "2.9.0+cu128", cuda: true, warp: "1.10.0", triton: "3.5.0", cc: "8.9", tritonRuns: true }, head: "5f9e94f583e08d7ce4c195ea3aca3c5883dafaa4" };
const items = (probe) => X.prereqs(probe), okIds = (its) => its.filter((i) => !i.ok).map((i) => i.id.split(" ")[0]).join();

sec("3. THE FAKE TREE, EACH ITEM MISSING IN TURN");
try {
    const home = path.join(tmp, "full"); fullTree(home);
    const t = X.treeProbe(home);
    ok("!! a full tree: the four datasets present, 7 + 8 garments and 55 motions counted (a stray .txt is not a garment)", Object.values(t.datasets).every((v) => v === true) && J(t.caches) === J({ hood: 7, ccraft: 8, motions: 55 }));
    const all = items({ ...GOOD, ...t });
    ok("!! with the GPU, the Python and the clone as well: five items, all present", all.length === 5 && all.every((i) => i.ok) && all.map((i) => i.id).join() === "1 GPU,2 PYTHON,3 NEDO,4 DATASETS,5 CACHES", all.map((i) => i.what).join(" | "));
    const miss = (edit) => okIds(items(edit({ ...GOOD, ...X.treeProbe(home) })));
    const rows = [
        ["no GPU", (p) => ({ ...p, gpus: [] }), "1"], ["a GPU of 8 GB only", (p) => ({ ...p, gpus: [{ name: "RTX 3070", mib: 8192 }] }), "1"], ["exactly 10240 MiB is enough", (p) => ({ ...p, gpus: [{ name: "x", mib: 10240 }] }), ""],
        ["no Python", (p) => ({ ...p, python: null }), "2"], ["PyTorch without CUDA", (p) => ({ ...p, python: { ...GOOD.python, cuda: false } }), "2"], ["no Warp", (p) => ({ ...p, python: { ...GOOD.python, warp: undefined } }), "2"], ["no Triton", (p) => ({ ...p, python: { ...GOOD.python, triton: "" } }), "2"],
        ["no clone", (p) => ({ ...p, head: null }), "3"], ["the clone at another commit", (p) => ({ ...p, head: "a1b2c3d" }), "3"],
    ];
    const bad = rows.filter(([, f, want]) => miss(f) !== want).map(([n]) => n);
    ok("!! items 1 to 3, each broken in turn, go missing alone (9 cases, one of them the 10 GB edge, present)", bad.length === 0, bad.join("; "));
    const treeRows = [];
    for (const d of X.DATASETS) { const h = path.join(tmp, "no-" + d); fullTree(h); fs.rmSync(path.join(h, "datasets", d), { recursive: true, force: true }); treeRows.push([d, okIds(items({ ...GOOD, ...X.treeProbe(h) }))]); }
    ok("!! each dataset folder removed in turn: item 4 missing, and 5 too when the folder held caches (hood, ccraft, vto); SMPL alone leaves the caches",
        J(treeRows) === J([["SMPL_python_v.1.1.0", "4"], ["hood_data", "4,5"], ["ccraft_data", "4,5"], ["vto-dataset", "4,5"]]), J(treeRows));
    const h5 = path.join(tmp, "few"); fullTree(h5); fs.rmSync(path.join(h5, "datasets", "vto-dataset", "motions_dress_shape01_30hz", "m0.npz")); fs.rmSync(path.join(h5, "datasets", "ccraft_data", "nedo_garments", "c0.pt"));
    const i5 = items({ ...GOOD, ...X.treeProbe(h5) });
    ok("!! one motion and one garment short: item 5 missing alone, saying how many of each", okIds(i5) === "5" && i5[4].what === "7 of 7 HOOD garments, 7 of 8 ContourCraft garments, 54 of 55 motions", i5[4].what);
    const none = items({ ...GOOD, ...X.treeProbe(null) }), empty = items({});
    ok("!! no <home> at all: 4 and 5 missing; an empty probe: all five missing, and nothing throws", okIds(none) === "4,5" && okIds(empty) === "1,2,3,4,5" && empty[0].what === "nvidia-smi lists no GPU" && empty[1].what === "no Python ran the probe");
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }

sec("4. NOT RUN");
{
    const its = items({ ...GOOD, gpus: [], python: { ...GOOD.python, cuda: false }, datasets: {}, caches: {} });
    const L = X.notRunLines(its);
    ok("!! the NOT RUN message names the missing items and gives each its fix; present items print ok without one",
        L[0] === "NOT RUN: 4 of 5 prerequisite(s) missing -- 1, 2, 4, 5" && L.length === 6 && L[3] === "PREREQ ok   3 NEDO: HEAD 5f9e94f" && L[1].startsWith("PREREQ MISSING 1 GPU: nvidia-smi lists no GPU -- an NVIDIA GPU with at least 10240 MiB") && /smpl\.is\.tue\.mpg\.de/.test(L[4]) && /prepare_data\.py --config train\.yaml/.test(L[5]), L.join(" | "));
    const py = (python) => X.prereqs({ ...GOOD, python })[1].what;
    ok("!! the Python line says what it found: versions, CUDA or not, and `missing` for each absent one",
        py(GOOD.python) === "torch 2.9.0+cu128 (CUDA), warp 1.10.0, triton 3.5.0; compute capability 8.9; a Triton kernel ran" && py({ cuda: false, warp: "1" }) === "torch missing (no CUDA), warp 1, triton missing", py({ cuda: false, warp: "1" }));
    // 2026-12-16: Triton installed but unable to run a kernel on the card (or never tried) fails item 2, says why, and names the card's capability
    { const p1080 = { ...GOOD.python, cc: "6.1", tritonRuns: false, tritonError: "RuntimeError: sm_61 unsupported" }, it = X.prereqs({ ...GOOD, python: p1080 })[1];
      const untried = X.prereqs({ ...GOOD, python: { ...GOOD.python, tritonRuns: undefined } })[1];
      ok("!! item 2 needs a Triton kernel that RAN on the card: a failed one fails it with the reason, the card's compute capability and a fix that says NeDO cannot train here as written; an untried one fails it too",
         !it.ok && /compute capability 6\.1; a Triton kernel FAILED: RuntimeError: sm_61 unsupported/.test(it.what) && /cannot run here as written/.test(it.fix) && !untried.ok && X.prereqs(GOOD)[1].ok, it.what); }
    ok("!! and none when everything is there", X.notRunLines(items({ ...GOOD, datasets: Object.fromEntries(X.DATASETS.map((d) => [d, true])), caches: { ...X.CACHES } })) === null);
    const R = X.report({ prereqs: its, notRun: true });
    ok("!! a NOT RUN run's report is the NOT RUN message and nothing else (no verdict, no NOT WEIGHED); no prerequisite list at all is NOT RUN too",
        J(R) === J(L) && X.report({})[0] === "NOT RUN: the prerequisite check did not run");
}

sec("5. THE WEIGHTS AND THE LOG");
{
    const m = { ...H99W.manifest, trainedStep: 500000 }, w = X.weightsCheck(m, H99W.bytes);
    ok("!! weights stamped at step 500000 with the checkpoint's network: sha, count and step all hold", w.binOk && w.countOk && w.stepOk && w.count === 113574);
    const t = Uint8Array.from(H99W.bytes); t[9] ^= 4;
    ok("!! a flipped bit, step 499999, a checkpoint that is not the file's and four bytes short are each seen",
        !X.weightsCheck(m, t).binOk && !X.weightsCheck({ ...m, trainedStep: 499999 }, H99W.bytes).stepOk && !X.weightsCheck({ ...m, checkpointMatchesWeights: false }, H99W.bytes).stepOk && !X.weightsCheck(m, H99W.bytes.subarray(4)).countOk);
    const L = X.trainLog('{"step": 100, "loss": 0.5}\nnot json\n{"event": "resume"}\n{"step": 500000, "loss": 0.0123, "seconds": 2900}\n');
    ok("!! train.jsonl: the last step and its loss; a line that is not JSON and an event line are skipped", L.rows === 2 && L.lastStep === 500000 && L.loss === 0.0123 && L.seconds === 2900 && X.trainLog("").lastStep === 0 && X.trainLog(null).loss === null);
}

sec("6. A REAL RUN (two steps, H99's weights standing in for the reproduced ones)");
{
    const arms = X.ARMS(NN.loadWeights(RELW.manifest, RELW.bytes), NN.loadWeights(H99W.manifest, H99W.bytes)).filter((a) => a.id === "NEDO-REPRO-5");
    const r = X96.runScene("DRAPE", arms, { steps: 2, apart: false }), a = r.arms["NEDO-REPRO-5"];
    ok("!! DRAPE, two steps of NEDO-REPRO at 5: ran, finite, pinned, with H96's record", a.ran === 2 && a.finite && a.pins && Array.isArray(a.gaps) && a.gaps.length === 2 && "drift" in a && "excess" in a, a.gaps.map((v) => v.toExponential(2)).join(" "));
}

// ---------- a hand-built run ----------
const fill = (v) => Array.from({ length: 300 }, () => v);
const BASE = { HANG: { M: [0.3, 0.2, 0.1], N: [0.2, 0.1, 0.05], R: [0.3, 0.1, 0.06] }, DRAPE: { M: [0.4, 0.3, 0.25], N: [0.5, 0.2, 0.1], R: [1.1, 0.25, 0.2] }, TWIST: { M: [0.2, 0.15, 0.12], N: [0.1, 0.08, 0.06], R: [0.2, 0.15, 0.1] } };
const ALL_OK = X.prereqs({ ...GOOD, datasets: Object.fromEntries(X.DATASETS.map((d) => [d, true])), caches: { ...X.CACHES } });
function mkAu(edit) {
    const results = {};
    for (const s of X96.SCENES) {
        const arms = {};
        X97.NEDO_ITERS.forEach((k, i) => {
            arms[`XPBD-MATCHED-${k}`] = { gaps: fill(BASE[s].M[i]), excess: 1e-13, ran: 300, finite: true, pins: true, ms: 1.5, drift: 0.02, vmax: 0.5 };
            arms[`NEDO-${k}`] = { gaps: fill(BASE[s].N[i]), excess: 1e-13, ran: 300, finite: true, pins: true, ms: 4 * k, drift: 0.01, vmax: 0.6 };
            arms[`NEDO-REPRO-${k}`] = { gaps: fill(BASE[s].R[i]), excess: 1e-13, ran: 300, finite: true, pins: true, ms: 4 * k, drift: 0.01, vmax: 0.65 };
        });
        results[s] = { scene: s, ref: { id: "REF", ms: 100, pins: true, finite: true, steps: 300, contact: s === "DRAPE" ? 1e-6 : 0, minApart: 0.03 }, arms, solves: { count: 3000, converged: 3000, tight: 2900, iterations: [50, 60] } };
    }
    results.TWIST.twistAngle = 2 * Math.PI / 3;
    const au = { steps: 300, prereqs: ALL_OK.map((i) => ({ ...i })), env: { gpu: "NVIDIA GeForce RTX 4090, 24564 MiB", torch: "2.9.0+cu128", warp: "1.10.0", triton: "3.5.0", wallSeconds: 2900 }, results,
        weights: { binOk: true, countOk: true, stepOk: true, count: 113574, step: 500000 }, train: { rows: 5000, lastStep: 500000, loss: 0.0123, seconds: 2880 }, forward: { f64: 1e-14, f32: 6e-6, logScale64: 0, cases: 3 },
        energy: { worst: 2e-7, structure: true, cases: 3 }, gradient: { worst: 2e-8, scale: 3 }, frame: { same: true, moved: 0.006 }, constants: X96.constantsOf(), h100: X.constantsOf() };
    if (edit) edit(au);
    return au;
}

sec("7. READINGS");
{
    const v = X.verdictOf(mkAu().results, 500000).split("; ");
    ok("!! four parts on the hand-built run: A YES; B the gaps at 5; C 2 OF 3 (DRAPE 1.1 is above 2 x 0.5); D 5 OF 9 (HANG 10 and 20, DRAPE 10 and 20, TWIST 20; the ties at HANG 5, TWIST 5 and 10 are not wins)",
        v.length === 4 && v[0] === "NEDO'S TRAINING REACHED STEP 500000: YES" && v[1] === "REPRODUCED NEDO AT 5 ITERATIONS, MEDIAN STEP GAP: HANG 0.3000 / DRAPE 1.1000 / TWIST 0.2000"
        && v[2] === "THE REPRODUCED WEIGHTS ARE WITHIN 2X OF THE RELEASED WEIGHTS' MEDIAN GAP AT 5 IN 2 OF 3" && v[3] === "THE REPRODUCED WEIGHTS HAVE THE SMALLER MEDIAN GAP THAN XPBD (MATCHED) AT THE SAME ITERATIONS IN 5 OF 9", J(v));
    const w = X.verdictOf(mkAu((a) => { a.results.DRAPE.arms["NEDO-REPRO-5"].gaps = fill(1.0); }).results, 499900).split("; ");
    ok("!! A NO one log row short of 500000; exactly 2x is within (DRAPE 1.0 -> 3 OF 3)", w[0].endsWith(": NO") && w[2].endsWith("IN 3 OF 3"), J(w));
    const z = X.verdictOf({}, 0).split("; ");
    ok("!! no results reads n/a and 0, and never throws", z[1].endsWith("HANG n/a / DRAPE n/a / TWIST n/a") && z[2].endsWith("IN 0 OF 3") && z[3].endsWith("IN 0 OF 9"));
}

sec("8. CHECKS");
{
    const C = (edit) => X.checksOf(mkAu(edit)), names = (cs) => cs.filter((r) => !r.ok).map((r) => r.name.split(" ")[0]).join(), red = (edit, n) => names(C(edit)) === String(n);
    const base = C();
    ok("!! thirteen rows (1, 2, 3, 4.3, H96's 1 and 4-10 as 4.4.x, 4.5), all green on the hand-built run", base.length === 13 && base.every((r) => r.ok) && base.map((r) => r.name.split(" ")[0]).join() === "1,2,3,4.3,4.4.1,4.4.4,4.4.5,4.4.6,4.4.7,4.4.8,4.4.9,4.4.10,4.5", names(base) + " / " + base.map((r) => r.name.split(" ")[0]).join());
    const rows = [
        [(a) => { a.prereqs[1].ok = false; }, "1"], [(a) => { a.prereqs.pop(); }, "1"],
        [(a) => { a.weights.stepOk = false; }, "2"], [(a) => { a.weights = null; }, "2"],
        [(a) => { a.train.lastStep = 499900; }, "3"], [(a) => { a.train = undefined; }, "3"],
        [(a) => { a.forward.f64 = 2e-12; }, "4.3"], [(a) => { a.forward.cases = 2; }, "4.3"],
        [(a) => { a.frame.same = false; }, "4.4.4"], [(a) => { a.results.DRAPE.ref.contact = 0; }, "4.4.9"],
        [(a) => { delete a.results.TWIST.arms["NEDO-REPRO-10"].excess; }, "4.5"], [(a) => { delete a.results.HANG.arms["NEDO-REPRO-5"]; }, "4.5"],
    ];
    const missed = rows.map(([f, n], i) => [i, n, names(C(f))]).filter(([, n, got]) => got !== n);
    ok("!! each check broken goes red alone (12 breakages)", missed.length === 0, J(missed));
    ok("!! the edges: 1e-12 exactly is within (4.3 green); a run with no scene results fails H96's checks and 4.5 rather than throwing",
        red((a) => { a.forward.f64 = 1e-12; }, "") && names(C((a) => { a.results = undefined; })) === "4.4.1-10,4.5", names(C((a) => { a.results = undefined; })));
    ok("!! a reproduced arm that is not finite is a finding, not a failed check", red((a) => { a.results.HANG.arms["NEDO-REPRO-20"].finite = false; }, ""));
}

sec("9. REPORT");
{
    const L = X.report(mkAu());
    ok("!! the lines: the box, the training, 27 gaps, 13 checks, the verdict",
        L.length === 1 + 1 + 27 + 13 + 1 && L[0] === "BOX NVIDIA GeForce RTX 4090, 24564 MiB; torch 2.9.0+cu128, warp 1.10.0, triton 3.5.0" && L[1] === "TRAINING 500000 steps in 2900.0000 s of wall time; final loss 0.0123"
        && L[4] === "GAP HANG NEDO-REPRO-5: median 0.3000 p90 0.3000; DRIFT 0.0100; ran 300; fastest vertex 0.6500 m/s" && L[L.length - 1] === "VERDICT: " + X.verdictOf(mkAu().results, 500000), L.slice(0, 5).join(" | "));
    const B = X.report(mkAu((a) => { a.train.lastStep = 400000; delete a.results.HANG.arms["XPBD-MATCHED-5"]; }));
    ok("!! a failed check prints NOT WEIGHED in place of the verdict; a missing arm prints `missing`", B[B.length - 1].startsWith("NOT WEIGHED: ") && /-- 3\b/.test(B[B.length - 1]) && B.includes("GAP HANG XPBD-MATCHED-5: missing") && !B.some((l) => l.startsWith("VERDICT")), B[B.length - 1]);
}

sec("10. H114: THE SAME RECIPE AT BATCH SIZE 4, FOR AN 8 GB GPU (registered 2026-12-10)");
{
    ok("!! the two recipes: H100 NeDO's train.yaml at batch 8 on a GPU of 10240 MiB; H114 train-b4.yaml at batch 4 on 7680 MiB",
        J(X.VARIANTS) === J({ "100": { round: "100", minGpuMib: 10240, batch: 8, config: "train.yaml" }, "114": { round: "114", minGpuMib: 7680, batch: 4, config: "train-b4.yaml" } }));
    const gpu = (mib, v) => X.prereqs({ ...GOOD, gpus: [{ name: "RTX 8GB", mib }] }, v)[0].ok;
    ok("!! item 1 by recipe: an 8 GB card (8188 MiB) is missing for H100 and present for H114; 7680 MiB is enough for H114 and 7679 is not; H100 is the default",
        !gpu(8188, X.VARIANTS["100"]) && gpu(8188, X.VARIANTS["114"]) && gpu(7680, X.VARIANTS["114"]) && !gpu(7679, X.VARIANTS["114"]) && !gpu(8188) && gpu(10240) &&
        /at least 7680 MiB/.test(X.prereqs({ ...GOOD, gpus: [] }, X.VARIANTS["114"])[0].fix));
    const YAML = "seed: 0\ntrain:\n  steps: 500000\n  pool_size: 12\n  batch_size: 8\n  dt_subdivisions: [10] # 1/300s\neval:\n  eval_batch_size: 8\n";
    const b4 = X.batchConfig(YAML, 4), d = X.configDiff(YAML, b4);
    ok("!! batchConfig changes NeDO's one `batch_size: 8` line to 4 and nothing else (eval_batch_size untouched): the configs differ in exactly line 5",
        d.length === 1 && d[0] === 5 && b4.split("\n")[4] === "  batch_size: 4" && /eval_batch_size: 8/.test(b4) && X.batchConfig(YAML, 2).split("\n")[4] === "  batch_size: 2", J(d));
    const thrown = (t) => { try { X.batchConfig(t, 4); return ""; } catch (e) { return e.message; } };
    ok("!! and refuses a config with no such line, or two of them, rather than guess",
        /0 'batch_size: 8' lines/.test(thrown("train:\n  batch_size: 16\n")) && /2 'batch_size: 8' lines/.test(thrown("a:\n  batch_size: 8\nb:\n  batch_size: 8\n")) && /1 'batch_size: 8'/.test(thrown(YAML)) === false);
    ok("!! configDiff counts every changed line and every extra one", J(X.configDiff("a\nb\nc", "a\nB\nc")) === "[2]" && J(X.configDiff("a\nb", "a\nb\nc\nd")) === "[3,4]" && J(X.configDiff("x", "x")) === "[]");
    const ALL = { ...GOOD, datasets: Object.fromEntries(X.DATASETS.map((d) => [d, true])), caches: { ...X.CACHES } };
    const rep = (v) => X.report({ prereqs: X.prereqs(ALL, v), variant: v, env: { gpu: "g" }, train: null }, {})[0];
    ok("!! the report's first line names the recipe: H114 says only the batch size changed; H100 says as published",
        /^RECIPE H114: NeDO's train-b4\.yaml, batch_size 4 \(H114: only the batch size changed from NeDO's train\.yaml\)$/.test(rep(X.VARIANTS["114"])) && /^RECIPE H100: NeDO's train\.yaml, batch_size 8 \(as published\)$/.test(rep(X.VARIANTS["100"])), rep(X.VARIANTS["114"]));
    const c100 = fs.readFileSync(new URL("./headToHead100Cmd.mjs", import.meta.url), "utf8"), c114 = fs.readFileSync(new URL("./headToHead114Cmd.mjs", import.meta.url), "utf8");
    ok("!! the commands: H114's runs H100's with --variant 114 and refuses another --variant; H100's trains on the recipe's config, writes train-b4.yaml only after checking it differs in one line, and names its files by round",
        /"--variant", "114"/.test(c114) && /args\.includes\("--variant"\)/.test(c114) && /args\[0\] === "read"/.test(c114) &&
        /"train\.py", "--config", V\.config/.test(c100) && /d\.length !== 1/.test(c100) && /X\.prereqs\(pr, V\)/.test(c100) && /`head-to-head\$\{R\}`/.test(c100) && /`swek-h\$\{R\}`/.test(c100));
    const { spawnSync } = await import("node:child_process");
    const run = spawnSync(process.execPath, [fileURLToPath(new URL("./headToHead114Cmd.mjs", import.meta.url)), "check"], { encoding: "utf8", env: { ...process.env, SWEK_NEDO_HOME: "", PATH: "" } });
    ok("!! H114's check, run here with no GPU: NOT RUN, asking for 7680 MiB", run.status === 0 && /^NOT RUN: /m.test(run.stdout) && /at least 7680 MiB/.test(run.stdout), (run.stdout || run.stderr).split("\n")[1]);
}
finished = true;
console.log(`\n${fails ? "SOME CHECKS FAILED: " + fails : "all checks pass"}`);
if (fails) process.exitCode = 1;
