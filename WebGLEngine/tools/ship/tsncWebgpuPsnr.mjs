// WebGLEngine/tools/ship/tsncWebgpuPsnr.mjs -- UNNUMBERED. Library behind the study `tsnc-webgpu-psnr` (command tools/ship/tsncWebgpuPsnrStudy.mjs, gate tools/ship/tsncWebgpuPsnr-selfcheck.mjs).
// Registered in brain/TSNC_RIG_RUNSHEET.md before it was written. Per bundle, in a browser on the machine's GPU, at 2048: the WGSL decode, decodeCpu, and the source PNGs; PSNR of each against the source and against each
// other (pooled over RGB, as tools/ship/tsncSets/score_tsnc.py does), and the normal image's mean angle error. The control is our decodeCpu against the PSNR Intel's own decoder scored in RESULTS 4 and 5.
"use strict";
import path from "node:path";
import { bundleFiles, SOURCES, BROWSER_TIMEOUT_MS } from "./tsncWebgpuDecode.mjs";
import { CHANNELS } from "./tsncRig.mjs";

export const N = 2048, CONTROL_TOL = 0.05;     // dB: our CPU decode against Intel's score (two decimals) -- registered expectation 1
export { SOURCES };

/** The script the browser runs for one bundle: args { b64, pngs: [b64 x3], N }. Everything is computed in the page; only numbers come back. */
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
    const src = [];
    for (const p of a.pngs) {
      const bm = await createImageBitmap(new Blob([bytes(p)], { type: "image/png" }), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
      if (bm.width !== N || bm.height !== N) return { error: "a source image is " + bm.width + "x" + bm.height + ", not " + N };
      const cv = new OffscreenCanvas(N, N), cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(bm, 0, 0); src.push(cx.getImageData(0, 0, N, N).data);
    }
    const up = G.uploadBundle(dev, b), r = await G.decodeGpu(dev, b, up, N, N, { net: "loops" }), gpu = [];
    for (let k = 0; k < 3; k++) gpu.push(await G.readTexture(dev, r.tex[k], N));
    r.tex.forEach((x) => x.destroy()); up.destroy();
    const cpu = T.decodeCpu(b, N);
    const psnr = (x, y) => { let se = 0, n = 0; for (let i = 0; i < x.length; i += 4) for (let j = 0; j < 3; j++) { const d = x[i + j] - y[i + j]; se += d * d; n++; } return se === 0 ? 99 : 10 * Math.log10(65025 / (se / n)); };
    const ang = (x, y) => { let s = 0, n = 0; for (let i = 0; i < x.length; i += 4) { let ux = x[i] / 127.5 - 1, uy = x[i + 1] / 127.5 - 1, uz = x[i + 2] / 127.5 - 1, vx = y[i] / 127.5 - 1, vy = y[i + 1] / 127.5 - 1, vz = y[i + 2] / 127.5 - 1;
        const lu = Math.max(Math.hypot(ux, uy, uz), 1e-9), lv = Math.max(Math.hypot(vx, vy, vz), 1e-9); const c = Math.min(1, Math.max(-1, (ux * vx + uy * vy + uz * vz) / (lu * lv))); s += Math.acos(c); n++; } return (s / n) * 180 / Math.PI; };
    const maxd = (x, y) => { let m = 0; for (let i = 0; i < x.length; i++) { const d = Math.abs(x[i] - y[i]); if (d > m) m = d; } return m; };
    const out = {};
    ["diff", "norm", "arm"].forEach((ch, k) => { out[ch] = { gpuVsSource: psnr(gpu[k], src[k]), cpuVsSource: psnr(cpu[k], src[k]), gpuVsCpu: psnr(gpu[k], cpu[k]), maxDiffGpuCpu: maxd(gpu[k], cpu[k]) }; });
    out.norm.angGpu = ang(gpu[1], src[1]); out.norm.angCpu = ang(cpu[1], src[1]);
    return { images: out, activation: b.activation, errs };
  } catch (e) { return { error: String(e && e.stack || e).slice(0, 400) }; }
}`;

const r2 = (x) => Math.round(x * 100) / 100;

/** One bundle's row from the browser's answer and Intel's score for the same bundle ({ diff, norm, arm } with .psnr, two decimals, or null). Pure. */
export function rowOf(base, br, intel) {
    const row = { ...base, ok: false, problems: [], findings: [] };
    if (!br || !br.ok) { row.problems.push(br && br.skipped ? `browser skipped: ${br.reason}` : `browser did not run: ${br ? br.reason : "no answer"}`); return row; }
    const r = br.result;
    if (!r) { row.problems.push("the page returned nothing"); return row; }
    if (r.error) { row.problems.push(r.error); return row; }
    row.images = {}; row.activation = r.activation; row.gpuErrors = r.errs;
    for (const ch of CHANNELS) {
        const i = r.images[ch], o = { gpuVsSource: r2(i.gpuVsSource), cpuVsSource: r2(i.cpuVsSource), gpuMinusCpu: r2(i.gpuVsSource - i.cpuVsSource), gpuVsCpu: r2(i.gpuVsCpu), maxDiffGpuCpu: i.maxDiffGpuCpu };
        if (ch === "norm") Object.assign(o, { angGpu: r2(i.angGpu), angCpu: r2(i.angCpu), angGpuMinusCpu: r2(i.angGpu - i.angCpu) });
        o.intel = intel && intel[ch] && typeof intel[ch].psnr === "number" ? intel[ch].psnr : null;
        o.controlDiff = o.intel === null ? null : r2(i.cpuVsSource - o.intel);
        row.images[ch] = o;
        if (o.controlDiff === null) row.problems.push(`${ch}: no score from Intel's decoder to control against`);
        else if (Math.abs(o.controlDiff) > CONTROL_TOL + 0.005) row.problems.push(`CONTROL: ${ch} our CPU decode scores ${r2(i.cpuVsSource)} dB against the source, Intel's decoder ${o.intel} (differ by ${o.controlDiff}; tolerance ${CONTROL_TOL})`);
    }
    if (r.errs.length) row.problems.push(`${r.errs.length} GPU error(s): ${r.errs[0]}`);
    row.ok = row.problems.length === 0;
    return row;
}

/** Summary over the ok rows, per preset: mean and extremes of GPU minus CPU PSNR against the source per image; the worst control difference; the lowest GPU-against-CPU PSNR. Pure. */
export function summarise(rows) {
    const good = rows.filter((r) => r.ok), by = {};
    const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
    for (const p of [...new Set(rows.map((r) => r.preset))]) {
        const rs = good.filter((r) => r.preset === p), o = { bundles: rows.filter((r) => r.preset === p).length, ok: rs.length };
        for (const ch of CHANNELS) {
            const d = rs.map((r) => r.images[ch].gpuMinusCpu);
            o[ch] = { meanGpuMinusCpu: d.length ? r2(mean(d)) : null, minGpuMinusCpu: d.length ? Math.min(...d) : null, maxGpuMinusCpu: d.length ? Math.max(...d) : null, lowestGpuVsCpu: rs.length ? Math.min(...rs.map((r) => r.images[ch].gpuVsCpu)) : null };
        }
        o.worstAngGpuMinusCpu = rs.length ? Math.max(...rs.map((r) => Math.abs(r.images.norm.angGpuMinusCpu))) : null;
        by[p] = o;
    }
    return { bundles: rows.length, ok: good.length, worstControlDiff: good.length ? Math.max(...good.flatMap((r) => CHANNELS.map((c) => Math.abs(r.images[c].controlDiff)))) : null, byPreset: by };
}

/**
 * env = { sources: [{ preset, dir }], sets (the folder of <set>__<ch>.png), intel: { low: <the parsed brain result of the low study>, high: ... } or a function (preset, set) -> score or null, cache, limit };
 * io as in tsncWebgpuDecode.mjs plus read of PNG bytes. A bundle with a done file is not run again; a failed one leaves none.
 */
export async function runStudy(env, io) {
    const report = { study: "tsnc-webgpu-psnr", ok: false, rows: [], problems: [], notes: [], summary: null, adapter: null, software: null };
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
    for (const t of todo) {
        const donePath = path.join(env.cache, `${t.preset}__${t.set}.done.json`);
        if (io.exists(donePath)) { report.rows.push({ ...io.readJson(donePath), resumed: true }); continue; }
        const pngs = CHANNELS.map((c) => path.join(env.sets, `${t.set}__${c}.png`)), missing = pngs.filter((p) => !io.exists(p));
        if (missing.length) { report.rows.push({ preset: t.preset, set: t.set, ok: false, problems: [`no source image ${missing[0]}`], findings: [] }); continue; }
        const bytes = io.read(t.file), br = await io.browse({ script: PAGE_SCRIPT, args: { b64: Buffer.from(bytes).toString("base64"), pngs: pngs.map((p) => Buffer.from(io.read(p)).toString("base64")), N }, timeoutMs: BROWSER_TIMEOUT_MS });
        if (br && br.adapter) { report.adapter = br.adapter; report.software = br.software; }
        const row = rowOf({ preset: t.preset, set: t.set }, br, env.intel(t.preset, t.set));
        if (br && br.pageErrors && br.pageErrors.length) row.pageErrors = br.pageErrors.slice(0, 3);
        if (row.ok) io.write(donePath, JSON.stringify(row));
        report.rows.push(row);
    }
    report.summary = summarise(report.rows);
    if (report.rows.length === 0) report.problems.push("no bundles were found to decode");
    for (const r of report.rows) if (!r.ok) report.problems.push(`${r.preset}__${r.set}: ${r.problems.join("; ")}`);
    if (report.software === true) report.notes.push("the adapter is a SOFTWARE rasteriser: this is not a measurement of a real GPU");
    report.ok = report.problems.length === 0;
    return report;
}
