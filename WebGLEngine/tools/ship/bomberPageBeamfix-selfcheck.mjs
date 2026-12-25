// WebGLEngine/tools/ship/bomberPageBeamfix-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberPageBeamfix.mjs (docs/BOMBER-PAGE-BEAMFIX.md). Run: node tools/ship/bomberPageBeamfix-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   B1 FIX wrapping every jet, beam starts included            -> 2 red (seed 15, the source row)
//   B2 FIX wrapping only the beam's jets (inverted)            -> 2 red (seed 15, the source row)
//   B3 reading 2's 8 more bombers lowered to 4                 -> 1 red (the readings)
//   B4 reading 3 leaving the mixed start out                   -> 1 red (the readings)
//   B5 reading 4's 12 survivors lowered to 1                   -> 1 red (the readings)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberPageBeamfix.mjs";
import * as RP from "./bomberRadiusPage.mjs";
import * as RS from "./bomberRadiusSweep.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032], [7101, 7132], [7201, 7232], [7301, 7332], [7401, 7432], [7501, 7532], [7601, 7632], [7701, 7732], [7801, 7832], [7901, 7932], [8001, 8032], [8101, 8132], [8201, 8232]];
ok("!! seeds 8301-8332, fresh in the bomber line; twelve arms (beam, stern, head-on, mixed x TODAY, FIX-1.0, FIX-1.15); 300 s; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 8301 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.SECONDS === 300 && T.RADIUS === 1.15 &&
    J(T.ARMS) === J(T.KINDS.flatMap((k) => ["today", "fix-1", "fix-1.15"].map((t) => `${k}-${t}`))) && T.ARMS.every((a) => { const S = T.ARM_SPECS[a]; return S.fix === !a.endsWith("today") && S.radius === (a.endsWith("1.15") ? 1.15 : null) && a.startsWith(S.kind + "-"); }) &&
    T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-page-beamfix.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-PAGE-BEAMFIX.md"), "utf8");
ok("the registration says the same", /Fresh seeds 8301-8332/.test(note) && /at least 8 more of its 32 bombers than beam TODAY/.test(note) && /at least 8 more than beam FIX-1\.0/.test(note) && /from behind, head-on and mixed, FIX-1\.15 downs no more than 2 fewer than TODAY in each/.test(note) && /at least 12 of FIX-1\.15's 128 bombers survive/.test(note));
const all = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(all), get = (a) => all.find((x) => x.arm === a), end = (f) => J([f.bomberStatus, f.jets]);
const rp = RP.flyArm(15, "page-beam-1"), rs1 = RS.flyArm(15, "beam-1"), rs15 = RS.flyArm(15, "beam-1.15"), mix = T.armArena(15, "mixed-fix-1").arena.crafts.slice(1), mixToday = T.armArena(15, "mixed-today").arena.crafts.slice(1);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): beam TODAY ends as the page round's, beam FIX as the sweep's plain beam (1.0 and 1.15); from behind and head-on FIX-1.0 is TODAY; in the mixed start only the beam-starting jet (the second) is unwrapped; FIX-1.15 downs every start's bomber",
    end(get("beam-today")) === J([rp.bomberStatus, rp.fighters]) && end(get("beam-fix-1")) === J([rs1.bomberStatus, rs1.jets]) && end(get("beam-fix-1.15")) === J([rs15.bomberStatus, rs15.jets]) &&
    ["stern", "head-on"].every((k) => end(get(`${k}-fix-1`)) === end(get(`${k}-today`))) && J(mix.map((c) => typeof c.reattackMode === "function")) === "[true,false,true]" && mixToday.every((c) => typeof c.reattackMode === "function") &&
    J(all.map((x) => `${x.arm}:${x.bomberStatus[0]}:${x.jets.map((s) => s[0]).join("")}`)) === J("beam-today:a:dda beam-fix-1:a:ddd beam-fix-1.15:d:aaa stern-today:a:ddd stern-fix-1:a:ddd stern-fix-1.15:d:daa head-on-today:d:aaa head-on-fix-1:d:aaa head-on-fix-1.15:d:aaa mixed-today:a:dda mixed-fix-1:a:dda mixed-fix-1.15:d:daa".split(" ")) &&
    J(R15.unflyable) === "[]" && !R15.valid, J(all.map((x) => x.bomberStatus)));
const mk = (arm, down, { fell = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne", jets: ["airborne"] }));
const D0 = { "beam-today": 0, "beam-fix-1": 1, "beam-fix-1.15": 9, "stern-today": 28, "stern-fix-1": 28, "stern-fix-1.15": 26, "head-on-today": 30, "head-on-fix-1": 30, "head-on-fix-1.15": 28, "mixed-today": 20, "mixed-fix-1": 22, "mixed-fix-1.15": 18 };
const W = (o = {}) => T.ARMS.flatMap((a) => mk(a, o[a] ?? D0[a], o.fell && o.fell[a] ? { fell: o.fell[a] } : {}));
const Ry = T.reading(W()), Rn = T.reading(W({ "beam-fix-1.15": 7, "mixed-fix-1.15": 17 })), R2 = T.reading(W({ "beam-fix-1": 2 })), Rs = T.reading(W({ "beam-fix-1.15": 30, "stern-fix-1.15": 32, "head-on-fix-1.15": 32, "mixed-fix-1.15": 31 }));
const Ru = T.reading(W({ "mixed-fix-1.15": 10, fell: { "mixed-fix-1.15": 4 } })), Rv = T.reading(W().filter((f) => !(f.arm === "stern-today" && f.seed === 31)));
ok("the readings: the beam +9 on TODAY and +8 on FIX-1.0, the stern, head-on and mixed -2, and 47 survivors name all four; +7 and a mixed -3 name 1, 2 and 3 not; +7 on FIX-1.0 is not 'needed'; 3 survivors are not two-sided; a fallen mixed FIX-1.15 VOIDs readings 3 and 4 only; 31 fights VOID everything",
    Ry.r1 === "THE FIX WINS THE PAGE'S BEAM" && Ry.r2 === "THE RADIUS IS NEEDED" && Ry.r3 === "NO OTHER START IS WORSE" && Ry.r4 === "THE PAGE STAYS TWO-SIDED" && Ry.fixSurvivors === 47 && J(T.report(W())) === J(Ry.per) &&
    Rn.r1 === "NOT SHOWN" && Rn.r2 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" && R2.r2 === "NOT SHOWN" && Rs.r4 === "NOT SHOWN" && Rs.fixSurvivors === 3 && Ru.r3 === "VOID (UNFLYABLE)" && Ru.r4 === "VOID (UNFLYABLE)" && Ru.r1 === "THE FIX WINS THE PAGE'S BEAM" &&
    !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry, Rn, R2, Rs, Ru].map((r) => [r.r1, r.r2, r.r3, r.r4, r.fixSurvivors])));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberPageBeamfix.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("TODAY is wrapJets; FIX wraps, the way wrapJets does, exactly the jets whose own start is not the beam; refuses to fly twice; this gate flies no seed of the round", /if \(!S\.fix\) JL\.wrapJets\(b\.arena\);/.test(src) &&
    /if \(b\.scenario\.fighters\[i\]\.kind !== "beam"\) c\.pilot = JL\.lineupPilot\(JL\.slidePilot\(c\.pilot, bomber\), bomber, c\);/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
