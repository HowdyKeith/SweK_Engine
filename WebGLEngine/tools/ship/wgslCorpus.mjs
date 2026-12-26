// WebGLEngine/tools/ship/wgslCorpus.mjs -- v4294; text/ and the two physics producers joined at v4464; physics/mpm, tools/roundhouse and the .wgsl FILES at v4472
//
// *** EVERY WGSL SHADER THE TREE CAN RUN, IN ONE PLACE, SO TWO BACKENDS CAN BE COMPARED ON ALL OF THEM. ***
//
// v4292 built a browser-free WebGPU path on Dawn and proved it byte-identical to the Chromium one -- ON ONE
// SHADER. That was enough to establish the path existed and nowhere near enough to move anything onto it. An
// LCG is 32-bit integer arithmetic and a divide; it exercises none of what actually differs between two
// implementations of the same API: workgroup memory, barriers, transcendentals, cancellation.
//
// So this collects the shaders that live in MODULES and can be driven with a uniform buffer and a storage
// buffer, and hands them to whoever wants to run them. It builds them by IMPORTING the modules -- a corpus of
// retyped shader source would be a second declaration of every shader in it, and would agree with the tree
// exactly until somebody edited one.
//
// ---- WHAT IS DELIBERATELY NOT IN IT, AND WHY --------------------------------------------------------------
//
// TWO SHADERS THE TREE RUNS ARE ABSENT, and naming them is the point of `EXCLUDED` rather than quietly
// shipping a corpus that looks complete:
//
//   fusedWgslToTexture   writes a STORAGE TEXTURE. tools/ship/headlessGpu.mjs has no texture path at all, so
//                        there is nothing to compare against and a corpus entry would be a promise it cannot
//                        keep. The browser harness keeps that gate.
//   wgslLayout's probe   is built inside its own gate by string concatenation, to dodge a self-counting trap
//                        its header describes. Lifting it here would make a copy of a probe whose whole point
//                        is that it is assembled where it is used. Left where it is.
//
// `census()` exists so those two cannot become five without anybody noticing: it scans the tree for exported
// WGSL producers and reports which are absent from the corpus. A corpus that is only ever appended to is a
// list of what somebody remembered.
//
// *** v4464 -- AND IT DID NOTICE, FOR A HUNDRED AND SEVENTY ROUNDS, WHILE NOBODY ANSWERED. *** physics/render's
// traceWgsl (v4417) and pipelineWgsl (v4418) were census candidates with no corpus entry and no exclusion from
// the round they landed; the crossBackend gate went red on the line naming them and the red was registered as
// known. That is the census working and the answer not being written. Both are in the corpus now, run on both
// backends, and the roots include text/ -- the Slug twin's three runnable modules (v4457) were outside the scan
// altogether, which is the quieter failure: a producer the census cannot see is one it cannot name.
//
// *** v4472 -- THE SAME QUIET FAILURE, THREE ROOTS AND ONE FILE TYPE WIDE. *** The physics-lab survey (step 8 of
// docs/TSL-ROADMAP.md) found physics/mpm, tools/roundhouse and brain/ unwalked -- the MPM kernel, three benched
// roundhouse kernels and their renderers -- and found that the census read JavaScript exports only, so the ten
// .wgsl FILES the tree ships (eight brain transport passes, two v2661 cloth solvers) could never be candidates.
// The roots are widened and a .wgsl file is now one candidate keyed by its path. Every new candidate was
// adjudicated by name: nine compile-only corpus entries (multi-buffer layouts the one-buffer harness cannot drive,
// each graded for arithmetic by its own gate) and five exclusions (two source fragments and renderers, one
// transformer, two superseded files nothing loads). tools/ship/crossBackend-selfcheck.mjs asserts each root by
// what it finds and walks the whole tree for .wgsl files, so a file outside every root is a red line by name.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as B from "../../render/bloomFused.mjs";
import { PROBE_WGSL, FRAGMENT_WGSL, packKnobs } from "../../render/badTvWgsl.mjs";
import { temporalEntries } from "./temporalCorpus.mjs";   // v4572 -- the temporal arc's thirteen, fixtured there
import * as PT from "../../physics/render/pathTracerWgsl.mjs";
import * as GD from "../../render/gpuDriven.mjs";
import { FIELD_FRAGMENT_WGSL } from "../../render/badTvWgsl.mjs";
import { TERRAIN_WGSL, TERRAIN_PICK_WGSL } from "../../render/gpuTerrain.mjs";
import { LUMA_PYRAMID_WGSL } from "../../render/luminancePyramidWgsl.mjs";
import { OBJECT_MOTION_WGSL } from "../../render/objectMotionWgsl.mjs";
import { DILATE_WGSL } from "../../render/dilateWgsl.mjs";
import { RECONCILE_WGSL } from "../../render/flowReconcileWgsl.mjs";
import { FILL_WGSL } from "../../render/holeFillWgsl.mjs";
import { REACTIVE_WGSL } from "../../render/reactiveWgsl.mjs";
import { VISIBILITY_WGSL } from "../../render/visibilityWgsl.mjs";
import * as WO from "../../render/worleyWgsl.mjs";
import { LIT_WGSL } from "../../render/litSphere.mjs";
import { QUAD_WGSL } from "../../render/tslWide.mjs";
import { FRAGMENT_WGSL as STEREO_WGSL } from "../../render/stereographic.mjs";
import { FRAGMENT_WGSL as ZOOM_WGSL } from "../../render/zoomBlur.mjs";
import { FRAGMENT_WGSL as ASCII_SHAPE_WGSL } from "../../render/asciiShape.mjs";
import { FRAGMENT_WGSL as WATER2D_WGSL } from "../../render/water2d.mjs";
import * as FL from "../../render/fleets.mjs";
import * as LY from "../../render/lyapunovWgsl.mjs";
import * as HD from "../../render/heidlerWgsl.mjs";
import * as BB from "../../render/blackbodyWgsl.mjs";
import * as FM from "../../render/fleetMask.mjs";
// v4464 -- the two physics producers the census named for a hundred and seventy rounds without a corpus entry, and text/
import * as G from "../../physics/render/pathTracerGpu.mjs";
import * as R from "../../physics/render/rtPipeline.mjs";
// RTX round 3 -- the present path's two new kernels, and rtPipeline's own bvh probes, unaccounted since the round
// that added them (crossBackend-selfcheck named all four the first time it ran after -- see the entries below).
import * as RTV from "../../render/rtViewer.mjs";
import { slugShaderWgsl, slugProbeWgsl, slugDilateProbeWgsl, PROBE_BINDINGS, DILATE_PROBE_BINDINGS } from "../../text/slugShaderWgsl.js";
import { parseFont } from "../../text/slugFont.js";
import { packAtlas, packGlyphLoc, packGlyphFlags } from "../../text/slugAtlas.js";
import { testFontBytes } from "../../text/slugTestFont.mjs";
// v4465 -- the cloth pillar's GPU path, the first physics/ module on gfx/device.js
import * as XP from "../../physics/xpbd/xpbdWgsl.mjs";
// v4466 -- the two physics kernels whose gates said "no GPU here": the HMC leapfrog (probe layout) and the MPM module
import { WGSL_HMC_PROBE, WGSL_HMC, probeUniforms as hmcProbeUniforms, makeBatch as hmcBatch } from "../roundhouse/hmcGpu.mjs";
import { WGSL_ISING } from "../roundhouse/isingGpu.mjs";
import { WGSL as MAGMAP_WGSL, SHIPPED_WGSL as MAGMAP_SHIPPED_WGSL } from "../roundhouse/magmapGpu.mjs";
import { MPM_WGSL } from "../../physics/mpm/gpuKernel.mjs";
// v4469 -- the step loop's first consumer
import * as LG from "../../physics/chaos/logisticWgsl.mjs";
// v4470 -- the brain's kernels, exported at last
import * as MLP from "../../brain/mlp.js";
// the denoiser arc, round 1 -- the convolution layer the path-tracer denoiser is built from
import * as CONV from "../../brain/conv2d.mjs";
import { kernelApplyWgsl, kernelApplyFastWgsl, kernelHeadApplyWgsl, packApplyUniforms } from "../../render/denoiseDevice.mjs";
import { FLOWFIELD_WGSL } from "../../brain/flowfield.js";
import { buildClothConstraints } from "../../physics/xpbd/clothMesh.js";
import { colorConstraints as xpbdColors } from "../../physics/xpbd/xpbd.js";
// v4425 -- the arc's own microfacet kernels. Every one was written and graded on a device between v4408 and
// v4416 and NONE was ever put here, so census() named nine at once. The gate that says so is exiled over the
// ship-time budget, which is why nine accumulated instead of the first being caught on arrival.
import { COMP_WGSL } from "../../physics/render/energyCompWgsl.mjs";
import { FRESNEL_WGSL } from "../../physics/render/fresnelWgsl.mjs";
import { FURNACE_WGSL } from "../../physics/render/furnaceWgsl.mjs";
import { ANISO_WGSL } from "../../physics/render/microfacetAnisoWgsl.mjs";
import { MIS_WGSL } from "../../physics/render/misWgsl.mjs";
import { buildSampleWgsl } from "../../physics/render/microfacetSampleWgsl.mjs";
import { buildWgsl as buildMicrofacetWgsl } from "../../physics/render/microfacetWgsl.mjs";
// v4472 -- the two the same census named next, for the same reason it named the nine.
import * as PTG from "../../physics/render/pathTracerGpu.mjs";
import * as RTP from "../../physics/render/rtPipeline.mjs";
// v4580 -- the specular-IBL arc's OWN nine-kernel moment: BRDF_LUT_WGSL and PREFILTER_ENV_WGSL have run on the
// native backend since v4576 with a clean one-buffer signature the corpus already knows how to drive, and
// CAPTURED_PREFILTER_WGSL (new this round) compiles on both even though its numeric grading -- a texture input --
// stays native-only until this corpus's browser-side runner grows the same `texture` binding headlessGpu.mjs did.
import { BRDF_LUT_WGSL, PREFILTER_ENV_WGSL, packLutParams, packPrefilterCases, ENV_KIND, F32_FLOOR_ABS as SPLITSUM_FLOOR } from "../../physics/render/splitSumWgsl.mjs";
import { brdfLut } from "../../physics/render/splitSum.mjs";
import { CAPTURED_PREFILTER_WGSL } from "../../physics/render/specularProbeCapture.mjs";
import { F82_TINT_WGSL, packF82Params, F32_FLOOR_ABS as F82_FLOOR } from "../../physics/render/fresnelF82Wgsl.mjs";
import { f82Tint } from "../../physics/render/fresnelF82.mjs";
const EMITTED_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "tsl-emitted.json");
const EMITTED = fs.existsSync(EMITTED_PATH) ? JSON.parse(fs.readFileSync(EMITTED_PATH, "utf8")) : null;
const EMITTED_PHYS_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "tsl-emitted-physics.json");
const EMITTED_PHYS = fs.existsSync(EMITTED_PHYS_PATH) ? JSON.parse(fs.readFileSync(EMITTED_PHYS_PATH, "utf8")) : null;
const EMITTED_RACE_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "tsl-emitted-race.json");
const EMITTED_RACE = fs.existsSync(EMITTED_RACE_PATH) ? JSON.parse(fs.readFileSync(EMITTED_RACE_PATH, "utf8")) : null;
import { computeShell } from "../../render/tslSource.mjs";
const EMITTED_COMPUTE_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "tsl-emitted-compute.json");
const EMITTED_COMPUTE = fs.existsSync(EMITTED_COMPUTE_PATH) ? JSON.parse(fs.readFileSync(EMITTED_COMPUTE_PATH, "utf8")) : null;

const EMITTED_LOOP_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "tsl-emitted-loop.json");
const EMITTED_LOOP = fs.existsSync(EMITTED_LOOP_PATH) ? JSON.parse(fs.readFileSync(EMITTED_LOOP_PATH, "utf8")) : null;
// v4483 -- the widened transplant's pair: the quad with computed and flat varyings, and the planes pass with its frustum in the struct
const EMITTED_WIDE_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "tsl-emitted-wide.json");
const EMITTED_WIDE = fs.existsSync(EMITTED_WIDE_PATH) ? JSON.parse(fs.readFileSync(EMITTED_WIDE_PATH, "utf8")) : null;
// v4484 -- Slug's fragment as three emitted it and as the transplant put it into the shipped pipeline's shell
const EMITTED_SLUG_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "tsl-emitted-slug.json");
const EMITTED_SLUG = fs.existsSync(EMITTED_SLUG_PATH) ? JSON.parse(fs.readFileSync(EMITTED_SLUG_PATH, "utf8")) : null;

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// *** v4566 -- THE GENERATED CASES, BY NAME, BECAUSE EVERY ONE OF THEM IS BEHIND A PRESENCE GUARD. ***
// Each `...(EMITTED_X && EMITTED_X.key ? [...] : [])` above is there for a real reason: the record is written by a
// gate, and until that gate has run once the case genuinely does not exist, which is better said than faked. But a
// guard that covers "not written yet" covers "written and then LOST" identically, and the corpus has no size anybody
// pinned -- crossBackend asserts `results.length === corpus().length`, which is the corpus compared against itself
// and passes at any size. So a case can fall out of the corpus and every gate that reads it stays green.
//
// IT HAPPENED, on 2026-09-09, and this session did it: tools/ship/tslRace-selfcheck.mjs writes this file in FIVE
// sections, section 1 wholesale and sections 5-8 merging into what section 1 left. The v4565 over-budget pass ran
// that gate under contention, it failed part-way at 23,750 ms (5,996 filed; it is green alone in 20 s), and the
// `atlas` key -- section 6's -- never got written back. tsl-emitted-race.json lost 17 lines, the corpus lost
// tslSource.spriteAtlas, and the whole tree still reported ALL GREEN. The loss was found by reading a `git status`
// line, not by a gate.
//
// So the cases are declared here BY NAME with the record and the key each comes from, the way gfx/frontDoor.mjs and
// world/orreryFleet.mjs record arrivals by name rather than by bumping a count: a name that stops appearing in
// corpus() is a red with a gate to re-run beside it. probeConvention-selfcheck.mjs is the census.
export const GENERATED_CASES = Object.freeze([
    Object.freeze({ id: "tslWide.quad (generated)", record: "tsl-emitted-wide.json", key: "quad", writer: "tools/ship/tslWide-selfcheck.mjs" }),
    Object.freeze({ id: "tslWide.planes (generated)", record: "tsl-emitted-wide.json", key: "planes", writer: "tools/ship/tslWide-selfcheck.mjs" }),
    Object.freeze({ id: "slugTsl.slug (generated)", record: "tsl-emitted-slug.json", key: "slug", writer: "tools/ship/slugTsl-selfcheck.mjs" }),
    Object.freeze({ id: "tslSource.badTv (generated)", record: "tsl-emitted.json", key: "badTv", writer: "tools/ship/tslSource-selfcheck.mjs" }),
    Object.freeze({ id: "tslSource.blackbody (generated)", record: "tsl-emitted.json", key: "blackbody", writer: "tools/ship/tslSource-selfcheck.mjs" }),
    Object.freeze({ id: "tslSource.lyapunov (generated)", record: "tsl-emitted-physics.json", key: "lyapunov", writer: "tools/ship/tslPhysics-selfcheck.mjs" }),
    Object.freeze({ id: "tslSource.heidler (generated)", record: "tsl-emitted-physics.json", key: "heidler", writer: "tools/ship/tslPhysics-selfcheck.mjs" }),
    // the five sections of tslRace-selfcheck, and the reason this list exists: `atlas` is section 6's
    Object.freeze({ id: "tslSource.lyapunovLook (generated)", record: "tsl-emitted-race.json", key: "transplanted", writer: "tools/ship/tslRace-selfcheck.mjs" }),
    Object.freeze({ id: "tslSource.heidlerSprite (generated)", record: "tsl-emitted-race.json", key: "sprite", writer: "tools/ship/tslRace-selfcheck.mjs" }),
    Object.freeze({ id: "tslSource.spriteAtlas (generated)", record: "tsl-emitted-race.json", key: "atlas", writer: "tools/ship/tslRace-selfcheck.mjs" }),
    Object.freeze({ id: "tslSource.spriteSampled (generated)", record: "tsl-emitted-race.json", key: "sampled", writer: "tools/ship/tslRace-selfcheck.mjs" }),
    Object.freeze({ id: "tslSource.inkWash (generated)", record: "tsl-emitted-race.json", key: "ink", writer: "tools/ship/tslRace-selfcheck.mjs" }),
    Object.freeze({ id: "tslSource.lyapunovCompute (generated)", record: "tsl-emitted-compute.json", key: "transplanted", writer: "tools/ship/tslPhysics-selfcheck.mjs" }),
    Object.freeze({ id: "tslSource.logisticStepperUniform (generated)", record: "tsl-emitted-loop.json", key: "transplanted", writer: "tools/ship/tslLoopBound-selfcheck.mjs" }),
    // GUARDED BY THE WRONG KEY, and named that way rather than quietly corrected: the pair above is behind
    // `EMITTED_LOOP && EMITTED_LOOP.transplanted`, and this one reads `transplantedStorage`. A record with the first
    // key and not the second passes the guard and throws on the read, which is the opposite failure from the one
    // this list is about -- loud instead of silent, so it is left as it is and written down.
    Object.freeze({ id: "tslSource.logisticStepperStorage (generated)", record: "tsl-emitted-loop.json", key: "transplantedStorage", writer: "tools/ship/tslLoopBound-selfcheck.mjs", guardedBy: "transplanted" }),
]);
/** The brain's transport passes, by file: the census lists every .wgsl under its roots and each must be here or EXCLUDED. */
export const TRANSPORT_FILES = Object.freeze(["filter.wgsl", "filter-packed.wgsl", "fused-single-workgroup.wgsl",
                                              "mb-scan-block.wgsl", "mb-scan-blocks.wgsl", "mb-scatter.wgsl", "scan.wgsl", "scatter.wgsl"]);

// ---- v4464 -- THE SLUG PROBES' INPUTS: THE FIRST CORPUS ENTRIES WITH READ-ONLY STORAGE BINDINGS ----------------
//
// Every buffer entry above v4464 was "one out buffer and a uniform array". text/slugShaderWgsl.js's coverage probe
// reads the packed atlas (curve halves, band words) and a sample list through FIVE read-only storage bindings --
// the `inputs` option both harnesses grew at v4457 -- and this is the first place the corpus drives that option,
// so the browser and the native side are held to each other on it. The font is the constructed one
// text/slugTestFont.mjs ships (six glyphs, A-F), packed at width 16, where its curve list wraps to two rows and its band list to three (at 64 or 128 nothing wraps, which is the unreachable plant v4457 found); the samples are pixel
// centres at 28 px/em over each glyph's box, the same set slugWgsl-selfcheck grades against slugEval. The
// corpus does not carry the CPU key -- that is the gate's job -- it asks whether two backends agree on it.
const f32 = Math.fround;
function slugProbeCase(logWidth = 4, px = 28) {
    const font = parseFont(testFontBytes());
    const seen = new Map();
    for (const ch of "ABCDEF") {
        const gi = font.glyphIndex(ch.codePointAt(0));
        if (!seen.has(gi)) seen.set(gi, { key: gi, contours: font.outline(gi).contours });
    }
    const list = [...seen.values()];
    const atlas = packAtlas(list, { logWidth });
    if (atlas.format !== "16f") throw new Error("wgslCorpus: the probe reads rgba16float halves; the atlas packed as " + atlas.format);
    const ems = f32(1 / px);
    const samples = [], words = [], banding = [];
    for (const g of list) {
        const e = atlas.glyphs.get(g.key);
        if (!e || e.empty) continue;
        const bb = e.bbox, N = Math.max(4, Math.ceil(Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) * px));
        const loc = packGlyphLoc(e.loc[0], e.loc[1]), flg = packGlyphFlags(e.bandMax[0], e.bandMax[1], false);
        for (let iy = 0; iy < N; iy++) for (let ix = 0; ix < N; ix++) {
            samples.push(f32(bb.x0 + (bb.x1 - bb.x0) * (ix + 0.5) / N), f32(bb.y0 + (bb.y1 - bb.y0) * (iy + 0.5) / N), ems, ems);
            words.push(loc, flg);
            banding.push(f32(e.transform[0]), f32(e.transform[1]), f32(e.transform[2]), f32(e.transform[3]));
        }
    }
    const count = words.length / 2;
    return {
        code: slugProbeWgsl(logWidth), outCount: count, workgroups: Math.ceil(count / 64),
        uniforms: new Float32Array([count, atlas.curveTexels, atlas.bandTexels, 0]),
        inputs: [
            { binding: PROBE_BINDINGS.curveData, data: atlas.curveData },
            { binding: PROBE_BINDINGS.bandData, data: atlas.bandData },
            { binding: PROBE_BINDINGS.samples, data: new Float32Array(samples) },
            { binding: PROBE_BINDINGS.glyphWords, data: new Uint32Array(words) },
            { binding: PROBE_BINDINGS.banding, data: new Float32Array(banding) },
        ],
        // For the gate's report line: how much atlas the probe walked, and whether the lists wrapped.
        atlas: { width: atlas.width, curveTexels: atlas.curveTexels, bandTexels: atlas.bandTexels, glyphs: list.length, samples: count },
    };
}

/** The XPBD kernels over clothLoop-selfcheck's 5x5 sheet: predict, one solve pass over color 0 in place (outInit), finalize. */
function xpbdCases() {
    const W = 5, H = 5, N = W * H, { cons } = buildClothConstraints(W, H, 0.3, { structural: 0, shear: 0.001, bending: 0.01 });
    const colors = xpbdColors(cons);
    const pos = new Float64Array(3 * N), vel = new Float64Array(3 * N), invMass = new Float64Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; pos[3 * i] = x * 0.3 + 0.01 * Math.sin(i); pos[3 * i + 1] = 0.02 * Math.cos(i); pos[3 * i + 2] = -y * 0.3; invMass[i] = y === 0 ? 0 : 1; }
    const step = XP.packStep({ dt: 0.016, unilateral: 0, count: N, gravity: [0, -10, 0] });
    const P = XP.packParticles(pos, invMass), V = XP.packParticles(vel, new Float64Array(N));
    const pred = Float32Array.from(P); for (let a = 0; a < N; a++) if (invMass[a] > 0) pred[4 * a + 1] -= 0.0016;   // a fallen prediction, so the solve has work
    return {
        predict: { code: XP.predictWgsl(), outCount: 4 * N, uniforms: step, workgroups: 1, inputs: [{ binding: 2, data: P }, { binding: 3, data: V }, { binding: 4, data: new Float32Array(4 * N) }] },
        solve: { code: XP.solveWgsl(), outCount: 4 * N, uniforms: step, workgroups: 1, outInit: pred, inputs: [{ binding: 2, data: XP.packConstraints(cons) }, { binding: 3, data: Uint32Array.from(colors[0]) }, { binding: 4, data: new Float32Array(cons.length) }] },
        finalize: { code: XP.finalizeWgsl(), outCount: 4 * N, uniforms: step, workgroups: 1, inputs: [{ binding: 2, data: pred }, { binding: 3, data: P }, { binding: 4, data: V }] },
    };
}

/** SlugDilate over four quad corners under a matrix with a perspective row, so the divide is not a no-op. */
function slugDilateCase() {
    const W = 256, H = 128, invS = 2;
    const M = [0.3125, 0.05, 0, -0.3,   -0.08, 0.625, 0, 0.1,   0, 0, 0, 0,   0.1, -0.05, 0, 1];
    const corners = [[-0.3, -0.2, -1, -1], [0.4, -0.2, 1, -1], [0.4, 0.5, 1, 1], [-0.3, 0.5, -1, 1]];
    const cases = new Float32Array(corners.length * 12);
    corners.forEach(([px, py, nx, ny], i) => cases.set([px, py, nx, ny, 0.1, 0.2, 0, 0, invS, 0, 0, invS], i * 12));
    return {
        code: slugDilateProbeWgsl(), outCount: corners.length * 8, workgroups: 1,
        uniforms: new Float32Array([...M, W, H, corners.length, 0]),
        inputs: [{ binding: DILATE_PROBE_BINDINGS.cases, data: cases }],
    };
}

/**
 * The runnable corpus. Each entry is a name, where it came from, WHY it is worth running, and the exact
 * options both harnesses take -- the two share a signature precisely so a corpus can exist.
 */
export function corpus() {
    const n = B.N, T = 0.7, rows = 32;
    const NPIX = PT.VIEW.w * PT.VIEW.h, ys = PT.grazeLadder();
    // *** v4688 -- THREE FSR ENTRY POINTS, FIXTURED THE WAY tools/ship/temporalCorpus.mjs FIXTURES ITS ELEVEN. ***
    // The uniform words are BIT-PACKED, not value-converted: both harnesses do `new Float32Array(uniforms)`,
    // so a u32 field must travel as the float with the same bits. Passing a Uint32Array straight through
    // converts 8 to 8.0 and the kernel reads 1090519040 -- measured, as an untouched read-back on both
    // backends, which crossBackend refuses with "an empty read-back is not a measurement".
    // And each entry supplies ONLY the bindings ITS OWN entry point declares: `base` never touches srcLum and
    // `reduce` never touches srcRGBA, and binding one of them anyway makes the bind group miss the auto
    // layout and the device rejects the run. Same rule v4686 learned in render/frameInterpGPU.mjs.
    const packU = (u32s, f32s = []) => {
        const b = new ArrayBuffer(Math.max(16, (u32s.length + f32s.length) * 4));
        new Uint32Array(b, 0, u32s.length).set(u32s);
        if (f32s.length) new Float32Array(b, u32s.length * 4, f32s.length).set(f32s);
        return Array.from(new Float32Array(b));
    };
    const LP_W = 8, LP_H = 8;
    const lpRGBA = new Float32Array(LP_W * LP_H * 4);
    for (let i = 0; i < LP_W * LP_H; i++) {
        lpRGBA[i * 4] = (i % 7) / 7; lpRGBA[i * 4 + 1] = (i % 11) / 11;
        lpRGBA[i * 4 + 2] = (i % 13) / 13; lpRGBA[i * 4 + 3] = 1;
    }
    // `reduce` halves a parent into a child, and the CLAMP on an ODD extent is the part a mirror drops:
    // 5x5 -> 3x3 reads the last row and column TWICE, which the kernel's own header says is deliberate.
    const LR_PW = 5, LR_PH = 5, LR_W = 3, LR_H = 3;
    const lrLum = new Float32Array(LR_PW * LR_PH);
    for (let i = 0; i < lrLum.length; i++) lrLum[i] = (i * 37 % 101) / 101;
    const OM_W = 8, OM_H = 8, OM_N = OM_W * OM_H, OM_COUNT = 2;
    const omDepth = new Float32Array(OM_N), omIds = new Uint32Array(OM_N);
    // ids run 0..OM_COUNT so SOME pixels are off the end of the table and take the REJECT path, which is the
    // branch that must not clamp -- clamping hands a pixel the first object's motion, a well-formed vector
    // for the wrong surface. invalidTo is a NON-ZERO sentinel so a rejected pixel is distinguishable from an
    // untouched buffer; at 0 the two read identically and this entry would pass while writing nothing.
    for (let i = 0; i < OM_N; i++) { omDepth[i] = 0.2 + 0.6 * ((i * 17) % 23) / 23; omIds[i] = i % (OM_COUNT + 1); }
    const omMat = (k) => Float32Array.from([1, 0, 0, 0,  0, 1, 0, 0,  0, 0, 1, 0,  0.01 * k, 0.02 * k, 0, 1]);
    const omInv = new Float32Array(16 * OM_COUNT), omPrev = new Float32Array(16 * OM_COUNT);
    for (let k = 0; k < OM_COUNT; k++) { omInv.set(omMat(k + 1), k * 16); omPrev.set(omMat(-(k + 1)), k * 16); }

    // ---- v4688'S SABOTAGE LOG, OVER THE EIGHT NEW ENTRIES ------------------------------------------------
    //
    //   C2  visibility's keys pushed back into the f32 NaN range  -> 2 red
    //   C3  holeFill's uniform short again (10 words for 12)      -> 2 red
    //   C4  reactive binds a name its entry point does not declare-> 2 red
    //   H1  one EXCLUDED id renamed, so a producer falls out      -> 1 red (harnessLiveness)
    //   H2  one CORPUS id renamed, same                          -> 1 red (harnessLiveness)
    //   C1  dilate's fixture radius changed 1 -> 0                -> 0 RED, AND CORRECTLY SO
    //   C5  packU value-converts instead of bit-packing           -> NOT RUNNABLE: IT HANGS THE DEVICE
    //
    // *** C1 IS A 0-RED THAT SHOULD NOT REDDEN, AND MIS-CHOOSING IT IS THE LESSON. *** Changing the dilation
    // radius changes what the kernel computes -- and this gate asks whether TWO BACKENDS AGREE, not whether
    // the answer is right. Both backends compute the same different thing, so agreement holds and the row is
    // silent. That is the gate working: correctness of these kernels is held by their own CPU-twin gates
    // (render/dilateGPU-selfcheck.mjs and the rest), and a corpus row that reddened on a value change would be
    // measuring something it does not claim. The sabotages that DO bite here are the ones that break the RUN.
    //
    // *** C5 IS THE ONE WORTH THE MOST, AND IT IS NOT A RED AT ALL: IT IS A HANG. *** Making packU convert
    // values instead of packing bits sends the kernels a dimension of 1090519040 where 8 was meant. They do
    // not produce a wrong answer and they do not fail -- they loop, and crossBackend-selfcheck ran for the
    // full 2400-second timeout without returning. So a uniform packed the wrong way is a DENIAL OF SERVICE in
    // this corpus rather than a measurable difference, which is why the bit-packing is stated as a rule at the
    // top of this block rather than left as a convention. The mutation is recorded as unrunnable rather than
    // as a 0-RED, because it never produced a verdict either way -- a crash is not a verdict.

    // ---- v4688 -- THE FIVE SINGLE-DISPATCH FSR KERNELS ---------------------------------------------------
    // *** A READ_WRITE BINDING THAT IS NOT THE READ-BACK TARGET IS FED THROUGH `inputs` AND SIMPLY NOT READ. ***
    // temporalCorpus.mjs's RING_PUSH_WGSL has done this since v4572 -- it has two read_write outputs and is in
    // the corpus. The first draft of this round excluded seven FSR kernels on the stated ground that "the
    // harness drives one output buffer", which that entry disproves and which was written without checking it.
    // Five of the seven are single-dispatch and are here; the two that are NOT are in EXCLUDED, for a reason
    // that survived the check.
    const FW = 8, FH = 8, FN = FW * FH;
    const ramp = (n, k) => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = ((i * k) % 97) / 97; return a; };
    const fDepth = ramp(FN, 13), fMotion = ramp(FN * 4, 7), fPrev = ramp(FN * 4, 11), fCur = ramp(FN * 4, 5);
    const BW = 2, BH = 2, BLK = 4;
    const fFlowIn = new Float32Array(BW * BH * 2);
    for (let i = 0; i < BW * BH; i++) { fFlowIn[i * 2] = ((i * 3) % 5) - 2; fFlowIn[i * 2 + 1] = ((i * 7) % 5) - 2; }
    const fHole = new Uint32Array(FN); for (let i = 0; i < FN; i++) fHole[i] = (i % 9 === 0) ? 1 : 0;
    const fVec = new Float32Array(FN * 2);
    for (let i = 0; i < FN; i++) { const h = fHole[i] === 1; fVec[i * 2] = h ? NaN : ((i % 5) - 2); fVec[i * 2 + 1] = h ? NaN : ((i % 3) - 1); }
    const fZ = new Float32Array(FN); for (let i = 0; i < FN; i++) fZ[i] = fHole[i] ? Infinity : fDepth[i];
    // visibility: two triangles over the grid, one of them BEHIND the eye so the reject branch fires
    // *** THIS ENTRY IS SHAPED AROUND A LIMIT OF THE CORPUS ITSELF, AND THE LIMIT IS WORTH WRITING DOWN. ***
    // The corpus compares read-backs AS f32, elementwise, with ===. VISIBILITY_WGSL's output is not a float:
    // it is a PACKED INTEGER KEY, depth in the high bits and an object id in the low ones. So a key whose top
    // bits are all ones reinterprets as a NaN, and NaN !== NaN makes two backends that wrote the IDENTICAL
    // word compare as different. MEASURED, twice, at 32/64 identical with "max diff NaN at 0": first from the
    // 0xffffffff sentinel in every pixel no triangle reached, and then -- after an oversized triangle covered
    // them all -- from the keys themselves, because depth 0.5 maps to 0x7FFFFF00 and that IS a NaN.
    //
    // Both are fixture choices, not kernel defects, and the fixture is chosen to avoid them rather than the
    // comparison loosened: the triangle covers the whole viewport so no slot keeps the sentinel, and z1 is 4
    // rather than 1 so every key lands near 0x1FFFFF00, far below the f32 exponent ceiling. ANY FUTURE ENTRY
    // WHOSE OUTPUT IS AN INTEGER KEY HAS THIS PROBLEM, and the general fix -- comparing by bits when an entry
    // says its output is integral -- is a change to compare() and a round of its own.
    const vPos = Float32Array.from([-3,-1,0.5,  1,-1,0.5,  1,3,0.5,   -1,-1,-2,  1,-1,-2,  0,1,-2]);
    const vIdx = Uint32Array.from([0,1,2, 3,4,5]);
    const vObj = Uint32Array.from([0, 1]);
    const vMvp = Float32Array.from([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1,   1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);


    return [
        { id: "luminancePyramidWgsl.LUMA_PYRAMID_WGSL+base", from: "render/luminancePyramidWgsl.mjs",
          why: "the RGBA-to-luma weighting the whole FSR2 chain agrees on -- 0.25/0.5/0.25, the Y of the YCoCg " +
               "render/temporalReject.mjs clamps in. A backend weighting colour differently here would disagree " +
               "with the pass that consumes it, and nothing else in this corpus reads that convention",
          opts: { code: LUMA_PYRAMID_WGSL, entryPoint: "base", outCount: LP_W * LP_H,
                  uniforms: packU([LP_W, LP_H, LP_W, LP_H]),
                  workgroups: [Math.ceil(LP_W / 8), Math.ceil(LP_H / 8), 1],
                  outBinding: 2, uniformBinding: 3, inputs: [{ binding: 0, data: lpRGBA }] } },
        { id: "luminancePyramidWgsl.LUMA_PYRAMID_WGSL+reduce", from: "render/luminancePyramidWgsl.mjs",
          why: "the 2x2 average with a CLAMPED odd extent, on a 5x5 parent -- the last row and column are read " +
               "twice on purpose, and min() on u32 at the edge is where two backends would part if they parted",
          opts: { code: LUMA_PYRAMID_WGSL, entryPoint: "reduce", outCount: LR_W * LR_H,
                  uniforms: packU([LR_W, LR_H, LR_PW, LR_PH]),
                  workgroups: [Math.ceil(LR_W / 8), Math.ceil(LR_H / 8), 1],
                  outBinding: 2, uniformBinding: 3, inputs: [{ binding: 1, data: lrLum }] } },
        { id: "objectMotionWgsl.OBJECT_MOTION_WGSL", from: "render/objectMotionWgsl.mjs",
          why: "TWO mat4x4 TABLES read through `inputs`, which nothing else in this corpus does -- an unproject " +
               "by one matrix and a reproject by another, so a backend disagreeing on matrix layout or on the " +
               "perspective divide moves a whole pixel rather than a last-place bit; and a third of the pixels " +
               "take the REJECT branch for an id off the end of the table, which must not clamp",
          opts: { code: OBJECT_MOTION_WGSL, outCount: OM_N * 4,
                  uniforms: packU([OM_W, OM_H, OM_COUNT], [-7777]),
                  workgroups: [Math.ceil(OM_W / 8), Math.ceil(OM_H / 8), 1],
                  outBinding: 4, uniformBinding: 5,
                  inputs: [{ binding: 0, data: omDepth }, { binding: 1, data: omIds },
                           { binding: 2, data: omInv }, { binding: 3, data: omPrev }] } },
        { id: "dilateWgsl.DILATE_WGSL", from: "render/dilateWgsl.mjs",
          why: "the STRICTLY-nearer tie rule, on content where most pixels tie -- `<` and `<=` differ on flat " +
               "geometry and a `<=` mirror shifts the whole picture by a pixel while still measuring as " +
               "'nearest depth wins'. Three read_write outputs, two of them fed through `inputs` and not read",
          opts: { code: DILATE_WGSL, outCount: FN, uniforms: packU([FW, FH, 1, 1]),
                  workgroups: [Math.ceil(FW / 8), Math.ceil(FH / 8), 1], outBinding: 2, uniformBinding: 5,
                  inputs: [{ binding: 0, data: fDepth }, { binding: 1, data: fMotion },
                           { binding: 3, data: new Float32Array(FN * 4) }, { binding: 4, data: new Int32Array(FN) }] } },
        { id: "reactiveWgsl.REACTIVE_WGSL", from: "render/reactiveWgsl.mjs",
          why: "the reactive mask's three declines -- a history compare, a depth compare and a motion compare, " +
               "each of which may refuse, on a kernel whose refusals are the measurement. Binding 6 is NOT fed: " +
               "the atomic stats buffer belongs to mainCounted and this entry drives main, and binding a name " +
               "the entry point does not declare makes the bind group miss the auto layout and the device refuse",
          opts: { code: REACTIVE_WGSL, outCount: FN, uniforms: packU([FW, FH, 1, 1], [0.1, 4, 1, 0]),
                  workgroups: [Math.ceil(FW / 8), Math.ceil(FH / 8), 1], outBinding: 4, uniformBinding: 5,
                  inputs: [{ binding: 0, data: fCur }, { binding: 1, data: fPrev }, { binding: 2, data: fMotion },
                           { binding: 3, data: fDepth }] } },
        { id: "flowReconcileWgsl.RECONCILE_WGSL", from: "render/flowReconcileWgsl.mjs",
          why: "FSR3's reconciliation of two motion fields: three SAD comparisons per block picking a source, " +
               "with a NaN carried in through the uniform because WGSL refuses a NaN constant at compile time",
          opts: { code: RECONCILE_WGSL, outCount: BW * BH * 8,
                  uniforms: packU([FW, FH, BW, BH, BLK, 1], [0.01, NaN]),
                  workgroups: [Math.ceil(BW / 8), Math.ceil(BH / 8), 1], outBinding: 5, uniformBinding: 6,
                  inputs: [{ binding: 0, data: fCur }, { binding: 1, data: fPrev }, { binding: 2, data: fMotion },
                           { binding: 3, data: fDepth }, { binding: 4, data: fFlowIn },
                           { binding: 7, data: new Uint32Array(8) }] } },
        { id: "holeFillWgsl.FILL_WGSL", from: "render/holeFillWgsl.mjs",
          why: "the disocclusion fill, with the DEPTH side rule -- it compares two depth buffers to decide which " +
               "frame a hole's content is in, and abstains when neither answers. The vector field carries NaN " +
               "in its holes, so this entry also drives a NaN through a bilinear-free gather",
          opts: { code: FILL_WGSL, outCount: FN * 5,
                  uniforms: packU([FW, FH, 4, 1, 1, 4, 0, 0], [0.5, 0, 0, 0]),
                  workgroups: [Math.ceil(FW / 8), Math.ceil(FH / 8), 1], outBinding: 5, uniformBinding: 6,
                  inputs: [{ binding: 0, data: fVec }, { binding: 1, data: fHole }, { binding: 2, data: fZ },
                           { binding: 3, data: fPrev.slice(0, FN) }, { binding: 4, data: fDepth },
                           { binding: 7, data: new Uint32Array(8) }] } },
        { id: "visibilityWgsl.VISIBILITY_WGSL", from: "render/visibilityWgsl.mjs",
          why: "a triangle rasteriser whose per-pixel depth contest is an atomicMin over a PACKED KEY, so the " +
               "winner is decided by integer ordering of a float -- and one of its two triangles is behind the " +
               "eye, which must be REJECTED and counted rather than clipped",
          opts: { code: VISIBILITY_WGSL, outCount: FN, uniforms: packU([FW, FH, 2, 0], [0, 4, 0, 0]),
                  workgroups: [1, 1, 1], outBinding: 4, uniformBinding: 5,
                  outInit: new Uint32Array(FN).fill(0xffffffff),
                  inputs: [{ binding: 0, data: vPos }, { binding: 1, data: vIdx }, { binding: 2, data: vObj },
                           { binding: 3, data: vMvp }, { binding: 6, data: new Uint32Array(4) }] } },
        { id: "bloomFused.fusedWgsl", from: "render/bloomFused.mjs",
          why: "var<workgroup> plus workgroupBarrier() -- shared memory and a sync point, which an LCG has none of",
          opts: { code: B.fusedWgsl(), outCount: n * n * 3, uniforms: [T, 0, 0, 0],
                  workgroups: (n / B.TILE) * (n / B.TILE) } },
        { id: "badTv.PROBE_WGSL", from: "render/badTvWgsl.mjs",
          why: "trigonometry and simplex noise -- the builtins WGSL specifies loosely and SwiftShader spends the allowance on",
          opts: { code: PROBE_WGSL, entryPoint: "probe", outCount: rows * 2,
                  uniforms: packKnobs({ time: 1.5, rows }), workgroups: 1 } },
        { id: "pathTracer.lcgWgsl", from: "physics/render/pathTracerWgsl.mjs",
          why: "u32 wrap-around and the u32->f32 double rounding, which is a fingerprint of the conversion path",
          opts: { code: PT.lcgWgsl(), outCount: 512 * 3, uniforms: PT.lcgUniforms(1, 512), workgroups: 8 } },
        { id: "pathTracer.coverageWgsl", from: "physics/render/pathTracerWgsl.mjs",
          why: "a camera basis and ray-sphere intersection over 2304 pixels -- the widest float surface here",
          opts: { code: PT.coverageWgsl(), outCount: NPIX * PT.COVERAGE_STRIDE,
                  uniforms: PT.coverageUniforms(), workgroups: Math.ceil(NPIX / 64) } },
        { id: "pathTracer.coverageWgsl+shaderTan", from: "physics/render/pathTracerWgsl.mjs",
          why: "*** THE PLANTED CAMERA, ON PURPOSE. *** It computes tan() in the shader, so it exercises the " +
               "low-accuracy transcendental path. Two backends agreeing HERE is the strongest evidence they " +
               "are the same SwiftShader, because it is where a different build would diverge first",
          opts: { code: PT.coverageWgsl({ shaderTan: true }), outCount: NPIX * PT.COVERAGE_STRIDE,
                  uniforms: PT.coverageUniforms(), workgroups: Math.ceil(NPIX / 64) } },
        { id: "pathTracer.grazeWgsl", from: "physics/render/pathTracerWgsl.mjs",
          why: "catastrophic cancellation at grazing incidence, where b*b and 4c subtract away and the error is all that is left",
          opts: { code: PT.grazeWgsl(), outCount: ys.length * PT.GRAZE_STRIDE,
                  uniforms: PT.grazeUniforms(ys), workgroups: 1 } },
        { id: "badTv.FRAGMENT_WGSL", from: "render/badTvWgsl.mjs", compileOnly: true,
          why: "a @fragment entry point, not a compute one -- there is no storage buffer to read back, so the " +
               "only comparable fact is WHETHER IT COMPILES. A weaker comparison than the others and it is " +
               "carried anyway, because a shader that compiles on one backend and not the other is exactly " +
               "the divergence a corpus exists to catch",
          opts: { code: FRAGMENT_WGSL, compileOnly: true, outCount: 0 } },
        // Level 11 -- Level 11. The cull probe is the corpus-shaped twin of the real cull shader (same cullLod text,
        // procedural scene, f32 out at binding 0, uniforms at binding 1); the render shader and the strength-field
        // badTv are compile-only here because a vs/fs pair has no buffer to read.
        { id: "gpuDriven.cullProbeWgsl", from: "render/gpuDriven.mjs",
          why: "a frustum test against six planes, a distance, an angular-size ladder and an i32 verdict -- the cull's whole decision, over 768 instances",
          opts: { code: GD.cullProbeWgsl(), entryPoint: "probe", outCount: 768 * 2,
                  uniforms: GD.packCullUniforms({ planes: GD.frustumPlanes(GD.multiply(GD.perspective(Math.PI / 3, 1, 0.1, 100), GD.lookAt([0, 0, 6], [0, 0, 0]))),
                                                  eye: [0, 0, 6], thresholds: [0.04, 0.025], count: 768, lodCount: 3, cap: 768 }),
                  workgroups: Math.ceil(768 / GD.CULL_WORKGROUP) } },
        { id: "gpuDriven.RENDER_WGSL", from: "render/gpuDriven.mjs", compileOnly: true,
          why: "an instance-stepped vertex attribute read per instance and a mat4x4 uniform -- the GPU-driven draw's vertex stage",
          opts: { code: GD.RENDER_WGSL, compileOnly: true, outCount: 0 } },
        // Level 12 -- Level 12. The pyramid builders are compile-only: level0 reads a depth texture and reduce reads
        // the level below it, neither of which the one-buffer harness can bind. hiZ-selfcheck runs them for real.
        { id: "gpuDriven.hizLevel0Wgsl", from: "render/gpuDriven.mjs", compileOnly: true,
          why: "textureLoad on a texture_depth_2d from a compute stage -- the one place the tree reads depth as numbers",
          opts: { code: GD.hizLevel0Wgsl(), compileOnly: true, outCount: 0 } },
        { id: "gpuDriven.hizReduceWgsl", from: "render/gpuDriven.mjs", compileOnly: true,
          why: "a 2x2 max-reduce with clamped edges, the Hi-Z pyramid's whole arithmetic",
          opts: { code: GD.hizReduceWgsl(), compileOnly: true, outCount: 0 } },
        { id: "gpuDriven.PICK_WGSL", from: "render/gpuDriven.mjs", compileOnly: true,
          why: "a flat-interpolated identity output and u32 bit slicing in the vertex stage -- the pick picture's encoding",
          opts: { code: GD.PICK_WGSL, compileOnly: true, outCount: 0 } },
        { id: "worleyWgsl.worleyWgsl", from: "render/worleyWgsl.mjs",
          why: "v4480 -- the Worley biome field: u32 hashing (imul, logical shifts, xor), a 3x3 feature-point search with two running minima, value noise, a Whittaker if-chain, and a packed integer output beside an f32 blend -- integer exactness and f32 sqrt/division in one kernel, held to world/worleyBiomes.js's f32 knob by tools/ship/worleyDevice-selfcheck.mjs",
          opts: { code: WO.WORLEY_WGSL, outCount: 64 * 64 * WO.OUT_PER_TEXEL, uniforms: WO.packWorleyUniforms(WO.PROBE_ARGS), workgroups: 64 } },
        { id: "gpuTerrain.TERRAIN_PICK_WGSL", from: "render/gpuTerrain.mjs", compileOnly: true,
          why: "v4479 -- the terrain's own pick pair: the terrain vertex stage (texel lift, half-size from the cull radius, skirts) writing the identity colour, so a pick reads the picture a viewer sees; graded by tools/ship/landing-selfcheck.mjs and repoLanding-selfcheck.mjs on both backends",
          opts: { code: TERRAIN_PICK_WGSL, compileOnly: true, outCount: 0 } },
        { id: "litSphere.LIT_WGSL", from: "render/litSphere.mjs", compileOnly: true,
          why: "v4473 -- the lit render pair over LAYOUTS.lit (a normal at location 4, the extras at 5, a point light in the uniform); its picture is graded against the CPU sphere by tools/ship/litSphere-selfcheck.mjs on both backends, and here both must compile it",
          opts: { code: LIT_WGSL, compileOnly: true, outCount: 0 } },
        // v4301 (Level 15) -- the fleet looks: vertex/fragment pairs, compile-only here (fleets-selfcheck draws them).
        { id: "stereographic.FRAGMENT_WGSL", from: "render/stereographic.mjs", compileOnly: true,
          why: "v4499 -- the little planet's fragment pass: a full-screen triangle from the vertex index, the inverse stereographic map, roll and tilt, a nearest sample of procPlanet's bake; held texel for texel to its CPU twin on both backends by tools/ship/stereographic-selfcheck.mjs",
          opts: { code: STEREO_WGSL, compileOnly: true, outCount: 0 } },
        { id: "zoomBlur.FRAGMENT_WGSL", from: "render/zoomBlur.mjs", compileOnly: true,
          why: "v4504 -- the zoom blur's fragment pass: the same full-screen triangle, a march of 32 bilinear samples from the fragment toward an arbitrary centre clamped to the texel-centre range, their mean replacing the scene; held within 2 of 255 to its CPU twin on both backends by tools/ship/zoomBlur-selfcheck.mjs, with GODRAYS_FS run raw beside it",
          opts: { code: ZOOM_WGSL, compileOnly: true, outCount: 0 } },
        { id: "asciiShape.FRAGMENT_WGSL", from: "render/asciiShape.mjs", compileOnly: true,
          why: "v4505 -- the shape-aware ASCII cell pass: one fragment per cell, six disc samples of the scene by integer texel, a nearest-neighbour search over a 6 x 95 table by squared distance keeping the first of equals; held cell for cell to a CPU argmin on both backends by tools/ship/asciiShape-selfcheck.mjs",
          opts: { code: ASCII_SHAPE_WGSL, compileOnly: true, outCount: 0 } },
        { id: "water2d.FRAGMENT_WGSL", from: "render/water2d.mjs", compileOnly: true,
          why: "v4506 -- the 2D water pass: two displacement maps read by fract-wrapped integer texel at scrolled, parallaxed x, their RG summed into an offset that picks the scene texel, a tint curve per channel by greyness, foam by threshold and edge line; held texel for texel and mask for mask to a CPU twin on both backends by tools/ship/water2d-selfcheck.mjs",
          opts: { code: WATER2D_WGSL, compileOnly: true, outCount: 0 } },
        { id: "tslWide.QUAD_WGSL", from: "render/tslWide.mjs", compileOnly: true,
          why: "v4483 -- the hand-written twin of the widened transplant's quad: three computed varyings, one @interpolate(flat) i32, the camera's projection in the fragment; the generated pair is held to its picture by tools/ship/tslWide-selfcheck.mjs on both backends, and here both harnesses must compile it",
          opts: { code: QUAD_WGSL, compileOnly: true, outCount: 0 } },
        { id: "fleets.LIT_WGSL", from: "render/fleets.mjs", compileOnly: true, why: "a lambert hull over a per-vertex normal at location 4 -- the first fleet with a normal", opts: { code: FL.LIT_WGSL, compileOnly: true, outCount: 0 } },
        { id: "fleets.SPRITE_WGSL", from: "render/fleets.mjs", compileOnly: true, why: "textureLoad by uv in the fragment stage with discard -- a sprite's shape from its alpha", opts: { code: FL.SPRITE_WGSL, compileOnly: true, outCount: 0 } },
        { id: "fleets.HOLO_WGSL", from: "render/fleets.mjs", compileOnly: true, why: "the HOLOGRAPHIC rainbow phase over @builtin(position) in a fragment, plus a scanline", opts: { code: FL.HOLO_WGSL, compileOnly: true, outCount: 0 } },
        { id: "fleets.INK_WGSL", from: "render/fleets.mjs", compileOnly: true, why: "the line-list look: the one pipeline whose topology is not triangles", opts: { code: FL.INK_WGSL, compileOnly: true, outCount: 0 } },
        { id: "fleets.ASCII_WGSL", from: "render/fleets.mjs", compileOnly: true, why: "screen cells from @builtin(position), a glyph per lit shade, textureLoad from a tile atlas", opts: { code: FL.ASCII_WGSL, compileOnly: true, outCount: 0 } },
        { id: "fleets.SPIN_PICK_WGSL", from: "render/fleets.mjs", compileOnly: true, why: "the looks' pick shader: the same spin as the looks, gpuDriven's identity encoding lifted by pattern", opts: { code: FL.SPIN_PICK_WGSL, compileOnly: true, outCount: 0 } },
        { id: "fleets.SPRITE_PICK_WGSL", from: "render/fleets.mjs", compileOnly: true, why: "a pick that discards where the sprite is transparent -- identity in the shape of the art, not its quad", opts: { code: FL.SPRITE_PICK_WGSL, compileOnly: true, outCount: 0 } },
        // v4315 -- OUR OWN PHYSICS, WITH KEYS. The two probes RUN (one f32 per invocation, uniforms at binding 1), so the
        // crossBackend gate compares native and browser element for element; physicsShaders-selfcheck holds each to
        // its exact answer (ln 2 at r = 4; the Heidler peak over i0 = 1 at the true eta).
        { id: "lyapunovWgsl.lyapunovProbeWgsl", from: "render/lyapunovWgsl.mjs",
          why: "the logistic map iterated 448 times per invocation and the mean log-slope -- swk_lyapunov's arithmetic, ours, with an external key",
          opts: { code: LY.lyapunovProbeWgsl(), entryPoint: "probe", outCount: 64 * 32,
                  uniforms: LY.packProbeUniforms({ rLo: 3.4, rHi: 4.0, samples: 384, warmup: 64, seedLo: 0.05, seedHi: 0.95, cols: 64, rows: 32 }), workgroups: 32 } },
        { id: "lyapunovWgsl.LYAPUNOV_KEY_WGSL", from: "render/lyapunovWgsl.mjs", compileOnly: true, why: "the full-screen key: the exponent in 16 bits across two channels, on either backend", opts: { code: LY.LYAPUNOV_KEY_WGSL, compileOnly: true, outCount: 0 } },
        { id: "lyapunovWgsl.LYAPUNOV_LOOK_WGSL", from: "render/lyapunovWgsl.mjs", compileOnly: true, why: "the Chaos race: the hull's own coordinates as r and the seed, the exponent as the shade", opts: { code: LY.LYAPUNOV_LOOK_WGSL, compileOnly: true, outCount: 0 } },
        { id: "heidlerWgsl.heidlerProbeWgsl", from: "render/heidlerWgsl.mjs",
          why: "the Heidler return-stroke current -- the lightning -- one time per invocation on a geometric grid, i(t)/i0 with its peak an exact 1",
          opts: { code: HD.heidlerProbeWgsl(), entryPoint: "probe", outCount: 2048,
                  uniforms: HD.packProbeUniforms({ i0: HD.PARAMS.first.i0, t1: HD.PARAMS.first.t1, t2: HD.PARAMS.first.t2, eta: HD.etasFor().trueEta, tLo: HD.PARAMS.first.t1 / 50, tHi: HD.PARAMS.first.t2 * 8, count: 2048, geometric: 1 }), workgroups: 32 } },
        // v4318 -- the blackbody: Planck's shape on a grid, and Wien's root by the device's own Newton (physicsShaders-selfcheck holds it to 2e-6)
        { id: "blackbodyWgsl.blackbodyProbeWgsl", from: "render/blackbodyWgsl.mjs",
          why: "Planck's dimensionless shape x^n / (e^x - 1) one x per invocation, and in key mode Wien's root by Newton on the device",
          opts: { code: BB.blackbodyProbeWgsl(), entryPoint: "probe", outCount: 2048, uniforms: BB.packProbeUniforms({ xLo: 0, xHi: 12, n: 5, count: 2048 }), workgroups: 32 } },
        { id: "blackbodyWgsl.BLACKBODY_KEY_WGSL", from: "render/blackbodyWgsl.mjs", compileOnly: true, why: "the full-screen key: the spectrum over the device's own Wien peak, in 16 bits, on either backend", opts: { code: BB.BLACKBODY_KEY_WGSL, compileOnly: true, outCount: 0 } },
        // v4320 -- GENERATED code: the WGSL three's node builder emitted from a TSL graph and render/tslSource.mjs transplanted into the
        // device's shell, written down by tslSource-selfcheck on its last run. Compiled here as any hand-written module is; absent
        // until that gate has run once, and said so rather than faked.
        ...(EMITTED ? [
            ...(EMITTED_WIDE ? [
            { id: "tslWide.quad (generated)", from: "tools/ship/tsl-emitted-wide.json", compileOnly: true, why: "v4483 -- the quad as three's WGSL builder wrote it from render/tslWide.mjs makeQuadVaryingsTsl, transplanted into the quad shell: computed varyings, a flat i32, cam.proj in the fragment -- a pair nobody typed", opts: { code: EMITTED_WIDE.quad.transplanted.wgsl, compileOnly: true, outCount: 0 } },
            { id: "tslWide.planes (generated)", from: "tools/ship/tsl-emitted-wide.json", compileOnly: true, why: "v4483 -- the planes pass as three's compute builder wrote it, its uniformArray folded into the shell's struct as array<vec4<f32>, 6>; held bit for bit to the f32 twin by tslWide-selfcheck", opts: { code: EMITTED_WIDE.planes.transplanted, compileOnly: true, outCount: 0 } }] : []),
            ...(EMITTED_SLUG ? [
            { id: "slugTsl.slug (generated)", from: "tools/ship/tsl-emitted-slug.json", compileOnly: true, why: "v4484 -- Slug's fragment as three's WGSL builder wrote it from render/slugTsl.mjs, in the shipped pipeline's own shell (SlugDilate, the uniform struct, the two atlases); held to the shipped picture on 23,040 of 23,040 pixels by tools/ship/slugTsl-selfcheck.mjs", opts: { code: EMITTED_SLUG.slug.transplanted.wgsl, compileOnly: true, outCount: 0 } }] : []),
            { id: "tslSource.badTv (generated)", from: "tools/ship/tsl-emitted.json", compileOnly: true, why: "badTv's fragment as three's WGSL builder wrote it from render/badTvTsl.mjs, in the device's shell -- a pair nobody typed", opts: { code: EMITTED.badTv.transplanted.wgsl, compileOnly: true, outCount: 0 } },
            { id: "tslSource.blackbody (generated)", from: "tools/ship/tsl-emitted.json", compileOnly: true, why: "the blackbody key as three's WGSL builder wrote it from render/blackbodyTsl.mjs -- a Loop of Newton steps, generated", opts: { code: EMITTED.blackbody.transplanted.wgsl, compileOnly: true, outCount: 0 } },
        ] : []),
        // v4321 -- the physics as TSL nodes, emitted and transplanted the same way (tslPhysics-selfcheck writes the file)
        ...(EMITTED_PHYS ? [
            { id: "tslSource.lyapunov (generated)", from: "tools/ship/tsl-emitted-physics.json", compileOnly: true, why: "the Lyapunov key as three's WGSL builder wrote it from render/physicsTsl.mjs: two Loops of the logistic map, generated", opts: { code: EMITTED_PHYS.lyapunov.transplanted.wgsl, compileOnly: true, outCount: 0 } },
            { id: "tslSource.heidler (generated)", from: "tools/ship/tsl-emitted-physics.json", compileOnly: true, why: "the Heidler key as three's WGSL builder wrote it: the return-stroke current on a geometric grid, generated", opts: { code: EMITTED_PHYS.heidler.transplanted.wgsl, compileOnly: true, outCount: 0 } },
        ] : []),
        // v4322 -- the Chaos race's look as three emitted it, transplanted into the fleet's own shell (tslRace-selfcheck writes the file)
        ...(EMITTED_RACE && EMITTED_RACE.transplanted ? [
            { id: "tslSource.lyapunovLook (generated)", from: "tools/ship/tsl-emitted-race.json", compileOnly: true, why: "the Chaos race painted by a TSL node: the look's own vertex stage around a fragment three's WGSL builder wrote", opts: { code: EMITTED_RACE.transplanted.wgsl, compileOnly: true, outCount: 0 } },
        ] : []),
        // v4325 -- the second shell: the Pixel race's sprite quad painted by the lightning graph, the sprite layout's vertex stage around it
        ...(EMITTED_RACE && EMITTED_RACE.sprite && EMITTED_RACE.sprite.transplanted ? [
            { id: "tslSource.heidlerSprite (generated)", from: "tools/ship/tsl-emitted-race.json", compileOnly: true, why: "a race in a SECOND shell: the sprite layout (p, color, uv, no normal) around a fragment three's WGSL builder wrote", opts: { code: EMITTED_RACE.sprite.transplanted.wgsl, compileOnly: true, outCount: 0 } },
        ] : []),
        // v4326 -- the fleets' own bitmap sprite look as three emitted it, the atlas bound by the shell it crossed into
        ...(EMITTED_RACE && EMITTED_RACE.atlas && EMITTED_RACE.atlas.transplanted ? [
            { id: "tslSource.spriteAtlas (generated)", from: "tools/ship/tsl-emitted-race.json", compileOnly: true, why: "a TEXTURE across the shell boundary: textureLoad and discard in a generated fragment, inside the fleets' sprite vertex stage", opts: { code: EMITTED_RACE.atlas.transplanted.wgsl, compileOnly: true, outCount: 0 } },
        ] : []),
        // v4327 -- the same sprite look FILTERED: a sampler in a fleet shell, three's sampler bound as the shell's
        ...(EMITTED_RACE && EMITTED_RACE.sampled && EMITTED_RACE.sampled.transplanted ? [
            { id: "tslSource.spriteSampled (generated)", from: "tools/ship/tsl-emitted-race.json", compileOnly: true, why: "a SAMPLER across the shell boundary: textureSample and discard in a generated fragment, inside the fleets' sprite vertex stage", opts: { code: EMITTED_RACE.sampled.transplanted.wgsl, compileOnly: true, outCount: 0 } },
        ] : []),
        // v4328 -- the ink wash: a generated fragment inside the fleets' LINE-LIST shell, one varying and no uv
        ...(EMITTED_RACE && EMITTED_RACE.ink && EMITTED_RACE.ink.transplanted ? [
            { id: "tslSource.inkWash (generated)", from: "tools/ship/tsl-emitted-race.json", compileOnly: true, why: "the leanest shell the fleets have: p and colour, a line-list topology, a graph with one varying to read", opts: { code: EMITTED_RACE.ink.transplanted.wgsl, compileOnly: true, outCount: 0 } },
        ] : []),
        // ---- v4425: SEVEN MICROFACET KERNELS THIS SESSION SHIPPED AND NEVER ENROLLED ------------------------
        // Compile-only. Each already RUNS on a device in its own gate, against a reference that gate owns; what
        // the corpus adds is the second backend's COMPILER, which is a different question from whether the
        // numbers are right. Enrolling them to run here would need each one's Params packing duplicated, and a
        // second copy of a packing is how two encodings drift apart.
        { id: "energyCompWgsl.COMP_WGSL", from: "physics/render/energyCompWgsl.mjs", compileOnly: true,
          why: "the multiple-scattering energy compensation term, v4408: reads a directional-albedo table and returns the boost",
          opts: { code: COMP_WGSL, compileOnly: true, outCount: 0 } },
        { id: "microfacetSampleWgsl.buildSampleWgsl", from: "physics/render/microfacetSampleWgsl.mjs", compileOnly: true,
          why: "the visible-normal sampler, v4410: Heitz's VNDF in the hemisphere-stretch form, built with its default plant",
          opts: { code: buildSampleWgsl(), compileOnly: true, outCount: 0 } },
        { id: "microfacetWgsl.buildWgsl", from: "physics/render/microfacetWgsl.mjs", compileOnly: true,
          why: "the GGX lobe kernel the arc's device rounds are built on, with its default plant",
          opts: { code: buildMicrofacetWgsl(), compileOnly: true, outCount: 0 } },
        { id: "microfacetAnisoWgsl.ANISO_WGSL", from: "physics/render/microfacetAnisoWgsl.mjs", compileOnly: true,
          why: "anisotropic GGX, v4412: two roughnesses and a tangent frame",
          opts: { code: ANISO_WGSL, compileOnly: true, outCount: 0 } },
        { id: "misWgsl.MIS_WGSL", from: "physics/render/misWgsl.mjs", compileOnly: true,
          why: "multiple importance sampling, v4413: two strategies actually combined, power and balance heuristics",
          opts: { code: MIS_WGSL, compileOnly: true, outCount: 0 } },
        { id: "furnaceWgsl.FURNACE_WGSL", from: "physics/render/furnaceWgsl.mjs", compileOnly: true,
          why: "the white furnace test on a device: the integral that must return one",
          opts: { code: FURNACE_WGSL, compileOnly: true, outCount: 0 } },
        { id: "fresnelWgsl.FRESNEL_WGSL", from: "physics/render/fresnelWgsl.mjs", compileOnly: true,
          why: "the exact Fresnel equations against Schlick, v4416: Brewster, TIR and the split directional albedo",
          opts: { code: FRESNEL_WGSL, compileOnly: true, outCount: 0 } },
        // *** v4472 -- TWO MORE, AND THE COMMENT ABOVE PREDICTED THEM IN WRITING. *** It says the census gate
        // "is exiled over the ship-time budget, which is why nine accumulated instead of the first being
        // caught on arrival." Two arrived after v4425 and accumulated for exactly that reason: crossBackend
        // caught both on its first honest run and nothing ran it, because budgetExile recorded the gate as
        // "REPAIRED HERE" at v4425 and a repaired entry was never looked at again.
        //
        // Compile-only on the same rule the nine took: each already RUNS on a device in its own gate --
        // pathTracerGpu-selfcheck and rtPipeline-selfcheck both hand these to runWgslCompute and read numbers
        // back -- so what the corpus adds is the SECOND BACKEND'S COMPILER, which is a different question from
        // whether the numbers are right.
        // v4526 MERGE -- main's v4472 compile-only entries for pathTracerGpu.traceWgsl and rtPipeline.pipelineWgsl are dropped:
        // this branch's v4464 entries below run both on the device against their CPU twins (576 of 576), which is the same
        // claim with a result, and two entries under one id made the census report the first one's `undefined/0`.
        // v4331 -- the hand-written compute twin the generated pass is graded against: the module's own lyapunov() in the
        // shell a transplant lands in. It is a FUNCTION of that shell, so the corpus builds one to compile it.
        { id: "lyapunovWgsl.lyapunovComputeWgsl", from: "render/lyapunovWgsl.mjs", compileOnly: true,
          why: "the hand-written half of the compute claim: one invocation per r, the module's own lyapunov(), a storage buffer out",
          opts: { code: LY.lyapunovComputeWgsl({ prefix: computeShell({ storage: [{ name: "out", element: "f32" }], uniforms: [{ name: "span", type: "vec4" }] }).prefix, warmup: 64, samples: 384 }), compileOnly: true, outCount: 0 } },
        // v4331 -- the first GENERATED COMPUTE pass in the corpus: three's node builder wrote it, tslSource transplanted it
        ...(EMITTED_COMPUTE && EMITTED_COMPUTE.transplanted ? [
            { id: "tslSource.lyapunovCompute (generated)", from: "tools/ship/tsl-emitted-compute.json", compileOnly: true, why: "a compute stage nobody wrote by hand: a storage buffer, a uniform struct and two baked Loops, inside a gfx/device.js compute module", opts: { code: EMITTED_COMPUTE.transplanted, compileOnly: true, outCount: 0 } },
        ] : []),
        // v4471 -- THE FIRST GENERATED PASS WHOSE TRIP COUNT IS NOT IN ITS TEXT: the logistic map stepped `bound` times, the bound
        // a vec4 uniform in one variant and a storage buffer's element in the other (render/physicsTsl.mjs makeLogisticStepperTsl,
        // written by tools/ship/tslLoopBound-selfcheck.mjs, which holds both to the f32 twin at five step counts from ONE module)
        ...(EMITTED_LOOP && EMITTED_LOOP.transplanted ? [
            { id: "tslSource.logisticStepperUniform (generated)", from: "tools/ship/tsl-emitted-loop.json", compileOnly: true, why: "a TSL Loop whose end is a UNIFORM, emitted by three and transplanted: for (i < i32(u.bound.x)) -- the bound the roadmap said a Loop could not take", opts: { code: EMITTED_LOOP.transplanted, compileOnly: true, outCount: 0 } },
            { id: "tslSource.logisticStepperStorage (generated)", from: "tools/ship/tsl-emitted-loop.json", compileOnly: true, why: "the same stepper with the bound read from a STORAGE buffer's element: for (i < i32(steps.value[0u]))", opts: { code: EMITTED_LOOP.transplantedStorage, compileOnly: true, outCount: 0 } },
        ] : []),
        // v4318 -- the mask on the device: two full-screen pipelines (vertex and fragment in one module), compiled here; they were
        // added after that round's corpus run and the crossBackend gate named them at v4320
        { id: "fleetMask.PICK_MASK_WGSL", from: "render/fleetMask.mjs", compileOnly: true, why: "the identity picture -> the strength field: the fleet decoded from the blue byte against a bitmask, on the device", opts: { code: FM.PICK_MASK_WGSL, compileOnly: true, outCount: 0 } },
        { id: "fleetMask.COMPOSITE_WGSL", from: "render/fleetMask.mjs", compileOnly: true, why: "two universes as one picture: mix(B, A, mask) through the identity picture's mask", opts: { code: FM.COMPOSITE_WGSL, compileOnly: true, outCount: 0 } },
        { id: "gpuTerrain.TERRAIN_WGSL", from: "render/gpuTerrain.mjs", compileOnly: true,
          why: "textureLoad and textureDimensions in the VERTEX stage -- the heightfield lift, which no other shader here does",
          opts: { code: TERRAIN_WGSL, compileOnly: true, outCount: 0 } },
        { id: "badTv.FIELD_FRAGMENT_WGSL", from: "render/badTvWgsl.mjs", compileOnly: true,
          why: "FRAGMENT_WGSL with a second texture binding, the strength field, derived by substitution -- proves the derivation still compiles",
          opts: { code: FIELD_FRAGMENT_WGSL, compileOnly: true, outCount: 0 } },
        // *** v4464 -- THE TWO PRODUCERS THE CENSUS HAD NAMED SINCE v4417 AND NOBODY ANSWERED. *** traceWgsl and
        // pipelineWgsl were graded against a CPU f64 tracer by their own gates on the BROWSER harness only, and the
        // census line naming them as unaccounted was a standing red every quick sweep listed. They fit the
        // one-buffer signature exactly (an out array and a uniform vec4 array), so they run here on both.
        { id: "pathTracerGpu.traceWgsl", from: "physics/render/pathTracerGpu.mjs",
          why: "the v4417 furnace: a cosine-weighted bounce loop with an LCG per pixel over 24x24 -- the deepest control flow in the corpus, and the first physics shader in it",
          opts: { code: G.traceWgsl({}), outCount: G.VIEW.w * G.VIEW.h,
                  uniforms: G.traceUniforms({ spp: 16, view: G.VIEW, eps: 1e-4 }), workgroups: Math.ceil(G.VIEW.w * G.VIEW.h / 64) } },
        { id: "rtPipeline.pipelineWgsl", from: "physics/render/rtPipeline.mjs",
          why: "the v4418 shader-binding-table pipeline: a two-record table with a lambertian AND a mirror hit shader, which the CPU oracle cannot express and only a second backend can check",
          opts: { code: R.pipelineWgsl({}), outCount: R.VIEW.w * R.VIEW.h,
                  uniforms: R.pipelineUniforms([R.sbtRecord({ centre: [-1.2, 0, 0], radius: 0.6, albedo: 0.5 }),
                                                R.sbtRecord({ centre: [1.2, 0, 0], radius: 0.6, albedo: 0.25, hit: "mirror" })],
                                               { spp: 16, view: R.VIEW, eps: 1e-4 }),
                  workgroups: Math.ceil(R.VIEW.w * R.VIEW.h / 64) } },
        // *** RTX ROUND 3 -- FOUR MORE, FOUND BY THE SAME CENSUS THE v4464 NOTE ABOVE DESCRIBES. *** bvhProbeWgsl
        // and bvhShadeProbeWgsl shipped in the two rounds before this one (the BVH and shading rounds) with their
        // own gate (physics/render/rtPipeline-selfcheck.mjs, index-based bindings via runWgslCompute -- see that
        // file's own header on why that is a DIFFERENT claim from this corpus's) and no corpus entry; render/
        // rtViewer.mjs's accumulateWgsl and presentWgsl are this round's own two kernels. All four fit signatures
        // this corpus already knows how to drive -- confirmed against the last committed state before this round
        // (git stash -u, not assumed): bvhProbeWgsl/bvhShadeProbeWgsl were ALREADY unaccounted on the pushed
        // branch; this round's own two additions would only have made the same gap wider.
        { id: "rtPipeline.bvhProbeWgsl", from: "physics/render/rtPipeline.mjs",
          why: "the BVH traversal alone, over a fixed 8-ray sweep of a unit cube -- t and the hit triangle, no shading; graded against mesh/meshBVH.mjs's own raycastFirst() by rtPipeline-selfcheck.mjs's index-based harness, here for the second backend's compiler AND numbers on the same rays",
          opts: (() => {
              const positions = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
              const indices = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 5, 4], [0, 1, 5], [3, 6, 2], [3, 7, 6], [0, 7, 3], [0, 4, 7], [1, 6, 5], [1, 2, 6]];
              const bvh = R.bvhBuffersFromMesh(positions, indices);
              const rays = new Float32Array([0, 0, -5, 0, 0, 1, 0, 0, 5, 0, 0, -1, 5, 0, 0, -1, 0, 0, 0, 5, 0, 0, -1, 0,
                                             -5, -5, -5, 1, 1, 1, 10, 10, 10, 1, 1, 1, 2, 2, -5, 0, 0, 1, 0.9, 0.9, -5, 0, 0, 1]);
              const rayCount = rays.length / 6;
              return { code: R.bvhProbeWgsl(rayCount), outCount: rayCount * 2, workgroups: Math.ceil(rayCount / 64),
                       inputs: [...R.bvhInputs(bvh), { binding: 6, data: rays }] };
          })() },
        // 2026-12-24 -- coloured metals (brain/METAL_FRESNEL_WIP.md part 3): the three forms of a metal's reflectance and the share of the compensation it keeps.
        { id: "rtPipeline.metalProbeWgsl", from: "physics/render/rtPipeline.mjs",
          why: "a metal's reflectance alone, exact, by its tint and flat, at two angles each -- graded against conductorFresnel.mjs over 12 channels and 65 angles by metalDevice-selfcheck.mjs; here for the second backend on the same cases",
          opts: (() => {
              const cases = new Float32Array([0.25, 0.143, 3.983, 1, 0.25, 0.143, 3.983, 0.2, 0.5, 0.9, 0.95, 0.7, 0.5, 0.9, 0.95, 0.1, 0.75, 0.6, 0, 1, 0.75, 0.6, 0, 0.3]);
              return { code: R.metalProbeWgsl(6), outCount: 12, workgroups: 1, inputs: [{ binding: 6, data: cases }] };
          })() },
        // v4918 -- the instance probe: what a ray hits among placed meshes and how many instances it entered, by the
        // list here (the tree is the same kernel with one option; rtPipeline-selfcheck section 17 holds the two together).
        { id: "rtPipeline.instanceProbeWgsl", from: "physics/render/rtPipeline.mjs",
          why: "one ray per invocation against three instances of a unit cube -- distance, instance, triangle and instances entered; graded against a brute search over CPU-placed meshes by rtPipeline-selfcheck.mjs section 17, here for the corpus's own shader-compiles-and-runs claim",
          opts: (() => {
              const positions = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
              const indices = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 5, 4], [0, 1, 5], [3, 6, 2], [3, 7, 6], [0, 7, 3], [0, 4, 7], [1, 6, 5], [1, 2, 6]];
              const bvh = R.bvhBuffersFromMesh(positions, indices);
              const at = (x) => [1, 0, 0, x, 0, 1, 0, 0, 0, 0, 1, 0];
              const inst = R.instanceBuffer([{ transform: at(-3), albedo: 0.5 }, { transform: at(0), albedo: 0.5 }, { transform: at(3), albedo: 0.5 }], { meshes: bvh });
              const rays = new Float32Array([-3, 0, -5, 0, 0, 1, 0, 0, -5, 0, 0, 1, 3, 0, -5, 0, 0, 1, -8, 0, 0, 1, 0, 0, 0, 9, 0, 0, 1, 0, 1.5, 0, -5, 0, 0, 1, 0, 5, 0, 0, -1, 0, 8, 0.5, 0.5, -1, 0, 0]);
              const rayCount = rays.length / 6, U = new Float32Array(96);
              U[R.MESH_META_SLOT * 4] = 1; U[R.MESH_META_SLOT * 4 + 3] = 3;
              return { code: R.instanceProbeWgsl(rayCount), outCount: rayCount * 4, workgroups: Math.ceil(rayCount / 64), uniforms: U,
                       inputs: [...R.bvhInputs(bvh), { binding: R.BVH_BINDINGS.instances, data: inst }, { binding: 6, data: rays }] };
          })() },
        { id: "rtPipeline.bvhShadeProbeWgsl", from: "physics/render/rtPipeline.mjs",
          why: "the interpolated vertex colour at each ray's hit point, over the same cube with a hand-designed per-vertex gradient -- graded against meshBVH.mjs's independent baryAt() by rtPipeline-selfcheck.mjs; here for the second backend",
          opts: (() => {
              const positions = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
              const indices = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 5, 4], [0, 1, 5], [3, 6, 2], [3, 7, 6], [0, 7, 3], [0, 4, 7], [1, 6, 5], [1, 2, 6]];
              const colors = positions.map((_, i) => [i / 7, 1 - i / 7, 0.5]);
              const bvh = R.bvhBuffersFromMesh(positions, indices, { colors });
              const rays = new Float32Array([0, 0, -5, 0, 0, 1, 0, 0, 5, 0, 0, -1, 5, 0, 0, -1, 0, 0, 0, 5, 0, 0, -1, 0,
                                             -3, -3, -3, 1, 1, 1, 3, -3, -3, -1, 1, 1, 3, 3, -3, -1, -1, 1, -3, 3, -3, 1, -1, 1]);
              const rayCount = rays.length / 6;
              return { code: R.bvhShadeProbeWgsl(rayCount), outCount: rayCount * 3, workgroups: Math.ceil(rayCount / 64),
                       inputs: [...R.bvhInputs(bvh), { binding: 6, data: rays }] };
          })() },
        // *** RTX ROUND 4 -- THE THIRD PROBE, AND THE FIX THE FIRST TWO WERE MISSING. *** bvhProbeWgsl and
        // bvhShadeProbeWgsl above used to take no ray count at all: @workgroup_size(64) always launches 64
        // invocations, and every existing caller (here included -- 8 rays, both entries above) supplied fewer,
        // so the excess threads read past `rays` and WROTE past `outBuf`. WebGPU clamps an out-of-range STORE
        // into the buffer rather than fault, which piled every excess write onto the LAST real ray's own slot --
        // physics/render/rtPipeline-selfcheck.mjs's 32-ray sweep had this invisibly wrong for two rounds, masked
        // because the corrupted answer happened to land on a triangle sharing two vertices with the true one,
        // which its own "genuine shared-edge tie" tolerance (written for an honest case) absorbed without
        // complaint. Fixed at the source: all three probes now take a required `rayCount`, baked as a WGSL
        // const, guarding `if (gid.x >= RAY_COUNT) { return; }` before touching either buffer -- see
        // bvhProbeWgsl's own header in physics/render/rtPipeline.mjs for the measurement that found it.
        { id: "rtPipeline.bvhMaterialProbeWgsl", from: "physics/render/rtPipeline.mjs",
          why: "the multi-material SBT offset, alone: bvhMatIdx[bvhHitTri] into bvhSbt, one ray straight at each of the cube's 12 triangle centroids (not the 8-ray sweep the other two probes share, which lands on shared edges/vertices and resolves to only 4 distinct triangles -- a centroid ray is inside its OWN triangle by construction, so all 12 are distinctly exercised) -- graded against the caller's own materialIndex/records arrays by rtPipeline-selfcheck.mjs; here for the second backend",
          opts: (() => {
              const positions = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
              const indices = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 5, 4], [0, 1, 5], [3, 6, 2], [3, 7, 6], [0, 7, 3], [0, 4, 7], [1, 6, 5], [1, 2, 6]];
              const materialIndex = indices.map((_, i) => i % 2);
              const bvh = R.bvhBuffersFromMesh(positions, indices, { materialIndex });
              const sbtBuf = R.meshSbtBuffer([{ hit: "lambertian", albedo: 0.9 }, { hit: "lambertian", albedo: 0.1 }], { rgb: true });
              const rays = [];
              for (const [a, b, c] of indices) {
                  const cx = (positions[a][0] + positions[b][0] + positions[c][0]) / 3;
                  const cy = (positions[a][1] + positions[b][1] + positions[c][1]) / 3;
                  const cz = (positions[a][2] + positions[b][2] + positions[c][2]) / 3;
                  const ox = cx * 5, oy = cy * 5, oz = cz * 5, dx = -ox, dy = -oy, dz = -oz, l = Math.hypot(dx, dy, dz);
                  rays.push(ox, oy, oz, dx / l, dy / l, dz / l);
              }
              const rayF32 = new Float32Array(rays);
              const rayCount = rayF32.length / 6;
              return { code: R.bvhMaterialProbeWgsl(rayCount), outCount: rayCount * 3, workgroups: Math.ceil(rayCount / 64),
                       inputs: [...R.bvhInputs(bvh), { binding: 6, data: rayF32 }, { binding: R.BVH_BINDINGS.meshSbt, data: sbtBuf }] };
          })() },
        // RTX round 7 -- envProbeWgsl's own texture input, the same reason CAPTURED_PREFILTER_WGSL above is
        // compile-only rather than dispatched: this corpus's browser-side runner has no `texture` binding (see
        // this file's own v4580 import comment), only tools/ship/headlessGpu.mjs's runWgslComputeNative does --
        // and that is exactly where physics/render/rtPipeline-selfcheck.mjs's own section 12 already dispatches
        // it, numerically, against sampleCapturedCubemap. compileOnly here only proves the SECOND backend's
        // compiler accepts the WGSL, which is still real coverage: a syntax or binding-layout mistake this
        // corpus's tint/naga pair disagrees on would still be caught.
        { id: "rtPipeline.envProbeWgsl", from: "physics/render/rtPipeline.mjs", compileOnly: true,
          why: "dirToFaceW plus the manual-bilinear texture fetch, standalone -- graded numerically (native only) by rtPipeline-selfcheck.mjs's own section 12 against specularProbeCapture.sampleCapturedCubemap; here for the second backend's compiler",
          opts: { code: R.envProbeWgsl(8, 16), compileOnly: true, outCount: 0 } },
        // accumulateWgsl works IN PLACE on binding 0 (outInit is the running mean's PRIOR value) -- the same
        // convention xpbdWgsl.solveWgsl already established in this corpus.
        { id: "rtViewer.accumulateWgsl", from: "render/rtViewer.mjs",
          why: "the present path's running-mean update, accumBuf += (frameBuf-accumBuf)/n -- pure elementwise arithmetic, no control flow to disagree about, but the first corpus entry outside physics/xpbd to exercise outInit",
          opts: { code: RTV.accumulateWgsl(4), outCount: 4, workgroups: 1, outInit: new Float32Array([10, 0, -5, 100]),
                  uniforms: new Float32Array([4, 0, 0, 0]), inputs: [{ binding: 2, data: new Float32Array([2, 2, 2, 2]) }] } },
        { id: "rtViewer.presentWgsl", from: "render/rtViewer.mjs", compileOnly: true,
          why: "the present path's fullscreen-triangle vs+fs pair, reading accumBuf directly as a storage buffer rather than a texture -- a render pair, like badTv.FRAGMENT_WGSL and litSphere.LIT_WGSL, which this compute-only corpus compiles but does not dispatch; tools/ship/rtViewer-selfcheck.mjs draws and reads it back on the real device",
          opts: { code: RTV.presentWgsl(4, 2), compileOnly: true, outCount: 0 } },
        // *** v4464 -- text/ JOINS THE CENSUS. *** The Slug twin (v4457) lived outside the corpus roots, so its
        // three runnable modules were nobody's cross-backend claim. The render module compiles on both; the two
        // probes RUN on both, and the coverage probe is the corpus's first entry with read-only storage inputs.
        { id: "slugShaderWgsl.slugShaderWgsl", from: "text/slugShaderWgsl.js", compileOnly: true,
          why: "the Slug fragment over textureLoad of an rgba16float and an rg16uint texture with fwidth -- the first text shader on the device; drawn and diffed on both backends by tools/ship/slugDevice-selfcheck.mjs",
          opts: { code: slugShaderWgsl(12).wgsl, compileOnly: true, outCount: 0 } },
        { id: "slugShaderWgsl.slugProbeWgsl", from: "text/slugShaderWgsl.js",
          why: "the SAME core as the fragment, over five read-only storage buffers: root code, two solvers and band walks per sample, on a width-16 atlas whose curve list wraps to two rows and band list to three",
          opts: slugProbeCase(4, 28) },
        // *** v4465 -- THE FIRST physics/ KERNELS ON gfx/device.js, AND THE FIRST CORPUS ENTRY THAT WORKS IN PLACE. *** The
        // solve relaxes the prediction it is handed (outInit on binding 0); both harnesses grew the option for it.
        { id: "xpbdWgsl.predictWgsl", from: "physics/xpbd/xpbdWgsl.mjs",
          why: "the cloth's predict pass: gravity into velocity, position into prediction, pinned particles copied -- one vec4 record per thread",
          opts: xpbdCases().predict },
        { id: "xpbdWgsl.solveWgsl", from: "physics/xpbd/xpbdWgsl.mjs",
          why: "one graph-colored XPBD solve pass: Eq (18) with the accumulated multiplier and Eq (17) on both particles, IN PLACE on the prediction",
          opts: xpbdCases().solve },
        { id: "xpbdWgsl.finalizeWgsl", from: "physics/xpbd/xpbdWgsl.mjs",
          why: "the finalize pass: velocity from prediction minus the saved position, position committed",
          opts: xpbdCases().finalize },
        // v4466 -- the HMC leapfrog over the seeded 4096-chain batch (24 steps each), and the MPM module's four entry points
        { id: "hmcGpu.WGSL_HMC_PROBE", from: "tools/roundhouse/hmcGpu.mjs",
          why: "the fleet's HMC bench kernel in the harness layout: 4096 chains x 24 kick-drift-kick steps of specified operations only, the deepest loop over the most chains in the corpus",
          opts: (() => { const { qin, pin, n } = hmcBatch(4096, 77); return { code: WGSL_HMC_PROBE, outCount: 4 * n, uniforms: hmcProbeUniforms(n), workgroups: Math.ceil(n / 64), inputs: [{ binding: 2, data: qin }, { binding: 3, data: pin }] }; })() },
        { id: "gpuKernel.MPM_WGSL", from: "physics/mpm/gpuKernel.mjs", compileOnly: true,
          why: "the 2D MPM loop: four entry points over five shared buffers, two of them atomic -- outside the one-buffer signature, driven by tools/ship/mpmDevice-selfcheck.mjs through the device; compiled on both here",
          opts: { code: MPM_WGSL, entryPoint: "p2g", compileOnly: true, outCount: 0 } },
        // v4469 -- one step of the logistic map, the kernel render/stepLoop.mjs ping-pongs: src at 2, r at 3, dst out
        { id: "logisticWgsl.logisticStepWgsl", from: "physics/chaos/logisticWgsl.mjs",
          why: "x <- r x (1 - x) per element -- two multiplies and a subtract, and chaotic, so a one-ulp disagreement between backends is an unrelated orbit in the step loop that runs it 200 times",
          opts: (() => { const F = LG.fixture(); return { code: LG.logisticStepWgsl(), outCount: F.count, uniforms: LG.packKnobs({ count: F.count }), workgroups: Math.ceil(F.count / 64), inputs: [{ binding: 2, data: F.x }, { binding: 3, data: F.r }] }; })() },
        // v4470 -- the GPU Brain's MLP layer in the harness layout (a 2-D dispatch, the first in the corpus), and the
        // flow-field solver's module compiled: four entry points, seven bindings, two atomic, an explicit layout
        { id: "mlp.mlpLayerWgsl", from: "brain/mlp.js",
          why: "the brain's batched MLP layer: a row-per-thread matmul with fused bias and relu, the kernel brain/brain.js and blobBrain.js run every tick -- graded here for the first time without regexing its source",
          opts: (() => { const P = MLP.PROBES[0], a = P.args; return { code: P.code(a), entryPoint: P.entryPoint, outCount: P.outCount(a), uniforms: P.pack(a), workgroups: P.workgroups(a), inputs: P.inputs(a) }; })() },
        // the denoiser arc, round 1 -- a 2-D convolution, direct and tiled, held to brain/conv2d.mjs's twin by
        // brain/conv2d-selfcheck.mjs; here, both backends must give the same bytes
        { id: "conv2d.conv2dWgsl", from: "brain/conv2d.mjs",
          why: "the denoiser's convolution read straight from storage: a 3x3 window over 13 channels in two blocks, the canonical summation order every copy of the layer shares, with borders on every side of a 12x10 image",
          opts: (() => { const P = CONV.PROBES[0], a = P.args; return { code: P.code(a), entryPoint: P.entryPoint, outCount: P.outCount(a), uniforms: P.pack(a), workgroups: P.workgroups(a), inputs: P.inputs(a) }; })() },
        { id: "conv2d.conv2dTiledWgsl", from: "brain/conv2d.mjs",
          why: "the same convolution out of workgroup memory -- a halo'd tile loaded per channel block between two barriers -- the first kernel in the corpus whose correctness depends on workgroupBarrier ordering",
          opts: (() => { const P = CONV.PROBES[1], a = P.args; return { code: P.code(a), entryPoint: P.entryPoint, outCount: P.outCount(a), uniforms: P.pack(a), workgroups: P.workgroups(a), inputs: P.inputs(a) }; })() },
        // the denoiser arc, round 13 -- the fast kernel: generated per layer, its weights in the uniform block
        { id: "conv2d.conv2dFastWgsl", from: "brain/conv2d.mjs",
          why: "the same convolution generated for its layer -- weights and bias as vec4s in one uniform block, eight named vec4 accumulators, the tap and channel outer -- in the order every copy of the layer shares, so both backends must give the same bytes",
          opts: (() => { const P = CONV.PROBES[2], a = P.args; return { code: P.code(a), entryPoint: P.entryPoint, outCount: P.outCount(a), uniforms: P.pack(a), workgroups: P.workgroups(a), inputs: P.inputs(a) }; })() },
        // the denoiser arc, round 12 -- the kernel-predicting network's kernel, held to its twin (kernelApplyCpu) within
        // APPLY_TOL by render/denoiseDevice-selfcheck.mjs; here, both backends must give the same bytes
        { id: "denoiseDevice.kernelApplyWgsl", from: "render/denoiseDevice.mjs",
          why: "the denoiser's per-pixel softmax over 81 taps -- exp, a division, a max -- masked by an emitter channel and the image's borders, then a weighted sum re-modulated by the albedo: the corpus's first kernel whose arithmetic is mostly transcendental",
          opts: (() => {
              const H = 7, W = 6, C = 10, T = 81;
              let s = 12345; const u = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
              const x = new Float32Array(H * W * C), L = new Float32Array(H * W * T);
              for (let p = 0; p < H * W; p++) { for (let c = 0; c < 9; c++) x[p * C + c] = Math.fround(c < 6 ? u() * 2 : u() * 2 - 1); x[p * C + 9] = p % W < 2 ? 1 : 0; }
              for (let i = 0; i < L.length; i++) L[i] = Math.fround(u() * 16 - 8);
              return { code: kernelApplyWgsl(), entryPoint: "k_apply", outCount: H * W * 3, uniforms: packApplyUniforms({ H, W, C }), workgroups: [1, 1],
                       inputs: [{ binding: 2, data: L }, { binding: 3, data: x }] };
          })() },
        // the denoiser arc, round 14 -- the same kernel apply with its logits planar and its window from workgroup memory,
        // and the head kernel that writes those logits; each held to its twin by render/denoiseDevice-selfcheck.mjs and
        // brain/conv2d-selfcheck.mjs, and here to both backends' bytes
        { id: "denoiseDevice.kernelApplyFastWgsl", from: "render/denoiseDevice.mjs",
          why: "k_apply with its 81 logits read planar and a 16 x 16 halo of colour and mask loaded into workgroup memory behind a barrier, the exponential computed twice rather than stored: the same sums as k_apply, from different places",
          opts: (() => {
              const H = 7, W = 6, C = 10, T = 81, n = H * W;
              let s = 12345; const u = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
              const x = new Float32Array(n * C), L = new Float32Array(n * T), P = new Float32Array(n * T);
              for (let p = 0; p < n; p++) { for (let c = 0; c < 9; c++) x[p * C + c] = Math.fround(c < 6 ? u() * 2 : u() * 2 - 1); x[p * C + 9] = p % W < 2 ? 1 : 0; }
              for (let i = 0; i < L.length; i++) L[i] = Math.fround(u() * 16 - 8);
              for (let p = 0; p < n; p++) for (let t = 0; t < T; t++) P[t * n + p] = L[p * T + t];
              return { code: kernelApplyFastWgsl(), entryPoint: "k_apply_fast", outCount: n * 3, uniforms: packApplyUniforms({ H, W, C }), workgroups: [1, 1],
                       inputs: [{ binding: 2, data: P }, { binding: 3, data: x }] };
          })() },
        { id: "conv2d.conv2dHeadWgsl", from: "brain/conv2d.mjs",
          why: "a 1 x 1 convolution with no tile and no barrier, a thread per pixel and vec4 of outputs, weights in a uniform block, written planar: the head that round 13's fast kernel ran 1,900 times slower natively than in Chrome",
          opts: (() => { const P = CONV.PROBES[3], a = P.args; return { code: P.code(a), entryPoint: P.entryPoint, outCount: P.outCount(a), uniforms: P.pack(a), workgroups: P.workgroups(a), inputs: P.inputs(a) }; })() },
        // the denoiser arc, round 16 (section 54): the pixel-tiled kernel, held to the twin by brain/conv2d-selfcheck.mjs.
        // COMPILE-ONLY SINCE SECTION 57: a pipeline is never built from it here, because node-webgpu's FXC did not finish one
        // in 3 minutes on either of Keith's GPUs, and a native run of this corpus on a D3D12 adapter would wait for it
        { id: "conv2d.conv2dTileWgsl", from: "brain/conv2d.mjs", compileOnly: true,
          why: "the fast kernel's convolution with two pixels a thread: each uniform weight read feeds both, a per-pixel bound test beside an all-inside branch -- compile-only, as FXC never built its pipeline (section 57); its arithmetic is held by brain/conv2d-selfcheck.mjs off D3D12",
          opts: (() => { const P = CONV.PROBES[4], a = P.args; return { code: P.code(a), entryPoint: P.entryPoint, compileOnly: true, outCount: 0 }; })() },
        // the denoiser arc, round 17 (section 59): the fast kernel written two other ways, held to the twin by
        // brain/conv2d-selfcheck.mjs. COMPILE-ONLY, as the tile kernel is: a native run of this corpus on a D3D12 adapter would
        // build it through FXC before tools/denoiseBuildProbe.mjs has shown that FXC can
        { id: "conv2d.conv2dFastAltWgsl", from: "brain/conv2d.mjs", compileOnly: true,
          why: "the fast kernel with its tile read four channels at a time and a block's taps and channels written out, its weights block by block at constant offsets -- compile-only until the build probe shows FXC builds it (section 59)",
          opts: { code: CONV.conv2dFastAltWgsl({ Cin: 32, Cout: 32, k: 3, act: "relu" }, { reads: "vec4", unroll: true }), entryPoint: "k_conv_fast_alt", compileOnly: true, outCount: 0 } },
        // the denoiser arc, round 27 (section 83): the Winograd F(2 x 2, 3 x 3) kernel, held to ITS twin (conv2dCpuWino) by
        // brain/conv2d-selfcheck.mjs. COMPILE-ONLY, as round 17's kernels were before the build probe: nobody has built it under FXC,
        // and a native run of this corpus on a D3D12 adapter would build it there first
        { id: "conv2d.conv2dWinoWgsl", from: "brain/conv2d.mjs", compileOnly: true,
          why: "the convolution in Winograd's transformed domain: a 4 x 4 input tile turned into 16 values by adds and subtracts, 16 vec4 accumulators summed over the input channels, then 2 x 2 outputs back by adds and subtracts -- a twin of its own, not the canonical order; compile-only until a native FXC build is seen (section 83)",
          opts: { code: CONV.conv2dWinoWgsl({ Cin: 32, Cout: 32, k: 3, act: "relu" }, { g4: 1 }), entryPoint: "k_conv_wino", compileOnly: true, outCount: 0 } },
        // the denoiser arc, round 15 (section 46): the head and the kernel apply as one pass -- two uniform blocks, the
        // apply's and the head's, which the one-uniform harness signature cannot bind, so compile-only here; its image is
        // held to the twin's by render/denoiseDevice-selfcheck.mjs and render/denoiseCompile-selfcheck.mjs, natively and in
        // Chromium, and its head's order by render/denoiseCompile.mjs's order probe
        { id: "denoiseDevice.kernelHeadApplyWgsl", from: "render/denoiseDevice.mjs", compileOnly: true,
          why: "the 81-logit head and the kernel apply in one pass: 21 named vec4 accumulators, 81 taps unrolled so each logit is a named lane, a halo in workgroup memory behind one barrier -- the logits never stored",
          opts: { code: kernelHeadApplyWgsl({ Cin: 32, Cout: 81, k: 1 }), entryPoint: "k_head_apply", compileOnly: true, outCount: 0 } },
        { id: "flowfield.FLOWFIELD_WGSL", from: "brain/flowfield.js", compileOnly: true,
          why: "the flow-field solver: cost, relax (ping-pong), tally (atomics) and flow in one module with an explicit seven-binding layout -- outside the one-buffer signature; brain/tools/flowfield-selfcheck.mjs holds the solver to its CPU twin",
          opts: { code: FLOWFIELD_WGSL, entryPoint: "k_relax", compileOnly: true, outCount: 0 } },
        // v4472 -- the roundhouse's three kernels and the brain's eight transport passes, found the moment the census
        // walked tools/roundhouse and read .wgsl FILES. Every one binds several storage buffers (a lattice and a
        // threshold table; two trig tables and an output; candidates, a wheel, tuplets and flags), outside the
        // one-buffer harness signature, so they are compile-only here; each is graded for its ARITHMETIC where it
        // already was (tools/roundhouse/{hmcGpu,isingGpu,magmap,magmapVariants}-selfcheck.mjs against the CPU twins;
        // brain/transport/primeTransport-selfcheck.mjs and tools/ship/scanLimits-selfcheck.mjs for the passes). What
        // the corpus adds is the one fact those gates cannot: that BOTH real backends accept the text.
        { id: "hmcGpu.WGSL_HMC", from: "tools/roundhouse/hmcGpu.mjs", compileOnly: true,
          why: "the leapfrog kernel in the BENCH layout (uniform at 0, q/p/out storage after); the same step text as WGSL_HMC_PROBE, which the corpus runs, rendered in the layout the roundhouse bench binds",
          opts: { code: WGSL_HMC, entryPoint: "main", compileOnly: true, outCount: 0 } },
        { id: "isingGpu.WGSL_ISING", from: "tools/roundhouse/isingGpu.mjs", compileOnly: true,
          why: "Philox4x32-10 and an integer-threshold Metropolis sweep over a lattice with a five-entry threshold table -- the lab's zero-tolerance kernel, u32 end to end",
          opts: { code: WGSL_ISING, entryPoint: "main", compileOnly: true, outCount: 0 } },
        { id: "magmapGpu.WGSL", from: "tools/roundhouse/magmapGpu.mjs", compileOnly: true,
          why: "the magnification-map quadrature at @workgroup_size(64) reading two trig tables -- the base text every bench variant is rewritten from",
          opts: { code: MAGMAP_WGSL, entryPoint: "k_magmap", compileOnly: true, outCount: 0 } },
        { id: "magmapGpu.SHIPPED_WGSL", from: "tools/roundhouse/magmapGpu.mjs", compileOnly: true,
          why: "the variant the lab actually runs: wg128 with the trig tables staged in workgroup memory behind a barrier that every thread reaches -- the barrier trap magmapVariants.mjs documents, checked by a compiler on both backends",
          opts: { code: MAGMAP_SHIPPED_WGSL, entryPoint: "k_magmap", compileOnly: true, outCount: 0 } },
        ...TRANSPORT_FILES.map((f) => ({
          id: "brain/transport/shaders/" + f, from: "brain/transport/shaders/" + f, compileOnly: true,
          // v4581 -- THIS `why` WAS FALSE FOR ONE OF THE EIGHT AND TRUE FOR THE REST. brain/transport/pipeline.js
          // loads filter.wgsl, scan.wgsl and scatter.wgsl by name; it never mentions filter-packed.wgsl, and
          // tools/ship/orphanScan.mjs's new shader population is what made that visible -- this corpus's own
          // readFileSync is the ONLY thing in the tree that opens that file, so the corpus is its consumer
          // rather than a second witness to the pipeline's.
          why: "one pass of the brain's prime-transport pipeline; brain/transport/pipeline.js reads filter, scan and scatter with readText and binds them by their own layouts, but NOT filter-packed -- for that one this corpus is the only reader in the tree. A .wgsl file, which the census could not see until v4472",
          opts: { code: fs.readFileSync(path.join(ENG, "brain/transport/shaders", f), "utf8"), entryPoint: "main", compileOnly: true, outCount: 0 } })),
        { id: "slugShaderWgsl.slugDilateProbeWgsl", from: "text/slugShaderWgsl.js",
          why: "SlugDilate under a matrix with a live perspective row: the half-pixel push whose per-axis error the v4457 note wrote down",
          opts: slugDilateCase() },
        // *** v4580 -- THE SPECULAR-IBL ARC'S OWN NINE-KERNEL MOMENT: BRDF_LUT_WGSL AND PREFILTER_ENV_WGSL RAN
        // ON A DEVICE SINCE v4576 AND WERE NEVER ENROLLED. *** Both fit the one-buffer signature exactly and
        // already have real fixtures in splitSumWgsl-selfcheck.mjs; reused here rather than re-derived, so a
        // case set drifting would show up as ONE gate disagreeing with itself, not two silently diverging.
        { id: "splitSumWgsl.BRDF_LUT_WGSL", from: "physics/render/splitSumWgsl.mjs",
          why: "the split-sum BRDF table, one thread per (mu, alpha) cell -- Hammersley, a GGX half-vector sample and height-correlated G2, over 256 cells; graded against splitSum.mjs's f64 table by splitSumWgsl-selfcheck.mjs on the native backend, here for the second backend's compiler AND numbers",
          opts: { code: BRDF_LUT_WGSL, outCount: 16 * 16 * 2, uniforms: Array.from(packLutParams(16, 16, 512)), workgroups: [2, 2, 1] },
          // v4814: the f64 answer this entry's own gate grades against, and that gate's floor -- read, not retyped.
          // deviceCompute-selfcheck uses it ONLY on a hardware adapter, where two Dawn builds may round differently.
          f64: { gate: "physics/render/splitSumWgsl-selfcheck.mjs", tol: SPLITSUM_FLOOR,
                 expected: () => { const c = brdfLut({ K: 16, R: 16, samples: 512 }); const o = [];
                                   for (let k = 0; k < 256; k++) o.push(c.A[k], c.B[k]); return o; } } },
        { id: "splitSumWgsl.PREFILTER_ENV_WGSL", from: "physics/render/splitSumWgsl.mjs",
          why: "the prefiltered environment over three analytic test patterns (uniform/gradient/spot) x four roughness levels x three directions -- the tangent frame and the NoL-weighted GGX convolution, graded against splitSum.prefilterEnv() by splitSumWgsl-selfcheck.mjs on the native backend",
          opts: (() => {
              const dirs = [[0, 0, 1], [1, 0, 0], [0.6, 0.6, 0.53]], alphas = [0.05, 0.3, 0.7, 1.0], samples = 512;
              const cases = []; for (const a of alphas) for (const R of dirs) cases.push({ R, alpha: a, envKind: ENV_KIND.uniform, samples });
              return { code: PREFILTER_ENV_WGSL, outCount: cases.length, uniforms: [cases.length, 0, 0, 0],
                       inputs: [{ binding: 2, data: packPrefilterCases(cases) }], workgroups: [Math.ceil(cases.length / 64), 1, 1] };
          })() },
        { id: "specularProbeCapture.CAPTURED_PREFILTER_WGSL", from: "physics/render/specularProbeCapture.mjs", compileOnly: true,
          why: "the SAME prefilter core reading a real bound texture instead of an analytic pattern -- the texture binding is native-only until this corpus's browser runner grows one too (headlessGpu.mjs's v4580 note), so what the corpus adds here is the second backend's COMPILER; the numbers are graded, texture and all, by specularProbeCapture-selfcheck.mjs on the native backend",
          opts: { code: CAPTURED_PREFILTER_WGSL, compileOnly: true, outCount: 0 } },
        // *** v4584 -- CAUGHT ON ARRIVAL, NOT ACCUMULATED. *** F82_TINT_WGSL was the ONE unaccounted symbol this
        // census found when checked before this entry was written (physics/render/fresnelF82Wgsl.mjs's own
        // selfcheck already dispatches it with real numbers, on the native backend) -- registered the same round
        // it shipped, which is what v4472's own note above says the nine-kernel and two-kernel gaps were not.
        { id: "fresnelF82Wgsl.F82_TINT_WGSL", from: "physics/render/fresnelF82Wgsl.mjs",
          why: "the F82-tint correction to Schlick's Fresnel, one thread per sampled angle -- graded against fresnelF82.mjs's f64 reference by fresnelF82Wgsl-selfcheck.mjs on the native backend, here for the second backend's compiler AND numbers",
          opts: { code: F82_TINT_WGSL, outCount: 33, uniforms: Array.from(packF82Params(0.5, 0.9, 33)), workgroups: [1, 1, 1] },
          // v4814: see the BRDF table's entry -- the f64 curve fresnelF82Wgsl-selfcheck grades against, and its floor
          f64: { gate: "physics/render/fresnelF82Wgsl-selfcheck.mjs", tol: F82_FLOOR,
                 expected: () => Array.from({ length: 33 }, (_, i) => f82Tint(i / 32, 0.5, 0.9)) } },
        // *** v4295 -- THE TEXTURE ENTRIES, WHICH THE CORPUS HAD NONE OF. *** Seven shaders and 41,656 floats
        // of agreement, all of it through storage BUFFERS, while the only shader that writes a storage TEXTURE
        // was excluded for want of a native path. That was the worst place to have no evidence: v4287 measured
        // rgba8unorm clamping a 1.7480 peak to 1.0000 and destroying all 181 samples above 1, and the result
        // looked like a bloom that had never happened. Format and padding faults produce a plausible picture.
        { id: "bloomFused.fusedWgslToTexture", from: "render/bloomFused.mjs", texture: true,
          why: "writes a storage texture in rgba16float -- a whole binding class the buffer entries never touch",
          opts: { code: B.fusedWgslToTexture(), n, uniforms: [T, 0, 0, 0], workgroups: (n / B.TILE) * (n / B.TILE) } },
        { id: "bloomFused.fusedWgslToTexture+padded", from: "render/bloomFused.mjs", texture: true,
          why: "N=40, where a row is 320 bytes and pads to 512. v4287 found this branch UNREACHABLE at N=64, " +
               "because 512 is already 256-aligned -- so the reader's padding arithmetic is only exercised here",
          opts: { code: B.fusedWgslToTexture({ n: 40 }), n: 40, uniforms: [T, 0, 0, 0], workgroups: (40 / B.TILE) * (40 / B.TILE) } },
        { id: "bloomFused.fusedWgslToTexture+clipping", from: "render/bloomFused.mjs", texture: true,
          why: "rgba8unorm, the format that CLIPS. Both backends must clip identically or the two disagree " +
               "about what an out-of-range value becomes, which is a correctness decision and not a rounding one",
          opts: { code: B.fusedWgslToTexture({ format: B.STORAGE_FORMATS.clipping }), n,
                  format: B.STORAGE_FORMATS.clipping, uniforms: [T, 0, 0, 0], workgroups: (n / B.TILE) * (n / B.TILE) } },
        // *** v4572 -- THE TEMPORAL ARC'S THIRTEEN, WHICH v4571 MADE VISIBLE AND THIS ROUND ANSWERS. ***
        // They live in their own module because each needs a fixture rather than a uniform vector, and
        // because their bindings are read out of the kernels instead of restated -- see temporalCorpus.mjs
        // on why thirteen hand-copied binding tables was not an option once v4572 measured what a wrong
        // one costs. Eleven are dispatched; LUMA_WGSL and YCOCG_WGSL are function fragments with no entry
        // point and are compiled inside a shell that calls them.
        ...temporalEntries(),
    ];
}

/** Shaders the tree runs that this corpus cannot, each with the reason it cannot rather than a shrug. */
export const EXCLUDED = Object.freeze([
    // ---- v4688 -- THE TWO FSR KERNELS THAT ARE CHAINS RATHER THAN DISPATCHES ---------------------------
    //
    // *** THE FIRST DRAFT OF THIS LIST HAD SEVEN ENTRIES AND SIX OF THE REASONS WERE FALSE. *** It excluded
    // every FSR kernel declaring two or more read_write buffers, on the stated ground that this corpus drives
    // one output buffer. tools/ship/temporalCorpus.mjs has disproved that since v4572: RING_PUSH_WGSL has two
    // read_write outputs and is in the corpus, because a read_write binding that is NOT the read-back target
    // is fed through `inputs` and simply not read. Five of those seven are now corpus entries and agree
    // bit-for-bit on both backends. The reason was written before it was checked, which is the failure this
    // whole list exists to prevent -- "excluded with a reason" is worth nothing if the reason is a guess.
    //
    // These two are excluded because they are ALGORITHMS SPANNING DISPATCHES, and one dispatch of one entry
    // point does not grade them. That reason was checked: both runners issue several dispatches with
    // submission boundaries between them, and the boundary is the thing under test.
    // 2026-12-24 -- the metal's two functions, pasted into rtPipeline's kernels; the probe that holds them alone is a corpus entry.
    Object.freeze({ id: "rtPipeline.METAL_WGSL", kind: "source fragment",
                    why: "two functions and no entry point (rtMetalF, rtMetalKept), pasted into pipelineWgsl({ metals: true }) and into metalProbeWgsl, which is in the corpus" }),
    Object.freeze({ id: "frameInterpWgsl.INTERP_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "FOUR entry points and TWO atomic buffers, and the ORDER IS THE ALGORITHM: splatDepth settles which depth wins each pixel, splatOwner settles which block at that depth claims it, gather warps. Merged or reordered, splatOwner reads a key splatDepth is still writing -- the race the construction exists to remove -- so a single dispatch of any one of them grades nothing. render/frameInterpGPU-selfcheck.mjs runs the chain against interpolateFrameCPU on nine cases, and since v4687 runs all three device runners against interpolateFrameCPU({ fill })" }),
    Object.freeze({ id: "opticalFlowWgsl.OPTICAL_FLOW_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "a coarse-to-fine pyramid search dispatched ONCE PER LEVEL, each level seeded by the level above it. One dispatch grades one level of an algorithm whose answer is the chain, and a corpus entry for it would report agreement about a partial result. render/opticalFlowGPU-selfcheck.mjs runs the whole pyramid against opticalFlowCPU" }),
    // v4526 MERGE -- four lit VARIANTS this branch's rounds left unaccounted (crossBackend is over the quick sweep's budget,
    // so the census that names them had not run since v4514): each is litSphere's generator with an `extra` mode, so the
    // shader text is litSphere's, which the corpus grades; the variant is a mode and not a module (backendParity's v4520 rule).
    // v4880 -- the orrery-seeded merge: render/stereographic.js's stereoWGSL() is the spherical projection function (the corpus holds render/stereographic.mjs's FRAGMENT_WGSL above, a different file); it is graded through a real device by tools/ship/stereoDevice-selfcheck.mjs, so it is accounted for here and not hidden.
    // 2026-12-06 (v4939 publish): the garden's depth tap (render/gardenDepth.mjs, 2026-12-05).
    Object.freeze({ id: "tapWgsl", kind: "generator, graded through the device", why: "render/gardenDepth.mjs's tapWgsl(ms) emits a compute shader that READS A DEPTH TEXTURE (texture_depth_2d, or texture_depth_multisampled_2d) into a grid of forward distances; this corpus feeds buffers and cannot bind a depth target, and render/gardenDepth-selfcheck.mjs section 2 runs it on the device over a synthetic reverse-Z depth target, multisampled and not, against the distances drawn" }),
    Object.freeze({ id: "stereoWGSL", kind: "generator, graded through the device", why: "render/stereographic.js's stereoWGSL() emits the stereographic projection function in WGSL; tools/ship/stereoDevice-selfcheck.mjs runs it against its GLSL twin and the JS by value" }),
    Object.freeze({ id: "probeLit.probeLitWgsl", kind: "lit variant, graded through the device", why: "litSphere's pipeline with the SH volume read by integer texel; tools/ship/probeLit-selfcheck.mjs holds it to shadeAt on both backends" }),
    Object.freeze({ id: "probeLit.PROBE_LIT_WGSL", kind: "lit variant, graded through the device", why: "the same text as a constant, for the census; graded by tools/ship/probeLit-selfcheck.mjs" }),
    Object.freeze({ id: "voxelBodies.BODY_LIT_WGSL", kind: "lit variant, graded through the device", why: "litSphere's quat mode for the sandbox's box3d bodies; tools/ship/voxelBodies-selfcheck.mjs draws it on both backends" }),
    Object.freeze({ id: "voxelDamage.DEBRIS_LIT_WGSL", kind: "lit variant, graded through the device", why: "litSphere's colour mode for the sandbox's debris; tools/ship/voxelDamage-selfcheck.mjs draws it on both backends" }),
    // v4315 -- the physics functions each probe splices in: source fragments, not modules
    Object.freeze({ id: "lyapunovWgsl.LYAPUNOV_FN_WGSL", kind: "source fragment", why: "the lyapunov() function every Lyapunov shape splices in; the probe, key and look are the modules" }),
    Object.freeze({ id: "heidlerWgsl.HEIDLER_FN_WGSL", kind: "source fragment", why: "the Heidler shape and current functions the probe splices in" }),
    Object.freeze({ id: "blackbodyWgsl.PLANCK_FN_WGSL", kind: "source fragment", why: "the Planck shape, Wien root and residual functions the probe and key splice in" }),
    Object.freeze({ id: "tslSource.TRI_VS_WGSL", kind: "source fragment", why: "the device's full-screen vertex stage render/tslSource.mjs wraps around a fragment three generated; the generated pairs themselves are in the corpus from tools/ship/tsl-emitted.json" }),
    // v4459 -- the two texel probes: render pairs (vs + fs) reading a bound texture, which this corpus's compute
    // harness cannot feed. They are graded on BOTH real backends, through gfx/device.js, by their own gate.
    // (`keeps` is reserved for the ONE shader that stays on the browser harness; these are graded on both real
    // backends by tools/ship/deviceFormats-selfcheck.mjs, which is named in `why` instead.)
    // v4951 (the ship): the TSNC decoder arrived with claude/wizardly-einstein-wr30pd and crossBackend named it, on the merged tree, in neither list.
    Object.freeze({ id: "tsncGpu.tsncWgsl", kind: "render pair, graded through the device",
                    why: "render/tsncGpu.js's tsncWgsl(images) emits a vs+fs pass that samples four bc1-rgba-unorm latent textures (the texture-compression-bc feature) and writes one rgba8unorm attachment per image; the corpus dispatches compute over buffers and binds neither, and its header measured that a bc1 texture read from COMPUTE returns zeros under Dawn on SwiftShader. render/tsncDecode-selfcheck.mjs section 8 runs it on the device against decodeCpu, its CPU twin, at 64, 16 and 128 for three images, within 1 in 8 bits (worst 0 on this box's SwiftShader at v4951); it skips where the adapter lacks the feature" }),
    Object.freeze({ id: "texelProbe.FLOAT_PROBE_WGSL", kind: "render pair, graded through the device",
                    why: "a vs+fs pair reading an rgba16float texture; the corpus dispatches compute over buffers. tools/ship/deviceFormats-selfcheck.mjs reads its bits back on WebGPU and WebGL2" }),
    Object.freeze({ id: "texelProbe.TWO_TEXTURE_PROBE_WGSL", kind: "render pair, graded through the device",
                    why: "a vs+fs pair that declares two textures and reads one, to hold the device to the auto-layout rule; graded by tools/ship/deviceUnused-selfcheck.mjs on both backends" }),
    Object.freeze({ id: "texelProbe.LEVEL_PROBE_WGSL", kind: "render pair, graded through the device",
                    why: "a vs+fs pair reading one LEVEL of a mip chain with textureLoad; tools/ship/deviceMipmaps-selfcheck.mjs holds every level to a CPU box filter on both backends" }),
    Object.freeze({ id: "texelProbe.SAMPLED_PROBE_WGSL", kind: "render pair, graded through the device",
                    why: "a vs+fs pair sampling a texture through its sampler at a quarter size, so the derivatives pick the level; same gate, with an unchained control" }),
    Object.freeze({ id: "texelProbe.UINT_PROBE_WGSL", kind: "render pair, graded through the device",
                    why: "a vs+fs pair reading an rg16uint texture; same reason, same gate (tools/ship/deviceFormats-selfcheck.mjs)" }),
    // v4470 -- the brain's shipped MLP layout: the same body as the probe entry, bound in the Deno brain's order
    Object.freeze({ id: "mlp.MLP_LAYER_WGSL", kind: "same body, the consumer's binding layout",
                    why: "brain/mlp.js renders one body in two layouts; mlp.mlpLayerWgsl (the harness layout) is in the corpus and this is the rendering BatchedMLP binds, uniform first" }),
    Object.freeze({ id: "slugShaderWgsl.slugCoreWgsl", kind: "source fragment",
                    why: "the shared Slug core (root code, solvers, CalcBandLoc, CalcCoverage, SlugRender) with no entry point; slugShaderWgsl and slugProbeWgsl are its two runnable hosts and both ARE in the corpus" }),
    Object.freeze({ id: "wgslLayout probe", kind: "lives inside its gate",
                    why: "assembled in its own gate by concatenation to dodge a self-counting trap; copying it here would defeat that",
                    keeps: "tools/ship/wgslLayout-selfcheck.mjs stays on the browser harness" }),
    // *** THE CENSUS REGEX IS A CANDIDATE FINDER, NOT A SHADER FINDER, AND THE DIFFERENCE IS ADJUDICATED BY
    // NAME. *** It matched six more symbols on the first run. Not one of them is a runnable shader, and
    // loosening the pattern until they stopped matching would have been the wrong repair -- the pattern is
    // right and the answers need judging, which is the shape wiringClaims-selfcheck settled on for the same
    // problem: report candidates, adjudicate them by name, and let a SEVENTH show up loudly.
    Object.freeze({ id: "backendParity.WGSL_MARKS", kind: "not shader source",
                    why: 'the three strings "@vertex", "@fragment", "@compute" -- markers a scanner looks FOR, not code' }),
    Object.freeze({ id: "badTvWgsl.SNOISE2_WGSL", kind: "source fragment",
                    why: "simplex-noise helper functions with no entry point; it cannot be dispatched alone" }),
    Object.freeze({ id: "badTvWgsl.BADTV_WGSL", kind: "source fragment",
                    why: "a struct and helpers with no entry point -- PROBE_WGSL and FRAGMENT_WGSL are the runnable compositions of it, and both ARE in the corpus" }),
    Object.freeze({ id: "wgslSpec.validateWgsl", kind: "consumer, not producer",
                    why: "it PARSES WGSL. The name matched; the direction is opposite" }),
    Object.freeze({ id: "wgslSpec.parseWgsl", kind: "consumer, not producer",
                    why: "same -- reads WGSL rather than emitting it" }),
    // Level 11 -- Level 11's shaders. The real cull pass binds four buffers and appends through an atomic, which
    // neither harness's one-buffer signature can drive; its decision function is what cullProbeWgsl runs here,
    // and the pass itself is graded end to end by tools/ship/gpuDriven-selfcheck.mjs on the browser harness.
    Object.freeze({ id: "gpuDriven.cullLodWgsl", kind: "lives on its own gate",
                    why: "four bindings (uniform, instances, indirect commands, records) and an atomicAdd -- outside the one-buffer harness signature; graded by gpuDriven-selfcheck through gfx/device.js" }),
    Object.freeze({ id: "reservoirPilotGpu.READOUT_WGSL", kind: "lives on its own gate",
                    why: "v4926: the fly pilot's readout and the autopilot's laws on the device -- six bindings (controls, counts, the reservoir's activity, the features, the law and readout tables, the output cells), outside the one-buffer harness signature; graded against the CPU pilot to 1e-4 by brain/reservoirPilotGpu-selfcheck" }),
    Object.freeze({ id: "gpuHaul.haulWgsl", kind: "lives on its own gate",
                    why: "reads a flights buffer and writes a records buffer -- two storage bindings; graded against the economy's own positions by gpuUniverse-selfcheck" }),
    Object.freeze({ id: "conv2d.conv2dSubWgsl", kind: "lives on its own gate",
                    why: "round 40's subgroup kernel (section 108): it needs a device made with the subgroups feature, which this corpus's devices are not, and enables the extension, so it cannot even compile here; graded cell for cell against conv2dCpu by brain/conv2d-selfcheck.mjs natively and by render/denoiseDevice-selfcheck.mjs natively and in the browser" }),
    Object.freeze({ id: "gpuOrbits.orbitWgsl", kind: "lives on its own gate",
                    why: "reads an elements buffer and writes a records buffer -- two storage bindings, outside the one-buffer harness signature; graded against positionAt by gpuOrbits-selfcheck" }),
    Object.freeze({ id: "gpuDriven.OCC_FN_WGSL", kind: "source fragment",
                    why: "the Occ struct, the level arithmetic and hizOccluded() with no entry point -- cullLodWgsl({ occlusion: true }) is its runnable composition, graded by hiZ-selfcheck" }),
    // v4425 -- the two of this session's nine that are NOT shaders, adjudicated by name like the six before them
    Object.freeze({ id: "microfacetWgsl.lobeWgsl", kind: "source fragment",
                    why: "the GGX lobe FUNCTION with no entry point -- buildWgsl is its runnable composition, and that IS in the corpus" }),
    Object.freeze({ id: "microfacetWgsl.glslFnToWgsl", kind: "consumer, not producer",
                    why: "a TRANSLATOR: it reads a GLSL function and rewrites it. The name matched because its output is WGSL; it has no shader of its own" }),
    Object.freeze({ id: "gpuDriven.CULL_FN_WGSL", kind: "source fragment",
                    why: "the Cull struct and cullLod() with no entry point -- cullLodWgsl and cullProbeWgsl are its runnable compositions, and the probe IS in the corpus" }),    // v4472 -- what the wider census found in tools/roundhouse and among the .wgsl files, adjudicated by name.
    Object.freeze({ id: "hmcGpu.HMC_STEP_WGSL", kind: "source fragment",
                    why: "the leapfrog step text with no bindings and no entry point, written once so the bench and probe layouts cannot drift; hmcKernelWgsl renders it into both, and both renderings ARE in the corpus" }),
    Object.freeze({ id: "hmcGpu.hmcKernelWgsl", kind: "renderer of two layouts",
                    why: "a function of { probe } that wraps HMC_STEP_WGSL in the bench layout or the harness layout; its two outputs are WGSL_HMC and WGSL_HMC_PROBE, both in the corpus, so it has no third text to grade" }),
    Object.freeze({ id: "magmapVariants.variantWgsl", kind: "transformer, not producer",
                    why: "rewrites a base kernel's workgroup size and stages its trig tables in workgroup memory; the shipped output of it (magmapGpu.SHIPPED_WGSL) is in the corpus and tools/roundhouse/magmapVariants-selfcheck.mjs grades every variant against the CPU twin" }),
    // v4895 -- THE SNOWFLOW ORIGINALS: 16 Babylon-flavoured .wgsl files, pinned byte for byte under vendor/snowflow and never loaded (an `#include<...>` and a loose `uniform` block are no WGSL a device accepts). The engine runs
    // the adaptations in render/ (snowGpu, snowShading, skyBake, cascades, aerial, taaResolve, ...), which ARE in the corpus or graded by their own gates; tools/ship/snowflowVendor-selfcheck.mjs holds these files to their hashes.
    Object.freeze({ id: "vendor/snowflow/src/shaders/auxBake.fragment.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/deformSim.fragment.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/detailBake.fragment.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/lib/atmosphere.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/lib/clipmap.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/lib/deform.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/lib/noise.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/lib/postCommon.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/lib/ridge.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/lib/shading.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/lib/shadowLookup.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/lib/terrain.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/post/taa.fragment.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/skyBake.fragment.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/snow.fragment.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "vendor/snowflow/src/shaders/snow.vertex.wgsl", kind: "vendored original, pinned, never loaded",
                    why: "upstream's Babylon-flavoured WGSL, kept byte for byte as provenance; the engine runs its adaptation under render/, and snowflowVendor-selfcheck pins this file by hash" }),
    Object.freeze({ id: "physics/xpbd/xpbd-distance.wgsl", kind: "superseded file, never loaded",
                    why: "the v2661 graph-coloured distance solver; nothing in the tree reads the file (v4465 measured that), physics/xpbd/xpbdWgsl.mjs solveWgsl is its replacement and IS in the corpus, and the file keeps its SUPERSEDED note as the record" }),
    // v4478 -- the lit pair's renderer: a function of the tint palette. Its empty rendering IS litSphere.LIT_WGSL, in the corpus.
    Object.freeze({ id: "worleyWgsl.WORLEY_WGSL", kind: "same text, the constant",
                    why: "worleyWgsl() rendered once, for the page's runner and the probe manifest; worleyWgsl.worleyWgsl IS in the corpus and runs on both harnesses" }),
    Object.freeze({ id: "litSphere.litWgsl", kind: "renderer of a palette",
                    why: "renders the lit render pair with a tint if-chain baked in; litWgsl(null) is LIT_WGSL, which the corpus compiles on both backends, and a tinted rendering is painted and read back on both by tools/ship/litSphere-selfcheck.mjs" }),
    Object.freeze({ id: "physics/xpbd/cloth-collision.wgsl", kind: "superseded file, never loaded",
                    why: "the v2661 contact solver that did not accumulate lambda -- the disagreement with clothLoop.js that v4465 found by writing the mirror; xpbdWgsl.mjs solves contact with the same kernel as the fixed solve under a unilateral flag, and nothing loads this file" }),
    // *** v4580 -- THE SPECULAR-IBL ARC'S OWN CENSUS GAP, ELEVEN SYMBOLS ACROSS THREE FILES AND FOUR ROUNDS
    // (v4576-v4579) WITH NOBODY RUNNING crossBackend-selfcheck.mjs TO CATCH IT, PLUS ONE THIS ROUND ADDS. ***
    // Confirmed against the LAST COMMITTED state before this round (git stash -u, not assumed): the census was
    // already red on 11 of these 12 before this round touched anything. BRDF_LUT_WGSL and PREFILTER_ENV_WGSL --
    // the two with real entry points and clean one-buffer signatures -- are now full corpus entries above, not
    // excluded; everything below has no entry point of its own or needs a fixture this round did not build.
    Object.freeze({ id: "specularIBLWgsl.SPECULAR_IBL_HELPERS_WGSL", kind: "source fragment",
                    why: "the FaceUV struct and dirToFaceW() with no entry point -- SPECULAR_IBL_VERIFY_WGSL and specularProbeCapture.CAPTURED_PREFILTER_WGSL are its runnable compositions" }),
    Object.freeze({ id: "specularIBLWgsl.storageFetchWgsl", kind: "source fragment",
                    why: "a function returning fetchTexelW's storage-buffer body, no entry point -- SPECULAR_IBL_VERIFY_WGSL is its one composition" }),
    Object.freeze({ id: "specularIBLWgsl.TEXTURE_FETCH_WGSL", kind: "source fragment",
                    why: "fetchTexelW's texture-backed body, no entry point -- specularProbeLit.mjs's own SPECULAR_MATERIAL_CORE_WGSL writes its own inline copy rather than importing this one, so nothing in the tree composes it yet" }),
    Object.freeze({ id: "specularIBLWgsl.specularIBLCoreWgsl", kind: "source fragment",
                    why: "a function rendering the sampling core over a swapped-in fetch implementation, no entry point of its own -- SPECULAR_IBL_VERIFY_WGSL is its one composition" }),
    Object.freeze({ id: "specularIBLWgsl.SPECULAR_IBL_VERIFY_WGSL", kind: "lives on its own gate",
                    why: "a real compute entry point, already run on the native backend against a CPU reference by physics/render/specularIBLWgsl-selfcheck.mjs (worst 1.37e-7 relative, six cases); a full corpus entry would need the same baked-atlas fixture that gate already owns, not duplicated here" }),
    Object.freeze({ id: "specularProbeLit.atlasConstsWgsl", kind: "source fragment",
                    why: "a function rendering an atlas's layout as WGSL consts, no entry point of its own -- specularProbeLitWgsl is its one composition" }),
    Object.freeze({ id: "specularProbeLit.SPECULAR_MATERIAL_CORE_WGSL", kind: "source fragment",
                    why: "the const-baked sampling core, no entry point of its own -- specularProbeLitWgsl and its own verification shim (built inline in specularProbeLit-selfcheck.mjs) are its compositions" }),
    Object.freeze({ id: "specularProbeLit.specularProbeLitWgsl", kind: "lives on its own gate",
                    why: "a real vertex+fragment pair, compiled on the native backend by specularProbeLit-selfcheck.mjs and DRAWN on both real backends (through a full render pipeline, which this compute-only corpus cannot drive) by tools/ship/probeLab-selfcheck.mjs -- a corpus entry would need the same atlas fixture those gates already own" }),
    Object.freeze({ id: "splitSumWgsl.SPLIT_SUM_HELPERS_WGSL", kind: "source fragment",
                    why: "the shared GGX Lambda/G2 and Hammersley/half-vector helpers, no entry point -- BRDF_LUT_WGSL and PREFILTER_ENV_WGSL (both in the corpus) are its two runnable hosts" }),
    Object.freeze({ id: "splitSumWgsl.prefilterCoreWgsl", kind: "source fragment",
                    why: "a function rendering the prefilter's accumulation loop over a swapped-in envSample, no entry point of its own -- PREFILTER_ENV_WGSL and specularProbeCapture.CAPTURED_PREFILTER_WGSL (both in the corpus) are its two compositions" }),
    Object.freeze({ id: "splitSumWgsl.ANALYTIC_ENV_WGSL", kind: "source fragment",
                    why: "the three-pattern envSample(d, sel) body, no entry point -- PREFILTER_ENV_WGSL (in the corpus) is its one composition" }),
    Object.freeze({ id: "specularProbeCapture.CAPTURED_ENV_WGSL", kind: "source fragment",
                    why: "the texture-backed envSample(d, sel) body (dirToFaceW plus a manual bilinear tap), no entry point -- CAPTURED_PREFILTER_WGSL (in the corpus, compile-only) is its one composition" }),
    // ab9c9cf7 -- the sin-hash round's own census gap: two functions with no entry point of their own.
    Object.freeze({ id: "exactHash.EXACT_HASH_WGSL", kind: "source fragment",
                    why: "exact_umix() and the 2-D exact_hash(), spliced into shaders that need the integer hash -- neither has an entry point of its own; tools/ship/exactHash-selfcheck.mjs holds the arithmetic to exactHash2 on a device" }),
    Object.freeze({ id: "exactHash.EXACT_HASH3_WGSL", kind: "source fragment",
                    why: "the 3-D exact_hash3(), spliced in beside EXACT_HASH_WGSL for callers that hash a cell of a volume -- no entry point of its own; held to exactHash3 by the same gate" }),
    // v4579 -- the three hand-copied starfields' shared function, after render/starField.mjs collected them.
    // round 34 -- the denoiser chain's kernels (rounds 31, 33 and 34, render/denoiseUpscaleGPU.mjs), which those rounds left out of
    // this census; each is graded on a device by its own gate, as a chain where the chain is the algorithm.
    Object.freeze({ id: "denoiseUpscaleGPU.COVERAGE_GRID_WGSL", kind: "not shader source",
                    why: "the number 8 -- rays across a pixel in each direction, a constant the coverage kernel's text is built with; its gate holds it to render/denoiseMask.mjs's COVERAGE_GRID" }),
    Object.freeze({ id: "denoiseUpscaleGPU.COVERAGE_WGSL", kind: "lives on its own gate",
                    why: "four bindings (spheres, coverage, emission, camera) over a scene buffer -- outside the one-buffer harness signature; held to emitterRadiance on four scenes on a device by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FILL_RING_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "one RING of the emitter fill, ping-ponged and dispatched up to 96 times, each ring reading the last; one dispatch grades one ring of an algorithm whose answer is the chain. render/denoiseUpscaleGPU-selfcheck.mjs holds the chain to fillEmittersBounded" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FILL_LEFT_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "the fill's last pass, meaningful only after the rings; graded with them against fillEmittersBounded by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FILL_LIST_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "round 34's list fill, its first pass: it appends through an atomic and writes the rings' state, which only the passes after it read; graded as a chain against fillEmittersBounded and round 31's fill by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FILL_ARGS_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "one thread writing an indirect dispatch's three counts from the list's length -- an input to the next dispatch, not an output to compare; graded by the list fill's rows in render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FILL_LISTRING_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "one ring of the list fill, dispatched indirectly up to 96 times in place, each ring reading the rings before it through atomics; graded as a chain by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FILL_LISTLEFT_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "the list fill's last pass, indirect, meaningful only after the rings; graded with them by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FILL_TILEINIT_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "round 37's tile fill, its first pass: the known flags to each pixel's ring, which only the tile passes after it read; graded as a chain against fillEmittersBounded and the list fill by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FILL_TILE_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "eight rings of the fill a pass in workgroup memory, ping-ponging the image and the rings, dispatched ceil(rings / 8) times; graded as a chain, bit for bit against the list fill, by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FILL_TILELEFT_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "the tile fill's last pass, meaningful only after the tile passes; graded with them by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.TO_T_FREE_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "round 42's timing diagnostic: the transfer less its one atomicMax line, never run in any chain -- what it costs is read off its time beside the transfer's; held to that one line's difference by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.accumTileWgsl", kind: "generator, graded through the device",
                    why: "round 48's three edits to ACCUM_WGSL's text (ACCUM_TILE_EDITS); its one setting is ACCUM_TILE_WGSL, graded bit for bit on the device by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.accumRelitWgsl", kind: "generator, graded through the device",
                    why: "round 103's replacements to ACCUM_TILE_WGSL's text (ACCUM_RELIT_EDITS); its one setting is ACCUM_RELIT_WGSL, held to the CPU's Bt_SV by render/denoiseUpscaleGPU-selfcheck.mjs section 6c" }),
    Object.freeze({ id: "denoiseUpscaleGPU.RELIGHT_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "round 103 (section 228): the direct light at each first hit now over a frame ago, every light point against every sphere; it runs between the shift and the relit accumulation; render/denoiseUpscaleGPU-selfcheck.mjs section 6c holds it to render/relightHistory.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.RELIGHT_BOUND_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "round 103: RELIGHT_WGSL with one test a sphere a light before the points; held to RELIGHT_WGSL's output at every pixel by the same section" }),
    Object.freeze({ id: "denoiseUpscaleGPU.ACCUM_RELIT_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "round 103: ACCUM_TILE_WGSL with the movers' vectors, the history times the ratio and the movers' cap (ACCUM_RELIT_EDITS); held to accumulateUpscaled's Bt_SV by the same section" }),
    Object.freeze({ id: "denoiseUpscaleGPU.ACCUM_TILE_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "round 48's accumulation with its 3 x 3 clamp read from a workgroup tile, run in the history's place after the shift; graded bit for bit against ACCUM_WGSL, clamped and not and at partial tiles, by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.easuQuadWgsl", kind: "generator, graded through the device",
                    why: "round 46's template: EASU four output pixels a thread, sliced from fx/fsr's EASU_WGSL and COMPOSITE_WGSL; its two settings are EASU_QUAD_WGSL and EASU_COMP_WGSL, each graded bit for bit on the device by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.EASU_QUAD_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "round 46's EASU in 2 x 2 quads, run after the transfer and before the composite; graded bit for bit against EASU_WGSL's buffer on the four scenes and two odd sizes by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.EASU_COMP_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "round 46's EASU in quads fused with the composite, reading the transfer's tMax; graded bit for bit against EASU then COMPOSITE_WGSL by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.COVERAGE_BOUND_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "round 39's coverage, round 31's kernel with a bound before its rays; graded bit for bit against round 31's kernel on the device, and its traced count against coverageMayHit, its CPU twin, by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FILL_LTINIT_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "round 38's listed tile fill, its first pass: both ring buffers, the second image and the list of tiles holding an unknown pixel, which only the passes after it read; graded as a chain against fillEmittersBounded and both fills by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FILL_LTARGS_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "one thread writing an indirect dispatch's three counts from the tile list's length -- an input to the next dispatch, not an output to compare; graded by the listed tile fill's rows in render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FILL_LTILE_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "round 37's tile kernel over the listed tiles, dispatched indirectly ceil(rings / 8) times; graded as a chain, bit for bit against the list and tile fills, by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.TO_T_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "the chain's transfer, writing the frame in place and its brightest value by atomicMax for the composite after EASU; graded as the whole chain against emitterAwareUpscale by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FIRSTHITS_WGSL", kind: "lives on its own gate",
                    why: "three bindings (spheres, geometry, camera) -- outside the one-buffer harness signature; held to render/denoiseTemporal.mjs's firstHits on a device by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.SHIFT_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "one frame's resample to the unjittered grid, the accumulation's input; graded as the history chain against accumulateUpscaled by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.ACCUM_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "five storage bindings and a ping-ponged history, dispatched once a frame, each reading the last; graded against accumulateUpscaled by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "denoiseUpscaleGPU.FINAL_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
                    why: "the composite after the accumulation, meaningful only on its history; graded against compositeEmitters by render/denoiseUpscaleGPU-selfcheck.mjs" }),
    Object.freeze({ id: "starField.STARFIELD_WGSL", kind: "source fragment",
                    why: "exact_umix, exact_hash3 and starfield_at(dir, cut, o) with no entry point -- each page splices this string around its own density cut, so there is no runnable composition in this tree, only three callers with different constants" }),
    // ---- v4895 -- THE SNOWFLOW LIFT'S 31 PRODUCERS: fragments spliced into kernels, kernels held to a CPU twin on their own gate, and render stages drawn in a frame ---------------
    Object.freeze({ id: "aerial.AERIAL_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/aerial-selfcheck.mjs" }),
    Object.freeze({ id: "cascades.CASCADE_SHADOW_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/cascades-selfcheck.mjs" }),
    Object.freeze({ id: "clipmapTerrain.CLIPMAP_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/clipmapTerrain-selfcheck.mjs" }),
    Object.freeze({ id: "deformRead.DEFORM_READ_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/deformRead-selfcheck.mjs" }),
    Object.freeze({ id: "pcssShadow.PCSS_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/pcssShadow-selfcheck.mjs" }),
    Object.freeze({ id: "skyBake.SKY_MIP_SAMPLE_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/skyBake-selfcheck.mjs" }),
    Object.freeze({ id: "skyBake.PHASE_MIE_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/skyBake-selfcheck.mjs" }),
    Object.freeze({ id: "snowFine.FINE_NOISE_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/snowFine-selfcheck.mjs" }),
    Object.freeze({ id: "snowFine.FINE_TERRAIN_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/snowFine-selfcheck.mjs" }),
    Object.freeze({ id: "snowFine.DETAIL_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/snowFine-selfcheck.mjs" }),
    Object.freeze({ id: "snowFine.DETAIL_TEXEL_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/snowFine-selfcheck.mjs" }),
    Object.freeze({ id: "snowGpu.SKY_SAMPLE_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/snowGpu-selfcheck.mjs" }),
    Object.freeze({ id: "snowShading.SHADING_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/snowShading-selfcheck.mjs" }),
    Object.freeze({ id: "taaResolve.TAA_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/taaResolve-selfcheck.mjs" }),
    Object.freeze({ id: "toroidalDeform.NOISE_WGSL", kind: "source fragment",
                    why: "a function library with no entry point, spliced into the module's kernels and into snowGpu's shaders; its bodies are held to upstream's text and its results to the CPU twin by render/toroidalDeform-selfcheck.mjs" }),
    Object.freeze({ id: "aerial.AERIAL_KERNEL_WGSL", kind: "lives on its own gate",
                    why: "several storage bindings (a table of queries, a buffer in and out) outside the one-buffer harness signature; run on Dawn over a table and held to the module's CPU twin by render/aerial-selfcheck.mjs" }),
    Object.freeze({ id: "clipmapTerrain.PLACE_KERNEL_WGSL", kind: "lives on its own gate",
                    why: "several storage bindings (a table of queries, a buffer in and out) outside the one-buffer harness signature; run on Dawn over a table and held to the module's CPU twin by render/clipmapTerrain-selfcheck.mjs" }),
    Object.freeze({ id: "deformRead.READ_KERNEL_WGSL", kind: "lives on its own gate",
                    why: "several storage bindings (a table of queries, a buffer in and out) outside the one-buffer harness signature; run on Dawn over a table and held to the module's CPU twin by render/deformRead-selfcheck.mjs" }),
    Object.freeze({ id: "pcssShadow.PCSS_KERNEL_WGSL", kind: "lives on its own gate",
                    why: "several storage bindings (a table of queries, a buffer in and out) outside the one-buffer harness signature; run on Dawn over a table and held to the module's CPU twin by render/pcssShadow-selfcheck.mjs" }),
    Object.freeze({ id: "skyBake.BAKE_KERNEL_WGSL", kind: "lives on its own gate",
                    why: "several storage bindings (a table of queries, a buffer in and out) outside the one-buffer harness signature; run on Dawn over a table and held to the module's CPU twin by render/skyBake-selfcheck.mjs" }),
    Object.freeze({ id: "skyBake.MIP_KERNEL_WGSL", kind: "lives on its own gate",
                    why: "several storage bindings (a table of queries, a buffer in and out) outside the one-buffer harness signature; run on Dawn over a table and held to the module's CPU twin by render/skyBake-selfcheck.mjs" }),
    Object.freeze({ id: "snowFine.FINE_KERNEL_WGSL", kind: "lives on its own gate",
                    why: "several storage bindings (a table of queries, a buffer in and out) outside the one-buffer harness signature; run on Dawn over a table and held to the module's CPU twin by render/snowFine-selfcheck.mjs" }),
    Object.freeze({ id: "snowShading.SHADING_KERNEL_WGSL", kind: "lives on its own gate",
                    why: "several storage bindings (a table of queries, a buffer in and out) outside the one-buffer harness signature; run on Dawn over a table and held to the module's CPU twin by render/snowShading-selfcheck.mjs" }),
    // v4897 -- THE BEAUTY-PASS ROUND'S FIVE: two haze producers (the lean applyAerial and its kernel), the deform field's pack kernel and its hardware-sample fragment, and the term-ablation transformer
    Object.freeze({ id: "aerial.AERIAL_LEAN_WGSL", kind: "source fragment",
                    why: "applyAerialLean, a function with no entry point, spliced into snowGpu's beauty shader and into AERIAL_LEAN_KERNEL_WGSL; its results are held to the exact applyAerial on the GPU, over a table that visits every branch, by render/snowCoarse-selfcheck.mjs" }),
    Object.freeze({ id: "aerial.AERIAL_LEAN_KERNEL_WGSL", kind: "lives on its own gate",
                    why: "several storage bindings (a table of queries, a buffer in and out) outside the one-buffer harness signature; run on Dawn beside AERIAL_KERNEL_WGSL over the same table by render/snowCoarse-selfcheck.mjs" }),
    Object.freeze({ id: "deformTexture.packWgsl", kind: "lives on its own gate",
                    why: "a generator of the pack kernel (the toroidal state buffer copied into an rgba16float storage texture, one texel a thread, sized by the field's resolution); several bindings outside the one-buffer harness signature, run on Dawn and held exact on every texel of an address field by render/deformTexture-selfcheck.mjs" }),
    Object.freeze({ id: "deformTexture.deformSampleWgsl", kind: "source fragment",
                    why: "a generator of the hardware-bilinear read of the packed field with no entry point, spliced into snowGpu's frame struct and the vertex and fragment stages; held to the CPU bilinear twin on a software adapter by render/deformTexture-selfcheck.mjs" }),
    Object.freeze({ id: "snowAblate.ablateWgsl", kind: "transformer, not producer",
                    why: "deletes named terms from snowGpu's BEAUTY_WGSL (each edit must match once, or it refuses); the shipped text it takes is BEAUTY_WGSL, which snowGpu's own gates draw, and render/snowAblate-selfcheck.mjs compiles every variant it can make on a native device" }),
    Object.freeze({ id: "taaResolve.RESOLVE_KERNEL_WGSL", kind: "lives on its own gate",
                    why: "several storage bindings (a table of queries, a buffer in and out) outside the one-buffer harness signature; run on Dawn over a table and held to the module's CPU twin by render/taaResolve-selfcheck.mjs" }),
    Object.freeze({ id: "toroidalDeform.KERNEL_WGSL", kind: "lives on its own gate",
                    why: "several storage bindings (a table of queries, a buffer in and out) outside the one-buffer harness signature; run on Dawn over a table and held to the module's CPU twin by render/toroidalDeform-selfcheck.mjs" }),
    Object.freeze({ id: "snowFine.DETAIL_BAKE_KERNEL_WGSL", kind: "render stage, graded as a frame",
                    why: "writes a storage TEXTURE with mip levels; its output is read back and held to the CPU bake by render/snowGpu-selfcheck.mjs" }),
    Object.freeze({ id: "snowFine.DETAIL_MIP_KERNEL_WGSL", kind: "render stage, graded as a frame",
                    why: "a texture-to-texture box filter; its mip levels are read back and held to the 2 x 2 mean by render/snowGpu-selfcheck.mjs" }),
    Object.freeze({ id: "snowGpu.TERRAIN_VERTEX_WGSL", kind: "render stage, graded as a frame",
                    why: "vertex and compute stages over a Frame uniform and five bindings; its own function is read back through the debug dump and held to the CPU by render/snowGpu-selfcheck.mjs" }),
    Object.freeze({ id: "snowGpu.BEAUTY_WGSL", kind: "render stage, graded as a frame",
                    why: "the beauty fragment stage: needs the frame, the field, the sky chain, three shadow maps and the detail map; graded as a rendered frame by render/snowGpu-selfcheck.mjs" }),
    Object.freeze({ id: "snowGpu.TAA_GPU_WGSL", kind: "render stage, graded as a frame",
                    why: "a texture kernel (rgba16float history, r32float depth, storage output); equals the CPU resolve to 0.05% in render/snowGpuTaa-selfcheck.mjs" }),
    Object.freeze({ id: "snowGpu.PRESENT_WGSL", kind: "render stage, graded as a frame",
                    why: "the tone-map and gamma present triangle; drawn to the canvas by render/snowGpuLive-selfcheck.mjs and to a readable target by render/snowGpu-selfcheck.mjs" }),
    // round 64 (section 147) -- the generator as compute passes (render/denoiseFrameGenGPU.mjs): five dispatches whose answer is the
    // chain, held to render/frameInterp.mjs's interpolateFrameCPU by render/denoiseFrameGenCost-selfcheck.mjs on two fields
    ...["GEN_CLEAR_WGSL", "GEN_SPLAT_WGSL", "GEN_WIN_WGSL", "GEN_FILL_WGSL", "GEN_GATHER_WGSL"].map((k) => Object.freeze({ id: `denoiseFrameGenGPU.${k}`,
        kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "one of the generator's five passes -- clear, the depth splat, the winner, the fill, the gather -- each reading the last's buffers (atomic keys, winners, the filled field); one dispatch grades nothing. render/denoiseFrameGenCost-selfcheck.mjs holds the chain to interpolateFrameCPU: the mask and every vector bit for bit, the frame within 1e-5" })),
    // round 71 (section 163) -- U_T on the device (render/learnedUpscaleTemporalGPU.mjs): the last of five passes, after four fast-kernel layers
    Object.freeze({ id: "learnedUpscaleTemporalGPU.HOLD_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "U_T's hold, y = A (1 + 0.5 tanh r), reads the input and the head layer's residual, which only the four conv passes before it write; render/denoiseLearnedUpscaleGPU-selfcheck.mjs holds it to holdCpu on the device's own residual (within 1e-5) and the whole chain to temporalUpscale in f64 (within 1e-4)" }),
    // round 73 (section 167) -- U_TH's own two passes, first and last of its six
    Object.freeze({ id: "learnedUpscaleTemporalGPU.DOWN_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "U_TH's first pass, the 17 channels averaged over 2 x 2 for the half-size layers after it; render/denoiseLearnedUpscaleGPU-selfcheck.mjs reads it back and holds it to halfInput (within 1e-6)" }),
    // round 74 (section 169) -- DOWN_WGSL coalesced: one thread a value, the same sum
    Object.freeze({ id: "learnedUpscaleTemporalGPU.DOWN_FAST_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "U_TH's first pass with one thread per half-size value, feeding the half-size layers after it; render/denoiseLearnedUpscaleGPU-selfcheck.mjs holds its output to DOWN_WGSL's bit for bit, and so U_TH's whole output to round 73's" }),
    // round 75 (section 172) -- U_TH after the history in the chain (render/denoiseUpscaleGPU.mjs): its first and last passes
    Object.freeze({ id: "denoiseUpscaleGPU.PACKH_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "U_TH's half-size 17 channels built from the history's two accumulations, the shifted frame and the first hits, which only the chain's passes before it write; render/denoiseUpscaleGPU-selfcheck.mjs holds it to halfInput(temporalInput(...)) within 1e-5" }),
    // round 76 (section 174) -- the pack coalesced: one thread a half-size value, the same chan() and sum
    Object.freeze({ id: "denoiseUpscaleGPU.PACKH_FAST_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "PACKH_WGSL with one thread per half-size value, reading the same chain buffers; render/denoiseUpscaleGPU-selfcheck.mjs holds its output to PACKH_WGSL's bit for bit, and so U_TH's image to round 75's" }),
    Object.freeze({ id: "denoiseUpscaleGPU.UPHOLD_COMP_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "the upsample, the hold on Bt's light and the composite, reading U_TH's head output; held with the chain to compositeEmitters(temporalUpscale(U_TH, x)) within 1e-4" }),
    Object.freeze({ id: "learnedUpscaleTemporalGPU.UPHOLD_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "U_TH's last pass, the half-size head's residual upsampled and the hold at full size, reading what the four conv passes wrote; held to holdCpu(half) on the device's own residual (within 1e-5) and the whole chain to temporalUpscale (within 1e-4)" }),
    // ---- v4933 -- THE PLAYCANVAS LINE'S RENDER PASSES: each a vertex/fragment pass (or a chunk pasted into one), drawn on WebGPU by its own gate ----
    Object.freeze({ id: "clusteredLights.clusteredWGSL", kind: "render pass, graded through the device", why: "a lighting chunk (clusteredLight(), shadows, cookies) pasted into a page's fragment shader with four storage buffers and the shadow atlas bound; tools/ship/clusteredLights-selfcheck.mjs section 5 draws lights-gpu.html on WebGPU and holds it to the WebGL2 page and to shadeCPU" }),
    Object.freeze({ id: "infiniteGrid.GRID_WGSL", kind: "render pass, graded through the device", why: "the infinite grid's full-screen vertex and fragment pass; tools/ship/infiniteGrid-selfcheck.mjs draws it on WebGPU and holds its alpha to gridAlphaCPU" }),
    Object.freeze({ id: "smaaPassGPU.SMAA_VS_WGSL", kind: "render pass, graded through the device", why: "SMAA's shared vertex stage for its three passes; tools/ship/smaaPassGPU-selfcheck.mjs runs the chain on WebGPU and compares it with the WebGL2 pass" }),
    Object.freeze({ id: "smaaPassGPU.SMAA_EDGE_WGSL", kind: "render pass, graded through the device", why: "SMAA's edge pass (a render pass into a texture, not a dispatch); graded by tools/ship/smaaPassGPU-selfcheck.mjs against the WebGL2 edges" }),
    Object.freeze({ id: "smaaPassGPU.SMAA_WEIGHTS_WGSL", kind: "render pass, graded through the device", why: "SMAA's blend-weight pass, reading the vendored area and search tables; graded by tools/ship/smaaPassGPU-selfcheck.mjs against the WebGL2 weights" }),
    Object.freeze({ id: "smaaPassGPU.SMAA_BLEND_WGSL", kind: "render pass, graded through the device", why: "SMAA's neighbourhood blend; graded by tools/ship/smaaPassGPU-selfcheck.mjs, picture against picture" }),
    Object.freeze({ id: "smaaPassGPU.SMAA_REPROJECT_WGSL", kind: "render pass, graded through the device", why: "T2x's history reprojection by plane or depth, with disocclusion; graded by tools/ship/smaaPassGPU-selfcheck.mjs sections 6 and 7 against the reprojection's CPU form" }),
    Object.freeze({ id: "smaaPassGPU.SMAA_RESOLVE_WGSL", kind: "render pass, graded through the device", why: "T2x's two-frame resolve; graded by tools/ship/smaaPassGPU-selfcheck.mjs, a still scene's resolve against its single frame" }),
    Object.freeze({ id: "splatRendererGPU.SPLAT_WGSL", kind: "render pass, graded through the device", why: "the splat renderer's vertex and fragment pass over the sorted order; tools/ship/splatRendererGPU-selfcheck.mjs draws it on WebGPU and holds it to the WebGL2 renderer" }),
    Object.freeze({ id: "splatSH.SH_WGSL", kind: "render pass, graded through the device", why: "a function-body fragment (the SH colour) the splat renderer pastes into its vertex shader; graded through tools/ship/splatRendererGPU-selfcheck.mjs and tools/ship/splatSH-selfcheck.mjs against shRest" }),
    Object.freeze({ id: "volumetricFog.FOG_WGSL", kind: "render pass, graded through the device", why: "the fog's full-screen post pass; tools/ship/volumetricFog-selfcheck.mjs draws it on WebGPU and holds it to fogCPU" }),
    Object.freeze({ id: "volumetricFog.fogWGSL", kind: "render pass, graded through the device", why: "the generator of FOG_WGSL and of its shafts variant (the sun's shadow sampled per step, and since 2026-11-27 each spot light's shadowed in-scattering, clusteredLights' clInScatter); tools/ship/softShadows-selfcheck.mjs holds the shafts and the beams to fogCPU's march with the shadows cast on the CPU, on WebGL2 and WebGPU alike" }),
    // round 90 (section 199) -- U_TQ in the chain: its pack and its upsample-hold-composite, first and last of its passes after the history
    Object.freeze({ id: "denoiseUpscaleGPU.PACKQ_FAST_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "U_TQ's quarter-size 17 channels built from the history's two accumulations, the shifted frame and the first hits, which only the chain's passes before it write; render/denoiseUpscaleGPU-selfcheck.mjs holds it to quarterInput(temporalInput(...)) within 1e-5" }),
    Object.freeze({ id: "denoiseUpscaleGPU.PACKQ_PIXEL_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "round 100 (section 222): the quarter pack reading each full-size value once, one thread a quarter-size pixel; it runs only between the accumulation and the first layer; its own gate holds its input to the CPU's quarterInput within 1e-5 and to PACKQ_FAST_WGSL bit for bit on a software adapter" }),
    Object.freeze({ id: "denoiseUpscaleGPU.PACKQ_SOURCE_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "round 100 (section 222): the quarter pack reading each full-size value once, one thread a source of a quarter-size pixel; it runs only between the accumulation and the first layer; its own gate holds its input to the CPU's quarterInput within 1e-5 and to PACKQ_FAST_WGSL bit for bit on a software adapter" }),
    Object.freeze({ id: "denoiseUpscaleGPU.PACKQ_TILE_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "round 100 (section 222): the quarter pack reading each full-size value once, one thread a quarter-size pixel, its values written through workgroup memory; it runs only between the accumulation and the first layer; its own gate holds its input to the CPU's quarterInput within 1e-5 and to PACKQ_FAST_WGSL bit for bit on a software adapter" }),
    Object.freeze({ id: "denoiseUpscaleGPU.UPHOLDQ_COMP_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "the upsample by 4, the hold on Bt's light and the composite, reading U_TQ's head output; held with the chain to compositeEmitters(temporalUpscale(U_TQ, x)) within 1e-4" }),
    // round 88 (section 195) -- U_TQ's own two passes, by 4: first and last of its six
    Object.freeze({ id: "learnedUpscaleTemporalGPU.DOWN4_FAST_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "U_TQ's first pass, the 17 channels averaged over 4 x 4 with one thread per quarter-size value, feeding the quarter-size layers after it; render/denoiseLearnedUpscaleGPU-selfcheck.mjs reads it back and holds it to quarterInput (within 1e-6)" }),
    Object.freeze({ id: "learnedUpscaleTemporalGPU.UPHOLD4_WGSL", kind: "ordered multi-dispatch chain, graded against a CPU twin",
        why: "U_TQ's last pass, the quarter-size head's residual upsampled by 4 and the hold at full size, reading what the four conv passes wrote; held to holdCpu(4) on the device's own residual (within 1e-5) and the whole chain to temporalUpscale (within 1e-4)" }),
    // ---- 2026-12-14 -- THE FLY EYE'S KERNELS (claude/sweet-lovelace-8leivh, stages 2b to 2m of brain/FLY_ENGINE_VIEW_WIP.md), accounted before the branch ships ----------------
    // Each declares four or six bindings -- outside the one-buffer harness signature -- and each is graded against its CPU twin by its own gate, on node-webgpu and in the engine's page.
    Object.freeze({ id: "flyGatherWgsl.GATHER_WGSL", kind: "lives on its own gate",
                    why: "the fly eye's first one-pass cone gather: four bindings (the output, the pose uniform, the axes, the cube's luminance); graded against gatherCpu by brain/flyGatherWgsl-selfcheck and timed by tools/ship/flyGatherBench-selfcheck" }),
    Object.freeze({ id: "flyGatherWgsl.GATHER_TABLES_WGSL", kind: "lives on its own gate",
                    why: "the one-pass gather with its loop-bound and weight tables: six bindings; graded against gatherCpu by brain/flyGatherWgsl-selfcheck and on the engine's own flight by tools/ship/flyEngineGpu-selfcheck" }),
    Object.freeze({ id: "flyGatherTwoPass.PANO_WGSL", kind: "lives on its own gate",
                    why: "pass 1 of the two-pass gather, the cube's luminance resampled to the fly's panorama: four bindings; graded against panoramaFromCube by tools/ship/flyGatherTwoPass-selfcheck and in the page by tools/ship/flyWholeFrame-selfcheck" }),
    Object.freeze({ id: "flyGatherTwoPass.GATHER2_PAR_WGSL", kind: "lives on its own gate",
                    why: "pass 2, the parallel cone gather over the panorama (one workgroup an axis): six bindings; graded against the CPU twin by tools/ship/flyGatherTwoPass-selfcheck, and the fly-eye frame of every stage from 2g on" }),
    Object.freeze({ id: "flyGatherTwoPass.GATHER2_SER_WGSL", kind: "lives on its own gate",
                    why: "pass 2's serial variant (one thread an axis), kept as the comparison register 14 timed: six bindings; graded against the CPU twin by tools/ship/flyGatherTwoPass-selfcheck" }),
    // flyLumaPass.LUMA_WGSL was ALREADY counted as accounted when this entry was written -- by NAME: census() matches a bare symbol, and render/temporalLockWgsl.mjs's own LUMA_WGSL is in the corpus. Two different
    // kernels share the name. This entry says what the fly's one is, so its accounting no longer rests on the collision; the name match itself is this census's, older than the fly eye, and left as it is.
    Object.freeze({ id: "flyLumaPass.LUMA_WGSL", kind: "lives on its own gate",
                    why: "the fly eye's render target to luminance, one face a dispatch, reading a texture_2d the corpus's buffer harness cannot bind; graded against packLuma by tools/ship/flyCaptureCost-selfcheck and, over six targets in one submit, by tools/ship/flySubmit-selfcheck" }),
    // v4950 -- the fly-brain line (Shiu et al. 2024's whole-brain LIF model on WebGPU), merged with its WGSL producers unaccounted: the census named both below, so they are named here.
    Object.freeze({ id: "lifShiuWgsl.lifWgsl", kind: "lives on its own gate",
                    why: "brain/lifShiuWgsl.mjs's lifWgsl() emits the whole-brain LIF step as one compute kernel with nine bindings (a uniform and eight storage buffers: the state, the spike ring, the connectome rows and synapses, the input and the record) and options for the rule (brian2 or the port), eps and skipLoad; it is graded against the CPU model by brain/lifShiuWgsl-selfcheck.mjs on a real device, spike for spike (the integer ring makes the sums independent of the order threads add them in), not by this corpus" }),
    Object.freeze({ id: "lifShiuWgsl.LIF_WGSL", kind: "lives on its own gate",
                    why: "lifWgsl() with the default options, kept as a constant for the census; graded by brain/lifShiuWgsl-selfcheck.mjs (and the live page by brain/flyBrainPage-selfcheck.mjs), not by this corpus" }),
    // 2026-12-25 (main merged into the rain garden's branch) -- the rain garden's six passes and its wood, and the texture decoder in pieces: thirteen producers the census named, so they are named here.
    Object.freeze({ id: "rainGardenGpu.WORLD_WGSL", kind: "source fragment",
                    why: "the rain garden as WGSL functions with the bindings its passes share and no entry point; joined in front of BACK, RAIN, BOLT and TREE. What the fly's 757 cells read back from the card is held to world/rainGarden.mjs, the answer key, by tools/ship/rainGardenGpu-selfcheck.mjs" }),
    Object.freeze({ id: "rainGardenGpu.BACK_WGSL", kind: "render stage, graded as a frame",
                    why: "the full-screen pass, one ray a pixel, over six bindings (a uniform, three storage buffers, a texture and its sampler); held at the eye's cells and as a person's picture by tools/ship/rainGardenGpu-selfcheck.mjs" }),
    Object.freeze({ id: "rainGardenGpu.RAIN_WGSL", kind: "render stage, graded as a frame",
                    why: "the falling drops, one instance a drop, blended over BACK's picture; held at the eye's cells, rain on, by tools/ship/rainGardenGpu-selfcheck.mjs" }),
    Object.freeze({ id: "rainGardenGpu.BOLT_WGSL", kind: "render stage, graded as a frame",
                    why: "a flash's channel and branches, one instance a segment, blended over the sky; held to the answer key by the card's rows of tools/ship/flyStorm-selfcheck.mjs" }),
    Object.freeze({ id: "rainGardenGpu.TREE_WGSL", kind: "render stage, graded as a frame",
                    why: "the birch, one instance a leaf or piece of wood, sorted from the back; held by the card's rows of tools/ship/flySway-selfcheck.mjs, and seen from under the water, for the pond, by those of tools/ship/pondMirror-selfcheck.mjs" }),
    Object.freeze({ id: "rainGardenGpu.HALVE_WGSL", kind: "render stage, graded as a frame",
                    why: "the pond's picture of the birch halved, texture to texture, once a level; the water drawn from it is held by the card's rows of tools/ship/pondMirror-selfcheck.mjs, whose log has its two faults: one pixel of four taken, and never halved" }),
    Object.freeze({ id: "solidWood.WOOD_WGSL", kind: "source fragment",
                    why: "wood as two functions of a place, written once for three languages, with no entry point; tools/ship/solidWood-selfcheck.mjs draws it into a float target on the device and holds it to what the library it is ported from gave at 48 points" }),
    Object.freeze({ id: "tsncGpu.TSNC_WGSL_BINDINGS", kind: "source fragment",
                    why: "declarations only: the decoder's uniform, the network's weights, four latent textures and their sampler; joined into tsncWgsl and into the material's generic way (render/tsncMaterial.js)" }),
    Object.freeze({ id: "tsncGpu.TSNC_WGSL_FUNCTIONS", kind: "source fragment",
                    why: "the network's activation, its rounding to 8 bits and its latent fetch, no entry point; joined like TSNC_WGSL_BINDINGS" }),
    Object.freeze({ id: "tsncGpu.TSNC_WGSL_NETWORK", kind: "source fragment",
                    why: "the inside of a function: the network's loops, which leave its outputs in an array; joined like TSNC_WGSL_BINDINGS, and the whole held to decodeCpu on the device by render/tsncDecode-selfcheck.mjs section 8" }),
    Object.freeze({ id: "tsncGpu.decoderWgsl", kind: "generator, graded through the device",
                    why: "the decode pass's shader for one bundle, as loops or packed four by four; it reads block-compressed latent textures, which this corpus's buffers cannot be; both forms are held to decodeCpu on the device by render/tsncDecode-selfcheck.mjs section 8" }),
    Object.freeze({ id: "tsncMaterial.packedWgsl", kind: "source fragment",
                    why: "the packed network as a function decodeMaps(X, Y) for a material's shader, no entry point; its picture is held with materialWgsl's" }),
    Object.freeze({ id: "tsncMaterial.materialWgsl", kind: "lit variant, graded through the device",
                    why: "a lit surface that gets its three maps in one of five ways; the ways that read the same texel must draw the same picture in tools/ship/tsncSphere-selfcheck.mjs, and tools/ship/tsncRendered-selfcheck.mjs holds the lit picture to the same light worked out by hand" }),
]);

/**
 * Every exported WGSL producer in the tree, and whether the corpus or EXCLUDED accounts for it.
 *
 * *** THIS FILE MUST NOT COUNT ITSELF, *** which is the trap the tree has hit repeatedly: a file that grades a
 * marker and contains the marker grades its own prose. The scan skips this module and the gate that drives it.
 */
export function census({ roots = ["render", "physics/render", "physics/xpbd", "physics/chaos", "physics/mpm", "shaders", "text", "brain", "tools/roundhouse", "vendor/snowflow"] } = {}) {
    const SELF = ["wgslCorpus.mjs", "crossBackend-selfcheck.mjs"];
    const found = [];
    const walk = (dir) => {
        let entries = [];
        try { entries = fs.readdirSync(path.join(ENG, dir), { withFileTypes: true }); } catch { return; }
        for (const e of entries) {
            const rel = path.join(dir, e.name);
            if (e.isDirectory()) { walk(rel); continue; }
            // v4472 -- *** A .wgsl FILE IS A PRODUCER WITH NO EXPORT TO MATCH. *** The regex below reads JavaScript, so
            // the ten files the tree ships as bare WGSL (the brain's transport passes, the two v2661 cloth solvers) sat
            // outside the census for 180 rounds. Each file is one candidate, keyed by its path rather than a symbol.
            if (/\.wgsl$/.test(e.name)) { found.push({ symbol: e.name, file: rel.replace(/\\/g, "/"), kind: "file" }); continue; }
            if (!/\.(mjs|js)$/.test(e.name) || SELF.includes(e.name)) continue;
            const src = fs.readFileSync(path.join(ENG, rel), "utf8");
            // An exported name that produces WGSL: a function returning it, or a frozen source constant.
            const re = /export\s+(?:function|const)\s+(\w*(?:Wgsl|WGSL)\w*)\b/g;
            let m;
            while ((m = re.exec(src))) found.push({ symbol: m[1], file: rel.replace(/\\/g, "/"), kind: "export" });
            // *** v4571 -- AND THE THIRD TIME THIS CENSUS COULD NOT SEE A PRODUCER, FOR THE THIRD REASON. ***
            // v4464's was a root outside the scan; v4472's was a file type with no export to match; this one is
            // a SPELLING. The regex above reads a DECLARATION -- `export const X` -- and the whole temporal arc
            // (v4552-v4570) declares its kernels privately and re-exports them at the foot of the file as
            // `export { A, B, C }`. MEASURED at v4571: 95 producers seen by the declaration form, TWELVE
            // invisible to it -- MOTION_WGSL, ACCUMULATE_WGSL, RING_PUSH_WGSL, SHADING_SHIFT_WGSL, RIDGE_WGSL,
            // FIELD_RIDGE_WGSL, COHERENT_RIDGE_WGSL, LUMA_WGSL, DISOCCLUSION_WGSL, RECTIFY_WGSL, YCOCG_WGSL and
            // RESOLVE_WGSL -- 11% of the tree's WGSL producers outside a census whose entire purpose is to
            // notice absences. RING_FLOOR_WGSL was visible only because it happens to use the other spelling,
            // which is why crossBackend named one kernel of an arc that had added thirteen.
            const reList = /export\s*\{([^}]*)\}/g;
            while ((m = reList.exec(src))) for (const part of m[1].split(",")) {
                const name = part.trim().split(/\s+as\s+/).pop().trim();
                if (/Wgsl|WGSL/.test(name)) found.push({ symbol: name, file: rel.replace(/\\/g, "/"), kind: "export" });
            }
        }
    };
    for (const r of roots) walk(r);
    // Exported symbols resolve by their last id segment; files resolve by their whole path, because "filter.wgsl"
    // split on dots is the word "wgsl" and would account for nothing in particular.
    const isFileId = (id) => /\.wgsl$/.test(id);
    const inCorpus = new Set(corpus().filter((c) => !isFileId(c.id)).map((c) => c.id.split(".").pop().replace(/\+.*$/, "")));
    const inExcluded = new Set(EXCLUDED.filter((e) => !isFileId(e.id)).map((e) => e.id.split(".").pop()));
    const fileInCorpus = new Set(corpus().filter((c) => isFileId(c.id)).map((c) => c.id));
    const fileInExcluded = new Set(EXCLUDED.filter((e) => isFileId(e.id)).map((e) => e.id));
    return found.map((f) => {
        const where = f.kind === "file"
            ? (fileInCorpus.has(f.file) ? "corpus" : fileInExcluded.has(f.file) ? "excluded" : null)
            : (inCorpus.has(f.symbol) ? "corpus" : inExcluded.has(f.symbol) ? "excluded" : null);
        return { ...f, accounted: where !== null, where };
    });
}

/** Run one corpus entry through both harnesses and compare element for element. */
export async function compare(entry, runBrowser, runNative, runBrowserTex = null, runNativeTex = null) {
    // A texture entry returns `pixels`, a buffer entry returns `values`, and a compileOnly entry returns
    // neither. Dispatching on the entry rather than sniffing the result keeps a missing runner LOUD: asking
    // for a texture comparison without a texture runner refuses instead of silently comparing nothing.
    if (entry.texture) {
        if (!runBrowserTex || !runNativeTex)
            return { id: entry.id, ok: false, reason: "texture entry needs texture runners on both sides" };
        const bt = await runBrowserTex(entry.opts), at = await runNativeTex(entry.opts);
        if (!bt.ok || !at.ok) return { id: entry.id, ok: false, reason: bt.reason || at.reason || "texture run failed" };
        let same = 0, maxAbs = 0, firstDiff = -1;
        for (let i = 0; i < bt.pixels.length; i++) {
            if (bt.pixels[i] === at.pixels[i]) same++;
            else { if (firstDiff < 0) firstDiff = i; maxAbs = Math.max(maxAbs, Math.abs(bt.pixels[i] - at.pixels[i])); }
        }
        return { id: entry.id, ok: true, texture: true, n: bt.pixels.length, same, maxAbs, firstDiff,
                 identical: same === bt.pixels.length,
                 bytesPerRow: bt.bytesPerRow, bytesPerRowNative: at.bytesPerRow, format: bt.format };
    }
    const b = await runBrowser(entry.opts);
    const a = await runNative(entry.opts);
    // A compileOnly entry returns no values. The comparable fact is that BOTH accepted it, and a corpus that
    // silently scored that as "0 of 0 identical" would report a pass for having compared nothing.
    if (entry.compileOnly)
        return { id: entry.id, ok: true, compileOnly: true, n: 0,
                 identical: b.ok === a.ok && b.ok === true,
                 browserOk: b.ok, nativeOk: a.ok,
                 errors: [...(b.errors || []), ...(a.errors || [])] };
    if (!b.ok || !a.ok) return { id: entry.id, ok: false, reason: b.reason || a.reason || "run failed" };
    // *** v4572 -- AND A RUN THAT WROTE NOTHING IS NOT A COMPARISON. *** Both harnesses now fill the
    // read-back with LIVENESS_SENTINEL when the entry supplies no outInit, and report `wroteNothing` when
    // every word of it survives. Without this the loop below scores two untouched buffers as
    // { same: n, identical: true } -- MEASURED at v4572 on a kernel bound so that it wrote to a buffer
    // nobody reads: eight of eight identical, no error on either side, and "no divergence" reported for a
    // result neither backend produced. Agreement between two silences is the cheapest pass there is.
    if (b.wroteNothing || a.wroteNothing)
        return { id: entry.id, ok: false, wroteNothing: true,
                 reason: "the read-back is untouched on " +
                         (b.wroteNothing && a.wroteNothing ? "BOTH backends" : b.wroteNothing ? "the browser" : "the native") +
                         " -- this entry's out buffer is not where its kernel writes, so there is nothing to compare" };
    let same = 0, maxAbs = 0, firstDiff = -1;
    for (let i = 0; i < b.values.length; i++) {
        if (b.values[i] === a.values[i]) same++;
        else { if (firstDiff < 0) firstDiff = i; maxAbs = Math.max(maxAbs, Math.abs(b.values[i] - a.values[i])); }
    }
    return { id: entry.id, ok: true, n: b.values.length, same, maxAbs, firstDiff,
             identical: same === b.values.length };
}
