// WebGLEngine/tools/ship/bomberShipSights-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberShipSights.mjs (docs/BOMBER-SHIP-SIGHTS.md). Run: node tools/ship/bomberShipSights-selfcheck.mjs (~6.5 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-25, before any fight of the round, on temporary copies removed after:
//   S1   a used seed                                          -> 1 (the setups row)
//   S2   the hands changed over                               -> 1 (seed 15)
//   S3   the two pilots changed over                          -> 1 (seed 15)
//   S4   the pilot trained only to fly                        -> 1 (seed 15)
//   S5   four where five are registered                       -> 1 (the setups row)
//   S6   today's jets at the wrong sight                      -> 1 (the setups row)
//   S7   a pair the wrong way round                           -> 1 (the setups row)
//   S8   one attacker fewer                                   -> 2 (the setups row, seed 15)
//   S9   one sight sharper                                    -> 1 (seed 15)
//   S10  the gunners without their lead                       -> 1 (seed 15)
//   S11  jets met from 450 m                                  -> 1 (seed 15)
//   S12  jets watched as the sight does                       -> 1 (seed 15)
//   S13  the jets' aim in a turn as it was                    -> 1 (seed 15)
//   S14  no line-up for the jets                              -> 1 (seed 15)
//   S15  jets for 240 s                                       -> 1 (seed 15)
//   S16  trainers for 200 s                                   -> 2 (the setups row, seed 15)
//   S17  the trim for the GPU Brain's on the beam too         -> 1 (seed 15)
//   S18  no trim for any on the beam                          -> 1 (seed 15)
//   S19  no trim for the GPU Brain's                          -> 1 (seed 15)
//   S20  not kept apart                                       -> 1 (seed 15)
//   S21  no sharper turn                                      -> 1 (seed 15)
//   S22  the sharper turn for the GPU Brain's too             -> 1 (seed 15)
//   S23  no network in the seats                              -> 1 (seed 15)
//   S24  fair with 23                                         -> 3 (the setups row, the readings, the rammed row)
//   S25  fair from 255 in all                                 -> 2 (the setups row, the readings)
//   S26  fair to 769 in all                                   -> 2 (the setups row, the readings)
//   S27  unflyable past 16                                    -> 2 (the setups row, the rammed row)
//   S28  survivors not asked about                            -> 2 (the readings, the rammed row)
//   S29  a rammed bomber counted down                         -> 1 (the rammed row)
//   S30  a fallen one counted a survivor                      -> 1 (the rammed row)
//   S31  reading 1 without its last                           -> 1 (the readings)
//   S32  reading 2 on the new numbers                         -> 2 (the readings, the rammed row)
//   S33  reading 2 when one is fair                           -> 1 (the readings)
//   S34  reading 4 on the fruit fly's hand only               -> 1 (the rammed row)
//   S35  reading 5 the other way                              -> 1 (the readings)
//   S36  reading 5 more, not as many                          -> 1 (the readings)
//   S37  a new number offered where today's is fair too       -> 2 (the readings, the rammed row)
//   S38  a new number offered where today's is VOID           -> 1 (the rammed row)
//   S39  a new number offered unfair                          -> 2 (the readings, the rammed row)
//   S40  a missing fight not noticed                          -> 1 (the rammed row)
//   S41  a fight counted twice besides                        -> 1 (the rammed row)
//   S42  a share dropped                                      -> 1 (the setups row)
//   S43  the refusal to fly twice commented out               -> 1 (the refusal row)
//   S44  the hits landed and the rounds fired changed over    -> 1 (seed 15)
//   S45  survivors among the attackers counted lost           -> 1 (the report)
//   S46  the end taken at the last tick                       -> 0 red: the same number, since a fight is over on the tick the bomber goes
//   S47  half the seeds                                       -> 4 (the setups row, the readings, the report, the rammed row)
//   S48  reading 3 on the three jets                          -> 2 (the readings, the rammed row)
//   S49  reading 3 on regular only                            -> 1 (the readings)
//   S50  the three jets never offered                         -> 2 (the readings, the rammed row)
//   S51  the jets' close pair counted among the seven         -> 1 (the readings)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberShipSights.mjs";
import * as SS from "./bomberSharperSights.mjs";
import * as JC from "./bomberJet3Confirm.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as SP from "../../brain/bomberSharpPass.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import { GUIDE } from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["beam", "stern", "head-on", "mixed"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the setups as registered, written out here: the hand, the attackers, how many, the sight; the new and today's in turn, seven pairs, then the jets' two, then the two at middle
const PLAN = { "sf-fly4-middle": ["SF", "fly", 4, "middle"], "sf-fly3-middle": ["SF", "fly", 3, "middle"], "sf-gpu5-middle": ["SF", "gpu", 5, "middle"], "sf-gpu3-middle": ["SF", "gpu", 3, "middle"], "sf-fly5-regular": ["SF", "fly", 5, "regular"], "sf-fly3-regular": ["SF", "fly", 3, "regular"],
    "sf-fly5-ace": ["SF", "fly", 5, "ace"], "sf-fly3-ace": ["SF", "fly", 3, "ace"], "sg-fly5-middle": ["SG", "fly", 5, "middle"], "sg-fly3-middle": ["SG", "fly", 3, "middle"], "sg-gpu5-middle": ["SG", "gpu", 5, "middle"], "sg-gpu3-middle": ["SG", "gpu", 3, "middle"],
    "sg-jet3-regular": ["SG", "jet", 3, "regular"], "sg-jet2-regular": ["SG", "jet", 2, "regular"], "sf-jet3-regular": ["SF", "jet", 3, "regular"], "sf-jet2-regular": ["SF", "jet", 2, "regular"], "sf-jet3-ace": ["SF", "jet", 3, "ace"], "sf-jet2-ace": ["SF", "jet", 2, "ace"], "sf-jet2-middle": ["SF", "jet", 2, "middle"], "sg-jet2-middle": ["SG", "jet", 2, "middle"] };
// the fights built by hand, not through the tool: the pilots' and the gunners' networks from their files, the sights' and the aims' numbers written out
const HAND = { SF: { module: SG, weights: W32("seatGunnerWeightsDefault.json") }, SG: { module: MG, weights: W32("seatGunnerMlpWeightsDefault.json") } }, PILOT = { fly: PF.pilotFor(W32("pilotDogfightWeightsDefault.json")), gpu: MF.pilotFor(W32("pilotDogfightMlpWeightsDefault.json")) };
const SIGHT = { middle: [0.5, 0.045, 0.55, 0.015], regular: [0.4, 0.03, 0.6, 0.01], ace: [0.25, 0.012, 0.6, 0.004] };
const byHand = (seed, s, k) => {
    const [h, by, n, g] = PLAN[s], [delay, sigma, window, sigmaRange] = SIGHT[g], jet = by === "jet", gunners = { delay, sigma, observe: { window: jet ? 1.5 : window, sigmaRange }, fullLead: true, ...(jet ? { maxRange: 900 } : {}) };
    const b = BF.build(seed, k, { fighters: n, gunners, network: HAND[h], ...(jet ? { fighterClass: "jet", seconds: 300 } : { fighterClass: "trainer", seconds: 240, pilot: PILOT[by] }) }), a = b.arena, B = a.crafts[0], F = a.crafts.slice(1); let end = null;
    F.forEach((c, i) => { c.guide = jet ? { ...c.guide, leadTime: 2, alphaTrimBank: true } : by === "gpu" && b.scenario.fighters[i].kind === "beam" ? { ...GUIDE } : { ...GUIDE, alphaTrim: true }; });
    if (jet) JL.wrapPage(a, b.scenario.fighters.map((q) => q.kind)); else { KA.wrapTrainers(a); if (by === "fly") SP.wrapTrainers(a); }
    while (!a.done) { A.stepArena(a); if (end === null && B.status !== "airborne") end = a.t; }
    const t = BF.tally(a); return J([B.status, end, F.map((q) => q.status), t.hitsOnBomber, t.bomber.hitsDealt, t.bomber.seatRounds, a.i]);
};
const ends = (f) => J([f.bomber, f.endAt, f.fighters, f.hits, f.landed, f.fired, f.tick]);
// on seed 15 every setup from one start, each in turn, and the GPU Brain's from the beam and mixed besides, where its trainers' guidance differs. Every fight is its own, so four threads share them
const FLOWN = Object.keys(PLAN).flatMap((s, i) => KINDS.filter((k, j) => j === (i + (i >> 2)) % 4 || (PLAN[s][1] === "gpu" && (k === "beam" || k === "mixed"))).map((k) => [s, k]));
const JOBS = FLOWN.flatMap(([s, k]) => [["fly", s, k], ["hand", s, k]]), THREADS = 4, FLYJOB = { fly: (s, k) => T.flyArm(15, `${s}-${k}`), hand: (s, k) => byHand(15, s, k) };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, s, k], i) => ((i + Math.floor(i / THREADS)) % THREADS === workerData ? [[`${f} ${s}-${k}`, FLYJOB[f](s, k)]] : []))); await new Promise((r) => parentPort.once("message", r)); }

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-SHIP-SIGHTS.md"), "utf8").replace(/\s+/g, " "), page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), NAMES = Object.keys(PLAN), NEW = NAMES.slice(0, 14).filter((_, i) => i % 2 === 0), OLD = NAMES.slice(0, 14).filter((_, i) => i % 2), JETS = [["sf-jet3-regular", "sf-jet2-regular"], ["sf-jet3-ace", "sf-jet2-ace"]];
ok("!! seeds 15601-15856, above every earlier bomber round's; the twenty setups as registered, each new number beside today's, from four starts; the shares are the seeds, each once; 240 s; the fairness rule doubled: 24 each way and 256 to 768 in all, unflyable at 16",
    J(T.SEEDS) === J(Array.from({ length: 256 }, (_, i) => 15601 + i)) && Math.max(...SS.SEEDS, ...JC.SEEDS) < T.SEEDS[0] && J(T.PAIRS) === J(NEW.map((s, i) => [s, OLD[i]])) && J(T.JET_PAIRS) === J(JETS) && J(T.MIDDLE_JETS) === J(["sf-jet2-middle", "sg-jet2-middle"]) && J(T.ARMS) === J(NAMES.flatMap((s) => KINDS.map((k) => `${s}-${k}`))) && NAMES.every((s) => { const [h, by, n, g] = PLAN[s]; return J(T.SETUPS[s]) === J({ hand: h.toLowerCase(), by, number: n, sight: g }); }) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J([T.TRAINER_SECONDS, T.LEAST, T.TOTAL, T.UNFLYABLE_AT]) === J([240, 24, [256, 768], 16]) && path.basename(T.OUT) === "bomber-ship-sights.json");
if (J(T.ARMS) !== J(NAMES.flatMap((s) => KINDS.map((k) => `${s}-${k}`)))) { console.log("\n1 FAIL, and nothing below can be asked of other setups"); process.exit(1); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const row = (s, old, b) => { const [h, by, , g] = PLAN[s]; return `| \`${g}\` | ${{ fly: "fruit fly trainers", gpu: "GPU Brain trainers", jet: "jets" }[by]} | ${h === "SF" ? "SHIPFLY" : "SHIPGPU"} | ${b}${s.toUpperCase()}${b} | ${old.toUpperCase()} |`; };
ok("the registration says the same", NEW.every((s, i) => N.includes(row(s, OLD[i], "**"))) && JETS.every(([p, q]) => N.includes(row(p, q, ""))) && N.includes("| `middle` | jets | both | | SF-JET2-MIDDLE, SG-JET2-MIDDLE |") && /Fresh seeds 15601-15856 \(256\)/.test(N) && /80 arms, 20480 fights/.test(N) && /from each start at least 24 of 256 bombers are shot down and at least 24 survive, and in all between 256 and 768 of 1024 are shot down\. A rammed bomber is neither down nor a survivor\. An arm in which 16 or more bombers fall without being shot down is unflyable/.test(N) &&
    /if SF-JET2-REGULAR and SF-JET2-ACE are both fair/.test(N) && /if SF-JET2-MIDDLE and SG-JET2-MIDDLE are both fair/.test(N) && /if at least as many bombers are shot down in SF-FLY5-ACE as in SF-FLY5-REGULAR/.test(N) && /trainers for 240 s with the trim \(but for the GPU Brain's that start on the beam\), kept apart, and the fruit fly's with the sharper turn; jets for 300 s with the page's aim, the line-up, the gunners' reach of 900 m and their watch of 1\.5 s/.test(N));
ok("!! bomber.html has the two hands from these files, and at every one of these sights sent against them the class's own number, three trainers or two jets, until the round was read; since then (Keith, \"Put seven on the page\") its table has the seven that are fair where those are not, and two jets stay elsewhere", /id: "fly",[^\n]*file: "\/brain\/seatGunnerWeightsDefault\.json"/.test(page) && /id: "mlp",[^\n]*file: "\/brain\/seatGunnerMlpWeightsDefault\.json"/.test(page) && /const CLASS_FIGHTERS = Object\.freeze\(\{ jet: 2, trainer: 3 \}\);/.test(page) && /const SHARP_NUMBERS = Object\.freeze\(\{ flybomber: [^\n]*,\n  fly: \{ middle: \{ dogfight: 4, gpuDogfight: 5 \}, regular: \{ dogfight: 5, gpuDogfight: 6 \}, ace: \{ dogfight: 5, gpuDogfight: 6 \} \}, mlp: \{ middle: \{ dogfight: 5, gpuDogfight: 5 \}, regular: \{ jet: 3 \} \} \}\), sharpNumber =/.test(page) &&
    /const JET_REACH = 900;/.test(page) && /const JET_WATCH = 1\.5;/.test(page) && /const TRAINER_SECONDS = 240;/.test(page) && /const JET_SECONDS = 300;/.test(page) && !/flyGunnerAim/.test(page));
const all = FLOWN.map(([s, k]) => flown.get(`fly ${s}-${k}`)), show = (f) => `${f.arm}:${f.bomber}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`;
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): the page's fights built by hand, the networks from their files and the sights' numbers written out; the ends, the hits, the hits landed and the rounds fired as written; a jet fight may last 300 s and a trainer fight 240", FLOWN.length === 26 && FLOWN.every(([s, k]) => ends(flown.get(`fly ${s}-${k}`)) === flown.get(`hand ${s}-${k}`)) && NAMES.every((s) => T.armArena(15, `${s}-stern`).arena.seconds === (PLAN[s][1] === "jet" ? 300 : 240)) && J(all.map(show)) === J("sf-fly4-middle-beam:destroyed:ddda:60:75:2438:1224 sf-fly3-middle-stern:airborne:ddd:0:60:1944:1273 sf-gpu5-middle-beam:airborne:ddddd:0:100:2203:912 sf-gpu5-middle-head-on:destroyed:adadd:60:87:2170:4691 sf-gpu5-middle-mixed:destroyed:addad:60:78:1873:688 sf-gpu3-middle-beam:airborne:ddd:0:60:1868:805 sf-gpu3-middle-mixed:destroyed:add:60:51:1632:688 sf-fly5-regular-stern:airborne:ddddd:0:100:2173:1153 sf-fly3-regular-head-on:airborne:ddd:47:60:2156:1157 sf-fly5-ace-mixed:airborne:ddddd:3:100:2342:864 sf-fly3-ace-beam:airborne:ddd:16:60:2167:934 sg-fly5-middle-head-on:airborne:ddddd:54:101:2539:1016 sg-fly3-middle-mixed:airborne:ddd:3:60:1749:798 sg-gpu5-middle-beam:airborne:ddddd:0:101:1605:900 sg-gpu5-middle-mixed:destroyed:addad:60:83:1354:688 sg-gpu3-middle-beam:airborne:ddd:0:60:1401:830 sg-gpu3-middle-stern:airborne:ddd:56:60:1463:1166 sg-gpu3-middle-mixed:destroyed:add:60:52:1428:688 sg-jet3-regular-mixed:airborne:ddd:54:62:1279:3281 sg-jet2-regular-beam:airborne:dd:24:40:333:595 sf-jet3-regular-stern:airborne:ddd:45:61:957:573 sf-jet2-regular-head-on:destroyed:da:60:37:1085:5691 sf-jet3-ace-beam:airborne:ddd:52:60:1051:648 sf-jet2-ace-stern:airborne:dd:39:40:872:539 sf-jet2-middle-head-on:destroyed:da:60:30:1069:5691 sg-jet2-middle-mixed:destroyed:da:60:26:1041:3297".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell }
const FAIR = [80, 80, 80, 80], POOR = [23, 120, 120, 120], D0 = Object.fromEntries(NAMES.map((s) => [s, OLD.includes(s) ? POOR : FAIR]));
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? ["crashed", "touchdown"][i % 2] : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 11 + i, fighters: [i < 7 ? "destroyed" : "airborne", "collided", "airborne"], hits: 5, landed: 2, fired: 9, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (...a) => T.reading(W(...a)), Y = ["THE SEVEN NEW NUMBERS ARE FAIR FIGHTS", "TODAY'S SEVEN ARE NOT", "TWO JETS SUIT SHIPFLY AT REGULAR AND ACE", "TWO JETS SUIT THE MIDDLE SIGHT", "ACE IS NO BETTER THAN REGULAR FOR SHIPFLY"];
const Ry = R({ "sf-fly4-middle": [24, 24, 24, 184], "sg-jet3-regular": [232, 232, 232, 72], "sg-jet2-middle": [24, 24, 184, 24], "sf-fly3-ace": [64, 64, 64, 63], "sg-jet2-regular": [233, 120, 120, 120], "sg-fly3-middle": [192, 192, 192, 193] }), Rn = R({ "sf-fly4-middle": [24, 24, 24, 183], "sg-jet3-regular": [232, 232, 232, 73], "sf-fly5-ace": [80, 80, 80, 79], "sg-gpu5-middle": [180, 180, 233, 24], "sf-gpu3-middle": FAIR, "sg-jet2-regular": FAIR, "sf-jet2-middle": [23, 120, 120, 120], "sg-jet2-middle": [120, 120, 120, 233], "sf-jet2-ace": [120, 23, 120, 120], "sf-jet3-regular": [80, 80, 233, 80] });
ok("the readings: 24 down and 24 surviving from each start and 256 and 768 in all are fair, one past each is not and is said, setup by setup; seven and seven and two and two and one name all five",
    J(rr(Ry)) === J(Y) && Ry.total["sf-fly4-middle"].down === 256 && Ry.total["sg-jet3-regular"].down === 768 && NEW.every((s) => Ry.each[s] === "FAIR") && J(Ry.could) === J(NEW) && Ry.each["sf-fly3-ace"] === "NOT FAIR (255 down in all)" && Ry.each["sg-fly3-middle"] === "NOT FAIR (769 down in all)" && Ry.each["sg-jet2-regular"] === "NOT FAIR (beam: 23 survive)" && Ry.each["sf-fly3-middle"] === "NOT FAIR (beam: 23 down)" &&
    J(rr(Rn)) === J(["NOT SHOWN (sf-fly4-middle: 255 down in all | sg-gpu5-middle: head-on: 23 survive | sg-jet3-regular: 769 down in all)", "NOT SHOWN (fair: sf-gpu3-middle, sg-jet2-regular)", "NOT SHOWN (sf-jet2-ace: stern: 23 down; sf-jet3-regular: NOT FAIR (head-on: 23 survive), sf-jet3-ace: FAIR)", "NOT SHOWN (sf-jet2-middle: beam: 23 down | sg-jet2-middle: mixed: 23 survive)", "NOT SHOWN (319 down at ace, 320 at regular)"]) && J(Rn.could) === J(["sf-fly5-regular", "sf-fly5-ace", "sg-fly5-middle", "sf-jet3-ace"]), J([Ry, Rn].map(rr)));
const p0 = Ry.per["sf-gpu5-middle-beam"];
ok("the report: the down, the survivors and the rammed, the attackers lost, the hits landed and the rounds fired, and the median length, off the fights", J(p0) === J({ fights: 256, down: 80, survived: 176, rammed: 0, fell: 0, medianS: 157.5, lost: 263, landed: 512, fired: 2304 }) && J(T.report(W())["sf-gpu5-middle-beam"]) === J(p0), J(p0));
const Rr = R({ "sf-fly4-middle": [232, 80, 80, 80], "sg-jet2-middle": [120, 120, 120, 233], "sf-jet2-regular": POOR }, { "sf-fly4-middle-beam": { rammed: 1 } }), voids = (arm, n) => rr(R({}, { [arm]: { fell: n } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rf = R({ "sf-jet2-regular": POOR }, { "sf-fly3-middle-mixed": { fell: 16 }, "sg-fly5-middle-stern": { fell: 16 } }), F0 = W(), Rv = [F0.slice(0, -1), [...F0.slice(0, -1), F0[0]], [...F0, F0[0]], F0.map((f, i) => (i === F0.length - 1 ? { ...f, seed: 21 } : f))].map((F) => T.reading(F));
ok("!! a rammed bomber is neither down nor a survivor, nor is a fallen one; one hand alone fails reading 4 and one sight alone reading 3; sixteen fallen VOID what reads that fight and fifteen do not, and nothing rests on a setup that is VOID; three jets where two are not fair can be offered too; a missing fight VOIDs everything, and so does one counted twice, in its place or besides, and one of another seed",
    Rr.each["sf-fly4-middle"] === "NOT FAIR (beam: 23 survive)" && Rr.total["sf-fly4-middle"].down === 472 && Rr.total["sf-fly4-middle"].rammed === 1 && Rr.r4 === "NOT SHOWN (sg-jet2-middle: mixed: 23 survive)" && Rr.r3 === "NOT SHOWN (sf-jet2-regular: beam: 23 down; sf-jet3-regular: FAIR, sf-jet3-ace: FAIR)" && Rf.per["sf-fly3-middle-mixed"].survived === 120 && voids("sf-fly5-ace-head-on", 16) === "15" && voids("sf-fly5-regular-beam", 16) === "15" && voids("sg-gpu5-middle-mixed", 16) === "1" && voids("sg-jet2-regular-stern", 16) === "2" && voids("sf-jet2-ace-beam", 16) === "3" && voids("sf-jet2-middle-beam", 16) === "4" && voids("sf-fly5-ace-head-on", 15) === "" &&
    Rf.each["sf-fly3-middle"] === "VOID (UNFLYABLE)" && J(Rf.could) === J([...NEW.filter((s) => s !== "sf-fly4-middle" && s !== "sg-fly5-middle"), "sf-jet3-regular"]) && Rv.every((r) => !r.valid && rr(r).every((x) => x === "VOID") && r.could.length === 0));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberShipSights.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.armArena(15, "sf-fly4-middle-bow"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm sf-fly4-middle-bow/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build|byHand)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))) && !T.SEEDS.includes(15));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
