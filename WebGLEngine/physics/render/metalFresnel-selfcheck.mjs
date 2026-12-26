// physics/render/metalFresnel-selfcheck.mjs -- metals in the path tracer (brain/METAL_FRESNEL_WIP.md, 2026-12-23): the exact
// reflectance at the micro-normal, in all three places light leaves a rough metal, against a random walk that shares no code with it.
// SABOTAGES (2026-12-23, 22, each in a copy, restored and compared by checksum; all red): F1 the bounce read at the geometric angle: H3 | F2 the lamp white again, F4 its compensation white: H4 | F3 the sampled compensation white: M4, H4 | F6, F7 the plant misses the lamp or the compensation: section 3 |
//   C1 n and k swapped, C2 a plain average, C3 the compensation not a series, C4 and C5 refusals gone, C6 the flat form a curve, C7 channel 0 always, C8 a tint forgotten: section 1 | W1, W2 the walk's rows: section 6 | R1, R2 the device drops the colour, H1, H2 the page: section 7 |
//   F5 the first colour kept for ever, F8 the lamp read at the geometric angle: no red at first; the last two rows of section 5 were written for them
"use strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./conductorFresnel.mjs";
import { render, trace } from "./pathTracer.mjs";
import { albedo, metalRows, reportLines } from "./microsurfaceWalk.mjs";
import { buildTable } from "./energyCompensation.mjs";
import { rng } from "./furnace.mjs";
import * as R from "./rtPipeline.mjs";
let fails = 0; const ok = (n, c, d = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + d : ""}`); };
const near = (a, b, e = 1e-12) => Math.abs(a - b) <= e, threw = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const HERE = path.dirname(fileURLToPath(import.meta.url)), T1 = buildTable(1), T3 = buildTable(0.3), GOLD = C.metalMaterial("gold"), BALL = { centre: [0, 0, 0], radius: 1 };
const LAMP = { centre: [2.2, 2.6, 2.4], radius: 0.6, emit: [9, 8, 7] };

console.log("\n1. the material");
{
    const c = C.metalColour(GOLD), g = C.METALS.gold, s = C.metalColour(C.metalMaterial("gold", "schlick")), f = C.metalColour(C.metalMaterial("gold", "flat"));
    ok("`metal` is the exact curve per channel, `tint82` 1 is Schlick, F0 alone is one number at every angle", [0, 0.1, 0.5, 1].every((mu) => c.at(mu).every((v, k) => v === C.conductorF(mu, g.eta[k], g.kappa[k])) && s.at(mu).every((v, k) => near(v, C.schlickF(mu, f.at(1)[k]))) && f.at(mu) === f.at(1)) && !c.flat && !s.flat && f.flat);
    ok("all three agree straight on; at grazing the curves are white and the flat one is not", c.at(1).every((v, k) => near(v, f.at(1)[k]) && near(s.at(1)[k], v)) && c.at(0).every((v) => near(v, 1)) && s.at(0).every((v) => near(v, 1)) && f.at(0)[2] < 0.5);
    ok("the average is the cosine average: 1 for a constant 1, F0 + (1 - F0)/21 for Schlick, F0 for the flat one", near(C.cosineAverage(() => 1), 1) && s.average.every((v, k) => near(v, f.at(1)[k] + (1 - f.at(1)[k]) / 21, 2e-5)) && f.average.every((v, k) => v === f.at(1)[k]));
    ok("the compensation keeps all of a white mirror's light, none of a black one's, and 0.25 E / (1 - 0.5 (1 - E)) at an average of a half", C.scatterColour(1, 0.4) === 1 && C.scatterColour(0, 0.4) === 0 && near(C.scatterColour(0.5, 0.4), 0.1 / 0.7));
    ok("no colour is no colour; half a material, two at once, or an index of refraction beside a metal are refused by name", C.metalColour({}) === null && C.metalColour({ ior: 1.5 }) === null && threw(() => C.metalColour({ tint82: 1 }), /needs F0/) && threw(() => C.metalColour({ metal: { eta: 1 } }), /eta .* and kappa/) && threw(() => C.metalColour({ metal: { eta: [1, 2], kappa: 3 } }), /eta/) && threw(() => C.metalColour({ ...GOLD, F0: 0.5 }), /one or the other/) && threw(() => C.metalColour({ ...GOLD, ior: 1.5 }), /twice/) && threw(() => C.metalMaterial("tin"), /gold, copper, aluminium, silver/) && threw(() => C.metalMaterial("gold", "shiny"), /exact, schlick or flat/));
    ok("one channel of a material is that channel, whichever way it is given", C.oneChannel(GOLD, 2).metal.kappa === g.kappa[2] && C.oneChannel({ F0: [1, 2, 3], tint82: 1 }, 1).F0 === 2 && C.oneChannel({ F0: [1, 2, 3], tint82: 1 }, 1).tint82 === 1 && !("tint82" in C.oneChannel({ F0: 0.5 }, 0)));
}

console.log("\n2. H1: what was drawn before is drawn the same");
{
    const cam = { w: 16, h: 16, spp: 8, seed: 3, eye: [0, 0, 4], look: [0, 0, 0], fovDeg: 50, maxDepth: 5, rgb: true, sky: (d) => 0.3 + 0.5 * Math.max(0, d[1]) }, h = createHash("sha256");
    const kinds = [{ albedo: [0.8, 0.4, 0.2] }, { roughness: 0.3 }, { roughness: 0.3, ior: 1.5 }, { roughness: 1, msTable: T1 }, { roughness: 0.3, F0: [0.95, 0.64, 0.54] }];
    kinds.forEach((k, i) => { for (const direct of i === 4 ? ["bsdf"] : ["bsdf", "nee", "mis"]) for (const v of render([{ ...BALL, ...k }, { centre: [-1.8, -0.5, 0.4], radius: 0.6, albedo: [0.3, 0.5, 0.9] }, LAMP], { ...cam, direct })) h.update(v.toPrecision(12) + ","); });
    const got = h.digest("hex").slice(0, 16);
    ok("H1: thirteen pictures without a metal are the ones the tracer made at the commit before this round (12 digits; the bits were compared once, on one machine)", got === "60d9b81831785fed", got);
}

console.log("\n3. H2: a metal's channel k is a grey run of channel k, to the last bit");
{
    const cam = { w: 12, h: 12, spp: 8, seed: 5, eye: [0, 0, 4], look: [0, 0, 0], fovDeg: 50, maxDepth: 5, sky: (d) => 0.3 + 0.5 * Math.max(0, d[1]) }; let bad = 0, runs = 0;
    for (const form of ["exact", "schlick", "flat"]) for (const direct of ["bsdf", "nee", "mis"]) for (const ms of [null, T1]) {
        const m = C.metalMaterial("gold", form), sc = (x) => [{ ...BALL, roughness: ms ? 1 : 0.3, ...x, ...(ms ? { msTable: ms } : {}) }, { ...LAMP, emit: 9 }], all = render(sc(m), { ...cam, direct, rgb: true });
        for (let k = 0; k < 3; k++) { const one = render(sc(C.oneChannel(m, k)), { ...cam, direct }); runs++; if (one.some((v, i) => v !== all[i * 3 + k])) bad++; }
    }
    ok("H2: 54 runs, three forms by three strategies, with and without compensation: no float differs", bad === 0 && runs === 54, `${bad} of ${runs}`);
    const p = render([{ ...BALL, roughness: 1, ...GOLD, msTable: T1 }, LAMP].map((s) => (s.emit ? { ...s, emit: 9 } : s)), { ...cam, direct: "mis", rgb: true, plantMeanAlbedo: true });
    ok("the plant that averages the channels reaches all three places: nothing coloured is left", p.every((v, i) => v === p[i - (i % 3)]));
}

/** What leaves a sphere lit all round, at one angle of view, per channel. */
const seen = (mat, mu, n, seed) => {
    const s = Math.sqrt(1 - mu * mu), d = [s, 0, -mu], r = rng(seed), sc = [{ ...BALL, ...mat }], m = [0, 0, 0], q = [0, 0, 0];
    for (let i = 0; i < n; i++) { const v = trace([-2 * s, 0, 1 + 2 * mu], d, sc, r, { maxDepth: 3, rgb: true }); for (let c = 0; c < 3; c++) { m[c] += v[c]; q[c] += v[c] * v[c]; } }
    return m.map((x, c) => ({ v: x / n, se: Math.sqrt(Math.max(0, q[c] / n - (x / n) ** 2) / n) }));
};
console.log("\n4. H3 and M4: against the random walk");
{
    let bad = 0, count = 0, worst = 0;
    for (const m of Object.values(C.METALS)) for (const alpha of [0.3, 1]) for (const mu of [0.3, 0.7]) {
        const t = seen({ roughness: alpha, metal: m }, mu, 20000, 7);
        for (let c = 0; c < 3; c++) { const w = albedo(mu, alpha, (x) => C.conductorF(x, m.eta[c], m.kappa[c]), { n: 20000, seed: 5, onlyBounces: 1 }), r = Math.abs(t[c].v - w.value) / (4 * Math.hypot(t[c].se, w.stderr) + 0.0015); count++; if (r > 1) bad++; worst = Math.max(worst, r); }
    }
    ok("H3: one scattering, four metals, three channels, two roughnesses, two angles: all 48 within 4 standard errors plus 0.0015", bad === 0 && count === 48, `worst at ${(100 * worst).toFixed(0)}% of its bar`);
    const off = Object.entries(C.METALS).flatMap(([name, m]) => seen({ roughness: 1, metal: m, msTable: T1 }, 0.7, 40000, 9).map((t, c) => ({ name, c, r: t.v / albedo(0.7, 1, (x) => C.conductorF(x, m.eta[c], m.kappa[c]), { n: 40000, seed: 5 }).value - 1 })));
    const low = off.reduce((a, b) => (b.r < a.r ? b : a));
    ok("M4 missed: with compensation the tracer is up to 7 percent under the full walk on copper, not within 5; never over it", low.name === "copper" && low.r < -0.05 && low.r > -0.09 && off.every((o) => o.r < 0.005), `${low.name} ${"RGB"[low.c]} ${(100 * low.r).toFixed(1)}%`);
    const white = seen({ roughness: 1, msTable: T1 }, 0.7, 20000, 9)[0].v, all = [];
    for (const m of Object.values(C.METALS)) for (const [alpha, T] of [[0.3, T3], [1, T1]]) for (const mu of [0.15, 0.6, 1]) for (const ms of [undefined, T]) all.push(...seen({ roughness: alpha, metal: m, msTable: ms }, mu, 3000, 11));
    ok("H5: no metal returns more than it receives, compensated or not; a white mirror returns all of it", all.length === 144 && all.every((x) => x.v <= 1 + 4 * x.se) && near(white, 1, 0.01), `most ${Math.max(...all.map((x) => x.v)).toFixed(4)}, white ${white.toFixed(4)}`);
}

console.log("\n5. H4: three ways to find the lamp, one answer");
{
    const at = (mat, direct, n) => { const mu = 0.8, s = Math.sqrt(1 - mu * mu), r = rng(21), sc = [{ ...BALL, ...mat }, { centre: [1.6, 0, 2.6], radius: 0.7, emit: [1, 1, 1] }], m = [0, 0, 0], q = [0, 0, 0];
        for (let i = 0; i < n; i++) { const v = trace([-2 * s, 0, 1 + 2 * mu], [s, 0, -mu], sc, r, { maxDepth: 3, rgb: true, sky: () => 0, direct }); for (let c = 0; c < 3; c++) { m[c] += v[c]; q[c] += v[c] * v[c]; } }
        return m.map((x, c) => ({ v: x / n, se: Math.sqrt(Math.max(0, q[c] / n - (x / n) ** 2) / n) })); };
    const agree = (mat) => { const [b, n, m] = ["bsdf", "nee", "mis"].map((d) => at(mat, d, 40000)); return { yes: [0, 1, 2].every((c) => [[b, n], [b, m], [n, m]].every(([x, y]) => Math.abs(x[c].v - y[c].v) < 4 * Math.hypot(x[c].se, y[c].se))) && b[0].v > 0.05, blue: (n[2].v / b[2].v) }; };
    const gold = agree({ roughness: 0.4, ...GOLD }), flat = agree({ roughness: 0.4, ...C.metalMaterial("gold", "flat") }), ms = agree({ roughness: 1, ...GOLD, msTable: T1 });
    ok("H4: exact gold, flat gold, and gold with compensation: bounce, direct and weighted agree in every channel", gold.yes && flat.yes && ms.yes, `direct over bounce, blue: ${gold.blue.toFixed(3)} ${flat.blue.toFixed(3)} ${ms.blue.toFixed(3)}`);
}

{
    // Seen at 84 degrees with a small lamp close beside the eye: the micro-normal faces both, so the metal is read nearly straight on.
    const mu = 0.1, s = Math.sqrt(1 - mu * mu), from = [-6 * s, 0, 1 + 6 * mu], one = (mat) => trace(from, [s, 0, -mu], [{ ...BALL, roughness: 1, ...mat }, { centre: [-6 * s, 1.5, 1 + 6 * mu], radius: 0.001, emit: 1e6 }], rng(2), { maxDepth: 1, rgb: true, sky: () => 0, direct: "nee" });
    const g = one(GOLD), w = one({}), wo = [-s, 0, mu], wi = [-6 * s, 1.5, 6 * mu].map((v, _, a) => v / Math.hypot(...a)), b = wo.map((v, i) => v + wi[i]), cos = b.reduce((t, v, i) => t + v * wo[i], 0) / Math.hypot(...b), F = C.metalColour(GOLD).at(cos), wrong = C.metalColour(GOLD).at(mu);
    ok("under a lamp the colour is the curve's at the micro-normal's angle, not at the surface's", w[0] > 0 && F.every((v, k) => near(g[k] / w[k], v, 1e-3)) && wrong[2] - F[2] > 0.1, `blue ${(g[2] / w[2]).toFixed(4)}, at the surface's angle ${wrong[2].toFixed(4)}`);
    const ball = { ...BALL, roughness: 1, ...C.metalMaterial("gold") }, look = () => trace([0, 0, 5], [0, 0, -1], [ball], rng(4), { maxDepth: 2, rgb: true }).join(), a = look(); ball.metal = C.metalMaterial("silver").metal; const c = look(); ball.metal = C.metalMaterial("gold").metal;
    ok("a ball whose metal is replaced is drawn as the new one, and back", a !== c && look() === a);
}

console.log("\n6. M2 and M3: how much it changes");
{
    const rows = metalRows({ n: 20000 }), d = (k) => Math.max(...rows.map((r) => Math.abs(r[k] - r.exact)));
    ok("M2 held: Schlick is off by less than 0.03 in every channel of the four metals (most on aluminium), F82-tint by less than 0.01", rows.length === 12 && d("schlick") < 0.03 && d("schlick") > 0.02 && d("f82") < 0.01 && rows.reduce((a, b) => (Math.abs(b.schlick - b.exact) > Math.abs(a.schlick - a.exact) ? b : a)).name === "aluminium", `${d("schlick").toFixed(4)}, ${d("f82").toFixed(4)}, flat ${d("flat").toFixed(4)}`);
    ok("the walk's report prints the twelve", reportLines({ n: 2000 }).filter((l) => /^ {3}(gold|copper|aluminium|silver) [RGB] +0\.\d{4}( +[+-]\d\.\d{4}){3}$/.test(l)).length === 12);
    const W = 48, cam = { w: W, h: W, spp: 24, seed: 5, eye: [0, 0, 60], look: [0, 0, 0], fovDeg: 2 * Math.atan(1.02 / 60) * 180 / Math.PI, maxDepth: 3, rgb: true, sky: () => 1 }, pic = (f) => render([{ ...BALL, roughness: 0.3, ...C.metalMaterial("gold", f) }], cam), a = pic("exact"), b = pic("flat"), mean = (lo, hi) => { let s = 0, n = 0; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const r = 1.02 * Math.hypot((x + 0.5) / W * 2 - 1, (y + 0.5) / W * 2 - 1); if (r >= lo && r < hi) { s += a[(y * W + x) * 3 + 2] - b[(y * W + x) * 3 + 2]; n++; } } return s / n; };
    const whole = mean(0, 0.98), rim = mean(0.9, 0.98);
    ok("M3 missed: in the white furnace exact gold's blue gains under 0.03 over the whole ball and under 0.15 at its rim; it does gain, most at the rim", whole > 0.01 && whole < 0.03 && rim > 2 * whole && rim < 0.15, `whole ${whole.toFixed(4)}, rim ${rim.toFixed(4)}`);
}

console.log("\n7. the device, and the page");
{
    const dull = { ...BALL, hit: "microfacet", roughness: 0.3 }, packed = (m) => R.pipelineUniforms([{ ...R.sbtRecord(dull), ...m }], { spp: 1, view: { w: 4, h: 4, eye: [0, 0, 4], look: [0, 0, 0], up: [0, 1, 0], fovDeg: 40 }, eps: R.EPS, seed: 1, microfacet: "bsdf" });
    ok("the GPU pipeline draws a coloured metal since part 3 (metalDevice-selfcheck), and only when asked: without `metals: true` it is refused by name where it is packed; a plain one is packed", [GOLD, { F0: 0.5 }, { F0: 0.5, tint82: 1 }].every((m) => R.sbtRecord({ ...dull, ...m }).roughness === 0.3 && threw(() => packed(m), /needs `metals: true`/)) && packed({}).length > 0);
    ok("  ...and on a record that is not a rough one it is refused where the record is made", [GOLD, { F0: 0.5 }].every((m) => threw(() => R.sbtRecord({ ...BALL, hit: "lambertian", ...m }), /belong to a microfacet/)));
    const page = fs.readFileSync(path.join(HERE, "../../path-tracer.html"), "utf8");
    ok("path-tracer.html offers the four metals in three forms, by the names the module has, with a lamp", Object.keys(C.METALS).every((m) => page.includes(`<option value="${m}">`)) && ["exact", "schlick", "flat"].every((f) => page.includes(`<option value="${f}">`)) && /metalMaterial\(kind, \$\("cform"\)\.value\)/.test(page) && /id="clamp"/.test(page));
}
console.log(fails ? `\n[metalFresnel-selfcheck] ${fails} FAILED` : "\n[metalFresnel-selfcheck] all passed");
process.exit(fails ? 1 : 0);
