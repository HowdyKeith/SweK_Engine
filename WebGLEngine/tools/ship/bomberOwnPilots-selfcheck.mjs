// WebGLEngine/tools/ship/bomberOwnPilots-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberOwnPilots.mjs (docs/BOMBER-OWN-PILOTS.md). Run: node tools/ship/bomberOwnPilots-selfcheck.mjs (~7 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   V1 the two pilots on hand weights the wrong networks -> 1 red (seed 15)
//   V2 the bomber's pilot never passed                 -> 2 red (seed 15, the drop row)
//   V3 the bomber's pilot given to the trainers too    -> 1 red (seed 15)
//   V4 the fruit fly trained to fight on the flyer's file -> 2 red (seed 15, the drop row)
//   V5 the GPU Brain trained to fight on the flyer's file -> 1 red (seed 15)
//   V6 the network never passed                        -> 2 red (seed 15, the drop row)
//   V7 the regular sight                               -> 2 red (seed 15, the drop row)
//   V8 the gunners' lead as it was                     -> 1 red (seed 15)
//   V9 no trim                                         -> 1 red (seed 15)
//   V10 the trainers not kept apart                    -> 1 red (seed 15)
//   V11 the jets' aim as the engine has it             -> 1 red (seed 15)
//   V12 the jets' line-up left out                     -> 1 red (seed 15)
//   V13 jets met from 450 m                            -> 2 red (seed 15, the drop row)
//   V14 three jets                                     -> 1 red (seed 15)
//   V15 90 s for trainers                              -> 2 red (the arms row, seed 15)
//   V16 how far it strayed read after it fell too      -> 2 red (seed 15, the drop row)
//   V17 only climbing counted as straying              -> 2 red (seed 15, the drop row)
//   V18 reading 1 at 511                               -> 2 red (the arms row, the readings)
//   V19 reading 1 on the GPU Brain                     -> 1 red (the readings)
//   V20 reading 2 with 3 fallen                        -> 2 red (the arms row, the readings)
//   V21 reading 2 with the fruit fly's own in it       -> 2 red (the readings, the rammed row)
//   V22 reading 2 not on the GPU Brain trained to fight -> 1 red (the readings)
//   V23 reading 3 on the opening fight only            -> 1 red (the readings)
//   V24 reading 3 without the fruit fly trained to fly -> 2 red (the readings, the rammed row)
//   V25 reading 4 shown whatever it does               -> 1 red (the readings)
//   V26 reading 5 with 49                              -> 2 red (the arms row, the readings)
//   V27 reading 5 with more only                       -> 1 red (the readings)
//   V28 a touchdown not counted as fallen              -> 1 red (the readings)
//   V29 a fallen bomber counted as a survivor          -> 1 red (the rammed row)
//   V30 a rammed bomber counted as fallen              -> 1 red (the rammed row)
//   V31 fair with 11 each way                          -> 3 red (the arms row, the readings, the rammed row)
//   V32 fair from 127 in all                           -> 2 red (the arms row, the readings)
//   V33 a missing fight not noticed                    -> 1 red (the missing row)
//   V34 a used seed                                    -> 1 red (the arms row)
//   V35 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   V36 the page's bomber always on the autopilot      -> 1 red (the page row)
//   V37 the page's trainers' pilot given to the bomber -> 1 red (the page row)
//   V38 the page's fruit fly trained to fight on another file -> 1 red (the page row)
//   V39 the page opening on another hand               -> 1 red (the page row)
//   A control copy with nothing broken stayed green. None went 0 red.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberOwnPilots.mjs";
import * as FT from "./bomberFiveTrainers.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import { GUIDE } from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["beam", "stern", "head-on", "mixed"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the fights built by hand, not through the tool: the pilots and the gunners' network from their files, the sight's numbers and the jets' written out
const FLY = PF.pilotFor(W32("pilotDogfightWeightsDefault.json")), OWN = { pd: undefined, hand: PF.pilotFor(PF.handWeights()), gpuhand: MF.pilotFor(MF.handWeights()), flyer: PF.pilotFor(W32("pilotFlightWeightsDefault.json")), gflyer: MF.pilotFor(W32("pilotFlightMlpWeightsDefault.json")), fighter: FLY, gfighter: MF.pilotFor(W32("pilotDogfightMlpWeightsDefault.json")) };
const network = { module: SG, weights: W32("bomberSeatGunnerWeights.json") }, GREEN = { delay: 0.6, sigma: 0.06, observe: { window: 0.5, sigmaRange: 0.02 }, fullLead: true }, FAR = { ...GREEN, observe: { window: 1.5, sigmaRange: 0.02 }, maxRange: 900 };
const of = (a) => { const c = a.crafts[0], z = c.state.pos[2]; let far = 0; while (!a.done) { A.stepArena(a); if (c.status === "airborne") far = Math.max(far, Math.abs(c.state.pos[2] - z)); } const t = BF.tally(a); return J([c.status, Math.round(far), a.crafts.slice(1).map((q) => q.status), t.hitsOnBomber, t.bomber.hitsDealt, t.bomber.seatRounds, a.i]); }, ends = (f) => J([f.bomber, f.stray, f.fighters, f.hits, f.landed, f.fired, f.tick]);
const open = (k, bomberPilot) => { const b = BF.build(15, k, { fighters: 3, gunners: GREEN, network, seconds: 240, pilot: FLY, bomberPilot }); b.arena.crafts.slice(1).forEach((c) => { c.guide = { ...GUIDE, alphaTrim: true }; }); KA.wrapTrainers(b.arena); return of(b.arena); };
const jets = (k, bomberPilot) => { const b = BF.build(15, k, { fighterClass: "jet", fighters: 2, gunners: FAR, network, seconds: 300, bomberPilot }); b.arena.crafts.slice(1).forEach((c) => { c.guide = { ...c.guide, leadTime: 2, alphaTrimBank: true }; }); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); return of(b.arena); };
// every setup is flown from two of its four starts, in turn, by the tool and by hand; every fight is its own, so four threads share them, dealt a step on in every four so that no thread has every head-on fight
const BUILT = T.ARMS.filter((a) => { const S = T.ARM_SPECS[a]; return (Object.keys(T.SETUPS).indexOf(S.setup) + KINDS.indexOf(S.kind)) % 2 === 0; });
const JOBS = BUILT.flatMap((a) => [["fly", a], ["hand", a]]), THREADS = 4, FLYJOB = { fly: (a) => T.flyArm(15, a), hand: (a) => { const S = T.ARM_SPECS[a]; return (S.fight === "open" ? open : jets)(S.kind, OWN[S.pilot]); } };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => ((i + Math.floor(i / THREADS)) % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-OWN-PILOTS.md"), "utf8").replace(/\s+/g, " "), PS = ["pd", "hand", "gpuhand", "flyer", "gflyer", "fighter", "gfighter"];
ok("!! seeds 12701-12828, above every earlier bomber round's; seven pilots x two fights x four starts, as registered; trainers 240 s; the shares are the seeds, each once; 12 each way and 128 to 384 in all, 512 dropped, 2 spared, 48 near enough",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 12701 + i)) && Math.max(...FT.SEEDS) < T.SEEDS[0] && T.ARMS.length === 56 && J(T.ARMS) === J(PS.flatMap((p) => ["open", "jets"].flatMap((f) => KINDS.map((k) => `${p}-${f}-${k}`)))) && Object.entries(T.SETUPS).every(([k, s]) => k === `${s.pilot}-${s.fight}`) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.TRAINER_SECONDS === 240 && T.LEAST === 12 && J(T.TOTAL) === J([128, 384]) && T.DROPS === 512 && T.SPARED === 2 && T.NEAR === 48 && path.basename(T.OUT) === "bomber-own-pilots.json");
ok("the registration says the same", /Fresh seeds 12701-12828 \(128\)\. 56 arms, 7168 fights/.test(N) && /at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all/.test(N) && /against FLYNET behind the `green` sight\. Two fights/.test(N) && /at least 512 of FIGHTER's 1024 bombers fall/.test(N) && /drops at most 2 of its 1024/.test(N) && /if PD, HAND, GPUHAND, FLYER and GFLYER are each fair in OPEN and in JETS/.test(N) && /if GFIGHTER is not fair in OPEN or not in JETS/.test(N) && /within 48 of 512 of PD's/.test(N) && /here falling is what is read, and voids nothing/.test(N) &&
    /\*\*PD\*\* \(the page's own\), \*\*HAND\*\* and \*\*GPUHAND\*\* \(hand weights\), \*\*FLYER\*\* and \*\*GFLYER\*\* \(trained to fly\), \*\*FIGHTER\*\* and \*\*GFIGHTER\*\* \(trained to fight\)/.test(N));
ok("!! the page hands its bomber's pilot to the fight as these are, from these files, opens on this trainers' fight with this network behind the green sight, and sets its jets so", /bomberPilot: pilots\.b\.fn, holdFire: hold/.test(page) && /b: resolvePilot\(b, true\) \};/.test(page) && [["flight", "PF", "pilotFlightWeightsDefault"], ["dogfight", "PF", "pilotDogfightWeightsDefault"], ["gpuFlight", "MF", "pilotFlightMlpWeightsDefault"], ["gpuDogfight", "MF", "pilotDogfightMlpWeightsDefault"]].every(([id, mod, f]) => new RegExp(`\\{ id: "${id}",[^}]*policy: ${mod},[^}]*file: "/brain/${f}\\.json"`).test(page)) &&
    /const OPEN_HAND = "flybomber";/.test(page) && /const TRAINER_GUIDE = Object\.freeze\(\{ \.\.\.GUIDE, alphaTrim: true \}\);/.test(page) && /KA\.wrapTrainers\(arena\);/.test(page) && /const TRAINER_SECONDS = 240;/.test(page) && /const JET_SECONDS = 300;/.test(page) && /const JET_AIM = Object\.freeze\(\{ leadTime: 2, alphaTrimBank: true \}\);/.test(page) && /const JET_REACH = 900;/.test(page) && /const JET_WATCH = 1\.5;/.test(page) && /const CLASS_FIGHTERS = Object\.freeze\(\{ jet: 2, trainer: 3 \}\);/.test(page));
const all = BUILT.map((a) => got("fly", a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup is the page's fight built by hand, from two starts each, the pilots and the gunners' network from their files; the ends, how far the bomber strayed, the hits, the hits landed and the rounds fired as written",
    BUILT.length === 28 && KINDS.every((k) => BUILT.some((a) => a.endsWith(k))) && Object.keys(T.SETUPS).every((q) => BUILT.filter((a) => T.ARM_SPECS[a].setup === q).length === 2) && BUILT.every((a) => ends(got("fly", a)) === got("hand", a)) && J(all.map((f) => `${f.arm}:${f.bomber}:${f.fighters.map((s) => s[0]).join("")}:${f.stray}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`)) === J("pd-open-beam:airborne:ddd:1:17:60:2269:986 pd-open-head-on:airborne:ddd:1:11:60:2671:3605 pd-jets-stern:airborne:dd:1:41:41:947:576 pd-jets-mixed:airborne:dd:1:42:41:2431:3260 hand-open-beam:airborne:ddd:1:17:60:2269:986 hand-open-head-on:airborne:ddd:1:11:60:2671:3605 hand-jets-stern:airborne:dd:1:41:41:947:576 hand-jets-mixed:airborne:dd:1:42:41:2431:3260 gpuhand-open-beam:airborne:ddd:1:17:60:2269:986 gpuhand-open-head-on:airborne:ddd:1:11:60:2671:3605 gpuhand-jets-stern:airborne:dd:1:41:41:947:576 gpuhand-jets-mixed:airborne:dd:1:42:41:2431:3260 flyer-open-beam:airborne:ddd:0:9:60:2253:992 flyer-open-head-on:destroyed:dad:0:60:58:2970:3703 flyer-jets-stern:airborne:dd:0:41:40:943:575 flyer-jets-mixed:airborne:dd:0:41:40:1154:706 gflyer-open-beam:airborne:ddd:5:24:60:1737:783 gflyer-open-head-on:airborne:ddd:5:1:61:2853:2628 gflyer-jets-stern:airborne:dd:5:44:40:947:576 gflyer-jets-mixed:airborne:dd:5:44:40:2476:3265 fighter-open-beam:airborne:ddd:90:6:60:1528:718 fighter-open-head-on:crashed:daa:493:2:45:2597:1243 fighter-jets-stern:airborne:dd:61:42:41:790:521 fighter-jets-mixed:crashed:da:493:33:22:1339:1243 gfighter-open-beam:airborne:ddd:28:7:60:2206:1840 gfighter-open-head-on:airborne:dad:28:0:40:1836:7200 gfighter-jets-stern:destroyed:da:28:60:20:616:466 gfighter-jets-mixed:destroyed:ad:28:60:39:1976:5272".split(" ")), J(all.map((f) => f.tick)));
const down = all.filter((f) => f.bomber === "crashed");
ok("!! the fruit fly trained to fight drops the bomber from 500 m on it, at 41.4 s, in both of its fights that last that long, and nobody else does", down.length === 2 && down.every((f) => f.arm.startsWith("fighter-") && f.stray === 493 && f.endAt.toFixed(1) === "41.4"), J(down.map((f) => [f.arm, f.stray, f.endAt])));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell, unhit (of the fallen) }
const D0 = Object.fromEntries(PS.flatMap((p) => [[`${p}-open`, [44, 44, 44, 44]], [`${p}-jets`, [60, 60, 60, 60]]]));
Object.assign(D0, { "hand-open": [56, 56, 56, 56], "gpuhand-open": [32, 32, 32, 32], "flyer-open": [12, 116, 24, 24], "gflyer-jets": [72, 72, 72, 72], "fighter-open": [1, 1, 1, 1], "fighter-jets": [2, 2, 2, 2], "gfighter-open": [11, 60, 60, 60] });
const X0 = Object.fromEntries([...KINDS.flatMap((k) => ["open", "jets"].map((f) => [`fighter-${f}-${k}`, { fell: 64, unhit: 10 }])), ["hand-open-beam", { fell: 1 }], ["hand-jets-mixed", { fell: 1 }]]);
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[KINDS.indexOf(S.kind)], { rammed = 0, fell = 0, unhit = 0 } = x[arm] ?? X0[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const j = i - d - rammed, bomber = i < d ? "destroyed" : j < 0 ? "collided" : j < fell ? (j % 2 ? "touchdown" : "crashed") : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20 + i, stray: i, fighters: [i < 7 ? "destroyed" : "airborne", "collided"], hits: j >= 0 && j < unhit ? 0 : 3, landed: 2, fired: 9, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (...a) => T.reading(W(...a)), Y = ["THE FRUIT FLY TRAINED TO FIGHT CANNOT FLY THE BOMBER", "NOBODY ELSE DROPS IT", "FIVE PILOTS KEEP THE FIGHT FAIR", "THE GPU BRAIN TRAINED TO FIGHT MAKES IT UNEVEN (gfighter open beam: 11 down)", "FOUR FLY THE AUTOPILOT'S FIGHT, NEAR ENOUGH"];
const Ry = R(), Rn = R({ "hand-open": [57, 56, 56, 56], "flyer-open": [12, 117, 24, 24], "gfighter-open": [60, 60, 60, 60] }, { "fighter-open-beam": { fell: 63 }, "hand-open-beam": { fell: 2 } }), Rp = R({ "gpuhand-open": [32, 32, 32, 31], "gflyer-jets": [73, 72, 72, 72], "gfighter-open": [60, 60, 60, 60], "gfighter-jets": [0, 60, 60, 60], "pd-jets": [97, 60, 60, 23] }, { "gfighter-jets-stern": { fell: 3 } });
ok("the readings: 512 fallen, 2 fallen, 12 down and 12 surviving, 128 to 384 in all and 48 either way name all five; one past each says which pilot fails, in which fight and by how much; either of the GPU Brain's two fights can be the uneven one",
    J(rr(Ry)) === J(Y) && Ry.fell.fighter === 512 && Ry.fell.hand === 2 && Ry.total["pd-open"].down === 176 && Ry.total["hand-open"].down === 224 && Ry.total["gpuhand-open"].down === 128 && J(Ry.per["fighter-open-beam"].fellAt) === J([21, 84]) && Ry.per["fighter-open-beam"].unhit === 10 && Ry.total["fighter-open"].unhit === 40 && Ry.per["pd-open-beam"].fellAt === null && Ry.per["pd-open-beam"].medianStray === 63.5 && Ry.per["pd-open-beam"].mostStray === 127 && Ry.per["pd-open-beam"].medianS === 93.5 && Ry.per["pd-open-beam"].landed === 256 && Ry.per["pd-open-beam"].shot === 7 && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rn)) === J(["NOT SHOWN (511 of 1024 fall)", "NOT SHOWN (hand: 3 of 1024 fall)", "NOT SHOWN (flyer open stern: 11 survive)", "NOT SHOWN", "NOT SHOWN (hand open: 225 down, 176 with the autopilot, of 512)"]) &&
    J(rr(Rp)) === J([Y[0], "NOT SHOWN (gfighter: 3 of 1024 fall)", "NOT SHOWN (gpuhand open 127 down in all)", "THE GPU BRAIN TRAINED TO FIGHT MAKES IT UNEVEN (gfighter jets beam: 0 down)", "NOT SHOWN (gpuhand open: 127 down, 176 with the autopilot, of 512; gflyer jets: 289 down, 240 with the autopilot, of 512)"]), J([Ry, Rn, Rp].map(rr)));
const Rm = R({}, { "flyer-open-stern": { rammed: 1 } }), Rf = R({}, { "flyer-open-stern": { fell: 1 } });
ok("!! a rammed bomber and a fallen one are neither down nor survivors: one of either from behind leaves the fruit fly trained to fly 11 survivors there, and a rammed one has not fallen", [Rm, Rf].every((r) => r.r3 === "NOT SHOWN (flyer open stern: 11 survive)" && r.total["flyer-open"].down === 176) && Rm.fell.flyer === 0 && Rm.total["flyer-open"].rammed === 1 && Rf.fell.flyer === 1 && Rf.r2 === Y[1]);
const Rv = T.reading(W().slice(0, -1));
ok("a missing fight VOIDs everything, and falling voids nothing", !Rv.valid && rr(Rv).every((x) => x === "VOID") && rr(R({}, { "pd-open-beam": { fell: 40 } })).every((x) => !x.startsWith("VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberOwnPilots.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
