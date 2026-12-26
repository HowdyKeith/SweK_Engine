// WebGLEngine/tools/ship/bomberJet3Confirm-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberJet3Confirm.mjs (docs/BOMBER-JET3-CONFIRM.md). Run: node tools/ship/bomberJet3Confirm-selfcheck.mjs (~3 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-25, before any fight of the round, on temporary copies removed after; none got through:
//   J1   a used seed                                          -> 1 (the arms row)
//   J2   half the seeds                                       -> 4 (the arms row, the readings, the report, the rammed row)
//   J3   the fruit fly's hand, not the GPU Brain's            -> 4 (the registration row, seed 15, the earlier round, the readings)
//   J4   two jets at middle                                   -> 4 (the registration row, seed 15, the earlier round, the readings)
//   J5   the two fights changed over                          -> 4 (the registration row, seed 15, the earlier round, the readings)
//   J6   the arm's name left as the other round's             -> 1 (seed 15)
//   J7   the start always from the beam                       -> 3 (seed 15, the earlier round, the readings)
//   J8   fair with 23                                         -> 3 (the arms row, the readings, the rammed row)
//   J9   fair needing 25                                      -> 2 (the arms row, the readings)
//   J10  fair from 255 in all                                 -> 2 (the arms row, the readings)
//   J11  fair to 769 in all                                   -> 2 (the arms row, the readings)
//   J12  unflyable at 8, not doubled                          -> 2 (the arms row, the rammed row)
//   J13  unflyable past 16                                    -> 1 (the rammed row)
//   J14  a rammed bomber counted down                         -> 1 (the rammed row)
//   J15  a rammed bomber counted a survivor                   -> 1 (the rammed row)
//   J16  a fallen one counted a survivor                      -> 1 (the rammed row)
//   J17  survivors not asked about                            -> 2 (the readings, the rammed row)
//   J18  reading 1 on the two jets                            -> 1 (the readings)
//   J19  reading 2 the other way                              -> 1 (the readings)
//   J20  a start as thin as head-on let through               -> 1 (the readings)
//   J21  reading 3 on the two jets                            -> 1 (the readings)
//   J22  reading 2 without the unflyable rule                 -> 1 (the rammed row)
//   J23  a missing fight not noticed                          -> 1 (the rammed row)
//   J24  a fight counted twice besides                        -> 1 (the rammed row)
//   J25  that round's fights not added                        -> 1 (the readings)
//   J26  that round's survivors read as down                  -> 2 (the earlier round, the readings)
//   J27  a share dropped                                      -> 1 (the arms row)
//   J28  the refusal to fly twice commented out               -> 1 (the refusal row)
//   J29  an arm there is none of let through                  -> 1 (the refusal row)
//   J30  the median of ticks, not seconds                     -> 1 (the report)
//   J31  the hits landed and the rounds fired changed over    -> 1 (the report)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberJet3Confirm.mjs";
import * as SS from "./bomberSharperSights.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, KINDS = ["beam", "stern", "head-on", "mixed"], NAMES = ["jet3", "jet2"];
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const N = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-JET3-CONFIRM.md"), "utf8").replace(/\s+/g, " ");
ok("!! seeds 15301-15556, above every earlier bomber round's; two fights x four starts, as registered; the shares are the seeds, each once; the fairness rule doubled: 24 each way and 256 to 768 in all, unflyable from 16 fallen",
    J(T.SEEDS) === J(Array.from({ length: 256 }, (_, i) => 15301 + i)) && Math.max(...SS.SEEDS) < T.SEEDS[0] && J(T.ARMS) === J(NAMES.flatMap((s) => KINDS.map((k) => `${s}-${k}`))) && J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) &&
    T.UNFLYABLE_AT === 2 * SS.UNFLYABLE_AT && T.LEAST === 2 * SS.LEAST && J(T.TOTAL) === J(SS.TOTAL.map((v) => 2 * v)) && J([T.UNFLYABLE_AT, T.LEAST, T.TOTAL]) === J([16, 24, [256, 768]]) && path.basename(T.OUT) === "bomber-jet3-confirm.json");
const spec = (s) => J(SS.SETUPS[T.SETUPS[s]]), jets = (number) => J({ hand: "gpunet", by: "jet", number, sight: "regular" });
ok("the registration says the same, and the two fights are the ones it names: three jets and two against GPUNET behind the regular sight", /Fresh seeds 15301-15556 \(256\)/.test(N) && /8 arms, 2048 fights/.test(N) && /from each start at least 24 of 256 bombers are shot down and at least 24 survive, and in all between 256 and 768 of 1024 are shot down/.test(N) && /in which 16 or more bombers fall without being shot down is unflyable/.test(N) && /if JET3 is fair\./.test(N) && /if JET2 is not fair\./.test(N) && /in JET3, fewer bombers survive head-on than from any other start/.test(N) && /\*\*JET3,\*\* three jets, and \*\*JET2,\*\* today's two/.test(N) &&
    J(Object.keys(T.SETUPS)) === J(NAMES) && spec("jet3") === jets(3) && spec("jet2") === jets(2));
const fly = (a) => { try { return T.flyArm(15, a); } catch (e) { return { arm: a, bomber: `threw: ${e.message}`, fighters: [] }; } }, all = T.ARMS.map(fly), own = [3, 2].flatMap((n) => KINDS.map((k) => SS.flyArm(15, `g-jet${n}-regular-${k}`)));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): each fight is the one the sharper-sights round's tool flies, in everything recorded but the arm's name; the ends, the hits, the hits landed and the rounds fired as written",
    all.every((f, i) => f.arm === T.ARMS[i] && J({ ...f, arm: 0 }) === J({ ...own[i], arm: 0 })) && J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.fighters.map((s) => s[0]).join("")}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`)) === J("jet3-beam:d:dda:60:56:2285:3172 jet3-stern:a:ddd:20:61:864:542 jet3-head-on:d:dad:60:42:1022:5659 jet3-mixed:a:ddd:34:61:1028:575 jet2-beam:a:dd:24:40:704:591 jet2-stern:a:dd:20:41:747:503 jet2-head-on:a:dd:55:41:1071:5684 jet2-mixed:a:dd:20:41:833:575".split(" ")), J(all.map((f) => f.tick)));
const B = T.before();
ok("!! what that round found, read from its committed record, is what this registration says", J(T.ARMS.map((a) => [B[a].down, B[a].survived])) === J([[70, 58], [66, 62], [114, 14], [76, 52], [26, 102], [10, 118], [20, 108], [29, 99]]) && T.ARMS.every((a) => B[a].fights === 128) && /\| 70 \(58\) \| 66 \(62\) \| \*\*114 \(14\)\*\* \| 76 \(52\) \| 326 of 512 \|/.test(N) && /\| 26 \(102\) \| \*\*10 \(118\)\*\* \| 20 \(108\) \| 29 \(99\) \| \*\*85 of 512\*\* \|/.test(N), J(B));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell }
const D0 = { jet3: [140, 160, 232, 150], jet2: [60, 23, 60, 60] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const s = arm.slice(0, 4), d = (o[s] ?? D0[s])[KINDS.indexOf(arm.slice(5))], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? ["crashed", "touchdown"][i % 2] : "airborne"; return { seed, arm, bomber, endAt: null, fighters: [i < 7 ? "destroyed" : "airborne", "collided"], hits: 0, landed: 2, fired: 9, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3], R = (o, x, first) => T.reading(W(o, x), first), Y = ["THREE JETS ARE A FAIR FIGHT", "TODAY'S TWO ARE NOT", "HEAD-ON IS WHERE THE BOMBER IS THINNEST"];
const Ry = R({}, {}, B), Rl = R({ jet3: [24, 24, 184, 24], jet2: [64, 64, 64, 64] }), Rh = R({ jet3: [180, 178, 232, 178], jet2: [64, 64, 64, 63] }), Rn = R({ jet3: [23, 233, 233, 100], jet2: [231, 231, 233, 74] }), Rt = R({ jet3: [180, 179, 232, 178] }), Ru = R({ jet3: [24, 24, 183, 24] });
ok("the readings: 24 down and 24 surviving and 256 and 768 in all are fair, one past each is not and is said; two jets that are fair are said to be; a start as thin as head-on is not thicker; that round and this one are added start by start",
    J(rr(Ry)) === J(Y) && Ry.total.jet3.down === 682 && Rl.r1 === Y[0] && Rl.total.jet3.down === 256 && Rl.r2 === "NOT SHOWN (256 down in all, and fair)" && Rh.r1 === Y[0] && Rh.total.jet3.down === 768 && Rh.r2 === Y[1] && J(Rh.why.jet2) === J(["255 down in all"]) &&
    J(rr(Rn)) === J(["NOT SHOWN (beam: 23 down; stern: 23 survive; head-on: 23 survive)", Y[1], "NOT SHOWN (23 survive stern, 23 head-on)"]) && J(Rn.why.jet2) === J(["head-on: 23 survive", "769 down in all"]) && Rt.r1 === "NOT SHOWN (769 down in all)" && Ru.r1 === "NOT SHOWN (255 down in all)" &&
    J(Ry.both["jet3-head-on"]) === J({ fights: 384, down: 346, survived: 38 }) && J(Ry.both["jet2-stern"]) === J({ fights: 384, down: 33, survived: 351 }) && Rl.both === null, J([Ry, Rl, Rh, Rn].map(rr)));
const p0 = Ry.per["jet3-beam"];
ok("the report: the down, the survivors, the jets lost, the hits landed, the rounds fired and the median length, off the fights", J(p0) === J({ fights: 256, down: 140, survived: 116, rammed: 0, fell: 0, medianS: 157.5, lost: 263, landed: 512, fired: 2304 }) && J(T.report(W())["jet3-beam"]) === J(p0), J(p0));
const Rm = R({}, { "jet3-head-on": { rammed: 1 } }), fell = (a, n) => rr(R({}, { [a]: { fell: n } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), F0 = W(), Rv = [F0.slice(0, -1), [...F0.slice(0, -1), F0[0]], [...F0, F0[0]], F0.map((f, i) => (i === F0.length - 1 ? { ...f, seed: 21 } : f))].map((F) => T.reading(F));
ok("!! a rammed bomber is neither down nor a survivor, nor is a fallen one; sixteen fallen VOID what reads that fight and fifteen do not; a missing fight VOIDs everything, and so does one counted twice, in its place or besides, and one of another seed",
    Rm.r1 === "NOT SHOWN (head-on: 23 survive)" && Rm.total.jet3.down === 682 && Rm.total.jet3.rammed === 1 && fell("jet3-beam", 16) === "13" && fell("jet3-beam", 15) === "" && fell("jet2-mixed", 16) === "2" && R({}, { "jet2-mixed": { fell: 16 } }).per["jet2-mixed"].survived === 180 && Rv.every((r) => !r.valid && rr(r).every((x) => x === "VOID")));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberJet3Confirm.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8"), threw = (() => { try { T.flyArm(15, "jet3-bow"); return null; } catch (e) { return e.message; } })();
ok("refuses to fly twice, and an arm there is none of; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /no arm jet3-bow/.test(threw || "") && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
