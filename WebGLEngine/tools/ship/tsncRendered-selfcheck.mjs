// WebGLEngine/tools/ship/tsncRendered-selfcheck.mjs -- UNNUMBERED. Run: node tools/ship/tsncRendered-selfcheck.mjs
// GATES tools/ship/tsncRendered.mjs (the study `tsnc-rendered`, brain/TSNC_RIG_RUNSHEET.md) and its command tsncRenderedStudy.mjs: the lit picture against the real fragment shader of render/tsncMaterial.js in a browser, the
// scoring, the join and the registered reading by hand, and the command itself on 64 x 64 PNGs and a synthetic bundle, both ways it can be run. render/flip.mjs has its own gate.
// SABOTAGES (2026-12-22, each on an overlay copy, watched go red by name; reds in brackets): the lit picture with normals tipped the wrong way, roughness and metal swapped, occlusion ignored, the normal not normalised, no tone
// curve, no sky, the light used for the half vector [3 each: one per light]; the raking light raised [1]; the codec compared with the source itself [2]; one light for the mean of two [1]; hashes not compared, and only the diffuse
// one [1 each]; the photo half of the rule dropped, the rule at six sets, a tie counted as worse, 1.3 for 1.25, BC7 called best against BC1 only [1 each]; alpha hashed [1]; the command with the maps in another order [1], a
// wrong size let through [1], a problem that exits 0 [2], missing bundles not said [1], one preset overwriting the other [2].
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as R from "./tsncRendered.mjs";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import { parseTsnc, decodeCpu, bc1Mips } from "../../render/tsncDecode.js";
import { studyOf, flyProblems } from "./studyJobs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0; const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; }, eq = (n, a, b) => ok(n, JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a) === JSON.stringify(b) ? "" : `got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`), throws = (f) => { try { f(); return false; } catch { return true; } };
let seed = 4242; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const S = 64, noise = (f) => ({ ch: 3, data: Uint8Array.from({ length: S * S * 3 }, (_, i) => f(i % 3, i)) });
const maps = { diff: noise(() => Math.floor(rnd() * 256)), norm: noise((c) => (c === 2 ? 140 + Math.floor(rnd() * 116) : 60 + Math.floor(rnd() * 136))), arm: noise((c, i) => (c === 2 ? (i % 7 < 3 ? 255 : Math.floor(rnd() * 256)) : Math.floor(rnd() * 256))) };
const nudged = (m, d) => ({ ch: 3, data: m.data.map((v, i) => Math.max(0, Math.min(255, v + ((i * 7) % (2 * d + 1)) - d))) });

console.log("1. the lit picture is the material shader's (browser)");
const why = webgpuSkipReason();
if (why) console.log("  SKIP  the browser half   " + why);
else {
    const lights = { ...R.LIGHTS, below: [0.6, -0.5, 0.2].map((v) => v / Math.hypot(0.6, 0.5, 0.2)) };
    const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 90000, args: { S, maps: ["diff", "norm", "arm"].map((c) => [...maps[c].data]), lights }, script: `async (a) => {
        const M = await import("/render/tsncMaterial.js"), ad = navigator.gpu && await navigator.gpu.requestAdapter(); if (!ad) return { skip: "no adapter" };
        const dev = await ad.requestDevice(), errs = [], U = GPUTextureUsage, B = GPUBufferUsage; dev.onuncapturederror = (e) => errs.push(e.error.message.slice(0, 200));
        const mod = dev.createShaderModule({ code: M.materialWgsl("point", null, a.S) }), pipe = dev.createRenderPipeline({ layout: "auto", vertex: { module: mod, entryPoint: "vs", buffers: [{ arrayStride: 20, attributes: [{ shaderLocation: 0, offset: 0, format: "float32x3" }, { shaderLocation: 1, offset: 12, format: "float32x2" }] }] }, fragment: { module: mod, entryPoint: "fs", targets: [{ format: "rgba8unorm" }] } });
        const buf = (d, usage) => { const b = dev.createBuffer({ size: d.byteLength, usage: usage | B.COPY_DST }); dev.queue.writeBuffer(b, 0, d); return b; };
        // a tiny quad at z = 1, so its normal is z; turned half round z, so its tangent is x; blown up to fill the view
        const e = 1e-4, q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].flatMap(([x, y]) => [x * e, y * e, 1, (x + 1) / 2, (1 - y) / 2]), vb = buf(new Float32Array(q), B.VERTEX);
        const tex = a.maps.map((m) => { const t = dev.createTexture({ size: [a.S, a.S], format: "rgba8unorm", usage: U.TEXTURE_BINDING | U.COPY_DST }), d = new Uint8Array(a.S * a.S * 4).fill(255); for (let i = 0; i < a.S * a.S; i++) for (let c = 0; c < 3; c++) d[i * 4 + c] = m[i * 3 + c]; dev.queue.writeTexture({ texture: t }, d, { bytesPerRow: a.S * 4 }, [a.S, a.S]); return t; }), out = {};
        for (const [n, L] of Object.entries(a.lights)) {
            const u = buf(new Float32Array([1 / e, 0, 0, 0, 0, 1 / e, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 1, -1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, ...L, 0, 0, 0, 1e6, 1]), B.UNIFORM), rt = dev.createTexture({ size: [a.S, a.S], format: "rgba8unorm", usage: U.RENDER_ATTACHMENT | U.COPY_SRC }), rb = dev.createBuffer({ size: a.S * a.S * 4, usage: B.COPY_DST | B.MAP_READ });
            const en = dev.createCommandEncoder(), p = en.beginRenderPass({ colorAttachments: [{ view: rt.createView(), loadOp: "clear", storeOp: "store" }] }); p.setPipeline(pipe); p.setBindGroup(0, dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: u } }, ...tex.map((t, i) => ({ binding: 2 + i, resource: t.createView() }))] })); p.setVertexBuffer(0, vb); p.draw(6); p.end();
            en.copyTextureToBuffer({ texture: rt }, { buffer: rb, bytesPerRow: a.S * 4 }, [a.S, a.S]); dev.queue.submit([en.finish()]); await rb.mapAsync(GPUMapMode.READ); out[n] = [...new Uint8Array(rb.getMappedRange())]; }
        return { out, errs }; }` });
    if (r.skipped || (r.result && r.result.skip)) console.log("  SKIP  the browser half   " + (r.reason || r.result.skip));
    else if (!r.ok) ok("the shader ran", false, String(r.reason).slice(0, 200));
    else for (const [n, L] of Object.entries(lights)) { const js = R.litPatch(maps, S, S, L), g = r.result.out[n]; let mx = 0, mean = 0; for (let i = 0; i < S * S; i++) for (let c = 0; c < 3; c++) { mx = Math.max(mx, Math.abs(js[i * 3 + c] - g[i * 4 + c])); mean += js[i * 3 + c] / (S * S * 3); }
        ok(`light "${n}": 4096 random texels, JavaScript and shader within 1 level, in a picture that is not flat`, !r.result.errs.length && mx <= 1 && mean > 20 && mean < 235, `worst ${mx}, mean level ${mean.toFixed(0)}${r.result.errs.length ? " " + r.result.errs[0] : ""}`); }
}

console.log("2. the pieces by hand");
eq("the lights: unit length, 55 and 15 degrees above the surface, one from the right and one from the left", Object.values(R.LIGHTS).map((L) => [Math.round(Math.hypot(...L) * 1e6) / 1e6, Math.round(Math.asin(L[2]) * 180 / Math.PI), Math.sign(L[0])]), [[1, 55, 1], [1, 15, -1]]);
eq("the registered picture is 2048 on a side, of the three maps the sets hold", [R.N, R.CHANNELS], [2048, ["diff", "norm", "arm"]]);
ok("a map of the wrong size is refused", throws(() => R.litPatch({ ...maps, arm: { ch: 4, data: maps.arm.data } }, S, S, R.LIGHTS.high)));
{ const four = { ch: 4, data: new Uint8Array(S * S * 4).fill(9) }; for (let i = 0; i < S * S; i++) for (let c = 0; c < 3; c++) four.data[i * 4 + c] = maps.diff.data[i * 3 + c]; const two = { ch: 3, data: maps.diff.data.slice() }; two.data[100] ^= 1;
    eq("the hash of a picture ignores alpha and sees one bit", [R.hashMap(four) === R.hashMap(maps.diff), R.hashMap(two) === R.hashMap(maps.diff), R.hashMap(maps.diff).length], [true, false, 16]); }
eq("PSNR: equal is 99; one level everywhere is 48.13; mixed channel counts", [R.psnrRgb(maps.diff.data, 3, maps.diff.data, 3), Math.round(R.psnrRgb(new Uint8Array(12).fill(5), 3, new Uint8Array(16).fill(6), 4) * 100) / 100], [99, 48.13]);
{
    const seen = [], r = R.scoreSet(maps, [["same", () => maps], ["near", () => ({ diff: nudged(maps.diff, 3), norm: maps.norm, arm: maps.arm })], ["far", () => ({ diff: nudged(maps.diff, 40), norm: maps.norm, arm: maps.arm })]], { w: S, h: S, say: (n) => seen.push(n) });
    eq("a codec that changes nothing scores 0 and 99 dB under both lights", [r.codecs.same.flip, r.codecs.same.high, r.codecs.same.raking], [0, { flip: 0, psnr: 99 }, { flip: 0, psnr: 99 }]);
    ok("more damage scores worse; the untouched maps read 99; flip is the mean of the two lights; the hashes are the sources'; every codec is announced", r.codecs.near.flip > 0 && r.codecs.far.flip > r.codecs.near.flip && r.codecs.far.maps.norm === 99 && r.codecs.far.maps.diff < 30 && Math.abs(r.codecs.far.flip - (r.codecs.far.high.flip + r.codecs.far.raking.flip) / 2) < 1e-5 && r.hash.arm === R.hashMap(maps.arm) && seen.join() === "same,near,far", `${r.codecs.near.flip} ${r.codecs.far.flip}`);
}

console.log("3. joining the two machines, and the registered reading");
{
    const h = { diff: "a", norm: "b", arm: "c" }, c = (flip) => ({ flip }), j = R.join({ x: { hash: h, codecs: { bc1: c(1) } }, y: { hash: h, codecs: { bc1: c(1) } }, z: { hash: h, codecs: {} } }, { x: { hash: h, codecs: { low: c(2) } }, y: { hash: { ...h, arm: "d" }, codecs: { low: c(2) } }, w: { hash: h, codecs: {} } });
    eq("sets are joined by name, kept apart when any source map differs, and named when one machine lacks them", j, { rows: { x: { bc1: { flip: 1 }, low: { flip: 2 } } }, apart: ["y"], missing: ["w", "z"] });
    const set = (o) => Object.fromEntries(Object.entries({ bc1: 0.10, bc1bc5: 0.05, bc7: 0.01, etc1s: 0.2, uastc: 0.06, low: 0.12, high: 0.08, ...o }).map(([k, v]) => [k, c(v)])), P = ["photo__a", "photo__b", "photo__c", "photo__d"], Q = ["proc__a", "proc__b", "proc__c", "proc__d", "proc__e"], all = (over = {}) => Object.fromEntries([...P, ...Q].map((s) => [s, set(over[s] || {})])), lose = { high: 0.11 };
    const r = R.read(all()); eq("nine sets, four of them photos; means; every expectation counted", [r.sets, r.photo, r.mean.low, r.photoMean.high, r.expect, r.lowRatio], [9, 4, 0.12, 0.08, { bc7Best: 9, highBeatsBc1: 9, lowWorseOnPhotoMean: true, etc1sWorseThanBc1: 9, etc1sWorseThanHigh: 9, bc5BeatsHigh: 9 }, 1.2]);
    eq("`high` replaces BC1 at 7 of 9 with 3 of 4 photos; not at 6 of 9; not at 7 of 9 with 2 photos; a tie is no worse and is not a win", [R.read(all({ photo__a: lose, proc__a: lose })).highReplacesBc1, R.read(all({ photo__a: lose, proc__a: lose, proc__b: lose })).highReplacesBc1, R.read(all({ photo__a: lose, photo__b: lose })).highReplacesBc1, R.read(all({ photo__a: { high: 0.10 } })).highNoWorse, R.read(all({ photo__a: { high: 0.10 } })).expect.highBeatsBc1], [true, false, false, 9, 8]);
    const lows = (v) => R.read(Object.fromEntries([...P, ...Q].map((s) => [s, set({ low: v })]))).lowCostsQuality; eq("`low` costs visible quality above 1.25 times BC1's mean, not at 1.2", [lows(0.126), lows(0.12)], [true, false]);
    eq("BC7 counts as best only when it beats every other codec", R.read(all({ proc__a: { uastc: 0.005 }, proc__b: { bc7: 0.09 } })).expect.bc7Best, 7);
}

console.log("4. the command, on 64 x 64 PNGs and a synthetic bundle");
{
    const crc = (b) => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; }, chunk = (t, d) => { const o = Buffer.alloc(12 + d.length); o.writeUInt32BE(d.length, 0); o.write(t, 4, "ascii"); Buffer.from(d).copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, 8 + d.length)), 8 + d.length); return o; };
    const png = (m, n = S) => { const h = Buffer.alloc(13); h.writeUInt32BE(n, 0); h.writeUInt32BE(n, 4); h[8] = 8; h[9] = 2; const raw = Buffer.alloc(n * (n * 3 + 1)); for (let y = 0; y < n; y++) Buffer.from(m.data.subarray(y * n * 3, (y + 1) * n * 3)).copy(raw, y * (n * 3 + 1) + 1); return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", h), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]); };
    // a version 1 bundle: 6 -> 4 -> 4 -> 9, two latents, float32 values
    const lat = (w, nm) => ({ w, mips: bc1Mips(w, w, nm).map((m) => Uint8Array.from({ length: m.size }, () => Math.floor(rnd() * 256))) }), f4 = (x) => { const b = Buffer.alloc(4); b.writeFloatLE(x); return b; }, u4 = (x) => { const b = Buffer.alloc(4); b.writeUInt32LE(x >>> 0); return b; }, u8 = (x) => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(x)); return b; };
    const L = [lat(64, 7), lat(32, 6)], net = Buffer.concat([u4(3), Buffer.from([0, 0]), ...[[4, 6], [4, 4], [9, 4]].flatMap(([w, h]) => [u4(w), u4(h), ...Array.from({ length: w * h }, () => f4((rnd() - 0.3) * 0.8)), ...Array.from({ length: w }, () => f4(0.2))])]), lb = L.map((x) => Buffer.concat([u4(x.w), u4(x.w), u4(x.mips.length), u4(0), u4(0), Buffer.from([0, 0]), ...x.mips.map((m) => Buffer.from(m))])), head = 17 + 16, off0 = head + net.length, file = Buffer.concat([Buffer.from("TSNC"), Buffer.from([1]), u8(head), u4(2), u8(off0), u8(off0 + lb[0].length), net, ...lb]);
    const T = fs.mkdtempSync(path.join(os.tmpdir(), "swek-tsncRendered-")), at = (...p) => { const f = path.join(T, ...p); fs.mkdirSync(path.dirname(f), { recursive: true }); return f; };
    for (const s of ["photo__a", "proc__b"]) for (const c of R.CHANNELS) { fs.writeFileSync(at("sets", `${s}__${c}.png`), png(maps[c])); fs.writeFileSync(at("dec", s, "bc1", c + ".png"), png(nudged(maps[c], 4))); fs.writeFileSync(at("dec", s, "bc7", c + ".png"), png(maps[c])); }
    for (const p of ["low", "high"]) fs.writeFileSync(at("bun", `${p}__photo__a.tsnc`), file);
    const run = (args, env = {}) => { const r = spawnSync(process.execPath, [path.join(ENG, "tools/ship/tsncRenderedStudy.mjs"), "--size", String(S), ...args], { encoding: "utf8", timeout: 60000, env: { ...process.env, ...env } }); return { code: r.status, text: r.stdout + r.stderr }; }, read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
    const a = run(["--decoded", path.join(T, "dec"), "--sets", path.join(T, "sets"), "--out", path.join(T, "a.json")]), A = a.code === 0 ? read(path.join(T, "a.json")) : null;
    ok("--decoded: two sets of two codecs scored, exit 0, the size said; the codec with the source's own maps scores 0", !!A && A.ok && A.size === S && Object.keys(A.sets).join() === "photo__a,proc__b" && A.sets.photo__a.codecs.bc7.flip === 0 && A.sets.photo__a.codecs.bc1.flip > 0, a.text.slice(-300).replace(/\n/g, " | "));
    const b = run(["--out", path.join(T, "b.json"), "--sets", path.join(T, "sets")], { SWEK_TSNC_BUNDLES: path.join(T, "bun") }), B = b.code === 0 ? read(path.join(T, "b.json")) : null, o = decodeCpu(parseTsnc(new Uint8Array(file)), S), want = R.scoreSet(maps, [["low", () => ({ diff: { data: o[0], ch: 4 }, norm: { data: o[1], ch: 4 }, arm: { data: o[2], ch: 4 } })]], { w: S, h: S });
    ok("bundles: `low` and `high` of the set they name, decoded by decodeCpu in the order diffuse, normal, ARM", !!B && B.ok && Object.keys(B.sets).join() === "photo__a" && JSON.stringify(B.sets.photo__a.codecs.low) === JSON.stringify(want.codecs.low) && !!B.sets.photo__a.codecs.high, b.text.slice(-300).replace(/\n/g, " | "));
    ok("...and the two reports join: same hashes from PNGs written apart", !!A && !!B && R.join(A.sets, B.sets).apart.length === 0 && Object.keys(R.join(A.sets, B.sets).rows.photo__a).sort().join() === "bc1,bc7,high,low");
    fs.writeFileSync(at("dec", "proc__b", "bc1", "arm.png"), png({ data: new Uint8Array(32 * 32 * 3) }, 32));
    const c = run(["--decoded", path.join(T, "dec"), "--sets", path.join(T, "sets"), "--out", path.join(T, "c.json")]); ok("a map of the wrong size fails the run and is named, and the other set is still scored", c.code === 1 && /proc__b: arm\.png is 32x32, not 64/.test(c.text) && !!read(path.join(T, "c.json")).sets.photo__a, c.text.slice(-200).replace(/\n/g, " | "));
    const d = run(["--out", path.join(T, "d.json")], { SWEK_TSNC_BUNDLES: path.join(T, "nothing") }); ok("no bundles: exit 1, both presets named", d.code === 1 && /no low bundles/.test(d.text) && /no high bundles/.test(d.text));
    fs.rmSync(T, { recursive: true, force: true });
}

console.log("5. the registry");
{ const s = studyOf("tsnc-rendered"); ok("`tsnc-rendered` is a fly entry that runs this command and brings back render/tsnc-rendered.json", !!s && flyProblems(s).length === 0 && s.argv(1, 1, "d", "c")[0] === "tools/ship/tsncRenderedStudy.mjs" && s.produces.join() === "render/tsnc-rendered.json"); }

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
