// tools/ship/posixAssumption.mjs -- v4485
//
// *** THIS TREE IS DEVELOPED ON LINUX AND SHIPPED AS A ZIP THAT RUNS ON WINDOWS, AND UNTIL THIS ROUND
// NOTHING MEASURED THE GAP. *** Keith ran the gate suite on the rig against the v4477 archive and the
// failures were not findings about the tree -- they were the runner:
//
//     copiedOutsideVendor  "FIND: Parameter format not correct"     -- Windows FIND.exe is not POSIX find
//     songHeightfield      ERR_UNSUPPORTED_ESM_URL_SCHEME 'c:'      -- a path is not an import specifier
//     absenceScope         wanted accel/sceneBvh.mjs, got accel\... -- 10 checks, every one the separator
//     changedPaths         fatal: ambiguous argument 'HEAD~1'       -- the archive is not a git checkout
//
// Four gates, four DIFFERENT reasons, and a reader meeting them one at a time reads four defects. They are
// one: A GATE WRITTEN ON A POSIX BOX ENCODES THE BOX. That is v4484's finding one layer out -- there a single
// Linux path made 96 device gates unrunnable on the rig; here it is the shell, the loader, the separator and
// the source of truth, each doing the same thing in its own way.
//
// ---- *** WHAT IS ASSERTED AND WHAT IS ONLY COUNTED *** ---------------------------------------------------
//
// ASSERTED: the four measured instances are repaired, and no NEW POSIX-only shell-out or path-as-specifier
// arrives. Those are small, named populations where a detector's zero can be driven.
//
// COUNTED AND NOT ASSERTED: the separator population. 128 files call path.relative and 90 of them never
// normalise the result anywhere. That is a DENOMINATOR, NOT A DEFECT LIST -- a relative path that is only
// ever printed is fine on any platform, and the ones that bite are those compared against a stored "/" form.
// *** THREE STATIC RULES FOR "COMPARED AGAINST" WERE TRIED AND GAVE 53, 74 AND 90. *** A number that moves
// that far under one author in one round is not a measurement -- referenceKind-selfcheck.mjs's own words --
// so the narrow number is not shipped and the wide one is reported with this paragraph attached.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/**
 * *** THE ONE DEFINITION OF A SEPARATOR NORMALISATION. *** path.sep is "\\" on Windows, so any path built
 * with path.join or path.relative and then COMPARED against a recorded "a/b.mjs" is a comparison that
 * succeeds on the box it was written on and nowhere else.
 */
export const toPosix = (p) => String(p).split(path.sep).join("/").replace(/\\/g, "/");

/** POSIX-only command-line tools. Windows either lacks these or ships something else under the name. */
export const POSIX_TOOLS = Object.freeze([
    "find", "grep", "sed", "awk", "pkill", "which", "uname", "ps", "du", "wc", "xargs", "unzip",
]);

export const CLASSES = Object.freeze([
    Object.freeze({
        cls: "shell-tool",
        breaks: "a POSIX command-line tool is shelled out to; Windows has no such tool, or a different one " +
                "wearing the same name -- FIND.exe answers `find` and does something else entirely",
        fix: "walk the tree in Node, which every one of these was doing to a filesystem this process can read",
    }),
    Object.freeze({
        cls: "path-as-specifier",
        breaks: "a filesystem path is used as an ESM import specifier; an absolute Windows path begins " +
                "'C:' and Node reads that as a URL scheme it does not support",
        fix: "pathToFileURL(p).href, which is the only portable spelling of 'import this file'",
    }),
    Object.freeze({
        cls: "raw-separator",
        breaks: "a path built by path.join or path.relative is compared against, or recorded beside, a " +
                "stored \"/\" form -- true on the box it was written on and false on Windows",
        fix: "toPosix() at the boundary where the path becomes a RECORD rather than a filesystem argument",
    }),
    Object.freeze({
        cls: "git-assumed",
        breaks: "a git command runs with no check that there is a repository; the shipped archive is a zip, " +
                "so the gate does not fail, it CRASHES with a stack trace and no verdict",
        fix: "ask for the repository first and REFUSE by name -- v4424's rule that a runner must not read a " +
             "red as a crash, applied to the gate rather than to the runner",
    }),
]);

// The needles are ASSEMBLED rather than spelled, so this file and its gate are not themselves counted --
// v4409's rule (a fixture is not a gate) which this session has now been bitten by three times.
const EXECS = "(?:execSync|execFileSync|spawnSync)";
const SHELL_RE = new RegExp(EXECS + "\\(\\s*[\"'`]\\s*(" + POSIX_TOOLS.join("|") + ")\\b");
const SPEC_RE = new RegExp("import[^\"'`\\n]{0,40}from\\s*\"\\s*\\+\\s*JSON\\.stringify\\(\\s*path\\.");
const GIT_RE = new RegExp(EXECS + "\\(\\s*[\"'`]git[\"'`]");
const REL_RE = /path\.relative\(/g;
// v4680 -- AND `split(path.sep).join("/")`, which normalises exactly as toPosix does and which this rule could
// not see. The census moved 154 -> 159 callers with `normalised` flat at 54, which reads as five new
// raw-separator sites; three of the arrivals are this line's own (exitBusy, deadlineLeak, declaredCost's gate)
// and all three normalise, in this spelling. Recognising it moves `normalised` 54 -> 106 on the same 159
// callers: fifty-two files move from `never` to `normalised`. *** CORRECTED AT v4681: I WROTE THAT ALL
// FIFTY-TWO WERE "DOING IT CORRECTLY", AND AT LEAST TWO WERE NOT. *** The rule is FILE-level -- a file that
// normalises ONE path counts as normalised -- and the rig's v4680 verify then found live separator bugs in two
// files this idiom had just moved: glbTexture-selfcheck (an endsWith("/tools/...") exclusion) and
// tools/ship/probe/record.mjs (startsWith("/")). What moved is the proxy's reading, not a count of correct files.
// The census stays REPORTED, not asserted, for exactly this reason.
const NORM_RE = new RegExp("toPosix|replace\\(/\\\\\\\\/g|split\\(path\\.sep\\)\\.join\\([\"'`]/[\"'`]\\)");

/** Comment lines carry prose about these patterns; the code is what runs. */
const codeOf = (src) => src.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");

export function sources(dir = ENG, out = []) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (/node_modules|[\\/]vendor[\\/]|[\\/]dist[\\/]/.test(p)) continue;
        if (e.isDirectory()) sources(p, out);
        else if (/\.(mjs|js)$/.test(e.name)) out.push(p);
    }
    return out;
}

/**
 * The four classes, over a file list. `separator` is a POPULATION and the others are DEFECT LISTS -- the
 * difference is stated in the return shape so a caller cannot read one as the other.
 */
export function scan({ files = null, read = (f) => fs.readFileSync(f, "utf8"), skip = [] } = {}) {
    const list = (files || sources()).filter((f) => !skip.some((s) => f.endsWith(s)));
    const shellTool = [], pathSpecifier = [], gitAssumed = [];
    let relCallers = 0, relCalls = 0, relNormalised = 0;
    for (const f of list) {
        const code = codeOf(read(f));
        const rel = toPosix(path.relative(ENG, f));   // win32-ok: normalised by the helper around it
        const m = SHELL_RE.exec(code);
        // *** A PLATFORM BRANCH IS NOT AN ASSUMPTION, IT IS THE ANSWER TO ONE. *** ai-bridge/brainProcess.js
        // calls pkill in the `else` of a process.platform test whose other arm calls taskkill -- correct
        // code, and the first draft of this detector reported it, because a regex cannot see the branch it
        // sits inside. A file that asks which platform it is on has already done the thinking.
        if (m && !/process\.platform|win32|isWindows/.test(code)) shellTool.push({ file: rel, tool: m[1] });
        if (SPEC_RE.test(code)) pathSpecifier.push({ file: rel });
        // A git call is only a defect if nothing in the file asks whether a repository is there.
        if (GIT_RE.test(code) && !/rev-parse|\.git\b|isRepo|noRepo/.test(code)) gitAssumed.push({ file: rel });
        const n = (code.match(REL_RE) || []).length;
        if (n) { relCallers++; relCalls += n; if (NORM_RE.test(code)) relNormalised++; }
    }
    return Object.freeze({
        scanned: list.length,
        shellTool: Object.freeze(shellTool),
        pathSpecifier: Object.freeze(pathSpecifier),
        gitAssumed: Object.freeze(gitAssumed),
        // *** REPORTED, NOT ASSERTED. See the header: the narrow rule would not hold still. ***
        separator: Object.freeze({ callers: relCallers, calls: relCalls,
                                   normalised: relNormalised, never: relCallers - relNormalised }),
    });
}

/** What the rig measured, kept verbatim, because a repair is only checkable against the failure it repairs. */
/**
 * *** v4647 -- THE raw-separator CLASS HAS A SHAPE THIS MODULE'S DETECTOR CANNOT SEE, AND A SECOND BOX FOUND
 * BOTH LIVE INSTANCES WHILE THE SCAN REPORTED NOTHING. ***
 *
 * CLASSES already names it: "a path built by path.join or path.relative is compared against, or recorded
 * beside, a stored '/' form -- true on the box it was written on and false on Windows". The DETECTOR counts
 * files that call path.relative and asks whether the file mentions a normaliser ANYWHERE, which is a
 * file-level proxy and is reported rather than asserted, deliberately, per the header.
 *
 * Keith's gen-9 run turned up two, in OPPOSITE directions:
 *
 *   gateSweep-selfcheck   the PRODUCER normalises (enumerateGates pushes toPosix) and the expectation was
 *                         built with path.join. Cross-FILE: nothing in the gate's own text is wrong.
 *   meshLine-selfcheck    the EXPECTATION is a posix literal table in the same file and the scan used a bare
 *                         path.relative. Cross-FUNCTION, one file.
 *
 * *** A NARROW RULE WAS TRIED AND FALSIFIED RATHER THAN SHIPPED. *** The obvious detector is "a file that
 * uses toPosix AND still builds an expectation with path.join" -- mixed spelling within one file. Measured
 * against the ten known sites: NEITHER DEFECT USED toPosix BEFORE ITS FIX, so the rule separates nothing. It
 * would have found 0 of 2 and is not in this file.
 *
 * WHAT THE CENSUS ACTUALLY SAYS, read producer by producer rather than by regex:
 *   10 comparison sites in the gates spell an expectation with path.join
 *    8 are CORRECT -- their producer is path.relative, also native, so both sides move together. A
 *      find-and-replace to posix literals would have broken every one of them.
 *    2 were defective, both found by running on Windows and neither by any static rule here.
 *
 * So the instrument for this class is A SECOND BOX, and that is the finding rather than a gap to be closed
 * with a better regex. (2026-12-22: or a run under tools/ship/winPathNative.mjs, which spells every path as Windows does and turned
 * all thirteen gates of this class that a Windows box had read red at v4951 red here: brain/WIN_PATH_PROBE_2026-12-22.md.) What a reader should take from it: path.join in a comparison is not a defect. A
 * MISMATCH between the two sides is, and only the producer says which you have.
 */
export const SEPARATOR_SITES_AT_V4647 = Object.freeze({
    at: "v4647", found: 10, correct: 8, defective: 2,
    // v4824 -- sites ADDED since, each correct for the reason the header gives (both sides from the same native producer), named
    // with that producer rather than folded into the v4647 figures, which stay what was found then.
    // 2026-12-10 -- RETIRED: four of the eight v4647 sites compared a path.relative result with path.join("dir", "file"). The relative
    // path now normalises to "/" (winPathLint W4), so each expectation became the posix literal and the line is no longer a site.
    // 2026-12-22 -- CORRECTED for bezierEasing: its inline expectation did become a literal, but the SELF it filters itself out by stayed path.join, a named const this census cannot see (the gate below says so of gateSweep), and
    // the gate was red on a Windows laptop at v4951 until c7ff897bf. The other three were re-read: no path.join expectation is left in any of them.
    retiredCorrect: Object.freeze(["tools/ship/bezierEasing-selfcheck.mjs", "tools/ship/homography-selfcheck.mjs",
                                   "tools/ship/meshBVH-selfcheck.mjs", "tools/ship/singleSource-selfcheck.mjs"]),
    addedCorrect: Object.freeze([
        // 2026-12-10 -- the profile fallback's gate (v4943): profileBoxDir builds the box folder with path.join over SWEK_HOME (or the
        // home directory, ".swek"), "peerjobs" and "box", and the gate expects the same path.join over the same parts.
        Object.freeze({ at: "v4943", gate: "tools/ship/boxTimings-selfcheck.mjs",
            why: "expects path.join(t, \"h\", \"peerjobs\", \"box\") and path.join(os.homedir(), \".swek\", \"peerjobs\", \"box\") against profileBoxDir, which tools/ship/boxTimings.mjs builds with path.join over the same parts" }),
        Object.freeze({ at: "v4824", gate: "tools/ship/releaseWorkflow-selfcheck.mjs",
            why: "expects path.join(parent, name + \"_release\") inside outDirRefusal's message, which builds it with the same path.join" }),
        Object.freeze({ at: "v4845", gate: "tools/ship/playwrightResolve-selfcheck.mjs",
            why: "expects path.join(root, build, DXC_LEAVES[i]) in resolveDxcDir's tried list, which builds each entry with the same path.join over the same leaves" }),
        // v4877 -- the rotorcraft branch's trainer gate (merged from claude/sweet-lovelace): both sides are NATIVE paths of the same file, one from path.resolve in tools/ship/trainRotorPilot.mjs (DEFAULT_OUT and the GPU
        // brain's out) and one from path.join(ENG, "brain", ...) in the gate, each normalised by the platform to the same separator, so a win32 run compares two backslashed paths and a posix run two slashed ones.
        Object.freeze({ at: "v4877", gate: "tools/ship/trainRotorPilot-selfcheck.mjs",
            why: "expects path.join(ENG, \"brain\", ...) against DEFAULT_OUT and the GPU brain's out, which trainRotorPilot.mjs builds with path.resolve over the same directory; both are the platform's own normalised absolute path" }),
        // The unnumbered line's three trainer gates (the version is chosen at ship time): the same shape as v4877's, a trainer's default output built with path.resolve over brain/ and the gate's own path.join(ENG, "brain", ...) of the same file, each normalised by the platform to the same separator.
        Object.freeze({ at: "unnumbered line", gate: "tools/ship/trainDronePilot-selfcheck.mjs",
            why: "expects path.join(ENG, \"brain\", \"pilotDroneMlpWeightsDefault.json\") against the GPU brain's out, which trainDronePilot.mjs builds with path.resolve over the same directory; both are the platform's own normalised absolute path" }),
        Object.freeze({ at: "unnumbered line", gate: "tools/ship/trainSubPilot-selfcheck.mjs",
            why: "expects path.join(ENG, \"brain\", \"pilotSubWeightsFishWip.json\") against the fish circuit's out, which trainSubPilot.mjs builds with path.resolve over the same directory; both are the platform's own normalised absolute path" }),
        Object.freeze({ at: "unnumbered line", gate: "tools/ship/trainDogfightLeague-selfcheck.mjs",
            why: "expects path.join(ENG, \"brain\", ...) against the path loadFile hands its reader (which joins the module's brain directory, a path.resolve, with the file name) and path.join(\"/elsewhere\", file) against the path loadFile joins from a directory it is given; each pair is built by the same join over the same parts" }),
        // 2026-11-08 -- TWO GATES OF THIS BRANCH, each pair built by the same native producer over the same parts.
        Object.freeze({ at: "2026-11-08 this branch", gate: "tools/ship/gpuTaskManBridge-selfcheck.mjs",
            why: "expects path.join(\"/eng\", \"brain\", \"rig-results\", \"gpu-snapshots\") against path.dirname of the absolute path the bridge's save builds with path.join over the same root, so both sides are the platform's own normalised path" }),
        Object.freeze({ at: "2026-11-08 this branch", gate: "tools/ship/winPathLint-selfcheck.mjs",
            why: "expects path.join(real, \"f.txt\") against the join the shimmed child returns for a REAL root, which the shim deliberately leaves as the platform's own path.join (and its other hit is the text of a fixture, not a comparison the gate makes)" }),
        // 2026-11-05 -- the merge of the box3d line (six round gates whose results file is compared with the library's default) and the fish / fly line (two more): each pair is built by the same platform join over the same parts.
        // v4933 -- TWO GATES OF THE ROUND THAT SHIPPED AS v4933, each side built by path.join over the same parts.
        // v4939 -- the mutation harness's gate (merged at v4939): the farm's root, which makeFarm builds as path.join(path.join(iso, "w" + k), path.basename(eng)), against the gate's path.join(iso, "w3", "EngFix") of the same parts.
        Object.freeze({ at: "v4939", gate: "tools/ship/mutateIsolated-selfcheck.mjs",
            why: "expects path.join(iso, \"w3\", \"EngFix\") against makeFarm's root, which tools/ship/mutateIsolated.mjs builds with path.join over the same iso, w3 and the engine directory's basename; both are the platform's own normalised path" }),
        Object.freeze({ at: "v4933", gate: "ai-bridge/aiUsageBridge-selfcheck.mjs",
            why: "expects path.join(home, \".claude\", \".credentials.json\") (and the codex and env-dir forms) against credentialPath, which ai-bridge/aiUsageBridge.js builds with path.join over the same parts" }),
        Object.freeze({ at: "v4933", gate: "ai-bridge/tvpipeBridge-selfcheck.mjs",
            why: "expects path.join(HERE, \"node_modules\", \"@tvpipe\", \"sdk\", \"package.json\") against the autoInstall registry entry's detect path, which ai-bridge/autoInstall.js builds with path.join over the same parts" }),
        Object.freeze({ at: "2026-11-05 merge", gate: "tools/roundhouse/angularImpulseCensus-selfcheck.mjs",
            why: "expects path.join(ENG, \"physics\", \"mechanics\", \"box3dAngularImpulseCapResults.json\") against the census's DEFAULT_RESULTS, which angularImpulseCensus.mjs builds with path.resolve over the same directory; both are the platform's own normalised absolute path" }),
        Object.freeze({ at: "2026-11-05 merge", gate: "tools/roundhouse/box3dBothShips-selfcheck.mjs",
            why: "expects path.join(ENG, \"physics\", \"mechanics\", \"box3dBothShipsResults.json\") against DEFAULT_RESULTS, which the library builds with path.resolve over the same directory; both are the platform's own normalised absolute path" }),
        Object.freeze({ at: "2026-11-05 merge", gate: "tools/roundhouse/box3dHybridShips-selfcheck.mjs",
            why: "expects path.join(ENG, \"physics\", \"mechanics\", \"box3dHybridShipsResults.json\") against DEFAULT_RESULTS, built by the library with path.resolve over the same directory; both are the platform's own normalised absolute path" }),
        Object.freeze({ at: "2026-11-05 merge", gate: "tools/roundhouse/box3dPdJoust-selfcheck.mjs",
            why: "expects path.join(ENG, \"physics\", \"mechanics\", \"box3dPdJoustResults.json\") against DEFAULT_RESULTS, built by the library with path.resolve over the same directory; both are the platform's own normalised absolute path" }),
        Object.freeze({ at: "2026-11-05 merge", gate: "tools/roundhouse/orientationStep-selfcheck.mjs",
            why: "expects path.join(ENG, \"physics\", \"mechanics\", \"orientationStepResults.json\") against DEFAULT_RESULTS, built by the library with path.resolve over the same directory; both are the platform's own normalised absolute path" }),
        Object.freeze({ at: "2026-11-05 merge", gate: "tools/roundhouse/sixdofBox3d-selfcheck.mjs",
            why: "expects path.join(ENG, \"physics\", \"mechanics\", \"sixdofBox3dResults.json\") against DEFAULT_RESULTS, built by the library with path.resolve over the same directory; both are the platform's own normalised absolute path" }),
        Object.freeze({ at: "2026-11-05 merge", gate: "tools/ship/flyCxPilotFile-selfcheck.mjs",
            why: "expects path.join(\"/r\", OUT) against the path the tool's injected writer receives, which the tool builds with the same path.join over the same injected root; the same join on both sides over the same parts" }),
        Object.freeze({ at: "2026-11-05 merge", gate: "tools/ship/subSensedDetStudy-selfcheck.mjs",
            why: "expects the study's file under the engine folder (path.join over ENG and the file name) against the path the study's writer is handed, which the tool builds with path.resolve over the same directory; both are the platform's own normalised absolute path" }),
        // v4951 (the ship merge) -- the VPX probe's gate (round I, registered at 441d1ca28): findVpx returns rel through path.relative, findTable and defaultVpxDir
        // build with path.join, and the gate expects path.join over the same parts -- native on both sides, so correct on win32 too (the probe is a Windows tool and ran on the rig).
        Object.freeze({ at: "v4951", gate: "tools/ship/vpxProbe-selfcheck.mjs",
            why: "expects path.join(\"release\", \"VPinballX_BGFX64.exe\"), path.join(\"a\", \"b\", \"c\", ...), path.join(tmp, \"tab\", \"assets\", ...) and path.join(os.homedir(), \".swek\", \"vpx\") against findVpx's path.relative rel, findTable and defaultVpxDir, which tools/ship/vpxProbe.mjs builds with path.relative and path.join over the same parts" }),
        Object.freeze({ at: "2026-12-25 merge", gate: "tools/ship/tsncIntelCompare-selfcheck.mjs",
            why: "its made-up file system says yes to path.join(\"/bin\", \"tsnc-decoder\"), with .exe on Windows, which tools/ship/tsncIntelCompare.mjs builds with path.join over the same two parts; both sides are the platform's own spelling" }),
        Object.freeze({ at: "2026-12-25 merge", gate: "tools/ship/tsncWebgpuDecode-selfcheck.mjs",
            why: "expects path.join(\"D\", \"low__a.tsnc\") against the file of bundleFiles, which tools/ship/tsncWebgpuDecode.mjs builds with path.join over the same folder and name; both sides are the platform's own spelling" }),
    ]),
    defects: Object.freeze([
        Object.freeze({ gate: "tools/ship/gateSweep-selfcheck.mjs", where: "cross-file",
            saw: 'produced "real/z-selfcheck.mjs", expected path.join -> "real\\z-selfcheck.mjs" on win32' }),
        Object.freeze({ gate: "tools/ship/meshLine-selfcheck.mjs", where: "cross-function",
            saw: "NAMED keys are posix, the scan was a bare path.relative; five files in the table read as unexpected" }),
    ]),
    ruleTriedAndFalsified: "a file that uses toPosix AND builds an expectation with path.join -- 0 of 2, " +
                           "because neither defect's file mentioned toPosix at all before its repair",
    instrument: "a run on a Windows box; no static rule in this module found either",
    // The census counts an INLINE comparison. Hoisting the expectation into a const hides it -- measured by
    // sabotage, not assumed: reverting one repair's VALUE went 0 red and reverting its SHAPE went 3 red.
    censusSeesShapeNotProperty: "`x === path.join(...)` is counted; `const E = path.join(...); x === E` is not",
});

export const POSIX_AT_V4485 = Object.freeze({
    at: "v4485",
    rig: "Windows, node v24.17.0, the v4477 archive unzipped at C:/Intel/SweK_Engine_v4477",
    measured: Object.freeze([
        Object.freeze({ gate: "tools/ship/copiedOutsideVendor-selfcheck.mjs", cls: "shell-tool",
            saw: "FIND: Parameter format not correct", tool: "find" }),
        Object.freeze({ gate: "tools/ship/songHeightfield-selfcheck.mjs", cls: "path-as-specifier",
            saw: "ERR_UNSUPPORTED_ESM_URL_SCHEME: Received protocol 'c:'" }),
        Object.freeze({ gate: "tools/ship/absenceScope-selfcheck.mjs", cls: "raw-separator",
            saw: "want accel/sceneBvh.mjs, got accel\\sceneBvh.mjs", checks: 10 }),
        Object.freeze({ gate: "tools/ship/changedPaths-selfcheck.mjs", cls: "git-assumed",
            saw: "fatal: ambiguous argument 'HEAD~1': unknown revision" }),
    ]),
    // The separator population under ONE stated rule, so a later reading is comparable to this one.
    separatorRule: "a file calling path.relative, against whether the file mentions toPosix, a backslash " +
                   "replace, or split(path.sep).join('/') anywhere in its code (the third idiom added at v4680)",
    // *** v4534 -- RE-TAKEN. *** The row above allows the callers count to move by 4 "within what the round
    // itself moved", and several rounds moved it: 128 -> 133, five arrivals, one past the band. The record was
    // taken at v4487 and the WGSL and racing arcs have landed since. Re-taken under the SAME rule stated two
    // lines up, which is the only thing that makes this reading comparable to that one -- normalised rose
    // 38 -> 40 and never held at 90 -> 93, so nothing was un-normalised; the monotonic half of the assertion
    // is what carries the meaning and it was never in danger. Taken with the gate's own two files skipped,
    // because v4409's rule is that a census must not count the instrument.
    // v4569 -- RE-TAKEN: 133/182/40/93 -> 140/190/43/97. Seven callers arrived across three rounds of
    // sweep tooling and one engine round (render/exactHash.mjs and its gate, and the probe modules under
    // tools/ship/probe/). The NORMALISED count rose with them, which is the direction this record allows: a
    // fall would mean a repair was undone.
    // *** TAKEN UNDER THE GATE'S OWN SKIP LIST, WHICH IS THE RULE THE RECORD IS COMPARED BY. ***
    // My first re-take used a bare scan() and read 140/190/43/97; the gate compares against
    // scan({ skip: [posixAssumption.mjs, posixAssumption-selfcheck.mjs] }) so that this module and its gate
    // cannot inflate their own census, and that reads 138/188/41/97. A record taken under a different rule
    // from the one that checks it is a number nobody can re-derive -- which is the whole subject of
    // separatorRule beside it.
    // v4637 -- RE-TAKEN AT THE main MERGE, under the SAME skip rule the gate compares against (this module and
    // its own gate excluded, or the census inflates itself): 138/188/41/97 becomes 146/197/43/103. The merge
    // brought 8 more callers and 9 more calls; 2 of the arrivals normalise and 6 do not. NOTHING WAS
    // UN-NORMALISED -- normalised rose 41 -> 43 and never rose 97 -> 103, both monotonic, which is the half of
    // the assertion that distinguishes a population growing from a repair coming undone. A fall in `normalised`
    // would have meant somebody removed a toPosix() and that is the case this record exists to catch.
    // v4649 -- RE-TAKEN, under the same skip rule again: 146/197/43/103 becomes 154/207/54/100. This round
    // added eight callers and ten calls, and REPAIRED three: `never` FELL 103 -> 100 while `normalised`
    // rose 43 -> 54, which is the direction this record exists to confirm. The three are reachedLicences
    // (a walk whose allowance was keyed on forward slashes and matched nothing on Windows), the xbar
    // plugin generator (path.join put backslashes inside a file:// URL destined for macOS), and
    // fixtureLitter's own reclaim. The tolerance the gate compares by is +/- 4 callers; this round moved
    // eight, which is why it went red rather than because anything was undone -- and re-taking rather
    // than widening that tolerance is the point, since the tolerance is what catches a silent drift.
    // v4680 -- RE-TAKEN UNDER A CHANGED RULE, which is why separatorRule above changed with it: 154/207/54/100
    // becomes 159/216/106/53. The callers grew by five and the rule grew by one idiom, in one step, and the two
    // are separable: under the OLD rule the same tree reads 159/216/54/105, so the population moved +5/+9 with
    // nothing un-normalised, and the rule change alone moved 52 files from `never` to `normalised`.
    // v4764 -- RE-TAKEN, under the SAME skip rule: 146/197/43/103 becomes 151/205/44/107. Five callers arrived since the
    // merge -- among render/shaderRound-selfcheck.mjs, render/temporalLockGPU-selfcheck.mjs, tools/ship/constantRows.mjs,
    // tools/ship/probe/hooks.mjs and tools/ship/runnerCallers.mjs, which reached 150, the band's edge, without a re-take -- and
    // v4764's tools/ship/webgpuHarness.mjs, whose adapter log records a gate by its path relative to the engine root and
    // normalises it (replace backslashes), took it past. NORMALISED ROSE 43 -> 44, that one; nothing was un-normalised.
    // AT THE MERGE of the two re-takes above -- both taken from the same 146/197/43/103, so neither number is
    // this tree's, and neither is "more right": each counted its own branch's arrivals. RE-TAKEN on the merged
    // tree under v4680's rule and the gate's skip list: 166/227/113/53. Separable as before -- under the pre-v4680
    // rule it reads 166/227/56/110, so v4764's webgpuHarness (normalising) and this side's five sit together and
    // the idiom still accounts for 57 of `normalised`. Taken with every conflicted file keeping BOTH sides
    // (temporalResolve-selfcheck, quickSweep, sweepCoverage-selfcheck from main; webgpuHarness from the other
    // arc); a resolution that drops one of them moves this by one caller, and that is a re-take, not a widening.
    // v4778 -- 166/227/113/53 -> 171/236/115/56 at the rtx merge, under the same rule and skip list, measured
    // on the merged tree and on main just before it (888f776d^1) and the two diffed file by file. Main alone
    // had already moved to 166/226/114/52: tools/ship/runnerCallers.mjs went from two raw calls to one
    // normalising call in v4776's post-merge pass, a repair. The rtx line brought five callers and ten calls --
    // tools/bakeConnectomeTopology.mjs (normalises), tools/bakeGfcTopology.mjs, tools/bakeGunnerTrace.mjs,
    // tools/maleCnsBake.mjs and tools/mesh/mikktRef.mjs (do not). NOTHING WAS UN-NORMALISED; the five are one
    // past the band's +/- 4, which is why this is a re-take and not a tolerance.
    // v4826 -- 171/236/115/56 -> 176/245/120/56, under the same rule and skip list, taken with the gate's own scan. Measured on the committed tree just before this round's
    // files (a worktree of HEAD): 175/244/120/55 -- the lockstep round and main's v4823-v4825 had already moved it +4/+8/+5/-1, inside the band's +/- 4. THIS round's
    // part is one caller, one call and one `never`: tools/ship/flakeProbe.mjs builds the engine's own paths with path.join and never compares or records one with a
    // separator in it. NOTHING WAS UN-NORMALISED. 176 is one past the band, which is why this is a re-take and not a tolerance.
    // v4884 -- 181 callers / 126 normalising -> 187 / 132 at the merge of long-silence-elements-check (six more files that join a path, all of them normalising); calls and never held. Read off the gate, not typed.
    // v4853 -- 176/245/120/56 -> 181/254/126/55, under the same rule and skip list, taken with the gate's own scan, the callers diffed file by file against
    // v4826's tree (653e4703). Five new callers, EVERY ONE NORMALISING: tools/ship/afterVerdict.mjs (v4835), tools/ship/wasmTeardown.mjs (v4840),
    // tools/ship/adapterRecord-selfcheck.mjs (the definitionGates naming), tools/ship/headlessGpu.mjs (round 19's core) -- four, inside the band -- and
    // THIS round's tools/ship/realGpuRun.mjs (nativeGateList's relative paths), the fifth, one past it. NOTHING WAS UN-NORMALISED: a re-take, not a tolerance.
    // v4896 -- 187 callers / 132 normalising -> 193 / 136: six more files that join a path (the TV commands and gates, the snowGpu split gates), four normalising and two not; calls 254 -> 272. Read off the gate, not typed.
    // v4904 -- 193 callers / 136 normalising -> 198 / 137: five more files that join a path (this round's gates and tools: the needs gate, the brain panel's page rows, the compass and steer rows, the shallow-clone and ICD rows), one normalising and four not; calls 272 -> 281. Read off the gate, not typed.
    // 2026-11-08 -- 198 callers / 137 normalising -> 203 / 140, calls 281 -> 305 (never 61 -> 63), taken with the gate's own scan and skip list: this branch's new tools and gates that join a path (the round 7 to 11 readers and commands, the gputaskman bridge and client, the windows-path lint, the rotor, countermeasure and nav-3d commands), three normalising and two not -- the two being the path-using gates named in addedCorrect below. Read off the gate, not typed.
    // v4933 -- 203 callers / 140 normalising -> 208 / 142, calls 305 -> 311 (never 63 -> 66), taken with the gate's own scan and skip list at the ship of the round that built the PlayCanvas line, the fly studies and their command (tools/ship/studyCmd.mjs): 5 more files that join a path, 2 of them normalising. Nothing was un-normalised. Read off the gate, not typed.
    // 2026-11-27 (the publish merge of the open branches) -- 208 / 142 -> 216 / 143, calls 311 -> 327 (never 66 -> 73), taken with the gate's own scan and skip list:
    // main had moved to 209 / 143 since v4933, and the merge brought seven more callers, none normalising -- tools/lightingCost.mjs (claude/epic-cori-2hm1my),
    // tools/ship/{adaptiveCap,rockNav,signalCap,strongGunners}StudyCmd.mjs and tools/ship/studyRunner.mjs (claude/code-review-nr3a0i) and tools/ship/takeLplc2Subunits.mjs.
    // Read file by file: every one but studyRunner only PRINTS the relative path ("wrote ...", "REFUSED: ... exists"), and studyRunner hands it to its
    // plan as the work directory its child commands are given in their argv, a path the child resolves on either separator. Nothing un-normalised: a re-take, not a tolerance.
    // 2026-11-30 (the catch-up round) -- 216 / 143 -> 224 / 157, calls 327 -> 337 (never 73 -> 67), taken with the gate's own scan and skip list, diffed file by file against
    // the tree that took 216 (40dc2d66b). Eight new callers, this line's round commands: tools/ship/{bomberScaleSweep,captainsTurnAway,subDepthReconcile,subFleetReconcile,subPlanEdge,
    // tankTurnAway}Cmd.mjs and tools/ship/takeLplc2Population.mjs normalise; tools/ship/rockNavStrongStudyCmd.mjs does not, and only PRINTS the relative path ("wrote ...",
    // "REFUSED: ... exists"). Seven files moved from never to normalised, repairs: tools/lightingCost.mjs, tools/ship/{adaptiveCap,rockNav,signalCap,strongGunners}StudyCmd.mjs,
    // tools/ship/studyRunner.mjs and tools/ship/takeLplc2Subunits.mjs. NOTHING WAS UN-NORMALISED; eight callers is four past the band, which is why this is a re-take and not a tolerance.
    // 2026-12-02 (the v4937 publish merge) -- 224 / 157 -> 243 / 159, calls 337 -> 356 (never 67 -> 84), taken with the gate's own scan and skip list. code-review's
    // tree alone reads 225 / 158 (one more normalising caller since the catch-up round). Against it, diffed file by file: tools/glTimerCheck.mjs (epic-cori) normalises;
    // tools/ship/buildSubShipChanges.mjs and epic-cori's sixteen study commands (tools/ship/takeSubShip{ArmsRace,ArmsRace2..6,Attacker,ConvoyAttacker,ConvoySub,Hider,
    // Kgun,Mate,Pair,PoolShip,Round6Ship,ScreenRaid}.mjs) do not, and each only PRINTS the relative path ("wrote ...", "N changes -> ..."). Nothing un-normalised.
    // v4938 (four open branches published together) -- 243 / 159 -> 259 / 159, calls 356 -> 372 (never 84 -> 100), taken with the gate's own scan and skip list and
    // diffed file by file against origin/main's tree: the sixteen new callers are claude/epic-cori-2hm1my's mate study commands (tools/ship/takeSubShip{AgreeMate,
    // FaintMate,FaintMate2,FireHide,FireHide2,HardMate,HardMate2,HhSub,HhSub2,MateAbeam,MateFar,MateNear,MateStation,PairAbeam,PairMate,PairStation}.mjs), one call each,
    // and each only PRINTS the relative path ("wrote ..."). No file changed class; nothing un-normalised.
    // v4939 (seven open branches published together) -- 259 / 159 -> 277 / 159, calls 372 -> 390 (never 100 -> 118), taken with the gate's own scan and skip list: eighteen more files that join a path
    // (the merged rounds' commands and gates: the fly escape and gain rounds, the evade rounds, the nav studies, the garden patches and the mutation harness), none of them normalising. Read off the gate, not typed.
    // v4943 (six chat branches merged with H89-H102) -- 277 / 159 -> 300 / 162, calls 390 -> 413 (never 118 -> 138), taken with the gate's own scan and skip list:
    // twenty-three more callers, three more normalising.
    // Read off scan(), not typed; which files contributed was not diffed file by file this time.
    // 2026-12-10 (winPathLint's W4 taken to zero) -- 300 / 162 -> 305 / 297, calls 413 -> 418 (never 138 -> 8): every path.relative in a gate or
    // tool now normalises, so 135 callers changed class from never to normalising, and five new callers arrived (H103-H108's commands and
    // gates). The eight that never normalise build with path.join only. Read off the gate, not typed.
    // v4950 (the merge of origin/main and four chat branches, with the fly-eye rounds 49 to 51) -- 323 / 310 -> 358 / 320, calls 442 -> 477, never 13 -> 38, taken with the gate's own scan and skip list:
    // thirty-five more callers, ten of them normalising and TWENTY-FIVE NOT (the fly-brain line's H133-H168 commands and gates, the pinball and escape rounds, and this branch's fly gates and commands).
    // *** THE TWENTY-FIVE WERE NOT READ ONE BY ONE: *** the eight the record names above and the thirteen before them only printed a relative path; whether these do is the assumption this row carries, and a
    // reader who finds one that compares a built path against a stored "/" has found a defect this note did not look for. Read off the gate, not typed.
    separator: Object.freeze({ callers: 483, calls: 711, normalised: 469, never: 14 }),   // 2026-12-30 (the two-escorts-among-the-rocks round's command), read off the gate's scan: 482/709/468/14 -> 483/711/469/14. Before that: 2026-12-30 (the nine-among-the-rocks round's command), read off the gate's scan: 481/707/467/14 -> 482/709/468/14. Before that: 2026-12-29 (the battleship-alone-among-the-rocks round's command), read off the gate's scan: 480/705/466/14 -> 481/707/467/14. Before that: 2026-12-29 (the battleship-among-the-rocks round's command), read off the gate's scan: 479/703/465/14 -> 480/705/466/14. Before that: 2026-12-28 (the two-battleships-against-the-league round's command), read off the gate's scan: 478/701/464/14 -> 479/703/465/14. Before that: 2026-12-28 (the two-battleships-against-eleven round's command), read off the gate's scan: 477/699/463/14 -> 478/701/464/14. Before that: 2026-12-28 (the two-battleships round's command), read off the gate's scan: 476/697/462/14 -> 477/699/463/14. Before that: 2026-12-28 (the two-near-escorts round's command), read off the gate's scan: 475/695/461/14 -> 476/697/462/14. Before that: 2026-12-28 (the eight-with-the-near-escort round's command), read off the gate's scan: 474/693/460/14 -> 475/695/461/14. Before that: 2026-12-28 (the near-escort round's command), read off the gate's scan: 473/691/459/14 -> 474/693/460/14. Before that: 2026-12-27 (the one-escort round's command), read off the gate's scan: 472/689/458/14 -> 473/691/459/14. Before that: 2026-12-27 (the six-attackers round's command, two calls, and four files main had gained within the row's allowance), read off the gate's scan: 467/682/452/15 -> 472/689/458/14. Before that: 2026-12-26 (the merge of every open branch), read off the gate's scan: 462/677/450/12 -> 467/682/452/15. pageOpen and its gate normalise; the three that do not were READ and are right on Windows: takeTextureMemory prints its path, flyTasteFetch asks whether a file is inside a folder with path.sep itself, and webLive-selfcheck compares two paths both built by path. Before that: 2026-12-25 (the ship-sights round's command), read off the gate's scan: 461/675/449/12 -> 462/677/450/12. Before that: 2026-12-25 (the three-jets confirmation's command), read off the gate's scan: 460/673/448/12 -> 461/675/449/12. Before that: 2026-12-25 (the sharper-sights round's command), read off the gate's scan: 459/671/447/12 -> 460/673/448/12. Before that: 2026-12-25 (main brought into the fight-page branch), RE-TAKEN, read off the gate's scan: 450/653/438/12 -> 459/671/447/12; the branch's nine round commands, two lines each, normalised at the merge. Before that: 2026-12-24 (the bomber line merged), RE-TAKEN, read off the gate's scan: 365/488/353/12 -> 450/653/438/12; its 85 commands printed a raw path, two lines each, and were normalised at the merge. Before that: 2026-12-23 (seven chat branches merged), RE-TAKEN, read off the gate's scan: 358/477/320/38 -> 365/488/353/12, the Windows path rounds having normalised most of the rest. Before that: v4950, RE-TAKEN, read off the gate's scan: 323/442/310/13 -> 358/477/320/38. Before that: v4949, RE-TAKEN, read off the gate's scan: 316/435/303/13 -> 323/442/310/13. Seven new callers, all normalising: H125-H130's and H132's commands (the H130 and H132 ones arrived never-normalising and were repaired at the ship, each printing its written path through replace(/\\/g, "/")). Before that: v4948, RE-TAKEN, read off the scan, not set: 311/430/301/10 -> 316/435/303/13. Main at v4947 already read 315/434/302/13, inside the four-caller tolerance; v4948 adds one caller, tools/ship/takeLplc2PopulationB.mjs (line B's take script, a copy of takeLplc2Population's preamble), which normalises -- that fifth caller is what took the drift past tolerance and reddened the verdict. The three new `never` came with v4947's merge: the bomber series' lineup-scales, re-attack-aim and re-attack-lineup tools (left unnamed here ON PURPOSE: a path written in prose rescues an orphan from referenceKind's census, which the second v4948 verdict caught), each a path.relative(process.cwd(), OUT) inside a `wrote ...` log line only -- display, never compared, so not a defect. Before that: 2026-12-14 (the fly-eye branch, before its ship), RE-TAKEN, read off the scan, not set: 305/418/297/8 -> 311/430/301/10. Main itself read 309/428/301/8 (within this row's tolerance of the record); the branch adds two callers, tools/ship/flyEngineRender.mjs and tools/ship/flyEyeViewRender.mjs, whose insideOf reads only a leading ".." + path.sep (each marked win32-ok with that reason) -- correct, and never normalising, so `never` 8 -> 10 without a defect.
    rulesTried: Object.freeze([53, 74, 90]),
    notClaimed: "that the 90 are defects. A relative path that is only printed is portable already; the ones " +
                "that bite are compared against a stored form, and three static rules for 'compared against' " +
                "gave three different answers in one sitting.",
});

export function reportLines(s = null) {
    const r = s || scan();
    const L = ["POSIX assumptions -- a gate written on a POSIX box encodes the box"];
    for (const c of CLASSES) L.push(`    ${c.cls.padEnd(18)} ${c.breaks.slice(0, 96)}`);
    L.push(`  scanned ${r.scanned} source files`);
    L.push(`    shell-tool        ${r.shellTool.length}` +
           (r.shellTool.length ? ": " + r.shellTool.map((x) => `${x.file} (${x.tool})`).join(", ") : ""));
    L.push(`    path-as-specifier ${r.pathSpecifier.length}` +
           (r.pathSpecifier.length ? ": " + r.pathSpecifier.map((x) => x.file).join(", ") : ""));
    L.push(`    git-assumed       ${r.gitAssumed.length}` +
           (r.gitAssumed.length ? ": " + r.gitAssumed.map((x) => x.file).join(", ") : ""));
    L.push(`    raw-separator     ${r.separator.never} of ${r.separator.callers} callers never normalise ` +
           `(${r.separator.calls} calls) -- A DENOMINATOR, NOT A DEFECT LIST`);
    L.push("  the separator number is REPORTED: three static rules for 'compared against a stored form' gave " +
           "53, 74 and 90 in one sitting, and a number that moves that far under one author is not a measurement.");
    return L;
}
