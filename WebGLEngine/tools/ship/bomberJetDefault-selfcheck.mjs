// WebGLEngine/tools/ship/bomberJetDefault-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE BOMBER FIGHT'S JET DEFAULT (Keith, 2026-12-22: "Change the default"; docs/BOMBER-JET-DEFAULT.md). brain/bomberFight.mjs's jet class now flies AF.jetBomberPilot (the fighting gains with
// kVsPitch 0.36) and GUIDE_JET_BOMBER (GUIDE_JET with levelBand 3, which dogfightTask.pursuit reads as a climb on the break within 3 m of the opponent's height). This gate holds that the default
// IS the combination the rounds measured -- the single-gain round's pitch pilot under tools/ship/bomberScale2LevelBreak.mjs levelPilot -- fight for fight; that jet: "fighting" is the old jet; and
// that nothing else's break moved. Run: node tools/ship/bomberJetDefault-selfcheck.mjs (~8 s).
// SAID PLAINLY: the four sabotages below were run while a background sweep of the affected gates was also running; that sweep was then thrown away and re-run clean (66 gates, 0 red).
// SABOTAGED 2026-12-22, each restored after:
//   J1 the default left at "fighting"                          -> 3 red (the settings row, the equivalence row, the default-changes row)
//   J2 levelBand ignored by the pursuit                       -> 2 red (the equivalence row, the pursuit row)
//   J3 the bomber pilot at kVsPitch 0.12                      -> 2 red (the settings row, the equivalence row)
//   J4 the level climb asked as a dive                        -> 2 red (the equivalence row, the pursuit row)
"use strict";
import * as BF from "../../brain/bomberFight.mjs";
import * as AF from "../../brain/autopilotFlight.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as JF from "../../brain/jetFight.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import * as SW from "./bomberScale4SternSwing.mjs";
import * as LB from "./bomberScale2LevelBreak.mjs";

const J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
ok("!! the jet default is pitch-level: AUTOPILOT_JET_BOMBER is the fighting gains with kVsPitch 0.36 and nothing else; GUIDE_JET_BOMBER is GUIDE_JET with levelBand 3 and nothing else",
    BF.DEFAULT_JET === "pitch-level" && J(AF.AUTOPILOT_JET_BOMBER) === J({ ...AF.AUTOPILOT_JET_FIGHT, kVsPitch: 0.36 }) && AF.AUTOPILOT_JET_FIGHT.kVsPitch === 0.12 && J(BF.GUIDE_JET_BOMBER) === J({ ...JF.GUIDE_JET, levelBand: 3 }) &&
    BF.JET_SETTINGS["pitch-level"].pilot === AF.jetBomberPilot && BF.JET_SETTINGS.fighting.pilot === AF.jetFightPilot && BF.JET_SETTINGS.fighting.guide === JF.GUIDE_JET && BF.fighterClass("jet").guide === BF.GUIDE_JET_BOMBER);
const run = (b) => { A.runArena(b.arena); return [b.arena.crafts[0].status, b.arena.crafts.map((c) => [c.status, c.gun ? c.gun.fired : null, c.hits ?? null])]; };
const measured = (seed, kind, scale) => { const b = BF.build(seed, kind, { fighterClass: "jet", jet: "fighting", scale }), bom = b.arena.crafts[0]; for (const c of b.arena.crafts.slice(1)) c.pilot = LB.levelPilot(SW.pilotOf(SW.GAINS["stern-pitch"]), bom, c); return b; };
const cases = [[22, "head-on", 2], [11, "head-on", 4], [15, "stern", 4]];
const same = cases.map(([s, k, sc]) => J(run(BF.build(s, k, { fighterClass: "jet", scale: sc }))) === J(run(measured(s, k, sc))));
ok("!! fight for fight, the default is the measured combination (the pitch pilot under levelPilot, on the old guide): head-on scale 2 seed 22, head-on scale 4 seed 11, stern scale 4 seed 15", same.every(Boolean), J(same));
const old = run(BF.build(22, "head-on", { fighterClass: "jet", jet: "fighting", scale: 2 })), neu = run(BF.build(22, "head-on", { fighterClass: "jet", scale: 2 }));
ok("!! the default changes the fight: on seed 22 at scale 2 head-on, the old jet and the new differ", J(old) !== J(neu), J([old[0], neu[0]]));
const foe = { pos: [200, 0, 1000], vel: [-100, 0, 0] }, me = (z) => F.createState({ pos: [0, 0, z], speed: 170 }), alt = (z, K) => D.pursuit(me(z), foe, JF.JET_GUN, K).target.altitude;
ok("!! the pursuit's break: with levelBand 3, 1 m below climbs (1089) and 5 m below dives (905); without it (GUIDE_JET, D.GUIDE) 1 m below dives, as before",
    alt(999, BF.GUIDE_JET_BOMBER) === 1089 && alt(995, BF.GUIDE_JET_BOMBER) === 905 && alt(999, JF.GUIDE_JET) === 909 && D.GUIDE.levelBand === undefined && JF.GUIDE_JET.levelBand === undefined, J([alt(999, BF.GUIDE_JET_BOMBER), alt(995, BF.GUIDE_JET_BOMBER), alt(999, JF.GUIDE_JET)]));
ok("the trainer class is untouched, and an unknown jet setting is refused", BF.fighterClass("trainer").guide === null && BF.fighterClass("trainer").pilot === AF.pilot && (() => { try { BF.fighterClass("jet", "nope"); return false; } catch { return true; } })());
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
