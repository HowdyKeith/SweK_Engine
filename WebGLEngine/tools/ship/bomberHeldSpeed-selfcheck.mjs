// WebGLEngine/tools/ship/bomberHeldSpeed-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberHeldSpeed.mjs (docs/BOMBER-HELD-SPEED.md). Run: node tools/ship/bomberHeldSpeed-selfcheck.mjs (~5 s in four threads; seed 15 and practice seed 21 only, no seed of the round).
// SABOTAGED 2026-12-24, before any fight of the round, each restored after:
//   P1 a used seed                                     -> 1 red (the arms row)
//   P2 the amount fixed in both                        -> 2 red (seed 15, practice seed 21)
//   P3 the amount adjusted in both                     -> 2 red (seed 15, practice seed 21)
//   P4 nothing added                                   -> 3 red (the correction row, seed 15, practice seed 21)
//   P5 7 m/s more                                      -> 4 red (the arms row, the correction row, seed 15, practice seed 21)
//   P6 adjusted twice as fast                          -> 3 red (the arms row, seed 15, practice seed 21)
//   P7 up to 40                                        -> 2 red (the arms row, the correction row)
//   P8 lowered while it is too slow                    -> 3 red (the correction row, seed 15, practice seed 21)
//   P9 the speed over the ground                       -> 1 red (the correction row)
//   P10 a tick of a sixtieth                           -> 3 red (the correction row, seed 15, practice seed 21)
//   P11 the amount below nothing                       -> 1 red (the correction row)
//   P12 the wind not passed on                         -> 1 red (the correction row)
//   P13 one memory for every fight                     -> 2 red (the correction row, seed 15)
//   P14 the pilot trained to fly, not to fight         -> 2 red (seed 15, practice seed 21)
//   P15 the wrap not handed on                         -> 2 red (seed 15, practice seed 21)
//   P16 the GPU Brain trained to fly in the autopilot's place -> 1 red (seed 15)
//   P17 engines not told                               -> 1 red (practice seed 21)
//   P18 the speed at the end, not over the fight       -> 2 red (seed 15, practice seed 21)
//   P19 when it fell not told                          -> 2 red (seed 15, practice seed 21)
//   P20 how far it strayed, on the ground too          -> 2 red (seed 15, practice seed 21)
//   P21 3 spared                                       -> 2 red (the arms row, the readings row)
//   P22 fair with 11                                   -> 3 red (the arms row, the readings row, the rammed row)
//   P23 fair from 127 in all                           -> 2 red (the arms row, the readings row)
//   P24 fair to 385 in all                             -> 2 red (the arms row, the readings row)
//   P25 near enough at 49                              -> 2 red (the arms row, the readings row)
//   P26 11 fallen are enough                           -> 2 red (the arms row, the readings row)
//   P27 8 in 10 are enough                             -> 1 red (the readings row)
//   P28 survivors not asked about                      -> 2 red (the readings row, the rammed row)
//   P29 a rammed bomber fell                           -> 1 red (the rammed row)
//   P30 a bomber that touches down did not fall        -> 1 red (the readings row)
//   P31 the engines of the ones shot down counted      -> 1 red (the readings row)
//   P32 none fallen read as the lost engine            -> 1 red (the readings row)
//   P33 fair read on the trainers only                 -> 2 red (the readings row, the rammed row)
//   P34 near read on the jets only                     -> 1 red (the readings row)
//   P35 reading 1 on the fixed amount                  -> 2 red (the readings row, the rammed row)
//   P36 a missing fight not noticed                    -> 1 red (the missing-fight row)
//   P37 a share dropped                                -> 1 red (the arms row)
//   P38 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   All thirty-eight went red the first time.
// SABOTAGED 2026-12-24 (the correction moved to brain/bomberHoldSpeed.mjs and the page took it; P4 to P13 were made in the tool, where it was then), on temporary copies: E1 held at a fixed amount 3 | E2 asking changes the amount 4 |
//   E3 asked without the amount 1 | E4 asked before the amount is adjusted 3.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberHeldSpeed.mjs";
import * as HS from "../../brain/bomberHoldSpeed.mjs";
import * as OP from "./bomberOwnPilots.mjs";
import * as NP from "./bomberNarrowPasses.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import { GUIDE } from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["beam", "stern", "head-on", "mixed"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the fights built by hand, not through the tool: the pilot and the gunners' network from their files, the sight's, the jets' and the correction's numbers written out; each call is a new pilot, with its own memory
const FLY = PF.pilotFor(W32("pilotDogfightWeightsDefault.json")), OWN = { pd: () => undefined, fixed: () => (s, t, w) => FLY(s, { heading: t.heading, altitude: t.altitude, airspeed: t.airspeed + 8 }, w),
    held: () => { let up = 8; return (s, t, w) => { up += 0.1 * (t.airspeed - Math.hypot(s.vel[0] - w[0], s.vel[1] - w[1], s.vel[2] - w[2])) * (1 / 30); if (up < 0) up = 0; if (up > 20) up = 20; return FLY(s, { heading: t.heading, altitude: t.altitude, airspeed: t.airspeed + up }, w); }; } };
const network = { module: SG, weights: W32("bomberSeatGunnerWeights.json") }, GREEN = { delay: 0.6, sigma: 0.06, observe: { window: 0.5, sigmaRange: 0.02 }, fullLead: true }, FAR = { ...GREEN, observe: { window: 1.5, sigmaRange: 0.02 }, maxRange: 900 };
const of = (a) => { const c = a.crafts[0], z = c.state.pos[2]; let far = 0, end = null; const V = []; while (!a.done) { A.stepArena(a); if (c.status === "airborne") { far = Math.max(far, Math.abs(c.state.pos[2] - z)); V.push(Math.hypot(...c.state.vel)); } else if (end === null) end = a.t; } const t = BF.tally(a); return J([c.status, end, Math.round(far), Number((V.reduce((q, v) => q + v, 0) / V.length).toFixed(1)), t.bomber.enginesRunning, a.crafts.slice(1).map((q) => q.status), t.hitsOnBomber, t.bomber.hitsDealt, t.bomber.seatRounds, a.i]); }, ends = (f) => J([f.bomber, f.endAt, f.stray, f.speed, f.engines, f.fighters, f.hits, f.landed, f.fired, f.tick]);
const open = (seed, k, bomberPilot) => { const b = BF.build(seed, k, { fighters: 3, gunners: GREEN, network, seconds: 240, pilot: FLY, bomberPilot }); b.arena.crafts.slice(1).forEach((c) => { c.guide = { ...GUIDE, alphaTrim: true }; }); KA.wrapTrainers(b.arena); return of(b.arena); };
const jets = (seed, k, bomberPilot) => { const b = BF.build(seed, k, { fighterClass: "jet", fighters: 2, gunners: FAR, network, seconds: 300, bomberPilot }); b.arena.crafts.slice(1).forEach((c) => { c.guide = { ...c.guide, leadTime: 2, alphaTrimBank: true }; }); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); return of(b.arena); };
// every setup is flown from two of its four starts, in turn, by the tool and by hand, and the practice fight that takes an engine as well; every fight is its own, so four threads share them, dealt a step on in every four
const BUILT = T.ARMS.filter((a) => { const S = T.ARM_SPECS[a]; return (Object.keys(T.SETUPS).indexOf(S.setup) + KINDS.indexOf(S.kind)) % 2 === 0; }), ONE = ["fixed-open-mixed", "held-open-mixed"];
const JOBS = [...ONE.map((a) => [21, a]), ...BUILT.map((a) => [15, a])].flatMap(([s, a]) => [["fly", s, a], ["hand", s, a]]), THREADS = 4, FLYJOB = { fly: (s, a) => T.flyArm(s, a), hand: (s, a) => { const S = T.ARM_SPECS[a]; return (S.fight === "open" ? open : jets)(s, S.kind, OWN[S.pilot]()); } };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, s, a], i) => ((i + Math.floor(i / THREADS)) % THREADS === workerData ? [[`${f} ${s} ${a}`, FLYJOB[f](s, a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, s, a) => { const v = flown.get(`${f} ${s} ${a}`); if (!v) throw new Error(`not flown: ${f} ${s} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-HELD-SPEED.md"), "utf8").replace(/\s+/g, " "), PS = ["pd", "fixed", "held"];
ok("!! seeds 13701-13828, above every earlier bomber round's; three pilots x two fights x four starts, as registered; the shares are the seeds, each once; 8 m/s more, a tenth of the shortfall a second, 0 to 20; 12 each way and 128 to 384 in all, 2 spared, 48 near enough, 12 fallen, four engines",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 13701 + i)) && Math.max(...NP.SEEDS, ...OP.SEEDS) < T.SEEDS[0] && J(T.ARMS) === J(PS.flatMap((p) => ["open", "jets"].flatMap((f) => KINDS.map((k) => `${p}-${f}-${k}`)))) && Object.entries(T.SETUPS).every(([k, s]) => k === `${s.pilot}-${s.fight}`) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J([HS.START, HS.RATE, HS.MOST, HS.TICK]) === J([8, 0.1, 20, 1 / 30]) && T.LEAST === 12 && J(T.TOTAL) === J([128, 384]) && J([T.SPARED, T.NEAR, T.SOME, T.ENGINES]) === J([2, 48, 12, 4]) && path.basename(T.OUT) === "bomber-held-speed.json");
ok("the registration says the same", /Fresh seeds 13701-13828 \(128\)\. 24 arms, 3072 fights/.test(N) && /at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all/.test(N) && /asked for 8 m\/s more than the bomber is told, in the pilot's own metres/.test(N) && /30 times a second, by 0\.1 of the shortfall in speed per second, between 0 and 20 m\/s/.test(N) && /if at most 2 of HELD's 1024 bombers fall/.test(N) && /"\*\*A FAIR FIGHT\*\*" if HELD is fair in OPEN and in JETS/.test(N) && /within 48 of 512 of PD's/.test(N) && /if at least 12 of FIXED's 1024 bombers fall/.test(N) && /at least 9 in 10 of FIXED's fallen bombers had fewer than four engines left/.test(N) && /\*\*fell\*\* is on the ground without being shot down\. Falling is what is read here and voids nothing/.test(N));
// the correction by itself: a pilot that answers what it was asked
const echo = (s, t, w) => ({ ...t, w }), at = (v) => ({ vel: [v, 0, 0] }), told = { heading: 1, altitude: 500, airspeed: 30 }, last = (p, v, n, w) => { let r; for (let i = 0; i < n; i++) r = p(at(v), told, w); return r; }, near = (a, b) => Math.abs(a - b) < 1e-9;
const h1 = HS.askMore(echo, { rate: 0.1 }), h2 = HS.askMore(echo, { rate: 0.1 }), first = last(h1, 28, 30), second = last(h2, 30, 1);
ok("!! the correction: 2 m/s too slow for a second asks for 0.2 more than the 8 it starts with, 2 too fast for 0.2 less; it stops at 20 and at 0; the speed is the one through the air; a fixed amount stays 8; the heading and the height are passed on; each fight's pilot has its own memory",
    near(first.airspeed, 38.2) && first.heading === 1 && first.altitude === 500 && near(second.airspeed, 38) && near(last(HS.askMore(echo, { rate: 0.1 }), 32, 30).airspeed, 37.8) && last(HS.askMore(echo, { rate: 0.1 }), 0, 3000).airspeed === 50 && last(HS.askMore(echo, { rate: 0.1 }), 90, 3000).airspeed === 30 && near(last(HS.askMore(echo, { rate: 0.1 }), 33, 30, [5, 0, 0]).airspeed, 38.2) && J(last(HS.askMore(echo), 10, 300, [5, 0, 0])) === J({ heading: 1, altitude: 500, airspeed: 38, w: [5, 0, 0] }), J([first.airspeed, second.airspeed]));
// 2026-12-24 (Keith: "Make all three"): the correction moved to brain/bomberHoldSpeed.mjs, which the page loads; this gate is that module's too
const page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), h3 = HS.holdSpeed(echo), was = h3.asked(told).airspeed, [saw, saw2] = [h3.asked(told).airspeed, last(h3, 28, 30).airspeed], now = h3.asked(told);
ok("!! brain/bomberHoldSpeed.mjs: holdSpeed is the correction adjusted at that rate; asked() is what the pilot would be asked for now, and asking it changes nothing; bomber.html flies the bomber so when the fruit fly trained to fight is picked for it, a new one each fight, and its brain window shows what that pilot is asked",
    was === 38 && saw === 38 && near(saw2, 38.2) && near(now.airspeed, 38.2) && now.heading === 1 && now.altitude === 500 && near(h3.asked({ ...told, airspeed: 40 }).airspeed, 48.2) && near(last(HS.holdSpeed(echo), 28, 1).airspeed, 38 + 0.2 / 30) &&
    /import \* as HS from "\/brain\/bomberHoldSpeed\.mjs";/.test(page) && /const SPEED_HELD = "dogfight",/.test(page) && /held = bomber && c\.id === SPEED_HELD, fly = c\.policy\.pilotFor\(w\);\s+return \{ id: c\.id, fn: held \? HS\.holdSpeed\(fly\) : fly,/.test(page) && /tg = p\.fn && p\.fn\.asked \? p\.fn\.asked\(own\) : own,/.test(page), J([was, saw2, now.airspeed]));
const all = BUILT.map((a) => got("fly", 15, a)), show = (f) => `${f.arm}:${f.bomber}:${f.fighters.map((s) => s[0]).join("")}:${f.stray}:${f.speed}:${f.engines}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`;
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): every setup is the page's fight built by hand, from two starts each, the pilots written out; the ends, how far the bomber strayed, its speed, its engines, the hits, the hits landed and the rounds fired as written",
    BUILT.length === 12 && KINDS.every((k) => BUILT.some((a) => a.endsWith(k))) && Object.keys(T.SETUPS).every((q) => BUILT.filter((a) => T.ARM_SPECS[a].setup === q).length === 2) && BUILT.every((a) => ends(got("fly", 15, a)) === got("hand", 15, a)) && J(all.map(show)) === J("pd-open-beam:airborne:ddd:1:43.3:4:17:60:2269:986 pd-open-head-on:airborne:ddd:1:43.3:4:11:60:2671:3605 pd-jets-stern:airborne:dd:1:43.3:4:41:41:947:576 pd-jets-mixed:airborne:dd:1:43.3:4:42:41:2431:3260 fixed-open-beam:airborne:ddd:2:44.4:4:24:60:2321:1014 fixed-open-head-on:destroyed:dad:2:45.3:4:60:45:2952:5780 fixed-jets-stern:airborne:dd:2:44:4:42:40:933:576 fixed-jets-mixed:airborne:dd:2:44.3:4:42:40:1344:804 held-open-beam:airborne:ddd:2:43.6:4:28:60:2275:990 held-open-head-on:airborne:ddd:2:43.3:4:14:60:2906:3650 held-jets-stern:airborne:dd:2:43.8:4:42:40:930:575 held-jets-mixed:airborne:dd:2:43.3:4:45:41:2424:3260".split(" ")), J(all.map((f) => f.tick)));
const [Fx, Hd] = ONE.map((a) => got("fly", 21, a));
ok("!! practice seed 21, the mixed attack: an engine is shot out of both bombers; asked for a fixed amount the pilot flies its bomber into the ground at 131.0 s, 13 hits on it; adjusted, it keeps its height to 3 m until it is shot down at 60.1 s; both as built by hand",
    ONE.every((a) => ends(got("fly", 21, a)) === got("hand", 21, a)) && J([Fx.bomber, Fx.engines, Fx.hits, Fx.stray, Fx.endAt.toFixed(1)]) === J(["crashed", 3, 13, 497, "131.0"]) && J([Hd.bomber, Hd.engines, Hd.hits, Hd.stray, Hd.endAt.toFixed(1)]) === J(["destroyed", 3, 60, 3, "60.1"]), J([show(Fx), show(Hd)]));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell, short (of the fallen, with three engines) }
const D0 = { "pd-open": [44, 44, 44, 44], "pd-jets": [84, 84, 84, 84], "fixed-open": [5, 5, 5, 5], "fixed-jets": [0, 0, 0, 0], "held-open": [12, 40, 40, 36], "held-jets": [116, 116, 116, 36] }, X0 = { "held-open-beam": { fell: 1 }, "held-jets-mixed": { fell: 1 }, "fixed-open-mixed": { fell: 6, short: 6 }, "fixed-jets-head-on": { fell: 6, short: 5 } };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[KINDS.indexOf(S.kind)], { rammed = 0, fell = 0, short = 0 } = x[arm] ?? X0[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const j = i - d - rammed, bomber = i < d ? "destroyed" : j < 0 ? "collided" : j < fell ? (j % 2 ? "touchdown" : "crashed") : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20 + i, stray: i, speed: 40 + i, engines: j >= 0 && j < short ? 3 : bomber === "destroyed" ? 2 : 4, fighters: ["airborne", "collided"], hits: 3, landed: 2, fired: 9, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (...a) => T.reading(W(...a)), Y = ["HELD KEEPS THE BOMBER UP", "A FAIR FIGHT", "THE AUTOPILOT'S FIGHT, NEAR ENOUGH", "A FIXED AMOUNT IS NOT ENOUGH", "IT IS THE LOST ENGINE"], tens = (short) => ({ "fixed-open-beam": { fell: 10, short: 10 }, "fixed-jets-stern": { fell: 10, short: short - 10 }, "fixed-open-mixed": {}, "fixed-jets-head-on": {} });
const Ry = R(), Rn = R({ "held-open": [11, 40, 40, 36], "held-jets": [116, 117, 116, 36] }, { "held-open-beam": { fell: 2 }, "fixed-jets-head-on": { fell: 5, short: 3 } }), R0 = R({}, { "fixed-open-mixed": {}, "fixed-jets-head-on": {} });
ok("the readings: 2 fallen, 12 down and 12 surviving, 128 and 384 in all, 48 either way, 12 fallen and 9 in 10 of them an engine short name all five; one past each says what fails and by how much; with none fallen there is nothing to read in the fifth",
    J(rr(Ry)) === J(Y) && Ry.fell.held === 2 && Ry.fell.fixed === 12 && Ry.short === 11 && Ry.total["held-open"].down === 128 && Ry.total["held-jets"].down === 384 && Ry.total["pd-open"].down === 176 && J(Ry.per["fixed-open-mixed"].fellAt) === J([25, 30]) && Ry.per["fixed-jets-head-on"].short === 5 && Ry.per["pd-open-beam"].fellAt === null && Ry.per["pd-open-beam"].medianStray === 63.5 && Ry.per["pd-open-beam"].mostStray === 127 && Ry.per["pd-open-beam"].medianSpeed === 103.5 && Ry.per["pd-open-beam"].medianS === 93.5 && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rn)) === J(["NOT SHOWN (3 of 1024 fall)", "NOT SHOWN (open beam: 11 down; open 127 down in all; jets stern: 11 survive; jets 385 down in all)", "NOT SHOWN (open: 127 down, 176 with the autopilot, of 512; jets: 385 down, 336 with the autopilot, of 512)", "NOT SHOWN (11 of 1024 fall)", "NOT SHOWN (9 of the 11 that fell)"]) &&
    J(rr(R0).slice(3)) === J(["NOT SHOWN (0 of 1024 fall)", "NOTHING TO READ"]) && R({}, tens(18)).r5 === Y[4] && R({}, tens(17)).r5 === "NOT SHOWN (17 of the 20 that fell)", J([Ry, Rn, R0].map(rr)));
const Rm = R({}, { "held-jets-stern": { rammed: 1 } }), Rf = R({}, { "held-jets-stern": { fell: 1 }, "held-open-beam": {} });
ok("!! a rammed bomber and a fallen one are neither down nor survivors: one of either from behind leaves 11 survivors there, and a rammed one has not fallen", [Rm, Rf].every((r) => r.r2 === "NOT SHOWN (jets stern: 11 survive)" && r.total["held-jets"].down === 384) && Rm.fell.held === 2 && Rm.total["held-jets"].rammed === 1 && Rf.fell.held === 2 && Rf.r1 === Y[0]);
const Rv = T.reading(W().slice(0, -1)), src = noComments(fs.readFileSync(path.join(HERE, "bomberHeldSpeed.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.flyArm(15, "held-open-bow"); return null; } catch (e) { return e.message; } })();
ok("a missing fight VOIDs everything, and falling voids nothing", !Rv.valid && rr(Rv).every((x) => x === "VOID") && rr(R({}, { "pd-open-beam": { fell: 40 } })).every((x) => !x.startsWith("VOID")));
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm held-open-bow/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))) && JOBS.every(([, s]) => !T.SEEDS.includes(s)));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
