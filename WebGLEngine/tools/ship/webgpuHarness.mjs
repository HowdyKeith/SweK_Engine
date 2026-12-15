// WebGLEngine/tools/ship/webgpuHarness.mjs -- v4270
//
// RUN WGSL ON A REAL GPU FROM A GATE. Compile a compute shader, dispatch it, read the numbers back.
//
// *** v4269 SAID "NOTHING HERE CAN EXECUTE WGSL" AND SHIPPED IT. THAT WAS WRONG. ***
// It is in that round's gate output, its module header and its changelog, and it was never tested -- it was
// inferred from "the build box has no GPU", which render/wgslSpec.mjs's header says and which is TRUE of a
// bare node process and irrelevant to a browser.
//
// *** AND THE FIRST PROBE THAT WENT LOOKING REPRODUCED THE EXACT MISTAKE ui/webgpuProbe.mjs EXISTS TO NAME. ***
// It launched Chromium, evaluated on the default about:blank page, got navigator.gpu === undefined across
// three flag combinations, and would have concluded "this box has no WebGPU". webgpuProbe.mjs's header, from
// v3666, is about precisely that confusion:
//
//     "'THE BROWSER HAS NO WebGPU' AND 'THIS ORIGIN DOES NOT GET WebGPU' ARE TWO THINGS WEARING ONE LABEL,
//      and the message named the wrong one -- so the reader goes looking at their GPU, their driver and their
//      browser version, none of which is the problem."
//
// WebGPU is gated on a SECURE CONTEXT. about:blank is not one. Served the same empty page over
// http://127.0.0.1 -- which browsers treat as secure -- navigator.gpu is present, requestAdapter() returns an
// adapter and requestDevice() returns a device, on the first flag set tried. The tree had the answer written
// down two years before I needed it and I still had to be caught by the gate's own subject.
//
// So this file serves over 127.0.0.1 and says so, loudly, where the next person will read it.
//
// ---- WHAT IT DOES AND DOES NOT PROMISE ------------------------------------------------------------------------
//
// It returns NUMBERS FROM A GPU. That makes a WGSL port gradeable against a CPU model the way this tree grades
// every other shader (render/crtModel.js against render/crtPass.js). It does NOT make the comparison
// automatically fair: the GPU computes in f32 and JavaScript in f64, so an ill-conditioned expression can
// differ hugely while both are correct. Measured while building this: sin(i * 12.9898) * 43758.5453 -- the
// classic hash -- returns 0.921690 on the CPU and 0.240234 on the GPU for i = 1, and the GPU values land on
// 1/1024 steps. Neither is wrong. The function is.
//
// A caller comparing values must therefore pick a tolerance that suits f32, or drive the CPU side through an
// f32-simulated path. shaders/ashimaNoise.mjs already has snoise3f32 for exactly this reason.
"use strict";

import http from "node:http";
import { createRequire } from "node:module";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs, playwrightVersion } from "./playwrightResolve.mjs";
import fs from "node:fs";
import path from "node:path";   // used by renderThreePassToPixels, which serves the engine tree over HTTP
import { storageWords, LIVENESS_SENTINEL, ADAPTER_LIMITS } from "./headlessGpu.mjs";   // v4457 -- the storage-input packing both harnesses share; v4572 -- and the liveness fill, which must be ONE number
// the software-adapter names live in ONE place -- rewriting the regex here would be a second copy of a
// list that ui/localModelProbe.js already owns and tools/ship/localModelProbe-selfcheck.mjs already gates
import { SOFTWARE_HINTS } from "../../ui/localModelProbe.js";
// v4646 -- launchEnv() returns undefined ALWAYS. It put the DXC directory on the child's PATH for one draft;
// Keith's rig measured the PATH arriving and the dxil.dll failure surviving it unchanged, so the function is
// kept as the falsification's home and the launch sites still pass what it returns (nothing). The remedy that
// IS measured to work is named by dxcAdvice, below, at the site where the symptom is actually seen.
import { launchEnv, dxcAdvice } from "./playwrightResolve.mjs";
// 2026-11-27 -- ARRAYS CROSS THE PAGE BOUNDARY AS BASE64. page.evaluate serialises its argument and its result as JSON, and a JSON array of numbers
// costs about 1.2 s a megabyte each way (measured: 2.3 million bytes as numbers, 10.5 s in and 11.4 s out). Storage words, source images, textures and
// read-backs go as one base64 string and are turned back here into exactly what a caller got before (an Array of numbers), so no caller changes.
const b64Of = (t) => Buffer.from(t.buffer, t.byteOffset, t.byteLength).toString("base64");
const bytesOfB64 = (t) => new Uint8Array(Buffer.from(t, "base64"));   // a copy, on an aligned buffer of its own
const f32sOfB64 = (t) => Array.from(new Float32Array(bytesOfB64(t).buffer));
const LAUNCH_ENV = launchEnv();

// *** WINDOWS NEEDS A SECOND FLAG, MEASURED ON KEITH'S RIG, NOT GUESSED. *** --enable-unsafe-webgpu alone is
// sufficient on Linux (this file's own header measurement) but on win32 headless_shell requestAdapter() came
// back null with it alone -- ANGLE's default backend selection in that binary does not land on one WebGPU can
// use, even though the SAME box's native node-webgpu backend reaches this exact adapter fine (intel/gen-9,
// D3D12 driver 30.0.101.1692 -- see headlessGpu-selfcheck.mjs section 2). A small sweep of candidate flags
// against this file's own secure-origin server (winWebgpuProbe.mjs, same pattern, only the args varied) found
// --use-angle=d3d11 both necessary and sufficient: it alone passed, and every larger combination that also
// passed was a superset of it. --ignore-gpu-blocklist, --disable-gpu-sandbox, --use-gpu-in-tests, --use-angle=
// d3d12, and Vulkan-via-ANGLE were each tried alone and did nothing on this box. Scoped to win32 only because
// that is the one platform this was actually measured on -- darwin's real behaviour here is still unknown and
// guessing a flag for it would be exactly the mistake this comment is refusing to make for Linux already.
//
// *** v4778 RIG RUN 4 -- AND ON win32 THAT PAIR PUTS WebGPU ON THE BOX'S GPU, WHICH NO GATE'S NUMBERS WERE TAKEN ON. ***
// Keith's rig (GTX 1080) under the pair: WebGPU "nvidia / pascal", and about forty exact device rows red, each holding
// a figure SwiftShader produced. realGpuRun --gl-flags on the same box, same headless shell 1243:
//     --enable-unsafe-webgpu --use-angle=d3d11                                   WebGPU HARDWARE nvidia / pascal
//     --enable-unsafe-webgpu --use-angle=d3d11 --use-webgpu-adapter=swiftshader  WebGPU SOFTWARE google / swiftshader
// and WebGL2 stays on the GPU's ANGLE D3D11 under both, drawing. So, on Keith's decision: an ORDINARY run on win32 asks
// for the SwiftShader adapter, which is what the device rows were measured on, and HARDWARE_ARGS is the pair -- what
// realGpuRun.mjs hands its gates, because a real-hardware run is the one that wants the GPU. Elsewhere both are the one
// flag they always were: Linux and darwin were not measured with the adapter flag on a GPU, and a Linux box with no GPU
// reaches SwiftShader without it. Per platform as functions so a box can check another platform's answer.
export function hardwareArgsFor(platform) {
    return platform === "win32" ? ["--enable-unsafe-webgpu", "--use-angle=d3d11"] : ["--enable-unsafe-webgpu"];
}
export function launchArgsFor(platform) {
    return platform === "win32" ? [...hardwareArgsFor(platform), "--use-webgpu-adapter=swiftshader"] : hardwareArgsFor(platform);
}
export const HARDWARE_ARGS = Object.freeze(hardwareArgsFor(process.platform));
export const LAUNCH_ARGS = Object.freeze(launchArgsFor(process.platform));

// *** v4778 RIG RUN 10 -- PARITY_ARGS: WHERE A GATE HOLDS THE TWO BACKENDS TO EACH OTHER, BOTH ON ONE RASTERISER (Keith's decision). ***
// Since rig run 4 an ordinary win32 run puts WebGPU on SwiftShader (--use-webgpu-adapter=swiftshader) and WebGL2 stays on the
// GPU's ANGLE D3D11 -- and no flag set measured on the rig puts both on SwiftShader: every ANGLE-on-SwiftShader set lost the
// WebGPU adapter, the one both-software set is WARP for WebGL2 against SwiftShader for WebGPU (two rasterisers still), and
// node-webgpu there reaches D3D12 alone (realGpuRun --gl-flags, rig run 10). So the 14 gates that went newly red at the switch --
// each holds WebGL2 and WebGPU (or node-webgpu and the browser) to ONE picture -- launch with the pair on win32: one rasteriser,
// the GPU, reached two ways, which is what their rows claim and how all 14 were green on the rig before the switch. Gates
// that hold a backend to SwiftShader's own figures keep LAUNCH_ARGS. Elsewhere PARITY_ARGS is LAUNCH_ARGS: SwiftShader both.
export function parityArgsFor(platform) {
    return platform === "win32" ? hardwareArgsFor(platform) : launchArgsFor(platform);
}
export const PARITY_ARGS = Object.freeze(parityArgsFor(process.platform));

/**
 * *** v4778 RIG RUN 12 -- A ROW THAT HOLDS A BACKEND TO A MODEL OF SWIFTSHADER'S RASTERISATION IS ASSERTED ON SOFTWARE AND
 * REPORTED ON A GPU (Keith's decision, option a). *** slugDevice/slugCurve/slugShatter fit the fragment's texcoord to a
 * snapped-corner model of SwiftShader's rasteriser and hold every pixel to slugEval through it; gpuUniverse holds Sol's picks
 * and tslRace a generated pipeline to a hand-written one on every pixel -- all measured where SwiftShader ran both. On the GTX
 * 1080 the snap and the rounding are the GPU's. With the two-backend gates' PARITY_ARGS both backends are that GPU; these rows
 * then print their figures and whether they would hold, and are not asserted. On software, or an adapter the harness cannot
 * name, they are asserted as before -- and `asserted`/`reported` let a gate hold that scope too.
 */
export function softwareClaims(ok, r, say = (m) => console.log("  ----  " + m)) {
    const name = r && r.adapter ? [r.adapter.vendor, r.adapter.architecture].filter(Boolean).join(" ") || "unnamed" : "unknown";
    const row = (label, cond, detail) => {
        if (r && r.software === false) { row.reported++; say(`NOT ASSERTED on a hardware adapter (${name}), by decision -- ${cond ? "holds here too" : "does not hold here"}: ${String(label).replace(/\*\*\* ?| ?\*\*\*/g, "")}${detail ? " -- " + String(detail).slice(0, 160) : ""}`); return false; }
        row.asserted++; ok(label, cond, detail); return true;
    };
    row.asserted = 0; row.reported = 0; row.hardware = !!(r && r.software === false);
    // ...and the scope held: every such row asserted on software, every one reported on hardware
    row.held = (n) => ok(`the ${n} SwiftShader-model row(s) were ${row.hardware ? "reported on a hardware adapter" : "asserted on a software adapter"} (${name}), as decided`,
        row.hardware ? row.asserted === 0 && row.reported === n : row.reported === 0 && row.asserted === n, `${row.asserted} asserted, ${row.reported} reported`);
    return row;
}

// *** v4739 -- PRESENT_ARGS: THE FLAGS UNDER WHICH THIS BOX *PRESENTS* A WebGPU CANVAS INSTEAD OF LOSING THE DEVICE. ***
// gfx/device.js's Level 11 note measured the device lost on any pass whose attachment is the canvas, and it was recorded
// as a property of the headless shell. It is not: it is a property of the flags. Measured on this box, headless shell and
// full Chromium alike, drawing fsr-three.html on WebGPU:
//     --enable-unsafe-webgpu alone                               device lost ("A valid external Instance reference")
//     + --enable-features=Vulkan --use-vulkan=swiftshader         still lost
//     + --use-angle=swiftshader as well                           PRESENTS, and the compositor sees the frame
// and each of the three added flags, removed alone from the working set, loses the device again; --use-webgpu-adapter=
// swiftshader and --ignore-gpu-blocklist were tried and are not needed. The compositor has to be on the same software
// stack as Dawn's SwiftShader Vulkan for the canvas's texture to reach it. LAUNCH_ARGS is left as it was -- every gate's
// numbers were taken under it -- and PRESENT_ARGS is what a gate or tool that wants a PRESENTED frame asks for. Measured
// on Linux only; elsewhere it is LAUNCH_ARGS.
// *** 2026-12-08 (v4942) -- THE COMPOSITOR'S FLAG CHANGED WITH THE BROWSER: --use-angle=swiftshader -> --use-angle=vulkan. *** The
// over-budget rotation returned pageShot-selfcheck and fsrThreeWorld-selfcheck red, and devicePresent-selfcheck (in the quick sweep)
// was red too: under the four flags above, this box's headless shell (Playwright's chromium build 1243) LOSES the device on a presented
// pass again ("Instance dropped in popErrorScope", then createBuffer "too large for the implementation"). The same three gates are red
// at v4941 and at main of 2026-11-19, when the record has them green, so the browser moved and not the tree. Measured with pageShot on
// that build: adding --enable-unsafe-swiftshader, --in-process-gpu, or --use-webgpu-adapter=swiftshader in place of the Vulkan pair --
// all still lost; --use-angle=vulkan in place of --use-angle=swiftshader PRESENTS (the control under LAUNCH_ARGS still loses it). Each
// of --enable-unsafe-webgpu, --enable-features=Vulkan and --use-angle=vulkan, removed alone, loses the device again; --use-vulkan=swiftshader
// is not needed on this box (no GPU: Vulkan is SwiftShader either way) and is kept so a Linux box with a card stays on the software stack
// the numbers were taken on. The compositor now reaches Dawn's SwiftShader Vulkan through ANGLE's Vulkan backend instead of ANGLE's own
// SwiftShader, which is the same requirement the v4739 note found -- one software stack -- met the way this browser build allows.
// *** 2026-12-10 -- AND BACK AGAIN, ON THE SAME BUILD 1243: --use-angle=vulkan LOSES THE DEVICE ON THIS SESSION'S BOX AND --use-angle=swiftshader
// PRESENTS. *** A constant written from one box's reading flips on the next, so PRESENT_ARGS no longer lives here: tools/ship/presentArgs.mjs
// probes both compositor flags once per boot and keeps the one that presents (its header has the three readings). Importing it from here
// would make every one of this file's 350 importers pay the probe, so the gates that want a presented frame import it themselves.

/** *** NOT about:blank. *** See the header -- this is the whole reason the harness has a server in it. */
export const SECURE_HOST = "127.0.0.1";

// ---------------------------------------------------------------------------------------------------------
// *** THE SWIZZLE WORKAROUND. *** v4319 found real WebGPU rendering through THREE.WebGPURenderer (not
// forceWebGL) refused on this box's headless Chromium: "Failed to execute 'createView' on 'GPUTexture':
// Failed to read the 'swizzle' property from 'GPUTextureViewDescriptor': The provided value is not of type
// 'GPUTextureComponentSwizzle'." tools/ship/threeProbe-selfcheck.mjs and tools/ship/three-probe.json (Keith's
// rig, real Chrome 152) settled WHOSE bug it is: the rig draws three@0.185.1 on real WebGPU cleanly, so this
// is this SANDBOX's headless-shell binary lagging the WebGPU spec's handling of the still-experimental
// `texture-component-swizzle` feature -- not a defect in three.js, not a defect in any shader this tree
// writes, and not something a real user's browser hits. Confirmed directly, not inferred: three.js's own
// GPUTextureViewDescriptor class (vendor/three-webgpu/three.webgpu.js, three separate instances --
// `_viewDescriptor`, `_viewDescriptor$1`, `_viewDescriptor$2`) sets `this.swizzle = 'rgba'` on EVERY texture
// view it builds, unconditionally, with its own docstring saying the field is "ignored otherwise" when the
// feature isn't present on the device -- this Chromium validates the field's TYPE before deciding whether to
// ignore it, and a bare string is not a valid GPUTextureComponentSwizzle dictionary, so it throws instead.
//
// *** THE FIX LIVES HERE, NOT IN vendor/. *** vendor/three-webgpu/three.webgpu.js is not broken (the rig
// proves it draws correctly on a real, current browser) -- patching a vendored file to work around one
// outdated test-runner binary would be fixing the wrong thing, and would need re-applying on every re-vendor.
// This is a narrow, provably safe monkey-patch of `GPUTexture.prototype.createView`, installed ONLY inside
// gate/harness pages (this file, never main.js or any ui/*.js production path): it strips the `swizzle` field
// ONLY when it is still the string default three.js always sets, passing every other descriptor field through
// completely unchanged. On a browser that does NOT have this bug (the rig's Chrome 152 included), the
// stripped field was going to be ignored anyway per three.js's own docstring, so the patch is behaviourally a
// no-op there -- it only ever changes behaviour on the browsers that would otherwise refuse the call outright.
// ---------------------------------------------------------------------------------------------------------

/**
 * Installed in-page, before any THREE.WebGPURenderer is constructed. Call this function's SOURCE (via
 * `String(installSwizzleWorkaround) + ";installSwizzleWorkaround();"` or equivalent) inside a page.evaluate --
 * it cannot be called from Node, it patches a page-global (GPUTexture) that only exists in a browser context.
 * Idempotent: reinstalling over an already-patched createView is harmless (it just wraps twice, and the inner
 * wrap's guard is already false the second time since the field it strips is gone by then).
 */
export function installSwizzleWorkaround() {
    const orig = GPUTexture.prototype.createView;
    GPUTexture.prototype.createView = function (descriptor) {
        if (descriptor && typeof descriptor === "object" && typeof descriptor.swizzle === "string") {
            const { swizzle, ...rest } = descriptor;
            return orig.call(this, rest);
        }
        return orig.call(this, descriptor);
    };
}

/**
 * Why a caller cannot run, or null when it can. Checked in the order a reader would want to act on.
 */
// *** THE SECOND LINE OF THIS FUNCTION COULD NOT FAIL, AND ~120 GATES PAID FOR IT. ***
//
// It read `if (!resolvePlaywright(requireFn))`. resolvePlaywright returns { chromium, from } -- AN OBJECT,
// which is truthy whether or not it found anything, so the negation was ALWAYS false and the guard never
// fired once in its life. A box with the browser installed but not the npm package therefore sailed past
// this check and died later at `pw.chromium.launch` with
//
//     TypeError: Cannot read properties of null (reading 'launch')
//
// -- a harness error rather than a skip, in every gate that touches a device. Measured on Keith's rig: 129
// NEW red, of which about 120 were this one line. A fresh clone is all it takes; the package lives in
// tools/render-qa/node_modules and nothing installs it for you.
//
// *** AND THE MESSAGE THE TREE WANTED WAS ALREADY WRITTEN. *** playwrightResolve.browserSkipReason exists
// precisely for this and says so in its own header: "Two independent facts -- 'chromium is on disk' and
// 'playwright resolves' -- are reported on their own evidence rather than collapsed into one guess about
// which is missing." This function was the guess. It now asks that function, so a missing package names
// itself and names every path that was tried.
export function webgpuSkipReason(requireFn = createRequire(import.meta.url)) {
    const { chromium, from } = resolvePlaywright(requireFn);
    return browserSkipReason(chromium, from, HEADLESS_SHELL) || null;
}

// v4814 -- THE PAGE'S HALF OF A COMPUTE RUN, ONCE. runWgslCompute hands it to a fresh page per call; openWgslSession installs
// it in one page and calls it for every run. It is serialised into the browser, so it may use only browser globals
// and its argument. Re-indented from runWgslCompute's inline body; the statements are that body's, plus the session
// cache (see `S`) -- one implementation of what a run does, so the two entry points cannot drift apart.
async function pageRun(a) {
    const FROMB64 = (t) => { const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }, TOB64 = (u) => { let t = ""; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(t); };   // arrays cross the page boundary as base64 (2026-11-27: JSON arrays cost ~1.2 s a megabyte)
            // v4814: a SESSION (a.session) keeps one adapter and device in the page and compiles each distinct shader
            // once; a one-shot call keeps none, exactly as before. Nothing else in this body knows which it is.
            const S = a.session ? (globalThis.__swekWgsl ||= { dev: null, adapter: null, lost: false, mods: new Map(), pipes: new Map() }) : null;
            if (!navigator.gpu) return { ok: false, reason: "navigator.gpu absent even on a secure origin", secure: isSecureContext };
            let adapter, dev;
            if (S && S.dev && !S.lost) { adapter = S.adapter; dev = S.dev; }
            else {
                adapter = await navigator.gpu.requestAdapter();
                if (!adapter) return { ok: false, reason: "requestAdapter() returned null -- present is not capable" };
                dev = await adapter.requestDevice();
                if (S) { S.adapter = adapter; S.dev = dev; S.lost = false; S.mods.clear(); S.pipes.clear(); dev.lost.then(() => { S.lost = true; }); }
            }
            // v4814 rig run: the session HUNG on its third call -- the first to reuse a cached module, and the first to ask a
            // cached module for its compilation info a second time. So the info is asked ONCE and kept with the module.
            // CONFIRMED on the rig by tools/ship/rtPipelineDiag.mjs --session-probe (HeadlessChrome 153, win32, SwiftShader
            // WebGPU): of four variants only "compile info RE-ASKED of the cached module" hung -- call 3, killed by the 20 s
            // watchdog -- while a reused module, a reused pipeline and a fresh module on the same device all returned values
            // equal to call 2. A second getCompilationInfo() on one GPUShaderModule never resolves there. Do not re-ask it.
            const probe = a.probe || {};
            let ent = S && !probe.noModCache ? S.mods.get(a.code) : null;
            if (!ent) { ent = { mod: dev.createShaderModule({ code: a.code }), info: null }; if (S && !probe.noModCache) S.mods.set(a.code, ent); }
            if (!ent.info || probe.reaskInfo) {
                const ci = await ent.mod.getCompilationInfo();
                ent.info = { messages: ci.messages.map((m) => ({ type: m.type, message: m.message, lineNum: m.lineNum, linePos: m.linePos })) };
            }
            const mod = ent.mod, info = ent.info;
            const errors = info.messages.filter((m) => m.type === "error")
                                        .map((m) => `${m.lineNum}:${m.linePos} ${m.message}`);
            if (errors.length) return { ok: false, reason: "WGSL did not compile", errors };
            // *** A SHADER THAT ONLY NEEDS TO COMPILE STOPS HERE. *** The shipping fragment shader has a
            // @vertex and a @fragment entry and writes to a render target, so there is no buffer to read back;
            // proving it COMPILES on a real device is a different and still necessary fact from proving the
            // probe's arithmetic. wgslSpec.mjs parses WGSL; only a driver accepts or rejects it.
            if (a.compileOnly) {
                const ai0 = adapter.info || {};
                return { ok: true, values: [], errors: [], compiledOnly: true,
                         warnings: info.messages.filter((m) => m.type === "warning").map((m) => m.message),
                         adapter: { vendor: ai0.vendor || null, architecture: ai0.architecture || null,
                                    description: ai0.description || null } };
            }

            const outBuf = dev.createBuffer({ size: a.outCount * 4,
                usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST });
            // v4465 -- outInit: starting contents for a kernel that works in place on binding 0 (headlessGpu takes the same).
            // v4572 -- the same sentinel fill the native harness uses, so "nothing ran" is a reading here too
            // and a liveness failure on one side does not read as a DIVERGENCE between the two.
            if (a.outInit || a.outInitB64) dev.queue.writeBuffer(outBuf, 0, (a.outInitB64 ? new Uint32Array(FROMB64(a.outInitB64).buffer) : new Uint32Array(a.outInit)).subarray(0, a.outCount));
            else dev.queue.writeBuffer(outBuf, 0, new Float32Array(a.outCount).fill(a.sentinel));
            const readBuf = dev.createBuffer({ size: a.outCount * 4,
                usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
            const entries = [{ binding: a.outBinding, resource: { buffer: outBuf } }];
            let uniBuf = null;
            if (a.uniforms) {
                uniBuf = dev.createBuffer({ size: Math.max(16, a.uniforms.length * 4),
                    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
                dev.queue.writeBuffer(uniBuf, 0, new Float32Array(a.uniforms));
                entries.push({ binding: a.uniformBinding, resource: { buffer: uniBuf } });
            }
            // v4457 -- read-only storage inputs, the same option headlessGpu.runWgslComputeNative takes, so the
            // two harnesses keep one signature (crossBackend-selfcheck's corpus depends on that).
            for (const inp of a.inputs || []) {
                const words = inp.wordsB64 ? new Uint32Array(FROMB64(inp.wordsB64).buffer) : new Uint32Array(inp.words);
                const b = dev.createBuffer({ size: words.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
                dev.queue.writeBuffer(b, 0, words);
                entries.push({ binding: inp.binding, resource: { buffer: b } });
            }
            // v4572 -- the validation error scope the native harness took this round, for the same reason:
            // a REJECTED bind group left the read-back untouched and this function returned ok:true beside it.
            dev.pushErrorScope("validation");
            const pipeKey = a.entryPoint + "\u0000" + a.code;
            let pipe = S && !probe.noPipeCache ? S.pipes.get(pipeKey) : null;
            if (!pipe) { pipe = dev.createComputePipeline({ layout: "auto", compute: { module: mod, entryPoint: a.entryPoint } }); if (S && !probe.noPipeCache) S.pipes.set(pipeKey, pipe); }
            const bind = dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries });
            const enc = dev.createCommandEncoder();
            const cp = enc.beginComputePass();
            // v4470 -- `workgroups` may be [x, y, z] for a 2-D kernel (the brain's MLP layer dispatches (nOut/8, batch/8)).
            cp.setPipeline(pipe); cp.setBindGroup(0, bind); cp.dispatchWorkgroups(...(Array.isArray(a.workgroups) ? a.workgroups : [a.workgroups])); cp.end();
            enc.copyBufferToBuffer(outBuf, 0, readBuf, 0, a.outCount * 4);
            dev.queue.submit([enc.finish()]);
            const validation = await dev.popErrorScope();
            if (validation) return { ok: false, values: [],
                reason: "the device REJECTED this run -- an empty read-back is not a measurement",
                errors: [String(validation.message || validation).slice(0, 300)] };
            await readBuf.mapAsync(GPUMapMode.READ);
            const vals = new Float32Array(readBuf.getMappedRange().slice(0));
            readBuf.unmap();
            // a session runs hundreds of calls on one device, so each call's buffers go when it is done with them
            if (S) for (const b of [outBuf, readBuf, uniBuf, ...entries.slice(uniBuf ? 2 : 1).map((e) => e.resource.buffer)]) try { b && b.destroy(); } catch {}
            const ai = adapter.info || {};
            return { ok: true, valuesB64: TOB64(new Uint8Array(vals.buffer)), errors: [],
                     wroteNothing: !a.outInit && !a.outInitB64 && a.outCount > 0 && vals.every((v) => v === a.sentinel),
                     adapter: { vendor: ai.vendor || null, architecture: ai.architecture || null,
                                description: ai.description || null } };
        }

/**
 * *** v4814 -- ONE BROWSER FOR MANY RUNS. *** runWgslCompute launches a headless browser per call, which is right for a
 * gate that makes a handful and ruinous for one that makes hundreds: tools/ship/rtPipelineDiag.mjs measured
 * physics/render/rtPipeline-selfcheck.mjs at 220 calls -- launch + close 96 s of 291 on Keith's rig (357 ms a launch on
 * win32), 32 s of 113 here -- and every one of its 8-seed rows recompiling the same path tracer. A session launches
 * once, keeps one adapter and device, compiles each distinct shader and pipeline once, and frees each run's buffers.
 * `run(opts)` takes runWgslCompute's options and returns its shape; `close()` must be called (a gate that exits without
 * it leaves a browser behind until the process ends). A device lost mid-session is re-acquired on the next run.
 * MEASURED v4814: rtPipeline-selfcheck 114 s -> 56 s here and 291 s -> 61 s on Keith's rig (222 calls, launch 79 s -> 0.4 s,
 * no watchdog fallback), its printed output byte-identical. SABOTAGED v4814: the
 * pipeline cache keyed by entry point alone (not the code) -> rtPipeline-selfcheck red on 5 rows, its bit-exact rows first.
 */
export async function openWgslSession({ launchArgs = null, timeoutMs = 60000, runTimeoutMs = 60000, fallback = true } = {}) {
    const requireFn = createRequire(import.meta.url);
    const skip = webgpuSkipReason(requireFn);
    if (skip) return { run: async () => ({ ok: false, skipped: true, reason: skip, values: [], errors: [] }), close: async () => {} };
    const pw = resolvePlaywright(requireFn);
    const srv = http.createServer((_q, s) => { s.writeHead(200, { "Content-Type": "text/html" }); s.end("<!doctype html><title>wgsl-session</title>"); });
    await new Promise((r) => srv.listen(0, SECURE_HOST, r));
    const trace = process.env.SWEK_WGSL_TRACE ? Date.now() : 0;
    const browser = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: [...(launchArgs || LAUNCH_ARGS)], env: LAUNCH_ENV });
    const page = await browser.newPage();
    page.setDefaultTimeout(timeoutMs);
    await page.goto(`http://${SECURE_HOST}:${srv.address().port}/`);
    await page.evaluate(`globalThis.__swekRun = ${pageRun.toString()};`);
    if (trace) process.stderr.write(`[wgsl-trace] launch ${Date.now() - trace} ms, run 0 ms, close 0 ms, 0 chars, 0 out (session opened)\n`);
    let closed = false, dead = false, runs = 0;
    // *** v4814 RIG RUN -- A SESSION MUST NOT BE ABLE TO HANG A GATE. *** Playwright's evaluate has no timeout of its own,
    // and on Keith's rig the third run never returned: rtPipelineDiag waited 598 s on it. So every run races a watchdog.
    // On a timeout the browser is dropped, the session is DEAD, and -- with `fallback` (the default) -- that run and every
    // later one go through runWgslCompute, one browser each: the proven path, slower and correct. It says so on stderr
    // every time, so a fallen-back gate is never mistaken for a fast one. `fallback: false` returns the timeout instead,
    // which is what rtPipelineDiag's --session-probe needs to name the step that hangs.
    const giveUp = async () => { dead = true; try { await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); } catch {} srv.close(); };
    return {
        async run(opts) {
            const { code, entryPoint = "main", outCount, uniforms = null, workgroups = 1, compileOnly = false,
                    inputs = null, outInit = null, outBinding = 0, uniformBinding = 1, probe = null } = opts;
            if (closed) return { ok: false, skipped: false, reason: "harness error: session already closed", values: [], errors: [] };
            if (dead) return fallback ? runWgslCompute(opts) : { ok: false, skipped: false, timedOut: true, reason: "harness error: session dead after a timeout", values: [], errors: [] };
            const t = Date.now(), n = ++runs;
            let timer = null;
            try {
                const ev = page.evaluate((a) => globalThis.__swekRun(a), {
                    code, entryPoint, outCount, uniforms: uniforms ? Array.from(uniforms) : null, workgroups, compileOnly,
                    outBinding, uniformBinding, sentinel: LIVENESS_SENTINEL, session: true, probe,
                    inputs: inputs ? inputs.map((i) => ({ binding: i.binding, wordsB64: b64Of(storageWords(i.data)) })) : null,
                    outInitB64: outInit ? b64Of(storageWords(outInit)) : null });
                const out = await Promise.race([ev, new Promise((_, rej) => { timer = setTimeout(() => rej(Object.assign(new Error("timeout"), { timeout: true })), runTimeoutMs); })]);
                return { skipped: false, errors: [], values: [], ...out, ...(out.valuesB64 !== undefined ? { values: f32sOfB64(out.valuesB64), valuesB64: undefined } : {}) };
            } catch (e) {
                if (e && e.timeout) {
                    process.stderr.write(`[wgsl-session] run ${n} did not return in ${runTimeoutMs} ms -- session dropped` +
                                         (fallback ? "; this run and every later one fall back to one browser per call (slower, same results)" : "") + "\n");
                    await giveUp();
                    return fallback ? runWgslCompute(opts) : { ok: false, skipped: false, timedOut: true, reason: `harness error: session run timed out after ${runTimeoutMs} ms`, values: [], errors: [] };
                }
                return { ok: false, skipped: false, reason: "harness error: " + String(e).slice(0, 200), values: [], errors: [] };
            } finally {
                clearTimeout(timer);
                if (trace) process.stderr.write(`[wgsl-trace] launch 0 ms, run ${Date.now() - t} ms, close 0 ms, ${String(code).length} chars, ${outCount} out\n`);
            }
        },
        get dead() { return dead; },
        async close() {
            if (closed) return; closed = true;
            if (dead) return;
            const t = trace ? Date.now() : 0;
            try { await browser.close(); } catch {}
            srv.close();
            if (trace) process.stderr.write(`[wgsl-trace] launch 0 ms, run 0 ms, close ${Date.now() - t} ms, 0 chars, 0 out (session closed)\n`);
        },
    };
}

/**
 * Compile and run one WGSL compute shader; return `outCount` f32 values from binding 0.
 *
 * `uniforms` is an optional Float32Array bound at binding 1 when present, so a caller can vary knobs without
 * rebuilding the shader text -- a shader recompiled per case would test the compiler, not the arithmetic.
 *
 * Returns { ok, values, errors, adapter } and never throws for a shader-side problem: a compilation error is a
 * RESULT a gate should report, not an exception that hides which line failed.
 */
export async function runWgslCompute({ code, entryPoint = "main", outCount, uniforms = null,
                                       workgroups = 1, compileOnly = false, timeoutMs = 60000,
                                       inputs = null, outInit = null,
                                       outBinding = 0, uniformBinding = 1, launchArgs = null }) {
    const requireFn = createRequire(import.meta.url);
    const skip = webgpuSkipReason(requireFn);
    if (skip) return { ok: false, skipped: true, reason: skip, values: [], errors: [] };
    const pw = resolvePlaywright(requireFn);

    const srv = http.createServer((_q, s) => {
        s.writeHead(200, { "Content-Type": "text/html" });
        s.end("<!doctype html><title>wgsl-harness</title>");
    });
    await new Promise((r) => srv.listen(0, SECURE_HOST, r));
    const url = `http://${SECURE_HOST}:${srv.address().port}/`;

    // v4814: SWEK_WGSL_TRACE=1 prints, to stderr, where each call's time went -- the browser launch, the run (adapter,
    // compile, dispatch, readback) and the close. Off by default; tools/ship/rtPipelineDiag.mjs turns it on to split a
    // gate's wall time between this harness and its own CPU work. It changes nothing a caller receives.
    const trace = process.env.SWEK_WGSL_TRACE ? { t0: Date.now(), launched: 0, ran: 0 } : null;
    let browser = null;
    try {
        browser = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: [...(launchArgs || LAUNCH_ARGS)]   /* rig run 10: a caller's own, e.g. PARITY_ARGS */, env: LAUNCH_ENV });
        const page = await browser.newPage();
        await page.goto(url);
        if (trace) trace.launched = Date.now();
        const out = await page.evaluate(pageRun, { code, entryPoint, outCount, uniforms: uniforms ? Array.from(uniforms) : null, workgroups, compileOnly,
             outBinding, uniformBinding, sentinel: LIVENESS_SENTINEL, session: false,
             inputs: inputs ? inputs.map((i) => ({ binding: i.binding, wordsB64: b64Of(storageWords(i.data)) })) : null,
             outInitB64: outInit ? b64Of(storageWords(outInit)) : null });
        if (trace) trace.ran = Date.now();
        return { skipped: false, errors: [], values: [], ...out, ...(out.valuesB64 !== undefined ? { values: f32sOfB64(out.valuesB64), valuesB64: undefined } : {}) };
    } catch (e) {
        return { ok: false, skipped: false, reason: "harness error: " + String(e).slice(0, 200), values: [], errors: [] };
    } finally {
        try { await browser?.close(); } catch {}
        srv.close();
        if (trace) {
            const end = Date.now(), L = trace.launched || end, R = trace.ran || end;
            process.stderr.write(`[wgsl-trace] launch ${L - trace.t0} ms, run ${R - L} ms, close ${end - R} ms, ` +
                                 `${String(code).length} chars, ${outCount} out${trace.ran ? "" : ", DID NOT FINISH"}\n`);
        }
    }
}

/**
 * Render a WGSL vs/fs pair over a source texture and read the frame back as RGBA bytes.
 *
 * *** THIS IS THE HALF runWgslCompute CANNOT DO, AND v4271 EXISTS BECAUSE OF THE DIFFERENCE. *** A compute
 * probe proves a shader computes the right coordinates. It cannot ask which way is up, because a coordinate
 * is a pair of numbers until something samples a real texture with it. The first render comparison in this
 * tree disagreed with its CPU model by 126 of 255 and agreed exactly at (1 - v): an orientation error, wholly
 * invisible to an arithmetic test that had already passed at 3.2e-8.
 *
 * The source texture is generated by `sourceTexel(x, y, n)` returning [r,g,b,a]. Making each texel encode its
 * own position turns a rendered pixel into a direct readout of WHICH texel the shader sampled, so the frame
 * can be compared to a CPU model pixel by pixel rather than judged by eye.
 *
 * Sampling is NEAREST with repeat addressing on purpose: linear filtering would blend two texels and turn an
 * exact comparison into an approximate one, hiding exactly the half-texel errors worth catching.
 */
export async function renderWgslToPixels({ code, width = 64, height = 64, srcSize = 64,
                                           uniforms = null, sourceTexel = null }) {
    const requireFn = createRequire(import.meta.url);
    const skip = webgpuSkipReason(requireFn);
    if (skip) return { ok: false, skipped: true, reason: skip, pixels: null };
    const pw = resolvePlaywright(requireFn);

    // Built HERE rather than in the page, so the same array the comparison uses is the one uploaded.
    const n = srcSize;
    const src = new Uint8Array(n * n * 4);
    const gen = sourceTexel || ((x, y, N) => [Math.round(x * 255 / (N - 1)), Math.round(y * 255 / (N - 1)), 0, 255]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const px = gen(x, y, n), i = (y * n + x) * 4;
        src[i] = px[0]; src[i + 1] = px[1]; src[i + 2] = px[2]; src[i + 3] = px[3];
    }

    const srv = http.createServer((_q, s) => {
        s.writeHead(200, { "Content-Type": "text/html" });
        s.end("<!doctype html><title>wgsl-render</title>");
    });
    await new Promise((r) => srv.listen(0, SECURE_HOST, r));
    let browser = null;
    try {
        browser = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: [...LAUNCH_ARGS], env: LAUNCH_ENV });
        const page = await browser.newPage();
        await page.goto(`http://${SECURE_HOST}:${srv.address().port}/`);
        const out = await page.evaluate(async (a) => {
            const FROMB64 = (t) => { const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }, TOB64 = (u) => { let t = ""; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(t); };   // arrays cross the page boundary as base64 (2026-11-27: JSON arrays cost ~1.2 s a megabyte)
            if (!navigator.gpu) return { ok: false, reason: "navigator.gpu absent on a secure origin" };
            const adapter = await navigator.gpu.requestAdapter();
            if (!adapter) return { ok: false, reason: "requestAdapter() returned null" };
            const d = await adapter.requestDevice();
            const mod = d.createShaderModule({ code: a.code });
            const ci = await mod.getCompilationInfo();
            const errors = ci.messages.filter((m) => m.type === "error")
                                      .map((m) => `${m.lineNum}:${m.linePos} ${m.message}`);
            if (errors.length) return { ok: false, reason: "WGSL did not compile", errors };

            const n2 = a.srcSize;
            const tex = d.createTexture({ size: [n2, n2], format: "rgba8unorm",
                usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST });
            d.queue.writeTexture({ texture: tex }, FROMB64(a.srcB64), { bytesPerRow: n2 * 4 },
                                 { width: n2, height: n2 });
            const samp = d.createSampler({ magFilter: "nearest", minFilter: "nearest",
                                           addressModeU: "repeat", addressModeV: "repeat" });
            const uni = d.createBuffer({ size: Math.max(32, (a.uniforms || [0]).length * 4),
                usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
            if (a.uniforms) d.queue.writeBuffer(uni, 0, new Float32Array(a.uniforms));
            const target = d.createTexture({ size: [a.width, a.height], format: "rgba8unorm",
                usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC });
            const pipe = d.createRenderPipeline({ layout: "auto",
                vertex: { module: mod, entryPoint: "vs" },
                fragment: { module: mod, entryPoint: "fs", targets: [{ format: "rgba8unorm" }] },
                primitive: { topology: "triangle-list" } });
            const bind = d.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [
                { binding: 0, resource: { buffer: uni } },
                { binding: 1, resource: samp },
                { binding: 2, resource: tex.createView() }] });
            // copyTextureToBuffer requires bytesPerRow to be a multiple of 256, so the readback is padded and
            // the caller is told the stride rather than left to assume width * 4.
            const bpr = Math.ceil(a.width * 4 / 256) * 256;
            const rb = d.createBuffer({ size: bpr * a.height,
                usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
            const enc = d.createCommandEncoder();
            const rp = enc.beginRenderPass({ colorAttachments: [{ view: target.createView(),
                clearValue: { r: 0, g: 0, b: 0, a: 1 }, loadOp: "clear", storeOp: "store" }] });
            rp.setPipeline(pipe); rp.setBindGroup(0, bind); rp.draw(3); rp.end();
            enc.copyTextureToBuffer({ texture: target }, { buffer: rb, bytesPerRow: bpr },
                                    { width: a.width, height: a.height });
            d.queue.submit([enc.finish()]);
            await rb.mapAsync(GPUMapMode.READ);
            const px = TOB64(new Uint8Array(rb.getMappedRange()));
            rb.unmap();
            const ai = adapter.info || {};
            return { ok: true, pixelsB64: px, bytesPerRow: bpr,
                     adapter: { vendor: ai.vendor || null, architecture: ai.architecture || null } };
        }, { code, width, height, srcSize: n, srcB64: b64Of(src),
             uniforms: uniforms ? Array.from(uniforms) : null });
        if (out.pixelsB64 !== undefined) { out.pixels = Array.from(bytesOfB64(out.pixelsB64)); delete out.pixelsB64; }
        return { skipped: false, errors: [], ...out, source: src };
    } catch (e) {
        return { ok: false, skipped: false, reason: "harness error: " + String(e).slice(0, 200), pixels: null };
    } finally {
        try { await browser?.close(); } catch {}
        srv.close();
    }
}

/**
 * The same render, on WebGL2, so the two backends can be compared to each other and not merely to a model.
 *
 * *** THIS IS WHAT MAKES "WRITE IT ONCE, RUN ON EITHER" A MEASUREMENT RATHER THAN A PROMISE. *** gfx/device.js
 * has claimed portability since it was written and nothing had ever rendered the same effect both ways and
 * diffed the frames. Agreeing with a CPU model twice is weaker than that: two backends can each match a model
 * on the cases sampled and still differ from each other elsewhere.
 *
 * Rows come back BOTTOM-first from readPixels, where WebGPU's copyTextureToBuffer gives them top-first, so
 * this flips them before returning. The caller then compares two arrays in the same orientation -- which is
 * the whole reason the flip lives here, once, instead of at every call site.
 */
export async function renderGlslToPixels({ vertex, fragment, width = 64, height = 64, srcSize = 64,
                                           uniforms = null, uniformNames = [], sourceTexel = null,
                                           uniformVecs = null, textures = null, uniformArrays = null,
                                           uniformInts = null, timeoutMs = 60000 }) {
    // v4288 -- `uniformInts` and the getError drain below exist because of a THIRD way a uniform can fail,
    // and it is the one the earlier two guards cannot see. COMPOSITE_FS declares `uniform int uHeatCount`;
    // this harness set every named scalar with uniform1f; getUniformLocation SUCCEEDS for an int uniform, so
    // the name was never "unresolved" -- and uniform1f on an int raises INVALID_OPERATION and writes
    // NOTHING. uHeatCount stayed 0, the heat block never ran, and the measured footprint was 0 with a clean
    // bill of health. *** A UNIFORM THAT RESOLVES AND STILL DOES NOT TAKE THE VALUE. ***
    // v4288 -- `uniformArrays` is {name: {stride, data}}, set with uniform1fv/2fv/3fv/4fv. It exists because
    // render/bloomPass.js's COMPOSITE_FS declares uHeatSourcesUV as vec2[8] and uHeatRadii/uHeatStrength as
    // float[8], and v4286 could not bind any of them: it set scalars and vectors, so the heat path came back
    // with three unresolved names and its footprint was the last entry read off source rather than measured.
    // v4286 -- `textures` is {samplerName: (x,y,n) => [r,g,b,a]}, each bound to its OWN texture unit. ADDITIVE:
    // it defaults to null and every existing caller keeps the single tDiffuse binding on unit 0. It exists
    // because render/bloomPass.js's COMPOSITE_FS takes FIVE samplers -- scene, bloom, depth, ssao, god rays --
    // and with one texture bound they all read the same image, which makes every measurement about a fiction.
    // Unresolved sampler names are RETURNED for the same reason the vector uniforms are: a sampler that never
    // got its unit reads unit 0, which is a plausible-looking wrong answer rather than an error.
    // v4284 -- `uniformVecs` is {name: [..2|3|4 numbers]}, set with uniform2f/3f/4f by array length. ADDITIVE:
    // it defaults to null and every existing caller is untouched. It exists because render/bloomPass.js's
    // BLUR_FS takes uTexel and uDir as vec2 and uEyeRect as vec4, and a uniform that is never assigned reads
    // as ZERO -- which for uEyeRect means clamping every tap to texel 0 and returning a flat image that looks
    // like a shader bug rather than a harness gap. A missing uniform must be impossible to mistake for a
    // wrong shader, so unresolved names are RETURNED rather than skipped.
    const requireFn = createRequire(import.meta.url);
    if (!fs.existsSync(HEADLESS_SHELL)) return { ok: false, skipped: true, reason: "no headless shell", pixels: null };
    const pw = resolvePlaywright(requireFn);
    if (!pw.chromium) return { ok: false, skipped: true, reason: browserSkipReason(pw.chromium, pw.from, HEADLESS_SHELL), pixels: null };

    const n = srcSize;
    const src = new Uint8Array(n * n * 4);
    const gen = sourceTexel || ((x, y, N) => [Math.round(x * 255 / (N - 1)), Math.round(y * 255 / (N - 1)), 0, 255]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const px = gen(x, y, n), i = (y * n + x) * 4;
        src[i] = px[0]; src[i + 1] = px[1]; src[i + 2] = px[2]; src[i + 3] = px[3];
    }

    // Built here, like the primary source, so the arrays the caller compares are the ones uploaded.
    const texData = {};
    for (const [nm, gen2] of Object.entries(textures || {})) {
        const buf = new Uint8Array(n * n * 4);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const px2 = gen2(x, y, n), i = (y * n + x) * 4;
            buf[i] = px2[0]; buf[i + 1] = px2[1]; buf[i + 2] = px2[2]; buf[i + 3] = px2[3];
        }
        texData[nm] = b64Of(buf);
    }

    // v4612 -- task #35's own gate found this the hard way: a WHILE-LOOP shader (tools/ship/precisionProbe-
    // selfcheck.mjs's sabotage tests) mutated into an accidental fixed point (`(value<<2)|1` on a 32-bit int
    // cycles rather than overflowing) hung the real headless_shell GPU process at ~99% CPU for minutes, past
    // this tool's own timeout, with no way to recover short of `pkill -9`. page.evaluate() has NO timeout of
    // its own -- page.setDefaultTimeout() (used elsewhere in this file) does not apply to it, exactly as
    // runInEngineOrigin's own v4528 comment already found for a different hang. Same fix here: race the
    // evaluate against a timer, so a shader that never returns is a NAMED, bounded failure rather than a
    // process that must be killed from outside.
    let browser = null;
    try {
        browser = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: [...webglLaunchArgs().args], env: LAUNCH_ENV });
        const page = await browser.newPage();
        let timer = null;
        const out = await Promise.race([page.evaluate(async (a) => {
            const FROMB64 = (t) => { const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }, TOB64 = (u) => { let t = ""; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(t); };   // arrays cross the page boundary as base64 (2026-11-27: JSON arrays cost ~1.2 s a megabyte)
            const c = document.createElement("canvas"); c.width = a.width; c.height = a.height;
            const gl = c.getContext("webgl2", { preserveDrawingBuffer: true });
            if (!gl) return { ok: false, reason: "no webgl2 context" };
            const mk = (type, srcTxt) => {
                const sh = gl.createShader(type); gl.shaderSource(sh, srcTxt); gl.compileShader(sh);
                if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
                return sh;
            };
            let prog;
            try {
                prog = gl.createProgram();
                gl.attachShader(prog, mk(gl.VERTEX_SHADER, a.vertex));
                gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, a.fragment));
                gl.linkProgram(prog);
                if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return { ok: false, reason: "link: " + gl.getProgramInfoLog(prog) };
            } catch (e) { return { ok: false, reason: "compile: " + String(e.message).slice(0, 300) }; }
            gl.useProgram(prog);

            const tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            // *** flipY OFF. *** three.js turns it ON by default and that is exactly the convention difference
            // this comparison exists to pin down; leaving it on here would silently re-flip the source.
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, a.srcSize, a.srcSize, 0, gl.RGBA, gl.UNSIGNED_BYTE,
                          FROMB64(a.srcB64));
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
            gl.uniform1i(gl.getUniformLocation(prog, "tDiffuse"), 0);
            const unresolved = [];
            for (const [nm, spec] of Object.entries(a.uniformArrays || {})) {
                const loc = gl.getUniformLocation(prog, nm);
                if (!loc) { unresolved.push(nm); continue; }
                const d = new Float32Array(spec.data);
                if (spec.stride === 1) gl.uniform1fv(loc, d);
                else if (spec.stride === 2) gl.uniform2fv(loc, d);
                else if (spec.stride === 3) gl.uniform3fv(loc, d);
                else if (spec.stride === 4) gl.uniform4fv(loc, d);
                else unresolved.push(nm + " (stride " + spec.stride + ")");
            }
            // Extra samplers on units 1..N. Unit 0 keeps whatever the single-texture path bound.
            let unit = 1;
            for (const [nm, data] of Object.entries(a.textures || {})) {
                const loc = gl.getUniformLocation(prog, nm);
                if (!loc) { unresolved.push(nm); unit++; continue; }
                const t = gl.createTexture();
                gl.activeTexture(gl.TEXTURE0 + unit);
                gl.bindTexture(gl.TEXTURE_2D, t);
                gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, a.srcSize, a.srcSize, 0, gl.RGBA,
                              gl.UNSIGNED_BYTE, FROMB64(data));
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                gl.uniform1i(loc, unit);
                unit++;
            }
            gl.activeTexture(gl.TEXTURE0);
            for (const [nm, v] of Object.entries(a.uniformVecs || {})) {
                const loc = gl.getUniformLocation(prog, nm);
                if (!loc) { unresolved.push(nm); continue; }
                if (v.length === 2) gl.uniform2f(loc, v[0], v[1]);
                else if (v.length === 3) gl.uniform3f(loc, v[0], v[1], v[2]);
                else if (v.length === 4) gl.uniform4f(loc, v[0], v[1], v[2], v[3]);
                else unresolved.push(nm + " (length " + v.length + ")");
            }
            for (let i = 0; i < a.uniformNames.length; i++) {
                const loc = gl.getUniformLocation(prog, a.uniformNames[i]);
                if (!loc) unresolved.push(a.uniformNames[i]);
                if (loc) gl.uniform1f(loc, a.uniforms[i]);
            }
            for (const [nm, v] of Object.entries(a.uniformInts || {})) {
                const loc = gl.getUniformLocation(prog, nm);
                if (!loc) { unresolved.push(nm); continue; }
                gl.uniform1i(loc, v | 0);
            }
            // *** DRAINED AFTER EVERY WRITE, NOT BEFORE THE DRAW. *** A type mismatch is reported here and
            // nowhere else: the program still links, still draws, and still produces a picture computed from
            // whatever the uniform happened to hold.
            const uniformErrors = [];
            for (let g = gl.getError(); g !== gl.NO_ERROR; g = gl.getError()) uniformErrors.push(g);
            const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
            gl.viewport(0, 0, a.width, a.height);
            gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            const px = new Uint8Array(a.width * a.height * 4);
            gl.readPixels(0, 0, a.width, a.height, gl.RGBA, gl.UNSIGNED_BYTE, px);
            // v4284 -- *** A FRAME THAT DREW NOTHING CAME BACK ok:true AND ALL ZEROES, AND COST AN HOUR. ***
            // This harness binds an EMPTY vao and draws three vertices attributelessly, so a vertex shader
            // that reads `in vec2 aPos` -- which render/bloomPass.js's PASSTHROUGH_VS does, because it brings
            // its own buffer -- gets (0,0) for all three, collapses to a degenerate triangle, and rasterises
            // no pixels. The result is a black frame that is indistinguishable from a shader legitimately
            // outputting black, and every comparison against it fails for a reason nowhere near the shader.
            // The count is returned so a caller can assert a picture happened; it is NOT an error here,
            // because a uniformly black frame is a legitimate answer for some shaders.
            const seen = new Set();
            for (let i = 0; i < px.length; i += 4) seen.add((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]);
            return { ok: true, pixelsB64: TOB64(px), renderer: gl.getParameter(gl.RENDERER), unresolved,
                     distinctColours: seen.size, uniformErrors };
        }, { vertex, fragment, width, height, srcSize: n, srcB64: b64Of(src),
             uniforms: uniforms ? Array.from(uniforms) : [], uniformNames,
             uniformVecs: uniformVecs || {}, textures: texData, uniformArrays: uniformArrays || {},
             uniformInts: uniformInts || {} }),
            new Promise((r) => { timer = setTimeout(() => r({ ok: false, timedOut: true,
                reason: `harness: the shader did not return within ${timeoutMs} ms (a while-loop that never terminates?)` }), timeoutMs); }),
        ]);
        clearTimeout(timer);
        if (!out.ok) return { skipped: false, ...out };
        out.pixels = bytesOfB64(out.pixelsB64); delete out.pixelsB64;
        // readPixels is bottom-first; flip to top-first so both harnesses hand back the same orientation.
        const flipped = new Uint8Array(width * height * 4);
        for (let y = 0; y < height; y++) {
            const srcRow = (height - 1 - y) * width * 4;
            flipped.set(out.pixels.slice(srcRow, srcRow + width * 4), y * width * 4);
        }
        return { skipped: false, ok: true, pixels: Array.from(flipped), bytesPerRow: width * 4,
                 renderer: out.renderer, source: src, unresolved: out.unresolved || [],
                 distinctColours: out.distinctColours, uniformErrors: out.uniformErrors || [] };
    } catch (e) {
        return { ok: false, skipped: false, reason: "harness error: " + String(e).slice(0, 200), pixels: null };
    } finally { try { await browser?.close(); } catch {} }
}

/**
 * The THIRD renderer: the shipping three.js pass, through a real WebGLRenderer.
 *
 * *** THE FILE IS CALLED webgpuHarness AND THIS FUNCTION USES NO WebGPU, WHICH IS WORTH SAYING RATHER THAN
 * HIDING. *** It started as a way to run WGSL and became the place where a frame is produced by any of the
 * three paths this tree has for one effect: WGSL on WebGPU, GLSL on WebGL2, and a THREE.ShaderMaterial on
 * WebGL2. Renaming it would churn three importers for a tidier label; saying so costs nothing.
 *
 * The page imports three and the pass module over HTTP from the engine root, so what is rendered is the
 * SHIPPING file -- render/badTvPass.js as main.js uses it -- and not a copy adapted for testing.
 *
 * `readRenderTargetPixels` returns rows bottom-first, like readPixels, so this flips them to top-first for the
 * same reason renderGlslToPixels does: every path in this file hands back the same orientation, and a caller
 * comparing two of them is comparing pictures rather than conventions.
 */
export async function renderThreePassToPixels({ engineRoot, passModule, passFactory, width = 64, srcSize = 64,
                                                time = 0, uniforms = {}, flipY = false, sourceTexel = null }) {
    const requireFn = createRequire(import.meta.url);
    if (!fs.existsSync(HEADLESS_SHELL)) return { ok: false, skipped: true, reason: "no headless shell", pixels: null };
    const pw = resolvePlaywright(requireFn);
    if (!pw.chromium) return { ok: false, skipped: true, reason: browserSkipReason(pw.chromium, pw.from, HEADLESS_SHELL), pixels: null };
    const three = path.join(engineRoot, "vendor/three/three.module.js");
    if (!fs.existsSync(three)) return { ok: false, skipped: true, reason: "no vendored three at " + three, pixels: null };

    const n = srcSize;
    const src = new Uint8Array(n * n * 4);
    const gen = sourceTexel || ((x, y, N) => [Math.round(x * 255 / (N - 1)), Math.round(y * 255 / (N - 1)), 0, 255]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const px = gen(x, y, n), i = (y * n + x) * 4;
        src[i] = px[0]; src[i + 1] = px[1]; src[i + 2] = px[2]; src[i + 3] = px[3];
    }

    const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html" };
    const srv = http.createServer((q, s) => {
        let u = decodeURIComponent(String(q.url).split("?")[0]);
        if (u === "/") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end("<!doctype html><title>three</title>"); }
        const f = path.join(engineRoot, u);
        if (!f.startsWith(engineRoot) || !fs.existsSync(f)) { s.writeHead(404); return s.end("no"); }
        s.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" });
        s.end(fs.readFileSync(f));
    });
    await new Promise((r) => srv.listen(0, SECURE_HOST, r));

    let browser = null;
    try {
        browser = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: [...webglLaunchArgs().args], env: LAUNCH_ENV });
        const page = await browser.newPage();
        const pageErrors = [];
        page.on("pageerror", (e) => pageErrors.push(String(e).slice(0, 200)));
        await page.goto(`http://${SECURE_HOST}:${srv.address().port}/`);
        const out = await page.evaluate(async (a) => {
            const FROMB64 = (t) => { const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }, TOB64 = (u) => { let t = ""; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(t); };   // arrays cross the page boundary as base64 (2026-11-27: JSON arrays cost ~1.2 s a megabyte)
            const THREE = await import("/vendor/three/three.module.js");
            const mod = await import(a.passModule);
            const make = mod[a.passFactory];
            if (typeof make !== "function") return { ok: false, reason: `${a.passFactory} is not exported by ${a.passModule}` };
            const canvas = document.createElement("canvas"); canvas.width = a.width; canvas.height = a.width;
            const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
            renderer.setSize(a.width, a.width, false);
            const tex = new THREE.DataTexture(FROMB64(a.srcB64), a.srcSize, a.srcSize, THREE.RGBAFormat);
            tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
            tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
            tex.flipY = a.flipY;
            tex.needsUpdate = true;
            const pass = make(THREE, {});
            pass.uniforms.tDiffuse.value = tex;
            if (typeof pass.setTime === "function") pass.setTime(a.time);
            for (const k of Object.keys(a.uniforms)) if (pass.uniforms[k]) pass.uniforms[k].value = a.uniforms[k];
            const rt = new THREE.WebGLRenderTarget(a.width, a.width,
                { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
            renderer.setRenderTarget(rt);
            renderer.render(pass.scene, pass.camera);
            const px = new Uint8Array(a.width * a.width * 4);
            renderer.readRenderTargetPixels(rt, 0, 0, a.width, a.width, px);
            return { ok: true, pixelsB64: TOB64(px), revision: THREE.REVISION, flipY: tex.flipY };
        }, { passModule, passFactory, width, srcSize: n, srcB64: b64Of(src), time, uniforms, flipY });
        if (!out.ok) return { skipped: false, ...out, pageErrors };
        out.pixels = bytesOfB64(out.pixelsB64); delete out.pixelsB64;
        const flipped = new Uint8Array(width * width * 4);
        for (let y = 0; y < width; y++) {
            const srcRow = (width - 1 - y) * width * 4;
            flipped.set(out.pixels.slice(srcRow, srcRow + width * 4), y * width * 4);
        }
        return { skipped: false, ok: true, pixels: Array.from(flipped), bytesPerRow: width * 4,
                 revision: out.revision, flipY: out.flipY, pageErrors };
    } catch (e) {
        return { ok: false, skipped: false, reason: "harness error: " + String(e).slice(0, 200), pixels: null };
    } finally { try { await browser?.close(); } catch {} srv.close(); }
}

/**
 * Run a compute shader that writes to a STORAGE TEXTURE, and read the texture back.
 *
 * *** THIS IS THE GAP BETWEEN "THE ARITHMETIC SURVIVES" AND "A RENDERER CAN USE IT". *** v4284 proved the
 * fused bloom shader reproduces the three-pass chain, but it wrote to a storage BUFFER, because that is what
 * runWgslCompute binds. A render path does not want a buffer -- it wants a texture the next pass can sample.
 * Those are different bindings, a different WGSL declaration, and a different set of ways to be wrong.
 *
 * `format` is the storage format and IT IS NOT A DETAIL: rgba8unorm clamps to [0,1], and bloom's whole job is
 * to carry values above 1. The gate measures that clipping rather than taking the format on trust.
 *
 * Returns { ok, pixels } with pixels as a Float32Array of n*n*4, decoded from whichever format was asked for.
 */
export async function runWgslComputeToTexture({ code, entryPoint = "main", n = 64, format = "rgba16float",
                                                uniforms = null, workgroups = 1, timeoutMs = 60000,
                                                inputTexel = null, launchArgs = null }) {
    // `inputTexel(x,y,n) -> [r,g,b,a]` uploads an rgba16float SAMPLED texture at binding 2. Half-float
    // because a bloom input carries values above 1, and an 8-bit input would clip the scene before the
    // shader ever saw it -- the same trap the output format has, one stage earlier.
    const enc16 = (v) => {                                    // double -> half float bits
        if (!isFinite(v)) return v > 0 ? 0x7c00 : 0xfc00;
        const s = v < 0 ? 0x8000 : 0; v = Math.abs(v);
        if (v === 0) return s;
        let e = Math.floor(Math.log2(v));
        if (e < -14) return s | Math.round(v / Math.pow(2, -24));
        if (e > 15) return s | 0x7c00;
        const m = Math.round((v / Math.pow(2, e) - 1) * 1024);
        if (m === 1024) return e + 1 > 15 ? s | 0x7c00 : s | ((e + 16) << 10);   // the rounded-up mantissa carries into the exponent
        return s | ((e + 15) << 10) | m;
    };
    let inputBits = null;
    if (inputTexel) {
        const u = new Uint16Array(n * n * 4);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const p = inputTexel(x, y, n);
            for (let c = 0; c < 4; c++) u[(y * n + x) * 4 + c] = enc16(p[c]);
        }
        inputBits = b64Of(u);
    }
    const requireFn = createRequire(import.meta.url);
    const skip = webgpuSkipReason(requireFn);
    if (skip) return { ok: false, skipped: true, reason: skip, pixels: null };
    const pw = resolvePlaywright(requireFn);

    const srv = http.createServer((_q, s) => {
        s.writeHead(200, { "Content-Type": "text/html" });
        s.end("<!doctype html><title>wgsl-storage-texture</title>");
    });
    await new Promise((r) => srv.listen(0, SECURE_HOST, r));
    const url = `http://${SECURE_HOST}:${srv.address().port}/`;

    let browser = null;
    try {
        browser = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: [...(launchArgs || LAUNCH_ARGS)]   /* rig run 13: crossBackend's, PARITY_ARGS */, env: LAUNCH_ENV });
        const page = await browser.newPage();
        page.setDefaultTimeout(timeoutMs);
        await page.goto(url);
        const out = await page.evaluate(async (a) => {
            const FROMB64 = (t) => { const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }, TOB64 = (u) => { let t = ""; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(t); };   // arrays cross the page boundary as base64 (2026-11-27: JSON arrays cost ~1.2 s a megabyte)
            if (!navigator.gpu) return { ok: false, reason: "navigator.gpu undefined" };
            const adapter = await navigator.gpu.requestAdapter();
            if (!adapter) return { ok: false, reason: "requestAdapter() returned null" };
            const dev = await adapter.requestDevice();
            const errs = [];
            dev.pushErrorScope("validation");

            const mod = dev.createShaderModule({ code: a.code });
            const info = await mod.getCompilationInfo();
            const cErr = info.messages.filter((m) => m.type === "error")
                                      .map((m) => `${m.lineNum}:${m.linePos} ${m.message}`);
            if (cErr.length) return { ok: false, reason: "WGSL did not compile", errors: cErr };

            const tex = dev.createTexture({ size: [a.n, a.n], format: a.format,
                usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.COPY_SRC });
            const bpp = a.format === "rgba16float" ? 8 : 4;
            const bytesPerRow = Math.ceil(a.n * bpp / 256) * 256;
            const readBuf = dev.createBuffer({ size: bytesPerRow * a.n,
                usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });

            const entries = [{ binding: 0, resource: tex.createView() }];
            if (a.inputBits) {
                const src = dev.createTexture({ size: [a.n, a.n], format: "rgba16float",
                    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST });
                dev.queue.writeTexture({ texture: src }, new Uint16Array(FROMB64(a.inputBits).buffer),
                    { bytesPerRow: a.n * 8 }, [a.n, a.n]);
                entries.push({ binding: 2, resource: src.createView() });
            }
            if (a.uniforms) {
                const ub = dev.createBuffer({ size: Math.max(16, a.uniforms.length * 4),
                    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
                dev.queue.writeBuffer(ub, 0, new Float32Array(a.uniforms));
                entries.push({ binding: 1, resource: { buffer: ub } });
            }
            const pipe = dev.createComputePipeline({ layout: "auto",
                compute: { module: mod, entryPoint: a.entryPoint } });
            const bind = dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries });
            const enc = dev.createCommandEncoder();
            const cp = enc.beginComputePass();
            cp.setPipeline(pipe); cp.setBindGroup(0, bind); cp.dispatchWorkgroups(...(Array.isArray(a.workgroups) ? a.workgroups : [a.workgroups])); cp.end();
            enc.copyTextureToBuffer({ texture: tex }, { buffer: readBuf, bytesPerRow }, [a.n, a.n]);
            dev.queue.submit([enc.finish()]);
            // *** v4572 -- THIS SCOPE WAS ALREADY HERE AND ITS FINDING WAS DISCARDED. *** The error was
            // collected into `errs` and the function returned ok:true beside it, and wgslCorpus.compare's
            // texture branch gates on `ok` alone -- so a rejected texture run reported a clean comparison
            // with the reason sitting in a list nobody read. Gathering evidence and not acting on it is the
            // same fault as never gathering it.
            const scoped = await dev.popErrorScope();
            if (scoped) return { ok: false, raw: null, bytesPerRow: null,
                reason: "the device REJECTED this run -- an empty read-back is not a measurement",
                errors: [...errs, String(scoped.message || scoped).slice(0, 300)] };
            await readBuf.mapAsync(GPUMapMode.READ);
            const raw = new Uint8Array(readBuf.getMappedRange()).slice();
            readBuf.unmap();
            const ai = adapter.info || {};
            return { ok: true, rawB64: TOB64(raw), bytesPerRow, errors: errs,
                     adapter: { vendor: ai.vendor || null, architecture: ai.architecture || null } };
        }, { code, entryPoint, n, format, uniforms: uniforms ? Array.from(uniforms) : null, workgroups,
             inputBits });
        if (!out.ok) return { skipped: false, pixels: null, ...out };
        if (out.rawB64 !== undefined) { out.raw = Array.from(bytesOfB64(out.rawB64)); delete out.rawB64; }

        // Decode ROW BY ROW, because copyTextureToBuffer pads every row up to a 256-byte multiple and the
        // padding is not pixels. Reading it as a flat array would shear the image by a few texels per row --
        // a corruption that looks like a shader bug and is arithmetic in the reader.
        const raw = new Uint8Array(out.raw);
        const px = new Float32Array(n * n * 4);
        const f16 = (u) => {                                   // half float -> double
            const s = (u & 0x8000) ? -1 : 1, e = (u >> 10) & 0x1f, m = u & 0x3ff;
            if (e === 0) return s * Math.pow(2, -14) * (m / 1024);
            if (e === 31) return m ? NaN : s * Infinity;
            return s * Math.pow(2, e - 15) * (1 + m / 1024);
        };
        const dv = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
        for (let y = 0; y < n; y++) {
            const row = y * out.bytesPerRow;
            for (let x = 0; x < n; x++) for (let c = 0; c < 4; c++) {
                const o = (y * n + x) * 4 + c;
                px[o] = format === "rgba16float" ? f16(dv.getUint16(row + (x * 4 + c) * 2, true))
                                                 : raw[row + x * 4 + c] / 255;
            }
        }
        return { skipped: false, ok: true, pixels: px, format, bytesPerRow: out.bytesPerRow,
                 errors: out.errors || [], adapter: out.adapter };
    } catch (e) {
        return { ok: false, skipped: false, reason: "harness error: " + String(e).slice(0, 200), pixels: null };
    } finally {
        try { await browser?.close(); } catch {}
        srv.close();
    }
}

/**
 * Level 11 -- RUN A SCRIPT INSIDE THE ENGINE'S OWN ORIGIN, WITH BOTH WebGPU AND WebGL2 LIVE.
 *
 * Every runner above builds its own GPU objects by hand, which is right for grading a shader and wrong for grading
 * gfx/device.js: a gate that re-implements texture binding in the page proves the page can bind a texture, not that
 * the device can. This serves the engine tree over 127.0.0.1 (a secure origin -- see the header) and evaluates
 * `script`, an async function SOURCE taking one argument, in that page, so the script can `import("/gfx/device.js")`
 * and drive the SHIPPING module through both backends in one launch. --enable-unsafe-webgpu alone gives both
 * contexts here; measured at Level 11 rather than assumed.
 *
 * Returns { ok, result, pageErrors, reason }. A thrown error inside the script is a RESULT with its message.
 */
/** 2026-12-15 (fly eye 3e, register 44 of brain/FLY_ENGINE_VIEW_WIP.md): `trace` for runInEngineOrigin -- null, or { categories: [non-empty strings, at least one], names: [strings], prefix: a string or null }.
 *  The refusal as text, or null when it is acceptable. Pure. */
export function traceSpecProblem(trace) {
    if (trace === null || trace === undefined) return null;
    if (typeof trace !== "object") return "trace must be null or { categories, names, prefix }";
    if (!Array.isArray(trace.categories) || !trace.categories.length || !trace.categories.every((c) => typeof c === "string" && c.length)) return "trace.categories must be a list of at least one category name";
    if (!Array.isArray(trace.names) || !trace.names.every((x) => typeof x === "string")) return "trace.names must be a list of event names (it may be empty)";
    if (!(trace.prefix === null || trace.prefix === undefined || (typeof trace.prefix === "string" && trace.prefix.length))) return "trace.prefix must be a non-empty string or null";
    if (!trace.names.length && !trace.prefix) return "trace keeps nothing: give names, a prefix, or both";
    return null;
}

/** The trace events kept: those whose name is in spec.names or starts with spec.prefix, each as { name, ph, ts, dur, pid, tid } (dur null when the event has none). Pure. */
export function keepTraceEvents(raw, spec) {
    const names = new Set(spec.names || []), pre = spec.prefix || null, out = [];
    for (const e of raw || []) { const n = e && typeof e.name === "string" ? e.name : null; if (n !== null && (names.has(n) || (pre && n.startsWith(pre)))) out.push({ name: n, ph: e.ph, ts: e.ts, dur: e.dur === undefined ? null : e.dur, pid: e.pid, tid: e.tid }); }
    return out;
}

export async function runInEngineOrigin({ engineRoot, script, args = null, timeoutMs = 120000, launchArgs = null, trace = null }) {
    // 3e (register 44): `trace` -- Chromium's own trace around the page's script, through the DevTools protocol; refused by name before anything launches. Without it nothing below changes.
    const traceWhy = traceSpecProblem(trace);
    if (traceWhy) return { ok: false, skipped: false, reason: "harness: " + traceWhy, result: null, pageErrors: [], adapter: null, software: null };
    // v4764: a caller's own flags win; else SWEK_LAUNCH_ARGS, which docs/real-hardware-fsr.md hands a GPU owner whose browser
    // falls back to software; else this platform's LAUNCH_ARGS
    if (!launchArgs) launchArgs = process.env.SWEK_LAUNCH_ARGS ? process.env.SWEK_LAUNCH_ARGS.split(/\s+/).filter(Boolean) : LAUNCH_ARGS;
    const requireFn = createRequire(import.meta.url);
    const skip = webgpuSkipReason(requireFn);
    if (skip) return { ok: false, skipped: true, reason: skip, result: null, pageErrors: [], adapter: null, software: null };
    const pw = resolvePlaywright(requireFn);
    const root = path.resolve(engineRoot);
    // v4502: .wasm as application/wasm -- a page smoked here through an iframe loads vendor/box3d through the browser loader, whose
    // streaming instantiation refuses the octet-stream default and reported the artifact as "not built"
    const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".json": "application/json", ".wgsl": "text/plain", ".wasm": "application/wasm" };
    const srv = http.createServer((q, s) => {
        let u = decodeURIComponent(String(q.url).split("?")[0]);
        if (u === "/") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end("<!doctype html><title>engine-origin</title>"); }
        const f = path.join(root, u);
        if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); }
        s.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" });
        s.end(fs.readFileSync(f));
    });
    await new Promise((r) => srv.listen(0, SECURE_HOST, r));
    let browser = null;
    try {
        browser = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: [...launchArgs], env: LAUNCH_ENV });
        const page = await browser.newPage();
        const pageErrors = [];
        page.on("pageerror", (e) => pageErrors.push(String(e).slice(0, 300)));
        let lastStep = null;   // v4528: a script that console.logs "[swek-step] <name>" is tracked here, so a page that freezes still names its last step
        page.on("console", (m) => { const t = m.text(); if (t.startsWith("[swek-step] ")) lastStep = t.slice(12, 200); else if (m.type() === "error") pageErrors.push("console: " + t.slice(0, 300)); });
        page.setDefaultTimeout(timeoutMs);
        await page.goto(`http://${SECURE_HOST}:${srv.address().port}/`);
        // *** WHAT THE ADAPTER ACTUALLY IS, BECAUSE dev.backend SAYS "webgpu" AND MEANS IT ON A CPU TOO. ***
        // Measured at v4561: every device row this harness has run in this container has been Google's
        // SwiftShader -- a software rasteriser -- and none of the 109 gates that call this function had any
        // way to know. Parity claims are unharmed by that; a TIMING claim is not a GPU timing at all, and the
        // round that went looking for one nearly published a software ratio as a device ratio.
        // Asked ONCE, here, so no gate has to remember to ask, and never throwing: an adapter that cannot be
        // described is reported as null rather than failing somebody else's parity run.
        const adapter = await page.evaluate(async (LIMITS) => {
            try {
                if (!navigator.gpu) return null;
                const a = await navigator.gpu.requestAdapter();
                if (!a) return null;
                const i = a.info || (a.requestAdapterInfo ? await a.requestAdapterInfo() : null) || {};
                // v4871+ (rig-adapter-features-probe): what the browser's adapter offers -- headlessGpu.adapterCaps' rule, in the page
                const num = (v) => (typeof v === "number" ? v : null);
                const caps = { features: a.features ? [...a.features].map(String).sort() : null,
                               limits: a.limits ? Object.fromEntries(LIMITS.map((k) => [k, num(a.limits[k])])) : null,
                               subgroups: num(i.subgroupMinSize) != null || num(i.subgroupMaxSize) != null ? { min: num(i.subgroupMinSize), max: num(i.subgroupMaxSize) } : null };
                return { vendor: i.vendor || null, architecture: i.architecture || null,
                         device: i.device || null, description: i.description || null,
                         // the spec's own flag is the right instrument and is ABSENT in this Chromium, so it
                         // is read when present and the name match is the weaker fallback -- see SOFTWARE_HINTS
                         isFallback: ("isFallbackAdapter" in a) ? !!a.isFallbackAdapter : null, caps };
            } catch { return null; }
        }, [...ADAPTER_LIMITS]).catch(() => null);
        const software = adapter ? (adapter.isFallback === true ||
            SOFTWARE_HINTS.test([adapter.vendor, adapter.architecture, adapter.device, adapter.description].filter(Boolean).join(" "))) : null;
        // v4764: a real-hardware run (tools/ship/realGpuRun.mjs) sets SWEK_ADAPTER_LOG, and each call says what it ran on and how
        if (process.env.SWEK_ADAPTER_LOG) {
            // section 196: and which browser build -- Chromium's own version, the shell it was launched from, and the Playwright package's
            let bv = null; try { bv = browser.version(); } catch { /* an older Playwright */ }
            const browserRec = { version: bv, shell: HEADLESS_SHELL || null, playwright: playwrightVersion(pw && pw.from) };
            try { fs.appendFileSync(process.env.SWEK_ADAPTER_LOG, JSON.stringify({ gate: path.relative(root, path.resolve(process.argv[1] || "")).replace(/\\/g, "/"), adapter, software, launchArgs: [...launchArgs], browser: browserRec }) + "\n"); } catch {}
        }
        // The script is compiled IN the page from its source text: page.evaluate with a string is an expression
        // in some Playwright versions and a callable in others, and a function that returns a function comes
        // back unserialisable as undefined. new Function makes the contract explicit.
        // v4528: page.evaluate takes no timeout, so a script whose await never resolves (a mapAsync on a lost device, a
        // MediaRecorder that never stops) held raceReplayBake's gate until the outer kill -- 500 s, then 300 s, with the
        // kill's SIGTERM closing the browser and the error reading "Target page, context or browser has been closed",
        // which named the symptom and not the wait. Raced against timeoutMs here, a hang is an error that says how long.
        let timer = null;
        // 3e (register 44): the trace starts here, after the adapter probe, so it holds the page's script and nothing of the harness's own setup
        let traced = null;
        if (trace) {
            const cdp = await page.context().newCDPSession(page), raw = { total: 0, kept: [] };
            cdp.on("Tracing.dataCollected", (m) => { raw.total += (m.value || []).length; raw.kept.push(...keepTraceEvents(m.value, trace)); });
            const complete = new Promise((r) => cdp.on("Tracing.tracingComplete", r));
            await cdp.send("Tracing.start", { traceConfig: { includedCategories: [...trace.categories] }, transferMode: "ReportEvents" });
            traced = { cdp, raw, complete };
        }
        const out = await Promise.race([
            page.evaluate(async ({ src, a }) => {
                // installSwizzleWorkaround() (this file, above) inlined rather than referenced: page.evaluate
                // serialises ONLY the function passed to it plus its args, so a Node-side sibling function
                // cannot be called from inside here directly. Installed BEFORE the caller's own script runs
                // and before any THREE.WebGPURenderer it constructs -- see this file's header for why this is
                // safe on every browser, not just the ones that need it.
                if (typeof GPUTexture !== "undefined") {
                    const orig = GPUTexture.prototype.createView;
                    GPUTexture.prototype.createView = function (descriptor) {
                        if (descriptor && typeof descriptor === "object" && typeof descriptor.swizzle === "string") {
                            const { swizzle, ...rest } = descriptor;
                            return orig.call(this, rest);
                        }
                        return orig.call(this, descriptor);
                    };
                }
                try { const fn = new Function("return (" + src + ")")(); return { ok: true, result: await fn(a) }; }
                catch (e) { return { ok: false, reason: String(e && e.stack || e).slice(0, 600) }; }
            }, { src: String(script), a: args }),
            new Promise((r) => { timer = setTimeout(() => r({ ok: false, timedOut: true, reason: `harness: the page script did not return within ${timeoutMs} ms` }), timeoutMs); }),
        ]);
        clearTimeout(timer);
        let traceOut = null;
        if (traced) {
            try { await traced.cdp.send("Tracing.end"); await Promise.race([traced.complete, new Promise((r) => setTimeout(r, 15000))]); traceOut = { events: traced.raw.kept, total: traced.raw.total }; }
            catch (e) { traceOut = { events: traced.raw.kept, total: traced.raw.total, error: String((e && e.message) || e).slice(0, 200) }; }
        }
        if (out.timedOut) {
            // which step, if the page can still answer: a script that sets globalThis.__swekStep as it goes is read back here,
            // and a page that cannot answer a five-second probe is reported as such -- a frozen main thread or a gone renderer
            // is a different finding from a promise that never settled
            const probe = await Promise.race([page.evaluate(() => (globalThis.__swekStep == null ? null : String(globalThis.__swekStep))).catch((e) => "probe threw: " + String(e).slice(0, 120)),
                                              new Promise((r) => setTimeout(() => r("the page did not answer a 5 s probe (main thread frozen or renderer gone)"), 5000))]);
            out.reason += probe == null ? "; the page answered the probe but named no step (set globalThis.__swekStep to be told which)" : "; last step: " + probe;
            if (lastStep != null) out.reason += "; last step logged before that: " + lastStep;
        }
        // The DXC remedy rides on the reason ONLY when Dawn's own message is present, in the failure text or in
        // a page error -- a symptom read, never an inference from a missing file. See dxcAdvice.
        const advice = out.ok ? "" : dxcAdvice([out.reason, ...pageErrors]);
        return { skipped: false, ok: out.ok, result: out.ok ? out.result : null,
                 reason: out.ok ? null : (advice ? out.reason + " -- " + advice : out.reason),
                 pageErrors, adapter, software, ...(trace ? { trace: traceOut } : {}) };
    } catch (e) {
        const why = "harness error: " + String(e).slice(0, 300);
        const advice = dxcAdvice(why);
        return { ok: false, skipped: false, reason: advice ? why + " -- " + advice : why, result: null, pageErrors: [], adapter: null, software: null };
    } finally { try { await browser?.close(); } catch {} srv.close(); }
}

/**
 * Render a SHIPPED TSL scene-factory module through the REAL WebGPU backend of THREE.WebGPURenderer (never
 * forceWebGL) and read real pixels back -- the render/aiPresenceOrb-selfcheck.mjs-shaped gap this tree had
 * named repeatedly ("a real WebGPU RENDER of this graph could not be executed in headless Chromium") until the
 * swizzle workaround above made it possible. Built on runInEngineOrigin (so the swizzle fix and the engine-
 * origin serving are exactly one implementation, not two that can drift) rather than launching its own browser.
 *
 * `factoryName` must export `(THREE, TSL, opts) -> { scene, camera, setKnobs? }` from `moduleImportPath` (the
 * shape every render/*Tsl.mjs factory in this tree already has). `factoryArgs` is passed as that function's
 * third argument (e.g. `{ knobs: {...} }` for the orb's own `{ knobs, linear }`).
 *
 * *** READBACK IS RAW copyTextureToBuffer, NOT renderer.readRenderTargetPixelsAsync. *** Measured directly:
 * three.js's own convenience method throws `TypeError: Invalid value used as weak map key` inside
 * WebGPUBackend.copyTextureToBuffer on this vendored build -- a second, separate bug from the swizzle one,
 * unrelated to it, and out of this fix's scope (the render itself, the thing gates actually need to grade,
 * already succeeds without it). Reading the underlying GPUTexture directly via `renderer.backend.get(rt.texture)
 * .texture` and driving `copyTextureToBuffer`/`mapAsync` by hand -- exactly runWgslComputeToTexture's own
 * pattern above, applied to a three.js RenderTarget instead of a hand-built WGSL compute shader -- sidesteps it.
 *
 * Returns { ok, skipped, reason, pixels, isWebGPUBackend, pageErrors }. `pixels` is a flat RGBA Uint8Array-like
 * array, top-row-first (native to this readback path; no flip needed, unlike the WebGL2/readPixels harnesses
 * above which read bottom-first).
 */
export async function renderThreeTslToPixels({ engineRoot, moduleImportPath, factoryName, factoryArgs = {},
                                               knobs = {}, width = 64, height = 64, variants = null,
                                               reuseInstances = false }) {
    const SCRIPT = `async ({ moduleImportPath, factoryName, factoryArgs, knobs, width, height, variants, reuseInstances }) => {
        const THREE = await import("/vendor/three-webgpu/three.webgpu.js");
        const TSL = await import("/vendor/three-webgpu/three.tsl.js");
        const mod = await import(moduleImportPath);
        const make = mod[factoryName];
        if (typeof make !== "function") return { ok: false, reason: factoryName + " is not exported by " + moduleImportPath };

        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        const renderer = new THREE.WebGPURenderer({ canvas, antialias: false });   // REAL WebGPU -- no forceWebGL
        await renderer.init();
        // measured a no-op for THIS function's own render-to-RenderTarget readback shape (outputColorSpace
        // conversion is a "present to the canvas" step three.js applies on the FINAL framebuffer write, and
        // this never renders straight to the canvas) -- kept anyway so a caller reading pixels rendered
        // straight to the canvas in the future gets the same non-double-encoded convention this file's other
        // real-WebGPU renderer constructions already commit to (see this file's header and
        // tools/ship/aiPresenceOrb-selfcheck.mjs's own RENDER_SCRIPT for where it is NOT a no-op).
        renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
        const isWebGPUBackend = !!(renderer.backend && renderer.backend.isWebGPUBackend);
        renderer.setSize(width, height, false);

        // *** REUSING A BUILT EFFECT ACROSS FRAMES THAT DIFFER ONLY IN KNOBS. *** Each call to a factory builds
        // a fresh NodeMaterial, and the first render of one pays a WGSL compile -- measured at about 195 ms a
        // frame for the orb against a 978 ms launch-and-first-frame, so on a gate rendering one species at
        // four times the compile is most of the bill and three quarters of it is for a shader already built.
        // With reuseInstances the instance is cached on module + factory + factoryArgs, and a variant naming
        // the same three only has its knobs written again.
        //
        // *** IT IS OPT-IN, AND THE REASON IS A REAL HAZARD RATHER THAN CAUTION. *** A setKnobs that writes
        // only the names PRESENT in its argument (which is what render/aiPresenceOrbTsl.mjs does, and it is a
        // reasonable thing to do) leaves every unnamed knob at whatever the previous frame set it to. Fresh
        // instances get the factory's defaults instead. The two agree only while every frame passes the same
        // knob NAMES, so a caller turning this on is promising that, and tools/ship/murmurSpecies-selfcheck
        // .mjs proved it for its own eight frames byte-for-byte before turning it on rather than assuming it.
        const instKey = (mp, fn, fa) => mp + "::" + fn + "::" + JSON.stringify(fa || null);
        const instances = {};
        const build = (mk, mp, fn, fa) => {
            if (!reuseInstances) return mk(THREE, TSL, fa);
            const k = instKey(mp, fn, fa);
            if (!instances[k]) instances[k] = mk(THREE, TSL, fa);
            return instances[k];
        };

        const fx = build(make, moduleImportPath, factoryName, factoryArgs);
        if (typeof fx.setKnobs === "function") fx.setKnobs(knobs);

        const rt = new THREE.RenderTarget(width, height);
        const device = renderer.backend.device;
        const bpr = Math.ceil(width * 4 / 256) * 256;

        // *** ONE LAUNCH, AS MANY FRAMES AS THE CALLER ASKS FOR. *** Each call to this helper starts a
        // Chromium and initialises a WebGPU device, and that is nearly the whole bill -- the 64x64 render
        // itself is noise beside it. A gate wanting one effect at four times, or three effects at one time,
        // used to pay for four browsers; tools/ship/aiPresenceOrb-selfcheck.mjs hit its budget ceiling exactly
        // that way and was rescued by the same change one level up. The variants argument is a list of
        // {factoryArgs, knobs} and the result carries one pixel buffer per entry, in order.
        //
        // *** NO BACK-TICKS ANYWHERE IN THIS COMMENT, AND THAT IS NOT A STYLE NOTE. *** This whole script is a
        // template literal, so one back-tick ends it and the file stops parsing. Writing the name of a
        // parameter in the usual quoting is what broke it here -- for the THIRD time this session, after a
        // shader string in wormhole.html and another in skyRenderer.js. The habit that keeps failing is
        // quoting an identifier inside a template; the rule that works is to name it plainly.
        const shoot = async (fxI) => {
            let renderErr = null;
            try {
                renderer.setRenderTarget(rt);
                renderer.render(fxI.scene, fxI.camera);
                renderer.setRenderTarget(null);
            } catch (e) { renderErr = String(e && e.stack || e).slice(0, 600); }
            if (renderErr) return { err: renderErr };
            const gpuTexture = renderer.backend.get(rt.texture).texture;
            const readBuf = device.createBuffer({ size: bpr * height, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
            const enc = device.createCommandEncoder();
            enc.copyTextureToBuffer({ texture: gpuTexture }, { buffer: readBuf, bytesPerRow: bpr }, { width, height });
            device.queue.submit([enc.finish()]);
            await readBuf.mapAsync(GPUMapMode.READ);
            const raw = new Uint8Array(readBuf.getMappedRange()).slice();
            readBuf.unmap();
            // strip the 256-byte row padding copyTextureToBuffer requires -- the same de-stride every readback
            // in this file does, here done row by row rather than left as a caller footgun.
            const px = new Uint8Array(width * height * 4);
            for (let y = 0; y < height; y++) px.set(raw.slice(y * bpr, y * bpr + width * 4), y * width * 4);
            return { px: Array.from(px) };
        };

        const first = await shoot(fx);
        if (first.err) return { ok: false, reason: first.err, isWebGPUBackend };
        const frames = [first.px];
        // A variant may name its OWN module and factory, not just different arguments. That is what lets one
        // launch cover two unrelated subjects -- murmurKit-selfcheck renders kit probes AND four species, and
        // paying for a second Chromium to cross that boundary took it from 2,167 ms of renders to 2,800 with
        // 165 ms of actual computation in the gate. The cost of a gate like this is launches, nothing else.
        const cache = {};
        for (const v of (variants || [])) {
            const mp = v.moduleImportPath || moduleImportPath, fn = v.factoryName || factoryName;
            const key = mp + "::" + fn;
            if (!cache[key]) {
                const m = await import(mp);
                if (typeof m[fn] !== "function") return { ok: false, reason: fn + " is not exported by " + mp, isWebGPUBackend };
                cache[key] = m[fn];
            }
            const fxV = build(cache[key], mp, fn, v.factoryArgs || factoryArgs);
            if (typeof fxV.setKnobs === "function") fxV.setKnobs(v.knobs || knobs);
            const shot = await shoot(fxV);
            if (shot.err) return { ok: false, reason: shot.err, isWebGPUBackend };
            frames.push(shot.px);
        }
        return { ok: true, isWebGPUBackend, pixels: frames[0], frames };
    }`;
    const out = await runInEngineOrigin({ engineRoot, script: SCRIPT,
        args: { moduleImportPath, factoryName, factoryArgs, knobs, width, height, variants, reuseInstances } });
    if (out.skipped || !out.ok) return { ...out, pixels: null, frames: null, isWebGPUBackend: null };
    if (!out.result || !out.result.ok) return { ...out, ok: false, reason: out.result ? out.result.reason : "no result", pixels: null, frames: null, isWebGPUBackend: out.result ? out.result.isWebGPUBackend : null };

    // *** A SHADER THAT FAILED TO BUILD USED TO COME BACK AS ok:true AND BLACK PIXELS. *** three.js does not
    // throw when a TSL builder function raises: it CATCHES the exception, console.errors it as
    // "THREE.TSL: <error> in <fn> at <file:line>", and substitutes a node that generates zero. renderer.render
    // then returns normally, the RenderTarget reads back, and every byte is 0 -- so this function reported a
    // successful render of a shader that does not exist, and the caller's rows graded the black.
    //
    // v4627 paid for that directly: render/murmurKitTsl.mjs used MH_SPREAD without importing it, the colour
    // rail rendered black at every input, and the bisect that followed cost most of a round -- it eliminated
    // the palette, the OKLab decode, the stop walk, an out-parameter theory and an Fn-arity theory, all of
    // which measured CORRECT, because the one thing not being measured was whether the shader compiled at all.
    // The page errors were being captured the whole time and thrown away here.
    //
    // So: a page error during a render is a FAILED render, not a footnote. Anything Chromium reports as an
    // error on a page whose only job is to import one module and draw one quad is about that module.
    const errs = out.pageErrors || [];
    if (errs.length) {
        return { skipped: false, ok: false, pixels: null, frames: null, isWebGPUBackend: out.result.isWebGPUBackend,
                 pageErrors: errs,
                 reason: `the page reported ${errs.length} error${errs.length === 1 ? "" : "s"} during the render, so the ` +
                         `pixels are not evidence of anything: ${errs.map((e) => String(e).replace(/\s+/g, " ")).join(" | ").slice(0, 900)}` };
    }
    return { skipped: false, ok: true, pixels: out.result.pixels, frames: out.result.frames, isWebGPUBackend: out.result.isWebGPUBackend, pageErrors: errs };
}
