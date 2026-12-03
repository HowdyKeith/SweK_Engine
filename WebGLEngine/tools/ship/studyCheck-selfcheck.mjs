// WebGLEngine/tools/ship/studyCheck-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/studyCheck-selfcheck.mjs      (seconds)
//
// THE STUDIES' SHARED ROWS, HELD (tools/ship/studyCheck.mjs).
//   1  THE SEEDS   a study's own seeds are clear; a range that overlaps another study's, or a flown range, or the sub trainer's seeds is caught, and named
//   2  THE ONCE    a source that exits on its reading before its first pair passes; one with no guard, or the guard after the first pair, does not
//   3  THE LIST    FLOWN holds every range the studies' checks kept before the merge (the fifth co-training's and the mate's among them), each [first, last] in order
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as SC from "./studyCheck.mjs";
import * as T from "../../brain/subShipTrainer.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("studyCheck-selfcheck -- the studies' shared rows\n");
const pairs = (first, n) => Array.from({ length: n }, (_, i) => first + i);

console.log("1. THE SEEDS");
{
    const own = SC.seedsClear(HERE, "takeSubShipPair", pairs(2011001, 32)), overlap = SC.seedsClear(HERE, "takeSubShipPair", pairs(1931010, 4)), flown = SC.seedsClear(HERE, "takeSubShipPair", [2310]), trainer = SC.seedsClear(HERE, "takeSubShipPair", [T.TRAIN[0]], []);   // with no flown list: every trainer seed is also in FLOWN, so only this tells the clause apart
    ok("!! A STUDY'S OWN SEEDS ARE CLEAR (the pair study's, its own file left out)", own.ok, own.detail);
    ok("!! AN OVERLAP WITH ANOTHER STUDY IS CAUGHT AND NAMED; A FLOWN SEED IS CAUGHT; THE SUB TRAINER'S SEEDS ARE CAUGHT", !overlap.ok && /takeSubShipKgun/.test(overlap.detail) && !flown.ok && flown.hit.includes(2310) && !trainer.ok, `${overlap.detail} | ${flown.detail}`);
}

console.log("2. THE ONCE");
{
    const good = 'if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {\n    if (fs.existsSync(READING)) { console.error("read"); process.exit(1); }\n    a.push(pairOf(1));\n}';
    const none = good.replace(/    if \(fs\.existsSync[^\n]*\n/, ""), late = 'if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {\n    a.push(pairOf(1));\n    if (fs.existsSync(READING)) { console.error("read"); process.exit(1); }\n}';
    ok("!! THE GUARD BEFORE THE FIRST PAIR PASSES; NO GUARD, OR THE GUARD AFTER THE FIRST PAIR, DOES NOT", SC.onceGuardFirst(good, "pairOf(") && !SC.onceGuardFirst(none, "pairOf(") && !SC.onceGuardFirst(late, "pairOf("));
}

console.log("3. THE LIST");
{
    const must = [[2301, 2332], [2401, 2432], [2501, 2548], [2601, 2632], [2701, 2748], [2801, 2816], [2901, 2948], [3001, 3016], [3101, 3148], [3201, 3216], [3301, 3348], [1301, 1316], [1401, 1432]];
    ok("!! FLOWN HOLDS EVERY RANGE THE CHECKS KEPT, IN ORDER, EACH [first, last]", must.every(([a, b]) => SC.FLOWN.some(([x, y]) => x === a && y === b)) && SC.FLOWN.every(([a, b], i) => a <= b && (i === 0 || a > SC.FLOWN[i - 1][1])));
}
console.log("4. THE LEDGER");
{
    const L = SC.ledger(HERE), fake = SC.ledger(HERE, [[2011010, 2011012]]);
    ok("!! THE SEED LEDGER: every study's ranges, in order, none overlapping another's or a flown range; a flown range laid over one is reported", L.rows.length > 20 && L.rows.some((r) => r.file === "takeSubShipMate.mjs" && r.first === 2041001 && r.last === 2041032) && L.rows.every((r, i) => i === 0 || r.first >= L.rows[i - 1].first) && L.overlaps.length === 0 && fake.overlaps.some(([a, b]) => a.file === "takeSubShipPair.mjs" && b.file === "FLOWN"), `${L.rows.length} ranges, ${L.overlaps.length} overlaps`);
}
console.log("5. THE RULE AND THE FRAME (2026-12-02)");
{
    const right = (p, parts) => p.z >= 2 && parts.every((q) => q.z > -2), wrong = [["no part clause", (p) => p.z >= 2], ["the z at 1.99 credited", (p, parts) => p.z >= 1.99 && parts.every((q) => q.z > -2)],
        ["a part at -2 allowed", (p, parts) => p.z >= 2 && parts.every((q) => q.z >= -2)], ["a part at -1.99 refused", (p, parts) => p.z >= 2 && parts.every((q) => q.z > -1.99)], ["never credited", () => false]];
    const caught = wrong.filter(([, f]) => SC.ruleHolds(f).ok).map(([n]) => n);
    ok("!! THE STANDARD RULE: the right rule holds; each of five wrong ones is caught", SC.ruleHolds(right).ok && caught.length === 0, caught.join(", ") || "");
    const run = (rows) => spawnSync(process.execPath, ["--input-type=module", "-e", `import * as SC from ${JSON.stringify(new URL("./studyCheck.mjs", import.meta.url).href)}; const { ok, done } = SC.checker("t"); ${rows} done();`], { encoding: "utf8" });
    const good = run('ok("a", true);'), bad = run('ok("a", true); ok("b", false, "why");');
    ok("!! THE FRAME: all PASS exits 0; one FAIL row exits 1 and says so", good.status === 0 && /ALL PASS/.test(good.stdout) && bad.status === 1 && /  FAIL  b   why/.test(bad.stdout) && /1 FAILED/.test(bad.stdout), `${good.status} ${bad.status}`);
}
// 2026-12-02 (definitionGates, the v4937 publish merge): exports named by rows that hold them.
{
    const J = JSON.stringify;
    const dir = fs.mkdtempSync(path.join((await import("node:os")).tmpdir(), "otherranges-"));
    fs.writeFileSync(path.join(dir, "takeA.mjs"), "const s = pairs(123456, 10);\n"); fs.writeFileSync(path.join(dir, "takeA-selfcheck.mjs"), "pairs(111111, 3)\n");
    fs.writeFileSync(path.join(dir, "takeB.mjs"), "const s = pairs(234567, 5); const t = pairs(12, 3);\n"); fs.writeFileSync(path.join(dir, "studyCheckX.mjs"), "pairs(999999, 9)\n");
    const r1 = SC.otherRanges(dir, "takeA"), r2 = SC.otherRanges(dir, ["takeA.", "takeA-"]);
    fs.rmSync(dir, { recursive: true, force: true });
    ok("otherRanges: every other study's pairs(first, n) with a 6+ digit first, its own files (a prefix or a list of them) and studyCheck's left out", J(r1) === J([["takeB.mjs", 234567, 5]]) && J(r2) === J([["takeB.mjs", 234567, 5]]), J([r1, r2]));
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-12-02): 5 mutants. 4 RED at first:
//   - the exploration range dropped from FLOWN;
//   - another study's range ignored;
//   - the guard anywhere, not before the first pair;
//   - the study's own file read as another's.
// THE SUB TRAINER'S SEEDS IGNORED was GREEN: every one of them is also in FLOWN, so the row's seed was caught either way. The row now asks with an empty flown
// list, where only that clause catches it; red.
// SABOTAGE LOG (2026-12-02, the ledger): 1 mutant, RED: the ledger blind to flown ranges.
