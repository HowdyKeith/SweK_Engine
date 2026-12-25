// WebGLEngine/tools/ship/bomberJetHeadonGuns-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberJetHeadonGuns.mjs (docs/BOMBER-JET-HEADON-GUNS.md). Run: node tools/ship/bomberJetHeadonGuns-selfcheck.mjs (~11 s in four threads; seed 15 only, no seed of the round).
// The engine option it flies is held on its own: `full` in physics/mechanics/flightGuns-selfcheck.mjs, `fullLead` in physics/mechanics/gunSeats-selfcheck.mjs.
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   Z1 BOTH left at 450 m                              -> 2 red (the arms row, seed 15)
//   Z2 REACH with the fix too                          -> 2 red (the arms row, seed 15)
//   Z3 the lead never asked for                        -> 1 red (seed 15)
//   Z4 the reach never passed                          -> 1 red (seed 15)
//   Z5 the green numbers in every setup                -> 1 red (seed 15)
//   Z6 the network never handed to the fight           -> 1 red (seed 15)
//   Z7 BRAIN3FIX flown by the fruit fly                -> 1 red (seed 15)
//   Z8 the GPU Brain's beam starters on the trim       -> 1 red (seed 15)
//   Z9 the trainers not kept apart                     -> 1 red (seed 15)
//   Z10 the jets not wrapped                           -> 1 red (seed 15)
//   Z11 reading 1 with 6 jets for REACH                -> 1 red (the readings)
//   Z12 reading 1 with 39 for BOTH                     -> 1 red (the readings)
//   Z13 reading 1 counting jets lost in collisions     -> 1 red (the readings)
//   Z14 reading 2 one way only                         -> 1 red (the readings)
//   Z15 reading 3 with 11 fewer                        -> 1 red (the readings)
//   Z16 reading 5 on a tie                             -> 1 red (the readings)
//   Z17 reading 6 not asking for the gain              -> 1 red (the readings)
//   Z18 reading 7 on the fruit fly alone               -> 1 red (the readings)
//   Z19 fair with 11 each way                          -> 3 red (the arms row, the readings, the rammed row)
//   Z20 reading 5 not voided by the page's fallen arm  -> 1 red (the fallen row)
//   Z21 rammed bombers counted as survivors            -> 1 red (the rammed row)
//   Z22 the refusal to fly twice commented out         -> 1 red (the refusal row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberJetHeadonGuns.mjs";
import * as TC from "./bomberTrainedConfirm.mjs";
import * as GB from "./bomberGpuBeam.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
const FLY = PF.pilotFor(W32("pilotDogfightWeightsDefault.json")), GPU = MF.pilotFor(W32("pilotDogfightMlpWeightsDefault.json")), FLYNET = { module: SG, weights: W32("bomberSeatGunnerWeights.json") };
const GREEN = { delay: 0.6, sigma: 0.06, observe: { window: 0.5, sigmaRange: 0.02 } }, REGULAR = { delay: 0.4, sigma: 0.03, observe: { window: 0.6, sigmaRange: 0.01 } };
const ends = (f) => J([f.bomber, f.fighters, f.hits, f.fired, f.tick]), of = (a) => { const t = BF.tally(a); return J([a.crafts[0].status, a.crafts.slice(1).map((c) => c.status), t.hitsOnBomber, t.bomber.seatRounds, a.i]); };
// the fights built by hand, not through the tool, the sights' numbers written out
const jets = (k, gunners, network) => { const b = BF.build(15, k, { fighterClass: "jet", fighters: 2, gunners, network, seconds: 300 }); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); return of(A.runArena(b.arena)); };
const trainers = (k, pilot) => { const b = BF.build(15, k, { fighters: 3, gunners: { ...GREEN, fullLead: true }, network: FLYNET, seconds: 240, pilot }); b.arena.crafts.slice(1).forEach((c, i) => { c.guide = pilot === GPU && b.scenario.fighters[i].kind === "beam" ? GB.PLAIN_GUIDE : GB.PAGE_GUIDE; }); KA.wrapTrainers(b.arena); return of(A.runArena(b.arena)); };
const HAND = { page: (k) => ends(TC.flyArm(15, `jets-${k}`)), rule: (k) => ends(TC.flyArm(15, `jets0-${k}`)), fix: (k) => jets(k, { ...GREEN, fullLead: true }, FLYNET), reach: (k) => jets(k, { ...GREEN, maxRange: 900 }, FLYNET), both: (k) => jets(k, { ...GREEN, fullLead: true, maxRange: 900 }, FLYNET),
    ruleboth: (k) => jets(k, { ...REGULAR, fullLead: true, maxRange: 900 }, null), fly3fix: (k) => trainers(k, FLY), brain3fix: (k) => trainers(k, GPU) };
// every fight is its own, so four threads share them; each thread is held until its results are in, then ended
const JOBS = T.ARMS.flatMap((a) => [["fly", a], ["hand", a]]), THREADS = 4, FLYJOB = { fly: (a) => T.flyArm(15, a), hand: (a) => HAND[T.ARM_SPECS[a].setup](T.ARM_SPECS[a].kind) };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => ((i >> 1) % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const flat = (s) => s.replace(/\s+/g, " "), page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), N = flat(fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-JET-HEADON-GUNS.md"), "utf8"));
ok("!! seeds 10601-10728, above every earlier bomber round's; the eight setups x four starts, as registered; jets 300 s and trainers 240, reach 450 or 900 m; the shares are the seeds, each once; unflyable from 8 fallen, 12 each way and 128 to 384 in all",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 10601 + i)) && Math.max(...TC.SEEDS) < T.SEEDS[0] && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.ARMS.length === 32 && T.ARMS.every((a) => `${T.ARM_SPECS[a].setup}-${T.ARM_SPECS[a].kind}` === a) && T.JET_SECONDS === 300 && T.TRAINER_SECONDS === 240 && T.NEAR === 450 && T.FAR === 900 &&
    J(Object.entries(T.SETUPS).map(([k, s]) => [k, s.by, s.fighters, s.gunners, s.hand, s.fixed, s.reach].join(" "))) === J(["page jet 2 green flynet false 450", "fix jet 2 green flynet true 450", "reach jet 2 green flynet false 900", "both jet 2 green flynet true 900", "rule jet 2 regular rule false 450", "ruleboth jet 2 regular rule true 900", "fly3fix fly 3 green flynet true 450", "brain3fix gpu 3 green flynet true 450"]) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.UNFLYABLE_AT === 8 && T.LEAST === 12 && J(T.TOTAL) === J([128, 384]) && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-jet-headon-guns.json");
ok("the registration says the same", /Fresh seeds 10601-10728 \(128\)/.test(N) && /at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down/.test(N) && /REACH shoots down at most 5 of 256 jets and BOTH at least 40/.test(N) && /FIX downs within 8 of 128 bombers of PAGE/.test(N) && /BOTH loses at least 12 fewer of 128 bombers than PAGE/.test(N) &&
    /BOTH's bombers down are closer to 256 of 512 than PAGE's/.test(N) && /RULEBOTH is fair and, head-on, loses at least 12 fewer of 128 bombers than RULE/.test(N) && /\*\*BOTH\*\* \| 2 jets \| `green`, FLYNET \| FIXED \| 900 m/.test(N) && /\*\*BRAIN3FIX\*\* \| 3 GPU Brain trainers \| `green`, FLYNET \| FIXED \| 450 m/.test(N));
ok("!! the page flies PAGE, FLY3 and BRAIN3 but for the lead: it opens with FLYNET, brings the green sight, two jets and three trainers with it, jets 300 s on wrapPage", /const OPEN_HAND = "flybomber";/.test(page) && /const GREEN_HANDS = new Set\(\["flybomber", "mlpbomber", "fly", "mlp"\]\);/.test(page) && /const CLASS_FIGHTERS = Object\.freeze\(\{ jet: 2, trainer: 3 \}\);/.test(page) &&
    /id === "gpuDogfight" && !GREEN_HANDS\.has\(el\("hand"\)\.value\) \? 2 : CLASS_FIGHTERS\[fc\]/.test(page) && /const JET_SECONDS = 300;/.test(page) && /if \(fc === "jet"\) JL\.wrapPage\(arena,/.test(page));
const all = T.ARMS.map((a) => got("fly", a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): PAGE and RULE are the confirmation round's jets, flown with no word of the lead, so the option off is the engine as it was; the others are the page's fights built by hand, the sights' numbers written out; two jets start mixed as one from behind and one from the beam; the ends, the hits landed and the rounds fired as written",
    T.ARMS.every((a) => ends(got("fly", a)) === got("hand", a)) && J(T.armArena(15, "both-mixed").scenario.fighters.map((q) => q.kind)) === J(["stern", "beam"]) && T.ARMS.every((a) => { const b = T.armArena(15, a), jet = T.ARM_SPECS[a].by === "jet"; return b.fighterClass === (jet ? "jet" : "trainer") && b.arena.seconds === (jet ? 300 : 240); }) &&
    J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`)) === J("page-beam:d:aa:60:19:973:3574 page-stern:a:ad:57:26:927:9000 page-head-on:d:aa:60:0:154:5670 page-mixed:d:aa:60:14:1004:3566 fix-beam:d:aa:60:19:976:3574 fix-stern:a:ad:57:28:1211:9000 fix-head-on:d:aa:60:4:929:5670 fix-mixed:d:aa:60:14:1008:3566 reach-beam:a:dd:28:40:2687:3642 reach-stern:a:ad:57:38:1896:9000 reach-head-on:d:aa:60:0:365:5670 reach-mixed:d:aa:60:19:3064:3566 both-beam:a:dd:28:40:2719:3642 both-stern:a:dd:57:40:1992:5182 both-head-on:a:da:55:36:1657:9000 both-mixed:d:aa:60:19:3095:3566 rule-beam:d:aa:60:22:207:3574 rule-stern:a:dd:35:40:301:654 rule-head-on:d:aa:60:0:2:5670 rule-mixed:d:da:60:22:112:3566 ruleboth-beam:d:da:60:32:314:3574 ruleboth-stern:a:dd:35:40:368:654 ruleboth-head-on:a:da:54:29:233:9000 ruleboth-mixed:d:da:60:23:170:3566 fly3fix-beam:a:ddd:17:60:2269:986 fly3fix-stern:a:ddd:0:60:2104:1305 fly3fix-head-on:a:ddd:11:60:2671:3605 fly3fix-mixed:a:ddd:0:60:2149:872 brain3fix-beam:a:ddd:0:60:2025:856 brain3fix-stern:d:aaa:60:17:963:709 brain3fix-head-on:d:aaa:60:30:1921:4651 brain3fix-mixed:d:add:60:46:1601:688".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell, shot } (shot: fights in which one fighter is shot down)
const D0 = { page: [36, 92, 108, 96], fix: [36, 92, 100, 96], reach: [36, 92, 108, 96], both: [12, 88, 96, 84], rule: [40, 100, 108, 88], ruleboth: [36, 116, 96, 80], fly3fix: [32, 32, 32, 32], brain3fix: [96, 96, 96, 96] }, X0 = { "reach-head-on": { shot: 5 }, "both-head-on": { shot: 40 } };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0, shot = 0 } = { ...X0[arm], ...x[arm] };
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20, fighters: [i < shot ? "destroyed" : "airborne", "collided"], hits: 0, landed: 2, fired: 100 + i, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5, r.r6, r.r7], R = (...a) => T.reading(W(...a)), Y = ["THE CALCULATION IS WHAT SILENCES THE GUNS", "FIXING IT ALONE CHANGES LITTLE", "HEAD-ON OPENS UP FOR THE BOMBER", "THE JET FIGHT STAYS FAIR", "THE JET FIGHT IS MORE EVEN", "THE RULE'S GUNNERS GAIN TOO", "THE FIX LEAVES THE TRAINERS' FIGHTS FAIR"];
const Ry = R(), Rn = R({ fix: [36, 92, 99, 96], both: [11, 36, 97, 36], ruleboth: [36, 117, 97, 80], fly3fix: [32, 32, 32, 31], brain3fix: [96, 96, 96, 97] }, { "reach-head-on": { shot: 6 } });
const Rs = R({ fix: [36, 92, 117, 96], brain3fix: [11, 96, 96, 96] }, { "both-head-on": { shot: 39 } }), Rf = R({ fix: [36, 92, 116, 96], ruleboth: [36, 116, 97, 80] });
ok("the readings: 5 and 40 jets, 8 bombers either way, 12 fewer, 12 down and 12 surviving, 128 and 384 in all and a total nearer 256 name all seven; one short of each says what fails and by how much; equally far from even is not more even; fair without the gain is not the gain; one trainers' fight failing is named alone",
    J(rr(Ry)) === J(Y) && Ry.total.both.down === 280 && Ry.per["both-head-on"].shot === 40 && Ry.per["both-head-on"].landed === 256 && Ry.per["page-beam"].medianS === 93.5 && Ry.per["page-beam"].medianFired === 163.5 && J(T.report(W())) === J(Ry.per) && Rf.r2 === Y[1] && Rf.r6 === "NOT SHOWN (head-on: 108 -> 97)" &&
    J(rr(Rn)) === J(["NOT SHOWN (jets shot down head-on: reach 6, both 40 of 256)", "NOT SHOWN (head-on: 108 -> 99)", "NOT SHOWN (108 -> 97)", "NOT SHOWN (beam: 11 down)", "NOT SHOWN (332 -> 180 of 512)", "NOT SHOWN (stern: 11 survive; head-on: 108 -> 97)", "NOT SHOWN (fly3fix: 127 down in all | brain3fix: 385 down in all)"]) &&
    Rs.r1 === "NOT SHOWN (jets shot down head-on: reach 5, both 39 of 256)" && Rs.r2 === "NOT SHOWN (head-on: 108 -> 117)" && Rs.r7 === "NOT SHOWN (brain3fix: beam: 11 down)", J([Ry, Rn, Rs].map(rr)));
const Rm = R({}, { "ruleboth-stern": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves RULEBOTH 11 survivors there", Rm.r6 === "NOT SHOWN (stern: 11 survive)" && Rm.total.ruleboth.down === 328 && Rm.total.ruleboth.rammed === 1);
const fell = (a) => rr(R({}, { [a]: { fell: 8 } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rv = T.reading(W().slice(0, -1));
ok("a fallen arm VOIDs what reads it: PAGE 2, 3 and 5, FIX 2, REACH 1, BOTH 1, 3, 4 and 5, RULE and RULEBOTH 6, the trainers' 7; seven fallen VOID nothing; a missing fight VOIDs everything", J(["page-beam", "fix-mixed", "reach-stern", "both-beam", "rule-beam", "ruleboth-mixed", "fly3fix-beam", "brain3fix-beam"].map(fell)) === J(["235", "2", "1", "1345", "6", "6", "7", "7"]) &&
    R({}, { "page-beam": { fell: 7 } }).unflyable.length === 0 && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberJetHeadonGuns.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
