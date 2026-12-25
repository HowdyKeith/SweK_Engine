// WebGLEngine/tools/ship/bomberTrainedConfirm-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberTrainedConfirm.mjs (docs/BOMBER-TRAINED-CONFIRM.md). Run: node tools/ship/bomberTrainedConfirm-selfcheck.mjs (~9 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   K1 JETS flown against the GPU Brain's gunners      -> 2 red (the arms row, seed 15)
//   K2 JETSG behind the regular sight                  -> 2 red (the arms row, seed 15)
//   K3 BRAING flown with two trainers                  -> 2 red (the arms row, seed 15)
//   K4 the network never handed to the fight           -> 1 red (seed 15)
//   K5 BRAING flown by the autopilot                   -> 1 red (seed 15)
//   K6 the GPU Brain's beam starters on the trim       -> 1 red (seed 15)
//   K7 the trainers not kept apart                     -> 1 red (seed 15)
//   K8 the jets not wrapped                            -> 1 red (seed 15)
//   K9 the jets flown 240 s                            -> 1 red (seed 15)
//   K10 fair with 11 each way                          -> 3 red (the arms row, the readings, the rammed row)
//   K11 survivors not asked for                        -> 2 red (the readings, the rammed row)
//   K12 fair with 385 down in all                      -> 2 red (the arms row, the readings)
//   K13 fair with 127 down in all                      -> 2 red (the arms row, the readings)
//   K14 reading 4 with 9 more                          -> 1 red (the readings)
//   K15 reading 4 on the beam                          -> 1 red (the readings)
//   K16 reading 2 read off JETSG                       -> 2 red (the readings, the fallen row)
//   K17 reading 4 not voided by JETS0's fallen arm     -> 1 red (the fallen row)
//   K18 an arm unflyable at 4 fallen, the old size's   -> 2 red (the arms row, the fallen row)
//   K19 rammed bombers counted as survivors            -> 1 red (the rammed row)
//   K20 the refusal to fly twice commented out         -> 1 red (the refusal row)
// THE PAGE ROW READS THE HAND BOX AS IT IS SINCE 2026-12-23 (Keith: "Set middle there too"), on temporary copies of the page beside a control copy that stayed green: a trained hand not bringing green, middle whoever flies, the fruit fly
//   trained to fight counted as one of the five, the jets counted too -> 1 red each (the page row). None went 0 red.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberTrainedConfirm.mjs";
import * as TG from "./bomberTrainedGunners.mjs";
import * as JF from "./bomberJetFair.mjs";
import * as GB from "./bomberGpuBeam.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const flat = (s) => s.replace(/\s+/g, " "), page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), N = flat(fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-TRAINED-CONFIRM.md"), "utf8"));
ok("!! seeds 10401-10528, above every earlier bomber round's; JETS, JETSG, BRAING, JETS0 x four starts, as registered; jets 300 s and trainers 240; the shares are the seeds, each once; unflyable from 8 fallen, 12 each way and 128 to 384 in all",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 10401 + i)) && Math.max(...TG.SEEDS) < T.SEEDS[0] && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.ARMS.length === 16 && T.ARMS.every((a) => `${T.ARM_SPECS[a].setup}-${T.ARM_SPECS[a].kind}` === a) && T.JET_SECONDS === 300 && T.TRAINER_SECONDS === 240 &&
    J(Object.entries(T.SETUPS).map(([k, s]) => [k, s.jets, s.fighters, s.gunners, s.hand].join(" "))) === J(["jets true 2 green flynet", "jetsg true 2 green gpunet", "braing false 3 green gpunet", "jets0 true 2 regular rule"]) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.UNFLYABLE_AT === 8 && T.LEAST === 12 && J(T.TOTAL) === J([128, 384]) && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-trained-confirm.json");
ok("the registration says the same", /Fresh seeds 10401-10528 \(128,/.test(N) && /at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down/.test(N) && /unflyable with 8 bombers fallen/.test(N) && /JETS downs at least 10 more of 128 bombers from behind than JETS0/.test(N) &&
    /\*\*JETS\*\* \| 2 jets \| `green` \| FLYNET/.test(N) && /\*\*JETSG\*\* \| 2 jets \| `green` \| GPUNET/.test(N) && /\*\*BRAING\*\* \| 3 GPU Brain trainers \| `green` \| GPUNET/.test(N) && /\| 2 jets \| `regular` \| the rule \|/.test(N));
ok("!! the page sets up these fights: a hand trained for this bomber brings the green sight; the jet brings two, and regular is the sight that goes with the rule (2026-12-23: middle for the five pilots not trained to fight, which this round did not fly); the GPU Brain trained to fight has three trainers against such a hand", /const GREEN_HANDS = new Set\(\["flybomber", "mlpbomber", "fly", "mlp"\]\);/.test(page) && /el\("gunners"\)\.value = on \? "green" : simple \? "middle" : BF\.DEFAULT_GUNNERS;/.test(page) && /simple = !on && simpleFlies\(\);/.test(page) &&
    /const TRIM_PILOTS = new Set\(\["dogfight", "gpuDogfight"\]\);/.test(page) && /const simplePilot = \(id\) => !TRIM_PILOTS\.has\(id\), simpleFlies = \(\) => el\("fclass"\)\.value === "trainer" && simplePilot\(el\("pilotF"\)\.value\)/.test(page) &&
    /const CLASS_FIGHTERS = Object\.freeze\(\{ jet: 2, trainer: 3 \}\);/.test(page) && /id === "gpuDogfight" && !GREEN_HANDS\.has\(el\("hand"\)\.value\) \? 2 : CLASS_FIGHTERS\[fc\]/.test(page) && /GREEN_HANDS\.has\(hand\) \? "green" : BF\.DEFAULT_GUNNERS/.test(page) && BF.DEFAULT_GUNNERS === "regular" && /const JET_SECONDS = 300;/.test(page) && /if \(fc === "jet"\) JL\.wrapPage\(arena,/.test(page));
const all = T.ARMS.map((a) => T.flyArm(15, a)), get = (a) => all.find((f) => f.arm === a), ends = (f) => J([f.bomber, f.fighters, f.hits, f.tick]), of = (a) => J([a.crafts[0].status, a.crafts.slice(1).map((c) => c.status), BF.tally(a).hitsOnBomber, a.i]);
const GPU = MF.pilotFor(W32("pilotDogfightMlpWeightsDefault.json")), GPUNET = { module: MG, weights: W32("bomberSeatGunnerMlpWeights.json") };
const jets = (k) => { const b = BF.build(15, k, { fighterClass: "jet", fighters: 2, gunners: "green", network: GPUNET, seconds: 300 }); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); return of(A.runArena(b.arena)); };
const brains = (k) => { const b = BF.build(15, k, { fighters: 3, gunners: "green", network: GPUNET, seconds: 240, pilot: GPU }); b.arena.crafts.slice(1).forEach((c, i) => { c.guide = b.scenario.fighters[i].kind === "beam" ? GB.PLAIN_GUIDE : GB.PAGE_GUIDE; }); KA.wrapTrainers(b.arena); return of(A.runArena(b.arena)); };
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): JETS is the trained gunners round's JET2 and JETS0 the jet round's; JETSG and BRAING are the page's fights built by hand with the GPU Brain's gunners; two jets start mixed as one from behind and one from the beam; jet fights are given 300 s and trainer fights 240; the ends and the rounds fired as written",
    T.KINDS.every((k) => ends(get(`jets-${k}`)) === ends(TG.flyArm(15, `jet2-${k}`)) && ends(get(`jets0-${k}`)) === ends(JF.flyArm(15, `jet2-${k}`)) && ends(get(`jetsg-${k}`)) === jets(k) && ends(get(`braing-${k}`)) === brains(k)) &&
    J(T.armArena(15, "jets-mixed").scenario.fighters.map((q) => q.kind)) === J(["stern", "beam"]) && T.ARMS.every((a) => { const b = T.armArena(15, a), jet = T.ARM_SPECS[a].jets; return b.fighterClass === (jet ? "jet" : "trainer") && b.arena.seconds === (jet ? 300 : 240); }) &&
    J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.fired}:${f.tick}`)) === J("jets-beam:d:aa:60:973:3574 jets-stern:a:ad:57:927:9000 jets-head-on:d:aa:60:154:5670 jets-mixed:d:aa:60:1004:3566 jetsg-beam:d:aa:60:973:3574 jetsg-stern:a:ad:57:930:9000 jetsg-head-on:d:aa:60:154:5670 jetsg-mixed:d:da:60:1004:3566 braing-beam:a:ddd:0:1963:834 braing-stern:d:daa:60:890:709 braing-head-on:d:aaa:60:1915:4651 braing-mixed:d:add:60:1599:688 jets0-beam:d:aa:60:207:3574 jets0-stern:a:dd:35:301:654 jets0-head-on:d:aa:60:2:5670 jets0-mixed:d:da:60:112:3566".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell }
const D0 = { jets: [12, 116, 60, 60], jetsg: [32, 32, 32, 32], braing: [116, 116, 76, 76], jets0: [22, 106, 110, 84] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20, fighters: ["airborne", "destroyed"], hits: 0, fired: 100 + i, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (...a) => T.reading(W(...a)), Y = ["THE TRAINED GUNNERS SUIT THE JETS", "THE GPU BRAIN'S GUNNERS SUIT ITS TRAINERS", "THE GPU BRAIN'S GUNNERS SUIT THE JETS", "FROM BEHIND THE JETS WIN MORE AGAINST THEM", "THE PAGE'S JETS STAY FAIR"];
const Ry = R(), Rn = R({ jets: [11, 117, 60, 60], jetsg: [32, 32, 32, 31], braing: [116, 116, 76, 77], jets0: [11, 108, 110, 84] });
ok("the readings: 12 down and 12 surviving at the edges, 128 and 384 down in all and 10 more from behind name all five; one short of each says what fails, 127 and 385 are not fair, and 9 more is not shown",
    J(rr(Ry)) === J(Y) && Ry.total.braing.down === 384 && Ry.total.jetsg.down === 128 && Ry.per["jets-beam"].medianS === 93.5 && Ry.per["jets-beam"].medianFired === 163.5 && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rn)) === J(["NOT SHOWN (beam: 11 down; stern: 11 survive)", "NOT SHOWN (385 down in all)", "NOT SHOWN (127 down in all)", "NOT SHOWN (108 -> 117)", "NOT SHOWN (beam: 11 down)"]), J([Ry, Rn].map(rr)));
const Rm = R({}, { "jets-stern": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves JETS 11 survivors there", Rm.r1 === "NOT SHOWN (stern: 11 survive)" && Rm.total.jets.down === 248 && Rm.total.jets.rammed === 1);
const fell = (a) => rr(R({}, { [a]: { fell: 8 } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rv = T.reading(W().slice(0, -1));
ok("a fallen arm VOIDs what reads it: JETS 1 and 4, BRAING 2, JETSG 3, JETS0 4 and 5; seven fallen VOID nothing; a missing fight VOIDs everything", J(["jets-beam", "braing-mixed", "jetsg-stern", "jets0-beam"].map(fell)) === J(["14", "2", "3", "45"]) && R({}, { "jets-beam": { fell: 7 } }).unflyable.length === 0 && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberTrainedConfirm.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
