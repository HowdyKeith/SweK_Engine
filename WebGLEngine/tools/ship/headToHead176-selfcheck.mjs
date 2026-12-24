// WebGLEngine/tools/ship/headToHead176-selfcheck.mjs -- gate for Round H176 (brain/HEAD_TO_HEAD.md) and for
// physics/learned/nedoWgslTiled.mjs, NeDO Web Sim's tiled network kernel. Rows 1-6 touch no GPU; row 7 runs the kernel headless.
// Sabotaged 2026-12-22 in scratch worktrees, 16 ways, each red by row number:
//   kernel: encoder row stride 25 -> 24 (7, 7b, 7c); one MLP slice dropped (7, 7b, 7c); weights not transposed (3, 7, 7b, 7c); the pool
//   counts rows past n (7, 7b, 7c); the pool skips the last tile (7c); neighbour mean of h0, not norm1 (7, 7b, 7c); the residual dropped
//   (7, 7b, 7c); output norm with norm2's weights (7, 7b, 7c); tiles rounded down (4, 7, 7c). The log scale's floor removed got through
//   at first: no case reached the floor. Row 7d was added for it and catches it.
//   library: accuracy bar 2e-4 (1, 2b); 2X at any gain (1, 2); verdict read at 21 (1, 2); sheets' step count unchecked (2b); a NaN
//   accuracy passes (2b); FUSED and TILED swapped in the timing (6b).
// 2026-12-22, rows 2c, 6c added; sheetSteps' shadow run on the first network [6c], its worst never kept [6c]: red by name.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead176.mjs";
import * as T from "../../physics/learned/nedoWgslTiled.mjs";
import { loadWeights, forward, meshGraph } from "../../physics/learned/nedoNet.mjs";
import { sheetInput } from "./headToHead119.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "  -- " + d : ""}`); if (!c) fails++; };
const load = (stem) => { const d = path.join(ENG, "physics/learned/nedo"); return { manifest: JSON.parse(fs.readFileSync(path.join(d, stem + ".manifest.json"), "utf8")), bytes: new Uint8Array(fs.readFileSync(path.join(d, stem + ".f32.bin"))) }; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), i0 = reg.indexOf("## Round H176, REGISTERED"), j0 = reg.indexOf("\n## ", i0 + 5), sec = i0 < 0 ? "" : reg.slice(i0, j0 > 0 ? j0 : undefined);
ok("1 the registration's numbers are the library's", ["**2e-5**", "**1e-5**", "**1e-6 m**", "**5e-6 m**", "150 steps", "0.5 x FUSED", "at most 0.9", "574f9d9"].every((x) => sec.includes(x))
   && JSON.stringify([H.TOL, H.SIDES, H.AT, H.TWICE, H.FASTER, H.STEPS, H.REPS, H.WARMUP]) === '[{"update":0.00002,"logScale":0.00001,"step":0.000001,"sheet":0.000005},[21,41,81,161],81,0.5,0.9,150,20,3]');

// 2: checks and verdict on a hand reading.
const good = () => ({ adapter: "nvidia / pascal / D3D12", accuracy: Array.from({ length: 7 }, (_, i) => ({ case: "c" + i, update: 2e-5, logScale: 1e-5 })), solver: { hang: [0, 1e-6, 0] }, repeat: Array.from({ length: 7 }, () => ({ same: true })),
    sheets: [["HANG", 10], ["DRAPE", 10], ["TWIST", 20]].map(([scene, iterations]) => ({ scene, iterations, steps: 150, worst: 5e-6, worstStep: 3, finite: true })), timing: H.SIDES.map((side) => ({ side, n: side * side, fused: 10, tiled: 5, ratio: 0.5 })) });
const V = (f) => { const r = good(); f(r); return H.verdictOf(r); }, at81 = (t) => (r) => { r.timing[2].tiled = t; };
ok("2 the verdict reads 81 x 81 only: 0.5 is 2X FASTER, 0.51 and 0.9 FASTER, 0.91 NOT FASTER", V(() => {}) === "2X FASTER" && V(at81(5.1)) === "FASTER" && V(at81(9)) === "FASTER" && V(at81(9.1)) === "NOT FASTER" && V((r) => { r.timing[0].tiled = 99; r.timing[3].tiled = 99; }) === "2X FASTER");
const bad = [[1, (r) => { r.adapter = "google / swiftshader"; }], [2, (r) => { r.accuracy[6].update = 2.1e-5; }], [2, (r) => { r.accuracy[0].logScale = 1.1e-5; }], [2, (r) => { r.accuracy.pop(); }], [2, (r) => { r.accuracy[1].update = NaN; }], [3, (r) => { r.solver.hang[1] = 1.1e-6; }], [3, (r) => { r.solver = {}; }],
    [4, (r) => { r.sheets[2].worst = 5.1e-6; }], [4, (r) => { r.sheets.pop(); }], [4, (r) => { r.sheets[0].steps = 149; }], [4, (r) => { r.sheets[1].finite = false; }], [4, (r) => { r.sheets[1].iterations = 5; }], [5, (r) => { r.repeat[3].same = false; }], [6, (r) => { r.timing[1].fused = 0; }]];
ok("2b each check fails alone, by number, and the verdict is then NOT WEIGHED", bad.every(([id, f]) => V(f).startsWith(`NOT WEIGHED (${id};`)), bad.filter(([id, f]) => !V(f).startsWith(`NOT WEIGHED (${id};`)).map(([id]) => id).join());

// 3: the weight packing, value for value, against its definition.
const R = load("nedo-2026-12-08"), P = T.packTiled(R.manifest, R.bytes), src = new Float32Array(R.bytes.buffer.slice(R.bytes.byteOffset, R.bytes.byteOffset + R.bytes.byteLength)), offOf = (n) => R.manifest.tensors.find((t) => t.name === n).offset;
const cell = (key, name, I, wide, o, k) => { const s = Math.floor(o / 96); return P.data[4 * P.at[key + "_W"] + (s * I + k) * wide + (o - 96 * s)] === src[offOf(name + ".weight") + o * I + k]; };
const all = (key, name, I, O, wide = 96) => { for (let o = 0; o < O; o++) { if (P.data[4 * P.at[key + "_B"] + o] !== src[offOf(name + ".bias") + o]) return false; for (let k = 0; k < I; k++) if (!cell(key, name, I, wide, o, k)) return false; } return true; };
ok("3 every weight lands where the kernel reads it: input rows, 96-wide slices, 3-wide outputs padded to 4", all("ENC0", "input_encoder.0", 9, 96) && all("ENC2", "input_encoder.2", 96, 96) && all("PROJ", "blocks.0.projection", 96, 96) && all("MLP0", "blocks.0.mlp.0", 96, 384) && all("MLP2", "blocks.0.mlp.2", 384, 96) && all("DIR0", "direction_head.0", 96, 96) && all("DIR2", "direction_head.2", 96, 3, 4) && all("SCA0", "scale_head.0", 96, 96) && all("SCA2", "scale_head.2", 96, 3, 4));
ok("4 grids: one workgroup per 32 vertices, rounded up, and never past 65,535 a side; the scratch holds a slot per tile", JSON.stringify([T.tiledGrid("tile", 1), T.tiledGrid("tile", 32), T.tiledGrid("tile", 33), T.tiledGrid("tile", 32 * 65536), T.tiledGrid("one", 999)]) === "[[1,1],[1,1],[2,1],[32768,2],[1,1]]" && T.scratchFloats(33) === 99 + 8 + 192 && T.stateVec4s(33) === 1584);
const code = T.nedoKernelTiled(R.manifest, P.at), notice = fs.readFileSync(path.join(ENG, "physics/learned/nedo/NOTICE"), "utf8");
ok("5 no atomics in the kernel; at most 8 storage buffers; workgroup memory under WebGPU's 16,384 bytes; the port is credited in the file and in NOTICE", !/atomic/.test(code) && (code.match(/var<storage/g) || []).length <= 8 && 4 * 288 + 16 * 128 + 16 * 400 <= 16384 && /NeDO Web Sim/.test(code) && /scottstts\/NeDO-Web-Sim/.test(notice) && /574f9d9/.test(notice));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead176Cmd.mjs"), "utf8");
ok("6 the command has no exports, refuses a software adapter without --allow-software, and only a smoke may shorten the round", !/^export /m.test(cmd) && /!H\.adapterIsHardware\(name\) && !SMOKE/.test(cmd) && /i >= 0 && SMOKE \? args\[i \+ 1\] : d/.test(cmd));
{ // 6b timing: FUSED and TILED land under their own names
    let t = 0; const f = (d) => () => new Promise((r) => setImmediate(() => { t += d; r(); })), x = await H.timingAt(f(4), f(1), 21, 3, 1, () => t);
    ok("6b timingAt names FUSED's and TILED's medians the right way round", x.fused === 4 && x.tiled === 1 && x.ratio === 0.25, JSON.stringify(x));
}

{ const said = H.report(good()); ok("2c the report has a line per side and check and ends on the verdict; without a reading it says NOT RUN", said.length === 1 + H.SIDES.length + 6 + 1 && said.at(-1) === "VERDICT 2X FASTER" && /^NOT RUN: x$/.test(H.report({ notRun: "x" })[1])); }
{ // 6c a sheet stepped by one network with the other shadowing it
    const W = loadWeights(R.manifest, R.bytes), js = async (i, p, g) => forward(W, i, p, g), off = async (i, p, g) => { const o = forward(W, i, p, g); return { ...o, update: o.update.map((v, q) => (q === 30 ? v + 1e-4 : v)) }; };
    const same = await H.sheetSteps("HANG", js, js, 2), odd = await H.sheetSteps("HANG", off, js, 2);
    ok("6c sheetSteps reads zero between a network and itself, and sees one coordinate off", same.worst === 0 && same.worstStep === -1 && same.steps === 2 && same.iterations === 10 && same.finite && odd.worst > 1e-6 && odd.worstStep >= 0, `off by ${odd.worst.toExponential(1)} m`); }
const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  7 not run: " + skip);
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h176gate = inst;
    const dev = await (await inst.requestAdapter()).requestDevice(), fx = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/nedo-fixtures.json"), "utf8"));
    for (const [label, w] of [["released", R], ["Greener's", load("nedo-h114-greener")]]) {
        const net = T.makeNedoGpuTiled(dev, { ...w, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage }), call = (i, p, g) => net.forward(i, p, g), W = loadWeights(w.manifest, w.bytes);
        const a = await H.accuracy(fx, W, call, [21]), rep = await H.repeatable(fx, call, [21]), worst = Math.max(...a.map((c) => c.update)), ls = Math.max(...a.map((c) => c.logScale));
        ok(`7 ${label} weights: 3 fixtures and the 21 x 21 sheet within the round's bars of the float64 port, and the same bits twice`, a.length === 4 && worst <= H.TOL.update && ls <= H.TOL.logScale && rep.every((x) => x.same), `update ${worst.toExponential(2)}, log scale ${ls.toExponential(2)}`);
        if (label === "released") {
            const s = await H.steps3(fx, W, call), m = Math.max(...Object.values(s).flat());
            ok("7b H98's solver steps stay within 1e-6 m of the float64 solver", m <= H.TOL.step, m.toExponential(2) + " m");
            // a mesh that ends one vertex into a tile, with a pinned vertex there: the last tile's empty rows and the pool must ignore what is not a vertex
            const n = 33, edges = Array.from({ length: 32 }, (_, i) => [i, i + 1]).flat(), g = meshGraph(n, edges), rnd = (k) => Array.from({ length: 3 * n }, (_, i) => Math.sin(k * 7.13 + i * 1.7)), pinned = Array.from({ length: n }, (_, i) => i === 32), inp = { gradient: rnd(1), lastGradient: rnd(2), lastUpdate: rnd(3).map((v) => v * 1e-3), logScale: [-6, -7, -5] };
            await call(sheetInput(21).input, sheetInput(21).pinned, sheetInput(21).graph);
            const js = forward(W, inp, pinned, g), gp = await call(inp, pinned, g), big = Math.max(...js.update.map(Math.abs)), e = Math.max(...js.update.map((v, i) => Math.abs(v - gp.update[i]))) / big, el = Math.max(...js.logScale.map((v, q) => Math.abs(v - gp.logScale[q])));
            ok("7c 33 vertices, one into the second tile and pinned, right after a larger mesh: within the same bars", e <= H.TOL.update && el <= H.TOL.logScale, `update ${e.toExponential(2)}, log scale ${el.toExponential(2)}`);
            // the log scale's floor (-20): a history already at it must come out at it, not below
            const lo = { ...inp, logScale: [-21, -20, -19.9] }, jl = forward(W, lo, pinned, g), gl = await call(lo, pinned, g);
            ok("7d a log scale at the -20 floor stays on it, as the float64 port's does", jl.logScale.some((v) => v === -20) && jl.logScale.every((v, q) => Math.abs(v - gl.logScale[q]) <= H.TOL.logScale), `port ${jl.logScale.map((v) => v.toFixed(3))}, kernel ${gl.logScale.map((v) => v.toFixed(3))}`);
        }
        net.destroy();
    }
}
const resF = path.join(ENG, "brain/rig-results/head-to-head176.json");
if (!fs.existsSync(resF)) console.log("  ----  8 not run: no result yet");
else { const r = JSON.parse(fs.readFileSync(resF, "utf8")); ok("8 the recorded result re-grades to its own checks and verdict", !!r.accuracy && JSON.stringify(H.checks(r)) === JSON.stringify(r.checks) && H.verdictOf(r) === r.verdict, r.verdict); }
console.log(fails ? `[h176] ${fails} FAILED` : "[h176] all checks pass");
exitCleanly(fails ? 1 : 0);
