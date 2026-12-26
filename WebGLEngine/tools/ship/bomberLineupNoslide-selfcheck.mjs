// WebGLEngine/tools/ship/bomberLineupNoslide-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberLineupNoslide.mjs (docs/BOMBER-LINEUP-NOSLIDE.md). Run: node tools/ship/bomberLineupNoslide-selfcheck.mjs (~4 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   N1 NOSLIDE flown with the slide (wrapJets)                 -> 2 red (seed 15, the source row)
//   N2 a collision not counted as a death                      -> 2 red (the constants, seed 15)
//   N3 reading 2's twice lowered to once                       -> 1 red (the readings)
//   N4 reading 3 asking both conditions                        -> 1 red (the readings)
//   N5 reading 4's tolerance of 2 widened to 20                -> 1 red (the readings)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberLineupNoslide.mjs";
import * as LP from "./bomberLineupPath.mjs";
import * as RP from "./bomberRadiusPage.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032], [7101, 7132], [7201, 7232], [7301, 7332], [7401, 7432], [7501, 7532], [7601, 7632], [7701, 7732], [7801, 7832], [7901, 7932]];
ok("!! seeds 8001-8032, fresh in the bomber line; six arms (beam, stern, head-on x LINEUP, NOSLIDE); 300 s; deaths are destroyed or collided; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 8001 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.KINDS) === J(["beam", "stern", "head-on"]) && T.SECONDS === 300 &&
    J(T.ARMS) === J(["beam-lineup", "beam-noslide", "stern-lineup", "stern-noslide", "head-on-lineup", "head-on-noslide"]) && T.ARMS.every((a) => a === `${T.ARM_SPECS[a].kind}-${T.ARM_SPECS[a].slide ? "lineup" : "noslide"}`) &&
    T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && J(T.DEAD) === J(["destroyed", "collided"]) && path.basename(T.OUT) === "bomber-lineup-noslide.json");
const noteRaw = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-LINEUP-NOSLIDE.md"), "utf8"), note = noteRaw.replace(/\s+/g, " ");
ok("the registration says the same", /Fresh seeds 8001-8032/.test(note) && /at least 8 more of its 32 bombers than beam LINEUP/.test(note) && /at least twice beam LINEUP's/.test(note) && /at least 4 fewer bombers than LINEUP/.test(note) && /at least 10 more jets/.test(note) && /no more than 2 fewer than LINEUP/.test(note));
const six = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(six), lp = LP.flyArm(15, "page-beam"), rp = RP.flyArm(15, "page-head-on-1");
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): LINEUP's beam is the path round's beam (deaths at 18.7 and 17.6 s) and its head-on the page round's; NOSLIDE's beam jets outlive the first pass (two collide at 124.3 s); NOSLIDE's pilots carry the line-up's leg and no slide",
    J(six[0].jets.map((j) => [j.status, j.died])) === J(lp.jets.map((j) => [j.status, j.death ? j.death.t : null])) && J([six[4].bomberStatus, six[4].jets.map((j) => j.status)]) === J([rp.bomberStatus, rp.fighters]) &&
    J(six.map((f) => [f.arm, f.bomberStatus, f.jets.map((j) => [j.status, j.died])])) === J([["beam-lineup", "airborne", [["destroyed", 18.7], ["destroyed", 17.6], ["airborne", null]]], ["beam-noslide", "airborne", [["collided", 124.3], ["collided", 124.3], ["airborne", null]]],
        ["stern-lineup", "airborne", [["destroyed", 16.87], ["destroyed", 21.27], ["destroyed", 19.57]]], ["stern-noslide", "airborne", [["destroyed", 18.4], ["destroyed", 23.07], ["destroyed", 20.8]]], ["head-on-lineup", "destroyed", [["airborne", null], ["airborne", null], ["airborne", null]]], ["head-on-noslide", "destroyed", [["airborne", null], ["airborne", null], ["airborne", null]]]]) &&
    T.armArena(15, "beam-noslide").arena.crafts.slice(1).every((c) => typeof c.reattackMode === "function") && !R15.valid, J(six.map((f) => f.jets)));
const mk = (arm, down, lost, deaths, { fell = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne",
    jets: [0, 1, 2].map((k) => (3 * i + k < lost ? { status: "destroyed", died: deaths[(3 * i + k) % deaths.length] } : { status: "airborne", died: null })) }));
const D0 = { "beam-lineup": [1, 57, [18]], "beam-noslide": [9, 40, [40]], "stern-lineup": [28, 30, [15]], "stern-noslide": [26, 30, [16]], "head-on-lineup": [30, 6, [20]], "head-on-noslide": [26, 12, [20]] };
const W = (o = {}) => T.ARMS.flatMap((a) => { const [d, l, t] = o[a] ?? D0[a]; return mk(a, d, l, t, o.fell && o.fell[a] ? { fell: o.fell[a] } : {}); });
const Ry = T.reading(W()), Rn = T.reading(W({ "beam-noslide": [8, 40, [35]], "stern-noslide": [25, 30, [16]], "head-on-noslide": [27, 15, [20]] })), Rj = T.reading(W({ "head-on-noslide": [30, 16, [20]] }));
const Ru = T.reading(W({ "stern-noslide": [20, 30, [16]], fell: { "stern-noslide": 4 } })), Rv = T.reading(W().filter((f) => !(f.arm === "beam-lineup" && f.seed === 31)));
ok("the readings: the beam +8 with deaths at 40 s against 18, head-on -4 and the stern -2 name all four; +7, 35 s (under twice), head-on -3 with +9 jets and the stern -3 name none; head-on even but +10 jets earns the slide its place; a fallen stern VOIDs reading 4 only; 31 fights VOID everything",
    Ry.r1 === "NO SLIDE WINS THE PAGE'S BEAM" && Ry.r2 === "WITHOUT THE SLIDE THEY OUTLIVE THE FIRST PASS" && Ry.r3 === "THE SLIDE EARNS ITS PLACE HEAD-ON" && Ry.r4 === "THE STERN IS NO WORSE WITHOUT IT" && J(T.report(W())) === J(Ry.per) &&
    [Rn.r1, Rn.r2, Rn.r3, Rn.r4].every((x) => x === "NOT SHOWN") && Rj.r3 === "THE SLIDE EARNS ITS PLACE HEAD-ON" && Ru.r4 === "VOID (UNFLYABLE)" && Ru.r1 === "NO SLIDE WINS THE PAGE'S BEAM" && !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"),
    J([Ry, Rn, Rj, Ru].map((r) => [r.r1, r.r2, r.r3, r.r4])));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberLineupNoslide.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("LINEUP is wrapJets; NOSLIDE is lineupPilot over the jet's own pilot and nothing else; refuses to fly twice; this gate flies no seed of the round", /if \(S\.slide\) JL\.wrapJets\(b\.arena\); else for \(const c of b\.arena\.crafts\.slice\(1\)\) c\.pilot = JL\.lineupPilot\(c\.pilot, bomber, c\);/.test(src) &&
    typeof JL.lineupPilot === "function" && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
