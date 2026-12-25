// WebGLEngine/tools/ship/bomberNarrowPasses-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberNarrowPasses.mjs (docs/BOMBER-NARROW-PASSES.md). Run: node tools/ship/bomberNarrowPasses-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   N1 a used seed                                     -> 1 red (the arms row)
//   N2 half the seeds                                  -> 3 red (the arms row, the readings row, the rammed row)
//   N3 four trainers of the fruit fly, not five        -> 4 red (the registration row, seed 15, the earlier rounds row, the readings row)
//   N4 the fruit fly's gunners' hand, not the GPU Brain's -> 4 red (the registration row, seed 15, the earlier rounds row, the readings row)
//   N5 two of the GPU Brain, not three                 -> 4 red (the registration row, seed 15, the earlier rounds row, the readings row)
//   N6 the arm's name left as the other round's        -> 1 red (seed 15)
//   N7 the start always from the beam                  -> 1 red (seed 15)
//   N8 fair with 23                                    -> 3 red (the arms row, the readings row, the rammed row)
//   N9 fair needing 25                                 -> 2 red (the arms row, the readings row)
//   N10 fair from 255 in all                           -> 2 red (the arms row, the readings row)
//   N11 fair to 769 in all                             -> 2 red (the arms row, the readings row)
//   N12 unflyable at 8, not doubled                    -> 2 red (the arms row, the rammed row)
//   N13 unflyable past 16                              -> 1 red (the rammed row)
//   N14 a rammed bomber counted down                   -> 1 red (the rammed row)
//   N15 a rammed bomber counted a survivor             -> 1 red (the rammed row)
//   N16 survivors not asked about                      -> 2 red (the readings row, the rammed row)
//   N17 a start as thin as the beam let through        -> 1 red (the readings row)
//   N18 the beam read in the first fight only          -> 1 red (the readings row)
//   N19 reading 3 without the unflyable rule for the second -> 1 red (the rammed row)
//   N20 reading 1 on the other fight                   -> 2 red (the readings row, the rammed row)
//   N21 a missing fight not noticed                    -> 1 red (the rammed row)
//   N22 the earlier rounds' seeds not added            -> 1 red (the readings row)
//   N23 the earlier rounds' survivors read as down     -> 2 red (the earlier rounds row, the readings row)
//   N24 a share dropped                                -> 1 red (the arms row)
//   N25 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   N26 an arm there is none of let through            -> 1 red (the refusal row)
//   N27 the median of ticks, not seconds               -> 1 red (the readings row)
//   N28 the fallen not counted when they hit the water -> 1 red (the rammed row)
//   N29 the fallen not counted when they touch down    -> 1 red (the rammed row)
//   N18 got through at first: no planted world had the second fight's beam not the thinnest. It has one now, and N28's world loses bombers both ways.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberNarrowPasses.mjs";
import * as FT from "./bomberFiveTrainers.mjs";
import * as SH from "./bomberShipHands.mjs";
import * as OP from "./bomberOwnPilots.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, KINDS = ["beam", "stern", "head-on", "mixed"], NAMES = ["flyer5", "gbrain3"];
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const N = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-NARROW-PASSES.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 13401-13656, above every earlier bomber round's; two fights x four starts, as registered; the shares are the seeds, each once; the fairness rule doubled: unflyable from 16 fallen, 24 each way and 256 to 768 in all",
    J(T.SEEDS) === J(Array.from({ length: 256 }, (_, i) => 13401 + i)) && Math.max(...OP.SEEDS, ...FT.SEEDS, ...SH.SEEDS) < T.SEEDS[0] && J(T.ARMS) === J(NAMES.flatMap((s) => KINDS.map((k) => `${s}-${k}`))) && J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) &&
    T.UNFLYABLE_AT === 2 * FT.UNFLYABLE_AT && T.LEAST === 2 * FT.LEAST && T.LEAST === 24 && J(T.TOTAL) === J(FT.TOTAL.map((v) => 2 * v)) && J(T.TOTAL) === J([256, 768]) && path.basename(T.OUT) === "bomber-narrow-passes.json");
const spec = (R, arm) => R.ARM_SPECS[arm] ?? {}, f5 = KINDS.map((k) => spec(FT, `${T.SETUPS.flyer5.as}-${k}`)), g3 = KINDS.map((k) => spec(SH, `${T.SETUPS.gbrain3.as}-${k}`));
ok("the registration says the same, and the two fights are the ones it names: five trainers of the fruit fly trained to fly and three of the GPU Brain trained to fight, against SHIPGPU, the second behind the green sight by its own setup and the first by its round", /Fresh seeds 13401-13656 \(256\)/.test(N) && /8 arms, 2048 fights/.test(N) && /at least 24 of 256 down and at least 24 surviving from each start, and between 256 and 768 of 1024 down in all/.test(N) && /unflyable with 16 bombers fallen/.test(N) && /if FLYER5 is fair\./.test(N) && /if GBRAIN3 is fair\./.test(N) && /in each, the beam brings down the fewest of the four starts/.test(N) &&
    f5.every((s, i) => s.pilot === "flyer" && s.hand === "shipgpu" && s.trainers === 5 && s.kind === KINDS[i]) && g3.every((s, i) => s.fighter === "brain" && s.hand === "shipgpu" && s.number === 3 && s.sight === "green" && s.kind === KINDS[i]) && T.SETUPS.flyer5.round === FT && T.SETUPS.gbrain3.round === SH);
const fly = (a) => { try { return T.flyArm(15, a); } catch (e) { return { arm: a, bomber: `threw: ${e.message}`, fighters: [] }; } }, all = T.ARMS.map(fly), own = [...KINDS.map((k) => FT.flyArm(15, `flyer-shipgpu5-${k}`)), ...KINDS.map((k) => SH.flyArm(15, `gbrain3-${k}`))];
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): each fight is the one the tool that flew it first flies, in everything recorded but the arm's name; the ends, the hits, the hits landed and the rounds fired as written",
    all.every((f, i) => f.arm === T.ARMS[i] && J({ ...f, arm: 0 }) === J({ ...own[i], arm: 0 })) && J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`)) === J("flyer5-beam:a:ddddd:0:100:1951:1047 flyer5-stern:a:ddddd:0:100:2384:1285 flyer5-head-on:a:ddddd:21:100:1988:3545 flyer5-mixed:a:ddddd:11:100:1863:900 gbrain3-beam:a:ddd:0:60:1593:918 gbrain3-stern:d:daa:60:26:645:709 gbrain3-head-on:d:aaa:60:32:1504:4651 gbrain3-mixed:d:add:60:52:1412:688".split(" ")), J(all.map((f) => f.tick)));
const B = T.before();
ok("!! what the two rounds found, read from their committed records, is what their documents and this registration say", J(T.ARMS.map((a) => B[a].down)) === J([12, 39, 44, 33, 14, 80, 97, 58]) && T.ARMS.every((a) => B[a].fights === 128) && /\| 12, 39, 44, 33 of 128 \| 128 of 512 \|/.test(N) && /\| 14, 80, 97, 58 of 128 \| 249 of 512 \|/.test(N), J(B));
const D0 = { flyer5: [24, 184, 24, 24], gbrain3: [100, 232, 218, 218] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const s = arm.split("-")[0], d = (o[s] ?? D0[s])[KINDS.indexOf(arm.slice(s.length + 1))], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? ["crashed", "touchdown"][i % 2] : "airborne"; return { seed, arm, bomber, endAt: null, fighters: [i < 7 ? "destroyed" : "airborne", "collided"], hits: 0, landed: 2, fired: 100 + i, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3], R = (o, x, first) => T.reading(W(o, x), first), Y = ["FIVE OF THE FRUIT FLY'S ARE A FAIR FIGHT", "THREE OF THE GPU BRAIN'S ARE A FAIR FIGHT", "THE BEAM IS WHERE BOTH ARE THINNEST"];
const thinned = { flyer5: [24, 184, 25, 25] }, Ry = R(thinned, {}, B), Rt = R(), Rn = R({ flyer5: [23, 184, 25, 24], gbrain3: [100, 233, 218, 218] }), Rs = R({ flyer5: [24, 182, 25, 24], gbrain3: [23, 22, 80, 70] });
ok("the readings: 24 down and 24 surviving and 256 to 768 in all name both fair, and a beam below every other start the thinnest; one past each says what fails; a start as thin as the beam is not thinner; the two rounds and this one are added start by start",
    J(rr(Ry)) === J(Y) && Ry.total.flyer5.down === 258 && Rt.r1 === Y[0] && Rt.total.flyer5.down === 256 && Rt.total.gbrain3.down === 768 && Rt.r2 === Y[1] && Rt.r3 === "NOT SHOWN (flyer5: 24 down head-on, 24 from the beam; flyer5: 24 down mixed, 24 from the beam)" && Ry.both["flyer5-beam"].down === 36 && Ry.both["flyer5-beam"].fights === 384 && Ry.both["gbrain3-stern"].down === 312 && Rt.both === null &&
    Ry.per["flyer5-beam"].medianS === 157.5 && Ry.per["flyer5-beam"].medianFired === 227.5 && Ry.per["flyer5-beam"].landed === 512 && Ry.per["flyer5-beam"].shot === 7 && Ry.per["flyer5-beam"].lostBy.collided === 256 && J(T.report(W(thinned))) === J(Ry.per) &&
    J(rr(Rn)) === J(["NOT SHOWN (beam: 23 down)", "NOT SHOWN (stern: 23 survive; 769 down in all)", Y[2]]) && J(rr(Rs)) === J(["NOT SHOWN (255 down in all)", "NOT SHOWN (beam: 23 down; stern: 22 down; 195 down in all)", "NOT SHOWN (flyer5: 24 down mixed, 24 from the beam; gbrain3: 22 down stern, 23 from the beam)"]), J([Ry, Rt, Rn, Rs].map(rr)));
const Rm = R(thinned, { "gbrain3-stern": { rammed: 1 } }), fell = (a, n) => rr(R(thinned, { [a]: { fell: n } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), tried = (F) => { try { return T.reading(F); } catch (e) { return { valid: `threw: ${e.message}` }; } }, Rv = tried(W(thinned).slice(0, -1));
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves GBRAIN3 23 survivors there; sixteen fallen VOID what reads that fight and fifteen do not; a missing fight VOIDs everything", Rm.r2 === "NOT SHOWN (stern: 23 survive)" && Rm.total.gbrain3.down === 768 && Rm.total.gbrain3.rammed === 1 && fell("flyer5-head-on", 16) === "13" && fell("gbrain3-beam", 16) === "23" && fell("gbrain3-beam", 15) === "" && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberNarrowPasses.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.flyArm(15, "flyer5-bow"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm flyer5-bow/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
