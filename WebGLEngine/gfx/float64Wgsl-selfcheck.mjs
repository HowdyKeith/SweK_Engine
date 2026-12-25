// WebGLEngine/gfx/float64Wgsl-selfcheck.mjs -- the gate for gfx/float64Wgsl.mjs (F64_WGSL, words64): float64 arithmetic on the card, bit for bit against
// this engine's own doubles. The outside witness is the machine's IEEE arithmetic; nothing here re-implements it.
// Built 2026-12-23 for Round H190.
// SABOTAGE LOG (2026-12-23, in scratch worktrees, each beside an unbroken control; 41 breaks, 39 red by name): rounding (ties, sticky bits, the last place), carries, signed zeros, subnormals, overflow, the exponent's edges, division's and
//   the root's last bit, Math.hypot's compensated sum, float32 to float64 and back, comparisons -> rows 3 to 6. words64 reading a view from its buffer's start got through -> row 1 now takes a view that does not start there.
//   TWO CHANGE NOTHING: a shift by 64 or more that returns zero without its sticky bit (the larger number's own low places are all zero there, so it is never at a tie and the lost bit cannot turn a rounding), and the length of three zeros worked out rather than returned (0 / 0 is 0 here, so it is 0 either way).
import { F64_WGSL, words64 } from "./float64Wgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "../tools/ship/headlessGpu.mjs";

let fails = 0; const ok = (name, pass, detail = "") => { if (!pass) fails++; console.log(`  ${pass ? "PASS" : "FAIL"} ${name}${detail ? "  -- " + detail : ""}`); };
console.log("float64Wgsl: float64 arithmetic for WGSL, on the numbers' bits");
ok("1. words64 is a float64's own two words, low first", (() => { const w = words64([1, -0, Math.PI]); return w[0] === 0 && w[1] === 0x3ff00000 && w[2] === 0 && w[3] === 0x80000000 && w[4] === 0x54442d18 && w[5] === 0x400921fb && Array.from(words64(Float64Array.of(3, -0, 1, 5).subarray(1, 3))).join() === "0,2147483648,0,1072693248"; })());
ok("2. no float32 arithmetic anywhere in it: a compiler may reorder that, not this", !/f32|f16/.test(F64_WGSL));

// ---- the operands: rows of (a, b, c), every kind of rounding there is
let seed = 190; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0); };
const F = new Float64Array(1), W = new Uint32Array(F.buffer), bits = (hi, lo) => { W[1] = hi; W[0] = lo; return F[0]; }, any = () => { for (;;) { const v = bits(rnd(), rnd()); if (Number.isFinite(v)) return v; } };
const near = (v, ulps) => { F[0] = v; const at = new BigInt64Array(F.buffer); at[0] += BigInt(ulps); return Number.isFinite(F[0]) ? F[0] : v; }, sign = () => (rnd() & 1 ? 1 : -1), unit = () => rnd() / 2 ** 32;
const rows = { "any bits at all": [], "close to each other": [], "a cloth's sizes": [], "exact halves": [], "the edges": [] };
for (let i = 0; i < 40000; i++) rows["any bits at all"].push([any(), any(), any()]);
for (let i = 0; i < 40000; i++) { const a = i % 2 ? any() : sign() * (1 + unit()) * 2 ** ((rnd() % 8) - 4), b = near(a, (rnd() % 9) - 4), t = b * 2 ** ((rnd() % 5) - 2); rows["close to each other"].push([a, (rnd() & 1 ? 1 : -1) * (i % 3 || !Number.isFinite(t) ? b : t), near(a, (rnd() % 2001) - 1000)]); }
for (let i = 0; i < 40000; i++) rows["a cloth's sizes"].push([sign() * unit() * 0.5, Math.fround(sign() * unit() * 10 ** (-(rnd() % 9))), i % 4 ? sign() * unit() : 1 / 300]);
for (let i = 0; i < 40000; i++) {   // odd 27-bit numbers multiply to 54 bits ending in 1; a unit and a half of its last place; a double midway between two float32s
    const p = (2 ** 26 + (rnd() >>> 7)) | 1, q = (2 ** 26 + (rnd() >>> 7)) | 1, k = 2 ** ((rnd() % 40) - 20), f = Math.fround((1 + unit()) * k), u = 2 ** Math.floor(Math.log2(f)) * 2 ** -24;
    rows["exact halves"].push(i % 4 === 0 ? [p * k, q, p * p] : i % 4 === 1 ? [k * (1 + (rnd() % 8) * 2 ** -52), sign() * k * 2 ** -53 * (1 + (rnd() % 3) * 2 ** -40), k * k] : i % 4 === 2 ? [sign() * (f + u), u, near(f + u, (rnd() % 3) - 1)] : [near(f + u, (rnd() % 3) - 1), -u, (rnd() % 4096 + 0.5) * 2 ** -149]);
}
const E = [0, 2 ** -1074, 3 * 2 ** -1074, 2 ** -1022 - 2 ** -1074, 2 ** -1022, 2 ** -1022 + 2 ** -1074, 2 ** -537, 2 ** -511, 1.5 * 2 ** -538, 2 ** -150, 2 ** -149, 1.5 * 2 ** -149, 2 ** -126, 2 ** -126 - 2 ** -150, 2 ** -126 - 2 ** -151, 2 ** -53, 2 ** -52, 0.5, 1 - 2 ** -53, 1, 1 + 2 ** -52, 1.5, 2, 3, 1 / 3, 300, 1 / 300, 2 ** 24 + 1, 2 ** 53 - 1, 2 ** 53, 2 ** 127, 2 ** 128 - 2 ** 104, 2 ** 128 - 2 ** 103, 2 ** 128 - 2 ** 103 - 2 ** 75, 2 ** 128, 2 ** 511, 2 ** 512, 2 ** 1023, Number.MAX_VALUE, Number.MAX_VALUE / 2];
for (const a of E) for (const b of E) for (const [s, t] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) rows["the edges"].push([s * a, t * b, a]);

const OPS = {
    dadd: ["dadd(a, b)", (a, b) => a + b], dsub: ["dsub(a, b)", (a, b) => a - b], dmul: ["dmul(a, b)", (a, b) => a * b],
    ddiv: ["ddiv(a, b)", (a, b) => (b === 0 && a === 0 ? null : a / b)],   // 0/0 has no finite answer and is the caller's to avoid
    dsqrt: ["dsqrt(vec2u(a.x, a.y & 0x7fffffffu))", (a) => Math.sqrt(Math.abs(a))], dhyp3: ["dhyp3(a, b, c)", (a, b, c) => Math.hypot(a, b, c)],
    dto: ["vec2u(dto(a), dto(b))", null], dfrom: ["dfrom(c.x)", null],
};
const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  rows 3 to 6 NOT RUN: " + skip);
else {
    configureVulkanIcd(); const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__f64gate = inst;
    const dev = await (await inst.requestAdapter()).requestDevice(), wrong = []; dev.onuncapturederror = (e) => wrong.push(e.error.message.slice(0, 300));
    const names = Object.keys(OPS), K = names.length, code = `${F64_WGSL}
@group(0) @binding(0) var<storage, read> x: array<vec2u>;
@group(0) @binding(1) var<storage, read_write> y: array<vec2u>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3u) {
    let i = g.x + 64u * 1024u * g.y; if (3u * i >= arrayLength(&x)) { return; } let a = x[3u * i]; let b = x[3u * i + 1u]; let c = x[3u * i + 2u];
${names.map((n, k) => `    y[${K}u * i + ${k}u] = ${OPS[n][0]};`).join("\n")}
}`;
    const module = dev.createShaderModule({ code }), pipe = dev.createComputePipeline({ layout: "auto", compute: { module, entryPoint: "main" } }), U = G.GPUBufferUsage;
    const run = async (list) => {
        const n = list.length, input = new Float64Array(3 * n); list.forEach((r, i) => input.set(r, 3 * i));
        const x = dev.createBuffer({ size: 24 * n, usage: U.STORAGE | U.COPY_DST }), y = dev.createBuffer({ size: 8 * K * n, usage: U.STORAGE | U.COPY_SRC }), out = dev.createBuffer({ size: 8 * K * n, usage: U.COPY_DST | U.MAP_READ });
        dev.queue.writeBuffer(x, 0, input); const enc = dev.createCommandEncoder(), p = enc.beginComputePass(); p.setPipeline(pipe); p.setBindGroup(0, dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [x, y].map((buffer, binding) => ({ binding, resource: { buffer } })) }));
        const g = Math.ceil(n / 64); p.dispatchWorkgroups(Math.min(1024, g), Math.ceil(g / 1024)); p.end(); enc.copyBufferToBuffer(y, 0, out, 0, 8 * K * n); dev.queue.submit([enc.finish()]);
        await out.mapAsync(G.GPUMapMode.READ); const got = new Uint32Array(out.getMappedRange().slice(0)); for (const b of [x, y, out]) b.destroy(); return { input: words64(input), got };
    };
    const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer), of32 = (u) => { u32[0] = u; return f32[0]; }, bad = Object.fromEntries(names.map((n) => [n, 0])), count = { ...bad }, first = {};
    for (const [kind, list] of Object.entries(rows)) {
        const { input, got } = await run(list);
        list.forEach(([a, b, c], i) => names.forEach((n, k) => {
            const at = 2 * (K * i + k), lo = got[at], hi = got[at + 1]; let want;
            if (n === "dto") { f32[0] = a; const p = u32[0]; f32[0] = b; want = [p, u32[0]]; }
            else { const v = n === "dfrom" ? of32(input[6 * i + 4]) : OPS[n][1](a, b, c); if (v === null || Number.isNaN(v) || (n === "dfrom" && !Number.isFinite(v))) return; F[0] = v; want = [W[0], W[1]]; }
            count[n]++; if (lo !== want[0] || hi !== want[1]) { bad[n]++; first[n] ??= `${kind}: ${n}(${a}, ${b}, ${c}) gave ${hi.toString(16)}:${lo.toString(16)}, not ${want[1].toString(16)}:${want[0].toString(16)}`; }
        }));
    }
    const say = (n) => first[n] || `${count[n]} results`;
    ok("3. sums and differences are the machine's own, bit for bit", bad.dadd + bad.dsub === 0 && count.dadd > 160000, [say("dadd"), say("dsub")].join("; "));
    ok("4. products and quotients too, subnormal, infinite and exactly halfway ones among them", bad.dmul + bad.ddiv === 0 && count.ddiv > 160000, [say("dmul"), say("ddiv")].join("; "));
    ok("5. square roots, and the length of three numbers as Math.hypot gives it here", bad.dsqrt + bad.dhyp3 === 0 && count.dhyp3 > 160000, [say("dsqrt"), say("dhyp3")].join("; "));
    ok("6. to float32 as Math.fround rounds, and back", bad.dto + bad.dfrom === 0 && count.dfrom > 150000, [say("dto"), say("dfrom")].join("; "));
    ok("7. the card raised no error", wrong.length === 0, wrong.join(" | "));
}
console.log(fails ? `${fails} FAILED` : "all checks pass");
exitCleanly(fails ? 1 : 0);
