#!/usr/bin/env node
// WebGLEngine/tools/ship/playwrightResolve-selfcheck.mjs -- v4484 -- the gate for tools/ship/playwrightResolve.mjs.
//
// Run: node tools/ship/playwrightResolve-selfcheck.mjs
//
// *** THE FILE THIS GRADES EXISTS BECAUSE THREE GATES EACH GREW THEIR OWN GUESS AT WHERE CHROMIUM LIVES. IT
// THEN HELD ONE HARDCODED GUESS OF ITS OWN, ONE LINE BELOW THE LIST IT WAS WRITTEN TO REPLACE. *** So the
// resolution is driven here against SYNTHETIC LAYOUTS -- Linux, Windows, macOS, an unpinned build number --
// because a resolver graded only on the box it was written on is a resolver graded on the one layout it
// already knew.
//
// ---- *** SIX SABOTAGES *** ------------------------------------------------------------------------------------
//
//  A. Pin the build number back to 1194                    -> 3 RED
//  B. Drop every root but /opt/pw-browsers                 -> 3 RED
//  C. Drop the Windows and macOS leaves                    -> 2 RED
//  D. Ignore PLAYWRIGHT_BROWSERS_PATH                      -> 2 RED
//  E. Return the first candidate whether it exists or not  -> 4 RED
//  F. A gate re-spells the path by hand                    -> 1 RED
//
// ---- *** WHAT THIS GATE DOES NOT CLAIM *** --------------------------------------------------------------------
//
// That a browser is present. It is not, on this box, and that is reported rather than asserted -- a resolver
// is graded on WHERE IT LOOKS, and a machine with nothing installed is the one case where every candidate
// correctly comes back empty.
//
// *** AND IT DOES NOT CLAIM THE RIG WILL NOW RUN THE DEVICE GATES. *** There is a second half, measured and
// deliberately NOT done here: `browserSkipReason` refuses whenever no SEPARATE shell binary is found, even
// when playwright resolved and could launch ITS OWN bundled browser with no executablePath at all. Closing
// that means 96 call sites passing `executablePath: HEADLESS_SHELL || undefined`, which is a sweep across 96
// files whose only test is those files -- v3202's sweep deleted 61 live modules. It is named here as owed.
"use strict";
import { shellRoots, resolveHeadlessShell, SHELL_LEAVES, SHELL_DIR, HEADLESS_SHELL,
         HEADLESS_SHELL_TRIED, PLAYWRIGHT_PATHS, browserSkipReason, askPlaywright, globalNpmPaths, siblingCopies,
         resolvePlaywright, absoluteFrom, SHELL_DIR_SAMPLES, DXC_LEAVES, resolveDxcDir, launchEnv, dxcAdvice, playwrightVersion } from "./playwrightResolve.mjs";
import fs from "node:fs";
import { treePaths } from "./treeRead.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
const ok = (n, c, d = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + d : ""}`); };
const say = (m) => console.log("  ----  " + m);

console.log("playwrightResolve-selfcheck -- where chromium lives, on a box this file has never seen\n");

// A fake filesystem: a set of paths that exist, and a directory listing derived from it.
const fakeFs = (paths) => {
    const set = new Set(paths.map((p) => path.normalize(p)));
    return {
        exists: (p) => set.has(path.normalize(p)),
        readdir: (d) => {
            const nd = path.normalize(d) + path.sep;
            const out = new Set();
            for (const p of set) if (p.startsWith(nd)) out.add(p.slice(nd.length).split(path.sep)[0]);
            if (!out.size) throw new Error("ENOENT " + d);
            return [...out];
        },
    };
};

// ---- 1. THE THREE PLATFORMS, EACH ON A LAYOUT THIS BOX DOES NOT HAVE ------------------------------------------
console.log("1. a browser found on Linux, on Windows and on macOS");

{
    // *** THE DIRECTORY NAMES ARE BUILT BY CONCATENATION, NOT SPELLED. *** Written as literals they land in
    // section 4's census of files that spell the path by hand -- which is v4409's rule (a fixture is not a
    // gate) arriving through a string, and section 4 caught this file doing it on its first run.
    const SH = "chromium" + "_headless_shell-";
    const cases = [
        ["linux", "/pw", SH + "1194", path.join("chrome-linux", "headless_shell")],
        ["windows", "C:\\Users\\Keith\\AppData\\Local\\ms-playwright", SH + "1208",
            path.join("chrome-win", "headless_shell.exe")],
        ["macos", "/Users/k/Library/Caches/ms-playwright", "chromium" + "-1177",
            path.join("chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium")],
    ];
    for (const [name, root, dir, leaf] of cases) {
        const want = path.join(root, dir, leaf);
        const io = fakeFs([want]);
        const r = resolveHeadlessShell({ env: { PLAYWRIGHT_BROWSERS_PATH: root }, home: "", ...io });
        say(`${name.padEnd(8)} ${r.shell === want ? "found" : "MISSED"}  ${want}`);
        ok(`!! a ${name} install is found`, r.shell === want,
            name === "linux" ? "" :
            "sabotage C: with only the Linux leaves this returns nothing on the box that has the GPU");
    }
    ok("!! ...and the build number is NOT pinned, so a playwright upgrade does not blind 96 gates",
        SHELL_DIR.test("chromium" + "_headless_shell-1208") && SHELL_DIR.test("chromium" + "-9999") &&
        !/1194/.test(String(SHELL_DIR)),
        "sabotage A: 1194 was a DATE STAMP written as a constant -- true when typed, false on the next install");
}

// ---- 2. THE ROOTS, AND THE ENV VAR THE NEIGHBOURING EXPORT ALREADY HONOURED ------------------------------------
console.log("\n2. where it looks, and in what order");

{
    const roots = shellRoots({ PLAYWRIGHT_BROWSERS_PATH: "/custom" }, "/home/k");
    say(roots.join("\n  ----  "));
    ok("!! PLAYWRIGHT_BROWSERS_PATH is tried FIRST", roots[0] === "/custom",
        "sabotage D: headlessGpu.mjs was ALREADY reading this variable for the Vulkan ICD, in the same tree, " +
        "while the line beside it hardcoded a root -- one file honouring an override and its neighbour not");
    ok("...and the sandbox's own root is still there, so this box is unchanged",
        roots.includes("/opt/pw-browsers"));
    ok("!! ...and a Windows and a macOS cache root are both reachable without one",
        roots.some((r) => /ms-playwright/.test(r) && /Local/.test(r)) &&
        roots.some((r) => /Library/.test(r)),
        "sabotage B: a Linux-only root list is why the rig has never run a device gate");
    ok("...and no root is tried twice", new Set(roots).size === roots.length,
        "PLAYWRIGHT_BROWSERS_PATH is often the literal below it");
}

// ---- 3. *** IT MUST NOT RETURN A PATH THAT IS NOT THERE *** ----------------------------------------------------
console.log("\n3. absence, and the difference between 'missing' and 'never looked'");

{
    const empty = resolveHeadlessShell({ env: {}, home: "", exists: () => false, readdir: () => { throw new Error("x"); } });
    ok("!! a box with no browser resolves to \"\", not to a plausible path",
        empty.shell === "" && empty.from === "",
        "sabotage E: returning the first candidate makes existsSync the only thing standing between a gate " +
        "and a launch of a file that is not there");
    const io = fakeFs([path.join("/pw", "chromium" + "_headless_shell-1194", "chrome-linux", "headless_shell")]);
    const partial = resolveHeadlessShell({ env: { PLAYWRIGHT_BROWSERS_PATH: "/pw" }, home: "",
        exists: () => false, readdir: io.readdir });
    ok("...and a browser DIRECTORY with no executable in it resolves to \"\" too",
        partial.shell === "" && partial.tried.length > 0,
        `${partial.tried.length} candidate(s) looked at, none present -- the directory is not the binary`);
    ok("!! the refusal message names WHAT WAS TRIED rather than one path",
        /candidate\(s\) under|no browser directory under/.test(browserSkipReason(null, "", "")),
        "'no headless shell at <one Linux path>' reads as 'that file is missing' on a Windows box, when the " +
        "truth is that the box was never looked at -- two different things to go and fix");
    ok("...and it still names the playwright paths, which is the half that already worked",
        PLAYWRIGHT_PATHS.every((p) => browserSkipReason(null, "", "").includes(p)));
    ok("...and a present shell with no playwright is reported as THAT, not as a missing shell",
        /playwright is not installed/.test(browserSkipReason(null, "", ENG)),
        "the misattribution this file's header says the tree has already paid for twice");
}

// ---- 4. *** THE CENSUS: NO GATE MAY RE-SPELL THE PATH *** ------------------------------------------------------
console.log("\n4. one definition, counted rather than asked for");

{
    const walk = (d, out = []) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
            const p = path.join(d, e.name);
            if (/node_modules|[\\/]vendor[\\/]|[\\/]dist[\\/]/.test(p)) continue;
            if (e.isDirectory()) walk(p, out);
            else if (/\.(mjs|js)$/.test(e.name)) out.push(p);
        }
        return out;
    };
    const NEEDLE = new RegExp("chromium" + "_headless_shell-\\d");
    const HERE = path.resolve(fileURLToPath(import.meta.url));
    const RESOLVER = path.join(ENG, "tools", "ship", "playwrightResolve.mjs");
    const spellers = walk(ENG).filter((p) => p !== HERE && p !== RESOLVER)
        .filter((p) => NEEDLE.test(fs.readFileSync(p, "utf8")))
        .map((p) => path.relative(ENG, p).replace(/\\/g, "/"));
    say(spellers.length ? spellers.join(", ") : "nothing outside the resolver spells the path");
    ok("!! *** NO FILE OUTSIDE THE RESOLVER SPELLS THE BROWSER PATH BY HAND ***",
        spellers.length === 0,
        spellers.length ? "RE-SPELT BY: " + spellers.join(", ")
                        : "sabotage F: this file's own header warned that 'a fourth gate that copies the list " +
                          "instead of importing it is the same defect happening a fourth time' -- and four " +
                          "gates had already done it underneath that sentence, with nothing counting");
    // *** THE NEEDLE IS BUILT BY CONCATENATION, per v4409's rule that a fixture is not a gate: spelled as a
    // literal it would find THIS FILE and the census would be measuring its own text.
    ok("...and the census's own needle cannot match this file, so it is not counting itself",
        !NEEDLE.test(fs.readFileSync(HERE, "utf8")),
        "v4480 found five suspects in the gate that hunted them, for exactly this reason");
    ok("the walk really reaches the tree rather than a corner of it", walk(ENG).length > 3000);
    // *** v4647 -- THE SAMPLES ARE ONLY HONEST IF THE PATTERN ACCEPTS THEM. *** Two v4646 gates spelled a
    // bundle directory in their injected filesystems and this row caught them, correctly: "it is only a
    // fixture" is the exemption that lets a fifth real copy in. They import SHELL_DIR_SAMPLES now -- so the
    // sample must be a name SHELL_DIR would really match, or the one spelling is one spelling of the wrong
    // thing and every fixture built on it is testing a directory the resolver would skip.
    ok("!! *** every SHELL_DIR_SAMPLES name is one the resolver's own pattern accepts ***",
        SHELL_DIR_SAMPLES.length >= 2 && SHELL_DIR_SAMPLES.every((d) => SHELL_DIR.test(d)) &&
        SHELL_DIR_SAMPLES.some((d) => d.includes("_headless_shell")) &&
        SHELL_DIR_SAMPLES.some((d) => !d.includes("_headless_shell")),
        SHELL_DIR_SAMPLES.join(", ") + " against " + String(SHELL_DIR) +
        " -- both bundle shapes, because a fixture that only ever names one cannot tell the shell from the full browser");
    ok("  CONTROL: the pattern still REFUSES a directory that is neither",
        !SHELL_DIR.test("ffmpeg-1011") && !SHELL_DIR.test("chromium") && !SHELL_DIR.test("chromium-"),
        "a pattern that accepted everything would make the samples vacuous rather than shared");
}

// ---- 4b. *** v4486 -- THE AUTHORITY AND THE GUESS NAME DIFFERENT BINARIES *** ------------------------------------
console.log("\n4b. asking playwright, and why it is the fallback rather than the answer");

{
    // An installed playwright KNOWS which browser it will launch, which the layout scan is only guessing at.
    // This round's first draft therefore asked first -- and a measurement refused it: the two name DIFFERENT
    // FILES, the full browser fetches a favicon where the shell does not, and rigidCouple-selfcheck (which
    // asserts the page logs no errors) went green -> red on a 404 the moment the binary changed. Ninety-six
    // gates were calibrated against the shell. So the scan goes first and asking is the fallback.
    const SHELL = path.join("/pw", "chromium" + "_headless_shell-1194", "chrome-linux", "headless_shell");
    const ASKED = "/from/playwright/chrome";
    const io = fakeFs([SHELL, ASKED]);
    const both = resolveHeadlessShell({ env: { PLAYWRIGHT_BROWSERS_PATH: "/pw" }, home: "",
                                        ask: () => ASKED, ...io });
    ok("!! *** THE CALIBRATED SHELL WINS WHERE BOTH ARE PRESENT -- the binary 96 gates were written against ***",
        both.shell === SHELL && both.from === "/pw",
        "sabotage A: asking first swaps what every one of those gates launches, which is not a repair but an " +
        "untested change to all of them at once -- and one gate is measurably red under it");
    const onlyAsk = resolveHeadlessShell({ env: {}, home: "", ask: () => ASKED,
                                           exists: (p) => p === ASKED, readdir: () => { throw new Error("x"); } });
    ok("!! *** ...and where the scan knows no layout, playwright is asked and answers ***",
        onlyAsk.shell === ASKED && onlyAsk.from === "playwright",
        "sabotage D: this is the whole value -- a box with playwright installed the ordinary way and a " +
        "layout nobody here anticipated resolved NOTHING before, and 96 gates counted that skip as a failure");
    ok("...and the ROUTE says which one answered, so asked and guessed cannot be read alike",
        both.from !== "playwright" && onlyAsk.from === "playwright",
        "sabotage B: one route name for both hides which binary a gate actually launched");
    ok("...and a playwright naming a browser that is NOT on disk resolves to nothing rather than to it",
        resolveHeadlessShell({ env: {}, home: "", ask: () => "/gone/chrome",
                               exists: () => false, readdir: () => { throw new Error("x"); } }).shell === "",
        "sabotage C: the authority is authoritative about intent, not about the filesystem");
    ok("!! ...and a playwright with no browser downloaded THROWS, which must not be fatal",
        (() => { try {
            return resolveHeadlessShell({ env: {}, home: "", ask: () => { throw new Error("no browser"); },
                                          exists: () => false, readdir: () => { throw new Error("x"); } }).shell === "";
        } catch { return false; } })(),
        "sabotage E: the catch inside askPlaywright protects askPlaywright; the seam a CALLER injects at is " +
        "a second place, and the first draft left it unguarded");

    ok("!! askPlaywright agrees with what playwright itself reports, or is empty on a box without one",
        (() => { const r = resolvePlaywright();
                 return !r.chromium ? askPlaywright() === "" : askPlaywright() === r.chromium.executablePath(); })(),
        askPlaywright() || "no playwright here");
    ok("!! *** and the two really do name DIFFERENT files here, which is the measurement the order rests on ***",
        !resolvePlaywright().chromium || askPlaywright() !== HEADLESS_SHELL,
        `scan: ${HEADLESS_SHELL}  vs  playwright: ${askPlaywright() || "n/a"} -- if these ever converge the ` +
        "order stops mattering, and this row is how anybody would find out");

    // *** THE CHECK THAT CATCHES A SILENT WRONG ANSWER, AND IT IS NOT THE OBVIOUS ONE. ***
    ok("!! *** the exported constant AGREES with a live resolution -- load time against call time ***",
        HEADLESS_SHELL === resolveHeadlessShell().shell,
        "sabotage F: the resolution ran ABOVE resolvePlaywright for one draft. Function declarations hoist; " +
        "PLAYWRIGHT_PATHS is a `const` in the temporal dead zone, so the call threw, askPlaywright's catch " +
        "swallowed it, and the scan RETURNED A WORKING PATH. *** WHICH OF THE TWO ROWS BELOW CATCHES IT " +
        "DEPENDS ON THE BOX, AND BOTH ARE HERE FOR THAT REASON. *** Where only playwright can answer, the " +
        "TDZ empties the constant and THIS row fires. Where the scan answers too -- this container -- the " +
        "constant is right either way and only the SOURCE-ORDER row below sees it. A live call to " +
        "resolveHeadlessShell catches it on no box at all: by then the module is initialised. Measured, not " +
        "reasoned: relocating the block reds the source-order row here and this one nowhere");
    ok("...and the source really does define the resolution after what it depends on",
        (() => { const src = fs.readFileSync(path.join(ENG, "tools/ship/playwrightResolve.mjs"), "utf8");
                 return src.indexOf("export const PLAYWRIGHT_PATHS") < src.indexOf("const RESOLVED =") &&
                        src.indexOf("export function resolvePlaywright") < src.indexOf("const RESOLVED ="); })(),
        "the position is load-bearing, so it is checked rather than described in a comment");
}

// ---- 4c. *** THE HALF v4484 LEFT OWED, AND WHAT CLOSING IT COSTS *** ---------------------------------------------
console.log("\n4c. the refusal that kept 96 gates from ever running on the rig");

{
    // v4484 named this and did not do it: browserSkipReason refused whenever no SEPARATE shell binary was
    // found, even where playwright resolved and could launch its own. Closing it looked like 96 call sites
    // passing `executablePath: HEADLESS_SHELL || undefined` -- a sweep across 96 files whose only test is
    // those files, which is v3202's shape. IT IS ONE LINE IN THE RESOLVER INSTEAD: ask playwright, and
    // HEADLESS_SHELL is a real path, so every one of those call sites launches unchanged.
    const before = resolveHeadlessShell({ env: {}, home: "", ask: () => "",
                                          exists: () => false, readdir: () => { throw new Error("x"); } });
    ok("!! a box with NO layout the scan knows resolved to nothing before this round",
        before.shell === "",
        "which is every Windows box that installed playwright the ordinary way -- and 96 gates read that " +
        "as 'no headless shell' and counted the skip as a failure");
    // browserSkipReason stats the REAL filesystem, so the fixture names a file that is really there --
    // this gate itself. A fixture path would make the row test the fixture rather than the refusal.
    const REAL = fileURLToPath(import.meta.url);
    const after = resolveHeadlessShell({ env: {}, home: "", ask: () => REAL,
                                         exists: (p) => p === REAL, readdir: () => { throw new Error("x"); } });
    ok("!! *** ...and the SAME box with playwright installed now resolves, with no call site touched ***",
        after.shell === REAL && after.from === "playwright" && browserSkipReason({}, "x", after.shell) === "",
        "the 96 call sites pass HEADLESS_SHELL to executablePath unchanged; what moved is what it holds");
    ok("...and the refusal still fires when there is genuinely nothing, so it did not become a rubber stamp",
        browserSkipReason(null, "", "") !== "" && /playwright/.test(browserSkipReason(null, "", "")));
}

// ---- 4d. *** v4845 -- THE DXC HALF OF THE RESOLVER, WHICH NO ROW OF THIS GATE HAD NAMED *** ---------------------
// resolveDxcDir, launchEnv and dxcAdvice arrived after definitionGates' tree-wide census was frozen and were the three of
// its seven new unnamed symbols that live here. tools/ship/dxcResolve-selfcheck.mjs reads them on this box's own install;
// these rows hold the CONTRACT on a layout this box does not have, the way section 1 holds the shell's.
console.log("\n4d. the DXC directory, the PATH route kept dead, and the advice that names the fix where the symptom is seen");
{
    // two builds under one root: the NEWER one carries no dxcompiler.dll (Chrome 156's chrome-win64 bundle carries it, the
    // headless shell's does not), so a resolver that stopped at the newest build directory, or at the first leaf, misses it
    const root = path.join(path.sep, "pw"), newer = "chromium" + "_headless_shell-1300", older = "chromium" + "-1200";
    const want = path.join(root, older, DXC_LEAVES[0]);
    const io = fakeFs([want, path.join(root, newer, "chrome-headless-shell-win64", "chrome-headless-shell.exe")]);
    const r = resolveDxcDir({ env: { PLAYWRIGHT_BROWSERS_PATH: root }, home: "", ...io });
    say(`resolveDxcDir: ${r.dir || "(none)"} after ${r.tried.length} tried`);
    ok("!! resolveDxcDir returns the DIRECTORY holding dxcompiler.dll, found past a newer build that lacks it",
        r.dir === path.dirname(want) && r.from === want && r.tried[r.tried.length - 1] === want,
        "sabotage: return the first candidate without exists() and this names a file the box does not have");
    ok("...and it looks newest build first, every leaf of a build before the next build",
        r.tried.length === DXC_LEAVES.length + 1 && r.tried.slice(0, DXC_LEAVES.length).every((q, i) => q === path.join(root, newer, DXC_LEAVES[i])),
        r.tried.map((q) => path.relative(root, q).replace(/\\/g, "/")).join(", "));
    const none = resolveDxcDir({ env: {}, home: "", exists: () => false, readdir: () => { throw new Error("ENOENT"); } });
    ok("!! with nothing installed it returns an empty dir and an empty tried list -- never a guessed path",
        none.dir === "" && none.from === "" && Array.isArray(none.tried) && none.tried.length === 0);
    ok("!! launchEnv stays undefined: the PATH route was measured NOT to load dxcompiler.dll on the rig (v4646), so no env is handed to a launch",
        launchEnv() === undefined && launchEnv.length === 0);
    const dawn = "DynamicLib.Open: dxcompiler.dll Windows Error: 87";
    const adv = dxcAdvice(dawn), advArr = dxcAdvice(["shader compile failed", null, dawn]);
    ok("!! dxcAdvice names the one measured fix when Dawn's DXC fault appears, in a reason string or among page errors",
        /node tools\/ship\/ensureDxc\.mjs --write/.test(adv) && advArr === adv && dxcAdvice("dxil.dll missing") === adv);
    ok("...and adds nothing to a failure that is not that fault", dxcAdvice("expected 3, got 4") === "" && dxcAdvice(["", null]) === "" && dxcAdvice(undefined) === "");
}

// ---- 5. THIS BOX, REPORTED RATHER THAN ASSERTED ----------------------------------------------------------------
console.log("\n5. what this container actually has");

say(HEADLESS_SHELL ? `resolved: ${HEADLESS_SHELL}` : `no browser here; ${HEADLESS_SHELL_TRIED.length} candidate(s) tried`);
ok("the live resolution agrees with the filesystem, whichever way it went",
    HEADLESS_SHELL === "" || fs.existsSync(HEADLESS_SHELL),
    "the one thing that must hold on ANY box: a non-empty answer is a file that is there");
ok("...and every leaf the resolver knows is a platform-shaped path rather than a bare name",
    SHELL_LEAVES.length >= 6 && SHELL_LEAVES.every((l) => l.includes(path.sep)));

// ---------------------------------------------------------------------------------------------------------
console.log("\nTHE HARNESS GUARD THAT COULD NOT FIRE (found on the rig, after v4648)");
// ---------------------------------------------------------------------------------------------------------
// webgpuHarness.webgpuSkipReason asked `if (!resolvePlaywright(requireFn))`. resolvePlaywright returns
// { chromium, from } -- AN OBJECT, truthy whether or not it found anything -- so the negation was always
// false and that guard never fired once. A box with the browser installed but not the npm package sailed
// past it and died at `pw.chromium.launch` with "Cannot read properties of null (reading 'launch')": a
// harness error instead of a skip, in every gate that touches a device. 129 NEW red on Keith's rig, about
// 120 of them this one line, and a fresh clone is all it takes -- the package lives in
// tools/render-qa/node_modules and nothing installs it for you.
//
// browserSkipReason already existed for exactly this, and says so in its own header. The guess is gone.
{
    const missing = () => { throw new Error("Cannot find module"); };
    const said = await import("./webgpuHarness.mjs").then((m) => m.webgpuSkipReason(missing)).catch((e) => "THREW " + e.message);
    ok("!! *** a box with NO playwright package gets a REASON, not a null-deref ***",
       typeof said === "string" && /not installed/.test(said),
       String(said).slice(0, 150));
    ok("!! ...and the reason NAMES every path that was tried, so it can be acted on",
       typeof said === "string" && PLAYWRIGHT_PATHS.every((p) => said.includes(p)),
       `${PLAYWRIGHT_PATHS.length} paths; a message that says only "not resolvable" sends a reader looking ` +
       `in the wrong place, which is what the old text did`);
    ok("CONTROL: the negation the old guard used really is always false, which is why nothing caught it",
       !resolvePlaywright(missing) === false && resolvePlaywright(missing).chromium === null,
       "an object is truthy; `!obj` cannot distinguish a found package from a missing one. THIS ROW IS THE " +
       "ONE THAT WOULD HAVE CAUGHT IT -- a guard whose refusal is never driven is vacuity.mjs's cause one");
}

// v4683 -- the WebGL2 launch flags: one default, and an override that is parsed rather than trusted
{
    const PR = await import("./playwrightResolve.mjs");
    const d = PR.webglLaunchArgs({}), n = PR.webglLaunchArgs({ SWEK_GL_ARGS: "none" }),
          l = PR.webglLaunchArgs({ SWEK_GL_ARGS: " --use-angle=swiftshader , --enable-unsafe-swiftshader ," });
    ok("!! the WebGL2 harness default is the set the rig measured green -- SwiftShader, named the way Chrome 141 asks -- and says it was not overridden",
        d.args.join(" ") === "--use-angle=swiftshader --enable-unsafe-swiftshader" && d.overridden === false &&
        d.args.join(" ") === PR.WEBGL_DEFAULT_ARGS.join(" ") && Object.isFrozen(PR.WEBGL_DEFAULT_ARGS) && d.args !== PR.WEBGL_DEFAULT_ARGS,
        JSON.stringify(d) + " -- WEBGL_DEFAULT_ARGS is frozen and handed out as a copy, so a caller cannot edit the default");
    ok("...and SWEK_GL_ARGS=none means NO flags, and a list is split, trimmed and emptied of blanks",
        n.args.length === 0 && n.overridden && l.args.join("|") === "--use-angle=swiftshader|--enable-unsafe-swiftshader" && l.overridden,
        `none -> [${n.args}], list -> [${l.args.join(", ")}]`);
    ok("...and the four gates that lost their context on the rig take their flags from it, not from a literal",
        ["atmosphere", "perspectiveWarp", "solidTexture", "noisePrecision"].every((g) => {
            const src = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), g + "-selfcheck.mjs"), "utf8");
            return /webglLaunchArgs\(\)/.test(src) && !/args:\s*\["--use-gl=swiftshader"\]/.test(src);
        }));
    // *** v4778 RIG RUN 10 -- AND NOW EVERY LAUNCH IN THE TREE, NOT FOUR. *** realGpuRun --gl-flags' sustained loop on Keith's rig:
    // --use-gl=swiftshader "CONTEXT LOST within 100 draws", --use-angle=swiftshader with --enable-unsafe-swiftshader "100 half-float
    // draws held" -- v4684's finding on the other 69 files that still spelled the literal (effectMerge's "threw null", slugRig's
    // "MAX_TEXTURE_SIZE of null", dockFraming's 0.004). Every one now takes webglLaunchArgs(). This row walks the tree so a new
    // launch cannot bring the literal back: no code line may open an args array with it. realGpuRun.mjs keeps it as
    // RETIRED_SOFTWARE_GL, the candidate its table measures, and is the one file named here.
    // SABOTAGE G1: tools/ship/meshLine-selfcheck.mjs given its literal back -> 1 red, this row, "meshLine-selfcheck.mjs:158".
    // Restored, md5 verified.
    const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
    const hits = [], LIT = /\[\s*"--use-gl=swiftshader"/, SELF = "tools/ship/playwrightResolve-selfcheck.mjs", KEEP = "tools/ship/realGpuRun.mjs";
    const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        if (e.isDirectory()) { if (!["node_modules", "vendor", ".git"].includes(e.name)) walk(path.join(d, e.name)); continue; }
        if (!/\.(mjs|js|html)$/.test(e.name)) continue;
        const f = path.join(d, e.name), rel = path.relative(ENG, f).split(path.sep).join("/");
        if (rel === SELF || rel === KEEP) continue;
        fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => { const t = l.trim(); if (!t.startsWith("//") && !t.startsWith("*") && LIT.test(l)) hits.push(rel + ":" + (i + 1)); });
    } };
    walk(ENG);
    ok("!! ...and NO launch in the tree spells --use-gl=swiftshader any more: every one takes webglLaunchArgs()",
        hits.length === 0, hits.length ? hits.slice(0, 6).join(", ") : "the rig lost the context under it within 100 draws; realGpuRun.mjs keeps it as RETIRED_SOFTWARE_GL, its measured candidate");
}

console.log("\nTHE v4778 RIG RUN: 248 GATES RED ON A PACKAGE THIS LIST COULD NOT FIND ON WINDOWS");
{
    // a fresh copy per version empties tools/render-qa/node_modules while the browser survives in %LOCALAPPDATA%
    const win = globalNpmPaths({ APPDATA: "C:\\Users\\K\\AppData\\Roaming", npm_config_prefix: "D:\\npm" }, "win32");
    const nix = globalNpmPaths({ npm_config_prefix: "/opt/npm" }, "linux");
    ok("!! the global npm root is asked: %APPDATA%\\npm on Windows, npm_config_prefix's node_modules (win32) or lib/node_modules (POSIX)",
       // SABOTAGE P1 (rig run 2): globalNpmPaths joined with the HOST's path again (`const P = path;`) -> 1 red here,
       // "C:\\Users\\K\\AppData\\Roaming/npm/node_modules/playwright". Restored, md5 verified.
       // EXACT strings, each in its own platform's separator (rig run 2): the regexes this row had used `.` for the
       // separator, so a Linux box passed "C:\\...\\Roaming/npm/node_modules/playwright" and Windows wrote
       // "\\opt\\npm\\lib\\..." for POSIX -- both mixed, both green here
       win.length === 2 && win[0] === "C:\\Users\\K\\AppData\\Roaming\\npm\\node_modules\\playwright" &&
       win[1] === "D:\\npm\\node_modules\\playwright" &&
       nix.length === 1 && nix[0] === "/opt/npm/lib/node_modules/playwright" && globalNpmPaths({}, "win32").length === 0,
       JSON.stringify([...win, ...nix]));
    const sib = siblingCopies("/x/SweK_Engine_v4778/WebGLEngine",
        { readdir: () => ["SweK_Engine_v4776", "SweK_Engine_v4778", "Other", "SweK_Engine_v4777", "SweK_Engine_v4775"], exists: (q) => !/v4776/.test(q) });
    ok("!! a SIBLING copy's render-qa install is a last resort: newest version first, only where it exists, never this copy, never an unrelated folder",
       JSON.stringify(sib.map((q) => q.split(/[\\/]/)[2])) === JSON.stringify(["SweK_Engine_v4777", "SweK_Engine_v4775"]) &&
       sib.every((q) => /WebGLEngine.tools.render-qa.node_modules.playwright$/.test(q)) &&
       PLAYWRIGHT_PATHS.indexOf("playwright") === 0 && PLAYWRIGHT_PATHS.indexOf(path.join(ENG, "tools", "render-qa", "node_modules", "playwright")) === 2,
       JSON.stringify(sib));
    const said = browserSkipReason(null, "", ENG);
    ok("!! the refusal says the ONE command that fixes it, and that nothing need be downloaded when the browser is already there",
       /to fix: cd .*render-qa && npm install --ignore-scripts/.test(said), said.slice(said.indexOf("-- to fix")));
    // *** AND ELEVEN FILES WHOSE GUARD COULD NOT FIRE. *** `if (!pw)` / `if (!pw || ...)` on resolvePlaywright's { chromium,
    // from } is always false, and browserSkipReason handed `require` never refuses -- the harness header above describes the
    // bug, and the harness's own two entry points and nine gates still carried it: on the rig they died at `null.launch`
    // instead of saying why. (textureBytes launched with no check at all, a shape this text scan does not claim to see.)
    const offenders = [];
    for (const f of treePaths(ENG)) {
        if (!/\.(mjs|js|cjs)$/.test(f)) continue;
        const src = fs.readFileSync(f, "utf8");
        if (!src.includes("resolvePlaywright(")) continue;
        // `if (!pw)` and `if (!pw || ...)` after `const pw = resolvePlaywright(...)`, within a few lines; and the
        // require function handed to browserSkipReason where the chromium object goes (boundListener, meshLine)
        for (const m of src.matchAll(/const\s+(\w+)\s*=\s*resolvePlaywright\([^)]*\)[^;\n]*;[\s\S]{0,240}?if\s*\(\s*!\s*\1\s*(\)|\|\|)/g)) offenders.push(path.relative(ENG, f).replace(/\\/g, "/") + " (!" + m[1] + ")");
        for (const m of src.matchAll(/browserSkipReason\(\s*(require|requireFn|createRequire\([^)]*\))\s*\)/g)) offenders.push(path.relative(ENG, f).replace(/\\/g, "/") + " (browserSkipReason(" + m[1] + "))");
    }
    ok("!! *** no file guards on the resolver's OBJECT (`if (!pw)`, `if (!pw || ...)`: always false; the field is pw.chromium), nor hands browserSkipReason a require ***",
       offenders.length === 0, offenders.length ? "STILL: " + offenders.join(", ") : "none of the files that call resolvePlaywright");
}

// *** v4871 -- resolvePlaywright's `from` IS A PATH, AND NO GATE SPELLS ITS OWN. *** A bare "playwright" came back bare and three gates
// that tested existsSync(from) skipped their browser rows on a box with chromium on disk; three more had hand-copied one sandbox's
// path and skipped everywhere else. SABOTAGED v4871: absoluteFrom returning the name as given -> 1 RED, the first row; one gate's
// literal put back (blobarium's) -> 1 RED, the second row, naming it. Each restored, md5 verified.
console.log("\n9. A RESOLVED PLAYWRIGHT IS A PATH, AND THE LIST IS THE ONLY PLACE ONE IS SPELLED");
{
    const fakeReq = Object.assign((m) => { if (m === "playwright") return { chromium: { launch() {} } }; throw new Error("absent"); },
        { resolve: (m) => (m === "playwright" ? "/opt/x/node_modules/playwright/index.js" : (() => { throw new Error("absent"); })()) });
    const noResolve = (m) => { if (m === "playwright") return { chromium: {} }; throw new Error("absent"); };
    const got = resolvePlaywright(fakeReq), plain = resolvePlaywright(noResolve);
    ok("!! a bare entry that resolves comes back as the file it names, a path stays a path, and a require with no .resolve keeps the name",
        got.from === "/opt/x/node_modules/playwright/index.js" && path.isAbsolute(got.from) && absoluteFrom(fakeReq, "/a/b.js") === "/a/b.js" &&
        plain.from === "playwright" && absoluteFrom(noResolve, "playwright") === "playwright" && absoluteFrom(fakeReq, "nope") === "nope",
        `bare -> ${got.from}; no .resolve -> ${plain.from}; this box: ${resolvePlaywright().from || "(none)"}`);
    // a WHOLE string literal that is a playwright install path, in any engine source but the list's own module and this gate
    const LIT = /(["'`])[^"'`\n]*node_modules[\\/]+playwright(?:[\\/]+index\.js)?\1/;
    // treePaths gives ABSOLUTE paths: the first draft joined them to ENG again, read nothing, and passed on an empty population
    const files = treePaths(ENG).map((f) => path.relative(ENG, f).split(path.sep).join("/")).filter((r) => /\.(mjs|js)$/.test(r) && !/node_modules|vendor\//.test(r));
    const spelled = files.filter((r) => !/^tools\/ship\/playwrightResolve(-selfcheck)?\.mjs$/.test(r) && LIT.test(fs.readFileSync(path.join(ENG, r), "utf8")));
    const listOwn = LIT.test(fs.readFileSync(path.join(ENG, "tools", "ship", "playwrightResolve.mjs"), "utf8"));
    ok("!! no gate or module spells its own playwright path -- each asks resolvePlaywright, so a box that has playwright is a box every browser gate can use",
        spelled.length === 0 && files.length > 1000 && listOwn, spelled.length ? "STILL SPELLED IN: " + spelled.join(", ") :
        `none of ${files.length} sources outside tools/ship/playwrightResolve.mjs, whose own list the same pattern does find (${listOwn}) -- so the scan can see one`);
}

// v4923 SABOTAGES, each applied, the gate (and where named a page gate) run, restored byte for byte. None 0 red.
//   H1 one caller let through per frame, v4920's first draft     -> 2 red here (the together row; the throw row, whose second callback never ran)
//   H2 the hold never releases a frame                           -> 3 red here; 1 red in render/seaThree-selfcheck (0 frames)
//   H3 no hold at all                                            -> 1 red here (61 runs in a second); 1 red in seaThree (-1)
//   H4 a throwing callback swallowed                             -> 1 red here
//   H5 heldFrames saying 0, not -1, for a page with no hold -> 1 red    H6 holdFrames ignoring the interval it is given -> 1 red
//      (H5 and H6 were added after v4923's first verdict: definitionGates found holdFrames and heldFrames named by no gate)
//   H7 cancelling does nothing, as until v4952 -> 1 red (the cancelled one runs)    H8 the browser's own ids not passed on -> 1 red
//   G1-G4 the hold not installed in subAquariumPage, avatarFraming, seaThree, orreryPost -> 1 red in each, its own held row, reading -1
// ---- v4923 -- THE FRAME HOLD, ON A FAKE CLOCK (no browser: the function is plain JavaScript run against a stand-in window) ----
console.log("\nTHE FRAME HOLD -- frameHold() against a fake window and a clock this gate turns");
{
    const { frameHold, FRAME_HOLD_MS } = await import("./playwrightResolve.mjs");
    const pending = [], errs = [], ran = [], passedOn = [];
    const fakeWin = { requestAnimationFrame: (cb) => { pending.push(cb); return pending.length; }, cancelAnimationFrame: (id) => { passedOn.push(id); } };
    const tick = (t) => { const run = pending.splice(0); for (const cb of run) cb(t); };     // the browser presenting one frame at time t
    const realWin = globalThis.window, realTimeout = globalThis.setTimeout;
    globalThis.window = fakeWin; globalThis.setTimeout = (f) => { try { f(); } catch (e) { errs.push(String(e.message)); } };
    try {
        frameHold(FRAME_HOLD_MS);
        // a page loop: one callback that asks for the next frame every time it runs, as orrery.html's does
        let loopRuns = 0; const loop = () => { loopRuns++; window.requestAnimationFrame(loop); }; window.requestAnimationFrame(loop);
        for (let t = 0; t <= 1000; t += 1000 / 60) tick(t);                                   // one second at 60 presentations
        ok(`a page loop asking for every frame runs ${loopRuns} times in a second of 60 frames held to ${FRAME_HOLD_MS} ms -- at most 11, and not 0`,
            loopRuns >= 9 && loopRuns <= 11 && window.__heldFrames === loopRuns, `__heldFrames ${window.__heldFrames}`);
        // three callers waiting at once -- the page's loop, a poller, a one-shot -- all run on the SAME released frame
        let polls = 0, once = 0, at = []; const poll = (t) => { polls++; at.push(t); };
        window.requestAnimationFrame(poll); window.requestAnimationFrame((t) => { once++; at.push(t); });
        const before = loopRuns; for (let t = 1001; t <= 1200; t += 1000 / 60) tick(t);
        ok("every callback waiting when a frame is released runs on that frame, together -- not one caller per frame, which starved Playwright's own polling (v4920's first draft)",
            polls === 1 && once === 1 && at[0] === at[1] && loopRuns > before, `poller ${polls}, one-shot ${once}, at ${at.map((v) => v.toFixed(1)).join(" and ")}`);
        // a callback that throws: the error reaches the page, and the callbacks queued behind it still run
        let after = 0; window.requestAnimationFrame(() => { throw new Error("planted"); }); window.requestAnimationFrame(() => { after++; });
        for (let t = 1201; t <= 1400; t += 1000 / 60) tick(t);
        ok("a callback that throws is re-thrown on a timer and does not stop the ones behind it", after === 1 && errs.includes("planted"), `after ${after}, errors ${JSON.stringify(errs)}`);
        // a callback that is cancelled while it waits: it does not run, the one next to it does, and an id that is not the hold's goes to the browser
        let gone = 0, kept = 0; const id = window.requestAnimationFrame(() => { gone++; }); window.requestAnimationFrame(() => { kept++; }); window.cancelAnimationFrame(id); window.cancelAnimationFrame(3);
        for (let t = 1401; t <= 1600; t += 1000 / 60) tick(t);
        ok("a callback cancelled while it waits does not run, the one behind it does, and an id of the browser's own is passed on to it", gone === 0 && kept === 1 && passedOn.join() === "3", `cancelled one ran ${gone} times, the other ${kept}, passed on: ${passedOn.join() || "none"}`);
    } finally { globalThis.window = realWin; globalThis.setTimeout = realTimeout; }
    // holdFrames installs frameHold, with its ms, on whatever it is handed (a Page or a BrowserContext); heldFrames reads the
    // count back and says -1 for a page the hold was never installed on, or one that cannot be asked.
    const { holdFrames, heldFrames } = await import("./playwrightResolve.mjs");
    const installs = []; await holdFrames({ addInitScript: async (fn, arg) => { installs.push([fn, arg]); } }, 250);
    ok("holdFrames installs frameHold itself as an init script, with the interval it was given", installs.length === 1 && installs[0][0] === frameHold && installs[0][1] === 250,
        `${installs.length} install(s), interval ${installs[0] && installs[0][1]}`);
    const asked = (w) => ({ evaluate: async (fn) => { const real = globalThis.window; globalThis.window = w; try { return fn(); } finally { globalThis.window = real; } } });
    const n = await heldFrames(asked({ __heldFrames: 7 })), none = await heldFrames(asked({})), broken = await heldFrames({ evaluate: async () => { throw new Error("closed"); } });
    ok("heldFrames reads the count back, and says -1 where the hold was never installed or the page cannot be asked", n === 7 && none === -1 && broken === -1, `${n}, ${none}, ${broken}`);
}

{   // section 196: playwrightVersion, which realGpuRun's reports now carry beside Chromium's own version
    // SABOTAGED, restored byte-identical: B3 the package name misread -> red here and in realGpuRun-selfcheck's live row.
    // v4936: W1 the directory start removed from playwrightVersion -> 1 red by name (this row, the package-directory fixture), restored sha256-identical. Found by the rig's clone-verify of v4936, red there only.
    const os = await import("node:os"), pw = resolvePlaywright(), v = playwrightVersion(pw.from);
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "swek-pwv-")), sub = path.join(d, "node_modules", "playwright-core", "lib");
    fs.mkdirSync(sub, { recursive: true }); fs.writeFileSync(path.join(d, "node_modules", "playwright-core", "package.json"), JSON.stringify({ name: "playwright-core", version: "9.8.7" }));
    fs.writeFileSync(path.join(d, "package.json"), JSON.stringify({ name: "not-playwright", version: "1.0.0" }));
    const nested = playwrightVersion(path.join(sub, "index.js")), none = playwrightVersion(path.join(d, "x.js")), blank = playwrightVersion("");
    const asDir = playwrightVersion(path.join(d, "node_modules", "playwright-core"));   // v4936: the package DIRECTORY itself, as resolvePlaywright returns a directory entry
    fs.rmSync(d, { recursive: true, force: true });
    let want = null; if (pw.from) { let dir = path.dirname(pw.from); try { if (fs.statSync(pw.from).isDirectory()) dir = pw.from; } catch { /* a file */ } for (let i = 0; i < 8 && !want; i++) { try { const q = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")); if (/^playwright(-core)?$/.test(q.name)) want = q.version; } catch {} dir = path.dirname(dir); } }
    ok("!! playwrightVersion: the nearest package.json above a file that names playwright or playwright-core (9.8.7 found two levels up, past nothing else, and in the package directory itself when that is what was resolved); another package's is not taken; no path, null; this box's resolved package read as it is",
        nested === "9.8.7" && asDir === "9.8.7" && none === null && blank === null && (pw.from ? v === want && /^\d+\.\d+/.test(v || "") : v === null), `here: ${v}`);
}

console.log(`\nplaywrightResolve-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILURE(S)"}`);
process.exit(fails === 0 ? 0 : 1);
