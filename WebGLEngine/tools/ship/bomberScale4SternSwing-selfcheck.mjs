// WebGLEngine/tools/ship/bomberScale4SternSwing-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4SternSwing.mjs (docs/BOMBER-SCALE4-STERNSWING.md). Run: node tools/ship/bomberScale4SternSwing-selfcheck.mjs (~7 s; seed 15 only, no seed of the round).
// SAID PLAINLY, found while writing it: on seed 15 STERN's median crossing rate is 0 (two of its three jets never cross), and "at least twice STERN's" is then met by any rate, 0 included.
// That is the registered rule, read as written; the RESULT says so if the round's STERN median is 0.
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   W1 STERN ALT sharpens the pitch gain instead                 -> 2 red (constants, seed 15)
//   W2 crossings counted across gaps between recorded ticks      -> 1 red (the crossings row; seed 15's ticks are unbroken, so its row cannot see it)
//   W3 reading 2 without "and STERN PITCH's is not"              -> 1 red (the readings row)
//   W4 the check compares with the arena's trigger inverted      -> 1 red (seed 15)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4SternSwing.mjs";
import * as SN from "./bomberScale4SternNose.mjs";
import * as AF from "../../brain/autopilotFlight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332], [4401, 4432], [4501, 4532]];
ok("!! seeds 4601-4632, fresh in the bomber line; four arms; each single-gain arm changes exactly one of the fighting gains", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 4601 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["stern", "stern-sharp", "stern-alt", "stern-pitch"]) && J(T.GAINS["stern-alt"]) === J({ ...AF.AUTOPILOT_JET_FIGHT, kAltVs: 1.0 }) && J(T.GAINS["stern-pitch"]) === J({ ...AF.AUTOPILOT_JET_FIGHT, kVsPitch: 0.36 }) &&
    AF.AUTOPILOT_JET_FIGHT.kAltVs === 0.25 && AF.AUTOPILOT_JET_FIGHT.kVsPitch === 0.12 && T.AGREE === 0.99 && path.basename(T.OUT) === "bomber-scale4-sternswing.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-STERNSWING.md"), "utf8");
ok("the registration says the same", /Fresh seeds 4601-4632/.test(note) && /kAltVs \*\*1\.0\*\*, kVsPitch 0\.12/.test(note) && /kAltVs 0\.25, kVsPitch \*\*0\.36\*\*/.test(note) && /at least \*\*99%\*\*/.test(note));
const dt = A.DT, tk = (ps, gapAt = -1) => ps.map((p, i) => ({ t: (i + (i > gapAt && gapAt >= 0 ? 5 : 0)) * dt, p }));
const c1 = T.crossingsOf(tk([0.1, -0.1, 0.1, -0.1, 0.1])), c2 = T.crossingsOf(tk([0.1, 0.2, -0.1, -0.2], 1)), c3 = T.crossingsOf(tk([0.1, 0.2, 0.3]));
ok("!! crossings: four sign changes in four tick pairs; a change across a gap is not counted (and its pair not timed); none in a steady run", c1.n === 4 && Math.abs(c1.rate - 4 / (4 * dt)) < 1e-9 && c2.n === 0 && c2.secs === 2 * dt && c3.n === 0 && c3.rate === 0, J([c1, c2, c3]));
const four = T.ARMS.map((a) => T.flyArm(15, a)), sn = SN.ARMS.map((a) => SN.flyArm(15, a)), row = (f) => [f.bomberStatus, f.agree, f.checked, f.jets.map((j) => [j.status, j.ticks, j.trig, j.crossings, j.rate])];
ok("!! STERN and STERN SHARP are the stern-nose round's arms: the same ticks and triggers on seed 15", J(four.slice(0, 2).map((f) => f.jets.map((j) => [j.ticks, j.trig]))) === J(sn.map((f) => f.jets.map((j) => [j.ticks, j.trig]))));
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT)", J(four.map(row)) === J([["destroyed", 373, 373, [["airborne", 209, 110, 6, 0.8654], ["airborne", 74, 0, 0, 0], ["airborne", 90, 52, 0, 0]]],
    ["destroyed", 600, 600, [["destroyed", 241, 17, 5, 0.625], ["airborne", 175, 17, 3, 0.5172], ["airborne", 184, 109, 33, 5.4098]]], ["destroyed", 482, 482, [["destroyed", 228, 36, 2, 0.2643], ["airborne", 119, 22, 3, 0.7627], ["airborne", 135, 85, 3, 0.6716]]],
    ["destroyed", 176, 176, [["airborne", 144, 131, 3, 0.6294], ["airborne", 6, 0, 0, 0], ["airborne", 26, 11, 0, 0]]]]), J(four.map(row)));
const jt = (rate, ap) => ({ id: 1, status: "airborne", ticks: 1, trig: 0, crossings: 1, crossSecs: 1, rate, absPitch: [ap], pitch: [ap] });
const fz = (s, x, h, p, ag = 100) => [["stern", s], ["stern-sharp", x], ["stern-alt", h], ["stern-pitch", p]].map(([arm, j]) => ({ arm, bomberStatus: "airborne", agree: arm === "stern-sharp" ? ag : 100, checked: 100, jets: [j] }));
const base = jt(0.5, 0.01), sharp = jt(1.2, 0.04);
const Rh = T.reading(fz(base, sharp, jt(1, 0.03), jt(0.5, 0.015))), Rp = T.reading(fz(base, sharp, jt(0.5, 0.015), jt(1, 0.03))), Rb = T.reading(fz(base, sharp, jt(1, 0.03), jt(1, 0.03))), Rs = T.reading(fz(base, jt(0.9, 0.04), jt(1, 0.03), jt(0.5, 0.015))), Rv = T.reading(fz(base, sharp, jt(1, 0.03), jt(0.5, 0.015), 98));
ok("the readings: it oscillates at twice the rate and twice the spread (1.8x the rate is NOT SHOWN); the height or the pitch gain only when the other single-gain arm is not at twice; both at twice is neither; 98% VOIDs",
    Rh.r1 === "IT OSCILLATES" && Rh.r2 === "THE HEIGHT GAIN DRIVES IT" && Rh.r3 === "NOT SHOWN" && Rp.r3 === "THE PITCH GAIN DRIVES IT" && Rp.r2 === "NOT SHOWN" && Rb.r2 === "NOT SHOWN" && Rb.r3 === "NOT SHOWN" &&
    Rs.r1 === "NOT SHOWN" && !Rv.valid && Rv.r1 === "VOID" && Rv.r2 === "VOID" && Rv.r3 === "VOID" && T.report(fz(base, sharp, jt(1, 0.03), jt(0.5, 0.015)))["stern-alt"].medRate === 1, J([Rh, Rp.r3, Rb, Rs.r1, Rv.r1]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4SternSwing.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("STERN and STERN SHARP from the direction round's arena; the single-gain arms on the same arena with decide() on the jet's model; the check against the arena's own decision; refuses to fly twice; no seed of the round flown here",
    /return DIR\.armArena\(seed, arm\)/.test(src) && /kind: "stern", basePilot: pilotOf\(GAINS\[arm\]\)/.test(src) && /AF\.decide\(state, target, wind, \{ \.\.\.g, model: AF\.jetModel\(\) \}\)\.controls/.test(src) && T.pilotOf(T.GAINS["stern-alt"]).length === 3 &&
    /c\.last && \(c\.last\.fire \|\| c\.last\.held\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))) && typeof T.armArena === "function");
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
