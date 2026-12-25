// WebGLEngine/tools/ship/bomberGpuFair-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberGpuFair.mjs (docs/BOMBER-GPU-FAIR.md). Run: node tools/ship/bomberGpuFair-selfcheck.mjs (~8 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   F1 GPU2 flown with three trainers                  -> 2 red (the arms row, seed 15)
//   F2 GPU3V against regular gunners                   -> 2 red (the arms row, seed 15)
//   F3 the fights flown 90 s                           -> 2 red (the arms row, seed 15)
//   F4 the beam starters on the trim                   -> 1 red (seed 15)
//   F5 every trainer without the trim                  -> 1 red (seed 15)
//   F6 the trainers not kept apart                     -> 1 red (seed 15)
//   F7 flown by the autopilot                          -> 1 red (seed 15)
//   F8 fair with 5 down                                -> 1 red (the readings)
//   F9 fair with 5 surviving                           -> 2 red (the readings, the rammed row)
//   F10 fair with 193 down in all                      -> 1 red (the readings)
//   F11 fair with 63 down in all                       -> 1 red (the readings)
//   F12 reading 4 allowing 7 further from even         -> 1 red (the readings)
//   F13 reading 4 seeing only too few down             -> 1 red (the readings)
//   F14 reading 4 not voided by a fallen GPU3 arm      -> 1 red (the fallen row)
//   F15 reading 5's 25 open raised to 26               -> 1 red (the readings)
//   F16 a fight open once the bomber survives          -> 2 red (the readings, the rammed row)
//   F17 rammed bombers counted as survivors            -> 1 red (the rammed row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberGpuFair.mjs";
import * as GB from "./bomberGpuBeam.mjs";
import * as JF from "./bomberJetFair.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), page = fs.readFileSync(path.join(ENG, "bomber.html"), "utf8"), N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-GPU-FAIR.md"), "utf8");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const V = T.SETUPS.gpu3v.gunners;
ok("!! seeds 10201-10264, above every earlier bomber round's; GPU3, GPU2, GPU3V x four starts; VETERAN is the jet round's; 240 s; the shares are the seeds, each once; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 64 }, (_, i) => 10201 + i)) && Math.max(...GB.SEEDS, ...JF.SEEDS) < T.SEEDS[0] && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.ARMS.length === 12 && T.ARMS.every((a) => `${T.ARM_SPECS[a].setup}-${T.ARM_SPECS[a].kind}` === a) && T.SECONDS === 240 &&
    J(Object.entries(T.SETUPS).map(([k, s]) => [k, s.fighters, s.gunners === JF.VETERAN ? "veteran" : s.gunners])) === J([["gpu3", 3, "regular"], ["gpu2", 2, "regular"], ["gpu3v", 3, "veteran"]]) && J(V) === J({ delay: 0.325, sigma: 0.021, observe: { window: 0.6, sigmaRange: 0.007 } }) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-gpu-fair.json");
ok("the registration says the same", /Fresh seeds 10201-10264/.test(N) && /`delay` 0\.325, `sigma` 0\.021, `observe` window 0\.6 and sigmaRange 0\.007/.test(N) && /at least 6 of 64 down and at least 6 surviving from each start, and between 64 and 192 of 256 down/.test(N) && /GPU2's bombers down are no more than 6 further from 32 of 64 than GPU3's/.test(N) &&
    /at most 25 of GPU2's 256 fights are open at 240 s/.test(N) && /the bomber and at least one trainer are still flying when its time is up/.test(N));
ok("!! the page flies these fights: trainers 240 s on the trim, kept apart, the GPU Brain's beam starters without the trim; three trainers to start with, and regular the sight that goes with the rule (it opened on them until 2026-12-23)", /const TRAINER_SECONDS = 240;/.test(page) && /const TRAINER_GUIDE = [^\n]*\.\.\.GUIDE, alphaTrim: true/.test(page) && /KA\.wrapTrainers\(arena\);/.test(page) &&
    /if \(pilots\.f\.id === "gpuDogfight"\)[^\n]*kind === "beam"\) c\.guide = GUIDE;/.test(page) && /id="nfight"[^>]*value="3"/.test(page) && /GREEN_HANDS\.has\(hand\) \? "green" : BF\.DEFAULT_GUNNERS/.test(page) && BF.DEFAULT_GUNNERS === "regular");
const all = T.ARMS.map((a) => T.flyArm(15, a)), get = (a) => all.find((f) => f.arm === a), ends = (f) => J([f.bomber, f.fighters, f.hits, f.tick]);
const GPU = MF.pilotFor(Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", "pilotDogfightMlpWeightsDefault.json"), "utf8")).weights));
const hand = (k, fighters, gunners) => { const b = BF.build(15, k, { fighters, gunners, seconds: 240, pilot: GPU }); b.arena.crafts.slice(1).forEach((c, i) => { c.guide = b.scenario.fighters[i].kind === "beam" ? GB.PLAIN_GUIDE : GB.PAGE_GUIDE; }); KA.wrapTrainers(b.arena); const a = A.runArena(b.arena); return J([a.crafts[0].status, a.crafts.slice(1).map((c) => c.status), BF.tally(a).hitsOnBomber, a.i]); };
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): GPU3 is the GPU Brain beam round's START, the page since; GPU2 and GPU3V are the page's fight built by hand with that number and those gunners; two trainers start mixed as one from behind and one from the beam; every fight is given 240 s; the ends as written",
    T.KINDS.every((k) => { const f = get(`gpu3-${k}`), h = GB.flyArm(15, `gpu-start-${k}`); return ends(f) === J([h.bomber, h.trainers, h.hits, h.tick]) && ends(get(`gpu2-${k}`)) === hand(k, 2, "regular") && ends(get(`gpu3v-${k}`)) === hand(k, 3, JF.VETERAN); }) &&
    J(T.armArena(15, "gpu2-mixed").scenario.fighters.map((q) => q.kind)) === J(["stern", "beam"]) && T.ARMS.every((a) => { const b = T.armArena(15, a); return b.fighterClass === "trainer" && b.arena.seconds === 240; }) &&
    J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.tick}`)) === J("gpu3-beam:d:aaa:61:907 gpu3-stern:d:aaa:60:709 gpu3-head-on:d:aaa:60:4651 gpu3-mixed:d:aad:60:688 gpu2-beam:a:dd:42:1133 gpu2-stern:d:aa:60:709 gpu2-head-on:d:aa:60:4651 gpu2-mixed:d:aa:60:1036 gpu3v-beam:a:ddd:0:888 gpu3v-stern:d:aaa:60:709 gpu3v-head-on:d:aaa:60:4651 gpu3v-mixed:d:aad:60:688".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell, open } (open: that many survivors still have a trainer flying)
const D0 = { gpu3: [48, 58, 53, 50], gpu2: [10, 58, 6, 46], gpu3v: [6, 54, 12, 22] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0, open = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20, fighters: bomber === "destroyed" ? ["airborne", "destroyed"] : [i >= 64 - open ? "airborne" : "destroyed", "destroyed"], hits: 0, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (...a) => T.reading(W(...a)), Y = ["TWO TRAINERS MAKE IT FAIR", "VETERAN GUNNERS MAKE IT FAIR", "TODAY'S FIGHT IS NOT FAIR (209 down in all)", "NO START GETS LESS EVEN", "TWO TRAINERS RUN TO A FINISH"];
const Ry = R({}, { "gpu2-beam": { open: 25 } }), Rn = R({ gpu3: [40, 58, 44, 50], gpu2: [9, 59, 5, 46], gpu3v: [5, 54, 12, 22] }, { "gpu2-beam": { open: 20 }, "gpu2-mixed": { open: 6 } });
const Rs = R({ gpu2: [58, 58, 58, 19], gpu3v: [16, 16, 16, 15] }), Re = R({ gpu2: [54, 58, 58, 22], gpu3v: [16, 16, 16, 16] }), Rh = R({ gpu2: [55, 58, 6, 46] });
ok("the readings: 6 down and 6 surviving at the edges, 192 and 64 down in all, 6 further from even on either side and 25 open are the good answers; one short of each says what fails, 193 and 63 down are not fair, 7 further from even names the start and both distances, 26 open is not a finish",
    J(rr(Ry)) === J(Y) && Ry.total.gpu2.down === 120 && Ry.per["gpu2-beam"].open === 25 && Ry.per["gpu2-beam"].medianS === 61.5 && J(T.report(W())) === J(R().per) &&
    J(rr(Rn)) === J(["NOT SHOWN (stern: 5 survive; head-on: 5 down)", "NOT SHOWN (beam: 5 down)", "TODAY'S FIGHT IS FAIR", "NOT SHOWN (beam: 8 -> 23 from even; head-on: 12 -> 27 from even)", "NOT SHOWN (26 of 256 open)"]) && Rn.total.gpu3.down === 192 &&
    Rs.r1 === "NOT SHOWN (193 down in all)" && Rs.r2 === "NOT SHOWN (63 down in all)" && Re.r1 === Y[0] && Re.r2 === Y[1] && Re.r4 === Y[3] && Rh.r4 === "NOT SHOWN (beam: 16 -> 23 from even)", J([Ry, Rn, Rs, Re, Rh].map(rr)));
const Rm = R({}, { "gpu2-stern": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves GPU2 5 survivors there; and it is not an open fight", Rm.r1 === "NOT SHOWN (stern: 5 survive)" && Rm.total.gpu2.down === 120 && Rm.total.gpu2.rammed === 1 && Rm.total.gpu2.open === 0);
const fell = (a) => rr(R({}, { [a]: { fell: 4 } })).map((x) => x === "VOID (UNFLYABLE)"), Rv = T.reading(W().slice(0, -1));
ok("a fallen arm VOIDs what reads it: GPU2 1, 4 and 5; GPU3V 2; GPU3 3 and 4; three fallen VOID nothing; a missing fight VOIDs everything", J(fell("gpu2-beam")) === J([true, false, false, true, true]) && J(fell("gpu3v-beam")) === J([false, true, false, false, false]) && J(fell("gpu3-beam")) === J([false, false, true, true, false]) && R({}, { "gpu3-beam": { fell: 3 } }).unflyable.length === 0 && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberGpuFair.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
