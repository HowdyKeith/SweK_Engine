// WebGLEngine/render/backendParity.mjs -- v4269
//
// HOW MUCH OF THIS TREE COULD ACTUALLY RUN ON WebGPU, COUNTED RATHER THAN ESTIMATED.
//
// ---- THE QUESTION, AND WHY IT IS NOT "DOES THE TREE HAVE WebGPU" ---------------------------------------------
//
// It has plenty. Thirteen pages call getContext("webgpu"), sixty files touch navigator.gpu, ten .wgsl files
// ship, and gfx/device.js is a unified WebGL2/WebGPU device whose stated promise is that "a demo writes its
// render ONCE and runs on either runtime". ui/webgpuProbe.mjs even gets the hard part right: WebGPU is gated on
// a SECURE CONTEXT, so the same browser on the same machine has it on https and none on a LAN IP, and the probe
// says which of those it is instead of blaming the driver.
//
// So the capability is not missing. What has never been counted is REACH: gfx/device.js only carries a render
// to both backends if the pipeline it is handed supplies BOTH shader languages, because shaders are the one
// thing the abstraction cannot unify. Its own header says so -- "a pipeline carries both { wgsl } and { glsl }
// and each backend takes its own".
//
// ---- *** THE COUNT: 134 MODULES SHIP GLSL, 39 SHIP WGSL, AND FIVE SHIP BOTH. *** ------------------------------
//
// And of those five, three are pages rather than shader modules -- gfx-device.html and nebula-device.html, which
// are gfx/device.js's ONLY two consumers, plus wormhole-jump.html. Two actual shader modules carry both
// languages: fx/nebula/nebulaShaders.js and fx/wormhole/wormholeNebula.js.
//
// So the abstraction whose entire premise is "write it once, run on either" is satisfied by two shader modules
// out of a hundred and thirty-four. That is not a criticism of the abstraction, which works: it is the measurement
// nobody had taken, and it is the difference between "the tree is WebGPU-capable" and "the tree can move a
// given render to WebGPU". The first is true. The second is true 5 times out of 118.
//
// ---- WHAT THIS MEANS FOR A SPECIFIC ROUND --------------------------------------------------------------------
//
// The orrery is the case that prompted this. ui/orreryDraw.js is canvas 2D -- getContext("2d"), 28 drawing
// calls, four of them fillText -- so it has NO shader stage at all and no effect in this tree can touch it. The
// route off 2D is gfx/device.js, and its labels would need text/slug*.js, the tree's own GPU glyph renderer.
//
// *** text/slugShader.js IS GLSL-ONLY: 337 lines, zero WGSL. *** It is one of the 129. So a orrery ported to
// gfx/device.js draws on the WebGL2 backend and, on the WebGPU backend, gets as far as createShaderModule({
// code: undefined }) -- because gfx/device.js reads d.shaders.wgsl unconditionally and does not check. Labels
// would not degrade; the pipeline would throw.
//
// That is the actual blocker, it is one file, and it is now a number instead of a hunch.
//
// v4457 -- AND THE FILE HAS ITS TWIN: text/slugShaderWgsl.js, WGSL-only, held to text/slugEval.js on a device by
// tools/ship/slugWgsl-selfcheck.mjs. slugShader.js stays GLSL-only so it still diffs line for line against the
// HLSL, which is why the count above did not move and wgslOnly did. The next blocker is in gfx/device.js: a
// pipeline descriptor with no blend state (Slug needs ONE, ONE_MINUS_SRC_ALPHA) and a texture path that uploads
// rgba8unorm only, where the atlas is rgba16float and rg16uint. docs/TSL-ROADMAP.md step 7 carries the order.
//
// *** AND A CORRECTION THIS FILE OWES ITS OWN ROUND. *** v4269 said the port could only be checked
// structurally because nothing here can execute WGSL. That was inferred, never tested, and is false: Chromium
// on this box serves a WebGPU adapter over a SECURE origin -- http://127.0.0.1, not about:blank, which is the
// distinction ui/webgpuProbe.mjs has drawn since v3666 and which the first probe still got wrong.
// tools/ship/webgpuHarness.mjs compiles and runs WGSL on that device, and v4270's render/badTvWgsl.mjs is
// graded against render/badTvModel.mjs numerically, agreeing to 3.2e-8. The COUNT above stands; the claim
// about what could be verified did not.
//
// ---- *** THE MARKERS ARE BUILT BY CONCATENATION, AND THAT IS DELIBERATE. *** -----------------------------------
//
// Seven times in seven rounds a scan in this tree has counted itself: v4262 twice, v4263, v4266's gate and its
// version note, v4267's register block, v4268's version note. Every previous fix was an exclusion list, which
// works and has to be maintained and re-argued each time a new file legitimately names the thing.
//
// A census of shader-language markers cannot use an exclusion list without immediately needing one for itself
// AND for its gate. So neither file contains the markers: they are assembled at run time from fragments, and
// tools/ship/backendParity-selfcheck.mjs asserts as a CHECK that scanning this module and that gate finds
// neither of them. The exclusion list is not maintained because it does not exist.
"use strict";

/** Assembled, never written literally -- see the note above. */
export const GLSL_MARK = "#" + "version 300 es";
export const WGSL_MARKS = Object.freeze(["@" + "vertex", "@" + "fragment", "@" + "compute"]);

/**
 * *** THE DIRECTIVE ALONE MISSES EVERY three.js PASS, AND v4270 FOUND THAT BY TRIPPING OVER IT. ***
 *
 * v4269 counted GLSL by the version directive alone and reported 118. Then v4270 asserted, in a new check,
 * that render/badTvPass.js "really is GLSL" -- and the gate went red, because badTvPass.js does not contain the
 * directive at all. It does not need to: it hands its source to THREE.ShaderMaterial, and three PREPENDS the
 * version. The file is unambiguously GLSL -- `uniform sampler2D tDiffuse;`, `void main()` -- and the census
 * called it none.
 *
 * Sixteen files are in that position, among them badTvPass, aquarellePass, grassField, solidTexture and
 * atmosphere: the post-effect passes, which is to say exactly the population a "can this move to WebGPU"
 * census is for. So the marker is now a pair, and both halves are counted separately rather than merged,
 * because they mean different things: a file with the directive drives raw WebGL2 and one without it is
 * riding a framework that supplies the header.
 */
export const GLSL_TELL = new RegExp(
    // *** ASSEMBLED, LIKE THE OTHER MARKERS, AND THE FIRST DRAFT WAS NOT. *** Written as a regex LITERAL, this
    // pattern contains the words it searches for, so this module matched itself and the gate matched itself:
    // glslBearing jumped 134 -> 135 and framework 16 -> 17 on the very next run. The eighth self-count in
    // eight rounds, caught immediately because section 2 asserts the absence rather than trusting the habit.
    "uni" + "form\\s+(sam" + "pler2D|flo" + "at|ve" + "c[234]|ma" + "t[234])\\s+\\w+\\s*;");

/** A check about CODE strips comments first -- the rule settled at v4266 and re-earned here. */
export function codeOnly(t) {
    return String(t).replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:])\/\/[^\n]*/g, "$1 ");
}

export const LANG = Object.freeze({ NONE: "none", GLSL: "glsl", WGSL: "wgsl", BOTH: "both" });

/**
 * Which shader languages a file's CODE contains.
 *
 * *** COMMENT STRIPPING IS NOT COSMETIC HERE AND THE DIFFERENCE WAS MEASURED. *** Counted against raw text the
 * WGSL total is 39; counted against code it is 38. One file discusses a WGSL entry-point attribute in prose and
 * ships none, and a raw scan calls that file WebGPU-ready.
 */
export function classify(text) {
    const t = codeOnly(text);
    const g = t.includes(GLSL_MARK) || GLSL_TELL.test(t);
    const w = WGSL_MARKS.some((m) => t.includes(m));
    return g && w ? LANG.BOTH : g ? LANG.GLSL : w ? LANG.WGSL : LANG.NONE;
}

/** Which of the two GLSL forms a file uses, for the split the baseline records. */
export function glslStyle(text) {
    const t = codeOnly(text);
    if (t.includes(GLSL_MARK)) return "directive";      // raw WebGL2: the file writes its own header
    if (GLSL_TELL.test(t)) return "framework";          // three.js ShaderMaterial: three prepends the version
    return null;
}

/** gfx/device.js's contract, restated where a check can read it rather than left in its header. */
export const DEVICE_CONTRACT = Object.freeze({
    module: "gfx/device.js",
    requires: "a pipeline must supply shaders.wgsl AND shaders.glsl -- each backend takes its own",
    // The failure is not graceful: webgpuBackend does createShaderModule({ code: d.shaders.wgsl }) with no
    // guard, so a GLSL-only pipeline reaches the GPU as `undefined` rather than as a refusal a caller can read.
    unguardedRead: "d.shaders.wgsl",
    // v4778 -- 2 -> 3 at the rtx merge, and the first that is not a demo of the device itself: fly-connectome.html
    // draws the male-cns circuit through requestDevice and one dual-language pipeline. Its gate,
    // tools/ship/flyConnectomePage-selfcheck.mjs, arrived carrying a RETYPED copy of that pipeline in both
    // languages and so read as a fourth consumer. That was repaired at the cause, as v4459 and v4688 did: the
    // gate now reads the page's own shader text out of the page and hands it to the offscreen render, so it
    // carries no shader, leaves this census, and grades the page's pipeline rather than a copy of it.
    consumers: Object.freeze(["gfx-device.html", "nebula-device.html", "fly-connectome.html"]),
});

/**
 * The measurement, as a ratchet. `both` may rise and `glslOnly` may fall; the reverse is a regression.
 *
 * Measured at v4269 over .js/.mjs/.html outside node_modules and vendor, comments stripped.
 */
export const PARITY_BASELINE = Object.freeze({
    // *** v4269 RECORDED 118 AND THAT WAS AN UNDERCOUNT OF 16. *** See GLSL_TELL: the directive-only marker
    // could not see a three.js ShaderMaterial pass, which is exactly the population this census is about.
    //
    // *** Level 11 -- THE RECORD WAS STALE FROM v4272 AND NOBODY LOOKED. *** Re-measured at HEAD before this round's
    // files existed: 137 GLSL, 43 WGSL, both 5 -- two GLSL and four WGSL files had arrived over 25 rounds with
    // this gate red and unlisted in redCensus (it was green at v4279, so v4296's honest UNKNOWN -- "whether any
    // gate green at v4279 has since gone red" -- had at least this one instance). Then Level 11 itself: +1 to
    // every column for render/gpuDriven.mjs, the first shader MODULE that ships both languages on purpose for
    // gfx/device.js (a cull pass in WGSL, a render pair in both), and +1 WGSL for a gate that embeds a
    // fragment-stage literal to rank it.
    // Level 12 -- Level 12: render/gpuTerrain.mjs is the second deliberate dual-language shader module (its vertex
    // stage lifts a heightfield in both languages), render/gpuOrbits.mjs is WGSL-only (a compute pass has no
    // WebGL2 half; its twin is JavaScript), and one more gate embeds a fragment literal.
    // v4301 (Level 15) -- render/fleets.mjs: the third deliberate dual-language module, five looks and two pick
    // shaders in both languages (+1 to glslBearing, wgslBearing and both).
    // v4315 -- render/lyapunovWgsl.mjs (both languages: the key and the look) and render/heidlerWgsl.mjs (WGSL only,
    // a compute probe): our own physics, each with an exact key, graded on the device path.
    // v4318 -- render/blackbodyWgsl.mjs: both languages (the key on either backend, the probe on WebGPU), Wien's root by
    // the device's own Newton; the third physics module with an exact key.
    // v4319 -- render/fleetMask.mjs grew a WGSL+GLSL pair at v4318 (the pick-to-mask pass and the composite) and
    // world/populationPolicy.mjs a WGSL compute pass, AFTER v4318's parity run -- the baseline shipped one round stale
    // and this round's run caught it. Re-measured: +1 GLSL, +2 WGSL, +1 both, +1 WGSL-only. (render/badTvTsl.mjs and
    // render/blackbodyTsl.mjs carry NEITHER language: TSL is JavaScript, and three writes the shaders at run time --
    // which is exactly what this census cannot see, said in docs/TSL-ROADMAP.md step 4.)
    // v4320 -- render/tslSource.mjs: the device's WGSL vertex shell and the GLSL preamble it writes around three's
    // generated fragment (+1 GLSL, +1 WGSL, +1 both). Its gate carries a fixture in both languages with the markers
    // assembled by concatenation, so it does not count. The GENERATED pair itself lives in tools/ship/tsl-emitted.json,
    // which no census scans -- the first shader pair in this tree that is data rather than source.
    // v4322, moved to render/fleetTsl.mjs at v4329 -- the fleet shells for the transplant carry a WGSL prefix and a GLSL
    // preamble (+1 GLSL, +1 WGSL, +1 both). tslRace-selfcheck's fixture is JSON, tsl-rig.html has no shader text.
    // *** v4470 MERGE -- THIS BRANCH ADDED SEVEN WGSL-BEARING MODULES WHILE main ADDED THREE, AND THE BASELINE
    // IS RE-MEASURED RATHER THAN ADDED UP. *** Both sides kept a running history here and both sides' arithmetic
    // was right about its own half; summing two independent bumps is how a census stops describing the tree.
    // From this branch, all shader-bearing MODULES rather than gate fixtures, so the baseline moves rather than
    // the shader hiding: furnaceWgsl (v4407), microfacetWgsl (v4408), microfacetSampleWgsl (v4409),
    // energyCompWgsl (v4411), microfacetAnisoWgsl (v4412), misWgsl (v4413), fresnelWgsl (v4416). v4416 also
    // recovered three of those from commit messages, because a run of entries that stops mid-history reads
    // like a complete record and is worse than one that admits a gap.
    // v4381 -- tools/ship/brainTsl-selfcheck.mjs carries WGSL and no GLSL (+1 WGSL-bearing, +1 WGSL-only).
    // It is a GATE rather than a shader module, and it holds the text for the reason this census is least
    // able to see: it asserts against brain/mlp.js's kernel BY QUOTING IT -- the compute entry point with its
    // 8x8 workgroup, and the kernel function's name -- because the claim it makes is that a GENERATED pass
    // reproduces that hand-written one. (THIS COMMENT CANNOT SPELL EITHER MARKER OUT, and finding that out
    // cost a red run: a census file that names a marker literally becomes its own subject, which is the same
    // trap seven earlier gates here fell into and the eighth was v4332's. The gate's own line is one file
    // away and can be read there.) The generated half is not here and is not anywhere a census can read: it
    // exists only inside a WebGPU renderer at run time, which is the same blind spot v4319 recorded for badTvTsl and blackbodyTsl
    // and docs/TSL-ROADMAP.md step 4 states outright. So the number moves by one and the reach does not.
    // render/brainTsl.mjs itself carries NEITHER language, for exactly that reason: TSL is JavaScript.
    // v4473 -- glslBearing 147 -> 148, glslDirective 130 -> 131, wgslBearing 65 -> 66, both 14 -> 15: render/litSphere.mjs,
    // the 3D orrery's first step -- a sphere mesh with normals and a LIT render pair (a point light in the uniform,
    // the normal at location 4, an emissive word in the extras) in both languages, so the orrery draws lit spheres on
    // WebGPU and on WebGL2 alike. Graded against a CPU sphere it never rendered by tools/ship/litSphere-selfcheck.mjs.
    // v4483 -- render/tslWide.mjs: the quad shell for the widened transplant carries a WGSL prefix and a GLSL preamble, and the
    // hand twin both languages (+1 GLSL, +1 WGSL, +1 both). Its fixture and its emitted pair are JSON.
    // *** RE-MEASURED, NOT SUMMED, PER THE v4526 PRECEDENT ABOVE. *** Several rounds landed the specular-IBL arc
    // since this baseline was last taken -- specularProbeBake, specularIBLWgsl, specularProbeCapture, conductorFresnel,
    // exactHash's sin-hash replacement, and fae26dbf's specularProbeLit -- each moving the count by its own amount,
    // and adding them up one commit message at a time is how a baseline stops describing the tree (the exact
    // failure v4470 named). classify() run fresh over the whole tree: glslBearing 154 -> 158, glslDirective
    // 137 -> 140, glslFramework 17 -> 18, wgslBearing 81 -> 87, both 21 -> 23, glslOnly 133 -> 135, wgslOnly 60 -> 64.
    // Of `both`, +2 is fae26dbf's pair: physics/render/specularProbeLit.mjs (the specular-IBL material shader,
    // both languages) and its gate physics/render/specularProbeLit-selfcheck.mjs (a real WGSL compute dispatch of
    // the fragment logic plus a real GLSL vertex/fragment pair, counted per this file's own v4392 rule that a gate
    // embedding shader text is counted rather than exempted, not exempted as this gate exempts itself).
    // *** v4688 -- wgslBearing 97 -> 106 and wgslOnly 74 -> 83, THE SAME NINE, AND ALL OF THEM THIS ARC'S. ***
    // Named rather than counted, per v4470's rule that a baseline which stops naming its population stops
    // describing the tree. Derived by listing the live wgslOnly set and asking git which of its members did
    // not exist at the v4645 baseline commit, rather than by adding up eleven commit messages:
    //   render/dilateWgsl.mjs, render/luminancePyramidWgsl.mjs, render/objectMotionWgsl.mjs,
    //   render/opticalFlowWgsl.mjs, render/reactiveWgsl.mjs, render/visibilityWgsl.mjs,
    //   render/flowReconcileWgsl.mjs, render/frameInterpWgsl.mjs, render/holeFillWgsl.mjs
    // Every one is WGSL-ONLY, which is why the two rows move together by the same amount and `both`,
    // glslBearing, glslDirective and glslFramework do not move at all -- the same signature v4645's ten had,
    // for the same reason: a compute pass has no WebGL2 half, so its twin is JavaScript rather than GLSL.
    //
    // *** THE COUNT WAS ELEVEN BEFORE IT WAS NINE, AND THE TWO THAT LEFT ARE THE INTERESTING PART. ***
    // render/frameInterpGPU-selfcheck.mjs and render/holeFillGPU-selfcheck.mjs were counted as WGSL-bearing
    // because each CONTAINED a WGSL entry-point attribute: one in an inline NaN-probe kernel, one inside a
    // REGEX WRITTEN TO COUNT THAT VERY ATTRIBUTE in another file. Being in this census put them in the
    // gfx/device.js consumer row, which then read four consumers instead of two. v4278 hit exactly this and
    // settled the rule -- a file grading a marker may not contain it anywhere, prose included -- and the fix
    // is the same one: assemble the marker from pieces. So the consumer row is repaired at its CAUSE rather
    // than by an exemption list, which is what v4278 tried first and then removed in the same round.
    //
    // SABOTAGE v4688: the baseline put back to its stale 74 -> 1 red. Each repaired gate made to spell a real
    // WGSL marker again -> 3 red apiece, both of them: the file re-enters the census, wgslBearing and wgslOnly
    // both move, and the gfx/device.js consumer row reads four consumers instead of two. THE FIRST ATTEMPT AT
    // THAT MUTATION SCORED 0 RED AND WAS A NO-OP RATHER THAN A FINDING: it replaced the assembled marker with
    // a bare at-sign, which matches none of WGSL_MARKS (the three stage attributes this file assembles at the
    // top rather than spelling), so the text changed and the
    // census did not. A mutation that fails to reintroduce the property under test measures nothing, and
    // recording it as a 0-RED would have been a claim about a control that was never exercised.
    //
    // *** AND WRITING THE SENTENCE ABOVE SPELLED ALL THREE MARKERS OUT IN THIS FILE, WHICH TURNED SECTION 2'S
    // LITERAL-MARKER ROW RED ON THE PROSE EXPLAINING WHY THEY MUST NOT APPEAR. *** Eleventh instance, and the
    // second time in this one round -- the first was the pair of gates this note is about. v4278 recorded the
    // same thing happening to it, in this same file, in the same shape: the rule is not "assemble the markers
    // in code", it is that a file grading a marker may not contain it ANYWHERE, prose included. The list is
    // referred to by name here instead.
    //
    // *** AND THE COUNT WAS ELEVEN ROUNDS STALE BECAUSE THIS GATE WAS RED, NOT BECAUSE NOBODY LOOKED. ***
    // backendParity-selfcheck was one of six gates red outside the register from before v4686 through v4687.
    // It named the drift every time it ran; a red gate's findings reach nobody, which is what a standing red
    // actually costs and is recorded here because this file is where the cost landed.
    // *** v4645 -- RE-DERIVED AT THE main MERGE: wgslBearing 87 -> 97 and wgslOnly 64 -> 74, THE SAME TEN. ***
    // main's baseline was correct for main's tree, which is why v4642 could repair this gate there and why it
    // goes red here: the merge brought ten WGSL-bearing files main does not have, every one of them this
    // line's temporal/FSR arc, and every one WGSL-ONLY -- which is why the two rows move together by the same
    // amount and `both`, glslBearing, glslDirective and glslFramework do not move at all. Named rather than
    // counted, per v4470's rule that a baseline which stops naming its population stops describing the tree:
    //   fx/fsr/fsrKernels.js, render/motionVectorsWgsl.mjs, render/ringFloorWgsl.mjs,
    //   render/temporalAccumulateWgsl.mjs, render/temporalLockWgsl.mjs, render/temporalRejectWgsl.mjs,
    //   render/temporalResolveWgsl.mjs, tools/ship/harnessLiveness-selfcheck.mjs,
    //   tools/ship/kernelReach-selfcheck.mjs, tools/ship/temporalCorpus.mjs.
    // The last three are GATES and a CORPUS bearing shader text, counted rather than exempted -- v4392's rule,
    // which this file has now applied four times and which is most of the WGSL this tree owns.
    //
    // v4778 -- glslBearing 158 -> 161, glslDirective 140 -> 143, wgslBearing 106 -> 108, both 23 -> 24, glslOnly
    // 135 -> 137, wgslOnly 83 -> 84 at the rtx merge. classify() run over the merged tree and over main's parent
    // of the merge, and the two lists diffed by name -- not the rtx line's own history added up, which never
    // re-took this record after it branched from main. Four files arrived (five language slots) and none left:
    //   both (and so GLSL-directive and WGSL): fly-connectome.html -- its line-list pipeline in both languages
    //     for gfx/device.js
    //   GLSL-only, directive: ui/precisionProbe.mjs (the device precision probe, WebGL2 by design) and its gate
    //     tools/ship/precisionProbe-selfcheck.mjs
    //   WGSL-only: render/rtViewer.mjs, the path tracer's accumulate kernel and present pass -- the present
    //     fragment reads a storage buffer directly, which WebGL2 has no form of, so there is no GLSL half
    // A fifth, tools/ship/flyConnectomePage-selfcheck.mjs, arrived carrying a retyped copy of the page's pipeline
    // and was taken OUT rather than counted -- see DEVICE_CONTRACT.consumers; it now draws with the page's text.
    // glslFramework does not move: nothing that arrived leans on three.js to prepend the header.
    // v4778 rig run 4 -- +1 GLSL, directive style, GLSL only: tools/ship/realGpuRun.mjs. Its --gl-flags probe compiles a
    // bufferless gl_VertexID triangle and draws it, to ask whether a software-GL context DRAWS and not only names its
    // renderer. A tool, not a shader module; counted per v4392's rule that embedded shader text is counted. Found by a
    // census diff against 3677d747, the commit before it -- the only file that moved -- and missed for four commits,
    // because this gate was not in that round's battery. Keith's rig run read it first: measured 162, recorded 161.
    // v4877 -- +1 to glslBearing, glslFramework and glslOnly: render/spaceBackdrop.js (the rotorcraft/space-battle branch) writes its GLSL for three.js's ShaderMaterial, which prepends the version header itself, and ships no WGSL half.
    // v4933 -- the PlayCanvas line (gizmos and grid, fog, clustered lights, SMAA, splats on the card, the GPU timers), every file named, read off a census diff against main (54f09ab0):
    //   GLSL +8: gizmo-demo.html, lights-demo.html, render/infiniteGrid.mjs, render/smaaPass.js, render/volumetricFog.mjs, tools/ship/gpuTimerAuto-selfcheck.mjs, tools/ship/smaaPass-selfcheck.mjs
    //            (directive, +7) and render/clusteredLights.mjs (framework, +1: its GLSL is a chunk the including page puts under its own version line);
    //   WGSL +10: lights-gpu.html, render/infiniteGrid.mjs, render/smaaPassGPU.mjs, render/splatRendererGPU.mjs, render/splatSortGPU.mjs, render/volumetricFog.mjs and four gates (gpuTimerOverlay,
    //            infiniteGrid, smaaPassGPU, volumetricFog); BOTH +2: render/infiniteGrid.mjs and render/volumetricFog.mjs, shader MODULES both (one function, two backends' text).
    // 2026-11-28 -- the engine's lighting through three.js, both files named (read off classify() against main): GLSL +2 -- lights-three.html (framework, +1: its tone pass is a
    //   three.js RawShaderMaterial, three writes the version line) and render/clusteredLightsThree.mjs (directive, +1: it holds the version-line text in the regex that strips it
    //   from the fog's GLSL before three gets it); neither carries WGSL (glslOnly +2).
    glslBearing: 215,  // 2027-01-02 (joined for v4957): +2, render/outlineLate.mjs and tools/ship/limbCut-selfcheck.mjs.  // 2027-01-02: +1, tools/ship/cloudLabSky-selfcheck.mjs (it draws one flat picture through the towns' cloud sheet, with three's ShaderMaterial).  // 2027-01-01: +1, render/fsr2Movers.js (what moves by itself, drawn for FSR 2).  // 2027-01-01: +2, render/fsr2Pass.js and tools/ship/fsr2Pass-selfcheck.mjs (FSR 2 in the main engine; the gate draws a small land of its own).  // 2027-01-01: +2, ui/townIndoors.mjs and world/townRobotsScene.mjs, which Avatar Town's chats had not written here.  // 2027-01-01: +1, render/fsr1Pass.js (FSR 1 in the main engine: EASU and RCAS in GLSL, whose WGSL twin is fx/fsr/fsrGPU.js, a file of its own).  // 2026-12-31: +2, world/plantMesh.mjs (framework: the plants' skins for three.js) and ui/voxelPlants.mjs (directive), by classify().  // 2026-12-30 (v4955): +2, world/townFireScene.mjs and world/townSnow.mjs, by classify() over both trees.  // 2026-12-30 (the flies' young): +1, by classify(), ui/flyYoungBody.mjs (it holds the version line).  // 2026-12-29 (the chats' work merged for a test version): +6, by classify() over both trees, diffed by name: ui/flyBody.mjs, ui/flyRideBoard.mjs, ui/flyRideView.mjs, ui/roomCamera.mjs, ui/roomPages.mjs and world/roomFloor.mjs (Avatar Town's flies, headset and rooms).  // 2026-12-27 (a room scanned into Avatar Town): +1, ui/roomSplats.mjs (framework: a ShaderMaterial, which three.js gives its header; the town draws with WebGL).  // 2026-12-26 (the merge of every open branch, by classify() over v4952 and this tree, diffed by name): +2, world/townScene.mjs and world/townPondScene.mjs (framework: the town's fog, ground and water go through three.js).  // 2026-12-24 (the real fly, docs/fly-real.md): +1, render/flyRealLook.mjs (framework: its passes and materials go through three.js).  // 2026-12-24 (the v4952 merge, classify() over this tree and main b0f6c22f6, diffed by name): +4, render/rainbow.mjs and render/spriteStackTieThree.js (framework), render/rainbowScene.js and tools/ship/drawSurvey-selfcheck.mjs (directive; the gate draws a small page in each language, so it carries both).  // the v4951 ship merge (classify() over the merged tree and over main d46faf494, diffed by name; main's census matched this record exactly): +4, render/spriteStack.mjs, render/spriteStackPerspGpu.mjs and tools/ship/spriteStackKVRun-selfcheck.mjs (the sprite-stack line's three.js ShaderMaterial text: framework) and sprite-stack-adapters-standalone.html (raw WebGL2, it writes its own version line: directive); none carries WGSL, so glslOnly +4.  // 2026-12-06 (the v4939 publish merge): +2, render/gardenDepth.mjs (the garden's depth composite: a WGSL tap and a three.js occluder material, framework GLSL) and sub-vs-ship3d.html (its three.js materials now carry GLSL; framework). 2026-12-02 (the v4937 publish merge): +1, gl-timer-check.html (claude/epic-cori-2hm1my's WebGL2 timer check: a full-screen pass whose fragment shader loops a sin-hash ?n times as a known load; directive, it writes its own version line; no WGSL, so glslOnly +1).   // v4895: +1 (a three.js ShaderMaterial pass of the sea/sub-aquarium line: glslFramework 19 -> 20, glslOnly 142 -> 143, re-measured, not individually traced); v4884: +1, render/zoomBlurExact.mjs (the long-silence branch's pairwise-sum zoom blur, GLSL and WGSL); v4883: +1, ocean-default.html writes its GLSL (raw WebGL2, its own #version header) and ships no WGSL half: a page for the water every GPU can draw, WebGL2 only on purpose
    glslDirective: 172,  // 2027-01-02 (joined for v4957): +1, tools/ship/limbCut-selfcheck.mjs.  // 2027-01-01: +1, render/fsr2Movers.js (what moves by itself, drawn for FSR 2). // 2027-01-01: +2, render/fsr2Pass.js and tools/ship/fsr2Pass-selfcheck.mjs (FSR 2 in the main engine; the gate draws a small land of its own).  // 2027-01-01: +1, render/fsr1Pass.js (FSR 1 in the main engine: EASU and RCAS in GLSL, whose WGSL twin is fx/fsr/fsrGPU.js, a file of its own).  // 2026-12-31: +1, ui/voxelPlants.mjs.  // 2026-12-29 (the chats' work merged for a test version): +3 of the six.  // 2026-12-24: +2, rainbowScene.js and drawSurvey-selfcheck.mjs.  // v4951: +1, sprite-stack-adapters-standalone.html.  // 2026-12-02: +1, gl-timer-check.html.   // v4880: +4 with the orrery-seeded merge; raw WebGL2 -- the file writes its own version header
    glslFramework: 43,  // 2027-01-02 (joined for v4957): +1, render/outlineLate.mjs.  // 2027-01-02: +1, tools/ship/cloudLabSky-selfcheck.mjs (it draws one flat picture through the towns' cloud sheet, with three's ShaderMaterial).   // 2027-01-01: +2, ui/townIndoors.mjs and world/townRobotsScene.mjs, which Avatar Town's chats had not written here.  // 2026-12-31: +1, world/plantMesh.mjs.  // 2026-12-30 (v4955): +2, world/townFireScene.mjs and world/townSnow.mjs, by classify() over both trees.  // 2026-12-29 (the chats' work merged for a test version): +3 of the six.  // 2026-12-27: +1, roomSplats.mjs.  // 2026-12-26: +2, townScene.mjs and townPondScene.mjs.  // 2026-12-24: +1, flyRealLook.mjs.  // 2026-12-24: +2, rainbow.mjs and spriteStackTieThree.js.  // v4951: +3, render/spriteStack.mjs, render/spriteStackPerspGpu.mjs, tools/ship/spriteStackKVRun-selfcheck.mjs.  // 2026-12-06 (the v4939 publish merge): +2, render/gardenDepth.mjs and sub-vs-ship3d.html (three.js prepends the version). three.js prepends it: badTvPass, aquarellePass, grassField, solidTexture, atmosphere, ...
    // v4392 -- 57 -> 58, and the file is a GATE rather than a shipping module. tools/ship/shipyard-selfcheck.mjs
    // section 8 embeds a WGSL compute shader to run the four float32 encodings on a real device, so it bears WGSL
    // and ships none. THAT IS THE POPULATION THIS CENSUS EXISTS TO SEE and it is counted rather than exempted:
    // an exclusion for "gates do not count" would have hidden every probe this tree has written, which is most of
    // the WGSL it owns. The same file is why wgslOnly moves too; nothing else changed.
    // v4416 -- 58 -> 59, and this one is a SHIPPING MODULE that carries WGSL and no GLSL on purpose.
    // physics/render/pathTracerGpu.mjs puts the path tracer's Lambertian transport loop on a compute shader;
    // there is no WebGL2 half and there is not going to be one, because the thing it needs is a compute
    // dispatch. That is the same shape render/gpuOrbits.mjs was recorded under at Level 12 -- "a compute pass
    // has no WebGL2 half; its twin is JavaScript" -- and here the twin is physics/render/pathTracer.mjs,
    // which the module imports rather than restates so the two cannot drift. The same file is why wgslOnly
    // moves too; nothing else changed.
    // v4418 -- 59 -> 60, the second WGSL-only SHIPPING module in two rounds. physics/render/rtPipeline.mjs
    // splits v4417's monolithic trace loop into Vulkan's named ray-tracing stages behind a shader binding
    // table; like pathTracerGpu it has no WebGL2 half by construction, because a compute dispatch has none.
    // *** THAT THIS RATCHET HAS NOW GONE RED TWO ROUNDS RUNNING IS THE RATCHET WORKING, NOT A NUISANCE: ***
    // both times it named the arriving file rather than showing a number that moved, which is exactly what
    // v4399's rule asked of a count baseline. The same file is why wgslOnly moves too; nothing else changed.
    // v4457 -- 60 -> 61, a SHIPPING MODULE that carries WGSL and no GLSL, and the one this ratchet was waiting
    // for: text/slugShaderWgsl.js is the WGSL twin of text/slugShader.js, whose GLSL-only state this file's own
    // header names as "the actual blocker, it is one file". The pair is split across two files rather than one
    // because the GLSL port's whole value is that it diffs line for line against SlugPixelShader.hlsl, and a
    // second language interleaved in it would end that; so `both` does not move and wgslOnly does. The twin is
    // held to text/slugEval.js on a real device by tools/ship/slugWgsl-selfcheck.mjs: exact on 83,137 sharp
    // samples, inside 3.2e-6 at 28 and 12 px/em. The same file is why wgslOnly moves too; nothing else changed.
    // v4459 -- glslBearing 145 -> 146, wgslBearing 61 -> 62, both 13 -> 14, directive 129 -> 130: render/texelProbe.mjs,
    // a SHIPPING pair that reads a texel's bits back out of a device texture in both languages, so a format the
    // device uploads can be graded exactly rather than by picture. It is a module and not its gate on purpose:
    // the first draft put the pair inside tools/ship/deviceFormats-selfcheck.mjs, and this census counted the
    // gate as a device consumer beside the two demos -- correctly, since it carried both languages and imported
    // gfx/device.js. The v4278 note below section 4 records the same shape; the module is the honest answer.
    // v4460 -- glslBearing 146 -> 147, glslOnly 132 -> 133, framework 16 -> 17: render/slugDevice.mjs, which carries
    // no shader of its own but REWRITES text/slugShader.js's GLSL uniform declarations to the WGSL struct's names
    // for gfx/device.js, and the rewrite's replacement text is a GLSL declaration. Counted, not exempted, as
    // v4392 ruled for gates: a file that writes GLSL text is GLSL-bearing whatever its reason. (Its gate carried
    // the same declaration in an assertion for one run and was counted as a device consumer for it; the gate now
    // assembles the words, per the rule this file states below section 4.)
    // v4464 -- wgslBearing 62 -> 63, wgslOnly 48 -> 49: gfx/device.js ITSELF, which carried no shader text for
    // sixty-odd levels and now holds the mip blit's WGSL -- a full-screen triangle sampling level i-1 into level i,
    // the pass WebGPU runs where WebGL2 runs gl.generateMipmap. It is WGSL-only BY NATURE and not by omission:
    // its GLSL twin is a single GL call, and writing a GLSL blit beside it would be a second implementation of a
    // thing the driver already does. Counted, not exempted (v4392's rule); the device is now a WGSL bearer in
    // this census, which is the one honest reading of a backend that owns a shader. Graded on both backends by
    // tools/ship/deviceMipmaps-selfcheck.mjs, every level against a CPU box filter.
    // v4465 -- wgslBearing 63 -> 64, wgslOnly 49 -> 50: physics/xpbd/xpbdWgsl.mjs, the first shader module under
    // physics/ that runs through gfx/device.js -- the cloth's predict, solve and finalize passes as WGSL compute.
    // WGSL-only by nature: WebGL2 has no compute stage, and the handle runs the shipped f64 solver there, which is
    // the CPU_TWIN contract gfx/device.js's refusal asks for. Graded by tools/ship/xpbdDevice-selfcheck.mjs.
    // v4469 -- wgslBearing 64 -> 65, wgslOnly 50 -> 51: physics/chaos/logisticWgsl.mjs, the step loop's first consumer
    // (one compute kernel; its WebGL2 twin is orbitCpu, per the CPU_TWIN contract). Graded by tools/ship/stepLoop-selfcheck.mjs.
    // v4480 -- wgslBearing 66 -> 67, wgslOnly 51 -> 52: render/worleyWgsl.mjs, the Worley biome field as a compute pass
    // (WGSL-only by nature: no compute stage on WebGL2, where the f32 twin paints the same bytes -- the CPU_TWIN contract).
    // Held to world/worleyBiomes.js through one implementation with one rounding knob by tools/ship/worleyDevice-selfcheck.mjs.
    // *** v4526 MERGE -- RE-MEASURED ON THE MERGED TREE, NOT SUMMED, as the v4476 merge did and for the same reason. ***
    // main brought seven WGSL-only producers this branch never had (its microfacet arc, v4408-v4425, and the KTX2 work),
    // this branch brought its own; classify() on the tree that has both reports wgslBearing 80 and wgslOnly 59 where the
    // two sides recorded 73 / 52 (here) and 68 / 55 (main). `both` and glslOnly did not move: the merge added no dual file.
    // v4569: +1, render/exactHash.mjs -- the integer hash that replaces fract(sin(dot(p,K))*43758.5453),
    // which ships its GLSL and WGSL texts as exports so the three languages cannot drift apart by being
    // edited separately. It is WGSL-BEARING WITHOUT BEING A PAIR: it carries both shader texts but is not a
    // shader module, which is why wgslOnly moves with it and `both` does not.
    // the denoiser arc, round 1: +1, brain/conv2d.mjs -- a SHIPPING compute module, WGSL and no GLSL by construction (a
    // convolution layer is a compute dispatch, and a compute pass has no WebGL2 half; its twin is JavaScript, conv2dCpu in
    // the same file). pathTracerGpu's and rtPipeline's shape. The same file is why wgslOnly moves too; nothing else changed.
    // the denoiser arc, round 12: +1, render/denoiseDevice.mjs -- the kernel-predicting network's k_apply (its softmax over
    // the 9 x 9 taps and the weighted irradiance), a SHIPPING compute kernel with no GLSL half by construction; its twin is
    // kernelApplyCpu in the same file. conv2d's shape. The same file is why wgslOnly moves too; nothing else changed.
    // v4854: +1, tools/ship/threeTextureBarrier-selfcheck.mjs -- a GATE, not a shipping module: it dispatches the barrier kernel
    // raw (a read_write storage texture, textureBarrier(), one invocation summing) to show which texel formats the adapter
    // refuses. Compute, so no GLSL half; the same file is why wgslOnly moves too; nothing else changed.
    // the denoiser arc, rounds 31-34 (v4891): +1, render/denoiseUpscaleGPU.mjs -- the half-size chain's coverage, fill, transfer,
    // composite and history kernels, a SHIPPING compute module with no GLSL half by construction; its twins are the CPU chain in
    // render/denoiseUpscale.mjs and render/denoiseTemporalUpscale.mjs. conv2d's shape. The same file is why wgslOnly moves too.
    wgslBearing: 180,   // 2026-12-26 (the merge of every open branch, by classify() over v4952 and this tree, diffed by name): +1, physics/learned/nedoRigidWgsl.mjs (H194, NeDo rigid's forward pass, compute kernels with no GLSL half).  // 2026-12-25 (main merged into the rain garden's branch): +3, render/rainGardenGpu.mjs, render/tsncMaterial.js and tools/ship/tsncWebgpuDecode.mjs; none has a GLSL half.  // 2026-12-24 (same diff as glslBearing): +4, gfx/float64Wgsl-selfcheck.mjs, physics/learned/nedoResidentChain.mjs, physics/learned/nedoResidentTets.mjs and tools/ship/drawSurvey-selfcheck.mjs.  // 2026-12-22 (H176 and H177): +2, physics/learned/nedoWgslTiled.mjs and physics/learned/nedoResidentPairs.mjs, compute kernels with no GLSL half (classify() over this tree and main b0f6c22f6, diffed by name).  // v4951 (the ship merge, same diff as glslBearing): +3, render/tsncGpu.js (the TSNC texture decoder's compute pass), its gate render/tsncDecode-selfcheck.mjs and tsnc-demo.html; none carries GLSL, so wgslOnly +3.  // v4950 (the merge of the fly-brain line): +4, brain/lifShiuWgsl.mjs, physics/learned/clothPairsWgsl.mjs, physics/learned/nedoResidentContact.mjs and physics/learned/nedoWgslFused.mjs, found by listing the files added since origin/main that carry a kernel; none has a GLSL half, so wgslOnly moves with it and `both` does not. Before that: 2026-12-16 (v4949): +1, physics/learned/nedoResident.mjs (H125, the whole NeDO step in WGSL), found by listing the files added since origin/main that carry a kernel; WGSL-only. Before that: 2026-12-14 (the fly-eye branch, claude/sweet-lovelace-8leivh, before its ship): +4, found by listing the WGSL census on origin/main and at HEAD -- the four files in the difference, each a fly-eye kernel module with no GLSL half: brain/flyGatherWgsl.mjs (the one-pass cone gathers, GATHER_WGSL and GATHER_TABLES_WGSL), brain/flyGatherTwoPass.mjs (PANO_WGSL and the two-pass gathers), brain/flyLumaPass.mjs (LUMA_WGSL, the render target to luminance) and tools/ship/flyGatherBench.mjs (the bench that runs them); two gates the census also listed, brain/flyGatherWgsl-selfcheck.mjs and tools/ship/flyGatherBench-selfcheck.mjs, now assemble the compute attribute (their probe shaders are throwaway) and are not counted. v4945 (the merge of six chat branches): +3, found by listing the WGSL census on origin/main and at HEAD -- the three files in the difference: physics/learned/nedoWgslWide.mjs (H119: the wide NeDO kernel as a WGSL compute pass, no GLSL half), and two gates that carry a compute entry point as text, tools/ship/headToHead119-selfcheck.mjs (a regex over the generated source) and tools/ship/headToHead120-selfcheck.mjs (a compute kernel it grades). v4944: +1, physics/learned/datWgsl.mjs (H109) -- NeDO's DAT fractions as a WGSL compute pass, no GLSL half; its twin is physics/xpbd/clothSelfContact.mjs, graded against it in tools/ship/headToHead109-selfcheck.mjs. Found by listing the WGSL census on origin/main and at HEAD: the one file in the difference. v4943: +1, physics/learned/nedoWgsl.mjs (H98) -- NeDO's network as WGSL compute kernels, a SHIPPING compute module with no GLSL half; its twin is physics/learned/nedoNet.mjs on the CPU. The same file is why wgslOnly moves too. 2026-12-06 (the v4939 publish merge): +4, garden-host.html and atlantis-host.html (the vendored Abyssal Garden and Atlantis, generated by tools/ship/takeGardenPatch.mjs and takeAtlantisPatch.mjs), render/gardenDepth.mjs (tapWgsl) and its gate. 2026-12-05: +1, tools/ship/gpuProbe.mjs (the peer runner's GPU probe, PROBE_WGSL: one compute dispatch read back and checked before a job that names a GPU class is claimed; a compute shader only). v4926: +1, brain/reservoirPilotGpu.mjs (the fly pilot's readout and the autopilot's laws on the device, READOUT_WGSL, a compute shader only). v4922: +1, brain/reservoirGpu.mjs (the GPU Brain's reservoir kernel, a compute shader only). the FSR4 branch's rounds 70-76 merged over v4908: +1, render/learnedUpscaleTemporalGPU.mjs (U_T and U_TH on the device -- HOLD, DOWN and UPHOLD kernels; measured, not typed). v4901: +1, render/denoiseFrameGenGPU.mjs (the merged FSR4 branch: MOTION_WGSL, the generated frame's field; measured, not typed). v4897: v4897: +2, render/deformTexture.mjs and its gate (the deform field's pack kernel and hardware-sample fragment), both WGSL-only. v4895: +16 for the snowflow lift and the sea patch (render/aerial, cascades, clipmapTerrain, pcssShadow, skyBake, snowFine, snowGpu, snowShading, taaResolve, toroidalDeform, world/ocean/seaOceanWgsl.mjs and the gates that embed a kernel), all WGSL-only; re-measured
    both: 31,            // 2026-12-24: +1, tools/ship/drawSurvey-selfcheck.mjs.  // 2026-12-06 (the v4939 publish merge): +1, render/gardenDepth.mjs (a shader module, below). v4778: +1, fly-connectome.html (above); before that +2 for fae26dbf's specularProbeLit pair
    glslOnly: 184,  // 2027-01-02 (joined for v4957): +2, the same two.  // 2027-01-02: +1, tools/ship/cloudLabSky-selfcheck.mjs (it draws one flat picture through the towns' cloud sheet, with three's ShaderMaterial).  // 2027-01-01: +1, render/fsr2Movers.js (what moves by itself, drawn for FSR 2).      // 2027-01-01: +2, render/fsr2Pass.js and tools/ship/fsr2Pass-selfcheck.mjs (FSR 2 in the main engine; the gate draws a small land of its own).  // 2027-01-01: +2, ui/townIndoors.mjs and world/townRobotsScene.mjs, which Avatar Town's chats had not written here.  // 2027-01-01: +1, render/fsr1Pass.js (FSR 1 in the main engine: EASU and RCAS in GLSL, whose WGSL twin is fx/fsr/fsrGPU.js, a file of its own).  // 2026-12-31: +2, world/plantMesh.mjs and ui/voxelPlants.mjs.  // 2026-12-30 (v4955): +2, world/townFireScene.mjs and world/townSnow.mjs, by classify() over both trees.  // 2026-12-29 (the chats' work merged for a test version): +6, the same six files.  // 2026-12-27: +1, roomSplats.mjs.  // 2026-12-26: +2, townScene.mjs, townPondScene.mjs.  // 2026-12-24: +1, flyRealLook.mjs.  // 2026-12-24: +3, rainbow.mjs, rainbowScene.js, spriteStackTieThree.js.  // v4951: +4, the four files at glslBearing.  // 2026-12-06 (the v4939 publish merge): +1, sub-vs-ship3d.html. 2026-12-02: +1, gl-timer-check.html (above); was 151. v4778 rig run 4: +1, tools/ship/realGpuRun.mjs (above); v4877: +1, render/spaceBackdrop.js
    wgslOnly: 149,        // 2026-12-26: +1, nedoRigidWgsl.mjs.  // 2026-12-25: +3, the three files at wgslBearing.  // 2026-12-24: +3, float64Wgsl-selfcheck.mjs, nedoResidentChain.mjs, nedoResidentTets.mjs.  // 2026-12-22: +2, the two files at wgslBearing.  // v4951: +3, the three files at wgslBearing.  // v4950: +4, the four files listed at wgslBearing above. Before that: 2026-12-16 (v4949): +1, nedoResident.mjs as at wgslBearing above. Before that: 2026-12-14 (the fly-eye branch, before its ship): +4, the four files listed at wgslBearing above; none has a GLSL half. v4945: +3, the three files listed at wgslBearing above; none has a GLSL half. v4944: +1, physics/learned/datWgsl.mjs (above). v4943: +1, physics/learned/nedoWgsl.mjs (above). 2026-12-06 (the v4939 publish merge): +3, garden-host.html, atlantis-host.html, render/gardenDepth-selfcheck.mjs. 2026-12-05: +1, tools/ship/gpuProbe.mjs (WGSL-only). v4926: +1, brain/reservoirPilotGpu.mjs (see wgslBearing). v4922: +1, brain/reservoirGpu.mjs (the GPU Brain's reservoir kernel, a compute shader only). the FSR4 branch's rounds 70-76 merged over v4908: +1, render/learnedUpscaleTemporalGPU.mjs (see wgslBearing). v4901: +1, render/denoiseFrameGenGPU.mjs (see wgslBearing). v4897: v4897: +2, render/deformTexture.mjs and render/deformTexture-selfcheck.mjs (see wgslBearing). the denoiser arc, round 1: +1, brain/conv2d.mjs; round 12: +1, render/denoiseDevice.mjs; v4854: +1, tools/ship/threeTextureBarrier-selfcheck.mjs; v4891: +1, render/denoiseUpscaleGPU.mjs (see wgslBearing)
    // Of `both`, the ones that are shader modules rather than pages. This is the number that matters for reach:
    // a page carrying both languages carries its own two shaders, and lends nothing to anybody else.
    bothShaderModules: Object.freeze(["fx/nebula/nebulaShaders.js", "fx/wormhole/wormholeNebula.js", "render/blackbodyWgsl.mjs", "render/gardenDepth.mjs" /* 2026-12-06 (v4939): the garden depth tap (WGSL) and its three.js occluder (GLSL) */, "render/fleetMask.mjs", "render/fleets.mjs", "render/gpuDriven.mjs", "render/gpuTerrain.mjs", "render/fleetTsl.mjs", "render/lyapunovWgsl.mjs", "render/tslSource.mjs", "render/stereographic.mjs", "render/texelProbe.mjs", "render/litSphere.mjs", "render/tslWide.mjs", "render/zoomBlur.mjs", "render/zoomBlurExact.mjs", "render/asciiShape.mjs", "render/water2d.mjs", "render/probeLit.mjs", "physics/render/specularProbeLit.mjs", "physics/render/specularProbeLit-selfcheck.mjs", "tools/ship/drawSurvey-selfcheck.mjs" /* 2026-12-24: a gate whose small page draws in both */,
        "tools/ship/stereoDevice-selfcheck.mjs",
        "tools/ship/emitterCompile-selfcheck.mjs", "render/infiniteGrid.mjs", "render/volumetricFog.mjs"]),
    bothPages: Object.freeze(["gfx-device.html", "nebula-device.html", "wormhole-jump.html", "fly-connectome.html"]),   // v4778: +fly-connectome.html
    wgslRawVsCode: Object.freeze({ raw: 54, code: 51 }),
});

/**
 * *** THE `both` COUNT DID NOT MOVE WHEN v4270 PORTED A SHADER, AND THAT IS A LIMIT OF THE METRIC. ***
 *
 * badTv now exists in both languages -- render/badTvPass.js holds the GLSL, render/badTvWgsl.mjs the WGSL --
 * but they are two FILES, so a per-file "carries both" count still reads 5. The census measures files because
 * files are what a scanner can see; an EFFECT is what a person cares about. Both numbers are true and they
 * answer different questions, so the pairs are listed rather than folded into the count.
 *
 * A pair here is a stronger claim than a file that happens to contain both markers: it means somebody carried
 * one across deliberately and a gate compares them.
 */
export const PORTED_PAIRS = Object.freeze([
    Object.freeze({ effect: "badTv", glsl: "render/badTvPass.js", wgsl: "render/badTvWgsl.mjs",
                    model: "render/badTvModel.mjs", gate: "tools/ship/badTvWgsl-selfcheck.mjs",
                    graded: "numerically, on a real GPU, against the CPU model -- agrees to 3.2e-8" }),
    // *** THE DEVICE PIPELINE, WHICH IS THE PAIR THAT ACTUALLY SATISFIES gfx/device.js. *** The entry above is
    // the three.js pass beside its WGSL twin; this one is a single descriptor carrying both languages, which
    // is what the abstraction asks for. It renders on BOTH backends and v4271 diffs the frames: 0 of 4,096
    // pixels differ, and both match the CPU model exactly.
    Object.freeze({ effect: "badTv (device pipeline)", glsl: "render/badTvDevicePass.mjs",
                    wgsl: "render/badTvWgsl.mjs", model: "render/badTvModel.mjs",
                    gate: "tools/ship/badTvDevicePass-selfcheck.mjs",
                    graded: "rendered on WebGPU and WebGL2 and diffed -- 0 of 4096 pixels differ, both exact " +
                            "against the CPU model" }),
]);

/** Walk a tree and classify every candidate file. Pure but for the readers handed in -- and, since v4803, the test for which
 *  files are source: `isSource`, handed in like the readers rather than spelled here, so this module stays free of node:fs
 *  while the one definition of a source file (tools/ship/moduleRefs.mjs's SOURCE_EXT) is the one it applies. */
export function census(root, { readdir, readFile, join, relative, isSource }) {
    const skip = new Set(["node_modules", ".git", "vendor"]);
    const out = { glsl: [], wgsl: [], both: [], none: 0, scanned: 0 };
    (function walk(dir) {
        let ents = [];
        try { ents = readdir(dir); } catch { return; }
        for (const e of ents) {
            if (skip.has(e.name)) continue;
            const full = join(dir, e.name);
            if (e.isDirectory()) { walk(full); continue; }
            if (!isSource(e.name)) continue;
            let body = ""; try { body = readFile(full); } catch { continue; }
            out.scanned++;
            const rel = relative(root, full).split(/[\\/]/).join("/");
            const k = classify(body);
            if (k === LANG.BOTH) { out.both.push(rel); out.glsl.push(rel); out.wgsl.push(rel); }
            else if (k === LANG.GLSL) out.glsl.push(rel);
            else if (k === LANG.WGSL) out.wgsl.push(rel);
            else out.none++;
        }
    })(root);
    for (const k of ["glsl", "wgsl", "both"]) out[k].sort();
    return out;
}

/** Counts from a census, in the shape PARITY_BASELINE is written in, so the two can be compared directly. */
export function countsOf(c) {
    return {
        glslBearing: c.glsl.length, wgslBearing: c.wgsl.length, both: c.both.length,
        glslOnly: c.glsl.length - c.both.length, wgslOnly: c.wgsl.length - c.both.length,
    };
}

/**
 * What a named module would need before gfx/device.js could carry it to the WebGPU backend.
 *
 * Returns null when it is already ready, so a caller can treat null as "nothing to do".
 */
export function shortfall(rel, text) {
    const k = classify(text);
    if (k === LANG.BOTH) return null;
    if (k === LANG.NONE) return { file: rel, has: k, needs: "nothing -- it ships no shader at all" };
    if (k === LANG.WGSL) return { file: rel, has: k, needs: "a GLSL path, for the WebGL2 fallback" };
    return { file: rel, has: k, needs: "a WGSL path, or the WebGPU backend reaches createShaderModule with undefined" };
}
