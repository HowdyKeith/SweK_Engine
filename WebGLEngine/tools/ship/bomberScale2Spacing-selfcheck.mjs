// WebGLEngine/tools/ship/bomberScale2Spacing-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale2Spacing.mjs (docs/BOMBER-SCALE2-SPACING.md). Run: node tools/ship/bomberScale2Spacing-selfcheck.mjs (~10 s; seeds 15 and 11 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   Y1 SPACED never sets the aim parts                         -> 3 red (the parts row, seed 11, the source row)
//   Y2 the aim parts handed out one place along (fighter 1 a wing tip)  -> 3 red (the parts row, seed 11, the source row)
//   Y3 reading 1 without "at least 4 fewer"                    -> 1 red (the readings row)
//   Y4 the check's tolerance of one dropped to none           -> first 0 red: no plant sat exactly one off; one does now -> 1 red (the check row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale2Spacing.mjs";
import * as FS from "./bomberFighterSpacing.mjs";
import * as PR from "./bomberPitchGainReach.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332], [4401, 4432], [4501, 4532], [4601, 4632], [4701, 4732], [4801, 4832], [4901, 4932], [5001, 5032]];
ok("!! seeds 5101-5132, fresh in the bomber line; four arms; the spacing round's aim parts; bars 4 jets, 3 rams, 24, 6", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 5101 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["base-s2", "pitch-s2", "base-s2-spaced", "pitch-s2-spaced"]) && J(FS.AIM_PARTS) === J([null, "left wing tip", "right wing tip"]) && J(T.BARS) === J({ jetJetFewer: 4, rams: 3, gunfire: 24, kill: 6 }) && path.basename(T.OUT) === "bomber-scale2-spacing.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE2-SPACING.md"), "utf8");
ok("the registration says the same", /Fresh seeds 5101-5132/.test(note) && /at most half, and at least 4 fewer/.test(note) && /at least 3 fewer/.test(note));
const parts = (a) => T.armArena(15, a).arena.crafts.slice(1).map((c) => c.aimPart ?? null);
ok("!! SPACED arms hand out centre, left wing tip, right wing tip; the others aim at the centre", J(parts("pitch-s2-spaced")) === J(FS.AIM_PARTS) && J(parts("base-s2-spaced")) === J(FS.AIM_PARTS) && J(parts("pitch-s2")) === J([null, null, null]));
const pl = (a) => { const f = PR.flyArm(15, a); return [f.bomberStatus, f.fighters.map((x) => [x.status, x.extra.firedPerAttack])]; }, mine = (a) => { const f = T.flyArm(15, a); return [f.bomberStatus, f.fighters.map((x) => [x.status, x.firedPerAttack])]; };
ok("!! BASE-S2 and PITCH-S2 fly exactly as the reach round's on seed 15", J(mine("base-s2")) === J(pl("base-s2")) && J(mine("pitch-s2")) === J(pl("pitch-s2")));
const row = (f) => [f.bomberStatus, f.hits, f.fighters.map((x) => [x.status, x.firedPerAttack])], s11 = T.ARMS.map((a) => T.flyArm(11, a));
ok("!! seed 11 as flown when this gate was written (seen before the round, said in the RESULT): PITCH-S2's jets 2 and 4 collide; PITCH-S2 SPACED has no collision", J(s11.map(row)) === J([["destroyed", [], [["airborne", [0, 20]], ["airborne", [22, 0]], ["airborne", [24, 0]]]],
    ["destroyed", [{ jet: 2, hit: "jet" }, { jet: 4, hit: "jet" }], [["collided", [5]], ["airborne", [23, 12]], ["collided", [28]]]], ["destroyed", [], [["airborne", [24, 20]], ["airborne", [4, 0]], ["airborne", [18, 0]]]],
    ["destroyed", [], [["airborne", [30, 19]], ["airborne", [3, 0]], ["airborne", [15, 0]]]]]), J(s11.map(row)));
const fx = (st) => ({ id: 1, status: st, aimPart: null, firedPerAttack: [5, 1] });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne",
    hits: [...(i < spec[a].jj ? [{ jet: 2, hit: "jet" }] : []), ...(i >= spec[a].shot && i < spec[a].shot + spec[a].ram ? [{ jet: 3, hit: "bomber" }] : [])], fighters: [fx("airborne")] })));
const sp = { "base-s2": { shot: 24, ram: 5, jj: 8 }, "pitch-s2": { shot: 26, ram: 5, jj: 8 }, "base-s2-spaced": { shot: 20, ram: 3, jj: 5 }, "pitch-s2-spaced": { shot: 28, ram: 1, jj: 2 } }, R = T.reading(plant(sp));
const Rn = T.reading(plant({ ...sp, "pitch-s2-spaced": { shot: 28, ram: 1, jj: 1 }, "pitch-s2": { shot: 26, ram: 5, jj: 2 } }));
ok("the readings: half and 4 fewer jet collisions (8 to 2 yes; 2 to 1 is half but not 4 fewer); 3 fewer rams; 24 shot down; 6 fewer down in all; BASE read the same way",
    R.valid && R.pitch.r1 === "SPACING CUTS THE JET COLLISIONS" && R.pitch.r2 === "SPACING TAKES OUT THE RAMS" && R.pitch.r3 === "GUNFIRE STILL WINS" && R.pitch.r4 === "NOT SHOWN" && R.base.r1 === "NOT SHOWN" && R.base.r4 === "IT COSTS THE KILL" &&
    Rn.pitch.r1 === "NOT SHOWN" && T.report(plant(sp))["pitch-s2-spaced"].jetJet === 2, J([R.pitch, R.base, Rn.pitch.r1]));
const Rv = T.reading(plant({ ...sp, "pitch-s2": { shot: 26, ram: 5, jj: 8 } }).map((f) => (f.arm === "pitch-s2" && f.bomberStatus === "collided" && f.seed < 28 ? { ...f, hits: [] } : f)));
const R1off = T.reading(plant(sp).map((f) => (f.arm === "pitch-s2" && f.bomberStatus === "collided" && f.seed === 26 ? { ...f, hits: [] } : f)));
ok("the check: rams the recorder did not see by one stand (4 against 5); by four (1 against 5) void every reading", R1off.valid && R1off.per["pitch-s2"].jetBomber === 4 && !Rv.valid && Rv.pitch.r1 === "VOID" && Rv.base.r3 === "VOID", J([R1off.valid, Rv.valid, Rv.per["pitch-s2"]]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale2Spacing.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the reach round's arena; the aim parts set on the crafts; refuses to fly twice; this gate flies no seed of the round", /PR\.armArena\(seed, arm\.replace\("-spaced", ""\)\)/.test(src) && /c\.aimPart = FS\.AIM_PARTS\[i\]/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
