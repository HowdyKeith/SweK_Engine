// WebGLEngine/tools/ship/bomberApartPilots-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberApartPilots.mjs (docs/BOMBER-APART-PILOTS.md). Run: node tools/ship/bomberApartPilots-selfcheck.mjs (~13 s in four threads; seed 15 and two practice seeds, no seed of the round).
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   H1 the rule on every arm                           -> 1 red (seed 15)
//   H2 the rule on no arm                              -> 1 red (seed 15)
//   H3 the two setups of a pair the wrong way round    -> 2 red (the arms row, seed 15)
//   H4 every pilot the autopilot                       -> 1 red (seed 15)
//   H5 the GPU Brain trained to fly on the fighter's file -> 1 red (seed 15)
//   H6 the network never passed                        -> 1 red (seed 15)
//   H7 the other network                               -> 1 red (seed 15)
//   H8 the sight never passed                          -> 1 red (seed 15)
//   H9 the gunners' lead as it was                     -> 1 red (seed 15)
//   H10 the trim left on                               -> 1 red (seed 15)
//   H11 five trainers                                  -> 2 red (the arms row, seed 15)
//   H12 90 s                                           -> 2 red (the arms row, seed 15)
//   H13 every collided trainer lost before firing      -> 1 red (the cold row)
//   H14 reading 1 at a third                           -> 2 red (the arms row, the readings)
//   H15 reading 1 under a quarter, not at most         -> 2 red (the readings, the rammed row)
//   H16 reading 1 on the pilots together               -> 1 red (the readings)
//   H17 a rammed bomber's trainer counted as lost to another -> 2 red (the readings, the rammed row)
//   H18 31 more helps                                  -> 2 red (the arms row, the readings)
//   H19 a pilot hurt not said                          -> 1 red (the readings)
//   H20 reading 4 on the fruit fly                     -> 2 red (the readings, the fallen row)
//   H21 reading 5 on the setups without the rule       -> 2 red (the readings, the rammed row)
//   H22 reading 5 on the autopilot only                -> 2 red (the readings, the rammed row)
//   H23 reading 6 with 7 more                          -> 2 red (the arms row, the readings)
//   H24 reading 6 on the opening gunners               -> 2 red (the readings, the fallen row)
//   H25 reading 7 with 25 fewer                        -> 2 red (the arms row, the readings)
//   H26 reading 7 on the middle gunners                -> 2 red (the readings, the fallen row)
//   H27 reading 7 whichever way                        -> 1 red (the readings)
//   H28 a pair not voided by its FREE arm              -> 1 red (the fallen row)
//   H29 fair with 11 each way                          -> 3 red (the arms row, the readings, the rammed row)
//   H30 fair from 127 in all                           -> 2 red (the arms row, the readings)
//   H31 rammed bombers counted as survivors            -> 1 red (the rammed row)
//   H32 a missing fight not noticed                    -> 1 red (the fallen row)
//   H33 a used seed                                    -> 1 red (the arms row)
//   H34 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   H35 no trainer lost before firing                  -> 2 red (seed 15, the cold row)
//   H36 the page's trainers not kept apart             -> 1 red (the page row)
//   H37 the page's trim on every trainer pilot         -> 1 red (the page row)
//   H38 the page opening on another network            -> 1 red (the page row)
//   H39 the page's GPU Brain trained to fly on another file -> 1 red (the page row)
//   A control copy with nothing broken stayed green. H13 went 0 RED THE FIRST TIME: on seed 15 every trainer that collided had fired nothing. Two practice fights where one had are flown now.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberApartPilots.mjs";
import * as TS from "./bomberTrainerSkills.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import { GUIDE } from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["beam", "stern", "head-on", "mixed"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the fights built by hand, not through the tool: the pilots and the gunners' network from their files, the sights' numbers written out
const FLYER = PF.pilotFor(W32("pilotFlightWeightsDefault.json")), GFLYER = MF.pilotFor(W32("pilotFlightMlpWeightsDefault.json")), FLYNET = { module: SG, weights: W32("bomberSeatGunnerWeights.json") };
const MIDDLE = { delay: 0.5, sigma: 0.045, observe: { window: 0.55, sigmaRange: 0.015 }, fullLead: true }, GREEN = { delay: 0.6, sigma: 0.06, observe: { window: 0.5, sigmaRange: 0.02 }, fullLead: true };
const of = (a) => { A.runArena(a); const t = BF.tally(a), F = a.crafts.slice(1); return J([a.crafts[0].status, F.map((c) => c.status), F.filter((c) => c.status === "collided" && !c.gun.fired).length, F.reduce((n, c) => n + c.gun.fired, 0), t.hitsOnBomber, t.bomber.seatRounds, a.i]); }, ends = (f) => J([f.bomber, f.fighters, f.cold, f.shots, f.hits, f.fired, f.tick]);
const hand = (k, pilot, apart, gunners, network) => { const b = BF.build(15, k, { fighters: 3, gunners, seconds: 240, ...(network ? { network } : {}), ...(pilot ? { pilot } : {}) }); b.arena.crafts.slice(1).forEach((c) => { c.guide = GUIDE; }); if (apart) KA.wrapTrainers(b.arena); return of(b.arena); };
const HAND = { pd: [null, true, MIDDLE], pdfree: [null, false, MIDDLE], flyer: [FLYER, true, MIDDLE], flyerfree: [FLYER, false, MIDDLE], gflyer: [GFLYER, true, MIDDLE], gflyerfree: [GFLYER, false, MIDDLE],
    pdnet: [null, true, GREEN, FLYNET], pdnetfree: [null, false, GREEN, FLYNET], flyernet: [FLYER, true, GREEN, FLYNET], flyernetfree: [FLYER, false, GREEN, FLYNET], gflyernet: [GFLYER, true, GREEN, FLYNET], gflyernetfree: [GFLYER, false, GREEN, FLYNET] };
// every fight is its own, so four threads share them; each thread is held until its results are in, then ended
const TWINS = ["beam", "head-on"].flatMap((k) => ["fly", "gpu"].flatMap((n) => ["pd", "pdfree"].map((s) => `${n} ${s} ${k}`))), WRITTEN = { fly: () => PF.pilotFor(PF.handWeights()), gpu: () => MF.pilotFor(MF.handWeights()) };
const WARM = ["37 pdfree-stern", "36 flyerfree-mixed"];   // two practice seeds, where a trainer had fired before it was lost in a collision
const JOBS = [...T.ARMS.flatMap((a) => [["fly", a], ["hand", a]]), ...TWINS.map((q) => ["twin", q]), ...WARM.map((q) => ["warm", q])], THREADS = 4;
const FLYJOB = { fly: (a) => T.flyArm(15, a), hand: (a) => hand(T.ARM_SPECS[a].kind, ...HAND[T.ARM_SPECS[a].setup]), twin: (q) => { const [n, s, k] = q.split(" "); return hand(k, WRITTEN[n](), s === "pd", MIDDLE); }, warm: (q) => { const [s, a] = q.split(" "); return T.flyArm(Number(s), a); } };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => (i % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-APART-PILOTS.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 12101-12228, above every earlier bomber round's; the twelve setups x four starts, as registered; three trainers, 240 s; the shares are the seeds, each once; unflyable from 8 fallen, 12 each way and 128 to 384 in all; a quarter, 32, 6 and 24",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 12101 + i)) && Math.max(...TS.SEEDS) < T.SEEDS[0] && T.ARMS.length === 48 && J(T.ARMS) === J(Object.keys(T.SETUPS).flatMap((s) => KINDS.map((k) => `${s}-${k}`))) &&
    J(Object.entries(T.SETUPS).map(([k, s]) => [k, s.pilot, s.gunners, s.hand, s.apart].join(" "))) === J(["pd pd middle rule true", "pdfree pd middle rule false", "flyer flight middle rule true", "flyerfree flight middle rule false", "gflyer gpuFlight middle rule true", "gflyerfree gpuFlight middle rule false", "pdnet pd green flynet true", "pdnetfree pd green flynet false", "flyernet flight green flynet true", "flyernetfree flight green flynet false", "gflyernet gpuFlight green flynet true", "gflyernetfree gpuFlight green flynet false"]) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.SECONDS === 240 && T.TRAINERS === 3 && T.UNFLYABLE_AT === 8 && T.LEAST === 12 && J(T.TOTAL) === J([128, 384]) && T.QUARTER === 0.25 && T.CLEAR === 32 && T.RAMS === 6 && T.HARM === 24 && path.basename(T.OUT) === "bomber-apart-pilots.json");
ok("the registration says the same", /Fresh seeds 12101-12228 \(128\)\. 48 arms, 6144 fights/.test(N) && /Three trainers without the trim, the gunners' lead carried on, 240 s, scale 2, from `beam`, `stern`, `head-on` and `mixed`/.test(N) && /at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all/.test(N) && /at most a quarter as many of 1536 trainers as without the rule/.test(N) && /PD downs at least 32 more of 512 bombers than PDFREE\. "\*\*IT HURTS THE PD AUTOPILOT\*\*" if at least 32 fewer/.test(N) &&
    /FLYER against FLYERFREE/.test(N) && /GFLYER against GFLYERFREE/.test(N) && /if PD, FLYER and GFLYER are each fair/.test(N) && /no more than 6 more of 1536 bombers are rammed/.test(N) && /no more than 24 fewer of 1536 bombers go down with the rule/.test(N) && /less one for each rammed bomber/.test(N) &&
    ["| **PD**, **PDFREE** | PD autopilot | `middle`, the rule at the guns |", "| **FLYER**, **FLYERFREE** | fruit fly trained to fly | `middle`, the rule at the guns |", "| **GFLYER**, **GFLYERFREE** | GPU Brain trained to fly | `middle`, the rule at the guns |", "| **PDNET**, **PDNETFREE** | PD autopilot | the page's opening ones: FLYNET, `green` |", "| **FLYERNET**, **FLYERNETFREE** | fruit fly trained to fly | the same |", "| **GFLYERNET**, **GFLYERNETFREE** | GPU Brain trained to fly | the same |"].every((q) => N.includes(q)));
ok("!! the page keeps every trainer pilot's trainers apart and trims only the two trained to fight; it loads these two pilots from these files and opens with this network behind the green sight; 240 s", /if \(fc === "trainer"\) \{ arena\.crafts\.slice\(1\)\.forEach\(\(c\) => \{ c\.guide = TRIM_PILOTS\.has\(pilots\.f\.id\) \? TRAINER_GUIDE : GUIDE; \}\); KA\.wrapTrainers\(arena\); \}/.test(page) && /const TRIM_PILOTS = new Set\(\["dogfight", "gpuDogfight"\]\);/.test(page) && GUIDE.alphaTrim === false &&
    [["flight", TS.PILOT_FILES.flight, "pilotFlightWeightsDefault.json"], ["gpuFlight", TS.PILOT_FILES.gpuFlight, "pilotFlightMlpWeightsDefault.json"]].every(([id, f, w]) => f === w && new RegExp(`\\{ id: "${id}",[^}]*file: "/brain/${w.replace(".", "\\.")}"`).test(page)) &&
    /id: "flybomber",[^\n]*mod: SG, policy: "seatGunnerPolicy", file: "\/brain\/bomberSeatGunnerWeights\.json"/.test(page) && /const OPEN_HAND = "flybomber";/.test(page) && /const GREEN_HANDS = new Set\(\["flybomber", "mlpbomber", "fly", "mlp"\]\);/.test(page) && /const TRAINER_SECONDS = 240;/.test(page));
const all = T.ARMS.map((a) => got("fly", a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup from every start is the page's fight built by hand, with the rule and without; the ends, the trainers lost before firing, the rounds they fired, the hits, the hits landed and the rounds fired as written",
    T.ARMS.every((a) => ends(got("fly", a)) === got("hand", a)) && J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.cold}:${f.shots}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`)) === J("pd-beam:d:aaa:0:69:60:31:321:2420 pd-stern:a:ddd:0:28:19:60:450:2506 pd-head-on:a:ddd:0:57:46:60:573:6248 pd-mixed:d:add:0:71:60:50:419:2118 pdfree-beam:a:dcc:2:66:55:27:319:1911 pdfree-stern:d:daa:0:71:60:39:347:2166 pdfree-head-on:a:ddd:0:57:46:60:573:6248 pdfree-mixed:d:add:0:71:60:53:369:1881 flyer-beam:d:aaa:0:60:60:26:276:2118 flyer-stern:a:ddd:0:0:0:60:437:2496 flyer-head-on:a:ddd:0:8:0:60:657:5136 flyer-mixed:d:add:0:66:60:51:400:2241 flyerfree-beam:a:dcc:2:5:0:22:264:1760 flyerfree-stern:d:daa:0:71:60:38:369:2214 flyerfree-head-on:a:cdc:2:0:0:34:344:2164 flyerfree-mixed:a:ccd:2:11:11:39:235:1445 gflyer-beam:d:aaa:0:62:60:17:240:1842 gflyer-stern:a:ddd:0:0:0:60:482:2583 gflyer-head-on:d:add:0:71:60:58:552:3090 gflyer-mixed:d:aad:0:71:60:38:269:1487 gflyerfree-beam:d:acc:2:71:60:22:323:1922 gflyerfree-stern:d:daa:0:71:60:41:365:2220 gflyerfree-head-on:a:ccd:2:5:5:46:385:2333 gflyerfree-mixed:d:aad:0:71:60:41:273:1439 pdnet-beam:a:ddd:0:0:0:60:1956:836 pdnet-stern:a:ddd:0:0:0:60:2356:1637 pdnet-head-on:a:ddd:0:0:0:60:2439:5095 pdnet-mixed:a:ddd:0:0:0:60:1966:808 pdnetfree-beam:a:ddd:0:0:0:60:1965:839 pdnetfree-stern:a:ddd:0:0:0:60:2356:1637 pdnetfree-head-on:a:ddd:0:0:0:60:2439:5095 pdnetfree-mixed:a:ddd:0:0:0:60:1966:808 flyernet-beam:a:ddd:0:0:0:60:2228:942 flyernet-stern:d:dad:0:71:60:56:2381:2555 flyernet-head-on:a:ddd:0:0:0:61:2127:3376 flyernet-mixed:a:ddd:0:11:11:60:2118:859 flyernetfree-beam:a:dcc:2:0:0:52:1883:805 flyernetfree-stern:d:dad:0:71:60:56:2381:2555 flyernetfree-head-on:a:ddd:0:0:0:61:2127:3376 flyernetfree-mixed:a:ddd:0:11:11:60:2118:859 gflyernet-beam:a:ddd:0:0:0:60:1828:786 gflyernet-stern:a:ddd:0:0:0:60:2207:1304 gflyernet-head-on:a:ddd:0:5:5:60:2976:2094 gflyernet-mixed:a:ddd:0:21:21:61:2058:849 gflyernetfree-beam:a:ddd:0:0:0:60:1885:805 gflyernetfree-stern:a:ddd:0:0:0:60:2207:1304 gflyernetfree-head-on:a:ddd:0:5:5:60:2976:2094 gflyernetfree-mixed:a:ddd:0:21:21:61:2058:849".split(" ")), J(all.map((f) => f.tick)));
ok("!! the page's two pilots on hand weights fly the PD autopilot's fights to the tick, with the rule and without, so that what is flown for it holds for them (from the beam and head-on, seed 15)", TWINS.every((q) => { const [, s, k] = q.split(" "); return got("twin", q) === got("hand", `${s}-${k}`); }) && got("hand", "pd-beam") !== got("hand", "pdfree-beam"), J(TWINS));
const warm = WARM.map((q) => { const f = got("warm", q); return `${f.bomber} ${f.fighters.join()} ${f.cold} ${f.shots} ${f.tick}`; });
ok("!! only a trainer that had fired no round counts as lost before firing: one of the two that collided on practice seed 37, and not the one that rammed the bomber on practice seed 36", J(warm) === J(["airborne collided,destroyed,collided 1 34 1331", "collided airborne,airborne,collided 0 5 313"]), J(warm));
// planted worlds: D setup -> bombers down per start, C setup -> trainers lost to each other per start; x: arm -> { rammed, fell }
const D0 = { pd: [44, 44, 44, 44], pdfree: [36, 36, 36, 36], flyer: [12, 116, 12, 12], flyerfree: [30, 30, 30, 30], gflyer: [12, 12, 12, 92], gflyerfree: [24, 24, 24, 24], pdnet: [5, 5, 5, 5], pdnetfree: [11, 11, 11, 11], flyernet: [3, 3, 3, 3], flyernetfree: [3, 3, 3, 3], gflyernet: [4, 4, 4, 4], gflyernetfree: [4, 4, 4, 4] };
const C0 = { pd: 5, pdfree: 20, flyer: 5, flyerfree: 20, gflyer: 5, gflyerfree: 20 }, SIX = { "pd-beam": { rammed: 6 } };
const W = ({ d: D = {}, c: C = {}, x = SIX } = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (D[S.setup] ?? D0[S.setup])[KINDS.indexOf(S.kind)], c = C[arm] ?? C0[S.setup] ?? 0, { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: null, fighters: [i < c ? "collided" : "airborne", bomber === "collided" ? "collided" : "airborne", i < 7 ? "destroyed" : "airborne"], cold: i < 3 ? 1 : 0, shots: 10, hits: 0, landed: 2, fired: 9, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5, r.r6, r.r7], R = (o) => T.reading(W(o)), Y = ["IT KEEPS THEM APART", "IT HELPS THE PD AUTOPILOT", "IT HELPS THE FRUIT FLY TRAINED TO FLY", "IT HELPS THE GPU BRAIN TRAINED TO FLY", "THEIR FIGHTS ARE FAIR", "IT DOES NOT RAM", "NO HARM AGAINST THE OPENING GUNNERS"];
const Ry = R(), Rn = R({ d: { pd: [43, 44, 44, 44], flyer: [13, 117, 10, 11], gflyer: [12, 12, 12, 91], pdnet: [5, 5, 5, 4] }, c: { "flyer-stern": 6, "gflyer-beam": 7 }, x: { "gflyer-stern": { rammed: 7 } } }), Rh = R({ d: { pd: [26, 26, 26, 26], pdfree: [34, 34, 34, 34], flyer: [20, 20, 20, 20], flyerfree: [28, 28, 28, 27], gflyer: [100, 100, 100, 85], gflyerfree: [128, 128, 128, 128], pdnet: [40, 40, 40, 40] }, x: { "pdfree-beam": { rammed: 40 } } });
ok("the readings: a quarter, 32 more, 12 down and 12 surviving, 6 rammed and 24 fewer name all seven; one past each says what fails and by how much, pilot by pilot; 32 fewer hurts and 31 fewer does not; fewer rammed and more down is no cost",
    J(rr(Ry)) === J(Y) && Ry.total.pd.each === 20 && Ry.total.pdfree.each === 80 && Ry.total.pd.rammed === 6 && Ry.total.gflyer.down === 128 && Ry.per["pd-beam"].lostBy.collided === 11 && Ry.per["pd-beam"].cold === 3 && Ry.per["pd-beam"].shot === 7 && Ry.per["pd-beam"].medianS === 93.5 && Ry.per["pd-beam"].shots === 1280 && Ry.per["pd-beam"].landed === 256 && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rn)) === J(["NOT SHOWN (flyer: 21 with it, 80 without; gflyer: 22 with it, 80 without)", "NO CLEAR DIFFERENCE (175 with it, 144 without, of 512)", "NO CLEAR DIFFERENCE (151 with it, 120 without, of 512)", "NO CLEAR DIFFERENCE (127 with it, 96 without, of 512)", "NOT SHOWN (flyer stern: 11 survive; flyer head-on: 10 down; flyer mixed: 11 down; gflyer 127 down in all)", "NOT SHOWN (7 with it, 0 without, of 1536)", "NOT SHOWN (47 with it, 72 without, of 1536)"]) &&
    J(rr(Rh)) === J([Y[0], "IT HURTS THE PD AUTOPILOT", "NO CLEAR DIFFERENCE (80 with it, 111 without, of 512)", "IT HURTS THE GPU BRAIN TRAINED TO FLY", "NOT SHOWN (pd 104 down in all; flyer 80 down in all; gflyer 385 down in all)", Y[5], Y[6]]), J([Ry, Rn, Rh].map(rr)));
const Rm = R({ x: { "flyer-stern": { rammed: 1 } } });
ok("!! a rammed bomber is neither down nor a survivor, and the trainer that rammed it is not lost to another: one from behind leaves FLYER 11 survivors there and 20 lost to each other", Rm.r5 === "NOT SHOWN (flyer stern: 11 survive)" && Rm.r1 === Y[0] && Rm.total.flyer.each === 20 && Rm.total.flyer.down === 152 && Rm.total.flyer.rammed === 1);
const fell = (a) => rr(R({ x: { [a]: { fell: 8 } } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rv = T.reading(W().slice(0, -1));
ok("a fallen arm VOIDs what reads it: PD 1, 2, 5 and 6, PDFREE 1, 2 and 6, FLYER 1, 3, 5 and 6, FLYERFREE 1, 3 and 6, GFLYER 1, 4, 5 and 6, GFLYERFREE 1, 4 and 6, the NET setups 7; seven fallen VOID nothing; a missing fight VOIDs everything", J(["pd-beam", "pdfree-mixed", "flyer-mixed", "flyerfree-beam", "gflyer-beam", "gflyerfree-head-on", "pdnet-beam", "pdnetfree-stern", "flyernet-beam", "flyernetfree-mixed", "gflyernet-stern", "gflyernetfree-head-on"].map(fell)) === J(["1256", "126", "1356", "136", "1456", "146", "7", "7", "7", "7", "7", "7"]) &&
    R({ x: { "pd-beam": { fell: 7 } } }).unflyable.length === 0 && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberApartPilots.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
