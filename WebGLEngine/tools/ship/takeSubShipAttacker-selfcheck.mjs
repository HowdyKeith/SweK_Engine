// WebGLEngine/tools/ship/takeSubShipAttacker-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipAttacker-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE ATTACKER STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipAttacker.mjs).
//   1  THE SEEDS    two ranges of 32, disjoint from each other, from every other study's in tools/ship, and from every seed the arena's gates, exploration and training flew
//   2  THE PAIRS    the attacker (brain/subShipAttacker.json) and the other sub (A the knuckling sub, B the wary sub) against the same lone ship and seed; three ships
//   3  THE RULES    credited needs the pooled z at 2 or more and no ship at -2 or less; the lead the other's value to the ship less the attacker's
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipAttacker.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as T from "../../brain/subShipTrainer.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as EV from "../../brain/subChargeEvasion.mjs";
import { makeSub, TRAINED_THETA } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("takeSubShipAttacker-selfcheck -- the attacker study, before any pair\n");

console.log("1. THE SEEDS");
{
    const mine = new Set([...S.SEEDS.A, ...S.SEEDS.B]);
    ok("!! TWO RANGES OF 32, DISJOINT FROM EACH OTHER", S.SEEDS.A.length === 32 && S.SEEDS.B.length === 32 && mine.size === 64);
    const others = []; for (const f of fs.readdirSync(HERE).filter((f) => f.endsWith(".mjs") && !f.startsWith("takeSubShipAttacker"))) for (const m of fs.readFileSync(path.join(HERE, f), "utf8").matchAll(/pairs\((\d{6,})\s*,\s*(\d+)\)/g)) others.push([f, Number(m[1]), Number(m[2])]);
    const clash = others.filter(([, a, n]) => [...mine].some((s) => s >= a && s < a + n));
    const flown = [[1, 24], [101, 116], [201, 232], [301, 364], [401, 464], [501, 564], [601, 616], [701, 708], [801, 832], [901, 948], [1101, 1132], [1201, 1264], [1301, 1316], [1401, 1432], [1501, 1512], [1601, 1624], [1701, 1724], [2101, 2132], [2201, 2248], [2301, 2332], [2401, 2432], [2501, 2548], [2601, 2632], [2701, 2748], [2801, 2816], [2901, 2948], [3001, 3016], [3101, 3148], [3201, 3216], [3301, 3348]];
    const hit = [...mine].filter((s) => flown.some(([a, b]) => s >= a && s <= b) || T.TRAIN.includes(s) || T.HOLDOUT.includes(s));
    ok("!! AND FROM EVERY OTHER STUDY'S SEEDS IN tools/ship, AND EVERY SEED THE ARENA'S GATES, EXPLORATION AND TRAINING FLEW (the fifth co-training's and the mate's among them)", others.length > 20 && clash.length === 0 && hit.length === 0, clash.map(([f, a]) => `${f} ${a}`).join(", ") || `${others.length} other ranges`);
}

console.log("2. THE PAIRS");
{
    const rec = JSON.parse(fs.readFileSync(S.ATTACKER_RECORD, "utf8")), A = S.attackerTheta();
    ok("!! THE ATTACKER IS THE RECORD'S (the third try: from the trained sub, weight 4, sunk penalty 3, against the co4 ships), not the trained sub; THREE SHIPS, the hard one the credited numbers with the K-gun",
        rec.start === "trained" && rec.weight === 4 && rec.sunkPenalty === 3 && rec.shipsFrom === "co4" && Object.keys(A).some((k) => A[k] !== TRAINED_THETA[k]) && JSON.stringify(Object.keys(S.SHIPS)) === JSON.stringify(["default", "default with the K-gun", "hard"]) && JSON.stringify(S.SHIPS.hard) === JSON.stringify({ ...HELM.HEDGEHOG_CREDITED, kgun: true }) && S.SHIPS.default === C.SHIP_DEFAULT);
    // seeds where the two arms differ (found on exploration seeds; none of the study's)
    const a = S.pairOf(2302, "default", "knuckle", A);
    ok("!! A: THE KNUCKLING SUB AND THE ATTACKER, THE SAME LONE SHIP AND SEED -- the value to the ship, flown directly, the same (2302: they differ)", a.other !== a.attacker && a.other === C.duelOf(() => EV.withChargeEvasion(TA.makeTactician()), C.SHIP_DEFAULT, "alone", 2302).ship && a.attacker === C.duelOf(() => makeSub(A), C.SHIP_DEFAULT, "alone", 2302).ship, JSON.stringify(a));
    const b = S.pairOf(2303, "default", "wary", A);
    ok("!! B: THE WARY SUB AND THE ATTACKER (2303: they differ)", b.other !== b.attacker && b.other === C.duelOf(() => EV.makeWary(TA.makeTactician()), C.SHIP_DEFAULT, "alone", 2303).ship && b.attacker === C.duelOf(() => makeSub(A), C.SHIP_DEFAULT, "alone", 2303).ship, JSON.stringify(b));
}

console.log("3. THE RULES");
{
    const z = (v) => ({ z: v, mean: v, se: 1, n: 10 });
    ok("!! CREDITED NEEDS THE POOLED z AT 2 OR MORE AND NO PART AT -2 OR LESS", S.credited(z(2), [z(0), z(5)]) && !S.credited(z(1.99), [z(3)]) && !S.credited(z(4), [z(-2)]) && S.credited(z(4), [z(-1.99)]));
    const rows = Object.keys(S.SHIPS).flatMap((k) => [{ ship: k, other: 1, attacker: 0.5, otherHurt: 1, attackerHurt: 0, otherSunk: 1, attackerSunk: 0 }, { ship: k, other: 0, attacker: -0.3, otherHurt: 0, attackerHurt: 1, otherSunk: 0, attackerSunk: 0 }]);
    const r = S.readingOf(rows, rows.map((x) => ({ ...x, other: x.attacker - 1 })));
    ok("!! THE READING'S ARITHMETIC: the other's value less the attacker's (above 0: the attacker the harder), by ship; the hurts and sinkings counted", Math.abs(r.A.pooled.mean - 0.4) < 1e-12 && Math.abs(r.B.pooled.mean + 1) < 1e-12 && !r.B.credited && r.A.counts.otherSunk === 3 && r.A.counts.attackerHurt === 3 && Object.keys(r.A.parts).length === 3);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipAttacker.mjs"), "utf8"), main = src.slice(src.indexOf("import.meta.url === pathToFileURL")), guard = main.search(/if \(fs\.existsSync\(READING\)\) \{[^\n]*process\.exit\(1\)/), first = main.indexOf("pairOf(");
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", guard >= 0 && first > guard);
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-12-01, before any pair): 7 mutants, all RED at first:
//   - A on exploration seeds;
//   - the attacker the trained sub;
//   - A against the wary sub, not the knuckling one;
//   - the hard ship without the K-gun;
//   - credited without the no-ship-trails clause;
//   - the lead reversed;
//   - no once guard.
// The rows' seeds were picked, on exploration seeds, where the two arms differ.
