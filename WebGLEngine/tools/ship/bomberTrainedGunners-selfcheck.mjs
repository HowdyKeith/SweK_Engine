// WebGLEngine/tools/ship/bomberTrainedGunners-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberTrainedGunners.mjs (docs/BOMBER-TRAINED-GUNNERS.md). Run: node tools/ship/bomberTrainedGunners-selfcheck.mjs (~10 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   H1 the green sight left at regular in FLY3         -> 2 red (the arms row, seed 15)
//   H2 FLY4 flown with three trainers                  -> 2 red (the arms row, seed 15)
//   H3 FLYNET read from the battleship's file          -> 2 red (the hands row, seed 15)
//   H4 the network never handed to the fight           -> 1 red (seed 15)
//   H5 BRAIN3 flown by the fruit fly                   -> 2 red (the arms row, seed 15)
//   H6 the GPU Brain's beam starters on the trim       -> 1 red (seed 15)
//   H7 the trainers not kept apart                     -> 1 red (seed 15)
//   H8 the jets not wrapped                            -> 1 red (seed 15)
//   H9 the jets flown 240 s                            -> 1 red (seed 15)
//   H10 the rounds fired read off one fighter          -> 1 red (seed 15)
//   H11 fair with 5 down                               -> 2 red (the readings, the rammed row)
//   H12 fair with 5 surviving                          -> 2 red (the readings, the rammed row)
//   H13 fair with 193 down in all                      -> 1 red (the readings)
//   H14 fair with 63 down in all                       -> 1 red (the readings)
//   H15 head-on opening with 5 more                    -> 1 red (the readings)
//   H16 the evenest among those not fair too           -> 1 red (the readings)
//   H17 a tie going to the last listed                 -> 1 red (the readings)
//   H18 hopeless with 13 down                          -> 1 red (the readings)
//   H19 reading 2 not voided by the page's fallen arm  -> 1 red (the fallen row)
//   H20 rammed bombers counted as survivors            -> 1 red (the rammed row)
//   H21 the refusal to fly twice commented out         -> 1 red (the refusal row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberTrainedGunners.mjs";
import * as GB from "./bomberGpuBeam.mjs";
import * as GF from "./bomberGpuFair.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as PB from "../../brain/peerBrain.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", "..");
const blob = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), W32 = (f) => Float32Array.from(blob(f).weights);
const FLY = PF.pilotFor(W32("pilotDogfightWeightsDefault.json")), GPU = MF.pilotFor(W32("pilotDogfightMlpWeightsDefault.json")), FLYNET = { module: SG, weights: W32("bomberSeatGunnerWeights.json") }, GPUNET = { module: MG, weights: W32("bomberSeatGunnerMlpWeights.json") };
const ends = (f) => J([f.bomber, f.fighters ?? f.trainers, f.hits, f.tick]), of = (a) => J([a.crafts[0].status, a.crafts.slice(1).map((c) => c.status), BF.tally(a).hitsOnBomber, a.i]);
// the page's fights built by hand, not through the tool: trainers (pilot, how many, the sight, the hand) and jets
const trainers = (k, pilot, fighters, gunners, network) => { const b = BF.build(15, k, { fighters, gunners, network, seconds: 240, pilot }); b.arena.crafts.slice(1).forEach((c, i) => { c.guide = pilot === GPU && b.scenario.fighters[i].kind === "beam" ? GB.PLAIN_GUIDE : GB.PAGE_GUIDE; }); KA.wrapTrainers(b.arena); return of(A.runArena(b.arena)); };
const jets = (k, fighters, gunners, network) => { const b = BF.build(15, k, { fighterClass: "jet", fighters, gunners, network, seconds: 300 }); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); return of(A.runArena(b.arena)); };
const HAND = { page: (k) => ends(GB.flyArm(15, `fly-page-${k}`)), fly3: (k) => trainers(k, FLY, 3, "green", FLYNET), mlp3: (k) => trainers(k, FLY, 3, "green", GPUNET), fly4: (k) => trainers(k, FLY, 4, "green", FLYNET), mlp4: (k) => trainers(k, FLY, 4, "green", GPUNET), fly3r: (k) => trainers(k, FLY, 3, "regular", FLYNET), brain3: (k) => trainers(k, GPU, 3, "green", FLYNET), jet2: (k) => jets(k, 2, "green", FLYNET) };
// every fight is its own, so four threads share them; each thread is held until its results are in, then ended
const JOBS = T.ARMS.flatMap((a) => [["fly", a], ["hand", a]]), THREADS = 4, FLYJOB = { fly: (a) => T.flyArm(15, a), hand: (a) => HAND[T.ARM_SPECS[a].setup](T.ARM_SPECS[a].kind) };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => ((i >> 1) % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const flat = (s) => s.replace(/\s+/g, " "), page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), N = flat(fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-TRAINED-GUNNERS.md"), "utf8"));
ok("!! seeds 10301-10364, above every earlier bomber round's; the eight setups x four starts, as registered; trainers 240 s and jets 300; the shares are the seeds, each once; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 64 }, (_, i) => 10301 + i)) && Math.max(...GF.SEEDS) < T.SEEDS[0] && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.ARMS.length === 32 && T.ARMS.every((a) => `${T.ARM_SPECS[a].setup}-${T.ARM_SPECS[a].kind}` === a) && T.TRAINER_SECONDS === 240 && T.JET_SECONDS === 300 &&
    J(Object.entries(T.SETUPS).map(([k, s]) => [k, s.by, s.fighters, s.gunners, s.hand].join(" "))) === J(["page fly 3 regular rule", "fly3 fly 3 green flynet", "mlp3 fly 3 green gpunet", "fly4 fly 4 green flynet", "mlp4 fly 4 green gpunet", "fly3r fly 3 regular flynet", "brain3 gpu 3 green flynet", "jet2 jet 2 green flynet"]) && J(T.OPENING) === J(["fly3", "mlp3", "fly4", "mlp4"]) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-trained-gunners.json");
ok("the registration says the same", /Fresh seeds 10301-10364/.test(N) && /FLYNET is `brain\/bomberSeatGunnerWeights\.json`, GPUNET is `brain\/bomberSeatGunnerMlpWeights\.json`/.test(N) && /at least 6 of 64 down and at least 6 surviving from each start, and between 64 and 192 of 256 down/.test(N) &&
    /FLY3 downs at least 6 more of 64 head-on bombers than PAGE/.test(N) && /closest to 128 of 256; on a tie, the one listed first/.test(N) && /FLY3R downs at most 12 of 256/.test(N) && /\*\*FLY3R\*\* \| 3 fruit fly trainers \| `regular` \| FLYNET/.test(N) && /\*\*BRAIN3\*\* \| 3 GPU Brain trainers \| `green` \| FLYNET/.test(N));
const net = (h, f, m, id) => { const r = PB.importBrain(PB.describePolicy(id, m), blob(f)); return r.ok && T.HANDS[h].module === m && J(Array.from(r.weights)) === J(Array.from(T.HANDS[h].weights)); };
ok("!! the hands are the page's: its two choices trained for this bomber load these files, the weights its own import reads from them are the ones flown, and it hands them to the fight as `network` as here; and it flies these fights (trainers 240 s on the trim, kept apart, the GPU Brain's beam starters without it; jets 300 s on wrapPage; three trainers to start with, and regular the sight that goes with the rule (it opened on them until 2026-12-23))",
    /id: "flybomber",[^\n]*mod: SG, policy: "seatGunnerPolicy", file: "\/brain\/bomberSeatGunnerWeights\.json"/.test(page) && /id: "mlpbomber",[^\n]*mod: MG, policy: "seatGunnerMlp", file: "\/brain\/bomberSeatGunnerMlpWeights\.json"/.test(page) && /net: \{ module: h\.mod, weights: w \}/.test(page) && /network: gunnerHand\.net \}\)/.test(page) &&
    T.HANDS.rule === null && net("flynet", "bomberSeatGunnerWeights.json", SG, "seatGunnerPolicy") && net("gpunet", "bomberSeatGunnerMlpWeights.json", MG, "seatGunnerMlp") && /const TRAINER_SECONDS = 240;/.test(page) && /const JET_SECONDS = 300;/.test(page) && /\.\.\.GUIDE, alphaTrim: true/.test(page) && /KA\.wrapTrainers\(arena\);/.test(page) && /if \(fc === "jet"\) JL\.wrapPage\(arena,/.test(page) &&
    /if \(pilots\.f\.id === "gpuDogfight"\)[^\n]*kind === "beam"\) c\.guide = GUIDE;/.test(page) && /id="nfight"[^>]*value="3"/.test(page) && /GREEN_HANDS\.has\(hand\) \? "green" : BF\.DEFAULT_GUNNERS/.test(page) && BF.DEFAULT_GUNNERS === "regular");
const all = T.ARMS.map((a) => got("fly", a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): PAGE is the GPU Brain beam round's fruit fly on the page; every other setup is the page's fight built by hand with that pilot, number, sight and hand; two jets start mixed as one from behind and one from the beam; trainer fights are given 240 s and jet fights 300; the ends and the rounds fired as written",
    T.ARMS.every((a) => ends(got("fly", a)) === got("hand", a)) && J(T.armArena(15, "jet2-mixed").scenario.fighters.map((q) => q.kind)) === J(["stern", "beam"]) && T.ARMS.every((a) => { const b = T.armArena(15, a), jet = T.ARM_SPECS[a].by === "jet"; return b.fighterClass === (jet ? "jet" : "trainer") && b.arena.seconds === (jet ? 300 : 240); }) &&
    J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.fired}:${f.tick}`)) === J("page-beam:a:ddd:30:548:1401 page-stern:d:aaa:60:311:1304 page-head-on:a:ddd:17:564:4141 page-mixed:d:add:60:455:1272 fly3-beam:a:ddd:17:2266:986 fly3-stern:a:ddd:0:2100:1305 fly3-head-on:a:ddd:11:2668:3605 fly3-mixed:a:ddd:0:2145:872 mlp3-beam:a:ddd:18:2449:1084 mlp3-stern:d:dad:60:2423:2007 mlp3-head-on:d:dad:60:3016:4227 mlp3-mixed:a:ddd:0:2070:843 fly4-beam:d:ddaa:60:2385:1406 fly4-stern:a:dddd:0:2318:1230 fly4-head-on:d:daad:60:2981:2484 fly4-mixed:a:dddd:0:2387:962 mlp4-beam:d:ddda:60:2478:1159 mlp4-stern:d:dadd:60:2427:2007 mlp4-head-on:d:daaa:60:3049:2484 mlp4-mixed:a:dddd:0:2262:906 fly3r-beam:a:ddd:16:1971:876 fly3r-stern:a:ddd:0:1747:1220 fly3r-head-on:a:ddd:11:2101:3624 fly3r-mixed:a:ddd:0:1689:714 brain3-beam:a:ddd:0:1829:790 brain3-stern:d:aaa:60:962:709 brain3-head-on:d:aaa:60:1915:4651 brain3-mixed:d:add:60:1599:688 jet2-beam:d:aa:60:973:3574 jet2-stern:a:ad:57:927:9000 jet2-head-on:d:aa:60:154:5670 jet2-mixed:d:aa:60:1004:3566".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell }
const D0 = { page: [20, 20, 5, 20], fly3: [6, 58, 11, 20], mlp3: [16, 16, 16, 16], fly4: [58, 58, 38, 38], mlp4: [40, 40, 40, 40], fly3r: [3, 3, 3, 3], brain3: [13, 20, 21, 10], jet2: [9, 23, 50, 24] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20, fighters: ["airborne", "destroyed"], hits: 0, fired: 100 + i, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5, r.r6, r.r7], R = (...a) => T.reading(W(...a)), FAIR = "TRAINED GUNNERS MAKE THE FRUIT FLY'S FIGHT FAIR: ", Y = [FAIR + "fly3, mlp3, fly4, mlp4", "HEAD-ON OPENS UP", "THE EVENEST IS mlp4", "THE SAME GUNNERS SUIT THE GPU BRAIN", "THE SAME GUNNERS SUIT THE JETS", "ON THE DEFAULT SIGHT THE TRAINERS ARE HOPELESS", "TODAY'S OPENING FIGHT IS NOT FAIR (head-on: 5 down)"];
const Ry = R(), Rn = R({ page: [20, 20, 6, 20], fly3: [5, 58, 11, 20], mlp3: [16, 16, 16, 15], fly4: [58, 58, 38, 39], mlp4: [59, 40, 40, 40], fly3r: [3, 3, 3, 4], brain3: [9, 59, 21, 10], jet2: [5, 23, 50, 24] }), Rt = R({ fly3: [16, 16, 32, 32], mlp3: [5, 40, 40, 43] });
ok("the readings: 6 down and 6 surviving at the edges, 64 and 192 down in all, 6 more head-on, the closest to even and 12 down name all seven; one short of each says what fails; a tie goes to the one listed first, and a setup that is not fair is neither named nor the evenest though it is the closest to even",
    J(rr(Ry)) === J(Y) && Ry.total.fly3.down === 95 && Ry.per["fly3-beam"].medianS === 61.5 && Ry.per["fly3-beam"].medianFired === 131.5 && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rn)) === J(["NOT SHOWN (fly3: beam: 5 down | mlp3: 63 down in all | fly4: 193 down in all | mlp4: beam: 5 survive)", "NOT SHOWN (6 -> 11)", "NONE", "NOT SHOWN (stern: 5 survive)", "NOT SHOWN (beam: 5 down)", "NOT SHOWN (13 of 256 down)", "TODAY'S OPENING FIGHT IS FAIR"]) &&
    Rt.total.mlp3.down === 128 && Rt.r1 === FAIR + "fly3, fly4, mlp4" && Rt.r3 === "THE EVENEST IS fly3", J([Ry, Rn, Rt].map(rr)));
const Rm = R({}, { "fly3-stern": { rammed: 1 }, "page-head-on": { rammed: 3 } });
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves FLY3 5 survivors there, and three rammed head-on do not make the page's 5 downs 6", Rm.r1 === FAIR + "mlp3, fly4, mlp4" && J(Rm.why.fly3) === J(["stern: 5 survive"]) && Rm.total.fly3.down === 95 && Rm.total.fly3.rammed === 1 && Rm.r7 === Y[6]);
const fell = (a) => rr(R({}, { [a]: { fell: 4 } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rv = T.reading(W().slice(0, -1));
ok("a fallen arm VOIDs what reads it: FLY3 1, 2 and 3; MLP3, FLY4 and MLP4 1 and 3; the page 2 and 7; BRAIN3 4, JET2 5, FLY3R 6; three fallen VOID nothing; a missing fight VOIDs everything", J(["fly3-beam", "mlp3-stern", "fly4-mixed", "mlp4-beam", "page-stern", "brain3-beam", "jet2-mixed", "fly3r-beam"].map(fell)) === J(["123", "13", "13", "13", "27", "4", "5", "6"]) &&
    R({}, { "fly3-beam": { fell: 3 } }).unflyable.length === 0 && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberTrainedGunners.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
