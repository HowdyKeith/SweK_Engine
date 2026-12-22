// WebGLEngine/tools/ship/tsncIntelCompare.mjs -- UNNUMBERED. Library behind the study `tsnc-intel-compare` (command tools/ship/tsncIntelCompareStudy.mjs, gate tools/ship/tsncIntelCompare-selfcheck.mjs).
// Registered in brain/TSNC_RIG_RUNSHEET.md before it was written. Per bundle: Intel's decoder on the CPU and on the GPU (mip 0, 2048 PNGs), then in a browser our WGSL and our decodeCpu; every pair of the four compared
// per image (PSNR pooled over RGB, capped at 99 when identical; largest 8-bit difference).
"use strict";
import path from "node:path";
import { bundleFiles, SOURCES, BROWSER_TIMEOUT_MS } from "./tsncWebgpuDecode.mjs";
import { decoderArgs, exeName, tail } from "./tsncRig.mjs";

export const N = 2048, DECODERS = Object.freeze(["cpu", "gpu"]), IMAGES = Object.freeze(["diff", "norm", "arm"]);
export const PAIRS = Object.freeze([["ourGpu", "intelGpu"], ["ourCpu", "intelCpu"], ["ourGpu", "ourCpu"], ["intelGpu", "intelCpu"], ["ourGpu", "intelCpu"], ["ourCpu", "intelGpu"]]);
export { SOURCES };

/** The page script, one bundle: args { b64, intel: { cpu: [b64 x3], gpu: [b64 x3] }, N }. Computes all PAIRS per image; only numbers come back. */
export const PAGE_SCRIPT = `async (a) => {
  try {
    const T = await import("/render/tsncDecode.js"), G = await import("/render/tsncGpu.js");
    if (!navigator.gpu) return { error: "no navigator.gpu" };
    const ad = await navigator.gpu.requestAdapter(); if (!ad) return { error: "no adapter" };
    if (!ad.features.has("texture-compression-bc")) return { error: "adapter lacks texture-compression-bc" };
    const dev = await ad.requestDevice({ requiredFeatures: ["texture-compression-bc"] }), errs = [];
    dev.onuncapturederror = (e) => errs.push(e.error.message.slice(0, 200));
    dev.lost.then((i) => errs.push("device lost: " + String(i.message).slice(0, 160)));
    const bytes = (s) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
    const b = T.parseTsnc(bytes(a.b64)), N = a.N;
    if (b.images !== 3) return { error: "expected 3 images, the bundle has " + b.images };
    const load = async (p) => { const bm = await createImageBitmap(new Blob([bytes(p)], { type: "image/png" }), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
      if (bm.width !== N || bm.height !== N) throw new Error("an image is " + bm.width + "x" + bm.height + ", not " + N); const cv = new OffscreenCanvas(N, N), cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(bm, 0, 0); return cx.getImageData(0, 0, N, N).data; };
    const intelCpu = [], intelGpu = [];
    for (let k = 0; k < 3; k++) { intelCpu.push(await load(a.intel.cpu[k])); intelGpu.push(await load(a.intel.gpu[k])); }
    const up = G.uploadBundle(dev, b), r = await G.decodeGpu(dev, b, up, N, N, { net: "loops" }), ourGpu = [];
    for (let k = 0; k < 3; k++) ourGpu.push(await G.readTexture(dev, r.tex[k], N));
    r.tex.forEach((x) => x.destroy()); up.destroy();
    const ourCpu = T.decodeCpu(b, N), all = { ourGpu, ourCpu, intelGpu, intelCpu };
    const cmp = (x, y) => { let se = 0, n = 0, mx = 0; for (let i = 0; i < x.length; i += 4) for (let j = 0; j < 3; j++) { const d = Math.abs(x[i + j] - y[i + j]); se += d * d; n++; if (d > mx) mx = d; } return { psnr: se === 0 ? 99 : 10 * Math.log10(65025 / (se / n)), maxDiff: mx }; };
    const out = {};
    for (const [p, q] of a.pairs) { out[p + "|" + q] = ["diff", "norm", "arm"].map((c, k) => cmp(all[p][k], all[q][k])); }
    return { pairs: out, activation: b.activation, errs };
  } catch (e) { return { error: String(e && e.stack || e).slice(0, 400) }; }
}`;

const r2 = (x) => Math.round(x * 100) / 100;

/** One bundle's row from the browser's answer and the two decoder runs ({ cpu: { code }, gpu: { code } }). Pure. */
export function rowOf(base, br, runs) {
    const row = { ...base, ok: false, problems: [], runs };
    for (const d of DECODERS) if (!runs || !runs[d] || runs[d].code !== 0) { row.problems.push(`Intel's ${d} decoder did not finish (exit ${runs && runs[d] ? runs[d].code : "?"})`); }
    if (row.problems.length) return row;
    if (!br || !br.ok) { row.problems.push(br && br.skipped ? `browser skipped: ${br.reason}` : `browser did not run: ${br ? br.reason : "no answer"}`); return row; }
    const r = br.result;
    if (!r) { row.problems.push("the page returned nothing"); return row; }
    if (r.error) { row.problems.push(r.error); return row; }
    row.activation = r.activation; row.gpuErrors = r.errs; row.pairs = {};
    for (const [p, q] of PAIRS) {
        const v = r.pairs[p + "|" + q];
        if (!v || v.length !== 3) { row.problems.push(`no result for ${p} against ${q}`); continue; }
        row.pairs[p + "|" + q] = Object.fromEntries(IMAGES.map((c, k) => [c, { psnr: r2(v[k].psnr), maxDiff: v[k].maxDiff }]));
    }
    if (r.errs.length) row.problems.push(`${r.errs.length} GPU error(s): ${r.errs[0]}`);
    row.ok = row.problems.length === 0;
    return row;
}

/** Per preset and pair: the lowest PSNR and the largest 8-bit difference over the ok rows and the three images, and how many images are bit-identical. Pure. */
export function summarise(rows) {
    const good = rows.filter((r) => r.ok), by = {};
    for (const p of [...new Set(rows.map((r) => r.preset))]) {
        const rs = good.filter((r) => r.preset === p), o = { bundles: rows.filter((r) => r.preset === p).length, ok: rs.length, pairs: {} };
        for (const [a, b] of PAIRS) {
            const k = a + "|" + b, v = rs.flatMap((r) => IMAGES.map((c) => r.pairs[k][c]));
            o.pairs[k] = v.length ? { lowestPsnr: Math.min(...v.map((x) => x.psnr)), largestDiff: Math.max(...v.map((x) => x.maxDiff)), identicalImages: v.filter((x) => x.maxDiff === 0).length, images: v.length } : null;
        }
        by[p] = o;
    }
    return { bundles: rows.length, ok: good.length, byPreset: by };
}

/**
 * env = { sources, bin (folder with tsnc-decoder), work (scratch folder), cache, limit }; io = tsncWebgpuDecode's io plus run(cmd, args, { timeoutS }) -> { code, stdout, stderr, ms, timedOut } and rmdir(p).
 * A bundle with a done file is not run again; a failed one leaves none. The decoded PNGs are deleted after each bundle (about 100 MB).
 */
export async function runStudy(env, io) {
    const report = { study: "tsnc-intel-compare", ok: false, rows: [], problems: [], notes: [], summary: null, adapter: null, software: null, decoderTails: {} };
    io.mkdir(env.cache);
    let todo = [];
    for (const s of env.sources) {
        const names = io.list(s.dir);
        if (!names) { report.problems.push(`no folder ${s.dir}`); continue; }
        const f = bundleFiles(names, s.preset, s.dir);
        if (!f.length) report.problems.push(`no ${s.preset}__*.tsnc in ${s.dir}`);
        todo = todo.concat(f);
    }
    if (env.limit > 0) todo = todo.slice(0, env.limit);
    const dec = path.join(env.bin, exeName("tsnc-decoder"));
    if (todo.length && !io.exists(dec)) { report.problems.push(`no Intel decoder at ${dec}`); todo = []; }
    for (const t of todo) {
        const donePath = path.join(env.cache, `${t.preset}__${t.set}.done.json`);
        if (io.exists(donePath)) { report.rows.push({ ...io.readJson(donePath), resumed: true }); continue; }
        const dirs = {}, runs = {}; io.mkdir(env.work);
        for (const d of DECODERS) {
            dirs[d] = path.join(env.work, `${t.preset}__${t.set}__${d}`); io.mkdir(dirs[d]);
            const e = io.run(dec, decoderArgs(t.file, dirs[d], d), { timeoutS: 1800 });
            runs[d] = { code: e.code, seconds: Math.round(e.ms / 100) / 10, timedOut: !!e.timedOut };
            if (e.code !== 0) report.decoderTails[`${t.preset}__${t.set}__${d}`] = tail(e.stderr + "\n" + e.stdout);
        }
        let br = null;
        if (DECODERS.every((d) => runs[d].code === 0)) {
            const png = (d, k) => path.join(dirs[d], `tsnc_output_${k}_mip_0.png`), want = DECODERS.flatMap((d) => [0, 1, 2].map((k) => png(d, k))), missing = want.filter((p) => !io.exists(p));
            if (missing.length) { br = { ok: false, skipped: false, reason: `Intel's decoder wrote no ${path.basename(missing[0])}`, result: null }; }
            else br = await io.browse({ script: PAGE_SCRIPT, args: { b64: Buffer.from(io.read(t.file)).toString("base64"), intel: Object.fromEntries(DECODERS.map((d) => [d, [0, 1, 2].map((k) => Buffer.from(io.read(png(d, k))).toString("base64"))])), pairs: PAIRS, N }, timeoutMs: BROWSER_TIMEOUT_MS });
        }
        if (io.rmdir) for (const d of DECODERS) io.rmdir(dirs[d]);
        if (br && br.adapter) { report.adapter = br.adapter; report.software = br.software; }
        const row = rowOf({ preset: t.preset, set: t.set }, br, runs);
        if (br && br.pageErrors && br.pageErrors.length) row.pageErrors = br.pageErrors.slice(0, 3);
        if (row.ok) io.write(donePath, JSON.stringify(row));
        report.rows.push(row);
    }
    report.summary = summarise(report.rows);
    if (report.rows.length === 0 && report.problems.length === 0) report.problems.push("no bundles were found to decode");
    for (const r of report.rows) if (!r.ok) report.problems.push(`${r.preset}__${r.set}: ${r.problems.join("; ")}`);
    if (report.software === true) report.notes.push("the adapter is a SOFTWARE rasteriser: Intel's GPU decoder and our WGSL did not both run on a real GPU");
    report.ok = report.problems.length === 0;
    return report;
}
