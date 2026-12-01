// WebGLEngine/tools/ship/takeSubShipArmsRace6-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipArmsRace6-selfcheck.mjs      (seconds; flies a few pairs, none of the study's)
//
// THE SIXTH SUB-AGAINST-SHIP STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipArmsRace6.mjs).
//   1  THE SEEDS    two ranges of 32, disjoint from each other, from every other study's in tools/ship, and from every seed the arena's gates, exploration and
//                   training flew
//   2  THE PAIRS    A the hard ship and the co4 ship (the fourth co-training's round 4), the same sub, fight and seed; B the co3 sub and the co4 sub, the same ship
//   3  THE RULES    credited needs the pooled z at 2 or more and no part at -2 or less; A's lead co4 less hard (to the ship), B's co4 less co3 (to the sub)
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipArmsRace6.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as T from "../../brain/subShipTrainer.mjs";
import { makeSub, CO3_THETA } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("takeSubShipArmsRace6-selfcheck -- the sixth study, before any pair\n");

console.log("1. THE SEEDS");
{
    const mine = new Set([...S.SEEDS.A, ...S.SEEDS.B]);
    ok("!! TWO RANGES OF 32, DISJOINT FROM EACH OTHER", S.SEEDS.A.length === 32 && S.SEEDS.B.length === 32 && mine.size === 64);
    const others = []; for (const f of fs.readdirSync(HERE).filter((f) => f.endsWith(".mjs") && !f.startsWith("takeSubShipArmsRace6"))) for (const m of fs.readFileSync(path.join(HERE, f), "utf8").matchAll(/pairs\((\d{6,})\s*,\s*(\d+)\)/g)) others.push([f, Number(m[1]), Number(m[2])]);
    const clash = others.filter(([, a, n]) => [...mine].some((s) => s >= a && s < a + n));
    const flown = [[1, 24], [101, 116], [201, 232], [301, 364], [401, 464], [501, 564], [601, 616], [701, 708], [801, 832], [901, 948], [1101, 1132], [1201, 1264], [1301, 1316], [1401, 1432], [1501, 1512], [1601, 1624], [1701, 1724], [2101, 2132], [2201, 2248], [2301, 2332], [2401, 2432], [2501, 2548], [2601, 2632], [2701, 2748], [2801, 2816], [2901, 2948]];
    const hit = [...mine].filter((s) => flown.some(([a, b]) => s >= a && s <= b) || T.TRAIN.includes(s) || T.HOLDOUT.includes(s));
    ok("!! AND FROM EVERY OTHER STUDY'S SEEDS IN tools/ship, AND EVERY SEED THE ARENA'S GATES, EXPLORATION AND TRAINING FLEW", others.length > 20 && clash.length === 0 && hit.length === 0, clash.map(([f, a]) => `${f} ${a}`).join(", ") || `${others.length} other ranges`);
}

console.log("2. THE PAIRS");
{
    const rec = JSON.parse(fs.readFileSync(S.CO4_RECORD, "utf8")), P = S.co4();
    ok("!! THE CO4 SHIP AND SUB ARE THE FOURTH CO-TRAINING'S LAST (pooled, the K-gun on); THE HARD SHIP THE CREDITED NUMBERS WITH THE K-GUN; FOUR SUBS (the co3 sub among them)",
        rec.tool.endsWith("co4") && rec.kgun === true && JSON.stringify(P) === JSON.stringify(rec.pairs[rec.rounds]) && P.ship.kgun === true && JSON.stringify(S.HARD) === JSON.stringify({ ...HELM.HEDGEHOG_CREDITED, kgun: true }) && JSON.stringify(Object.keys(S.SUBS)) === JSON.stringify([...Object.keys(C.SUBS), "co3"]));
    // seeds and fights where the two arms differ (found on exploration seeds; none of the study's)
    const a = S.pairA(2301, "trained", "escort", P);
    ok("!! A: THE HARD SHIP AND THE CO4 SHIP, THE SAME SUB, FIGHT AND SEED -- the value to the ship, flown directly, the same (2301 escorting: they differ)", a.hard !== a.co4 && a.hard === C.duelOf(C.SUBS.trained, { ...HELM.HEDGEHOG_CREDITED, kgun: true }, "escort", 2301).ship && a.co4 === C.duelOf(C.SUBS.trained, rec.pairs.at(-1).ship, "escort", 2301).ship, JSON.stringify(a));
    const b = S.pairB(2301, "hard", "escort", P);
    ok("!! B: THE CO3 SUB AND THE CO4 SUB, THE SAME SHIP -- the score to the sub, flown directly, the same (2301 escorting: they differ)", b.co3 !== b.co4 && b.co3 === C.duelOf(() => makeSub(CO3_THETA), S.HARD, "escort", 2301).sub && b.co4 === C.duelOf(() => makeSub(rec.pairs.at(-1).sub), S.HARD, "escort", 2301).sub && JSON.stringify(Object.keys(S.shipsB(P))) === JSON.stringify(["default with the K-gun", "hard", "co4"]), JSON.stringify(b));
}

console.log("3. THE RULES");
{
    const z = (v) => ({ z: v, mean: v, se: 1, n: 10 });
    ok("!! CREDITED NEEDS THE POOLED z AT 2 OR MORE AND NO PART AT -2 OR LESS", S.credited(z(2), [z(0), z(5)]) && !S.credited(z(1.99), [z(3)]) && !S.credited(z(4), [z(-2)]) && S.credited(z(4), [z(-1.99)]));
    const a = Object.keys(S.SUBS).flatMap((k) => [{ sub: k, hard: 0, co4: 0.3 }, { sub: k, hard: 1, co4: 1.1 }]), b = ["default with the K-gun", "hard", "co4"].flatMap((k) => [{ ship: k, co3: 0, co4: -0.5 }, { ship: k, co3: 0.2, co4: -0.1 }]), r = S.readingOf(a, b);
    ok("!! THE READING'S ARITHMETIC: A co4 less hard by sub, B co4 less co3 by ship", Math.abs(r.A.pooled.mean - 0.2) < 1e-12 && Math.abs(r.B.pooled.mean + 0.4) < 1e-12 && Object.keys(r.A.parts).length === 4 && Object.keys(r.B.parts).length === 3 && !r.B.credited);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipArmsRace6.mjs"), "utf8"), main = src.slice(src.indexOf("import.meta.url === pathToFileURL")), guard = main.search(/if \(fs\.existsSync\(READING\)\) \{[^\n]*process\.exit\(1\)/), first = main.indexOf("pairA(");
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", guard >= 0 && first > guard);
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);


// SABOTAGE LOG (2026-12-01, before any pair): 7 mutants, all RED at first:
//   - A on exploration seeds;
//   - the hard ship without the K-gun;
//   - the co3 sub left out of A;
//   - B's co4 sub the co3 one;
//   - credited without the no-part-trails clause;
//   - the lead reversed;
//   - no once guard.
// The rows' seeds were picked, on exploration seeds, where the two arms differ.
