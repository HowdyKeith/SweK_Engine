#!/usr/bin/env node
// WebGLEngine/tools/ship/tsncIntelCompare-selfcheck.mjs -- GATES tools/ship/tsncIntelCompare.mjs (the study `tsnc-intel-compare`: our WGSL and decodeCpu against Intel's own CPU and GPU decoders, every pair).
// Run: node tools/ship/tsncIntelCompare-selfcheck.mjs   (exit 0 all-pass, 1 on any fail; the browser section SKIPs, and says so, when no browser can be launched)
// The live section feeds the real page script a synthetic bundle, with "Intel's CPU decode" = decodeCpu's own output written as PNG files and "Intel's GPU decode" = the same with the red of the first image lowered by 5, so
// the pairs have known answers. What it cannot hold: Intel's real decoders or a real GPU (the rig's run).
// SABOTAGES (each run on a backup copy, watched go red by name, restored): I1 pairs crossed ........ 1 red plus a crash in the next row (reads a pair that is gone; the crash IS a red). I2 decoder failure ignored ........ 4.
// I3 done file even when failed ........ 1. I4 no cleanup ........ 2. I5 always the cpu backend ........ 2. I6 identical counts a difference of 1 as identical ........ 1. I7 lowest is highest ........ 2. I8 PNG order reversed ........ FIRST RUN 0 red
// (the row looked at index 1 of a reversed three, which is still image 1); it now looks at indexes 0 and 2: 1. I9 decoder presence unchecked ........ 1. I10 Intel GPU PNGs replaced by the CPU ones ........ 2.
// 2026-12-26, under the Windows spelling (the pretend folder's keys, see U below; 0 red before the breaks): a done file for every row -> the crashing-decoder row red; never resumed -> the resumed row red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import * as W from "./tsncIntelCompare.mjs";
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


const pairsOf = (f) => Object.fromEntries(W.PAIRS.map(([a, b]) => [a + "|" + b, [0, 1, 2].map((k) => f(a, b, k))]));
const good = (f = () => ({ psnr: 55.5, maxDiff: 3 })) => ({ ok: true, skipped: false, reason: null, pageErrors: [], adapter: { vendor: "nvidia", architecture: "pascal" }, software: false, result: { activation: 0, errs: [], pairs: pairsOf(f) } });
const runsOk = { cpu: { code: 0, seconds: 5 }, gpu: { code: 0, seconds: 4 } };
const base = { preset: "low", set: "x" };

console.log("1. rowOf: every pair per image, and each way a row fails");
{
    const r = W.rowOf(base, good(), runsOk);
    ok("a clean answer is ok and holds all six pairs, three images each, rounded to two decimals", r.ok && Object.keys(r.pairs).length === 6 && W.PAIRS.every(([a, b]) => ["diff", "norm", "arm"].every((c) => r.pairs[a + "|" + b][c].psnr === 55.5 && r.pairs[a + "|" + b][c].maxDiff === 3)), J(r.problems));
    ok("psnr is rounded to two decimals", W.rowOf(base, good(() => ({ psnr: 55.5678, maxDiff: 1 })), runsOk).pairs["ourGpu|intelGpu"].diff.psnr === 55.57);
    const cpuBad = W.rowOf(base, good(), { cpu: { code: 1 }, gpu: { code: 0 } });
    ok("Intel's CPU decoder exiting 1 fails the row and names the CPU decoder, not the GPU one", !cpuBad.ok && /Intel's cpu decoder did not finish \(exit 1\)/.test(cpuBad.problems[0]) && cpuBad.problems.length === 1, J(cpuBad.problems));
    ok("both decoders failing names both", W.rowOf(base, good(), { cpu: { code: 1 }, gpu: { code: 3221226505 } }).problems.length === 2);
    ok("no run record at all is a failure, not a crash", !W.rowOf(base, good(), null).ok);
    const g = good(); delete g.result.pairs["intelGpu|intelCpu"];
    ok("a pair missing from the page's answer is named", !W.rowOf(base, g, runsOk).ok && /no result for intelGpu against intelCpu/.test(W.rowOf(base, g, runsOk).problems[0]));
    const e = good(); e.result.errs = ["bad"];
    ok("a GPU error fails the row", !W.rowOf(base, e, runsOk).ok);
    ok("an in-page error is the problem text; skipped and no answer are named", W.rowOf(base, { ok: true, result: { error: "an image is 4x4, not 2048" } }, runsOk).problems[0] === "an image is 4x4, not 2048" && /browser skipped: no/.test(W.rowOf(base, { ok: false, skipped: true, reason: "no" }, runsOk).problems[0]) && !W.rowOf(base, null, runsOk).ok);
}

console.log("2. summarise: per preset and pair, the lowest PSNR, the largest difference, how many images are identical");
{
    const mk = (preset, psnr, md) => W.rowOf({ preset, set: preset + psnr }, good((a, b, k) => ({ psnr: psnr + k, maxDiff: md + k })), runsOk);
    const rows = [mk("low", 50, 4), mk("low", 60, 0), mk("high", 70, 2)], bad = W.rowOf({ preset: "low", set: "bad" }, null, runsOk);
    let s; try { s = W.summarise([...rows, bad]); } catch (e) { s = { threw: String(e.message), byPreset: { low: { pairs: {} }, high: { pairs: {} } } }; }
    const p = s.byPreset.low.pairs["ourGpu|intelGpu"];
    ok("low: lowest PSNR 50 (of 50..52 and 60..62), largest difference 6 (4+2 in the first row; the second has 0..2), the failed row left out, 6 images", p && p.lowestPsnr === 50 && p.largestDiff === 6 && p.images === 6 && s.ok === 3, J(p));
    ok("identical images are counted by a largest difference of exactly 0 (one of the six: the second row's first image)", p && p.identicalImages === 1, J(p));
    ok("high has its own numbers", s.byPreset.high.pairs["ourCpu|intelCpu"].lowestPsnr === 70 && s.byPreset.high.pairs["ourCpu|intelCpu"].largestDiff === 4);
    ok("an empty list summarises without throwing", W.summarise([]).ok === 0);
}

console.log("3. runStudy with a fake folder, a fake Intel decoder and a fake browser");
{
    const bundles = { "/c/low/low__a.tsnc": Buffer.from("aaaa"), "/c/low/low__b.tsnc": Buffer.from("bb") };
    const mk = (decoderExit = () => 0, answer = () => good(), exeThere = true) => {
        const store = {}, calls = [], runs = [], removed = [];
        const io = { list: (d) => (d === "/c/low" ? ["low__a.tsnc", "low__b.tsnc"] : null), read: (p) => (U(p) in bundles ? bundles[U(p)] : Buffer.from("png:" + U(p))), exists: (p) => U(p) in store || U(p) in bundles || p === path.join("/bin", "tsnc-decoder" + (process.platform === "win32" ? ".exe" : "")) && exeThere || store[U(p)] === 1,
            readJson: (p) => JSON.parse(store[U(p)]), write: (p, t) => { store[U(p)] = t; }, mkdir: () => {}, rmdir: (p) => removed.push(p),
            run: (cmd, args) => { runs.push(args); const code = decoderExit(args); if (code === 0) for (let k = 0; k < 3; k++) store[U(path.join(args[2], `tsnc_output_${k}_mip_0.png`))] = 1; return { code, stdout: "", stderr: "boom", ms: 1500, timedOut: false }; },
            browse: async (o) => { calls.push(o); return answer(o); } };
        return { io, store, calls, runs, removed };
    };
    const env = { sources: [{ preset: "low", dir: "/c/low" }], bin: "/bin", work: "/w", cache: "/cache", limit: 0 };
    const all = mk(), r1 = await W.runStudy(env, all.io);
    ok("two bundles, each decoded by Intel on the cpu and on the gpu, then compared: both ok", r1.ok && r1.rows.length === 2 && all.runs.length === 4 && all.calls.length === 2, J(r1.problems));
    ok("the decoder is given the bundle, an output folder, png, and the backend (-BE cpu then -BE gpu)", J(all.runs[0].slice(0, 1)) === J(["/c/low/low__a.tsnc"].map((x) => path.join("/c/low", "low__a.tsnc"))) && all.runs[0][all.runs[0].indexOf("-BE") + 1] === "cpu" && all.runs[1][all.runs[1].indexOf("-BE") + 1] === "gpu" && all.runs[0].includes("png"));
    const a0 = all.calls[0].args;
    ok("the browser gets the bundle, three PNGs per Intel backend in image order, the six pairs and N 2048", a0.b64 === Buffer.from("aaaa").toString("base64") && a0.intel.cpu.length === 3 && a0.intel.gpu.length === 3 && Buffer.from(a0.intel.cpu[0], "base64").toString().includes("tsnc_output_0_mip_0.png") && Buffer.from(a0.intel.cpu[2], "base64").toString().includes("tsnc_output_2_mip_0.png") && Buffer.from(a0.intel.gpu[2], "base64").toString().includes("low__a__gpu") && a0.pairs.length === 6 && a0.N === 2048 && all.calls[0].script === W.PAGE_SCRIPT);
    ok("the decoded PNGs of each bundle are deleted afterwards (two folders per bundle)", all.removed.length === 4);
    ok("done files for both, then a second attempt resumes both and runs nothing", J(Object.keys(all.store).filter((k) => k.endsWith(".done.json")).sort()) === J(["/cache/low__a.done.json", "/cache/low__b.done.json"]) && (() => { all.runs.length = 0; return true; })());
    const r2 = await W.runStudy(env, all.io);
    ok("resumed rows, no decoder run, no browser", r2.rows.every((r) => r.resumed) && all.runs.length === 0 && all.calls.length === 2);
    const gpuFail = mk((args) => (args[args.indexOf("-BE") + 1] === "gpu" && args[0].endsWith("low__b.tsnc") ? 3221226505 : 0)), r3 = await W.runStudy(env, gpuFail.io);
    ok("Intel's GPU decoder crashing on b: no browser for b, no done file for b, the problem and the decoder's tail are recorded, the folders are still cleaned up", !r3.ok && gpuFail.calls.length === 1 && !("/cache/low__b.done.json" in gpuFail.store) && r3.problems.some((p) => /^low__b: Intel's gpu decoder did not finish/.test(p)) && Object.keys(r3.decoderTails).some((k) => /low__b__gpu/.test(k)) && gpuFail.removed.length === 4);
    const noExe = mk(() => 0, () => good(), false), r4 = await W.runStudy(env, noExe.io);
    ok("no Intel decoder on the machine: named, nothing run", !r4.ok && r4.problems.some((p) => /no Intel decoder at/.test(p)) && noExe.runs.length === 0 && noExe.calls.length === 0);
    const lim = mk(), r5 = await W.runStudy({ ...env, limit: 1 }, lim.io);
    ok("limit 1 runs one bundle", r5.rows.length === 1 && lim.runs.length === 2);
    const none = mk(); none.io.list = () => null; const r6 = await W.runStudy(env, none.io);
    ok("no cache folder: not ok, named", !r6.ok && r6.problems.some((p) => /no folder/.test(p)));
}

console.log("4. the page script, in a browser, on a synthetic bundle with known pair answers");
{
    let seed = 99; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const sizes = (w, h, nm) => { const o = []; for (let m = 0; m < nm; m++) o.push(Math.max(1, (Math.max(1, w >> m) + 3) >> 2) * Math.max(1, (Math.max(1, h >> m) + 3) >> 2) * 8); return o; };
    const lat = (w, h, nm) => ({ width: w, height: h, mips: sizes(w, h, nm).map((n) => { const a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = Math.floor(rnd() * 256); return a; }) });
    const mat = (r, c, s) => Array.from({ length: r }, () => Array.from({ length: c }, () => (rnd() - 0.5) * s));
    const L = [{ width: 16, height: 12, weightsColMajor: colMajor(mat(16, 12, 0.6)), bias: Array.from({ length: 16 }, () => rnd() * 0.3) }, { width: 16, height: 16, weightsColMajor: colMajor(mat(16, 16, 0.5)), bias: Array.from({ length: 16 }, () => rnd() * 0.3) },
        { width: 9, height: 16, weightsColMajor: colMajor(mat(9, 16, 0.5)), bias: Array.from({ length: 9 }, () => 0.5) }];
    const file = build({ layers: L, activation: 0, latents: [lat(32, 32, 4), lat(32, 32, 4), lat(16, 16, 3), lat(16, 16, 3)] });
    const n = 32, cpu = T.decodeCpu(T.parseTsnc(file), n);
    const same = cpu.map((x) => png(x, n).toString("base64")), lowered = cpu.map((x, k) => { const c = Uint8Array.from(x); if (k === 0) for (let i = 0; i < c.length; i += 4) c[i] = Math.max(0, c[i] - 5); return png(c, n).toString("base64"); });
    const why = webgpuSkipReason();
    if (why) skip("the page script on a synthetic bundle", why);
    else {
        const br = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 300000, script: W.PAGE_SCRIPT, args: { b64: Buffer.from(file).toString("base64"), intel: { cpu: same, gpu: lowered }, pairs: W.PAIRS, N: n } });
        const r = br.result, P = (a, b) => r && r.pairs && r.pairs[a + "|" + b];
        ok("the page ran and returned no error", br.ok && r && !r.error, r && r.error ? r.error : br.reason || "");
        ok("our CPU decode against the 'Intel CPU' PNGs (its own output) is identical on all three images: 99 dB, difference 0", P("ourCpu", "intelCpu") && P("ourCpu", "intelCpu").every((x) => x.psnr === 99 && x.maxDiff === 0), J(P("ourCpu", "intelCpu")));
        ok("against the 'Intel GPU' PNGs (red of the first image lowered by 5): the first image differs by exactly 5, the other two are identical", P("ourCpu", "intelGpu") && P("ourCpu", "intelGpu")[0].maxDiff === 5 && P("ourCpu", "intelGpu")[0].psnr < 99 && P("ourCpu", "intelGpu")[1].maxDiff === 0 && P("ourCpu", "intelGpu")[2].maxDiff === 0, J(P("ourCpu", "intelGpu")));
        ok("the Intel pair itself shows the same difference of 5 on the first image (intelGpu against intelCpu)", P("intelGpu", "intelCpu") && P("intelGpu", "intelCpu")[0].maxDiff === 5 && P("intelGpu", "intelCpu")[1].maxDiff === 0);
        ok("our WGSL is computed against our CPU and the Intel PNGs, all six pairs present", r && W.PAIRS.every(([a, b]) => P(a, b) && P(a, b).length === 3 && P(a, b).every((x) => x.psnr > 20)), r && r.pairs ? Object.keys(r.pairs).join(",") : "");
        const wrong = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, script: W.PAGE_SCRIPT, args: { b64: Buffer.from(file).toString("base64"), intel: { cpu: same, gpu: lowered }, pairs: W.PAIRS, N: 16 } });
        ok("an image of the wrong size comes back as an error naming both sizes", wrong.result && /an image is 32x32, not 16/.test(wrong.result.error || ""), J(wrong.result).slice(0, 120));
    }
}

console.log("5. the command and the registry");
{
    const cmd = fs.readFileSync(path.join(ENG, "tools/ship/tsncIntelCompareStudy.mjs"), "utf8");
    ok("the command has no exports, uses the hardware flags, and cleans its scratch folder", !/^export /m.test(cmd) && /HARDWARE_ARGS/.test(cmd) && /rmSync\(work/.test(cmd));
    const e = SJ.studyOf("tsnc-intel-compare");
    ok("the registry holds tsnc-intel-compare: a fly entry, one part, this command, produces render/tsnc-intel-compare.json", e && e.mode === "fly" && e.parts === 1 && e.argv(1, 1, "d", "C")[0] === "tools/ship/tsncIntelCompareStudy.mjs" && e.argv(1, 1, "d", "C").includes("C") && J(e.produces) === J(["render/tsnc-intel-compare.json"]) && SJ.flyProblems(e).length === 0, e ? J(SJ.flyProblems(e)) : "no entry");
    const held = ["N", "DECODERS", "IMAGES", "PAIRS", "SOURCES", "PAGE_SCRIPT", "rowOf", "summarise", "runStudy"];
    ok("this gate names every export of the library, and the library has no export it does not name", held.every((x) => x in W) && Object.keys(W).every((x) => held.includes(x)), Object.keys(W).join(","));
    ok("six pairs, among them the four the question names (our WGSL/Intel GPU, our CPU/Intel CPU, our pair, Intel's pair)", W.PAIRS.length === 6 && J(W.PAIRS.slice(0, 4)) === J([["ourGpu", "intelGpu"], ["ourCpu", "intelCpu"], ["ourGpu", "ourCpu"], ["intelGpu", "intelCpu"]]));
}

console.log(fails ? `\n${fails} FAILED` : "\nall checks pass");
process.exitCode = fails ? 1 : 0;
