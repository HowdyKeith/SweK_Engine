#!/usr/bin/env node
// WebGLEngine/tools/ship/cliArgs-selfcheck.mjs -- v4647g
//
// GATES tools/ship/cliArgs.mjs -- the argument parser written because an option seven tools did not know
// about was IGNORED and the run proceeded for 1,914 s.
//
// The rows are arithmetic on hand-made argv arrays, then TWO REAL COMMAND LINES driven through spawnSync --
// quickSweep and sweepRotation -- because the whole finding is about what a command line does with a token,
// and a row that only calls parseArgs() would pass on a build whose CLI never calls it.
//
// *** THE CONTROL THAT MATTERS IS "A GOOD COMMAND LINE STILL RUNS". *** A parser that refuses everything
// makes every row above it pass and the tools unusable, which is the same shape as a runner that calls
// everything red. Both real invocations are driven both ways.
//
// v4647g SABOTAGES, RESULTS BY NAME:
//   TA. an unknown option is accepted instead of refused          -> 7 RED
//   TB. a missing value is accepted as its next token             -> 3 RED
//   TC. the next token is CONSUMED after a missing value          -> 1 RED
//   TD. a non-numeric value passes as NaN                         -> 2 RED
//   TE. zero and negatives are accepted as budgets                -> 1 RED
//   TF. nearestOption always returns the first known option       -> 5 RED
//   TG. parseArgs THROWS on a bad token instead of returning it   -> 3 RED
//   TH. the refusal is printed but the tool runs anyway           -> 1 RED
//
// v4826 SABOTAGES, RESULTS BY NAME (the 13 remaining silent tools converted; the census is at zero; every tool is DRIVEN):
//   S1. status.mjs stops parsing (back to ignoring what it is given)         -> 1 RED: the all-tools-refuse row (exit 2 for the wrong reason: no BACKLOG.md).
//   S2. parseOrExit exits 1, not 2                                           -> 4 RED: the pure exit-code row, both positional rows, and the all-tools row.
//   S3. a positional spec drops the bare words                               -> 1 RED: the `rest` row.
//   S4. a positional spec swallows unknown options too                       -> 2 RED: the positional-still-refuses row and the all-tools row.
//   S5. a silent reader written back into status.mjs                         -> 3 RED: the derived census, the zero ratchet, and the repair row.
//   S6. gateSelection parses below its work (no refusal)                     -> 1 RED: the all-tools row. THE CENSUS ALONE PASSES THIS ONE: it reads no argv the silent way, it
//       just never refuses. That is why the tools are driven and not only counted.
//   FINDING (the rows' first draft): the new rows were written name-first against a file whose ok() takes the CONDITION first, so every one passed with a
//   string for a condition -- eight rows printing `PASS  true`. The sabotage of the first row would have gone 0 red; noticed because the names did not print.
//   FINDING (the population): twenty-three tools in tools/ship import the parser, not the fifteen this gate was recording; the other eight (gateProfile,
//   realGpuRun, rtPipelineDiag, textureInProbe, threePatch, boxTimings and this round's three) were adopted without ever being driven. They are now.
//
// *** TA IS THE MEASUREMENT THIS FILE EXISTS FOR, AND IT RAN THE WRONG THING AGAIN WHILE BEING TAKEN. ***
// With unknown options accepted, `sweepRotation --gates eulerGpu` started the 21-gate rotation -- live, the
// same wrong run the typo produced the first time -- and `quickSweep --reed w4.json` started a full sweep.
// The first sabotage harness had no bound on those spawns and HUNG for minutes. Both real-CLI rows carry a
// 20,000 ms bound now: a refusal is 81 ms, so anything slower is the tool failing to refuse, and a bound
// turns a hang into a fast red. A HANG IS NOT A VERDICT, the same rule as a crash.
//
// *** TG CRASHED THIS GATE BEFORE IT REPORTED. *** The wrapper returned a bare `{ threw }`, so row one
// failed and `r.errors.length` then killed the run: ONE FAIL line where there should have been three.
// Ninth crash-instead-of-a-finding this session, mine, in the gate written one round after the round about
// that species. A throw is a RESULT that says it threw, and every row below it still runs.
//
// Run: node tools/ship/cliArgs-selfcheck.mjs
"use strict";
import path from "node:path";
import { spawnSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs, parseOrExit, nearestOption, editDistance, refusalLines, silentReaders, SILENT_READER, HUNTER,
         SILENT_AT_V4647G } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
const report = (m) => console.log("  ----  " + m);
const ok = (c, name, detail) => { console.log(`  ${c ? "PASS" : "FAIL"}${c ? "  " : "  !! "}${name}${detail ? "   " + detail : ""}`); if (!c) fails++; };
const sec = (t) => console.log("\n" + t);

const SPEC = Object.freeze({
    values: Object.freeze({ "--budget": "number", "--read": "path" }),
    flags: Object.freeze(["--json", "--full"]),
});
// *** NEVER THROWS, BY CONTRACT -- AND THE WRAPPER RETURNS A WHOLE RESULT WHEN IT DOES. ***
// The first draft returned bare `{ threw }`, so sabotage TG (parseArgs throws on a bad token) made row one
// fail and then killed the gate on `r.errors.length` of undefined -- ONE FAIL line and a TypeError, where
// there should have been a FAIL line per damaged row. Ninth crash-instead-of-a-finding this session, mine,
// in the gate written one round after the round about that exact species. A throw is now a RESULT that says
// it threw, so every row below still runs and names what the throw cost it.
const run = (argv) => {
    try { return parseArgs(argv, SPEC); }
    catch (e) { return { values: {}, flags: new Set(), errors: ["THREW: " + String(e && e.message)], threw: String(e && e.message) }; }
};

// ---------------------------------------------------------------------------------------------------------
sec("1. AN UNKNOWN OPTION IS REFUSED, AND THE REFUSAL NAMES THE ONE THAT WAS MEANT");
// ---------------------------------------------------------------------------------------------------------
{
    const r = run(["--reed", "w4.json"]);
    ok(!r.threw, "!! parseArgs RETURNS its errors and does not throw", r.threw || "a throw is a crash rather than a verdict, which is the species v4647f spent a round on");
    ok(!r.threw && r.errors.length >= 1 && /unknown option --reed/.test(r.errors[0]),
       "!! *** the unknown option is an ERROR, where it used to be a silent default ***",
       r.errors[0] || "(no error)");
    ok(/did you mean --read\?/.test(r.errors[0] || ""),
       "!! ...and the nearest known option is named", "one edit away. The 1,914 s run was --read against a build with none");
    // THE REAL TYPO, kept as a row because it is the one that wrote a wrong number into the timings file.
    const rot = { values: { "--gate": "path" }, flags: [] };
    const g = parseArgs(["--gates", "eulerGpu"], rot);
    ok(/unknown option --gates -- did you mean --gate\?/.test(g.errors[0] || ""),
       "!! *** --gates against a tool whose option is --gate is refused and corrected ***",
       "the typo that ran a 21-gate rotation and recorded eulerGpu AT THE CAP -- a cap reading filed as a runtime");
    const good = run(["--read", "w4.json"]);
    ok(!good.errors.length && good.values["--read"] === "w4.json",
       "CONTROL: the correctly spelled option parses and carries its value",
       "a parser that refuses everything makes every row above it pass and the tools unusable");
}

// ---------------------------------------------------------------------------------------------------------
sec("2. A VALUE THAT IS NOT THERE IS NOT A VALUE");
// ---------------------------------------------------------------------------------------------------------
{
    const r = run(["--read"]);
    ok(r.errors.length === 1 && /--read needs a value and got nothing/.test(r.errors[0]),
       "!! a trailing option with no value is refused", r.errors[0] || "(none)");
    const r2 = run(["--budget", "--json"]);
    ok(r2.errors.some((e) => /--budget needs a value and got --json/.test(e)),
       "!! *** `--budget --json` does NOT read the flag as the budget ***",
       "it used to: Number('--json') is NaN, every gate compares ms <= NaN, and an EMPTY SWEEP REPORTS SUCCESS");
    ok(r2.flags.has("--json") && r2.errors.length === 1,
       "!! ...and the flag it swallowed is still parsed, so one mistake makes one error",
       `${r2.errors.length} error(s). Consuming the next token would report on the wrong thing twice`);
}

// ---------------------------------------------------------------------------------------------------------
sec("3. A NUMBER IS A POSITIVE FINITE NUMBER, OR IT IS A REFUSAL");
// ---------------------------------------------------------------------------------------------------------
{
    ok(run(["--budget", "abc"]).errors.some((e) => /positive number and got "abc"/.test(e)),
       "!! a non-numeric value is refused rather than becoming NaN", "NaN selects no gate and reports a clean run");
    ok(run(["--budget", "0"]).errors.length === 1 && run(["--budget", "-5"]).errors.length === 1,
       "!! ...and so are zero and negatives",
       "all three are a run that selects nothing and then says it ran. An empty sweep that says ALL GREEN is " +
       "the worst output this tree can produce");
    const good = run(["--budget", "3000"]);
    ok(!good.errors.length && good.values["--budget"] === 3000 && typeof good.values["--budget"] === "number",
       "CONTROL: a real budget parses, as a number and not a string", "3000, not \"3000\" -- the compare is numeric");
    ok(!run(["--budget", "2.5"]).errors.length,
       "CONTROL: a fractional value is a number too, and is not refused for being one", "the rule is finite and positive, not integral");
}

// ---------------------------------------------------------------------------------------------------------
sec("4. A BARE WORD BELONGS TO NOTHING");
// ---------------------------------------------------------------------------------------------------------
{
    const r = run(["w4.json"]);
    ok(r.errors.length === 1 && /unexpected argument "w4.json"/.test(r.errors[0]),
       "a value with no option is refused", "`quickSweep w4.json` is a reasonable thing to type and means nothing");
    ok(!/did you mean/.test(r.errors[0]), "...and is NOT offered a spelling correction",
       "a filename is not a misspelled option, and guessing at one would be noise");
}

// ---------------------------------------------------------------------------------------------------------
sec("5. THE DISTANCE IS A DISTANCE, NOT A CONSTANT");
// ---------------------------------------------------------------------------------------------------------
{
    ok(editDistance("--gates", "--gate") === 1 && editDistance("", "abc") === 3 && editDistance("abc", "abc") === 0,
       "editDistance is the real thing on three hand-checked pairs", "1, 3, 0");
    const known = ["--budget", "--read", "--json"];
    ok(nearestOption("--reed", known) === "--read", "the nearest option is the nearest one", "--reed -> --read");
    ok(nearestOption("--wildlyDifferentThing", known) === null,
       "!! ...and something nothing is near gets NO suggestion",
       "a suggestion offered for every typo is a suggestion that carries no information -- the bound is 3 edits");
}

// ---------------------------------------------------------------------------------------------------------
sec("6. TWO REAL COMMAND LINES, REFUSED AND THEN RUN");
// ---------------------------------------------------------------------------------------------------------
// The defect was IN a command line. A row that calls parseArgs directly passes on a build whose CLI never
// calls it, which is how the --json branch rotted one round ago in this very tool.
{
    const node = process.execPath;
    // *** THE TIMEOUT IS PART OF THE CLAIM. *** A refusal is 81 ms; if one of these takes longer than a few
    // seconds the tool did NOT refuse, which is the whole defect. Measured while sabotaging this gate:
    // making parseArgs accept unknown options sent the refusal row into a real 32-minute sweep and the
    // harness hung. A bound turns that into a fast red, and an unbounded one turns it into a hang -- and a
    // hang is not a verdict, the same rule this file's neighbours keep rediscovering.
    const cli = (rel, argv, ms = 20000) => spawnSync(node, [path.join(ENG, rel), ...argv], { cwd: ENG, encoding: "utf8", timeout: ms });

    const qs = cli("tools/ship/quickSweep.mjs", ["--reed", "w4.json"]);
    ok(qs.status === 2 && /unknown option --reed -- did you mean --read\?/.test(qs.stderr || ""),
       "!! *** quickSweep REFUSES the typo, exit 2, before enumerating a single gate ***",
       `exit ${qs.status}. It used to run for 1,914 s and then crash`);
    ok(/nothing was run/.test(qs.stderr || "") && !/gates under/.test(qs.stdout || ""),
       "!! ...and says so, with no sweep line anywhere in its output",
       "the refusal has to be legible or it is another silence");

    const rot = cli("tools/ship/sweepRotation.mjs", ["--gates", "eulerGpu"]);
    ok(rot.status === 2 && /did you mean --gate\?/.test(rot.stderr || ""),
       "!! *** sweepRotation refuses --gates and names --gate ***",
       `exit ${rot.status}. This tool WRITES sweep-timings.json, so an argument it misreads becomes a number the tree carries`);

    // *** AND BOTH STILL RUN. *** Driven on the cheapest true invocation each has.
    const qsGood = cli("tools/ship/quickSweep.mjs", ["--read", path.join(ENG, "tools", "ship", "cliArgs-fixture.json")]);
    ok(qsGood.status !== 2 || !/unknown option/.test(qsGood.stderr || ""),
       "CONTROL: a correctly spelled quickSweep option is not refused",
       "a missing fixture file is a different failure from a rejected argument, and only the second one is this gate's");
    // The one row that legitimately RUNS something gets its own, larger bound.
    const rotGood = cli("tools/ship/sweepRotation.mjs", ["--gate", "tools/ship/timingSemantics-selfcheck.mjs", "--budget-s", "30"], 90000);
    ok(rotGood.status === 0 && /selection by name rather than by staleness/.test(rotGood.stdout || ""),
       "CONTROL: and the rotation still runs the one gate it is asked for, dry",
       `exit ${rotGood.status}. Without this the refusal rows pass on a parser that rejects everything`);
}

// ---------------------------------------------------------------------------------------------------------
sec("7. THE CENSUS OF WHAT IS STILL SILENT, DERIVED RATHER THAN CLAIMED");
// ---------------------------------------------------------------------------------------------------------
// *** THE FIRST DRAFT OF THIS SECTION WAS WRONG THREE WAYS AND THE GATE CAUGHT ALL THREE. *** It grepped
// for `const arg = (n`, which (a) matched cliArgs.mjs, whose header QUOTES the idiom it hunts -- the third
// hunter this session to fire on the prose describing its own quarry -- (b) matched the two REPAIRED tools,
// whose new reader is spelled the same way, and (c) MISSED packRelease, ship and refreshReleases, which
// commit the defect under different spellings. The detector is a SHAPE now: argv indexOf'd, next element
// returned. 5 hand-typed names became 13 derived ones.
{
    const fs = await import("node:fs");
    const live = silentReaders(path.join(ENG, "tools", "ship"), { fs: fs.default, path });
    const recorded = [...SILENT_AT_V4647G.tools].sort();
    ok(JSON.stringify(live) === JSON.stringify(recorded),
       "!! *** the tools still taking arguments the silent way are DERIVED, and match the record ***",
       `live ${live.length}, recorded ${recorded.length}. The first draft said ${SILENT_AT_V4647G.firstDraftSaid}`);
    ok(live.length === 0 && SILENT_AT_V4647G.wasSilent.length === 13 && SILENT_AT_V4647G.convertedAt === "v4826",
       "!! *** the ratchet is at ZERO: none of the 13 tools v4647g found is silent any more, and a new one would be a red the day it is written ***",
       `${live.length} silent now, ${SILENT_AT_V4647G.wasSilent.length} converted at ${SILENT_AT_V4647G.convertedAt}. It was a ceiling of 13 for 179 versions`);
    ok(SILENT_AT_V4647G.adopted.concat(SILENT_AT_V4647G.wasSilent).every((m) => !live.includes(m)),
       "!! neither the two adopted at v4647g nor the thirteen converted at v4826 are on the list, so the detector does not fire on the repair",
       "their reader is `parseOrExit(...)` / `(n in cli.values ...)`, and the first detector matched that anyway");
    ok(!live.includes(HUNTER) && SILENT_READER.test(fs.default.readFileSync(path.join(ENG, HUNTER), "utf8")),
       "!! *** the hunter EXCLUDES ITSELF BY PATH, and the exclusion is load-bearing ***",
       "cliArgs.mjs matches its own pattern -- its header quotes the idiom. Excluded by path and said so, " +
       "exactly as the licence scan was after it flagged the comment explaining it");

    // The three spellings the shape caught and a name-grep did not -- now that those three tools are repaired, the DETECTOR is shown on the old code, as literals.
    const OLD = {
        "packRelease (indexOf('--' + name))": 'const arg = (name) => {\n    const i = process.argv.indexOf("--" + name);\n    return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : "";\n};',
        "ship (a local `argv`)": 'const argv = process.argv;\nconst arg = (name, def = null) => { const i = argv.indexOf(name); return i > 0 && argv[i + 1] ? argv[i + 1] : def; };',
        "refreshReleases (a helper named flag)": 'const flag = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : null; };',
    };
    for (const [who, code] of Object.entries(OLD)) ok(SILENT_READER.test(code), `...the detector still fires on ${who}, the spelling the first detector missed`, "a different helper name, or indexOf('--' + name), or a local argv -- same defect");
    ok(!SILENT_READER.test('const CLI = parseOrExit("t", { values: { "--out": "path" } });\nconst out = CLI.values["--out"] || "";'), "...and does not fire on the repair");

    const spell = SILENT_AT_V4647G.gateSpellings;
    const livesIn = (opt, mod) => new RegExp(`"${opt}"`).test(fs.default.readFileSync(path.join(ENG, mod), "utf8"));
    ok(spell["--gates"].every((m) => livesIn("--gates", m)) && spell["--gate"].every((m) => livesIn("--gate", m)),
       "!! *** both spellings of the gate option are still live in this directory, and the record says which is where ***",
       "--gates in failLines and recordInputs (a LIST), --gate in sweepRotation (ONE). NOT unified: two " +
       "different asks, and merging them would be a silent widening. Refused and corrected instead");
    ok(refusalLines("t", ["x"], SPEC).some((l) => /options: --budget --read/.test(l)),
       "the refusal lists the options the tool actually takes", "a refusal that does not say what IS accepted is half a message");
}

// ---------------------------------------------------------------------------------------------------------
// v4826 -- parseOrExit AND THE POSITIONAL SPEC, PURE; THEN EVERY ONE OF THE FIFTEEN TOOLS, SPAWNED, REFUSING.
// The census above says no tool READS argv the silent way. It cannot say a converted tool REFUSES: a tool whose parse sits below the work, or whose
// spec was written with the option the typo hit, passes the census and still runs. So each is driven with an option nobody has ever spelled.
console.log("\nv4826. parseOrExit, the positional spec, and the fifteen tools");
{
    const ok2 = (name, cond, detail) => ok(cond, name, detail);   // this file ok() takes the condition FIRST; the rows below read name-first
    const io = (log) => ({ err: (l) => log.err.push(l), exit: (c) => { log.exit.push(c); } });
    const L1 = { err: [], exit: [] }, r1 = parseOrExit("t", { values: { "--out": "path" }, flags: ["--w"] }, ["--out", "x", "--w"], io(L1));
    ok2("a clean command line returns its values and flags and prints and exits NOTHING", r1.values["--out"] === "x" && r1.flags.has("--w") && L1.err.length === 0 && L1.exit.length === 0);
    const L2 = { err: [], exit: [] }; parseOrExit("t", { values: { "--out": "path" } }, ["--ot", "x"], io(L2));
    ok2("!! an unknown option prints the refusal (the error, the options accepted, 'nothing was run') and exits 2 -- never 1, which is a verdict about code", L2.exit[0] === 2 && /unknown option --ot -- did you mean --out/.test(L2.err[0]) && L2.err.some((l) => /options: --out/.test(l)) && L2.err.some((l) => /nothing was run/.test(l)), L2.err[0]);
    const L3 = { err: [], exit: [] }, r3 = parseOrExit("t", { values: { "--budget": "number" }, positional: true }, ["a.js", "--budget", "30", "b.js"], io(L3));
    ok2("a positional spec collects the bare words as `rest` (the changed files) and still takes its options", JSON.stringify(r3.rest) === '["a.js","b.js"]' && r3.values["--budget"] === 30 && L3.exit.length === 0);
    const L4 = { err: [], exit: [] }; parseOrExit("t", { values: { "--budget": "number" }, positional: true }, ["a.js", "--budgte", "30"], io(L4));
    ok2("...and an unknown OPTION is still refused under a positional spec (a file-taking tool must not become one that takes anything)", L4.exit[0] === 2 && /unknown option --budgte/.test(L4.err[0]));
    const L5 = { err: [], exit: [] }; parseOrExit("t", { values: { "--out": "path" } }, ["loose"], io(L5));
    ok2("a bare word under a spec that takes no files is refused, by name", L5.exit[0] === 2 && /unexpected argument "loose"/.test(L5.err[0]));

    // 2026-11-05 -- trainMlp6dof, trainMlp6dofClose and trainMlp6dofLeague (the box3d line) read --write-from and --out with indexOf and a silent default; converted to parseOrExit at the merge and driven here.
    // v4896 -- takeTvPackages, takeTvPlan, takeTruncations and takeSnowFrameTiming (the export-free commands written this round) import the parser and are driven below.
    // v4871 -- versionPreflight (--next, its version as a positional word) and shipVerdict (verify's options, read for the label) adopted
    // the parser. SABOTAGED: shipVerdict's parseOrExit line commented out -> this row RED (shipVerdict ran on past the option); restored.
    // 2026-11-17 -- subTurnSweepStudy (FOLLOW-UP 7) reads --set through parseOrExit from its first line; added here so it is driven.
    // 2026-11-17 -- subGiveWayStudy (FOLLOW-UP 6 of brain/SUB_FIELD_NAV_WIP.md) read --set with indexOf; section 7 found it the day it was merged; converted and driven here.
    // v4929 -- takeStationRun (the submarine stations' one-run replay) adopted the parser from its first line.
    // v4927 -- takeSeekerEccm and takeSubEnergy (the submarine duel series of claude/fish-vestibular-helper) read --set, --rung and --dir with indexOf and IGNORED an unknown option; converted to parseArgs at the ship (the refusal runs before any duel is flown) and driven here. takeSubTournament already refused one by its own message and was rewritten without the idiom only.
    // v4930 -- spaceDoctrineStudyCmd (the space approach doctrine round) read --preset and --dir with indexOf and IGNORED an unknown option; section 7 found it at the verdict; converted to parseOrExit (the refusal runs before any fight is flown) and driven here.
    // 2026-11-26 -- takeLplc2Subunits (the fly LPLC2 subunit round, run once) adopted the parser from its first line.
    // v4948 -- takeLplc2PopulationB (line B of the LPLC2 population, lifted from claude/epic-cori-2hm1my) shares takeLplc2Population's parser call; this
    // section found it unaccounted (red by name) before it was added here.
    const fs2 = (await import("node:fs")).default, NEWER = [/* 2026-12-31: fly Part 155 */ "tools/ship/takeLplc2Decay.mjs", /* 2026-12-31: fly Part 157 */ "tools/ship/takeLplc2Calcium.mjs", /* 2026-12-31: fly Part 159 */ "tools/ship/takeLplc2Limit.mjs", /* 2026-12-31: fly Part 161 */ "tools/ship/takeLplc2Weight.mjs", /* 2026-12-31: fly Part 163 */ "tools/ship/takeLplc2Eye.mjs", /* 2026-12-31: fly Part 165 */ "tools/ship/takeLplc2Output.mjs", /* 2026-12-31: fly Part 167 */ "tools/ship/takeLplc2Linger.mjs", /* 2026-12-31: fly Part 169 */ "tools/ship/takeLplc2Bend.mjs", /* 2026-12-31: fly Part 171 */ "tools/ship/takeLplc2Release.mjs", /* 2026-12-31: fly Part 173 */ "tools/ship/takeLplc2Speeds.mjs", /* 2026-12-31: fly Part 175 */ "tools/ship/takeLplc2Inputs.mjs", /* 2026-12-31: fly Part 177 */ "tools/ship/takeLplc2Slow.mjs", /* 2026-12-31: fly Part 179 */ "tools/ship/takeLplc2BySpeed.mjs", /* 2026-12-31: fly Part 181 */ "tools/ship/takeLplc2Both.mjs", /* 2026-12-31: fly Part 183 */ "tools/ship/takeLplc2Beside.mjs", /* 2026-12-31: fly Part 185 */ "tools/ship/takeLplc2Candidates.mjs", /* 2026-12-31: fly Part 187 */ "tools/ship/takeLplc2Layout.mjs", /* 2026-12-31: fly Part 189 */ "tools/ship/takeLplc2Appearance.mjs",
    /* 2026-12-31: fly Part 191 */ "tools/ship/takeLplc2Flash.mjs",
    /* 2026-12-31: fly Part 193 */ "tools/ship/takeT5Voltage.mjs", /* 2026-12-31: fly Part 195 */ "tools/ship/takeLplc2OnT5.mjs", /* 2026-12-31: fly Part 199 */ "tools/ship/takeT5Patched.mjs", /* 2026-12-31: fly Part 203 */ "tools/ship/takeT5Standing.mjs", /* 2026-12-31: fly Part 205 */ "tools/ship/takeLplc2SideBySide.mjs", /* 2027-01-01: fly Part 207 */ "tools/ship/takeLplc2Drives.mjs", /* 2027-01-01: fly Part 209 */ "tools/ship/takeLplc2Li17.mjs", /* 2027-01-01: escape round 41 */ "tools/ship/takeFlyEscapePounce.mjs", "tools/ship/takeFlyEscapeStalk.mjs", /* 2027-01-01: escape round 43 */ "tools/ship/takeFlyEscapeWary.mjs", "tools/ship/takeFlyEscapeEvery.mjs", /* 2026-12-25: what asks Visual Pinball how the town's table behaves, and the trainer of the brain that plays it */ "tools/ship/measureTownTable.mjs", "tools/ship/trainTownPinball.mjs", /* 2026-12-24 */ "tools/ship/changed.mjs", /* 2026-12-24: the town car's trainer, named by the parser-import row below */ "tools/ship/trainTownDriver.mjs", /* 2026-12-24: and the town fish's */ "tools/ship/trainTownFish.mjs", /* 2026-12-23: the fly-day demo's command (claude/inspiring-mayer-9mdcut): it refuses an unknown option through the parser and was in no list; added at the merge */ "tools/ship/flyDay.mjs", /* 2026-12-19: round B's two commands (register 52): each refuses an unknown option by name through the parser, and the parser-import row below named them as unaccounted until they were listed */ "tools/ship/flyBridgeSpread.mjs", "tools/ship/flyChainDelta.mjs", /* 2026-12-19: round H's command (register 53), the same */ "tools/ship/flyBridgeCold.mjs", /* 2026-12-20: round I's command (the VPX probe, registered at 441d1ca28), the same; it also refuses --eyemap by name before the parser runs */ "tools/ship/vpxProbe.mjs", /* 2026-12-21: Round P's two commands (docs/sprite-stacking.md section 19): the block reader and the one-file page builder; each refuses an unknown option by name through the parser (tried by hand first: exit 2, the option named, "nothing was run"), and the parser-import row below named them as unaccounted until they were listed */ "tools/ship/spriteStackBlock.mjs", "tools/ship/standalonePage.mjs", /* 2026-12-21: round Q's command (the closed loop, registered at 67c320e99), the same */ "tools/ship/vpxLoop.mjs", /* 2026-12-21: round R's command (registered at e2b86d982), the same */ "tools/ship/vpxLoopR.mjs", /* 2026-12-21: round S's command (registered at 057845fb5), the same */ "tools/ship/vpxLoopS.mjs", /* v4951 (the ship): four tools the merge brought taking arguments the silent way (section 7 named them: live 4, recorded 0), converted to parseOrExit -- tried by hand first (exit 2, the option named, "nothing was run"; a valid --count 1 --seconds 5 run of two of them still reads its values) */ "tools/ship/subFleetCauseDiag.mjs", "tools/ship/subFleetGapDiag.mjs", "tools/ship/subFleetTraceDiag.mjs", "tools/ship/tsncRigStudy.mjs", "tools/ship/takeLplc2Subunits.mjs", "tools/ship/takeLiveBrains.mjs", "tools/ship/takePeerFleet.mjs", "tools/ship/trainFishSeat.mjs", /* v4933: converted at the ship from the silent way, each refusing an unknown option by name */ "tools/ship/stealthFigure4Cmd.mjs", "tools/ship/trainLearnedCaptain.mjs", "tools/ship/trainLearnedCourier.mjs", "tools/ship/spaceDoctrineStudyCmd.mjs", /* 2026-11-26: the rock nav rounds' command (written at Round A through parseOrExit, and left off this list until this gate was run) and the study runner of the peer report runner */ "tools/ship/rockNavStudyCmd.mjs", "tools/ship/studyRunner.mjs", /* 2026-11-26: the space doctrine's Round 3 */ "tools/ship/strongGunnersStudyCmd.mjs", "tools/ship/adaptiveCapStudyCmd.mjs", "tools/ship/signalCapStudyCmd.mjs", "tools/ship/rockNavStrongStudyCmd.mjs", "tools/ship/subDepthReconcileCmd.mjs", "tools/ship/subFleetReconcileCmd.mjs", "tools/ship/takeStationRun.mjs", "tools/ship/takeSeekerEccm.mjs", "tools/ship/takeSubEnergy.mjs", "tools/ship/latenessStudy.mjs", "tools/ship/subNavRouteStudy.mjs", "tools/ship/subNavRouteCondStudy.mjs", "tools/ship/subTrafficUnderStudy.mjs", "tools/ship/navBudgetStudy.mjs", "tools/ship/navMissionStudy.mjs", "tools/ship/subDeepTransitStudy.mjs", "tools/ship/subTrafficDiveStudy.mjs", "tools/ship/navEnergyStudy.mjs", "tools/ship/subTurnSweepStudy.mjs", "tools/ship/subGiveWayStudy.mjs", "tools/ship/lockstepPeer.mjs", "tools/ship/lockstepRelay.mjs", "tools/ship/flakeProbe.mjs", "tools/ship/afterVerdict.mjs", "tools/ship/versionPreflight.mjs", "tools/ship/shipVerdict.mjs", "tools/ship/takeTvPackages.mjs", "tools/ship/takeTvPlan.mjs", "tools/ship/takeTruncations.mjs", "tools/ship/takeSnowFrameTiming.mjs", "tools/ship/takeYoutubeChannel.mjs", /* 2026-11-30: this line's round commands, written through parseOrExit and left off this list until the sweep ran this gate: series B FOLLOW-UPS 18 and 19, the LPLC2 population, the bomber's scale sweep, stations round 23 */ "tools/ship/subPlanEdgeCmd.mjs", "tools/ship/tankTurnAwayCmd.mjs", "tools/ship/takeLplc2Population.mjs", "tools/ship/bomberScaleSweepCmd.mjs", "tools/ship/captainsTurnAwayCmd.mjs", /* 2026-12-21: round T's command (registered at c9d1c17d5), the same */ "tools/ship/vpxLoopT.mjs", /* 2026-12-22: round U's command (registered at 638db74b1), the same */ "tools/ship/vpxLoopU.mjs", "tools/ship/vpxLoopV.mjs", "tools/ship/vpxLoopW.mjs", /* 2026-12-22: round Y's reader (registered at f707fa4e2), the same */ "tools/ship/vpxLoopY.mjs", "tools/ship/vpxLoopZ.mjs", "tools/ship/vpxLoopAA.mjs", "tools/ship/vpxLoopBB.mjs", /* 2026-12-23: fly Part 151's command, written through parseOrExit and left off this list until this gate was run; it refuses an unknown option by name (tried by hand: exit 2, "nothing was run") */ "tools/ship/takeLplc2Onset.mjs", /* 2026-12-24: fly Part 153's command, the same (tried by hand: it names the option and says nothing was run) */ "tools/ship/takeLplc2Growth.mjs"], BETWEEN = ["tools/ship/boxTimings.mjs", "tools/ship/gateProfile.mjs", "tools/ship/realGpuRun.mjs", "tools/ship/rtPipelineDiag.mjs", "tools/ship/textureInProbe.mjs", "tools/ship/threePatch.mjs", "tools/ship/trainMlp6dof.mjs", "tools/ship/trainMlp6dofClose.mjs", "tools/ship/trainMlp6dofLeague.mjs", /* 2026-12-02 (the v4937 publish merge): code-review's Fly Part 46 command, refusing an unknown option by name; it arrived undriven */ "tools/ship/takeFlyLatticeCalibration.mjs", /* 2026-12-12: the fly eye view's render command (brain/FLY_EYE_VIEW_WIP.md) adopted the parser from its first line */ "tools/ship/flyEyeViewRender.mjs", /* 2026-12-12: the engine-scene fly's render command (brain/FLY_ENGINE_VIEW_WIP.md) adopted the parser from its first line */ "tools/ship/flyEngineRender.mjs", /* 2026-12-13: the engine eye into the connectome fly (brain/FLY_ENGINE_VIEW_WIP.md section 11) adopted the parser from its first line */ "tools/ship/flyEyeLattice.mjs", /* 2026-12-13: the GPU gather on a flight (flyEngineGpu) and its resident-pipeline bench (flyGatherBench), the fly eye view stages 2c and 2b, adopted the parser from their first lines */ "tools/ship/flyEngineGpu.mjs", "tools/ship/flyGatherBench.mjs", /* 2026-12-13: Mitsuba 3's first hits as the reference for the stage 3 flights (register section 12) adopted the parser from its first line */ "tools/ship/flyEyeMitsubaFlight.mjs", /* 2026-12-13: the fly eye's optics grid (register section 13: the pitch, the colour channels, the two pathways) adopted the parser from its first line */ "tools/ship/flyEyeOptics.mjs", /* 2026-12-13: the gather in two passes (register section 14: the panorama once, then the cones) adopted the parser from its first line */ "tools/ship/flyGatherTwoPass.mjs", /* 2026-12-13: the frame itemised (register section 15: pack, write, dispatch, read, unpack) adopted the parser from its first line */ "tools/ship/flyGatherFrame.mjs", /* 2026-12-13: the engine's own cube capture itemised and a GPU luminance pass (register section 16) adopted the parser from its first line */ "tools/ship/flyCaptureCost.mjs", /* 2026-12-13: the whole frame on one device, the gather in the engine's page (register section 17) adopted the parser from its first line */ "tools/ship/flyWholeFrame.mjs", /* 2026-12-14: the fly eye's whole frame in motion, pipelined, in flight, by submits and in one submit (stages 2i to 2m) */ "tools/ship/flyMotionFrame.mjs", "tools/ship/flyPipeline.mjs", "tools/ship/flyRing.mjs", "tools/ship/flySubmit.mjs", "tools/ship/flyOneSubmit.mjs", "tools/ship/flyTurn.mjs", "tools/ship/flyDelivery.mjs", "tools/ship/flyApart.mjs", "tools/ship/flyCadence.mjs", "tools/ship/flyHear.mjs", "tools/ship/flyHearEngine.mjs", "tools/ship/flyGap.mjs", "tools/ship/flyAtlas.mjs", "tools/ship/flyTail.mjs", "tools/ship/flyMany.mjs", "tools/ship/flyLod.mjs", "tools/ship/flySpread.mjs", "tools/ship/flyPair.mjs", "tools/ship/flyCard.mjs", "tools/ship/flySched.mjs", "tools/ship/flyHearLoop.mjs", "tools/ship/flyDepth.mjs", "tools/ship/flyEyeFrame.mjs", "tools/ship/flyTrace.mjs", "tools/ship/flySweep.mjs", "tools/ship/flyChain.mjs", "tools/ship/flyModelStep.mjs", "tools/ship/flyChainFast.mjs", "tools/ship/flyBridgeStep.mjs", "tools/ship/takeLplc2PopulationB.mjs", /* 2026-12-23: the LPLC2 onset round's command, written through parseOrExit and left off this list until the slow-gate read ran this gate (the row below was red by its name) */ "tools/ship/takeLplc2FlashOnset.mjs", /* 2026-12-23: the sudden-change round's command, the same way */ "tools/ship/takeLplc2Sudden.mjs", /* v4949: H130's command, converted at the ship from the silent way */ "tools/ship/headToHead130Cmd.mjs", /* v4950: takeLifScale (the Shiu LIF model at the fly brain's size, from claude/wizardly-einstein-wr30pd) read --neurons, --synapses, --steps and --driven with indexOf and IGNORED an unknown option; section 7 found it the day it was merged; converted at the ship and driven here. SABOTAGED: the silent reader put back -> 3 RED (the derived census, the zero ratchet, the refusal row); restored md5-identical */ "tools/ship/takeLifScale.mjs", /* 2026-12-23: Round R's two commands (docs/fly-avatar-r.md, registered at 39f15e67e): the trained-episode bake and the painter's cost spread; each refuses an unknown option by name through the parser (tried by hand first: exit 2, the option named, "nothing was run"), the same way */ "tools/ship/flyAvatarBake.mjs", "tools/ship/flyAvatarCost.mjs"];
    const tools = [...SILENT_AT_V4647G.wasSilent, ...SILENT_AT_V4647G.adopted, ...BETWEEN, ...NEWER];
    const spawnRefusal = (m) => new Promise((resolve) => {
        const p = spawn(process.execPath, [path.join(ENG, m), "--an-option-nobody-has-spelled"], { cwd: ENG }); let out = ""; const t0 = Date.now();
        p.stdout.on("data", (d) => { out += d; }); p.stderr.on("data", (d) => { out += d; });
        const k = setTimeout(() => p.kill("SIGKILL"), 20000); p.on("close", (code) => { clearTimeout(k); resolve({ m, code, out, ms: Date.now() - t0 }); });
    });
    // 2026-12-22 -- the bomber line's twelve round tools that fly in shares read --share with indexOf and IGNORED an unknown option (a mistyped --read on a round not yet flown would have flown it); converted to parseOrExit
    // and driven here, on a line of their own so that two lines adding tools at once do not collide. SABOTAGED: the silent reader put back in one -> 3 RED; one left out here -> 1 RED (the importers row).
    tools.push("tools/ship/openPages.mjs");   // 2026-12-23: opens the pages before a release; it refuses an unknown option through the parser, before it starts a bridge or a browser
    tools.push("tools/ship/bomberAimGunners.mjs", "tools/ship/bomberBigTrainers.mjs", "tools/ship/bomberGpuBeam.mjs", "tools/ship/bomberGpuFair.mjs", "tools/ship/bomberHeadonAim.mjs", "tools/ship/bomberJetFair.mjs", "tools/ship/bomberKeepApart.mjs", "tools/ship/bomberSmallLead.mjs", "tools/ship/bomberTrainer240.mjs", "tools/ship/bomberTrainerChance.mjs", "tools/ship/bomberTrainerHeadon.mjs", "tools/ship/bomberTrimConfirm.mjs", "tools/ship/bomberTrainedGunners.mjs", "tools/ship/bomberTrainedConfirm.mjs", "tools/ship/bomberJetHeadonGuns.mjs", "tools/ship/bomberPageFights.mjs", "tools/ship/bomberJetsBehind.mjs", "tools/ship/bomberWatchConfirm.mjs", "tools/ship/bomberJetsBeam.mjs", "tools/ship/bomberJetSkills.mjs", "tools/ship/bomberTrainerSkills.mjs", "tools/ship/bomberApartPilots.mjs", "tools/ship/bomberShipHands.mjs", "tools/ship/bomberFiveTrainers.mjs", "tools/ship/bomberOwnPilots.mjs", "tools/ship/battleshipGuns.mjs", "tools/ship/bomberNarrowPasses.mjs", "tools/ship/bomberHeldSpeed.mjs", "tools/ship/bomberSharpPass.mjs", "tools/ship/bomberSharperSights.mjs", "tools/ship/bomberJet3Confirm.mjs", "tools/ship/bomberShipSights.mjs", "tools/ship/bomberSixAttackers.mjs", "tools/ship/battleshipOneEscort.mjs", "tools/ship/battleshipNearEscort.mjs", "tools/ship/battleshipNearEight.mjs", "tools/ship/battleshipTwoEscorts.mjs", "tools/ship/battleshipTwoShips.mjs", "tools/ship/battleshipTwoShipsEleven.mjs", "tools/ship/battleshipTwoShipsLeague.mjs", "tools/ship/battleshipRocks.mjs", "tools/ship/battleshipRocksAlone.mjs", "tools/ship/battleshipRocksNine.mjs", "tools/ship/battleshipRocksTwoEscorts.mjs", "tools/ship/battleshipMiddle.mjs", "tools/ship/battleshipAim.mjs", "tools/ship/battleshipLeague.mjs", "tools/ship/battleshipTrained.mjs", "tools/ship/battleshipFlyAim.mjs");
    // 2026-12-25 (the rain garden, after main was merged in) -- the garden's nine runs, the texture memory's command and the texture codec's six studies read their options with indexOf and a silent default (section 7 named them the first
    // time this gate met the branch: live 16, recorded 0). One was asked for something it did not know every time it ran: the study runner hands --cache to tsncRenderedStudy, which said nothing. Converted to parseOrExit and driven here.
    // SABOTAGED: the silent reader put back in flyCalmRun -> 3 RED; flyWideRun left out here -> 1 RED (the importers row); restored.
    tools.push("tools/ship/flyCalmRun.mjs", "tools/ship/flyCloudsRun.mjs", "tools/ship/flyFlightRun.mjs", "tools/ship/flyPondRun.mjs", "tools/ship/flyRainRun.mjs", "tools/ship/flyRoamRun.mjs", "tools/ship/flyShadowRun.mjs", "tools/ship/flyStormRun.mjs", "tools/ship/flySurgeRun.mjs", "tools/ship/flySwayRun.mjs", "tools/ship/flyWideRun.mjs", "tools/ship/takeTextureMemory.mjs", "tools/ship/tsncIntelCompareStudy.mjs", "tools/ship/tsncPackedStudy.mjs", "tools/ship/tsncRenderedStudy.mjs", "tools/ship/tsncSphereStudy.mjs", "tools/ship/tsncWebgpuPsnrStudy.mjs", "tools/ship/tsncWebgpuStudy.mjs");
    // 2026-12-28 -- the two that make the fly's head and the planes' engines read theirs the silent way since the day before (live 2, recorded 0). Converted. shrink.mjs reads three for the gates that use it, and has no command line: the first such gate is driven.
    tools.push("tools/ship/engineBake.mjs", "tools/ship/flyDoomBodyBake.mjs", "tools/ship/flyHeadBake.mjs", "tools/ship/townMadeUp-selfcheck.mjs");
    tools.push("tools/ship/flySuitorRun.mjs");   // 2027-01-02 -- the second fly's run adopted the parser when it was written; this row named it the first time it met the joined tree
    const runs = await Promise.all(tools.map(spawnRefusal)), bad = runs.filter((r) => !(r.code === 2 && /unknown option --an-option-nobody-has-spelled/.test(r.out) && /nothing was run/.test(r.out)));
    ok2("!! all " + tools.length + " tools -- the 13 converted at v4826, the 2 adopted at v4647g, the 6 adopted in between, the 3 written at v4826, afterVerdict (v4835), and versionPreflight and shipVerdict (v4871, which grew options) -- REFUSE an option nobody has spelled: exit 2, the option named, 'nothing was run', each inside 20 s", bad.length === 0, bad.length ? bad.map((r) => `${r.m} exit ${r.code}: ${r.out.split("\n")[0].slice(0, 90)}`).join(" | ") : `${runs.length} refused, slowest ${Math.max(...runs.map((r) => r.ms))} ms`);
    ok2("...and every tool in tools/ship that IMPORTS the parser to use it is in that list (so a tool that adopts later is driven too, or the gate names it as a library that has no command line)", (() => {
        const LIB = new Set(["tools/ship/shrink.mjs"]);   // a library: the gates that use it are the command lines (townMadeUp-selfcheck.mjs is driven above). Every other importer is one, and is driven
        const importers = fs2.readdirSync(path.join(ENG, "tools", "ship")).filter((f) => f.endsWith(".mjs") && !f.endsWith("-selfcheck.mjs") && f !== "cliArgs.mjs").map((f) => "tools/ship/" + f).filter((m) => /import\s*\{[^}]*\b(parseArgs|parseOrExit)\b[^}]*\}\s*from\s*"\.\/cliArgs\.mjs"/.test(fs2.readFileSync(path.join(ENG, m), "utf8")));
        const unaccounted = importers.filter((m) => !tools.includes(m) && !LIB.has(m));
        report("importers of the parser: " + importers.length + "; in the driven list " + importers.filter((m) => tools.includes(m)).length + "; declared " + importers.filter((m) => LIB.has(m)).length + "; unaccounted " + (unaccounted.join(", ") || "none"));
        return unaccounted.length === 0;
    })());
}

console.log(fails ? "\nFAIL -- " + fails + " check(s)" : "\nALL GREEN");
console.log("unchecked here: a tool with NO options that ignores a stray one (recordReach prints its report whatever it is given -- it reads no argv, so the detector " +
    "cannot see it); that the 13 converted tools still do their work with their real arguments, beyond the ones driven above (claimsGate, gateSelection, " +
    "refreshReleases, packRelease and the verdict were run by hand; verify and ship by the ship itself).");
process.exit(fails ? 1 : 0);
