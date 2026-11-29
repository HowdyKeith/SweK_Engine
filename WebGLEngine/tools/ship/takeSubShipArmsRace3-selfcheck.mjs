// WebGLEngine/tools/ship/takeSubShipArmsRace3-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipArmsRace3-selfcheck.mjs      (seconds; flies a few pairs, none of the study's)
//
// THE THIRD SUB-AGAINST-SHIP STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipArmsRace3.mjs).
//   1  THE SEEDS    32 a fight, three ranges, disjoint from each other, from every other study's in tools/ship (read off their pairs(first, n)), and from every seed the arena's
//                   gates, exploration and training flew
//   2  THE PAIRS    each pair is one scenario and two arms: A the default and the trained hedgehog numbers (the record's theta); B the round-0 and round-k ships under the
//                   round-0 sub; C the round-2 sub under the default and the trained ship -- each flown directly, the same
//   3  THE RULES    credited needs the pooled z at 2 or more and no part at -2 or less; the leads are trained less default, round k less round 0
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipArmsRace3.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as T from "../../brain/subShipTrainer.mjs";
import { makeSub, TRAINED_THETA } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("takeSubShipArmsRace3-selfcheck -- the third study, before any pair\n");

console.log("1. THE SEEDS");
{
    const mine = new Set([...S.SEEDS.A, ...S.SEEDS.B, ...S.SEEDS.C]);
    ok("!! 32 A FIGHT, THREE RANGES, DISJOINT FROM EACH OTHER", Object.values(S.SEEDS).every((v) => v.length === 32) && mine.size === 96);
    const others = []; for (const f of fs.readdirSync(HERE).filter((f) => f.endsWith(".mjs") && !f.startsWith("takeSubShipArmsRace3"))) for (const m of fs.readFileSync(path.join(HERE, f), "utf8").matchAll(/pairs\((\d{6,})\s*,\s*(\d+)\)/g)) others.push([f, Number(m[1]), Number(m[2])]);
    const clash = others.filter(([, a, n]) => [...mine].some((s) => s >= a && s < a + n));
    const flown = [[1, 24], [101, 116], [201, 232], [301, 364], [401, 464], [501, 564], [601, 616], [701, 708], [801, 832], [901, 948], [1101, 1132], [1201, 1264], [1301, 1316], [1401, 1432], [1501, 1512], [1601, 1624]];
    const hit = [...mine].filter((s) => flown.some(([a, b]) => s >= a && s <= b) || T.TRAIN.includes(s) || T.HOLDOUT.includes(s) || [C.TRAIN, C.HOLDOUT, C.CO_TRAIN, C.CO_HOLDOUT].some((L) => L.includes(s)));
    ok("!! AND FROM EVERY OTHER STUDY'S SEEDS IN tools/ship, AND EVERY SEED THE ARENA'S GATES, EXPLORATION AND TRAINING FLEW", others.length > 20 && clash.length === 0 && hit.length === 0, clash.map(([f, a]) => `${f} ${a}`).join(", ") || `${others.length} other ranges`);
}

console.log("2. THE PAIRS");
{
    const rec = JSON.parse(fs.readFileSync(path.join(HERE, "..", "..", "brain", "shipHedgehogTrained.json"), "utf8"));
    ok("!! THE TRAINED NUMBERS ARE THE RECORD'S (brain/shipHedgehogTrained.json), and they differ from the default", C.SHIP_NAMES.every((k) => C.HEDGEHOG_TRAINED[k] === rec.theta[k]) && C.SHIP_NAMES.some((k) => C.HEDGEHOG_TRAINED[k] !== C.SHIP_DEFAULT[k]));
    const a = S.pairA(1310, "trained", "alone"), mk = () => makeSub(TRAINED_THETA);
    ok("!! A: THE DEFAULT AND THE TRAINED NUMBERS, THE SAME SUB, FIGHT AND SEED -- the value to the ship, flown directly, the same", a.def === C.duelOf(mk, C.SHIP_DEFAULT, "alone", 1310).ship && a.trained === C.duelOf(mk, C.HEDGEHOG_TRAINED, "alone", 1310).ship, JSON.stringify(a));
    const P = S.coPairs(), b = S.pairB(1304, 2, "escort", P);
    ok("!! B: THE ROUND-0 SHIP AND ROUND k's UNDER THE ROUND-0 SUB (the trained sub)", SubIs(P[0].sub) && b.base === C.duelOf(mk, C.SHIP_DEFAULT, "escort", 1304).ship && b.round === C.duelOf(mk, P[2].ship, "escort", 1304).ship && JSON.stringify(S.ROUNDS) === "[1,2,3]", JSON.stringify(b));
    const c = S.pairC(1301, "alone", P)   /* a seed where the round-1 sub (sunk) and the round-2 sub (afloat, 0) differ */, m2 = () => makeSub(P[2].sub), d0 = C.duelOf(m2, C.SHIP_DEFAULT, "alone", 1301), d1 = C.duelOf(m2, C.HEDGEHOG_TRAINED, "alone", 1301);
    ok("!! C: THE ROUND-2 SUB UNDER THE DEFAULT AND THE TRAINED SHIP, its score and whether it is sunk", c.defSub === d0.sub && c.trainedSub === d1.sub && c.defSunk === (d0.subSunk ? 1 : 0) && c.trainedSunk === (d1.subSunk ? 1 : 0), JSON.stringify(c));
    function SubIs(th) { return Object.keys(TRAINED_THETA).every((k) => th[k] === TRAINED_THETA[k]); }
}

console.log("3. THE RULES");
{
    const z = (v) => ({ z: v, mean: v, se: 1, n: 10 });
    ok("!! CREDITED NEEDS THE POOLED z AT 2 OR MORE AND NO PART AT -2 OR LESS", S.credited(z(2), [z(0), z(5)]) && !S.credited(z(1.99), [z(3)]) && !S.credited(z(4), [z(-2)]) && S.credited(z(4), [z(-1.99)]));
    const subs = Object.keys(C.SUBS), a = subs.flatMap((s, i) => [{ sub: s, def: 0, trained: 0.1 * i + 0.1 }, { sub: s, def: 0.5, trained: 0.6 }]);
    const b = [1, 2, 3].flatMap((k) => [{ k, base: 0, round: 0.2 }, { k, base: 1, round: 1.4 }]), c = [{ defSub: -1, trainedSub: -0.5, defSunk: 1, trainedSunk: 0 }, { defSub: 0, trainedSub: 0.5, defSunk: 0, trainedSunk: 1 }, { defSub: 0, trainedSub: 0, defSunk: 1, trainedSunk: 1 }];
    const r = S.readingOf(a, b, c);
    ok("!! THE READING'S ARITHMETIC: trained less default, round k less round 0, the hider's sinkings and scores", Math.abs(r.A.pooled.mean - 0.15) < 1e-12 && Math.abs(r.B.pooled.mean - 0.3) < 1e-12 && r.C.sunk.def === 2 && r.C.sunk.trained === 2 && Math.abs(r.C.score.def + 1 / 3) < 1e-12 && Math.abs(r.C.score.trained) < 1e-12 && r.reasons.length === 3 && Object.keys(r.A.parts).length === 3 && Object.keys(r.B.parts).length === 3);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipArmsRace3.mjs"), "utf8"), main = src.slice(src.indexOf("import.meta.url === pathToFileURL")), guard = main.search(/if \(fs\.existsSync\(READING\)\) \{[^\n]*process\.exit\(1\)/), first = main.indexOf("pairA(");
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", guard >= 0 && first > guard);
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-29, before any pair): 7 mutants. 6 RED at first:
//   - fight A on the training seeds;
//   - A's two arms both the default;
//   - B flown under round k's sub;
//   - credited without the no-part-trails clause;
//   - A's lead reversed;
//   - no once guard.
// FIGHT C FLOWN WITH THE ROUND-1 SUB was GREEN: the row's seed (1310) gave both subs 0. It now flies seed 1301, where they differ.
// Before any pair, the hider's "sunk" was read off the ship's value (>= 1), which a sunk sub that hurt the ship falls under. It is now the duel's own fate (duelOf subSunk).
