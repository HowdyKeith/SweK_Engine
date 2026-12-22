#!/usr/bin/env node
// WebGLEngine/tools/ship/tsncPackedDecode-selfcheck.mjs -- GATES tools/ship/tsncPackedDecode.mjs (the study `tsnc-packed-decode`: the two forms of the network in render/tsncGpu.js, their images, their pass time and their compile time).
// Run: node tools/ship/tsncPackedDecode-selfcheck.mjs   (exit 0 all-pass, 1 on any fail; the browser section SKIPs, and says so, when no browser can be launched)
// What the gate holds: how a pass becomes a figure, when two images are the same, what is a finding and what is a failure, what a load costs, the registered rule, resume, and -- in a browser, a software one here -- the real page
// script on synthetic bundles in all three activations. What it cannot hold: any speed; that is the rig's run (brain/TSNC_RIG_RUNSHEET.md). That both forms decode RIGHTLY is render/tsncDecode-selfcheck.mjs section 8.
// SABOTAGES (each run on an overlay copy, never on the tree; two copies with nothing changed were green; watched go red by name): S1 first round kept ........ 1 red. S2 not divided by the draws ........ 10. S3 ns over one row ........ 1.
// S4 the count of values off by more than one ignored ........ 1. S5 the largest difference ignored ........ 2. S6 different images fail the job ........ 1. S7 blank images accepted ........ 2. S8 NaN from decodeCpu accepted ........ 1. S9 cheap
// repeats not noticed ........ 1. S10 GPU errors ignored ........ 1. S11 zero times accepted ........ 1. S12 first wall run kept ........ 1. S13 a load without its compile ........ 1. S14 rule needs one preset ........ 1. S15 rule forgets the
// images ........ 1. S16 rule with a bundle missing ........ 1. S17 rule at the smallest size ........ 3. S18 half means as fast ........ 1. S19 RESULT 9 not compared ........ 1. S20 done file for a failed bundle ........ 1. S21 a trial kept as the
// run ........ 1. S22 no resume ........ 2. S23 trial not said ........ 1. S24 activation names swapped ........ 1. On the page: P1 loops compared with loops ........ 1. P2 packed never asked for ........ 2. P3 swapped not swapped ........ 3.
// P4 packed timed as loops ........ 3. P5 the same constant every time ........ 7. P6 repeats not drawn ........ 1. P7 only alpha compared ........ 1. On render/tsncGpu.js: G3 matrix transposed ........ 9. G4 packed reads the next texel ........ 9.
// G5 activation on the last layer ........ 6. G6 latents in the wrong order ........ 10. G7 one image written twice ........ 9. G8 draws ignore their count ........ 1. G11 kept pipelines not told apart ........ 3. P8 the warm-up drawn with packed ........ 2. O1 an old study left on the default ........ 1. G10 the caller's text ignored ........ FIRST RUN 0 red: the page asked for a
// cold compile and nothing saw that it got a cached one. The row now reads the text each draw used, not the text that was asked for: 6. (G1 the form asked for ignored, G2 the default, G9 an unknown form accepted, G12 no pipeline kept: 1 each, in
// render/tsncDecode-selfcheck.mjs.) A row that TIMED a doubled pass went red on G1 and G2 for no reason but a busy box; it counts the draws now.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./tsncPackedDecode.mjs";
import { decoderWgsl, NETS } from "../../render/tsncGpu.js";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import * as SJ from "./studyJobs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
const ok = (name, cond, detail = "") => { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; };
const skip = (name, why) => console.log(`  SKIP  ${name}   ${why}`);
const section = async (name, f) => { console.log(name); try { await f(); } catch (e) { ok(name + " (it threw)", false, String(e.stack || e).slice(0, 300)); } };
const J = JSON.stringify;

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

/** Runs IN THE PAGE, between it and render/tsncGpu.js: hands `packed` its latents in the wrong order, and writes down every decoder asked for, the shader every decode really drew with, and how many times. */
function spy(G0) {
    const saw = { log: [], draws: [], cold: [] }, textOf = new Map(), D = GPUDevice.prototype, E = GPURenderPassEncoder.prototype, { createShaderModule, createRenderPipelineAsync } = D, { setPipeline, draw } = E; let now = "";
    D.createShaderModule = function (x) { const m = createShaderModule.call(this, x); textOf.set(m, x.code); return m; };
    D.createRenderPipelineAsync = async function (x) { const p = await createRenderPipelineAsync.call(this, x); textOf.set(p, textOf.get(x.fragment.module)); return p; };
    E.setPipeline = function (p) { now = textOf.get(p) || ""; return setPipeline.call(this, p); };
    E.draw = function (n, k = 1) {
        if (/struct Out/.test(now)) {   // a decode, and not the filling of a mip
            const cold = /if \(X == 1000000u\) \{ r\.o0\.x = 0\.\d{7}; \}/.test(now); if (cold) saw.cold.push(now);
            saw.draws.push((now.includes("PackedNet") ? (/return max\(/.test(now) ? "packedReLU" : "packedSiLU") : "loops") + (cold ? "Cold" : "") + k);
        }
        return draw.call(this, n, k);
    };
    const turned = (l) => l.map((_, i) => l[i ^ 1]);
    return { saw, G: { ...G0, makeDecoder(d, b, up, w, h, o) { saw.log.push([b.activation, o.net, w, !!o.code].join(" ")); return G0.makeDecoder(d, b, up, w, h, o); },
        decodeGpu: (d, b, up, w, h, o) => (o.net === "packed" ? G0.decodeGpu(d, { ...b, latents: turned(b.latents) }, { ...up, tex: turned(up.tex) }, w, h, o) : G0.decodeGpu(d, b, up, w, h, o)) } };
}

const MS = { loops: 50, packed: 20, swapped: 30 }, TIMES = { loops: 1, packed: 10, swapped: 10 };   // a whole pass, and the draws in it: 50, 2 and 3 ms a decode
const size = (over = {}) => ({ times: TIMES, ms: Object.fromEntries(W.PASSES.map((p) => [p, [999, 1, 1.1, 0.9, 1.2, 0.8, 1].map((k) => (k === 999 ? 999 : k * MS[p]))])), twice: Object.fromEntries(W.PASSES.map((p) => [p, 2 * MS[p]])), ...over });
const clean = () => [0, 1, 2].map(() => ({ maxDiff: 1, differ: 20, over1: 0 })), SIZES = [512, 1024, 2048];
const page = (over = {}) => ({ activation: 0, layers: [[12, 16], [16, 16], [16, 9]], latents: [2048, 2048, 1024, 1024], images: 3, same: Object.fromEntries(SIZES.map((N) => [N, clean()])), cpu: { loops: [{ maxDiff: 9 }, { maxDiff: 4 }, { maxDiff: 5 }], packed: [{ maxDiff: 9 }, { maxDiff: 4 }, { maxDiff: 5 }] },
    compile: { loops: [90, 30, 40].map((ms) => ({ ms, firstPassMs: 60 })), packed: [200, 100, 110].map((ms) => ({ ms, firstPassMs: 5 })) }, wall: { loops: [999, 54, 55, 56, 55, 55], packed: [999, 3, 4, 3, 3, 3] }, sizes: Object.fromEntries(SIZES.map((N) => [N, size()])), errs: [], ...over });
const good = (over) => ({ ok: true, reason: null, pageErrors: [], adapter: { vendor: "nvidia", architecture: "pascal" }, software: false, result: page(over) });
const base = { preset: "low", set: "x" };

await section("1. sizeOf: from raw passes to one decode's time", async () => {
    const v = W.sizeOf(1000, size());
    ok("the first round is dropped and the rest divided by the draws in a pass: loops 50 ms, packed 20 over 10 draws is 2, swapped 3", v.loops.ms === 50 && v.packed.ms === 2 && v.swapped.ms === 3 && v.packed.minMs === 1.6 && v.packed.maxMs === 2.4, J(v.packed));
    ok("nanoseconds per pixel of the image", v.loops.nsPerPixel === 50 && v.packed.nsPerPixel === 2);
    ok("doubling is the doubled pass over the median pass", v.packed.doubling === 2 && W.sizeOf(8, size({ twice: { ...size().twice, packed: 26 } })).packed.doubling === 1.3);
});

await section("2. rowOf: what is a failure and what is a finding", async () => {
    const r = W.rowOf(base, good());
    ok("a clean answer: ok, no findings, images held; the median compile of three, the wall time without its first run", r.ok && r.imagesHeld && r.findings.length === 0 && r.compile.loops.ms === 40 && r.compile.packed.ms === 110 && r.wallMs.loops === 55 && r.wallMs.packed === 3 && r.compile.packed.firstPassMs === 5, J(r.problems));
    const at = (over1, maxDiff, N = 512) => W.rowOf(base, good({ same: { ...page().same, [N]: [clean()[0], { maxDiff, differ: 9e5, over1 }, clean()[2]] } }));
    ok("the same image: at most one value in a thousand off by more than one level (786 of 786432 holds, 787 does not) and none by more than three", at(786, 3).imagesHeld && !at(787, 3).imagesHeld && !at(1, 4).imagesHeld && W.SAME_MISS === 0.001 && W.SAME_WORST === 3);
    const bad = at(5000000, 40, 2048);
    ok("another image is a finding that names the image, the size and the count, and the row stays ok", bad.ok && bad.findings.length === 1 && /^image 1 at 2048: `packed` is not `loops`: 5000000 of 12582912 values/.test(bad.findings[0]), bad.findings[0]);
    ok("repeats that come cheap are a finding, for any pass at any size", W.PASSES.every((p) => W.rowOf(base, good({ sizes: { ...page().sizes, 1024: size({ twice: { ...size().twice, [p]: 1.1 * MS[p] } }) } })).findings.some((f) => f.startsWith(`1024: doubling the draws of \`${p}\` cost 1.1 times`))));
    const cpu = (net, d) => W.rowOf(base, good({ cpu: { ...page().cpu, [net]: [{ maxDiff: 1 }, { maxDiff: d }, { maxDiff: 1 }] } }));
    ok("a decoder more than 16 levels from decodeCpu decoded nothing, so the row fails: two blank images would agree with each other", NETS.every((n) => cpu(n, 16).ok && !cpu(n, 17).ok && !cpu(n, NaN).ok) && /`packed` is 17 levels/.test(cpu("packed", 17).problems[0]));
    ok("no usable measurement fails the row: a GPU error, a zero time, a NaN, no compile time, no wall time, an error in the page, a skipped browser, no answer", [good({ errs: ["bad"] }), good({ sizes: { ...page().sizes, 512: size({ ms: { ...size().ms, packed: [9, 0, 1] } }) } }), good({ sizes: { ...page().sizes, 512: size({ ms: { ...size().ms, swapped: [9, NaN, 1] } }) } }),
        good({ compile: { ...page().compile, packed: [] } }), good({ wall: { ...page().wall, loops: [9] } }), { ok: true, result: { error: "tsnc: bad magic" } }, { ok: true, result: null }, { ok: false, skipped: true, reason: "no playwright" }, null].every((b) => { const x = W.rowOf(base, b); return !x.ok && x.problems.length >= 1; }));
    ok("a zero in the dropped first round does not matter", W.rowOf(base, good({ sizes: { ...page().sizes, 512: size({ ms: { ...size().ms, packed: [0, 1, 1, 1] } }) } })).ok);
});

await section("3. summarise: the medians, the cost of a load, the activation, and the registered rule", async () => {
    const scaled = (k) => size({ ms: Object.fromEntries(W.PASSES.map((p) => [p, [1, k * MS[p], k * MS[p]]])), twice: Object.fromEntries(W.PASSES.map((p) => [p, 2 * k * MS[p]])) });
    const row = (preset, set, over) => W.rowOf({ preset, set }, good(over)), hi = { activation: 1, wall: { loops: [1, 163, 163], packed: [1, 9, 9] } };
    const s = W.summarise([row("low", "a", { sizes: { 2048: scaled(1) } }), row("low", "b", { sizes: { 2048: scaled(3) } }), W.rowOf({ preset: "low", set: "c" }, null), row("high", "a", hi)]), lo = s.byPreset.low;
    ok("counts: four bundles, three measured", s.bundles === 4 && s.ok === 3 && lo.bundles === 3 && lo.ok === 2 && lo.imagesHeld === 2 && lo.worstDiff === 1);
    ok("each pass's median over the measured bundles, and how many times faster packed is", lo.sizes[2048].loops.ms === 100 && lo.sizes[2048].packed.ms === 4 && lo.sizes[2048].faster === 25, J(lo.sizes));
    ok("a load is one compile and a pass for every set: 1 set 40 + 100 and 110 + 4 ms, 30 sets 40 + 3000 and 110 + 120", J(lo.loadMs) === J({ 1: { loops: 140, packed: 114 }, 30: { loops: 3040, packed: 230 } }), J(lo.loadMs));
    ok("the activation: low's own is ReLU and high's SiLU, each beside its time with the other's", J(lo.activation) === J({ own: "ReLU", ownMs: 4, other: "SiLU", otherMs: 6 }) && s.byPreset.high.activation.own === "SiLU" && s.byPreset.high.activation.other === "ReLU");
    const wall = (ms, preset = "low") => W.summarise([row(preset, "a", { wall: { loops: [1, ms, ms], packed: [1, 3, 3] } })]).findings.length;
    ok("the loops' wall time is held to RESULT 9's within a tenth, per preset", wall(60) === 0 && wall(50) === 0 && wall(61) === 1 && wall(48) === 1 && wall(163, "high") === 0 && wall(55, "high") === 1 && J(W.RESULT9_WALL) === J({ low: 54.6, high: 162.9 }));
    const set18 = (f = () => ({})) => Array.from({ length: 18 }, (_, i) => row(i < 9 ? "low" : "high", "s" + i, f(i))), rule = (f) => W.summarise(set18(f)).rule, slow = (r) => ({ ...page().sizes, 2048: size({ ms: { ...size().ms, packed: [1, 10 * r, 10 * r] }, twice: { ...size().twice, packed: 20 * r } }) });
    ok("the rule: 18 bundles whose images held, and at most half the time at both presets", rule().adopt && rule().imagesHeld === 18 && rule((i) => ({ sizes: slow(25) })).adopt && !rule((i) => (i >= 9 ? { sizes: slow(25.1) } : {})).adopt && !rule((i) => (i < 9 ? { sizes: slow(25.1) } : {})).adopt);
    ok("  one image that did not hold, one bundle missing, or one bundle that failed stops it", !rule((i) => (i === 4 ? { same: { ...page().same, 512: [{ maxDiff: 9, differ: 9, over1: 9 }] } } : {})).adopt && !W.summarise(set18().slice(1)).rule.adopt && !W.summarise([...set18().slice(1), W.rowOf({ preset: "low", set: "z" }, null)]).rule.adopt);
    ok("  and it is judged at 2048, not at a smaller size", rule(() => ({ sizes: { ...page().sizes, 512: size({ ms: { ...size().ms, packed: [1, 900, 900] }, twice: { ...size().twice, packed: 1800 } }) } })).adopt);
    ok("nothing measured summarises without throwing, and adopts nothing", W.summarise([]).rule.adopt === false && W.summarise([W.rowOf(base, null)]).byPreset.low.ok === 0);
});

await section("4. runStudy with fake folders and a fake browser", async () => {
    const names = { "/c/low": ["low__a.tsnc", "low__b.tsnc", "notes.txt"], "/c/high": ["high__a.tsnc"] };
    const mk = (answer = () => good(), extra = {}) => { const store = {}, calls = [], said = []; return { store, calls, said, io: { list: (d) => names[d] || null, read: (p) => Buffer.from(p), exists: (p) => p in store, readJson: (p) => JSON.parse(store[p]), write: (p, t) => { store[p] = t; }, mkdir: () => {}, say: (x) => said.push(x), browse: async (o) => { calls.push(o); return answer(o); }, ...extra } }; };
    const env = { sources: [{ preset: "low", dir: "/c/low" }, { preset: "high", dir: "/c/high" }], settings: W.SETTINGS, cache: "/cache", limit: 0 };
    const a = mk(), r = await W.runStudy(env, a.io), x = a.calls[0].args;
    ok("every bundle of both folders, one browser each", r.ok && r.rows.length === 3 && a.calls.length === 3 && r.adapter.vendor === "nvidia" && a.calls.every((c) => c.script === W.PAGE_SCRIPT && c.timeoutMs === W.PAGE_TIMEOUT_MS), J(r.problems));
    ok("the page is handed what was registered: 512, 1024 and 2048, decodeCpu at 512, seven rounds, five wall runs after one, three compiles, passes of 50 ms and at most 256 draws, the three passes", J(x.sizes) === J(SIZES) && x.cpuN === 512 && x.rounds === 7 && x.wallRuns === 6 && x.compiles === 3 && x.targetMs === 50 && x.maxTimes === 256 && J(x.passes) === J(["loops", "packed", "swapped"]));
    ok("a line is said as each bundle starts and as it ends", a.said.length === 6 && /^low__a: running \(1 of 3\)$/.test(a.said[0]) && /^low__a: done$/.test(a.said[1]));
    a.calls.length = 0; const again = await W.runStudy(env, a.io);
    ok("a second attempt keeps all three and launches nothing", again.ok && again.rows.every((y) => y.resumed) && a.calls.length === 0);
    const small = { ...W.SETTINGS, sizes: [64], cpuN: 64 }, tr = await W.runStudy({ ...env, settings: small }, a.io);
    ok("but what was kept at other settings is measured again, and the report says it is a trial", tr.rows.every((y) => !y.resumed) && a.calls.length === 3 && tr.notes.some((n) => /TRIAL at sizes 64/.test(n)) && !r.notes.length);
    const b = mk((o) => (Buffer.from(o.args.b64, "base64").toString().includes("low__b") ? { ok: true, result: { error: "boom" } } : good())), rb = await W.runStudy(env, b.io);
    ok("a bundle without a measurement fails the study by name and leaves no done file; the others are kept", !rb.ok && rb.problems.length === 1 && /^low__b: boom/.test(rb.problems[0]) && Object.keys(b.store).length === 2, J(rb.problems));
    const none = await W.runStudy(env, mk(undefined, { list: () => null }).io), empty = await W.runStudy(env, mk(undefined, { list: (d) => (d === "/c/low" ? ["notes.txt"] : names[d]) }).io);
    ok("no folder, and a folder without bundles, are problems by name", !none.ok && none.problems.filter((p) => /no folder/.test(p)).length === 2 && !empty.ok && /no low__\*\.tsnc in/.test(empty.problems[0]));
    const sw = await W.runStudy(env, mk(() => ({ ...good(), software: true })).io), lim = await W.runStudy({ ...env, limit: 1 }, mk().io);
    ok("a software adapter is noted, and limit 1 runs one", sw.notes.some((n) => /SOFTWARE/.test(n)) && lim.rows.length === 1);
});

console.log("5. the page script in a browser, on synthetic bundles");
{
    const why = webgpuSkipReason();
    if (why) skip("the page script", why);
    else await section("  (the browser rows)", async () => {
        const { PRESENT_ARGS } = await import("./presentArgs.mjs");
        const synth = (activation) => {
            let seed = 777; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
            const sizes = (w, h, nm) => Array.from({ length: nm }, (_, m) => Math.max(1, (Math.max(1, w >> m) + 3) >> 2) * Math.max(1, (Math.max(1, h >> m) + 3) >> 2) * 8), mat = (r, c, s) => Array.from({ length: r }, () => Array.from({ length: c }, () => (rnd() - 0.5) * s));
            const lat = (w, h, nm) => ({ width: w, height: h, mips: sizes(w, h, nm).map((n) => Uint8Array.from({ length: n }, () => Math.floor(rnd() * 256))) });
            const L = [[16, 12, 0.6, 0.3], [16, 16, 0.5, 0.3], [9, 16, 0.5, 0]].map(([w, h, s, b]) => ({ width: w, height: h, weightsColMajor: colMajor(mat(w, h, s)), bias: Array.from({ length: w }, () => (b ? rnd() * b : 0.5)) }));
            return Buffer.from(build({ layers: L, activation, latents: [lat(64, 64, 4), lat(64, 64, 4), lat(32, 32, 3), lat(32, 32, 3)] })).toString("base64");
        };
        const o = { engineRoot: ENG, timeoutMs: 100000, launchArgs: [...PRESENT_ARGS], script: W.PAGE_SCRIPT }, args = { ...W.SETTINGS, sizes: [32, 64], cpuN: 32, rounds: 3, wallRuns: 2, compiles: 2, warmMs: 1, targetMs: 5, maxTimes: 4, passes: [...W.PASSES] };
        // and one page whose packed decoder is broken on purpose (it reads its latents in the wrong order), to show the comparison sees it; the same page writes down which shader every draw really used, and how often it drew
        const broken = W.PAGE_SCRIPT.replace('G = await import("/render/tsncGpu.js");', () => `G0 = await import("/render/tsncGpu.js"), spied = (${spy})(G0), G = spied.G;`).replace("sizes, errs };", "sizes, errs, ...spied.saw };");
        const [t0, t1, t2, wrong, junk] = await Promise.all([...[0, 1, 2].map((a) => runInEngineOrigin({ ...o, args: { ...args, b64: synth(a) } })), runInEngineOrigin({ ...o, script: broken, args: { ...args, b64: synth(0) } }), runInEngineOrigin({ ...o, args: { ...args, b64: Buffer.alloc(2000, 65).toString("base64") } })]);
        for (const [i, t] of [t0, t1, t2].entries()) {
            const row = W.rowOf(base, t), what = ["ReLU", "SiLU", "GELU"][i], all = Object.values(row.same || {}).flat();
            ok(`${what}: measured at both sizes without a GPU error`, row.ok && J(Object.keys(row.sizes)) === J(["32", "64"]) && row.activation === i, J(row.problems) + (t.reason || ""));
            ok(`${what}: packed gives the images loops gives, three at each size`, row.imagesHeld && all.length === 6 && all.every((x) => x.maxDiff <= 1), `largest difference ${Math.max(...all.map((x) => x.maxDiff))}, values that differ ${all.map((x) => x.differ).join("/")}`);
            ok(`${what}: both are within a level of decodeCpu here`, NETS.every((n) => t.result.cpu[n].length === 3 && t.result.cpu[n].every((x) => x.maxDiff <= 1)));
        }
        const w = W.rowOf(base, wrong);
        ok("a packed decoder that reads its latents in the wrong order is seen, by the comparison and by decodeCpu", broken !== W.PAGE_SCRIPT && w.imagesHeld === false && !w.ok && /`packed` is \d+ levels from decodeCpu/.test(w.problems[0] || ""), J(w.problems) + J(w.findings).slice(0, 160));
        const { log = [], draws = [], cold = [], sizes: timed = {} } = wrong.result || {}, said = draws.join(" "), pair = "loops1 packedReLU1 ";
        ok("the decoders asked for: loops to warm up, two cold ones of each form at the largest size, then loops, packed and packed with the other activation at each size", J(log) === J(["0 loops 64 false", "0 loops 64 true", "0 packed 64 true", "0 loops 64 true", "0 packed 64 true", ...[32, 64].flatMap((N) => [`0 loops ${N} false`, `0 packed ${N} false`, `1 packed ${N} false`])]), log.join(", "));
        ok("what drew is what its name says, up to the timed passes: images at two sizes, the warm-up, the cold shaders, the wall runs", new RegExp(`^${pair}${pair}(loops1 )+(loopsCold1 packedReLUCold1 ){2}${pair}${pair}loops1 loops1 packedReLU1 packedReLU1 packedSiLU1 packedSiLU1 `).test(said), said.slice(0, 260));
        ok("no two of the four cold texts are alike", cold.length === 4 && new Set(cold).size === 4);
        const want = Object.values(timed).flatMap(({ times }) => { const t = (k) => ["loops", "packedReLU", "packedSiLU"].map((n, i) => n + k * times[W.PASSES[i]]); return ["loops1", "loops1", "packedReLU1", "packedReLU1", "packedSiLU1", "packedSiLU1", ...t(1), ...t(1), ...t(1), ...t(2)]; });
        ok("a pass draws as often as it is divided by, and the doubled one twice that: every timed draw, in order (counted and not timed, because a busy box makes a time wander)", want.length === 36 && J(draws.slice(-want.length)) === J(want), draws.slice(-want.length).join(" "));
        ok("two cold compiles and two wall runs came back for each form", NETS.every((n) => t0.result.compile[n].length === 2 && t0.result.wall[n].length === 2 && t0.result.compile[n].every((x) => x.ms > 0 && x.firstPassMs > 0)));
        ok("a file that is not a bundle is an error, not a hang", junk.ok && /tsnc: bad magic/.test((junk.result || {}).error || ""), J(junk.result).slice(0, 160));
    });
}

console.log("6. the text, the command and the registry");
{
    const cmd = fs.readFileSync(path.join(ENG, "tools/ship/tsncPackedStudy.mjs"), "utf8"), e = SJ.studyOf("tsnc-packed-decode"), b = { activation: 0, images: 3, layers: [[16, 12], [16, 16], [9, 16]].map(([w, h]) => ({ width: w, height: h, rowStride: w, weights: new Float32Array(w * h), bias: new Float32Array(w) })), latents: [64, 64, 32, 32].map((s) => ({ width: s, height: s, nMips: 1, mips: [{ w: s, h: s }] })) };
    ok("both texts have exactly one place for the constant that keeps a compile cold, and the page draws a new constant each time", NETS.every((n) => decoderWgsl(b, 64, 64, n).split("\n  return r;").length === 2) && /"  return r;"/.test(W.PAGE_SCRIPT) && /Math\.random\(\)/.test(W.PAGE_SCRIPT));
    const calls = Object.fromEntries(["tsncWebgpuDecode", "tsncWebgpuPsnr", "tsncIntelCompare", "tsncSphere"].map((n) => [n, fs.readFileSync(path.join(ENG, `tools/ship/${n}.mjs`), "utf8").match(/G\.decodeGpu\([^;]*?(?=\)[,;])/g) || []]));
    ok("the studies behind RESULTS 9 to 12 still run the form they measured, now that decodeGpu's default is the other one", Object.values(calls).every((l) => l.length >= 1 && l.every((c) => /\{ net: "loops" \}$/.test(c))) && Object.values(calls).flat().length === 5, J(calls).slice(0, 400));
    ok("the command has no exports, and asks for the hardware flags", !/^export /m.test(cmd) && /HARDWARE_ARGS/.test(cmd));
    ok("the registry holds tsnc-packed-decode: a fly entry, one part, this command, render/tsnc-packed-decode.json", e && e.mode === "fly" && e.parts === 1 && J(e.argv(1, 1, "d", "C")) === J(["tools/ship/tsncPackedStudy.mjs", "--cache", "C"]) && J(e.produces) === J(["render/tsnc-packed-decode.json"]) && SJ.flyProblems(e).length === 0);
    const held = ["PASSES", "SETTINGS", "SAME_MISS", "SAME_WORST", "CPU_WORST", "RESULT9_WALL", "WALL_WITHIN", "BUNDLES", "PAGE_TIMEOUT_MS", "SOURCES", "PAGE_SCRIPT", "sizeOf", "rowOf", "summarise", "runStudy"];
    ok("this gate names every export of the library, and the library has no other", J(Object.keys(W).sort()) === J([...held].sort()), Object.keys(W).join(","));
}

console.log(fails ? `\n${fails} FAILED` : "\nall checks pass");
process.exitCode = fails ? 1 : 0;
