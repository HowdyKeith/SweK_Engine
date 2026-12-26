#!/usr/bin/env node
// WebGLEngine/tools/ship/tsncWebgpuDecode-selfcheck.mjs -- GATES tools/ship/tsncWebgpuDecode.mjs (the study `tsnc-webgpu-decode`: our WGSL decoder on bundles made by Intel's real encoder, on the machine's GPU).
// Run: node tools/ship/tsncWebgpuDecode-selfcheck.mjs   (exit 0 all-pass, 1 on any fail; the browser section SKIPs, and says so, when no browser can be launched)
// What the gate holds: which files are bundles, what makes a row ok (each way to fail is named), the summary arithmetic, resume and the done-file rule, and -- in a browser, SwiftShader here -- the real page script on a
// synthetic bundle with SiLU. What it cannot hold: anything about a real GPU or about Intel's encoder's files; those are the rig's run (brain/TSNC_RIG_RUNSHEET.md).
// SABOTAGES (each run on a backup copy, watched go red by name, restored): S1 median = first run ........ 1 red. S2 parity never checked ........ 1. S3 GPU errors ignored ........ 1. S4 done file written even for a
// failed bundle ........ 1. S5 tolerance strict (< not <=) ........ 10 (it also turns the synthetic rows red). S6 summary counts failed rows ........ FIRST RUN: 0 red, because the failed row has no parity and summarise THREW, which
// crashed the gate rather than failing a row; the call is now wrapped, and the mutant goes 3 red. S7 no resume ........ 1. S8 software note dropped ........ 1. S9 limit ignored ........ 1. S10 bundleFiles ignores the preset ........ 1.
// S11 timings unchecked ........ 2. S12 wrong parity size handed to the page ........ 1. (Also found while writing: the export-naming row counted `export const a, b` lines as one; it now compares names.)
// 2026-12-26, under the Windows spelling (the pretend folder's keys, see U below; 0 red before the breaks): a done file for every row -> the failing-bundle row red; never resumed -> the second-attempt row red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./tsncWebgpuDecode.mjs";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import * as SJ from "./studyJobs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
const ok = (name, cond, detail = "") => { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; };
const skip = (name, why) => console.log(`  SKIP  ${name}   ${why}`);
const J = JSON.stringify;
const U = (p) => String(p).replace(/\\/g, "/");   // 2026-12-26: the pretend folder below is keyed with forward slashes; the tool joins with the machine's own (red on Windows until then: tools/ship/winPathLint.mjs --probe --native)

// ---- a tiny .tsnc writer (this file only) ----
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
const good = (over = {}) => ({ ok: true, skipped: false, reason: null, pageErrors: [], adapter: { vendor: "nvidia", architecture: "pascal" }, software: false, result: { images: 3, activation: 0, fileBytes: 10, latents: [[8, 8, 1]], parseMs: 1, uploadMs: 2,
    parity: { N: 512, maxDiff: [0, 1, 0], over1: [0, 0, 0], over2: [0, 0, 0], over4: [0, 0, 0] }, probe: [0, 1, 2, 3].map((i) => ({ latent: i, size: 256, maxDiff: 0, texelsDiffering: 0, texelsOver1: 0, texels: 65536 })), timing: [{ N: 512, firstMs: 9, runs: [3, 1, 2] }, { N: 1024, firstMs: 9, runs: [6, 4, 5] }, { N: 2048, firstMs: 30, runs: [9, 7, 8] }], errs: [] }, ...over });
const withRes = (o) => { const g = good(); g.result = { ...g.result, ...o }; return g; };
const base = { preset: "low", set: "x" };

console.log("1. bundleFiles: only <preset>__<set>.tsnc, sorted");
{
    const f = W.bundleFiles(["low__b.tsnc", "low__a.tsnc", "high__a.tsnc", "low__a.done.json", "low__c.tsnc.part", "low__d"], "low", "D");
    ok("two low bundles, sorted, set names without the prefix and suffix", J(f.map((x) => x.set)) === J(["a", "b"]) && f[0].file === path.join("D", "low__a.tsnc"));
    ok("a name with a double underscore in the set (photo__wood) keeps it", W.bundleFiles(["low__photo__wood.tsnc"], "low", "D")[0].set === "photo__wood");
}

console.log("2. rowOf: what makes a row ok, and each way it is not");
{
    const r = W.rowOf(base, good());
    ok("a clean answer is ok, with the median of the five runs (not the first, not the mean)", r.ok && r.timing[0].medianMs === 2 && r.timing[0].minMs === 1 && r.timing[0].maxMs === 3 && r.timing[0].firstMs === 9 && r.problems.length === 0, J(r.timing[0]));
    ok("parity at exactly the tolerance: ok and parityHeld", W.rowOf(base, withRes({ parity: { N: 512, maxDiff: [W.TOL, 0, 0], over1: [0, 0, 0] } })).parityHeld === true);
    const p = W.rowOf(base, withRes({ parity: { N: 512, maxDiff: [0, W.TOL + 1, 0], over1: [0, 40, 0], over2: [0, 3, 0], over4: [0, 0, 0] } }));
    ok("parity one over the tolerance is a FINDING, not a failure: the row stays ok, parityHeld is false, and the finding names the counts", p.ok && p.parityHeld === false && /up to 2/.test(p.findings[0]) && /0\/40\/0/.test(p.findings[0]) && /over 2: 0\/3\/0/.test(p.findings[0]), J(p.findings));
    const q = W.rowOf(base, withRes({ probe: [{ latent: 0, size: 256, maxDiff: 3, texelsDiffering: 9000, texelsOver1: 700, texels: 65536 }] }));
    ok("a hardware BC1 read that differs by more than 1 is a finding naming the texel counts", q.ok && q.findings.some((f) => /BC1 read differs from bc1Texel by more than 1 on 700 texels/.test(f)), J(q.findings));
    ok("a clean row has no findings and parityHeld", W.rowOf(base, good()).findings.length === 0 && W.rowOf(base, good()).parityHeld === true);
    ok("a GPU validation error fails the row even with parity", !W.rowOf(base, withRes({ errs: ["bad bind group"] })).ok);
    ok("a zero timing fails", !W.rowOf(base, withRes({ timing: [{ N: 512, firstMs: 1, runs: [0, 1, 2] }] })).ok);
    ok("a NaN timing fails", !W.rowOf(base, withRes({ timing: [{ N: 512, firstMs: 1, runs: [NaN, 1, 2] }] })).ok);
    ok("an in-page error is the problem text", W.rowOf(base, withRes({ error: "tsnc: bad magic" })).problems[0] === "tsnc: bad magic");
    ok("a skipped browser is named as skipped and not ok", /browser skipped: no playwright/.test(W.rowOf(base, { ok: false, skipped: true, reason: "no playwright" }).problems[0]));
    ok("no answer at all is a problem, not a crash", !W.rowOf(base, null).ok && !W.rowOf(base, { ok: true, result: null }).ok);
}

console.log("3. summarise: counts, worst parity, the median over bundles, per preset");
{
    const rows = [["low", 1, 0], ["low", 3, 1], ["low", 5, 0], ["high", 10, 1]].map(([preset, m, d]) => W.rowOf({ preset, set: "s" + m }, withRes({ activation: preset === "low" ? 0 : 1, parity: { N: 512, maxDiff: [d, 0, 0], over1: [0, 0, 0] }, timing: W.SIZES.map((N) => ({ N, firstMs: 99, runs: [m, m, m] })) })));
    const bad = W.rowOf({ preset: "low", set: "bad" }, null);
    let s; try { s = W.summarise([...rows, bad]); } catch (e) { s = { bundles: -1, ok: -1, worstParityDiff: null, byPreset: { low: { medianPassMs: {}, activations: [], bundles: -1, ok: -1 }, high: { medianPassMs: {} } }, threw: String(e.message) }; }   // a throw is a red row, not a crashed gate
    ok("5 bundles, 4 ok, worst parity 1, parity held on 3 of the 4 (one row has a diff of 1 and holds; the row with 1 is within tolerance)", s.bundles === 5 && s.ok === 4 && s.worstParityDiff === 1 && s.parityHeld === 4 && s.worstProbeDiff === 0, J(s).slice(0, 120));
    ok("low: median of 1, 3, 5 is 3 at every size; the failed row is not in it; activation list", s.byPreset.low.bundles === 4 && s.byPreset.low.ok === 3 && s.byPreset.low.medianPassMs[2048] === 3 && J(s.byPreset.low.activations) === "[0]");
    ok("high: its own median (10) and activation [1]", s.byPreset.high.medianPassMs[512] === 10 && J(s.byPreset.high.activations) === "[1]");
    ok("an empty list summarises without throwing", W.summarise([]).worstParityDiff === null);
}

console.log("4. runStudy with a fake folder and a fake browser");
{
    const files = { "/c/low/low__a.tsnc": Buffer.from("aaaa"), "/c/low/low__b.tsnc": Buffer.from("bbbbbb"), "/c/high/high__a.tsnc": Buffer.from("cc") };
    const mk = (script, extra = {}) => {
        const store = {}, calls = [];
        const io = { list: (d) => (d === "/c/low" ? ["low__a.tsnc", "low__b.tsnc"] : d === "/c/high" ? ["high__a.tsnc"] : null), read: (p) => files[U(p)], exists: (p) => U(p) in store, readJson: (p) => JSON.parse(store[U(p)]), write: (p, t) => { store[U(p)] = t; }, mkdir: () => {},
            browse: async (o) => { calls.push(o); return script(Buffer.from(o.args.b64, "base64").toString(), o); }, ...extra };
        return { io, store, calls };
    };
    const env = { sources: [{ preset: "low", dir: "/c/low" }, { preset: "high", dir: "/c/high" }], cache: "/cache", limit: 0 };
    const all = mk(() => good()), r1 = await W.runStudy(env, all.io);
    ok("three bundles run, all ok, study ok, adapter recorded, hardware", r1.ok && r1.rows.length === 3 && all.calls.length === 3 && r1.adapter.vendor === "nvidia" && r1.software === false && r1.notes.length === 0);
    ok("the browser is handed the bundle bytes, the parity size, the three sizes and 5 repetitions", all.calls[0].args.b64 === Buffer.from("aaaa").toString("base64") && all.calls[0].args.parityN === 512 && J(all.calls[0].args.sizes) === "[512,1024,2048]" && all.calls[0].args.reps === 5 && all.calls[0].script === W.PAGE_SCRIPT);
    ok("a done file per ok bundle, named <preset>__<set>.done.json under the cache", J(Object.keys(all.store).sort()) === J(["/cache/high__a.done.json", "/cache/low__a.done.json", "/cache/low__b.done.json"]));
    all.calls.length = 0; const r2 = await W.runStudy(env, all.io);
    ok("a second attempt resumes all three and launches no browser", r2.rows.every((r) => r.resumed) && all.calls.length === 0 && r2.ok);
    const half = mk((b) => (b === "bbbbbb" ? { ok: true, result: { error: "boom" }, adapter: null, software: null } : good())), r3 = await W.runStudy(env, half.io);
    ok("one failing bundle: the study is not ok, the problem names it, and NO done file is written for it", !r3.ok && r3.problems.some((p) => /^low__b: boom/.test(p)) && !("/cache/low__b.done.json" in half.store) && "/cache/low__a.done.json" in half.store, J(r3.problems));
    const lim = mk(() => good()), r4 = await W.runStudy({ ...env, limit: 2 }, lim.io);
    ok("limit 2 runs two bundles", r4.rows.length === 2 && lim.calls.length === 2);
    const none = mk(() => good(), { list: () => null }), r5 = await W.runStudy(env, none.io);
    ok("no cache folders: not ok, each folder named, nothing launched", !r5.ok && r5.problems.filter((p) => /no folder/.test(p)).length === 2 && none.calls.length === 0 && r5.rows.length === 0);
    const empty = mk(() => good(), { list: () => ["readme.txt"] }), r6 = await W.runStudy(env, empty.io);
    ok("folders without bundles: not ok", !r6.ok && r6.problems.some((p) => /no low__\*\.tsnc/.test(p)));
    const sw = mk(() => good({ software: true, adapter: { vendor: "google", architecture: "swiftshader" } })), r7 = await W.runStudy(env, sw.io);
    ok("a software adapter still passes but says the times are not GPU times", r7.ok && r7.software === true && r7.notes.some((n) => /SOFTWARE/.test(n)));
    const unk = mk(() => good({ software: null, adapter: null })), r8 = await W.runStudy(env, unk.io);
    ok("an adapter that cannot be described is noted as unknown", r8.software === null && r8.notes.some((n) => /unknown/.test(n)));
}

console.log("5. the page script itself, in a browser, on a synthetic SiLU bundle (SwiftShader or a GPU)");
{
    let seed = 777; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const lat = (w, h, nm) => ({ width: w, height: h, mips: T_bc1(w, h, nm).map((m) => { const a = new Uint8Array(m); for (let i = 0; i < a.length; i++) a[i] = Math.floor(rnd() * 256); return a; }) });
    function T_bc1(w, h, nm) { const o = []; for (let m = 0; m < nm; m++) o.push(Math.max(1, (Math.max(1, w >> m) + 3) >> 2) * Math.max(1, (Math.max(1, h >> m) + 3) >> 2) * 8); return o; }
    const mat = (r, c, s) => Array.from({ length: r }, () => Array.from({ length: c }, () => (rnd() - 0.5) * s));
    const L = [{ width: 16, height: 12, weightsColMajor: colMajor(mat(16, 12, 0.6)), bias: Array.from({ length: 16 }, () => rnd() * 0.3) }, { width: 16, height: 16, weightsColMajor: colMajor(mat(16, 16, 0.5)), bias: Array.from({ length: 16 }, () => rnd() * 0.3) },
        { width: 9, height: 16, weightsColMajor: colMajor(mat(9, 16, 0.5)), bias: Array.from({ length: 9 }, () => 0.5) }];
    const file = build({ layers: L, activation: 1, latents: [lat(32, 32, 4), lat(32, 32, 4), lat(16, 16, 3), lat(16, 16, 3)] });
    const why = webgpuSkipReason();
    if (why) skip("the page script on a synthetic bundle", why);
    else {
        const br = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 180000, script: W.PAGE_SCRIPT, args: { b64: Buffer.from(file).toString("base64"), parityN: 16, sizes: [16, 32], reps: 2 } });
        const row = W.rowOf({ preset: "low", set: "synth" }, br);
        ok("the page ran and returned no error", br.ok && br.result && !br.result.error, br.result && br.result.error ? br.result.error : (br.reason || ""));
        ok("it read SiLU (activation 1), three images, four latents", br.result && br.result.activation === 1 && br.result.images === 3 && br.result.latents.length === 4);
        ok("the probe read four latents, 256 or fewer texels square, all counted", br.result && br.result.probe.length === 4 && br.result.probe.every((x) => x.texels === x.size * x.size && x.size > 0 && x.size <= 256));
        ok("parity within the tolerance on all three images (SwiftShader; a real GPU may legitimately differ, see the run sheet)", br.result && Math.max(...br.result.parity.maxDiff) <= W.TOL, br.result ? J(br.result.parity) : "");
        ok("two sizes timed, two timed runs each, a first run apart, all positive, no GPU errors", br.result && br.result.timing.length === 2 && br.result.timing.every((t) => t.runs.length === 2 && t.runs.every((x) => x > 0) && t.firstMs > 0) && br.result.errs.length === 0);
        ok("rowOf accepts it", row.ok, J(row.problems));
        const bad = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, script: W.PAGE_SCRIPT, args: { b64: Buffer.from("not a bundle at all, not at all").toString("base64"), parityN: 16, sizes: [16], reps: 1 } });
        ok("a file that is not a bundle comes back as an error, not a crash", bad.ok && bad.result && /tsnc: (file too short|bad magic)/.test(bad.result.error || ""), J(bad.result).slice(0, 160));
    }
}

console.log("6. the command and the registry");
{
    const cmd = fs.readFileSync(path.join(ENG, "tools/ship/tsncWebgpuStudy.mjs"), "utf8");
    ok("the command has no exports (so it is not an orphan library)", !/^export /m.test(cmd));
    ok("the command uses hardware launch flags, not the SwiftShader default", /HARDWARE_ARGS/.test(cmd) && !/\bLAUNCH_ARGS\b(?!.*HARDWARE)/.test(cmd.replace(/HARDWARE_ARGS/g, "")));
    const e = SJ.studyOf("tsnc-webgpu-decode");
    ok("the registry holds tsnc-webgpu-decode: a fly entry, one part, this command, produces render/tsnc-webgpu-decode.json", e && e.mode === "fly" && e.parts === 1 && e.argv(1, 1, "d", "C")[0] === "tools/ship/tsncWebgpuStudy.mjs" && e.argv(1, 1, "d", "C").includes("C") && J(e.produces) === J(["render/tsnc-webgpu-decode.json"]) && SJ.flyProblems(e).length === 0, e ? J(SJ.flyProblems(e)) : "no entry");
    const held = ["TOL", "PARITY_N", "SIZES", "REPS", "BROWSER_TIMEOUT_MS", "SOURCES", "bundleFiles", "PAGE_SCRIPT", "rowOf", "summarise", "runStudy"];
    ok("this gate names every export of the library, and the library has no export it does not name", held.every((n) => n in W) && Object.keys(W).every((n) => held.includes(n)), Object.keys(W).join(","));
}

console.log(fails ? `\n${fails} FAILED` : "\nall checks pass");
process.exitCode = fails ? 1 : 0;
