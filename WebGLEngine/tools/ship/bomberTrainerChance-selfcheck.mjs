// WebGLEngine/tools/ship/bomberTrainerChance-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberTrainerChance.mjs (docs/BOMBER-TRAINER-CHANCE.md). Run: node tools/ship/bomberTrainerChance-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   K1 MIDDLE's sigma left at regular's 0.03         -> 2 red (the arms row, seed 15)
//   K2 REG-8 flown with 5 trainers                   -> 2 red (the arms row, seed 15)
//   K3 trainers given 300 s                          -> 2 red (seed 15, the source row)
//   K4 rammed bombers counted as survivors           -> 1 red (the rammed row)
//   K5 rammed bombers counted as down                -> 1 red (the rammed row)
//   K6 reading 1's 12 downs lowered to 8             -> 2 red (the readings, the rammed row)
//   K7 the two-sided test dropping its survivors     -> 2 red (the readings, the rammed row)
//   K8 reading 5's 3 raised to 10                    -> 1 red (the readings)
//   K9 a share's seeds dropped                       -> 1 red (the arms row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberTrainerChance.mjs";
import * as PT from "./bomberPageTrainers.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
ok("!! seeds 9001-9032, above every earlier bomber round's; REG-3, REG-5, REG-8, MID-3, MID-5 x four starts; MIDDLE is halfway between regular and green in every number, and is the page's `middle` (added after the round, 2026-12-22); the four shares are the seeds, each once; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 9001 + i)) && T.SEEDS.every((s) => !PT.SEEDS.includes(s)) && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) &&
    J(Object.entries(T.SETUPS).map(([k, s]) => [k, s.fighters, s.gunners === T.MIDDLE ? "middle" : s.gunners])) === J([["reg-3", 3, "regular"], ["reg-5", 5, "regular"], ["reg-8", 8, "regular"], ["mid-3", 3, "middle"], ["mid-5", 5, "middle"]]) &&
    T.ARMS.length === 20 && T.ARMS.every((a) => `${T.ARM_SPECS[a].setup}-${T.ARM_SPECS[a].kind}` === a) &&
    J(T.MIDDLE) === J(BF.GUNNERS.middle) && [[T.MIDDLE.delay, "delay"], [T.MIDDLE.sigma, "sigma"]].every(([v, k]) => Math.abs(v - (BF.GUNNERS.regular[k] + BF.GUNNERS.green[k]) / 2) < 1e-12) && ["window", "sigmaRange"].every((k) => Math.abs(T.MIDDLE.observe[k] - (BF.GUNNERS.regular.observe[k] + BF.GUNNERS.green.observe[k]) / 2) < 1e-12) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-trainer-chance.json");
const N = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-TRAINER-CHANCE.md"), "utf8");
ok("the registration says the same", /Fresh seeds 9001-9032/.test(N) && /`delay` 0\.5, `sigma` 0\.045, `observe` window 0\.55 and sigmaRange 0\.015/.test(N) && /if REG-5 downs at least 12/.test(N) && /if REG-8 downs at least 12/.test(N) && /in MID-3, at least 12 bombers are down and at least 12 survive/.test(N) &&
    /down at most 3 of their 128 head-on bombers between them/.test(N) && /\*\*rammed:\*\* lost in a collision\. It is neither/.test(N));
const all = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(all);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): REG-3 is the trainers round's regular fight, end and tick; the ends as written",
    T.KINDS.every((k) => { const a = all.find((x) => x.arm === `reg-3-${k}`), b = PT.flyArm(15, `trainer-regular-${k}`, "now"); return J([a.bomberStatus, a.fighters, a.tick]) === J([b.bomberStatus, b.jets, b.tick]); }) &&
    J(all.map((f) => `${f.arm}:${f.bomberStatus[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.tick}`)) === J("reg-3-beam:a:ddd:0:1319 reg-3-stern:a:ddd:0:1713 reg-3-head-on:a:aad:0:2700 reg-3-mixed:a:ddd:0:1257 reg-5-beam:a:ddcdc:0:1370 reg-5-stern:a:ddcdc:0:1506 reg-5-head-on:a:aaadd:0:2700 reg-5-mixed:a:cddcd:0:1273 reg-8-beam:a:ddcddccc:0:1389 reg-8-stern:a:cdddcdcc:0:1836 reg-8-head-on:a:aaddadaa:0:2700 reg-8-mixed:a:cddcdddd:0:1522 mid-3-beam:a:dcc:55:1911 mid-3-stern:d:daa:60:2166 mid-3-head-on:a:aaa:0:2700 mid-3-mixed:d:add:60:1881 mid-5-beam:a:cdccc:0:1585 mid-5-stern:d:aacdc:60:1881 mid-5-head-on:a:aaada:0:2700 mid-5-mixed:a:cddcd:26:1692".split(" ")) &&
    J(R15.unflyable) === "[]" && !R15.valid);
// planted worlds: per setup [beam, stern, head-on, mixed] bombers down; extra: arm -> { rammed, fell }
const D0 = { "reg-3": [0, 0, 0, 0], "reg-5": [4, 4, 0, 4], "reg-8": [4, 4, 1, 3], "mid-3": [4, 4, 1, 3], "mid-5": [30, 30, 1, 30] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((a) => { const S = T.ARM_SPECS[a], d = (o[S.setup] ?? D0[S.setup])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[a] ?? {};
    return Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, bomberStatus: i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne", fighters: ["airborne", "collided"], hits: i < d ? 60 : 0, tick: 1 })); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], ALL5 = ["FIVE TRAINERS HAVE A CHANCE", "EIGHT TRAINERS HAVE A CHANCE", "MIDDLE GUNNERS MAKE IT TWO-SIDED", "MIDDLE GUNNERS AND FIVE MAKE IT TWO-SIDED", "HEAD-ON STAYS HOPELESS"];
const Ry = T.reading(W()), Rn = T.reading(W({ "reg-5": [4, 4, 0, 3], "reg-8": [4, 4, 1, 2], "mid-3": [4, 4, 1, 2], "mid-5": [32, 32, 21, 32] })), Rh = T.reading(W({ "reg-5": [4, 4, 1, 4] }));
const Rr = T.reading(W({ "reg-5": [4, 4, 0, 3], "mid-5": [32, 32, 20, 32] }, { "reg-5-beam": { rammed: 9 }, "mid-5-head-on": { rammed: 1 } })), Ru = T.reading(W({}, { "reg-8-head-on": { fell: 4 } })), Rv = T.reading(W().filter((f) => !(f.arm === "reg-3-beam" && f.seed === 31)));
ok("the readings: 12, 12, 12 down with survivors, 91 down with 37 surviving and 3 head-on downs name all five; 11 down, 11 down, 11 down, 11 surviving and 22 head-on name none; a fourth head-on down loses reading 5; a fallen REG-8 head-on arm VOIDs 2 and 5 only; 31 fights VOID everything",
    J(rr(Ry)) === J(ALL5) && Ry.total["mid-5"].survived === 37 && Ry.headOnDown === 3 && J(T.report(W())) === J(Ry.per) && Ry.per["reg-5-beam"].hitFights === 4 && J(Ry.per["reg-5-beam"].lostBy) === J({ collided: 32 }) &&
    rr(Rn).every((x) => x === "NOT SHOWN") && Rn.total["mid-5"].survived === 11 && Rh.r5 === "NOT SHOWN" && Rh.headOnDown === 4 && J(rr(Ru)) === J([ALL5[0], "VOID (UNFLYABLE)", ALL5[2], ALL5[3], "VOID (UNFLYABLE)"]) && !Rv.valid && rr(Rv).every((x) => x === "VOID"), J([Ry, Rn, Ru].map(rr)));
ok("!! a rammed bomber is neither down nor a survivor: 9 rammed do not lift REG-5's 11 downs to 12, and 1 rammed takes MID-5's 12 survivors to 11", Rr.r1 === "NOT SHOWN" && Rr.total["reg-5"].rammed === 9 && Rr.total["reg-5"].down === 11 && Rr.r4 === "NOT SHOWN" && Rr.total["mid-5"].survived === 11);
const src = noComments(fs.readFileSync(path.join(HERE, "bomberTrainerChance.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the build is the page's trainer (no scale, no seconds, no wrapping), with only the number and the gunners set; refuses to fly twice; this gate flies no seed of the round",
    /return BF\.build\(seed, S\.kind, \{ fighterClass: "trainer", fighters: S\.fighters, gunners: S\.gunners \}\);/.test(src) && !/bomberJetLineup/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
