// WebGLEngine/tools/ship/bomberLineupPath-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberLineupPath.mjs (docs/BOMBER-LINEUP-PATH.md). Run: node tools/ship/bomberLineupPath-selfcheck.mjs (~3 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   Z1 in range taken as 450 m                                 -> 2 red (the constants, seed 15)
//   Z2 the slide asked with the jet and the bomber swapped     -> 1 red (the source row)
//   Z3 "first attack" read as any attack leg                   -> 1 red (the source row). FIRST 0 red: no seed-15 jet dies after a re-attack; the rule is now held in the source
//   Z4 reading 3's half widened to nine tenths                 -> 1 red (the readings)
//   Z5 reading 4's twice lowered to once                       -> 1 red (the readings)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberLineupPath.mjs";
import * as LB from "./bomberLineupBeam.mjs";
import * as RP from "./bomberRadiusPage.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032], [7101, 7132], [7201, 7232], [7301, 7332], [7401, 7432], [7501, 7532], [7601, 7632], [7701, 7732], [7801, 7832]];
ok("!! seeds 7901-7932, fresh in the bomber line; the page's jets from the beam and from behind at radii as they are (the page round's own arenas); inside 650 m",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 7901 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["page-beam", "page-stern"]) && J(T.ARM_SPECS) === J({ "page-beam": "page-beam-1", "page-stern": "page-stern-1" }) && T.RANGE_M === 650 && path.basename(T.OUT) === "bomber-lineup-path.json");
const noteRaw = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-LINEUP-PATH.md"), "utf8"), note = noteRaw.replace(/\s+/g, " ");
ok("the registration says the same", /Fresh seeds 7901-7932/.test(note) && /die in their first `attack` leg, before any `extend`/.test(note) && /had the slide on at their death/.test(note) && /at most half the share with the slide off/.test(note) && /at least twice as large in PAGE-BEAM as in PAGE-STERN/.test(note));
const two = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(two), lb = LB.flyArm(15, "page-1"), rp = RP.flyArm(15, "page-stern-1");
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): the beam's deaths are the line-up beam round's (17.6 and 18.7 s, first attack); NEITHER beam death has the slide on, while all three stern deaths do; the slide is on 30% of the beam's in-range ticks and 44% of the stern's; recording moves nothing",
    J(two[0].jets.map((j) => [j.status, j.death && j.death.t])) === J(lb.jets.map((j) => [j.status, j.died])) && J([two[1].bomberStatus, two[1].jets.map((j) => j.status)]) === J([rp.bomberStatus, rp.fighters]) &&
    J(two.map((f) => f.jets.map((j) => [j.status, j.left, j.inTicks, j.slideIn, j.fireSlide, j.fireNoSlide, j.death && [j.death.range, j.death.mode, j.death.first, j.death.slide]]))) === J([[["destroyed", false, 209, 90, 0, 0, [109, "attack", true, false]], ["destroyed", false, 187, 83, 0, 0, [115, "attack", true, false]], ["airborne", true, 637, 142, 9, 30, null]],
        [["destroyed", false, 187, 87, 18, 36, [113, "attack", true, true]], ["destroyed", false, 237, 108, 15, 0, [120, "attack", true, true]], ["destroyed", false, 186, 73, 21, 27, [172, "attack", true, true]]]]) &&
    R15.per["page-beam"].slideShare === 0.3049 && R15.per["page-stern"].slideShare === 0.4393 && !R15.valid, J(R15.per));
// planted fights: 32 per arm, each jet { inTicks, slideIn, fireSlide, fireNoSlide, death: [first, slide] | null }
const mk = (arm, jets, n = 32) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: "airborne", jets: i ? [] : jets.map(([inT, sIn, fS, fN, d]) => ({ status: d ? "destroyed" : "airborne", left: false, inTicks: inT, slideIn: sIn, fireSlide: fS, fireNoSlide: fN,
    death: d ? { t: 18, range: 110, mode: d[0] ? "attack" : "extend", first: d[0], slide: d[1] } : null })) }));
const STERN = [[100, 20, 4, 16, null], [100, 20, 4, 16, null]];
const Ry = T.reading([...mk("page-beam", [[100, 40, 1, 12, [true, true]], [100, 40, 1, 12, [true, true]], [100, 40, 1, 12, [false, false]]]), ...mk("page-stern", STERN)]);
const Rn = T.reading([...mk("page-beam", [[100, 30, 3, 10, [false, true]], [100, 30, 3, 10, [true, false]], [100, 30, 3, 10, [false, false]]]), ...mk("page-stern", STERN)]), Rv = T.reading([...mk("page-beam", [[100, 40, 1, 12, [true, true]]], 31), ...mk("page-stern", STERN)]);
ok("the readings: two of three deaths on the first attack with the slide on, a firing share of 0.025 sliding against 0.2 not, and the slide on 40% against 20% name all four; one of three each, 0.1 against 0.14 and 30% against 20% name none; 31 fights VOID everything",
    Ry.r1 === "THEY DIE ON THE FIRST ATTACK" && Ry.r2 === "THE SLIDE IS ON WHEN THEY DIE" && Ry.r3 === "THE SLIDE KEEPS THE GUN QUIET" && Ry.r4 === "THE SLIDE IS A BEAM THING" && J(T.report([...mk("page-beam", [[100, 40, 1, 12, [true, true]]]), ...mk("page-stern", STERN)])["page-beam"].byLeg) === J({ "first attack": 1 }) &&
    [Rn.r1, Rn.r2, Rn.r3, Rn.r4].every((x) => x === "NOT SHOWN") && !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry, Rn].map((r) => [r.r1, r.r2, r.r3, r.r4, r.per["page-beam"]])));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberLineupPath.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the slide is the page module's own slideHeading on the jet's and the bomber's states; the leg is the line-up's own, and \"first attack\" means no leg but attack seen yet (no seed-15 jet dies after a re-attack, so this is held in the source); refuses to fly twice; this gate flies no seed of the round", /JL\.slideHeading\(c\.state\.pos, c\.state\.vel, b\.state\.pos, b\.state\.vel\) !== null/.test(src) && /c\.reattackMode \? c\.reattackMode\(\) : "attack"/.test(src) && /if \(mode !== "attack"\) r\.left = true;/.test(src) && /pre\.push\(\[c, \{ range, mode, first: !r\.left, slide \}\]\)/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
