// WebGLEngine/tools/ship/bomberReattackHeading-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberReattackHeading.mjs (docs/BOMBER-REATTACK-HEADING.md). Run: node tools/ship/bomberReattackHeading-selfcheck.mjs (~3 s; seed 11 only, no seed of the diagnostic).
// SABOTAGED 2026-12-09, before the diagnostic was run, each restored after:
//   Q1 SETTLED at 0.5 rad, not 0.05                         -> 4 red (constants, seed 11 twice, the reading)
//   Q2 the error measured the other way round               -> 2 red (seed 11, both arms)
//   Q3 the capturing wrapper nudges the heading it passes on -> 3 red (seed 11 both arms, the reading)
//   Q4 the check passes any heading                          -> 1 red (the check)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberReattackHeading.mjs";
import * as AP from "./bomberReattackApproach.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232]];
ok("!! seeds 2301-2332, fresh; the approach round's arms; SETTLED under 0.05 rad, ON LINE at 0.1 or less, a sample every 0.5 s", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 2301 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    T.ARMS === AP.ARMS && T.SETTLE === 0.05 && T.ON_LINE === 0.1 && T.SAMPLE_S === 0.5);
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-REATTACK-HEADING.md"), "utf8");
ok("the registration says the same", /Fresh seeds 2301-2332/.test(note) && /\*\*0\.05 rad\*\*/.test(note) && /STILL REVERSING/.test(note) && /LAG AFTER SETTLING/.test(note) && /ON LINE AT ENTRY/.test(note));
ok("the stops: no window -> none; |error| 0.1 or less -> ON LINE; never settled -> STILL REVERSING; settled -> LAG AFTER SETTLING", T.stopOf({ entry: null, settledAt: null }) === null && T.stopOf({ entry: { error: -0.1 }, settledAt: null }) === "ON LINE AT ENTRY" &&
    T.stopOf({ entry: { error: 0.11 }, settledAt: null }) === "STILL REVERSING" && T.stopOf({ entry: { error: -0.11 }, settledAt: 3 }) === "LAG AFTER SETTLING");
ok("!! the check: the same heading passes, across the wrap too; 1e-6 rad apart fails", T.sameHeading(1, 1) && T.sameHeading(Math.PI, -Math.PI) && !T.sameHeading(1, 1 + 1e-6) && !T.sameHeading(0, 0.3));
const two = T.ARMS.map((a) => T.flyArm(11, a));
ok("!! the check holds on seed 11 on every attack tick", two.every((f) => f.check.mismatch === 0 && f.check.ticks > 5000), J(two.map((f) => f.check)));
const w = two[0].attacks.find((a) => a.id === 2 && a.k === 2), s = two[1].attacks.find((a) => a.id === 2 && a.k === 2), f4 = two[0].attacks.find((a) => a.id === 4 && a.k === 1);
ok("!! seed 11 as flown when this gate was written: WIDE jet 2's re-attack never settles, starts 2.62 rad off and enters at 39.47 s, -0.1561 off, commanded -0.0761 rad/s, heading -0.0794: STILL REVERSING",
    w && w.settledAt === null && w.samples[0][1] === -2.6204 && J(w.entry) === J({ t: 39.47, error: -0.1561, cmdRate: -0.0761, headingRate: -0.0794, bank: -0.8694 }) && T.stopOf(w) === "STILL REVERSING", J(w && w.entry));
ok("!! ...STRAIGHT's settles at 39.27 s and enters at 49.93 s, -0.1207 off, commanded -0.0727 rad/s, heading -0.0522: LAG AFTER SETTLING; the first pass settles at 2.63 s: ON LINE AT ENTRY",
    s && s.settledAt === 39.27 && s.entry.t === 49.93 && s.entry.error === -0.1207 && s.entry.cmdRate === -0.0727 && s.entry.headingRate === -0.0522 && T.stopOf(s) === "LAG AFTER SETTLING" && f4.settledAt === 2.63 && T.stopOf(f4) === "ON LINE AT ENTRY", J([s && s.entry, f4.entry]));
const R = T.reading(two);
ok("the reading: re-attacks and first passes apart, by arm", R.per["silent+wide"].reattacks.main === "STILL REVERSING" && R.per["silent+straight"].reattacks.main === "LAG AFTER SETTLING" && R.per["silent+wide"].firstPasses.main === "ON LINE AT ENTRY" &&
    R.per["silent+wide"].reattacks.attacks === 9 && R.per["silent+wide"].reattacks.settled === 0 && R.void === false, J(R.per["silent+straight"].reattacks));
const src = fs.readFileSync(path.join(HERE, "bomberReattackHeading.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it flies the approach round's arenas, imported; refuses to run twice; this gate runs no diagnostic seed", /AP\.armArena\(seed, arm\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) &&
    ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
