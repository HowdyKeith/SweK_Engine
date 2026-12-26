#!/usr/bin/env node
// WebGLEngine/tools/ship/tsncWebgpuPsnr-selfcheck.mjs -- GATES tools/ship/tsncWebgpuPsnr.mjs (the study `tsnc-webgpu-psnr`: what the WGSL decode costs in dB against the source images, with Intel's own score as the control).
// Run: node tools/ship/tsncWebgpuPsnr-selfcheck.mjs   (exit 0 all-pass, 1 on any fail; the browser section SKIPs, and says so, when no browser can be launched)
// The live section feeds the real page script a synthetic bundle and sources that ARE decodeCpu's own output written as PNG files: our CPU decode against that source must then be exactly identical (99 dB, the code's cap),
// which holds the PNG reading path (no colour management, no premultiplication) to the byte. What it cannot hold: a real GPU, or Intel's encoder's files (the rig's run).
// FOUND ON THE RIG (first full run): the control used run 1's scores but the cache holds run 2's bundles; three sets (wood_planks_grey, proc__brick, proc__metal) failed the control, correctly, and the job's first two attempts returned no files (they come back only after the third).
// SABOTAGES (each run on a backup copy, watched go red by name, restored): P1 sign of GPU minus CPU flipped ........ 3 red. P2 the control scored from the GPU decode ........ 5. P3 control never enforced ........ 2. P4 wrong size (1024) ........ 2.
// P5 done file even when failed ........ 2. P6 PNG read WITH colour conversion and premultiply ........ 0 RED, NOT COVERED: the synthetic sources are opaque and untagged, where the conversion changes nothing; on the rig the CONTROL (our CPU decode
// against the source, held to Intel's score) is the guard. P7 the CPU angle computed from the GPU image ........ 0 RED, NOT COVERED: on SwiftShader the GPU image equals the CPU one, so the two angles cannot differ. P8 summary counts failed rows
// ........ 3 (it threw, and the call is wrapped so that is a red row). P9 PNG order reversed ........ 1. P10 missing source not checked ........ FIRST RUN a crash (a read of a file that is not there), now a red row: 1.
// 2026-12-26, under the Windows spelling (the pretend folder's keys, see U below; 0 red before the breaks): a done file for every row -> the failing-page and control rows red; never resumed -> the second-attempt row red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import * as W from "./tsncWebgpuPsnr.mjs";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import * as SJ from "./studyJobs.mjs";
import * as T from "../../render/tsncDecode.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
const ok = (name, cond, detail = "") => { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; };
const skip = (name, why) => console.log(`  SKIP  ${name}   ${why}`);
const J = JSON.stringify;
const U = (p) => String(p).replace(/\\/g, "/");   // 2026-12-26: the pretend folder below is keyed with forward slashes; the tool joins with the machine's own (red on Windows until then: tools/ship/winPathLint.mjs --probe --native)

// ---- a tiny .tsnc writer and a tiny PNG writer (this file only) ----
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
function toHalf(x) {
    f32[0] = x; const v = u32[0], s = (v >>> 16) & 0x8000; let e = ((v >>> 23) & 255) - 127 + 15, m = v & 0x7fffff;
    if (e <= 0) { if (e < -10) return s; m = (m | 0x800000) >> (1 - e); return s | ((m + 0x1000) >> 13); }
    if (e >= 31) return s | 0x7c00; return s | (e << 10) | ((m + 0x1000) >> 13);
}
/** layers: [{ width, height, weightsColMajor: number[], bias: number[] }] ; latents: [{ width, height, mips: Uint8Array[] }] */
function build({ layers, latents, activation = 0, valuesType = 1, version = 2 }) {
    const chunks = []; const w32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; }, w64 = (n) => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(n)); return b; };
    const sz = valuesType ? 2 : 4, val = (x) => { const b = Buffer.alloc(sz); if (valuesType) b.writeUInt16LE(toHalf(x)); else b.writeFloatLE(x); return b; };
    const net = [w32(layers.length), Buffer.from([valuesType, activation])];
    for (const L of layers) { net.push(w32(L.width), w32(L.height)); if (version > 1) net.push(w32(L.weightsColMajor.length), w32(L.bias.length)); for (const x of L.weightsColMajor) net.push(val(x)); for (const x of L.bias) net.push(val(x)); }
    const netBuf = Buffer.concat(net), headLen = (version > 1 ? 25 : 17) + 8 * latents.length, netOff = headLen;
    const latBufs = latents.map((L) => Buffer.concat([w32(L.width), w32(L.height), w32(L.mips.length), w32(0xdeadbeef), w32(0x12345678), Buffer.from([0, 0]), ...L.mips.map((m) => Buffer.from(m))]));
    let off = netOff + netBuf.length; const offs = latBufs.map((b) => { const o = off; off += b.length; return o; });
    const head = [Buffer.from("TSNC"), Buffer.from([version])]; if (version > 1) head.push(w64(0x1122334455667788n)); head.push(w64(netOff), w32(latents.length), ...offs.map(w64));
    return new Uint8Array(Buffer.concat([...head, netBuf, ...latBufs]));
}
const colMajor = (W) => { const rows = W.length, cols = W[0].length, a = []; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) a.push(W[r][c]); return a; };   // from a ROW-MAJOR W[r][c]
function png(rgba, n) {   // 8-bit RGB, filter 0, from an RGBA8 array of n x n
    const raw = Buffer.alloc((n * 3 + 1) * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let j = 0; j < 3; j++) raw[y * (n * 3 + 1) + 1 + x * 3 + j] = rgba[(y * n + x) * 4 + j];
    const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0); return Buffer.concat([len, td, crc]); };
    const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(n, 0); ihdr.writeUInt32BE(n, 4); ihdr[8] = 8; ihdr[9] = 2;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

const img = (o = {}) => ({ gpuVsSource: 35.004, cpuVsSource: 34.996, gpuVsCpu: 51.2, maxDiffGpuCpu: 3, ...o });
const good = () => ({ ok: true, skipped: false, reason: null, pageErrors: [], adapter: { vendor: "nvidia", architecture: "pascal" }, software: false,
    result: { activation: 0, errs: [], images: { diff: img(), norm: img({ gpuVsSource: 33.5, cpuVsSource: 33.7, angGpu: 3.1, angCpu: 3.0 }), arm: img({ cpuVsSource: 37.049, gpuVsSource: 37.049 }) } } });
const intelOk = { diff: { psnr: 35 }, norm: { psnr: 33.7 }, arm: { psnr: 37.05 } };
const base = { preset: "low", set: "x" };

console.log("1. rowOf: the numbers, the control, and each way a row fails");
{
    const r = W.rowOf(base, good(), intelOk);
    ok("a clean answer with a matching control is ok", r.ok && r.problems.length === 0, J(r.problems));
    ok("GPU minus CPU against the source is the signed difference of the two PSNRs, to two decimals (+0.01, -0.2, 0.00)", r.images.diff.gpuMinusCpu === 0.01 && r.images.norm.gpuMinusCpu === -0.2 && r.images.arm.gpuMinusCpu === 0, J([r.images.diff.gpuMinusCpu, r.images.norm.gpuMinusCpu, r.images.arm.gpuMinusCpu]));
    ok("the normal image carries both angles and their difference (+0.1); the other images carry none", r.images.norm.angGpu === 3.1 && r.images.norm.angCpu === 3 && r.images.norm.angGpuMinusCpu === 0.1 && !("angGpu" in r.images.diff));
    ok("the control difference is our CPU score minus Intel's, two decimals (-0.0 / 0.0 / 0.0)", r.images.diff.controlDiff === 0 || Math.abs(r.images.diff.controlDiff) < 0.01);
    const off = W.rowOf(base, good(), { ...intelOk, norm: { psnr: 33.4 } });
    ok("a control off by 0.3 dB on ONE image fails the row and names the image", !off.ok && off.problems.length === 1 && /CONTROL: norm/.test(off.problems[0]), J(off.problems));
    ok("a control at exactly the tolerance passes (0.05 dB)", W.rowOf(base, good(), { ...intelOk, arm: { psnr: 37.049 - 0.05 } }).ok);
    ok("no Intel score for the bundle is a problem (the control cannot be skipped)", !W.rowOf(base, good(), null).ok && W.rowOf(base, good(), null).problems.length === 3);
    ok("a GPU error fails the row", !W.rowOf(base, (() => { const g = good(); g.result.errs = ["bad"]; return g; })(), intelOk).ok);
    ok("an in-page error is the problem text; skipped and no answer are named", W.rowOf(base, { ok: true, result: { error: "a source image is 4x4, not 2048" } }, intelOk).problems[0] === "a source image is 4x4, not 2048" && /browser skipped: nope/.test(W.rowOf(base, { ok: false, skipped: true, reason: "nope" }, intelOk).problems[0]) && !W.rowOf(base, null, intelOk).ok);
}

console.log("2. summarise: per preset, the mean, extremes and worst control");
{
    const mk = (preset, d, c, lowest) => W.rowOf({ preset, set: preset + d }, (() => { const g = good(); for (const ch of ["diff", "norm", "arm"]) { g.result.images[ch].cpuVsSource = 40; g.result.images[ch].gpuVsSource = 40 + d; g.result.images[ch].gpuVsCpu = lowest; } g.result.images.norm.angGpu = 3 + d; g.result.images.norm.angCpu = 3; return g; })(), { diff: { psnr: 40 + c }, norm: { psnr: 40 + c }, arm: { psnr: 40 + c } });
    const rows = [mk("low", -0.1, 0.02, 50), mk("low", 0.3, -0.04, 45), mk("low", 0.1, 0, 60), mk("high", -0.5, 0, 41)];
    const bad = W.rowOf({ preset: "low", set: "bad" }, null, intelOk);
    let s; try { s = W.summarise([...rows, bad]); } catch (e) { s = { threw: String(e.message), byPreset: { low: { diff: {}, norm: {} }, high: { diff: {}, norm: {} } } }; }
    ok("5 bundles, 4 ok, the worst control difference is 0.04", s.bundles === 5 && s.ok === 4 && Math.abs(s.worstControlDiff - 0.04) < 1e-9, J(s).slice(0, 140));
    ok("low: mean +0.1 over -0.1, +0.3, +0.1 (0.1), min -0.1, max 0.3, lowest GPU-against-CPU 45; the failed row is not in it", s.byPreset.low.diff.meanGpuMinusCpu === 0.1 && s.byPreset.low.diff.minGpuMinusCpu === -0.1 && s.byPreset.low.diff.maxGpuMinusCpu === 0.3 && s.byPreset.low.diff.lowestGpuVsCpu === 45 && s.byPreset.low.ok === 3, J(s.byPreset.low.diff));
    ok("high: its own numbers; the worst normal angle difference is the largest in absolute value (0.5 on high, 0.3 on low)", s.byPreset.high.diff.minGpuMinusCpu === -0.5 && s.byPreset.high.worstAngGpuMinusCpu === 0.5 && s.byPreset.low.worstAngGpuMinusCpu === 0.3, J([s.byPreset.high.worstAngGpuMinusCpu, s.byPreset.low.worstAngGpuMinusCpu]));
    ok("an empty list summarises without throwing", W.summarise([]).worstControlDiff === null);
}

console.log("3. runStudy with a fake folder and a fake browser");
{
    const files = { "/c/low/low__a.tsnc": Buffer.from("aaaa"), "/c/low/low__b.tsnc": Buffer.from("bb"), "/s/a__diff.png": Buffer.from("1"), "/s/a__norm.png": Buffer.from("2"), "/s/a__arm.png": Buffer.from("3"), "/s/b__diff.png": Buffer.from("4"), "/s/b__norm.png": Buffer.from("5") };
    const mk = (answer) => { const store = {}, calls = []; const io = { list: (d) => (d === "/c/low" ? ["low__a.tsnc", "low__b.tsnc"] : null), read: (p) => files[U(p)], exists: (p) => U(p) in store || U(p) in files, readJson: (p) => JSON.parse(store[U(p)]), write: (p, t) => { store[U(p)] = t; }, mkdir: () => {}, browse: async (o) => { calls.push(o); return answer(o); } }; return { io, store, calls }; };
    const env = { sources: [{ preset: "low", dir: "/c/low" }], sets: "/s", intel: () => intelOk, cache: "/cache", limit: 0 };
    const one = mk(() => good()); let r1; try { r1 = await W.runStudy(env, one.io); } catch (e) { r1 = { rows: [], ok: true, threw: String(e.message) }; }   // a throw is a red row, not a crashed gate
    ok("bundle a runs and is ok; bundle b has no arm source: not run, named, no browser launched for it", r1.rows.length === 2 && r1.rows[0].ok && !r1.rows[1].ok && /no source image \/s\/b__arm\.png/.test(U(r1.rows[1].problems[0])) && one.calls.length === 1 && !r1.ok);
    ok("the browser gets the bundle, the three PNGs in diff, norm, arm order, and N 2048", one.calls[0].args.b64 === Buffer.from("aaaa").toString("base64") && J(one.calls[0].args.pngs) === J(["1", "2", "3"].map((x) => Buffer.from(x).toString("base64"))) && one.calls[0].args.N === 2048 && one.calls[0].script === W.PAGE_SCRIPT);
    ok("a done file only for the ok bundle", J(Object.keys(one.store)) === J(["/cache/low__a.done.json"]));
    one.calls.length = 0; const r2 = await W.runStudy(env, one.io);
    ok("a second attempt resumes a and launches nothing for it", r2.rows[0].resumed === true && one.calls.length === 0);
    const bad = mk(() => ({ ok: true, result: { error: "boom" } })), r3 = await W.runStudy(env, bad.io);
    ok("a failing page leaves no done file and the study names it", Object.keys(bad.store).length === 0 && r3.problems.some((p) => /^low__a: boom/.test(p)));
    const ctl = mk(() => good()), r4 = await W.runStudy({ ...env, intel: () => ({ ...intelOk, diff: { psnr: 30 } }) }, ctl.io);
    ok("a control failure makes the study not ok and writes no done file", !r4.ok && !("/cache/low__a.done.json" in ctl.store) && r4.problems.some((p) => /CONTROL: diff/.test(p)));
    const none = mk(() => good()); none.io.list = () => null; const r5 = await W.runStudy(env, none.io);
    ok("no cache folder: not ok, nothing launched", !r5.ok && none.calls.length === 0 && r5.problems.some((p) => /no folder/.test(p)));
}

console.log("4. the page script, in a browser, on a synthetic bundle whose sources are decodeCpu's own output as PNG files");
{
    let seed = 4242; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const sizes = (w, h, nm) => { const o = []; for (let m = 0; m < nm; m++) o.push(Math.max(1, (Math.max(1, w >> m) + 3) >> 2) * Math.max(1, (Math.max(1, h >> m) + 3) >> 2) * 8); return o; };
    const lat = (w, h, nm) => ({ width: w, height: h, mips: sizes(w, h, nm).map((n) => { const a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = Math.floor(rnd() * 256); return a; }) });
    const mat = (r, c, s) => Array.from({ length: r }, () => Array.from({ length: c }, () => (rnd() - 0.5) * s));
    const L = [{ width: 16, height: 12, weightsColMajor: colMajor(mat(16, 12, 0.6)), bias: Array.from({ length: 16 }, () => rnd() * 0.3) }, { width: 16, height: 16, weightsColMajor: colMajor(mat(16, 16, 0.5)), bias: Array.from({ length: 16 }, () => rnd() * 0.3) },
        { width: 9, height: 16, weightsColMajor: colMajor(mat(9, 16, 0.5)), bias: Array.from({ length: 9 }, () => 0.5) }];
    const file = build({ layers: L, activation: 0, latents: [lat(32, 32, 4), lat(32, 32, 4), lat(16, 16, 3), lat(16, 16, 3)] });
    const n = 32, cpu = T.decodeCpu(T.parseTsnc(file), n), pngs = cpu.map((x) => png(x, n).toString("base64"));
    const why = webgpuSkipReason();
    if (why) skip("the page script on a synthetic bundle", why);
    else {
        const br = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 240000, script: W.PAGE_SCRIPT, args: { b64: Buffer.from(file).toString("base64"), pngs, N: n } });
        const r = br.result;
        ok("the page ran and returned no error", br.ok && r && !r.error, r && r.error ? r.error : br.reason || "");
        ok("our CPU decode against a source that IS its own output reads exactly identical on all three images (99, the cap): the PNG path changes no value", r && r.images && ["diff", "norm", "arm"].every((c) => r.images[c].cpuVsSource === 99), r && r.images ? J(["diff", "norm", "arm"].map((c) => r.images[c].cpuVsSource)) : "");
        ok("the GPU against the CPU is computed, positive and no larger than the cap", r && r.images && ["diff", "norm", "arm"].every((c) => r.images[c].gpuVsCpu > 20 && r.images[c].gpuVsCpu <= 99), r && r.images ? J(["diff", "norm", "arm"].map((c) => r.images[c].gpuVsCpu)) : "");
        ok("the normal image has two angles, both finite, the CPU one at rounding noise (it is its own source)", r && r.images && Number.isFinite(r.images.norm.angGpu) && r.images.norm.angCpu < 1e-3, r && r.images ? J([r.images.norm.angGpu, r.images.norm.angCpu]) : "");
        const wrong = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 240000, script: W.PAGE_SCRIPT, args: { b64: Buffer.from(file).toString("base64"), pngs, N: 16 } });
        ok("a source of the wrong size comes back as an error naming both sizes", wrong.result && /a source image is 32x32, not 16/.test(wrong.result.error || ""), J(wrong.result).slice(0, 120));
        const shifted = cpu.map((x, k) => { const c = Uint8Array.from(x); if (k === 0) for (let i = 0; i < c.length; i += 4) c[i] = Math.max(0, c[i] - 5); return png(c, n).toString("base64"); });
        const sh = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 240000, script: W.PAGE_SCRIPT, args: { b64: Buffer.from(file).toString("base64"), pngs: shifted, N: n } });
        ok("a source whose red is lowered reads as an error in the diff image only", sh.result && sh.result.images && sh.result.images.diff.cpuVsSource < 99 && sh.result.images.norm.cpuVsSource === 99 && sh.result.images.arm.cpuVsSource === 99, sh.result && sh.result.images ? J(["diff", "norm", "arm"].map((c) => sh.result.images[c].cpuVsSource)) : "");
    }
}

console.log("5. the command and the registry");
{
    const cmd = fs.readFileSync(path.join(ENG, "tools/ship/tsncWebgpuPsnrStudy.mjs"), "utf8");
    ok("the command has no exports and uses the hardware flags", !/^export /m.test(cmd) && /HARDWARE_ARGS/.test(cmd));
    const e = SJ.studyOf("tsnc-webgpu-psnr");
    ok("the registry holds tsnc-webgpu-psnr: a fly entry, one part, this command, produces render/tsnc-webgpu-psnr.json", e && e.mode === "fly" && e.parts === 1 && e.argv(1, 1, "d", "C")[0] === "tools/ship/tsncWebgpuPsnrStudy.mjs" && e.argv(1, 1, "d", "C").includes("C") && J(e.produces) === J(["render/tsnc-webgpu-psnr.json"]) && SJ.flyProblems(e).length === 0, e ? J(SJ.flyProblems(e)) : "no entry");
    const held = ["N", "CONTROL_TOL", "SOURCES", "PAGE_SCRIPT", "rowOf", "summarise", "runStudy"];
    ok("this gate names every export of the library, and the library has no export it does not name", held.every((x) => x in W) && Object.keys(W).every((x) => held.includes(x)), Object.keys(W).join(","));
    ok("the command controls the low bundles against the REPEAT run's scores (the cache holds run 2's bundles) and the high ones against the high run", /low: "brain\/tsnc_rig_low_rerun\//.test(cmd) && /high: "brain\/tsnc_rig_high\//.test(cmd) && fs.existsSync(path.join(ENG, "brain/tsnc_rig_low_rerun/tsnc-own-sets-low--tsnc-own-sets-low.json")) && fs.existsSync(path.join(ENG, "brain/tsnc_rig_high/tsnc-own-sets-high--tsnc-own-sets-high.json")));
    ok("the control tolerance is the registered 0.05 dB and the size 2048", W.CONTROL_TOL === 0.05 && W.N === 2048);
}

console.log(fails ? `\n${fails} FAILED` : "\nall checks pass");
process.exitCode = fails ? 1 : 0;
