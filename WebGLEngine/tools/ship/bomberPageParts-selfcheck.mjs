// WebGLEngine/tools/ship/bomberPageParts-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberPageParts.mjs (docs/BOMBER-PAGE-PARTS.md). Run: node tools/ship/bomberPageParts-selfcheck.mjs (~12 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   P1 NOSLIDE flying the slide under the line-up                   -> 2 red (seed 15, the source row)
//   P2 BEAMOFF inverted (wrapping only the beam's jets)             -> 2 red (seed 15, the source row)
//   P3 reading 1's G/2 lowered to G/4                               -> 1 red (the readings)
//   P4 reading 3's 12 survivors raised to 40                        -> 1 red (the readings)
//   P5 NEW-1.0 given the 1.15 radius                                -> 2 red (the setups row, seed 15)
// A planted-reading error was fixed before the sabotages: the fallen NOSLIDE world planted 29 downs and 4 falls in 32 fights (3 falls).
//   After the read: survivors counted as every bomber not shot down   -> 1 red (the rammed-bomber row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import * as T from "./bomberPageParts.mjs";
import * as PC from "./bomberPageConfirm.mjs";
import * as PB from "./bomberPageBeamfix.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)
const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const USED = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], ...Array.from({ length: 30 }, (_, i) => [5801 + 100 * i, 5832 + 100 * i]), [8501, 8532], [8601, 8632], [8701, 8732], [8801, 8832], [8901, 8932]];
const fresh = (seeds, a) => J(seeds) === J(Array.from({ length: 32 }, (_, i) => a + i)) && seeds.every((s) => USED.filter(([x]) => x !== a).every(([x, y]) => s < x || s > y));
const note = (f) => fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", f), "utf8");
const pin = (all) => J(all.map((x) => `${x.arm}:${x.bomberStatus[0]}:${x.jets.map((s) => s[0]).join("")}`));
const mk = (arm, down, { fell = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne", jets: ["airborne"] }));
const noRoundSeed = (T) => { const me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"); return ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))); };

ok("!! seeds 8801-8832, fresh in the bomber line and among the five rounds; six setups x four starts; 300 s; unflyable from 4 fallen",
    fresh(T.SEEDS, 8801) && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.SECONDS === 300 && T.RADIUS === 1.15 && J(T.SINGLES) === J(["radius", "noslide", "beamoff"]) &&
    J(T.SETUPS) === J({ old: { radius: null, wrap: "jets" }, radius: { radius: 1.15, wrap: "jets" }, noslide: { radius: null, wrap: "noslide" }, beamoff: { radius: null, wrap: "beamoff" }, "new-1": { radius: null, wrap: "page" }, new: { wrap: "page" } }) && T.SETUPS.new.radius === undefined &&
    T.ARMS.length === 24 && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-page-parts.json");
const N = note("BOMBER-PAGE-PARTS.md");
ok("the registration says the same", /Fresh seeds 8801-8832/.test(N) && /largest of the three single gains \(\+RADIUS, \+NOSLIDE, \+BEAMOFF\) is at least G\/2/.test(N) && /VOID if G <= 0/.test(N) && /downs at least 8 more of 32 than beam OLD/.test(N) &&
    /at least 12 of NEW-1\.0's 128 bombers survive/.test(N) && /beam NEW-1\.0 downs at least 8 fewer than beam NEW/.test(N));
const all = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(all), end = (f) => J([f.bomberStatus, f.jets]), get = (a) => all.find((x) => x.arm === a);
const ns = T.armArena(15, "noslide-stern").arena.crafts.slice(1), os = T.armArena(15, "old-stern").arena.crafts.slice(1);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): OLD and NEW end as the confirmation round's, BEAMOFF as the beam-fix round's FIX-1.0 (the same builds); NOSLIDE's pilots are line-up only, not OLD's; the ends as written",
    T.KINDS.every((k) => end(get(`old-${k}`)) === end(PC.flyArm(15, `${k}-old`)) && end(get(`new-${k}`)) === end(PC.flyArm(15, `${k}-new`)) && end(get(`beamoff-${k}`)) === end(PB.flyArm(15, `${k}-fix-1`))) &&
    ns.every((c, i) => c.pilot !== os[i].pilot) &&
    pin(all) === J("old-beam:a:dda old-stern:a:ddd old-head-on:d:aaa old-mixed:a:dda radius-beam:a:dda radius-stern:d:daa radius-head-on:d:aaa radius-mixed:d:dda noslide-beam:a:cca noslide-stern:a:ddd noslide-head-on:d:aaa noslide-mixed:d:daa beamoff-beam:a:ddd beamoff-stern:a:ddd beamoff-head-on:d:aaa beamoff-mixed:a:dda new-1-beam:a:ddd new-1-stern:a:ddd new-1-head-on:d:aaa new-1-mixed:a:dda new-beam:d:aaa new-stern:d:aaa new-head-on:d:aaa new-mixed:d:daa".split(" ")) &&
    J(R15.unflyable) === "[]" && !R15.valid, J(all.map((x) => x.bomberStatus)));
const D0 = { old: [1, 28, 30, 26], radius: [5, 30, 30, 30], noslide: [1, 29, 30, 27], beamoff: [2, 28, 30, 26], "new-1": [4, 30, 31, 30], new: [23, 31, 32, 32] };
const W = (o = {}, fl = {}) => T.ARMS.flatMap((a) => { const S = T.ARM_SPECS[a]; return mk(a, (o[S.setup] ?? D0[S.setup])[T.KINDS.indexOf(S.kind)], { fell: fl[a] ?? 0 }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4];
const Ry = T.reading(W()), Rc = T.reading(W({ radius: [20, 31, 31, 31], "new-1": [21, 32, 32, 32] })), Rg = T.reading(W({ new: [1, 28, 30, 26] })), Ru = T.reading(W({ noslide: [1, 20, 30, 27] }, { "noslide-stern": 4 })), Rv = T.reading(W().filter((f) => !(f.arm === "new-1-mixed" && f.seed === 31)));
ok("the readings: gains 10/2/1 of 33 carry nothing, no beam +8, 33 NEW-1.0 survivors and a beam 19 lower name 3 and 4; a radius gain of 28 carries it and wins the beam alone, 11 survivors are not two-sided and a beam 2 lower is not lost; G 0 VOIDs reading 1; a fallen NOSLIDE arm VOIDs reading 1 only; 31 fights VOID everything",
    J(rr(Ry)) === J(["NO ONE CHANGE CARRIES IT", "NO CHANGE ALONE WINS THE BEAM", "WITHOUT THE RADIUS IT IS TWO-SIDED", "WITHOUT THE RADIUS THE BEAM IS LOST"]) && J(Ry.gain) === J({ radius: 10, noslide: 2, beamoff: 1, "new-1": 10, new: 33 }) && Ry.new1Survivors === 33 && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rc)) === J(["ONE CHANGE CARRIES IT: radius", "radius ALONE WINS THE BEAM", "NOT SHOWN", "NOT SHOWN"]) && Rg.r1 === "VOID" &&
    J(rr(Ru)) === J(["VOID (UNFLYABLE)", "NO CHANGE ALONE WINS THE BEAM", "WITHOUT THE RADIUS IT IS TWO-SIDED", "WITHOUT THE RADIUS THE BEAM IS LOST"]) && !Rv.valid && rr(Rv).every((x) => x === "VOID"), J([Ry, Rc, Rg, Ru].map(rr)));
const ram = (n, arm) => { let k = 0; return W().map((f) => (f.arm === arm && f.bomberStatus === "airborne" && k++ < n ? { ...f, bomberStatus: "collided" } : f)); };   // n of that arm's surviving bombers rammed instead
ok("a rammed bomber is not a survivor (added after the read, 2026-12-22: the tool had counted every bomber not shot down, against the registration's 'survive')", T.reading(ram(5, "new-1-beam")).new1Survivors === 28);
const src = noComments(fs.readFileSync(path.join(HERE, "bomberPageParts.mjs"), "utf8"));
ok("each setup wraps as registered (wrapJets, wrapPage, line-up alone on every jet, line-up over the slide off the beam); NEW passes no radius option; refuses to fly twice; this gate flies no seed of the round",
    /if \(S\.wrap === "jets"\) JL\.wrapJets\(b\.arena\);/.test(src) && /else if \(S\.wrap === "page"\) JL\.wrapPage\(b\.arena, kinds\);/.test(src) && /else if \(S\.wrap === "noslide"\) b\.arena\.crafts\.slice\(1\)\.forEach\(\(c\) => \{ c\.pilot = JL\.lineupPilot\(c\.pilot, bomber, c\); \}\);/.test(src) &&
    /else b\.arena\.crafts\.slice\(1\)\.forEach\(\(c, i\) => \{ if \(kinds\[i\] !== "beam"\) c\.pilot = JL\.lineupPilot\(JL\.slidePilot\(c\.pilot, bomber\), bomber, c\); \}\);/.test(src) &&
    /\.\.\.\(S\.radius === undefined \? \{\} : \{ bomberRadiusScale: S\.radius \}\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && noRoundSeed(T));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
