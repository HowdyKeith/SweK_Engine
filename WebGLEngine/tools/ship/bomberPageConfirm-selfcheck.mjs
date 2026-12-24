// WebGLEngine/tools/ship/bomberPageConfirm-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberPageConfirm.mjs (docs/BOMBER-PAGE-CONFIRM.md). Run: node tools/ship/bomberPageConfirm-selfcheck.mjs (~4 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   S1 NEW passing bomberRadiusScale null (no 1.15x)                -> 2 red (seed 15, the source row)
//   S2 NEW on wrapJets instead of wrapPage                          -> 2 red (seed 15, the source row)
//   S3 OLD without bomberRadiusScale null (gets the 1.15x default)  -> 2 red (seed 15, the source row)
//   S4 reading 1's 8 more bombers lowered to 4                      -> 1 red (the readings)
//   S5 reading 2 leaving the mixed start out                        -> 1 red (the readings)
//   S6 reading 3's 12 survivors lowered to 1                        -> 1 red (the readings)
//   S7 reading 4's 5 more jets raised to 10                         -> 1 red (the readings)
// A planted-reading error was fixed before the sabotages: the "not shown" world planted 5 more jets lost where its row said 6.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberPageConfirm.mjs";
import * as PB from "./bomberPageBeamfix.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032], [7101, 7132], [7201, 7232], [7301, 7332], [7401, 7432], [7501, 7532], [7601, 7632], [7701, 7732], [7801, 7832], [7901, 7932], [8001, 8032], [8101, 8132], [8201, 8232], [8301, 8332]];
ok("!! seeds 8401-8432, fresh in the bomber line; eight arms (beam, stern, head-on, mixed x NEW, OLD); 300 s; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 8401 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.SECONDS === 300 &&
    J(T.ARMS) === J(T.KINDS.flatMap((k) => [`${k}-new`, `${k}-old`])) && T.ARMS.every((a) => T.ARM_SPECS[a].kind + "-" + T.ARM_SPECS[a].page === a) &&
    T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-page-confirm.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-PAGE-CONFIRM.md"), "utf8");
ok("the registration says the same", /Fresh seeds 8401-8432/.test(note) && /beam NEW downs at least 8 more of its 32 bombers than beam OLD/.test(note) && /from behind, head-on and mixed, NEW downs no more than 2 fewer than OLD in each/.test(note) &&
    /at least 12 of NEW's 128 bombers survive/.test(note) && /NEW loses no more than 5 more jets than OLD/.test(note));
const all = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(all), get = (a) => all.find((x) => x.arm === a), end = (f) => J([f.bomberStatus, f.jets]);
const mixNew = T.armArena(15, "mixed-new").arena.crafts.slice(1), mixOld = T.armArena(15, "mixed-old").arena.crafts.slice(1), stNew = T.armArena(15, "stern-new").arena.crafts.slice(1);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every OLD arm ends as the beam-fix round's TODAY; beam NEW ends as its FIX-1.15; in the mixed start NEW leaves only the beam-starting jet (the second) unwrapped, OLD wraps all; NEW downs every start's bomber",
    T.KINDS.every((k) => end(get(`${k}-old`)) === end(PB.flyArm(15, `${k}-today`))) && end(get("beam-new")) === end(PB.flyArm(15, "beam-fix-1.15")) &&
    J(mixNew.map((c) => typeof c.reattackMode === "function")) === "[true,false,true]" && mixOld.every((c) => typeof c.reattackMode === "function") && stNew.every((c) => typeof c.reattackMode === "function") &&
    J(all.map((x) => `${x.arm}:${x.bomberStatus[0]}:${x.jets.map((s) => s[0]).join("")}`)) === J("beam-new:d:aaa beam-old:a:dda stern-new:d:aaa stern-old:a:ddd head-on-new:d:aaa head-on-old:d:aaa mixed-new:d:daa mixed-old:a:dda".split(" ")) &&
    J(R15.unflyable) === "[]" && !R15.valid, J(all.map((x) => x.bomberStatus)));
const mk = (arm, down, { fell = 0, lost = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne", jets: [i < lost ? "destroyed" : "airborne"] }));
const D0 = { "beam-new": 10, "beam-old": 2, "stern-new": 26, "stern-old": 28, "head-on-new": 28, "head-on-old": 30, "mixed-new": 20, "mixed-old": 22 };
const L0 = { "beam-new": 5, "beam-old": 3, "stern-new": 4, "stern-old": 4, "head-on-new": 3, "head-on-old": 3, "mixed-new": 4, "mixed-old": 3 };
const W = (o = {}, l = {}, fl = {}) => T.ARMS.flatMap((a) => mk(a, o[a] ?? D0[a], { lost: l[a] ?? L0[a], fell: fl[a] ?? 0 }));
const Ry = T.reading(W()), Rn = T.reading(W({ "beam-new": 9, "mixed-new": 19 }, { "beam-new": 8 })), Rs = T.reading(W({ "beam-new": 30, "stern-new": 32, "head-on-new": 32, "mixed-new": 31 }));
const Ru = T.reading(W({ "head-on-new": 20 }, {}, { "head-on-new": 4 })), Rv = T.reading(W().filter((f) => !(f.arm === "stern-old" && f.seed === 31)));
ok("the readings: the beam +8, the others -2, 44 survivors and 3 more jets lost name all four; +7, a mixed -3 and 6 more jets lost name none of 1, 2 and 4; 3 survivors are not two-sided; a fallen head-on NEW VOIDs readings 2, 3 and 4 but not 1; 31 fights VOID everything",
    Ry.r1 === "THE NEW PAGE WINS MORE BEAMS" && Ry.r2 === "NO START IS WORSE" && Ry.r3 === "THE NEW PAGE STAYS TWO-SIDED" && Ry.r4 === "IT COSTS NO JETS" && Ry.newSurvivors === 44 && Ry.extraJetsLost === 3 && J(T.report(W())) === J(Ry.per) &&
    Rn.r1 === "NOT SHOWN" && Rn.r2 === "NOT SHOWN" && Rn.r4 === "NOT SHOWN" && Rn.extraJetsLost === 5 + 1 && Rs.r3 === "NOT SHOWN" && Rs.newSurvivors === 3 &&
    Ru.r1 === "THE NEW PAGE WINS MORE BEAMS" && [Ru.r2, Ru.r3, Ru.r4].every((x) => x === "VOID (UNFLYABLE)") && !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"),
    J([Ry, Rn, Rs, Ru].map((r) => [r.r1, r.r2, r.r3, r.r4, r.newSurvivors, r.extraJetsLost])));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberPageConfirm.mjs"), "utf8")), page = fs.readFileSync(path.join(HERE, "..", "..", "bomber.html"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("NEW is the page's build (no radius option, wrapPage by each jet's start, as bomber.html does); OLD is radii null and wrapJets; refuses to fly twice; this gate flies no seed of the round",
    /if \(S\.page === "new"\) \{ const b = BF\.build\(seed, S\.kind, opts\); JL\.wrapPage\(b\.arena, b\.scenario\.fighters\.map\(\(q\) => q\.kind\)\);/.test(src) && !/bomberRadiusScale/.test(src.match(/const opts = [^\n]*/)[0]) &&
    /JL\.wrapPage\(arena, fight\.scenario\.fighters\.map\(\(q\) => q\.kind\)\)/.test(page) && /BF\.build\(seed, S\.kind, \{ bomberRadiusScale: null, \.\.\.opts \}\); JL\.wrapJets\(b\.arena\);/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
