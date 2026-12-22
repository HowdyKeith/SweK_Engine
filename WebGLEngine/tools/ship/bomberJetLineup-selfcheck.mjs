// WebGLEngine/tools/ship/bomberJetLineup-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for brain/bomberJetLineup.mjs (Keith, 2026-12-22: "Add line-up for jets"). Run: node tools/ship/bomberJetLineup-selfcheck.mjs (~15 s).
// It holds the page module equal, FIGHT FOR FIGHT, to the tools' wrappers the rounds flew: tools/ship/bomberJetSlide.mjs slidePilot under tools/ship/bomberReattackLineup.mjs lineupPilot with
// tools/ship/bomberReattackLineup150.mjs LINEUP150, on the same arena (the default jet, the plain BF.build), head-on at scales 2 and 4 and astern at 4.
// SABOTAGED 2026-12-22, each restored after:
//   W1 the slide's offset 30 m                                -> 2 red (the numbers row, the fight-for-fight row)
//   W2 the line-up speed 120 m/s (LINE-UP, not LINE-UP-150)   -> 2 red (the numbers row, the fight-for-fight row)
//   W3 wrapJets without the slide                              -> 1 red (the fight-for-fight row)
"use strict";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as JS from "./bomberJetSlide.mjs";
import * as LU from "./bomberReattackLineup.mjs";
import * as L150 from "./bomberReattackLineup150.mjs";
import * as RA from "./bomberJetReattack.mjs";

const J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
ok("!! the numbers are the tools': the slide 350 m, 40 m, 40 m/s; reach 600 m; LINE-UP-150", JL.SLIDE.range === JS.SLIDE_RANGE && JL.SLIDE.offset === JS.OFFSET && JL.SLIDE.closing === JS.SLIDE_CLOSING && JL.REACH_M === RA.REACH_M &&
    J(JL.LINEUP150) === J(L150.LINEUP150));
const run = (b) => { A.runArena(b.arena); return J([b.arena.crafts.map((c) => [c.status, c.gun.fired, c.hits, c.taken]), b.arena.t]); };
const viaTools = (s, k, sc) => { const b = BF.build(s, k, { fighterClass: "jet", scale: sc, seconds: 300 }), bm = b.arena.crafts[0]; for (const c of b.arena.crafts.slice(1)) c.pilot = LU.lineupPilot(JS.slidePilot(c.pilot, bm, c), bm, c, L150.LINEUP150); return b; };
const viaPage = (s, k, sc) => { const b = BF.build(s, k, { fighterClass: "jet", scale: sc, seconds: 300 }); JL.wrapJets(b.arena); return b; };
const cases = [[22, "head-on", 2], [11, "head-on", 2], [15, "head-on", 4], [15, "stern", 4]], same = cases.map(([s, k, sc]) => run(viaPage(s, k, sc)) === run(viaTools(s, k, sc)));
ok("!! fight for fight, the page module flies the tools' slide and LINE-UP-150 (head-on scale 2 seeds 22 and 11, head-on scale 4 seed 15, stern scale 4 seed 15)", same.every(Boolean), J(same));
const plain = (s) => { const b = BF.build(s, "head-on", { fighterClass: "jet", scale: 2, seconds: 300 }); return run(b); };
ok("!! and it changes the fight: the wrapped and the plain default jet differ on seed 22 at scale 2", run(viaPage(22, "head-on", 2)) !== plain(22));
const a = BF.build(3, "head-on", { fighterClass: "jet", scale: 2 }).arena; JL.wrapJets(a);
ok("wrapJets leaves the bomber's pilot alone and gives every fighter a reattackMode, starting in attack", a.crafts[0].reattackMode === undefined && a.crafts.slice(1).every((c) => c.reattackMode() === "attack"));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
