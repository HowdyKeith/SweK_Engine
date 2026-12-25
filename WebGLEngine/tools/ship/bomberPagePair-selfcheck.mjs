// WebGLEngine/tools/ship/bomberPagePair-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberPagePair.mjs (docs/BOMBER-PAGE-PAIR.md). Run: node tools/ship/bomberPagePair-selfcheck.mjs (~5 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   G1 PAIR flown at the radii as they are                     -> 2 red (the constants, seed 15)
//   G2 PAIR flown with the slide                               -> 2 red (the constants, seed 15)
//   G3 reading 2's 4 more bombers lowered to 1                 -> 1 red (the readings)
//   G4 reading 3's tolerance of 2 widened to 20                -> 1 red (the readings)
//   G5 reading 4's 10 survivors lowered to 1                   -> 1 red (the readings)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberPagePair.mjs";
import * as NS from "./bomberLineupNoslide.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032], [7101, 7132], [7201, 7232], [7301, 7332], [7401, 7432], [7501, 7532], [7601, 7632], [7701, 7732], [7801, 7832], [7901, 7932], [8001, 8032]];
ok("!! seeds 8101-8132, fresh in the bomber line; nine arms (beam, stern, head-on x TODAY, NOSLIDE, PAIR); PAIR's radii x 1.15; 300 s; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 8101 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.KINDS) === J(["beam", "stern", "head-on"]) && T.SECONDS === 300 && T.RADIUS === 1.15 &&
    J(T.ARMS) === J(T.KINDS.flatMap((k) => ["today", "noslide", "pair"].map((t) => `${k}-${t}`))) && T.ARMS.every((a) => { const S = T.ARM_SPECS[a]; return S.slide === a.endsWith("today") && S.radius === (a.endsWith("pair") ? 1.15 : null) && a.startsWith(S.kind + "-"); }) &&
    T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-page-pair.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-PAGE-PAIR.md"), "utf8");
ok("the registration says the same", /Fresh seeds 8101-8132/.test(note) && /at least 8 more of its 32 bombers than beam TODAY/.test(note) && /at least 4 more than beam NOSLIDE/.test(note) && /no more than 2 fewer than TODAY in each/.test(note) && /at least 10 of PAIR's 96 bombers survive/.test(note));
const nine = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(nine), ns = Object.fromEntries(NS.KINDS.flatMap((k) => [[`${k}-today`, NS.flyArm(15, `${k}-lineup`)], [`${k}-noslide`, NS.flyArm(15, `${k}-noslide`)]]));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): TODAY and NOSLIDE end as the no-slide round's LINEUP and NOSLIDE arms; PAIR downs the stern bomber, not the beam's; PAIR's bomber carries radii x 1.15 and PAIR's jets no slide",
    Object.entries(ns).every(([a, g]) => { const f = nine.find((x) => x.arm === a); return f.bomberStatus === g.bomberStatus && J(f.jets) === J(g.jets.map((j) => j.status)); }) &&
    J(nine.map((x) => `${x.arm}:${x.bomberStatus[0]}:${x.jets.map((s) => s[0]).join("")}`)) === J("beam-today:a:dda beam-noslide:a:cca beam-pair:a:cca stern-today:a:ddd stern-noslide:a:ddd stern-pair:d:aaa head-on-today:d:aaa head-on-noslide:d:aaa head-on-pair:d:aaa".split(" ")) &&
    Math.abs(T.armArena(15, "beam-pair").arena.crafts[0].bomber.parts[0].radius - 1.15 * 0.9849012775842044) < 1e-12 && T.armArena(15, "beam-today").arena.crafts[0].bomber.parts[0].radius === 0.9849012775842044 && J(R15.unflyable) === "[]" && !R15.valid, J(nine.map((x) => x.bomberStatus)));
const mk = (arm, down, { fell = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne", jets: ["airborne"] }));
const D0 = { "beam-today": 1, "beam-noslide": 5, "beam-pair": 9, "stern-today": 29, "stern-noslide": 30, "stern-pair": 27, "head-on-today": 31, "head-on-noslide": 32, "head-on-pair": 29 };
const W = (o = {}) => T.ARMS.flatMap((a) => mk(a, o[a] ?? D0[a], o.fell && o.fell[a] ? { fell: o.fell[a] } : {}));
const Ry = T.reading(W()), Rn = T.reading(W({ "beam-pair": 8, "beam-noslide": 5, "stern-pair": 26 })), R2 = T.reading(W({ "beam-noslide": 6 })), Rs = T.reading(W({ "beam-pair": 30, "stern-pair": 32, "head-on-pair": 32 }));
const Ru = T.reading(W({ "head-on-pair": 20, fell: { "head-on-pair": 4 } })), Rv = T.reading(W().filter((f) => !(f.arm === "beam-pair" && f.seed === 31)));
ok("the readings: the beam +8 on TODAY and +4 on NOSLIDE, stern and head-on -2, 31 survivors name all four; +7, the stern -3 name 1 and 3 not; +3 on NOSLIDE is not the radius's part; 2 survivors are not two-sided; a fallen head-on PAIR VOIDs readings 3 and 4 only; 31 fights VOID everything",
    Ry.r1 === "THE PAIR WINS THE PAGE'S BEAM" && Ry.r2 === "THE RADIUS ADDS TO NO SLIDE" && Ry.r3 === "NO OTHER START IS WORSE" && Ry.r4 === "THE PAGE STAYS TWO-SIDED" && Ry.pairSurvivors === 31 && J(T.report(W())) === J(Ry.per) &&
    Rn.r1 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" && R2.r2 === "NOT SHOWN" && Rs.r4 === "NOT SHOWN" && Rs.pairSurvivors === 2 && Ru.r3 === "VOID (UNFLYABLE)" && Ru.r4 === "VOID (UNFLYABLE)" && Ru.r1 === "THE PAIR WINS THE PAGE'S BEAM" &&
    !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry, Rn, R2, Rs, Ru].map((r) => [r.r1, r.r2, r.r3, r.r4, r.pairSurvivors])));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberPagePair.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("TODAY is wrapJets and the others the line-up alone; only the radius option differs between NOSLIDE and PAIR; refuses to fly twice; this gate flies no seed of the round", /if \(S\.slide\) JL\.wrapJets\(b\.arena\); else for \(const c of b\.arena\.crafts\.slice\(1\)\) c\.pilot = JL\.lineupPilot\(c\.pilot, bomber, c\);/.test(src) &&
    /seconds: SECONDS, bomberRadiusScale: S\.radius \}\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
