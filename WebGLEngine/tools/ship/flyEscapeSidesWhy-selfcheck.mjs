// WebGLEngine/tools/ship/flyEscapeSidesWhy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeSidesWhy-selfcheck.mjs      (a few seconds; IT NEVER RUNS THE ROUND -- before the verdict it flies round 15's flies only on its own 4 lives and reads no record of this round's)
//
// THE GATE OF ESCAPE ROUND 17 (registered in brain/FLY_ESCAPE_SIDES_WHY_WIP.md before tools/ship/flyEscapeSidesWhy.mjs and tools/ship/takeFlyEscapeSidesWhy.mjs existed): why do sided eyes help?
//
//   1  THE ROUND'S NUMBERS      round 15's file and hash, the views, the coin's salt, the words; the registration says the same
//   2  THE VIEWS                REAL is round 15's flight; HELD and COIN rewrite only numbers 13 to 16, each mover's side fixed at its first tick; the fibres' difference is the two Giant Fibres'
//   3  THE RECORDS              made here, scores planted: W1, W2 and W3 each better, worse and not told; the broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no flight on the audit lives, no read of this round's records
//   5  THE VERDICT              the results file as committed unread at 597731a42: the checks, the reading to the line, W1 to W3, what is described, two views again, the note
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, this gate alone, rows red: T1 HELD follows the side each tick 1 | T2 the rewrite leaves the other eye 1 | T3 the coin unseeded by the draw 1 |
//   T4 the fibres one and the same 1 | T5 W1 against COIN 2 | T6 W1 over the CROSS flies 1 | T7 W3 reversed 2 | T8 alpha 0.05 1 | T9 REAL not checked against round 15 1 | T10 the command takes
//   another round 15 file 1 | T11 a flight on the audit lives before the verdict 2 | T12 an expectation moved 1. FINDINGS: T3 first went 0 red (nothing pinned the coin's seed); section 2 now does.
//   And building section 2: flipping the side changes a SIDES fly's decision on only 5 of 4,290 ticks (draw 501, 40 lives), so a whole flight can come out the same in another view; the check
//   compares the fibres' difference too. Restored, sha256 all identical.
// THE VERDICT'S SABOTAGES (2026-12-05, after the reading, the same runner, this gate alone): V1 the file's hash one digit off 1 | V2 the pinned reading 7 above 1 | V3 W1 against COIN 5 | V4 HELD
//   follows the side each tick 2 | V5 the note names another commit 1 | V6 the note keeps the scratch's conclusion 1 | V7 the note's W1 WORSE did not come 1 | V8 alpha 0.05 4 | V9 the whole round
//   flown after the marker 1. None went 0 red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as W from "./flyEscapeSidesWhy.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";
import { unpackWeights } from "./paintingFly.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), OWN = Object.freeze([123457, 123459, 123461, 123463]), OWN40 = Object.freeze(Array.from({ length: 40 }, (_, k) => 123457 + 2 * k));
const r15bytes = fs.readFileSync(path.join(ENG, W.R15_FILE)), r15 = r15bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), rec = (a, s) => r15.find((r) => r.kind === "draw" && r.arm === a && r.s === s);

console.log("flyEscapeSidesWhy-selfcheck -- escape round 17 (why do sided eyes help?): the numbers, the views, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! round 15's file, as committed (its hash), 98 records", W.R15_FILE === "brain/flyEscapeSidesRound.jsonl" && createHash("sha256").update(r15bytes).digest("hex") === W.R15_SHA256 && r15.length === 98);
    ok("!! three views REAL, HELD, COIN; the coin mulberry32 at 0x5eed00 + the draw; alpha 0.01; the results file", J(W.VIEWS) === J(["REAL", "HELD", "COIN"]) && W.COIN_SALT === 0x5eed00 && W.ALPHA === 0.01 && W.RESULTS === "brain/flyEscapeSidesWhyRound.jsonl");
    ok("!! the words", J(W.WORDS.W1) === J(["HOLDING EACH MOVER'S SIDE FROM FIRST SIGHT MAKES THE SIDED FLIES ESCAPE BETTER", "HOLDING EACH MOVER'S SIDE FROM FIRST SIGHT MAKES THE SIDED FLIES ESCAPE WORSE", "HOLDING EACH MOVER'S SIDE FROM FIRST SIGHT CANNOT BE TOLD APART FROM THE REAL SIDED VIEW"]) &&
        J(W.WORDS.W2) === J(["A RANDOM SIDE FOR EACH MOVER MAKES THE SIDED FLIES ESCAPE BETTER", "A RANDOM SIDE FOR EACH MOVER MAKES THE SIDED FLIES ESCAPE WORSE", "A RANDOM SIDE FOR EACH MOVER CANNOT BE TOLD APART FROM THE REAL SIDED VIEW"]) &&
        J(W.WORDS.W3) === J(["THE SIDED FLIES' GIANT FIBRES ARE DRIVEN FURTHER APART THAN THE BOTH-EYED FLIES'", "THE SIDED FLIES' GIANT FIBRES ARE DRIVEN LESS FAR APART THAN THE BOTH-EYED FLIES'", "THE SIDED FLIES' GIANT FIBRES CANNOT BE TOLD APART FROM THE BOTH-EYED FLIES' IN HOW FAR APART THEY ARE DRIVEN"]));
    const note = src("brain/FLY_ESCAPE_SIDES_WHY_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the views, the coin, the tests, the expectations", /\*\*HELD\*\*: each mover's side fixed at its first tick/.test(note) && /mulberry32 seeded with 0x5eed00 \+ the draw/.test(note) &&
        /W1 BETTER: 50\. W1 CANNOT: 45\. W1 WORSE: 5\. \* W2 WORSE: 55\. W2 CANNOT: 40\. W2 BETTER: 5\. \* W3 CANNOT: 60\. W3 FURTHER: 30\. W3 LESS: 10\./.test(note));
});

console.log("\n2. THE VIEWS (round 15's SIDES draw 501 and BOTH draw 501 on the gate's own 4 lives)");
section(() => {
    const o = new Float32Array(17); o[0] = 1; o[1] = 0.3; o[2] = 0.2; o[5] = 0.7; o[13] = 0.3; o[14] = 0.2;
    const l = W.rewrite(o, 1), r = W.rewrite(o, -1);
    ok("!! the rewrite moves the size and rate to the side given and 0 to the other, and touches nothing else", J([...l]) === J([...o]) && J([...r].slice(13)) === J([0, 0, Math.fround(0.3), Math.fround(0.2)]) && J([...r].slice(0, 13)) === J([...o].slice(0, 13)));
    const sides = rec("SIDES", 501), real = W.flyView("SIDES", sides, "REAL", OWN), p = W.R15.ROUND.policyOf("SIDES", 501); p.setParams(unpackWeights(sides.weights));
    const direct = W.R15.ROUND.auditScore((x) => p.act(x), OWN);
    ok("!! REAL IS ROUND 15's FLIGHT: the same score as the fly flown as round 15 flies it, and the fibres read after it change nothing", real.score === direct.score && real.caught === direct.caught);
    const sig = (x) => J([x.score, x.fed, x.caught, x.fledPass, x.gap]), real40 = W.flyView("SIDES", sides, "REAL", OWN40), held = W.flyView("SIDES", sides, "HELD", OWN40), coin = W.flyView("SIDES", sides, "COIN", OWN40), coin2 = W.flyView("SIDES", sides, "COIN", OWN40);
    ok("!! HELD and COIN each give the fly other inputs than REAL on the gate's 40 lives (the fibres differ; a decision flips on few ticks), and COIN is the same twice (its coin is seeded)", sig(held) !== sig(real40) && sig(coin) !== sig(real40) && sig(coin) === sig(coin2), J([sig(real40), sig(held), sig(coin)]));
    ok("!! the switches are counted by mover: some strikes and some passes switch side with the reflex's start in place", real.switched.strike[0] > 0 && real.switched.pass[0] > 0 && real.switched.strike[1] > 0 && real.switched.strike[1] <= real.switched.strike[0], J(real.switched));
    ok("!! the fibres' difference reads the two Giant Fibres (units 40 and 41) and is a mean over ticks with a mover", J(T.GF) === J([40, 41]) && Number.isFinite(real.gap) && real.gap >= 0 && /gap \+= Math\.abs\(h\[GF_R\] - h\[GF_L\]\); ticks\+\+/.test(src("tools/ship/flyEscapeSidesWhy.mjs")));
    const firstHeld = src("tools/ship/flyEscapeSidesWhy.mjs");
    ok("!! the coin is seeded with the salt plus the draw, as registered (one stream a fly, one flip a mover)", /const coin = mulberry32\(COIN_SALT \+ record\.s\)/.test(firstHeld));
    ok("!! a mover's side is fixed at its FIRST tick (a new mover is a new env.mover), from the left eye's size", /if \(o\[0\] > 0 && env\.mover !== mover\) \{ mover = env\.mover; side = view === "COIN" \? \(coin\(\) < 0\.5 \? 1 : -1\) : o\[SIZE_L\] > 0 \? 1 : -1;/.test(firstHeld));
});

console.log("\n3. THE RECORDS (made here)");
function planted(f) {
    const out = [], v = (score, gap) => ({ score, gap, switched: { strike: [10, 9], pass: [10, 7] } });
    for (const arm of ["SIDES", "CROSS"]) for (const s of W.R15.DRAWS) { const real = rec(arm, s).score, x = f(arm, s, real); out.push({ kind: "fly", arm, s, REAL: v(real, x.gap), HELD: v(x.held, 0), COIN: v(x.coin, 0) }); }
    for (const s of W.R15.DRAWS) out.push({ kind: "fly", arm: "BOTH", s, REAL: v(rec("BOTH", s).score, 0.3) });
    return out;
}
section(() => {
    const Ru = W.reading(planted((a, s, r) => ({ held: r + 0.001, coin: r + 0.001, gap: 0.4 })), r15), Rd = W.reading(planted((a, s, r) => ({ held: r - 0.001, coin: r - 0.001, gap: 0.2 })), r15), Re = W.reading(planted((a, s, r) => ({ held: r, coin: r, gap: 0.3 })), r15);
    ok("!! W1, W2, W3: above on every fly BETTER / FURTHER, below WORSE / LESS, the same on every fly CANNOT (a tie against the claim)", Ru.checks.length === 0 && Ru.W1.word === W.WORDS.W1[0] && Ru.W2.word === W.WORDS.W2[0] && Ru.W3.word === W.WORDS.W3[0] &&
        Rd.W1.word === W.WORDS.W1[1] && Rd.W2.word === W.WORDS.W2[1] && Rd.W3.word === W.WORDS.W3[1] && Re.W1.word === W.WORDS.W1[2] && Re.W1.ties === 32 && Re.W3.word === W.WORDS.W3[2], J(Ru.checks.slice(0, 2)));
    const Rs = W.reading(planted((a, s, r) => ({ held: a === "SIDES" ? r : r + 0.01, coin: r, gap: 0.3 })), r15);
    ok("!! W1 and W2 are of the SIDES flies only (the CROSS flies are described)", Rs.W1.word === W.WORDS.W1[2] && Rs.crossHeld === 32);
    const good = planted((a, s, r) => ({ held: r + 0.001, coin: r, gap: 0.3 })), broke = [["a fly missing", good.filter((r) => !(r.arm === "SIDES" && r.s === 510))], ["a fly twice", [...good, good[3]]],
        ["a REAL score not round 15's", good.map((r) => (r.arm === "CROSS" && r.s === 520 ? { ...r, REAL: { ...r.REAL, score: r.REAL.score + 1e-9 } } : r))], ["a view missing", good.map((r) => (r.arm === "SIDES" && r.s === 530 ? { ...r, COIN: undefined } : r))],
        ["a BOTH fly missing", good.filter((r) => !(r.arm === "BOTH" && r.s === 501))], ["a record of no kind", [...good, { kind: "draw" }]]];
    const R = broke.map(([n, L]) => [n, W.reading(L, r15)]);
    ok("!! checkRecords, called directly (v4939, so the census sees it named): nothing on the planted good set, and something on every broken one", W.checkRecords(good, r15).length === 0 && broke.every(([, L]) => W.checkRecords(L, r15).length > 0), broke.filter(([, L]) => W.checkRecords(L, r15).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
    ok("!! each of 6 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.W1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = W.readingLines(Ru);
    ok("readingLines prints the checks, the means, W1, W2 and W3 and their words, the switches", L.length === 9 && L.includes("  " + W.WORDS.W1[0]) && L.includes("  " + W.WORDS.W3[0]) && /^described: with the SIDES flies flying, 0\.9000 of strikes/.test(L.at(-1)));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run, read -- and others are not words", J(W.parseArgs(["run"])) === J({ cmd: "run" }) && J(W.parseArgs(["read"])) === J({ cmd: "read" }) && [[], ["run", "x"], ["job"], null].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeSidesWhy.mjs");
    ok("!! the command is this round's: it refuses another round 15 file and an existing results file, writes recordsOf once, prints no score", /W\.recordsOf\(r15\)/.test(c) && /!== W\.R15_SHA256\) \{ console\.error/.test(c) && /fs\.existsSync\(file\)\) \{ console\.error/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyEscapeSidesWhy-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0].replace(/\/\/.*$/gm, "");
    const flights = [...pre.matchAll(/W\.flyView\(([^)]*)\)/g)].map((m) => m[1]);
    ok("!! BEFORE THE VERDICT THIS GATE FLIES ONLY ON ITS OWN LIVES, RUNS NOTHING OF THE ROUND'S, READS NO RECORD OF THIS ROUND'S, and starts no process", parts.length === 2 && flights.length === 5 && flights.every((x) => /, OWN(40)?$/.test(x)) && !/W\.recordsOf\(|path\.join\(ENG, W\.RESULTS\)/.test(pre) && !/import[^;]*child_process/.test(me), J(flights));
});

// === THE VERDICT (brain/FLY_ESCAPE_SIDES_WHY_WIP.md section 7): the only flights on the audit lives and reads of this round's records are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at 597731a42 before it was read, and is read here from the file; two flies flown again, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, W.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = W.reading(lines, r15), of = (a, s) => lines.find((r) => r.arm === a && r.s === s);
    ok("!! the results file is the one the run wrote: 96 records, sha256 d12453986cbb76fa...", lines.length === 96 && createHash("sha256").update(bytes).digest("hex") === "d12453986cbb76fa003c696a30a2f976f871013546ffdad5d935b301d6991821");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(W.readingLines(R).slice(1)) === J([
        "means: SIDES REAL 0.7519 HELD 0.7505 COIN 0.7509 | CROSS REAL 0.7513 HELD 0.7501 COIN 0.7503 | BOTH 0.7495",
        "W1 (HELD against REAL, the same fly): 6 above, 26 below, 0 equal; exact two-sided p 5.351e-4",
        "  HOLDING EACH MOVER'S SIDE FROM FIRST SIGHT MAKES THE SIDED FLIES ESCAPE WORSE",
        "W2 (COIN against REAL, the same fly): 9 above, 23 below, 0 equal; exact two-sided p 2.006e-2",
        "  A RANDOM SIDE FOR EACH MOVER CANNOT BE TOLD APART FROM THE REAL SIDED VIEW",
        "W3 (the fibres' difference, SIDES against BOTH, the same draw): 11 above, 21 below, 0 equal; exact two-sided p 1.102e-1; means 0.2310 and 0.3167",
        "  THE SIDED FLIES' GIANT FIBRES CANNOT BE TOLD APART FROM THE BOTH-EYED FLIES' IN HOW FAR APART THEY ARE DRIVEN",
        "described: with the SIDES flies flying, 0.9735 of strikes and 0.6958 of passes switch side at least once; CROSS flies: HELD above REAL on 5 of 32, COIN below REAL on 18 of 32"]));
    ok("!! *** W1: HOLDING EACH MOVER'S SIDE FROM FIRST SIGHT MAKES THE SIDED FLIES ESCAPE WORSE (6 above, 26 below, p 5.4e-4) *** -- W2 and W3 CANNOT BE TOLD (9 to 23, p 0.020; 11 to 21, p 0.11)",
        R.W1.word === W.WORDS.W1[1] && R.W1.above === 6 && R.W1.below === 26 && R.W2.word === W.WORDS.W2[2] && R.W2.above === 9 && R.W2.below === 23 && R.W3.word === W.WORDS.W3[2] && R.W3.above === 11 && R.W3.below === 21);
    const cross = lines.filter((r) => r.arm === "CROSS"), lost = (R.means.SIDES.REAL - R.means.SIDES.HELD) / (R.means.SIDES.REAL - R.means.BOTH.REAL);
    ok("!! DESCRIBED: HELD loses about three-fifths of what sides gained over both eyes (0.0014 of 0.0024); the CROSS flies below REAL under HELD on 27 of 32", lost > 0.55 && lost < 0.65 && cross.filter((r) => r.HELD.score < r.REAL.score).length === 27, lost.toFixed(3));
    const again = (s, v) => W.flyView("SIDES", rec("SIDES", s), v);
    ok("!! FLOWN AGAIN AFTER THE READING: SIDES draw 517 HELD and draw 529 COIN give their records again to the bit", J(again(517, "HELD")) === J(of("SIDES", 517).HELD) && J(again(529, "COIN")) === J(of("SIDES", 529).COIN));
    const note = src("brain/FLY_ESCAPE_SIDES_WHY_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries the three words, the commit, that the scratch pointed the wrong way, the expectations against what came",
        /## 7\. The result/.test(note) && [R.W1, R.W2, R.W3].every((x) => res.includes(`\`${x.word}\``)) && /597731a42/.test(res) && /\*\*The scratch pointed the wrong way, and the round corrects it\.\*\*/.test(res) &&
        /W1 WORSE \(5\): \*\*came\*\*/.test(res) && /W1 BETTER \(50\): \*\*did not come\*\*/.test(res) && /W3 CANNOT \(60\): \*\*came\*\*/.test(res));
    const post = src("tools/ship/flyEscapeSidesWhy-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate flies two views again and nothing else, and starts no process", !/recordsOf\(/.test(post) && (post.match(/W\.flyView\(/g) || []).length === 1);
});
console.log(`\nflyEscapeSidesWhy-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
