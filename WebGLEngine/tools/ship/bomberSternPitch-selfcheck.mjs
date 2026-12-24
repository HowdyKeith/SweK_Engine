// WebGLEngine/tools/ship/bomberSternPitch-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSternPitch.mjs (docs/BOMBER-STERN-PITCH.md). Run: node tools/ship/bomberSternPitch-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   P1 the signed pitch error recorded as its size             -> 1 red (seed 15). FIRST 0 red: seed 15's scale-2 ticks are all high, so the size changed
//                                                                 nothing; scale 4's -0.0025 is now pinned too
//   P2 the near band widened to 450 m                          -> 2 red (the constants, seed 15)
//   P3 reading 2's 0.7 lowered to 0.3                          -> 1 red (the readings). FIRST 0 red: no plant sat between 0.3 and 0.7; the share-0.5 plant
//                                                                 (the first swing plant, wrong for a swing at baseline) is now the "neither" row
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberSternPitch.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132]];
ok("!! seeds 6201-6232, fresh in the bomber line; STERN-S2 and STERN-S4; near 300 m, far 450 m; the check 99%", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 6201 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.CONDS) === J({ "stern-s2": { kind: "stern", scale: 2, gunners: "regular" }, "stern-s4": { kind: "stern", scale: 4, gunners: "regular" } }) && T.NEAR_M === 300 && T.FAR_M === 450 && T.AGREE === 0.99 && path.basename(T.OUT) === "bomber-stern-pitch.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-STERN-PITCH.md"), "utf8");
ok("the registration says the same", /Fresh seeds 6201-6232/.test(note) && /at least 0\.7 times/.test(note) && /within 300 m/.test(note));
const two = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(two);
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT): every checked tick agrees; no jet's nose crosses the aim; at scale 2 the nose sits high (+0.0195) and is off 0.153 rad within 300 m against 0.0063 beyond 450 m; at scale 4 it sits slightly low (-0.0025)",
    J(two.map((f) => [f.bomberStatus, f.agree, f.checked, f.jets.map((j) => [j.rate, j.ticks.length])])) === J([["airborne", 714, 714, [[0, 217], [0, 274], [0, 223]]], ["destroyed", 176, 176, [[0, 144], [0, 6], [0, 26]]]]) &&
    R15.per["stern-s2"].medSigned === 0.0195 && R15.per["stern-s4"].medSigned === -0.0025 && R15.per["stern-s2"].nearAbs === 0.1529 && R15.per["stern-s2"].farAbs === 0.0063 && R15.side === "high", J(R15.per));
const tk = (p, range) => ({ p, range, fire: false }), jt = (rate, ts) => ({ id: 1, rate, ticks: ts });
const fz = (a, b, ag = 100) => [{ arm: "stern-s2", bomberStatus: "airborne", agree: ag, checked: 100, jets: a }, { arm: "stern-s4", bomberStatus: "destroyed", agree: 100, checked: 100, jets: b }];
const S4 = [jt(0.1, [tk(0.003, 500), tk(-0.003, 500)])];
const Rs = T.reading(fz([jt(0.5, [tk(0.02, 200), tk(-0.02, 200), tk(0, 500)])], S4)), Ro = T.reading(fz([jt(0, [tk(-0.04, 200), tk(-0.03, 250), tk(-0.01, 500)])], S4)), Rm = T.reading(fz([jt(0.5, [tk(0.02, 200), tk(-0.02, 200), tk(0.01, 500)])], S4)), Rv = T.reading(fz([jt(0, [tk(0.02, 200)])], S4, 98));
ok("the readings: a swing at five times the scale-4 rate with no offset; a steady low offset worst close in; an offset half the error is neither; 98% VOIDs every reading",
    Rs.r1 === "THE NOSE SWINGS" && Rs.r2 === "NOT SHOWN" && Rm.r1 === "NOT SHOWN" && Rm.r2 === "NOT SHOWN" && Ro.r2 === "THE NOSE SITS OFF THE AIM" && Ro.side === "low" && Ro.r3 === "IT IS WORST CLOSE IN" && Ro.r1 === "NOT SHOWN" && !Rv.valid && Rv.r1 === "VOID" && Rv.r3 === "VOID" &&
    T.report(fz([jt(0, [tk(-0.04, 200)])], S4))["stern-s2"].nearAbs === 0.04, J([Rs, Ro]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberSternPitch.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the nose recorder and the swing counter, imported; the check against the arena's own decision; refuses to fly twice; this gate flies no seed of the round", /N1\.noseOf\(/.test(src) && /SW\.crossingsOf\(ts\)/.test(src) &&
    /c\.last && \(c\.last\.fire \|\| c\.last\.held\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|arenaOf)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
