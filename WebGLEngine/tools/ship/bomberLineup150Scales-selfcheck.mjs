// WebGLEngine/tools/ship/bomberLineup150Scales-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberLineup150Scales.mjs (docs/BOMBER-LINEUP150-SCALES.md). Run: node tools/ship/bomberLineup150Scales-selfcheck.mjs (~8 s; seed 11 only, no seed of the round).
// SABOTAGED 2026-12-13, before any fight of the round, each restored after:
//   S1 the line-up arena drops the scale it is given        -> 2 red (the scale, seed 11)
//   S2 the 150 arms flown at 120                             -> 2 red (seed 11, the source row)
//   S3 the checks read the LINE-UP arm, not LINE-UP-150      -> 1 red at first (LINE-UP-150 lined up at 4); re-run after the checksAt row was added: 2 red
//   S4 reading 2 compares against scale 2's LINE-UP          -> 1 red (per scale)
//   S5 RULES reordered (so the arms reorder)                -> 2 red
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { noComments } from "./sourceScan.mjs";   // v4947: the refuse-twice guard is read with comments stripped (commentFalsePass found it would pass on a commented-out guard). SABOTAGE (v4947): the target's guard turned into a comment -> 1 red by name (the refuse-twice row). Restored.
import * as T from "./bomberLineup150Scales.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732]];
ok("!! seeds 2801-2832, fresh in the bomber line; six arms, {LINE-UP, LINE-UP-150} at scales 2, 3, 4; bars 10 and 6", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 2801 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["lineup/2", "lineup150/2", "lineup/3", "lineup150/3", "lineup/4", "lineup150/4"]) && J(T.SCALES) === J([2, 3, 4]) && J(T.RULES) === J(["lineup", "lineup150"]) && T.BARS.secondFire === 10 && T.BARS.down === 6 && J(T.parseArm("lineup150/3")) === J({ rule: "lineup150", scale: 3 }));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-LINEUP150-SCALES.md"), "utf8");
// v4947 -- the five-word phrase is matched against the registration UNWRAPPED (whitespace collapsed at the site), so a line break inside it cannot turn this red; gateQuality named it as prose matched against wrapped text.
// SABOTAGE (v4947): "NO CHANGE TO EITHER RULE" in docs/BOMBER-LINEUP150-SCALES.md split across two lines -> 0 red (the unwrap holds); the phrase changed to "NO CHANGE TO ONE RULE" -> 1 red by name. Restored.
ok("the registration says the same", /Fresh seeds 2801-2832/.test(note) && /NO CHANGE TO EITHER RULE/.test(note.replace(/\s+/g, " ")) && /scales \{2, 3, 4\}/.test(note));
ok("!! each arm's arena is at its scale: the bomber's cruise grows with it", (() => { const v = [2, 3, 4].map((s) => Math.hypot(...T.armArena(11, `lineup150/${s}`).arena.crafts[0].state.vel)); return v[0] < v[1] && v[1] < v[2]; })());
const six = T.ARMS.map((a) => T.flyArm(11, a)), fp = (f) => f.fighters.map((x) => x.extra.firedPerAttack);
ok("!! seed 11 as flown when this gate was written: at 2 only the 150 re-attack fires (20, bomber down); at 3 both fire (9+10 against 26), 150 brings it down; at 4 both bring it down, 120 not lined up",
    // v4947 -- ONE CELL IS A PLATFORM SPLIT, MEASURED AND NOT WIDENED: lineup/3, jet 2's second pass fires 10 rounds on linux-x64 (Node 22.23.5, the box that wrote this row) and 9 on
    // the rig (win32, job gate-bomberlineup150scales-b468a712-tq3e46, the v4947 rig verify). Every other one of the 36 counts, every bomber status and every line-up agreed on both, and the
    // row's claim ("at 3 both fire") holds either way. That cell alone takes {9, 10}; the rest stay pinned to the value. SABOTAGE (v4947): the cell's set made {10} -> red on win32 by
    // the rig's own reading; the expected [8, 26] at lineup150/3 made [8, 25] -> 1 red by name here. Restored.
    ((g) => [9, 10].includes(g[2][1][1]) && J(g.map((a, i) => a.map((f, j) => (i === 2 && j === 1 ? [f[0], "9|10"] : f)))) ===
        J([[[0, 0], [22, 0], [24, 0]], [[0, 20], [22, 0], [24, 0]], [[8, 9], [29, "9|10"], [1, 0]], [[8, 26], [29, 0], [1, 0]], [[13, 18], [28, 0], [3, 0]], [[13, 23], [28, 0], [3, 0]]]))(six.map(fp)) &&
    J(six.map((f) => f.bomberStatus)) === J(["airborne", "destroyed", "airborne", "destroyed", "destroyed", "destroyed"]) && six[4].fighters.every((x) => !x.extra.handBacks[0].linedUp) && six[5].fighters.every((x) => x.extra.handBacks[0].linedUp), J(six.map(fp)));
const fx = (id, status, fire, lined) => ({ id, status, fired: 5, leftAt: 20, collidedWith: null, extra: { attacks: 2, firedPerAttack: [5, fire ? 2 : 0], takenAtSecond: 3, handBacks: [{ headingError: 0, cross: lined ? 0 : 900, linedUp: lined }] } });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => { const { rule, scale } = T.parseArm(a), p = spec[scale][rule];
    return { seed: i, arm: a, roundsHit: 10, bomberStatus: i < p.down ? "destroyed" : "airborne", fighters: [1, 2, 3].map((id) => fx(id, "airborne", i * 3 + id <= p.fire, p.lined)) }; }));
const base = { lineup: { down: 5, fire: 0, lined: true }, lineup150: { down: 11, fire: 10, lined: true } };
const R = T.reading(plant({ 2: base, 3: { lineup: { down: 20, fire: 0, lined: true }, lineup150: { down: 25, fire: 10, lined: true } }, 4: { lineup: { down: 5, fire: 0, lined: false }, lineup150: { down: 11, fire: 9, lined: false } } }));
ok("!! per scale, against that scale's own LINE-UP: at the bars at 2 -> both shown; at 3 only 5 more down -> reading 2 NOT SHOWN; at 4 LINE-UP-150 not lined up -> VOID even if LINE-UP is",
    R.at[2].r1 === "ITS SECOND PASS FIRES" && R.at[2].r2 === "IT BRINGS THE BOMBER DOWN" && R.at[3].r1 === "ITS SECOND PASS FIRES" && R.at[3].r2 === "NOT SHOWN" && R.at[4].r1 === "VOID" && R.at[4].r2 === "VOID", J(R.at));
const R2 = T.reading(plant({ 2: base, 3: base, 4: { lineup: { down: 5, fire: 0, lined: false }, lineup150: { down: 11, fire: 10, lined: true } } }));
ok("...and LINE-UP-150 lined up at 4 with LINE-UP not -> read, not VOID; report counts per arm", R2.at[4].r1 === "ITS SECOND PASS FIRES" && R2.at[4].checks.linesUp === true && R2.per["lineup150/4"].firedInReattack === 10 && R2.per["lineup/4"].shotDown === 5);
const C = T.checksAt(plant({ 2: base, 3: base, 4: { lineup: { down: 5, fire: 0, lined: false }, lineup150: { down: 11, fire: 10, lined: true } } }), 4);
ok("checksAt reads the one scale's LINE-UP-150 arm: 96 jets, 96 hand-backs, all lined up", C.jets === 96 && C.handBacks === 96 && C.lined === 96 && C.happens && C.flies && C.linesUp, J(C));
const src = fs.readFileSync(path.join(HERE, "bomberLineup150Scales.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("both rules are imported unchanged (LU.LINEUP, L150.LINEUP150); refuses to fly twice; this gate flies no seed of the round", /L150\.LINEUP150 : LU\.LINEUP, scale\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(noComments(src)) &&
    ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
