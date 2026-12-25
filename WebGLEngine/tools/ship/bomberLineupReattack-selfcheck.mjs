// WebGLEngine/tools/ship/bomberLineupReattack-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberLineupReattack.mjs (docs/BOMBER-LINEUP-REATTACK.md). Run: node tools/ship/bomberLineupReattack-selfcheck.mjs (~4 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   R1 the PLAIN arms flown under the re-attack                -> 2 red (seed 15, the source row)
//   R2 legs counted after the bomber is down                   -> 1 red (the source row; on seed 15 no re-attack bomber falls, so the counts cannot differ there)
//   R3 reading 3's half raised to nine tenths                  -> 1 red (the readings)
//   R4 reading 2's 10 jets lowered to 1                        -> 1 red (the readings)
//   R5 reading 4's half widened to nine tenths                 -> 1 red (the readings)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberLineupReattack.mjs";
import * as PP from "./bomberPagePair.mjs";
import * as RS from "./bomberRadiusSweep.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032], [7101, 7132], [7201, 7232], [7301, 7332], [7401, 7432], [7501, 7532], [7601, 7632], [7701, 7732], [7801, 7832], [7901, 7932], [8001, 8032], [8101, 8132]];
ok("!! seeds 8201-8232, fresh in the bomber line; REATTACK and PLAIN at 1.15 (read) and 1.0 (reported); 300 s; the legs attack, extend, lineup; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 8201 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["reattack-1.15", "plain-1.15", "reattack-1", "plain-1"]) &&
    J(T.ARM_SPECS) === J({ "reattack-1.15": { reattack: true, radius: 1.15 }, "plain-1.15": { reattack: false, radius: 1.15 }, "reattack-1": { reattack: true, radius: 1 }, "plain-1": { reattack: false, radius: 1 } }) &&
    T.SECONDS === 300 && J(T.LEGS) === J(["attack", "extend", "lineup"]) && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-lineup-reattack.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-LINEUP-REATTACK.md"), "utf8");
ok("the registration says the same", /Fresh seeds 8201-8232/.test(note) && /at least 8 more of its 32 bombers than REATTACK-1\.15/.test(note) && /at least 10 fewer jets than PLAIN-1\.15/.test(note) && /at least half of REATTACK-1\.15's jet-ticks/.test(note) && /at most half the rounds PLAIN-1\.15's do/.test(note));
const four = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(four), pp = PP.flyArm(15, "beam-noslide"), pr = PP.flyArm(15, "beam-pair"), rs = { "plain-1.15": RS.flyArm(15, "beam-1.15"), "plain-1": RS.flyArm(15, "beam-1") };
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): REATTACK-1.0 and -1.15 end as the pair round's NOSLIDE and PAIR, PLAIN as the sweep's; the re-attack jets spend 84% of their ticks extending or lining up; they fire 21 rounds against PLAIN's 70",
    J([four[2].bomberStatus, four[2].jets.map((j) => j.status)]) === J([pp.bomberStatus, pp.jets]) && J([four[0].bomberStatus, four[0].jets.map((j) => j.status)]) === J([pr.bomberStatus, pr.jets]) &&
    ["plain-1.15", "plain-1"].every((a) => { const f = four.find((x) => x.arm === a); return J([f.bomberStatus, f.jets.map((j) => j.status)]) === J([rs[a].bomberStatus, rs[a].jets]); }) &&
    J(four.map((f) => [f.arm, f.bomberStatus, f.jets.map((j) => [j.status, j.fired, j.legs.attack, j.legs.extend, j.legs.lineup])])) === J([["reattack-1.15", "airborne", [["collided", 0, 758, 2374, 597], ["collided", 0, 692, 2444, 593], ["airborne", 21, 1243, 5342, 2415]]],
        ["plain-1.15", "destroyed", [["airborne", 35, 0, 0, 0], ["airborne", 13, 0, 0, 0], ["airborne", 22, 0, 0, 0]]], ["reattack-1", "airborne", [["collided", 0, 758, 2374, 597], ["collided", 0, 692, 2444, 593], ["airborne", 20, 1243, 5342, 2415]]],
        ["plain-1", "airborne", [["destroyed", 0, 0, 0, 0], ["destroyed", 0, 0, 0, 0], ["destroyed", 0, 0, 0, 0]]]]) && J(R15.per["reattack-1.15"].legShare) === J({ attack: 0.1636, extend: 0.6173, lineup: 0.219 }) && !R15.valid, J(R15.per));
const mk = (arm, down, lost, fired, legs, { fell = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne",
    jets: i ? [] : [{ status: "airborne", fired, legs }, ...Array.from({ length: lost }, () => ({ status: "destroyed", fired: 0, legs: { attack: 0, extend: 0, lineup: 0 } }))] }));
const L0 = { attack: 40, extend: 40, lineup: 20 }, N = { attack: 0, extend: 0, lineup: 0 };
const W = (o = {}) => [...mk("reattack-1.15", o.rd ?? 3, o.rl ?? 18, o.rf ?? 300, o.legs ?? L0, { fell: o.rfell ?? 0 }), ...mk("plain-1.15", o.pd ?? 11, o.pl ?? 28, o.pf ?? 600, N), ...mk("reattack-1", 1, 20, 200, L0), ...mk("plain-1", 2, 80, 300, N)];
const Ry = T.reading(W()), Rn = T.reading(W({ pd: 10, pl: 27, pf: 599, legs: { attack: 51, extend: 30, lineup: 19 } })), Ru = T.reading(W({ rd: 3, rfell: 4 })), Rv = T.reading(W().filter((f) => !(f.arm === "plain-1" && f.seed === 31)));
ok("the readings: PLAIN +8, 10 fewer jets lost, 60% away and 300 rounds against 600 name all four; +7, 9 fewer, 49% away and 300 against 599 name none; a fallen REATTACK-1.15 VOIDs everything (UNFLYABLE); 31 fights VOID everything",
    Ry.r1 === "THE RE-ATTACK LOSES THE BEAM" && Ry.r2 === "THE RE-ATTACK KEEPS JETS ALIVE" && Ry.r3 === "THE RE-ATTACK TAKES THEM AWAY" && Ry.r4 === "THEY FIRE LESS UNDER IT" && J(T.report(W())) === J(Ry.per) && J(Ry.per["reattack-1.15"].legShare) === J({ attack: 0.4, extend: 0.4, lineup: 0.2 }) &&
    [Rn.r1, Rn.r2, Rn.r3, Rn.r4].every((x) => x === "NOT SHOWN") && [Ru.r1, Ru.r2, Ru.r3, Ru.r4].every((x) => x === "VOID (UNFLYABLE)") && !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry, Rn].map((r) => [r.r1, r.r2, r.r3, r.r4])));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberLineupReattack.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("REATTACK is lineupPilot alone; PLAIN is the sweep's own arena; legs only while the jet and the bomber fly; refuses to fly twice; this gate flies no seed of the round", /c\.pilot = JL\.lineupPilot\(c\.pilot, bomber, c\);/.test(src) && /if \(!S\.reattack\) return RS\.armArena\(seed, `beam-\$\{S\.radius\}`\);/.test(src) &&
    /if \(b\.status === "airborne"\) for \(const c of jets\) if \(c\.status === "airborne" && c\.reattackMode\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
