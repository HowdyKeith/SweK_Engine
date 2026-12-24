#!/usr/bin/env node
// WebGLEngine/tools/ship/rtViewer-selfcheck.mjs
//
// Run: node tools/ship/rtViewer-selfcheck.mjs
//
// Grades render/rtViewer.mjs -- RTX ROUND 3, THE PRESENT PATH. Rounds 1-2 (physics/render/rtPipeline.mjs) gave
// the mesh a BVH and real shading; neither drew a pixel. This wires that kernel, a new running-mean accumulate
// kernel and a new fullscreen-triangle present kernel through gfx/device.js and puts a real GLB on a canvas.
//
// *** SECTION 1 IS A REAL, PRE-EXISTING BUG THIS ROUND FOUND, NOT A ROUND-3 DEFECT. *** rtPipeline.mjs's own
// `import { LCG } from "./pathTracerWgsl.mjs"` made it impossible to import ANYTHING from rtPipeline.mjs, or
// from physics/render/pathTracerGpu.mjs (which it also imports), inside a browser page -- pathTracerWgsl.mjs
// reads furnace.mjs off disk with node:fs to derive LCG, and an ES module runs its whole top level on import,
// so even wanting one field failed with a disk read nobody asked for. Every existing caller of rtPipeline.mjs
// runs in Node (this tree's own gates, always) -- render/rtViewer.mjs is the FIRST to load it from inside a
// real page, and that is what surfaced it. Fixed by moving the two regex parsers into the new, genuinely
// browser-safe physics/render/lcgConstants.mjs, which also freezes the values they produce; section 1 below
// re-derives LCG/EPS the slow (disk-reading) way and asserts the frozen copy still agrees, so a future change
// to furnace.mjs's generator cannot drift silently out from under the frozen numbers the browser gets instead.
//
// *** SECTIONS 3-5 ARE THE FIRST TIME rtPipeline.mjs's bvh WGSL RUNS THROUGH gfx/device.js's NAME-based BINDING
// AT ALL. *** physics/render/rtPipeline-selfcheck.mjs's own runWgslCompute() binds by INDEX and hand-rolls its
// bind groups, bypassing gfx/device.js entirely -- appropriate for kernel correctness, not for proving the
// integration this round adds (device.compute()/classify()/bindByName, the same mechanism every other device-
// backed module in this tree uses). Section 3 proves that integration on a fabricated cube before section 5
// trusts it with a real GLB.
//
// *** WHAT THIS DOES NOT CLAIM. *** That per-frame progressive accumulation is BIT-EXACT against one large-spp
// dispatch of the same total sample count -- it is not (rtViewer.mjs's own header explains why: rngState is
// seeded once per DISPATCH, so N frames of spp=1 walk a different sequence than one frame of spp=N). Section 2
// therefore grades the accumulate kernel's ARITHMETIC in isolation, against fabricated input decoupled from any
// path-tracing noise, which is an exact and total claim about that kernel; section 5's real-mesh render is
// graded only informally (no NaN/Inf, real spatial variance) because there is no oracle for what a path-traced
// picture of a real mesh should look like. Task #99 (a genuine statistical, measured-noise-bound render gate)
// is CLOSED as of RTX round 14 -- section 4f proves two things this comment used to say neither existed: a
// BIT-EXACT check that accumBuf after K real renderFrame() calls equals the hand-computed mean of each call's
// own raw per-frame output (closing the gap between section 2's fabricated-input proof and section 5's purely
// informal real-render sanity check), and a STATISTICAL check (3 measured standard errors, the same technique
// physics/render/rtPipeline-selfcheck.mjs's own statistical gates already use) that K accumulated frames of
// spp=S agree in EXPECTATION with one frame of spp=K*S -- not bit-exactly, which the paragraph above still
// correctly says never holds, but as two unbiased estimators of the same underlying radiance.
//
// SABOTAGE LOG -- each applied to render/rtViewer.mjs, gate run, exit read, file restored byte for byte:
//   A  accumulateWgsl's n replaced with n-1 (an off-by-one on the running-mean denominator)
//        -> exit=1, 4 red, WORSE THAN GUESSED BEFORE RUNNING IT: not just section 2's two fabricated cases
//           (n=1 expected [2,2,2,2], got division by n-1=0; n=4 expected [8,0.5,-3.25,75.5], also wrong) but
//           sections 4 and 5 too -- their FIRST accumulate call is also n=1, so the same n-1=0 division poisons
//           the real-mesh render with NaN/Inf before a single frame is on screen. Written down because the
//           first draft of this log predicted n=1 would pass "by coincidence" without having run it; it did not.
//   B  presentWgsl's index swapped to (x*W+y) instead of (y*W+x) -- a row/column transpose
//        -> exit=1, 1 red: section 3's distinct-per-pixel fixture (a 4x2 frame with no repeated row) reads the
//           wrong pixel at 6 of 8 positions.
//   C  presentWgsl's clamp() removed entirely
//        -> exit=0, 0 red: A REAL FINDING, NOT A GAP IN THE GATE. rgba8unorm is the render target's format
//           (gfx/device.js's own `fmt`), and WebGPU converts an out-of-[0,1] float to that format by CLAMPING
//           at the API level regardless of what the shader does -- section 3's fixture deliberately includes
//           1.5 and -0.3 to catch a clamp regression, and it is still caught, just one layer down from where
//           the WGSL puts it. The shader-level clamp is therefore belt-and-suspenders against a future present
//           target that is NOT rgba8unorm (an HDR float target would not clamp for free); kept, and this is
//           why removing it is not this section's red.
//   D  RTX round 10 -- makeRtSession's `material` validation throw removed entirely
//        -> exit=1, 1 red: section 1b's own "an unrecognized `material` value throws..." test, by name.
//   E  RTX round 10 -- the default (lambertian) branch's own `rgb: true` flipped to `rgb: false` in its
//      pipelineWgsl() call
//        -> exit=1, 2 red: section 1b's byte-identity check (the direct target), plus section 4b's own
//           "genuinely DIFFERENT from Lambertian" check as a real, traceable cascading effect (the mismatched
//           rgb/uniforms pairing degraded the Lambertian control render itself, not a false alarm).
//   F  RTX round 11 -- makeRtSession's `sky` validation throw removed entirely
//        -> exit=1, 1 red: section 1b's own "an unrecognized `sky` value throws..." test, by name.
//   G  RTX round 11 -- packAtlasHalfFloat's own toHalf()-based conversion replaced with a wrong ad-hoc
//      fixed-point encoding (`Math.round(x*4096) & 0xFFFF`)
//        -> exit=1, 1 red: section 1b's own packAtlasHalfFloat-vs-captureAtlasHalves codec check, by name --
//           the one check that exists specifically to catch this exact class of bug (see that section's own
//           comment on what it does and does not prove).
//   H  RTX round 11 -- makeRtSession's `envFaceSize` validation guard removed entirely (added after a
//      background adversarial review found this option, unlike `sky`/`material`, had none)
//        -> exit=1, 3 red: section 1b's own three envFaceSize:{0,-4,3.5} tests, each by name.
//   I  RTX round 15 -- makeRtSession's missing-data throw guard (`if (wantsVertexColors && !bvh.vertColors)
//      throw`) removed entirely
//        -> exit=1, 1 red: section 1f's own "vertexColors:true on a mesh with NO per-vertex colour data
//           throws..." test, by name.
//   J  RTX round 15 -- `wantsVertexColors = vertexColors && !isMicrofacet` changed to `wantsVertexColors =
//      vertexColors` (dropping the microfacet-inertness fold-in)
//        -> exit=1, 1 red: section 1f's own "vertexColors:true is a harmless NO-OP under material:
//           \"microfacet\"..." test, by name.
//   K  RTX round 15 -- `vertColorsBuf` still created but the `rtPipe.bind("bvhVertColors", vertColorsBuf)`
//      call removed
//        -> exit=1, 1 red: section 1f's own "and BINDS the real vertColors buffer by NAME..." test, by name --
//           the bind-capture proof this section exists to add over a WGSL-text-only check.
//   L  RTX round 15 -- loadCityBvh's `colors: scene.cols` pass-through reverted to `bvhBuffersFromTriSoup(
//      scene.verts, opts.bvh || {})` (dropping the colors attachment)
//        -> exit=1, but NOT a single targeted red: the whole gate crashes with an uncaught Error, because
//           section 5c calls makeRtSession({vertexColors:true}) against the now-colorless city mesh and the
//           SAME missing-data guard sabotage I above exists to test fires for real (bvh.vertColors is
//           genuinely null). Confirmed non-redundant with section 1f: 1f's own checks build fabricated bvh
//           fixtures directly and never call loadCityBvh() at all, so they cannot see this regression --
//           only section 5c, which drives the real loadCityBvh -> makeRtSession chain, does.
//   M  RTX round 16 -- dragOrbit's own pitchMax default changed from 1.5 to 2.0
//        -> exit=1, 1 red: section 1g's own "dragOrbit clamps pitch at the HIGH boundary (1.5)..." test, by name.
//   N  RTX round 16 -- dollyOrbit's own minScale default changed from 1.2 to 0.8
//        -> exit=1, 1 red: section 1g's own "dollyOrbit clamps at the NEAR boundary (bounds.radius * 1.2)..." test, by name.
//   O  RTX round 16 -- rtx-viewer.html's own pointermove handler reverted to its pre-round-16 inline formula
//      (no longer calling dragOrbit)
//        -> exit=1, 1 red: section 6's own "the page imports dragOrbit/dollyOrbit and its own pointermove/wheel
//           handlers actually CALL them..." test, by name -- confirmed non-redundant with section 1g: 1g only
//           calls dragOrbit/dollyOrbit directly, never reads rtx-viewer.html at all, so it cannot see the page
//           itself silently keeping a second, un-gated copy of the same arithmetic.
//   P  RTX round 16 -- rtx-viewer.html's own wheel handler reverted the same way (no longer calling dollyOrbit)
//        -> exit=1, 1 red: the SAME section 6 test as sabotage O, by name -- one combined check covers both
//           halves of the page's own wiring, not two separate ones.
//   Q  RTX round 17 -- materialTableFromCodes()'s own ascending-code sort removed (`.sort((a,b)=>a-b)` dropped,
//      leaving first-seen order)
//        -> exit=1, 2 red: section 1h's own "materialIndex compacts... in ASCENDING CODE order" test (by name)
//           AND its own "every record is hit:lambertian with the SAME albedo..." test -- a real, traceable
//           cascading effect (first-seen compaction reorders `records` itself, not just `materialIndex`).
//   R  RTX round 17 -- makeRtSession's meshMaterials missing-data throw guard removed entirely
//        -> exit=1, 1 red: section 1i's own "meshMaterials:true on a mesh with NO per-triangle material table
//           throws..." test, by name.
//   S  RTX round 17 -- `wantsMeshMaterials = meshMaterials && !isMicrofacet` changed to `wantsMeshMaterials =
//      meshMaterials` (dropping the microfacet fold-in)
//        -> exit=1, 1 red: section 1i's own "meshMaterials:true is a harmless NO-OP under material:
//           \"microfacet\"..." test, by name.
//   T  RTX round 17 -- the `rtPipe.bind("bvhSbt", meshSbtBuf)` call removed (matIdxBuf still bound)
//        -> exit=1, 1 red: section 1i's own "and BINDS the real matIndex/meshSbt buffers by NAME..." test, by
//           name -- the one check that exists specifically to prove BOTH buffers were actually bound, not
//           merely that the right WGSL text was generated.
//   U  RTX round 17 -- loadCityBvh's own `materialIndex` pass-through removed (reverted to `{colors: scene.cols,
//      ...(opts.bvh || {})}` alone)
//        -> exit=1, but NOT a single targeted red: the whole gate crashes with an uncaught Error, because
//           section 5d calls makeRtSession({meshMaterials:true}) against the now-matIndex-less city mesh and
//           the SAME missing-data guard sabotage R above exists to test fires for real (bvh.matIndex is
//           genuinely null). Confirmed non-redundant with section 1i: 1i's own checks build fabricated bvh
//           fixtures directly and never call loadCityBvh() at all, so they cannot see this regression -- only
//           section 5d, which drives the real loadCityBvh -> makeRtSession chain, does. The SAME non-redundancy
//           shape round 15's own sabotage L already found for vertexColors, confirmed again for meshMaterials.
//   V  RTX round 17 -- rtx-viewer.html's own makeRtSession() call reverted to omit `meshMaterials: MESH_MATERIALS`
//        -> exit=1, 1 red: section 6's own "the page reads a `meshMaterials` URL param..." test, by name.
//
// v4919 -- INSTANCES, THE TREE OVER THEM, THE ANY-HIT CUTOUT (sections 1j, 4g and three rows of 6). Twenty-two plants,
// each applied, the gate run, the exit read, the file restored byte for byte. NONE WENT 0 RED.
//   against render/rtViewer.mjs:
//   V2   each instance's rotation handed to instanceBuffer transposed        -> 7 red: 1j's buffer rows, 4g's nine-against-baked
//   V3   instanceTree ignored, the list always walked                        -> 5 red     V3b  the tree always walked -> 1 red
//   V4   the uniform's instance count one short                              -> 8 red
//   V5   the cutout never reaches the uniforms                               -> 6 red     V5b  its margin halved on the way -> 1 red
//   V6   cutout 0 read as "off"                                              -> 4 red
//   V7   `bounds` always the one mesh's                                      -> 4 red
//   V8   an instance's own albedo ignored                                    -> 1 red     V9   its sbtOffset ignored -> 1 red
//   V10  the meshes not handed to instanceBuffer, so no tree is appended     -> 12 red: the tree then reads past the instances
//   V11  the sceneCapture refusal removed                                    -> 1 red
//   V12  the instance buffer built and never bound                           -> 5 red in 1j, and THE GATE THEN STOPS at section 3-5:
//        gfx/device.js refuses the dispatch by name ("the shader declares storage buffer "bvhInst" ... and nothing was
//        bound to it") and this gate has always thrown when its page fails. Exit 1, and the message is the finding.
//        FIRST RUN OF V12 WAS A THROW INSIDE 1j ITSELF, one red and a TypeError reading `.data` of nothing: the rows read
//        the bound buffer directly. They read it through inst() now, which is empty when nothing is bound.
//   V13  instanceGrid turning the other way                                  -> 1 red: the row that pins one transform to the
//        number, added BEFORE the run because nothing else could see it -- the baked comparison uses the same grid
//   V14  instanceGrid's gap ignored -> 3 red     V15  placedBounds reading only the first instance -> 3 red
//   V16  the light left over the one mesh -> 2 red     V17  microfacet instances packed as lambertian -> 2 red
//   against rtx-viewer.html:
//   P1 the page never passes instances -> 1 red   P2 it frames the one mesh -> 1 red
//   P3 the cutout link drops the instances -> 1 red   P4 it passes cutout as a fixed null -> 1 red
//
// v4925 -- A SECOND MESH, THE ALPHA RULE, THE CAPTURE SKY THROUGH PLACEMENTS (sections 1k, 4h, one row of 6). Nine plants
// against render/rtViewer.mjs and rtx-viewer.html, each restored byte for byte:
//   X1 the capture ignores the cutout -> 2 red        X2 its normal not carried back through the inverse transpose -> 1 red
//   X3 the capture traces only the first placement -> 0 RED AT FIRST: the two placements were one box twice, seen from the
//      side the sun does not light, and faces turned from the sun shade alike whichever mesh they are. The second is the
//      pyramid now, seen from the lit side, and X3 is 1 red.
//   X4 extraMeshes never merged into the buffers -> exit 1 and 0 red AT FIRST: the session threw inside 1k and stopped the
//      gate. The session is built inside a try now and X4 is 1 red, by name.
//   X5 an instance's mesh index not handed to instanceBuffer -> 2 red   X6 alpha written as the cutout rule -> 2 red
//   X7 the capture baked from the one mesh's middle -> 1 red          X8 every mesh centred on the first's centre -> 1 red
//   P1 the page never passes alpha -> 1 red
"use strict";

import { gateReport } from "./gateReport.mjs";
import { webgpuSkipReason, runWgslCompute, runInEngineOrigin } from "./webgpuHarness.mjs";
import * as V from "../../render/rtViewer.mjs";
import * as PTW from "../../physics/render/pathTracerWgsl.mjs";
import { pipelineWgsl, pipelineUniforms, bvhBuffersFromMesh, bvhBuffersFromMeshes, bvhBuffersFromTriSoup, sbtRecord, instanceBuffer, INSTANCE_FLOATS, MESH_META_SLOT, ANYHIT_SLOT, ANY_HIT_SHADERS, EPS } from "../../physics/render/rtPipeline.mjs";
import { captureAtlasHalves, captureBaseCubemap, packCapturedAtlas } from "../../physics/render/specularProbeCapture.mjs";
import { fromHalf } from "../../text/slugAtlas.js";
import { GLBParser } from "../../gpu/GLBParser.js";
import { PALETTE } from "../../world/chunkMesherCore.js";
import { meshTriples } from "../../physics/splat/splatMesh.mjs";
import { triNormal } from "../../mesh/meshBVH.mjs";
import { faceTexelDir } from "../../render/cubeBake.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const REPORT = gateReport("tools/ship/rtViewer-selfcheck.mjs");
const REPORT_ROWS = [];

let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const say = (m) => console.log("  ----  " + m);
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");

// ---- 1. THE PORTABILITY FINDING -- lcgConstants.mjs's frozen values against the live, disk-reading source ----
console.log("1. THE BROWSER-SAFE LCG COPY, RE-CHECKED AGAINST THE REAL DISK READ");
{
    const liveLcg = PTW.parseLcg(), liveEps = PTW.parseEps();
    const { LCG: frozenLcg, EPS: frozenEps } = await import("../../physics/render/lcgConstants.mjs");
    say(`frozen LCG=${JSON.stringify(frozenLcg)} EPS=${frozenEps}; live (disk-read) LCG=${JSON.stringify(liveLcg)} EPS=${liveEps}`);
    ok("!! lcgConstants.mjs's frozen LCG matches a fresh parse of furnace.mjs off disk",
        frozenLcg.mul === liveLcg.mul && frozenLcg.inc === liveLcg.inc && frozenLcg.div === liveLcg.div,
        `frozen ${JSON.stringify(frozenLcg)} vs live ${JSON.stringify(liveLcg)} -- if these disagree, furnace.mjs's ` +
        "generator moved and lcgConstants.mjs's browser-safe copy was not updated to match");
    ok("!! and its frozen EPS matches a fresh parse of occlusion.mjs off disk",
        frozenEps === liveEps, `frozen ${frozenEps} vs live ${liveEps}`);
    ok("rtPipeline.mjs and pathTracerGpu.mjs both import LCG from lcgConstants.mjs, not pathTracerWgsl.mjs",
        /from ["']\.\/lcgConstants\.mjs["']/.test(read("physics/render/rtPipeline.mjs")) &&
        /from ["']\.\/lcgConstants\.mjs["']/.test(read("physics/render/pathTracerGpu.mjs")),
        "importing from pathTracerWgsl.mjs directly would reintroduce the node:fs chain this round removed");
    ok("pathTracerWgsl.mjs's own LCG/EPS are unchanged in VALUE by the refactor (still the disk-reading path)",
        PTW.LCG.mul === liveLcg.mul && PTW.EPS === liveEps,
        "every one of pathTracerWgsl.mjs's 11 other importers gets exactly the values it always got");
}

// ---- 1b. RTX ROUND 10 -- makeRtSession's OWN GENERATED WGSL, BY `material`, AGAINST pipelineWgsl() DIRECTLY ----
// No GPU needed: `device` is a stub that only RECORDS what makeRtSession() passes to device.compute(), so this
// checks the exact JS-level option-passing this round adds, decoupled from whether a real device is present.
console.log("\n1b. RTX ROUND 10 -- makeRtSession's material OPTION, AGAINST pipelineWgsl() DIRECTLY (NO GPU NEEDED)");
{
    const fakeMesh = {
        bvh: { nodeCount: 1, triCount: 1, bounds: new Float32Array(6), meta: new Float32Array(4),
                order: new Uint32Array(1), tris: new Float32Array(9) },
        bounds: { center: [0, 0, 0], radius: 1 }, vertexCount: 3, triangleCount: 1,
    };
    const stubDevice = () => {
        const wgsls = [];
        return { wgsls, device: {
            compute({ wgsl }) { wgsls.push(wgsl); return { bind() {}, bindTexture() {} }; },
            buffer() { return { write() {}, destroy() {} }; },
            texture() { return { destroy() {} }; },
            pipeline() { return {}; },
        } };
    };

    const d1 = stubDevice();
    V.makeRtSession(d1.device, { mesh: fakeMesh, w: 4, h: 4 });
    ok("!! material OMITTED (default) generates BYTE-IDENTICAL WGSL to pipelineWgsl({bvh:true,rgb:true,gradient:true})",
        d1.wgsls[0] === pipelineWgsl({ bvh: true, rgb: true, gradient: true }),
        "the same opt-in rule every prior rtPipeline option already holds to -- a page that never passes `material` " +
        "must render exactly as it did before this round existed, verified by direct string equality, not assumed");

    const d2 = stubDevice();
    V.makeRtSession(d2.device, { mesh: fakeMesh, w: 4, h: 4, material: "microfacet" });
    ok("!! material:\"microfacet\" generates BYTE-IDENTICAL WGSL to pipelineWgsl({bvh:true,gradient:true,microfacet:\"bsdf\",msComp:true})",
        d2.wgsls[0] === pipelineWgsl({ bvh: true, gradient: true, microfacet: "bsdf", msComp: true }),
        "proves makeRtSession's own microfacet branch calls pipelineWgsl with exactly the options its own doc " +
        "claims (unconditional msComp, no rgb), not just similar-looking ones");

    ok("an unrecognized `material` value throws rather than silently falling back to lambertian",
        (() => { try { V.makeRtSession(stubDevice().device, { mesh: fakeMesh, w: 4, h: 4, material: "mirror" }); return false; }
                 catch (e) { return /material must be/.test(e.message); } })(),
        "a typo in a future caller's `material` string should fail loud, not silently render Lambertian");

    // ---- RTX ROUND 11 -- `sky`, the SAME no-GPU option-passing check extended to envMap. ----
    const d3 = stubDevice();
    V.makeRtSession(d3.device, { mesh: fakeMesh, w: 4, h: 4, sky: "envMap" });
    ok("!! sky:\"envMap\" (material omitted) generates BYTE-IDENTICAL WGSL to pipelineWgsl({bvh:true,rgb:true,gradient:false,envMap:true})",
        d3.wgsls[0] === pipelineWgsl({ bvh: true, rgb: true, gradient: false, envMap: true }),
        "proves sky:\"envMap\" actually turns gradient OFF and envMap ON in the generated text, not merely accepted as an option with no effect");

    const d4 = stubDevice();
    V.makeRtSession(d4.device, { mesh: fakeMesh, w: 4, h: 4, material: "microfacet", sky: "envMap" });
    ok("!! material:\"microfacet\" + sky:\"envMap\" together generate BYTE-IDENTICAL WGSL to pipelineWgsl({bvh:true,gradient:false,microfacet:\"bsdf\",msComp:true,envMap:true})",
        d4.wgsls[0] === pipelineWgsl({ bvh: true, gradient: false, microfacet: "bsdf", msComp: true, envMap: true }),
        "the two toggles are orthogonal -- envMap composes with microfacet+msComp exactly as pipelineWgsl() itself allows (it throws only on envMap+gradient together), proven here rather than assumed from the option names alone");

    ok("an unrecognized `sky` value throws rather than silently falling back to gradient",
        (() => { try { V.makeRtSession(stubDevice().device, { mesh: fakeMesh, w: 4, h: 4, sky: "hdri" }); return false; }
                 catch (e) { return /sky must be/.test(e.message); } })(),
        "a typo in a future caller's `sky` string should fail loud, not silently render the gradient");

    // *** A BACKGROUND ADVERSARIAL REVIEW FOUND `envFaceSize` HAD NO GUARD, UNLIKE ITS SIBLING OPTIONS. ***
    // roughness/ior merely produce a numerically implausible but still well-formed material at any value; a
    // degenerate envFaceSize (0, negative, non-integer) instead produces a zero-length or ragged atlas with no
    // thrown error anywhere in captureBaseCubemap/packSpecularAtlas, which device.texture() then accepts with
    // no SYNCHRONOUS failure either -- confirmed by direct trace before this guard was added, not assumed.
    for (const bad of [0, -4, 3.5]) {
        ok(`envFaceSize:${bad} throws rather than silently baking a zero-length or ragged atlas`,
            (() => { try { V.makeRtSession(stubDevice().device, { mesh: fakeMesh, w: 4, h: 4, sky: "envMap", envFaceSize: bad }); return false; }
                     catch (e) { return /envFaceSize must be/.test(e.message); } })(),
            "a degenerate face size has no synchronous failure anywhere downstream of this guard -- device.texture() " +
            "accepts a 0 or negative width/height with no thrown error (WebGPU's own dimension validation is async)");
    }
    ok("envFaceSize is NOT checked when sky is \"gradient\" -- the option is meaningless there, not a caller mistake",
        (() => { try { V.makeRtSession(stubDevice().device, { mesh: fakeMesh, w: 4, h: 4, envFaceSize: -1 }); return true; }
                 catch (e) { return false; } })(),
        "a caller who never asks for envMap should not be penalized for a leftover or irrelevant envFaceSize value");

    // ---- RTX ROUND 11 -- packAtlasHalfFloat()'s OWN APPLICATION of the half-float codec, checked against a
    // SEPARATE call site (captureAtlasHalves(), physics/render/specularProbeCapture.mjs) that applies the
    // IDENTICAL toHalf/fromHalf (text/slugAtlas.js) to the same atlas -- NOT an independently-implemented
    // codec. *** CORRECTED HERE AFTER A BACKGROUND ADVERSARIAL REVIEW FOUND THE ORIGINAL WORDING OVERCLAIMED
    // EXACTLY THAT. *** captureAtlasHalves() computes fromHalf(toHalf(x)) with the SAME imported functions
    // packAtlasHalfFloat() uses, so this is the same deterministic expression evaluated by two independent call
    // sites, not two different codecs cross-checked -- said plainly rather than left as the misleading original
    // claim. What it DOES still prove, and is the only thing it needs to: packAtlasHalfFloat() applies toHalf()
    // to the right values, at the right indices, over the right length -- a wrong scale, a channel swap, a
    // transposed index, or a length mismatch would diverge from captureAtlasHalves()'s own separate call even
    // though both ultimately call the identical toHalf(), exactly what the sabotage log above (entry G) demonstrates.
    // Baked at DEFAULT_ENV_FACE_SIZE (the SAME size makeRtSession's own production path uses), not an
    // arbitrary smaller size, so the reported texel-channel count matches what a real session actually bakes
    // (also corrected here: an earlier draft used a hardcoded 8, which does not match either the production
    // path or the number this round's own backlog entry cites). ----
    {
        const capture = captureBaseCubemap(V.envRadianceOf, [0, 0, 0], V.DEFAULT_ENV_FACE_SIZE);
        const atlas = packCapturedAtlas(capture);
        const half = V.packAtlasHalfFloat(atlas);
        const quantized = captureAtlasHalves(atlas);
        let mismatches = 0;
        for (let i = 0; i < half.length; i++) if (fromHalf(half[i]) !== quantized.data[i]) mismatches++;
        say(`packAtlasHalfFloat vs captureAtlasHalves (DEFAULT_ENV_FACE_SIZE=${V.DEFAULT_ENV_FACE_SIZE}): ${mismatches} of ${half.length} texel-channels mismatched`);
        ok("!! packAtlasHalfFloat() applies the SAME toHalf/fromHalf codec captureAtlasHalves() independently calls on the SAME atlas",
            half.length === atlas.data.length && mismatches === 0,
            "a wrong scale, a channel swap, a wrong index, or a length mismatch in packAtlasHalfFloat's own loop " +
            "would diverge from captureAtlasHalves()'s own separate call even though both reach the identical " +
            "toHalf() underneath -- NOT a comparison against a differently-implemented codec (both use text/" +
            "slugAtlas.js's own toHalf/fromHalf), said plainly after a review found the original wording here " +
            "implied otherwise; the sabotage log above (entry G) shows this still catches exactly the bug class it exists for");
    }
}

// ---- 1c. RTX ROUND 12 -- makeRtSession's `direct` OPTION, AGAINST pipelineWgsl() DIRECTLY (NO GPU NEEDED) ----
console.log("\n1c. RTX ROUND 12 -- makeRtSession's `direct` OPTION, AGAINST pipelineWgsl() DIRECTLY (NO GPU NEEDED)");
{
    const fakeMesh = {
        bvh: { nodeCount: 1, triCount: 1, bounds: new Float32Array(6), meta: new Float32Array(4),
                order: new Uint32Array(1), tris: new Float32Array(9) },
        bounds: { center: [0, 0, 0], radius: 1 }, vertexCount: 3, triangleCount: 1,
    };
    const stubDevice = () => {
        const wgsls = [];
        return { wgsls, device: {
            compute({ wgsl }) { wgsls.push(wgsl); return { bind() {}, bindTexture() {} }; },
            buffer() { return { write() {}, destroy() {} }; },
            texture() { return { destroy() {} }; },
            pipeline() { return {}; },
        } };
    };

    const d1 = stubDevice();
    V.makeRtSession(d1.device, { mesh: fakeMesh, w: 4, h: 4, material: "microfacet", direct: "nee" });
    ok("!! material:\"microfacet\" + direct:\"nee\" generates BYTE-IDENTICAL WGSL to pipelineWgsl({bvh:true,gradient:true,microfacet:\"nee\",msComp:true})",
        d1.wgsls[0] === pipelineWgsl({ bvh: true, gradient: true, microfacet: "nee", msComp: true }),
        "proves `direct` actually reaches pipelineWgsl's own `microfacet` option (round 8's three-way NEE/MIS technique), not merely accepted with no effect");

    const d2 = stubDevice();
    V.makeRtSession(d2.device, { mesh: fakeMesh, w: 4, h: 4, material: "microfacet", direct: "mis" });
    ok("!! material:\"microfacet\" + direct:\"mis\" generates BYTE-IDENTICAL WGSL to pipelineWgsl({bvh:true,gradient:true,microfacet:\"mis\",msComp:true})",
        d2.wgsls[0] === pipelineWgsl({ bvh: true, gradient: true, microfacet: "mis", msComp: true }),
        "the same proof for the MIS technique specifically, not just NEE");

    const d3 = stubDevice();
    V.makeRtSession(d3.device, { mesh: fakeMesh, w: 4, h: 4, material: "microfacet" });
    ok("!! direct OMITTED (default \"bsdf\") under material:\"microfacet\" is BYTE-IDENTICAL to round 10's own shipped default",
        d3.wgsls[0] === pipelineWgsl({ bvh: true, gradient: true, microfacet: "bsdf", msComp: true }),
        "round 10's own already-shipped default behaviour must not change just because this round added a new, " +
        "unrelated-when-omitted option -- verified by direct string equality, not assumed");

    for (const dv of ["nee", "mis"]) {
        const d4 = stubDevice();
        V.makeRtSession(d4.device, { mesh: fakeMesh, w: 4, h: 4, material: "lambertian", direct: dv });
        ok(`!! direct:"${dv}" is a harmless NO-OP under material:"lambertian" -- same WGSL as if direct had been omitted entirely`,
            d4.wgsls[0] === pipelineWgsl({ bvh: true, rgb: true, gradient: true }),
            "plain Lambertian's own `nee` option (physics/render/rtPipeline.mjs) is a boolean with no MIS mode at all -- " +
            "a genuinely different, larger design fork this round does not take (see render/rtViewer.mjs's own doc) -- " +
            `so direct:"${dv}" is accepted-but-inert here, the same shape roughness/ior already have under material:"lambertian", ` +
            "confirmed by direct string equality rather than merely asserted to be harmless -- checked for BOTH non-default " +
            "values, not just \"nee\", since an adversarial review found the first draft only ever checked one");
    }

    ok("an unrecognized `direct` value throws rather than silently falling back to bsdf",
        (() => { try { V.makeRtSession(stubDevice().device, { mesh: fakeMesh, w: 4, h: 4, direct: "path" }); return false; }
                 catch (e) { return /direct must be/.test(e.message); } })(),
        "a typo in a future caller's `direct` string should fail loud, not silently render bsdf-only");

    // *** THE LIGHT ITSELF: sbt gains exactly one record, and ONLY when direct!=="bsdf" AND material is
    // "microfacet" -- checked directly against makeRtSession's own real pipelineUniforms() call, not just
    // inferred from the WGSL text (which says nothing about the SCENE's own contents). ***
    const capturedUniforms = [];
    const uniformsProbe = () => {
        const dev = stubDevice().device;
        dev.buffer = (d) => ({ write: (data) => { if (d && d.usage === "uniform" && data && data.length === 96) capturedUniforms.push(data); }, destroy() {} });
        // uBuf.write() (the call this probe cares about) runs synchronously BEFORE renderFrame() ever reaches
        // device.frame() -- this stub only needs to exist and not throw, never actually dispatch anything.
        dev.frame = () => null;
        return dev;
    };
    ok("direct:\"bsdf\" (the default) adds NO light -- sbt stays empty even under material:\"microfacet\"",
        (() => { const s = V.makeRtSession(uniformsProbe(), { mesh: fakeMesh, w: 4, h: 4, material: "microfacet" });
                 s.renderFrame({ w: 4, h: 4, eye: [0, 0, 4], look: [0, 0, 0], up: [0, 1, 0], fovDeg: 30 }, { offscreen: true });
                 return capturedUniforms.length === 1 && capturedUniforms[0][4 + 3] === 0; })(),
        "U[1].w carries sbt.length (rtPipeline.mjs's own packing) -- must read 0 when direct is left at its default, " +
        "the scene-level half of the byte-identity claim above (WGSL text alone says nothing about what is IN the scene)");
    capturedUniforms.length = 0;
    ok("!! direct:\"nee\" adds EXACTLY ONE light record -- sbt.length reads 1, not silently 0 or more than 1",
        (() => { const s = V.makeRtSession(uniformsProbe(), { mesh: fakeMesh, w: 4, h: 4, material: "microfacet", direct: "nee" });
                 s.renderFrame({ w: 4, h: 4, eye: [0, 0, 4], look: [0, 0, 0], up: [0, 1, 0], fovDeg: 30 }, { offscreen: true });
                 return capturedUniforms.length === 1 && capturedUniforms[0][4 + 3] === 1; })(),
        "proves the light this round adds is actually reaching pipelineUniforms's own sbt array, not just built and discarded");

    // *** THE LIGHT RECORD'S OWN CONTENTS -- an adversarial review found sbt.length alone proves a record was
    // added, not that it is the RIGHT record: a wrong position, radius or emit would sail through every check
    // above unnoticed. rtPipeline.mjs's own pipelineUniforms() packs sbt[0]'s centre/radius at flat index
    // (8+0)*4=32..35 and sbtRecordFloats(r,{rgb:false}) -- [hitType,albedo,emit,ior] for a non-microfacet
    // record -- at (16+0)*4=64..67 (both read directly off rtPipeline.mjs's source, not guessed), so this
    // reads the SAME uniform buffer the sbt.length checks above already capture, no new probe machinery needed.
    capturedUniforms.length = 0;
    {
        const s = V.makeRtSession(uniformsProbe(), { mesh: fakeMesh, w: 4, h: 4, material: "microfacet", direct: "nee" });
        s.renderFrame({ w: 4, h: 4, eye: [0, 0, 4], look: [0, 0, 0], up: [0, 1, 0], fovDeg: 30 }, { offscreen: true });
        const u = capturedUniforms[0];
        const expectCentre = [fakeMesh.bounds.center[0], fakeMesh.bounds.center[1] + fakeMesh.bounds.radius * V.DEFAULT_LIGHT_OFFSET_SCALE, fakeMesh.bounds.center[2]];
        const expectRadius = fakeMesh.bounds.radius * V.DEFAULT_LIGHT_RADIUS_SCALE;
        const close = (a, b) => Math.abs(a - b) < 1e-5;
        ok("!! the packed LIGHT RECORD ITSELF -- not just sbt.length -- carries the right position, radius, hit-type and emit",
            !!u && close(u[32], expectCentre[0]) && close(u[33], expectCentre[1]) && close(u[34], expectCentre[2]) &&
            close(u[35], expectRadius) && u[64] === 0 && close(u[66], V.DEFAULT_LIGHT_EMIT),
            `expected centre ${JSON.stringify(expectCentre)} radius ${expectRadius} hitType 0 (lambertian) emit ${V.DEFAULT_LIGHT_EMIT} -- ` +
            `got centre [${u ? [u[32], u[33], u[34]] : "?"}] radius ${u ? u[35] : "?"} hitType ${u ? u[64] : "?"} emit ${u ? u[66] : "?"} -- ` +
            "a wrong scale constant, a swapped axis, or a wrong emit value would diverge here even though sbt.length alone would still read 1");
    }
}

// ---- 1d. RTX ROUND 13 -- makeRtSession's `sky:"sceneCapture"` AND makeSceneRadianceOf() DIRECTLY (NO GPU) ----
console.log("\n1d. RTX ROUND 13 -- sky:\"sceneCapture\" AND makeSceneRadianceOf(), AGAINST pipelineWgsl() AND A REAL BVH (NO GPU NEEDED)");
{
    const fakeMesh = {
        bvh: { nodeCount: 1, triCount: 1, bounds: new Float32Array(6), meta: new Float32Array(4),
                order: new Uint32Array(1), tris: new Float32Array(9) },
        bounds: { center: [0, 0, 0], radius: 1 }, vertexCount: 3, triangleCount: 1,
    };
    const stubDevice = () => {
        const wgsls = [];
        return { wgsls, device: {
            compute({ wgsl }) { wgsls.push(wgsl); return { bind() {}, bindTexture() {} }; },
            buffer() { return { write() {}, destroy() {} }; },
            texture() { return { destroy() {} }; },
            pipeline() { return {}; },
        } };
    };

    // *** A REAL, TRACEABLE BVH, NOT `fakeMesh` -- `sky:"sceneCapture"` actually BAKES an atlas at session
    // creation (captureBaseCubemap calls makeSceneRadianceOf's own radianceOf function once per texel,
    // synchronously, even under a stub device), unlike `sky:"envMap"`, whose envRadianceOf never touches its
    // `mesh` argument at all -- `fakeMesh`'s own bvh field has no real MeshBVH instance for raycastFirst() to
    // call, so it would throw here even though it works fine for every OTHER option this file stubs with it.
    const cubePositions = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
    const cubeIndices = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,5,4],[0,1,5],[3,6,2],[3,7,6],[0,7,3],[0,4,7],[1,6,5],[1,2,6]];
    const cubeBvh = bvhBuffersFromMesh(cubePositions, cubeIndices, {});
    const cubeMesh = { bvh: cubeBvh, bounds: V.meshBounds(cubeBvh) };

    // *** WGSL TEXT IS BYTE-IDENTICAL TO sky:"envMap" -- ON PURPOSE, AND THAT IS THE POINT OF THIS CHECK. ***
    // sky:"sceneCapture" changes ONLY which JS function bakes the atlas's own CONTENT, never the generated WGSL
    // (both set pipelineWgsl's own envMap:true) -- a WGSL-text comparison alone cannot distinguish the two, the
    // same "scene-level change WGSL text can't see" shape round 12's own light-record probe exists to catch.
    const d1 = stubDevice();
    V.makeRtSession(d1.device, { mesh: cubeMesh, w: 4, h: 4, sky: "sceneCapture" });
    ok("!! sky:\"sceneCapture\" (material omitted) generates BYTE-IDENTICAL WGSL to sky:\"envMap\" (material omitted)",
        d1.wgsls[0] === pipelineWgsl({ bvh: true, rgb: true, gradient: false, envMap: true }),
        "proves sceneCapture reuses envMap's own WGSL path exactly, not a fourth generated shader shape");
    const d2 = stubDevice();
    V.makeRtSession(d2.device, { mesh: cubeMesh, w: 4, h: 4, material: "microfacet", sky: "sceneCapture", direct: "nee" });
    ok("!! sky:\"sceneCapture\" composes with material:\"microfacet\"+direct:\"nee\" exactly like sky:\"envMap\" does",
        d2.wgsls[0] === pipelineWgsl({ bvh: true, gradient: false, microfacet: "nee", msComp: true, envMap: true }),
        "the three sky/material/direct toggles stay orthogonal with a third sky value added, not just with two");

    ok("an unrecognized `sky` value still throws (now that \"sceneCapture\" is a third valid value, not merely two)",
        (() => { try { V.makeRtSession(stubDevice().device, { mesh: fakeMesh, w: 4, h: 4, sky: "hdri" }); return false; }
                 catch (e) { return /sky must be/.test(e.message); } })(),
        "widening the valid set from two values to three must not widen it to \"anything not gradient/envMap\"");

    // *** THE BAKE POSITION GENUINELY TRACKS mesh.bounds.center -- NOT A FIXED CONSTANT -- PROVEN AT THE REAL
    // makeRtSession WIRING LEVEL, NOT JUST INSIDE makeSceneRadianceOf() IN ISOLATION. *** An adversarial review
    // found `cubeMesh` above is centred at the ORIGIN (its own [-1,1] geometry), so a bug where the bake position
    // was silently left hardcoded at [0,0,0] instead of actually reading mesh.bounds.center would be numerically
    // INDISTINGUISHABLE from the correct wiring for this one fixture -- every check above and below this comment
    // would still pass. *** A first draft of this fix compared a TRANSLATED cube's atlas against the untranslated
    // one and found them ALWAYS byte-identical -- not a bug in the wiring, a flawed test: translating the WHOLE
    // mesh (and therefore its bounds.center, and therefore the real bake position right along with it) preserves
    // every ray's geometry relative to its own capture point, so the two bakes are mathematically forced to agree
    // regardless of whether bounds.center is genuinely being read. *** Fixed by comparing the REAL session-wired
    // atlas for an off-centre mesh against what captureBaseCubemap would have produced for that SAME mesh at a
    // HARDCODED [0,0,0] instead -- the actual failure mode a "forgot to wire bounds.center" bug would produce.
    const texturedDevice = () => {
        let data = null;
        return { getData: () => data, device: {
            compute({ wgsl }) { return { bind() {}, bindTexture() {} }; },
            buffer() { return { write() {}, destroy() {} }; },
            texture(desc) { data = desc && desc.data; return { destroy() {} }; },
            pipeline() { return {}; },
        } };
    };
    const translatedPositions = cubePositions.map((p) => [p[0] + 3, p[1] + 4, p[2] + 5]);
    const translatedBvh = bvhBuffersFromMesh(translatedPositions, cubeIndices, {});
    const translatedMesh = { bvh: translatedBvh, bounds: V.meshBounds(translatedBvh) };
    const t2 = texturedDevice();
    V.makeRtSession(t2.device, { mesh: translatedMesh, w: 4, h: 4, sky: "sceneCapture" });
    const realAtlasBytes = t2.getData();
    const hardcodedOriginCapture = packCapturedAtlas(captureBaseCubemap(V.makeSceneRadianceOf(translatedMesh), [0, 0, 0], V.DEFAULT_ENV_FACE_SIZE));
    const hardcodedOriginBytes = V.packAtlasHalfFloat(hardcodedOriginCapture);
    ok("!! the REAL session-baked atlas differs from what a HARDCODED-AT-[0,0,0] capture position would have produced " +
        "for the SAME off-centre mesh -- the bake position genuinely reads mesh.bounds.center, not a fixed constant",
        !!realAtlasBytes && realAtlasBytes.length === hardcodedOriginBytes.length &&
        Array.from(realAtlasBytes).some((v, i) => v !== hardcodedOriginBytes[i]),
        `translated cube centre ${JSON.stringify(translatedMesh.bounds.center.map((v) => +v.toFixed(2)))} (far from [0,0,0]) -- ` +
        "identical atlas bytes here would mean the bake position never actually reads mesh.bounds.center at all, a bug the " +
        "cube fixture's own origin-centred geometry (and the earlier, mathematically-flawed pure-translation comparison) cannot otherwise catch");

    // *** makeSceneRadianceOf() ITSELF, AGAINST THE SAME REAL, TRACEABLE CUBE BVH -- THE SAME UNIT CUBE SECTION
    // 4 BELOW USES THROUGH A REAL DEVICE, HERE PROVEN AT THE JS LEVEL FIRST, NO GPU OR BROWSER NEEDED. ***
    const radianceOf = V.makeSceneRadianceOf(cubeMesh);

    const hitPos = [0, 0, 4], hitDir = [0, 0, -1]; // straight at the cube's own +z face -- a guaranteed hit
    const hitColor = radianceOf(hitPos, hitDir);
    const skyForHitRay = V.envRadianceOf(hitPos, hitDir);
    ok("!! a ray aimed straight at the cube's own geometry returns a FINITE, REAL hit color -- not NaN, not the sky fallback",
        hitColor.every((v) => isFinite(v) && v > 0) && hitColor.some((v, i) => Math.abs(v - skyForHitRay[i]) > 1e-6),
        `hit color ${JSON.stringify(hitColor)} vs what envRadianceOf would have returned for the identical (pos,dir) ${JSON.stringify(skyForHitRay)} -- ` +
        "identical values here would mean the ray silently fell through to the sky fallback despite hitting real geometry");

    const missPos = [0, 0, 4], missDir = [0, 1, 0]; // straight up, past the cube entirely -- a guaranteed miss
    const missColor = radianceOf(missPos, missDir);
    const skyForMissRay = V.envRadianceOf(missPos, missDir);
    ok("!! a ray that misses the cube entirely falls back to envRadianceOf(pos,dir) EXACTLY, element-wise",
        missColor.length === skyForMissRay.length && missColor.every((v, i) => v === skyForMissRay[i]),
        `${JSON.stringify(missColor)} vs ${JSON.stringify(skyForMissRay)} -- the miss path must defer to the SAME analytic sky ` +
        "round 11 already shipped, not a second, independently-drifting sky formula");

    // A ray hitting a face more directly aligned with the sun direction should read BRIGHTER than one hitting a
    // face at a shallow/opposed angle -- proves the NdotL shading term actually responds to the hit NORMAL,
    // not a flat constant regardless of which face or angle was hit.
    const frontColor = radianceOf([0, 0, 4], [0, 0, -1]);   // +z face
    const backColor = radianceOf([0, 0, -4], [0, 0, 1]);    // -z face (opposite normal)
    ok("!! shading VARIES by which face/normal was hit -- not a flat constant regardless of geometry",
        Math.abs(frontColor[0] - backColor[0]) > 1e-6,
        `+z face color ${JSON.stringify(frontColor)} vs -z face color ${JSON.stringify(backColor)} -- opposite normals must read ` +
        "differently against a fixed, directional sun term, or the NdotL term this round adds is not actually wired to the hit normal");

    // *** THE SHADING FORMULA'S OWN CONSTANTS, HELD TO A HAND-COMPUTED EXPECTED VALUE -- an adversarial review
    // found the checks above only prove SOME nonzero difference exists, not that the ambient/diffuse mix
    // (0.35 + 0.65*ndotl) or DEFAULT_ALBEDO specifically are what's actually applied; a swap to different
    // constants would still pass every check above. The +z face hit at pos=[0,0,4] is EXACTLY the triangle
    // spanning [4,5,6] (verts 4,5,6 at z=1), whose own cross(e1,e2) normal is [0,0,1] (hand-derivable from the
    // cube's own vertex positions), so ndotl = dot([0,0,1], normalize([0.35,0.55,0.3])) = 0.3/|[0.35,0.55,0.3]|
    // is computable independently of render/rtViewer.mjs's own ENV_SUN_DIR constant (private, not exported --
    // re-derived here from the same [0.35,0.55,0.3] its own doc comment states, not imported). ***
    const sunRaw = [0.35, 0.55, 0.3], sunLen = Math.hypot(sunRaw[0], sunRaw[1], sunRaw[2]);
    const handNdotL = sunRaw[2] / sunLen; // dot([0,0,1], sunRaw/sunLen) collapses to sunRaw[2]/sunLen
    const handShade = 0.35 + 0.65 * handNdotL;
    const handExpected = V.DEFAULT_ALBEDO.map((c) => c * handShade);
    const closeEnough = (a, b) => Math.abs(a - b) < 1e-9;
    ok("!! the +z face's hit color matches 0.35+0.65*ndotl times DEFAULT_ALBEDO, computed BY HAND off this file " +
        "(not by calling triNormal/envRadianceOf again, which would just restate the same formula under test)",
        frontColor.length === handExpected.length && frontColor.every((v, i) => closeEnough(v, handExpected[i])),
        `frontColor ${JSON.stringify(frontColor)} vs hand-computed ${JSON.stringify(handExpected)} (ndotl=${handNdotL.toFixed(6)}, ` +
        "shade=" + handShade.toFixed(6) + ") -- a different ambient/diffuse mix or a non-DEFAULT_ALBEDO base would diverge here " +
        "even though it would still clear the weaker \"some nonzero difference\" checks above");
}

// ---- 1e. RTX ROUND 13 -- THE REAL PAVEMENT-TILE SCENE'S OWN CAPTURE POSITION, AGAINST THE ACTUAL GLB (NO GPU) ----
console.log("\n1e. RTX ROUND 13 -- THE REAL PAVEMENT-TILE GLB'S OWN sky:\"sceneCapture\" HIT/MISS SPLIT (NO GPU NEEDED)");
{
    // *** THE ACTUAL BUG AN ADVERSARIAL REVIEW FOUND: this round's OWN first-draft scratch-verification tested
    // the tile scene against a FABRICATED flat quad, not the real GLB -- and the real pavement.glb is a thin,
    // CLOSED box, so mesh.bounds.center sits inside its own solid interior (measured directly: 1536/1536 hits,
    // 0 misses at bounds.center exactly). DEFAULT_SCENE_CAPTURE_HEIGHT_SCALE was added specifically to fix
    // this -- this section is the permanent gate against the REAL file regressing back to the degenerate case,
    // not a fabricated stand-in that could not have caught the bug in the first place. ***
    const glbBuf = fs.readFileSync(path.join(ENG, "vendor/kenney-city/models/pavement.glb"));
    const parsed = await GLBParser.parse(glbBuf.buffer.slice(glbBuf.byteOffset, glbBuf.byteOffset + glbBuf.byteLength), {});
    const { positions, indices } = meshTriples({ positions: parsed.positions, indices: parsed.indices });
    const tileBvh = bvhBuffersFromMesh(positions, indices, {});
    const tileMesh = { bvh: tileBvh, bounds: V.meshBounds(tileBvh) };
    // *** V.sceneCaptureBakePos(), NOT AN INLINE RE-DERIVATION OF THE FORMULA -- an adversarial review found a
    // first draft of THIS section re-typed "bounds.center + radius*scale" independently of makeRtSession's own
    // copy, so a sabotage of makeRtSession's own bakePos line went undetected (this section's own independently-
    // correct copy still measured a fine hit/miss split, oblivious to what the real session actually did). Fixed
    // by extracting ONE shared, exported sceneCaptureBakePos(mesh) that BOTH makeRtSession and this gate call. ***
    const bakePos = V.sceneCaptureBakePos(tileMesh);
    const radianceOf = V.makeSceneRadianceOf(tileMesh);
    const inst = tileMesh.bvh.bvh;
    let hits = 0, misses = 0, nan = 0;
    const size = 16;
    for (let f = 0; f < 6; f++) for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
        const dir = faceTexelDir(f, i, j, size);
        if (inst.raycastFirst(bakePos[0], bakePos[1], bakePos[2], dir[0], dir[1], dir[2])) hits++; else misses++;
        const c = radianceOf(bakePos, dir);
        if (!c.every((v) => isFinite(v))) nan++;
    }
    const total = hits + misses;
    say(`real pavement.glb: bounds ${JSON.stringify(tileMesh.bounds)}, bake position ${JSON.stringify(bakePos.map((v) => +v.toFixed(4)))}`);
    say(`hit/miss at the REAL bake position: ${hits} hits (${(100 * hits / total).toFixed(1)}%), ${misses} misses (${(100 * misses / total).toFixed(1)}%)`);
    ok("!! the real pavement-tile GLB's own capture position is NOT degenerate -- both real geometry hits AND real sky " +
        "misses, not all-hit (the bug this section exists to catch, since bounds.center EXACTLY was measured all-hit) " +
        "or all-miss (which would mean the offset overshot into open sky, capturing nothing of the tile at all)",
        nan === 0 && hits > total * 0.05 && misses > total * 0.05,
        `${hits}/${total} hit, ${misses}/${total} miss -- either extreme means DEFAULT_SCENE_CAPTURE_HEIGHT_SCALE needs re-tuning ` +
        "against this real file, not that the fabricated-cube fixture in section 1d above happened to look fine");

    // *** THE REAL SESSION, NOT JUST THE SHARED FORMULA CALLED DIRECTLY -- even with sceneCaptureBakePos() single-
    // sourced above, makeRtSession's own bakePos LINE could still be sabotaged to bypass that function entirely
    // (e.g. reverted to bare mesh.bounds.center inline) without this section's own direct call to the same,
    // un-sabotaged function ever noticing. Closes that gap by running the REAL makeRtSession end to end (behind a
    // stub device that captures the packed atlas bytes device.texture() would receive) and confirming it does NOT
    // match what a bounds.center-exactly (the degenerate case) bake would have produced for this SAME real file. ***
    const texturedDevice = () => {
        let data = null;
        return { getData: () => data, device: {
            compute({ wgsl }) { return { bind() {}, bindTexture() {} }; },
            buffer() { return { write() {}, destroy() {} }; },
            texture(desc) { data = desc && desc.data; return { destroy() {} }; },
            pipeline() { return {}; },
        } };
    };
    const realDev = texturedDevice();
    V.makeRtSession(realDev.device, { mesh: tileMesh, w: 4, h: 4, sky: "sceneCapture" });
    const realBytes = realDev.getData();
    const degenerateCapture = packCapturedAtlas(captureBaseCubemap(V.makeSceneRadianceOf(tileMesh), tileMesh.bounds.center, V.DEFAULT_ENV_FACE_SIZE));
    const degenerateBytes = V.packAtlasHalfFloat(degenerateCapture);
    ok("!! makeRtSession's OWN real bake for the real tile mesh differs from what a bounds.center-EXACTLY (the degenerate " +
        "case measured above) bake would have produced -- the SESSION itself applies the height offset, not merely a " +
        "correct formula sitting in this gate unused by makeRtSession's own wiring",
        !!realBytes && realBytes.length === degenerateBytes.length && realBytes.some((v, i) => v !== degenerateBytes[i]),
        "identical bytes here would mean makeRtSession's own bakePos line stopped calling sceneCaptureBakePos() -- " +
        "a regression the check just above this one, which calls sceneCaptureBakePos() directly rather than through " +
        "makeRtSession, cannot see");
}

// ---- 1f. RTX ROUND 15 -- makeRtSession's `vertexColors` OPTION, AGAINST pipelineWgsl() AND A REAL BOUND BUFFER (NO GPU) ----
console.log("\n1f. RTX ROUND 15 -- makeRtSession's `vertexColors` OPTION, AGAINST pipelineWgsl() AND A REAL BOUND BUFFER (NO GPU NEEDED)");
{
    // A real, traceable cube WITH real per-vertex colour data this time -- fakeMesh's own stub bvh has no
    // vertColors for makeRtSession to bind, the same reason section 1d needed a real BVH for sceneCapture.
    const positions = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
    const indices = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,5,4],[0,1,5],[3,6,2],[3,7,6],[0,7,3],[0,4,7],[1,6,5],[1,2,6]];
    const colors = positions.map((_, i) => [i / 8, (7 - i) / 8, 0.5]);
    const cubeBvh = bvhBuffersFromMesh(positions, indices, { colors });
    const cubeMesh = { bvh: cubeBvh, bounds: V.meshBounds(cubeBvh) };
    const noColorBvh = bvhBuffersFromMesh(positions, indices, {});
    const noColorMesh = { bvh: noColorBvh, bounds: V.meshBounds(noColorBvh) };

    const stubDevice = () => {
        const wgsls = [], binds = [];
        return { wgsls, binds, device: {
            compute({ wgsl }) { wgsls.push(wgsl); return { bind(name) { binds.push(name); }, bindTexture() {} }; },
            buffer() { return { write() {}, destroy() {} }; },
            texture() { return { destroy() {} }; },
            pipeline() { return {}; },
        } };
    };

    const d1 = stubDevice();
    V.makeRtSession(d1.device, { mesh: cubeMesh, w: 4, h: 4, vertexColors: true });
    ok("!! vertexColors:true (material omitted) generates BYTE-IDENTICAL WGSL to pipelineWgsl({bvh:true,rgb:true,gradient:true,vertexColors:true})",
        d1.wgsls[0] === pipelineWgsl({ bvh: true, rgb: true, gradient: true, vertexColors: true }),
        "proves vertexColors actually reaches pipelineWgsl's own vertexColors option, not merely accepted with no effect");
    ok("!! and BINDS the real vertColors buffer by NAME (\"bvhVertColors\") -- not just generates the right WGSL text",
        d1.binds.includes("bvhVertColors"),
        `binds captured: ${JSON.stringify(d1.binds)} -- WGSL text alone says nothing about whether the buffer the shader reads from was ever actually bound`);

    const d2 = stubDevice();
    V.makeRtSession(d2.device, { mesh: cubeMesh, w: 4, h: 4 });
    ok("!! vertexColors OMITTED (default false) is BYTE-IDENTICAL to round 10's own shipped default, and does NOT bind bvhVertColors",
        d2.wgsls[0] === pipelineWgsl({ bvh: true, rgb: true, gradient: true }) && !d2.binds.includes("bvhVertColors"),
        "a caller that never asks for vertexColors must render exactly as every round before this one did -- verified by " +
        "direct string equality AND by confirming the buffer this round adds is never bound, not just that the WGSL text matches");

    const d3 = stubDevice();
    V.makeRtSession(d3.device, { mesh: cubeMesh, w: 4, h: 4, material: "microfacet", vertexColors: true });
    ok("!! vertexColors:true is a harmless NO-OP under material:\"microfacet\" -- same WGSL as material:\"microfacet\" alone, and no bind",
        d3.wgsls[0] === pipelineWgsl({ bvh: true, gradient: true, microfacet: "bsdf", msComp: true }) && !d3.binds.includes("bvhVertColors"),
        "rtPipeline.mjs's own pipelineWgsl() throws on vertexColors+!rgb, and rgb is forced false under microfacet (see " +
        "render/rtViewer.mjs's own doc) -- so vertexColors is accepted-but-inert here, the mirror image of the shape " +
        "`direct` already has under material:\"lambertian\", confirmed by direct string equality and an empty bind list");

    ok("!! vertexColors:true on a mesh with NO per-vertex colour data throws, rather than silently rendering flat",
        (() => { try { V.makeRtSession(stubDevice().device, { mesh: noColorMesh, w: 4, h: 4, vertexColors: true }); return false; }
                 catch (e) { return /no per-vertex colour data/.test(e.message); } })(),
        "a caller asking for vertex colours on a mesh that has none (bvh.vertColors is null -- e.g. the live demo's own " +
        "pavement.glb, which has no COLOR_0 accessor) should fail loud, not silently fall back to the flat albedo");
}

console.log("\n1g. RTX ROUND 16 -- dragOrbit/dollyOrbit, rtx-viewer.html's OWN POINTER MATH, HELD TO EXACT ARITHMETIC (NO GPU, NO POINTER NEEDED)");
{
    // The exact inline formula this round replaced (rtx-viewer.html, pre-round-16): yaw += dx*0.006;
    // pitch = clamp(pitch + dy*0.006, 0.05, 1.5); dist = clamp(dist*exp(deltaY*0.001), radius*1.2, radius*20).
    // Pinned here as literal numbers, not by re-deriving them from V.dragOrbit/V.dollyOrbit's own defaults --
    // a sabotage that changes a default AND this test's own expectation together would go undetected otherwise.
    const d1 = V.dragOrbit(0.7, 0.45, 10, -20);
    ok("!! dragOrbit, well inside both clamps: yaw += dx*0.006 exactly, pitch += dy*0.006 exactly",
        d1.yaw === 0.7 + 10 * 0.006 && d1.pitch === 0.45 + -20 * 0.006,
        `got yaw=${d1.yaw}, pitch=${d1.pitch}`);
    const d2 = V.dragOrbit(0, 1.49, 0, 100);
    ok("!! dragOrbit clamps pitch at the HIGH boundary (1.5) rather than overshooting",
        d2.pitch === 1.5, `got pitch=${d2.pitch} for an input that would overshoot to ${1.49 + 100 * 0.006} unclamped`);
    const d3 = V.dragOrbit(0, 0.06, 0, -100);
    ok("!! dragOrbit clamps pitch at the LOW boundary (0.05) rather than undershooting",
        d3.pitch === 0.05, `got pitch=${d3.pitch} for an input that would undershoot to ${0.06 - 100 * 0.006} unclamped`);
    ok("!! dragOrbit's own yaw is NEVER clamped (only sin/cos of it are ever read by orbitEye, so wrapping/clamping " +
        "would be pure overhead, not a correctness requirement)",
        V.dragOrbit(0, 0.4, 1e6, 0).yaw === 1e6 * 0.006, "a huge dx must still move yaw by exactly dx*0.006, unclamped");

    const bounds = { radius: 3.5 };
    const w1 = V.dollyOrbit(5, -50, bounds);
    ok("!! dollyOrbit, well inside both clamps: dist * exp(deltaY*0.001) exactly",
        w1 === 5 * Math.exp(-50 * 0.001), `got ${w1}, expected ${5 * Math.exp(-50 * 0.001)}`);
    ok("!! dollyOrbit clamps at the NEAR boundary (bounds.radius * 1.2) rather than overshooting inward",
        V.dollyOrbit(bounds.radius * 1.2, -1e6, bounds) === bounds.radius * 1.2,
        "a huge negative deltaY (zooming in hard) must stop exactly at radius*1.2, not pass through it");
    ok("!! dollyOrbit clamps at the FAR boundary (bounds.radius * 20) rather than overshooting outward",
        V.dollyOrbit(bounds.radius * 20, 1e6, bounds) === bounds.radius * 20,
        "a huge positive deltaY (zooming out hard) must stop exactly at radius*20, not pass through it");
    ok("!! dollyOrbit's own clamp SCALES with whichever scene is loaded -- a smaller mesh dollies to a smaller range",
        V.dollyOrbit(1000, 1e6, { radius: 0.5 }) === 0.5 * 20 && V.dollyOrbit(1000, 1e6, { radius: 12 }) === 12 * 20,
        "the pavement tile (radius ~0.7) and the city scene (radius ~12) must each clamp against their OWN bounds, " +
        "not a shared constant -- a caller passing the wrong mesh's bounds would silently dolly to the wrong range");

    // Byte-identity against the CURRENT rtx-viewer.html page's own literal formula, re-derived independently in
    // this test rather than by calling V.dragOrbit/V.dollyOrbit again -- catches BOTH sides drifting together.
    const yawOld = 0.7 + 123 * 0.006, pitchOld = Math.max(0.05, Math.min(1.5, 0.45 + -45 * 0.006));
    const dNew = V.dragOrbit(0.7, 0.45, 123, -45);
    ok("!! matches the ORIGINAL inline formula rtx-viewer.html carried before this round, re-derived independently here",
        dNew.yaw === yawOld && dNew.pitch === pitchOld, `dragOrbit ${JSON.stringify(dNew)} vs inline ${JSON.stringify({ yaw: yawOld, pitch: pitchOld })}`);
    const distOld = Math.max(3.5 * 1.2, Math.min(3.5 * 20, 8 * Math.exp(77 * 0.001)));
    ok("!! matches the ORIGINAL inline dolly formula, re-derived independently here",
        V.dollyOrbit(8, 77, bounds) === distOld, `dollyOrbit ${V.dollyOrbit(8, 77, bounds)} vs inline ${distOld}`);
}

console.log("\n1h. RTX ROUND 17 -- materialTableFromCodes(), HELD TO EXACT VALUES AGAINST world/chunkMesherCore.js's OWN PALETTE (NO GPU NEEDED)");
{
    // 5 fabricated triangles, codes [3,1,3,5,1] -- distinct codes sorted ASCENDING (not first-seen order) are
    // [1,3,5], so the expected compact index is [1,0,1,2,0], independently re-derived here rather than by
    // calling materialTableFromCodes() a second time.
    const { records, materialIndex } = V.materialTableFromCodes([3, 1, 3, 5, 1]);
    ok("!! materialIndex compacts to 0-based indices in ASCENDING CODE order, one per input triangle",
        materialIndex.length === 5 && Array.from(materialIndex).every((v, i) => v === [1, 0, 1, 2, 0][i]),
        `got ${JSON.stringify(Array.from(materialIndex))}, expected [1,0,1,2,0] -- a first-seen-order compaction ` +
        "would instead give [0,1,0,2,1], a real, distinguishable-by-this-test difference");
    ok("!! exactly one record per DISTINCT code, not one per input triangle",
        records.length === 3, `got ${records.length} records for 5 triangles using 3 distinct codes`);
    ok("!! every record is `hit:\"lambertian\"` with the SAME albedo world/chunkMesherCore.js's own PALETTE " +
        "already gives that code -- not a fabricated or re-derived colour",
        records[0].hit === "lambertian" && records[1].hit === "lambertian" && records[2].hit === "lambertian" &&
        records[0].albedo === PALETTE[1] && records[1].albedo === PALETTE[3] && records[2].albedo === PALETTE[5],
        `record albedos: ${JSON.stringify(records.map((r) => r.albedo))} vs PALETTE[1,3,5]: ${JSON.stringify([PALETTE[1], PALETTE[3], PALETTE[5]])}`);
    ok("!! an UNKNOWN code (no PALETTE entry) falls back to [1,1,1] rather than throwing or reading undefined",
        V.materialTableFromCodes([999]).records[0].albedo.every((c) => c === 1),
        `got ${JSON.stringify(V.materialTableFromCodes([999]).records[0].albedo)} -- matches emitQuad's own ` +
        "PALETTE[absCode] || [1, 1, 1] fallback exactly, the SAME fallback cols already relies on");
}

console.log("\n1i. RTX ROUND 17 -- makeRtSession's `meshMaterials` OPTION, AGAINST pipelineWgsl() AND REAL BOUND BUFFERS (NO GPU NEEDED)");
{
    const positions = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
    const indices = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,5,4],[0,1,5],[3,6,2],[3,7,6],[0,7,3],[0,4,7],[1,6,5],[1,2,6]];
    const records = [sbtRecord({ hit: "lambertian", albedo: [1, 0, 0] }), sbtRecord({ hit: "lambertian", albedo: [0, 1, 0] })];
    const materialIndex = indices.map((_, i) => i % 2);
    const matBvh = bvhBuffersFromMesh(positions, indices, { materialIndex });
    const matMesh = { bvh: matBvh, bounds: V.meshBounds(matBvh), meshRecords: records };
    // fakeMesh's own stub bvh has no matIndex for makeRtSession to bind -- the same reason section 1f needed a
    // real BVH with colors for vertexColors's own missing-data test.
    const noMatBvh = bvhBuffersFromMesh(positions, indices, {});
    const noMatMesh = { bvh: noMatBvh, bounds: V.meshBounds(noMatBvh) };

    const stubDevice = () => {
        const wgsls = [], binds = [];
        return { wgsls, binds, device: {
            compute({ wgsl }) { wgsls.push(wgsl); return { bind(name) { binds.push(name); }, bindTexture() {} }; },
            buffer() { return { write() {}, destroy() {} }; },
            texture() { return { destroy() {} }; },
            pipeline() { return {}; },
        } };
    };

    const d1 = stubDevice();
    V.makeRtSession(d1.device, { mesh: matMesh, w: 4, h: 4, meshMaterials: true });
    ok("!! meshMaterials:true (material omitted) generates BYTE-IDENTICAL WGSL to pipelineWgsl({bvh:true,rgb:true,gradient:true,meshMaterials:true})",
        d1.wgsls[0] === pipelineWgsl({ bvh: true, rgb: true, gradient: true, meshMaterials: true }),
        "proves meshMaterials actually reaches pipelineWgsl's own meshMaterials option, not merely accepted with no effect");
    ok("!! and BINDS the real matIndex/meshSbt buffers by NAME (\"bvhMatIdx\"/\"bvhSbt\") -- not just generates the right WGSL text",
        d1.binds.includes("bvhMatIdx") && d1.binds.includes("bvhSbt"),
        `binds captured: ${JSON.stringify(d1.binds)} -- WGSL text alone says nothing about whether the buffers the shader reads from were ever actually bound`);

    const d2 = stubDevice();
    V.makeRtSession(d2.device, { mesh: matMesh, w: 4, h: 4 });
    ok("!! meshMaterials OMITTED (default false) is BYTE-IDENTICAL to round 16's own shipped default, and does NOT bind bvhMatIdx/bvhSbt",
        d2.wgsls[0] === pipelineWgsl({ bvh: true, rgb: true, gradient: true }) && !d2.binds.includes("bvhMatIdx") && !d2.binds.includes("bvhSbt"),
        "a caller that never asks for meshMaterials must render exactly as every round before this one did -- verified by " +
        "direct string equality AND by confirming the buffers this round adds are never bound, not just that the WGSL text matches");

    const d3 = stubDevice();
    V.makeRtSession(d3.device, { mesh: matMesh, w: 4, h: 4, material: "microfacet", meshMaterials: true });
    ok("!! meshMaterials:true is a harmless NO-OP under material:\"microfacet\" -- same WGSL as material:\"microfacet\" alone, and no bind",
        d3.wgsls[0] === pipelineWgsl({ bvh: true, gradient: true, microfacet: "bsdf", msComp: true }) && !d3.binds.includes("bvhMatIdx") && !d3.binds.includes("bvhSbt"),
        "materialTableFromCodes() only ever builds `hit:\"lambertian\"` records from real PALETTE colour, with no " +
        "roughness/ior to offer a microfacet record (see render/rtViewer.mjs's own doc) -- so meshMaterials is " +
        "accepted-but-inert here, the same shape vertexColors already has, confirmed by direct string equality and an empty bind list");

    ok("!! meshMaterials:true on a mesh with NO per-triangle material table throws, rather than silently rendering one flat material",
        (() => { try { V.makeRtSession(stubDevice().device, { mesh: noMatMesh, w: 4, h: 4, meshMaterials: true }); return false; }
                 catch (e) { return /no per-triangle material table/.test(e.message); } })(),
        "a caller asking for per-triangle materials on a mesh that has none (mesh.meshRecords/bvh.matIndex both null " +
        "-- e.g. the live demo's own pavement tile, which loadMeshBvh() never attaches either for) should fail loud, " +
        "not silently fall back to one flat material");
}

// ---- 1j. v4919 -- instances, the tree over them, and the any-hit cutout: WHAT THE SESSION ASKS THE PIPELINE FOR ----
console.log("\n1j. v4919 -- makeRtSession's `instances`, `instanceTree` AND `cutout`, AGAINST pipelineWgsl(), instanceBuffer() AND pipelineUniforms() (NO GPU NEEDED)");
{
    const P = [[-1,-0.5,-0.3],[1,-0.5,-0.3],[1,0.7,-0.3],[-1,0.7,-0.3],[-1,-0.5,1.5],[1,-0.5,1.5],[1,0.7,1.5],[-1,0.7,1.5]];
    const I = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,5,4],[0,1,5],[3,6,2],[3,7,6],[0,7,3],[0,4,7],[1,6,5],[1,2,6]];
    const bvh = bvhBuffersFromMesh(P, I, { materialIndex: I.map((_, i) => i % 2) });
    const mesh = { bvh, bounds: V.meshBounds(bvh), meshRecords: [sbtRecord({ hit: "lambertian", albedo: [1, 0, 0] }), sbtRecord({ hit: "lambertian", albedo: [0, 1, 0] })] };
    // a device that keeps what it was handed: every compute's text and binds, every buffer's data, every write
    const stub = () => { const wgsls = [], binds = {}, writes = [];
        return { wgsls, binds, writes, device: {
            compute({ wgsl }) { wgsls.push(wgsl); return { bind(name, buf) { binds[name] = buf; }, bindTexture() {} }; },
            buffer(d) { const b = { data: d.data, write(x) { b.data = x; writes.push(x); }, destroy() {} }; return b; },
            texture() { return { destroy() {} }; }, pipeline() { return {}; }, frame() { return null; } } }; };
    const same = (a, b) => !!a && !!b && a.length === b.length && Array.from(a).every((v, i) => Object.is(v, b[i]) || v === b[i]);
    const view = { w: 4, h: 4, ...V.orbitEye({ center: mesh.bounds.center }), fovDeg: 45 };
    const eq = (label, got, want, d) => ok(label, got === want, d);
    // what a session bound as "bvhInst", or an empty array: a session that binds nothing fails its rows and does not throw
    const inst = (x) => (x.binds.bvhInst && x.binds.bvhInst.data) || new Float32Array(0);

    // -- the two helpers, to exact values
    const grid = V.instanceGrid(mesh, 3), gb = V.placedBounds(mesh, grid);
    const det = (m) => m[0] * (m[5] * m[10] - m[6] * m[9]) - m[1] * (m[4] * m[10] - m[6] * m[8]) + m[2] * (m[4] * m[9] - m[5] * m[8]);
    ok(`instanceGrid(mesh, 3) is nine placements, every one rigid and unmirrored (determinant exactly +1), no two alike`,
        grid.length === 9 && grid.every((g) => det(g.transform) === 1) && new Set(grid.map((g) => g.transform.join())).size === 9,
        `determinants: ${grid.map((g) => det(g.transform)).join(" ")}`);
    ok("and the second cell, to the number: a quarter turn carrying +x to -z, about the vertical through the mesh's centre, then 2.5 back along z",
        grid[1].transform.every((v, i) => Math.abs(v - [0, 0, 1, -0.6, 0, 1, 0, 0, -1, 0, 0, -1.9][i]) < 1e-6),
        `[${grid[1].transform.map((v) => +v.toFixed(4)).join(", ")}] -- the direction of the turn is this function's choice, and this row is what holds it`);
    const pitch = 2 * 1.25, cx = 0, cz = 0.6;
    const centres = grid.map((g) => { const m = g.transform; return [m[0] * cx + m[2] * cz + m[3], m[8] * cx + m[10] * cz + m[11]]; });
    ok(`and each carries the mesh's own centre to its cell: pitch ${pitch} (the larger ground extent, 2, and a quarter of it between), centred on the one mesh`,
        centres.every((c, k) => Math.abs(c[0] - (cx + ((k % 3) - 1) * pitch)) < 1e-6 && Math.abs(c[1] - (cz + (Math.floor(k / 3) - 1) * pitch)) < 1e-6),
        `cell centres (x, z): ${centres.map((c) => c.map((v) => +v.toFixed(3)).join(",")).join("  ")}`);
    ok(`placedBounds() of one identity placement is the mesh's own bounds, and of the nine is the box around all of them`,
        same(V.placedBounds(mesh, [{ transform: [1,0,0,0, 0,1,0,0, 0,0,1,0] }]).min, mesh.bounds.min) && same(V.placedBounds(mesh, [{ transform: [1,0,0,0, 0,1,0,0, 0,0,1,0] }]).max, mesh.bounds.max) &&
        Math.abs(gb.min[0] + 3.5) < 1e-6 && Math.abs(gb.max[0] - 3.5) < 1e-6 && Math.abs(gb.min[1] + 0.5) < 1e-6 && Math.abs(gb.max[1] - 0.7) < 1e-6 && Math.abs(gb.min[2] + 2.9) < 1e-6 && Math.abs(gb.max[2] - 4.1) < 1e-6,
        `nine: min ${gb.min.map((v) => +v.toFixed(3))}, max ${gb.max.map((v) => +v.toFixed(3))} -- a quarter-turned copy is 1.8 wide in x where the mesh is 2, so x is set by the unturned ones`);

    // -- instances
    const a = stub(); const sa = V.makeRtSession(a.device, { mesh, w: 4, h: 4, instances: grid }); sa.renderFrame(view);
    eq("*** `instances` generates pipelineWgsl({ bvh, rgb, gradient, instances, instanceTree }) BYTE FOR BYTE -- the tree is the default ***",
        a.wgsls[0], pipelineWgsl({ bvh: true, rgb: true, gradient: true, instances: true, instanceTree: true }));
    const wantBuf = instanceBuffer(grid.map((g) => ({ transform: g.transform, hit: "lambertian", albedo: V.DEFAULT_ALBEDO })), { rgb: true, meshes: bvh });
    ok(`  and binds "bvhInst" to instanceBuffer()'s own ${wantBuf.length} floats -- nine instances of the session's albedo, and the tree behind them`,
        !!a.binds.bvhInst && same(inst(a), wantBuf) && wantBuf.length > 9 * INSTANCE_FLOATS,
        `bound: ${inst(a).length} floats; nine instances alone are ${9 * INSTANCE_FLOATS}`);
    const baseU = { spp: 1, seed: 1, view, eps: EPS, rgb: true };
    ok("  and the uniforms carry the count: pipelineUniforms(..., { bvh: { instanceCount: 9 } }) byte for byte",
        same(a.writes.find((x) => x.length === 96), pipelineUniforms([], { ...baseU, bvh: { nodeCount: bvh.nodeCount, triCount: bvh.triCount, hit: "lambertian", albedo: V.DEFAULT_ALBEDO, instanceCount: 9 } })) &&
        a.writes.find((x) => x.length === 96)[MESH_META_SLOT * 4 + 3] === 9);
    ok("  and the session's `bounds` is placedBounds(), not the one mesh's", same(sa.bounds.min, gb.min) && same(sa.bounds.max, gb.max) && sa.bounds.radius > mesh.bounds.radius * 2,
        `radius ${sa.bounds.radius.toFixed(3)} against the mesh's ${mesh.bounds.radius.toFixed(3)}`);
    const b = stub(); V.makeRtSession(b.device, { mesh, w: 4, h: 4, instances: grid, instanceTree: false });
    ok("`instanceTree: false` walks the LIST -- pipelineWgsl without instanceTree -- over the SAME buffer, tree and all",
        b.wgsls[0] === pipelineWgsl({ bvh: true, rgb: true, gradient: true, instances: true }) && b.wgsls[0] !== a.wgsls[0] && same(inst(b), wantBuf));
    const c = stub(); const sc = V.makeRtSession(c.device, { mesh, w: 4, h: 4 }); sc.renderFrame(view);
    ok("left out, nothing moves: v4918's text, v4918's uniforms, no \"bvhInst\" bound, and `bounds` is the mesh's own",
        c.wgsls[0] === pipelineWgsl({ bvh: true, rgb: true, gradient: true }) && !("bvhInst" in c.binds) && sc.bounds === mesh.bounds &&
        same(c.writes.find((x) => x.length === 96), pipelineUniforms([], { ...baseU, bvh: { nodeCount: bvh.nodeCount, triCount: bvh.triCount, hit: "lambertian", albedo: V.DEFAULT_ALBEDO } })));
    const own = stub(); V.makeRtSession(own.device, { mesh, w: 4, h: 4, instances: [{ transform: grid[0].transform, albedo: [0.1, 0.2, 0.3] }, { transform: grid[1].transform }] });
    ok("an instance that names its own albedo keeps it; one that does not takes the session's",
        same(inst(own), instanceBuffer([{ transform: grid[0].transform, hit: "lambertian", albedo: [0.1, 0.2, 0.3] }, { transform: grid[1].transform, hit: "lambertian", albedo: V.DEFAULT_ALBEDO }], { rgb: true, meshes: bvh })));
    const mm = stub(); V.makeRtSession(mm.device, { mesh, w: 4, h: 4, meshMaterials: true, instances: [{ transform: grid[0].transform }, { transform: grid[1].transform, sbtOffset: 2 }] });
    ok("under meshMaterials an instance's record is an OFFSET into the mesh's table (0 unless it names one), not a material",
        mm.wgsls[0] === pipelineWgsl({ bvh: true, rgb: true, gradient: true, meshMaterials: true, instances: true, instanceTree: true }) &&
        same(inst(mm), instanceBuffer([{ transform: grid[0].transform, sbtOffset: 0 }, { transform: grid[1].transform, sbtOffset: 2 }], { rgb: true, meshes: bvh })) &&
        inst(mm)[12] === 0 && inst(mm)[INSTANCE_FLOATS + 12] === 2);
    const mf = stub(); const smf = V.makeRtSession(mf.device, { mesh, w: 4, h: 4, material: "microfacet", direct: "nee", instances: grid }); smf.renderFrame(view);
    const mfU = mf.writes.find((x) => x.length === 96);
    ok("under the microfacet material every instance carries the session's roughness and ior, in the scalar packing",
        mf.wgsls[0] === pipelineWgsl({ bvh: true, gradient: true, microfacet: "nee", msComp: true, instances: true, instanceTree: true }) &&
        same(inst(mf), instanceBuffer(grid.map((g) => ({ transform: g.transform, hit: "microfacet", roughness: V.DEFAULT_ROUGHNESS, ior: V.DEFAULT_IOR })), { rgb: false, meshes: bvh })));
    ok(`  and the LIGHT stands over the placements, not over the one mesh: centre y ${mfU[8 * 4 + 1].toFixed(3)}, radius ${mfU[8 * 4 + 3].toFixed(3)}`,
        Math.abs(mfU[8 * 4] - gb.center[0]) < 1e-5 && Math.abs(mfU[8 * 4 + 1] - (gb.center[1] + gb.radius * V.DEFAULT_LIGHT_OFFSET_SCALE)) < 1e-4 && Math.abs(mfU[8 * 4 + 3] - gb.radius * V.DEFAULT_LIGHT_RADIUS_SCALE) < 1e-4,
        `the one mesh's would be y ${(mesh.bounds.center[1] + mesh.bounds.radius * V.DEFAULT_LIGHT_OFFSET_SCALE).toFixed(3)}, radius ${(mesh.bounds.radius * V.DEFAULT_LIGHT_RADIUS_SCALE).toFixed(3)} -- inside the grid`);

    // -- cutout
    const k = stub(); const sk = V.makeRtSession(k.device, { mesh, w: 4, h: 4, cutout: 0.12 }); sk.renderFrame(view);
    const kU = k.writes.find((x) => x.length === 96);
    ok("*** `cutout: 0.12` generates pipelineWgsl({ ..., anyHit: true }) and writes the cutout rule and its margin into the any-hit slot ***",
        k.wgsls[0] === pipelineWgsl({ bvh: true, rgb: true, gradient: true, anyHit: true }) && kU[ANYHIT_SLOT * 4] === ANY_HIT_SHADERS.cutout && Math.abs(kU[ANYHIT_SLOT * 4 + 1] - 0.12) < 1e-7 &&
        same(kU, pipelineUniforms([], { ...baseU, bvh: { nodeCount: bvh.nodeCount, triCount: bvh.triCount, hit: "lambertian", albedo: V.DEFAULT_ALBEDO, anyHit: { rule: "cutout", param: 0.12 } } })),
        `slot ${ANYHIT_SLOT}: rule ${kU[ANYHIT_SLOT * 4]}, margin ${kU[ANYHIT_SLOT * 4 + 1]}`);
    const k0 = stub(); const sk0 = V.makeRtSession(k0.device, { mesh, w: 4, h: 4, cutout: 0 }); sk0.renderFrame(view);
    const k0U = k0.writes.find((x) => x.length === 96);
    ok("`cutout: 0` is a VALUE, not \"off\": the stage is compiled in and the rule is cutout with margin 0 -- every triangle all hole",
        k0.wgsls[0] === k.wgsls[0] && k0U[ANYHIT_SLOT * 4] === ANY_HIT_SHADERS.cutout && k0U[ANYHIT_SLOT * 4 + 1] === 0);
    ok("  and left out (or null) the stage is not compiled and the slot is zero", c.writes.find((x) => x.length === 96)[ANYHIT_SLOT * 4] === 0 && !/rtAnyHit/.test(c.wgsls[0]) && /rtAnyHit/.test(k.wgsls[0]));
    const both = stub(); V.makeRtSession(both.device, { mesh, w: 4, h: 4, material: "microfacet", cutout: 0.1, instances: grid });
    ok("all three together, under the microfacet material, are one pipelineWgsl call's text",
        both.wgsls[0] === pipelineWgsl({ bvh: true, gradient: true, microfacet: "bsdf", msComp: true, anyHit: true, instances: true, instanceTree: true }));

    // -- refusals
    const throws = (opts, re) => { try { V.makeRtSession(stub().device, { mesh, w: 4, h: 4, ...opts }); return "did not throw"; } catch (e) { return re.test(e.message) ? true : e.message; } };
    for (const [label, opts, re] of [
        ["an empty `instances` array is refused by name, not drawn as nothing", { instances: [] }, /non-empty array/],
        ["a cutout margin of 0.4 is refused -- at 1/3 the hole is a point", { cutout: 0.4 }, /0 <= m < 1\/3/],
        ["a negative cutout margin is refused", { cutout: -0.1 }, /0 <= m < 1\/3/],
        ["a mirrored instance is refused by instanceBuffer, through the session", { instances: [{ transform: [-1,0,0,0, 0,1,0,0, 0,0,1,0] }] }, /mirrors the mesh/]]) {
        const t = throws(opts, re); ok(label, t === true, t === true ? "" : String(t).slice(0, 120));
    }
    ok("placedBounds() and instanceGrid() refuse what they cannot place", (() => { try { V.placedBounds(mesh, []); return false; } catch (e) { return /at least one/.test(e.message); } })() &&
        (() => { try { V.instanceGrid(mesh, 0); return false; } catch (e) { return /whole number/.test(e.message); } })());
}

// ---- 1k. v4925 -- a second mesh, the alpha rule, and the scene-capture sky through placements and holes (NO GPU NEEDED) ----
console.log("\n1k. v4925 -- makeRtSession's `extraMeshes` AND `alpha`, AND sky:\"sceneCapture\" THROUGH INSTANCES AND A CUTOUT (NO GPU NEEDED)");
{
    const P = [[-1,-0.5,-0.3],[1,-0.5,-0.3],[1,0.7,-0.3],[-1,0.7,-0.3],[-1,-0.5,1.5],[1,-0.5,1.5],[1,0.7,1.5],[-1,0.7,1.5]];
    const I = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,5,4],[0,1,5],[3,6,2],[3,7,6],[0,7,3],[0,4,7],[1,6,5],[1,2,6]];
    const YP = [[-0.6,0,-0.6],[0.6,0,-0.6],[0.6,0,0.6],[-0.6,0,0.6],[0,1.4,0]], YI = [[0,4,1],[1,4,2],[2,4,3],[3,4,0],[0,1,2],[0,2,3]];
    const bA = bvhBuffersFromMesh(P, I), bB = bvhBuffersFromMesh(YP, YI), A_CENTRE = V.meshBounds(bA).center;
    const A = { bvh: bA, bounds: V.meshBounds(bA) }, B = { bvh: bB, bounds: V.meshBounds(bB) };
    const stub = () => { const wgsls = [], binds = {}, writes = [], textures = [];
        return { wgsls, binds, writes, textures, device: {
            compute({ wgsl }) { wgsls.push(wgsl); return { bind(name, buf) { binds[name] = buf; }, bindTexture() {} }; },
            buffer(d) { const b = { data: d.data, write(x) { b.data = x; writes.push(x); }, destroy() {} }; return b; },
            texture(d) { textures.push(d); return { destroy() {} }; }, pipeline() { return {}; }, frame() { return null; } } }; };
    const same = (a, b) => !!a && !!b && a.length === b.length && Array.from(a).every((v, i) => v === b[i] || Object.is(v, b[i]));
    const ident = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
    const dirs = []; for (let k = 0; k < 200; k++) { const z = 1 - 2 * (k + 0.5) / 200, r = Math.sqrt(1 - z * z), ph = k * 2.399963; dirs.push([r * Math.cos(ph), z, r * Math.sin(ph)]); }
    const from = [0.2, 3.1, 4.3];
    // and as many again AIMED at the mesh, so a good share of the directions hit it
    for (let k = 0; k < 200; k++) { const c = A_CENTRE, j = [Math.sin(k * 1.7) * 0.9, Math.cos(k * 2.3) * 0.5, Math.sin(k * 0.7) * 0.8];
        const v = [c[0] + j[0] - from[0], c[1] + j[1] - from[1], c[2] + j[2] - from[2]], l = Math.hypot(...v); dirs.push(v.map((q) => q / l)); }
    const close = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])) < 1e-12;

    // -- the capture through placements
    const one = V.makeSceneRadianceOf(A), viaId = V.makeSceneRadianceOf(A, { instances: [{ transform: ident }] });
    const hits = dirs.filter((d) => !close(one(from, d), V.envRadianceOf(from, d))).length;
    ok(`*** the capture through ONE identity placement is the capture of the mesh: ${dirs.length} directions from outside it, ${hits} of them hitting it ***`,
        hits > 10 && hits < dirs.length - 10 && dirs.every((d) => close(one(from, d), viaId(from, d))));
    const T = [4, -1, 2.5], moved = V.makeSceneRadianceOf(A, { instances: [{ transform: [1, 0, 0, T[0], 0, 1, 0, T[1], 0, 0, 1, T[2]] }] });
    ok("  and a placement moved by (4, -1, 2.5), asked from a point moved the same way, sees the same thing in every direction",
        dirs.every((d) => close(one(from, d), moved([from[0] + T[0], from[1] + T[1], from[2] + T[2]], d))));
    const turned = [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0];             // a quarter turn about +y, carrying +x to -z
    const viaTurn = V.makeSceneRadianceOf(A, { instances: [{ transform: turned }] });
    const rot = (v) => [v[2], v[1], -v[0]];
    // the SAME turn baked into the triangles on the CPU: shading uses a fixed sun, so a turned copy shades as a turned copy
    const bakedTurn = (() => { const t = bA.bvh.tris, out = new Float64Array(t.length); for (let i = 0; i < t.length; i += 3) { const r = rot([t[i], t[i + 1], t[i + 2]]); out[i] = r[0]; out[i + 1] = r[1]; out[i + 2] = r[2]; }
        const b = bvhBuffersFromTriSoup(out); return V.makeSceneRadianceOf({ bvh: b, bounds: V.meshBounds(b) }); })();
    ok("  and a quarter-turned placement sees what the same turn baked into the triangles sees -- the normal comes back through the inverse transpose",
        dirs.every((d) => close(bakedTurn(rot(from), rot(d)), viaTurn(rot(from), rot(d)))) && dirs.some((d) => !close(viaTurn(rot(from), rot(d)), one(from, d))),
        "and differs from the unturned capture somewhere, because the sun does not turn with it");
    // THE SECOND PLACEMENT IS THE PYRAMID, and a sabotage is why: with the box twice, both facing the same way, the two
    // shade alike and a capture that traced only the first read the same (v4925's X3 went 0 red on it). And it is seen from
    // the FRONT, lit: from behind, both meshes show faces turned from the sun, and those shade alike whichever mesh they are.
    const zm6 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 6];
    const twoPl = V.makeSceneRadianceOf(A, { instances: [{ transform: ident }, { transform: zm6, mesh: 1 }], extraMeshes: [B] });
    const behind = [0, 0.3, 12], toward = [0, 0, -1], seeB = V.makeSceneRadianceOf(A, { instances: [{ transform: zm6, mesh: 1 }], extraMeshes: [B] })(behind, toward);
    ok("  and with two placements the NEAREST wins: from behind the second (the pyramid), looking at both, the capture sees the pyramid and not the box",
        close(twoPl(behind, toward), seeB) && !close(seeB, V.makeSceneRadianceOf(A)(behind, toward)) && !close(seeB, V.envRadianceOf(behind, toward)),
        `${twoPl(behind, toward).map((v) => v.toFixed(3))} against the pyramid's ${seeB.map((v) => v.toFixed(3))} and the box's ${V.makeSceneRadianceOf(A)(behind, toward).map((v) => v.toFixed(3))}`);
    const mixed = V.makeSceneRadianceOf(A, { instances: [{ transform: [1, 0, 0, 3, 0, 1, 0, 0, 0, 0, 1, 0], mesh: 1 }], extraMeshes: [B] }), onlyB = V.makeSceneRadianceOf(B);
    ok("  and a placement naming mesh 1 traces the extra mesh, not the first",
        dirs.every((d) => close(onlyB(from, d), mixed([from[0] + 3, from[1], from[2]], d))));
    // the cutout: a ray through the middle of one front triangle is not stopped there; near a corner it is
    const t0 = bA.bvh.tris, frontTri = (() => { for (let k = 0; k < bA.bvh.count; k++) { const n = triNormal(t0, k * 9); if (n[2] < -0.99) return k; } return -1; })();
    const cen = [0, 1, 2].map((a) => (t0[frontTri * 9 + a] + t0[frontTri * 9 + 3 + a] + t0[frontTri * 9 + 6 + a]) / 3), corner = [0, 1, 2].map((a) => 0.9 * t0[frontTri * 9 + a] + 0.05 * t0[frontTri * 9 + 3 + a] + 0.05 * t0[frontTri * 9 + 6 + a]);
    const eyeAt = (p) => [p[0], p[1], p[2] - 3], dz = [0, 0, 1];
    const cut = V.makeSceneRadianceOf(A, { cutout: 0.12 });
    ok("*** with the cutout the capture looks THROUGH a hole: a ray at the centroid of a front triangle is not stopped there, and a ray at its corner still is ***",
        frontTri >= 0 && !close(cut(eyeAt(cen), dz), one(eyeAt(cen), dz)) && close(cut(eyeAt(corner), dz), one(eyeAt(corner), dz)),
        `front triangle ${frontTri}; the centroid ray reads ${cut(eyeAt(cen), dz).map((v) => v.toFixed(3))} with the cutout and ${one(eyeAt(cen), dz).map((v) => v.toFixed(3))} without`);
    ok("  and placedRadianceOf with no instances and no cutout -- one identity placement -- reads as the plain capture, direction for direction",
        dirs.every((d) => close(one(from, d), V.placedRadianceOf(A)(from, d))));
    ok("  and without the cutout or instances makeSceneRadianceOf is the function it was, direction for direction", dirs.every((d) => close(one(from, d), V.makeSceneRadianceOf(A, {})(from, d))));

    // -- the session
    const grid2 = V.instanceGrid([A, B], 3), gb2 = V.placedBounds(A, grid2, [B]);
    ok("instanceGrid([A, B], 3) alternates the two meshes (mesh 0, 1, 0, ...) and sets each one's OWN centre in its cell",
        grid2.map((g) => g.mesh).join("") === "010101010" && grid2.every((g, k) => { const m = g.transform, c = (g.mesh ? B : A).bounds.center, x = m[0] * c[0] + m[2] * c[2] + m[3], z = m[8] * c[0] + m[10] * c[2] + m[11];
            return Math.abs(x - (A.bounds.center[0] + ((k % 3) - 1) * 2.5)) < 1e-9 && Math.abs(z - (A.bounds.center[2] + (Math.floor(k / 3) - 1) * 2.5)) < 1e-9; }),
        grid2.map((g) => g.mesh).join(""));
    // the session is built inside a try: a session that throws fails this row by name rather than stopping the gate (v4925's
    // sabotage X4, the meshes never merged, first stopped it here with instanceBuffer's own throw)
    const x = stub(); let sx = null, sxErr = "";
    try { sx = V.makeRtSession(x.device, { mesh: A, w: 4, h: 4, instances: grid2, extraMeshes: [B] }); } catch (e) { sxErr = String(e.message).slice(0, 140); }
    const both = bvhBuffersFromMeshes([A, B].map((m) => ({ tris: m.bvh.bvh.tris })));
    ok("*** `extraMeshes` binds ONE set of buffers holding both meshes (bvhBuffersFromMeshes) and each instance's root is its own mesh's ***",
        !!sx && same(x.binds.bvhBounds && x.binds.bvhBounds.data, both.bounds) && same(x.binds.bvhTris && x.binds.bvhTris.data, both.tris) &&
        grid2.every((g, k) => x.binds.bvhInst.data[k * INSTANCE_FLOATS + 16] === both.roots[g.mesh]) && same(sx.bounds.max, gb2.max),
        sxErr || `roots ${both.roots.join(", ")}; the placements' box ${gb2.min.map((v) => +v.toFixed(2))} to ${gb2.max.map((v) => +v.toFixed(2))}`);
    const al = stub(); const sal = V.makeRtSession(al.device, { mesh: A, w: 4, h: 4, alpha: 0.4 }); sal.renderFrame({ w: 4, h: 4, ...V.orbitEye({ center: A.bounds.center }), fovDeg: 45 });
    const alU = al.writes.find((q) => q.length === 96);
    ok("*** `alpha: 0.4` compiles the any-hit stage and writes the ALPHA rule and its probability -- not the cutout's ***",
        al.wgsls[0] === pipelineWgsl({ bvh: true, rgb: true, gradient: true, anyHit: true }) && alU[ANYHIT_SLOT * 4] === ANY_HIT_SHADERS.alpha && Math.abs(alU[ANYHIT_SLOT * 4 + 1] - 0.4) < 1e-7,
        `rule ${alU[ANYHIT_SLOT * 4]}, p ${alU[ANYHIT_SLOT * 4 + 1]}`);
    const sc = stub(); V.makeRtSession(sc.device, { mesh: A, w: 4, h: 4, instances: grid2.slice(0, 4).map(({ transform }) => ({ transform })), sky: "sceneCapture", envFaceSize: 8 });
    const gb4 = V.placedBounds(A, grid2.slice(0, 4).map(({ transform }) => ({ transform })));
    const want = V.packAtlasHalfFloat(packCapturedAtlas(captureBaseCubemap(V.makeSceneRadianceOf(A, { instances: grid2.slice(0, 4).map(({ transform }) => ({ transform })) }), V.sceneCaptureBakePos({ bounds: gb4 }), 8)));
    const solo = stub(); V.makeRtSession(solo.device, { mesh: A, w: 4, h: 4, sky: "sceneCapture", envFaceSize: 8 });
    ok("*** `instances` with sky:\"sceneCapture\" is ALLOWED now, and bakes the capture of the placements from their middle -- byte for byte, and not the one mesh's capture ***",
        sc.textures.length === 1 && same(sc.textures[0].data, want) && !same(sc.textures[0].data, solo.textures[0].data),
        "refused from v4919 to v4923, because the capture traced only the one mesh");
    const cs = stub(); V.makeRtSession(cs.device, { mesh: A, w: 4, h: 4, cutout: 0.12, sky: "sceneCapture", envFaceSize: 8 });
    ok("  and a cutout under that sky is captured with its holes (before v4925 the capture saw them solid)",
        same(cs.textures[0].data, V.packAtlasHalfFloat(packCapturedAtlas(captureBaseCubemap(V.makeSceneRadianceOf(A, { cutout: 0.12 }), V.sceneCaptureBakePos(A), 8)))) && !same(cs.textures[0].data, solo.textures[0].data));
    const throws = (opts, re) => { try { V.makeRtSession(stub().device, { mesh: A, w: 4, h: 4, ...opts }); return "did not throw"; } catch (e) { return re.test(e.message) ? true : e.message; } };
    for (const [label, opts, re] of [
        ["alpha with a cutout is refused -- the stage runs one rule", { alpha: 0.5, cutout: 0.1 }, /two any-hit rules/],
        ["alpha under sky:\"sceneCapture\" is refused -- a probability has no single picture to bake", { alpha: 0.5, sky: "sceneCapture" }, /alpha cannot be combined/],
        ["alpha of 1.2 is refused", { alpha: 1.2 }, /0 <= p <= 1/],
        ["extraMeshes without instances is refused", { extraMeshes: [B] }, /needs instances/],
        ["extraMeshes with meshMaterials is refused -- the tables do not survive the merge", { extraMeshes: [B], instances: grid2, meshMaterials: true, mesh: { ...A, meshRecords: [sbtRecord({ hit: "lambertian", albedo: 1 })], bvh: { ...bA, matIndex: new Int32Array(12) } } }, /cannot be combined with vertexColors or meshMaterials/],
        ["an instance naming a mesh the session does not hold is refused", { extraMeshes: [B], instances: [{ transform: ident, mesh: 2 }] }, /names mesh 2/]]) {
        const t = throws(opts, re); ok(label, t === true, t === true ? "" : String(t).slice(0, 120));
    }
}

// ---- 2. THE ACCUMULATE KERNEL, EXACT, AGAINST FABRICATED INPUT -----------------------------------------------
console.log("\n2. accumulateWgsl -- A RUNNING MEAN, HELD TO HAND-COMPUTED EXPECTED VALUES");
{
    const src = V.accumulateWgsl(4);
    ok("declares accumBuf read_write at binding 0, F uniform at 1, frameBuf read at 2",
        /@binding\(0\)[^\n]*read_write>\s*accumBuf/.test(src) && /@binding\(1\)[^\n]*uniform>\s*F/.test(src) &&
        /@binding\(2\)[^\n]*read>\s*frameBuf/.test(src),
        "binding 0 is what runWgslCompute always reads back -- see this file's header on why the order matters here and nowhere else");

    const skip = webgpuSkipReason();
    if (skip) {
        console.log("  SKIP  no WebGPU device: " + skip);
        fails++;
    } else {
        const N = 4, prior = [10, 0, -5, 100], frame = [2, 2, 2, 2];
        const run = (n) => runWgslCompute({ code: V.accumulateWgsl(N), outCount: N, workgroups: 1,
            outInit: new Float32Array(prior), uniforms: new Float32Array([n, 0, 0, 0]),
            inputs: [{ binding: 2, data: new Float32Array(frame) }] });

        const r1 = await run(1);
        if (!r1.ok) throw new Error("accumulate n=1 GPU run failed: " + r1.reason);
        say(`n=1 (first sample): accumBuf ${JSON.stringify(r1.values)}`);
        ok("!! n=1 FULLY OVERWRITES regardless of the prior value -- this is what makes a camera-move reset just \"restart n at 1\"",
            r1.values.every((v, i) => v === frame[i]),
            `expected ${JSON.stringify(frame)} (the prior value ${JSON.stringify(prior)} must not leak through)`);

        const r4 = await run(4);
        if (!r4.ok) throw new Error("accumulate n=4 GPU run failed: " + r4.reason);
        const expect4 = prior.map((p, i) => p + (frame[i] - p) / 4);
        say(`n=4: accumBuf ${JSON.stringify(r4.values)}, hand-computed ${JSON.stringify(expect4)}`);
        REPORT_ROWS.push(["accumulate n=1", JSON.stringify(prior), JSON.stringify(frame), JSON.stringify(r1.values)]);
        REPORT_ROWS.push(["accumulate n=4", JSON.stringify(prior), JSON.stringify(frame), JSON.stringify(r4.values)]);
        ok("!! n=4 matches accumBuf[i] + (frameBuf[i]-accumBuf[i])/4, computed by hand off-GPU",
            r4.values.every((v, i) => Math.abs(v - expect4[i]) < 1e-5),
            "the Welford-style running mean, checked as arithmetic rather than trusted as an idiom");
    }
}

const skip = webgpuSkipReason();
if (skip) {
    console.log("\n3-5 SKIPPED -- no WebGPU device: " + skip);
    console.log("\nrtViewer-selfcheck: " + fails + " FAILED (short report, not a clean one)");
    process.exit(1);
}

console.log("\n3-5. THE PRESENT KERNEL, THE NAME-BASED DEVICE INTEGRATION, AND A REAL MESH -- ALL THREE THROUGH ONE PAGE");
{
    const r = await runInEngineOrigin({
        engineRoot: ENG, timeoutMs: 90000,
        script: `async () => {
            const { requestDevice } = await import("/gfx/device.js");
            const { presentWgsl, loadMeshBvh, loadCityBvh, makeRtSession, orbitEye, meshBounds } = await import("/render/rtViewer.mjs");
            const { bvhBuffersFromMesh } = await import("/physics/render/rtPipeline.mjs");
            const out = {};

            // ---- 3. present kernel: a distinct-per-pixel accumBuf, fed directly (no raytrace/accumulate) ----
            {
                const w = 4, h = 2;
                const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
                const device = await requestDevice(canvas, { backend: "webgpu" });
                const accum = new Float32Array(w * h * 3);
                for (let i = 0; i < w * h; i++) { accum[i*3] = i / (w*h); accum[i*3+1] = 1.5; accum[i*3+2] = -0.3; }
                const accumBuf = device.buffer({ usage: "storage", data: accum });
                const pipe = device.pipeline({ shaders: { wgsl: presentWgsl(w, h) } });
                const frame = await device.frame(({ pass }) => {
                    pass.clear([0, 0, 0, 1]);
                    pass.use(pipe);
                    pass.storage("accumBuf", accumBuf);
                    pass.draw(3, 1);
                }, { offscreen: true, read: true });
                // v4778: the clamped red INPUT goes out, not a pre-rounded expectation -- the check below applies the
                // conversion's own rule (exact everywhere except an exact .5 tie), which needs the unrounded value
                const r01 = [];
                for (let i = 0; i < w * h; i++) r01.push(Math.min(1, Math.max(0, accum[i*3])));
                out.present = { px: Array.from(frame.pixels), r01, w, h, fmt: frame.format };
            }

            // ---- 4. a fabricated cube through makeRtSession -- gfx/device.js's NAME-based bindByName, first use ----
            {
                const positions = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
                const indices = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,5,4],[0,1,5],[3,6,2],[3,7,6],[0,7,3],[0,4,7],[1,6,5],[1,2,6]];
                const bvh = bvhBuffersFromMesh(positions, indices);
                const mesh = { bvh, bounds: meshBounds(bvh) };
                const w = 32, h = 24;
                const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
                const device = await requestDevice(canvas, { backend: "webgpu" });
                const session = makeRtSession(device, { mesh, w, h, spp: 2 });
                const view = { w, h, ...orbitEye({ yaw: 0.6, pitch: 0.35, dist: 4, center: mesh.bounds.center }), fovDeg: 45 };
                for (let i = 0; i < 6; i++) await session.renderFrame(view, { offscreen: true, read: true });
                const accum = new Float32Array(await device.read(session.accumBuf));
                let nan = 0, min = Infinity, max = -Infinity;
                for (const v of accum) { if (!isFinite(v)) nan++; if (v < min) min = v; if (v > max) max = v; }
                out.cube = { boundsRadius: mesh.bounds.radius, nan, min, max, frameCount: session.frameCount() };
                session.destroy();
            }

            // ---- 4b. RTX ROUND 10 -- the SAME fabricated cube, through material:"microfacet" (msComp:true, the
            // FIRST production caller of either) -- proves the real device path (msE buffer built and bound BY
            // NAME, roughness/ior packed into the bvh uniform slot each frame) actually executes end to end, not
            // just that the right JS options are chosen (section 1b's own, GPU-free claim). ----
            {
                const positions = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
                const indices = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,5,4],[0,1,5],[3,6,2],[3,7,6],[0,7,3],[0,4,7],[1,6,5],[1,2,6]];
                const bvh = bvhBuffersFromMesh(positions, indices);
                const mesh = { bvh, bounds: meshBounds(bvh) };
                const w = 32, h = 24;
                const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
                const device = await requestDevice(canvas, { backend: "webgpu" });
                const session = makeRtSession(device, { mesh, w, h, spp: 2, material: "microfacet" });
                const view = { w, h, ...orbitEye({ yaw: 0.6, pitch: 0.35, dist: 4, center: mesh.bounds.center }), fovDeg: 45 };
                for (let i = 0; i < 6; i++) await session.renderFrame(view, { offscreen: true, read: true });
                const accum = new Float32Array(await device.read(session.accumBuf));
                let nan = 0, min = Infinity, max = -Infinity;
                for (const v of accum) { if (!isFinite(v)) nan++; if (v < min) min = v; if (v > max) max = v; }
                out.cubeMicrofacet = { nan, min, max, frameCount: session.frameCount() };
                session.destroy();
            }

            // ---- 4c. RTX ROUND 11 -- the SAME fabricated cube, through sky:"envMap" (the FIRST production
            // caller of envMap) -- proves the real device path (the baked atlas uploaded as a real
            // rgba16float texture, bound BY NAME at "tAtlas") actually executes end to end, not just that the
            // right JS options are chosen (section 1b's own, GPU-free claim). ----
            {
                const positions = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
                const indices = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,5,4],[0,1,5],[3,6,2],[3,7,6],[0,7,3],[0,4,7],[1,6,5],[1,2,6]];
                const bvh = bvhBuffersFromMesh(positions, indices);
                const mesh = { bvh, bounds: meshBounds(bvh) };
                const w = 32, h = 24;
                const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
                const device = await requestDevice(canvas, { backend: "webgpu" });
                const session = makeRtSession(device, { mesh, w, h, spp: 2, sky: "envMap" });
                const view = { w, h, ...orbitEye({ yaw: 0.6, pitch: 0.35, dist: 4, center: mesh.bounds.center }), fovDeg: 45 };
                for (let i = 0; i < 6; i++) await session.renderFrame(view, { offscreen: true, read: true });
                const accum = new Float32Array(await device.read(session.accumBuf));
                let nan = 0, min = Infinity, max = -Infinity, sum = 0;
                for (const v of accum) { if (!isFinite(v)) nan++; if (v < min) min = v; if (v > max) max = v; sum += v; }
                out.cubeEnvMap = { nan, min, max, mean: sum / accum.length, frameCount: session.frameCount() };
                session.destroy();
            }

            // ---- 4d. RTX ROUND 12 -- the SAME fabricated cube, through direct:"nee" and direct:"mis" (the
            // FIRST production caller of either, and the first time this session's own scene contains a real
            // light) -- proves the real device path (a light sbtRecord built and packed through
            // pipelineUniforms, the microfacet direct-lighting technique switched in the generated WGSL)
            // actually executes end to end, not just that the right JS options are chosen (section 1c's own
            // GPU-free claim). ----
            {
                const positions = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
                const indices = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,5,4],[0,1,5],[3,6,2],[3,7,6],[0,7,3],[0,4,7],[1,6,5],[1,2,6]];
                const bvh = bvhBuffersFromMesh(positions, indices);
                const mesh = { bvh, bounds: meshBounds(bvh) };
                const w = 32, h = 24;
                const view = { w, h, ...orbitEye({ yaw: 0.6, pitch: 0.35, dist: 4, center: mesh.bounds.center }), fovDeg: 45 };
                const renderDirect = async (direct) => {
                    const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
                    const device = await requestDevice(canvas, { backend: "webgpu" });
                    const session = makeRtSession(device, { mesh, w, h, spp: 2, material: "microfacet", direct });
                    for (let i = 0; i < 6; i++) await session.renderFrame(view, { offscreen: true, read: true });
                    const accum = new Float32Array(await device.read(session.accumBuf));
                    // checksum is a POSITION-WEIGHTED sum (not just a total), so two buffers with the same total
                    // but different per-pixel values -- e.g. a direct:"mis" that accidentally degenerated into
                    // reusing direct:"nee"'s own code path pixel-for-pixel, which the mean-gap check below could
                    // not tell apart from a real, independent MIS render -- read as DIFFERENT here even though
                    // their means would agree almost exactly (an adversarial review's own finding).
                    let nan = 0, min = Infinity, max = -Infinity, sum = 0, checksum = 0;
                    for (let i = 0; i < accum.length; i++) {
                        const v = accum[i];
                        if (!isFinite(v)) nan++; if (v < min) min = v; if (v > max) max = v; sum += v;
                        checksum += v * (i % 97 + 1);
                    }
                    session.destroy();
                    return { nan, min, max, mean: sum / accum.length, checksum };
                };
                // A FRESH, WITHIN-SECTION bsdf-only/no-light baseline, not section 4b's own cubeMicrofacet --
                // min/max alone turned out to be the WRONG metric here (both stay pinned to the SAME extreme
                // pixels -- the sky and a Fresnel highlight -- whether or not the light is on), confirmed by a
                // real headless-Chromium run BEFORE settling on mean as the actual sensitive signal: bsdf
                // mean 0.123277, nee mean 0.124229, mis mean 0.124225 -- nee and mis independently agree with
                // EACH OTHER (both unbiased estimators of the identical lit scene) far more closely than either
                // agrees with the unlit bsdf-only baseline, exactly the signature a real, working light gives.
                out.cubeDirectBsdf = await renderDirect("bsdf");
                out.cubeDirectNee = await renderDirect("nee");
                out.cubeDirectMis = await renderDirect("mis");
            }

            // ---- 4e. RTX ROUND 13 -- the SAME fabricated cube, through sky:"sceneCapture" (the FIRST production
            // caller) -- proves the real device path (makeSceneRadianceOf's own ray-BVH trace, baked through the
            // SAME captureBaseCubemap/packCapturedAtlas/device.texture path sky:"envMap" already uses, this time
            // fed by a scene-derived radianceOf rather than an analytic one) actually executes end to end and
            // produces a picture measurably different from the analytic sky:"envMap" atlas -- not just that
            // section 1d's own GPU-free claim (the JS function alone) is correct in isolation. ----
            {
                const positions = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
                const indices = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,5,4],[0,1,5],[3,6,2],[3,7,6],[0,7,3],[0,4,7],[1,6,5],[1,2,6]];
                const bvh = bvhBuffersFromMesh(positions, indices);
                const mesh = { bvh, bounds: meshBounds(bvh) };
                const w = 32, h = 24;
                const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
                const device = await requestDevice(canvas, { backend: "webgpu" });
                const session = makeRtSession(device, { mesh, w, h, spp: 2, sky: "sceneCapture" });
                const view = { w, h, ...orbitEye({ yaw: 0.6, pitch: 0.35, dist: 4, center: mesh.bounds.center }), fovDeg: 45 };
                for (let i = 0; i < 6; i++) await session.renderFrame(view, { offscreen: true, read: true });
                const accum = new Float32Array(await device.read(session.accumBuf));
                let nan = 0, min = Infinity, max = -Infinity, sum = 0;
                for (const v of accum) { if (!isFinite(v)) nan++; if (v < min) min = v; if (v > max) max = v; sum += v; }
                out.cubeSceneCapture = { nan, min, max, mean: sum / accum.length, frameCount: session.frameCount() };
                session.destroy();
            }

            // ---- 4f. RTX ROUND 14 (task #99) -- WHAT THIS FILE'S OWN HEADER HAS SAID SINCE ROUND 3 IT DOES
            // NOT CLAIM: that accumBuf after K accumulated frames agrees with a single larger-spp dispatch of
            // the same total sample budget. Two separate proofs, not one -- a BIT-EXACT one (does the Welford
            // recurrence, fed REAL rendered frames rather than section 2's own fabricated numbers, actually
            // equal their arithmetic mean?) and a STATISTICAL one (does K frames of spp=S converge to the SAME
            // expected value as one frame of spp=K*S, within measured noise -- the genuinely different random
            // sequence this file's own header names as the reason bit-exactness across CONFIGURATIONS cannot
            // be claimed, only agreement in expectation). ----
            {
                const positions = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
                const indices = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,5,4],[0,1,5],[3,6,2],[3,7,6],[0,7,3],[0,4,7],[1,6,5],[1,2,6]];
                const bvh = bvhBuffersFromMesh(positions, indices);
                const mesh = { bvh, bounds: meshBounds(bvh) };
                const w = 16, h = 12;
                const view = { w, h, ...orbitEye({ yaw: 0.6, pitch: 0.35, dist: 4, center: mesh.bounds.center }), fovDeg: 45 };
                const K = 6, S = 2;

                // -- 4f-i. BIT-EXACT: accumBuf after K real renderFrame() calls equals the hand-computed
                // arithmetic mean of EACH call's own raw per-frame output (session.outBuf -- exposed on the
                // session's own return object, read back immediately after each call, before the next call
                // overwrites it) -- REAL rendered frames, not fabricated numbers (section 2's own scope). This
                // is the first time anything in this file cross-checks the FINAL accumulated result against
                // the INDIVIDUAL frames that actually went into it. ----
                const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
                const device = await requestDevice(canvas, { backend: "webgpu" });
                const session = makeRtSession(device, { mesh, w, h, spp: S });
                const raws = [];
                for (let i = 0; i < K; i++) {
                    await session.renderFrame(view, { offscreen: true, read: true });
                    raws.push(new Float32Array(await device.read(session.outBuf)));
                }
                const accum = new Float32Array(await device.read(session.accumBuf));
                const handMean = new Float32Array(accum.length);
                for (let i = 0; i < accum.length; i++) { let s = 0; for (let k = 0; k < K; k++) s += raws[k][i]; handMean[i] = s / K; }
                let maxDelta = 0;
                for (let i = 0; i < accum.length; i++) maxDelta = Math.max(maxDelta, Math.abs(accum[i] - handMean[i]));
                out.accumBitExact = { maxDelta, n: accum.length, K, S, frameCount: session.frameCount() };
                session.destroy();

                // -- 4f-ii. STATISTICAL: reuses the SAME K raw per-frame captures above (no extra dispatches) as
                // K independent trials of the spp=S estimator (seeds 1..K, one per accumulated frame -- session
                // frame count IS the seed, physics/render/rtPipeline.mjs's own pipelineUniforms(seed:frame)), and
                // compares their own mean/relSd against M FRESH, independently-seeded spp=(K*S) trials from a
                // second session -- offset by K throwaway frames first (seeds K+1..K+M) so neither side's own
                // measured noise can be an artifact of a shared random tape, the same discipline physics/render/
                // rtPipeline-selfcheck.mjs's own statistical gates already hold to for a DIFFERENT pair of
                // implementations; here both sides are the IDENTICAL GPU kernel at two different spp budgets, so
                // the offset is about measurement rigor, not a correctness-hiding risk this file has ever found. ----
                const M = 8;
                const meanOfPixels = (arr) => { let s = 0; for (const v of arr) s += v; return s / arr.length; };
                const accVals = raws.map(meanOfPixels);
                const canvas2 = document.createElement("canvas"); canvas2.width = w; canvas2.height = h;
                const device2 = await requestDevice(canvas2, { backend: "webgpu" });
                const session2 = makeRtSession(device2, { mesh, w, h, spp: K * S });
                for (let i = 0; i < K; i++) await session2.renderFrame(view, { offscreen: true, read: true });
                const largeVals = [];
                for (let t = 0; t < M; t++) {
                    await session2.renderFrame(view, { offscreen: true, read: true });
                    largeVals.push(meanOfPixels(new Float32Array(await device2.read(session2.outBuf))));
                }
                session2.destroy();
                out.convergence = { accVals, largeVals, K, S, M };
            }

            // ---- 5. the real GLB -- fetch, parse, BVH, render; informal sanity only (no radiance oracle for a mesh) ----
            {
                const res = await fetch("/vendor/kenney-city/models/pavement.glb");
                const buf = await res.arrayBuffer();
                const mesh = await loadMeshBvh(buf);
                const w = 48, h = 32;
                const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
                const device = await requestDevice(canvas, { backend: "webgpu" });
                const session = makeRtSession(device, { mesh, w, h, spp: 2 });
                const view0 = orbitEye({ yaw: 0.7, pitch: 0.5, dist: mesh.bounds.radius * 3.2 + 0.5, center: mesh.bounds.center });
                const view = { w, h, ...view0, fovDeg: 45 };
                for (let i = 0; i < 8; i++) await session.renderFrame(view, { offscreen: true, read: true });
                const accum = new Float32Array(await device.read(session.accumBuf));
                let nan = 0, min = Infinity, max = -Infinity;
                const uniq = new Set();
                for (const v of accum) { if (!isFinite(v)) nan++; if (v < min) min = v; if (v > max) max = v; uniq.add(Math.round(v * 1000)); }
                out.mesh = { byteLength: buf.byteLength, triangleCount: mesh.triangleCount, vertexCount: mesh.vertexCount,
                             bounds: mesh.bounds, nan, min, max, distinct: uniq.size, frameCount: session.frameCount() };
                session.destroy();
            }

            // ---- 5b. RTX round 5 -- the procedurally generated scene, same shape as section 5's real GLB ----
            {
                const mesh = loadCityBvh();
                const w = 48, h = 32;
                const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
                const device = await requestDevice(canvas, { backend: "webgpu" });
                const session = makeRtSession(device, { mesh, w, h, spp: 2 });
                const view0 = orbitEye({ yaw: 0.7, pitch: 0.5, dist: mesh.bounds.radius * 3.2 + 0.5, center: mesh.bounds.center });
                const view = { w, h, ...view0, fovDeg: 45 };
                for (let i = 0; i < 8; i++) await session.renderFrame(view, { offscreen: true, read: true });
                const accum = new Float32Array(await device.read(session.accumBuf));
                let nan = 0, min = Infinity, max = -Infinity, sum = 0, checksum = 0;
                const uniq = new Set();
                for (let i = 0; i < accum.length; i++) {
                    const v = accum[i];
                    if (!isFinite(v)) nan++; if (v < min) min = v; if (v > max) max = v; sum += v; uniq.add(Math.round(v * 1000));
                    // Position-weighted, the same shape round 12's own direct:nee/direct:mis distinctness check
                    // uses -- an adversarial review of round 17 found the mean/range comparison below (section
                    // 5d) could in principle miss a bug that PERMUTES which triangle gets which material while
                    // preserving the scene's own aggregate mean; this catches that class too.
                    checksum += v * (i % 97 + 1);
                }
                out.city = { triangleCount: mesh.triangleCount, vertexCount: mesh.vertexCount, bounds: mesh.bounds,
                             nan, min, max, mean: sum / accum.length, checksum, distinct: uniq.size, frameCount: session.frameCount() };
                session.destroy();
            }

            // ---- 5c. RTX ROUND 15 -- THE SAME REAL CITY SCENE, THROUGH vertexColors:true -- THE FIRST PRODUCTION
            // CALLER of rtPipeline.mjs's own vertexColors option, proving the FULL real path (loadCityBvh's own
            // cols->colors hand-off, bvhBuffersFromTriSoup's own vertColors packing, makeRtSession's own WGSL
            // switch and real buffer bind) actually executes end to end against the REAL production data, not a
            // fabricated fixture -- section 1f's own GPU-free claim (the right JS options, the right bind call)
            // is correct in isolation, this proves it reaches a real device and changes the real picture. ----
            {
                const mesh = loadCityBvh();
                const w = 48, h = 32;
                const view0 = orbitEye({ yaw: 0.7, pitch: 0.5, dist: mesh.bounds.radius * 3.2 + 0.5, center: mesh.bounds.center });
                const view = { w, h, ...view0, fovDeg: 45 };
                const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
                const device = await requestDevice(canvas, { backend: "webgpu" });
                const session = makeRtSession(device, { mesh, w, h, spp: 2, vertexColors: true });
                for (let i = 0; i < 8; i++) await session.renderFrame(view, { offscreen: true, read: true });
                const accum = new Float32Array(await device.read(session.accumBuf));
                let nan = 0, min = Infinity, max = -Infinity, sum = 0;
                for (const v of accum) { if (!isFinite(v)) nan++; if (v < min) min = v; if (v > max) max = v; sum += v; }
                out.cityVertexColors = { nan, min, max, mean: sum / accum.length, frameCount: session.frameCount() };
                session.destroy();
            }

            // ---- 5d. RTX ROUND 17 -- THE SAME REAL CITY SCENE, THROUGH meshMaterials:true -- THE FIRST PRODUCTION
            // CALLER of rtPipeline.mjs's own meshMaterials/bvhMatIdx/meshSbtBuffer capability, proving the FULL
            // real path (chunkMesherCore.js's own matIds -> citySceneMesh's matCodes -> materialTableFromCodes'
            // own compact index+PALETTE records -> bvhBuffersFromTriSoup's own matIndex packing -> makeRtSession's
            // own WGSL switch and real buffer binds) actually executes end to end against REAL production data --
            // section 1h's own GPU-free claim is correct in isolation, this proves it reaches a real device and
            // changes the real picture. ----
            {
                const mesh = loadCityBvh();
                const w = 48, h = 32;
                const view0 = orbitEye({ yaw: 0.7, pitch: 0.5, dist: mesh.bounds.radius * 3.2 + 0.5, center: mesh.bounds.center });
                const view = { w, h, ...view0, fovDeg: 45 };
                const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
                const device = await requestDevice(canvas, { backend: "webgpu" });
                const session = makeRtSession(device, { mesh, w, h, spp: 2, meshMaterials: true });
                for (let i = 0; i < 8; i++) await session.renderFrame(view, { offscreen: true, read: true });
                const accum = new Float32Array(await device.read(session.accumBuf));
                let nan = 0, min = Infinity, max = -Infinity, sum = 0, checksum = 0;
                for (let i = 0; i < accum.length; i++) {
                    const v = accum[i];
                    if (!isFinite(v)) nan++; if (v < min) min = v; if (v > max) max = v; sum += v;
                    checksum += v * (i % 97 + 1);
                }
                out.cityMeshMaterials = { nan, min, max, mean: sum / accum.length, checksum, frameCount: session.frameCount(),
                                           recordCount: mesh.meshRecords.length };
                session.destroy();
            }

            // ---- 4g. v4919 -- instances, the tree over them, and the any-hit cutout, through makeRtSession ----
            {
                const { bvhBuffersFromTriSoup } = await import("/physics/render/rtPipeline.mjs");
                const { instanceGrid, placedBounds } = await import("/render/rtViewer.mjs");
                // a box that is NOT its own quarter turn: 2 x 1.2 x 1.8, off-centre
                const P = [[-1,-0.5,-0.3],[1,-0.5,-0.3],[1,0.7,-0.3],[-1,0.7,-0.3],[-1,-0.5,1.5],[1,-0.5,1.5],[1,0.7,1.5],[-1,0.7,1.5]];
                const I = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,5,4],[0,1,5],[3,6,2],[3,7,6],[0,7,3],[0,4,7],[1,6,5],[1,2,6]];
                const bvh = bvhBuffersFromMesh(P, I);
                const mesh = { bvh, bounds: meshBounds(bvh) };
                const w = 48, h = 36;
                const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
                const device = await requestDevice(canvas, { backend: "webgpu" });
                const viewOf = (b, shift = [0, 0, 0]) => { const o = orbitEye({ yaw: 0.6, pitch: 0.5, dist: b.radius * 3.2 + 0.5, center: b.center });
                    return { w, h, eye: o.eye.map((v, k) => v + shift[k]), look: o.look.map((v, k) => v + shift[k]), up: o.up, fovDeg: 45 }; };
                // ONE dispatch, read raw: the same seed (frame 1) and the same per-pixel generator in every session below
                const shoot = async (opts, view, m = mesh) => { const s = makeRtSession(device, { mesh: m, w, h, spp: 4, ...opts });
                    await s.renderFrame(view, { offscreen: true, read: true });
                    const f = new Float32Array(await device.read(s.outBuf)); const b = s.bounds; s.destroy(); return { f, bounds: b }; };
                const cmp = (a, b, tol = 1e-3) => { let same = 0, bit = 0, worst = 0, nan = 0;
                    for (let p = 0; p < w * h; p++) { let d = 0, e = true;
                        for (let c = 0; c < 3; c++) { const x = a[p * 3 + c], y = b[p * 3 + c]; if (!isFinite(x) || !isFinite(y)) nan++; d = Math.max(d, Math.abs(x - y)); if (x !== y) e = false; }
                        if (d <= tol) same++; if (e) bit++; worst = Math.max(worst, d); }
                    return { same, bit, worst, nan, pixels: w * h }; };
                const ident = [1,0,0,0, 0,1,0,0, 0,0,1,0], T = [3, -2, 5];
                const v0 = viewOf(mesh.bounds);
                const plain = await shoot({}, v0);
                const empty = await shoot({ cutout: 0 }, v0);                       // every triangle all hole: the sky alone
                const covered = (f) => cmp(f, empty.f, 0).pixels - cmp(f, empty.f, 0).bit;
                const one = await shoot({ instances: [{ transform: ident }] }, v0);
                const moved = await shoot({ instances: [{ transform: [1,0,0,T[0], 0,1,0,T[1], 0,0,1,T[2]] }] }, viewOf(mesh.bounds, T));
                const away = await shoot({ instances: [{ transform: [1,0,0,0, 0,1,0,0, 0,0,1,5000] }] }, v0);
                // nine placements, against the SAME nine baked into one mesh's triangles on the CPU and drawn with no instances
                const grid = instanceGrid(mesh, 3), gb = placedBounds(mesh, grid), vg = viewOf(gb);
                const soup = [];
                for (const g of grid) for (const tri of I) for (const k of tri) { const p = P[k], m = g.transform;
                    soup.push(m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3], m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7], m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]); }
                const bakedBvh = bvhBuffersFromTriSoup(soup);
                const baked = await shoot({}, vg, { bvh: bakedBvh, bounds: meshBounds(bakedBvh) });
                const tree = await shoot({ instances: grid }, vg), list = await shoot({ instances: grid, instanceTree: false }, vg);
                const emptyG = await shoot({ cutout: 0 }, vg);
                const cut = await shoot({ cutout: 0.12 }, v0);
                const cutGrid = await shoot({ instances: grid, cutout: 0.12 }, vg), cutBaked = await shoot({ cutout: 0.12 }, vg, { bvh: bakedBvh, bounds: meshBounds(bakedBvh) });
                // per-triangle materials under an instance: the table's offset path
                const matBvh = bvhBuffersFromMesh(P, I, { materialIndex: I.map((_, i) => i % 2) });
                const { sbtRecord } = await import("/physics/render/rtPipeline.mjs");
                const matMesh = { bvh: matBvh, bounds: meshBounds(matBvh), meshRecords: [sbtRecord({ hit: "lambertian", albedo: [0.9, 0.1, 0.1] }), sbtRecord({ hit: "lambertian", albedo: [0.1, 0.9, 0.1] })] };
                const matPlain = await shoot({ meshMaterials: true }, v0, matMesh), matOne = await shoot({ meshMaterials: true, instances: [{ transform: ident }] }, v0, matMesh);
                // the microfacet material, lit, over the placements
                const mfPlain = await shoot({ material: "microfacet", direct: "mis" }, vg, { bvh: bakedBvh, bounds: meshBounds(bakedBvh) });
                const mf = await shoot({ material: "microfacet", direct: "mis", instances: grid }, vg);
                const cmp1 = (a, b) => { let same = 0, nan = 0, n = a.length; for (let i = 0; i < n; i++) { if (!isFinite(a[i]) || !isFinite(b[i])) nan++; if (Math.abs(a[i] - b[i]) <= 1e-3) same++; } return { same, nan, pixels: n }; };
                const coveredG = (f) => { const c = cmp(f, emptyG.f, 0); return c.pixels - c.bit; };
                out.v19 = { pixels: w * h, coveredPlain: covered(plain.f), coveredCut: covered(cut.f), coveredGrid: coveredG(tree.f), coveredBaked: coveredG(baked.f),
                    oneVsPlain: cmp(one.f, plain.f), movedVsPlain: cmp(moved.f, plain.f), awayVsEmpty: cmp(away.f, empty.f, 0),
                    treeVsList: cmp(tree.f, list.f, 0), gridVsBaked: cmp(tree.f, baked.f), gridVsPlainView: cmp(tree.f, plain.f),
                    cutVsPlain: cmp(cut.f, plain.f), cutGridVsBaked: cmp(cutGrid.f, cutBaked.f), cutGridVsGrid: cmp(cutGrid.f, tree.f),
                    matOneVsPlain: cmp(matOne.f, matPlain.f), matVsFlat: cmp(matPlain.f, plain.f),
                    mfVsBaked: cmp1(mf.f, mfPlain.f), gridBounds: tree.bounds, gb };
                // ---- 4h. v4925 -- a second mesh, the alpha rule, and the capture sky through placements ----
                const YP = [[-0.6,0,-0.6],[0.6,0,-0.6],[0.6,0,0.6],[-0.6,0,0.6],[0,1.4,0]], YI = [[0,4,1],[1,4,2],[2,4,3],[3,4,0],[0,1,2],[0,2,3]];
                const bB = bvhBuffersFromMesh(YP, YI), meshB = { bvh: bB, bounds: meshBounds(bB) };
                const grid2 = instanceGrid([mesh, meshB], 3), vg2 = viewOf(placedBounds(mesh, grid2, [meshB]));
                const soup2 = [];
                for (const g of grid2) { const PP = g.mesh ? YP : P, II = g.mesh ? YI : I;
                    for (const tri of II) for (const k of tri) { const p = PP[k], m = g.transform;
                        soup2.push(m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3], m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7], m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]); } }
                const baked2Bvh = bvhBuffersFromTriSoup(soup2);
                const two = await shoot({ instances: grid2, extraMeshes: [meshB] }, vg2), baked2 = await shoot({}, vg2, { bvh: baked2Bvh, bounds: meshBounds(baked2Bvh) });
                const empty2 = await shoot({ cutout: 0 }, vg2);
                const a0 = await shoot({ alpha: 0, spp: 1 }, v0), empty1 = await shoot({ cutout: 0, spp: 1 }, v0), a1 = await shoot({ alpha: 1 }, v0), a5 = await shoot({ alpha: 0.5 }, v0), a25 = await shoot({ alpha: 0.25 }, v0);
                const lightFrom = (f, e) => { let s = 0; for (let i = 0; i < f.length; i++) s += Math.abs(f[i] - e[i]); return s; };
                const sc = await shoot({ instances: grid, sky: "sceneCapture", envFaceSize: 8 }, vg);
                let scNan = 0; for (const v of sc.f) if (!isFinite(v)) scNan++;
                out.v24 = { pixels: w * h, twoVsBaked: cmp(two.f, baked2.f), coveredTwo: cmp(two.f, empty2.f, 0).pixels - cmp(two.f, empty2.f, 0).bit, coveredBaked2: cmp(baked2.f, empty2.f, 0).pixels - cmp(baked2.f, empty2.f, 0).bit,
                    a0VsEmpty: cmp(a0.f, empty1.f, 0), coveredA1: covered(a1.f), coveredPlain: covered(plain.f),
                    away: { plain: lightFrom(plain.f, empty.f), a25: lightFrom(a25.f, empty.f), a5: lightFrom(a5.f, empty.f), a1: lightFrom(a1.f, empty.f) },
                    scNan, scVsGradient: cmp(sc.f, tree.f) };
            }
            return out;
        }`,
    });
    if (!r.ok) throw new Error("runInEngineOrigin failed: " + r.reason + (r.pageErrors && r.pageErrors.length ? " | " + r.pageErrors.slice(0, 3).join(" | ") : ""));
    const { present, cube, cubeMicrofacet, cubeEnvMap, cubeDirectBsdf, cubeDirectNee, cubeDirectMis, cubeSceneCapture, accumBitExact, convergence, mesh, city, cityVertexColors, cityMeshMaterials, v19, v24 } = r.result;

    console.log("\n3. presentWgsl -- A DISTINCT-PER-PIXEL FRAME, PIXEL FOR PIXEL");
    say(`4x2, values include 1.5 and -0.3 to exercise the clamp`);
    // *** v4778 -- MATH.ROUND WAS THE WRONG REFERENCE AT EXACTLY ONE PIXEL, AND KEITH'S RIG FOUND IT. *** The red ramp is
    // i/8, so pixel 4 is 0.5 and 0.5*255 = 127.5 -- an exact tie, exact in float32 too. Math.round breaks ties UP (128);
    // the rig's adapter (win32, real GPU, an 8-bit unorm canvas format) wrote 127, and SwiftShader here writes 128. Nothing
    // in this pipeline rounds in WGSL: presentWgsl returns a clamped f32 and the float->unorm8 step is the fixed-function
    // write into the colour attachment. What that step must do, read from the specs themselves on 2026-10-04:
    //   WebGPU "process color attachments" only says "Set the value of attachment ... to color"; WGSL's 8unorm inverse
    //   channel transfer function is max(0, min(1, T)) -- clamping, no rounding rule at all (and that table is the
    //   storage-texel one; for an attachment write WGSL says nothing more).
    //   Vulkan, "Conversion From Floating-Point to Normalized Fixed-Point": convertFloatToUint "returns one of the two
    //   unsigned binary integer values ... closest to" f*(2^b-1); round to nearest is a SHOULD; an exact integer MUST
    //   come back as itself. Read alone that allows EITHER neighbour for any non-integer, not only at a tie.
    //   D3D11.3 functional spec 3.2.3.6 FLOAT -> UNORM: c*(2^n-1) + 0.5, truncated, with a 0.6 ULP tolerance on the
    //   integer side -- so a value within 0.6 of an integer may map to it. At a .5 tie BOTH neighbours are 0.5 away and
    //   both are legal; every other value in this fixture (fractions .125/.25/.375 off an integer) is >= 0.625 from
    //   the far neighbour, so under D3D (the rig's backend family) and Vulkan's SHOULD it has ONE answer, the nearest.
    //   (v4778 review: the row stays exact off the tie -- stricter than Vulkan's MUST, as asked; an adapter that
    //   truncates would go red here on a non-tie pixel and that is a finding to read, not a tolerance to widen.)
    // So the row is now what those say: nearest, exactly, wherever nearest is one integer; either neighbour at an exact
    // .5 tie and nowhere else. The fixture keeps its tie on purpose (it is the interesting pixel), the row requires at
    // least one tie so it cannot silently lose it, and it says which way this adapter broke it. 127 is the ODD
    // neighbour, so the rig is not ties-to-even either; 128 is both half-up and ties-to-even, so SwiftShader's 128 does
    // not tell those two apart. Measured at v4778 on this box (SwiftShader, bgra8unorm), the gate edited, run, and
    // restored byte for byte (cmp) each time:
    //   the rig's own pixels injected (px4 red = 127)                 -> exit=0, reports "px4 127.5 -> 127 (down, odd)"
    //   px5 red read as 160 -- ONE off, away from any tie (159.375)    -> exit=1, "px5 r*255=159.375 got [160,...], legal r 159"
    //   px4 red read as 129 -- one past the tie's two neighbours       -> exit=1, "px4 r*255=127.5 got [129,...], legal r 127 or 128"
    //   the fixture moved off its tie ((i + 0.004)/8)                  -> exit=1, "the fixture lost its tie"
    const presentRow = (P) => {
        const ties = [], wrong = [];
        for (let i = 0; i < P.w * P.h; i++) {
            const x = Math.fround(Math.fround(P.r01[i]) * 255), lo = Math.floor(x), got = P.px[i * 4];
            const tie = x - lo === 0.5, legal = tie ? [lo, lo + 1] : [Math.round(x)];
            if (tie) ties.push({ i, x, got, way: got === lo ? "down" : got === lo + 1 ? "up" : "to neither neighbour" });
            if (!legal.includes(got) || P.px[i * 4 + 1] !== 255 || P.px[i * 4 + 2] !== 0 || P.px[i * 4 + 3] !== 255)
                wrong.push(`px${i} r*255=${x} got [${P.px.slice(i * 4, i * 4 + 4).join(",")}], legal r ${legal.join(" or ")}`);
        }
        return { ties, wrong, pass: P.px.length === P.w * P.h * 4 && wrong.length === 0 && ties.length >= 1 };
    };
    const pr = presentRow(present);
    const tieSay = pr.ties.map((t) => `px${t.i} ${t.x} -> ${t.got} (${t.way}, ${t.got % 2 ? "odd" : "even"})`).join("; ");
    say(`attachment format ${present.fmt}; ${pr.ties.length} exact .5 tie(s): ${tieSay || "none"}`);
    ok(`!! every pixel is clamp(accum.r,0,1)*255 rounded to nearest -- exact wherever nearest is one integer, either neighbour only at an exact .5 tie (${pr.ties.length} here: ${tieSay || "none"}), g=255 (1.5 clamped), b=0 (-0.3 clamped), a=255`,
        pr.pass,
        (pr.wrong.length ? pr.wrong.join("; ") + " | " : "") + (pr.ties.length ? "" : "the fixture lost its tie | ") + JSON.stringify(present.px));

    console.log("\n4. A FABRICATED CUBE THROUGH makeRtSession -- device.compute()/device.pipeline() BOUND BY NAME");
    say(`bounds radius ${cube.boundsRadius.toFixed(4)} (expect sqrt(3)=${Math.sqrt(3).toFixed(4)}), ${cube.frameCount} frames accumulated`);
    say(`accumBuf: ${cube.nan} NaN/Inf, range [${cube.min.toFixed(4)}, ${cube.max.toFixed(4)}]`);
    ok("!! meshBounds() reads the BVH root's own box -- a unit cube's half-diagonal is exactly sqrt(3)",
        Math.abs(cube.boundsRadius - Math.sqrt(3)) < 1e-6, `${cube.boundsRadius} vs ${Math.sqrt(3)}`);
    ok("!! rtPipeline.mjs's bvh compute kernel, the accumulate kernel and the present kernel all bound BY NAME on one device -- no NaN, real range",
        cube.nan === 0 && cube.max > cube.min && cube.max <= 1.0 && cube.min >= 0.0,
        "this is the first time this WGSL has gone through gfx/device.js's classify()/bindByName rather than an index-based harness");

    console.log("\n4b. RTX ROUND 10 -- THE SAME FABRICATED CUBE, THROUGH material:\"microfacet\" (msComp:true) -- THE FIRST PRODUCTION CALLER");
    say(`accumBuf: ${cubeMicrofacet.nan} NaN/Inf, range [${cubeMicrofacet.min.toFixed(4)}, ${cubeMicrofacet.max.toFixed(4)}], ${cubeMicrofacet.frameCount} frames`);
    REPORT_ROWS.push(["cube, microfacet+msComp", "unit cube", `${cubeMicrofacet.frameCount} frames`,
        `range [${cubeMicrofacet.min.toFixed(4)}, ${cubeMicrofacet.max.toFixed(4)}]`]);
    ok("!! the SAME cube, the msE buffer built and bound BY NAME, roughness/ior/msTable packed each frame, through a REAL WebGPU device -- no NaN, real range",
        cubeMicrofacet.nan === 0 && cubeMicrofacet.max > cubeMicrofacet.min && cubeMicrofacet.max <= 1.0 && cubeMicrofacet.min >= 0.0,
        "proves the WIRING this round adds -- not just the math physics/render/rtPipeline-selfcheck.mjs's own section 14 already " +
        "proved in isolation -- actually executes end to end on a real device: this session's own msE storage buffer, and the " +
        "roughness/ior/msTable this session packs into the bvh uniform slot every frame");
    ok("!! and reads genuinely DIFFERENT from the plain Lambertian render of the IDENTICAL cube and camera -- material " +
        "selection actually changes the picture, not just \"doesn't crash\"",
        Math.abs(cubeMicrofacet.max - cube.max) > 1e-4 || Math.abs(cubeMicrofacet.min - cube.min) > 1e-4,
        `microfacet range [${cubeMicrofacet.min.toFixed(4)}, ${cubeMicrofacet.max.toFixed(4)}] vs lambertian range ` +
        `[${cube.min.toFixed(4)}, ${cube.max.toFixed(4)}]`);

    console.log("\n4c. RTX ROUND 11 -- THE SAME FABRICATED CUBE, THROUGH sky:\"envMap\" -- THE FIRST PRODUCTION CALLER OF envMap");
    say(`accumBuf: ${cubeEnvMap.nan} NaN/Inf, range [${cubeEnvMap.min.toFixed(4)}, ${cubeEnvMap.max.toFixed(4)}], ${cubeEnvMap.frameCount} frames`);
    REPORT_ROWS.push(["cube, envMap", "unit cube", `${cubeEnvMap.frameCount} frames`,
        `range [${cubeEnvMap.min.toFixed(4)}, ${cubeEnvMap.max.toFixed(4)}]`]);
    ok("!! the SAME cube, the baked atlas uploaded as a real rgba16float texture and bound BY NAME, through a REAL WebGPU device -- no NaN, real range",
        cubeEnvMap.nan === 0 && cubeEnvMap.max > cubeEnvMap.min && cubeEnvMap.min >= 0.0,
        "proves the WIRING this round adds -- not just the math physics/render/rtPipeline-selfcheck.mjs's own section 12 already " +
        "proved in isolation -- actually executes end to end on a real device: the atlas this session bakes, half-float-packs, " +
        "and binds as \"tAtlas\". No upper bound asserted here on purpose -- envRadianceOf's own sun highlight peaks near 6.5, " +
        "well above the plain gradient's own [0.3,1.0] range, and a sky ray reading that value unclamped is the EXPECTED result, " +
        "not a defect (presentWgsl's own clamp only applies at the display step, never to accumBuf itself)");
    ok("!! and reads genuinely DIFFERENT from the plain gradient-sky render of the IDENTICAL cube and camera -- envMap selection " +
        "actually changes the picture, not just \"doesn't crash\"",
        Math.abs(cubeEnvMap.max - cube.max) > 1e-4 || Math.abs(cubeEnvMap.min - cube.min) > 1e-4,
        `envMap range [${cubeEnvMap.min.toFixed(4)}, ${cubeEnvMap.max.toFixed(4)}] vs gradient range ` +
        `[${cube.min.toFixed(4)}, ${cube.max.toFixed(4)}]`);

    console.log("\n4d. RTX ROUND 12 -- THE SAME FABRICATED CUBE, THROUGH direct:\"nee\" AND direct:\"mis\" -- THE FIRST PRODUCTION CALLER OF EITHER, THE FIRST REAL LIGHT");
    say(`bsdf (fresh, no light): mean=${cubeDirectBsdf.mean.toFixed(6)} range [${cubeDirectBsdf.min.toFixed(4)}, ${cubeDirectBsdf.max.toFixed(4)}]`);
    say(`nee:  accumBuf ${cubeDirectNee.nan} NaN/Inf, mean=${cubeDirectNee.mean.toFixed(6)} range [${cubeDirectNee.min.toFixed(4)}, ${cubeDirectNee.max.toFixed(4)}]`);
    say(`mis:  accumBuf ${cubeDirectMis.nan} NaN/Inf, mean=${cubeDirectMis.mean.toFixed(6)} range [${cubeDirectMis.min.toFixed(4)}, ${cubeDirectMis.max.toFixed(4)}]`);
    REPORT_ROWS.push(["cube, direct:nee", "unit cube + light", "6 frames", `mean ${cubeDirectNee.mean.toFixed(6)} vs bsdf ${cubeDirectBsdf.mean.toFixed(6)}`]);
    REPORT_ROWS.push(["cube, direct:mis", "unit cube + light", "6 frames", `mean ${cubeDirectMis.mean.toFixed(6)} vs bsdf ${cubeDirectBsdf.mean.toFixed(6)}`]);
    ok("!! direct:\"nee\" -- the light this round bakes into sbt, packed through pipelineUniforms and sampled via rtPipeline.mjs's own NEE loop, through a REAL WebGPU device -- no NaN, real range",
        cubeDirectNee.nan === 0 && cubeDirectNee.max > cubeDirectNee.min && cubeDirectNee.min >= 0.0,
        "proves the WIRING this round adds -- not just the math physics/render/rtPipeline-selfcheck.mjs's own section 13 " +
        "already proved in isolation -- actually executes end to end: a real sbtRecord light, scaled against this " +
        "cube's own mesh.bounds, built and bound the first time any production caller has ever passed one");
    ok("!! direct:\"mis\" -- the same light, sampled via rtPipeline.mjs's own MIS weighting instead -- no NaN, real range",
        cubeDirectMis.nan === 0 && cubeDirectMis.max > cubeDirectMis.min && cubeDirectMis.min >= 0.0,
        "the same proof as direct:\"nee\" just above, for the MIS-weighted technique specifically, through the SAME real light");
    // *** min/max ALONE IS THE WRONG METRIC HERE -- FOUND BY ACTUALLY RUNNING IT, NOT ASSUMED FROM ROUND 10/11's
    // OWN "genuinely different" PRECEDENT. *** Every one of bsdf/nee/mis pins the SAME two extreme pixels (a
    // sky ray and a Fresnel highlight), so min/max alone reads byte-for-byte IDENTICAL across all three despite
    // the light genuinely lighting the cube -- a real, once-red finding during this round's own gate-writing,
    // not a hypothetical. `mean` is the sensitive signal: nee and mis (both unbiased estimators of the SAME lit
    // scene) must agree with EACH OTHER far more closely than either agrees with the unlit bsdf-only baseline --
    // the actual signature a real, working light gives, not just "some number changed by some amount".
    const meanGap = (a, b) => Math.abs(a - b) / ((a + b) / 2);
    const neeVsBsdf = meanGap(cubeDirectNee.mean, cubeDirectBsdf.mean), neeVsMis = meanGap(cubeDirectNee.mean, cubeDirectMis.mean);
    say(`mean gaps: nee-vs-bsdf ${(neeVsBsdf * 100).toFixed(3)}%, nee-vs-mis ${(neeVsMis * 100).toFixed(3)}% (expect nee-vs-mis << nee-vs-bsdf)`);
    // *** THIS BAND IS A MEASURED VALUE, NOT A LOOSE SANITY FLOOR -- an adversarial review found the first draft's
    // `neeVsBsdf > 1e-4` floor would still pass a light wired 10-50x too dim or too bright (the real gap is 0.77%,
    // 77x that floor), and its `< 0.25` ratio had real margin against the measured ~0.0036 but was not itself tight
    // enough to positively rule out a partially-contaminated MIS implementation. Both are narrowed here to bands
    // that still comfortably contain the real, reproducible (fully deterministic -- no true randomness, seeded by
    // frame count alone) measured values with headroom, not to the measured values exactly. ***
    ok("!! direct:\"nee\" and direct:\"mis\" agree with EACH OTHER (both lit by the SAME light) far more closely than either agrees with the fresh bsdf-only, NO-LIGHT baseline",
        neeVsMis < neeVsBsdf * 0.1 && neeVsBsdf > 0.002 && neeVsBsdf < 0.05,
        `nee mean ${cubeDirectNee.mean.toFixed(6)}, mis mean ${cubeDirectMis.mean.toFixed(6)}, bsdf-only mean ${cubeDirectBsdf.mean.toFixed(6)} -- ` +
        "the light this round adds is actually visible and actually lighting the cube (within a band around the real, " +
        "measured ~0.77% shift -- not merely 'some number changed'), not built and silently discarded, and not off by " +
        "an order of magnitude in either direction");
    ok("!! direct:\"mis\" is a GENUINELY DISTINCT per-pixel render from direct:\"nee\", not merely a close MEAN -- " +
        "a position-weighted checksum over the whole accumulation buffer, not just its average",
        cubeDirectNee.checksum !== cubeDirectMis.checksum,
        `nee checksum ${cubeDirectNee.checksum}, mis checksum ${cubeDirectMis.checksum} -- identical checksums here ` +
        "would mean direct:\"mis\" produced byte-identical output to direct:\"nee\", the exact signature of a copy-paste " +
        "bug where MIS silently reuses NEE's own code path rather than its own weighting, which the mean-gap check " +
        "above cannot tell apart from a real, independently-computed MIS render (found by an adversarial review)");

    console.log("\n4e. RTX ROUND 13 -- THE SAME FABRICATED CUBE, THROUGH sky:\"sceneCapture\" -- THE FIRST PRODUCTION CALLER");
    say(`accumBuf: ${cubeSceneCapture.nan} NaN/Inf, range [${cubeSceneCapture.min.toFixed(4)}, ${cubeSceneCapture.max.toFixed(4)}], ${cubeSceneCapture.frameCount} frames`);
    REPORT_ROWS.push(["cube, sceneCapture", "unit cube", `${cubeSceneCapture.frameCount} frames`,
        `range [${cubeSceneCapture.min.toFixed(4)}, ${cubeSceneCapture.max.toFixed(4)}]`]);
    ok("!! the SAME cube, the atlas baked from makeSceneRadianceOf's own real ray-BVH trace and uploaded as a real " +
        "rgba16float texture bound BY NAME, through a REAL WebGPU device -- no NaN, real range",
        cubeSceneCapture.nan === 0 && cubeSceneCapture.max > cubeSceneCapture.min && cubeSceneCapture.min >= 0.0,
        "proves the WIRING this round adds -- not just section 1d's own GPU-free claim that makeSceneRadianceOf() " +
        "itself is correct in isolation -- actually executes end to end: a real BVH trace against this cube's own " +
        "mesh, baked into a real atlas and bound the first time any production caller has ever passed a scene-derived radianceOf");
    ok("!! and reads genuinely DIFFERENT from the sky:\"envMap\" render of the IDENTICAL cube and camera -- the scene-captured " +
        "atlas's own CONTENT actually differs from the analytic one, not just \"doesn't crash\"",
        Math.abs(cubeSceneCapture.max - cubeEnvMap.max) > 1e-4 || Math.abs(cubeSceneCapture.min - cubeEnvMap.min) > 1e-4,
        `sceneCapture range [${cubeSceneCapture.min.toFixed(4)}, ${cubeSceneCapture.max.toFixed(4)}] vs envMap range ` +
        `[${cubeEnvMap.min.toFixed(4)}, ${cubeEnvMap.max.toFixed(4)}] -- both generate BYTE-IDENTICAL WGSL (section 1d's own ` +
        "claim), so this is the one check proving the JS-level choice of radianceOf function actually reaches the bound texture");
    // *** MEAN, NOT JUST MIN/MAX -- an adversarial review pointed at this file's OWN section 4d history (a few
    // sections above): min/max there read byte-IDENTICAL across a real, working change because both extremes
    // were pinned by unrelated pixels, and mean was the metric that actually caught it. The min/max check above
    // IS already sabotage-confirmed against a total-substitution bug (this round's own sabotage log), but a
    // SUBTLE partial difference confined to a few texels could in principle move mean while leaving the two
    // extreme pixels untouched -- so both metrics are checked, not one instead of the other. ***
    say(`means: sceneCapture ${cubeSceneCapture.mean.toFixed(6)}, envMap ${cubeEnvMap.mean.toFixed(6)}`);
    ok("!! the two renders' own MEANS differ too, not just their extremes",
        Math.abs(cubeSceneCapture.mean - cubeEnvMap.mean) > 1e-4,
        `sceneCapture mean ${cubeSceneCapture.mean.toFixed(6)} vs envMap mean ${cubeEnvMap.mean.toFixed(6)} -- a difference confined ` +
        "entirely to the two extreme pixels min/max alone track would leave the bulk of the atlas's own content unverified");

    console.log("\n4f. RTX ROUND 14 (task #99) -- accumBuf's BIT-EXACTNESS AGAINST REAL PER-FRAME RENDERS, AND K-FRAMES-vs-ONE-LARGER-SPP WITHIN MEASURED NOISE");
    say(`bit-exact: K=${accumBitExact.K} frames of spp=${accumBitExact.S}, ${accumBitExact.n} pixels, max|accumBuf - handMean|=${accumBitExact.maxDelta.toExponential(3)}`);
    ok("!! accumBuf after K REAL renderFrame() calls equals the hand-computed arithmetic mean of each call's own " +
        "RAW per-frame output, to floating-point precision -- not fabricated input (section 2's own scope), real " +
        "rendered frames read back between calls",
        accumBitExact.maxDelta < 1e-4,
        `max delta ${accumBitExact.maxDelta.toExponential(3)} across ${accumBitExact.n} pixels -- this is the FIRST check in this file that ` +
        "cross-checks the FINAL accumulated result against the INDIVIDUAL frames that actually went into it, closing the gap between " +
        "section 2's own isolated-arithmetic proof (fabricated numbers) and sections 4/4b/etc.'s own sanity checks (real renders, but only " +
        "checked for NaN/range, never against their own inputs)");

    {
        const meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;
        const sdOf = (v, m) => Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1));
        const { accVals, largeVals, K, S, M } = convergence;
        const accM = meanOf(accVals), accRelSd = sdOf(accVals, accM) / accM;
        const largeM = meanOf(largeVals), largeRelSd = sdOf(largeVals, largeM) / largeM;
        const ratio = largeM / accM;
        const bound = 3 * Math.sqrt((accRelSd / Math.sqrt(K)) ** 2 + (largeRelSd / Math.sqrt(M)) ** 2);
        say(`K=${K} frames of spp=${S} (${K} seeded trials): mean ${accM.toFixed(6)} (relSd ${(accRelSd * 100).toFixed(2)}%); ` +
            `1 frame of spp=${K * S} (${M} seeded trials): mean ${largeM.toFixed(6)} (relSd ${(largeRelSd * 100).toFixed(2)}%); ` +
            `ratio ${ratio.toFixed(6)}, bound ${bound.toFixed(6)}`);
        REPORT_ROWS.push(["accumulate convergence (task #99)", `${K}x spp${S} vs 1x spp${K * S}`, `${K}+${M} seeded trials`,
            `|ratio-1|=${Math.abs(ratio - 1).toExponential(2)}, bound=${bound.toExponential(2)}`]);
        ok("!! both sides show REAL per-seed noise -- neither relSd is near zero, which would mean a seed never reached the render",
            accRelSd > 1e-3 && largeRelSd > 1e-3, `accRelSd ${(accRelSd * 100).toFixed(3)}%, largeRelSd ${(largeRelSd * 100).toFixed(3)}%`);
        ok("!! *** K ACCUMULATED FRAMES OF spp=S AGREE WITH ONE FRAME OF spp=K*S, WITHIN 3 MEASURED STANDARD ERRORS -- " +
            "THE STATISTICAL CLAIM THIS FILE'S OWN HEADER HAS SAID SINCE ROUND 3 IT DOES NOT MAKE ***",
            Math.abs(ratio - 1) < bound,
            `accumulated-frames mean ${accM.toFixed(6)} vs single-larger-dispatch mean ${largeM.toFixed(6)} -- the two configurations walk ` +
            "genuinely DIFFERENT random sequences (rngState is seeded once per DISPATCH, so K frames of spp=1 evolve differently than one " +
            "frame of spp=K, exactly as this file's own header states) and are never claimed bit-exact against each other -- what IS claimed, " +
            "and what this proves, is that both are UNBIASED estimators of the SAME expected radiance, agreeing within their own measured noise");
    }

    console.log("\n5. A REAL GLB, THROUGH THE FULL loadMeshBvh -> makeRtSession -> device.frame PATH");
    say(`vendor/kenney-city/models/pavement.glb: ${mesh.byteLength} bytes -> ${mesh.triangleCount} triangles, ${mesh.vertexCount} vertices`);
    say(`bounds ${JSON.stringify(mesh.bounds)}`);
    say(`accumBuf after ${mesh.frameCount} frames: ${mesh.nan} NaN/Inf, range [${mesh.min.toFixed(4)}, ${mesh.max.toFixed(4)}], ${mesh.distinct} distinct (of 1000ths) values`);
    REPORT_ROWS.push(["pavement.glb", `${mesh.triangleCount} tris`, `${mesh.frameCount} frames`, `${mesh.distinct} distinct, range [${mesh.min.toFixed(3)}, ${mesh.max.toFixed(3)}]`]);
    ok("the parsed mesh is the file this gate actually asked for -- 20 triangles, 24 vertices, a thin tile",
        mesh.triangleCount === 20 && mesh.vertexCount === 24,
        "a wrong count here would mean colliderFromGLB.mjs's own bridge (GLBParser.parse -> meshTriples -> bvhBuffersFromMesh) stopped matching what loadMeshBvh calls");
    ok("!! real mesh, real camera, real accumulation: no NaN/Inf and genuine spatial variance -- not a blank or broken frame",
        mesh.nan === 0 && mesh.distinct > 20 && mesh.max > mesh.min,
        "informal by design -- there is no CPU radiance oracle for a triangle mesh (rtPipeline.mjs's own header); " +
        "what IS checked is that the whole present path produces a real, varied picture rather than sky, black, or NaN");

    console.log("\n5b. RTX ROUND 5 -- THE PROCEDURALLY GENERATED SCENE, THROUGH THE FULL loadCityBvh -> makeRtSession -> device.frame PATH");
    say(`world/cityChunkScene.mjs's citySceneMesh(): ${city.triangleCount} triangles, ${city.vertexCount} vertices`);
    say(`bounds ${JSON.stringify(city.bounds)}`);
    say(`accumBuf after ${city.frameCount} frames: ${city.nan} NaN/Inf, range [${city.min.toFixed(4)}, ${city.max.toFixed(4)}], ${city.distinct} distinct (of 1000ths) values`);
    REPORT_ROWS.push(["city scene", `${city.triangleCount} tris`, `${city.frameCount} frames`, `${city.distinct} distinct, range [${city.min.toFixed(3)}, ${city.max.toFixed(3)}]`]);
    ok("the generated scene is the fixture this gate actually asked for -- world/cityChunkScene.mjs's own DEFAULT_BUILDING, 120 triangles, 360 vertices",
        city.triangleCount === 120 && city.vertexCount === 360,
        "a wrong count here would mean CityGen.js, chunkMesherCore.js, or bvhBuffersFromTriSoup() stopped matching what world/cityChunkScene.mjs's own front door already measures (node world/cityChunkScene.mjs)");
    ok("!! real procedurally generated mesh, real camera, real accumulation: no NaN/Inf and genuine spatial variance",
        city.nan === 0 && city.distinct > 20 && city.max > city.min,
        "same informal-by-design reasoning as section 5's real GLB -- no CPU radiance oracle for a triangle mesh, so what's checked is a real, varied picture rather than sky, black, or NaN");

    console.log("\n5c. RTX ROUND 15 -- THE SAME CITY SCENE, THROUGH vertexColors:true -- THE FIRST PRODUCTION CALLER OF rtPipeline.mjs's OWN vertexColors OPTION");
    say(`accumBuf after ${cityVertexColors.frameCount} frames: ${cityVertexColors.nan} NaN/Inf, range [${cityVertexColors.min.toFixed(4)}, ${cityVertexColors.max.toFixed(4)}], mean ${cityVertexColors.mean.toFixed(6)}`);
    REPORT_ROWS.push(["city scene, vertexColors", `${city.triangleCount} tris`, `${cityVertexColors.frameCount} frames`,
        `mean ${cityVertexColors.mean.toFixed(6)} vs flat-albedo ${city.mean.toFixed(6)}`]);
    ok("!! the SAME real city scene, world/cityChunkScene.mjs's own citySceneMesh() cols hand-off through loadCityBvh's " +
        "new colors wiring, bvhBuffersFromTriSoup's own vertColors packing, and makeRtSession's new vertexColors switch, " +
        "through a REAL WebGPU device -- no NaN, real range",
        cityVertexColors.nan === 0 && cityVertexColors.max > cityVertexColors.min && cityVertexColors.min >= 0.0,
        "proves the WIRING this round adds -- not just section 1f's own GPU-free claim that the right WGSL is generated " +
        "and the right buffer bound by name -- actually executes end to end: real per-vertex color data, computed by " +
        "citySceneMesh() itself, reaching a real bound storage buffer and changing what a real device renders");
    // *** MEAN, NOT JUST MIN/MAX -- the same lesson section 4d/4e's own history in this file already paid for: min/max
    // alone can pin on unrelated pixels while a real, working change moves the bulk of the picture. out.city was
    // extended with its own `mean` field specifically so this comparison has a metric that isn't extreme-pixel-only. ***
    ok("!! and reads genuinely DIFFERENT from the flat-albedo render of the IDENTICAL scene and camera (section 5b) -- " +
        "vertex colors actually changes the picture, not just \"doesn't crash\", via BOTH range and mean",
        (Math.abs(cityVertexColors.max - city.max) > 1e-4 || Math.abs(cityVertexColors.min - city.min) > 1e-4) &&
        Math.abs(cityVertexColors.mean - city.mean) > 1e-4,
        `vertexColors range [${cityVertexColors.min.toFixed(4)}, ${cityVertexColors.max.toFixed(4)}] mean ${cityVertexColors.mean.toFixed(6)} ` +
        `vs flat-albedo range [${city.min.toFixed(4)}, ${city.max.toFixed(4)}] mean ${city.mean.toFixed(6)}`);

    console.log("\n5d. RTX ROUND 17 -- THE SAME CITY SCENE, THROUGH meshMaterials:true -- THE FIRST PRODUCTION CALLER OF rtPipeline.mjs's OWN meshMaterials/bvhMatIdx/meshSbtBuffer CAPABILITY");
    say(`accumBuf after ${cityMeshMaterials.frameCount} frames: ${cityMeshMaterials.nan} NaN/Inf, range [${cityMeshMaterials.min.toFixed(4)}, ${cityMeshMaterials.max.toFixed(4)}], mean ${cityMeshMaterials.mean.toFixed(6)}`);
    REPORT_ROWS.push(["city scene, meshMaterials", `${city.triangleCount} tris, ${cityMeshMaterials.recordCount} records`, `${cityMeshMaterials.frameCount} frames`,
        `mean ${cityMeshMaterials.mean.toFixed(6)} vs flat-albedo ${city.mean.toFixed(6)}`]);
    ok("the real city scene actually uses MORE THAN ONE material -- world/chunkMesherCore.js's own DEFAULT_BUILDING " +
        "stamped onto its own ground plane touches at least stone, dirt, sand and snow (see its own PALETTE)",
        cityMeshMaterials.recordCount > 1,
        "a wrong count here (1) would mean materialTableFromCodes() collapsed every distinct voxel to one record, " +
        "silently defeating this round's own \"multi\" claim for the default fixture this gate actually asked for");
    ok("!! the SAME real city scene, chunkMesherCore.js's own matIds -> citySceneMesh's matCodes -> " +
        "materialTableFromCodes' own compact index+PALETTE records -> bvhBuffersFromTriSoup's own matIndex " +
        "packing -> makeRtSession's own WGSL switch, through a REAL WebGPU device -- no NaN, real range",
        cityMeshMaterials.nan === 0 && cityMeshMaterials.max > cityMeshMaterials.min && cityMeshMaterials.min >= 0.0,
        "proves the WIRING this round adds -- not just section 1h's own GPU-free claim that the right WGSL is " +
        "generated and the right buffers bound by name -- actually executes end to end: real per-triangle voxel " +
        "material data, derived from world/chunkMesherCore.js's own PALETTE, reaching real bound storage buffers " +
        "and changing what a real device renders");
    // *** MEAN, NOT JUST MIN/MAX -- the same lesson section 4d/4e/5c's own history in this file already paid
    // for: min/max alone can pin on unrelated pixels while a real, working change moves the bulk of the picture. ***
    ok("!! and reads genuinely DIFFERENT from the flat-albedo render of the IDENTICAL scene and camera (section 5b) -- " +
        "per-triangle materials actually change the picture, not just \"doesn't crash\", via BOTH range and mean",
        (Math.abs(cityMeshMaterials.max - city.max) > 1e-4 || Math.abs(cityMeshMaterials.min - city.min) > 1e-4) &&
        Math.abs(cityMeshMaterials.mean - city.mean) > 1e-4,
        `meshMaterials range [${cityMeshMaterials.min.toFixed(4)}, ${cityMeshMaterials.max.toFixed(4)}] mean ${cityMeshMaterials.mean.toFixed(6)} ` +
        `vs flat-albedo range [${city.min.toFixed(4)}, ${city.max.toFixed(4)}] mean ${city.mean.toFixed(6)}`);
    // *** A POSITION-WEIGHTED CHECKSUM, NOT JUST MEAN/RANGE -- AN ADVERSARIAL REVIEW'S OWN FINDING. *** Mean and
    // range are both aggregate stats: a bug that PERMUTES which triangle gets which material while preserving
    // the scene's own overall colour balance could in principle still pass the check just above. The same
    // position-weighted checksum round 12's own direct:"nee"-vs-"mis" distinctness check already established
    // (section 4d, above) closes that gap here too -- two renders with the SAME mean but a DIFFERENT per-pixel
    // arrangement read as different under this metric even when they would not under mean/range alone.
    ok("!! and the two renders' own POSITION-WEIGHTED CHECKSUMS differ too, not just their aggregate mean/range -- " +
        "closes the gap a permuted-but-mean-preserving material assignment could otherwise slip through",
        cityMeshMaterials.checksum !== city.checksum,
        `meshMaterials checksum ${cityMeshMaterials.checksum} vs flat-albedo checksum ${city.checksum} -- identical ` +
        "checksums here would mean the two renders are pixel-for-pixel the same despite meshMaterials:true, the " +
        "exact signature a mean/range comparison alone cannot rule out");

    console.log("\n4g. v4919 -- INSTANCES, THE TREE OVER THEM AND THE ANY-HIT CUTOUT, THROUGH makeRtSession ON A REAL DEVICE -- THE FIRST CALLER OUTSIDE rtPipeline's OWN GATE");
    {
        // One dispatch each, 48 x 36, spp 4, read raw: the same seed and the same per-pixel generator in every session,
        // so two sessions that trace the same rays agree to the BIT and a pixel that differs is a ray that went elsewhere.
        const N = v19.pixels, pct = (c) => (100 * c.same / c.pixels).toFixed(1) + "%";
        // v4925 -- WAS 0.97, against a measured 99.4% (1717 of 1728) that v4919 put down to f32 putting rays either side of an
        // edge. It was not: physics/render/rtPipeline.mjs's bounce rays re-hit their own slanted faces when a fixed 1e-6
        // offset was smaller than f32's error in the hit point (rtSpawnEps, v4925). With that fixed every comparison
        // below reads 100% here (1728 of 1728, 1728 of 1728 cut, 5184 of 5184 lit), and the floor holds that.
        const FLOOR = 0.995;   // SABOTAGE (v4925): the spawn offset left fixed -> 2 red here, 1717 and 1709 of 1728, the readings v4919 shipped with
        say(`a 2 x 1.2 x 1.8 box, off-centre, that is not its own quarter turn: ${v19.coveredPlain} of ${N} pixels covered (differ from the sky alone); nine placements: ${v19.coveredGrid}`);
        REPORT_ROWS.push(["nine instances vs nine baked", `${v19.gridVsBaked.bit} of ${N} pixels bit-identical`, `tree vs list ${v19.treeVsList.bit} of ${N}`, `cutout ${v19.cutGridVsBaked.bit} of ${N}`]);
        ok(`*** ONE IDENTITY INSTANCE IS THE MESH: ${v19.oneVsPlain.bit} of ${N} pixels bit-identical to the session with no instances ***`,
            v19.oneVsPlain.bit === N && v19.oneVsPlain.nan === 0 && v19.coveredPlain > N / 10,
            "the instance's record carries the session's albedo and its transform is exact, so nothing may move");
        ok(`*** AN INSTANCE MOVED BY (3, -2, 5), SEEN BY A CAMERA MOVED THE SAME WAY, IS THE SAME PICTURE: ${v19.movedVsPlain.same} of ${N} within 1e-3 (${v19.movedVsPlain.bit} to the bit) ***`,
            v19.movedVsPlain.same >= N * FLOOR && v19.movedVsPlain.nan === 0, `worst difference ${v19.movedVsPlain.worst.toExponential(2)}`);
        ok(`*** THE TREE AND THE LIST AGREE ON EVERY PIXEL of the nine placements: ${v19.treeVsList.bit} of ${N} bit-identical ***`,
            v19.treeVsList.bit === N && v19.coveredGrid > N / 20, "the list is the tree's control: same buffer, same rays, a different walk");
        ok(`*** THE NINE PLACEMENTS ARE WHERE instanceGrid() PUT THEM: against the same nine baked into one mesh's triangles on the CPU and drawn with NO instances, ${v19.gridVsBaked.same} of ${N} within 1e-3 (${pct(v19.gridVsBaked)}), and ${v19.coveredGrid} covered against ${v19.coveredBaked} ***`,
            v19.gridVsBaked.same >= N * FLOOR && Math.abs(v19.coveredGrid - v19.coveredBaked) <= 6 && v19.gridVsBaked.nan === 0,
            `turns, offsets and normals all have to be right for this: a quarter turn the wrong way moves whole boxes. Worst difference ${v19.gridVsBaked.worst.toFixed(3)}, at ${N - v19.gridVsBaked.same} pixel(s) (11 before v4925's spawn offset)`);
        ok(`  and that is not the one mesh seen from further off: against the plain session's own picture only ${v19.gridVsPlainView.same} of ${N} agree`,
            v19.gridVsPlainView.same < N * FLOOR);
        ok(`an instance 5000 units behind the scene leaves the sky alone, bit for bit -- and that sky is the frame \`cutout: 0\` draws: ${v19.awayVsEmpty.bit} of ${N}`,
            v19.awayVsEmpty.bit === N, "two features, one empty picture: a mesh that is all hole and a mesh that is not there");
        ok(`*** THE CUTOUT OPENS THE MESH: ${v19.coveredCut} pixels covered against ${v19.coveredPlain} solid, ${N - v19.cutVsPlain.same} pixels changed ***`,
            v19.coveredCut > 0 && v19.coveredCut < v19.coveredPlain && v19.cutVsPlain.same < N - 20 && v19.cutVsPlain.nan === 0,
            "fewer and not none: a ray through a front hole still meets the back wall unless it finds a hole there too");
        ok(`*** AND THE CUTOUT IS ASKED IN OBJECT SPACE under an instance: nine cut placements against nine cut baked, ${v19.cutGridVsBaked.same} of ${N} within 1e-3 (${pct(v19.cutGridVsBaked)}) -- and ${N - v19.cutGridVsGrid.same} pixels from the solid nine ***`,
            v19.cutGridVsBaked.same >= N * FLOOR && v19.cutGridVsGrid.same < N - 20 && v19.cutGridVsBaked.nan === 0);
        ok(`per-triangle materials under an instance: one identity instance at offset 0 is the plain meshMaterials session, ${v19.matOneVsPlain.bit} of ${N} to the bit -- and not the flat one (${N - v19.matVsFlat.same} pixels differ)`,
            v19.matOneVsPlain.bit === N && v19.matVsFlat.same < N - 50);
        ok(`the microfacet material, lit by MIS, over the nine placements: ${v19.mfVsBaked.same} of ${v19.mfVsBaked.pixels} values within 1e-3 of the nine baked in, no NaN`,
            v19.mfVsBaked.same >= v19.mfVsBaked.pixels * FLOOR && v19.mfVsBaked.nan === 0, "the light is placed by the same bounds in both sessions, so it too has to stand where placedBounds() says");
        ok("the session's bounds on the device are placedBounds()'s", JSON.stringify(v19.gridBounds) === JSON.stringify(v19.gb));
    }

    console.log("\n4h. v4925 -- A SECOND MESH, THE ALPHA RULE, AND THE CAPTURE SKY THROUGH PLACEMENTS, ON A REAL DEVICE");
    {
        const N = v24.pixels;
        REPORT_ROWS.push(["two meshes, nine instances, vs baked", `${v24.twoVsBaked.same} of ${N} within 1e-3`, `${v24.coveredTwo} covered vs ${v24.coveredBaked2}`, ""]);
        ok(`*** TWO MESHES under nine placements -- box and pyramid in turn, through extraMeshes -- are where instanceGrid() put them: ${v24.twoVsBaked.same} of ${N} within 1e-3 of the same nine baked into one mesh, ${v24.coveredTwo} covered against ${v24.coveredBaked2} ***`,
            v24.twoVsBaked.same >= N * 0.995 && v24.coveredTwo === v24.coveredBaked2 && v24.coveredTwo > N / 20 && v24.twoVsBaked.nan === 0);
        // AT ONE SAMPLE A PIXEL, and why: a refused candidate still draws its random number, so at four samples the pixel's
        // later samples jitter elsewhere in it and read a slightly different sky. The first draft asked for the bit at four
        // and got 1389 of 1728 -- the 339 others being exactly the pixels the mesh covers; within 1e-3 it got 1614, the
        // sky's gradient across a pixel being larger than that. At one sample the jitter is drawn before any any-hit draw.
        ok(`*** ALPHA 0 is see-through: every candidate refused, and at one sample a pixel the frame is the empty frame bit for bit (${v24.a0VsEmpty.bit} of ${N}) ***`,
            v24.a0VsEmpty.bit === N);
        ok(`  and ALPHA 1 covers exactly what the solid mesh covers: ${v24.coveredA1} pixels against ${v24.coveredPlain}`, v24.coveredA1 === v24.coveredPlain && v24.coveredPlain > 0);
        ok(`  and the frame leaves the empty one further as alpha rises: ${v24.away.a25.toFixed(1)} at 0.25, ${v24.away.a5.toFixed(1)} at 0.5, ${v24.away.a1.toFixed(1)} at 1`,
            0 < v24.away.a25 && v24.away.a25 < v24.away.a5 && v24.away.a5 < v24.away.a1,
            "not in proportion: a ray through a closed box meets two faces, and is refused at each with probability 1 - p");
        ok(`*** the capture sky over NINE PLACEMENTS renders on the device: no NaN, and not the gradient sky's picture (${N - v24.scVsGradient.same} pixels differ) ***`,
            v24.scNan === 0 && v24.scVsGradient.same < N - 20, "refused from v4919 to v4923");
    }

    console.log("\n6. THE LIVE PAGE ITSELF");
    const page = read("rtx-viewer.html");
    ok("carries demo:title/demo:desc/demo:category and imports render/rtViewer.mjs",
        /demo:title/.test(page) && /demo:desc/.test(page) && /demo:category/.test(page) && /render\/rtViewer\.mjs/.test(page));
    ok("presents to the canvas normally (no offscreen at requestDevice or per-frame) -- this gate's own device.frame " +
       "calls all pass {offscreen:true,read:true} explicitly, which the live page does not",
        /requestDevice\(/.test(page) && !/offscreen:\s*true/.test(page));
    ok("the front door links it", /href="\/rtx-viewer\.html"/.test(read("server.html")));
    ok("!! RTX round 5 -- the page imports loadCityBvh and reads the scene toggle from the URL, not just loadMeshBvh",
        /loadCityBvh/.test(page) && /scene.*==.*["']city["']|["']city["'].*scene/.test(page),
        "a page that only ever loaded the hardcoded pavement tile would still pass every check above this one");
    ok("!! RTX round 10 -- the page reads a `material` URL param and passes it into makeRtSession, not just the hardcoded default",
        /material.*==.*["']microfacet["']|["']microfacet["'].*material/.test(page) &&
        /material\s*:\s*MATERIAL/.test(page),
        "a page that never read the param would still call makeRtSession successfully (material defaults to " +
        "\"lambertian\") and every check above this one would still pass -- this is the one assertion that would " +
        "catch a demo wired to the JS module but never actually reachable from the page's own toggle");
    ok("!! RTX round 11 -- the page reads a `sky` URL param and passes it into makeRtSession, not just the hardcoded gradient default",
        /SKY_VALUES/.test(page) && /sky\s*:\s*SKY/.test(page),
        "a page that never read the param would still call makeRtSession successfully (sky defaults to " +
        "\"gradient\") and every check above this one would still pass -- the same shape of gap round 10's own " +
        "material check exists to catch, extended to the third toggle -- this regex was updated when round 13 " +
        "changed `sky`'s own reading code from a binary === check to a three-value array (see round 13's own " +
        "check just below), so it now matches SKY_VALUES the same way round 12's own DIRECT_VALUES check already does");
    ok("!! RTX round 12 -- the page reads a `direct` URL param and passes it into makeRtSession, not just the hardcoded bsdf default",
        /DIRECT_VALUES/.test(page) && /direct\s*:\s*DIRECT/.test(page),
        "a page that never read the param would still call makeRtSession successfully (direct defaults to " +
        "\"bsdf\") and every check above this one would still pass -- the same shape of gap round 10/11's own " +
        "checks exist to catch, extended to the fourth toggle");
    ok("!! RTX round 13 -- \"sceneCapture\" is a real, reachable THIRD value of the page's own `sky` toggle, not just an " +
        "option makeRtSession accepts with no way to reach it from the page",
        /SKY_VALUES\s*=\s*\[[^\]]*["']sceneCapture["'][^\]]*\]/.test(page),
        "a page that only ever cycled between \"gradient\" and \"envMap\" internally would still pass every check above " +
        "this one (sky defaults to \"gradient\", and the round-11 check above only proves SOME value threads through) -- " +
        "this is the one assertion that would catch sceneCapture being added to makeRtSession/render/rtViewer.mjs but " +
        "never actually wired into the live page's own toggle cycle. Anchored to the ACTUAL SKY_VALUES array literal " +
        "(not \"the two substrings appear somewhere in the page\", which an adversarial review found would pass even if " +
        "\"sceneCapture\" only ever appeared in an unused label string, never in the array the toggle logic actually reads)");
    ok("!! RTX round 15 -- the page reads a `vertexColors` URL param and passes it into makeRtSession, not just the hardcoded false default",
        /VERTEX_COLORS/.test(page) && /vertexColors\s*:\s*VERTEX_COLORS/.test(page),
        "a page that never read the param would still call makeRtSession successfully (vertexColors defaults to " +
        "false) and every check above this one would still pass -- the same shape of gap round 10/11/12's own " +
        "checks exist to catch, extended to the fifth toggle");
    ok("!! RTX round 16 -- the page imports dragOrbit/dollyOrbit and its own pointermove/wheel handlers actually " +
        "CALL them, rather than carrying a second, un-gated copy of the same arithmetic inline",
        (() => {
            // Order-independent on purpose: an earlier draft anchored dragOrbit before dollyOrbit inside the
            // import braces, which would go spuriously red on a harmless import-list reorder -- an adversarial
            // review flagged it as a robustness nitpick, closed here rather than left standing.
            const m = /import\s*\{([^}]*)\}\s*from\s*"\/render\/rtViewer\.mjs"/.exec(page);
            return !!m && /\bdragOrbit\b/.test(m[1]) && /\bdollyOrbit\b/.test(m[1]);
        })() &&
        /pointerdown[\s\S]{0,400}pointermove[\s\S]{0,300}dragOrbit\(/.test(page) &&
        /addEventListener\("wheel"[\s\S]{0,300}dollyOrbit\(/.test(page),
        "matches render/orbitCamera-selfcheck.mjs's own established section-3 precedent for orrery-gpu.html -- a page " +
        "that kept the old inline formula (or imported dragOrbit/dollyOrbit but never called them) would still pass " +
        "every check above this one, since section 1g only tests the FUNCTIONS in isolation, never the page");
    ok("!! RTX round 17 -- the page reads a `meshMaterials` URL param and passes it into makeRtSession, not just the hardcoded false default",
        /MESH_MATERIALS/.test(page) && /meshMaterials\s*:\s*MESH_MATERIALS/.test(page),
        "a page that never read the param would still call makeRtSession successfully (meshMaterials defaults to " +
        "false) and every check above this one would still pass -- the same shape of gap round 10/11/12/15's own " +
        "checks exist to catch, extended to the sixth toggle");
    ok("*** v4919 -- the page reads `instances` and `cutout` from the URL, builds the placements with instanceGrid() and passes both into makeRtSession ***",
        /import\s*\{[^}]*\binstanceGrid\b[^}]*\}\s*from\s*"\/render\/rtViewer\.mjs"/.test(page) &&
        /instances\s*:\s*INSTANCES\s*\?\s*instanceGrid\((extra \? \[mesh, extra\] : )?mesh,\s*INSTANCES\)\s*:\s*null/.test(page) && /instanceTree\s*:\s*INSTANCE_TREE/.test(page) &&
        /cutout\s*:\s*CUTOUT\s*\?\s*CUTOUT_MARGIN\s*:\s*null/.test(page) && /get\("instances"\)/.test(page) && /get\("cutout"\)/.test(page),
        "a page that never read them would still start a session, with one copy and solid triangles");
    ok("  and both have a link on the page, and every other toggle's link carries them across",
        /id="instancesToggle"/.test(page) && /id="cutoutToggle"/.test(page) && /instancesToggleEl\.href\s*=\s*qs\(/.test(page) && /cutoutToggleEl\.href\s*=\s*qs\(/.test(page) &&
        // 2026-12-23: ten with the metal link; v4925: nine links then, and the cutout link's own arguments are the cycle's next state rather than CUTOUT itself
        (page.match(/\.href = qs\([^\n]*INSTANCE[^\n]*CUTOUT[^\n]*\);/g) || []).length === 10,
        `${(page.match(/\.href = qs\([^\n]*INSTANCE[^\n]*CUTOUT[^\n]*\);/g) || []).length} of the page's 10 toggle links name both`);
    ok("*** v4925 -- the page reads `alpha` and `mix` from the URL and passes the alpha rule and the second mesh into makeRtSession, and every link carries them ***",
        /get\("alpha"\)/.test(page) && /get\("mix"\)/.test(page) && /alpha\s*:\s*ALPHA\s*\?\s*ALPHA_P\s*:\s*null/.test(page) && /extraMeshes\s*:\s*extra\s*\?\s*\[extra\]\s*:\s*\[\]/.test(page) &&
        /instanceGrid\(extra \? \[mesh, extra\] : mesh, INSTANCES\)/.test(page) && /alpha = ALPHA, mix = MIX, metal = METAL\)/.test(page) && /id="mixToggle"/.test(page),
        "a page that never read them would still start, solid and with one mesh");
    ok("  v4947 -- and the status line counts BOTH meshes when a second is mixed in, in both places the page prints counts",
        /extra\s*\?\s*`\$\{mesh\.triangleCount\} \+ \$\{extra\.triangleCount\} triangles/.test(page) && (page.match(/\$\{meshCounts\(\)\}/g) || []).length === 2 && !/\$\{mesh\.triangleCount\} triangles, \$\{mesh\.vertexCount\} vertices --/.test(page),
        "before v4947 it read the first mesh's counts alone with two in the picture");   // SABOTAGE (v4947): the device line put back to the first mesh's counts -> 1 red, this row
    ok("  and the camera frames, and dollies within, the SESSION's bounds -- the placements' -- and no longer the one mesh's",
        /bounds = session\.bounds/.test(page) && /center:\s*bounds\.center/.test(page) && /dollyOrbit\(dist, e\.deltaY, bounds\)/.test(page) && !/mesh\.bounds/.test(page.replace(/\/\/[^\n]*/g, "")));
}

console.log("\n" + (fails ? "FAIL -- " + fails + " check(s)" : "ALL GREEN"));
console.log("unchecked here: WHETHER LIVE CANVAS PRESENTATION ITSELF WORKS ON THIS BOX -- every device.frame call " +
    "above passes {offscreen:true,read:true} deliberately (tools/ship/devicePresent-selfcheck.mjs's own header: " +
    "this build box loses the WebGPU device on a render pass whose attachment is the canvas's current texture). " +
    "rtx-viewer.html itself presents normally, the way every other live demo page does, and only a real browser " +
    "on real hardware can confirm that picture. Task #99 (a genuine statistical bit-exactness render gate) is " +
    "CLOSED as of RTX round 14 -- section 4f. RTX round 16 extracted the page's own drag/dolly camera math into " +
    "dragOrbit/dollyOrbit and gated its ARITHMETIC exactly (section 1g) and its WIRING structurally (section 6) -- " +
    "still unchecked: what a real pointer actually does to the on-screen picture, since no gate anywhere in this " +
    "tree simulates a genuine PointerEvent against a live page (the same limit render/orbitCamera-selfcheck.mjs's " +
    "own footer already names for orrery-gpu.html: 'what a drag LOOKS like on a real pointer is the rig's to see'). " +
    "Multi-material SBT offset is CLOSED as of RTX round 17 -- section 5d, real per-triangle materials on the " +
    "city scene, derived from world/chunkMesherCore.js's own PALETTE (extended this round to expose a per-" +
    "triangle voxel id it always computed but never returned). Unchecked for the pavement-tile scene, which " +
    "loadMeshBvh() does not wire this to -- its own GLB is a single primitive with exactly one material slot, a " +
    "degenerate case not worth the wiring for a demo whose whole point is showing MULTIPLE materials.");
REPORT.table("accumulate kernel and the real mesh render, measured", ["case", "input", "n / frames", "result"], REPORT_ROWS,
    "A number that only reached this terminal is a measurement nobody else can re-read.");
REPORT.write();
process.exit(fails ? 1 : 0);
