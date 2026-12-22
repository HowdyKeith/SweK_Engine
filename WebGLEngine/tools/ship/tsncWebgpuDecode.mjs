// WebGLEngine/tools/ship/tsncWebgpuDecode.mjs -- UNNUMBERED. The library behind the study `tsnc-webgpu-decode` (the command is tools/ship/tsncWebgpuStudy.mjs, the gate tools/ship/tsncWebgpuDecode-selfcheck.mjs).
// Registered in brain/TSNC_RIG_RUNSHEET.md before this file was written. For each bundle Intel's real encoder left in the runner's cache: parse it with render/tsncDecode.js, upload it, decode with the
// WGSL decoder (render/tsncGpu.js) in a browser on the machine's GPU, compare with decodeCpu at one size, and time the decode pass at three sizes. Pure logic here; the browser, the files and the clock come in as `io`.
"use strict";
import path from "node:path";
import { median } from "./tsncRig.mjs";

export const TOL = 1;                          // the largest 8-bit difference WGSL may have from decodeCpu on any pixel (float32 against float64 rounding)
export const PARITY_N = 512, SIZES = Object.freeze([512, 1024, 2048]), REPS = 5, BROWSER_TIMEOUT_MS = 900000;
export const SOURCES = Object.freeze([{ preset: "low", study: "tsnc-own-sets-low" }, { preset: "high", study: "tsnc-own-sets-high" }]);

/** The bundles in a folder written by tools/ship/tsncRig.mjs: <preset>__<set>.tsnc, sorted. [{ preset, set, file }] */
export function bundleFiles(names, preset, dir) {
    return names.filter((n) => n.startsWith(preset + "__") && n.endsWith(".tsnc")).sort().map((n) => ({ preset, set: n.slice(preset.length + 2, -5), file: path.join(dir, n) }));
}

/**
 * The script the browser runs for ONE bundle (args { b64, parityN, sizes, reps }). Returns { error } or the measurements. `decodeGpu`'s ms is submit to the queue draining for the decode pass only.
 */
export const PAGE_SCRIPT = `async (a) => {
  try {
    const T = await import("/render/tsncDecode.js"), G = await import("/render/tsncGpu.js");
    if (!navigator.gpu) return { error: "no navigator.gpu" };
    const ad = await navigator.gpu.requestAdapter(); if (!ad) return { error: "no adapter" };
    if (!ad.features.has("texture-compression-bc")) return { error: "adapter lacks texture-compression-bc" };
    const dev = await ad.requestDevice({ requiredFeatures: ["texture-compression-bc"] }), errs = [];
    dev.onuncapturederror = (e) => errs.push(e.error.message.slice(0, 200));
    dev.lost.then((i) => errs.push("device lost: " + String(i.message).slice(0, 160)));
    const bin = atob(a.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    let t = performance.now(); const b = T.parseTsnc(u8); const parseMs = performance.now() - t;
    t = performance.now(); const up = G.uploadBundle(dev, b); await dev.queue.onSubmittedWorkDone(); const uploadMs = performance.now() - t;
    const N = a.parityN, r = await G.decodeGpu(dev, b, up, N), cpu = T.decodeCpu(b, N), maxDiff = [], over = [];
    for (let k = 0; k < b.images; k++) { const g = await G.readTexture(dev, r.tex[k], N); let mx = 0, o = 0; for (let i = 0; i < g.length; i++) { const d = Math.abs(g[i] - cpu[k][i]); if (d > mx) mx = d; if (d > 1) o++; } maxDiff.push(mx); over.push(o); }
    r.tex.forEach((x) => x.destroy());
    const timing = [];
    for (const S of a.sizes) { const runs = []; for (let i = 0; i < a.reps + 1; i++) { const q = await G.decodeGpu(dev, b, up, S); runs.push(q.ms); q.tex.forEach((x) => x.destroy()); } timing.push({ N: S, firstMs: runs[0], runs: runs.slice(1) }); }
    up.destroy();
    return { images: b.images, activation: b.activation, fileBytes: b.fileBytes, latents: b.latents.map((l) => [l.width, l.height, l.nMips]), parseMs, uploadMs, parity: { N, maxDiff, over1: over }, timing, errs };
  } catch (e) { return { error: String(e && e.stack || e).slice(0, 400) }; }
}`;

/** One bundle's row from the browser's answer. ok only when it ran, parity held on every image, nothing was reported by the GPU, and every timing is a positive number. Pure. */
export function rowOf(base, br) {
    const row = { ...base, ok: false, problems: [] };
    if (!br || !br.ok) { row.problems.push(br && br.skipped ? `browser skipped: ${br.reason}` : `browser did not run: ${br ? br.reason : "no answer"}`); return row; }
    const r = br.result;
    if (!r) { row.problems.push("the page returned nothing"); return row; }
    if (r.error) { row.problems.push(r.error); return row; }
    Object.assign(row, { images: r.images, activation: r.activation, latents: r.latents, parseMs: r.parseMs, uploadMs: r.uploadMs, parity: r.parity, gpuErrors: r.errs });
    row.timing = r.timing.map((t) => ({ N: t.N, firstMs: t.firstMs, medianMs: median(t.runs), minMs: Math.min(...t.runs), maxMs: Math.max(...t.runs), runs: t.runs }));
    const worst = Math.max(...r.parity.maxDiff);
    if (!(worst <= TOL)) row.problems.push(`WGSL differs from decodeCpu by ${worst} (more than ${TOL}); values over ${TOL}: ${r.parity.over1.join("/")}`);
    if (r.errs.length) row.problems.push(`${r.errs.length} GPU error(s): ${r.errs[0]}`);
    if (!row.timing.every((t) => t.runs.length > 0 && t.runs.every((x) => x > 0 && Number.isFinite(x)))) row.problems.push("a timing is not a positive number");
    row.ok = row.problems.length === 0;
    return row;
}

/** The summary over rows: counts, worst parity, the median over bundles of each size's median pass, per preset. Pure. */
export function summarise(rows) {
    const good = rows.filter((r) => r.ok), by = {};
    for (const p of [...new Set(rows.map((r) => r.preset))]) {
        const rs = good.filter((r) => r.preset === p);
        by[p] = { bundles: rows.filter((r) => r.preset === p).length, ok: rs.length, activations: [...new Set(rs.map((r) => r.activation))].sort(),
            medianPassMs: Object.fromEntries(SIZES.map((N) => [N, rs.length ? median(rs.map((r) => (r.timing.find((t) => t.N === N) || { medianMs: NaN }).medianMs)) : null])) };
    }
    return { bundles: rows.length, ok: good.length, worstParityDiff: good.length ? Math.max(...good.map((r) => Math.max(...r.parity.maxDiff))) : null, byPreset: by };
}

/**
 * env = { sources: [{ preset, dir }], cache, limit }; io = { list(dir) -> names | null, read(p) -> Buffer, exists(p), readJson(p), write(p, text), mkdir(p), browse({ script, args, timeoutMs }) -> a promise of the harness result }.
 * A bundle with <cache>/<preset>__<set>.done.json is not run again; a failed one leaves none. Returns the report.
 */
export async function runStudy(env, io) {
    const report = { study: "tsnc-webgpu-decode", ok: false, rows: [], problems: [], notes: [], summary: null, adapter: null, software: null };
    io.mkdir(env.cache);
    let todo = [];
    for (const s of env.sources) {
        const names = io.list(s.dir);
        if (!names) { report.problems.push(`no folder ${s.dir} (the ${s.preset} study has not run on this machine)`); continue; }
        const f = bundleFiles(names, s.preset, s.dir);
        if (!f.length) report.problems.push(`no ${s.preset}__*.tsnc in ${s.dir}`);
        todo = todo.concat(f);
    }
    if (env.limit > 0) todo = todo.slice(0, env.limit);
    for (const t of todo) {
        const donePath = path.join(env.cache, `${t.preset}__${t.set}.done.json`);
        if (io.exists(donePath)) { const d = io.readJson(donePath); report.rows.push({ ...d, resumed: true }); continue; }
        const bytes = io.read(t.file), br = await io.browse({ script: PAGE_SCRIPT, args: { b64: Buffer.from(bytes).toString("base64"), parityN: PARITY_N, sizes: [...SIZES], reps: REPS }, timeoutMs: BROWSER_TIMEOUT_MS });
        if (br && br.adapter) { report.adapter = br.adapter; report.software = br.software; }
        const row = rowOf({ preset: t.preset, set: t.set, bundleBytes: bytes.length }, br);
        if (br && br.pageErrors && br.pageErrors.length) row.pageErrors = br.pageErrors.slice(0, 3);
        if (row.ok) io.write(donePath, JSON.stringify(row));
        report.rows.push(row);
    }
    report.summary = summarise(report.rows);
    if (report.rows.length === 0) report.problems.push("no bundles were found to decode");
    for (const r of report.rows) if (!r.ok) report.problems.push(`${r.preset}__${r.set}: ${r.problems.join("; ")}`);
    if (report.software === true) report.notes.push("the adapter is a SOFTWARE rasteriser: the parity row is still meaningful, the times are not GPU times");
    if (report.software === null && report.rows.length) report.notes.push("the adapter could not be described, so whether it is software is unknown");
    report.ok = report.problems.length === 0;
    return report;
}
