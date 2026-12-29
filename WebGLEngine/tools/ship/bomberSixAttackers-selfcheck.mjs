// WebGLEngine/tools/ship/bomberSixAttackers-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSixAttackers.mjs (docs/BOMBER-SIX-ATTACKERS.md). Run: node tools/ship/bomberSixAttackers-selfcheck.mjs (~7 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-27, before any fight of the round, on temporary copies removed after; none got through:
//   S1   a used seed                                          -> 1 (the setups row)
//   S2   half the seeds                                       -> 4 (the setups row, the readings, the report, the rammed row)
//   S3   the bomber's two hands changed over                  -> 1 (seed 15)
//   S4   the bomber's hand for the battleship's               -> 1 (seed 15)
//   S5   the two pilots changed over                          -> 1 (seed 15)
//   S6   the pilot trained only to fly                        -> 1 (seed 15)
//   S7   seven, not six                                       -> 1 (the setups row)
//   S8   five before six                                      -> 1 (the setups row)
//   S9   a fight at the wrong sight                           -> 1 (the setups row)
//   S10  one attacker fewer                                   -> 2 (the setups row, seed 15)
//   S11  no more than five                                    -> 1 (seed 15)
//   S12  ace for regular                                      -> 1 (seed 15)
//   S13  the gunners without their lead                       -> 1 (seed 15)
//   S14  trainers for 200 s                                   -> 2 (the setups row, seed 15)
//   S15  the trim for the GPU Brain's on the beam too         -> 1 (seed 15)
//   S16  no trim for any on the beam                          -> 1 (seed 15)
//   S17  not kept apart                                       -> 1 (seed 15)
//   S18  no sharper turn                                      -> 1 (seed 15)
//   S19  the sharper turn for the GPU Brain's too             -> 1 (seed 15)
//   S20  no network in the seats                              -> 1 (seed 15)
//   S21  fair with 23                                         -> 3 (the setups row, the readings, the rammed row)
//   S22  fair from 255 in all                                 -> 2 (the setups row, the readings)
//   S23  fair to 769 in all                                   -> 2 (the setups row, the readings)
//   S24  unflyable past 16                                    -> 2 (the setups row, the rammed row)
//   S25  survivors not asked about                            -> 2 (the readings, the rammed row)
//   S26  a rammed bomber counted down                         -> 1 (the rammed row)
//   S27  a fallen one counted a survivor                      -> 1 (the rammed row)
//   S28  reading 1 on five                                    -> 2 (the readings, the rammed row)
//   S29  reading 2 on six                                     -> 1 (the readings)
//   S30  reading 3 on five                                    -> 1 (the readings)
//   S31  fair only if all are                                 -> 1 (the readings)
//   S32  as near let through                                  -> 1 (the readings)
//   S33  nearer the other way                                 -> 1 (the readings)
//   S34  more, not nearer                                     -> 1 (the readings)
//   S35  even at 500                                          -> 2 (the setups row, the readings)
//   S36  reading 4 without the unflyable rule for five        -> 1 (the rammed row)
//   S37  offered where three are VOID                         -> 1 (the rammed row)
//   S38  offered where three are fair too                     -> 1 (the rammed row)
//   S39  offered unfair                                       -> 2 (the readings, the rammed row)
//   S40  five never offered                                   -> 1 (the readings)
//   S41  a missing fight not noticed                          -> 1 (the rammed row)
//   S42  a fight counted twice besides                        -> 1 (the rammed row)
//   S43  a share dropped                                      -> 1 (the setups row)
//   S44  the refusal to fly twice commented out               -> 1 (the refusal row)
//   S45  hits landed and rounds fired changed over            -> 1 (seed 15)
//   S46  the shot down counted as run into something          -> 1 (the report)
//   S47  survivors counted lost                               -> 1 (the report)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberSixAttackers.mjs";
import * as WS from "./bomberShipSights.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as SP from "../../brain/bomberSharpPass.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import { GUIDE } from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), KINDS = ["beam", "stern", "head-on", "mixed"], W32 = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
// the setups as registered, written out here: the hand, the attackers, how many, the sight; six, five and today's three in turn
const PLAN = { "bf-gpu6-regular": ["BF", "gpu", 6, "regular"], "bf-gpu5-regular": ["BF", "gpu", 5, "regular"], "bf-gpu3-regular": ["BF", "gpu", 3, "regular"], "bf-gpu6-ace": ["BF", "gpu", 6, "ace"], "bf-gpu5-ace": ["BF", "gpu", 5, "ace"], "bf-gpu3-ace": ["BF", "gpu", 3, "ace"],
    "sf-gpu6-regular": ["SF", "gpu", 6, "regular"], "sf-gpu5-regular": ["SF", "gpu", 5, "regular"], "sf-gpu3-regular": ["SF", "gpu", 3, "regular"], "sf-gpu6-ace": ["SF", "gpu", 6, "ace"], "sf-gpu5-ace": ["SF", "gpu", 5, "ace"], "sf-gpu3-ace": ["SF", "gpu", 3, "ace"],
    "bg-fly6-regular": ["BG", "fly", 6, "regular"], "bg-fly5-regular": ["BG", "fly", 5, "regular"], "bg-fly3-regular": ["BG", "fly", 3, "regular"] };
// the fights built by hand, not through the tool: the pilots' and the gunners' networks from their files, the sights' and the aims' numbers written out
const HAND = { BF: { module: SG, weights: W32("bomberSeatGunnerWeights.json") }, BG: { module: MG, weights: W32("bomberSeatGunnerMlpWeights.json") }, SF: { module: SG, weights: W32("seatGunnerWeightsDefault.json") } }, PILOT = { fly: PF.pilotFor(W32("pilotDogfightWeightsDefault.json")), gpu: MF.pilotFor(W32("pilotDogfightMlpWeightsDefault.json")) };
const SIGHT = { regular: [0.4, 0.03, 0.6, 0.01], ace: [0.25, 0.012, 0.6, 0.004] };
const byHand = (seed, s, k) => {
    const [h, by, n, g] = PLAN[s], [delay, sigma, window, sigmaRange] = SIGHT[g];
    const b = BF.build(seed, k, { fighters: n, gunners: { delay, sigma, observe: { window, sigmaRange }, fullLead: true }, network: HAND[h], fighterClass: "trainer", seconds: 240, pilot: PILOT[by] }), a = b.arena, B = a.crafts[0], F = a.crafts.slice(1); let end = null;
    F.forEach((c, i) => { c.guide = by === "gpu" && b.scenario.fighters[i].kind === "beam" ? { ...GUIDE } : { ...GUIDE, alphaTrim: true }; });
    KA.wrapTrainers(a); if (by === "fly") SP.wrapTrainers(a);
    while (!a.done) { A.stepArena(a); if (end === null && B.status !== "airborne") end = a.t; }
    const t = BF.tally(a); return J([B.status, end, F.map((q) => q.status), t.hitsOnBomber, t.bomber.hitsDealt, t.bomber.seatRounds, a.i]);
};
const ends = (f) => J([f.bomber, f.endAt, f.fighters, f.hits, f.landed, f.fired, f.tick]);
// on seed 15 every setup from one start, each in turn, and six of the GPU Brain's from the beam and mixed besides, where its trainers' guidance differs.
const FLOWN = Object.keys(PLAN).flatMap((s, i) => KINDS.filter((k, j) => j === (i + (i >> 2)) % 4 || (PLAN[s][2] === 6 && PLAN[s][1] === "gpu" && (k === "beam" || k === "mixed"))).map((k) => [s, k]));

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-SIX-ATTACKERS.md"), "utf8").replace(/\s+/g, " "), page = noComments(fs.readFileSync(path.join(ENG, "bomber.html"), "utf8")), NAMES = Object.keys(PLAN), [SIX, FIVE, THREE] = [0, 1, 2].map((q) => NAMES.filter((_, i) => i % 3 === q));
ok("!! seeds 15901-16156, above every earlier bomber round's; the fifteen setups as registered, six, five and today's three side by side, from four starts; the shares are the seeds, each once; 240 s; the fairness rule doubled: 24 each way and 256 to 768 in all, unflyable at 16",
    J(T.SEEDS) === J(Array.from({ length: 256 }, (_, i) => 15901 + i)) && Math.max(...WS.SEEDS) < T.SEEDS[0] && J(T.TRIOS) === J(SIX.map((s, i) => [s, FIVE[i], THREE[i]])) && J(T.ARMS) === J(NAMES.flatMap((s) => KINDS.map((k) => `${s}-${k}`))) && NAMES.every((s) => { const [h, by, n, g] = PLAN[s]; return J(T.SETUPS[s]) === J({ hand: h.toLowerCase(), by, number: n, sight: g }); }) &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && J([T.TRAINER_SECONDS, T.LEAST, T.TOTAL, T.UNFLYABLE_AT, T.EVEN]) === J([240, 24, [256, 768], 16, 512]) && path.basename(T.OUT) === "bomber-six-attackers.json");
if (J(T.ARMS) !== J(NAMES.flatMap((s) => KINDS.map((k) => `${s}-${k}`)))) { console.log("\n1 FAIL, and nothing below can be asked of other setups"); process.exit(1); }
const flown = new Map(FLOWN.flatMap(([s, k]) => [[`fly ${s}-${k}`, T.flyArm(15, `${s}-${k}`)], [`hand ${s}-${k}`, byHand(15, s, k)]]));
const row = (s, i) => { const [h, by, , g] = PLAN[s]; return `| \`${g}\` | ${{ fly: "fruit fly trainers", gpu: "GPU Brain trainers" }[by]} | ${{ BF: "FLYNET", BG: "GPUNET", SF: "SHIPFLY" }[h]} | **${s.toUpperCase()}** | ${FIVE[i].toUpperCase()} | ${THREE[i].toUpperCase()} |`; };
ok("the registration says the same", SIX.every((s, i) => N.includes(row(s, i))) && /Fresh seeds 15901-16156 \(256\)/.test(N) && /60 arms, 15360 fights/.test(N) && /from each start at least 24 of 256 bombers are shot down and at least 24 survive, and in all between 256 and 768 of 1024 are shot down\. A rammed bomber is neither down nor a survivor\. An arm in which 16 or more bombers fall without being shot down is unflyable/.test(N) &&
    /if none of the five with five attackers is fair/.test(N) && /if none of the five with three is/.test(N) && /the bombers down with six are nearer to 512 of 1024 than with five/.test(N) && /trainers for 240 s with the trim \(but for the GPU Brain's that start on the beam\), kept apart, and the fruit fly's with the sharper turn/.test(N));
ok("!! bomber.html has the three hands from these files, flies its trainers so, and allowed five at the most and sent three in each of the five fights until the round was read; since then (Keith) it allows six and sends six in all five", /id: "flybomber",[^\n]*file: "\/brain\/bomberSeatGunnerWeights\.json"/.test(page) && /id: "mlpbomber",[^\n]*file: "\/brain\/bomberSeatGunnerMlpWeights\.json"/.test(page) && /id: "fly",[^\n]*file: "\/brain\/seatGunnerWeightsDefault\.json"/.test(page) && /const CLASS_FIGHTERS = Object\.freeze\(\{ jet: 2, trainer: 3 \}\);/.test(page) && /const TRAINER_SECONDS = 240;/.test(page) && /const MAX_FIGHTERS = 6;/.test(page) && /fighters = Math\.max\(1, Math\.min\(MAX_FIGHTERS, Math\.round\(fighters\)\)\);/.test(page) &&
    /SHARP_NUMBERS = Object\.freeze\(\{ flybomber: \{ middle: [^\n]*?\}, regular: \{ dogfight: 5, gpuDogfight: 6 \}, ace: \{ dogfight: 5, gpuDogfight: 6 \} \}, mlpbomber: \{ middle: [^\n]*?\}, regular: \{ dogfight: 6, jet: 3 \} \},\n  fly: \{ middle: [^\n]*?\}, regular: \{ dogfight: 5, gpuDogfight: 6 \}, ace: \{ dogfight: 5, gpuDogfight: 6 \} \}/.test(page));
const all = FLOWN.map(([s, k]) => flown.get(`fly ${s}-${k}`)), show = (f) => `${f.arm}:${f.bomber}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`;
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): the page's fights built by hand, the networks from their files and the sights' numbers written out; the ends, the hits, the hits landed and the rounds fired as written; a fight may last 240 s", FLOWN.length === 19 && FLOWN.every(([s, k]) => ends(flown.get(`fly ${s}-${k}`)) === flown.get(`hand ${s}-${k}`)) && NAMES.every((s) => T.armArena(15, `${s}-stern`).arena.seconds === 240) && J(all.map(show)) === J("bf-gpu6-regular-beam:airborne:dddddd:0:121:2284:993 bf-gpu6-regular-mixed:destroyed:dddadd:60:116:1947:688 bf-gpu5-regular-stern:destroyed:daada:60:77:1377:709 bf-gpu3-regular-head-on:airborne:ddd:2:60:1787:4607 bf-gpu6-ace-beam:airborne:dddddd:0:120:2222:944 bf-gpu6-ace-mixed:destroyed:addadd:60:110:1948:688 bf-gpu5-ace-stern:airborne:ddddd:37:100:1752:1202 bf-gpu3-ace-head-on:airborne:ddd:21:61:1537:4578 sf-gpu6-regular-beam:airborne:dddddd:0:120:2411:1018 sf-gpu6-regular-mixed:destroyed:dddadd:60:111:1951:688 sf-gpu5-regular-beam:airborne:ddddd:0:100:2017:850 sf-gpu3-regular-head-on:airborne:ddd:0:60:1317:4472 sf-gpu6-ace-beam:destroyed:addddd:60:109:2402:1176 sf-gpu6-ace-mixed:destroyed:addadd:60:101:1954:688 sf-gpu5-ace-beam:airborne:ddddd:0:101:2191:908 sf-gpu3-ace-stern:airborne:ddd:0:60:1389:1228 bg-fly6-regular-mixed:airborne:dddddd:54:122:2247:818 bg-fly5-regular-beam:airborne:ddddd:10:100:1775:781 bg-fly3-regular-stern:airborne:ddd:0:60:1272:1192".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell }
const FAIR = [110, 110, 110, 110], POOR = [23, 120, 120, 120], D0 = Object.fromEntries(NAMES.map((s) => [s, SIX.includes(s) ? FAIR : POOR]));
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], d = (o[S.setup] ?? D0[S.setup])[KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? ["crashed", "touchdown"][i % 2] : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 11 + i, fighters: [i < 7 ? "destroyed" : "airborne", i < 9 ? "collided" : "airborne", "airborne"], hits: 5, landed: 2, fired: 9, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4], R = (...a) => T.reading(W(...a)), Y = ["SIX ARE A FAIR FIGHT IN ALL FIVE", "FIVE ARE NOT ENOUGH", "TODAY'S THREE ARE NOT FAIR", "SIX ARE NEARER TO EVEN THAN FIVE"];
const Ry = R({ "bf-gpu6-regular": [24, 24, 24, 184], "bf-gpu5-regular": [64, 64, 64, 63], "bg-fly6-regular": [232, 232, 232, 72], "bg-fly5-regular": [192, 192, 192, 193], "sf-gpu5-ace": [233, 120, 120, 120], "sf-gpu3-ace": [64, 64, 63, 64] });
const Rn = R({ "bf-gpu6-regular": [24, 24, 24, 183], "bg-fly6-regular": [232, 232, 232, 73], "sf-gpu6-ace": [180, 180, 233, 24], "bf-gpu5-ace": [146, 146, 146, 146], "sf-gpu5-regular": [80, 80, 80, 80], "sf-gpu3-ace": [80, 80, 80, 80], "sf-gpu5-ace": [23, 200, 200, 200] });
ok("the readings: 24 down and 24 surviving from each start and 256 and 768 in all are fair, one past each is not and is said, setup by setup; five and five and five name the first three, and nearer to 512 than five, on either side of it, the fourth; as near is not nearer",
    J(rr(Ry)) === J(Y) && Ry.total["bf-gpu6-regular"].down === 256 && Ry.total["bg-fly6-regular"].down === 768 && SIX.every((s) => Ry.each[s] === "FAIR") && J(Ry.could) === J(SIX) && Ry.each["bf-gpu5-regular"] === "NOT FAIR (255 down in all)" && Ry.each["bg-fly5-regular"] === "NOT FAIR (769 down in all)" && Ry.each["sf-gpu5-ace"] === "NOT FAIR (beam: 23 survive)" && Ry.each["bf-gpu5-ace"] === "NOT FAIR (beam: 23 down)" &&
    J(rr(Rn)) === J(["NOT SHOWN (bf-gpu6-regular: 255 down in all | sf-gpu6-ace: head-on: 23 survive | bg-fly6-regular: 769 down in all)", "NOT SHOWN (fair: bf-gpu5-ace, sf-gpu5-regular)", "NOT SHOWN (fair: sf-gpu3-ace)", "NOT SHOWN (bf-gpu6-regular: 255 down, 383 with five | bf-gpu6-ace: 440 down, 584 with five | bg-fly6-regular: 769 down, 383 with five)"]) && J(Rn.could) === J(["bf-gpu6-ace", "bf-gpu5-ace", "sf-gpu6-regular", "sf-gpu5-regular"]), J([Ry, Rn].map(rr)));
const p0 = Ry.per["bf-gpu6-ace-beam"];
ok("the report: the down, the survivors and the rammed, the attackers lost and those that ran into something, the hits landed and the rounds fired, and the median length, off the fights", J(p0) === J({ fights: 256, down: 110, survived: 146, rammed: 0, fell: 0, medianS: 157.5, lost: 16, crashed: 9, landed: 512, fired: 2304 }) && J(T.report(W())["bf-gpu6-ace-beam"]) === J(p0), J(p0));
const Rr = R({ "bf-gpu6-regular": [232, 80, 80, 80] }, { "bf-gpu6-regular-beam": { rammed: 1 } }), voids = (arm, n) => rr(R({}, { [arm]: { fell: n } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rf = R({}, { "bf-gpu3-regular-mixed": { fell: 16 }, "sf-gpu6-ace-stern": { fell: 16 } }), F0 = W(), Rv = [F0.slice(0, -1), [...F0.slice(0, -1), F0[0]], [...F0, F0[0]], F0.map((f, i) => (i === F0.length - 1 ? { ...f, seed: 21 } : f))].map((F) => T.reading(F));
ok("!! a rammed bomber is neither down nor a survivor, nor is a fallen one; sixteen fallen VOID what reads that fight and fifteen do not, and nothing rests on a setup that is VOID; a missing fight VOIDs everything, and so does one counted twice, in its place or besides, and one of another seed",
    Rr.each["bf-gpu6-regular"] === "NOT FAIR (beam: 23 survive)" && Rr.total["bf-gpu6-regular"].down === 472 && Rr.total["bf-gpu6-regular"].rammed === 1 && Rf.per["bf-gpu3-regular-mixed"].survived === 120 && voids("sf-gpu6-ace-head-on", 16) === "14" && voids("bg-fly5-regular-beam", 16) === "24" && voids("bf-gpu3-ace-mixed", 16) === "3" && voids("sf-gpu6-ace-head-on", 15) === "" &&
    Rf.each["bf-gpu3-regular"] === "VOID (UNFLYABLE)" && J(Rf.could) === J(SIX.filter((s) => s !== "bf-gpu6-regular" && s !== "sf-gpu6-ace")) && Rv.every((r) => !r.valid && rr(r).every((x) => x === "VOID") && r.could.length === 0));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberSixAttackers.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.armArena(15, "bf-gpu6-regular-bow"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm bf-gpu6-regular-bow/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build|byHand)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))) && !T.SEEDS.includes(15));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
