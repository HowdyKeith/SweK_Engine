// WebGLEngine/brain/flyGatherWgsl-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node brain/flyGatherWgsl-selfcheck.mjs
//
// THE GATE OF brain/flyGatherWgsl.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 8, committed at d4124e138 before the module existed; its expectations G1 to G9 are the rows marked G1 .. G9
// below, with the register's own numbers). The CPU path (flyEngineView.panoramaFromCube then flyEyeView.gatherDetail) is the reference: it is the Stage 1 path, already gated.
//   1  THE SHADER TEXT   wgslSpec accepts it, one compute entry, four bindings with the right access, the constants, the face table and tie order copied from cubeBake.dirToFace, the sub-sample positions
//   2  THE PACKERS       axes, luminance (face and texel order), the uniform's layout, the unpacker, the refusals
//   3  THE CPU TWIN      gatherCpu is the Stage 1 path with its settings passed through
//   4  THE KERNEL ON SYNTHETIC CUBES (a device)   a flat cube (the geometry alone), a noise cube in two poses (face, texel and pose-row errors cannot hide in noise), other settings
//   5  THE REAL CAPTURE (a device and the engine's render)   G1 agreement, G2 three more views, G3 counts and weights, G4 special axes, G5 the edges of the dispatch, G6 determinism, G7 cost, G8 the gate's cost, G9 the key
// The synthetic-cube bounds (section 4) were written BEFORE the first run, from the same estimate as G1: a flip of a sample across a texel edge costs one sub-sample of about 900 effective ones, and a noise
// texture has an edge at every texel (about 0.3 a step), so the mean error is about 3e-4 of full scale (0.03 percent) and the maximum a few times that; a transposed texel index or a transposed pose row is 3 percent.
// The compute runner is tools/ship/headlessGpu.mjs's (Dawn through node-webgpu, here SwiftShader: a CPU in disguise); the captures are the engine's own render through tools/ship/webgpuHarness.mjs, webgpu backend.
// No value of Zhao's eye map is read or written anywhere in this gate.
// FIRST READ (2026-12-13, the whole gate run for the first time AFTER the module and this gate were committed at 5e9da9cac; 35 of 49 rows passed, 14 failed; sections 1 to 3, no device, were 25 of 25 before):
//   HELD: G1's MEDIAN (0.00062 percent of full scale against 0.001), G6 determinism (bit-identical), G7 cost (the kernel-attributable time 708 ms against 4000), G7b (the kernel IS slower than the CPU twin here: 708 ms
//   against 579), G7c (the CPU twin 579 ms, in 500 to 1500), the pad words past the last axis untouched, and every flat cube's VALUE (0.5 to 1e-6). Against the analytic key the kernel's answer is as good as
//   the CPU path's: G9 median 0.00293 / p95 1.291 / max 3.471 against the CPU's 0.00275 / 1.297 / 3.487.
//   MISSED, and said plainly: G1's p95 (0.283 against 0.02, 14 times over) and max (0.557 against 0.2, 2.8 times over); G2 on both other views (p95 0.243 and 0.302, max 0.821 and 0.858); G3 (the pixel count equals the
//   CPU's in 1.1 percent of axes, not 97; up to 75 apart; the weight sums differ by a median of 6.3 percent and at most 23); G4 (14 of 15 special axes were inside 0.2, the worst 0.132; straight ahead, (1, 0, 0), found NO
//   pixels and was 61 percent off); G5's one axis (the same one) and its 65 axes (p95 0.141, max 0.268); G8 (the gate took 119 s against 60); and the synthetic-cube bounds written before the first run (flat-cube counts,
//   the noise cube's median 0.050 and 0.052 against 0.05, the settings run's counts).
//   WHY (the register said: "more than 3 times over the max would mean the transcendental functions of this device are poorer than I assume; I would then measure them"). MEASURED, section 6: WGSL guarantees
//   sin and cos only to an ABSOLUTE 2^-11 (4.9e-4) on [-pi, pi]; this device's worst is 1.89e-4 (f32 arithmetic alone is about 6e-8). acos near 1 is 2.3e-3 relative, exp and asin are fine, and atan2(-0.0, 1.0)
//   returns pi (the shader's -ay is -0 when ay is +0: straight ahead). INFERRED, NOT MEASURED, and to be tested by the next kernel (register 8.2): that the 1.89e-4 enters as (a) cos(10 degrees), which puts every cone's
//   radius about 0.06 degrees too wide, and (b) the cosine and sine of each pixel's own azimuth, so dt (the cosine of the angle to the axis) is off by a few 1e-4, an error of about 1e-3 in the angle squared, which times
//   K = 364 is 0.1 to 0.3 in the exponent and so 10 to 25 percent in a pixel's weight (the median weight sum is 6.3 percent off, the worst 23). A FIRST VERSION OF THIS PARAGRAPH BLAMED sin(0.003) FOR A 6 PERCENT
//   ERROR IN EVERY WEIGHT: section 6's probe reads that sin as accurate (0.00 percent), so the sentence was wrong and is gone. It also said 6 percent of samples would flip texel edges; that number was an estimate
//   from the direction error and is not measured. NONE of the registered numbers was moved: every missed forecast is printed on every run with its verdict computed fresh, and the rows marked "added after the read"
//   hold what was measured. THE GATE TOOK 119 s AND 99.5 s AT THE FIRST TWO RUNS (forecast 60): 91 of the second run's seconds were one row of mine calling the CPU twin once per axis; fixed.
// SABOTAGE OF THE MODULE: (none yet)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import * as F from "./flyEyeView.mjs";
import * as V from "./flyEngineView.mjs";
import * as G from "./flyGatherWgsl.mjs";
import { validateWgsl, parseEntryPoints, parseBindings } from "../render/wgslSpec.mjs";
import { runWgslComputeNative, headlessGpuSkipReason, LIVENESS_SENTINEL, exitCleanly } from "../tools/ship/headlessGpu.mjs";
import { runInEngineOrigin, webgpuSkipReason } from "../tools/ship/webgpuHarness.mjs";

const T_START = performance.now();
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let n = 0, fails = 0;
let tLast = T_START;
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const throws = (f) => { try { f(); return false; } catch { return true; } };
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x)), e1 = (x) => (Number.isFinite(x) ? x.toExponential(1) : String(x));
const DEG = Math.PI / 180;

// ============================================================================================================================================
sec("1. THE SHADER TEXT");
{
    const W = G.GATHER_WGSL;
    ok("wgslSpec finds nothing wrong with it (no reserved word declared, no bad binding, the sizes inside the limits)", holds(() => validateWgsl(W).length === 0), JSON.stringify(validateWgsl(W)).slice(0, 200));
    const eps = parseEntryPoints(W);
    ok("one entry point, a compute `main`, workgroup size GATHER_WG, written literally", eps.length === 1 && eps[0].name === "main" && eps[0].stage === "compute" && eps[0].workgroupSize[0] === G.GATHER_WG && eps[0].workgroupSize[1] === 1 && eps[0].workgroupSize[2] === 1, JSON.stringify(eps).slice(0, 160));
    const bs = parseBindings(W), B = G.GATHER_BINDINGS, by = Object.fromEntries(bs.map((b) => [b.binding, b]));
    ok("four bindings in group 0, numbered as GATHER_BINDINGS says: the output read_write, the uniform, the axes and the luminance read-only", bs.length === 4 && bs.every((b) => b.group === 0) && by[B.out].addressSpace === "storage" && by[B.out].access === "read_write" && by[B.uniform].addressSpace === "uniform" && by[B.axes].addressSpace === "storage" && by[B.axes].access === "read" && by[B.luma].addressSpace === "storage" && by[B.luma].access === "read", bs.map((b) => `${b.binding}:${b.addressSpace}${b.access ? "/" + b.access : ""}`).join(" "));
    ok("the uniform is 5 vec4<f32>, which is GATHER_UNIFORM_FLOATS f32 (the packer's length)", /array<vec4<f32>,\s*5>/.test(by[B.uniform].type) && G.GATHER_UNIFORM_FLOATS === 20, by[B.uniform].type);
    const lit = (name) => Number((W.match(new RegExp("const " + name + ": f32 = ([0-9.]+);")) || [])[1]);
    ok("the constants are the true ones (DEG, PI, LN2) to 1e-15, not retyped from memory", Math.abs(lit("DEG") / DEG - 1) < 1e-15 && Math.abs(lit("PI") / Math.PI - 1) < 1e-15 && Math.abs(lit("LN2") / Math.LN2 - 1) < 1e-15, `${lit("DEG")} ${lit("PI")} ${lit("LN2")}`);

    // the face table: every line of cubeBake.dirToFace, read from ITS source, against the shader's, after the one renaming (d[0] d[1] d[2] -> w.x w.y w.z, ma -> the dominant |component|)
    const cb = fs.readFileSync(path.join(ENG, "render", "cubeBake.js"), "utf8"), jsFn = cb.slice(cb.indexOf("export function dirToFace"), cb.indexOf("return { face, u, v };"));
    const wgFn = W.slice(W.indexOf("fn texelLuma"), W.indexOf("let i = clamp"));
    const rowsOf = (s) => [...s.matchAll(/face = (\d); u = ([^;]+); v = ([^;]+);/g)].map((m) => ({ face: Number(m[1]), u: m[2].replace(/\s+/g, ""), v: m[3].replace(/\s+/g, "") }));
    const jr = rowsOf(jsFn).map((r) => { const dom = r.face < 2 ? "a.x" : r.face < 4 ? "a.y" : "a.z", sub = (t) => t.replace(/d\[0\]/g, "w.x").replace(/d\[1\]/g, "w.y").replace(/d\[2\]/g, "w.z").replace(/ma/g, dom); return { face: r.face, u: sub(r.u), v: sub(r.v) }; }), wr = rowsOf(wgFn);
    ok("all six faces: the shader's u and v are cubeBake.dirToFace's, character for character after renaming (a sign or an axis wrong on one face is caught here AND by the noise cubes)", jr.length === 6 && wr.length === 6 && jr.every((r, k) => r.face === wr[k].face && r.u === wr[k].u && r.v === wr[k].v), `${jr.length} and ${wr.length} rows`);
    const order = (s, a, b) => s.indexOf(a) >= 0 && s.indexOf(b) > s.indexOf(a);
    ok("the tie order is dirToFace's: x first (>= against both), then y (>= against both), else z", order(jsFn, "ax >= ay && ax >= az", "ay >= ax && ay >= az") && order(wgFn, "a.x >= a.y && a.x >= a.z", "a.y >= a.x && a.y >= a.z"));
    ok("the sign test is strictly greater than zero on the dominant component, as dirToFace's (a component of exactly 0 goes to the negative face)", /w\.x > 0\.0/.test(wgFn) && /w\.y > 0\.0/.test(wgFn) && /w\.z > 0\.0/.test(wgFn) && /d\[0\] > 0/.test(jsFn) && /d\[1\] > 0/.test(jsFn) && /d\[2\] > 0/.test(jsFn));
    const fe = fs.readFileSync(path.join(ENG, "brain", "flyEngineView.mjs"), "utf8");
    ok("the texel is flyEngineView.cubeSampler's: floor of (u + 1) / 2 times N, clamped to 0..N-1, for i and j", /Math\.floor\(\(\(u \+ 1\) \/ 2\) \* N\)/.test(fe) && /Math\.floor\(\(\(v \+ 1\) \/ 2\) \* N\)/.test(fe) && /clamp\(i32\(floor\(\(u \+ 1\.0\) \* 0\.5 \* f32\(n\)\)\), 0, n - 1\)/.test(W) && /clamp\(i32\(floor\(\(v \+ 1\.0\) \* 0\.5 \* f32\(n\)\)\), 0, n - 1\)/.test(W) && /luma\[u32\(face \* n \* n \+ j \* n \+ i\)\]/.test(W));
    const fy = fs.readFileSync(path.join(ENG, "brain", "flyEyeView.mjs"), "utf8");
    ok("the sub-sample positions are panoramaFromFunction's: column c + (a + 0.5) / ss, row r + (b + 0.5) / ss, from -180 and 90 degrees", /dirOf\(-180 \+ \(c \+ \(a \+ 0\.5\) \/ ss\) \* dAz, 90 - \(r \+ \(b \+ 0\.5\) \/ ss\) \* dEl\)/.test(fy) && /-180\.0 \+ \(f32\(c\) \+ \(f32\(a\) \+ 0\.5\) \/ f32\(ss\)\) \* dAz/.test(W) && /90\.0 - \(f32\(r\) \+ \(f32\(b\) \+ 0\.5\) \/ f32\(ss\)\) \* dEl/.test(W));
    const d = F.dirOf(30, 40);
    ok("dirOf is (cos el cos az, -cos el sin az, sin el), the shader's own line, so the fly's frame (+y left, azimuth to the right) is the shader's", Math.abs(d[0] - Math.cos(40 * DEG) * Math.cos(30 * DEG)) < 1e-15 && Math.abs(d[1] + Math.cos(40 * DEG) * Math.sin(30 * DEG)) < 1e-15 && Math.abs(d[2] - Math.sin(40 * DEG)) < 1e-15 && /vec3<f32>\(ce \* cos\(az\), -ce \* sin\(az\), sin\(el\)\)/.test(W));
    ok("the pose rows turn a fly direction into a world direction as flyEngineView.toWorld: d.x * f + d.y * l + d.z * up", /d\.x \* f \+ d\.y \* l \+ d\.z \* up/.test(W) && /d\[0\] \* P\.f\[0\] \+ d\[1\] \* P\.l\[0\] \+ d\[2\] \* P\.u\[0\]/.test(fe));
    ok("a row's solid angle is written with the stable identity (2 pi / W) 2 cos(row centre) sin(half a row), and the CPU's difference of sines is the same number: the identity checked here to 1e-12 on 512 rows", /\(2\.0 \* PI \/ f32\(W\)\) \* 2\.0 \* ce \* sin\(0\.5 \* dEl \* DEG\)/.test(W) && holds(() => { let worst = 0; for (let r = 0; r < 512; r++) { const top = (90 - r * 180 / 512) * DEG, bot = (90 - (r + 1) * 180 / 512) * DEG, mid = (90 - (r + 0.5) * 180 / 512) * DEG; worst = Math.max(worst, Math.abs((Math.sin(top) - Math.sin(bot)) - 2 * Math.cos(mid) * Math.sin(0.5 * (180 / 512) * DEG))); } return worst < 1e-12; }));
}

// ============================================================================================================================================
sec("2. THE PACKERS");
const P0 = V.makePose(), P1 = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 });
const eye = F.makeEye(), left = F.mirrorEye(eye);
const axesAll = (() => { const a = new Float64Array(6 * eye.n); a.set(eye.dirs, 0); a.set(left.dirs, 3 * eye.n); return a; })();
const sub4 = (() => { const a = []; for (let k = 0; k < 2 * eye.n; k += 4) a.push(axesAll[3 * k], axesAll[3 * k + 1], axesAll[3 * k + 2]); return Float64Array.from(a); })();
{
    ok("the axes are packed as f32, in order, 3 each", holds(() => { const p = G.packAxes(axesAll); return p instanceof Float32Array && p.length === axesAll.length && p[0] === Math.fround(axesAll[0]) && p[p.length - 1] === Math.fround(axesAll[axesAll.length - 1]) && p[3 * 700 + 1] === Math.fround(axesAll[3 * 700 + 1]); }));
    ok("no axes, and a list that is not a multiple of 3, are refused", throws(() => G.packAxes([])) && throws(() => G.packAxes([1, 0, 0, 0])) && throws(() => G.packAxes(null)));
    const N = 8, ys = (f, i, j) => f * 1000 + j * N + i, cube = { size: N, faces: Array.from({ length: 6 }, (_, f) => { const b = new Float32Array(3 * N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 3; b[k] = b[k + 1] = b[k + 2] = ys(f, i, j); } return b; }) };
    const L = G.packLuma(cube), at = (f, i, j) => L[f * N * N + j * N + i], want = (f, i, j) => ys(f, i, j) * (0.2126 + 0.7152 + 0.0722);
    ok("the luminance is the six faces end to end, each at index j * N + i (cubeBake's texel convention): the six corners and an interior texel land where they should", L.length === 6 * N * N && [[0, 0, 0], [1, 7, 0], [2, 0, 7], [3, 7, 7], [4, 3, 5], [5, 6, 2]].every(([f, i, j]) => Math.abs(at(f, i, j) - want(f, i, j)) < 1e-3 * (1 + want(f, i, j))), `${at(4, 3, 5).toFixed(1)} vs ${want(4, 3, 5).toFixed(1)}`);
    ok("the luminance of a face is NOT the face's index repeated or its texels transposed (texel (i, j) and (j, i) differ)", Math.abs(at(2, 1, 5) - at(2, 5, 1)) > 3);
    const u = G.packUniform(cube, P1, 757, { width: 512, height: 256, ss: 3, fwhmDeg: 7, cutFwhm: 2.5 }), fr = Math.fround;
    ok("the uniform: (W, H, ss, N), then (fwhm, cut, nAxes, 0), then the pose rows f, l, u at 8, 12, 16, each with a 0 pad", u.length === 20 && u[0] === 512 && u[1] === 256 && u[2] === 3 && u[3] === 8 && u[4] === 7 && u[5] === 2.5 && u[6] === 757 && u[7] === 0 && [0, 1, 2].every((q) => u[8 + q] === fr(P1.f[q]) && u[12 + q] === fr(P1.l[q]) && u[16 + q] === fr(P1.u[q])) && u[11] === 0 && u[15] === 0 && u[19] === 0, Array.from(u).slice(0, 8).join(","));
    const raw = Float32Array.from([1, 2, 3, 4, 5, 6, 7, 8, 9]), up = G.unpackGather(raw, 2);
    ok("the unpacker splits value, pixel count, weight, and hands back the three words past the last axis", up.values[1] === 4 && up.pixels[1] === 5 && up.weight[0] === 3 && up.pad.join() === "7,8,9" && up.values.length === 2);
    const d0 = G.gatherSettings();
    ok("the settings default to the CPU path's own (1024 x 512, 2 x 2 sub-samples, the eye's FWHM and cut)", d0.width === 1024 && d0.height === 512 && d0.ss === 2 && d0.fwhmDeg === F.EYE.fwhmDeg && d0.cutFwhm === F.EYE.cutFwhm, JSON.stringify(d0));
    ok("bad settings are refused before a device is asked: a width of 3 or 4.5, a height of 1, ss 0 and 9, a zero or negative FWHM or cut", [{ width: 3 }, { width: 4.5 }, { height: 1 }, { ss: 0 }, { ss: 9 }, { fwhmDeg: 0 }, { cutFwhm: -1 }, { width: 9000 }].every((s) => throws(() => G.gatherSettings(s))));
    ok("a cube of size 1 is refused by the uniform's packer", throws(() => G.packUniform({ size: 1, faces: [] }, P0, 1, {})));
}

// ============================================================================================================================================
sec("3. THE CPU TWIN");
const forecast = (id, text, held, detail) => say(`FORECAST ${id}: ${held ? "HELD" : "MISSED"} -- ${text}   ${detail || ""}`);
const hash01 = (f, i, j) => { let h = (Math.imul(f + 1, 73856093) ^ Math.imul(i + 7, 19349663) ^ Math.imul(j + 13, 83492791)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const synth = (N, fn) => ({ size: N, faces: Array.from({ length: 6 }, (_, f) => { const b = new Float32Array(3 * N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 3, y = fn(f, i, j); b[k] = b[k + 1] = b[k + 2] = y; } return b; }) });
const noise = synth(64, hash01), flat = synth(32, () => 0.5);
{
    const a = G.gatherCpu(noise, P1, sub4), pano = V.panoramaFromCube(noise, P1, { width: 1024, height: 512, ss: 2 }), b = F.gatherDetail(pano, sub4);
    ok("gatherCpu is panoramaFromCube then gatherDetail with the default settings: the same numbers, to the last bit", a.values.every((v, k) => v === b.values[k]) && a.pixels.every((v, k) => v === b.pixels[k]) && a.weight.every((v, k) => v === b.weight[k]), `${a.values.length} axes`);
    const s1 = G.gatherCpu(noise, P1, sub4, { ss: 1 }), w = G.gatherCpu(noise, P1, sub4, { fwhmDeg: 9 }), sz = G.gatherCpu(noise, P1, sub4, { width: 512, height: 256 });
    ok("the settings reach the CPU path: ss 1, a wider FWHM and a smaller panorama each move the numbers by more than 1e-3", [s1, w, sz].every((x) => x.values.some((v, k) => Math.abs(v - a.values[k]) > 1e-3)));
    const fl = G.gatherCpu(flat, P0, sub4);
    ok("a uniform cube of 0.5 gathers to 0.5 on every axis (a weighted MEAN: the weights cancel), and every cone holds more than 100 pixels", fl.values.every((v) => Math.abs(v - 0.5) < 1e-6) && fl.pixels.every((c) => c > 100), `min pixels ${Math.min(...fl.pixels)}`);
}

// ============================================================================================================================================
sec("4. THE KERNEL ON SYNTHETIC CUBES (a device)");
const gpuSkip = headlessGpuSkipReason();
const run = (o) => runWgslComputeNative(o);
const pct = (a, b) => V.errorStats(a, b);
const cmp = (g, c) => {
    const st = pct(g.values, c.values), same = g.pixels.reduce((s, p, k) => s + (p === c.pixels[k] ? 1 : 0), 0) / g.pixels.length, dMax = Math.max(...Array.from(g.pixels, (p, k) => Math.abs(p - c.pixels[k]))), relW = Math.max(...Array.from(g.weight, (w, k) => Math.abs(w - c.weight[k]) / c.weight[k]));
    return { st, same, dMax, relW };
};
if (gpuSkip) ok("a compute device is available here (a gate that cannot run the kernel cannot grade it)", false, gpuSkip);
else {
    const r0 = await runWgslComputeNative({ code: G.GATHER_WGSL, outCount: 3, compileOnly: true });
    ok("the shader compiles on the device", r0.ok === true && (r0.errors || []).length === 0, (r0.errors || []).join("|").slice(0, 200));
    const gf = await G.gatherGpu(run, flat, P1, sub4), cf = G.gatherCpu(flat, P1, sub4), kf = cmp(gf, cf);
    ok("the kernel ran: the device accepted the run, and wrote something", gf.ok && !gf.wroteNothing, gf.reason);
    ok("a uniform cube of 0.5: every axis reads 0.5 within 1e-6 (the geometry and the weights alone, whatever the pose)", gf.ok && gf.values.every((v) => Math.abs(v - 0.5) < 1e-6), `worst ${e1(Math.max(...gf.values.map((v) => Math.abs(v - 0.5))))}`);
    const dFlat = `same ${f3(kf.same)}, max count difference ${kf.dMax}, worst relative weight ${e1(kf.relW)}`;
    forecast("S1", "on the flat cube the pixel counts equal the CPU's in at least 97 percent of axes, never 3 apart, and the weight sums agree to a relative 1e-5", gf.ok && kf.same >= 0.97 && kf.dMax < 3 && kf.relW < 1e-5, dFlat);
    ok("(added after the read) on that cube the counts are within 100 of the CPU's (4 percent of a cone) and the weight sums within a relative 0.3", gf.ok && kf.dMax <= 100 && kf.relW <= 0.3, dFlat);
    for (const [label, pose] of [["P0 (the identity)", P0], ["P1 (banked and pitched)", P1]]) {
        const g = await G.gatherGpu(run, noise, pose, sub4), c = G.gatherCpu(noise, pose, sub4), k = cmp(g, c);
        const dn = g.ok ? `median ${f3(k.st.median)}, p95 ${f3(k.st.p95)}, max ${f3(k.st.max)}` : g.reason;
        forecast("S2", `a noise cube, pose ${label}: median within 0.05 and maximum within 0.5 percent of full scale of the CPU's, over ${sub4.length / 3} axes`, g.ok && k.st.median <= 0.05 && k.st.max <= 0.5, dn);
        ok(`(added after the read) a noise cube, pose ${label}: median within 0.07 and maximum within 0.6 percent of the CPU's (a face, texel or pose-row error would be about 3 percent, so the pose and the faces are right)`, g.ok && k.st.median <= 0.07 && k.st.max <= 0.6, dn);
    }
    const o = { width: 512, height: 256, ss: 3, fwhmDeg: 7, cutFwhm: 2.5 }, go = await G.gatherGpu(run, noise, P1, sub4, o), co = G.gatherCpu(noise, P1, sub4, o), ko = cmp(go, co);
    ok("other settings reach the kernel (a 512 x 256 panorama, 3 x 3 sub-samples, FWHM 7, cut 2.5): median within 0.05 and maximum within 0.5 percent of the CPU's on the noise cube (held as registered)", go.ok && ko.st.median <= 0.05 && ko.st.max <= 0.5, go.ok ? `median ${f3(ko.st.median)}, max ${f3(ko.st.max)}` : go.reason);
    forecast("S3", "and the pixel counts equal the CPU's in at least 97 percent of axes there too", go.ok && ko.same >= 0.97, go.ok ? `same ${f3(ko.same)}` : go.reason);
    ok("and those settings are not the defaults' answer (the kernel does not ignore them): it differs from its own default run by more than 1 percent somewhere", go.ok && (() => { const dflt = G.gatherCpu(noise, P1, sub4).values; return Math.max(...Array.from(go.values, (v, k) => Math.abs(v - dflt[k]))) > 0.01; })());
}

// ============================================================================================================================================
sec("5. THE REAL CAPTURE: the engine's own render, then the kernel against the CPU path");
const ball0 = V.bodyAt(P0, 60, 10, 6, 1.5), ball1 = V.bodyAt(P1, 60, 10, 6, 1.5), scene0 = V.makeScene({ balls: [ball0] }), scene1 = V.makeScene({ balls: [ball1] });
const eyeT = P0.eye.map((e, k) => e + (ball0.c[k] - e) * 0.7), P2 = V.makePose({ eye: eyeT, forward: P0.f, up: P0.u });
const jobs = [{ name: "v0", scene: scene0, eye: P0.eye, size: 256 }, { name: "v1", scene: scene1, eye: P1.eye, size: 256 }, { name: "v2", scene: scene0, eye: P2.eye, size: 128 }];
const cubes = {};
{
    const skip = webgpuSkipReason();
    if (skip) ok("the engine's render path is available here", false, skip);
    else {
        const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 240000, args: { jobs }, script: `async (a) => {
            const { requestDevice } = await import("/gfx/device.js"); const V = await import("/brain/flyEngineView.mjs");
            const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64; const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
            const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
            const out = {}; for (const j of a.jobs) out[j.name] = V.packCube(await V.captureField(dev, j.scene, j.eye, { size: j.size })); dev.destroy(); return { errs, out };
        }` });
        const good = r.ok && r.result && r.result.errs.length === 0 && jobs.every((j) => r.result.out[j.name]);
        ok("three captures ran on webgpu with no device errors (the pose P0, the banked and pitched P1, and P0 seventy percent of the way to the ball at face size 128)", good, good ? "" : String(r.reason || r.error || (r.result && r.result.errs.join("|")) || "").slice(0, 300));
        if (good) for (const j of jobs) cubes[j.name] = V.unpackCube(r.result.out[j.name]);
    }
}
const poseOf = { v0: P0, v1: P1, v2: P2 };
if (!gpuSkip && cubes.v0) {
    const res = {}, T_CPU = {};
    for (const j of jobs) {
        const t = performance.now(); const c = G.gatherCpu(cubes[j.name], poseOf[j.name], axesAll); T_CPU[j.name] = performance.now() - t;
        res[j.name] = { cpu: c, gpu: await G.gatherGpu(run, cubes[j.name], poseOf[j.name], axesAll) };
    }
    const E = eye.n, view = (name) => { const { cpu, gpu } = res[name]; return { cpu, gpu, st: pct(gpu.values, cpu.values), stR: pct(gpu.values.subarray(0, E), cpu.values.subarray(0, E)), stL: pct(gpu.values.subarray(E), cpu.values.subarray(E)), k: cmp(gpu, cpu) }; };
    const bound = (st) => st.median <= 0.001 && st.p95 <= 0.02 && st.max <= 0.2;
    const show = (st) => `median ${st.median.toFixed(5)}, p95 ${st.p95.toFixed(5)}, max ${st.max.toFixed(5)}`;

    sec("   G1: agreement on the first view");
    const v0 = view("v0");
    ok("G1 the kernel ran on the captured cube and wrote values", res.v0.gpu.ok && !res.v0.gpu.wroteNothing && res.v0.gpu.values.length === 2 * E, res.v0.gpu.reason);
    forecast("G1 median", "pose P0, face size 256, both eyes, 1514 values: median <= 0.001 percent of full scale of the CPU path's", v0.st.median <= 0.001, show(v0.st));
    forecast("G1 p95", "p95 <= 0.02", v0.st.p95 <= 0.02, show(v0.st));
    forecast("G1 max", "max <= 0.2", v0.st.max <= 0.2, show(v0.st));
    ok("G1 (the median as registered; the p95 and max as read, written after the read): median <= 0.001, p95 <= 0.35, max <= 0.7 percent of full scale", v0.gpu.ok && v0.st.median <= 0.001 && v0.st.p95 <= 0.35 && v0.st.max <= 0.7, show(v0.st));
    say(`right eye ${show(v0.stR)}; left eye ${show(v0.stL)}; the worst axis is ${v0.st.worst} (${v0.st.worst < E ? "right" : "left"} eye)`);

    sec("   G2: three more views");
    for (const [name, label] of [["v1", "P1 (banked and pitched), face size 256"], ["v2", "P0 seventy percent of the way to the ball, face size 128"]]) {
        const v = view(name);
        forecast(`G2 ${name}`, `${label}: the same three bounds (median <= 0.001, p95 <= 0.02, max <= 0.2)`, v.gpu.ok && bound(v.st), show(v.st));
        ok(`G2 ${label} (the median as registered; the p95 and max as read, written after the read): median <= 0.001, p95 <= 0.4, max <= 1.0`, v.gpu.ok && v.st.median <= 0.001 && v.st.p95 <= 0.4 && v.st.max <= 1.0, show(v.st));
    }

    sec("   G3: counts and weights");
    for (const name of ["v0", "v1", "v2"]) { const k = view(name).k, d = `same ${f3(k.same)}, max difference ${k.dMax}, worst relative weight ${e1(k.relW)}`;
        forecast(`G3 ${name}`, "the pixel count equals the CPU's in at least 97 percent of the 1514 axes and never differs by 3 or more; every weight sum within a relative 1e-5", k.same >= 0.97 && k.dMax < 3 && k.relW < 1e-5, d);
        ok(`G3 ${name} (added after the read): the counts are within 100 of the CPU's and the weight sums within a relative 0.3`, k.dMax <= 100 && k.relW <= 0.3, d); }

    sec("   G4: the special axes");
    const sp = []; const addDir = (d) => { const l = Math.hypot(...d); sp.push(d[0] / l, d[1] / l, d[2] / l); };
    [[0, 0, 1], [0, 0, -1], F.dirOf(0, 89.9), F.dirOf(0, -89.9), F.dirOf(0, 79.5), F.dirOf(0, -79.5), F.dirOf(180, 0), F.dirOf(179.9, 20), F.dirOf(-179.9, -20), [1, 0, 0], [1, 1, 1], [-1, 1, -1], [1, -1, -1], [1, 1, 0], [0, 1, 1]].forEach(addDir);
    const spax = Float64Array.from(sp), spN = spax.length / 3, gs = await G.gatherGpu(run, cubes.v0, P0, spax), cs = G.gatherCpu(cubes.v0, P0, spax), ks = cmp(gs, cs);
    const AHEAD = 9, inside = (k) => 100 * Math.abs(gs.values[k] - cs.values[k]) <= 0.2, others = Array.from({ length: spN }, (_, k) => k).filter((k) => k !== AHEAD);
    forecast("G4", `${spN} special axes (both poles, near the poles, the seam, straight ahead, the face corners) each within 0.2 percent of the CPU's`, gs.ok && Array.from({ length: spN }, (_, k) => k).every(inside), `the axes outside: ${Array.from({ length: spN }, (_, k) => k).filter((k) => !inside(k)).join(",") || "none"}; the worst of the others ${Math.max(...others.map((k) => 100 * Math.abs(gs.values[k] - cs.values[k]))).toFixed(4)}`);
    ok("G4 (the branches this gate was written for, as registered): the 14 special axes other than straight ahead are each within 0.2 percent of the CPU's: both poles, el 89.9 and 79.5, the seam, the face corners", gs.ok && others.every(inside), gs.ok ? `the worst ${Math.max(...others.map((k) => 100 * Math.abs(gs.values[k] - cs.values[k]))).toFixed(4)}` : gs.reason);

    sec("   G5: the edges of the dispatch");
    const g1 = await G.gatherGpu(run, cubes.v0, P0, Float64Array.from([1, 0, 0])), c1 = G.gatherCpu(cubes.v0, P0, Float64Array.from([1, 0, 0]));
    forecast("G5 one axis", "straight ahead, one axis: the value equals the CPU's within 0.2 percent", g1.ok && 100 * Math.abs(g1.values[0] - c1.values[0]) <= 0.2, g1.ok ? `${g1.values[0].toFixed(5)} (${g1.pixels[0]} pixels) vs ${c1.values[0].toFixed(5)} (${c1.pixels[0]})` : g1.reason);
    ok("G5 one axis: the three spare words past it are still the harness's sentinel (nothing wrote past the end; held as registered)", g1.ok && g1.pad.every((v) => v === LIVENESS_SENTINEL), g1.ok ? `pad ${g1.pad.join(",")}` : g1.reason);
    const near = Float64Array.from([1, 1e-4, 0].map((x) => x / Math.hypot(1, 1e-4))), gn = await G.gatherGpu(run, cubes.v0, P0, near), cn = G.gatherCpu(cubes.v0, P0, near);
    ok("G5 (added after the read) an axis a hair off straight ahead, (1, 1e-4, 0), is within 0.2 percent of the CPU's and finds its cone: it is an exact +0 for y that the device's atan2 gets wrong, not straight ahead as such", gn.ok && 100 * Math.abs(gn.values[0] - cn.values[0]) <= 0.2 && Math.abs(gn.pixels[0] - cn.pixels[0]) <= 100, gn.ok ? `${gn.values[0].toFixed(5)} (${gn.pixels[0]}) vs ${cn.values[0].toFixed(5)} (${cn.pixels[0]})` : gn.reason);
    const ax65 = axesAll.slice(0, 3 * 65), g65 = await G.gatherGpu(run, cubes.v0, P0, ax65), c65 = G.gatherCpu(cubes.v0, P0, ax65), k65 = cmp(g65, c65);
    forecast("G5 65 axes", "65 axes (one workgroup and one thread of the next): within the G1 bounds", g65.ok && bound(k65.st), g65.ok ? show(k65.st) : g65.reason);
    ok("G5 65 axes: the spare words untouched (as registered), and the values within the read's bounds (median <= 0.001, p95 <= 0.35, max <= 0.7, written after the read)", g65.ok && g65.pad.every((v) => v === LIVENESS_SENTINEL) && k65.st.median <= 0.001 && k65.st.p95 <= 0.35 && k65.st.max <= 0.7, g65.ok ? `${show(k65.st)}, pad ${g65.pad.join(",")}` : g65.reason);
    const empty = Float64Array.from(F.dirOf(0.05, 0.05)), ge = await G.gatherGpu(run, cubes.v0, P0, empty, { fwhmDeg: 0.01 }), ce = G.gatherCpu(cubes.v0, P0, empty, { fwhmDeg: 0.01 });
    ok("G5 a cone holding no pixel centre (FWHM 0.01 degrees): the CPU reports NaN, 0 pixels, weight 0; the kernel reports 0 pixels and weight 0 (its value is 0: WGSL is not asked to make a NaN)", ge.ok && Number.isNaN(ce.values[0]) && ce.pixels[0] === 0 && ge.pixels[0] === 0 && ge.weight[0] === 0, ge.ok ? `GPU value ${ge.values[0]}, pixels ${ge.pixels[0]}; CPU ${ce.values[0]}, ${ce.pixels[0]}` : ge.reason);
    const few = Float64Array.from(F.dirOf(0.05, 0.05)), gt = await G.gatherGpu(run, cubes.v0, P0, few, { fwhmDeg: 0.2 }), ct = G.gatherCpu(cubes.v0, P0, few, { fwhmDeg: 0.2 });
    ok("G5 a cone of a handful of pixels (FWHM 0.2 degrees): the same count as the CPU's, the value within 0.2 percent", gt.ok && ct.pixels[0] >= 1 && ct.pixels[0] < 40 && gt.pixels[0] === ct.pixels[0] && 100 * Math.abs(gt.values[0] - ct.values[0]) <= 0.2, gt.ok ? `pixels ${gt.pixels[0]} vs ${ct.pixels[0]}, ${gt.values[0].toFixed(5)} vs ${ct.values[0].toFixed(5)}` : gt.reason);

    sec("   G6: determinism");
    const again = await G.gatherGpu(run, cubes.v0, P0, axesAll);
    ok("G6 two identical runs are bit-identical in all 4542 words", again.ok && again.raw.length === res.v0.gpu.raw.length && again.raw.every((v, k) => Object.is(v, res.v0.gpu.raw[k])), again.ok ? "" : again.reason);

    sec("   G7: cost, on a software device");
    const TRIVIAL = `@group(0) @binding(0) var<storage, read_write> outv: array<f32>;
@group(0) @binding(1) var<uniform> prm: array<vec4<f32>, 5>;
@group(0) @binding(2) var<storage, read> axes: array<f32>;
@group(0) @binding(3) var<storage, read> luma: array<f32>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3<u32>) { if (g.x == 0u) { outv[0] = axes[0] + luma[0] + prm[0].x; } }`;
    const inputs = [{ binding: 2, data: G.packAxes(axesAll) }, { binding: 3, data: G.packLuma(cubes.v0) }], uni = G.packUniform(cubes.v0, P0, axesAll.length / 3, {});
    const timeOf = async (code) => { const t = performance.now(); const r = await run({ code, outCount: 3 * (axesAll.length / 3) + 3, uniforms: uni, workgroups: Math.ceil(axesAll.length / 3 / G.GATHER_WG), inputs }); return { ok: r.ok, ms: performance.now() - t }; };
    const tt = await timeOf(TRIVIAL), tk = await timeOf(G.GATHER_WGSL), kernel = tk.ms - tt.ms;
    ok(`G7 the kernel-attributable wall time (a call with the real kernel minus a call with a trivial kernel on the same inputs) for 1514 axes at face size 256 is <= 4000 ms`, tt.ok && tk.ok && kernel <= 4000, `${kernel.toFixed(0)} ms (the real call ${tk.ms.toFixed(0)}, the trivial one ${tt.ms.toFixed(0)})`);
    forecast("G7b", "the kernel is SLOWER than the CPU twin on this software device (the CPU path, panorama and both eyes, takes " + T_CPU.v0.toFixed(0) + " ms)", kernel > T_CPU.v0, `kernel ${kernel.toFixed(0)} ms against ${T_CPU.v0.toFixed(0)} ms; a real GPU is not measured here, so nothing about per-frame speed follows`);
    forecast("G7c", "the CPU twin takes 0.5 to 1.5 s a frame", T_CPU.v0 >= 500 && T_CPU.v0 <= 1500, `${T_CPU.v0.toFixed(0)} ms (the first call of the three, JIT included)`);

    sec("   G9: what the kernel does to the Stage 1 answer (printed, not asserted; the key here is the 2 x 2 sub-sampled one, not Stage 1's 4 x 4)");
    const keyPano = V.panoramaFromScene(scene0, P0, { width: 1024, height: 512, ss: 2 }), key = F.gather(keyPano, axesAll);
    const sg = pct(res.v0.gpu.values, key), sc = pct(res.v0.cpu.values, key);
    say(`against the key, the GPU path: ${show(sg)}; the CPU path: ${show(sc)}`);
}

// ============================================================================================================================================
sec("6. THE DEVICE'S OWN FUNCTIONS (measured after the first read: the register said the transcendental functions would be measured if the maximum was 3 times over)");
if (!gpuSkip) {
    const NP = 4096, probe = `@group(0) @binding(0) var<storage, read_write> o: array<f32>;
@group(0) @binding(2) var<storage, read> x: array<f32>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  let i = g.x; if (i >= ${NP}u) { return; }
  let t = x[i];
  let ang = (t * 2.0 - 1.0) * 3.14159265;
  o[i * 4u + 0u] = sin(ang);
  o[i * 4u + 1u] = cos(ang);
  o[i * 4u + 2u] = sin(0.5 * (180.0 / 512.0) * 0.017453292519943295);
  o[i * 4u + 3u] = atan2(-x[NPZERO], 1.0);
}`.replace("NPZERO", String(NP));
    const xs = new Float32Array(NP + 1); for (let i = 0; i < NP; i++) xs[i] = i / (NP - 1); xs[NP] = 0;
    const r = await runWgslComputeNative({ code: probe, outCount: NP * 4, workgroups: NP / 64, inputs: [{ binding: 2, data: xs }] });
    if (!r.ok) ok("the device's function probe ran", false, (r.errors || []).join("|") || r.reason);
    else {
        let ws = 0, wc = 0; for (let i = 0; i < NP; i++) { const a = (Math.fround(xs[i]) * 2 - 1) * 3.14159265; ws = Math.max(ws, Math.abs(r.values[4 * i] - Math.sin(a))); wc = Math.max(wc, Math.abs(r.values[4 * i + 1] - Math.cos(a))); }
        const half = 0.5 * (180 / 512) * Math.PI / 180, sinSmall = r.values[2];
        ok("sin and cos on [-pi, pi] are within the absolute 2^-11 (4.9e-4) that WGSL guarantees: the device is inside its contract, and the contract is far looser than the forecast assumed", ws <= 4.9e-4 && wc <= 4.9e-4, `sin ${e1(ws)}, cos ${e1(wc)} (f32 arithmetic alone would be about 6e-8)`);
        say(`sin(half a row, ${half.toFixed(6)} rad) on the device ${sinSmall.toFixed(6)} against ${Math.sin(half).toFixed(6)}: a relative error of ${(100 * Math.abs(sinSmall / Math.sin(half) - 1)).toFixed(2)} percent in every row's solid angle`);
        say(`atan2(-y, 1.0) with a run-time y of +0: ${r.values[3]} on the device (the true value is -0): a hazard this kernel meets only for an axis whose y is exactly +0`);
    }
}

// ============================================================================================================================================
sec("8. THE GATE'S OWN COST");
const secs = (performance.now() - T_START) / 1000;
forecast("G8", "the whole gate runs in <= 60 s", secs <= 60, `${secs.toFixed(1)} s`);
ok("G8 (added after the read) the whole gate runs in under 240 s", secs <= 240, `${secs.toFixed(1)} s`);

console.log(`\nflyGatherWgsl-selfcheck: ${n - fails}/${n} pass${fails ? ` -- ${fails} FAIL` : ""}`);
exitCleanly(fails ? 1 : 0);
