// WebGLEngine/tools/ship/bomberPageScales-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberPageScales.mjs (docs/BOMBER-PAGE-SCALES.md). Run: node tools/ship/bomberPageScales-selfcheck.mjs (~4 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   C1 NEW passing bomberRadiusScale null instead of no option        -> 1 red (the source row; at 3 and 4 the default is none, so seed 15 cannot see it -- correct)
//   C2 NEW wrapped by wrapJets, not wrapPage                         -> 2 red (seed 15, the source row)
//   C3 reading 1's 8 more bombers lowered to 4                      -> 1 red (the readings)
//   C4 reading 4's 12 survivors lowered to 2                        -> 1 red (the readings)
//   After the read: survivors counted as every bomber not shot down   -> 1 red (the rammed-bomber row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import * as T from "./bomberPageScales.mjs";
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

ok("!! seeds 8501-8532, fresh in the bomber line and among the five rounds; scales 3 and 4 x four starts x OLD, NEW, NEW-1.15; 300 s; unflyable from 4 fallen",
    fresh(T.SEEDS, 8501) && J(T.SCALES) === "[3,4]" && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.SECONDS === 300 && T.RADIUS === 1.15 && T.ARMS.length === 24 &&
    T.ARMS.every((a) => { const S = T.ARM_SPECS[a]; return a === `s${S.scale}-${S.kind}-${a.endsWith("old") ? "old" : a.endsWith("1.15") ? "new-1.15" : "new"}` && S.page === (a.endsWith("old") ? "old" : "new") && S.radius === (a.endsWith("old") ? null : a.endsWith("1.15") ? 1.15 : undefined); }) &&
    T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-page-scales.json");
const N = note("BOMBER-PAGE-SCALES.md");
ok("the registration says the same", /Fresh seeds 8501-8532/.test(N) && /at scales \*\*3\*\* and \*\*4\*\*/.test(N) && /beam NEW downs at least 8 more of its 32 bombers than beam OLD/.test(N) && /beam NEW-1\.15 downs at least 8 more than beam NEW/.test(N) &&
    /NEW downs no more than 2 fewer than OLD in each/.test(N) && /at least 12 of NEW's 128 bombers survive/.test(N));
const all = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(all), wrapped = (n) => T.armArena(15, n).arena.crafts.slice(1).map((c) => typeof c.reattackMode === "function");
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): NEW leaves only the mixed start's beam jet unwrapped and wraps none from the beam; OLD wraps all; the ends as written",
    J(wrapped("s3-mixed-new")) === "[true,false,true]" && J(wrapped("s4-beam-new")) === "[false,false,false]" && J(wrapped("s3-beam-old")) === "[true,true,true]" &&
    pin(all) === J("s3-beam-old:a:dda s3-beam-new:d:dda s3-beam-new-1.15:d:dda s3-stern-old:d:aaa s3-stern-new:d:aaa s3-stern-new-1.15:d:aaa s3-head-on-old:d:aaa s3-head-on-new:d:aaa s3-head-on-new-1.15:d:aaa s3-mixed-old:d:aaa s3-mixed-new:d:aaa s3-mixed-new-1.15:d:aaa s4-beam-old:a:ddd s4-beam-new:d:dda s4-beam-new-1.15:d:dda s4-stern-old:d:aaa s4-stern-new:d:aaa s4-stern-new-1.15:d:aaa s4-head-on-old:d:aaa s4-head-on-new:d:aaa s4-head-on-new-1.15:d:aaa s4-mixed-old:d:aaa s4-mixed-new:d:aaa s4-mixed-new-1.15:d:aaa".split(" ")) &&
    J(R15.unflyable) === "[]" && !R15.valid, J(all.map((x) => x.bomberStatus)));
const D0 = { beam: [2, 10, 18], stern: [28, 26, 30], "head-on": [30, 28, 30], mixed: [20, 18, 20] }, TT = ["old", "new", "new-1.15"];
const W = (o = {}, fl = {}) => T.ARMS.flatMap((a) => { const S = T.ARM_SPECS[a], t = TT.find((x) => a.endsWith("-" + x) && !(x === "new" && a.endsWith("1.15"))); return mk(a, o[a] ?? D0[S.kind][TT.indexOf(t)], { fell: fl[a] ?? 0 }); });
const keys = (r) => [3, 4].flatMap((s) => [1, 2, 3, 4].map((i) => r[`r${i}@${s}`]));
const Ry = T.reading(W()), Rn = T.reading(W({ "s3-beam-new": 9, "s3-beam-new-1.15": 16, "s3-mixed-new": 17 })), Rs = T.reading(W({ "s4-beam-new": 30, "s4-stern-new": 32, "s4-head-on-new": 32, "s4-mixed-new": 31 }));
const Ru = T.reading(W({ "s3-stern-new": 20 }, { "s3-stern-new": 4 })), Rv = T.reading(W().filter((f) => !(f.arm === "s4-stern-old" && f.seed === 31)));
ok("the readings: beam +8, the radius +8, the others -2 and 46 survivors name all eight; +7, +7 and a mixed -3 at 3 name 1, 2 and 3 not there and leave 4 alone; 3 survivors at 4 are not two-sided; a fallen stern NEW at 3 VOIDs 3@3 and 4@3 only; 31 fights VOID everything",
    J(keys(Ry)) === J([3, 4].flatMap((s) => [`THE NEW PAGE WINS MORE BEAMS AT ${s}`, `THE RADIUS IS NEEDED AT ${s}`, `NO START IS WORSE AT ${s}`, `THE NEW PAGE STAYS TWO-SIDED AT ${s}`])) && Ry.newSurvivors[3] === 46 && J(T.report(W())) === J(Ry.per) &&
    J(keys(Rn).slice(0, 4)) === J(["NOT SHOWN", "NOT SHOWN", "NOT SHOWN", "THE NEW PAGE STAYS TWO-SIDED AT 3"]) && J(keys(Rn).slice(4)) === J(keys(Ry).slice(4)) &&
    Rs["r4@4"] === "NOT SHOWN" && Rs.newSurvivors[4] === 3 && Rs["r1@4"] === "THE NEW PAGE WINS MORE BEAMS AT 4" &&
    Ru["r3@3"] === "VOID (UNFLYABLE)" && Ru["r4@3"] === "VOID (UNFLYABLE)" && Ru["r1@3"] === "THE NEW PAGE WINS MORE BEAMS AT 3" && Ru["r3@4"] === "NO START IS WORSE AT 4" && !Rv.valid && keys(Rv).every((x) => x === "VOID"),
    J([Ry, Rn, Rs, Ru].map(keys)));
const ram = (n, arm) => { let k = 0; return W().map((f) => (f.arm === arm && f.bomberStatus === "airborne" && k++ < n ? { ...f, bomberStatus: "collided" } : f)); };   // n of that arm's surviving bombers rammed instead
ok("a rammed bomber is not a survivor (added after the read, 2026-12-22: the tool had counted every bomber not shot down, against the registration's 'survive')", T.reading(ram(4, "s3-head-on-new")).newSurvivors[3] === 42 && T.reading(ram(4, "s3-head-on-new")).newSurvivors[4] === 46);
const src = noComments(fs.readFileSync(path.join(HERE, "bomberPageScales.mjs"), "utf8"));
ok("NEW passes no radius option (S.radius undefined) and wraps by wrapPage; OLD passes null and wraps by wrapJets; refuses to fly twice; this gate flies no seed of the round",
    /\.\.\.\(S\.radius === undefined \? \{\} : \{ bomberRadiusScale: S\.radius \}\)/.test(src) && /if \(S\.page === "new"\) JL\.wrapPage\(b\.arena, b\.scenario\.fighters\.map\(\(q\) => q\.kind\)\); else JL\.wrapJets\(b\.arena\);/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && noRoundSeed(T));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
