// WebGLEngine/tools/ship/bomberPageGunners-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberPageGunners.mjs (docs/BOMBER-PAGE-GUNNERS.md). Run: node tools/ship/bomberPageGunners-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   G1 the build passing bomberRadiusScale null (not the page's)     -> 2 red (seed 15, the source row)
//   G2 wrapJets instead of wrapPage                                  -> 2 red (seed 15, the source row)
//   G3 reading 3 leaving regular >= green out                        -> 1 red (the readings)
//   G4 reading 4's 32 perfect downs lowered to 1                     -> 1 red (the readings)
//   G5 every arm given regular gunners                            -> 2 red (the arms row, seed 15)
//   After the read: survivors counted as every bomber not shot down   -> 1 red (the rammed-bomber row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import * as T from "./bomberPageGunners.mjs";
import * as PC from "./bomberPageConfirm.mjs";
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

ok("!! seeds 8601-8632, fresh in the bomber line and among the five rounds; perfect, ace, regular, green x four starts; 300 s; unflyable from 4 fallen",
    fresh(T.SEEDS, 8601) && J(T.SKILLS) === J(["perfect", "ace", "regular", "green"]) && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.SECONDS === 300 &&
    J(T.ARMS) === J(T.SKILLS.flatMap((g) => T.KINDS.map((k) => `${g}-${k}`))) && T.ARMS.every((a) => `${T.ARM_SPECS[a].gunners}-${T.ARM_SPECS[a].kind}` === a) && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-page-gunners.json");
const N = note("BOMBER-PAGE-GUNNERS.md");
ok("the registration says the same", /Fresh seeds 8601-8632/.test(N) && /at least 12 `ace` bombers survive/.test(N) && /at least 12 `perfect` bombers survive/.test(N) && /perfect >= ace >= regular >= green/.test(N) && /at least 32 `perfect` bombers are downed/.test(N));
const all = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(all), end = (f) => J([f.bomberStatus, f.jets]);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): the regular arms end as the confirmation round's NEW (the same build); the ends as written",
    T.KINDS.every((k) => end(all.find((x) => x.arm === `regular-${k}`)) === end(PC.flyArm(15, `${k}-new`))) &&
    pin(all) === J("perfect-beam:a:ddd perfect-stern:d:daa perfect-head-on:d:aaa perfect-mixed:d:dda ace-beam:a:ddd ace-stern:a:ddd ace-head-on:d:aaa ace-mixed:d:dda regular-beam:d:aaa regular-stern:d:aaa regular-head-on:d:aaa regular-mixed:d:daa green-beam:d:aaa green-stern:d:aaa green-head-on:d:aaa green-mixed:d:aaa".split(" ")) &&
    J(R15.unflyable) === "[]" && !R15.valid, J(all.map((x) => x.bomberStatus)));
const D0 = { perfect: [22, 22, 22, 22], ace: [27, 27, 27, 27], regular: [29, 30, 30, 29], green: [31, 31, 31, 31] };
const W = (o = {}, fl = {}) => T.ARMS.flatMap((a) => { const [g, ...k] = a.split("-"), i = T.KINDS.indexOf(k.join("-")); return mk(a, (o[g] ?? D0[g])[i], { fell: fl[a] ?? 0 }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4];
const Ry = T.reading(W()), Ra = T.reading(W({ ace: [29, 29, 29, 30] })), Ro = T.reading(W({ green: [28, 28, 28, 28] })), Rp = T.reading(W({ perfect: [8, 8, 8, 7] })), Ru = T.reading(W({}, { "perfect-beam": 4 })), Rv = T.reading(W().filter((f) => !(f.arm === "green-mixed" && f.seed === 31)));
ok("the readings: 40, 20, 10 and 4 survivors with 88 perfect downs name all four; 11 ace survivors are not two-sided; green over regular breaks the order; 31 perfect downs is not a win; a fallen perfect arm VOIDs 2, 3 and 4 but not 1; 31 fights VOID everything",
    J(rr(Ry)) === J(["ACE GUNNERS MAKE IT TWO-SIDED", "PERFECT GUNNERS MAKE IT TWO-SIDED", "SKILL ORDERS THE FIGHT", "THE JETS STILL WIN AGAINST PERFECT GUNNERS"]) && J(Ry.survivors) === J({ perfect: 40, ace: 20, regular: 10, green: 4 }) && J(T.report(W())) === J(Ry.per) &&
    Ra.r1 === "NOT SHOWN" && Ra.survivors.ace === 11 && Ra.r3 === "SKILL ORDERS THE FIGHT" && Ro.r3 === "NOT SHOWN" && Rp.r4 === "NOT SHOWN" && Rp.r2 === "PERFECT GUNNERS MAKE IT TWO-SIDED" &&
    Ru.r1 === "ACE GUNNERS MAKE IT TWO-SIDED" && [Ru.r2, Ru.r3, Ru.r4].every((x) => x === "VOID (UNFLYABLE)") && !Rv.valid && rr(Rv).every((x) => x === "VOID"), J([Ry, Ra, Ro, Rp, Ru].map(rr)));
const ram = (n, arm) => { let k = 0; return W().map((f) => (f.arm === arm && f.bomberStatus === "airborne" && k++ < n ? { ...f, bomberStatus: "collided" } : f)); };   // n of that arm's surviving bombers rammed instead
ok("a rammed bomber is not a survivor (added after the read, 2026-12-22: the tool had counted every bomber not shot down, against the registration's 'survive')", T.reading(ram(1, "ace-beam")).survivors.ace === 19);
const src = noComments(fs.readFileSync(path.join(HERE, "bomberPageGunners.mjs"), "utf8"));
ok("the build is the page's (no scale, no radius option, wrapPage by each jet's start); refuses to fly twice; this gate flies no seed of the round",
    /BF\.build\(seed, S\.kind, \{ gunners: S\.gunners, fighterClass: "jet", seconds: SECONDS \}\);\n\s*JL\.wrapPage\(b\.arena, b\.scenario\.fighters\.map\(\(q\) => q\.kind\)\);/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && noRoundSeed(T));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
