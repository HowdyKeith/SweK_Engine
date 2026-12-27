// WebGLEngine/tools/ship/bomberFiveTrainers-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberFiveTrainers.mjs (docs/BOMBER-FIVE-TRAINERS.md). Run: node tools/ship/bomberFiveTrainers-selfcheck.mjs (~11 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   N1 every pilot the autopilot                       -> 1 red (seed 15)
//   N2 the fruit fly trained to fight, not to fly      -> 1 red (seed 15)
//   N3 the GPU Brain trained to fight, not to fly      -> 1 red (seed 15)
//   N4 the hand never passed                           -> 1 red (seed 15)
//   N5 FLYNET for every hand                           -> 1 red (seed 15)
//   N6 GPUNET given FLYNET's place                     -> 1 red (seed 15)
//   N7 the battleship's hands the wrong way round      -> 1 red (seed 15)
//   N8 the number never passed                         -> 1 red (seed 15)
//   N9 four trainers under the name of five            -> 2 red (the arms row, seed 15)
//   N10 the regular sight                              -> 1 red (seed 15)
//   N11 the gunners' lead as it was                    -> 1 red (seed 15)
//   N12 the trim left on                               -> 1 red (seed 15)
//   N13 the trainers not kept apart                    -> 1 red (seed 15)
//   N14 90 s                                           -> 2 red (the arms row, seed 15)
//   N15 reading 1 on the autopilot only                -> 2 red (the readings, the rammed row)
//   N16 reading 2 on FLYNET                            -> 2 red (the readings, the fallen row)
//   N17 reading 3 on SHIPGPU                           -> 2 red (the readings, the fallen row)
//   N18 reading 4 on three trainers                    -> 2 red (the readings, the fallen row)
//   N19 reading 5 with 47 more                         -> 2 red (the arms row, the readings)
//   N20 reading 5 with more than 48                    -> 1 red (the readings)
//   N21 reading 5 whichever way                        -> 1 red (the readings)
//   N22 reading 5 not voided by three trainers' fallen arm -> 1 red (the fallen row)
//   N23 a fallen arm of the first pilot only           -> 1 red (the fallen row)
//   N24 fair with 11 each way                          -> 3 red (the arms row, the readings, the rammed row)
//   N25 fair from 127 in all                           -> 2 red (the arms row, the readings)
//   N26 fair to 385 in all                             -> 2 red (the arms row, the readings)
//   N27 rammed bombers counted as survivors            -> 1 red (the rammed row)
//   N28 a missing fight not noticed                    -> 1 red (the fallen row)
//   N29 a used seed                                    -> 1 red (the arms row)
//   N30 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   N31 the page's trained hands without the battleship's -> 1 red (the page row)
//   N32 the page allowing four                         -> 1 red (the page row)
//   N33 the page cutting five to four                  -> 1 red (the page row)
//   N34 the page's fruit fly trained to fly on another file -> 1 red (the page row)
//   A control copy with nothing broken stayed green. N21 went 0 RED THE FIRST TIME: in no planted result did five do worse than three. One does now.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberFiveTrainers.mjs";
import * as SH from "./bomberShipHands.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import { GUIDE } from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["beam", "stern", "head-on", "mixed"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the fights built by hand, not through the tool: the pilots and the hands from their files, the sight's numbers written out
const FLIER = { pd: null, flyer: PF.pilotFor(W32("pilotFlightWeightsDefault.json")), gflyer: MF.pilotFor(W32("pilotFlightMlpWeightsDefault.json")) }, GREEN = { delay: 0.6, sigma: 0.06, observe: { window: 0.5, sigmaRange: 0.02 }, fullLead: true };
const NET = { flynet: { module: SG, weights: W32("bomberSeatGunnerWeights.json") }, gpunet: { module: MG, weights: W32("bomberSeatGunnerMlpWeights.json") }, shipfly: { module: SG, weights: W32("seatGunnerWeightsDefault.json") }, shipgpu: { module: MG, weights: W32("seatGunnerMlpWeightsDefault.json") } };
const of = (a) => { A.runArena(a); const t = BF.tally(a); return J([a.crafts[0].status, a.crafts.slice(1).map((c) => c.status), t.hitsOnBomber, t.bomber.hitsDealt, t.bomber.seatRounds, a.i]); }, ends = (f) => J([f.bomber, f.fighters, f.hits, f.landed, f.fired, f.tick]);
const hand = (k, pilot, network, fighters) => { const b = BF.build(15, k, { fighters, gunners: GREEN, network, seconds: 240, ...(pilot ? { pilot } : {}) }); b.arena.crafts.slice(1).forEach((c) => { c.guide = GUIDE; }); KA.wrapTrainers(b.arena); return of(b.arena); };
const HAND = Object.fromEntries(Object.keys(FLIER).flatMap((p) => [["flynet", 5], ["gpunet", 5], ["shipfly", 5], ["shipgpu", 5], ["shipgpu", 3]].map(([h, n]) => [`${p}-${h}${n}`, (k) => hand(k, FLIER[p], NET[h], n)])));
// every fight is its own, so four threads share them; each thread is held until its results are in, then ended
const TWINS = ["fly pd-flynet5-beam", "gpu pd-flynet5-head-on", "fly pd-shipgpu5-mixed", "gpu pd-shipgpu5-stern"], WRITTEN = { fly: () => PF.pilotFor(PF.handWeights()), gpu: () => MF.pilotFor(MF.handWeights()) };
// every setup is flown from two of its four starts, in turn, by the tool and by hand: all 60 arms were compared once, when this was written, and that took the gate to 18 s of the sweep's 20. The jobs are dealt a step on in every four, for a
// thread with every head-on fight is the slowest
const BUILT = T.ARMS.filter((a) => { const S = T.ARM_SPECS[a]; return (Object.keys(T.SETUPS).indexOf(S.setup) + KINDS.indexOf(S.kind)) % 2 === 0; });
const JOBS = [...BUILT.flatMap((a) => [["fly", a], ["hand", a]]), ...TWINS.map((q) => ["twin", q])], THREADS = 4;
const FLYJOB = { fly: (a) => T.flyArm(15, a), hand: (a) => HAND[T.ARM_SPECS[a].setup](T.ARM_SPECS[a].kind), twin: (q) => { const [n, a] = q.split(" "), S = T.ARM_SPECS[a]; return hand(S.kind, WRITTEN[n](), NET[S.hand], 5); } };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => ((i + Math.floor(i / THREADS)) % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-FIVE-TRAINERS.md"), "utf8").replace(/\s+/g, " "), PS = ["pd", "flyer", "gflyer"], FOES = ["flynet5", "gpunet5", "shipfly5", "shipgpu5", "shipgpu3"];
ok("!! seeds 12501-12628, above every earlier bomber round's; three pilots x five setups x four starts, as registered; 240 s; the shares are the seeds, each once; unflyable from 8 fallen, 12 each way and 128 to 384 in all, 48 for far more",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 12501 + i)) && Math.max(...SH.SEEDS) < T.SEEDS[0] && T.ARMS.length === 60 && J(T.ARMS) === J(PS.flatMap((p) => FOES.flatMap((f) => KINDS.map((k) => `${p}-${f}-${k}`)))) && Object.entries(T.SETUPS).every(([k, s]) => k === `${s.pilot}-${s.hand}${s.trainers}`) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.SECONDS === 240 && T.UNFLYABLE_AT === 8 && T.LEAST === 12 && J(T.TOTAL) === J([128, 384]) && T.FAR_MORE === 48 && path.basename(T.OUT) === "bomber-five-trainers.json");
ok("the registration says the same", /Fresh seeds 12501-12628 \(128\)\. 60 arms, 7680 fights/.test(N) && /at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all/.test(N) && /trainers without the trim, kept apart, 240 s, against gunners behind the `green` sight who carry the lead on/.test(N) && /if FLYNET5 is fair for each of the three pilots/.test(N) && /if GPUNET5 is fair for each\./.test(N) && /if SHIPFLY5 is fair for each\./.test(N) && /if SHIPGPU5 is fair for each\./.test(N) && /SHIPGPU5 downs at least 48 more of 512 bombers than SHIPGPU3/.test(N) &&
    ["| **FLYNET5** | FLYNET | 5 |", "| **GPUNET5** | GPUNET | 5 |", "| **SHIPFLY5** | SHIPFLY | 5 |", "| **SHIPGPU5** | SHIPGPU | 5 |", "| **SHIPGPU3** (the page) | SHIPGPU | 3 |", "**PD** (the PD autopilot), **FLYER** (the fruit fly trained to fly) and **GFLYER** (the GPU Brain trained to fly)"].every((q) => N.includes(q)));
ok("!! the page offers these pilots and these hands from these files, every one of the hands with the green sight, keeps every pilot's trainers apart, trims only the two trained to fight, and allows five (the most until 2026-12-27, six since)", [["flight", "pilotFlightWeightsDefault"], ["gpuFlight", "pilotFlightMlpWeightsDefault"], ["flybomber", "bomberSeatGunnerWeights"], ["mlpbomber", "bomberSeatGunnerMlpWeights"], ["fly", "seatGunnerWeightsDefault"], ["mlp", "seatGunnerMlpWeightsDefault"]].every(([id, f]) => new RegExp(`\\{ id: "${id}",[^}]*file: "/brain/${f}\\.json" \\}`).test(page)) &&
    /const GREEN_HANDS = new Set\(\["flybomber", "mlpbomber", "fly", "mlp"\]\);/.test(page) && /const TRIM_PILOTS = new Set\(\["dogfight", "gpuDogfight"\]\);/.test(page) && GUIDE.alphaTrim === false && /KA\.wrapTrainers\(arena\);/.test(page) && /const TRAINER_SECONDS = 240;/.test(page) && /<input id="nfight" type="number" min="1" max="6"/.test(page) && /fighters = Math\.max\(1, Math\.min\(MAX_FIGHTERS, Math\.round\(fighters\)\)\)/.test(page));
const all = BUILT.map((a) => got("fly", a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup is the page's fight built by hand, from two starts each, the pilots and the hands from their files and the sight's numbers written out; the ends, the hits, the hits landed and the rounds fired as written",
    BUILT.length === 30 && KINDS.every((k) => BUILT.some((a) => a.endsWith(k))) && Object.keys(T.SETUPS).every((q) => BUILT.filter((a) => T.ARM_SPECS[a].setup === q).length === 2) && BUILT.every((a) => ends(got("fly", a)) === got("hand", a)) && J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`)) === J("pd-flynet5-beam:a:ddddd:0:101:2165:904 pd-flynet5-head-on:a:ddddd:0:100:2656:5096 pd-gpunet5-stern:d:ddadd:60:96:2430:2198 pd-gpunet5-mixed:a:ddddd:0:100:2303:833 pd-shipfly5-beam:a:ddddd:0:101:2227:910 pd-shipfly5-head-on:a:ddddd:0:100:2701:5124 pd-shipgpu5-stern:d:ddadd:60:98:2400:2196 pd-shipgpu5-mixed:a:ddddd:0:100:2314:1058 pd-shipgpu3-beam:a:ddd:0:60:1591:904 pd-shipgpu3-head-on:a:ddd:0:60:2202:5116 flyer-flynet5-stern:d:ddadd:60:99:2377:2229 flyer-flynet5-mixed:a:addad:11:95:2652:7200 flyer-gpunet5-beam:a:ddddd:0:100:2066:849 flyer-gpunet5-head-on:a:ddddd:21:100:2320:3414 flyer-shipfly5-stern:a:daadd:0:94:2456:7200 flyer-shipfly5-mixed:d:adddd:60:98:2638:1874 flyer-shipgpu5-beam:a:ddddd:0:100:1951:1047 flyer-shipgpu5-head-on:a:ddddd:21:100:1988:3545 flyer-shipgpu3-stern:a:ddd:0:60:1603:1190 flyer-shipgpu3-mixed:a:ddd:11:60:2038:932 gflyer-flynet5-beam:a:ddddd:0:101:2224:926 gflyer-flynet5-head-on:a:addda:39:82:3089:7200 gflyer-gpunet5-stern:a:ddddd:0:100:2437:1183 gflyer-gpunet5-mixed:d:dddad:60:99:2643:1487 gflyer-shipfly5-beam:a:ddddd:0:100:2270:919 gflyer-shipfly5-head-on:a:addda:35:80:3056:7200 gflyer-shipgpu5-stern:a:ddddd:0:100:2061:1050 gflyer-shipgpu5-mixed:a:ddddd:21:100:1773:881 gflyer-shipgpu3-beam:a:ddd:0:60:1454:887 gflyer-shipgpu3-head-on:a:ddd:5:60:2465:1435".split(" ")), J(all.map((f) => f.tick)));
ok("!! the page's two pilots on hand weights fly the PD autopilot's fights to the tick with five trainers too, so that what is flown for it holds for them (against FLYNET from the beam and head-on, against SHIPGPU from behind and mixed, seed 15)", TWINS.every((q) => { const a = q.split(" ")[1]; return got("twin", q) === got("hand", a); }), J(TWINS));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell }
const D0 = Object.fromEntries(PS.flatMap((p) => FOES.map((f) => [`${p}-${f}`, f === "shipgpu3" ? [4, 4, 4, 4] : [40, 40, 40, 40]])));
Object.assign(D0, { "pd-flynet5": [12, 92, 12, 12], "flyer-flynet5": [116, 116, 116, 36], "gflyer-shipgpu5": [32, 32, 32, 32], "gflyer-shipgpu3": [20, 20, 20, 20] });
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: null, fighters: [i < 7 ? "destroyed" : "airborne", "collided"], hits: 0, landed: 2, fired: 100 + i, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (...a) => T.reading(W(...a)), Y = ["FIVE SUIT THE GUNNERS THE PAGE OPENS WITH", "AND THE GPU BRAIN'S TRAINED FOR THIS BOMBER", "AND THE FRUIT FLY'S TRAINED IN THE BATTLESHIP", "AND THE GPU BRAIN'S TRAINED IN THE BATTLESHIP", "FIVE HAVE FAR MORE OF A FIGHT THERE THAN THREE"];
const Ry = R(), Rn = R({ "pd-flynet5": [12, 91, 12, 12], "flyer-gpunet5": [117, 60, 60, 60], "gflyer-shipfly5": [11, 60, 60, 60], "gflyer-shipgpu5": [32, 32, 32, 31] }), Rp = R({ "flyer-flynet5": [116, 116, 116, 37], "gflyer-gpunet5": [40, 40, 40, 5], "pd-shipfly5": [31, 31, 31, 31], "pd-shipgpu5": [120, 60, 60, 60], "flyer-shipgpu5": [12, 12, 12, 12], "gflyer-shipgpu3": [90, 90, 90, 90] });
ok("the readings: 12 down and 12 surviving, 128 to 384 in all and 48 more than three name all five; one past each says which pilot fails and by how much, each of the three pilots can fail each hand, and five that do far worse than three are not far more",
    J(rr(Ry)) === J(Y) && Ry.total["pd-flynet5"].down === 128 && Ry.total["flyer-flynet5"].down === 384 && Ry.total["gflyer-shipgpu5"].down === 128 && Ry.total["gflyer-shipgpu3"].down === 80 && Ry.fair.length === 12 && Ry.per["pd-flynet5-beam"].medianS === 93.5 && Ry.per["pd-flynet5-beam"].medianFired === 163.5 && Ry.per["pd-flynet5-beam"].landed === 256 && Ry.per["pd-flynet5-beam"].shot === 7 && Ry.per["pd-flynet5-beam"].lostBy.collided === 128 && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rn)) === J(["NOT SHOWN (pd 127 down in all)", "NOT SHOWN (flyer beam: 11 survive)", "NOT SHOWN (gflyer beam: 11 down)", "NOT SHOWN (gflyer 127 down in all)", "NOT SHOWN (gflyer: 127 with five, 80 with three, of 512)"]) &&
    J(rr(Rp)) === J(["NOT SHOWN (flyer 385 down in all)", "NOT SHOWN (gflyer mixed: 5 down; gflyer 125 down in all)", "NOT SHOWN (pd 124 down in all)", "NOT SHOWN (pd beam: 8 survive; flyer 48 down in all)", "NOT SHOWN (flyer: 48 with five, 16 with three, of 512; gflyer: 128 with five, 360 with three, of 512)"]), J([Ry, Rn, Rp].map(rr)));
const Rm = R({}, { "flyer-flynet5-stern": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves the fruit fly trained to fly 11 survivors there", Rm.r1 === "NOT SHOWN (flyer stern: 11 survive)" && Rm.total["flyer-flynet5"].down === 384 && Rm.total["flyer-flynet5"].rammed === 1);
const fell = (a) => rr(R({}, { [a]: { fell: 8 } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rv = T.reading(W().slice(0, -1));
ok("a fallen arm VOIDs what reads it, whichever pilot's: FLYNET5 1, GPUNET5 2, SHIPFLY5 3, SHIPGPU5 4 and 5, SHIPGPU3 5; seven fallen VOID nothing; a missing fight VOIDs everything", PS.every((p) => J(FOES.map((f) => fell(`${p}-${f}-mixed`))) === J(["1", "2", "3", "45", "5"])) && R({}, { "pd-gpunet5-beam": { fell: 7 } }).unflyable.length === 0 && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberFiveTrainers.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
