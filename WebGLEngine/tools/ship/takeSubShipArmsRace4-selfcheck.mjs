// WebGLEngine/tools/ship/takeSubShipArmsRace4-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipArmsRace4-selfcheck.mjs      (seconds; flies a few pairs, none of the study's)
//
// THE FOURTH SUB-AGAINST-SHIP STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipArmsRace4.mjs).
//   1  THE SEEDS    three ranges, disjoint from each other, from every other study's in tools/ship (read off their pairs(first, n)), and from every seed the arena's
//                   gates, exploration and training flew
//   2  THE PAIRS    each pair is one scenario and two arms: A the default and the round-4 numbers (the record's); B round k-1's and round k's ship under round i's sub;
//                   C the hiding sub and the wary sub under the round-4 ship -- each flown directly, the same
//   3  THE RULES    credited needs the pooled z at 2 or more and no part at -2 or less; the leads are round 4 less default, round k less round k-1
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipArmsRace4.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as T from "../../brain/subShipTrainer.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as EV from "../../brain/subChargeEvasion.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("takeSubShipArmsRace4-selfcheck -- the fourth study, before any pair\n");

console.log("1. THE SEEDS");
{
    const mine = new Set([...S.SEEDS.A, ...S.SEEDS.B, ...S.SEEDS.C]);
    ok("!! THREE RANGES (32, 16 and 32 seeds), DISJOINT FROM EACH OTHER", S.SEEDS.A.length === 32 && S.SEEDS.B.length === 16 && S.SEEDS.C.length === 32 && mine.size === 80);
    const others = []; for (const f of fs.readdirSync(HERE).filter((f) => f.endsWith(".mjs") && !f.startsWith("takeSubShipArmsRace4"))) for (const m of fs.readFileSync(path.join(HERE, f), "utf8").matchAll(/pairs\((\d{6,})\s*,\s*(\d+)\)/g)) others.push([f, Number(m[1]), Number(m[2])]);
    const clash = others.filter(([, a, n]) => [...mine].some((s) => s >= a && s < a + n));
    const flown = [[1, 24], [101, 116], [201, 232], [301, 364], [401, 464], [501, 564], [601, 616], [701, 708], [801, 832], [901, 948], [1101, 1132], [1201, 1264], [1301, 1316], [1401, 1432], [1501, 1512], [1601, 1624], [1701, 1724], [2101, 2132], [2201, 2248], [2301, 2332], [2401, 2432], [2501, 2548]];
    const hit = [...mine].filter((s) => flown.some(([a, b]) => s >= a && s <= b) || T.TRAIN.includes(s) || T.HOLDOUT.includes(s));
    ok("!! AND FROM EVERY OTHER STUDY'S SEEDS IN tools/ship, AND EVERY SEED THE ARENA'S GATES, EXPLORATION AND TRAINING FLEW", others.length > 20 && clash.length === 0 && hit.length === 0, clash.map(([f, a]) => `${f} ${a}`).join(", ") || `${others.length} other ranges`);
}

console.log("2. THE PAIRS");
{
    const P = S.co2(), Q = S.co1(), rec = JSON.parse(fs.readFileSync(S.CO2_RECORD, "utf8"));
    ok("!! THE SHIPS AND SUBS ARE THE SECOND CO-TRAINING'S (pooled, 4 rounds), round 4's numbers not the default's", rec.pool === true && P.length === 5 && C.SHIP_NAMES.some((k) => P[4].ship[k] !== C.SHIP_DEFAULT[k]));
    const a = S.pairA(1302, "trained", "escort", P), mk = C.SUBS.trained;   // a seed where the two arms differ (the default's freighter sunk, round 4's sub)
    ok("!! A: THE DEFAULT AND THE ROUND-4 NUMBERS, THE SAME SUB, FIGHT AND SEED -- the value to the ship, flown directly, the same", a.def !== a.r4 && a.def === C.duelOf(mk, C.SHIP_DEFAULT, "escort", 1302).ship && a.r4 === C.duelOf(mk, P[4].ship, "escort", 1302).ship, JSON.stringify(a));
    const b = S.pairB(1303, 3, 1, "escort", P), m1 = () => makeSub(P[1].sub);   // a seed where rounds 0, 2 and 3 all differ under round 1's sub
    ok("!! B: ROUND k-1's SHIP AND ROUND k's UNDER ROUND i's SUB (k 1-4, i 0-4)", b.prev !== b.next && b.prev === C.duelOf(m1, P[2].ship, "escort", 1303).ship && b.prev !== C.duelOf(m1, P[0].ship, "escort", 1303).ship && b.next === C.duelOf(m1, P[3].ship, "escort", 1303).ship && JSON.stringify(S.ROUNDS) === "[1,2,3,4]", JSON.stringify(b));
    const c = S.pairC(1301, "escort", P, Q);   // a seed and fight where the first co-training's hider and the second's round-2 sub fare differently
    ok("!! C: THE HIDING SUB (the first co-training's round 2) AND THE WARY SUB UNDER THE ROUND-4 SHIP, sunk or not", c.hider === (C.duelOf(() => makeSub(Q[2].sub), P[4].ship, "escort", 1301).subSunk ? 1 : 0) && c.hider !== (C.duelOf(() => makeSub(P[2].sub), P[4].ship, "escort", 1301).subSunk ? 1 : 0) && c.wary === (C.duelOf(() => EV.makeWary(TA.makeTactician()), P[4].ship, "escort", 1301).subSunk ? 1 : 0), JSON.stringify(c));
}

console.log("3. THE RULES");
{
    const z = (v) => ({ z: v, mean: v, se: 1, n: 10 });
    ok("!! CREDITED NEEDS THE POOLED z AT 2 OR MORE AND NO PART AT -2 OR LESS", S.credited(z(2), [z(0), z(5)]) && !S.credited(z(1.99), [z(3)]) && !S.credited(z(4), [z(-2)]) && S.credited(z(4), [z(-1.99)]));
    const subs = Object.keys(C.SUBS), a = subs.flatMap((s, i) => [{ sub: s, def: 0, r4: 0.1 * i + 0.1 }, { sub: s, def: 0.5, r4: 0.6 }]);
    const b = [1, 2, 3, 4].flatMap((k) => [{ k, prev: 0, next: 0.2 }, { k, prev: 1, next: 1.4 }]), c = [{ hider: 1, wary: 0 }, { hider: 0, wary: 0 }, { hider: 1, wary: 1 }];
    const r = S.readingOf(a, b, c);
    ok("!! THE READING'S ARITHMETIC: round 4 less default, round k less round k-1, the sinkings", Math.abs(r.A.pooled.mean - 0.15) < 1e-12 && Math.abs(r.B.pooled.mean - 0.3) < 1e-12 && r.C.hider === 2 && r.C.wary === 1 && r.C.of === 3 && r.reasons.length === 3 && Object.keys(r.A.parts).length === 3 && Object.keys(r.B.parts).length === 4);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipArmsRace4.mjs"), "utf8"), main = src.slice(src.indexOf("import.meta.url === pathToFileURL")), guard = main.search(/if \(fs\.existsSync\(READING\)\) \{[^\n]*process\.exit\(1\)/), first = main.indexOf("pairA(");
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", guard >= 0 && first > guard);
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-30, before any pair): 8 mutants. 6 RED at first:
//   - fight A on exploration seeds;
//   - A's two arms both the default;
//   - B always under round 0's sub;
//   - credited without the no-part-trails clause;
//   - A's lead reversed;
//   - no once guard.
// B ON THE WRONG PAIR OF ROUNDS and C WITH THE WRONG HIDER were GREEN: the rows' seeds gave the two arms the same value. The rows now fly seeds where they differ (and
// say so), and A's row too.
