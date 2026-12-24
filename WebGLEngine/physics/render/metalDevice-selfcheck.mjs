// physics/render/metalDevice-selfcheck.mjs -- coloured metals on the graphics card (brain/METAL_FRESNEL_WIP.md part 3, 2026-12-23): the
// reflectance alone on the device, whole pictures against the CPU tracer with the same random numbers, and what is refused. One pass a channel.
// Run: node physics/render/metalDevice-selfcheck.mjs     (SWEK_METAL_TIME=1 also times a pass: forecast N3)
// SABOTAGE, 27, each in a copy, restored and compared by checksum, all red: M1 to M3 the curves (absorption without its square, one polarisation twice, no dip in the tint), M4 the flat form a curve, M5, M6 the kept share: section 2 (and the pictures) |
//   M7, M8 a white metal under the lamp or on the bounce, M9, M10 a white compensation in either, M11 the angle to the surface in place of the facet's, M22 the CPU's scene without the metal: D3 | M12 to M14 a colour that ignores the channel, M15 the second number positive, M21 an instance's metal lost: the record |
//   M16 to M20 the refusals | M23 the metal shader always on: D1 | M24, M25 in metalFresnel-selfcheck | M26 no metal sent through the metal curve WAS 0 RED: with no absorption the metal's formula IS the glass one, so a white mirror cannot tell; a glass-like surface can, in the last bits, and is in the row since | M27 the offset row
// SABOTAGE of the floor under D3's scatter (2026-12-24), each in a copy, restored and compared by checksum: R1 the floor ten times higher, R2 no floor, R4 the limit 40: the score's row | R3 the scatter ignored: D3 | R5 the default start offset, M7 to M10 again, the metal 1 percent too dark: D3, at the
//   same score with the floor and without | 0 RED, with the floor and without: the metal 0.2 percent too dark in the pictures, the kept share 2 percent low. D3 cannot see those.
"use strict";
import * as C from "./conductorFresnel.mjs";
import * as R from "./rtPipeline.mjs";
import { buildTable } from "./energyCompensation.mjs";
import { headlessGpuSkipReason, runWgslComputeNative, exitCleanly } from "../../tools/ship/headlessGpu.mjs";

let n = 0, fails = 0;
const ok = (name, c, d) => { n++; if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${name}${d ? "   " + d : ""}`); }, threw = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const THREE = [0, 1, 2], T = buildTable(0.4), V = { w: 24, h: 18, eye: [0.2, 0.9, 5], look: [0.1, 0, 0], up: [0, 1, 0], fovDeg: 42 };
const LAMP = R.sbtRecord({ centre: [1.2, 3.2, 1.6], radius: 0.8, hit: "lambertian", albedo: 0, emit: [9, 7, 4] }), BALL = R.sbtRecord({ centre: [1.6, -0.2, 0], radius: 0.8, hit: "lambertian", albedo: [0.7, 0.3, 0.2] });
const metal = (m, comp = false, o = {}) => R.sbtRecord({ centre: [-0.6, 0, 0], radius: 1, hit: "microfacet", roughness: 0.4, ...(comp ? { msTable: T } : {}), ...m, ...o });

// 2026-12-24 (METAL_FRESNEL_WIP.md part 3b, agreed by Keith): both sides use the same random numbers, so the scatter is rounding; a card that rounds better than the software device D3 was read on scored WORSE (an Intel: 7.69 for an error of 2.9e-5).
// The scatter is never taken as less than the registered read's. The limit of 4 did not move.
const READ_SE = 9.1e-5, LIMIT = 4, score = (mean, se) => Math.abs(mean) / Math.max(se, READ_SE);

console.log("\n1. off, and refused");
{
    const old = [{}, { nee: true }, { microfacet: "bsdf" }, { microfacet: "mis", nee: true, msComp: true }, { rgb: true }, { envMap: true, microfacet: "nee" }].map((o) => R.pipelineWgsl(o)), U = R.pipelineUniforms([metal({}), BALL, LAMP], { microfacet: "bsdf" });
    ok("D1 without `metals` no shader has a word of it, and a record of a white mirror is [2, roughness, 0, 0] as it was (all 4096 option sets were compared with the old module when this was built: no difference)", old.every((s) => !/rtMetal|rtReflect|rtKept|vec3<f32>\(fract/.test(s) && !/envMap channel|k > 0/.test(s)) && [...U.slice(64, 68)].map((v) => +v.toFixed(6)).join() === "2,0.4,0,0" && [...U.slice(68, 72)].map((v) => +v.toFixed(6)).join() === "0,0.7,0,0");
    const G = C.metalMaterial("gold"), pack = (m, o) => () => R.pipelineUniforms([metal(m), BALL, LAMP], { microfacet: "bsdf", ...o });
    ok("D5 refused by name: no `metals`; three colours and no channel; a channel beside rgb, or that is none; metals without microfacet", threw(pack(G, {}), /needs `metals: true`/) && threw(pack(G, { metals: true }), /pass `channel`/) && threw(() => R.pipelineUniforms([BALL], { rgb: true, channel: 1 }), /already carries three/) && threw(pack(G, { metals: true, channel: 3 }), /channel is 0, 1 or 2/) && threw(() => R.pipelineWgsl({ metals: true }), /needs microfacet/));
    ok("D5 refused by name: a metal that is a lamp, on a plain record, with an ior, without a tint's F0; a mesh's and an instance's metal too", threw(() => R.pipelineUniforms([metal(G, false, { emit: 1 })], { microfacet: "bsdf", metals: true, channel: 0 }), /also a lamp/) && threw(() => R.sbtRecord({ hit: "lambertian", ...G }), /belong to a microfacet/) && threw(() => metal({ ...G, ior: 1.5 }), /no `ior`/) && threw(() => metal({ tint82: 1 }), /needs F0/) && threw(() => R.meshSbtBuffer([metal(G)]), /needs `metals: true`/) && threw(() => R.instanceBuffer([{ transform: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], hit: "microfacet", roughness: 0.4, ...G }]), /needs `metals: true`/));
    ok("D3's score: the registered read is 0.8 as it was, the laptop's exact picture passes, and a mean 5e-4 off is red however small the scatter; so is a grey ball that shadows itself (0.91415 for 0.91920)", Math.abs(score(7.3e-5, 9.1e-5) - 0.8) < 0.01 && score(-2.9e-5, 3.8e-6) < 0.33 && score(5e-4, 1e-9) > LIMIT && score(-5e-4, 3.8e-6) > LIMIT && score(0.91415 - 0.91920, 4.3e-4) > LIMIT && score(1, 0.2) > LIMIT);
    const g = C.METALS.gold, rec = (m, channel) => [...R.meshSbtBuffer([metal(m)], { metals: true, channel })], f = Math.fround, F0 = C.metalMaterial("gold", "flat").F0;
    ok("the record: the form's fraction, the roughness, the second number negative, the first; each channel its own; the lamp's and the ball's colours by channel too", THREE.every((k) => rec(G, k).join() === [2.25, f(0.4), f(-g.kappa[k]), f(g.eta[k])].join() && rec({ F0, tint82: [1, 0.9, 0.8] }, k).join() === [2.5, f(0.4), f(-[1, 0.9, 0.8][k]), f(F0[k])].join() && rec({ F0 }, k).join() === [2.75, f(0.4), 0, f(F0[k])].join()) && (() => { const u = R.pipelineUniforms([LAMP, BALL], { channel: 2 }); return u[66] === 4 && u[69] === f(0.2); })() && R.instanceBuffer([{ transform: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], hit: "microfacet", roughness: 0.4, ...G }], { metals: true, channel: 1 })[12] === 2.25);
}

const why = headlessGpuSkipReason();
if (why) { console.log("  ----  sections 2 and on NOT RUN: " + why); await exitCleanly(fails ? 1 : 0); }
console.log("\n2. the reflectance alone");
{
    const rows = []; for (const name of Object.keys(C.METALS)) for (const k of THREE) for (const [form, m, tint] of [["exact", C.metalMaterial(name)], ["tint", { F0: C.metalMaterial(name, "flat").F0, tint82: C.METALS[name].eta.map((e, i) => C.fitF82(e, C.METALS[name].kappa[i]).tint) }], ["flat", C.metalMaterial(name, "flat")]]) for (let i = 0; i <= 64; i++) rows.push({ m, k, form, mu: i / 64, name });
    const recs = rows.map((r) => { const v = R.meshSbtBuffer([metal(r.m)], { metals: true, channel: r.k }); return [v[0] - 2, v[3], -v[2], r.mu]; });
    const g = await runWgslComputeNative({ code: R.metalProbeWgsl(rows.length), outCount: rows.length * 2, inputs: [{ binding: 6, data: Float32Array.from(recs.flat()) }], workgroups: Math.ceil(rows.length / 64) });
    ok("the probe runs", g.ok, g.reason); const of = new Map(), colour = (r) => { if (!of.has(r.m)) of.set(r.m, C.metalColour(r.m)); return of.get(r.m); };
    let worst = 0, at = "", kept = 0; rows.forEach((r, i) => { const c = colour(r), e = Math.abs(g.values[2 * i] - c.at(r.mu)[r.k]); if (e > worst) { worst = e; at = `${r.name} ${"RGB"[r.k]} ${r.form} at ${r.mu}`; } kept = Math.max(kept, Math.abs(g.values[2 * i + 1] - C.scatterColour(c.average[r.k], 0.8))); });
    ok("D2 reads as registered-and-read (HELD): 12 metal channels, three forms, 65 angles, within 2e-5 of the module", worst <= 2e-5, `worst ${worst.toExponential(1)} (${at}); N1 said under 5e-6: ${worst < 5e-6 ? "right" : "wrong"}`);
    ok("the share of the compensation a metal keeps: the shader's 8 Gauss points against the module's 256, within 1e-3", kept < 1e-3, kept.toExponential(1));
}

console.log("\n3. whole pictures against the CPU tracer, the same random numbers");
const gpu = async (scene, { direct = "bsdf", comp = false, metals = true, channel = 0, spp = 64, seed = 7, view = V, eps = 1e-4 } = {}) => {
    const o = { microfacet: direct, nee: direct !== "bsdf", msComp: comp, metals }, r = await runWgslComputeNative({ code: R.pipelineWgsl(o), outCount: view.w * view.h, uniforms: R.pipelineUniforms(scene, { spp, seed, view, eps, microfacet: direct, msComp: comp, metals, channel }), inputs: comp ? R.msTableInputs(T) : null, workgroups: Math.ceil(view.w * view.h / 64) });
    if (!r.ok) throw new Error("the device: " + r.reason + " " + JSON.stringify(r.errors).slice(0, 400)); return Float64Array.from(r.values);
};
const GOLD = C.metalMaterial("gold"), AL = { F0: C.metalMaterial("aluminium", "flat").F0, tint82: C.METALS.aluminium.eta.map((e, i) => C.fitF82(e, C.METALS.aluminium.kappa[i]).tint) }, byte = (v) => Math.round(255 * Math.min(1, Math.max(0, v / 2)) ** (1 / 2.2));
{
    let asRegistered = 0, worst = 0, at = "", px = 0, close = 0, seen = 0; const cases = [["gold", GOLD], ["copper", C.metalMaterial("copper")], ["aluminium, tint", AL], ["gold, flat", C.metalMaterial("gold", "flat")]];
    for (const [name, m] of cases) for (const comp of [false, true]) for (const direct of ["bsdf", "nee", "mis"]) {
        const scene = [metal(m, comp), BALL, LAMP], cpu = R.renderSbtCpu(scene, { spp: 64, seed: 7, view: V, rgb: true, nee: direct !== "bsdf", direct });
        for (const k of THREE) {
            const g = await gpu(scene, { direct, comp, channel: k }), d = Array.from(g, (v, i) => v - cpu[3 * i + k]), mean = d.reduce((a, b) => a + b, 0) / d.length, se = Math.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / (d.length - 1) / d.length), z = score(mean, se), raw = Math.abs(mean) / Math.max(se, 1e-9); asRegistered = Math.max(asRegistered, raw);
            seen++; if (z > worst) { worst = z; at = `${name}, ${direct}${comp ? ", compensated" : ""}, ${"RGB"[k]}: ${mean.toExponential(1)} +- ${se.toExponential(1)}`; } g.forEach((v, i) => { px++; if (Math.abs(byte(v) - byte(cpu[3 * i + k])) <= 1) close++; });
        }
    }
    ok("D3 reads as registered-and-read (HELD): four metals, three light strategies, with and without the compensation, three channels: the mean within 4 standard errors of the CPU's, the error never taken as less than the registered read's 9.1e-5", worst <= LIMIT && seen === 72, `worst ${worst.toFixed(2)} (${at}); as registered, with no floor under the scatter: ${asRegistered.toFixed(2)}, ${asRegistered <= LIMIT ? "holds" : "does NOT hold on this card"}`);
    ok("N2 reads as registered-and-read: the share of pixels within 1 of 255 of the CPU's (forecast 99 percent)", close / px > 0.9, `${(100 * close / px).toFixed(3)} percent, ${close} of ${px}`);
}
{
    const same = (a, b) => a.every((v, i) => v === b[i]), run = async (m, o) => { const out = []; for (const k of THREE) out.push(await gpu([metal(m, true), R.sbtRecord({ ...BALL, albedo: 0.5 }), R.sbtRecord({ ...LAMP, emit: 6 })], { direct: "mis", comp: true, channel: k, ...o })); return out; }, grey = await run({ metal: { eta: 1.2, kappa: 3 } }), gold = await run(GOLD);
    ok("D4 a grey metal gives three pictures that do not differ in a byte; gold three that do, red the brightest and blue the darkest", same(grey[0], grey[1]) && same(grey[1], grey[2]) && !same(gold[0], gold[1]) && !same(gold[1], gold[2]) && (() => { const s = gold.map((g) => g.reduce((a, b) => a + b, 0)); return s[0] > s[1] && s[1] > s[2]; })());
    const both = async (m) => { const w = metal(m), one = await gpu([w, BALL, LAMP], { direct: "mis", channel: 1 }), off = await gpu([w, R.sbtRecord({ ...BALL, albedo: 0.3 }), R.sbtRecord({ ...LAMP, emit: 7 })], { direct: "mis", metals: false }); return same(one, off); };
    ok("a scene with no metal in it, a white mirror or a glass-like one (ior 1.5), is the same picture through the `metals` shader and the old one, to the byte", await both({}) && await both({ ior: 1.5 }));
}
{
    const grey = [R.sbtRecord({ centre: [0, 0, 0], radius: 1, hit: "lambertian", albedo: 0.5 })], mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, cpu = mean(R.renderSbtCpu(grey, { spp: 64, seed: 7, view: V })), fine = mean(await gpu(grey, { metals: false })), tiny = mean(await gpu(grey, { metals: false, eps: R.EPS }));
    ok("found on the way, older than this round: with the pipeline's default start offset (1e-6, the tracer's own) a plain grey ball partly shadows itself in 32-bit numbers and is drawn too dark; with 1e-4, which every picture here uses, it is the CPU's", Math.abs(fine - cpu) < 1e-4 && cpu - tiny > 1e-3, `CPU ${cpu.toFixed(5)}, 1e-4 ${fine.toFixed(5)}, 1e-6 ${tiny.toFixed(5)}`);
}
if (process.env.SWEK_METAL_TIME === "1") {
    const view = { ...V, w: 320, h: 240 }, one = async (m, metals) => { const t = performance.now(); await gpu([metal(m), BALL, LAMP], { direct: "mis", metals, channel: 1, view, spp: 16 }); return performance.now() - t; }, a = [], b = [], med = (v) => v.sort((x, y) => x - y)[v.length >> 1]; await one({}, false); await one(GOLD, true);
    for (let i = 0; i < 15; i++) { a.push(await one({}, false)); b.push(await one(GOLD, true)); } console.log(`  N3 (medians of 15 alternating passes, 320 by 240, 16 samples, set-up included): white mirror ${med(a).toFixed(0)} ms, gold ${med(b).toFixed(0)} ms, ${(100 * (med(b) / med(a) - 1)).toFixed(1)} percent more`);
}
console.log(fails ? `\n[metalDevice-selfcheck] ${fails} of ${n} FAILED` : `\n[metalDevice-selfcheck] all ${n} passed`);
await exitCleanly(fails ? 1 : 0);
