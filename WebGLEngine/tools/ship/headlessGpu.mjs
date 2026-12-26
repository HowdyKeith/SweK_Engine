// WebGLEngine/tools/ship/headlessGpu.mjs -- v4292
//
// *** A REAL GPU IN NODE, WITH NO BROWSER, AND THE DRIVER THAT MAKES IT POSSIBLE SHIPS INSIDE THE BROWSER. ***
//
// Every WGSL gate in this tree runs through tools/ship/webgpuHarness.mjs, which launches headless Chromium,
// stands up an HTTP server on 127.0.0.1 because navigator.gpu is refused on a file: origin, opens a page and
// evaluates the work inside it. That is a lot of machinery to multiply some numbers, and it is paid PER CALL:
// the harness has no way to keep a browser alive between invocations, so v4290's gate launched four of them.
//
// v4291 went looking for a way out and found the wrong door. @node-3d is prebuilt, MIT and needs no compiler,
// but GLFW opens a WINDOW -- "GLFW Error 65550: Failed to detect any supported platform" on a headless box --
// and headless-gl compiles here and still returns null, because on Linux it goes through GLX and links libX11.
// Neither is headless in the sense that matters. That round recorded the question as OPEN. This one answers it.
//
// ================================================================================================
// WHAT ACTUALLY WORKS, AND WHY IT IS FUNNY
// ================================================================================================
//
// Dawn -- the same WebGPU implementation Chromium uses -- is on npm as `webgpu` (dawn-gpu/node-webgpu, MIT,
// prebuilt, no compiler). It speaks Vulkan. This box has libvulkan.so.1 and NO Vulkan driver:
//
//     Warning: vkCreateInstance: Found no drivers!
//     Warning: vkCreateInstance failed with VK_ERROR_INCOMPATIBLE_DRIVER
//
// *** AND THE DRIVER IS SITTING INSIDE THE CHROMIUM WE ARE TRYING TO STOP LAUNCHING. *** Playwright's browser
// bundle ships libvk_swiftshader.so and a vk_swiftshader_icd.json manifest beside it. Point VK_ICD_FILENAMES
// at that manifest and Dawn comes up on google/SwiftShader -- the SAME adapter string the Chromium path
// reports, because it is the same software rasteriser, reached without the browser around it.
//
// So the tree is not taking a new dependency on a GPU driver. It is using the one it already downloads.
//
// ================================================================================================
// MEASURED, AND THE ONE TIMING IN THIS TREE THAT IS ALLOWED TO MEAN SOMETHING
// ================================================================================================
//
// Every previous round refused to report timings because the adapter is a software rasteriser, so a
// milliseconds-per-triangle figure would be a fact about a CPU pretending to be a GPU. THIS IS DIFFERENT: what
// is being timed is PROCESS AND HARNESS OVERHEAD -- browser launch, HTTP server, page navigation -- which is
// real wall-clock a person waits for and is not a GPU measurement at all.
//
//     Chromium harness, per runWgslCompute call   212 - 620 ms   (a browser launch every time)
//     node-webgpu, whole cold process              97 - 112 ms
//     node-webgpu, Dawn init + adapter + device            6 ms
//     node-webgpu, per dispatch once warm            11 - 18 ms
//
// The harness cannot reuse a browser across calls, so a four-dispatch gate pays roughly 850 ms there against
// roughly 54 ms here. THE SHADER RESULTS ARE BYTE-IDENTICAL: v4290's LCG shader, unmodified, returns 512 of
// 512 matching u32 states, 512 of 512 bracketing f64, and fits the same double-rounding model 512 of 512.
//
// ================================================================================================
// THE HAZARD, AND THE EXACT CONDITION -- WHICH IS NARROWER THAN THE FIRST DRAFT SAID
// ================================================================================================
//
// *** A PROCESS THAT STILL HOLDS A GPUDevice WHEN IT EXITS ABORTS WITH SIGABRT, EXIT CODE 134, AFTER ALL THE
// WORK HAS COMPLETED AND PRINTED CORRECT RESULTS. ***
//
//     terminate called after throwing an instance of 'std::system_error'
//       what():  Invalid argument
//
// The first version of this header said "a process that requests a device and exits naturally", and the gate
// written to prove it CAME BACK GREEN ON THE WRONG SIDE: the natural-exit child exited 0, because the harness
// below keeps its device function-local. Measured properly, the condition is REACHABILITY AT EXIT:
//
//     adapter only, module scope          exit 0
//     DEVICE HELD AT MODULE SCOPE         EXIT 134
//     device function-local, released     exit 0
//     device + buffer local, destroyed    exit 0
//
// Dawn's teardown races Node's exit only while something still references the device. Read by exit code that
// is a false FAILURE; read by stdout alone it is a PASS ON A PROCESS THAT ABORTED, which is worse because it
// looks like good news.
//
// TWO DEFENCES, AND THEY ARE DIFFERENT. runWgslComputeNative is safe BY CONSTRUCTION -- its device is a local
// that goes out of scope before the function returns, so a caller who only uses this harness never meets the
// abort. `exitCleanly` is for a caller who holds a device on purpose, which is the natural thing to do when
// running many dispatches. The gate spawns all three shapes and reads all three codes, because a mitigation
// nobody has watched fail is not known to be doing anything -- and because the first draft of this paragraph
// was wrong in a way only a spawned process could reveal.
//
// ================================================================================================
// WHAT THIS DOES NOT SOLVE
// ================================================================================================
//
// WebGL2 IS UNCHANGED AND STILL NEEDS CHROMIUM. renderGlslToPixels and renderThreePassToPixels drive real GLSL
// against a real WebGL2 context, and nothing here touches that: Dawn is WebGPU only. The tree's GLSL gates keep
// launching a browser, and saying otherwise would be the overclaim this round exists to avoid making.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { shellRoots } from "./playwrightResolve.mjs";

// v4615 -- *** THIS LIST WAS ONE SANDBOX'S OWN GLOBAL-INSTALL PATHS, AND IT NEVER MATCHED ANYTHING ELSE. ***
// The three absolute fallbacks below (/opt/node22, /usr/local, /home/claude/.npm-global) are this specific
// Claude Code sandbox's own directories -- not a general guess-list, a RECORD of one box. Keith's Windows rig
// hit exactly this: headlessGpuSkipReason() printed all three verbatim, none of them meaningful on a machine
// with no /opt or /home at all. `webgpu` (dawn-gpu/node-webgpu) genuinely ships Windows (win64) prebuilt
// binaries -- confirmed against the package's own npm listing -- so the fix is a real Windows candidate, not a
// platform exclusion. `require("webgpu")` cannot find a GLOBAL npm install by bare specifier on ANY platform
// (global installs are not on Node's default resolution path), which is the entire reason this list of
// absolute paths exists at all; %APPDATA%\npm\node_modules is where `npm i -g webgpu` actually lands one.
export const WEBGPU_PATHS = Object.freeze([
    "webgpu",
    "/opt/node22/lib/node_modules/webgpu/index.js",
    "/usr/local/lib/node_modules/webgpu/index.js",
    "/home/claude/.npm-global/lib/node_modules/webgpu/index.js",
    ...(process.env.APPDATA ? [path.join(process.env.APPDATA, "npm", "node_modules", "webgpu", "index.js")] : []),
]);

// v4615 -- *** THE VULKAN-ICD HALF HAD THE SAME DEFECT ITS OWN HEADER SAID playwrightResolve.mjs ALREADY
// FIXED. *** ICD_ROOT was ONE root (PLAYWRIGHT_BROWSERS_PATH or a Linux-only literal), and ICD_LEAF was
// hardcoded to "chrome-linux" -- exactly the single-guess shape playwrightResolve.mjs's header calls out BY
// NAME as the defect three gates each grew once. That file already carries the fix (shellRoots(): every root
// a Playwright install puts browsers under, per platform; SHELL_LEAVES: every platform's executable layout) --
// so this imports it rather than writing a fourth copy, which is the exact warning that file's own header
// gives about itself.
/** Where a Playwright browser bundle keeps its Vulkan driver -- every root shellRoots() knows, not one. */
function icdRoots(env = process.env) { return shellRoots(env); }

/** Back-compat single root: the first candidate, same value this always returned when PLAYWRIGHT_BROWSERS_PATH
 * was set (which every gate here runs with) or on a box whose only root is /opt/pw-browsers. */
export const ICD_ROOT = icdRoots()[0];

/** The ICD manifest's leaf path, per platform layout -- mirrors playwrightResolve.mjs's SHELL_LEAVES exactly;
 * the manifest's OWN filename does not change across platforms, only the folder Playwright names it under.
 * v4617 -- chrome-win64 carries this file too (confirmed on Keith's rig, Playwright chromium v1243: it ships
 * beside chrome.exe in chrome-win64, unlike the headless-shell package which does not need or carry it), the
 * same folder rename playwrightResolve.mjs's SHELL_LEAVES picked up. */
export const ICD_LEAVES = Object.freeze([
    path.join("chrome-linux", "vk_swiftshader_icd.json"),
    path.join("chrome-win", "vk_swiftshader_icd.json"),
    path.join("chrome-win64", "vk_swiftshader_icd.json"),
    path.join("chrome-mac", "vk_swiftshader_icd.json"),
    // v4904 -- the layouts a current Playwright unpacks (Chrome-for-Testing's naming), which SHELL_LEAVES already knew and this list did not: on a fresh Linux box the full browser is chrome-linux64 and the
    // headless shell chrome-headless-shell-linux64, neither named above, so findVulkanIcds found an empty list and thirteen GPU gates read red for want of a Vulkan ICD. Mirrored from playwrightResolve.mjs's leaves.
    path.join("chrome-linux64", "vk_swiftshader_icd.json"),
    path.join("chrome-headless-shell-linux64", "vk_swiftshader_icd.json"),
    path.join("chrome-headless-shell-win64", "vk_swiftshader_icd.json"),
    path.join("chrome-headless-shell-mac-arm64", "vk_swiftshader_icd.json"),
    path.join("chrome-headless-shell-mac-x64", "vk_swiftshader_icd.json"),
]);
export const ICD_LEAF = ICD_LEAVES[0];   // back-compat: the value every existing caller of this name expects

/**
 * Every SwiftShader ICD manifest under ONE browser root, SORTED so two boxes with the same bundles pick the
 * same one. Single-root signature preserved deliberately (headlessGpu-selfcheck.mjs calls this with an
 * explicit root, including a nonexistent one, as its own control case) -- multi-root search lives in
 * configureVulkanIcd/headlessGpuSkipReason, which call this once per icdRoots() candidate instead.
 */
export function findVulkanIcds(root = ICD_ROOT) {
    let entries = [];
    try { entries = fs.readdirSync(root); } catch { return []; }
    const out = [];
    for (const d of entries) for (const leaf of ICD_LEAVES) {
        const p = path.join(root, d, leaf);
        if (fs.existsSync(p)) out.push(p);
    }
    return out.sort();
}

/** Every ICD manifest across every root a Playwright install might use, first non-empty root wins. */
function findVulkanIcdsAnyRoot() {
    for (const root of icdRoots()) { const found = findVulkanIcds(root); if (found.length) return found; }
    return [];
}

/**
 * Point Dawn at a driver, unless the environment already chose one.
 *
 * AN EXPLICIT VK_ICD_FILENAMES IS NEVER OVERRIDDEN. Somebody who set it meant it -- a real GPU, a different
 * SwiftShader, a debug driver -- and a helper that silently redirected them to Chromium's copy would make
 * every result a fact about a driver they did not pick.
 */
export function configureVulkanIcd(root) {
    if (process.env.VK_ICD_FILENAMES) return { path: process.env.VK_ICD_FILENAMES, chosen: false, found: [] };
    const found = root != null ? findVulkanIcds(root) : findVulkanIcdsAnyRoot();
    if (!found.length) return { path: "", chosen: false, found };
    process.env.VK_ICD_FILENAMES = found[0];
    return { path: found[0], chosen: true, found };
}

/**
 * Round 19's probe (the denoiser arc, section 64) -- ONE CONSOLE CAN RUN ANOTHER node-webgpu. SWEK_WEBGPU names a package
 * directory (the one holding its package.json and index.js), tried BEFORE the list, so the rig can time a newer package beside
 * the pinned one without replacing its global install. A name that does not resolve is refused, never passed over: a run
 * that asked for 0.6.2 and quietly measured the global 0.6.0 would put one package's numbers under the other's name.
 */
export const WEBGPU_ENV = "SWEK_WEBGPU";

/**
 * 2026-12-23 -- EVERY INSTANCE A CALLER MAKES IS HELD UNTIL THE PROCESS ENDS. v4691 (below) held the helpers' own instance; the fifty-odd gates and commands that call `mod.create` themselves were told to keep theirs
 * reachable, and most wrote `const gpu = mod.create([])` with that in the comment. A local is not reachable after its last use: V8 may collect it while the function still runs. render/snowCoarse-selfcheck crashed in
 * 6 of 12 runs that way (SIGSEGV, SIGABRT "The futex facility returned an unexpected error code", one hang) and in 0 of 12 with the instance on globalThis. So the module handed out keeps what it makes, and no caller has to
 * remember. SWEK_GPU_INSTANCE_PER_CALL=1 lets go again, for the gate's control.
 */
const HELD = [], HOLDING = new Map();
function holding(mod) {
    if (process.env.SWEK_GPU_INSTANCE_PER_CALL === "1") return mod;
    if (!HOLDING.has(mod)) HOLDING.set(mod, { ...mod, create: (...a) => { const g = mod.create(...a); HELD.push(g); return g; } });
    return HOLDING.get(mod);
}

/** Resolve node-webgpu the way the tree resolves playwright: a list, in order, and report which one answered. */
export function resolveWebgpu(requireFn, env = process.env) {
    const req = requireFn || createRequire(import.meta.url);
    if (env[WEBGPU_ENV]) {
        // an absolute path only: a relative one resolves against each process's own working directory, and the denoiser's
        // children run from the engine root -- so a parent and its children could load two packages (review of section 64)
        if (!path.isAbsolute(env[WEBGPU_ENV])) return { mod: null, from: "", refused: `${WEBGPU_ENV}=${env[WEBGPU_ENV]} is not an absolute path; give the package directory in full` };
        const m = path.join(env[WEBGPU_ENV], "index.js");
        try { const mod = req(m); if (mod && typeof mod.create === "function") return { mod: holding(mod), from: m }; } catch { /* refused below */ }
        return { mod: null, from: "", refused: `${WEBGPU_ENV}=${env[WEBGPU_ENV]} holds no node-webgpu package (tried ${m}); unset it to use the list` };
    }
    for (const m of WEBGPU_PATHS) {
        try { const mod = req(m); if (mod && typeof mod.create === "function") return { mod: holding(mod), from: m }; }
        catch { /* next */ }
    }
    return { mod: null, from: "" };
}

/**
 * The package `from` resolved to (resolveWebgpu's `from`): its directory, its version, the directory dawn.node sits in for
 * this platform, and whether a DXC ships beside it. Resolved to a FILE first: section 52's gate took dawn.node's directory as
 * path.dirname(from), which for the bare specifier "webgpu" is "." -- right only where the global install answered.
 * node-webgpu 0.6.2 is the first to ship dxcompiler.dll beside its win32 dawn.node, with a Dawn that loads it (section 64).
 */
export function webgpuPackage(from, requireFn, { platform = process.platform, arch = process.arch, exists = fs.existsSync, read = (f) => fs.readFileSync(f, "utf8") } = {}) {
    if (!from) return null;
    const req = requireFn || createRequire(import.meta.url);
    let file; try { file = req.resolve(from); } catch { return null; }
    const dir = path.dirname(file);
    let version = null; try { const j = JSON.parse(read(path.join(dir, "package.json"))); if (j.name === "webgpu") version = j.version; } catch {}
    const dawnDir = path.join(dir, "dist", `${platform}-${arch}`);
    return { dir, version, dawnDir, dxcBeside: exists(path.join(dawnDir, "dxcompiler.dll")) };
}

/**
 * The flag that gives a native device an unrounded clock (the denoiser arc, section 61). Dawn rounds every timestamp query
 * down to a whole 65,536 ns unless its device toggle timestamp_quantization is off. Measured on SwiftShader here: every
 * timestamp's low 16 bits zero by default, and not with this flag. Round 17's native times were all whole multiples of
 * 65,536 ns on both of the rig's GPUs (section 60). Chrome launched with --enable-unsafe-webgpu does not round. A caller that
 * times passes on the device's clock hands this to mod.create(); a caller that does not leaves Dawn's default.
 */
export const FINE_CLOCK_FLAG = "disable-dawn-features=timestamp_quantization";

/** "0.6.2" >= "0.6.2": a version this cannot read as three numbers is not at least anything -- the safe side, FXC, below. */
export const versionAtLeast = (v, min) => {
    const a = String(v || "").split("."), b = String(min).split(".").map(Number);
    if (a.length !== 3 || !a.every((x) => /^\d+$/.test(x))) return false;
    for (let i = 0; i < 3; i++) if (Number(a[i]) !== b[i]) return Number(a[i]) > b[i];
    return true;
};

/**
 * Round 19 (the denoiser arc, section 66) -- THE COMPILER A NATIVE RUN ON WINDOWS WILL USE, READ OFF THE PACKAGE. The adapter cannot
 * say: on 0.6.2 its description is "D3D12 driver version ..." under either compiler. Only Dawn's shader dump says what ran, and
 * only a child process can read it (section 52), so the gates that choose which sets to build natively ask this, and the
 * compile gate -- which reads every child's dump -- holds this prediction to the dump in the same run. "DXC" needs win32, a
 * package that ships dxcompiler.dll beside dawn.node AND is 0.6.2 or later (0.6.0's and 0.6.1's Dawn forces use_dxc off,
 * whatever DLL sits there -- section 64), and no flag that disables use_dxc. Any other win32 package is "FXC". Off win32 there
 * is no D3D compiler: null. Not caught here: an adapter below shader model 6.0, where Dawn forces FXC; neither rig GPU is one,
 * and the compile gate's dump row is what would say so.
 */
export function nativeCompiler({ pkg = null, platform = process.platform, flags = [] } = {}) {
    if (platform !== "win32") return null;
    const off = flags.some((f) => /^disable-dawn-features=/.test(f) && f.slice(f.indexOf("=") + 1).split(",").includes("use_dxc"));
    return pkg && pkg.dxcBeside && versionAtLeast(pkg.version, "0.6.2") && !off ? "DXC" : "FXC";
}

/**
 * Round 19 (section 66) -- A NATIVE GATE NAMES ITS ADAPTER WHERE tools/ship/realGpuRun.mjs READS ADAPTERS. realGpuRun takes adapter
 * names only from the SWEK_ADAPTER_LOG records, which the browser harness and denoiseTiming's native ladder wrote, so the
 * GTX 1080's 0.6.2 compile run -- whose native half ran on the GPU's own clock -- reported "NO ADAPTER WAS SEEN" because
 * Chrome did not run on that box (section 65). This prints the adapter as a measured ("----") line, which realGpuRun keeps,
 * and appends the record the harness writes, keyed by the gate's path relative to the engine root. `software` is the
 * adapter's own fallback flag where Dawn gives one, else the name -- an explicit boolean, because realGpuRun calls a record
 * without one software.
 */
/**
 * v4871+ -- rig-adapter-features-probe: what an adapter OFFERS, beside what it is. A kernel round that wants half precision or
 * subgroups (the backlog's denoise-f16-intel and denoise-subgroup-reduction) has first to know whether the GPU exposes them to
 * WebGPU at all, natively and in Chrome, and no rig report recorded it. ADAPTER_LIMITS are the limits those rounds read first;
 * webgpuHarness.mjs passes this list into the page, so both halves of a run record the same names.
 */
export const ADAPTER_LIMITS = Object.freeze(["maxComputeWorkgroupStorageSize", "maxComputeInvocationsPerWorkgroup", "maxComputeWorkgroupSizeX",
    "maxStorageBufferBindingSize", "maxUniformBufferBindingSize", "maxBufferSize", "maxStorageBuffersPerShaderStage"]);
/** An adapter's features (sorted names), ADAPTER_LIMITS' values and its subgroup sizes where its info has them; null for what it does not expose. */
export function adapterCaps(adapter, limits = ADAPTER_LIMITS) {
    const f = adapter && adapter.features, l = adapter && adapter.limits, info = (adapter && adapter.info) || {};
    const num = (v) => (typeof v === "number" ? v : typeof v === "bigint" ? Number(v) : null);
    return { features: f && typeof f[Symbol.iterator] === "function" ? [...f].map(String).sort() : null,
             limits: l ? Object.fromEntries(limits.map((k) => [k, num(l[k])])) : null,
             subgroups: num(info.subgroupMinSize) != null || num(info.subgroupMaxSize) != null ? { min: num(info.subgroupMinSize), max: num(info.subgroupMaxSize) } : null };
}

export function noteNativeAdapter(adapter, { gate = process.argv[1] || "", compiler = null, env = process.env, append = fs.appendFileSync, say = console.log, hints = /swiftshader|llvmpipe|softwarerasterizer|microsoft basic render|lavapipe|warp/i } = {}) {
    const i = adapter?.info || {}, name = [i.vendor, i.architecture, i.description].filter(Boolean).join(" / ") || "unnamed";
    const fallback = adapter && "isFallbackAdapter" in adapter ? adapter.isFallbackAdapter === true : (i.isFallbackAdapter === true);
    const software = fallback || hints.test(name);
    say(`  ----  native adapter: ${name} (${software ? "SOFTWARE" : "hardware"})` + (compiler ? `; compiler, from the package: ${compiler}` : ""));
    if (env.SWEK_ADAPTER_LOG) {
        const eng = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
        try {
            append(env.SWEK_ADAPTER_LOG, JSON.stringify({ gate: path.relative(eng, path.resolve(gate)).replace(/\\/g, "/"),
                adapter: { vendor: i.vendor || null, architecture: i.architecture || null, description: i.description || null, caps: adapterCaps(adapter) },
                software, launchArgs: ["node-webgpu (native)"] }) + "\n");
        } catch { /* the line above is the record a reader sees; the log is realGpuRun's convenience */ }
    }
    return { name, software };
}

/**
 * Why a caller cannot run, or null when it can. Two independent facts reported on their own evidence rather
 * than collapsed into one guess -- browserSkipReason's rule, for the same reason it exists there.
 *
 * v4616 -- *** THE VULKAN-DRIVER REQUIREMENT WAS APPLIED TO EVERY PLATFORM, AND IT ONLY HOLDS ON ONE OF
 * THEM. *** Measured directly on Keith's Windows rig: mod.create([]).requestAdapter() with NO Vulkan ICD
 * configured anywhere and VK_ICD_FILENAMES unset returns a REAL adapter and a REAL device. Dawn's default
 * backend on win32 is D3D12 (macOS: Metal); neither needs SwiftShader or a Vulkan manifest at all -- that
 * whole discovery mechanism exists because Linux Dawn has ONLY a Vulkan backend, and most Linux CI/sandbox
 * boxes have no real Vulkan-capable driver, which is exactly what the SwiftShader software fallback answers.
 * So this function was refusing to even attempt requestAdapter() on Windows, based on a requirement Windows
 * does not have. The refusal is now Linux-only; win32 and darwin trust node-webgpu's own default adapter
 * selection rather than second-guessing it with a Linux-shaped check.
 */
export function headlessGpuSkipReason(requireFn, env = process.env) {
    const { mod, refused } = resolveWebgpu(requireFn, env);
    if (refused) return refused;
    if (!mod) {
        const icds = process.platform === "linux" ? findVulkanIcdsAnyRoot() : [];
        if (icds.length) return "node-webgpu is not installed here -- `npm i -g webgpu` (a Vulkan ICD IS present at " + icds[0] + ")";
        return "node-webgpu did not resolve (tried: " + WEBGPU_PATHS.join(", ") + ")" +
               (process.platform === "linux" ? ", and no Vulkan ICD was found under " + icdRoots().join(", ") + " either" : "");
    }
    if (process.platform !== "linux") return null;   // D3D12 (win32) and Metal (darwin) need no ICD at all
    const icds = findVulkanIcdsAnyRoot();
    if (!icds.length && !process.env.VK_ICD_FILENAMES)
        return "node-webgpu resolved but there is no Vulkan driver: no " + ICD_LEAVES.join(" or ") + " under " +
               icdRoots().join(", ") + " and VK_ICD_FILENAMES is unset. Dawn will report 'Found no drivers!'";
    return null;
}

/**
 * *** THE ONLY SAFE WAY TO END A PROCESS THAT TOUCHED A DEVICE. *** See THE HAZARD above: a natural exit
 * aborts with 134 after the work is already correct. Explicit exit skips Dawn's teardown race entirely.
 *
 * It takes the code the caller decided on, so it can never turn a real failure into a success.
 */
export function exitCleanly(code) {
    process.exit(code);
}

export const EXIT_HAZARD = Object.freeze({
    signal: "SIGABRT or SIGSEGV -- NOT STABLE, both observed", code: 134,
    message: "terminate called after throwing an instance of 'std::system_error'  what(): Invalid argument",
    condition: "a GPUDevice is still REACHABLE when the process exits, and the instance it came from is not (2026-12-23: 40 of 40 against 0 of 40 with the instance held, which resolveWebgpu now does)",
    signalVaries: "a sabotage run produced SIGSEGV where the clean run produced SIGABRT, so a check may only assert a non-zero exit",
    // 2026-12-26: a driver's habit, so a claim about the boxes it was seen on. headlessGpu-selfcheck asserts the crash on `seenOn` and reads it out elsewhere; exitCleanly() and the held instance are asserted everywhere.
    seenOn: Object.freeze(["linux"]),
    notSeen: Object.freeze({ win32: "D3D12, node-webgpu 0.6.2, a GTX 1080, node 24.15: status 0 on 2026-12-24, and in all five attempts on 2026-12-26" }),
    notMerely: "requesting a device -- an adapter alone is fine, and a device that goes out of scope is fine",
    afterWorkCompletes: true,
    worstReading: "stdout says PASS while the process aborted -- the failure looks like good news",
    measured: Object.freeze([
        Object.freeze({ shape: "adapter only, module scope", exit: 0 }),
        Object.freeze({ shape: "device held at module scope", exit: 134 }),
        Object.freeze({ shape: "device function-local, released", exit: 0 }),
        Object.freeze({ shape: "device + buffer local, destroyed", exit: 0 }),
    ]),
    harnessIsSafeByConstruction: "runWgslComputeNative keeps its device local, so it never reaches exit holding one",
    mitigationForHolders: "exitCleanly(code), for a caller that keeps a device alive across many dispatches",
    firstDraftWasWrong: "the header claimed any natural exit aborted; the gate's natural-exit child returned 0 and the claim had to be narrowed to reachability",
});

/**
 * PAPERWORK, because v4291 spent a whole round on a licence claim nobody had checked.
 *
 * *** SwiftShader IS NOT VENDORED AND IS NOT REDISTRIBUTED. *** The tree points VK_ICD_FILENAMES at the copy
 * that already arrived inside the Playwright browser bundle it downloads. Nothing is copied into this
 * repository, so this adds a RUNTIME dependency on a file the box already has and no distribution obligation
 * that Playwright was not already carrying.
 */
export const LICENCES = Object.freeze({
    // v4856 -- THE PIN MOVES TO 0.6.2 (render/learned-denoiser-preregistration.md section 70): section 69's native sweep held
    // here and on both rig GPUs, no gate worse on 0.6.2 and five the pin had red made green. 0.6.2 ships Microsoft's DXC beside
    // dawn.node on win32 -- its own licence, read from the package, below. Still installed by npm, never copied here.
    nodeWebgpu: Object.freeze({ npm: "webgpu", version: "0.6.2", repo: "dawn-gpu/node-webgpu", licence: "MIT",
                                read: "node_modules/webgpu/package.json + LICENSE.md", vendored: false }),
    dxc: Object.freeze({ licence: "NCSA", what: "LLVM Release License (University of Illinois/NCSA), with third-party notices",
                         shipped: "inside node-webgpu 0.6.2, dist/win32-*/dxcompiler.dll beside dawn.node, with dxcompiler-LICENSE.TXT and dxcompiler-ThirdPartyNotices.txt",
                         vendored: false, obligation: "none new here -- the notices travel inside the npm package that carries the DLL; nothing is copied into this repository" }),
    swiftShader: Object.freeze({ licence: "Apache-2.0", vendored: false,
                                 source: "shipped inside the Playwright chromium bundle as libvk_swiftshader.so",
                                 obligation: "none new -- the file is Playwright's, reached by path, never copied here" }),
    note: "the round takes NO new redistributable component; it takes one npm package and one environment variable",
});

export const MEASURED = Object.freeze({
    adapter: "google/swiftshader", driver: "SwiftShader driver 5.0.0",
    chromiumPerCallMs: Object.freeze([620, 272, 212]),
    nativeColdProcessMs: Object.freeze([100, 97, 112]),
    nativeInitMs: 6,
    nativePerDispatchMs: Object.freeze([18, 13, 11, 11, 12]),
    agreementShader: "physics/render/pathTracerWgsl.mjs lcgWgsl(), unmodified",
    agreement: Object.freeze({ states: "512/512", brackets: "512/512", doubleRounding: "512/512" }),
    whatIsTimed: "process and harness overhead, not GPU work -- the adapter is a software rasteriser either way",
});

/**
 * Compile and run one WGSL compute shader natively; return `outCount` f32 values from binding 0.
 *
 * DELIBERATELY THE SAME SHAPE AS webgpuHarness.runWgslCompute -- same options, same returned fields -- so a
 * gate can be moved from one backend to the other by changing the import and nothing else, and so the two can
 * be run side by side against the same inputs, which is what the gate does.
 */
/**
 * A storage input as whole 32-bit words: any ArrayBuffer or typed array, its byte length padded up to a
 * multiple of 4 (WebGPU refuses an odd-sized buffer, and a Uint16Array of odd length is one). The padding is
 * zero and sits past the last real element, where a shader that indexes correctly never reads.
 */
/**
 * *** v4572 -- THE VALUE AN UNTOUCHED READ-BACK CARRIES, so that "nothing ran" and "it wrote zeros" stop
 * being the same reading. *** -999999 is outside every range this corpus computes (the widest is the path
 * tracer's coverage buffer) and is exactly representable in f32, so an equality test against it is not a
 * tolerance. The browser harness fills with the same number; the two must agree or a liveness failure would
 * read as a divergence.
 */
/**
 * v4896 -- A READING FOR THE REAL-HARDWARE REPORT, NOT A VERDICT.
 *
 * tools/ship/realGpuRun.mjs keeps each gate's FAIL rows and its "----" measured lines, and drops the PASS rows -- so a kernel that agrees with its twin
 * to 1e-7 on one adapter and 9e-4 on another (limit 1e-3) reads as the same green tick twice, and the 9e-4 is the one worth knowing about. This prints
 * the worst difference, its limit and the MARGIN between them as a measured line, with the adapter's name on it, so a D3D12 run of the snow stack
 * (and any other adapter's) lands in the report as numbers a person can compare. The TAA resolve's frame size was read as 1/(1/24) = 23.999998 on D3D12 and
 * cut to 23; that run had one number, "1.00e+6", and nothing before it to compare with. These lines are what comes before.
 * It judges nothing: the gate's own ok() row still decides pass or fail.
 */
export function readingLine(name, worst, limit, n, adapter) {
    const f = (v) => (typeof v === "number" && Number.isFinite(v) ? v.toExponential(2) : String(v));
    const margin = typeof worst === "number" && typeof limit === "number" && worst > 0 && Number.isFinite(worst) ? `, margin ${(limit / worst).toFixed(1)}x` : "";
    return `  ----  reading ${name}: worst ${f(worst)} against a limit of ${f(limit)}${margin}${n != null ? ` over ${n} values` : ""}, adapter ${adapter || "?"}`;
}
export function reading(name, worst, limit, n, adapter) { const l = readingLine(name, worst, limit, n, adapter); console.log(l); return l; }

export const LIVENESS_SENTINEL = -999999;

export function storageWords(data) {
    const u8 = data instanceof ArrayBuffer ? new Uint8Array(data)
             : ArrayBuffer.isView(data) ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength)
             : null;
    if (!u8) throw new Error("headlessGpu: a storage input must be an ArrayBuffer or a typed array");
    const padded = Math.max(4, Math.ceil(u8.byteLength / 4) * 4);
    const out = new Uint8Array(padded);
    out.set(u8);
    return new Uint32Array(out.buffer);
}

/**
 * *** v4691 -- ONE DAWN INSTANCE PER PROCESS, NOT ONE PER CALL. *** Both helpers used to call mod.create([]) on
 * every run and drop the instance when they returned, so a process that made several calls carried several
 * unreachable instances, each torn down whenever V8 happened to FINALIZE it -- possibly while a later call's
 * device was mid-read-back. That is bloomFusedTexture-selfcheck on Keith's rig: 0xC0000005 (access violation)
 * every run, in section 3, its fifth native call and the one that fills 4,096 texels -- enough allocation to
 * trigger a collection by itself. This box never crashed in the gate, but tools/ship/textureInProbe.mjs forces
 * the collection after each of the gate's calls (its `order-gc` mode) and reproduces it: SIGSEGV or SIGABRT
 * ("The futex facility returned an unexpected error code") in the texture-input call's map read-back.
 * MEASURED, five runs each in that mode: per-call instances 5 of 5 crashed; destroying every resource AND the
 * device before returning, instances still per call, 5 of 5 crashed -- so the live device is not what the
 * finalizer breaks; one shared instance, 0 of 5, with or without that teardown, which is why there is none.
 *
 * Keeping the instance reachable is not EXIT_HAZARD's shape: that is a DEVICE reachable at exit. Adapters and
 * devices stay per call and function-local, so harnessIsSafeByConstruction still holds, and a natural exit with
 * the cached instance alive returned 0 in 5 of 5 here.
 *
 * SWEK_GPU_INSTANCE_PER_CALL=1 restores the old per-call instance. It exists for one reader: headlessGpu-selfcheck's
 * section 4b runs the probe both ways, so the shared instance is watched preventing the crash, not assumed to.
 */
const INSTANCES = new Map();
function instanceFor(mod) {
    if (process.env.SWEK_GPU_INSTANCE_PER_CALL === "1") return mod.create([]);
    if (!INSTANCES.has(mod)) INSTANCES.set(mod, mod.create([]));
    return INSTANCES.get(mod);
}

export async function runWgslComputeNative({ code, entryPoint = "main", outCount, uniforms = null,
                                             workgroups = 1, compileOnly = false, requireFn = null,
                                             inputs = null, outInit = null, texture = null,
                                             outBinding = 0, uniformBinding = 1, features = [] } = {}) {
    const skip = headlessGpuSkipReason(requireFn);
    if (skip) return { ok: false, skipped: true, reason: skip, values: [], errors: [] };
    const icd = configureVulkanIcd();
    const { mod, from } = resolveWebgpu(requireFn);

    try {
        const gpu = instanceFor(mod);
        const adapter = await gpu.requestAdapter();
        if (!adapter) return { ok: false, skipped: false, reason: "requestAdapter() returned null with ICD " + icd.path, values: [], errors: [] };
        const info = adapter.info || {};
        const meta = { from, icd: icd.path,
                       adapter: { vendor: info.vendor || null, architecture: info.architecture || null,
                                  description: info.description || null } };
        // features (round 40: "subgroups"): requested of the device; one the adapter lacks is a skip, by name, not a failure
        const lacking = features.filter((f) => !adapter.features.has(f));
        if (lacking.length) return { ok: false, skipped: true, reason: `the adapter has no ${lacking.join(", ")}`, values: [], errors: [], ...meta };
        const dev = await adapter.requestDevice(features.length ? { requiredFeatures: features } : undefined);
        meta.subgroups = features.includes("subgroups") ? { min: info.subgroupMinSize ?? null, max: info.subgroupMaxSize ?? null } : null;

        const shader = dev.createShaderModule({ code });
        // getCompilationInfo is how a WGSL error becomes a REPORT rather than a crash, same as the browser path.
        const ci = await shader.getCompilationInfo();
        const errors = ci.messages.filter((m) => m.type === "error").map((m) => `${m.lineNum}:${m.linePos} ${m.message}`);
        if (errors.length) return { ok: false, skipped: false, reason: "WGSL did not compile", errors, values: [], ...meta };
        if (compileOnly) return { ok: true, skipped: false, values: [], errors: [], compiledOnly: true, ...meta };

        const G = mod.globals || globalThis;
        const U = G.GPUBufferUsage || globalThis.GPUBufferUsage;
        const M = G.GPUMapMode || globalThis.GPUMapMode;
        const TU = G.GPUTextureUsage || globalThis.GPUTextureUsage;
        const bytes = outCount * 4;
        const outBuf = dev.createBuffer({ size: bytes, usage: U.STORAGE | U.COPY_SRC | U.COPY_DST });
        // v4465 -- `outInit`: the out buffer's starting contents, for a kernel that works IN PLACE on binding 0 (the
        // XPBD solve relaxes the prediction it is handed). Same option on the browser harness, same signature.
        // *** v4572 -- AND WHEN THE CALLER SUPPLIES NONE, THE FILL IS A SENTINEL RATHER THAN ZEROS. *** A
        // zero-filled read-back is indistinguishable from a kernel that wrote zeros, so "the buffer is still
        // as created" was not a question this harness could answer. LIVENESS_SENTINEL is a value no kernel
        // here produces, and `wroteNothing` below reports a run that left every word of it intact.
        if (outInit) dev.queue.writeBuffer(outBuf, 0, storageWords(outInit).subarray(0, outCount));
        else dev.queue.writeBuffer(outBuf, 0, new Float32Array(outCount).fill(LIVENESS_SENTINEL));
        const readBuf = dev.createBuffer({ size: bytes, usage: U.COPY_DST | U.MAP_READ });
        const entries = [{ binding: outBinding, resource: { buffer: outBuf } }];
        let uniBuf = null;
        if (uniforms) {
            uniBuf = dev.createBuffer({ size: Math.max(16, uniforms.length * 4), usage: U.UNIFORM | U.COPY_DST });
            dev.queue.writeBuffer(uniBuf, 0, new Float32Array(uniforms));
            entries.push({ binding: uniformBinding, resource: { buffer: uniBuf } });
        }
        // v4457 -- READ-ONLY STORAGE INPUTS, so a probe can read the bytes a texture would hold. The Slug gate
        // hands the atlas's own Uint16Arrays in here and unpacks halves on the device; a uniform buffer could not
        // carry them (64 KiB minimum limit, 16-byte array stride) and a texture path would need a second decoder.
        const inBufs = [];
        for (const inp of inputs || []) {
            const words = storageWords(inp.data);
            const b = dev.createBuffer({ size: words.byteLength, usage: U.STORAGE | U.COPY_DST });
            dev.queue.writeBuffer(b, 0, words);
            entries.push({ binding: inp.binding, resource: { buffer: b } });
            inBufs.push(b);
        }
        let tex = null;
        if (texture) {
            const { width, height, data, binding, format = "rgba16float" } = texture;
            if (format !== "rgba16float") throw new Error("headlessGpu: runWgslComputeNative texture only supports rgba16float today (got " + format + ")");
            const half = new Uint16Array(width * height * 4);
            for (let i = 0; i < half.length; i++) half[i] = doubleToHalf(data[i] || 0);
            tex = dev.createTexture({ size: [width, height], format, usage: TU.TEXTURE_BINDING | TU.COPY_DST });
            dev.queue.writeTexture({ texture: tex }, half, { bytesPerRow: width * 8 }, [width, height]);
            entries.push({ binding, resource: tex.createView() });
        }

        // *** v4572 -- EVERYTHING FROM HERE IS INSIDE A VALIDATION ERROR SCOPE, AND THE REASON IS THE WORST
        // KIND OF PASS. *** Until this round a bind group the device REJECTED cost nothing: createBindGroup
        // returns an invalid object rather than throwing, the submit is dropped, the read-back is still the
        // zeros the buffer was created with, and this function returned { ok: true, errors: [] } beside them.
        // MEASURED at v4572: a kernel that must write src + 7 everywhere, run with its input bound where the
        // code declares read_write, returned ok:true and eight zeros on BOTH harnesses -- and
        // wgslCorpus.compare scored it { n: 8, same: 8, identical: true }. The corpus's headline claim, "no
        // divergence anywhere", is satisfiable by a kernel that never ran on either side. Two backends
        // agreeing because neither did anything is v4402's fault sitting inside the instrument this tree
        // uses to prove parity.
        dev.pushErrorScope("validation");
        const pipe = dev.createComputePipeline({ layout: "auto", compute: { module: shader, entryPoint } });
        const bind = dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries });
        const enc = dev.createCommandEncoder();
        const cp = enc.beginComputePass();
        // v4470 -- `workgroups` may be [x, y, z] for a 2-D kernel (the brain's MLP layer dispatches (nOut/8, batch/8)).
        cp.setPipeline(pipe); cp.setBindGroup(0, bind); cp.dispatchWorkgroups(...(Array.isArray(workgroups) ? workgroups : [workgroups])); cp.end();
        enc.copyBufferToBuffer(outBuf, 0, readBuf, 0, bytes);
        dev.queue.submit([enc.finish()]);
        const validation = await dev.popErrorScope();
        if (validation) {
            outBuf.destroy(); readBuf.destroy(); uniBuf?.destroy();
            for (const b of inBufs) b.destroy();
            return { ok: false, skipped: false, values: [], ...meta,
                     reason: "the device REJECTED this run -- an empty read-back is not a measurement",
                     errors: [String(validation.message || validation).slice(0, 300)] };
        }
        await readBuf.mapAsync(M.READ);
        const values = Array.from(new Float32Array(readBuf.getMappedRange()));
        readBuf.unmap();
        outBuf.destroy(); readBuf.destroy(); uniBuf?.destroy(); tex?.destroy();
        for (const b of inBufs) b.destroy();
        const wroteNothing = !outInit && outCount > 0 && values.every((v) => v === LIVENESS_SENTINEL);
        return { ok: true, skipped: false, values, errors: [], wroteNothing, ...meta };
    } catch (e) {
        return { ok: false, skipped: false, reason: "headlessGpu error: " + String(e).slice(0, 200), values: [], errors: [] };
    }
}

// ================================================================================================
// THE TEXTURE PATH, WHICH v4292 LEFT OUT AND v4294 HAD TO RECORD AS A HOLE
// ================================================================================================
//
// *** THE CROSS-BACKEND CORPUS COVERED SEVEN SHADERS AND NOT ONE OF THEM WROTE A TEXTURE. *** 41,656 floats of
// agreement, all of it through storage BUFFERS, while the one shader in the tree that writes a storage TEXTURE
// sat in wgslCorpus.EXCLUDED with "there is nothing to compare against" as its reason.
//
// That is the worst place to have no evidence. v4287 measured what storage-texture FORMAT handling does when
// it goes wrong: rgba8unorm clamped a peak of 1.7480 to 1.0000 and destroyed all 181 samples above 1, and the
// resulting image looked like a bloom that had simply never happened. Format and padding bugs do not announce
// themselves; they produce a plausible picture.
//
// TWO THINGS HERE ARE ARITHMETIC IN THE READER RATHER THAN THE SHADER, and both are copied deliberately from
// webgpuHarness.runWgslComputeToTexture rather than reinvented, because a second decoder that disagreed with
// the first would make every comparison a fact about the two readers:
//
//   ROW PADDING. copyTextureToBuffer pads every row up to a 256-byte multiple and the padding is not pixels.
//   Read flat, the image shears a few texels per row -- which looks exactly like a shader bug.
//   HALF FLOAT. rgba16float is 16 bits per channel with a 5-bit exponent and a 10-bit mantissa, and Node has
//   no native reader for it.
"use strict";

/** rgba16float bits -> double. The browser harness's decoder, character for character. */
export function halfToDouble(u) {
    const s = (u & 0x8000) ? -1 : 1, e = (u >> 10) & 0x1f, m = u & 0x3ff;
    if (e === 0) return s * Math.pow(2, -14) * (m / 1024);
    if (e === 31) return m ? NaN : s * Infinity;
    return s * Math.pow(2, e - 15) * (1 + m / 1024);
}

/** double -> rgba16float bits, for uploading a sampled input. Also the browser harness's, unchanged. */
export function doubleToHalf(v) {
    if (!isFinite(v)) return v > 0 ? 0x7c00 : 0xfc00;
    const s = v < 0 ? 0x8000 : 0; v = Math.abs(v);
    if (v === 0) return s;
    const e = Math.floor(Math.log2(v));
    if (e < -14) return s | Math.round(v / Math.pow(2, -24));
    if (e > 15) return s | 0x7c00;
    const m = Math.round((v / Math.pow(2, e) - 1) * 1024);
    // a mantissa that rounds up to 1024 carries into the exponent (0.4999924 is 0.5, not 0.25); at the top it reaches 0x7c00, which is infinity, as the format does
    if (m === 1024) return e + 1 > 15 ? s | 0x7c00 : s | ((e + 16) << 10);
    return s | ((e + 15) << 10) | m;
}

export const BYTES_PER_TEXEL = Object.freeze({ rgba16float: 8, rgba8unorm: 4 });
export const paddedBytesPerRow = (n, format) =>
    Math.ceil(n * (BYTES_PER_TEXEL[format] || 4) / 256) * 256;

/**
 * Run a compute shader that writes a storage texture at binding 0, and read it back as RGBA floats.
 *
 * Deliberately the same signature and the same returned fields as
 * webgpuHarness.runWgslComputeToTexture, for the reason the buffer version gives: a corpus can only
 * exist if the two harnesses take the same options.
 */
export async function runWgslComputeToTextureNative({ code, entryPoint = "main", n = 64,
                                                      format = "rgba16float", uniforms = null,
                                                      workgroups = 1, inputTexel = null,
                                                      requireFn = null, trace = null } = {}) {
    const skip = headlessGpuSkipReason(requireFn);
    if (skip) return { ok: false, skipped: true, reason: skip, pixels: null };
    const icd = configureVulkanIcd();
    const { mod, from } = resolveWebgpu(requireFn);
    // v4691 -- `trace` names each native step BEFORE it is taken, so a process that dies inside Dawn says where.
    // tools/ship/textureInProbe.mjs passes one that writes synchronously; a buffered line is lost in a native crash.
    const step = (s) => { if (trace) trace(s); };

    try {
        step("create instance");
        const gpu = instanceFor(mod);
        const adapter = await gpu.requestAdapter();
        if (!adapter) return { ok: false, skipped: false, reason: "requestAdapter() returned null with ICD " + icd.path, pixels: null };
        const info = adapter.info || {};
        const meta = { from, icd: icd.path,
                       adapter: { vendor: info.vendor || null, architecture: info.architecture || null,
                                  description: info.description || null } };
        step("request device");
        const dev = await adapter.requestDevice();
        const G = mod.globals || globalThis;
        const TU = G.GPUTextureUsage || globalThis.GPUTextureUsage;
        const BU = G.GPUBufferUsage || globalThis.GPUBufferUsage;
        const MM = G.GPUMapMode || globalThis.GPUMapMode;

        step("compile shader");
        const shader = dev.createShaderModule({ code });
        const ci = await shader.getCompilationInfo();
        const errors = ci.messages.filter((m) => m.type === "error").map((m) => `${m.lineNum}:${m.linePos} ${m.message}`);
        if (errors.length) return { ok: false, skipped: false, reason: "WGSL did not compile", errors, pixels: null, ...meta };

        const tex = dev.createTexture({ size: [n, n], format,
            usage: TU.STORAGE_BINDING | TU.COPY_SRC });
        const bytesPerRow = paddedBytesPerRow(n, format);
        const readBuf = dev.createBuffer({ size: bytesPerRow * n, usage: BU.COPY_DST | BU.MAP_READ });

        const entries = [{ binding: 0, resource: tex.createView() }];
        if (inputTexel) {
            step("fill input texels");
            const u = new Uint16Array(n * n * 4);
            for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
                const p = inputTexel(x, y, n);
                for (let c = 0; c < 4; c++) u[(y * n + x) * 4 + c] = doubleToHalf(p[c]);
            }
            step("create input texture");
            const src = dev.createTexture({ size: [n, n], format: "rgba16float",
                usage: TU.TEXTURE_BINDING | TU.COPY_DST });
            step("upload input texture");
            dev.queue.writeTexture({ texture: src }, u, { bytesPerRow: n * 8 }, [n, n]);
            entries.push({ binding: 2, resource: src.createView() });
        }
        if (uniforms) {
            const ub = dev.createBuffer({ size: Math.max(16, uniforms.length * 4), usage: BU.UNIFORM | BU.COPY_DST });
            dev.queue.writeBuffer(ub, 0, new Float32Array(uniforms));
            entries.push({ binding: 1, resource: { buffer: ub } });
        }

        // *** v4572 -- THE TEXTURE PATH TAKES THE SAME SCOPE, FOR THE SAME REASON. *** See the buffer
        // path above: a rejected bind group returned ok:true beside a read-back nobody wrote. *** Until this round a bind group the device REJECTED cost nothing: createBindGroup
        // returns an invalid object rather than throwing, the submit is dropped, the read-back is still the
        // zeros the buffer was created with, and this function returned { ok: true, errors: [] } beside them.
        // MEASURED at v4572: a kernel that must write src + 7 everywhere, run with its input bound where the
        // code declares read_write, returned ok:true and eight zeros on BOTH harnesses -- and
        // wgslCorpus.compare scored it { n: 8, same: 8, identical: true }. The corpus's headline claim, "no
        // divergence anywhere", is satisfiable by a kernel that never ran on either side. Two backends
        // agreeing because neither did anything is v4402's fault sitting inside the instrument this tree
        // uses to prove parity.
        dev.pushErrorScope("validation");
        step("create pipeline");
        const pipe = dev.createComputePipeline({ layout: "auto", compute: { module: shader, entryPoint } });
        step("create bind group");
        const bind = dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries });
        step("encode and submit");
        const enc = dev.createCommandEncoder();
        const cp = enc.beginComputePass();
        cp.setPipeline(pipe); cp.setBindGroup(0, bind); cp.dispatchWorkgroups(...(Array.isArray(workgroups) ? workgroups : [workgroups])); cp.end();
        enc.copyTextureToBuffer({ texture: tex }, { buffer: readBuf, bytesPerRow }, [n, n]);
        dev.queue.submit([enc.finish()]);
        step("wait for validation");
        const validation = await dev.popErrorScope();
        if (validation) {
            tex.destroy(); readBuf.destroy();
            return { ok: false, skipped: false, pixels: [], ...meta,
                     reason: "the device REJECTED this run -- an empty read-back is not a measurement",
                     errors: [String(validation.message || validation).slice(0, 300)] };
        }
        step("map read-back");
        await readBuf.mapAsync(MM.READ);
        const raw = new Uint8Array(readBuf.getMappedRange()).slice();
        readBuf.unmap();
        step("destroy");
        tex.destroy(); readBuf.destroy();
        step("decode");

        // ROW BY ROW. Reading the padding as pixels shears the image, which reads as a shader defect.
        const px = new Float32Array(n * n * 4);
        const dv = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
        for (let y = 0; y < n; y++) {
            const row = y * bytesPerRow;
            for (let x = 0; x < n; x++) for (let c = 0; c < 4; c++) {
                const o = (y * n + x) * 4 + c;
                px[o] = format === "rgba16float" ? halfToDouble(dv.getUint16(row + (x * 4 + c) * 2, true))
                                                 : raw[row + x * 4 + c] / 255;
            }
        }
        return { ok: true, skipped: false, pixels: px, format, bytesPerRow, errors: [], ...meta };
    } catch (e) {
        return { ok: false, skipped: false, reason: "headlessGpu texture error: " + String(e).slice(0, 200), pixels: null };
    }
}
