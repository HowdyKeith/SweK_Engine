// WebGLEngine/render/denoiseScenes-selfcheck.mjs -- the denoiser arc, round 2
//
// Run: node render/denoiseScenes-selfcheck.mjs
//
// GATES render/denoiseScenes.mjs, the pre-registration's section 3 and 4 as code. Its exports, each named here: IMAGE,
// SPP_IN, SPP_REF, ALBEDO_FLOOR, CHANNELS, SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7, SPLITS_R8, SPLITS_R9, SPLITS_R10, SPLITS_R11, familyOf, isDatasetSeed, strideOf,
// renderSeeds, makeScene, guideBuffers, SPLITS_MESH, signedVolume (section 79), SPLITS_FSR1 (section 81),
// renderImages, inputChannels, remodulate.
//
// *** NOTHING HERE RENDERS A DATASET SEED. *** Every scene this gate draws is seeded from 900000 up, outside every
// split; the rows that touch the splits ask only for their seeds and for the refusal, which throws before rendering.
//
// ---- SABOTAGES, WITH THEIR RESULTS ---------------------------------------------------------------------------
//   D1  the reference rendered with the input's seed (C5 broken)                 1 RED
//   D2  the dataset-seed refusal switched off                                    1 RED
//   D3  family B with no microfacet sphere                                       1 RED
//   D6  SPLITS_R2's T1 on round 1's T1 range (3000)                              2 RED
//   D7  SPLITS_R2 left out of the refusal                                        1 RED
//   D8  SPLITS_R3's T2 on the re-run's T2 range (6000)                           1 RED
//   D9  SPLITS_R3 left out of the refusal                                        1 RED
//   D10 SPLITS_R4's T1 on the kernel round's range (7000)                        1 RED
//   D11 strideOf accepts a stride below nine                                     1 RED
//   D12 family C's two emitters both warm                                        1 RED
//   D13 family C's diffuse spheres without their roughness (plain Lambertian)    1 RED
//   D14 family A's emitter range moved (4-12 -> 4-13)                            2 RED
//   D15 SPLITS_R5's H2 set drawn from family B                                   2 RED
//   D16 familyOf ignores a split's per-seed families                             1 RED
//   D17 SPLITS_R6's H2 set on round 5's range (15000)                            1 RED
//   D18 family R's Lambertian spheres given a roughness (sigma) -- C leaking in  1 RED
//   D19 family R's emitters coloured                                             2 RED
//   D20 family R's uniform sky allowed down to 0.01                              1 RED
//   D21 family C's ground sigma range moved (0.2-0.5 -> 0.2-0.6)                 2 RED
//   D22 SPLITS_R7's H2 set drawn from family R                                   1 RED
//   D23 SPLITS_R8's H1 set on round 7's range (22000)                            1 RED
//   D24 SPLITS_R8 left out of the dataset refusal                                1 RED
//   D25 SPLITS_R9's H1 set on round 8's range (24000)                            1 RED
//   D26 SPLITS_R10 trained on family R                                           1 RED
//   D27 SPLITS_R10's H1 set on round 9's range (27000)                           1 RED
//   D28 SPLITS_R11 trained on round 7's R scenes alone                           1 RED
//   D29 SPLITS_R11's H2 set on round 10's C range (32000)                        1 RED
//   D30 SPLITS_R11 left out of the dataset refusal                               1 RED
//   D31 SPLITS_R11's training families listed C first: half its scenes drawn     1 RED
//       as the wrong family
//   D32 (section 79) every mesh's winding flip inverted -- inward meshes         1 RED
//   D33 family M drawing only lathes                                             1 RED
//   D34 a mesh given a fixed grey albedo instead of its sphere's material        2 RED (the material row; and no
//       conductor mesh left for the albedo-never-read row to render)
//   D35 SPLITS_MESH left out of the dataset refusal                              1 RED
//   D36 a voxel structure scaled 1.5x past its sphere's footprint                1 RED
//   D37 (section 81) SPLITS_FSR1 left out of the dataset refusal                 1 RED
//   D38 SPLITS_FSR1's C half drawn as family R                                    1 RED
//   D39 (section 89) SPLITS_HALFRES left out of the dataset refusal               1 RED here (and 1 in denoiseStudy-selfcheck: the refusal row)
//   D40 SPLITS_HALFRES's C half drawn as family R                                 1 RED
//   D41 (section 91) SPLITS_EMITTER left out of the dataset refusal               1 RED here (and 1 in denoiseStudy-selfcheck: the refusal row)
//   D42 SPLITS_EMITTER's C half drawn as family R                                 1 RED
//   D43 (section 127) VC and MC drawn from family R's scene                       3 RED. As first written the row's loop read past the
//       end of C's scene when R's had another length, and the gate CRASHED; it now marks the scene as not C's, a row's red
//   D44 a mesh given a fixed grey albedo instead of its sphere's material        2 RED (section 11's material row and section 17's)
//   D45 SPLITS_MESH_C left out of the dataset refusal                             1 RED here (and 1 in denoiseStudy-selfcheck: the refusal row)
//   D46 MC drawing only lathes                                                    1 RED here (and 1 in section 11: M draws only lathes too)
//   D47 (section 131) the page's gradient sky drawn at 1.5 for 1.75                1 RED (the page's own SCENES row)
//   D48 renderImages ignoring a scene's depth                                     1 RED (the depth row: at 12 x 12 and at 24 x 24 the two
//       depths drew the same pixels -- measured -- so it renders the pair at 32 x 32, where they do not)
//   D49 SPLITS_PAGE left out of the dataset refusal                               2 RED (the split row; the study gate's refusal row)
//   D50 PAGE_DEPTH 8, the tracer's default                                        2 RED (the camera and depth row; the depth row)
//   D4  an emitter's base colour taken from its albedo (0) instead of 1          1 RED
//   D5  remodulate multiplying by the raw albedo, not the floored one            1 RED -- ZERO on the first draft, whose
//       round trip never saw an albedo under the floor; the near-black row was written for it
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const D = await import(pathToFileURL(path.join(ENG, "render", "denoiseScenes.mjs")).href);
const { IMAGE, SPP_IN, SPP_REF, ALBEDO_FLOOR, CHANNELS, SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7, SPLITS_R8, SPLITS_R9, SPLITS_R10, SPLITS_R11, familyOf, isDatasetSeed, strideOf, renderSeeds,
        makeScene, guideBuffers, renderImages, inputChannels, remodulate } = D;
const { intersect, cameraBasis, pixelRay } = await import(pathToFileURL(path.join(ENG, "physics", "render", "pathTracer.mjs")).href);

let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const t0 = Date.now();

console.log("1. THE SPLITS AND THE NUMBERS THE PRE-REGISTRATION FIXED");
{
    const sizes = Object.fromEntries(Object.entries(SPLITS).map(([k, v]) => [k, v.seeds.length]));
    ok("  train 24, val 4, T1 12, T2 12 -- families A, A, A, B", sizes.train === 24 && sizes.val === 4 && sizes.T1 === 12 && sizes.T2 === 12 &&
        SPLITS.train.family === "A" && SPLITS.val.family === "A" && SPLITS.T1.family === "A" && SPLITS.T2.family === "B", JSON.stringify(sizes));
    const all = Object.values(SPLITS).flatMap((s) => s.seeds);
    ok("!! no scene seed is in two splits", new Set(all).size === all.length && all.every(isDatasetSeed), `${all.length} seeds, ${new Set(all).size} distinct`);
    ok("  64 x 64, 4 samples in, 1024 in the reference, the 0.01 albedo floor, 9 channels", IMAGE === 64 && SPP_IN === 4 && SPP_REF === 1024 && ALBEDO_FLOOR === 0.01 && CHANNELS === 9);
    // C5, asserted over the whole dataset: every render seed of every scene is distinct from every other
    const rs = all.flatMap((s) => { const r = renderSeeds(s); return [r.input, r.ref, r.ref2]; });
    ok("!! C5 -- the input, reference and second-reference render seeds of all 52 scenes are 156 distinct numbers", new Set(rs).size === rs.length && rs.length === 156);
    let refused = 0;
    for (const s of all) { try { renderImages(SPLITS.T2.seeds.includes(s) ? "B" : "A", s, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused++; } }
    ok("!! every dataset seed is REFUSED without { harvest: true } -- nothing can look at the data before the harvest round", refused === all.length, `${refused} of ${all.length} refused`);
    ok("  ...and a seed outside the splits is not", !isDatasetSeed(900000) && !isDatasetSeed(999));
    // the re-run's splits (pre-registration section 13)
    const r1 = new Set(all), newTests = [...SPLITS_R2.T1.seeds, ...SPLITS_R2.T2.seeds];
    ok("!! the re-run keeps round 1's training and validation scenes and draws NEW test scenes: 12 of family A, 12 of B, on no range any split used",
        SPLITS_R2.train === SPLITS.train && SPLITS_R2.val === SPLITS.val && SPLITS_R2.T1.family === "A" && SPLITS_R2.T2.family === "B" &&
        SPLITS_R2.T1.seeds.length === 12 && SPLITS_R2.T2.seeds.length === 12 && new Set(newTests).size === 24 && newTests.every((s) => !r1.has(s)),
        `T1 from ${SPLITS_R2.T1.seeds[0]}, T2 from ${SPLITS_R2.T2.seeds[0]}`);
    let refusedR2 = 0;
    for (const s of newTests) { try { renderImages(SPLITS_R2.T2.seeds.includes(s) ? "B" : "A", s, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refusedR2++; } }
    const both = [...all, ...newTests].flatMap((s) => { const r = renderSeeds(s); return [r.input, r.ref, r.ref2]; });
    ok("!! the new test seeds are refused without { harvest: true } too, and C5 holds over both rounds: 76 scenes, 228 distinct render seeds",
        refusedR2 === 24 && new Set(both).size === both.length && both.length === 228, `${refusedR2} of 24 refused`);
    // the kernel-predicting round's splits (section 15)
    const seen = new Set([...all, ...newTests]), r3Tests = [...SPLITS_R3.T1.seeds, ...SPLITS_R3.T2.seeds];
    let refusedR3 = 0;
    for (const s of r3Tests) { try { renderImages(SPLITS_R3.T2.seeds.includes(s) ? "B" : "A", s, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refusedR3++; } }
    const three = [...all, ...newTests, ...r3Tests].flatMap((s) => { const r = renderSeeds(s); return [r.input, r.ref, r.ref2]; });
    ok("!! the kernel round keeps the training and validation scenes and draws NEW test scenes again -- 7000 (A) and 8000 (B), on no range either earlier round used -- refused without harvest; C5 over all three rounds: 100 scenes, 300 distinct render seeds",
        SPLITS_R3.train === SPLITS.train && SPLITS_R3.val === SPLITS.val && SPLITS_R3.T1.family === "A" && SPLITS_R3.T2.family === "B" &&
        SPLITS_R3.T1.seeds.length === 12 && SPLITS_R3.T2.seeds.length === 12 && new Set(r3Tests).size === 24 && r3Tests.every((s) => !seen.has(s)) &&
        refusedR3 === 24 && new Set(three).size === three.length && three.length === 300, `T1 from ${SPLITS_R3.T1.seeds[0]}, T2 from ${SPLITS_R3.T2.seeds[0]}; ${refusedR3} of 24 refused`);
    // the temporal round's splits (section 17)
    const seen3 = new Set([...all, ...newTests, ...r3Tests]), r4Tests = [...SPLITS_R4.T1.seeds, ...SPLITS_R4.T2.seeds];
    let refusedR4 = 0;
    for (const s of r4Tests) { try { renderImages(SPLITS_R4.T2.seeds.includes(s) ? "B" : "A", s, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refusedR4++; } }
    const four = [...all, ...newTests, ...r3Tests, ...r4Tests].flatMap((s) => { const r = renderSeeds(s); return [r.input, r.ref, r.ref2]; });
    ok("!! the temporal round keeps the training and validation scenes and draws NEW test scenes -- 9000 (A) and 10000 (B), on no earlier range -- refused without harvest; C5 over four rounds: 124 scenes, 372 render seeds",
        SPLITS_R4.train === SPLITS.train && SPLITS_R4.val === SPLITS.val && SPLITS_R4.T1.family === "A" && SPLITS_R4.T2.family === "B" &&
        SPLITS_R4.T1.seeds.length === 12 && SPLITS_R4.T2.seeds.length === 12 && new Set(r4Tests).size === 24 && r4Tests.every((s) => !seen3.has(s)) &&
        refusedR4 === 24 && new Set(four).size === four.length && four.length === 372, `T1 from ${SPLITS_R4.T1.seeds[0]}, T2 from ${SPLITS_R4.T2.seeds[0]}; ${refusedR4} of 24 refused`);
    const bad = [() => strideOf(new Float64Array(8 * 5), 5), () => strideOf(new Float64Array(9 * 5 + 1), 5)].filter((f) => { try { f(); return false; } catch { return true; } }).length;
    ok("  strideOf: 9 for a single frame, 13 for the temporal input, and a stride below nine or a fraction refused",
        strideOf(new Float64Array(9 * 6), 6) === 9 && strideOf(new Float64Array(13 * 6), 6) === 13 && bad === 2);
}

console.log("\n2. THE TWO FAMILIES, OVER 300 SCENES OF EACH");
{
    const stat = { A: { micro: 0, band: 0, r: new Set(), n: [], bad: 0 }, B: { micro: 0, band: 0, r: new Set(), n: [], bad: 0, half: 0 } };
    for (let k = 0; k < 300; k++) for (const f of ["A", "B"]) {
        const S = makeScene(f, 900000 + k), st = stat[f], spheres = S.scene.slice(1, -1);
        st.n.push(spheres.length); st.r.add(S.lightRadius); if (S.skyKind === "band") st.band++;
        const m = spheres.filter((s) => s.roughness !== undefined).length; st.micro += m;
        if (f === "B" && m === Math.floor(spheres.length / 2)) st.half++;
        // resting on the ground, not overlapping, within the pre-registered ranges
        for (const s of spheres) {
            if (Math.abs(s.centre[1] - s.radius) > 1e-12 || s.radius < 0.25 || s.radius > 0.7) st.bad++;
            if (s.roughness !== undefined && (s.roughness < 0.1 || s.roughness > 0.5 || !s.F0)) st.bad++;
        }
        for (let i = 0; i < spheres.length; i++) for (let j = i + 1; j < spheres.length; j++)
            if (Math.hypot(spheres[i].centre[0] - spheres[j].centre[0], spheres[i].centre[2] - spheres[j].centre[2]) < spheres[i].radius + spheres[j].radius) st.bad++;
        const L = S.scene[S.scene.length - 1];
        if (!(L.emit >= 4 && L.emit <= 12) || L.radius !== S.lightRadius) st.bad++;
    }
    const range = (a) => `${Math.min(...a)}-${Math.max(...a)}`;
    ok("!! family A: no microfacet sphere, a gradient sky, an emitter of radius 0.5", stat.A.micro === 0 && stat.A.band === 0 && [...stat.A.r].join() === "0.5",
        `spheres ${range(stat.A.n)}`);
    ok("!! family B: half the spheres microfacet in every scene, a hard-band sky, an emitter of radius 0.25", stat.B.half === 300 && stat.B.band === 300 && [...stat.B.r].join() === "0.25",
        `${stat.B.micro} microfacet spheres over 300 scenes, spheres ${range(stat.B.n)}`);
    ok("  every sphere rests on the ground, none overlaps another, every number in its pre-registered range", stat.A.bad === 0 && stat.B.bad === 0 &&
        Math.min(...stat.A.n, ...stat.B.n) >= 3 && Math.max(...stat.A.n, ...stat.B.n) <= 6, `violations: A ${stat.A.bad}, B ${stat.B.bad}`);
    const a = makeScene("B", 900123), b = makeScene("B", 900123), c = makeScene("A", 900123);
    const dirs = [[0, 1, 0], [0, -1, 0], [1, 0.05, 0], [0.3, 0.2, 0.9]];
    ok("  deterministic in (family, seed), and the family changes the scene", JSON.stringify(a.scene) === JSON.stringify(b.scene) && dirs.every((d) => a.sky(d) === b.sky(d)) &&
        JSON.stringify(a.scene) !== JSON.stringify(c.scene));
}

console.log("\n3. THE GUIDE BUFFERS, ON A SCENE WHOSE ANSWERS ARE KNOWN");
{
    // a Lambertian sphere dead ahead, a microfacet one to its right, an emitter to its left, sky behind
    const S = { eye: [0, 0, 5], look: [0, 0, 0], up: [0, 1, 0], fovDeg: 40, scene: [
        { centre: [0, 0, 0], radius: 1, albedo: [0.2, 0.4, 0.6] },
        { centre: [1.6, 0, 0], radius: 0.4, roughness: 0.3, F0: [0.9, 0.5, 0.1] },
        { centre: [-1.6, 0, 0], radius: 0.4, albedo: 0, emit: 5 }] };
    const w = 32, h = 32, G = guideBuffers(S, w, h), at = (buf, x, y) => [0, 1, 2].map((c) => buf[(y * w + x) * 3 + c]);
    const centre = at(G.normal, 16, 16), cAlb = at(G.albedo, 16, 16);
    ok("!! at the image centre: the Lambertian sphere's albedo, and a normal facing the camera", cAlb.join() === "0.2,0.4,0.6" && centre[2] > 0.99, `normal ${centre.map((v) => v.toFixed(3))}`);
    let micro = null, emit = null, sky = null;
    for (let x = 0; x < w; x++) {
        const a = at(G.albedo, x, 16).join(), n = at(G.normal, x, 16);
        if (a === "0.9,0.5,0.1") micro = micro ?? x;
        if (x < 6 && a === "1,1,1" && Math.hypot(...n) > 0.99) emit = emit ?? x;
    }
    const corner = at(G.albedo, 0, 0), cornerN = at(G.normal, 0, 0);
    sky = corner.join() === "1,1,1" && cornerN.join() === "0,0,0";
    ok("  a microfacet hit's base colour is its F0, an emitter's is 1 (with its normal), the sky's is 1 with a zero normal", micro !== null && emit !== null && sky,
        `F0 first seen at x ${micro}, emitter at x ${emit}`);
}

console.log("\n4. THE INPUT, ITS INVERSE, AND A RENDER");
{
    const I = renderImages("B", 900007, { w: 12, h: 10, sppIn: 4, sppRef: 16, ref2: true });
    const x = inputChannels(I.input, I.albedo, I.normal, 12, 10);
    const irr = new Float64Array(12 * 10 * 3);
    for (let p = 0; p < 120; p++) for (let c = 0; c < 3; c++) irr[p * 3 + c] = x[p * 9 + c];
    const back = remodulate(irr, I.albedo);
    let worst = 0; for (let i = 0; i < back.length; i++) worst = Math.max(worst, Math.abs(back[i] - I.input[i]) / Math.max(1e-300, Math.abs(I.input[i])));
    ok("!! remodulate inverts the demodulation -- relative error " + worst.toExponential(1) + ", one rounding of a divide and a multiply", worst < 4e-16);
    ok("  the channels are [irradiance, albedo, normal], channels last", x.length === 120 * 9 && x[9 + 3] === I.albedo[3] && x[9 + 6] === I.normal[3]);
    const dark = inputChannels([0.5, 0.5, 0.5], [0, 0.005, 1], [0, 0, 1], 1, 1);
    ok("  a near-black albedo is divided by the 0.01 floor, never by zero", dark[0] === 50 && dark[1] === 50 && dark[2] === 0.5);
    // the round trip above never sees an albedo under the floor; this one does -- D5 (remodulate multiplying by the raw
    // albedo) went ZERO red without it, and would have returned a black pixel 100x too dark
    const back2 = remodulate([dark[0], dark[1], dark[2]], [0, 0.005, 1]);
    ok("!! ...and remodulate multiplies by the SAME floor, so a near-black pixel survives the round trip", back2[0] === 0.5 && back2[1] === 0.5 && back2[2] === 0.5, Array.from(back2).join(", "));
    const differ = I.input.some((v, i) => v !== I.ref[i]) && I.ref.some((v, i) => v !== I.ref2[i]);
    ok("  the input and both references are independent renders, all finite and non-negative", differ && [I.input, I.ref, I.ref2].every((a) => a.every((v) => Number.isFinite(v) && v >= 0)),
        `seeds ${JSON.stringify(I.seeds)}`);
}

console.log("\n5. THE THIRD FAMILY AND THE MIXED SPLITS (pre-registration section 19)");
{
    // families A and B must draw exactly what they drew before family C existed: every number of 40 scenes of each, and
    // each sky at three directions, summed with position weights. 3551749752.4726539 over 4,884 numbers, recorded
    // before makeScene learned family C.
    let fp = 0, k = 1;
    const walk = (v) => { if (typeof v === "number") fp += v * ((k++ % 97) + 1); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") for (const key of Object.keys(v).sort()) if (key !== "sky") walk(v[key]); };
    for (const fam of ["A", "B"]) for (let s = 900000; s < 900040; s++) { const S = makeScene(fam, s); walk(S); for (const d of [[0, 1, 0], [0, -1, 0], [0.6, 0.2, 0.77]]) walk(S.sky(d)); }
    ok("!! families A and B are untouched by family C: the fingerprint of 80 scenes is the one recorded before C existed", fp.toPrecision(17) === "3551749752.4726539" && k === 4885,
        `${fp.toPrecision(17)} over ${k - 1} numbers`);
    let shape = true, lights = true, sky = true, mats = true, nGloss = 0, nRough = 0, noAB = true;
    for (let s = 900000; s < 900300; s++) {
        const S = makeScene("C", s), L = S.scene.filter((o) => o.emit), body = S.scene.slice(1).filter((o) => !o.emit);
        shape &&= S.family === "C" && S.scene[0].radius === 100 && S.scene[0].sigma >= 0.2 && S.scene[0].sigma <= 0.5 && body.length >= 3 && body.length <= 6;
        const warm = L[0]?.emit, cool = L[1]?.emit;
        lights &&= L.length === 2 && L.every((o) => o.radius >= 0.15 && o.radius <= 0.3) && Array.isArray(warm) && Array.isArray(cool) &&
            Math.abs(warm[1] / warm[0] - 0.7) < 1e-12 && Math.abs(warm[2] / warm[0] - 0.4) < 1e-12 && Math.abs(cool[0] / cool[2] - 0.4) < 1e-12 &&
            Math.abs(cool[1] / cool[2] - 0.6) < 1e-12 && warm[0] >= 18 && warm[0] <= 42 && cool[2] >= 18 && cool[2] <= 42;
        const kv = S.sky([0, 1, 0]); sky &&= kv >= 0.01 && kv <= 0.05 && S.sky([0.3, -0.9, 0.1]) === kv;
        body.forEach((o, i) => {
            if (i % 2 === 1) { mats &&= o.roughness >= 0.03 && o.roughness <= 0.1 && o.ior >= 1.4 && o.ior <= 1.7 && o.albedo === undefined; nGloss++; }
            else { mats &&= o.sigma >= 0.3 && o.sigma <= 0.7 && Array.isArray(o.albedo) && o.roughness === undefined; nRough++; }
        });
        for (const fam of ["A", "B"]) noAB &&= makeScene(fam, s).scene.every((o) => o.sigma === undefined && o.ior === undefined);
    }
    ok("!! family C over 300 scenes: a rough-diffuse ground, 3-6 spheres alternating rough diffuse (sigma 0.3-0.7) and glossy dielectric (roughness 0.03-0.1, ior 1.4-1.7)",
        shape && mats && nGloss > 300 && nRough > 300, `${nRough} rough-diffuse, ${nGloss} glossy`);
    ok("!! ...lit by two emitters of radius 0.15-0.3, one warm (1 : 0.7 : 0.4) and one cool (0.4 : 0.6 : 1), strength 18-42, under a uniform sky of 0.01-0.05", lights && sky);
    ok("  ...and neither material is anywhere in families A or B", noAB);
    // the guide buffers on a family C scene: a rough-diffuse hit gives its albedo, a glossy hit and an emitter give 1
    const S = makeScene("C", 900007), G = guideBuffers(S, 24, 24), B = cameraBasis(S);
    let checked = 0, right = true;
    for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
        const hit = intersect(S.eye, pixelRay(x, y, 0.5, 0.5, 24, 24, B), S.scene); if (!hit) continue;
        const o = hit.sphere, want = o.emit || o.roughness !== undefined ? [1, 1, 1] : o.albedo, p = (y * 24 + x) * 3;
        right &&= [0, 1, 2].every((c) => G.albedo[p + c] === want[c]); checked++;
    }
    ok("  family C's guide buffers: a rough-diffuse hit carries its albedo; a glossy hit and an emitter carry 1", right && checked > 200, `${checked} pixels`);
    // the mixed splits
    const T = SPLITS_R5, mixed = [T.train, T.val, T.T1];
    const seen4 = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4].flatMap((S2) => Object.values(S2).flatMap((x) => x.seeds)));
    const newSeeds = [...T.train.seeds.slice(12), ...T.val.seeds.slice(2), ...T.T1.seeds, ...T.T2.seeds];
    ok("!! SPLITS_R5: train 12 A (round 1's first twelve) + 12 new B; val 2 + 2; H1's set 6 new A + 6 new B; H2's set 12 of family C -- every new seed on a range no earlier split touched",
        T.train.seeds.length === 24 && T.train.seeds.slice(0, 12).every((s2, i) => s2 === SPLITS.train.seeds[i]) && T.train.families.filter((f) => f === "A").length === 12 &&
        T.val.seeds.length === 4 && T.T1.seeds.length === 12 && T.T1.families.filter((f) => f === "B").length === 6 && T.T2.family === "C" && !T.T2.families &&
        T.T2.seeds.length === 12 && newSeeds.every((s2) => !seen4.has(s2)) && mixed.every((sp) => sp.families.length === sp.seeds.length));
    ok("  familyOf reads a mixed split's own entry per seed, and a single-family split's family", familyOf(T.train, 0) === "A" && familyOf(T.train, 23) === "B" &&
        familyOf(T.T1, 6) === "B" && familyOf(T.T2, 3) === "C" && familyOf(SPLITS.T2, 0) === "B");
    let refused5 = 0;
    for (const s2 of newSeeds) { try { renderImages("C", s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused5++; } }
    const five = [...new Set([...seen4, ...newSeeds])].flatMap((s2) => { const r = renderSeeds(s2); return [r.input, r.ref, r.ref2]; });
    ok("!! every new seed is refused without harvest, and C5 holds over five rounds' scenes", refused5 === newSeeds.length && new Set(five).size === five.length,
        `${refused5} of ${newSeeds.length} refused; ${five.length} render seeds`);
    // the emitter-mask round's splits (section 21)
    const U = SPLITS_R6, seen5 = new Set([...seen4, ...newSeeds]), r6 = [...U.T1.seeds, ...U.T2.seeds];
    let refused6 = 0;
    for (const s2 of r6) { try { renderImages("C", s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused6++; } }
    const six = [...new Set([...seen5, ...r6])].flatMap((s2) => { const r = renderSeeds(s2); return [r.input, r.ref, r.ref2]; });
    ok("!! SPLITS_R6: round 5's training and validation scenes, and NEW test scenes -- H1 6 A (16000) + 6 B (17000), H2 12 of C (18000) -- refused without harvest; C5 over six rounds",
        U.train === T.train && U.val === T.val && U.T1.families.join() === T.T1.families.join() && U.T2.family === "C" && U.T2.seeds.length === 12 &&
        r6.every((s2) => !seen5.has(s2)) && new Set(r6).size === 24 && refused6 === 24 && new Set(six).size === six.length, `${six.length} render seeds`);
}

console.log("\n6. THE RANDOMIZED FAMILY AND ITS SPLITS (pre-registration section 23)");
{
    // family C is the test family again: it must draw exactly what rounds 5 and 6 drew. 1793200622.0119343 over 2,780
    // numbers, recorded before makeScene learned family R.
    let fp = 0, k = 1;
    const walk = (v) => { if (typeof v === "number") fp += v * ((k++ % 97) + 1); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") for (const key of Object.keys(v).sort()) if (key !== "sky") walk(v[key]); };
    for (let s2 = 900000; s2 < 900040; s2++) { const S = makeScene("C", s2); walk(S); for (const d of [[0, 1, 0], [0, -1, 0], [0.6, 0.2, 0.77]]) walk(S.sky(d)); }
    ok("!! family C is untouched by family R: the fingerprint of 40 C scenes is the one recorded before R existed", fp.toPrecision(17) === "1793200622.0119343" && k === 2781,
        `${fp.toPrecision(17)} over ${k - 1} numbers`);
    let shape = true, mats = true, lights = true, sky = true, eye = true, noC = true, nLamb = 0, nMetal = 0;
    const kinds = new Set(), lo = { alb: 1, rough: 1, rad: 1 }, hi = { alb: 0, rough: 0, rad: 0 };
    for (let s2 = 900000; s2 < 900300; s2++) {
        const S = makeScene("R", s2), g = S.scene[0], L = S.scene.filter((o) => o.emit), body = S.scene.slice(1).filter((o) => !o.emit);
        shape &&= S.family === "R" && g.radius === 100 && g.albedo.every((v) => v >= 0.2 && v <= 0.8) && body.length >= 2 && body.length <= 8 &&
            body.every((o) => o.radius >= 0.15 && o.radius <= 0.8 && Math.abs(o.centre[1] - o.radius) < 1e-12 && Math.abs(o.centre[0]) <= 2 && Math.abs(o.centre[2]) <= 2);
        for (const o of body) {
            if (o.roughness === undefined) { mats &&= o.albedo.every((v) => v >= 0.05 && v <= 0.95); nLamb++; lo.alb = Math.min(lo.alb, ...o.albedo); hi.alb = Math.max(hi.alb, ...o.albedo); }
            else { mats &&= o.roughness >= 0.05 && o.roughness <= 0.8 && o.F0.every((v) => v >= 0.2 && v <= 1) && o.albedo === undefined; nMetal++; lo.rough = Math.min(lo.rough, o.roughness); hi.rough = Math.max(hi.rough, o.roughness); }
        }
        const power = L.reduce((a, o) => a + o.radius * o.radius * o.emit, 0);
        lights &&= L.length >= 1 && L.length <= 2 && L.every((o) => typeof o.emit === "number" && o.emit <= 30 && o.radius >= 0.15 && o.radius <= 0.5) && power <= 3 + 1e-12;
        for (const o of L) { lo.rad = Math.min(lo.rad, o.radius); hi.rad = Math.max(hi.rad, o.radius); }
        kinds.add(S.skyKind);
        if (S.skyKind === "uniform") sky &&= S.sky([0, 1, 0]) >= 0.1 && S.sky([0, 1, 0]) <= 0.8 && S.sky([0.3, -0.9, 0.1]) === S.sky([0, 1, 0]);
        const R = Math.hypot(S.eye[0], S.eye[2]); eye &&= R >= 3.5 && R <= 5.5 && S.eye[1] >= 0.7 && S.eye[1] <= 2.5 && S.fovDeg === 40;
        noC &&= S.scene.every((o) => o.sigma === undefined && o.ior === undefined && !Array.isArray(o.emit));
    }
    ok("!! family R over 300 scenes: a Lambertian ground, 2-8 resting spheres, each Lambertian (two in three) or a microfacet conductor; 1-2 white emitters sharing a power of at most 3",
        shape && mats && lights && eye && nLamb / (nLamb + nMetal) > 0.6 && nLamb / (nLamb + nMetal) < 0.73, `${nLamb} Lambertian, ${nMetal} conductors`);
    ok("  ...under a gradient, a band or a uniform sky -- all three drawn, the uniform one never below 0.1", sky && kinds.size === 3);
    ok("!! ...and NOTHING of family C's: no rough diffuse, no dielectric, no coloured emitter, anywhere in 300 scenes", noC);
    ok("  R is broad: its draws reach past A's and B's ranges -- albedo below 0.1 and above 0.9, roughness below 0.1 and above 0.7, emitter radius 0.15-0.5",
        lo.alb < 0.1 && hi.alb > 0.9 && lo.rough < 0.1 && hi.rough > 0.7 && lo.rad < 0.17 && hi.rad > 0.48,
        `albedo ${lo.alb.toFixed(2)}-${hi.alb.toFixed(2)}, roughness ${lo.rough.toFixed(2)}-${hi.rough.toFixed(2)}, radius ${lo.rad.toFixed(2)}-${hi.rad.toFixed(2)}`);
    // the splits
    const V = SPLITS_R7, seen6 = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6].flatMap((S2) => Object.values(S2).flatMap((x) => x.seeds)));
    const r7 = Object.values(V).flatMap((x) => x.seeds);
    let refused7 = 0;
    for (const s2 of r7) { try { renderImages("R", s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused7++; } }
    const seven = [...new Set([...seen6, ...r7])].flatMap((s2) => { const r = renderSeeds(s2); return [r.input, r.ref, r.ref2]; });
    ok("!! SPLITS_R7: 96 training scenes of R, 4 for val, 12 for H1, and family C for H2 -- every seed new, refused without harvest; C5 over seven rounds",
        V.train.family === "R" && V.train.seeds.length === 96 && V.val.family === "R" && V.val.seeds.length === 4 && V.T1.family === "R" && V.T1.seeds.length === 12 &&
        V.T2.family === "C" && V.T2.seeds.length === 12 && r7.every((s2) => !seen6.has(s2)) && new Set(r7).size === r7.length && refused7 === r7.length &&
        new Set(seven).size === seven.length, `${refused7} of ${r7.length} refused; ${seven.length} render seeds`);
}

console.log("\n7. ROUND 8'S SPLITS (pre-registration section 26)");
{
    // round 7's training and validation scenes, the same objects; only the test scenes are new
    const X = SPLITS_R8, seen7 = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7].flatMap((S2) => Object.values(S2).flatMap((x) => x.seeds)));
    const r8 = [...X.T1.seeds, ...X.T2.seeds];
    let refused8 = 0;
    for (const s2 of r8) { try { renderImages("R", s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused8++; } }
    const eight = [...new Set([...seen7, ...r8])].flatMap((s2) => { const r = renderSeeds(s2); return [r.input, r.ref, r.ref2]; });
    ok("!! SPLITS_R8: round 7's training and validation scenes, and NEW test scenes -- H1 12 of R (24000), H2 12 of C (25000) -- refused without harvest; C5 over eight rounds",
        X.train === SPLITS_R7.train && X.val === SPLITS_R7.val && X.T1.family === "R" && X.T1.seeds.length === 12 && X.T2.family === "C" && X.T2.seeds.length === 12 &&
        r8.every((s2) => !seen7.has(s2)) && new Set(r8).size === 24 && refused8 === 24 && new Set(eight).size === eight.length,
        `${refused8} of ${r8.length} refused; ${eight.length} render seeds`);
}

console.log("\n8. ROUND 9'S SPLITS (pre-registration section 28)");
{
    const Y = SPLITS_R9, seen8 = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7, SPLITS_R8].flatMap((S2) => Object.values(S2).flatMap((x) => x.seeds)));
    const r9 = [...Y.T1.seeds, ...Y.T2.seeds];
    let refused9 = 0;
    for (const s2 of r9) { try { renderImages("R", s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused9++; } }
    const nine = [...new Set([...seen8, ...r9])].flatMap((s2) => { const r = renderSeeds(s2); return [r.input, r.ref, r.ref2]; });
    ok("!! SPLITS_R9: round 7's training and validation scenes again, and NEW test scenes -- H1 12 of R (26000), H2 12 of C (27000) -- refused without harvest; C5 over nine rounds",
        Y.train === SPLITS_R7.train && Y.val === SPLITS_R7.val && Y.T1.family === "R" && Y.T1.seeds.length === 12 && Y.T2.family === "C" && Y.T2.seeds.length === 12 &&
        r9.every((s2) => !seen8.has(s2)) && new Set(r9).size === 24 && refused9 === 24 && new Set(nine).size === nine.length,
        `${refused9} of ${r9.length} refused; ${nine.length} render seeds`);
}

console.log("\n9. ROUND 10'S SPLITS -- TRAINED ON FAMILY C (pre-registration section 30)");
{
    const Z = SPLITS_R10, seen9 = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7, SPLITS_R8, SPLITS_R9].flatMap((S2) => Object.values(S2).flatMap((x) => x.seeds)));
    const r10 = Object.values(Z).flatMap((x) => x.seeds);
    let refused10 = 0;
    for (const s2 of r10) { try { renderImages("C", s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused10++; } }
    const ten = [...new Set([...seen9, ...r10])].flatMap((s2) => { const r = renderSeeds(s2); return [r.input, r.ref, r.ref2]; });
    ok("!! SPLITS_R10: 96 training scenes and 4 for val of FAMILY C, H1 on 12 new of C (32000), H2 on 12 new of R (33000) -- every seed new, refused without harvest; C5 over ten rounds",
        Z.train.family === "C" && Z.train.seeds.length === 96 && Z.val.family === "C" && Z.val.seeds.length === 4 && Z.T1.family === "C" && Z.T1.seeds.length === 12 &&
        Z.T2.family === "R" && Z.T2.seeds.length === 12 && r10.every((s2) => !seen9.has(s2)) && new Set(r10).size === r10.length && refused10 === r10.length &&
        new Set(ten).size === ten.length, `${refused10} of ${r10.length} refused; ${ten.length} render seeds`);
}

console.log("\n10. ROUND 11'S SPLITS -- ONE NETWORK FOR BOTH FAMILIES (pre-registration section 32)");
{
    const V = SPLITS_R11, seen10 = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7, SPLITS_R8, SPLITS_R9, SPLITS_R10].flatMap((S2) => Object.values(S2).flatMap((x) => x.seeds)));
    const r11 = [...V.T1.seeds, ...V.T2.seeds];
    let refused11 = 0;
    for (const s2 of r11) { try { renderImages("R", s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused11++; } }
    const eleven = [...new Set([...seen10, ...r11])].flatMap((s2) => { const r = renderSeeds(s2); return [r.input, r.ref, r.ref2]; });
    // each training and val scene is the scene an earlier round drew: the same seed AS THE SAME FAMILY
    const asBefore = (split, a, b) => split.seeds.every((s2, i) => (i < a.seeds.length ? s2 === a.seeds[i] && familyOf(split, i) === a.family
                                                                                    : s2 === b.seeds[i - a.seeds.length] && familyOf(split, i) === b.family));
    ok("!! SPLITS_R11: round 7's 96 scenes of R and round 10's 96 of C, each as its own family, both rounds' val scenes; H1 on 12 new of R (34000), H2 on 12 new of C (35000) -- refused without harvest; C5 over eleven rounds",
        V.train.seeds.length === 192 && asBefore(V.train, SPLITS_R7.train, SPLITS_R10.train) && V.val.seeds.length === 8 && asBefore(V.val, SPLITS_R7.val, SPLITS_R10.val) &&
        V.T1.family === "R" && V.T1.seeds.length === 12 && V.T1.seeds[0] === 34000 && V.T2.family === "C" && V.T2.seeds.length === 12 && V.T2.seeds[0] === 35000 &&
        r11.every((s2) => !seen10.has(s2)) && new Set(r11).size === 24 && refused11 === 24 && new Set(eleven).size === eleven.length,
        `${refused11} of ${r11.length} refused; ${eleven.length} render seeds`);
}

console.log("\n11. THE MESH ROUND -- FAMILIES V AND M, THE ENGINE'S OWN GEOMETRY IN R'S SCENES (pre-registration section 79)");
{
    const { SPLITS_MESH, signedVolume } = D;
    const { render } = await import(pathToFileURL(path.join(ENG, "physics", "render", "pathTracer.mjs")).href);
    const { triNormal } = await import(pathToFileURL(path.join(ENG, "mesh", "meshBVH.mjs")).href);
    const { emitterCoverage } = await import(pathToFileURL(path.join(ENG, "render", "denoiseMask.mjs")).href);
    // family R is the family the shipped network was trained on, and V and M are built FROM it: it must draw exactly
    // what it drew before they existed. 1675988019.5704567 over 2,685 numbers, computed from HEAD's module before V and M.
    let fp = 0, k = 1;
    const walk = (v) => { if (typeof v === "number") fp += v * ((k++ % 97) + 1); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") for (const key of Object.keys(v).sort()) walk(v[key]); };
    for (let s2 = 900000; s2 < 900040; s2++) { const S = makeScene("R", s2); walk(S); for (const d of [[0, 1, 0], [0, -1, 0], [0.6, 0.2, 0.77]]) walk(S.sky(d)); }
    ok("!! family R is untouched by V and M: the fingerprint of 40 R scenes is the one computed before they existed",
        fp.toPrecision(17) === "1675988019.5704567" && k === 2686, `${fp.toPrecision(17)} over ${k - 1} numbers`);

    // every V and M scene is R's scene for its seed with each resting sphere replaced, in its footprint, with its material
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const matOf = (o) => { const { centre, radius, bvh, mesh, ...m } = o; return m; };
    let asR = true, inBox = true, outward = true, axisAligned = true, materials = true, counted = 0, kinds = { lathe: 0, extrude: 0 }, conductorMeshes = 0;
    for (const fam of ["V", "M"]) for (let s2 = 900400; s2 < 900430; s2++) {
        const S = makeScene(fam, s2), R = makeScene("R", s2);
        asR &&= S.family === fam && S.scene.length === R.scene.length && same(S.scene[0], R.scene[0]) && same(S.eye, R.eye) && same(S.look, R.look) &&
            S.fovDeg === R.fovDeg && S.skyKind === R.skyKind && [[0, 1, 0], [0.3, -0.2, 0.93]].every((d) => S.sky(d) === R.sky(d));
        S.scene.forEach((o, i) => {
            const r = R.scene[i];
            if (i === 0 || r.emit) { asR &&= same(o, r); return; }
            counted++;
            const t = o.bvh && o.bvh.tris, [x, , z] = r.centre, rad = r.radius;
            if (!t) { asR = false; return; }
            const want = matOf(r); if (want.albedo === undefined) { want.albedo = 0; conductorMeshes++; }
            materials &&= same(matOf(o), want);
            // to 1e-6, not 1e-9: lathe and extrudePolygon hand back FLOAT32 positions, and an extruded point lands up to
            // 1.6e-8 past the box -- float32 rounding at this size, measured, not a mesh outside its footprint
            const e = 1e-6;
            for (let j = 0; j < t.length; j += 3) inBox &&= t[j] >= x - rad - e && t[j] <= x + rad + e && t[j + 1] >= -e && t[j + 1] <= 2 * rad + e && t[j + 2] >= z - rad - e && t[j + 2] <= z + rad + e;
            outward &&= signedVolume(t) > 0;
            if (fam === "V") for (let j = 0; j < t.length; j += 9) { const n = triNormal(t, j); axisAligned &&= n.filter((v) => Math.abs(v) > 1e-9).length === 1; }
            else (o.mesh.tris % 48 === 0 && o.mesh.tris >= 4 * 48 ? kinds.lathe++ : kinds.extrude++);
        });
    }
    ok("!! V and M are R's scene for the same seed -- ground, emitters, sky, camera -- with every resting sphere replaced by a mesh",
        asR && counted > 100, `${counted} meshes over 60 scenes`);
    ok("!! each mesh carries its sphere's material and nothing else (a conductor's never-read albedo set to 0), and sits inside the sphere's footprint box",
        materials && inBox && conductorMeshes > 0, `${conductorMeshes} conductor meshes`);
    ok("!! every mesh is wound OUTWARD -- the tracer takes a hit's normal as it comes -- and every voxel triangle faces along one axis",
        outward && axisAligned);
    ok("  M draws both of its kinds, lathed and extruded", kinds.lathe > 5 && kinds.extrude > 5, JSON.stringify(kinds));
    const A = makeScene("V", 900401), B = makeScene("V", 900401);
    ok("  deterministic in (family, seed): the same seed gives the same triangles, bit for bit",
        A.scene.every((o, i) => !o.bvh || (o.bvh.tris.length === B.scene[i].bvh.tris.length && o.bvh.tris.every((v, j) => Object.is(v, B.scene[i].bvh.tris[j])))));

    // the conductor's albedo is never read: one conductor mesh rendered at albedo 0 and at albedo 1, bit for bit
    let probe = null;
    for (let s2 = 900400; s2 < 900430 && !probe; s2++) { const S = makeScene("V", s2); const i = S.scene.findIndex((o) => o.bvh && o.roughness !== undefined); if (i > 0) probe = { S, i }; }
    if (probe) {
        const o = (sc) => render(sc, { w: 12, h: 12, spp: 4, seed: 3, rgb: true, eye: probe.S.eye, look: probe.S.look, up: probe.S.up, fovDeg: probe.S.fovDeg, sky: probe.S.sky });
        const at = (a) => probe.S.scene.map((x, j) => (j === probe.i ? { ...x, albedo: a } : x));
        const y0 = o(at(0)), y1 = o(at(1));
        ok("!! a conductor mesh's albedo is NEVER READ: rendered at albedo 0 and at 1, the image is the same bit for bit",
            y0.every((v, j) => Object.is(v, y1[j])), `scene ${probe.S.seed}, entry ${probe.i}`);
    } else ok("!! a conductor mesh to render was found in 30 V scenes", false);

    // the guide buffers and the emitter mask read a mesh hit as they read a sphere's
    const G = makeScene("V", 900402), W = 24, g = guideBuffers(G, W, W), Bc = cameraBasis(G);
    let meshPx = 0, guideOk = true;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
        const hit = intersect(G.eye, pixelRay(x, y, 0.5, 0.5, W, W, Bc), G.scene), i = (y * W + x) * 3;
        if (!hit || !hit.sphere.bvh) continue;
        meshPx++;
        const src = hit.sphere.roughness !== undefined ? hit.sphere.F0 : hit.sphere.albedo;
        guideOk &&= [0, 1, 2].every((c) => g.albedo[i + c] === src[c] && g.normal[i + c] === hit.N[c]);
    }
    const cov = emitterCoverage(G, W, W);
    ok("  on a mesh hit the guide buffers carry the mesh's base colour and its face normal, and the emitter mask runs over a mesh scene",
        meshPx > 10 && guideOk && cov.length === W * W && cov.every((v) => v >= 0 && v <= 1), `${meshPx} mesh pixels of ${W * W}`);

    // the splits: test sets only, on ranges no earlier split touched, refused without harvest, C5 across the round
    const earlier = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7, SPLITS_R8, SPLITS_R9, SPLITS_R10, SPLITS_R11].flatMap((S) => Object.values(S).flatMap((x) => x.seeds)));
    const mesh = [...SPLITS_MESH.T1.seeds, ...SPLITS_MESH.T2.seeds];
    let refused = 0;
    for (const s2 of mesh) { try { renderImages(SPLITS_MESH.T1.seeds.includes(s2) ? "V" : "M", s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused++; } }
    const rs = mesh.flatMap((s2) => { const r = D.renderSeeds(s2); return [r.input, r.ref, r.ref2]; });
    ok("!! SPLITS_MESH: no training split; H1 on 12 of V (36000), H2 on 12 of M (37000), no seed an earlier split used, every one refused without harvest, 72 distinct render seeds",
        Object.keys(SPLITS_MESH).join() === "T1,T2" && SPLITS_MESH.T1.family === "V" && SPLITS_MESH.T1.seeds[0] === 36000 && SPLITS_MESH.T1.seeds.length === 12 &&
        SPLITS_MESH.T2.family === "M" && SPLITS_MESH.T2.seeds[0] === 37000 && SPLITS_MESH.T2.seeds.length === 12 && mesh.every((s2) => !earlier.has(s2)) &&
        refused === 24 && new Set(rs).size === 72, `${refused} of 24 refused`);
}

console.log("\n12. THE UPSCALE ROUND'S SPLIT (pre-registration section 81)");
{
    const { SPLITS_FSR1, SPLITS_MESH } = D;
    const S1 = SPLITS_FSR1.T1, earlier = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7, SPLITS_R8, SPLITS_R9, SPLITS_R10, SPLITS_R11, SPLITS_MESH]
        .flatMap((S) => Object.values(S).flatMap((x) => x.seeds)));
    let refused = 0;
    S1.seeds.forEach((s2, i) => { try { renderImages(familyOf(S1, i), s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused++; } });
    ok("!! SPLITS_FSR1: one test set, 6 new scenes of R (40000) then 6 of C (41000), each drawn as its own family, on seeds no earlier split used, every one refused without harvest",
        Object.keys(SPLITS_FSR1).join() === "T1" && S1.seeds.length === 12 && S1.seeds.slice(0, 6).every((s2, i) => s2 === 40000 + i && familyOf(S1, i) === "R") &&
        S1.seeds.slice(6).every((s2, i) => s2 === 41000 + i && familyOf(S1, 6 + i) === "C") && S1.seeds.every((s2) => !earlier.has(s2)) && refused === 12,
        `${refused} of 12 refused`);
}

console.log("\n13. ROUND 29'S SPLIT (pre-registration section 89)");
{
    const { SPLITS_HALFRES, SPLITS_FSR1, SPLITS_MESH } = D;
    const S1 = SPLITS_HALFRES.T1, earlier = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7, SPLITS_R8, SPLITS_R9, SPLITS_R10, SPLITS_R11, SPLITS_MESH, SPLITS_FSR1]
        .flatMap((S) => Object.values(S).flatMap((x) => x.seeds)));
    let refused = 0;
    S1.seeds.forEach((s2, i) => { try { renderImages(familyOf(S1, i), s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused++; } });
    ok("!! SPLITS_HALFRES: one test set, 6 new scenes of R (42000) then 6 of C (43000), each drawn as its own family, on seeds no earlier split used (round 26's among them), every one refused without harvest",
        Object.keys(SPLITS_HALFRES).join() === "T1" && S1.seeds.length === 12 && S1.seeds.slice(0, 6).every((s2, i) => s2 === 42000 + i && familyOf(S1, i) === "R") &&
        S1.seeds.slice(6).every((s2, i) => s2 === 43000 + i && familyOf(S1, 6 + i) === "C") && S1.seeds.every((s2) => !earlier.has(s2)) && refused === 12,
        `${refused} of 12 refused`);
}

console.log("\n14. ROUND 30'S SPLIT (pre-registration section 91)");
{
    const { SPLITS_EMITTER, SPLITS_HALFRES, SPLITS_FSR1, SPLITS_MESH } = D;
    const S1 = SPLITS_EMITTER.T1, earlier = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7, SPLITS_R8, SPLITS_R9, SPLITS_R10, SPLITS_R11, SPLITS_MESH, SPLITS_FSR1, SPLITS_HALFRES]
        .flatMap((S) => Object.values(S).flatMap((x) => x.seeds)));
    let refused = 0;
    S1.seeds.forEach((s2, i) => { try { renderImages(familyOf(S1, i), s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused++; } });
    ok("!! SPLITS_EMITTER: one test set, 6 new scenes of R (44000) then 6 of C (45000), each drawn as its own family, on seeds no earlier split used (rounds 26 and 29's among them), every one refused without harvest",
        Object.keys(SPLITS_EMITTER).join() === "T1" && S1.seeds.length === 12 && S1.seeds.slice(0, 6).every((s2, i) => s2 === 44000 + i && familyOf(S1, i) === "R") &&
        S1.seeds.slice(6).every((s2, i) => s2 === 45000 + i && familyOf(S1, 6 + i) === "C") && S1.seeds.every((s2) => !earlier.has(s2)) && refused === 12,
        `${refused} of 12 refused`);
}

console.log("\n15. ROUND 32'S SPLIT (pre-registration section 95)");
{
    const { SPLITS_TEMPORALUP, SPLITS_EMITTER, SPLITS_HALFRES, SPLITS_FSR1, SPLITS_MESH } = D;
    const S1 = SPLITS_TEMPORALUP.T1, earlier = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7, SPLITS_R8, SPLITS_R9, SPLITS_R10, SPLITS_R11, SPLITS_MESH, SPLITS_FSR1, SPLITS_HALFRES, SPLITS_EMITTER]
        .flatMap((S) => Object.values(S).flatMap((x) => x.seeds)));
    let refused = 0;
    S1.seeds.forEach((s2, i) => { try { renderImages(familyOf(S1, i), s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused++; } });
    ok("!! SPLITS_TEMPORALUP: one test set, 6 new scenes of R (46000) then 6 of C (47000), each its own family, on seeds no earlier split used, every one refused without harvest",
        Object.keys(SPLITS_TEMPORALUP).join() === "T1" && S1.seeds.length === 12 && S1.seeds.slice(0, 6).every((s2, i) => s2 === 46000 + i && familyOf(S1, i) === "R") &&
        S1.seeds.slice(6).every((s2, i) => s2 === 47000 + i && familyOf(S1, 6 + i) === "C") && S1.seeds.every((s2) => !earlier.has(s2)) && refused === 12,
        `${refused} of 12 refused`);
}

console.log("\n16. ROUND 47'S SPLITS (pre-registration section 116)");
{
    const { SPLITS_R47, SPLITS_TEMPORALUP, SPLITS_EMITTER, SPLITS_HALFRES, SPLITS_FSR1, SPLITS_MESH } = D;
    const earlier = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7, SPLITS_R8, SPLITS_R9, SPLITS_R10, SPLITS_R11, SPLITS_MESH, SPLITS_FSR1, SPLITS_HALFRES, SPLITS_EMITTER, SPLITS_TEMPORALUP]
        .flatMap((S) => Object.values(S).flatMap((x) => x.seeds)));
    const tests = [...SPLITS_R47.T1.seeds.map((s2) => ["R", s2]), ...SPLITS_R47.T2.seeds.map((s2) => ["C", s2])];
    let refused = 0;
    for (const [f, s2] of tests) { try { renderImages(f, s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused++; } }
    ok("!! SPLITS_R47: round 11's training and val scenes exactly (the same objects), H1 on 12 new scenes of R (48000) and H2 on 12 of C (49000), on seeds no earlier split used, every test seed refused without harvest",
        Object.keys(SPLITS_R47).join() === "train,val,T1,T2" && SPLITS_R47.train === SPLITS_R11.train && SPLITS_R47.val === SPLITS_R11.val &&
        SPLITS_R47.T1.family === "R" && SPLITS_R47.T1.seeds.every((s2, i) => s2 === 48000 + i) && SPLITS_R47.T1.seeds.length === 12 &&
        SPLITS_R47.T2.family === "C" && SPLITS_R47.T2.seeds.every((s2, i) => s2 === 49000 + i) && SPLITS_R47.T2.seeds.length === 12 &&
        tests.every(([, s2]) => !earlier.has(s2)) && refused === 24,
        `${refused} of 24 refused`);
}

// round 32: guideBuffers' offset shifts the grid as the path tracer's pixelOffset does -- none and [0, 0] the same buffers, and a
// one-pixel offset pixel x's guides what pixel x + 1's were
{
    const S = D.makeScene("R", 990000), g0 = D.guideBuffers(S, 24, 16), gz = D.guideBuffers(S, 24, 16, [0, 0]), g1 = D.guideBuffers(S, 24, 16, [1, 0]);
    let k = 0, n = 0;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 23; x++) for (let c = 0; c < 3; c++) { n += 2; k += Object.is(g1.albedo[(y * 24 + x) * 3 + c], g0.albedo[(y * 24 + x + 1) * 3 + c]) + Object.is(g1.normal[(y * 24 + x) * 3 + c], g0.normal[(y * 24 + x + 1) * 3 + c]); }
    ok("round 32: guideBuffers with offset [0, 0] is guideBuffers bit for bit, and a one-pixel offset is the next pixel's guides",
       g0.albedo.every((v, i) => Object.is(v, gz.albedo[i])) && g0.normal.every((v, i) => Object.is(v, gz.normal[i])) && k === n && new Set(Array.from(g0.normal)).size > 10, `${k} of ${n}`);
}

console.log("\n17. ROUND 56: FAMILIES VC AND MC, THE SAME SHAPES IN FAMILY C'S MATERIALS AND LIGHT (pre-registration section 127)");
{
    const { SPLITS_MESH_C, SPLITS_MESH, SPLITS_FSR1, SPLITS_HALFRES, SPLITS_EMITTER, SPLITS_TEMPORALUP, SPLITS_R47, signedVolume } = D;
    const { render } = await import(pathToFileURL(path.join(ENG, "physics", "render", "pathTracer.mjs")).href);
    const { triNormal } = await import(pathToFileURL(path.join(ENG, "mesh", "meshBVH.mjs")).href);
    // family C is the family VC and MC are built from: it draws what it drew before R existed (section 10's fingerprint, again here)
    let fp = 0, k = 1;
    const walk = (v) => { if (typeof v === "number") fp += v * ((k++ % 97) + 1); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") for (const key of Object.keys(v).sort()) walk(v[key]); };
    for (let s2 = 900000; s2 < 900040; s2++) { const S = makeScene("C", s2); walk(S); for (const d of [[0, 1, 0], [0, -1, 0], [0.6, 0.2, 0.77]]) walk(S.sky(d)); }
    ok("!! family C is untouched by VC and MC: the fingerprint of 40 C scenes is the one recorded before R existed",
        fp.toPrecision(17) === "1793200622.0119343" && k === 2781, `${fp.toPrecision(17)} over ${k - 1} numbers`);
    // every VC and MC scene is C's scene for its seed, each resting sphere replaced, in its footprint, with its material;
    // and its shapes are V's and M's kinds -- voxels facing along one axis, lathes and extrusions
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), matOf = (o) => { const { centre, radius, bvh, mesh, ...m } = o; return m; };
    let asC = true, inBox = true, out = true, axisAligned = true, materials = true, counted = 0, kinds = { lathe: 0, extrude: 0 }, mats = { sigma: 0, ior: 0 };
    for (const fam of ["VC", "MC"]) for (let s2 = 900400; s2 < 900430; s2++) {
        const S = makeScene(fam, s2), C = makeScene("C", s2);
        asC &&= S.family === fam && S.skyKind === "dark" && S.scene.length === C.scene.length && same(S.scene[0], C.scene[0]) && same(S.eye, C.eye) && same(S.look, C.look) &&
            S.fovDeg === C.fovDeg && S.skyKind === C.skyKind && [[0, 1, 0], [0.3, -0.2, 0.93]].every((d) => S.sky(d) === C.sky(d));
        S.scene.forEach((o, i) => {
            const c = C.scene[i];
            if (!c) { asC = false; return; }   // D43 drew R's scene, of another length: a row's red, not a crash
            if (i === 0 || c.emit) { asC &&= same(o, c); return; }
            counted++;
            const t = o.bvh && o.bvh.tris, [x, , z] = c.centre, rad = c.radius;
            if (!t) { asC = false; return; }
            const want = matOf(c); if (want.albedo === undefined) want.albedo = 0;
            materials &&= same(matOf(o), want) && o.mesh.kind === fam;
            if (o.sigma !== undefined) mats.sigma++; if (o.ior !== undefined) mats.ior++;
            const e = 1e-6;
            for (let j = 0; j < t.length; j += 3) inBox &&= t[j] >= x - rad - e && t[j] <= x + rad + e && t[j + 1] >= -e && t[j + 1] <= 2 * rad + e && t[j + 2] >= z - rad - e && t[j + 2] <= z + rad + e;
            out &&= signedVolume(t) > 0;
            if (fam === "VC") for (let j = 0; j < t.length; j += 9) { const n = triNormal(t, j); axisAligned &&= n.filter((v) => Math.abs(v) > 1e-9).length === 1; }
            else (o.mesh.tris % 48 === 0 && o.mesh.tris >= 4 * 48 ? kinds.lathe++ : kinds.extrude++);
        });
    }
    ok("!! round 56: VC and MC are C's scene for the same seed -- its ground, coloured emitters, dark sky, camera -- with every resting sphere replaced by a mesh",
        asC && counted > 100, `${counted} meshes over 60 scenes`);
    ok("!! ...each mesh carrying its sphere's material and nothing else, rough-diffuse and dielectric both (a dielectric's never-read albedo set to 0), inside the sphere's footprint, wound outward",
        materials && inBox && out && mats.sigma > 10 && mats.ior > 10, JSON.stringify(mats));
    ok("  ...VC's every triangle faces along one axis, and MC draws both of its kinds", axisAligned && kinds.lathe > 5 && kinds.extrude > 5, JSON.stringify(kinds));
    // a dielectric's albedo is never read: one dielectric mesh rendered at albedo 0 and at 1, bit for bit
    let probe = null;
    for (let s2 = 900400; s2 < 900430 && !probe; s2++) { const S = makeScene("MC", s2); const i = S.scene.findIndex((o) => o.bvh && o.ior !== undefined); if (i > 0) probe = { S, i }; }
    if (probe) {
        const o = (sc) => render(sc, { w: 12, h: 12, spp: 4, seed: 3, rgb: true, eye: probe.S.eye, look: probe.S.look, up: probe.S.up, fovDeg: probe.S.fovDeg, sky: probe.S.sky });
        const at = (a) => probe.S.scene.map((x, j) => (j === probe.i ? { ...x, albedo: a } : x));
        const y0 = o(at(0)), y1 = o(at(1));
        ok("!! a dielectric mesh's albedo is NEVER READ: rendered at albedo 0 and at 1, the image is the same bit for bit",
            y0.every((v, j) => Object.is(v, y1[j])) && y0.some((v) => v > 0), `scene ${probe.S.seed}, entry ${probe.i}`);
    } else ok("!! a dielectric mesh to render was found in 30 MC scenes", false);
    // the splits: test sets only, on ranges no earlier split touched, refused without harvest, C5 across the round
    const earlier = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7, SPLITS_R8, SPLITS_R9, SPLITS_R10, SPLITS_R11, SPLITS_MESH, SPLITS_FSR1, SPLITS_HALFRES, SPLITS_EMITTER, SPLITS_TEMPORALUP, SPLITS_R47].flatMap((S) => Object.values(S).flatMap((x) => x.seeds)));
    const mc = [...SPLITS_MESH_C.T1.seeds, ...SPLITS_MESH_C.T2.seeds];
    let refused = 0;
    for (const s2 of mc) { try { renderImages(SPLITS_MESH_C.T1.seeds.includes(s2) ? "VC" : "MC", s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused++; } }
    const rs = mc.flatMap((s2) => { const r = D.renderSeeds(s2); return [r.input, r.ref, r.ref2]; });
    ok("!! SPLITS_MESH_C: no training split; H1 on 12 of VC (50000), H2 on 12 of MC (51000), no seed an earlier split used, every one refused without harvest, 72 distinct render seeds",
        Object.keys(SPLITS_MESH_C).join() === "T1,T2" && SPLITS_MESH_C.T1.family === "VC" && SPLITS_MESH_C.T1.seeds[0] === 50000 && SPLITS_MESH_C.T1.seeds.length === 12 &&
        SPLITS_MESH_C.T2.family === "MC" && SPLITS_MESH_C.T2.seeds[0] === 51000 && SPLITS_MESH_C.T2.seeds.length === 12 && mc.every((s2) => !earlier.has(s2)) &&
        refused === 24 && new Set(rs).size === 72, `${refused} of 24 refused`);
}

console.log("\n18. ROUND 58: FAMILY P, path-tracer.html'S OWN SIX SCENES (pre-registration section 131)");
{
    const { SPLITS_PAGE, PAGE_SCENES, PAGE_DEPTH, SPLITS_MESH_C, SPLITS_MESH, SPLITS_FSR1, SPLITS_HALFRES, SPLITS_EMITTER, SPLITS_TEMPORALUP, SPLITS_R47 } = D;
    const { render } = await import(pathToFileURL(path.join(ENG, "physics", "render", "pathTracer.mjs")).href);
    const { buildTable } = await import(pathToFileURL(path.join(ENG, "physics", "render", "energyCompensation.mjs")).href);
    // the page's own SCENES object, evaluated from its text with its own RHO and its own table builder -- so family P is the page's
    // scenes, not a copy of them, and a change to the page shows here
    const page = fs.readFileSync(path.join(ENG, "path-tracer.html"), "utf8");
    const block = (page.match(/const RHO = [\d.]+;\s*const SCENES = \{[\s\S]*?\n\};/) || [""])[0];
    const mkLine = (page.match(/const mkTable = \(a\) => \(_tables\[a\] \|\|= mkT\(a, (\{[^}]*\})\)\);/) || [])[1] || "";
    let P = null, err = null;
    try { const _tables = {}, mkT = buildTable, mkTable = (a) => (_tables[a] ||= mkT(a, Function(`return (${mkLine})`)()));
          P = Function("mkTable", `${block}\nreturn { RHO, SCENES };`)(mkTable); } catch (e) { err = e.message; }
    const cam = page.match(/const CAM = \{ w:\d+, h:\d+, eye:\[([^\]]*)\], look:\[([^\]]*)\], fovDeg:(\d+) \};/), dep = page.match(/<input id="dep" [^>]*value="(\d+)"/);
    const dirs = [[0, 1, 0], [0, -1, 0], [0.6, 0.2, 0.77], [0.3, 0.9, -0.3]], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const ours = PAGE_SCENES.map((nm, i) => makeScene("P", 52000 + ((i - 52000 % 6 + 6) % 6)));
    const match = !!P && PAGE_SCENES.join() === Object.keys(P.SCENES).sort((a, b) => PAGE_SCENES.indexOf(a) - PAGE_SCENES.indexOf(b)).join() && Object.keys(P.SCENES).length === 6 &&
        ours.every((S, i) => { const pg = P.SCENES[PAGE_SCENES[i]]; return S.page === PAGE_SCENES[i] && same(S.scene, pg.scene) && dirs.every((d) => S.sky(d) === pg.sky(d)); });
    ok("!! family P is path-tracer.html's own SCENES, evaluated from the page's text with its RHO and its table builder -- every scene's spheres, materials, table and sky the same, in the page's six",
        match && P.RHO === 0.18 && /K: 24, N: 140, M: 140/.test(mkLine), err || PAGE_SCENES.map((nm, i) => `${nm} ${ours[i].scene.length}`).join(", "));
    ok("!! ...seen from the page's camera, eye (0, 0, 4) at the origin, 40 degrees, at its slider's default depth of 6 bounces",
        !!cam && cam[1].replace(/\s/g, "") === "0,0,4" && cam[2].replace(/\s/g, "") === "0,0,0" && cam[3] === "40" && !!dep && +dep[1] === PAGE_DEPTH && PAGE_DEPTH === 6 &&
        ours.every((S) => same(S.eye, [0, 0, 4]) && same(S.look, [0, 0, 0]) && S.fovDeg === 40 && S.maxDepth === 6), cam ? cam[0] : "no CAM line");
    // renderImages renders a scene at the depth it names: the pair at 6 bounces is the tracer's own at 6, and not its default's 8
    // at 32 x 32 and 16 samples on this seed: smaller, no path of the pair's lives past 6 bounces and the depths cannot be told apart (measured)
    const pr = makeScene("P", 990806), ri = renderImages("P", 990806, { w: 32, h: 32, sppIn: 16, sppRef: 1 }), rs = D.renderSeeds(990806);
    const at = (dpt) => render(pr.scene, { w: 32, h: 32, spp: 16, seed: rs.input, rgb: true, eye: pr.eye, look: pr.look, up: pr.up, fovDeg: pr.fovDeg, sky: pr.sky, ...(dpt ? { maxDepth: dpt } : {}) });
    const d6 = at(6), d8 = at(null);
    ok("  renderImages renders family P at its depth: the pair's input is the tracer's at 6 bounces bit for bit, and not its default's",
        pr.page === "pair" && ri.input.every((v, i) => Object.is(v, d6[i])) && !d8.every((v, i) => Object.is(v, d6[i])));
    // the split: one test set, every scene once, on seeds no earlier split used, refused without harvest, 18 distinct render seeds
    const earlier = new Set([SPLITS, SPLITS_R2, SPLITS_R3, SPLITS_R4, SPLITS_R5, SPLITS_R6, SPLITS_R7, SPLITS_R8, SPLITS_R9, SPLITS_R10, SPLITS_R11, SPLITS_MESH, SPLITS_FSR1, SPLITS_HALFRES, SPLITS_EMITTER, SPLITS_TEMPORALUP, SPLITS_R47, SPLITS_MESH_C].flatMap((S) => Object.values(S).flatMap((x) => x.seeds)));
    const ps = SPLITS_PAGE.T1.seeds;
    let refused = 0;
    for (const s2 of ps) { try { renderImages("P", s2, { w: 2, h: 2, sppIn: 1, sppRef: 1 }); } catch (e) { if (/dataset seed/.test(e.message)) refused++; } }
    const rsd = ps.flatMap((s2) => { const r = D.renderSeeds(s2); return [r.input, r.ref, r.ref2]; });
    ok("!! SPLITS_PAGE: one test set, T1 of P at 52000-52005, each of the six scenes once, no seed an earlier split used, every one refused without harvest, 18 distinct render seeds",
        Object.keys(SPLITS_PAGE).join() === "T1" && SPLITS_PAGE.T1.family === "P" && ps[0] === 52000 && ps.length === 6 && new Set(ps.map((s2) => makeScene("P", s2).page)).size === 6 &&
        ps.every((s2) => !earlier.has(s2)) && refused === 6 && new Set(rsd).size === 18, `${ps.map((s2) => makeScene("P", s2).page).join(", ")}; ${refused} of 6 refused`);
}

{   // v4909 -- the FSR4 arc's three test sets (rounds 69, 70, 72), exercised (found unnamed by definitionGates at the ship).
    // SABOTAGED, restored byte-identical: S1 round 72's T1 reusing round 70's R seeds -> 2 red (this row, and round 72's in learnedUpscaleTemporal).
    const sets = [D.SPLITS_UPSCALE_LEARNED_69, D.SPLITS_UPSCALE_TEMPORAL, D.SPLITS_UPSCALE_TEMPORAL_72], firsts = [71000, 73000, 75000];
    const t1 = sets.flatMap((s) => s.T1.seeds), prior = new Set([D.SPLITS_UPSCALE_LEARNED, D.SPLITS_UPSCALE_LEARNED_67, D.SPLITS_UPSCALE_LEARNED_68].flatMap((s) => Object.values(s).flatMap((x) => x.seeds)));
    ok("  v4909: SPLITS_UPSCALE_LEARNED_69, SPLITS_UPSCALE_TEMPORAL and SPLITS_UPSCALE_TEMPORAL_72 keep round 65's training and validation and each a new T1 of 12 R then 12 C, 72 distinct seeds no earlier upscale set used",
        sets.every((s, k) => s.train === D.SPLITS_UPSCALE_LEARNED.train && s.val === D.SPLITS_UPSCALE_LEARNED.val && s.T1.seeds.length === 24 && s.T1.seeds[0] === firsts[k] && s.T1.seeds[12] === firsts[k] + 1000 &&
            s.T1.families.slice(0, 12).every((f) => f === "R") && s.T1.families.slice(12).every((f) => f === "C") && Object.isFrozen(s)) &&
        new Set(t1).size === 72 && t1.every((x) => !prior.has(x)), `${t1.length} seeds`);
}

{   // round 77 (section 176): the moving scenes' test set
    const T1 = D.SPLITS_UPSCALE_MOVING.T1, seen = new Set([D.SPLITS_UPSCALE_LEARNED, D.SPLITS_UPSCALE_LEARNED_67, D.SPLITS_UPSCALE_LEARNED_68, D.SPLITS_UPSCALE_LEARNED_69, D.SPLITS_UPSCALE_TEMPORAL, D.SPLITS_UPSCALE_TEMPORAL_72].flatMap((s) => Object.values(s).flatMap((x) => x.seeds)));
    ok("  SPLITS_UPSCALE_MOVING: a test set only, 12 R at 77000-77011 then 12 C at 78000-78011, frozen, no seed an earlier upscale set used, each reserved",
        Object.keys(D.SPLITS_UPSCALE_MOVING).join() === "T1" && Object.isFrozen(D.SPLITS_UPSCALE_MOVING) && T1.seeds.length === 24 && T1.seeds[0] === 77000 && T1.seeds[11] === 77011 && T1.seeds[12] === 78000 && T1.seeds[23] === 78011 &&
        T1.families.slice(0, 12).every((f) => f === "R") && T1.families.slice(12).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 93 (section 205): the luminance-change rejection's test set
    const T1 = D.SPLITS_UPSCALE_LUMREJECT_93.T1, seen = new Set([...D.SPLITS_UPSCALE_TEMPORAL_92.T1.seeds, ...D.SPLITS_COUNT_91.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_89.T1.seeds, ...D.SPLITS_UPSCALE_LIGHTS.T1.seeds]);
    ok("  SPLITS_UPSCALE_LUMREJECT_93: a test set only, 24 R at 103000-103023 then 24 C at 104000-104023, frozen, reserved, none an earlier test seed",
        Object.keys(D.SPLITS_UPSCALE_LUMREJECT_93).join() === "T1" && Object.isFrozen(D.SPLITS_UPSCALE_LUMREJECT_93) && T1.seeds.length === 48 && T1.seeds[0] === 103000 && T1.seeds[23] === 103023 && T1.seeds[24] === 104000 && T1.seeds[47] === 104023 &&
        T1.families.slice(0, 24).every((f) => f === "R") && T1.families.slice(24).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 95 (section 211) and round 96 (section 213): their splits -- each test set new; D_10X's 192 new training scenes new
    const S = D.SPLITS_UPSCALE_BALANCED_95, T1 = S.T1, seen = new Set([...D.SPLITS_UPSCALE_WIDE_94.T1.seeds, ...D.SPLITS_UPSCALE_LUMREJECT_93.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_92.T1.seeds, ...D.SPLITS_COUNT_91.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_89.T1.seeds]);
    ok("  SPLITS_UPSCALE_BALANCED_95: round 72's training and validation (the same objects), and 24 R at 107000-107023 then 24 C at 108000-108023, frozen, reserved, none an earlier test seed",
        Object.keys(S).join() === "train,val,T1" && Object.isFrozen(S) && S.train === D.SPLITS_UPSCALE_TEMPORAL_72.train && S.val === D.SPLITS_UPSCALE_TEMPORAL_72.val &&
        T1.seeds.length === 48 && T1.seeds[0] === 107000 && T1.seeds[23] === 107023 && T1.seeds[24] === 108000 && T1.seeds[47] === 108023 &&
        T1.families.slice(0, 24).every((f) => f === "R") && T1.families.slice(24).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
    const C6 = D.SPLITS_COUNT_96, X = D.SPLITS_COUNT_96X, U = C6.T1, seen6 = new Set([...seen, ...T1.seeds]);
    ok("  SPLITS_COUNT_96: round 11's training and validation (the same objects), and 24 R at 109000-109023 then 24 C at 110000-110023, frozen, reserved, none an earlier test seed",
        Object.keys(C6).join() === "train,val,T1" && Object.isFrozen(C6) && C6.train === D.SPLITS_R11.train && C6.val === D.SPLITS_R11.val &&
        U.seeds.length === 48 && U.seeds[0] === 109000 && U.seeds[23] === 109023 && U.seeds[24] === 110000 && U.seeds[47] === 110023 &&
        U.families.slice(0, 24).every((f) => f === "R") && U.families.slice(24).every((f) => f === "C") && U.seeds.every((x) => !seen6.has(x) && D.isDatasetSeed(x)));
    const n11 = D.SPLITS_R11.train.seeds.length, nw = X.train.seeds.slice(n11), nf = X.train.families.slice(n11);
    ok("  SPLITS_COUNT_96X: round 11's 192 training scenes first, in order, then 96 R at 111000-111095 and 96 C at 112000-112095 (384, all distinct); round 11's validation and round 96's test, the same objects",
        Object.keys(X).join() === "train,val,T1" && Object.isFrozen(X) && Object.isFrozen(X.train) && X.val === D.SPLITS_R11.val && X.T1 === C6.T1 && n11 === 192 &&
        X.train.seeds.length === 384 && X.train.families.length === 384 && new Set(X.train.seeds).size === 384 &&
        D.SPLITS_R11.train.seeds.every((x, i) => X.train.seeds[i] === x && X.train.families[i] === D.SPLITS_R11.train.families[i]) &&
        nw.every((x, i) => x === (i < 96 ? 111000 + i : 112000 + i - 96) && nf[i] === (i < 96 ? "R" : "C")) && nw.every((x) => D.isDatasetSeed(x) && !seen6.has(x) && !U.seeds.includes(x)));
}
{   // round 98 (section 217): U_TQN's splits -- round 72's training and validation, and a test set in no earlier set
    const S = D.SPLITS_UPSCALE_QUARTER_98, T1 = S.T1, seen = new Set([...D.SPLITS_UPSCALE_BALANCED_95.T1.seeds, ...D.SPLITS_COUNT_96.T1.seeds, ...D.SPLITS_COUNT_96X.train.seeds,
        ...D.SPLITS_UPSCALE_WIDE_94.T1.seeds, ...D.SPLITS_UPSCALE_LUMREJECT_93.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_92.T1.seeds, ...D.SPLITS_COUNT_91.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_89.T1.seeds,
        ...D.SPLITS_UPSCALE_TEMPORAL_87.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_72.train.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_72.val.seeds]);
    ok("  SPLITS_UPSCALE_QUARTER_98: round 72's training and validation (the same objects), and 24 R at 113000-113023 then 24 C at 114000-114023, frozen, reserved, none an earlier seed",
        Object.keys(S).join() === "train,val,T1" && Object.isFrozen(S) && S.train === D.SPLITS_UPSCALE_TEMPORAL_72.train && S.val === D.SPLITS_UPSCALE_TEMPORAL_72.val &&
        T1.seeds.length === 48 && T1.seeds[0] === 113000 && T1.seeds[23] === 113023 && T1.seeds[24] === 114000 && T1.seeds[47] === 114023 &&
        T1.families.slice(0, 24).every((f) => f === "R") && T1.families.slice(24).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 101 (section 224): a test set only, in no earlier set -- read off every split the module exports, so no list of names to keep
    const S = D.SPLITS_UPSCALE_MOTION_101, T1 = S.T1, others = new Set(Object.entries(D).filter(([k, v]) => /^SPLITS/.test(k) && v !== S).flatMap(([, v]) => Object.values(v).flatMap((s) => s?.seeds ?? [])));
    ok("  SPLITS_UPSCALE_MOTION_101: a test set only, 24 R at 115000-115023 then 24 C at 116000-116023, frozen, reserved, in no other split this module exports",
        Object.keys(S).join() === "T1" && Object.isFrozen(S) && Object.isFrozen(T1) && Object.isFrozen(T1.seeds) && T1.seeds.length === 48 && T1.seeds[0] === 115000 && T1.seeds[23] === 115023 && T1.seeds[24] === 116000 && T1.seeds[47] === 116023 &&
        T1.families.slice(0, 24).every((f) => f === "R") && T1.families.slice(24).every((f) => f === "C") && others.size > 1000 && others.has(113000) && T1.seeds.every((x) => !others.has(x) && D.isDatasetSeed(x)), `${others.size} other seeds`);
}
{   // round 102 (section 226): a test set only, in no earlier set -- read off every split the module exports, so no list of names to keep
    const S = D.SPLITS_UPSCALE_RELIGHT_102, T1 = S.T1, others = new Set(Object.entries(D).filter(([k, v]) => /^SPLITS/.test(k) && v !== S).flatMap(([, v]) => Object.values(v).flatMap((s) => s?.seeds ?? [])));
    ok("  SPLITS_UPSCALE_RELIGHT_102: a test set only, 24 R at 117000-117023 then 24 C at 118000-118023, frozen, reserved, in no other split this module exports",
        Object.keys(S).join() === "T1" && Object.isFrozen(S) && Object.isFrozen(T1) && Object.isFrozen(T1.seeds) && T1.seeds.length === 48 && T1.seeds[0] === 117000 && T1.seeds[23] === 117023 && T1.seeds[24] === 118000 && T1.seeds[47] === 118023 &&
        T1.families.slice(0, 24).every((f) => f === "R") && T1.families.slice(24).every((f) => f === "C") && others.size > 1000 && others.has(115000) && T1.seeds.every((x) => !others.has(x) && D.isDatasetSeed(x)), `${others.size} other seeds`);
}
{   // round 104 (section 231): a test set only, in no earlier set; render/metalMovers-selfcheck.mjs derives its seeds again from the scenes' own first hits
    const S = D.SPLITS_UPSCALE_METAL_104, T1 = S.T1, others = new Set(Object.entries(D).filter(([k, v]) => /^SPLITS/.test(k) && v !== S).flatMap(([, v]) => Object.values(v).flatMap((s) => s?.seeds ?? [])));
    ok("  SPLITS_UPSCALE_METAL_104: a test set only, 48 R from 119003 to 119080 in order, frozen, reserved, in no other split this module exports",
        Object.keys(S).join() === "T1" && Object.isFrozen(S) && Object.isFrozen(T1) && Object.isFrozen(T1.seeds) && T1.seeds.length === 48 && T1.seeds[0] === 119003 && T1.seeds[47] === 119080 && T1.seeds.every((x, i) => i === 0 || x > T1.seeds[i - 1]) &&
        T1.families.length === 48 && T1.families.every((f) => f === "R") && others.size > 1000 && others.has(117000) && T1.seeds.every((x) => !others.has(x) && D.isDatasetSeed(x)), `${others.size} other seeds`);
}
{   // round 94 (section 207): U_TW's and U_TL's splits -- round 72's training and validation, and a new test set
    const S = D.SPLITS_UPSCALE_WIDE_94, T1 = S.T1, seen = new Set([...D.SPLITS_UPSCALE_LUMREJECT_93.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_92.T1.seeds, ...D.SPLITS_COUNT_91.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_89.T1.seeds]);
    ok("  SPLITS_UPSCALE_WIDE_94: round 72's training and validation (the same objects), and 24 R at 105000-105023 then 24 C at 106000-106023, frozen, reserved, none an earlier test seed",
        Object.keys(S).join() === "train,val,T1" && Object.isFrozen(S) && S.train === D.SPLITS_UPSCALE_TEMPORAL_72.train && S.val === D.SPLITS_UPSCALE_TEMPORAL_72.val &&
        T1.seeds.length === 48 && T1.seeds[0] === 105000 && T1.seeds[23] === 105023 && T1.seeds[24] === 106000 && T1.seeds[47] === 106023 &&
        T1.families.slice(0, 24).every((f) => f === "R") && T1.families.slice(24).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 92 (section 203): U_THR's splits -- round 65's R training and validation scenes alone, and a new test set
    // Added when definitionGates read the split unnamed by this gate. SABOTAGED, restored byte-identical: P6 99 training scenes, P7 validation
    //   from C, P8 the R test seeds shifted, P9 the split not reserved -> 1 red each here (and in learnedUpscaleTemporal-selfcheck's 6e).
    const S = D.SPLITS_UPSCALE_TEMPORAL_92, L = D.SPLITS_UPSCALE_LEARNED, T1 = S.T1, seen = new Set([...D.SPLITS_COUNT_91.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_89.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_87.T1.seeds]);
    ok("  SPLITS_UPSCALE_TEMPORAL_92: train and val are round 65's R scenes (61000-61099, 62000-62009), family R; the test 24 R at 101000-101023 then 24 C at 102000-102023, frozen, reserved, none an earlier test seed",
        Object.keys(S).join() === "train,val,T1" && Object.isFrozen(S) && S.train.family === "R" && S.train.seeds.length === 100 && S.train.seeds.every((x, i) => x === 61000 + i && L.train.families[i] === "R") &&
        S.val.family === "R" && S.val.seeds.length === 10 && S.val.seeds.every((x, i) => x === 62000 + i && L.val.families[i] === "R") &&
        T1.seeds.length === 48 && T1.seeds[0] === 101000 && T1.seeds[23] === 101023 && T1.seeds[24] === 102000 && T1.seeds[47] === 102023 &&
        T1.families.slice(0, 24).every((f) => f === "R") && T1.families.slice(24).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 91 (section 201): the retrained denoiser's test set
    // SABOTAGED, restored byte-identical: O10 its seeds not reserved -> 2 red (this row, and countDenoiser-selfcheck's round row).
    const T1 = D.SPLITS_COUNT_91.T1, seen = new Set([...D.SPLITS_UPSCALE_TEMPORAL_89.T1.seeds, ...D.SPLITS_COUNT_86.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_87.T1.seeds]);
    ok("  SPLITS_COUNT_91: a test set only, 24 R at 99000-99023 then 24 C at 100000-100023, frozen, reserved, none an earlier test seed",
        Object.keys(D.SPLITS_COUNT_91).join() === "T1" && Object.isFrozen(D.SPLITS_COUNT_91) && T1.seeds.length === 48 && T1.seeds[0] === 99000 && T1.seeds[23] === 99023 && T1.seeds[24] === 100000 && T1.seeds[47] === 100023 &&
        T1.families.slice(0, 24).every((f) => f === "R") && T1.families.slice(24).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 89 (section 197): the 48-scene test set
    // SABOTAGED, restored byte-identical: R7 its R seeds onto round 87's and R8 its seeds not reserved -> 2 red each (this row, and learnedUpscaleTemporal-selfcheck's round row).
    const T1 = D.SPLITS_UPSCALE_TEMPORAL_89.T1, seen = new Set([...D.SPLITS_UPSCALE_TEMPORAL_87.T1.seeds, ...D.SPLITS_COUNT_86.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_84.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_72.T1.seeds]);
    ok("  SPLITS_UPSCALE_TEMPORAL_89: a test set only, 24 R at 97000-97023 then 24 C at 98000-98023, frozen, reserved, none an earlier test seed",
        Object.keys(D.SPLITS_UPSCALE_TEMPORAL_89).join() === "T1" && Object.isFrozen(D.SPLITS_UPSCALE_TEMPORAL_89) && T1.seeds.length === 48 && T1.seeds[0] === 97000 && T1.seeds[23] === 97023 && T1.seeds[24] === 98000 && T1.seeds[47] === 98023 &&
        T1.families.slice(0, 24).every((f) => f === "R") && T1.families.slice(24).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 87 (section 195): U_TQ's test set
    // SABOTAGED, restored byte-identical: Q11 its R seeds onto round 84's and Q12 its seeds not reserved -> 2 red each (this row, and learnedUpscaleTemporal-selfcheck's round row).
    const T1 = D.SPLITS_UPSCALE_TEMPORAL_87.T1, seen = new Set([...D.SPLITS_COUNT_86.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_84.T1.seeds, ...D.SPLITS_UPSCALE_LIGHTS.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_72.T1.seeds]);
    ok("  SPLITS_UPSCALE_TEMPORAL_87: round 72's training and validation, a new T1 of 12 R at 95000-95011 then 12 C at 96000-96011, frozen, reserved, none an earlier test seed",
        Object.keys(D.SPLITS_UPSCALE_TEMPORAL_87).join() === "train,val,T1" && Object.isFrozen(D.SPLITS_UPSCALE_TEMPORAL_87) && D.SPLITS_UPSCALE_TEMPORAL_87.train === D.SPLITS_UPSCALE_TEMPORAL_72.train &&
        D.SPLITS_UPSCALE_TEMPORAL_87.val === D.SPLITS_UPSCALE_TEMPORAL_72.val && T1.seeds.length === 24 && T1.seeds[0] === 95000 && T1.seeds[11] === 95011 && T1.seeds[12] === 96000 && T1.seeds[23] === 96011 &&
        T1.families.slice(0, 12).every((f) => f === "R") && T1.families.slice(12).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 86 (section 192): D_S's test set
    // SABOTAGED, restored byte-identical: K15 its seeds not reserved -> 2 red (this row, added for definitionGates, and render/countDenoiser-selfcheck.mjs's split row).
    const T1 = D.SPLITS_COUNT_86.T1, seen = new Set([...D.SPLITS_UPSCALE_TEMPORAL_84.T1.seeds, ...D.SPLITS_UPSCALE_LIGHTS.T1.seeds, ...D.SPLITS_UPSCALE_SAMPLING.T1.seeds]);
    ok("  SPLITS_COUNT_86: a test set only, 12 R at 93000-93011 then 12 C at 94000-94011, frozen, reserved, none an earlier test seed",
        Object.keys(D.SPLITS_COUNT_86).join() === "T1" && Object.isFrozen(D.SPLITS_COUNT_86) && T1.seeds.length === 24 && T1.seeds[0] === 93000 && T1.seeds[11] === 93011 && T1.seeds[12] === 94000 && T1.seeds[23] === 94011 &&
        T1.families.slice(0, 12).every((f) => f === "R") && T1.families.slice(12).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 84 (section 190): U_TH8's test set
    // SABOTAGED, restored byte-identical: E8 its R seeds onto round 72's and E9 its seeds not reserved -> 2 red each (this row, and learnedUpscaleTemporal-selfcheck's round row).
    const T1 = D.SPLITS_UPSCALE_TEMPORAL_84.T1, seen = new Set([...D.SPLITS_UPSCALE_LIGHTS.T1.seeds, ...D.SPLITS_UPSCALE_SAMPLING.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_72.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL.T1.seeds]);
    ok("  SPLITS_UPSCALE_TEMPORAL_84: round 72's training and validation, a new T1 of 12 R at 91000-91011 then 12 C at 92000-92011, frozen, reserved, none an earlier test seed",
        Object.keys(D.SPLITS_UPSCALE_TEMPORAL_84).join() === "train,val,T1" && Object.isFrozen(D.SPLITS_UPSCALE_TEMPORAL_84) && D.SPLITS_UPSCALE_TEMPORAL_84.train === D.SPLITS_UPSCALE_TEMPORAL_72.train &&
        D.SPLITS_UPSCALE_TEMPORAL_84.val === D.SPLITS_UPSCALE_TEMPORAL_72.val && T1.seeds.length === 24 && T1.seeds[0] === 91000 && T1.seeds[11] === 91011 && T1.seeds[12] === 92000 && T1.seeds[23] === 92011 &&
        T1.families.slice(0, 12).every((f) => f === "R") && T1.families.slice(12).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 83 (section 188): the moving-light test set
    // SABOTAGED, restored byte-identical: Z6 its R seeds onto round 82's 87000 -> 2 red (this row, and movingScenes-selfcheck's round 83 row).
    const T1 = D.SPLITS_UPSCALE_LIGHTS.T1, seen = new Set([...D.SPLITS_UPSCALE_SAMPLING.T1.seeds, ...D.SPLITS_UPSCALE_SPEED.T1.seeds, ...D.SPLITS_UPSCALE_CHECK.T1.seeds, ...D.SPLITS_UPSCALE_VECTORS.T1.seeds, ...D.SPLITS_UPSCALE_MOVING.T1.seeds, ...D.SPLITS_UPSCALE_MOVING_78.T1.seeds]);
    ok("  SPLITS_UPSCALE_LIGHTS: a test set only, 12 R at 89000-89011 then 12 C at 90000-90011, frozen, reserved, none an earlier moving test seed",
        Object.keys(D.SPLITS_UPSCALE_LIGHTS).join() === "T1" && Object.isFrozen(D.SPLITS_UPSCALE_LIGHTS) && T1.seeds.length === 24 && T1.seeds[0] === 89000 && T1.seeds[11] === 89011 && T1.seeds[12] === 90000 && T1.seeds[23] === 90011 &&
        T1.families.slice(0, 12).every((f) => f === "R") && T1.families.slice(12).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 82 (section 186): the adaptive-sampling test set
    // SABOTAGED, restored byte-identical: Z5 its C seeds onto round 81's 86000 -> 2 red (this row, and movingScenes-selfcheck's round 82 row).
    const T1 = D.SPLITS_UPSCALE_SAMPLING.T1, seen = new Set([...D.SPLITS_UPSCALE_SPEED.T1.seeds, ...D.SPLITS_UPSCALE_CHECK.T1.seeds, ...D.SPLITS_UPSCALE_VECTORS.T1.seeds, ...D.SPLITS_UPSCALE_MOVING.T1.seeds, ...D.SPLITS_UPSCALE_MOVING_78.T1.seeds]);
    ok("  SPLITS_UPSCALE_SAMPLING: a test set only, 12 R at 87000-87011 then 12 C at 88000-88011, frozen, reserved, none an earlier moving test seed",
        Object.keys(D.SPLITS_UPSCALE_SAMPLING).join() === "T1" && Object.isFrozen(D.SPLITS_UPSCALE_SAMPLING) && T1.seeds.length === 24 && T1.seeds[0] === 87000 && T1.seeds[11] === 87011 && T1.seeds[12] === 88000 && T1.seeds[23] === 88011 &&
        T1.families.slice(0, 12).every((f) => f === "R") && T1.families.slice(12).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 81 (section 184): the speed sweep's test set
    // SABOTAGED, restored byte-identical: Z4 its R seeds onto round 80's 83000 -> 2 red (this row, and movingScenes-selfcheck's round 81 row).
    const T1 = D.SPLITS_UPSCALE_SPEED.T1, seen = new Set([...D.SPLITS_UPSCALE_CHECK.T1.seeds, ...D.SPLITS_UPSCALE_VECTORS.T1.seeds, ...D.SPLITS_UPSCALE_MOVING.T1.seeds, ...D.SPLITS_UPSCALE_MOVING_78.T1.seeds]);
    ok("  SPLITS_UPSCALE_SPEED: a test set only, 12 R at 85000-85011 then 12 C at 86000-86011, frozen, reserved, none an earlier moving test seed",
        Object.keys(D.SPLITS_UPSCALE_SPEED).join() === "T1" && Object.isFrozen(D.SPLITS_UPSCALE_SPEED) && T1.seeds.length === 24 && T1.seeds[0] === 85000 && T1.seeds[11] === 85011 && T1.seeds[12] === 86000 && T1.seeds[23] === 86011 &&
        T1.families.slice(0, 12).every((f) => f === "R") && T1.families.slice(12).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 80 (section 182): the mover history check's test set
    // SABOTAGED, restored byte-identical: Z3 its C seeds onto round 79's 82000 -> 2 red (this row, and movingScenes-selfcheck's round 80 row).
    const T1 = D.SPLITS_UPSCALE_CHECK.T1, seen = new Set([...D.SPLITS_UPSCALE_VECTORS.T1.seeds, ...D.SPLITS_UPSCALE_MOVING.T1.seeds, ...D.SPLITS_UPSCALE_MOVING_78.T1.seeds]);
    ok("  SPLITS_UPSCALE_CHECK: a test set only, 12 R at 83000-83011 then 12 C at 84000-84011, frozen, reserved, none an earlier moving test seed",
        Object.keys(D.SPLITS_UPSCALE_CHECK).join() === "T1" && Object.isFrozen(D.SPLITS_UPSCALE_CHECK) && T1.seeds.length === 24 && T1.seeds[0] === 83000 && T1.seeds[11] === 83011 && T1.seeds[12] === 84000 && T1.seeds[23] === 84011 &&
        T1.families.slice(0, 12).every((f) => f === "R") && T1.families.slice(12).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 79 (section 180): the object motion vectors' test set
    // SABOTAGED, restored byte-identical: Z2 its R seeds onto round 78's 79000 -> 1 red, this row.
    const T1 = D.SPLITS_UPSCALE_VECTORS.T1, seen = new Set([...D.SPLITS_UPSCALE_MOVING.T1.seeds, ...D.SPLITS_UPSCALE_MOVING_78.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_72.T1.seeds]);
    ok("  SPLITS_UPSCALE_VECTORS: a test set only, 12 R at 81000-81011 then 12 C at 82000-82011, frozen, reserved, none an earlier moving or temporal test seed",
        Object.keys(D.SPLITS_UPSCALE_VECTORS).join() === "T1" && Object.isFrozen(D.SPLITS_UPSCALE_VECTORS) && T1.seeds.length === 24 && T1.seeds[0] === 81000 && T1.seeds[11] === 81011 && T1.seeds[12] === 82000 && T1.seeds[23] === 82011 &&
        T1.families.slice(0, 12).every((f) => f === "R") && T1.families.slice(12).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}
{   // round 78 (section 178): U_THM's split -- round 65's training and validation, and its own test set
    // SABOTAGED, restored byte-identical: Z1 its C seeds onto round 77's 78000 -> 2 red (this row, and movingScenes-selfcheck's round 78 split row).
    const S78 = D.SPLITS_UPSCALE_MOVING_78, T1 = S78.T1, seen = new Set([...D.SPLITS_UPSCALE_MOVING.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL_72.T1.seeds, ...D.SPLITS_UPSCALE_TEMPORAL.T1.seeds]);
    ok("  SPLITS_UPSCALE_MOVING_78: round 65's training and validation themselves, and 12 R at 79000-79011 then 12 C at 80000-80011, reserved, none an earlier moving or temporal test seed",
        S78.train === D.SPLITS_UPSCALE_LEARNED.train && S78.val === D.SPLITS_UPSCALE_LEARNED.val && Object.isFrozen(S78) && T1.seeds.length === 24 && T1.seeds[0] === 79000 && T1.seeds[11] === 79011 &&
        T1.seeds[12] === 80000 && T1.seeds[23] === 80011 && T1.families.slice(0, 12).every((f) => f === "R") && T1.families.slice(12).every((f) => f === "C") && T1.seeds.every((x) => !seen.has(x) && D.isDatasetSeed(x)));
}

console.log(`\n${fails ? "FAIL -- " + fails + " check(s)" : "ALL GREEN"} (${Date.now() - t0} ms)` +
    "\nnot closed here: whether these scenes are a FAIR test. That is a judgement the pre-registration made in prose; " +
    "this gate holds the code to that prose, not the prose to the world.");
process.exit(fails ? 1 : 0);
