// WebGLEngine/tools/ship/nedoTrainRig.mjs -- Round H100 of brain/HEAD_TO_HEAD.md (the gate is nedoTrainRig-selfcheck.mjs; the command is headToHead100Cmd.mjs)
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S FULL TRAINING ON THE RIG'S GPU, ON NEDO'S OWN DATA: the prerequisite check, and the grading of the weights it
// makes (NEDO-REPRO) against the released weights and XPBD (matched) on H96's scenes with H97's harness.
//
// Reads nothing from disk and runs nothing: the command probes the box and hands in what it found (`probe`), and hands
// in the weights, fixtures and the training log. A box without the prerequisites is NOT RUN -- not red.
//
// THE SETUP (the rig's owner does this once; nothing here downloads anything, and the data never leaves the rig):
//   1. An NVIDIA GPU with at least 10 GB, its driver, and nvidia-smi on the PATH.
//   2. A Python with PyTorch built for CUDA, NVIDIA Warp and Triton (NeDO's requirements: pip install -e . in its clone).
//   3. NeDO cloned at commit 5f9e94f:  git clone https://github.com/zhojyu/nedo <home>/nedo && git -C <home>/nedo checkout 5f9e94f
//   4. <home>/datasets/ holding SMPL_python_v.1.1.0/ (sign up and accept the licence at smpl.is.tue.mpg.de, download
//      SMPL_python_v.1.1.0.zip), hood_data/ and ccraft_data/ (the two archives linked from NeDO's README) and vto-dataset/
//      (git clone https://github.com/isantesteban/vto-dataset).
//   5. In <home>/nedo:  python prepare_data.py --config train.yaml   (writes the garment and motion caches).
//   <home> is SWEK_NEDO_HOME (or --nedo-home); the Python is SWEK_NEDO_PYTHON (or --python), default python.
// ---------------------------------------------------------------------------------------------------------------

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as X96 from "./headToHead96.mjs";
import * as X97 from "./headToHead97.mjs";

export const NEDO_COMMIT = "5f9e94f", MIN_GPU_MIB = 10240, FULL_STEPS = 500000, PARAMETERS = 113574, WITHIN = 2;
export const DATASETS = Object.freeze(["SMPL_python_v.1.1.0", "hood_data", "ccraft_data", "vto-dataset"]);
export const CACHES = Object.freeze({ hood: 7, ccraft: 8, motions: 55 });   // train.yaml's garment lists; the 55 dress_shape01_*.pkl in vto-dataset
// (commit 2386902), which prepare_data.py converts one for one. NeDO's README says 56; that repository has never held 56, so the
// earlier 56 here was unreachable -- corrected 2026-12-19 after Greener's run read 55 of 56.
export const REPRO_IDS = Object.freeze(X97.NEDO_ITERS.map((k) => `NEDO-REPRO-${k}`));
export const ARM_IDS = Object.freeze([...X97.ARM_IDS, ...REPRO_IDS]);
const XPBD_IDS = X97.NEDO_ITERS.map((k) => `XPBD-MATCHED-${k}`);

// The recipes this command runs: H100, NeDO's train.yaml as published; H114 (registered 2026-12-10), the same with batch_size 4 for a GPU
// with 8 GB, written as train-b4.yaml beside it. Everything else -- steps, learning rate, data, train.py -- is NeDO's, unchanged.
export const VARIANTS = Object.freeze({
    "100": Object.freeze({ round: "100", minGpuMib: 10240, batch: 8, config: "train.yaml" }),
    "114": Object.freeze({ round: "114", minGpuMib: 7680, batch: 4, config: "train-b4.yaml" }),
});
/** train.yaml with its one `batch_size: 8` line set to `batch`; throws unless that line occurs exactly once. */
export function batchConfig(text, batch) {
    const lines = String(text).split("\n"), at = lines.map((l, i) => (/^\s+batch_size: 8\s*$/.test(l) ? i : -1)).filter((i) => i >= 0);
    if (at.length !== 1) throw new Error(`nedoTrainRig: train.yaml has ${at.length} 'batch_size: 8' lines, not one`);
    lines[at[0]] = lines[at[0]].replace(/batch_size: 8/, `batch_size: ${batch}`);
    return lines.join("\n");
}
/** The lines two configs differ in (same length assumed by line; a length change counts every extra line). */
export function configDiff(a, b) {
    const x = String(a).split("\n"), y = String(b).split("\n"), out = [];
    for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) out.push(i + 1);
    return out;
}

export const ARMS = (released, repro) => [...X97.ARMS(released), ...X97.NEDO_ITERS.map((k) => X97.nedoArm(`NEDO-REPRO-${k}`, k, repro))];

/** nvidia-smi --query-gpu=name,memory.total --format=csv,noheader,nounits -> [{ name, mib }]. Anything unreadable is no GPU. */
export function parseGpus(text) {
    return String(text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.lastIndexOf(","); return { name: l.slice(0, i).trim(), mib: Number(l.slice(i + 1)) }; })
        .filter((g) => i0(g.name) && Number.isFinite(g.mib));
}
const i0 = (s) => typeof s === "string" && s.length > 0;

/**
 * The five prerequisites, each { id, ok, what, fix }. `probe` = { gpus: [{ name, mib }], python: { torch, cuda, warp, triton } | null,
 * head: the clone's HEAD commit | null, datasets: { name: true|false }, caches: { hood, ccraft, motions } (counts of files) }.
 */
export function prereqs(probe, variant = VARIANTS["100"]) {
    const MIN = variant.minGpuMib, p = probe || {}, py = p.python, big = (p.gpus || []).filter((g) => g.mib >= MIN), c = p.caches || {};
    const missingSets = DATASETS.filter((d) => !(p.datasets && p.datasets[d] === true));
    return [
        { id: "1 GPU", ok: big.length > 0, what: big.length ? `${big[0].name}, ${big[0].mib} MiB` : (p.gpus || []).length ? `no GPU with ${MIN} MiB (${p.gpus.map((g) => `${g.name} ${g.mib} MiB`).join(", ")})` : "nvidia-smi lists no GPU",
          fix: `an NVIDIA GPU with at least ${MIN} MiB, its driver, and nvidia-smi on the PATH` },
        // 2026-12-16: and a Triton kernel compiled and ran on the card (with NeDO's libdevice import): installed is not enough on a card
        // Triton may not build for (a GTX 1080 is compute capability 6.1)
        { id: "2 PYTHON", ok: !!(py && i0(py.torch) && py.cuda === true && i0(py.warp) && i0(py.triton) && py.tritonRuns === true),
          what: py ? `torch ${py.torch || "missing"}${py.cuda === true ? " (CUDA)" : " (no CUDA)"}, warp ${py.warp || "missing"}, triton ${py.triton || "missing"}` +
                (py.cc ? `; compute capability ${py.cc}` : "") + (py.tritonRuns === true ? "; a Triton kernel ran" : py.tritonRuns === false ? `; a Triton kernel FAILED: ${py.tritonError || "no reason given"}` : "") : "no Python ran the probe",
          fix: py && py.tritonRuns === false ? "Triton installed but could not run a kernel on this card -- NeDO's training cannot run here as written (its fused kernels are Triton); a newer card, or a Triton build for it"
             : "a Python with PyTorch built for CUDA, NVIDIA Warp and Triton (pip install -e . in NeDO's clone); name it with SWEK_NEDO_PYTHON" },
        { id: "3 NEDO", ok: i0(p.head) && p.head.startsWith(NEDO_COMMIT), what: i0(p.head) ? `HEAD ${p.head.slice(0, 7)}` : "no clone at <home>/nedo",
          fix: `git clone https://github.com/zhojyu/nedo <home>/nedo && git -C <home>/nedo checkout ${NEDO_COMMIT}` },
        { id: "4 DATASETS", ok: missingSets.length === 0, what: missingSets.length ? `missing ${missingSets.join(", ")}` : "all four",
          fix: "under <home>/datasets/: SMPL_python_v.1.1.0/ (sign up at smpl.is.tue.mpg.de and accept its licence), hood_data/ and ccraft_data/ (the archives linked from NeDO's README), vto-dataset/ (git clone https://github.com/isantesteban/vto-dataset)" },
        { id: "5 CACHES", ok: c.hood === CACHES.hood && c.ccraft === CACHES.ccraft && c.motions === CACHES.motions, what: `${c.hood ?? 0} of ${CACHES.hood} HOOD garments, ${c.ccraft ?? 0} of ${CACHES.ccraft} ContourCraft garments, ${c.motions ?? 0} of ${CACHES.motions} motions`,
          fix: "in <home>/nedo: python prepare_data.py --config train.yaml" },
    ];
}
/** Items 4 and 5 read off the folder <home>: { datasets: { name: present }, caches: { hood, ccraft, motions } } (the caches are where prepare_data.py writes them). */
export function treeProbe(home) {
    const count = (dir, re) => { try { return fs.readdirSync(dir).filter((f) => re.test(f)).length; } catch (e) { return 0; } };
    const data = home ? path.join(home, "datasets") : null;
    return { datasets: Object.fromEntries(DATASETS.map((d) => [d, !!data && fs.existsSync(path.join(data, d))])),
             caches: data ? { hood: count(path.join(data, "hood_data", "nedo_garments"), /\.pt$/), ccraft: count(path.join(data, "ccraft_data", "nedo_garments"), /\.pt$/),
                              motions: count(path.join(data, "vto-dataset", "motions_dress_shape01_30hz"), /\.npz$/) } : { hood: 0, ccraft: 0, motions: 0 } };
}
/** The NOT RUN message, or null when every prerequisite holds. */
export function notRunLines(items) {
    const bad = items.filter((i) => !i.ok);
    if (!bad.length) return null;
    return [`NOT RUN: ${bad.length} of ${items.length} prerequisite(s) missing -- ${bad.map((i) => i.id.split(" ")[0]).join(", ")}`,
            ...items.map((i) => `PREREQ ${i.ok ? "ok  " : "MISSING"} ${i.id}: ${i.what}${i.ok ? "" : ` -- ${i.fix}`}`)];
}

/** NeDO's train.jsonl: the last step and the loss on it, and the wall time if logged. */
export function trainLog(text) {
    const rows = String(text || "").split("\n").filter((l) => l.trim()).map((l) => { try { return JSON.parse(l); } catch (e) { return null; } }).filter((r) => r && typeof r.step === "number");
    const last = rows.length ? rows[rows.length - 1] : null;
    return { rows: rows.length, lastStep: last ? last.step : 0, loss: last && typeof last.loss === "number" ? last.loss : null, seconds: last && typeof last.seconds === "number" ? last.seconds : null };
}
/** (2) the weights: the file's sha256 is the manifest's, 113574 float32s, from the checkpoint at step 500000. */
export function weightsCheck(manifest, bytes) {
    const sha = crypto.createHash("sha256").update(bytes).digest("hex"), count = manifest.tensors.reduce((a, t) => a + t.count, 0);
    return { sha, binOk: sha === manifest.binSha256, count, countOk: count === PARAMETERS && manifest.parameters === PARAMETERS && 4 * count === bytes.length,
             step: manifest.trainedStep, stepOk: manifest.trainedStep === FULL_STEPS && manifest.checkpointMatchesWeights === true };
}
export function constantsOf() { return { NEDO_COMMIT, MIN_GPU_MIB, FULL_STEPS, PARAMETERS, WITHIN, DATASETS: DATASETS.slice(), CACHES: { ...CACHES }, REPRO_IDS: REPRO_IDS.slice() }; }

const f3 = (v) => (v === null || v === undefined ? "n/a" : Math.abs(v) >= 0.01 || v === 0 ? v.toFixed(4) : v.toExponential(2));
const med = (res, s, id) => (res && res[s] && res[s].arms[id] ? X96.gapStats(res[s].arms[id]).median : null);

export function verdictOf(res, lastStep) {
    const S = X96.SCENES, K = X97.NEDO_ITERS;
    const A = `NEDO'S TRAINING REACHED STEP ${FULL_STEPS}: ${lastStep >= FULL_STEPS ? "YES" : "NO"}`;
    const B = `REPRODUCED NEDO AT 5 ITERATIONS, MEDIAN STEP GAP: ${S.map((s) => `${s} ${f3(med(res, s, "NEDO-REPRO-5"))}`).join(" / ")}`;
    const near = S.filter((s) => { const a = med(res, s, "NEDO-REPRO-5"), b = med(res, s, "NEDO-5"); return a !== null && b !== null && a <= WITHIN * b; }).length;
    const C = `THE REPRODUCED WEIGHTS ARE WITHIN 2X OF THE RELEASED WEIGHTS' MEDIAN GAP AT 5 IN ${near} OF 3`;
    let n = 0; for (const s of S) for (const k of K) { const a = med(res, s, `NEDO-REPRO-${k}`), b = med(res, s, `XPBD-MATCHED-${k}`); if (a !== null && b !== null && a < b) n++; }
    const D = `THE REPRODUCED WEIGHTS HAVE THE SMALLER MEDIAN GAP THAN XPBD (MATCHED) AT THE SAME ITERATIONS IN ${n} OF 9`;
    return [A, B, C, D].join("; ");
}

/** The checks of a run that trained. (1) is the prerequisite check, which a run that got this far passed; a box without them never gets here (NOT RUN). */
export function checksOf(au, opts = {}) {
    const steps = opts.steps ?? X96.STEPS, w = au.weights, t = au.train, fw = au.forward, pre = au.prereqs || [];
    const h96 = au.results ? X96.checksOf(au, { armIds: XPBD_IDS, steps }).filter((r) => /^(1|4|5|6|7|8|9|10) /.test(r.name)) : [{ name: "1-10 H96'S CHECKS", ok: false, detail: "no scene results" }];
    const sameFns = !!au.results && X96.SCENES.every((s) => au.results[s] && REPRO_IDS.every((id) => { const a = au.results[s].arms[id]; return a && Array.isArray(a.gaps) && "drift" in a && "excess" in a; }));
    return [
        { name: "1 THE PREREQUISITE CHECK REPORTED ALL FIVE ITEMS, EACH PRESENT", ok: pre.length === 5 && pre.every((i) => i.ok === true), detail: `${pre.filter((i) => i.ok).length} of ${pre.length}` },
        { name: "2 THE WEIGHTS: THE FILE'S SHA256 THE MANIFEST'S, 113574 OF THEM, FROM THE CHECKPOINT AT STEP 500000", ok: !!(w && w.binOk && w.countOk && w.stepOk) },
        { name: "3 NEDO'S TRAIN.JSONL REACHES STEP 500000", ok: !!(t && t.lastStep >= FULL_STEPS), detail: t ? `step ${t.lastStep}` : "missing" },
        { name: "4.3 THE PORT WITH THESE WEIGHTS IS NEDO'S NETWORK: PYTORCH FLOAT64 WITHIN 1e-12 OF THE LARGEST UPDATE (THREE GRAPHS)", ok: !!(fw && fw.cases === 3 && fw.f64 <= 1e-12), detail: fw ? fw.f64.toExponential(2) : "missing" },
        ...h96.map((r) => ({ ...r, name: "4.4." + r.name })),
        { name: "4.5 THE GAP AND DRIFT OF THE REPRODUCED ARMS ARE H96'S (EVERY ONE CARRIES H96'S RECORD)", ok: sameFns },
    ];
}

/** The report: NOT RUN (the prerequisites), or the training line, the gaps, the checks and the verdict (NOT WEIGHED if a check failed). */
export function report(au, opts = {}) {
    const items = au.prereqs || [], nr = notRunLines(items);
    if (nr || !items.length) return nr || ["NOT RUN: the prerequisite check did not run"];
    const lines = [], t = au.train, env = au.env || {};
    if (au.variant) lines.push(`RECIPE H${au.variant.round}: NeDO's ${au.variant.config}, batch_size ${au.variant.batch}${au.variant.round === "100" ? " (as published)" : " (H114: only the batch size changed from NeDO's train.yaml)"}`);
    lines.push(`BOX ${env.gpu || "n/a"}; torch ${env.torch || "n/a"}, warp ${env.warp || "n/a"}, triton ${env.triton || "n/a"}`);
    if (t) lines.push(`TRAINING ${t.lastStep} steps${env.wallSeconds !== undefined ? ` in ${f3(env.wallSeconds)} s of wall time` : ""}; final loss ${f3(t.loss)}`);
    const R = au.results || {};
    for (const s of X96.SCENES) for (const k of X97.NEDO_ITERS) for (const id of [`XPBD-MATCHED-${k}`, `NEDO-${k}`, `NEDO-REPRO-${k}`]) {
        const a = R[s] && R[s].arms[id];
        if (!a) { lines.push(`GAP ${s} ${id}: missing`); continue; }
        const st = X96.gapStats(a);
        lines.push(`GAP ${s} ${id}: median ${f3(st.median)} p90 ${f3(st.p90)}; DRIFT ${f3(a.drift)}; ran ${a.ran}${a.finite ? "" : " NOT FINITE"}; fastest vertex ${f3(a.vmax)} m/s`);
    }
    const checks = checksOf(au, opts), bad = checks.filter((c) => !c.ok);
    for (const c of checks) lines.push(`CHECK ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    lines.push(bad.length ? `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}` : `VERDICT: ${verdictOf(R, t ? t.lastStep : 0)}`);
    return lines;
}
