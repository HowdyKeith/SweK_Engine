// WebGLEngine/tools/ship/bomberTrainerSkills-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberTrainerSkills.mjs (docs/BOMBER-TRAINER-SKILLS.md). Run: node tools/ship/bomberTrainerSkills-selfcheck.mjs (~10 s in four threads; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   G1 PDPLAIN with the trim                           -> 2 red (the arms row, seed 15)
//   G2 the trim never taken off                        -> 1 red (seed 15)
//   G3 the GPU Brain's beam starter on the trim        -> 1 red (seed 15)
//   G4 every pilot the autopilot                       -> 1 red (seed 15)
//   G5 the fruit fly trained to fly on the fighter's file -> 2 red (the page row, seed 15)
//   G6 the number of trainers never passed             -> 1 red (seed 15)
//   G7 the skill never passed                          -> 1 red (seed 15)
//   G8 the gunners' lead as it was                     -> 1 red (seed 15)
//   G9 the trainers not kept apart                     -> 1 red (seed 15)
//   G10 90 s                                           -> 2 red (the arms row, seed 15)
//   G11 reading 1 with 127 more                        -> 2 red (the arms row, the readings)
//   G12 reading 1 whichever way                        -> 1 red (the readings)
//   G13 reading 3 with 63 more                         -> 2 red (the arms row, the readings)
//   G14 reading 4 on the fruit fly                     -> 2 red (the readings, the fallen row)
//   G15 reading 2 on the page's trainers               -> 3 red (the readings, the rammed row, the fallen row)
//   G16 reading 5 asking for not fair only             -> 1 red (the readings)
//   G17 reading 6 asking for not fair only             -> 1 red (the readings)
//   G18 reading 6 at 384                               -> 1 red (the readings)
//   G19 reading 1 not voided by PDPLAIN's fallen arm   -> 1 red (the fallen row)
//   G20 fair with 11 each way                          -> 3 red (the arms row, the readings, the rammed row)
//   G21 fair from 127 in all                           -> 2 red (the arms row, the readings)
//   G22 rammed bombers counted as survivors            -> 1 red (the rammed row)
//   G23 a missing fight not noticed                    -> 1 red (the fallen row)
//   G24 a used seed                                    -> 1 red (the arms row)
//   G25 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   G26 the page's trainers without the trim           -> 1 red (the page row)
//   G27 the page's fruit fly trained to fly on another file -> 1 red (the page row)
//   A control copy with nothing broken stayed green. None went 0 red.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberTrainerSkills.mjs";
import * as JS from "./bomberJetSkills.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { GUIDE } from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["beam", "stern", "head-on", "mixed"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the fights built by hand, not through the tool: the pilots from their files, the skills' numbers written out
const FLYER = PF.pilotFor(W32("pilotFlightWeightsDefault.json")), GFLYER = MF.pilotFor(W32("pilotFlightMlpWeightsDefault.json")), FLY = PF.pilotFor(W32("pilotDogfightWeightsDefault.json")), GPU = MF.pilotFor(W32("pilotDogfightMlpWeightsDefault.json"));
const MIDDLE = { delay: 0.5, sigma: 0.045, observe: { window: 0.55, sigmaRange: 0.015 }, fullLead: true }, ACE = { delay: 0.25, sigma: 0.012, observe: { window: 0.6, sigmaRange: 0.004 }, fullLead: true }, TRIM = { ...GUIDE, alphaTrim: true };
const of = (a) => { A.runArena(a); const t = BF.tally(a), F = a.crafts.slice(1); return J([a.crafts[0].status, F.map((c) => c.status), F.reduce((n, c) => n + c.gun.fired, 0), t.hitsOnBomber, t.bomber.seatRounds, a.i]); }, ends = (f) => J([f.bomber, f.fighters, f.shots, f.hits, f.fired, f.tick]);
const hand = (k, fighters, pilot, gunners, guide) => { const b = BF.build(15, k, { fighters, gunners, seconds: 240, ...(pilot ? { pilot } : {}) }); b.arena.crafts.slice(1).forEach((c, i) => { c.guide = guide(b.scenario.fighters[i].kind); }); KA.wrapTrainers(b.arena); return of(b.arena); };
const on = () => TRIM, off = () => GUIDE, HAND = { pd: (k) => hand(k, 3, null, MIDDLE, on), pdplain: (k) => hand(k, 3, null, MIDDLE, off), flyer: (k) => hand(k, 3, FLYER, MIDDLE, on), flyerplain: (k) => hand(k, 3, FLYER, MIDDLE, off), gflyer: (k) => hand(k, 3, GFLYER, MIDDLE, on), gflyerplain: (k) => hand(k, 3, GFLYER, MIDDLE, off),
    ace5: (k) => hand(k, 5, FLY, ACE, on), one: (k) => hand(k, 1, FLY, MIDDLE, on), gone: (k) => hand(k, 1, GPU, MIDDLE, (q) => (q === "beam" ? GUIDE : TRIM)) };
// every fight is its own, so four threads share them; each thread is held until its results are in, then ended
const TWINS = ["beam", "head-on"].flatMap((k) => ["fly", "gpu"].map((n) => `${n} ${k}`)), WRITTEN = { fly: () => PF.pilotFor(PF.handWeights()), gpu: () => MF.pilotFor(MF.handWeights()) };
const JOBS = [...T.ARMS.flatMap((a) => [["fly", a], ["hand", a]]), ...TWINS.map((q) => ["twin", q])], THREADS = 4;
const FLYJOB = { fly: (a) => T.flyArm(15, a), hand: (a) => HAND[T.ARM_SPECS[a].setup](T.ARM_SPECS[a].kind), twin: (q) => { const [n, k] = q.split(" "); return hand(k, 3, WRITTEN[n](), MIDDLE, off); } };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, a], i) => (i % THREADS === workerData ? [[`${f} ${a}`, FLYJOB[f](a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, a) => { const v = flown.get(`${f} ${a}`); if (!v) throw new Error(`not flown: ${f} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-TRAINER-SKILLS.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 11901-12028, above every earlier bomber round's; the nine setups x four starts, as registered; 240 s; the shares are the seeds, each once; unflyable from 8 fallen, 12 each way and 128 to 384 in all, 128 more for silenced and 64 for hurt",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 11901 + i)) && Math.max(...JS.SEEDS) < T.SEEDS[0] && T.ARMS.length === 36 && J(T.ARMS) === J(Object.keys(T.SETUPS).flatMap((s) => KINDS.map((k) => `${s}-${k}`))) &&
    J(Object.entries(T.SETUPS).map(([k, s]) => [k, s.pilot, s.trainers, s.gunners, s.trim].join(" "))) === J(["pd pd 3 middle true", "pdplain pd 3 middle false", "flyer flight 3 middle true", "flyerplain flight 3 middle false", "gflyer gpuFlight 3 middle true", "gflyerplain gpuFlight 3 middle false", "ace5 dogfight 5 ace true", "one dogfight 1 middle true", "gone gpuDogfight 1 middle true"]) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.SECONDS === 240 && T.UNFLYABLE_AT === 8 && T.LEAST === 12 && J(T.TOTAL) === J([128, 384]) && T.SILENCED === 128 && T.HURT === 64 && path.basename(T.OUT) === "bomber-trainer-skills.json");
ok("the registration says the same", /Fresh seeds 11901-12028 \(128\)\. 36 arms, 4608 fights/.test(N) && /at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all/.test(N) && /PDPLAIN downs at least 128 more of 512 bombers than PD\./.test(N) && /if PDPLAIN is fair\./.test(N) && /FLYERPLAIN downs at least 64 more of 512 bombers than FLYER\./.test(N) && /GFLYERPLAIN downs at least 64 more of 512 bombers than GFLYER\./.test(N) &&
    /fewer than 128 of ACE5's 512 bombers go down/.test(N) && /more than 384 of ONE's 512 bombers go down/.test(N) && /if GONE is fair\./.test(N) &&
    ["| **PD** (the page) | PD autopilot | 3 | `middle` | on |", "| **PDPLAIN** | PD autopilot | 3 | `middle` | off |", "| **FLYER** (the page) | fruit fly trained to fly | 3 | `middle` | on |", "| **FLYERPLAIN** | fruit fly trained to fly | 3 | `middle` | off |", "| **GFLYER** (the page) | GPU Brain trained to fly | 3 | `middle` | on |", "| **GFLYERPLAIN** | GPU Brain trained to fly | 3 | `middle` | off |", "| **ACE5** | fruit fly trained to fight | 5 | `ace` | on |", "| **ONE** | fruit fly trained to fight | 1 | `middle` | on |", "| **GONE** | GPU Brain trained to fight | 1 | `middle` | on, but not from the beam, as on the page |"].every((q) => N.includes(q)));
ok("!! the page loads these pilots from these files, and its trim is this trim: its list offers the PD autopilot, the two on hand weights, the two trained to fly and the two trained to fight, and nobody else", J([...page.matchAll(/\{ id: "(\w+)", label: "[^"]*", policy: (?:null|PF|MF)[^}]*?(?:file: "\/brain\/([\w.]+)")?\s*\}/g)].map((m) => [m[1], m[2] ?? null])) === J([["pd", null], ["hand", null], ["flight", T.PILOT_FILES.flight], ["dogfight", T.PILOT_FILES.dogfight], ["gpuHand", null], ["gpuFlight", T.PILOT_FILES.gpuFlight], ["gpuDogfight", T.PILOT_FILES.gpuDogfight]]) &&
    /const TRAINER_GUIDE = Object\.freeze\(\{ \.\.\.GUIDE, alphaTrim: true \}\);/.test(page) && GUIDE.alphaTrim === false && /const TRAINER_SECONDS = 240;/.test(page));
const all = T.ARMS.map((a) => got("fly", a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup from every start is the page's fight built by hand, the pilots from their files and the skills' numbers written out; one trainer mixed is one from behind; the ends, the rounds the trainers fired, the hits landed and the rounds fired as written",
    T.ARMS.every((a) => ends(got("fly", a)) === got("hand", a)) && ["one", "gone"].every((s) => ends(got("fly", `${s}-mixed`)) === ends(got("fly", `${s}-stern`))) && J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.shots}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`)) === J("pd-beam:a:ddd:0:0:60:695:3891 pd-stern:a:ddd:0:0:60:472:2506 pd-head-on:a:ddd:0:0:60:409:6002 pd-mixed:a:ddd:0:0:60:510:2379 pdplain-beam:d:aaa:69:60:31:321:2420 pdplain-stern:a:ddd:28:19:60:450:2506 pdplain-head-on:a:ddd:57:46:60:573:6248 pdplain-mixed:d:add:71:60:50:419:2118 flyer-beam:d:aaa:71:60:25:301:2361 flyer-stern:a:ddd:0:0:60:491:2577 flyer-head-on:a:ddd:0:0:60:578:4370 flyer-mixed:a:ddd:4:4:60:422:2084 flyerplain-beam:d:aaa:60:60:26:276:2118 flyerplain-stern:a:ddd:0:0:60:437:2496 flyerplain-head-on:a:ddd:8:0:60:657:5136 flyerplain-mixed:d:add:66:60:51:400:2241 gflyer-beam:d:aaa:61:60:31:458:3049 gflyer-stern:a:ddd:0:0:60:441:2523 gflyer-head-on:a:ddd:0:0:60:421:2662 gflyer-mixed:a:ddd:7:7:60:500:2304 gflyerplain-beam:d:aaa:62:60:17:240:1842 gflyerplain-stern:a:ddd:0:0:60:482:2583 gflyerplain-head-on:d:add:71:60:58:552:3090 gflyerplain-mixed:d:aad:71:60:38:269:1487 ace5-beam:a:ddddd:6:5:100:649:759 ace5-stern:a:ddddd:0:0:101:510:1135 ace5-head-on:a:ddddd:11:11:104:419:3524 ace5-mixed:a:ddddd:0:0:100:719:771 one-beam:d:a:74:60:6:136:1299 one-stern:d:a:74:60:4:92:1304 one-head-on:d:a:74:60:10:188:2092 one-mixed:d:a:74:60:4:92:1304 gone-beam:d:a:60:60:6:107:1172 gone-stern:d:a:76:60:0:20:709 gone-head-on:d:a:76:60:3:50:4804 gone-mixed:d:a:76:60:0:20:709".split(" ")), J(all.map((f) => f.tick)));
ok("!! the page's two pilots on hand weights fly the PD autopilot's fights to the tick, so that what is flown for it holds for them (from the beam and head-on, seed 15, without the trim)", TWINS.every((q) => got("twin", q) === got("hand", `pdplain-${q.split(" ")[1]}`)), J(TWINS));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell }
const D0 = { pd: [6, 6, 6, 6], pdplain: [12, 116, 12, 12], flyer: [40, 40, 40, 40], flyerplain: [56, 56, 56, 56], gflyer: [10, 20, 30, 40], gflyerplain: [41, 41, 41, 41], ace5: [40, 30, 30, 27], one: [100, 95, 90, 100], gone: [12, 36, 40, 40] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: null, fighters: [i < 7 ? "destroyed" : "airborne", "collided"], shots: 100 + i, hits: 0, landed: 2, fired: 9, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5, r.r6, r.r7], R = (...a) => T.reading(W(...a)), Y = ["THE TRIM SILENCES THE PD AUTOPILOT", "WITHOUT IT MIDDLE GUNNERS SUIT IT", "IT HURTS THE FRUIT FLY TRAINED TO FLY", "AND THE GPU BRAIN TRAINED TO FLY", "ACE GUNNERS STOP FIVE TRAINERS", "ONE FRUIT FLY TRAINER IS TOO MANY FOR MIDDLE GUNNERS", "ONE GPU BRAIN TRAINER SUITS THEM"];
const Ry = R(), Rn = R({ pd: [7, 6, 6, 6], flyer: [41, 40, 40, 40], gflyerplain: [41, 41, 41, 40], ace5: [40, 30, 30, 28], one: [100, 94, 90, 100], gone: [11, 37, 40, 40] }), Rl = R({ pdplain: [12, 117, 12, 12], gone: [32, 32, 32, 31], ace5: [11, 60, 60, 60], one: [120, 80, 80, 80] }), Rb = R({ pd: [100, 100, 100, 100], flyer: [90, 90, 90, 90], gflyer: [90, 90, 90, 90] });
ok("the readings: 128 more, 64 more and 64 more without the trim, 12 down and 12 surviving, fewer than 128 and more than 384 down name all seven; one short of each says what fails and by how much; a trim that helps is not one that hurts; not fair for another reason is not stopped, nor too many",
    J(rr(Ry)) === J(Y) && Ry.total.pd.down === 24 && Ry.total.pdplain.down === 152 && Ry.total.ace5.down === 127 && Ry.total.one.down === 385 && Ry.total.gone.down === 128 && Ry.per["pd-beam"].medianS === 93.5 && Ry.per["pd-beam"].medianShots === 163.5 && Ry.per["pd-beam"].landed === 256 && Ry.per["pd-beam"].shot === 7 && Ry.per["pd-beam"].lostBy.collided === 128 && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rn)) === J(["NOT SHOWN (25 with it, 152 without, of 512)", Y[1], "NOT SHOWN (161 with it, 224 without, of 512)", "NOT SHOWN (100 with it, 163 without, of 512)", "NOT SHOWN (128 of 512 down)", "NOT SHOWN (384 of 512 down)", "NOT SHOWN (beam: 11 down)"]) && Rl.r1 === Y[0] && Rl.r2 === "NOT SHOWN (stern: 11 survive)" && Rl.r7 === "NOT SHOWN (127 down in all)" && Rl.r5 === "NOT SHOWN (191 of 512 down)" && Rl.r6 === "NOT SHOWN (360 of 512 down)" &&
    Rb.r1 === "NOT SHOWN (400 with it, 152 without, of 512)" && Rb.r3 === "NOT SHOWN (360 with it, 224 without, of 512)" && Rb.r4 === "NOT SHOWN (360 with it, 164 without, of 512)", J([Ry, Rn, Rl, Rb].map(rr)));
const Rm = R({}, { "pdplain-stern": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves PDPLAIN 11 survivors there", Rm.r2 === "NOT SHOWN (stern: 11 survive)" && Rm.total.pdplain.down === 152 && Rm.total.pdplain.rammed === 1);
const fell = (a) => rr(R({}, { [a]: { fell: 8 } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rv = T.reading(W().slice(0, -1));
ok("a fallen arm VOIDs what reads it: PD 1, PDPLAIN 1 and 2, FLYER and FLYERPLAIN 3, GFLYER and GFLYERPLAIN 4, ACE5 5, ONE 6, GONE 7; seven fallen VOID nothing; a missing fight VOIDs everything", J(["pd-beam", "pdplain-mixed", "flyer-stern", "flyerplain-beam", "gflyer-beam", "gflyerplain-head-on", "ace5-beam", "one-stern", "gone-beam"].map(fell)) === J(["1", "12", "3", "3", "4", "4", "5", "6", "7"]) &&
    R({}, { "pd-beam": { fell: 7 } }).unflyable.length === 0 && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberTrainerSkills.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
