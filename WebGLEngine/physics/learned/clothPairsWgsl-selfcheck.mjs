// WebGLEngine/physics/learned/clothPairsWgsl-selfcheck.mjs -- the cloth's self-contact gradient in WGSL (item 2, stage A)
// ---------------------------------------------------------------------------------------------------------------
// Guards physics/learned/clothPairsWgsl.mjs against clothTerms (physics/xpbd/clothSelfContact.mjs), float64, one pair
// at a time, over hand-built pairs that reach each branch: vertex-triangle inside / edge / corner; edge-edge general,
// clamped (s), clamped at either end of edge 2 (t = 1, t = 0) and near-parallel; friction under and over its eps. Both gradients: "nedo" (load and normal held) and
// "exact" (friction differentiated through everything -- dual numbers here, the complex step there).
// Measured on SwiftShader 2026-12-16: whole gradient 2.3e-6 of the pair's largest component; the friction part alone
// 5.3e-6 of its own largest. The bounds below are 1e-5 and 5e-5.
// SABOTAGES (scratch copy, 2026-12-16):
//   P1 dsq's derivative a.y / r (not / 2r)                       -> rows 3 and 4 red                              RED
//   P2 exact friction returns g (contact only)                     -> rows 3 and 4 red                              RED
//   P3 nedo friction's der without the (2 - ratio) under eps        -> rows 2 and 4 red                              RED
//   P4 eeClosestD: tI > 1 branch keeps t = tI                       -> 0 red at first: no case reached tI > 1. Added two
//      ee cases clamped at each end of edge 2 (row 1 now requires t = 1 and t = 0); re-run: rows 2, 3, 4 red            RED
//   P4b the mirror (tI < 0 keeps t = tI)                            -> rows 2, 3, 4 red                              RED
//   P5 pairGrad's cutoff dist <= R + 1e-3                           -> row 5 red                                     RED
//   P6 packPairs: absolute positions, not relative                   -> rows 2, 3, 4 and 6 red                        RED
// 2026-12-22 (H182), the second edge form, rows 7 and 8, scratch copy beside an unbroken control:
//   E1 the check kernel ignores edgeForm                            -> row 8 red                                     RED
//   E2 the numerator's sign turned                                  -> row 8 red                                     RED
//   E3 the old denominator kept beside the new numerator             -> row 8 red                                     RED
//   E4 an unknown form taken as "cross"                              -> row 7 red                                     RED
// ---------------------------------------------------------------------------------------------------------------
import { createRequire } from "node:module";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "../../tools/ship/headlessGpu.mjs";
import * as CS from "../xpbd/clothSelfContact.mjs";
import * as PW from "./clothPairsWgsl.mjs";

let fails = 0;
const ok = (name, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
console.log("clothPairsWgsl -- the self-contact gradient in WGSL against clothTerms");

const dt = 1 / 60, EPS = 0.01 * dt, R = CS.SELF_CONTACT.radius;
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
const base = [0.3, -0.1, 0.2], off = (q, b = base) => q.map((x, i) => x + b[i]);
const disp = (s) => Array.from({ length: 4 }, () => [0, 1, 2].map(() => (rnd() - 0.5) * s));
const cases = [];
for (let k = 0; k < 36; k++) {
    const s = [2e-5, 1e-4, 1e-3][k % 3], h = 0.0003 + 0.0015 * rnd(), region = k % 3, e = Math.floor(k / 3) % 5;
    const tri = [[0, 0, 0], [0.01, 0, 0], [0, 0.01, 0]].map((q) => off(q));
    const px = [[0.003, 0.003, h], [0.005, -h * 0.6, h * 0.7], [-h * 0.5, -h * 0.5, h * 0.5]][region];
    cases.push({ kind: "vt", branch: ["inside", "edge", "corner"][region], P: [off(px), ...tri], D: disp(s) });
    const EE = [[[-0.005, 0.001, 0], [0.005, 0.0012, 0], [0.001, -0.005, h], [0.0015, 0.005, h]],
                [[-0.005, 0, 0], [0, 0, 0], [h * 0.7, -0.005, h * 0.5], [h * 0.7, 0.005, h * 0.5]],
                [[-0.005, 0, 0], [0.005, 0, 0], [-0.004, 0.0001 * rnd(), h], [0.006, 0.0001 * rnd(), h]],
                [[-0.005, 0, 0], [0.005, 0, 0], [0.001, -0.006, h * 0.6], [0.001, -h * 0.5, h * 0.6]],      // edge 2 ends short: t = 1
                [[-0.005, 0, 0], [0.005, 0, 0], [0.001, h * 0.5, h * 0.6], [0.001, 0.006, h * 0.6]]][e];    // edge 2 starts past: t = 0
    cases.push({ kind: "ee", branch: ["general", "clamped", "parallel", "t-high", "t-low"][e], P: EE.map((q) => off(q)), D: disp(s) });
}
const FACES = [1, 2, 3], EDGES = [0, 1, 2, 3];
const setup = (c, b = null) => {
    const x = new Float64Array(12), cur = new Float64Array(12);
    c.P.forEach((p, i) => { for (let m = 0; m < 3; m++) { const q = b ? p[m] - base[m] + b[m] : p[m]; x[3 * i + m] = q; cur[3 * i + m] = q - c.D[i][m]; } });
    return { x, cur, pairs: c.kind === "vt" ? { vt: [[0, 0]], ee: [] } : { vt: [], ee: [[0, 1]] } };
};
const cpu = (c, mode, mu) => {
    const { x, cur, pairs } = setup(c), g = new Float64Array(12);
    CS.clothTerms(x, pairs, FACES, EDGES, { dt, current: cur }, { friction: mu }, { cloth_contact: 0, cloth_friction: 0 }, g, mode);
    return g;
};
const packAll = (list, b = null) => {
    const out = new Float32Array(25 * list.length);
    list.forEach((c, i) => { const { x, cur, pairs } = setup(c, b); out.set(PW.packPairs(x, cur, pairs, FACES, EDGES).packed, 25 * i); });
    return out;
};

// 1. the cases reach the branches they are named for (read from the float64 closest points)
{
    const seen = new Set();
    for (const c of cases) {
        const { x } = setup(c), P = (i) => [x[3 * i], x[3 * i + 1], x[3 * i + 2]];
        if (c.kind === "vt") {
            const [u, v, w] = CS.triangleClosest(...P(0), ...P(1), ...P(2), ...P(3)), zeros = [u, v, w].filter((t) => t === 0).length;
            seen.add("vt:" + (zeros === 0 ? "inside" : zeros === 1 ? "edge" : "corner") + "=" + c.branch);
        } else {
            const [s, t] = CS.edgeEdgeClosest(...P(0), ...P(1), ...P(2), ...P(3));
            const clamped = s === 0 || s === 1 || t === 0 || t === 1;
            seen.add("ee:" + (clamped ? "clamped" : "free") + "=" + c.branch);
            if (c.branch === "t-high") seen.add("ee:t" + t + "=t-high"); if (c.branch === "t-low") seen.add("ee:t" + t + "=t-low");
        }
    }
    const want = ["vt:inside=inside", "vt:edge=edge", "vt:corner=corner", "ee:free=general", "ee:clamped=clamped", "ee:t1=t-high", "ee:t0=t-low"];   // and no vt case off its branch:
    const offBranch = [...seen].filter((s) => s.startsWith("vt:") && s.split("=")[0].slice(3) !== s.split("=")[1]);
    const motions = cases.map((c) => Math.max(...c.D.flat().map(Math.abs)));
    const under = motions.filter((m) => m < EPS / 4).length, over = motions.filter((m) => m > 2 * EPS).length;
    ok("1 every branch is reached (vt inside/edge/corner, ee free/clamped) and friction runs both under and over its eps",
       want.every((w) => seen.has(w)) && !seen.has("ee:free=clamped") && !seen.has("ee:clamped=general") && offBranch.length === 0 && under > 0 && over > 0,
       `${[...seen].sort().join(", ")}; motion < eps/4 in ${under}, > 2 eps in ${over}`);
}

const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): rows 2-6 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(createRequire(import.meta.url)), inst = mod.create([]), G = mod.globals || globalThis;
    const dev = await (await inst.requestAdapter()).requestDevice();
    const run = PW.makePairCheck(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode });
    const consts = PW.pairConstants(dt), packed = packAll(cases);
    const gpu = async (mode, mu, p = packed) => run(p, cases.length, { ...consts, mu }, mode === "exact");
    const G06 = { nedo: await gpu("nedo", 0.6), exact: await gpu("exact", 0.6) }, G0 = await gpu("nedo", 0);
    const compare = (mode) => {
        let whole = 0, fric = 0, fmax = 0;
        cases.forEach((c, p) => {
            const g1 = cpu(c, mode, 0.6), g0 = cpu(c, mode, 0), r1 = G06[mode].subarray(12 * p, 12 * p + 12), r0 = G0.subarray(12 * p, 12 * p + 12);
            let sc = 0, d = 0, fs = 0, fd = 0;
            for (let i = 0; i < 12; i++) { sc = Math.max(sc, Math.abs(g1[i])); d = Math.max(d, Math.abs(r1[i] - g1[i]));
                                           const fc = g1[i] - g0[i], fg = r1[i] - r0[i]; fs = Math.max(fs, Math.abs(fc)); fd = Math.max(fd, Math.abs(fg - fc)); }
            whole = Math.max(whole, sc > 0 ? d / sc : d); fric = Math.max(fric, fs > 0 ? fd / fs : fd); fmax = Math.max(fmax, fs);
        });
        return { whole, fric, fmax };
    };
    // 2-3. each gradient, whole and its friction part, against float64
    for (const [row, mode] of [[2, "nedo"], [3, "exact"]]) {
        const r = compare(mode);
        ok(`${row} "${mode}": the whole gradient within 1e-5 of each pair's largest component, its friction part within 5e-5 of its own`,
           r.whole <= 1e-5 && r.fric <= 5e-5 && r.fmax > 0.1, `whole ${r.whole.toExponential(2)}, friction ${r.fric.toExponential(2)} (largest friction component ${r.fmax.toExponential(2)})`);
    }
    // 4. the exact gradient is not the nedo one: where float64 tells them apart, the GPU does too, by the same amount
    {
        let cpuGap = 0, worst = 0;
        cases.forEach((c, p) => {
            const ge = cpu(c, "exact", 0.6), gn = cpu(c, "nedo", 0.6);
            for (let i = 0; i < 12; i++) { const dc = ge[i] - gn[i], dg = G06.exact[12 * p + i] - G06.nedo[12 * p + i]; cpuGap = Math.max(cpuGap, Math.abs(dc)); worst = Math.max(worst, Math.abs(dg - dc)); }
        });
        ok("4 exact and nedo differ (float64 by up to the number shown) and the GPU reproduces that difference within 1e-5",
           cpuGap > 0.05 && worst <= 1e-5, `largest exact - nedo ${cpuGap.toExponential(2)}, GPU off by ${worst.toExponential(2)}`);
    }
    // 5. a pair at or beyond the contact radius contributes nothing
    {
        const far = cases.map((c) => ({ ...c, P: c.P.map((q, i) => (i === 0 || (c.kind === "ee" && i < 2)) ? q : [q[0], q[1], q[2] + (c.kind === "vt" ? -R * 1.05 : R * 1.05)]) }));
        const shifted = far.map((c) => ({ ...c, P: c.kind === "vt" ? [[c.P[0][0], c.P[0][1], c.P[0][2] + R * 1.05], ...c.P.slice(1)] : c.P }));
        const out = await run(packAll(shifted), shifted.length, consts, true);
        const cpuZero = shifted.every((c) => { const { x, cur, pairs } = setup(c), g = new Float64Array(12); CS.clothTerms(x, pairs, FACES, EDGES, { dt, current: cur }, { friction: 0.6 }, { cloth_contact: 0, cloth_friction: 0 }, g, "exact"); return g.every((v) => v === 0); });
        ok("5 pairs moved past the contact radius give exactly zero, as clothTerms does", cpuZero && out.every((v) => v === 0), `float64 all zero ${cpuZero}, GPU nonzero ${out.filter((v) => v !== 0).length}`);
    }
    // 6. positions go in relative to the pair: the same pairs 100 m away give the same gradient
    {
        const farOut = await run(packAll(cases, [100.3, -99.9, 50.2]), cases.length, { ...consts, mu: 0.6 }, true);
        let d = 0; for (let i = 0; i < farOut.length; i++) d = Math.max(d, Math.abs(farOut[i] - G06.exact[i]));
        ok("6 the same pairs 100 m from the origin give the same exact gradient (within 1e-4: float64 rounding of the shift)", d <= 1e-4, `largest difference ${d.toExponential(2)}`);
    }
    // 8. H182: the "cross" edge form gives the same gradients on every case above, and holds where "gram" loses its digits: edges 1e-5 to 1e-3 rad
    //    apart, coordinates that float32 holds exactly, so only the kernel's own arithmetic is measured
    {
        const cross = PW.makePairCheck(dev, { edgeForm: "cross", BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }), rel = async (f, list, mode) => {
            const out = await f(packAll(list), list.length, { ...consts, mu: 0.6 }, mode === "exact"); let w = 0;
            list.forEach((c, p) => { const g = cpu(c, mode, 0.6), sc = Math.max(...g.map(Math.abs)); if (sc > 0) w = Math.max(w, Math.max(...g.map((v, i) => Math.abs(out[12 * p + i] - v))) / sc); }); return w; };
        const F = Math.fround, near = Array.from({ length: 60 }, (_, k) => { const a = [1e-5, 1e-4, 1e-3][k % 3], h = F(0.0004 + 0.001 * rnd()), z = F((rnd() - 0.5) * 0.004), o = F((rnd() - 0.5) * 0.01);
            return { kind: "ee", P: [[0, 0, 0], [0.025, 0, 0], [o, h, z], [o + 0.025, h, z - Math.sign(z) * a * 0.025]].map((q) => q.map(F)), D: Array.from({ length: 4 }, () => [0, 0, 0]) }; });
        const same = Math.max(await rel(cross, cases, "nedo"), await rel(cross, cases, "exact")), good = await rel(cross, near, "nedo"), old = await rel(run, near, "nedo");
        ok("8 the cross form is within 1e-5 of float64 on the cases above, and within 1e-4 on nearly parallel edges, where the gram form is off by over a tenth of the pair's force", same <= 1e-5 && good <= 1e-4 && old > 0.1, `cross ${same.toExponential(2)}, nearly parallel: cross ${good.toExponential(2)}, gram ${old.toExponential(2)}`);
    }
}
// 7. the edge form is an option: "gram" is the code as it was, "cross" changes the two expressions and nothing else, anything else is refused
{
    const threw = (f) => { try { f(); return ""; } catch (e) { return e.message; } }, a = PW.PAIR_FNS.split("\n"), b = PW.withEdgeForm(PW.PAIR_FNS, "cross").split("\n"), moved = a.map((l, i) => i).filter((i) => a[i] !== b[i]);
    ok("7 withEdgeForm: gram is the default and leaves the code alone, cross changes only the denominator and the quotient, an unknown form or moved code throws", PW.EDGE_FORMS.join() === "gram,cross" && PW.withEdgeForm(PW.PAIR_FNS) === PW.PAIR_FNS && PW.withEdgeForm(PW.PAIR_FNS, "gram") === PW.PAIR_FNS
       && a.length === b.length && moved.length === 2 && /d3cross\(d1, d2\)/.test(b[moved[0]]) && /d3cross\(d2, r\)/.test(b[moved[1]]) && /no edge form/.test(threw(() => PW.withEdgeForm(PW.PAIR_FNS, "x"))) && /has moved/.test(threw(() => PW.withEdgeForm("fn f() {}", "cross"))), `${moved.length} lines differ`);
}
console.log(fails ? `clothPairsWgsl: ${fails} check(s) FAILED` : "clothPairsWgsl: all checks pass");
exitCleanly(fails ? 1 : 0);
