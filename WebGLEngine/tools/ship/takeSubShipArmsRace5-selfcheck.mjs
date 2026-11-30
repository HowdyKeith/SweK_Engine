// WebGLEngine/tools/ship/takeSubShipArmsRace5-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipArmsRace5-selfcheck.mjs      (seconds; flies a few pairs, none of the study's)
//
// THE FIFTH SUB-AGAINST-SHIP STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipArmsRace5.mjs).
//   1  THE SEEDS    two ranges of 32, disjoint from each other, from every other study's in tools/ship, and from every seed the arena's gates, exploration and
//                   training flew
//   2  THE PAIRS    A the trained sub and the co3 sub (the third co-training's last), B the wary sub and the co3 sub, the same ship, fight and seed
//   3  THE RULES    credited needs the pooled z at 2 or more and no ship at -2 or less; A's lead co3 less trained (to the sub), B's wary less co3 (to the ship)
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipArmsRace5.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as T from "../../brain/subShipTrainer.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as EV from "../../brain/subChargeEvasion.mjs";
import { makeSub, TRAINED_THETA } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("takeSubShipArmsRace5-selfcheck -- the fifth study, before any pair\n");

console.log("1. THE SEEDS");
{
    const mine = new Set([...S.SEEDS.A, ...S.SEEDS.B]);
    ok("!! TWO RANGES OF 32, DISJOINT FROM EACH OTHER", S.SEEDS.A.length === 32 && S.SEEDS.B.length === 32 && mine.size === 64);
    const others = []; for (const f of fs.readdirSync(HERE).filter((f) => f.endsWith(".mjs") && !f.startsWith("takeSubShipArmsRace5"))) for (const m of fs.readFileSync(path.join(HERE, f), "utf8").matchAll(/pairs\((\d{6,})\s*,\s*(\d+)\)/g)) others.push([f, Number(m[1]), Number(m[2])]);
    const clash = others.filter(([, a, n]) => [...mine].some((s) => s >= a && s < a + n));
    const flown = [[1, 24], [101, 116], [201, 232], [301, 364], [401, 464], [501, 564], [601, 616], [701, 708], [801, 832], [901, 948], [1101, 1132], [1201, 1264], [1301, 1316], [1401, 1432], [1501, 1512], [1601, 1624], [1701, 1724], [2101, 2132], [2201, 2248], [2301, 2332], [2401, 2432], [2501, 2548], [2601, 2632], [2701, 2748]];
    const hit = [...mine].filter((s) => flown.some(([a, b]) => s >= a && s <= b) || T.TRAIN.includes(s) || T.HOLDOUT.includes(s));
    ok("!! AND FROM EVERY OTHER STUDY'S SEEDS IN tools/ship, AND EVERY SEED THE ARENA'S GATES, EXPLORATION AND TRAINING FLEW", others.length > 20 && clash.length === 0 && hit.length === 0, clash.map(([f, a]) => `${f} ${a}`).join(", ") || `${others.length} other ranges`);
}

console.log("2. THE PAIRS");
{
    const rec = JSON.parse(fs.readFileSync(S.CO3_RECORD, "utf8")), co3 = S.co3Sub();
    ok("!! THE CO3 SUB IS THE THIRD CO-TRAINING'S LAST (pooled, its sub given 60 steps), not the trained sub; the ships the default and the credited numbers", rec.tool.endsWith("co3") && rec.pool === true && rec.subIterations === 60 && JSON.stringify(co3) === JSON.stringify(rec.pairs[rec.rounds].sub) && Object.keys(co3).some((k) => co3[k] !== TRAINED_THETA[k]) && S.SHIPS.credited === HELM.HEDGEHOG_CREDITED && JSON.stringify(S.SHIPS.default) === JSON.stringify(C.SHIP_DEFAULT));
    // seeds and fights where the two arms differ (found on exploration seeds; none of the study's)
    const a = S.pairA(2301, "credited", "escort", co3);
    ok("!! A: THE TRAINED SUB AND THE CO3 SUB, THE SAME SHIP, FIGHT AND SEED -- the score to the sub, flown directly, the same (2301 escorting: they differ)", a.trained !== a.co3 && a.trained === C.duelOf(() => makeSub(TRAINED_THETA), HELM.HEDGEHOG_CREDITED, "escort", 2301).sub && a.co3 === C.duelOf(() => makeSub(co3), HELM.HEDGEHOG_CREDITED, "escort", 2301).sub, JSON.stringify(a));
    const b = S.pairB(2304, "credited", "escort", co3);
    ok("!! B: THE WARY SUB AND THE CO3 SUB -- the value to the SHIP, flown directly, the same (2304 escorting: they differ)", b.wary !== b.co3 && b.wary === C.duelOf(() => EV.makeWary(TA.makeTactician()), HELM.HEDGEHOG_CREDITED, "escort", 2304).ship && b.co3 === C.duelOf(() => makeSub(co3), HELM.HEDGEHOG_CREDITED, "escort", 2304).ship, JSON.stringify(b));
}

console.log("3. THE RULES");
{
    const z = (v) => ({ z: v, mean: v, se: 1, n: 10 });
    ok("!! CREDITED NEEDS THE POOLED z AT 2 OR MORE AND NO PART AT -2 OR LESS", S.credited(z(2), [z(0), z(5)]) && !S.credited(z(1.99), [z(3)]) && !S.credited(z(4), [z(-2)]) && S.credited(z(4), [z(-1.99)]));
    const ships = Object.keys(S.SHIPS), a = ships.flatMap((s) => [{ ship: s, trained: 0, co3: 0.3, trainedHurt: 1, co3Hurt: 0 }, { ship: s, trained: -1, co3: -0.9, trainedHurt: 0, co3Hurt: 1 }]);
    const b = ships.flatMap((s) => [{ ship: s, wary: 0, co3: 0.5, waryHurt: 0, co3Hurt: 1 }, { ship: s, wary: 0, co3: 1.5, waryHurt: 0, co3Hurt: 0 }]), r = S.readingOf(a, b);
    ok("!! THE READING'S ARITHMETIC: A co3 less trained (to the sub), B wary less co3 (to the ship: the wary sub the harder here), the hurts counted", Math.abs(r.A.pooled.mean - 0.2) < 1e-12 && Math.abs(r.B.pooled.mean + 1) < 1e-12 && !r.B.credited && r.A.hurt.trained === 2 && r.A.hurt.co3 === 2 && r.B.hurt.co3 === 2 && r.B.hurt.wary === 0 && Object.keys(r.A.parts).length === 2);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipArmsRace5.mjs"), "utf8"), main = src.slice(src.indexOf("import.meta.url === pathToFileURL")), guard = main.search(/if \(fs\.existsSync\(READING\)\) \{[^\n]*process\.exit\(1\)/), first = main.indexOf("pairA(");
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", guard >= 0 && first > guard);
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-30, before any pair): 7 mutants, all RED at first:
//   - A on exploration seeds;
//   - the co3 sub the trained one;
//   - B's lead reversed;
//   - credited without the no-part-trails clause;
//   - both ships the credited one;
//   - B against the trained sub, not the wary one;
//   - no once guard.
// The rows' seeds were picked, on exploration seeds, where the two arms differ.
