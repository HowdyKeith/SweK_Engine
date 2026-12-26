// WebGLEngine/tools/ship/bomberSharpPass-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSharpPass.mjs (docs/BOMBER-SHARP-PASS.md). Run: node tools/ship/bomberSharpPass-selfcheck.mjs (~4 s in four threads; seed 15 and practice seed 22 only, no seed of the round).
// SABOTAGED 2026-12-24, before any fight of the round, each restored after:
//   Q1 a used seed                                     -> 1 red (the arms row)
//   Q2 the turn not doubled                            -> 3 red (the arms row, the aim row, seed 15)
//   Q3 a lead of 3 s                                   -> 2 red (the arms row, seed 15)
//   Q4 the lead at all speeds                          -> 1 red (seed 15)
//   Q5 no lead                                         -> 2 red (the arms row, seed 15)
//   Q6 the turn doubled at all speeds                  -> 2 red (the aim row, seed 15)
//   Q7 the turn doubled inside the break too           -> 2 red (the aim row, seed 15)
//   Q8 the turn doubled toward a bomber that is down   -> 1 red (the aim row)
//   Q9 fast from 60 m/s                                -> 2 red (the arms row, the aim row)
//   Q10 the long way round where the heading wraps     -> 1 red (the aim row)
//   Q11 what keeps them apart doubled too              -> 1 red (seed 15)
//   Q12 not kept apart                                 -> 1 red (seed 15)
//   Q13 both aims the page's                           -> 1 red (seed 15)
//   Q14 the page's gunners without their lead          -> 1 red (seed 15)
//   Q15 middle gunners, not regular                    -> 1 red (seed 15)
//   Q16 the rule in the opening fight                  -> 1 red (seed 15)
//   Q17 the pilot trained to fly                       -> 1 red (seed 15)
//   Q18 180 s                                          -> 2 red (the arms row, seed 15)
//   Q19 the first 10 s                                 -> 3 red (the arms row, seed 15, the readings row)
//   Q20 15 more are enough                             -> 2 red (the arms row, the readings row)
//   Q21 fair with 11                                   -> 3 red (the arms row, the readings row, the rammed row)
//   Q22 fair from 127 in all                           -> 2 red (the arms row, the readings row)
//   Q23 fair to 385 in all                             -> 2 red (the arms row, the readings row)
//   Q24 7 more rammed let through                      -> 2 red (the arms row, the readings row)
//   Q25 unflyable past 8                               -> 1 red (the rammed row)
//   Q26 survivors not asked about                      -> 2 red (the readings row, the rammed row)
//   Q27 a rammed bomber counted down                   -> 2 red (the readings row, the rammed row)
//   Q28 the beam not compared                          -> 2 red (the readings row, the rammed row)
//   Q29 from behind not compared                       -> 1 red (the readings row)
//   Q30 the ends compared, not the fights              -> 1 red (the readings row)
//   Q31 rammings of one fight only                     -> 2 red (the readings row, the rammed row)
//   Q32 reading 1 on the opening fight                 -> 1 red (the readings row)
//   Q33 reading 3 on today's aim                       -> 2 red (the readings row, the rammed row)
//   Q34 a missing fight not noticed                    -> 1 red (the rammed row)
//   Q35 a fight counted twice for one missing          -> 1 red (the rammed row)
//   Q36 a share dropped                                -> 1 red (the arms row)
//   Q37 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   Q38 bombers down late counted early                -> 1 red (the readings row)
//   Q39 a fight counted twice besides                  -> 1 red (the rammed row)
//   Q35 got through at first: a fight counted twice was caught, one of another seed was not asked about. It is now, and Q39 was added with it.
// SABOTAGED 2026-12-24 (the aim moved to brain/bomberSharpPass.mjs and the page took it; Q2 to Q11 were made in the tool, where it was then), on temporary copies: D1 a new object where nothing changes 1 | D2 the guide set once, not
//   read afresh 2 | D3 the bomber on it too 1 | D4 the last trainer left off 2 | D5 the page's guide lost 2 | D6 the closing speed the other way 3 | D7 the pilot not on it 2.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "./bomberSharpPass.mjs";
import * as SP from "../../brain/bomberSharpPass.mjs";
import * as SL from "./bomberSmallLead.mjs";
import * as HS from "./bomberHeldSpeed.mjs";
import * as NP from "./bomberNarrowPasses.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as FM from "../../physics/mechanics/flightModel6dof.mjs";
import { GUIDE } from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["beam", "stern", "head-on", "mixed"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the fights built by hand, not through the tool: the pilot and the gunners' network from their files, the sights' and the aim's numbers written out
const FLY = PF.pilotFor(W32("pilotDogfightWeightsDefault.json")), GUNS = { reg: { gunners: { ...BF.GUNNERS.regular, fullLead: true } }, open: { gunners: { delay: 0.6, sigma: 0.06, observe: { window: 0.5, sigmaRange: 0.02 }, fullLead: true }, network: { module: SG, weights: W32("bomberSeatGunnerWeights.json") } } };
const gap = (p, q) => Math.sqrt(p.pos.reduce((n, v, k) => n + (q.pos[k] - v) ** 2, 0)), shut = (p, q) => -p.pos.reduce((n, v, k) => n + (q.pos[k] - v) * (q.vel[k] - p.vel[k]), 0) / gap(p, q);   // the range, and how fast it closes
const byHand = (seed, guns, aim, k) => {
    const b = BF.build(seed, k, { fighters: 3, ...GUNS[guns], seconds: 240, pilot: FLY }), a = b.arena, B = a.crafts[0], F = a.crafts.slice(1); let end = null, first = 0;
    KA.wrapTrainers(a);
    if (aim === "sharp") for (const c of F) { const inner = c.pilot; c.pilot = (s, t, w) => { if (B.status !== "airborne" || !(gap(s, B.state) > 140 && shut(s, B.state) > 70)) return inner(s, t, w); const h = FM.attitude(s).heading; let e = t.heading - h; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI; return inner(s, { heading: h + 2 * e, altitude: t.altitude, airspeed: t.airspeed }, w); }; }
    while (!a.done) { for (const c of F) c.guide = { ...GUIDE, alphaTrim: true, leadTime: aim === "sharp" && shut(c.state, B.state) > 70 ? 2 : 0 }; A.stepArena(a); if (a.t <= 20) first = F[0].hits + F[1].hits + F[2].hits; if (end === null && B.status !== "airborne") end = a.t; }
    const t = BF.tally(a); return J([B.status, end, F.map((q) => q.status), t.hitsOnBomber, first, t.bomber.hitsDealt, t.bomber.seatRounds, a.i].map((v) => (typeof v === "number" ? +v.toFixed(6) : v)));
};
const ends = (f) => J([f.bomber, f.endAt, f.fighters, f.hits, f.early, f.landed, f.fired, f.tick].map((v) => (typeof v === "number" ? +v.toFixed(6) : v)));
// every arm by the tool on seed 15, and by hand from the starts the aim can change and one of the others; two head-on fights of practice seed 22 as well. Every fight is its own, so four threads share them, dealt a step on in every four
const HAND = T.ARMS.filter((a) => { const S = T.ARM_SPECS[a]; return S.kind === "head-on" || S.kind === "mixed" || (S.kind === "beam") === (S.guns === "reg"); }), EXTRA = ["reg-page-head-on", "reg-sharp-head-on"];
const JOBS = [...EXTRA.flatMap((a) => [["fly", 22, a], ["hand", 22, a]]), ...T.ARMS.map((a) => ["fly", 15, a]), ...HAND.map((a) => ["hand", 15, a])], THREADS = 4, FLYJOB = { fly: (s, a) => T.flyArm(s, a), hand: (s, a) => { const S = T.ARM_SPECS[a]; return byHand(s, S.guns, S.aim, S.kind); } };
if (!isMainThread) { parentPort.postMessage(JOBS.flatMap(([f, s, a], i) => ((i + Math.floor(i / THREADS)) % THREADS === workerData ? [[`${f} ${s} ${a}`, FLYJOB[f](s, a)]] : []))); await new Promise((r) => parentPort.once("message", r)); }
const flown = new Map((await Promise.all(Array.from({ length: THREADS }, (_, i) => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: i }); w.on("message", (m) => { done(m); w.terminate(); }); w.on("error", fail); w.on("exit", (c) => fail(new Error(`thread ${i} exited ${c} before its results`))); })))).flat());
const got = (f, s, a) => { const v = flown.get(`${f} ${s} ${a}`); if (!v) throw new Error(`not flown: ${f} ${s} ${a}`); return v; };

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-SHARP-PASS.md"), "utf8").replace(/\s+/g, " "), page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8"));
ok("!! seeds 13901-14028, above every earlier bomber round's; two sets of gunners x two aims x four starts, as registered; the shares are the seeds, each once; 240 s, 70 m/s, 2 s, twice the turn, the first 20 s; 12 each way and 128 to 384 in all, 16 more, 6 rammed, unflyable at 8",
    J(T.SEEDS) === J(Array.from({ length: 128 }, (_, i) => 13901 + i)) && Math.max(...HS.SEEDS, ...NP.SEEDS) < T.SEEDS[0] && J(T.ARMS) === J(["reg", "open"].flatMap((g) => ["page", "sharp"].flatMap((a) => KINDS.map((k) => `${g}-${a}-${k}`)))) && Object.entries(T.SETUPS).every(([k, s]) => k === `${s.guns}-${s.aim}`) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J([T.SECONDS, SP.FAST, SP.LEAD, SP.TURN, T.EARLY]) === J([240, 70, 2, 2, 20]) && J([T.LEAST, T.TOTAL, T.MORE, T.RAMS, T.UNFLYABLE_AT]) === J([12, [128, 384], 16, 6, 8]) && GUIDE.breakRange === 140 && path.basename(T.OUT) === "bomber-sharp-pass.json");
ok("the registration says the same", /Fresh seeds 13901-14028 \(128\)\. 16 arms, 2048 fights/.test(N) && /closes on the bomber faster than 70 m\/s and is more than 140 m from it, `leadTime` is 2 s and its pilot is asked for twice the turn the guidance asks for/.test(N) && /What the trainers do to keep apart is added after, and is not doubled/.test(N) && /SHARP brings down at least 16 more of 128 than PAGE/.test(N) && /if none of the 512 pairs of fights from the beam and from behind differ/.test(N) && /SHARP loses at most 6 more of 256 bombers to collisions than PAGE/.test(N) && /An arm is unflyable with 8 bombers fallen/.test(N) && /at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all/.test(N) && /Two sets of gunners: - \*\*REG:\*\* `regular`, on the hand gunner's rule\. - \*\*OPEN:\*\*/.test(N));
ok("!! the page flies its trainers so: the trim, kept apart, 240 s, three of them, the gunners' lead carried on; and since 2026-12-24 (Keith: \"Make all three\") the fruit fly trained to fight's on this aim, after what keeps them apart, and its brain windows show it", /const TRAINER_GUIDE = Object\.freeze\(\{ \.\.\.GUIDE, alphaTrim: true \}\);/.test(page) && /KA\.wrapTrainers\(arena\);/.test(page) && /const TRAINER_SECONDS = 240;/.test(page) && /const CLASS_FIGHTERS = Object\.freeze\(\{ jet: 2, trainer: 3 \}\);/.test(page) && /KA\.wrapTrainers\(arena\); \}\s+if \(pilots\.f\.id === "dogfight"\) SP\.wrapTrainers\(arena\);/.test(page) && /pilots\.f\.id === "dogfight" \? SP\.askedOf\(c\.state, told, arena\.crafts\[0\]\) : told;/.test(page) && /import \* as SP from "\/brain\/bomberSharpPass\.mjs";/.test(page) && /return g \? \{ \.\.\.g, fullLead: true,/.test(page));
// the aim by itself: a pilot that answers what it was asked, a trainer at the origin flying along +X (heading 0, a right turn is positive) at 50 m/s, and a bomber coming the other way
const S0 = (v = 50, yaw = 0) => ({ pos: [0, 0, 500], vel: [v * Math.cos(yaw), v * Math.sin(yaw), 0], q: [Math.cos(yaw / 2), 0, 0, Math.sin(yaw / 2)], w: [0, 0, 0] }), foe = (x, v = -43, status = "airborne") => ({ status, state: { pos: [x, 0, 500], vel: [v, 0, 0] } }), told = (heading) => ({ heading, altitude: 480, airspeed: 44 }), echo = (s, t, w) => ({ ...t, w }), ask = (B, h, s = S0()) => SP.sharpPilot(echo, B)(s, told(h), "wind"), near = (a, b) => Math.abs(a - b) < 1e-9, back = Math.PI - 0.1, turned = ask({ status: "airborne", state: { pos: [-500, 0, 500], vel: [43, 0, 0] } }, -back, S0(50, -back));
ok("!! the aim: a trainer closing at 93 m/s from 500 m is asked for twice the turn, the short way round where the heading wraps, and for its height and speed as told; at 140 m, closing at 70, or with the bomber down it is asked for what it is told",
    near(ask(foe(500), 0.1).heading, 0.2) && near(ask(foe(500), -0.1).heading, -0.2) && ask(foe(500), 0.1).altitude === 480 && ask(foe(500), 0.1).airspeed === 44 && ask(foe(500), 0.1).w === "wind" && near(turned.heading, back + 0.4) && near(ask(foe(140.1), 0.1).heading, 0.2) && ask(foe(140), 0.1).heading === 0.1 && ask(foe(500, -20), 0.1).heading === 0.1 && near(ask(foe(500, -20.1), 0.1).heading, 0.2) && ask(foe(500, -43, "destroyed"), 0.1).heading === 0.1, J([ask(foe(500), 0.1).heading, turned.heading]));
// 2026-12-24 (Keith: "Make all three"): the aim moved to brain/bomberSharpPass.mjs, which the page loads; this gate is that module's too
const kept = foe(500), t0 = told(0.1), arenaOf = (...x) => { const mk = (px) => ({ guide: { ...GUIDE, alphaTrim: true, tag: px }, pilot: echo, state: { ...S0(), pos: [px, 0, 500] } }), a = { crafts: [{ ...kept, pilot: "bomber's", guide: "bomber's" }, ...x.map(mk)] }; return { a, was: a.crafts.map((c) => c.pilot), out: SP.wrapTrainers(a) }; }, AR = arenaOf(0, 100, 900), [cB, c1, c2, c3] = AR.a.crafts;
const guides = () => [c1, c2, c3].map((c) => [c.guide.leadTime, c.guide.tag, c.guide.alphaTrim]), before = J(guides()); c1.state.vel = [20, 0, 0]; const slowed = J(guides());
ok("!! brain/bomberSharpPass.mjs: askedOf is the guidance's own object when there is nothing to change; wrapTrainers puts every trainer on the turn and on the lead and leaves the bomber's pilot and guide alone; a trainer's guide is its own, with the lead only while it closes fast, read afresh each time; the closing speed is the one the small-lead round measured",
    SP.askedOf(S0(), t0, foe(140)) === t0 && SP.askedOf(S0(), t0, foe(500)) !== t0 && AR.out === AR.a && cB.pilot === "bomber's" && cB.guide === "bomber's" && [c1, c2, c3].every((c, i) => c.pilot !== AR.was[i + 1]) && near(c2.pilot(S0(), told(0.1), 0).heading, 0.2) && before === J([[2, 0, true], [2, 100, true], [0, 900, true]]) && slowed === J([[0, 0, true], [2, 100, true], [0, 900, true]]) &&
    [[S0(), foe(500).state], [S0(40, 1), foe(300, -20).state], [{ ...S0(), pos: [3, 4, 5] }, { pos: [90, -20, 7], vel: [1, 2, 3] }]].every(([p, q]) => SP.closing(p, q) === SL.closing(p, q)) && SP.closing(S0(), S0()) === 0, `${before} then ${slowed}`);
const all = T.ARMS.map((a) => got("fly", 15, a)), show = (f) => `${f.arm}:${f.bomber}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.early}:${f.landed}:${f.fired}:${f.tick}`, X = EXTRA.map((a) => got("fly", 22, a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT), and practice seed 22 head-on: the page's fight and the aim built by hand, the pilot and the gunners' network from their files; the ends, the hits, the ones of the first 20 s, the hits landed and the rounds fired as written; from the beam and from behind the aim changes nothing",
    HAND.length === 12 && HAND.every((a) => ends(got("fly", 15, a)) === got("hand", 15, a)) && EXTRA.every((a) => ends(got("fly", 22, a)) === got("hand", 22, a)) && J(all.map(show)) === J("reg-page-beam:airborne:ddd:30:1:60:548:1401 reg-page-stern:destroyed:aaa:60:0:33:311:1304 reg-page-head-on:airborne:ddd:17:11:60:564:4141 reg-page-mixed:destroyed:add:60:0:58:455:1272 reg-sharp-beam:airborne:ddd:30:1:60:548:1401 reg-sharp-stern:destroyed:aaa:60:0:33:311:1304 reg-sharp-head-on:airborne:ddd:47:47:60:515:1509 reg-sharp-mixed:destroyed:add:60:3:57:456:1266 open-page-beam:airborne:ddd:17:1:60:2269:986 open-page-stern:airborne:ddd:0:0:60:2104:1305 open-page-head-on:airborne:ddd:11:11:60:2671:3605 open-page-mixed:airborne:ddd:0:0:60:2149:872 open-sharp-beam:airborne:ddd:17:1:60:2269:986 open-sharp-stern:airborne:ddd:0:0:60:2104:1305 open-sharp-head-on:airborne:ddd:47:47:60:2782:1248 open-sharp-mixed:airborne:ddd:3:3:60:2161:872".split(" ")) && J(X.map(show)) === J("reg-page-head-on:airborne:ddd:0:0:60:475:6262 reg-sharp-head-on:airborne:ddd:53:53:60:419:4393".split(" ")) && ["reg", "open"].every((g) => ["beam", "stern"].every((k) => ends(got("fly", 15, `${g}-page-${k}`)) === ends(got("fly", 15, `${g}-sharp-${k}`)))), J([...all, ...X].map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell, odd (one fight another tick) }
const D0 = { "reg-page": [116, 116, 100, 36], "reg-sharp": [116, 116, 116, 36], "open-page": [12, 92, 10, 12], "open-sharp": [12, 92, 12, 12] }, X0 = { "open-sharp-head-on": { rammed: 6 } };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[KINDS.indexOf(S.kind)], { rammed = 0, fell = 0, odd = 0 } = x[arm] ?? X0[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? ["crashed", "touchdown"][i % 2] : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 11 + i, fighters: [i < 7 ? "destroyed" : "airborne", "collided", "airborne"], hits: 5, early: 3, landed: 2, fired: 9, tick: 900 + 30 * i + (i === 127 ? odd : 0) }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (...a) => T.reading(W(...a)), Y = ["THE SHARP PASS WINS HEAD-ON", "A FAIR FIGHT AGAINST REGULAR GUNNERS", "THE OPENING FIGHT STAYS FAIR", "IT TOUCHES ONLY HEAD-ON", "IT DOES NOT RAM"];
const Ry = R(), Rn = R({ "reg-page": [116, 116, 100, 38], "reg-sharp": [116, 116, 115, 38], "open-sharp": [12, 92, 11, 12] }, { "open-sharp-head-on": { rammed: 7 }, "reg-sharp-beam": { odd: 1 } }), Rm = R({ "reg-page": [117, 116, 90, 36], "reg-sharp": [117, 116, 106, 36] }, { "open-sharp-stern": { odd: 1 }, "open-page-stern": { odd: 2 }, "reg-sharp-head-on": { rammed: 6 }, "open-sharp-head-on": {} });
ok("the readings: 16 more head-on, 12 down and 12 surviving, 128 and 384 in all, no fight from the beam or behind that differs and 6 more rammed name all five; one past each says what fails and by how much",
    J(rr(Ry)) === J(Y) && Ry.total["reg-sharp"].down === 384 && Ry.total["open-sharp"].down === 128 && J(Ry.rammed) === J({ page: 0, sharp: 6 }) && Ry.differ === 0 && Ry.why["open-page"].length === 2 && Ry.per["reg-page-beam"].downEarly === 10 && Ry.per["reg-page-beam"].early === 384 && Ry.per["reg-page-beam"].hits === 640 && Ry.per["reg-page-beam"].medianS === 93.5 && J(Ry.per["reg-page-beam"].lostBy) === J({ destroyed: 7, collided: 128 }) && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rn)) === J(["NOT SHOWN (115 down against 100)", "NOT SHOWN (385 down in all)", "NOT SHOWN (head-on: 11 down; 127 down in all)", "NOT SHOWN (1 of 512 differ)", "NOT SHOWN (7 rammed against 0)"]) && J(rr(Rm)) === J([Y[0], "NOT SHOWN (beam: 11 survive)", Y[2], "NOT SHOWN (1 of 512 differ)", Y[4]]), J([Ry, Rn, Rm].map(rr)));
const Rr = R({}, { "reg-sharp-head-on": { rammed: 1 } }), voids = (arm, n) => rr(R({}, { ...X0, [arm]: { fell: n } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rv = T.reading(W().slice(0, -1)), Rd = T.reading([...W().slice(0, -1), W()[0]]), Re = T.reading([...W(), W()[0]]), Rx = T.reading(W().map((f, i, F) => (i === F.length - 1 ? { ...f, seed: 21 } : f)));
ok("!! a rammed bomber is neither down nor a survivor; eight fallen VOID what reads that fight and seven do not; a missing fight VOIDs everything, and so does one counted twice, in its place or besides, and one of another seed", Rr.r2 === "NOT SHOWN (head-on: 11 survive)" && Rr.total["reg-sharp"].down === 384 && Rr.total["reg-sharp"].rammed === 1 && voids("reg-page-head-on", 8) === "15" && voids("reg-sharp-mixed", 8) === "2" && voids("open-page-beam", 8) === "4" && voids("open-sharp-head-on", 8) === "35" && voids("open-sharp-head-on", 7) === "" && [Rv, Rd, Re, Rx].every((r) => !r.valid && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberSharpPass.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.flyArm(15, "reg-sharp-bow"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm reg-sharp-bow/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))) && JOBS.every(([, s]) => !T.SEEDS.includes(s)));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
