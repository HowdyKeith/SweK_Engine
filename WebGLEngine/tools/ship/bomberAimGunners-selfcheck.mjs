// WebGLEngine/tools/ship/bomberAimGunners-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberAimGunners.mjs (docs/BOMBER-AIM-GUNNERS.md). Run: node tools/ship/bomberAimGunners-selfcheck.mjs (~8 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   B1 flown on the PD autopilot                 -> 1 red (seed 15)
//   B2 every arm on regular gunners              -> 1 red (seed 15)
//   B3 the guides never set                      -> 1 red (seed 15)
//   B4 the fight flown at 90 s                   -> 2 red (the arms row, seed 15)
//   B5 a start fair with 2 surviving             -> 2 red (the readings, the tie row)
//   B6 a pairing fair with 97 down               -> 1 red (the readings)
//   B7 a pairing fair with 31 down               -> 1 red (the readings)
//   B8 the tie by rammed dropped                 -> 1 red (the tie row)
//   B9 rammed bombers counted as survivors       -> 1 red (the tie row)
//   B10 reading 1 naming today's aim too         -> 1 red (the readings)
//   B11 reading 4's 16 lowered to 15             -> 1 red (the readings)
//   B12 reading 5 content with 64                -> 1 red (the readings)
// B10 first went 0 red: no planted world had today's aim fair and asked that reading 1 leave it out. The readings row now does.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberAimGunners.mjs";
import * as HA from "./bomberHeadonAim.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
ok("!! seeds 9501-9532, above every earlier bomber round's; four aims x three skills x four starts, 240 s; the pairings in the order ties are broken; the shares are the seeds, each once; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 9501 + i)) && Math.max(...HA.SEEDS) < T.SEEDS[0] && J(T.AIMS) === J(Object.keys(HA.GUIDES)) && J(T.SKILLS) === J(["perfect", "ace", "regular"]) && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.SECONDS === 240 &&
    J(T.PAIRS) === J(["base", "lead", "trim", "both"].flatMap((a) => ["perfect", "ace", "regular"].map((g) => `${a}-${g}`))) && T.ARMS.length === 48 && T.ARMS.every((a) => { const S = T.ARM_SPECS[a]; return a === `${S.aim}-${S.gunners}-${S.kind}`; }) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-aim-gunners.json");
const N = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-AIM-GUNNERS.md"), "utf8");
ok("the registration says the same", /Fresh seeds 9501-9532/.test(N) && /at least 3 of 32 bombers are down and at least 3 survive/.test(N) && /between 32 and 96 of 128 bombers are down/.test(N) && /bombers down closest to 64 of 128; on a tie, the one with fewer rammed, then the one listed first/.test(N) &&
    /`regular` gunners lose at least 16 more of 128 bombers to gunfire than `ace` ones do/.test(N) && /more than 64 of 128 bombers are down/.test(N));
const all = T.ARMS.map((a) => T.flyArm(15, a)), get = (a) => all.find((f) => f.arm === a);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every regular arm is the head-on aim round's fight (whose gate holds the pilot to the page's); every seat has its arm's skill and every trainer its aim; the ends as written",
    T.AIMS.every((a) => T.KINDS.every((k) => { const f = get(`${a}-regular-${k}`), h = HA.flyArm(15, `${a}-${k}`); return J([f.bomber, f.endAt, f.trainers, f.hits, f.tick]) === J([h.bomber, h.endAt, h.trainers, h.hits, h.tick]); })) && T.ARMS.every((a) => { const S = T.ARM_SPECS[a], b = T.armArena(15, a); return b.gunners === BF.GUNNERS[S.gunners] && b.arena.crafts.slice(1).every((c) => c.guide === HA.GUIDES[S.aim]); }) &&
    J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.trainers.map((s) => s[0]).join("")}:${f.hits}:${f.tick}`)) === J("base-perfect-beam:a:ddd:0:455 base-perfect-stern:a:ddd:0:1109 base-perfect-head-on:a:ddd:10:446 base-perfect-mixed:a:ddd:0:539 base-ace-beam:a:ddd:2:551 base-ace-stern:a:ddd:0:1197 base-ace-head-on:a:ddd:10:3387 base-ace-mixed:a:ddd:0:618 base-regular-beam:d:add:60:1214 base-regular-stern:d:dad:60:1733 base-regular-head-on:a:ddd:26:4081 base-regular-mixed:a:ddd:21:1335 lead-perfect-beam:a:ddd:0:468 lead-perfect-stern:a:ddd:0:1110 lead-perfect-head-on:c:ddc:14:366 lead-perfect-mixed:a:ddd:4:539 lead-ace-beam:a:ddd:8:536 lead-ace-stern:a:ddd:0:1198 lead-ace-head-on:c:dac:14:366 lead-ace-mixed:a:ddd:4:618 lead-regular-beam:a:dcc:19:831 lead-regular-stern:d:dad:60:1901 lead-regular-head-on:c:aac:14:366 lead-regular-mixed:d:aad:60:720 trim-perfect-beam:a:ddd:0:546 trim-perfect-stern:a:ddd:0:1126 trim-perfect-head-on:a:ddd:11:442 trim-perfect-mixed:a:ddd:0:538 trim-ace-beam:a:ddd:1:647 trim-ace-stern:a:ddd:0:1206 trim-ace-head-on:a:ddd:11:3526 trim-ace-mixed:a:ddd:0:618 trim-regular-beam:d:ada:60:1129 trim-regular-stern:d:aaa:60:1304 trim-regular-head-on:a:ddd:17:4141 trim-regular-mixed:d:add:60:1272 both-perfect-beam:a:ddd:23:463 both-perfect-stern:a:ddd:0:1126 both-perfect-head-on:a:ddd:32:404 both-perfect-mixed:a:ddd:0:538 both-ace-beam:a:ddd:39:546 both-ace-stern:a:ddd:0:1206 both-ace-head-on:a:ddd:32:2318 both-ace-mixed:a:ddd:0:615 both-regular-beam:d:aaa:61:632 both-regular-stern:d:aaa:60:1233 both-regular-head-on:d:dad:60:2924 both-regular-mixed:d:add:60:1213".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: pairing -> [down per start]; x: arm -> { rammed, fell }
const D0 = { "base-perfect": [0, 3, 0, 3], "base-ace": [2, 10, 10, 10], "base-regular": [10, 10, 10, 1], "lead-perfect": [8, 8, 8, 8], "lead-ace": [7, 8, 8, 8], "lead-regular": [29, 29, 29, 9], "trim-perfect": [30, 10, 10, 10], "trim-ace": [29, 29, 29, 10], "trim-regular": [13, 13, 13, 13], "both-perfect": [16, 16, 16, 17], "both-ace": [20, 19, 20, 20], "both-regular": [29, 28, 20, 18] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], p = `${S.aim}-${S.gunners}`, d = (o[p] ?? D0[p])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20, trainers: ["airborne", "destroyed", "collided"], hits: 0, tick: 900 }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (o, x) => T.reading(W(o, x)), Y = "A CORRECTED AIM HAS A FAIR PAIRING: ";
const Ry = R(), Rn = R(Object.fromEntries(T.PAIRS.map((p) => [p, [32, 32, 32, 32]]))), Rb = R({ "base-ace": [3, 10, 10, 9], "base-regular": [10, 10, 9, 3], "both-perfect": [16, 16, 16, 16], "both-ace": [20, 20, 20, 20] });
const Rt = R({ "both-perfect": [15, 15, 15, 15], "lead-perfect": [17, 17, 17, 17] }, { "lead-perfect-beam": { rammed: 2 }, "both-perfect-beam": { rammed: 1 } }), Rf = R({ "both-perfect": [15, 15, 15, 15], "lead-perfect": [17, 17, 17, 17] }), Rm = R({}, { "both-perfect-beam": { rammed: 14 } }), Ru = R({}, { "both-ace-beam": { fell: 4 } }), Rv = T.reading(W().slice(0, -1));
ok("the readings: a pairing with 2 surviving in a start, 31 down or 97 down in all is not fair and says why, 32 and 96 are; the evenest is the one closest to 64; 65 of 128 beats perfect gunners and 64 does not; 16 more is a difference and 15 is not; nothing fair names none; today's aim is named by its skills, and never in reading 1",
    Ry.r1 === Y + "lead-perfect, lead-regular, trim-regular, both-perfect, both-ace, both-regular" && Ry.r2 === "THE EVENEST IS both-perfect" && Ry.r3 === "TODAY'S AIM HAS NO FAIR PAIRING" && Ry.r4 === "BETTER GUNNERS STILL MATTER" && Ry.r5 === "BOTH BEATS EVEN PERFECT GUNNERS" && J(T.report(W())) === J(Ry.per) && J(T.pairing(Ry.per, "both-ace")) === J(Ry.pairs["both-ace"]) &&
    J(["lead-ace", "trim-perfect", "trim-ace", "base-ace", "base-perfect"].map((p) => Ry.pairs[p].why)) === J([["31 down in all"], ["beam: 2 survive"], ["97 down in all"], ["beam: 2 down"], ["beam: 0 down", "head-on: 0 down", "6 down in all"]]) && J(Ry.per["both-ace-beam"].lostBy) === J({ destroyed: 32, collided: 32 }) &&
    J(rr(Rn)) === J(["NO CORRECTED AIM HAS A FAIR PAIRING", "NONE", "TODAY'S AIM HAS NO FAIR PAIRING", "NOT SHOWN", "BOTH BEATS EVEN PERFECT GUNNERS"]) && Rb.r3 === "TODAY'S AIM IS FAIR WITH ace, regular" && Rb.r1.startsWith(Y) && !/base-/.test(Rb.r1) && Rb.r4 === "NOT SHOWN" && Rb.r5 === "NOT SHOWN", J([Ry, Rn, Rb].map(rr)));
ok("!! a tie goes to fewer rammed, then to the one listed first; a rammed bomber is neither down nor a survivor (14 rammed leave the beam 2 survivors, and BOTH against perfect is not fair)", Rt.r2 === "THE EVENEST IS both-perfect" && Rf.r2 === "THE EVENEST IS lead-perfect" && J(Rm.pairs["both-perfect"].why) === J(["beam: 2 survive"]) && Rm.pairs["both-perfect"].down === 65 && Rm.pairs["both-perfect"].rammed === 14 && R({}, { "both-ace-head-on": { rammed: 3 } }).headOnRammed.both === 3);
ok("a fallen BOTH-ace arm VOIDs 1, 2 and 4 only; a missing fight VOIDs everything", J(rr(Ru)) === J(["VOID (UNFLYABLE)", "VOID (UNFLYABLE)", Ry.r3, "VOID (UNFLYABLE)", Ry.r5]) && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberAimGunners.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
