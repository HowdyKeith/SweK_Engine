// WebGLEngine/tools/ship/takeSubShipPair-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipPair-selfcheck.mjs      (seconds; flies a few fights, none of the study's)
//
// THE PAIR STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipPair.mjs).
//   1  THE SEEDS    one range of 32, disjoint from every other study's in tools/ship and from every seed the arena's gates, exploration and training flew
//   2  THE PAIRS    the hard ship (the credited numbers with the K-gun) alone, and with a mate (a hedgehog corvette with the K-gun, 250 m astern and abeam), the same sub
//                   and seed, no freighter; five subs (the hider, the co3 sub, the trained sub, the screen raider, the wary sub)
//   3  THE RULES    credited needs the z at 2 or more and no sub at -2 or less; the lead pair less one; the value +1 the sub sunk, -1 the lead sunk
//   4  THE ONCE     a second reading is refused, before any pair
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipPair.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as T from "../../brain/subShipTrainer.mjs";
import { makeSub, TRAINED_THETA, HIDER_THETA, CO3_THETA } from "../../brain/subShipTrainedSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("takeSubShipPair-selfcheck -- the pair study, before any pair\n");

console.log("1. THE SEEDS");
{
    const mine = new Set(S.SEEDS);
    const others = []; for (const f of fs.readdirSync(HERE).filter((f) => f.endsWith(".mjs") && !f.startsWith("takeSubShipPair"))) for (const m of fs.readFileSync(path.join(HERE, f), "utf8").matchAll(/pairs\((\d{6,})\s*,\s*(\d+)\)/g)) others.push([f, Number(m[1]), Number(m[2])]);
    const clash = others.filter(([, a, n]) => [...mine].some((s) => s >= a && s < a + n));
    const flown = [[1, 24], [101, 116], [201, 232], [301, 364], [401, 464], [501, 564], [601, 616], [701, 708], [801, 832], [901, 948], [1101, 1132], [1201, 1264], [1301, 1316], [1401, 1432], [1501, 1512], [1601, 1624], [1701, 1724], [2101, 2132], [2201, 2248], [2301, 2332], [2401, 2432], [2501, 2548], [2601, 2632], [2701, 2748], [2801, 2816], [2901, 2948]];
    const hit = [...mine].filter((s) => flown.some(([a, b]) => s >= a && s <= b) || T.TRAIN.includes(s) || T.HOLDOUT.includes(s));
    ok("!! 32 SEEDS, DISJOINT FROM EVERY OTHER STUDY'S IN tools/ship AND EVERY SEED THE ARENA'S GATES, EXPLORATION AND TRAINING FLEW", S.SEEDS.length === 32 && mine.size === 32 && others.length > 20 && clash.length === 0 && hit.length === 0, clash.map(([f, a]) => `${f} ${a}`).join(", ") || `${others.length} other ranges`);
}

console.log("2. THE PAIRS");
{
    ok("!! THE HARD SHIP IS THE CREDITED NUMBERS WITH THE K-GUN; THE MATE 250 m ASTERN AND ABEAM; FIVE SUBS, the hider, co3 and trained among them by their numbers",
        JSON.stringify(S.HARD) === JSON.stringify({ ...HELM.HEDGEHOG_CREDITED, kgun: true }) && JSON.stringify(S.MATE_STATION) === "[-250,250]" && JSON.stringify(Object.keys(S.SUBS)) === JSON.stringify(["hider", "co3", "trained", "screen raider", "wary"]));
    // a seed where the two arms differ (found on exploration seeds): alone it misses the trained sub, the pair sinks it
    const p = S.pairOf(2304, "trained"), direct = (mate, theta = TRAINED_THETA) => { const sc = D.scenario(2304, { cls: "corvette", helm: "hedgehog", ...(mate ? { escorts: [{ cls: "corvette", helm: "hedgehog", station: [-250, 250], opts: { kgun: true } }] } : {}) }); const r = D.duel({ tactics: makeSub(theta), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...HELM.HEDGEHOG_CREDITED, kgun: true }) }); return (r.subFate === "sunk" ? 1 : 0) - (r.winner === "sub" ? 1 : 0); };
    ok("!! ONE SHIP AGAINST THE PAIR, THE SAME SUB AND SEED, flown directly, the same (2304, the trained sub: they differ)", p.one !== p.pair && p.one === direct(false) && p.pair === direct(true), JSON.stringify(p));
    // (made stronger when the hider swapped for the co3 sub came back green: at 2304 the two fare alike) at 2301 the pair sinks the co3 sub and not the hider
    const directAt = (seed, theta) => { const sc0 = D.scenario(seed, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: [-250, 250], opts: { kgun: true } }] }); const r = D.duel({ tactics: makeSub(theta), pilot: AS.pilot() }, sc0, { helm: HELM.makeHelm("hedgehog", { base: sc0.ship.heading, ...HELM.HEDGEHOG_CREDITED, kgun: true }) }); return (r.subFate === "sunk" ? 1 : 0) - (r.winner === "sub" ? 1 : 0); };
    const sh = S.fight(2301, "hider", true), sc = S.fight(2301, "co3", true);
    ok("!! EACH SUB IS FLOWN BY ITS OWN NUMBERS (2301 with the mate: the hider's and the co3 sub's fights flown directly, the same -- and different from each other)", sh.value === directAt(2301, HIDER_THETA) && sc.value === directAt(2301, CO3_THETA) && sh.value !== sc.value, JSON.stringify([sh.value, sc.value]));
}

console.log("3. THE RULES");
{
    const z = (v) => ({ z: v, mean: v, se: 1, n: 10 });
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO SUB AT -2 OR LESS", S.credited(z(2), [z(0), z(5)]) && !S.credited(z(1.99), [z(3)]) && !S.credited(z(4), [z(-2)]) && S.credited(z(4), [z(-1.99)]));
    const rows = Object.keys(S.SUBS).flatMap((k) => [{ sub: k, one: 0, pair: 1, oneSunk: 0, pairSunk: 1, oneLost: 0, pairLost: 0 }, { sub: k, one: -1, pair: -1, oneSunk: 0, pairSunk: 0, oneLost: 1, pairLost: 1 }]), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: pair less one, by sub; the sinkings and the losses counted", Math.abs(r.pooled.mean - 0.5) < 1e-12 && r.by.hider.pairSunk === 1 && r.by.hider.oneSunk === 0 && r.by.wary.oneLost === 1 && Object.keys(r.parts).length === 5 && r.reasons.length === 1);
}

console.log("4. THE ONCE");
{
    const src = fs.readFileSync(path.join(HERE, "takeSubShipPair.mjs"), "utf8"), main = src.slice(src.indexOf("import.meta.url === pathToFileURL")), guard = main.search(/if \(fs\.existsSync\(READING\)\) \{[^\n]*process\.exit\(1\)/), first = main.indexOf("pairOf(");
    ok("!! A SECOND READING IS REFUSED: the program exits, before its first pair, when its reading is there", guard >= 0 && first > guard);
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-12-01, before any pair): 7 mutants. 6 RED at first:
//   - exploration seeds;
//   - the pair without its mate;
//   - the hard ship without the K-gun;
//   - credited without the no-sub-trails clause;
//   - the lead reversed;
//   - no once guard.
// THE HIDER SWAPPED FOR THE CO3 SUB was GREEN: on the row's seed (2304) the two fared alike. The row now flies 2301, where the pair sinks the co3 sub and not the
// hider; red.
