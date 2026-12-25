// WebGLEngine/tools/ship/playwrightResolve.mjs -- v3941
//
// ONE PLACE THAT KNOWS WHERE PLAYWRIGHT AND A HEADLESS SHELL LIVE ON A SANDBOX, because three gates each grew
// their own guess and two of the three guesses went stale on the same box.
//
// browserSafety-selfcheck.mjs's own header already fixed this once: "It printed 'no chromium at <SHELL>'
// whenever EITHER half was missing, and on this machine SHELL EXISTS while the playwright module does not --
// so the one line anybody reads to find out why the live gate did not run pointed at a file sitting right
// there." That fix was a LIST tried in order rather than one path, in that one file. It did not travel.
//
// *** MEASURED AT v3941, AUDITING githubPanelLive-selfcheck: this box's playwright resolves from
// /opt/node22/lib/node_modules/playwright -- A PATH IN NEITHER browserSafety'S LIST NOR mpmGpuPage'S SINGLE
// HARDCODED GUESS. *** browserSafety was silently skipping its live-page check here; mpmGpuPage was skipping
// too, and doing it with the EXACT MISATTRIBUTED MESSAGE its neighbour already named as the failure mode --
// "no chromium at SHELL" when the shell was present and only playwright was missing. Two more instances of a
// bug the tree had already caught once, because catching it once wrote a fix instead of a fact.
//
// THIS FILE IS THE FACT. Extend PLAYWRIGHT_PATHS here and every caller gets it; a fourth gate that copies the
// list instead of importing it is the same defect happening a fourth time.
//
// ---- *** v4484 -- AND THEN THIS FILE DID THE SAME THING, ONE EXPORT DOWN. *** ---------------------------------
//
// PLAYWRIGHT_PATHS is a LIST TRIED IN ORDER, because a single guess went stale. `HEADLESS_SHELL` was ONE
// HARDCODED PATH, on the line below it -- the exact shape this header calls "mpmGpuPage'S SINGLE HARDCODED
// GUESS" three paragraphs up. It named a Linux root, a Linux directory layout, and a PINNED BUILD NUMBER
// (1194), so it could not be true on a Windows or macOS box, and it stops being true on THIS box the day
// playwright ships build 1195.
//
// *** 96 GATES DEPEND ON IT. *** Every one reports "no headless shell" and counts the skip as a failure --
// on the one machine in this project that has a real GPU, which is the machine those gates exist to be run
// on. The device half of this tree has never been runnable there.
//
// AND FOUR GATES RE-SPELL THE PATH BY HAND rather than importing it -- ui/stageInfo-selfcheck.mjs,
// physics/blobarium-selfcheck.mjs, render/blobRecorder-selfcheck.mjs, render/holoAgree-selfcheck.mjs. That is
// "a fourth gate that copies the list instead of importing it", written in this header as a warning, having
// already happened four times underneath it. The gate beside this file counts them, so a fifth is a red.
//
// The shell is resolved the way playwright already was: roots tried in order (PLAYWRIGHT_BROWSERS_PATH first,
// which headlessGpu.mjs was ALREADY honouring for the Vulkan ICD in the same tree while this line did not),
// any build number rather than a pinned one, and the three platforms' directory layouts.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** Where a playwright install puts its browsers, most specific first. */
export function shellRoots(env = process.env, home = os.homedir()) {
    const out = [];
    if (env.PLAYWRIGHT_BROWSERS_PATH) out.push(env.PLAYWRIGHT_BROWSERS_PATH);
    out.push("/opt/pw-browsers");
    if (env.LOCALAPPDATA) out.push(path.join(env.LOCALAPPDATA, "ms-playwright"));
    if (home) {
        out.push(path.join(home, ".cache", "ms-playwright"));
        out.push(path.join(home, "Library", "Caches", "ms-playwright"));
        out.push(path.join(home, "AppData", "Local", "ms-playwright"));
    }
    return out;
}

/**
 * The executable inside a browser directory, per platform layout. The headless shell is preferred over the
 * full browser because that is what every caller was launching; both are listed because an install may carry
 * only one.
 *
 * v4617 -- *** "chrome-win" STOPPED BEING TRUE THE DAY CHROME-FOR-TESTING'S PACKAGING CHANGED, AND NOTHING
 * HERE NOTICED. *** Measured directly on Keith's Windows rig, Playwright chromium v1243: the full browser
 * unpacks to chrome-win64\chrome.exe (folder renamed, binary unchanged) and the headless shell unpacks to
 * chrome-headless-shell-win64\chrome-headless-shell.exe -- BOTH the folder AND the binary renamed, an entirely
 * different pattern from the Linux/macOS siblings that still share one folder-naming scheme with a differently
 * named binary inside. The old "chrome-win" leaves are kept, not replaced -- an older cached Playwright install
 * elsewhere in the tree's history may still carry the old layout, and this list has always been "every leaf
 * tried, in order" rather than "the current one".
 */
export const SHELL_LEAVES = Object.freeze([
    path.join("chrome-linux", "headless_shell"),
    path.join("chrome-win", "headless_shell.exe"),
    path.join("chrome-headless-shell-win64", "chrome-headless-shell.exe"),
    // v4778 rig run 4: and the SAME rename on Linux and macOS, which v4617 measured only on Windows. Playwright 1.63's
    // chromium_headless_shell-1243 unpacks on Linux to chrome-headless-shell-linux64/chrome-headless-shell (installed and
    // listed in this sandbox), so a Linux box with a current Playwright resolved an older build or nothing at all.
    path.join("chrome-headless-shell-linux64", "chrome-headless-shell"),
    path.join("chrome-headless-shell-mac-arm64", "chrome-headless-shell"),
    path.join("chrome-headless-shell-mac-x64", "chrome-headless-shell"),
    path.join("chrome-mac", "headless_shell"),
    path.join("chrome-linux", "chrome"),
    path.join("chrome-win", "chrome.exe"),
    path.join("chrome-win64", "chrome.exe"),
    path.join("chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"),
]);

/**
 * What the INSTALLED playwright says it will launch, or "" if there is no playwright or it has no browser
 * downloaded. Separate from resolvePlaywright because that returns the module and this asks it a question.
 */
export function askPlaywright(requireFn) {
    try {
        const { chromium } = resolvePlaywright(requireFn);
        if (!chromium || typeof chromium.executablePath !== "function") return "";
        return chromium.executablePath() || "";
    } catch { return ""; }        // a playwright with no browser downloaded throws rather than returning ""
}

/** A browser directory, with NO build number pinned -- 1194 was, and that is a date stamp on a constant. */
export const SHELL_DIR = /^chromium(_headless_shell)?-\d+$/;

// *** v4647 -- ONE SPELLING, FOR THE FIXTURES TOO, BECAUSE "IT IS ONLY A FIXTURE" IS HOW THE FOURTH COPY
// GETS IN. *** playwrightResolve-selfcheck asserts that NO FILE OUTSIDE THIS ONE spells a browser directory
// by hand, after four gates had quietly copied the list underneath a header warning about exactly that. The
// v4646 round then wrote two new gates whose INJECTED filesystems name "chromium_headless_shell-1243"
// directly -- fixtures, not real paths, and the rule caught them anyway. It was right to: a rule that
// exempts fixtures is a rule that cannot tell a fixture from a fifth copy, and the exemption is what the
// next author would reach for.
//
// So the sample directory names live HERE, beside the pattern that has to match them, and a fixture imports
// them. The gate asserts SHELL_DIR accepts both -- which also makes the pattern's own claim checkable
// without a real playwright install.
export const SHELL_DIR_SAMPLES = Object.freeze(["chromium-1243", "chromium_headless_shell-1243"]);

/**
 * Try every root, every chromium build in it, every platform leaf, and return the first that exists plus
 * WHERE it came from -- the "plus where" is the same rule resolvePlaywright follows, and for the same reason:
 * a gate that cannot say where it got chromium cannot be re-diagnosed when the next box moves the install.
 */
export function resolveHeadlessShell({ env = process.env, home = os.homedir(), exists = fs.existsSync,
                                       readdir = fs.readdirSync, ask = askPlaywright } = {}) {
    const tried = [];
    // ---- *** v4486 -- THE AUTHORITY AND THE GUESS NAME DIFFERENT BINARIES, AND THAT DECIDES THE ORDER. ***
    //
    // An installed playwright knows exactly which browser it will launch and will say so --
    // chromium.executablePath() -- which is an authority the layout scan below is only guessing at. The
    // first draft of this round therefore asked FIRST, and it was wrong, measured:
    //
    //     the scan names   .../chromium_headless_shell-1194/chrome-linux/headless_shell
    //     playwright names .../chromium-1194/chrome-linux/chrome
    //
    // TWO DIFFERENT FILES. The full browser fetches a favicon and the headless shell does not, so
    // physics/xpbd/rigidCouple-selfcheck.mjs -- which asserts the page logs no errors -- went from green to
    // red on a 404 the moment the binary changed. Ninety-six gates were written and calibrated against the
    // shell; swapping what they launch is not a repair, it is an untested change to all of them at once.
    // executablePath({channel:"chromium-headless-shell"}) does not help: this version returns the full
    // browser whatever channel it is handed.
    //
    // SO THE SCAN GOES FIRST, and asking is the FALLBACK -- which is the opposite of this round's first
    // draft and is what the measurement says. The value of asking is undiminished where it matters: a box
    // with playwright installed the ordinary way and no layout this scan knows resolved NOTHING before, and
    // ninety-six gates counted that skip as a failure. It now resolves the browser playwright itself would
    // launch. What is bought is a box that had no browser at all, not a different browser on a box that had.
    for (const root of shellRoots(env, home)) {
        let dirs = [];
        try { dirs = readdir(root).filter((d) => SHELL_DIR.test(d)); } catch { continue; }
        // headless shells before full browsers, newest build first
        dirs.sort((a, b) => (a.startsWith("chromium_headless_shell") ? 0 : 1) - (b.startsWith("chromium_headless_shell") ? 0 : 1)
                          || (parseInt(b.split("-").pop(), 10) - parseInt(a.split("-").pop(), 10)));
        for (const d of dirs) for (const leaf of SHELL_LEAVES) {
            const p = path.join(root, d, leaf);
            tried.push(p);
            if (exists(p)) return { shell: p, from: root, tried };
        }
    }
    // The fallback: no layout this scan knows, so ask whatever playwright is installed. A collaborator that
    // throws must not take the resolver down -- a playwright with no browser downloaded throws rather than
    // returning "" -- so the seam a caller injects at is guarded here and not only inside askPlaywright.
    let asked = "";
    try { asked = ask() || ""; } catch { asked = ""; }
    if (asked) { tried.push(asked); if (exists(asked)) return { shell: asked, from: "playwright", tried }; }
    return { shell: "", from: "", tried };
}


// v4618 -- *** THE BARE SPECIFIER CANNOT REACH A SIBLING DIRECTORY'S node_modules, ON ANY PLATFORM. ***
// Measured directly on Keith's Windows rig: the headless shell resolved (v4617's fix), and the browser LAUNCH
// still failed with "Cannot read properties of null (reading 'launch')" -- resolvePlaywright() returned
// chromium: null. playwright is a real, successfully-installed dependency, just not one require("playwright")
// from THIS file (tools/ship/) can ever see: it lives in tools/render-qa/node_modules/playwright, a SIBLING
// directory, and Node's bare-specifier resolution only walks UP from the caller, never sideways. The three
// absolute fallbacks below have the exact same defect WEBGPU_PATHS had before v4615: they are this specific
// Claude Code sandbox's own global-install locations, meaningless on a machine with no /opt or /home. The
// fix here is stronger than another global-install guess, because it does not need one: tools/render-qa's own
// package.json is THIS TREE'S OWN declared dependency, at a path relative to this file that does not change
// per box the way a global npm root does.
// *** v4778 RIG RUN -- 248 GATES RED ON ONE MISSING PACKAGE, AND THIS LIST COULD NOT HAVE FOUND IT ON WINDOWS. ***
// Keith's rig ran C:\Intel\SweK_Engine_v4778 -- a fresh copy per version, so tools/render-qa/node_modules (where
// render-qa's package.json puts playwright) is empty in every new folder while the headless shell survives in
// %LOCALAPPDATA%\ms-playwright. The other places a package can live on that box were never asked: the three global
// paths below are POSIX-only, so even `npm i -g playwright` would have resolved nothing. Added, in order after the
// in-tree install: node_modules at the engine and repo roots, the global npm root (%APPDATA%\npm on Windows,
// npm_config_prefix anywhere), and -- last, and named as such in `from` -- the same render-qa install in a SIBLING
// copy of this repo (C:\Intel\SweK_Engine_v4777\...), newest version first, only where one exists on disk.
// Joined with THAT platform's separator, not this process's: asked about POSIX from a Windows box, path.join wrote
// "\\opt\\npm\\lib\\..." (Keith's second rig run), which is neither box's path.
export function globalNpmPaths(env = process.env, platform = process.platform) {
    const P = platform === "win32" ? path.win32 : path.posix;
    const out = [];
    if (env.APPDATA) out.push(P.join(env.APPDATA, "npm", "node_modules", "playwright"));
    if (env.npm_config_prefix) out.push(platform === "win32" ? P.join(env.npm_config_prefix, "node_modules", "playwright")
                                                              : P.join(env.npm_config_prefix, "lib", "node_modules", "playwright"));
    return out;
}
export function siblingCopies(eng = ENG, { readdir = fs.readdirSync, exists = fs.existsSync } = {}) {
    const root = path.resolve(eng, ".."), parent = path.dirname(root), base = path.basename(root);
    const stem = base.replace(/[_-]?v?\d+[a-z]?$/i, "");
    if (!stem || parent === root) return [];
    let dirs = [];
    try { dirs = readdir(parent); } catch { return []; }
    const ver = (d) => { const m = d.match(/(\d+)[a-z]?$/i); return m ? Number(m[1]) : -1; };
    return dirs.filter((d) => d !== base && d.startsWith(stem)).sort((a, b) => ver(b) - ver(a))
        .map((d) => path.join(parent, d, path.basename(eng), "tools", "render-qa", "node_modules", "playwright")).filter((c) => exists(c));
}
export const PLAYWRIGHT_PATHS = [
    "playwright",
    "playwright-core",
    path.join(ENG, "tools", "render-qa", "node_modules", "playwright"),
    path.join(ENG, "node_modules", "playwright"),
    path.join(ENG, "..", "node_modules", "playwright"),
    ...globalNpmPaths(),
    "/opt/node22/lib/node_modules/playwright/index.js",
    "/home/claude/.npm-global/lib/node_modules/playwright/index.js",
    "/usr/local/lib/node_modules/playwright/index.js",
    ...siblingCopies(),
].filter((p, i, a) => a.indexOf(p) === i);

/**
 * Try every known path IN ORDER and return the first that resolves, plus which one it was -- the "plus which
 * one" is not decoration: a gate that cannot say where it got chromium from cannot be re-diagnosed when the
 * NEXT box moves the install again.
 * @param {NodeRequire|((m:string)=>any)} [requireFn] pass createRequire(import.meta.url) from an ESM caller
 */
/** The file a resolved entry names: the entry itself when it is a path, else what the same require resolves it to; the name as given only if it cannot. */
export function absoluteFrom(req, m) {
    if (path.isAbsolute(m)) return m;
    try { if (typeof req.resolve === "function") return req.resolve(m); } catch { /* fall through */ }
    return m;
}
export function resolvePlaywright(requireFn) {
    const req = requireFn || createRequire(import.meta.url);
    for (const m of PLAYWRIGHT_PATHS) {
        // *** v4871 -- `from` IS ALWAYS A PATH. *** A bare entry ("playwright", found through NODE_PATH or a node_modules above the
        // caller) used to come back bare, and every caller that asked existsSync(from), or handed it to a child's createRequire,
        // went wrong on the box where it happened: mpmGpuPage crashed (v4858), stageInfo, blobarium and blobRecorder skipped their
        // browser rows with chromium on disk (v4862, v4871). Resolved here, once, to the file the name names.
        try { const chromium = req(m).chromium; return { chromium, from: absoluteFrom(req, m) }; } catch { /* next */ }
    }
    return { chromium: null, from: "" };
}

/**
 * Section 196's rig runs: the version of the Playwright package resolvePlaywright found, read off the nearest package.json above `from`
 * that names playwright or playwright-core; null when there is none. A report says which browser build ran because the 1080's round 88
 * runs failed in Chromium (dxcompiler.dll, Windows error 87) with nothing in the report to say which build that was.
 */
export function playwrightVersion(from) {
    if (!from) return null;
    // v4936 -- A DIRECTORY `from` STARTS AT ITSELF. resolvePlaywright returns an absolute PLAYWRIGHT_PATHS entry as given, and the
    // tools/render-qa, ../node_modules, global-npm and sibling entries are package DIRECTORIES: dirname() of one stepped straight past
    // its own package.json, so the version read null on the rig (win32, playwright found through one of them) and the sandbox, which
    // resolves the bare name to index.js, never saw it.
    let dir = path.dirname(from);
    try { if (fs.statSync(from).isDirectory()) dir = from; } catch { /* not on disk: the walk from dirname is all there is */ }
    for (let i = 0; i < 8; i++) {
        const f = path.join(dir, "package.json");
        try { const p = JSON.parse(fs.readFileSync(f, "utf8")); if (p.name === "playwright" || p.name === "playwright-core") return p.version || null; } catch { /* not here */ }
        const up = path.dirname(dir); if (up === dir) break; dir = up;
    }
    return null;
}

/**
 * *** THE DIAGNOSIS THAT DOES NOT MISATTRIBUTE, BECAUSE THIS IS THE BUG THE TREE HAS ALREADY PAID FOR TWICE.
 * *** Two independent facts -- "chromium is on disk" and "playwright resolves" -- are reported on their own
 * evidence rather than collapsed into one guess about which is missing.
 */
export function browserSkipReason(chromium, pwFrom, shell = HEADLESS_SHELL) {
    const shellThere = !!shell && fs.existsSync(shell);
    // *** v4484: the shell half now names WHAT WAS TRIED rather than one path. *** A message naming a single
    // Linux path on a Windows box reads as "that file is missing" when the truth is "this box was never
    // looked at", and those are different things to go and fix.
    const where = HEADLESS_SHELL_TRIED.length
        ? HEADLESS_SHELL_TRIED.length + " candidate(s) under " + shellRoots().join(", ")
        : "no browser directory under " + shellRoots().join(", ");
    if (!chromium && !shellThere) return "neither playwright (tried: " + PLAYWRIGHT_PATHS.join(", ") + ") nor a headless shell (" + where + ")" +
        " -- to fix: cd " + path.join(ENG, "tools", "render-qa") + " && npm install (its postinstall fetches the browser)";
    if (!chromium) return "playwright is not installed here -- tried: " + PLAYWRIGHT_PATHS.join(", ") + " (a headless shell at " + shell + " IS present)" +
        // v4778 rig: say the one command that fixes it -- the browser is already on disk, so nothing need be downloaded
        " -- to fix: cd " + path.join(ENG, "tools", "render-qa") + " && npm install --ignore-scripts";
    if (!shellThere) return "playwright resolved from " + pwFrom + " but no headless shell was found (" + where + ")";
    return "";
}

// *** v4486 -- THIS BLOCK SITS HERE, BELOW resolvePlaywright AND PLAYWRIGHT_PATHS, AND THE POSITION IS
// LOAD-BEARING. *** It ran ABOVE them for one draft. Function declarations hoist, so resolvePlaywright was
// callable -- but PLAYWRIGHT_PATHS is a `const`, which is in the TEMPORAL DEAD ZONE until its own line runs,
// so the call threw a ReferenceError, askPlaywright's catch swallowed it, and the resolution fell through to
// the layout scan AND RETURNED A WORKING PATH. A silent wrong answer that a passing test cannot tell from a
// right one: the catch that makes "no playwright here" survivable also makes "playwright threw" invisible.
// The gate asserts the ROUTE, not just the path, which is the only thing that would have caught this.
const RESOLVED = resolveHeadlessShell();
/**
 * The shell this box actually has, or "" when it has none. It is a RESOLUTION and no longer a claim: every
 * caller passes it to browserSkipReason first, which refuses on "" -- so an empty value can never reach a
 * launch.
 */
// *** v4646 -- DAWN'S D3D12 BACKEND NEEDS dxil.dll AND THE HEADLESS SHELL BUNDLE DOES NOT SHIP IT. ***
//
// Measured on Keith's Windows rig at v4645: chrome-headless-shell-win64 carries NO dx*.dll, while the full
// chrome-win64 bundle of the SAME Chrome for Testing build (153.0.8010.12) carries dxcompiler.dll and
// dxil.dll. resolveHeadlessShell sorts the shell ahead of the full browser -- deliberately, see v4486 above,
// because 96 gates were calibrated against the shell -- so HEADLESS_SHELL lands on the bundle without them
// and every browser-side requestDevice dies with "DynamicLib.Open: dxil.dll Windows Error: 87". About a
// hundred gates inherited that in one sweep.
//
// *** NOTHING IS COPIED, AND THAT IS THE POINT. *** Copying the two DLLs into the shell's directory works and
// was proven to (headlessGpu-selfcheck went 3 FAIL to ALL GREEN that way) -- and then it did not travel: the
// next run was under a different Windows user, a different %LOCALAPPDATA%, and the fault was back verbatim.
// A per-machine file copy outside the repo is a fix that has to be re-done by hand on every box and is wiped
// by the next `playwright install`.
//
// Dawn calls DynamicLib::Open("dxil.dll") with a BARE NAME, and on Windows LoadLibrary resolves a bare name
// against the child process's PATH. So the browser is launched with the DXC-carrying directory prepended to
// its PATH and finds the compiler where it already sits. No file moves, and the 96 gates still launch the
// same binary they were calibrated against.
/**
 * *** v4683 -- THE WEBGL2 HARNESS FLAGS, IN ONE PLACE, WITH A NAMED OVERRIDE FOR MEASURING THEM. ***
 * Four gates (atmosphere, perspectiveWarp, solidTexture, noisePrecision) launched the headless shell with a
 * literal ["--use-gl=swiftshader"]. On the rig (Chrome 141, NVIDIA Pascal) all four LOST THEIR WEBGL2 CONTEXT at
 * shader compile on ANGLE/Vulkan/SwiftShader -- named by v4682's harness messages -- while the same flag is green
 * on Linux, and Chrome 141 itself logs that the automatic software-WebGL fallback is deprecated in favour of
 * --enable-unsafe-swiftshader. Which flag set keeps the context is a reading of THAT box, so SWEK_GL_ARGS may
 * replace the default (comma-separated; "none" means no flags) and the gate prints what it launched with. The
 * default is unchanged until a rig reading says which set to adopt: an override is an instrument, not a fix.
 */
// *** v4684 -- ADOPTED FROM THE RIG'S READING. *** All four gates lost the context under --use-gl=swiftshader on
// the rig and all four were GREEN there under each of three alternatives: --use-angle=swiftshader with
// --enable-unsafe-swiftshader, --enable-unsafe-swiftshader alone, and no flags at all (the NVIDIA through ANGLE).
// The first is the default because it names the SAME software renderer Linux runs -- so a pixel-exact row means
// the same thing on both boxes -- and it is the spelling Chrome 141's own deprecation message asks for. "none"
// passed too, and is not chosen: it would make these rows depend on whose GPU ran them.
export const WEBGL_DEFAULT_ARGS = Object.freeze(["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]);
export function webglLaunchArgs(env = process.env) {
    const v = env.SWEK_GL_ARGS;
    if (v == null || v === "") return { args: [...WEBGL_DEFAULT_ARGS], overridden: false };
    if (v === "none") return { args: [], overridden: true };
    return { args: v.split(",").map((x) => x.trim()).filter(Boolean), overridden: true };
}

// *** v4821 -- KEYED ON dxcompiler.dll, BECAUSE CHROME 156 STOPPED SHIPPING dxil.dll. *** Read from the Chrome for
// Testing 156.0.8078.4 archives' own central directories: chrome-win64 carries dxcompiler.dll and D3DCompiler_47.dll
// and NO dxil.dll; chrome-headless-shell-win64 carries no dx*.dll at all. The rig's first v4820 clone verify then
// died in four PARITY_ARGS gates with "DynamicLib.Open: dxcompiler.dll Windows Error: 87" -- the same fault under the
// other file's name -- and the remedy below could not help, because it searched for the one file the new bundle no
// longer has. dxcompiler.dll is in both generations, so it is what a source bundle is found by.
export const DXC_LEAVES = Object.freeze([
    path.join("chrome-win64", "dxcompiler.dll"),
    path.join("chrome-win", "dxcompiler.dll"),
    path.join("chrome-headless-shell-win64", "dxcompiler.dll"),
]);

/** The directory holding dxcompiler.dll, found the same way the shell is: every root, every build, newest first. */
export function resolveDxcDir({ env = process.env, home = os.homedir(), exists = fs.existsSync,
                               readdir = fs.readdirSync } = {}) {
    const tried = [];
    for (const root of shellRoots(env, home)) {
        let dirs = [];
        try { dirs = readdir(root).filter((d) => SHELL_DIR.test(d)); } catch { continue; }
        dirs.sort((a, b) => (parseInt(b.split("-").pop(), 10) || 0) - (parseInt(a.split("-").pop(), 10) || 0));
        for (const d of dirs) for (const leaf of DXC_LEAVES) {
            const q = path.join(root, d, leaf);
            tried.push(q);
            if (exists(q)) return { dir: path.dirname(q), from: q, tried };
        }
    }
    return { dir: "", from: "", tried };
}

/**
 * *** THIS RETURNS undefined ALWAYS, AND THE REASON IS A MEASUREMENT THAT KILLED THE ROUND THAT WROTE IT. ***
 *
 * v4646 shipped this putting the DXC directory on the launched browser's PATH, reasoning that Dawn calls
 * DynamicLib::Open("dxil.dll") with a bare name and that LoadLibrary resolves a bare name against PATH.
 * Measured on Keith's rig immediately afterwards: dxcResolve-selfcheck reported "this box (win32) resolves
 * launchEnv() to a PATH -- DXC dir prepended", the launch site really does pass it (runInEngineOrigin's own
 * chromium.launch carries env), AND microfacetWgsl STILL DIED with the identical
 * "DynamicLib.Open: dxil.dll Windows Error: 87". The PATH reached the browser and changed nothing.
 *
 * HYPOTHESIS, NOT ESTABLISHED HERE, because this box cannot run Windows: Chromium hardens its DLL search
 * early (SetDefaultDllDirectories with LOAD_LIBRARY_SEARCH_SYSTEM32), which removes PATH and the current
 * directory from bare-name resolution altogether -- and ERROR_INVALID_PARAMETER (87) is what a LoadLibraryEx
 * whose search flags cannot be satisfied returns, rather than the ERROR_MOD_NOT_FOUND (126) a plain missing
 * file would give. What IS established is only the first sentence: the PATH is passed and it does not help.
 *
 * The one thing measured to work is the DLL sitting in the executable's OWN directory, which the loader
 * searches first under every hardening mode. tools/ship/ensureDxc.mjs does that, as a command rather than a
 * silent side effect of running a gate. This function is kept, returning undefined, so the falsification has
 * somewhere to live and nobody re-derives the PATH idea from first principles a third time.
 */
export function launchEnv() { return undefined; }

export const HEADLESS_SHELL = RESOLVED.shell;
export const HEADLESS_SHELL_TRIED = Object.freeze(RESOLVED.tried);

/**
 * *** THE REMEDY IS NAMED WHERE THE SYMPTOM IS SEEN, NOT WHERE A FILE IS MISSING. ***
 *
 * browserSkipReason above is deliberately NOT extended for this: on a Windows box with the DXC-less shell the
 * browser resolves and launches fine, so a skip there would report "not applicable on this box" for a box that
 * is merely misconfigured -- and would turn ~96 gates that currently FAIL loudly into silent skips. That is the
 * count-standing-in-for-a-property trade this tree keeps paying for.
 *
 * So the test is the SYMPTOM ITSELF. Dawn's message is distinctive; when it appears in a page error or a
 * failure reason, the one command measured to fix it is appended to that reason. When it does not appear,
 * nothing is added and nothing is claimed.
 */
export const DXC_FAULT = /DynamicLib\.Open|dxil\.dll|dxcompiler\.dll/i;

/** @param {string|string[]} text a reason, or the reason plus pageErrors */
export function dxcAdvice(text) {
    const joined = Array.isArray(text) ? text.filter(Boolean).join("\n") : String(text || "");
    if (!DXC_FAULT.test(joined)) return "";
    return "Dawn could not load the DXC compiler. This browser bundle ships without dxcompiler.dll; "
         + "run `node tools/ship/ensureDxc.mjs --write` from WebGLEngine to copy it next to the executable "
         + "(the PATH route was tried at v4646 and measured NOT to work -- see launchEnv above).";
}

// *** v4923 -- THE FRAME HOLD, ONE COPY FOR EVERY PAGE GATE THAT NEEDS IT. ***
// A page that asks for an animation frame every frame -- a canvas repainted whether or not anything changed -- asks
// a headless shell on a software GL for 60 presentations a second it cannot make. They queue, and a screenshot, which
// waits for a presented frame, waits behind them: v4920 found this as the rig's orreryPost timeout (7.4 s, 44 s, then
// past 120 s) and held that one page. v4923 measured the other page gates that screenshot: three spend real time
// behind the queue (subAquariumPage 32.8/32.4 s unheld against 17.1/18.3 s held, avatarFraming 28.9/34.2 against
// 16.6/16.6, seaThree 7.9/6.8 against 4.8/5.6, two runs each on linux-x64-4c-16gb-46f962) and five do not.
// frameHold is the in-page function: requestAnimationFrame is replaced by a queue that the browser's own
// requestAnimationFrame drains at most once per `ms`, running EVERY callback waiting at that moment, together. All of
// them, and not one: Playwright's own waitForFunction polls on animation frames too, and v4920's first draft, which
// let one caller through per frame, starved it. A callback that throws is re-thrown on a timer, so the page still
// sees its error and the callbacks behind it still run. window.__heldFrames counts the frames released, so a gate
// can show the loop was held and not stopped.
// NOT a fix to any page: the page's file is not touched and its callbacks run unchanged, later. A browser with a GPU
// presents 60 a second and never builds the queue.
export const FRAME_HOLD_MS = 100;
export function frameHold(ms) {
    const raf = window.requestAnimationFrame.bind(window);
    const caf = window.cancelAnimationFrame.bind(window), FIRST = 1e9;   // ids of its own, well away from the browser's
    let last = -Infinity, queue = [], driving = false, next = FIRST;
    window.__heldFrames = 0;
    const drive = (t) => {
        if (t - last < ms) return raf(drive);
        last = t; driving = false; window.__heldFrames++;
        const run = queue; queue = [];
        for (const [, cb] of run) { try { cb?.(t); } catch (e) { setTimeout(() => { throw e; }); } }
    };
    window.requestAnimationFrame = (cb) => { queue.push([next, cb]); if (!driving) { driving = true; raf(drive); } return next++; };
    // A loop the page has cancelled must stay cancelled: without this the centipede game went on holding the camera in
    // every demo opened after it, here and not in a browser of one's own.
    window.cancelAnimationFrame = (id) => { if (id >= FIRST) { const q = queue.find((e) => e[0] === id); if (q) q[1] = null; } else caf(id); };
}
/** Hold the frame loop of every page `target` (a Page or a BrowserContext) loads from now on. */
export async function holdFrames(target, ms = FRAME_HOLD_MS) { await target.addInitScript(frameHold, ms); }
/** Frames released so far on `page`, or -1 when the hold was never installed there. */
export async function heldFrames(page) { return page.evaluate(() => (typeof window.__heldFrames === "number" ? window.__heldFrames : -1)).catch(() => -1); }
