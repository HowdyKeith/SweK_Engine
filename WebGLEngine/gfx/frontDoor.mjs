// WebGLEngine/gfx/frontDoor.mjs -- v4407
//
// *** THE FRONT DOOR REACHES NO WEBGPU AND NO TSL, AND IT TELLS YOU YOUR BROWSER HAS WEBGPU ANYWAY. ***
//
// MEASURED with the tree's own resolver (tools/ship/moduleRefs.mjs specifiers + resolveSpec, walked forward
// from main.js): main.js reaches 692 modules and NOT ONE of these --
//
//     gfx/device.js              538 lines, requestDevice / detectBackends / webgl2Backend / webgpuBackend,
//                                39 mentions of compute and storage
//     render/tslSource.mjs       v4320-v4338: a TSL graph compiled by three's node builders to BOTH WGSL and
//                                GLSL, transplanted into device.js's own shell, held to the hand-written
//                                pipeline's picture BYTE FOR BYTE ON BOTH BACKENDS. Compute passes, buffer
//                                reads, atomics, workgroup-shared memory
//     render/badTvTsl.mjs        one of six TSL modules; the others are blackbody, fleet, physics, brain
//     ui/orreryPost.mjs          the device post chain
//     ui/webrtxBrowser.js        Vulkan's ray tracing pipeline as pure WebGPU compute
//
// All of it lives on side pages -- tsl-rig.html, tsl-probe.html, orrery-gpu.html, webrtx.html -- that the
// front door never reaches. What main.js DOES contain is one line:
//
//     if (navigator.gpu) console.log("[wgsl] this browser HAS WebGPU -- run ... to compare against it")
//
// It advertises the capability and then offers nothing that uses it. This module is the door, and it is
// deliberately small: no renderer, no pass, no effect. It answers three questions honestly and lazily imports
// the device only when asked.
//
// ---- *** THE ONE THING THAT MADE THIS WORTH A MODULE RATHER THAN A LINE *** ----------------------------------
//
// gfx/device.js's detectBackends() reads `!!navigator.gpu` and nothing else. On an insecure origin navigator.gpu
// is UNDEFINED, so it reports webgpu:false and requestDevice() silently falls through to webgl2 -- which means
// A CALLER CANNOT TELL "THIS BROWSER HAS NO WEBGPU" FROM "THIS URL HAS NO WEBGPU". Those are different facts
// with different fixes: one is a machine to replace, the other is an address to change.
//
// And it is not a hypothetical, it is the address the engine ships as. SweK's primary origin is
// http://<lan-ip>:8787 -- neither https nor localhost. v4118 measured it in Chromium, one server, two origins:
// from 127.0.0.1 isSecureContext is true and navigator.gpu exists; from a LAN IP isSecureContext is false and
// it is undefined. THE SAME BROWSER, THE SAME MACHINE, THE SAME GPU. So on the URL Keith opens, the engine's
// entire WebGPU stack is unreachable for a reason that has nothing to do with the hardware -- and v4118 has the
// scar to prove reporting it wrong is expensive: voxtral.html's Load button did nothing at all on the LAN
// because its gate served the page from localhost, WHICH IS A SECURE CONTEXT. A probe run on the wrong ORIGIN
// measures a different browser.
//
// So this door takes the ORIGIN FIRST, before it looks at an adapter, and it distinguishes WITHHELD from ABSENT
// by name. Reporting "no WebGPU adapter" on a LAN address would be blaming the machine for what the URL did.
//
// Browser-pure by construction: it imports gfx/device.js and nothing else, lazily, and gfx/device.js imports
// only render/wgslLayout.mjs and render/wgslSpec.mjs. No node: specifier is reachable from here, which is what
// lets the front door import it at all -- see tools/ship/browserNodeGuard-selfcheck.mjs, and v4400, where a
// fallback that reached node:fs from a page went red inside one verify.
"use strict";

/** The three verdicts a backend can have, kept apart because they have different fixes. */
export const BACKEND_STATE = Object.freeze({
    PRESENT: "present",       // the browser has it and this origin may use it
    WITHHELD: "withheld",     // the browser has it and THIS ORIGIN may not -- change the address, not the box
    ABSENT: "absent",         // the browser does not have it at all
    NO_DEVICE: "no-device",   // the API is there, this origin may use it, AND IT STILL DID NOT ANSWER
});

/**
 * *** WHICH OF FOUR STEPS STOPPED WebGPU, BECAUSE "PRESENT" WAS NOT THE SAME AS "ANSWERED". ***
 *
 * This function exists because the gate caught the door lying. On loopback -- a secure origin, navigator.gpu
 * defined, state PRESENT -- gfx/device.js still returned the webgl2 backend, and open() reported `why: null`,
 * "nothing to explain". Something plainly needed explaining. gfx/device.js's webgpuBackend() returns null at
 * FOUR separate points and tells nobody which: no navigator.gpu, requestAdapter() giving null, the canvas
 * having no "webgpu" context, or requestDevice() failing.
 *
 * *** AND MY FIRST GUESS AT WHICH ONE WAS WRONG, WHICH IS WHY THE STEP IS MEASURED AND NOT ASSERTED. *** I
 * wrote "the canvas context" into this header and the gate read "adapter": in a headless shell launched
 * without --enable-unsafe-webgpu, navigator.gpu EXISTS and requestAdapter() RETURNS NULL. Add that flag, same
 * origin and same box, and the adapter arrives and the backend is webgpu. So there are THREE distinct reasons
 * a device does not turn up here -- the ADDRESS withholds the API, the LAUNCH withholds the adapter, or the
 * browser genuinely has neither -- and detectBackends() reports webgpu:false for two of them without
 * distinguishing either.
 *
 * So the door diagnoses the steps in order and names the first that fails. It asks for its own adapter rather
 * than reading device.js's internals: a diagnosis that shared the code it is diagnosing could not disagree
 * with it.
 */
export async function webgpuDiagnosis(w = (typeof window !== "undefined" ? window : undefined), canvas = null) {
    const nav = w && w.navigator;
    if (!nav || !nav.gpu) return { step: "api", why: "navigator.gpu is undefined -- no WebGPU API on this origin" };
    let adapter = null;
    try { adapter = await nav.gpu.requestAdapter(); } catch (e) { return { step: "adapter", why: "requestAdapter() threw: " + ((e && e.message) || e) }; }
    if (!adapter) return { step: "adapter", why: "navigator.gpu exists and requestAdapter() returned NULL -- the API is present and no adapter is" };
    const cv = canvas || (w.document && w.document.createElement ? w.document.createElement("canvas") : null);
    let ctx = null;
    try { ctx = cv && cv.getContext ? cv.getContext("webgpu") : null; } catch (e) { ctx = null; }
    if (!ctx) return { step: "canvas", why: "an adapter exists but canvas.getContext(\"webgpu\") returned null -- " +
        "the GPU is reachable and the CANVAS is not a WebGPU surface here, which is not the same failure as " +
        "having no adapter and is not the one this container exhibits" };
    return { step: "ok", why: null };
}

/** Every API SweK uses that a browser hands out only on a secure origin. v4118's list, measured not guessed. */
export const SECURE_ONLY = Object.freeze(["navigator.gpu", "crypto.subtle", "VideoEncoder",
                                          "navigator.mediaDevices.getUserMedia", "navigator.storage.estimate"]);

/**
 * Is this origin allowed the secure-only APIs? Taken FIRST, before any adapter is asked for.
 *
 * A browser grants them on https, on localhost and on 127.0.0.1, and withholds them everywhere else --
 * including a plain LAN IP, which is what SweK serves from. isSecureContext is the browser's own answer and is
 * preferred over sniffing the hostname; the hostname is used only to say WHY.
 */
export function originVerdict(w = (typeof window !== "undefined" ? window : undefined)) {
    if (!w || !w.location) return { secure: false, origin: null, loopback: false,
                                    why: "no window.location -- this is not a page" };
    const host = String(w.location.hostname || "");
    const proto = String(w.location.protocol || "");
    const loopback = host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1";
    const secure = typeof w.isSecureContext === "boolean" ? w.isSecureContext : (proto === "https:" || loopback);
    return {
        secure, loopback, origin: w.location.origin || (proto + "//" + host),
        why: secure ? null
            : `this origin is ${w.location.origin} -- neither https nor a loopback host, so the browser ` +
              `withholds ${SECURE_ONLY.join(", ")} from it. THE MACHINE AND THE GPU ARE FINE; THE ADDRESS IS ` +
              "NOT. Open the engine over the tunnel, or from localhost on the box itself.",
    };
}

/**
 * *** WITHHELD OR ABSENT, WHICH detectBackends() CANNOT SAY. *** It reads !!navigator.gpu, and an undefined
 * navigator.gpu means both things at once. Given the origin verdict the two come apart: on an insecure origin a
 * missing navigator.gpu is WITHHELD and says so; on a secure one it is genuinely ABSENT.
 */
export function backendState(detected, origin) {
    const out = {};
    out.webgl2 = detected.webgl2 ? BACKEND_STATE.PRESENT : BACKEND_STATE.ABSENT;
    if (detected.webgpu) out.webgpu = BACKEND_STATE.PRESENT;
    else out.webgpu = origin && origin.secure === false ? BACKEND_STATE.WITHHELD : BACKEND_STATE.ABSENT;
    return out;
}

let _opened = null;

/**
 * Open the device, honestly. Returns the same shape whether it succeeded or not, and `why` is never null when
 * `ready` is false.
 *
 * requestDevice() never throws -- it falls back to nullBackend -- so the interesting output is not "did it
 * work" but WHICH backend answered and WHY the better one did not. `backend` is what actually answered;
 * `state` is the three-way verdict per backend; `why` explains a downgrade in the terms that fix it.
 */
export async function open(opts = {}) {
    if (_opened && !opts.fresh) return _opened;
    const w = opts.window || (typeof window !== "undefined" ? window : undefined);
    const origin = originVerdict(w);
    let device = null, mod = null, err = null;
    try {
        mod = await import("./device.js");
    } catch (e) { err = String((e && e.message) || e); }
    if (!mod) {
        return (_opened = { ready: false, backend: null, origin, state: null,
                            why: "gfx/device.js did not load: " + err });
    }
    const detected = mod.detectBackends();
    const state = backendState(detected, origin);
    try {
        device = await mod.requestDevice(opts.canvas || null, { ...opts, _backends: detected });
    } catch (e) { err = String((e && e.message) || e); }
    const backend = device ? (device.backend || device.name || "unknown") : null;
    const wanted = opts.prefer || "webgpu";
    // *** IF WebGPU READ PRESENT AND SOMETHING ELSE ANSWERED, DIAGNOSE IT. *** This branch is the one the gate
    // added: "present" is a fact about the API and "answered" is a fact about the pipeline, and reporting
    // `why: null` because the first was true is how a door ends up saying nothing needed explaining while a
    // downgrade sat in front of it.
    let diagnosis = null;
    if (wanted === "webgpu" && state.webgpu === BACKEND_STATE.PRESENT && backend !== "webgpu") {
        diagnosis = await webgpuDiagnosis(w, opts.canvas || null);
        if (diagnosis.step !== "ok") state.webgpu = BACKEND_STATE.NO_DEVICE;
    }
    const downgraded = wanted === "webgpu" && state.webgpu !== BACKEND_STATE.PRESENT;
    _opened = {
        ready: !!device, backend, origin, state, detected, diagnosis,
        capabilities: device && mod.CAPABILITIES ? (mod.CAPABILITIES[backend] || null) : null,
        why: !device ? ("gfx/device.js returned nothing: " + (err || "no reason given"))
            : !downgraded ? null
            : state.webgpu === BACKEND_STATE.WITHHELD
                ? "WebGPU is WITHHELD, not absent. " + origin.why
            : state.webgpu === BACKEND_STATE.NO_DEVICE
                ? `WebGPU is present and this origin may use it, and it still did not answer at the ` +
                  `"${diagnosis.step}" step: ${diagnosis.why}`
                : "this browser has no WebGPU API at all, so the device is " + backend,
    };
    return _opened;
}

/** What the door has already answered, without opening anything. null before the first open(). */
export const status = () => _opened;

/**
 * *** THE REACH, AS TWO FROZEN FACTS AND ONE DERIVED ONE. ***
 *
 * WEBGPU_STACK is the named population: every module that is WebGPU or TSL and lives outside the front door's
 * reach. CLOSED_AT_V4407 is what this round actually connected. What is STILL unreached is neither of those --
 * it is the difference, and a gate computes it rather than reading a third list, because a count typed beside
 * the rows it totals is the defect this tree has spent hundreds of rounds pulling out of itself.
 *
 * The ratchet is on the difference: it may only SHRINK. This round closes one of ten and says so; it does not
 * pretend the TSL chain arrived with it.
 */
export const WEBGPU_STACK = Object.freeze([
    "gfx/device.js",
    "render/tslSource.mjs",
    "render/badTvTsl.mjs",
    "render/badTvDevicePass.mjs",
    "render/blackbodyTsl.mjs",
    "render/fleetTsl.mjs",
    "render/physicsTsl.mjs",
    "render/brainTsl.mjs",
    "ui/orreryPost.mjs",
    "ui/webrtxBrowser.js",
]);
/** What v4407 connected. Everything else in WEBGPU_STACK is still on the far side of the door. */
export const CLOSED_AT_V4407 = Object.freeze(["gfx/device.js"]);
/** Modules main.js reached BEFORE this round, and after. Both measured with tools/ship/moduleRefs.mjs. */
export const MAIN_REACH_BEFORE_V4407 = 692;
export const MAIN_REACH_AFTER_V4407 = 695;

// *** v4534 -- THE ROW BELOW ASSERTED THIS TOTAL EXACTLY, WHICH PINS THE WHOLE FRONT-DOOR CLOSURE TO A NUMBER
// FROZEN AT v4407. *** Any round adding an import anywhere in main.js's reach breaks it, and the break says
// nothing about what v4407 claimed. Three modules have arrived since, all by unrelated rounds, and NONE HAS
// BEEN LOST -- measured by replaying the same walk against a v4407 worktree and diffing the two sets.
//
// Growth is ACCOUNTED rather than pinned or unbounded: each arrival is named with why it is on the path, and
// the total is asserted to be the v4407 number plus exactly these. The membership claims that carry the
// round's actual finding -- gfx/device.js is reached, exactly what CLOSED_AT_V4407 says is closed, nine are
// still outside -- are untouched and are where the meaning lives.
export const REACH_ARRIVALS_SINCE_V4407 = Object.freeze([
    Object.freeze({ module: "ui/webgpuProbe.mjs", why: "the WebGPU capability probe the front door now consults" }),
    Object.freeze({ module: "world/buildingFacade.mjs", why: "facade generation, pulled in by the building work" }),
    Object.freeze({ module: "world/buildingGrammar.mjs", why: "its grammar, imported by the facade" }),
    // *** FOUR ARRIVALS FROM THIS SESSION'S OWN ROUNDS, NONE OF WHICH RECORDED ITSELF HERE. *** The row that
    // demands each arrival be named went red at 702 against 695 + 3, and it was invisible for as long as it
    // was: this gate is over the ship-time budget, so re-timing the over-budget pool at v4565 is what ran it.
    // Every chain below is walked with the tree's own resolver rather than assumed.
    Object.freeze({ module: "physics/mesh/uvUnwrap.mjs",
        why: "v4536's planar unwrapper. main.js -> tools/export/reskin.js (dynamic) -> uvLscm -> uvUnwrap: " +
             "reskin's ROUTE 3 is the UV texture path, so the unwrappers came with it" }),
    Object.freeze({ module: "physics/mesh/uvLscm.mjs",
        why: "v4537's curved unwrapper, the other half of that route and the module reskin imports directly" }),
    Object.freeze({ module: "physics/character/terrainWalk.mjs",
        why: "v4544's slope-aware ground controller, wired into simulation/BotManager.js at v4545 -- the " +
             "round that stopped bots writing bot.y = _heightAt(x, z) + 1" }),
    Object.freeze({ module: "world/surfaceProbe.mjs",
        why: "v4554's terrain-against-voxels probe, imported by BotManager on the same path" }),
    Object.freeze({ module: "render/fxaaPass.js",
        why: "the FXAA screen-space anti-aliasing pass, main.js's own opt-in GFX-panel toggle" }),
    Object.freeze({ module: "render/fsr1Pass.js",
        why: "FSR 1 in the main engine: EASU and RCAS between the scene's smaller buffer and the canvas, main.js's upscaler switch on fsr1" }),
    Object.freeze({ module: "render/fsr2Pass.js",
        why: "FSR 2 in the main engine: a jittered camera, its motion from depth and a history, main.js's upscaler switch on fsr2" }),
    Object.freeze({ module: "render/outlineLate.mjs",
        why: "the outlines drawn after the upscale, imported by render/fsr1Pass.js and render/fsr2Pass.js" }),
    Object.freeze({ module: "render/fsr2Movers.js",
        why: "where the things that move by themselves were a frame ago, imported by render/fsr2Pass.js and told by main.js" }),
    Object.freeze({ module: "rig/limbCut.mjs",
        why: "a creature with limbs cut off, as the pieces it is drawn in, imported by gpu/SkeletalAnimator.js and rig/RigSystem.js" }),
    Object.freeze({ module: "render/jitter.mjs",
        why: "the camera's jitter sequence, imported by render/fsr2Pass.js" }),
    Object.freeze({ module: "ui/aiPresenceOrbWidget.js",
        why: "the AI-presence orb mounted into the live HUD, a dynamic import main.js awaits at boot" }),
    Object.freeze({ module: "ui/captionClock.js",
        why: "the orb widget's caption-timing estimate, imported by ui/aiPresenceOrbWidget.js" }),
    Object.freeze({ module: "ui/guards.mjs",
        why: "v4608's ordered-guard-list evaluator, migrated onto from simulation/SpaceSuit.js" }),
    Object.freeze({ module: "ui/machine.mjs",
        why: "the state-machine evaluator simulation/CSRoundManager.js drives its round states through" }),
    // *** AND IT HAPPENED AGAIN, THREE MORE, FOR THE SAME REASON: THIS GATE IS OVER THE SHIP-TIME BUDGET SO
    // NOTHING RUNS IT. *** The row went red at 705 against 695 + 7 and stayed red across v4541 to v4544 with
    // every one of those rounds ALL GREEN, because the quick sweep skips a gate at 3,462 ms and only the
    // over-budget rotation reaches it -- the v4545 rotation is what ran it. The reach is diffed against the
    // walk at e6455e52, the commit this list was last taken at, rather than guessed: 702 there, 705 here,
    // three arrived and NOTHING LOST.
    Object.freeze({ module: "physics/character/fallBody.mjs",
        why: "v4544's gravity-and-landing module. main.js -> simulation/BotManager.js -> fallBody: the " +
             "round that stopped an airborne bot being assigned world._heightAt(x, z) + BOT_EYE in one " +
             "frame. Mine, and it did not record itself here" }),
    // *** v4667 -- AND THESE TWO WERE ALREADY IN THE LIST ELEVEN ENTRIES ABOVE. *** skyStars and exactHash
    // were recorded TWICE, and the duplicate is not a tidy-up: the row that grades this asserts
    // `seen.size === 695 + arrivals.length` and `arrivals.length` COUNTS THE ARRAY, so two repeated names
    // padded the total by two without accounting for a single module. The check forgave itself by exactly
    // the amount it was wrong. The pair is removed here and the row now counts DISTINCT modules and refuses
    // a duplicate outright -- a list that may be double-counted is not an accounting.
    //
    // *** EIGHT MORE ARRIVED AND NONE OF THEM RECORDED ITSELF, WHICH IS THE THIRD TIME IN THIS FILE. ***
    // The row read 718 against 695 + 17, and the sixteen arrivals it could name plus two duplicates left
    // EIGHT unexplained. Found at ship time by tools/ship/recordTier.mjs -- this gate is over the sweep
    // budget, so recordTier is the only thing that runs it, and it is a ritual step precisely because
    // nothing else would say so. Each is dated from the commit that ADDED it and its chain is walked with
    // the tree's own resolver rather than assumed; all eight predate v4649, so none of them is this round's.
    Object.freeze({ module: "render/skyStars.mjs",
        why: "v4580's night sky, arriving from the other line. main.js -> render/skyRenderer.js -> " +
             "skyStars, which imports SKY_STARS_GLSL" }),
    Object.freeze({ module: "render/exactHash.mjs",
        why: "the hash skyStars is written against -- exactHash3 plus its GLSL -- so it came with it on the " +
             "same edge and is not a second arrival to explain" }),
    // ---- THE FBX INGEST ARC, one commit for the vendored half and one for the tree's own ----------------
    Object.freeze({ module: "vendor/three/jsm/loaders/FBXLoader.js",
        why: "b5fccadb (2026-09-13) vendored three's FBX loader. main.js -> gpu/gpuAssetLoader.js -> " +
             "FBXLoader: the asset loader gained an FBX route and the loader came with it" }),
    Object.freeze({ module: "vendor/three/jsm/curves/NURBSCurve.js",
        why: "same commit, one hop further: FBXLoader -> NURBSCurve, because an FBX file may carry NURBS " +
             "geometry and the loader imports the curve unconditionally" }),
    Object.freeze({ module: "vendor/three/jsm/curves/NURBSUtils.js",
        why: "and its own helper -- FBXLoader -> NURBSCurve -> NURBSUtils -- so it is one edge beyond the " +
             "curve rather than a second thing the door reached" }),
    Object.freeze({ module: "vendor/three/jsm/libs/fflate.module.js",
        why: "same commit again: FBXLoader -> fflate, the inflate a binary FBX needs to read its own blocks" }),
    Object.freeze({ module: "gpu/fbxLoad.js",
        why: "ca8b8f0c (2026-09-14), the tree's own half of that arc. main.js -> gpu/gpuAssetLoader.js -> " +
             "fbxLoad -- the module tools/ship/commentFalsePass-selfcheck.mjs reports two GENUINE findings " +
             "against, which is a separate red and is named in the backlog rather than here" }),
    // ---- AND THREE THAT ARRIVED ON THEIR OWN EDGES THE SAME WEEK ----------------------------------------
    Object.freeze({ module: "render/ffmpegWasmExport.mjs",
        why: "e6aaaa93 (2026-09-14). main.js -> ui/canvasRecorder.js -> ffmpegWasmExport: the recorder " +
             "gained a wasm encode route" }),
    Object.freeze({ module: "vendor/three/jsm/utils/SkeletonUtils.js",
        why: "ce276dff (2026-09-14). main.js -> vendor/three/jsm/loaders/GLTFLoader.js -> SkeletonUtils, so " +
             "it arrived by three's own loader gaining an import rather than by anything here asking" }),
    Object.freeze({ module: "vendor/three/three.core.js",
        why: "ce276dff again -- the three upgrade split its core out. main.js -> physics/box3dMeshOverlay.js " +
             "-> three.module.js -> three.core.js: a file that did not exist in the version this list was " +
             "last taken against, reached through an edge that has not moved" }),
    // *** v4778 RIG RUN -- SIX MORE, THE FOURTH TIME NOTHING RECORDED ITSELF. *** Keith's rig read 724 against
    // 695 + 23. The walk at 5638cbe4 (the commit this list was last taken at) reaches 718, HEAD 724: six
    // arrived and NOTHING LOST. Each chain below is the tree's own resolver's, and each is dated from the
    // commit that added the edge. All four commits are the 2026-09-16 controller / splat / kaiju demo arc.
    Object.freeze({ module: "world/controllerLabWorld.mjs",
        why: "a1ec407f, task board #13's live demo. main.js -> controllerLabWorld, a static import" }),
    Object.freeze({ module: "world/splatWalkWorld.mjs",
        why: "078afe40, task #83's splat-walking demo. main.js -> splatWalkWorld, a static import" }),
    Object.freeze({ module: "world/platformCarryWorld.mjs",
        why: "5112cdc7, task #84's platform-carry demo. main.js -> platformCarryWorld, a static import" }),
    Object.freeze({ module: "physics/character/capsuleCollide.mjs",
        why: "5112cdc7 again: main.js imports carryOnPlatform from it directly, so the walk finds it one hop " +
             "from the root even though the demo worlds import it too" }),
    Object.freeze({ module: "physics/splat/splatMesh.mjs",
        why: "5112cdc7 again: main.js imports slabCloud for the ferry's and turntable's splat clouds" }),
    Object.freeze({ module: "world/worldColliderBVH.mjs",
        why: "64ccd1af, task #89. main.js -> simulation/KaijuManager.js -> worldColliderBVH: kaiju ground " +
             "positioning moved onto the real terrain collider" }),
    // v4830 -- FOUR ARRIVALS THIS LIST HAD NOT NAMED. The row that holds the reach to 695 + the named arrivals was red at 728 against 724, in no
    // register: gfx/frontDoor-selfcheck.mjs is over the quick sweep's budget, so no ship-time step ran it, and the rotation returned it red. Found by
    // walking main.js's reach at the last commit that edited this list (08011513, 724 modules) and at HEAD (728): these four are the whole difference,
    // and nothing fell out. Named with why, not registered; each is a real import, one hop from the module that pulls it in.
    Object.freeze({ module: "camera/cameraBoom.js",
        why: "ab583367 (Round A): the third-person camera boom sweeps its box against the voxels; camera/camera.js imports it for the voxel eye" }),
    Object.freeze({ module: "physics/character/kinematic.js",
        why: "imported by camera/camera.js and by camera/cameraBoom.js (the boom reuses the character's kinematic box sweep)" }),
    Object.freeze({ module: "ui/pick.mjs",
        why: "984157d3: the target-scoring utility the npc audit's third cluster needed; simulation/Kaiju.js, KaijuManager.js, KaijuRivalry.js and OgreScenario.js import it" }),
    Object.freeze({ module: "world/splatVoxelWorld.mjs",
        why: "1c8785b0 (splat collision): a splat cloud as a voxel world the walker stands in; main.js imports it directly" }),
    // v4835 -- found by tools/ship/afterVerdict.mjs's first run: frontDoor-selfcheck (3.8 s) is the only guard of this record and
    // over the sweep's line, so no ship-time step had run it since v4831 brought the module in.
    Object.freeze({ module: "ui/publishCommands.mjs",
        why: "a9acb8c3 (v4831, publish hygiene): the printed commands that publish, one definition; ui/githubPanel.js imports it" }),
    // v4895 -- found by afterVerdict again: the zoom-blur wiring round (zoomBlur-wiring) made the engine's bloom pass import the zoom-blur module.
    Object.freeze({ module: "render/zoomBlur.mjs",
        why: "v4895 (zoom-blur wiring): render/bloomPass.js imports it, so the engine's own bloom path now reaches the zoom-blur pass the engine used to carry only as a gate-read module" }),
    // v4898 -- found by afterVerdict: the bridge-base round (the Public tunnel's page-origin bridge) made ui/memoryHUD.js import it, and main.js reaches that HUD.
    Object.freeze({ module: "net/bridgeBase.mjs",
        why: "v4898: ui/memoryHUD.js imports it to find the bridge from the page's own location (LAN :8787, or the page origin behind the Public tunnel), and main.js reaches the HUD" }),
    // v4901 -- FORTY-ONE ARRIVALS, ALL THROUGH ONE LAZY IMPORT: ogre.brainSubs() in main.js does import("./brain/ogreSubBridge.mjs") and import("./brain/subTournament.mjs") on the console call, never at boot, and the reach walker (tools/ship/moduleRefs.mjs) follows a dynamic import like a static one. They are the bridge, the squad, the sub brains' hull, sonar and torpedoes, and what dogfightTournament (the tournament's statistics) imports -- the flight model, the vehicle, the voxel device and the slug text among them. Named, each with why, rather than hidden behind a computed specifier.
    Object.freeze({ module: "brain/autopilotFlight.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "brain/autopilotSub.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "brain/dogfightTask.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "brain/dogfightTournament.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "brain/gfcTopology.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "brain/ogreSubBridge.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "brain/pilotSubPolicy.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "brain/subDuel.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "brain/subSquad.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "brain/subTactics.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "brain/subTask.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "brain/subTournament.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "gpu/glbLoad.js", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "gpu/glbPeek.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/mechanics/aeroSurface.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/mechanics/aircraftAssembly.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/mechanics/atmosphereISA.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/mechanics/flightGuns.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/mechanics/flightModel6dof.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/mechanics/freeRotation.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/mechanics/rigidBody6dof.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/mechanics/subActuators.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/mechanics/subModel6dof.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/mechanics/subSonar.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/mechanics/subTorpedo.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/mechanics/terrain.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/raceCar.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/vehicle.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "render/buildingLab.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "render/gpuDriven.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "render/litSphere.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "render/slugTicker.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "render/voxelBodies.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "render/voxelDevice.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "render/voxelDeviceEdit.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "text/slugAtlas.js", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "text/slugFont.js", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "text/slugShader.js", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "text/slugText.js", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "world/kenneyKit.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "world/raceTrack.mjs", why: "reached only through ogre.brainSubs()'s lazy import of the sub brains (v4901): loaded on the console call, not at boot" }),
    Object.freeze({ module: "ui/upscalerSwitch.mjs", why: "v4912 -- main.js's static import at line ~7106 (mountUpscalerSwitch, renderScaleFor: the engine's own render-scale switch), measured against origin/main's walk of 772 modules, where it was the one module missing; it arrived with the merge of the render lines" }),
    Object.freeze({ module: "brain/subCountermeasures.mjs", why: "v4913 -- reached through brain/subDuel.mjs (the lazy import of the sub brains, v4901, like the other sub modules above): the decoy, bubble screen and anti-torpedo interceptor the duel arena now carries (the countermeasures round); measured against origin/main's walk of 773 modules, where it was the one module missing; loaded on the console call, not at boot" }),
    Object.freeze({ module: "physics/mechanics/subNeeds.mjs", why: "v4927 -- reached through brain/subDuel.mjs (the lazy import of the sub brains, v4901, like the other sub modules above): the duel's opt-in energy cost (`needs`, claude/fish-vestibular-helper) steps a boat through stepNeeds; its own imports, subModel6dof and rigidBody6dof, were already reached" }),
    Object.freeze({ module: "render/smaaPass.js", why: "v4933 -- reached directly from main.js: the SMAA 1x anti-aliasing pass, imported by the page's render path like the FXAA pass." }),
    Object.freeze({ module: "vendor/smaa/smaaLookup.mjs", why: "v4933 -- reached through render/smaaPass.js: the vendored SMAA area and search lookup textures the pass binds." }),
    Object.freeze({ module: "render/splatSH.mjs", why: "v4933 -- reached through engine/SplatRenderer.js: the spherical-harmonic colour table and its WGSL/GLSL function bodies, which the splat renderer pastes into its vertex shader." }),
    Object.freeze({ module: "ui/tvOut.js", why: "v4933 -- reached through ui/dockedGauges.js and ui/svgGaugeSet.js: the TV-out display module the docked gauge set imports." }),
    Object.freeze({ module: "tools/export/usdz.mjs", why: "v4936 -- reached only through swekExport.usdz()'s lazy import in main.js (claude/epic-cori-2hm1my's USDZ export, merged for this publish): loaded on the console call, not at boot." }),
    Object.freeze({ module: "tools/export/glbConformance.mjs", why: "v4936 -- reached through tools/export/usdz.mjs, which imports its GLB reader (splitGlb, readAccessor) to turn a .glb into USDZ; lazy, as above." }),
    Object.freeze({ module: "ai/llmBackends.js", why: "v4937 -- reached through ai/OllamaClient.js, which imports it (claude/code-review-nr3a0i, merged for this publish): the table of local LLM backends the client chooses among; measured against origin/main's walk of 781 modules, where it was the one module missing." }),
    Object.freeze({ module: "ui/peerRequestNotify.js", why: "v4943 -- reached through ui/dockedGauges.js's lazy import (claude/code-review-nr3a0i, merged for this publish): the dock card for peer job requests waiting for approval, with Approve and Reject. Measured against origin/main's walk (695 -> 697)." }),
    Object.freeze({ module: "ui/dockNotify.js", why: "v4943 -- reached through ui/peerRequestNotify.js, which imports it: the dock's generic notification card the peer request card is built on." }),
    Object.freeze({ module: "ui/peerKeyNotify.js", why: "v4945 -- reached through ui/dockedGauges.js's lazy import (ccr-ca830954-770ho4, merged for this publish): the dock card for a new SweK box asking this one for its signing key, shown only to a browser on this computer. Measured against origin/main's walk of main.js (784 -> 785), the one module in the difference. Found by this gate in the ship skill's step 4b run." }),
    Object.freeze({ module: "render/rainbowScene.js", why: "2026-12-23 -- reached through main.js, which imports it: where the rainbow stands in a rain scene (Round RB). Eight arrived with that round and none recorded itself; measured against v4945's walk of main.js (785 -> 793), these are the whole difference." }),
    Object.freeze({ module: "render/rainbow.mjs", why: "2026-12-23 -- reached through render/skyRenderer.js: the bow itself, drawn in the sky shader." }),
    Object.freeze({ module: "render/fireColour.mjs", why: "2026-12-23 -- reached through render/rainbow.mjs, which takes the eye's colour curves from it." }),
    Object.freeze({ module: "render/doomFire.mjs", why: "2026-12-23 -- reached through render/fireColour.mjs." }),
    Object.freeze({ module: "fx/voxelize/fireRamp.js", why: "2026-12-23 -- reached through render/fireColour.mjs." }),
    Object.freeze({ module: "physics/thermal/blackbody.mjs", why: "2026-12-23 -- reached through render/fireColour.mjs." }),
    Object.freeze({ module: "ev/shipDebris.mjs", why: "2026-12-23 -- reached through render/fireColour.mjs." }),
    Object.freeze({ module: "physics/md/maxwellSpeed.mjs", why: "2026-12-23 -- reached through physics/thermal/blackbody.mjs." }),
    Object.freeze({ module: "ui/logMoves.mjs", why: "2026-12-23 -- reached through ui/swekRobot.js: the engine's own events that move an avatar, merged with the avatars that answer the AI." }),
    Object.freeze({ module: "render/wetGround.mjs", why: "2026-12-23 -- reached from main.js, render/voxelrenderer.js and render/rainbowScene.js: the ground darkens and shines while it is wet (Round WG)." }),
    Object.freeze({ module: "render/groundCover.mjs", why: "2026-12-23, UNNUMBERED until the ship -- reached directly from main.js, and through render/vegetation.js, render/mossPatches.js and render/rootArchLandmark.js: grass, moss, trees, decor and the root arch are drawn only where the ground under them is drawn. Measured against the walk of main.js before it (785 -> 786), the one module in the difference." }),
    Object.freeze({ module: "render/solidWood.mjs", why: "2026-12-25 (the rain garden, after main was merged in) -- reached through world/kenneyKit.mjs, which colours the kit's timber with it (loaded on ogre.brainSubs()'s console call, like the kit itself, not at boot). Measured against the walk of main.js on main's own tree (796 -> 797), the one module in the difference." }),
    Object.freeze({ module: "face/headTurn.mjs", why: "2026-12-24 -- reached through face/avatarStage.js: the 3-D avatars turn their heads to whoever the camera sees." }),
    Object.freeze({ module: "ui/steadyClock.mjs", why: "2026-12-25 -- reached through ui/tvOut.js, which ui/dockedGauges.js imports: a clock that keeps its pace when the page is out of sight, so that a live picture on a TV does not drop to one a second (Town TV). Measured against the walk of the commit before it (797 -> 798), the one module in the difference." }),
    Object.freeze({ module: "render/farGround.mjs", why: "2026-12-23, UNNUMBERED until the ship -- reached directly from main.js: the ground past the loaded chunks, in big blocks out to the horizon, worked out from the world's own height formula. Measured against the walk of main.js before it (786 -> 787), the one module in the difference." }),
    Object.freeze({ module: "simulation/pictureTint.mjs", why: "2026-12-24, UNNUMBERED until the ship -- reached from main.js and through simulation/Weather.js, simulation/DayNightCycle.js and simulation/SwimMode.js: the gentle tint of rain, snow, night and water, in place of a filter that turned grass pink. The walk of main.js grew 797 -> 802 with this and the next four, and they are the whole difference." }),
    Object.freeze({ module: "world/places.mjs", why: "2026-12-24, UNNUMBERED until the ship -- reached from main.js: which mountains, deserts, lakes and cities lie near the camera." }),
    Object.freeze({ module: "world/placeNames.mjs", why: "2026-12-24, UNNUMBERED until the ship -- reached from main.js: what they are called, by the local AI or by the engine itself." }),
    Object.freeze({ module: "ui/placeTitle.mjs", why: "2026-12-24, UNNUMBERED until the ship -- reached from main.js: the name on the screen when you arrive." }),
    Object.freeze({ module: "world/cityBlocks.mjs", why: "2026-12-25, UNNUMBERED until the ship -- reached from main.js through ui/cityPack.js: the city built of blocks when no models are installed." }),
    Object.freeze({ module: "render/landTrees.mjs", why: "2026-12-24, UNNUMBERED until the ship -- reached from main.js, and through render/voxelrenderer.js and render/farGround.mjs: the trees on the engine's own land, near and far." }),
    Object.freeze({ module: "render/splatOrder.mjs", why: "2026-12-30, UNNUMBERED until the ship -- reached from main.js through engine/SplatRenderer.js and render/SplatRenderer.js: a large scan's order from a worker, its splats on the card once." }),
    Object.freeze({ module: "render/splatMerge.mjs", why: "scans that stand in one another are drawn as one cloud, in one order made off the main thread" }),
    Object.freeze({ module: "simulation/botSight.mjs", why: "2026-12-30, UNNUMBERED until the ship -- reached from main.js through simulation/BotManager.js: what a bot can see and how well it shoots." }),
    Object.freeze({ module: "render/waterTiles.mjs", why: "2026-12-27, UNNUMBERED until the ship -- reached from main.js through render/WaterRenderer.js: where the water is, looked for again only where the ground changed." }),
    Object.freeze({ module: "world/tileKey.mjs", why: "2026-12-27, UNNUMBERED until the ship -- reached from main.js through world/world.js and world/erosion.js: the text a tile of land is kept under, built once." }),
    Object.freeze({ module: "render/tileList.mjs", why: "2026-12-31, UNNUMBERED until the ship -- reached from main.js through render/voxelrenderer.js: the list of the land's tiles, brought up to date and never emptied." }),
    Object.freeze({ module: "ui/boxDoor.js", why: "2026-12-27, UNNUMBERED until the ship -- reached from main.js: another SweK box is asked through this page's own bridge." }),
    Object.freeze({ module: "ui/askedFile.mjs", why: "2026-12-27, UNNUMBERED until the ship -- reached from main.js, a lazy import where a link names a song: it may name a file, not a door of the bridge." }),
    Object.freeze({ module: "ui/vrTrial.mjs", why: "2027-01-02, UNNUMBERED until the ship -- reached from main.js, and loaded only with ?vrtrial=1: the button into VR and the grip that compares the headset with the glow and outlines off and on." }),
    Object.freeze({ module: "ui/voxelFlyHere.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js: the fly in the voxel world, its panel and its TV button." }),
    Object.freeze({ module: "ui/tvPeerAsk.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js: another SweK box asks for this computer's TVs, and a person says yes or no." }),
    Object.freeze({ module: "world/flySwarm.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: several flies who know of each other." }),
    Object.freeze({ module: "world/flyLife.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: the life story of the voxel world's flies." }),
    Object.freeze({ module: "ui/flyFamilyTree.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: their family tree in the panel." }),
    Object.freeze({ module: "world/flyYoung.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: where their eggs, grubs and pupae are and what they do." }),
    Object.freeze({ module: "ui/flyYoungBody.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: how those look." }),
    Object.freeze({ module: "world/flyChallenge.mjs", why: "2026-12-30, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: a challenge for the fly families, and its spider." }),
    Object.freeze({ module: "ui/flyChallengeRow.mjs", why: "2026-12-30, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: that challenge in the panel." }),
    Object.freeze({ module: "ui/flyVisits.mjs", why: "2026-12-30, UNNUMBERED until the ship -- reached from main.js: another SweK's fly family wants to visit, and a person says yes or no." }),
    Object.freeze({ module: "world/flyAlive.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: the fly with its joints." }),
    Object.freeze({ module: "world/voxelFly.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: the fly that lives there, with eyes and wings." }),
    Object.freeze({ module: "ui/flyBody.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: the jointed fly, drawn." }),
    Object.freeze({ module: "ui/flyViews.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: the ways to watch it." }),
    Object.freeze({ module: "ui/flyBehind.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: the camera that follows it." }),
    Object.freeze({ module: "ui/flyTv.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: a picture as a fly would see it." }),
    Object.freeze({ module: "ui/flyOnTv.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: what it sees, on a TV in the house." }),
    Object.freeze({ module: "ui/flyLight.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: its danger on a real lamp." }),
    Object.freeze({ module: "ui/flyRideDeck.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached from main.js through ui/voxelFlyHere.mjs: riding with it in a headset." }),
    Object.freeze({ module: "world/flyRide.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through ui/flyRideDeck.mjs: where the world is put round whoever rides." }),
    Object.freeze({ module: "ui/flyRideView.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through ui/flyRideDeck.mjs: what lies over the picture." }),
    Object.freeze({ module: "ui/flyRideBoard.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through ui/flyRideDeck.mjs: the board with its buttons." }),
    Object.freeze({ module: "ui/flySound.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through ui/flyRideDeck.mjs: its wings and the wind." }),
    Object.freeze({ module: "render/flyRealMesh.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through world/flyAlive.mjs: the lifelike body." }),
    Object.freeze({ module: "render/flyRealRig.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through world/flyAlive.mjs: its joints." }),
    Object.freeze({ module: "render/flyRealPose.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through world/flyAlive.mjs: how it stands and moves." }),
    Object.freeze({ module: "render/flyGun.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through world/flyAlive.mjs: the little gun, for the games." }),
    Object.freeze({ module: "render/flyBody.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through render/flyRealPose.mjs: the leg and wing cycles." }),
    Object.freeze({ module: "ui/flyClimb.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through world/voxelFly.mjs: walls and ceilings." }),
    Object.freeze({ module: "ui/flyFlight.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through world/voxelFly.mjs: how it flies." }),
    Object.freeze({ module: "ui/flyReact.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through world/voxelFly.mjs: its jump, from a picture." }),
    Object.freeze({ module: "brain/flyEmdLplc2Gf.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through ui/flyReact.mjs: the looming circuit that jump is." }),
    Object.freeze({ module: "brain/flyEyeView.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through ui/flyTv.mjs: the lenses." }),
    Object.freeze({ module: "ui/flyDoomMap.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through ui/flyBehind.mjs, which asks it who can see whom." }),
    Object.freeze({ module: "ui/flyDoomFace.mjs", why: "2026-12-29, UNNUMBERED until the ship -- reached through ui/flyDoomMap.mjs." }),
    Object.freeze({ module: "ui/voxelPlants.mjs", why: "2026-12-31, UNNUMBERED until the ship -- reached through main.js: the alien plants of the voxel world." }),
    Object.freeze({ module: "world/plantsAbout.mjs", why: "2026-12-31, UNNUMBERED until the ship -- reached through ui/voxelPlants.mjs: the alien plants of the voxel world." }),
    Object.freeze({ module: "world/plantModel.mjs", why: "2026-12-31, UNNUMBERED until the ship -- reached through ui/voxelPlants.mjs: the alien plants of the voxel world." }),
    Object.freeze({ module: "world/plantForge.mjs", why: "2026-12-31, UNNUMBERED until the ship -- reached through ui/voxelPlants.mjs: the alien plants of the voxel world." }),
    Object.freeze({ module: "ui/plantGrower.mjs", why: "2026-12-31, UNNUMBERED until the ship -- reached through ui/voxelPlants.mjs: the alien plants of the voxel world." }),
    Object.freeze({ module: "world/townGarden.mjs", why: "2026-12-31, UNNUMBERED until the ship -- reached through world/plantForge.mjs: the alien plants of the voxel world." }),
    // the library that grows them: loaded by its worker, and only once a plant is asked for
    ..."src/afflict/bake.js src/afflict/growth.js src/afflict/kinds.js src/afflict/network.js src/afflict/sim.js src/afflict/skin.js src/core/budget.js src/core/color.js src/core/foldpath.js src/core/implicit.js src/core/math.js src/core/mesh.js src/core/noise.js src/core/palette.js src/core/rng.js src/core/shapes.js src/core/skeleton.js src/dim/warp.js src/elements/matter.js src/elements/table.js src/families/editions.js src/families/fruits.js src/families/registry.js src/families/structures.js src/gem.js src/genome.js src/grow.js src/motion.js src/moves-live.js src/moves.js src/names.js src/parts/armour.js src/parts/colony.js src/parts/covers.js src/parts/crown.js src/parts/cut-wood.js src/parts/element-exotics-kit.js src/parts/element-kit.js src/parts/element-motifs.js src/parts/element-soak.js src/parts/exotic-acts.js src/parts/fruits-berry.js src/parts/fruits-core.js src/parts/fruits-exotic.js src/parts/fruits-orchard.js src/parts/fruits-pass.js src/parts/fruits-tropical.js src/parts/fruits.js src/parts/geology-kit.js src/parts/goo-matter.js src/parts/goo-parts.js src/parts/growths.js src/parts/lifestage.js src/parts/matter-parts.js src/parts/matter.js src/parts/nest.js src/parts/organs.js src/parts/phyllo.js src/parts/ride.js src/parts/roots.js src/parts/singularity.js src/parts/stems.js src/parts/structures-families.js src/parts/structures-util.js src/parts/turing.js src/saw.js".split(" ").map((m) => Object.freeze({ module: "vendor/astrobotany/" + m, why: "2026-12-31, UNNUMBERED until the ship -- reached through world/plantForge.mjs, on ui/plantWorker.mjs: the library that grows the plants." })),
]);
export const REACH_LOST_SINCE_V4407 = Object.freeze([]);
// 2026-12-30 -- TWO OF THE 695 WERE NEVER REACHED. The walk reads a file's text, comments too, and main.js's old version notes QUOTED two imports: the day the notes went to
// docs/version-notes-engine.md the count fell by exactly these two, and no line of main.js that runs asks for either. (box3d.js itself is loaded all the same,
// by physics/box3d/box3dLoader.js when it is switched on, from an address this walk does not follow.) They are taken off the v4407 number, not called lost.
/** 2026-12-30: files that main.js's own lines moved into (main/*.mjs, tools/ship/mainText.mjs). They reach nothing that main.js did not reach before; they are only themselves new. */
export const REACH_OUT_OF_MAIN = Object.freeze(["main/agents.mjs", "main/assets.mjs", "main/creatures.mjs", "main/demoModes.mjs", "main/kaiju.mjs", "main/peers.mjs", "main/picture.mjs", "main/playing.mjs", "main/settings.mjs", "main/startup.mjs", "main/weather.mjs", "main/worldTools.mjs"]);
export const REACH_ONLY_QUOTED = Object.freeze(["ui/recordFloat.js", "vendor/box3d/box3d.js"]);

export const ADDED_AT_V4407 = Object.freeze([
    "BACKEND_STATE", "SECURE_ONLY", "originVerdict", "backendState", "webgpuDiagnosis", "open", "status",
]);
