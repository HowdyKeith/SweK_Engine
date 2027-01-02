// WebGLEngine/render/shaderEmitters.mjs -- v4486
//
// THE SHADERS render/backendParity.mjs CANNOT SEE, AND THE TWO WAYS A CONTENT SCAN GETS THEM WRONG.
//
// ---- THE DEFERRED ROUND ----------------------------------------------------------------------------------
//
// v4483 gave render/stereographic.js a WGSL emitter beside its GLSL one, then found that backendParity's
// census calls that file "none" in BOTH languages -- and had done before the WGSL arrived. Its classify()
// finds a shader by its PREAMBLE: a version directive, a framework-style declaration, or a WebGPU stage
// attribute. AN EMITTED FUNCTION BODY HAS NO PREAMBLE. v4483 recorded that for the one file it had measured
// and refused to generalise, in as many words: "how many other emitters this census cannot see is unknown
// and is its own round." This is that round.
//
// ---- *** THE ANSWER: FOURTEEN FILES CARRY RUNNABLE SHADER TEXT THAT THE PREAMBLE CENSUS CALLS none. *** ----
//
// Against backendParity's 147 GLSL-bearing, 71 WGSL-bearing and 15 carrying both, fourteen more files hold
// shader source that a device could run and that census cannot see. They are invisible for FOUR distinct
// reasons, and the reasons matter more than the total because only one of them is fixable by widening a
// pattern:
//
//   emitted-fragment (10)      -- the shader is a function body handed to a host program that supplies the
//                                 header. There is no preamble in the file because there is no preamble in
//                                 the artifact: panini, parallaxOcclusion, stereographic, holoFoilShader,
//                                 glslFloatPack, dither, vortonNebula, NeuralRadianceCache (built line by
//                                 line into an array), ashimaNoise (held as an ARRAY OF LINES, so it is not
//                                 even one contiguous literal for a scan to find), and shaderPairs's fixture.
//   no-uniform-declaration (2) -- a COMPLETE shader that the framework tell still misses, because that tell
//                                 is a uniform declaration and neither file has one. render/transitionPass.js
//                                 carries a vertex shader driven entirely by an attribute and a varying;
//                                 shaders/voxel.frag.js is a whole fragment shader, in a file with a .js
//                                 extension and NO JavaScript in it at all, with zero uniforms.
//   assembled-fixture (1)      -- tools/ship/tslIsing-selfcheck.mjs builds a complete WGSL module by string
//                                 concatenation, so no literal in the file is a shader.
//   disarmed (1)               -- and this one closes a loop.
//
// ---- *** THE DEFENCE AGAINST A FALSE POSITIVE CREATED A FALSE NEGATIVE, AND NOTHING COUNTED IT. *** --------
//
// tools/ship/wgslLayout-selfcheck.mjs holds a complete, compilable WebGPU module. It is invisible because it
// INTERPOLATES its stage attribute from a fragment assembled one line above, under a comment that names
// exactly why: "earlier rounds where a check counted itself; the marks go in by concatenation instead."
//
// That is the correct fix for self-counting and this tree has now applied it six times -- v4462, v4479,
// v4483, v4484, v4485 and there. Every one of those disarmings also removed the file from the census that
// was supposed to see it. The habit that stops an instrument sampling itself also stops it being sampled,
// and nobody had noticed because the two effects live in different files. THE COST IS NOT AN ARGUMENT FOR
// STOPPING: it is an argument for a second census that reads BODIES rather than preambles, which is this
// module, and whose own markers are assembled for exactly the same reason.
//
// ---- *** THE SECOND CENSUS IS ADDED BESIDE THE FIRST, NOT MERGED INTO IT. *** ------------------------------
//
// classify() is not widened. Widening it would move every ratchet in backendParity at once -- glslBearing,
// glslDirective, wgslBearing, both, glslOnly, wgslOnly -- and hide what moved for a reason behind what moved
// because the definition changed. The two files now answer two different questions: backendParity counts
// files carrying a COMPLETE shader with its own header, this one counts files carrying shader BODY text at
// all. Same resolution v4485 reached for the two timing files: two questions, both answered, neither
// conflated.
//
// ---- *** AND A BODY SCAN HAS ITS OWN FAILURE, WHICH IS THE EXACT MIRROR OF SELF-CLASSIFICATION. *** ---------
//
// An instrument that names what it measures becomes a sample of it -- eight rounds of that in backendParity
// alone. Turn the instrument around and the same fact reappears wearing the other sign: A GATE THAT ASSERTS
// SOMETHING ABOUT A SHADER MUST QUOTE THE SHADER. Nineteen files in this tree carry shader tokens for no
// reason but to test for them, describe them, or name them in a sentence, and to a scan reading text they
// are indistinguishable from an emitter. They are not a defect in those files; they are the population a
// body scan must reject, and naming them is most of this module:
//
//   * a regex quoting the source it searches for -- compositeDepth, depthProject, populationRender,
//     populationPolicy, scanLimits, fleets, tslSource, tslPhysics;
//   * a call testing a string for shader text -- hmcGpu, microfacetWgsl, brickShader;
//   * a sentence, in a report label or a page, that happens to name a builtin -- krbn-lyapunov.html,
//     volume-cache.html, swiftShaderModel, swiftShaders, holoFoil, rleVolumeCache, populationUpdate.
//
// So kindOf() returns THREE values, not two. A file with no tell at all is `none`; a file whose every tell
// sits next to a regex escape, next to a test call, or alone in a low-density window is `quoter`; only what
// survives all three is `emitter`. The rejections are per-hit, so a gate that both quotes AND emits -- which
// shaderPairs-selfcheck does -- is still counted as an emitter on the hit that survives.
//
// *** AND ONE OF THE THREE CURRENTLY DOES NO WORK AT ALL, WHICH A SABOTAGE FOUND AND NOT A REVIEW. ***
// Deleting the escape rejection outright changes NOTHING: the gate stayed green, all 31 rows intact. Counted
// over every tell in the tree, the split is escape-only 0, call-only 16, both 16, rejected by neither 58 --
// so every hit the escape test catches, the call test catches too. It is kept, for two reasons that are
// stated rather than assumed: it is the cheaper and more specific of the two, and a pattern STORED in a
// constant far from the matcher that uses it would have escapes and no call within reach. That second case
// is constructed in the gate so the rejection is proved non-vacuous, and the four-way count is REPORTED
// there rather than asserted to stay at zero -- a row asserting escape-only == 0 would go red on the day the
// rejection first earned its keep, which is v4485's defect of a check that fails for succeeding.
//
// *** v4951 -- THAT DAY CAME AT v4943 AND THIS HEADER WAS NOT TOLD. *** Escape-only has been 3 since v4943's census record: three
// tells the escape test rejects and the call test does not reach -- render/skyStars.mjs, render/starField.mjs and
// tools/ship/deferralCensus.mjs, each a pattern stored in a constant away from the call that uses it, the very case the gate
// constructs. The rejection now earns its keep on the real tree, not only on the constructed fixture. The gate's note
// compares the count with rejections.escapeOnly in MEASURED_AT_V4486 from here on, rather than with zero.
//
// ---- *** THE PARAMETERS ARE FITTED, THE SCORE IS NOT HELD OUT, AND THE BEST SCORE WAS REFUSED. *** ----------
//
// All 33 candidate files were read by hand and labelled before any threshold was chosen; that table is
// HAND_VERIFIED below and it is the answer key. The three thresholds were then swept against it, which makes
// any agreement a FIT rather than a measurement, and the sweep is reported instead of the winner:
//
//        floor:      2     3     4     5     6     7     8
//        r= 80      32    32    29    28    28    27    25
//        r=100      32    32    30    29    28    28    27
//        r=140      32    32   *33*  31    29    28    27
//        r=200      31   [32    32    32    32]  29    27
//        r=300      30    30    31    31    32    31    31
//
// A radius of 140 with a floor of 4 agrees with all 33 rows. IT IS NOT SHIPPED. Its four immediate
// neighbours score 32, 31, 30 and 32: it is a SPIKE, and a spike on a table of hand-made labels is the shape
// of a threshold fitted to its own answer key. Radius 200 holds 32 across floors 3, 4, 5 AND 6 -- four wide,
// where every other radius manages at most two -- so the shipped setting is one of that run's two interior
// floors and the shipped claim is 32 of 33, not 33 of 33. *** v4487 ADDED A ROW AND EVERY CELL OF THIS TABLE
// MOVED BY EXACTLY ONE: *** the SHAPE -- one spike at r=140, one four-wide plateau at r=200 -- is what
// survived a change of population, which is more than the peak's score could ever say for itself.
// *** v4488 ADDED A GLSL-BEARING GATE AND THIS TABLE DID NOT MOVE AT ALL, WHICH IS ALSO THE DESIGN: *** the
// body census only looks at files the PREAMBLE census calls none, and that gate writes its own version
// header. A first draft added it to the key anyway and the residual row went red naming two files instead of
// one -- the population is not "every file with shader text", it is "every file the other census misses". (The first draft of this paragraph said
// the run was three wide and called floor 5 its middle: it read the span from floor 4 and floor 3 scores 31
// too. The gate derives the run rather than trusting the sentence, which is why the sentence is right now.)
// The whole table is re-derived by the gate rather than quoted, so a change to any tell moves the numbers
// here or goes red.
//
// ---- *** THE ONE ROW THAT STAYS WRONG IS ONE THE TREE ALREADY DOCUMENTED AS IRREDUCIBLE. *** ----------------
//
// The residual is tools/ship/swiftShaders-selfcheck.mjs, called an emitter and it is a quoter. It discusses
// a fragment builtin across sentences dense enough in shader vocabulary to clear the floor. No threshold
// separates it, and the reason is not that the threshold is badly chosen: A GATE WHOSE CLAIM IS THAT SOME
// GENERATED SHADER IS CORRECT PROVES IT BY QUOTING THE WHOLE THING, and at that point the quote IS the
// shader. v4381 wrote that down five rounds ago about a different file -- brainTsl-selfcheck "asserts
// against brain/mlp.js's kernel BY QUOTING IT" -- and the same sentence is why this row cannot be fixed by
// tuning. It is reported by name rather than excluded, because an exclusion list is how this measurement
// stops describing the tree.
"use strict";

/**
 * *** ASSEMBLED, NEVER SPELLED, AND FOR TWO REASONS AT ONCE. ***
 *
 * backendParity classifies by looking for a preamble, so a literal here would make this module WGSL- or
 * GLSL-bearing in ITS count -- the trap v4462, v4479, v4483, v4484 and v4485 each sprang. And this module's
 * OWN census reads bodies, so a literal would make it an emitter in its own count too. It is the first file
 * in the tree that has to hide from two censuses, and tools/ship/shaderEmitters-selfcheck.mjs asserts that
 * both this module and that gate come back `none` from both.
 */
const V = "ve" + "c[234]", M = "ma" + "t[234]", S = "sam" + "pler2D";

/** A body tell is a construct that exists in the shading language and NOT in JavaScript. */
export const TELLS = Object.freeze([
    // A function whose RETURN TYPE is a shading-language vector or matrix. JavaScript has no such signature.
    Object.freeze({ lang: "glsl", name: "vectorReturn",
        re: new RegExp("(" + V + "|" + M + ")\\s+\\w+\\s*\\([^)]*\\)\\s*\\{") }),
    // *** AND THE SCALAR FORM ALONE WOULD BE WRONG, WHICH COST A WHOLE DRAFT. *** A first version accepted any
    // C-shaped definition -- a scalar or void return, a name, a parameter list, a brace -- and it matched FIVE
    // box3d rig gates, which embed C. GLSL is a C-family language and syntax cannot separate them; a
    // shading-language TYPE can. So the scalar form must carry one in its parameter list.
    Object.freeze({ lang: "glsl", name: "vectorParam",
        re: new RegExp("(flo" + "at|vo" + "id|in" + "t)\\s+\\w+\\s*\\([^)]*\\b(" + V + "|" + M + "|" + S + ")\\b[^)]*\\)\\s*\\{") }),
    Object.freeze({ lang: "glsl", name: "builtin",
        re: new RegExp("gl_" + "(FragColor|FragCoord|Position|PointSize|FragDepth)") }),
    Object.freeze({ lang: "glsl", name: "sampleCall",
        re: new RegExp("(tex" + "ture2D|tex" + "tureLod|texe" + "lFetch)\\s*\\(") }),
    Object.freeze({ lang: "wgsl", name: "typedReturn",
        re: new RegExp("f" + "n\\s+\\w+\\s*\\([^)]*\\)\\s*->\\s*(f" + "32|i" + "32|u" + "32|bo" + "ol|" + V + "(f|<))") }),
    Object.freeze({ lang: "wgsl", name: "addressSpace",
        re: new RegExp("va" + "r<\\s*(sto" + "rage|uni" + "form|works" + "group)") }),
    Object.freeze({ lang: "wgsl", name: "sizedArray",
        re: new RegExp("ar" + "ray<\\s*[iuf]" + "32\\s*,") }),
]);

/**
 * A backslash escape of the kind a regex needs and shader source never contains. Its presence beside a tell
 * says the tell is a PATTERN searching for the shader rather than the shader.
 */
export const QUOTE_ESCAPE = new RegExp("\\\\[sdwbSDW]|\\\\\\(|\\\\\\)|\\\\\\{|\\\\\\}|\\\\\\.|\\\\\\[|\\\\\\]|\\\\\\*|\\\\\\+");

/**
 * *** THE ESCAPE TELL ALONE MISSES A REGEX THAT NEEDS NO ESCAPES, AND TWO FILES PROVED IT. ***
 *
 * compositeDepth-selfcheck and tslPhysics-selfcheck each search for a shader line whose every character is
 * literal, so their patterns carry no backslash at all and read exactly like source. What gives them away is
 * what happens to the pattern: it is handed to a matcher. So the second rejection looks for the CALL.
 */
export const QUOTE_CALL = new RegExp(
    "\\.(te" + "st|ex" + "ec|ma" + "tch|inc" + "ludes|start" + "sWith|end" + "sWith|ind" + "exOf|sea" + "rch)\\s*\\(");

/** Shading-language vocabulary, counted in a window to tell a shader body from an English sentence. */
export const DENSITY_TOKENS = new RegExp(
    "\\b(ve" + "c[234]f?|ma" + "t[234]|f" + "32|i" + "32|u" + "32|flo" + "at|in" + "t|vo" + "id|le" + "t|va" + "r|re" +
    "turn|un" + "iform|var" + "ying|attr" + "ibute|gl_\\w+|f" + "n)\\b", "g");

/**
 * The three windows, in characters either side of a tell. See the sweep in the header: the density radius is
 * the CENTRE OF A PLATEAU and not the peak of the fit.
 */
export const WINDOW = Object.freeze({ escape: 60, call: 120, density: 200 });
export const DENSITY_FLOOR = 5;

/** Every body tell in a text, with where it sits. Comments are the caller's job to strip. */
export function tellHits(text) {
    const t = String(text), out = [];
    for (const tell of TELLS) {
        const re = new RegExp(tell.re.source, "g");
        let m;
        while ((m = re.exec(t)) !== null) {
            out.push({ lang: tell.lang, name: tell.name, index: m.index, length: m[0].length });
            if (m[0].length === 0) re.lastIndex++;
        }
    }
    return out.sort((a, b) => a.index - b.index);
}

function window_(text, hit, radius) {
    return text.slice(Math.max(0, hit.index - radius), hit.index + hit.length + radius);
}

/** Does this hit sit inside a pattern that SEARCHES for the shader, rather than inside the shader? */
export function quotedAt(text, hit, win = WINDOW) {
    if (QUOTE_ESCAPE.test(window_(text, hit, win.escape))) return "escape";
    if (QUOTE_CALL.test(window_(text, hit, win.call))) return "call";
    return null;
}

/** Shading-language tokens within the density radius of a hit. Prose scores one or two; a body scores many. */
export function densityAt(text, hit, radius = WINDOW.density) {
    const w = window_(text, hit, radius);
    DENSITY_TOKENS.lastIndex = 0;
    return (w.match(DENSITY_TOKENS) || []).length;
}

/**
 * `emitter` if any single hit survives all three rejections, `quoter` if hits exist and none does, `none` if
 * there are no hits. The per-hit rule is load bearing: a gate that quotes a shader in one place and builds
 * one in another is an emitter, and shaderPairs-selfcheck is exactly that file.
 *
 * The thresholds are ARGUMENTS rather than constants so that TUNING above is a checkable table and not a
 * decoration: the gate re-derives the sweep's claimed cells by calling this with those radii and floors.
 */
export function kindWith(text, radius, floor) {
    const t = String(text), hits = tellHits(t);
    if (hits.length === 0) return "none";
    const win = { escape: WINDOW.escape, call: WINDOW.call, density: radius };
    for (const h of hits) {
        if (quotedAt(t, h, win)) continue;
        if (densityAt(t, h, radius) >= floor) return "emitter";
    }
    return "quoter";
}

export function kindOf(text) {
    return kindWith(text, WINDOW.density, DENSITY_FLOOR);
}

/** Why a file with a complete or partial shader in it is invisible to a preamble census. */
export const REASONS = Object.freeze({
    EMITTED: "emitted-fragment",        // a function body; the host program supplies the header
    NO_UNIFORM: "no-uniform-declaration", // a complete shader, but the framework tell is a uniform declaration
    ASSEMBLED: "assembled-fixture",     // built from fragments at run time, so no literal is a shader
    DISARMED: "disarmed",               // markers concatenated ON PURPOSE, so a marker census cannot see it
});

/**
 * *** THE ANSWER KEY, READ BY HAND BEFORE ANY THRESHOLD WAS CHOSEN. ***
 *
 * Every file the tells fire on at all, with what it actually is. Thirty-two rows: fourteen emitters and
 * eighteen quoters. `why` is filled in for emitters only -- a quoter is not invisible, it has nothing to see.
 */
export const HAND_VERIFIED = Object.freeze([
    Object.freeze({ file: "engine/NeuralRadianceCache.js", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "fx/dither.js", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "fx/vorton/vortonNebula.js", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "render/holoFoilShader.js", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "render/panini.js", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "render/parallaxOcclusion.js", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "render/stereographic.js", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "render/transitionPass.js", kind: "emitter", why: REASONS.NO_UNIFORM }),
    Object.freeze({ file: "shaders/ashimaNoise.js", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "shaders/voxel.frag.js", kind: "emitter", why: REASONS.NO_UNIFORM }),
    Object.freeze({ file: "tools/ship/glslFloatPack.mjs", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "tools/ship/shaderPairs-selfcheck.mjs", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "tools/ship/tslIsing-selfcheck.mjs", kind: "emitter", why: REASONS.ASSEMBLED }),
    Object.freeze({ file: "tools/ship/wgslLayout-selfcheck.mjs", kind: "emitter", why: REASONS.DISARMED }),
    // v4880 -- THIRTEEN FILES THE TREE GREW SINCE THE KEY WAS READ, each read by hand at the orrery-seeded merge: seven emitters (exactHash, skyStars and starField export the shader text; four gates assemble a small real kernel and run it) and six quoters (regex tests over a generated shader).
    Object.freeze({ file: "render/exactHash.mjs", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "render/frameInterpGPU-selfcheck.mjs", kind: "emitter", why: REASONS.ASSEMBLED }),
    Object.freeze({ file: "render/skyStars.mjs", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "render/starField.mjs", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "tools/ship/deviceFeatures-selfcheck.mjs", kind: "emitter", why: REASONS.ASSEMBLED }),
    Object.freeze({ file: "tools/ship/deviceUnused-selfcheck.mjs", kind: "emitter", why: REASONS.ASSEMBLED }),
    Object.freeze({ file: "tools/ship/mpmDevice-selfcheck.mjs", kind: "emitter", why: REASONS.ASSEMBLED }),
    Object.freeze({ file: "krbn-lyapunov.html", kind: "quoter", why: null }),
    Object.freeze({ file: "physics/render/microfacetWgsl-selfcheck.mjs", kind: "quoter", why: null }),
    // v4487 -- the compile census. It NAMES the fourteen emitters and quotes none of their source, so it
    // lands on the quoter side; its GATE carries the real shader text and is preamble-visible instead.
    Object.freeze({ file: "render/emitterCompile.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "render/swiftShaderModel.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/roundhouse/hmcGpu-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/brickShader-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/compositeDepth-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/depthProject-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/fleets-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/holoFoil-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/populationPolicy-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/populationRender-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/populationUpdate-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/rleVolumeCache-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/scanLimits-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/swiftShaders-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/tslPhysics-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/tslSource-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "volume-cache.html", kind: "quoter", why: null }),
    Object.freeze({ file: "brain/conv2d-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "physics/render/rtPipeline-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "render/denoiseDevice-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/murmurKit-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/tslLoopBound-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/tslWide-selfcheck.mjs", kind: "quoter", why: null }),
    // v4895 -- SIX FILES THE SNOW AND SEA ROUNDS ADDED, each read by hand: two emitters (render/cascades.mjs exports the cascade lookup's WGSL as a function-body fragment; tools/ship/seaPatch.mjs builds the patched sea's WGSL from the vendored text) and four quoters (the gates of aerial, skyBake, seaPatch and seaDepthTint, which quote statements of WGSL to compare them with upstream's and export none).
    Object.freeze({ file: "render/aerial-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "render/cascades.mjs", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "render/skyBake-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/seaPatch.mjs", kind: "emitter", why: REASONS.ASSEMBLED }),
    Object.freeze({ file: "tools/ship/seaPatch-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "ui/seaDepthTint-selfcheck.mjs", kind: "quoter", why: null }),
    // v4896 -- ONE FILE THE D3D12 ROUND ADDED, read by hand: the truncation guard's gate holds the v4895 bug's WGSL as fixtures (a dims() that returns a reciprocal, and the repair); it is a quoter
    Object.freeze({ file: "tools/ship/truncationGuard-selfcheck.mjs", kind: "quoter", why: null }),
    // v4933 -- TWO FILES THE PLAYCANVAS LINE ADDED, read by hand: render/splatSH.mjs exports the spherical-harmonic colour's WGSL (SH_WGSL) and GLSL as function-body
    // fragments the splat renderers paste into their vertex shaders -- an emitter whose host supplies the header; tools/ship/splatRendererGPU-selfcheck.mjs holds the
    // renderer's generated WGSL only inside regular expressions it tests that WGSL with -- a quoter.
    Object.freeze({ file: "render/splatSH.mjs", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "tools/ship/splatRendererGPU-selfcheck.mjs", kind: "quoter", why: null }),
    // v4943 -- ONE FILE H98 ADDED, read by hand: tools/ship/headToHead98-selfcheck.mjs holds physics/learned/nedoWgsl.mjs's generated WGSL
    // only inside the regular expressions it tests that WGSL's bindings with (line 65: `@binding(0) var<storage, read_write> scr` and the
    // rest) -- it builds no shader of its own, so a quoter, and the thresholds read it as one.
    Object.freeze({ file: "tools/ship/headToHead98-selfcheck.mjs", kind: "quoter", why: null }),
    // 2026-11-27 (the publish merge of claude/code-review-nr3a0i) -- TWO FILES THAT LINE'S SECOND DEFERRAL TRANCHE MADE HITS, read by hand: tools/ship/deferralCensus.mjs
    // names the gl_FragDepth wiring and FRAG_SRC_DEPTH only as the regular expressions a settled marker is held to, and its gate names them only in its sabotage log
    // and in the comment on the overlap -- neither builds a shader, so both are quoters.
    Object.freeze({ file: "tools/ship/deferralCensus.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/deferralCensus-selfcheck.mjs", kind: "quoter", why: null }),
    // 2026-12-14 (the fly-eye branch, before its ship) -- two files read by hand. brain/flyGatherWgsl-selfcheck.mjs BUILDS whole WGSL probe shaders and runs them on the device; its
    // compute attribute is assembled on purpose (so backendParity's preamble census no longer counts a throwaway probe as a module that ships WGSL), which is what made it visible here.
    // tools/ship/flyGatherTwoPass-selfcheck.mjs only QUOTES the two-pass kernels' text inside its regexes, to check their source.
    Object.freeze({ file: "brain/flyGatherWgsl-selfcheck.mjs", kind: "emitter", why: REASONS.DISARMED }),
    Object.freeze({ file: "tools/ship/flyGatherTwoPass-selfcheck.mjs", kind: "quoter", why: null }),
    // v4951 (the ship merge of the sprite-stack line) -- three files read by hand. render/spriteStackOverdraw.mjs exports FLAT_FRAG, a whole fragment shader body (`void main()`
    // writing gl_FragColor) that variantFragment() hands to render/spriteStackTableThree.js's three.js material, which prepends the header -- an emitter, and the thresholds read it
    // as a quoter (see RESIDUALS). tools/ship/spriteStack-selfcheck.mjs and tools/ship/spriteStackL-selfcheck.mjs hold STACK_FRAG's and FLAT_FRAG's statements only inside the
    // regular expressions they test that text with (`/if \(c\.a < 0\.5\) discard;/.test(STACK_FRAG)`, `/gl_FragColor\s*=\s*vec4\(...\)/.test(flat)`) -- quoters, read as quoters.
    Object.freeze({ file: "render/spriteStackOverdraw.mjs", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "tools/ship/spriteStack-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/spriteStackL-selfcheck.mjs", kind: "quoter", why: null }),
    // 2026-12-22 (H176 and H177) -- two gates read by hand: each counts the storage bindings of the kernels it guards with a regex (/var<storage/g) and holds no shader of its own.
    Object.freeze({ file: "tools/ship/headToHead176-selfcheck.mjs", kind: "quoter", why: null }),
    Object.freeze({ file: "tools/ship/headToHead177-selfcheck.mjs", kind: "quoter", why: null }),
    // 2026-12-24 (the v4952 merge) -- three files read by hand. gfx/float64Wgsl.mjs: float64 arithmetic as WGSL functions, no entry point; the kernel that uses it supplies one -- an emitter.
    // render/wetGround.mjs: WET_GLSL, six GLSL functions the voxel renderer's own shader takes in -- an emitter. tools/ship/headToHead188-selfcheck.mjs counts a kernel's storage bindings with a
    // regex, as H176's and H177's gates do, and holds no shader of its own -- a quoter. The thresholds read all three as the key says.
    Object.freeze({ file: "gfx/float64Wgsl.mjs", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "render/wetGround.mjs", kind: "emitter", why: REASONS.EMITTED }),
    Object.freeze({ file: "tools/ship/headToHead188-selfcheck.mjs", kind: "quoter", why: null }),
    // 2026-12-25 (main merged into the rain garden's branch) -- one file read by hand. tools/ship/solidWood-selfcheck.mjs builds a WebGL and a WebGPU program around render/solidWood.mjs's functions and draws them; its markers are put together from
    // pieces on purpose, as brain/flyGatherWgsl-selfcheck.mjs's are, so that backendParity counts it as a gate and not as a module that ships a shader -- an emitter, read as one.
    Object.freeze({ file: "tools/ship/solidWood-selfcheck.mjs", kind: "emitter", why: REASONS.DISARMED }),
    // 2026-12-30 (large scans sorted off the main thread) -- one file read by hand. render/splatOrder.mjs: SPLAT_GLSL, the uniform and the one function with which both splat renderers' shaders read a splat out of its texture -- an emitter, read as one.
    Object.freeze({ file: "render/splatOrder.mjs", kind: "emitter", why: REASONS.EMITTED }),
    // 2027-01-02 (real clouds over the towns) -- one file read by hand. ui/cloudLabSky.mjs: SHEET_GLSL, the function with which the towns' sky shader reads the cloud sheet -- an emitter, read as one.
    Object.freeze({ file: "ui/cloudLabSky.mjs", kind: "emitter", why: REASONS.EMITTED }),
    // 2027-01-02 (joined for v4957) -- one file read by hand. tools/ship/outlineLate-selfcheck.mjs: one-line shaders as input to a refusal -- a quoter, read as one.
    Object.freeze({ file: "tools/ship/outlineLate-selfcheck.mjs", kind: "quoter", why: null }),
]);

/** The rows the shipped thresholds get wrong, named rather than excluded. See the header. One at v4486; two since v4880. */
export const RESIDUALS = Object.freeze([Object.freeze({
    file: "tools/ship/swiftShaders-selfcheck.mjs",
    truth: "quoter",
    reported: "emitter",
    reason: "a gate proving a generated shader correct quotes the whole thing, and then the quote IS the shader",
    precedent: "v4381, brainTsl-selfcheck: 'it asserts against brain/mlp.js's kernel BY QUOTING IT'",
}),
    // v4880 -- THE SECOND ROW THE SHIPPED THRESHOLDS GET WRONG, found when the key grew by thirteen. render/starField.mjs exports STARFIELD_WGSL, built as EXACT_HASH3_WGSL + a template literal, so its shader body sits inside a template whose density tokens are few: the census reports it a quoter and it is an emitter. It is the opposite error to swiftShaders-selfcheck's, which is why the reported totals still match the hand count (one emitter gained, one lost).
    Object.freeze({
        file: "render/starField.mjs",
        truth: "emitter",
        reported: "quoter",
        reason: "a module that exports its shader as a concatenation of an imported constant and a short template carries too few density tokens in any one window",
        precedent: "the same trade the sweep below prices: widening the window to catch it would move other quoters",
    }),
    // v4895 -- TWO MORE QUOTERS READ AS EMITTERS: a gate that holds a module's shader to upstream's text quotes whole statements of it, and a run of quoted statements is dense enough to look like the shader
    Object.freeze({
        file: "render/aerial-selfcheck.mjs", truth: "quoter", reported: "emitter",
        reason: "it quotes eight statements of applyAerial and the sky sampler to compare them with upstream's, and runs the module's own kernel text through Dawn; it defines no shader",
        precedent: "tools/ship/swiftShaders-selfcheck.mjs, above: the quote IS the shader to a density window",
    }),
    Object.freeze({
        file: "render/skyBake-selfcheck.mjs", truth: "quoter", reported: "emitter",
        reason: "it quotes the Nishita march's statements to compare them with upstream's lib/atmosphere.wgsl and runs the bake kernel text through Dawn; it defines no shader",
        precedent: "tools/ship/swiftShaders-selfcheck.mjs, above",
    }),
    // v4896 -- ONE MORE, the same species
    Object.freeze({
        file: "tools/ship/truncationGuard-selfcheck.mjs", truth: "quoter", reported: "emitter",
        reason: "it holds eight small WGSL functions as fixtures for a detector (the v4895 dims() bug and its repair) and never hands one to a device; the fixtures are dense enough to look like a shader",
        precedent: "tools/ship/swiftShaders-selfcheck.mjs, above: the quote IS the shader to a density window",
    }),
    // v4951 -- the second emitter read as a quoter, the starField species: a four-line shader in a plain string carries too few density tokens in any one window
    Object.freeze({
        file: "render/spriteStackOverdraw.mjs", truth: "emitter", reported: "quoter",
        reason: "FLAT_FRAG is a whole fragment shader of four lines in a plain string, and the window around it holds too few density tokens to clear the floor",
        precedent: "render/starField.mjs, above: a short shader body in one window reads as a quote",
    }),
]);

/** The sweep behind WINDOW.density and DENSITY_FLOOR: rows are radii, columns floors 2..8, values agreement over the key (32 rows at v4486, 46 since v4880 -- re-derived by the gate). */
export const TUNING = Object.freeze({
    floors: Object.freeze([2, 3, 4, 5, 6, 7, 8]),
    byRadius: Object.freeze({
        // v4943: every cell +1 -- tools/ship/headToHead98-selfcheck.mjs, added to the key by hand as a quoter, read as the key says at every radius and floor; the SHAPE is unchanged (re-derived by the gate, not typed).
        // 2026-11-27 (the publish merge of claude/code-review-nr3a0i): every cell +2 -- tools/ship/deferralCensus.mjs and its gate, added to the key by hand as quoters, both read as the key says at every radius and floor; the SHAPE is unchanged.
        // v4933: every cell +2 -- the two files added by hand (render/splatSH.mjs, tools/ship/splatRendererGPU-selfcheck.mjs), both read as the key says at every radius and floor; the SHAPE is unchanged
        // v4895: every cell +4 -- the six files added by hand, four of which the thresholds classify as read (the two they do not are the new residuals); the SHAPE is unchanged: the same spike, the same four-wide run
        // 2026-12-14 (the fly-eye branch, before its ship): every cell +2 but ONE -- brain/flyGatherWgsl-selfcheck.mjs (an emitter, disarmed) and tools/ship/flyGatherTwoPass-selfcheck.mjs (a quoter), added
        // to the key by hand, both read as the key says at every radius and floor except r=80 floor 8, where one of the two is misread (39 -> 40, +1). Re-derived by this gate, not set; the SHAPE is unchanged:
        // the same spike at r=140 floor 4, the same four-wide run at r=200 holding the shipped floor.
        // *** v4951 (the ship merge of the sprite-stack line) -- THE SHAPE CHANGED, AND THE THRESHOLDS DID NOT MOVE. *** Three rows added by hand: two quoters read as the
        // key says everywhere (+2 to every cell), and render/spriteStackOverdraw.mjs, an emitter whose shader is a four-line string with density 4 in its window -- read right
        // at floor 4 and below at most radii, wrong at the shipped floor 5 (the sixth residual). Re-derived by the gate, not typed. What that did to the two claims the shipped
        // setting stood on: the r=140/floor-4 peak is no longer a spike (58 is now reached at seven cells, named in bestCells), and the shipped floor is no longer inside its
        // radius' run at the best score -- r=200 reads 58 at floors 3 and 4 and 57 at the shipped floor 5, and the one row between them is FLAT_FRAG. The thresholds stay:
        // they are registered, and choosing again on a key that has grown is the fit this module's header refuses to make in silence. Re-tuning is the owner's call.
        // Before: 80 55 55 51 48 47 45 40 | 100 55 55 52 50 49 47 45 | 140 55 55 56 53 51 49 47 | 200 54 55 55 55 55 51 48 | 300 53 53 54 54 55 53 53.
        // 2026-12-22 (H176 and H177): every cell +2 -- the two gates added to the key by hand as quoters, both read as the key says at every radius and floor; the SHAPE is unchanged (re-derived by the gate, not typed).
        // 2026-12-24 (the v4952 merge): every cell +3 -- the three files added to the key by hand, all read as the key says at every radius and floor; the SHAPE is unchanged (re-derived by the gate, not typed).
        // 2026-12-25 (main merged into the rain garden's branch): every cell +1 -- the wood's gate, added to the key by hand as an emitter, read as the key says at every radius and floor; the SHAPE is unchanged (re-derived by the gate, not typed).
// 2026-12-30: render/splatOrder.mjs, added to the key by hand as an emitter: every cell +1 up to the highest floors, where its few words are too few to be read as one (re-derived by the gate, not typed).
        // 2027-01-02: ui/cloudLabSky.mjs, added to the key by hand as an emitter: +1 wherever its one short function is read as one; derived by the gate, not typed.
        80: Object.freeze([67, 66, 62, 58, 57, 54, 49]),
        100: Object.freeze([67, 66, 63, 60, 59, 56, 54]),
        140: Object.freeze([67, 67, 67, 64, 62, 59, 56]),
        200: Object.freeze([66, 67, 67, 66, 66, 62, 57]),
        300: Object.freeze([65, 65, 66, 66, 66, 64, 63]),
    }),
    peak: Object.freeze({ radius: 140, floor: 4, agreement: 67, shipped: false,
        note: "a spike until v4951 -- every neighbour read lower -- and since v4951 one of seven cells at the best score (bestCells); still not shipped" }),
    shipped: Object.freeze({ radius: 200, floor: 5, agreement: 66,
        note: "until v4951 inside the widest run at the best non-spike score (four floors wide, 3 through 6); since v4951 one below the best score, the row it gives up is FLAT_FRAG (a named residual), and not moved" }),
    // v4951 -- every cell scoring the best, as radius/floor, derived by the gate from byRadius and graded against this list, so the next change of shape goes red by name.
    bestCells: Object.freeze(["80/2", "100/2", "140/2", "140/3", "140/4", "200/3", "200/4"]),
    // Derived by the gate from byRadius, not typed: the length of each radius' longest run at its own best score. v4951: were 80:2, 100:2, 140:1, 200:4, 300:1.
    runAtBest: Object.freeze({ 80: 1, 100: 1, 140: 3, 200: 2, 300: 3 }),
});

/**
 * Walk a tree and split the files a preamble census calls `none` into emitters and quoters.
 *
 * `io` supplies { readdir, readFile, join, relative } so a gate can drive this over a fixture directory, and
 * `preambleKind` is backendParity's classify() passed in rather than imported, so this module never depends
 * on the census it is measuring against.
 */
export function census(root, io, preambleKind) {
    const skip = new Set(["node_modules", ".git", "vendor"]);
    const out = { scanned: 0, emitters: [], quoters: [], seenByPreamble: 0 };
    const walk = (dir) => {
        for (const e of io.readdir(dir)) {
            if (skip.has(e.name)) continue;
            const p = io.join(dir, e.name);
            if (e.isDirectory()) { walk(p); continue; }
            if (!io.isSource(e.name)) continue;   // handed in (SOURCE_EXT), so this module stays free of node:fs -- shaderRefs counts hand-spelled filters
            out.scanned++;
            const text = io.readFile(p);
            if (preambleKind(text) !== "none") { out.seenByPreamble++; continue; }
            const k = kindOf(text);
            if (k === "emitter") out.emitters.push(io.relative(root, p));
            else if (k === "quoter") out.quoters.push(io.relative(root, p));
        }
    };
    walk(root);
    out.emitters.sort();
    out.quoters.sort();
    return out;
}

/** What the shipped thresholds report over the tree at v4486. */
export const MEASURED_AT_V4486 = Object.freeze({
    at: "v4486",
    scanned: 4344,
    // The count the round is about: files carrying shader body text that backendParity calls `none`.
    handVerifiedEmitters: 14,   // v4486; 21 at v4880 -- see handVerifiedEmittersNow
    handVerifiedQuoters: 19,   // 19 at v4487: render/emitterCompile.mjs
    // The shipped thresholds report 15 emitters and 17 quoters -- one row over, and RESIDUAL names it.
    reportedEmitters: 15,
    reportedQuoters: 18,
    agreement: 32,
    rows: 33,
    // v4880 -- the key grew by thirteen files read by hand (seven emitters, six quoters); the thresholds miss two of the 46 rows.
    v4880: Object.freeze({ rows: 46, agreement: 44, handVerifiedEmitters: 21, handVerifiedQuoters: 25, reportedEmitters: 21, reportedQuoters: 25 }),
    // v4895 -- six files read by hand (two emitters, four quoters); the thresholds now miss four of the 52 rows (two more quoters read as emitters).
    v4895: Object.freeze({ rows: 52, agreement: 48, handVerifiedEmitters: 23, handVerifiedQuoters: 29, reportedEmitters: 25, reportedQuoters: 27 }),
    v4896: Object.freeze({ rows: 72, agreement: 66, handVerifiedEmitters: 31, handVerifiedQuoters: 41, reportedEmitters: 33, reportedQuoters: 39 }),   // 2027-01-02 (joined for v4957): +1 row read by hand (tools/ship/outlineLate-selfcheck.mjs, a quoter); was 71/65/31/40/33/38.   // 2027-01-02: +1 row read by hand (ui/cloudLabSky.mjs); was 70/64/30/40/32/38.   // 2026-12-30: +1 row read by hand (render/splatOrder.mjs); was 69/63/29/40/31/38.   // 2026-12-25 (main merged into the rain garden's branch): +1 row read by hand (the wood's gate, an emitter read as one); was 68/62/28/40/30/38.   // 2026-12-24: +3 rows read by hand (float64Wgsl and wetGround emitters, headToHead188's gate a quoter, all read right); was 65/59/26/39/28/37.   // 2026-12-22: +2 rows read by hand (headToHead176 and headToHead177's gates, quoters read as quoters); was 63/57/26/37/28/35.   // v4951 (the ship merge): +3 rows read by hand (render/spriteStackOverdraw.mjs an emitter read as a quoter, the sixth residual; two sprite-stack gates quoters read as quoters); was rows 60, agreement 55, hand 25/35, reported 28/32.   // 2026-12-14 (the fly-eye branch): +2 rows read by hand, both read the same way by the thresholds (flyGatherWgsl-selfcheck an emitter, flyGatherTwoPass-selfcheck a quoter), so agreement +2 and the residuals unchanged.   // v4943: +1 row, tools/ship/headToHead98-selfcheck.mjs, a quoter read as one (57/52/33/30 -> 58/53/34/31; the key's name stays v4896 because the gate reads it by that name). 2026-11-27 (the publish merge): +2 rows (tools/ship/deferralCensus.mjs and its gate, both quoters), both read the way the key says.   // v4933: +2 rows (render/splatSH.mjs an emitter, tools/ship/splatRendererGPU-selfcheck.mjs a quoter), both read the way the key says
    // Against backendParity's own figures, unchanged and deliberately not widened.
    preambleCensus: Object.freeze({ glslBearing: 215, wgslBearing: 180, both: 31 }),   // 2027-01-02 (joined for v4957): 213 -> 215 with backendParity.   // 2027-01-02: 212 -> 213 with backendParity (tools/ship/cloudLabSky-selfcheck.mjs).   // 2027-01-01: 211 -> 212 with backendParity (render/fsr2Movers.js).   // 2026-12-30: glslBearing 202 -> 204 with backendParity.  // 2026-12-29: glslBearing 195 -> 201 with backendParity (the six files named there).  // 2026-12-27: glslBearing 194 -> 195 with backendParity (ui/roomSplats.mjs).   // 2026-12-26: 192/179/31 -> 194/180/31 with backendParity (the three files named there).   // 2026-12-24 (the real fly): glslBearing 191 -> 192 with backendParity (render/flyRealLook.mjs).   // 2026-12-25: wgslBearing 176 -> 179 with backendParity (the three files named there).   // 2026-12-24: 187/172/30 -> 191/176/31 with backendParity (the seven files named there).   // 2026-12-22: wgslBearing 170 -> 172 with backendParity (nedoWgslTiled, nedoResidentPairs). v4951: with backendParity's re-take at the ship merge (GLSL +4: spriteStack, spriteStackPerspGpu, spriteStackKVRun-selfcheck, sprite-stack-adapters-standalone.html; WGSL +3: tsncGpu, tsncDecode-selfcheck, tsnc-demo.html). v4950: wgslBearing 163 -> 167 with backendParity (lifShiuWgsl, clothPairsWgsl, nedoResidentContact, nedoWgslFused). Before that: 2026-12-16 (v4949): wgslBearing 162 -> 163 with backendParity (nedoResident.mjs). Before that: 2026-12-14 (the fly-eye branch, before its ship): 183/158/30 -> 183/162/30 with backendParity (the four fly-eye kernel modules, named there). v4945: 183/155/30 -> 183/158/30 with backendParity (physics/learned/nedoWgslWide.mjs, H119, and the two gates that carry a compute entry point as text, tools/ship/headToHead119-selfcheck.mjs and headToHead120-selfcheck.mjs; the three files are named at wgslBearing in render/backendParity.mjs). v4944: 183/154/30 -> 183/155/30 with backendParity (physics/learned/nedoWgsl.mjs's sibling physics/learned/datWgsl.mjs, H109). v4943: 183/153/30 -> 183/154/30 with backendParity (physics/learned/nedoWgsl.mjs, H98). 2026-12-06 (v4939 publish merge): 181/149/29 -> 183/153/30 with backendParity (the garden and Atlantis host pages, render/gardenDepth.mjs and its gate, sub-vs-ship3d.html).   // 2026-12-05: wgslBearing 148 -> 149 with backendParity (tools/ship/gpuProbe.mjs, the peer runner's GPU probe).   // 2026-12-02 (v4937 publish merge): 178 -> 181, backendParity's own figure -- epic-cori's lights-three.html and render/clusteredLightsThree.mjs (that branch moved backendParity to 180 and not this mirror, so it arrived red) and gl-timer-check.html (its WebGL2 timer check; raw WebGL2, its own version line).   // v4933: 170/138/27 -> 178/148/29, the PlayCanvas line's files (render/backendParity.mjs's PARITY_BASELINE names them);   // v4926: wgslBearing 137 -> 138, brain/reservoirPilotGpu.mjs (READOUT_WGSL, a compute shader only).   // v4922: wgslBearing 136 -> 137, brain/reservoirGpu.mjs (a compute shader only).   // the FSR4 branch's rounds 70-76 merged over v4908: wgslBearing 135 -> 136 with backendParity (render/learnedUpscaleTemporalGPU.mjs). v4901: wgslBearing 134 -> 135 with backendParity (render/denoiseFrameGenGPU.mjs, merged from the FSR4 branch). v4897: wgslBearing 132 -> 134 with backendParity (render/deformTexture.mjs and its gate). v4880: were 150 / 72 / 16 at v4486; restated with backendParity; v4891: wgslBearing 115 -> 116 with it (render/denoiseUpscaleGPU.mjs)
    // Of the fourteen, how many are invisible for a reason a wider PATTERN could fix: the two whose only
    // problem is that the framework tell is a uniform declaration. The other twelve are structural.
    fixableByPattern: 2,
    // Which rejection actually rejects, over every tell in the tree. See the header: escapeOnly is 0 today and
    // the gate reports it rather than pinning it, because the day it stops being 0 is the day it starts working.
    rejections: Object.freeze({ escapeOnly: 4, callOnly: 25, both: 34, neither: 142 }),   // 2027-01-02 (joined for v4957): were 3 / 24 / 34 / 137, read off the gate.   // 2026-12-25: neither was 134 -- three tells in the wood's gate, read off the gate.   // 2026-12-24: were 3 / 24 / 33 / 127 -- headToHead188's one regex quote (both) and seven tells in the two emitters (neither), read off the gate.   // 2026-12-22: were 3 / 23 / 32 / 127 -- the two gates' regex quotes (one call-only, one both), read off the gate. v4951: were 3 / 23 / 30 / 126 -- the three sprite-stack rows' tells (both +2: the two gates' regex quotes; neither +1: FLAT_FRAG), read off the gate. 2026-12-14 (the fly-eye branch): were 3 / 23 / 29 / 114 -- the tells of brain/flyGatherWgsl-selfcheck.mjs's probe shaders, read off the gate, not set (one both, twelve neither; the neither count had not been updated since v4943 either). v4943: were 2 / 23 / 24 / 113 -- seven more tells from the six-branch merge and H98, read off the gate (one escape-only, five both, one neither), not set. v4933: were 2 / 22 / 23 / 109; the PlayCanvas line's shader sources and their gates added one call-only, one both and four neither tells   // v4895: were 2 / 20 / 20 / 73 at v4880 (0 / 16 / 16 / 58 before); the new snow/aerial/skyBake sources add 3 + 8 tells
});
