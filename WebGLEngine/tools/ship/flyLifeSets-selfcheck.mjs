// WebGLEngine/tools/ship/flyLifeSets-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyLifeSets-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- it flies 4 lives of its own, and it starts no process)
//
// THE GATE OF THE LIFE-SETS ROUND (registered in brain/FLY_LIFE_SETS_WIP.md before tools/ship/flyLifeSets.mjs and tools/ship/takeFlyLifeSets.mjs existed): how often does the course-lift
// comparison turn round between two random halves of 400 lives, and is the two-sets rule written?
//
//   1  THE ROUND'S NUMBERS      the flies, the 400 lives (none of any earlier round's), 1000 splits from seed 20261128, the rule's thresholds; the registration says the same
//   2  THE FLYING               a life's number is the rounds' own scorer on that life alone, and the kept lives' mean is the scorer over them to the bit
//   3  THE SPLITS AND READINGS  the splits are disjoint halves covering the 400 and fixed by the seed; a half reading is the course-lift reading; F1, F2, F3 and the rule on made records
//   4  THE COMMAND              it is this round's; no flight of the round's, no process
//   5  THE VERDICT              the results file by its hash; the whole 400, F1 to F3 and the rule; H16BYC draw 12 re-flown to the bit (about two minutes); the note and the backlog say it
// SABOTAGE LOG (2026-11-28) -- byte-safe runner, this gate alone, rows red: L1 the lives another round's 1 | L2 plain at sigma 0.4 2 | L3 the 26-type flight in the plain scene 2 |
//   L4 Sattolo's shuffle 0 -- A FINDING, twice: the splits were not pinned, then five lives were too few (Sattolo gave the same five); the whole first split's hash is pinned, L4c 2 |
//   L5 a half of 199 2 | L6 the lift without the plain home 0 -- A FINDING: every made plain home was 0.5; a fixture where the plain reverses it, L6b 1 | L7 F1 one way only 1 |
//   L8 a CANNOT not counted as failing to repeat 0 -- A FINDING, twice: no made half was CANNOT; a noisy fixture now has them, L8c 1 | L9 F3's threshold 0.20 1 |
//   L10 the rule AND 0 -- A FINDING: no fixture split F2 from F3; ruleWritten's corners, L10b 1 | L11 the weights not checked 1 | L12 the plain whole-set mean not compared 0 --
//   A FINDING: the case broke the 26-type mean only (and && bound tighter than ||); a plain case, L12b 1, L12c 1 | L13 the whole-set check over 399 lives 1 |
//   L14 the second flight's 26-type numbers not kept 1 | M1 an expectation moved 1.
// VERDICT SABOTAGES (2026-11-28, after the reading): V1 the note's F3 written 0.2932 1 | V2 the backlog row not DONE 1 | V3 the note drops how the rule binds the correction-tracks
//   round 1 | V5 the re-flight on 399 lives 3 | V4 the whole reading over the first 200 lives 1. And one red the verdict section itself drew before it was sabotaged: section 4's
//   one-perLife rule now covers sections 1 to 4, and the verdict may re-fly one committed fly (H16BYC draw 12) and nothing else.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import * as E from "./flyLifeSets.mjs";
import * as TS from "./flySceneTally.mjs";
import * as S from "./flySceneTypes.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import * as CL from "./flyCourseLift.mjs";
import * as FS from "./flyTallyShare.mjs";
import * as G from "./flyTallyCorrect.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const FOUR = [880611, 880612, 880613, 880614];
const F = Object.fromEntries(Object.entries(E.FILES).map(([k, f]) => [k, E.fileOf(fs.readFileSync(path.join(ENG, f)))]));

console.log("flyLifeSets-selfcheck -- the life-sets round (does an arm comparison turn round between two halves of the lives?): the numbers, the flying, the splits, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the compass-noise round's 48 flies, the course-lift round's pairs by draw, alpha 0.01, 1000 splits from seed 20261128, this round's own results file",
        E.SEEDS === TS.SEEDS && J(E.ARMS) === J(["HOMEP", "COURSE64", "HOME16", "H16BYC"]) && E.PAIRS === CL.PAIRS && E.ALPHA === 0.01 && E.SPLITS === 1000 && E.SPLIT_SEED === 20261128 &&
        E.RESULTS === "brain/flyLifeSetsRound.jsonl" && !Object.values(E.FILES).includes(E.RESULTS));
    const earlier = new Set([...TS.AUDIT, ...FS.FRESH, ...G.DEV, ...G.HELD, ...Array.from({ length: 30 }, (_, k) => 90000001 + 7919 * k)]);
    ok("!! 400 FRESH LIVES at 120000001 (step 7919), none of any earlier round's (the old audit, the tally-share round's, the corrected-tally round's DEV and HELD, the scoping lives)",
        E.LIVES.length === 400 && E.LIVES[0] === 120000001 && E.LIVES[399] === 120000001 + 7919 * 399 && new Set(E.LIVES).size === 400 && !E.LIVES.some((x) => earlier.has(x)));
    ok("!! the rule's thresholds as registered: written if F3 is above 0.10 or F2 above 0.01", E.RULE.f3Above === 0.10 && E.RULE.f2Above === 0.01);
    const note = src("brain/FLY_LIFE_SETS_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: 400 fresh lives at 120000001, every life kept, 1000 splits from seed 20261128, F1 to F3, the rule and its thresholds, the expectations",
        /\*\*400 fresh lives, seeds 120000001 \+ 7919 k\*\*/.test(note) && /\*\*every life's own home score is kept\*\*/.test(note) && /\*\*1000 splits\*\* of the 400 lives into two halves of 200 each, drawn by a fixed xorshift32 stream from seed 20261128/.test(note) &&
        /\*\*If F3 is above 0\.10 or F2 above 0\.01, the two-sets rule is written\*\*/.test(note) && /F1: about 0\.30\. F2: about 0\.02\. F3: about 0\.30\. \*\*The rule written: about 75\.\*\*/.test(note));
});

console.log("\n2. THE FLYING (on 4 lives of the gate's own)");
section(() => {
    const r = E.perLife("COURSE64", 6, F, FOUR), c = N.committedOf("COURSE64", 6, F), inner = () => T.flyOf("HOMEP", 6, c.weights);
    ok("!! A LIFE'S NUMBER IS THE ROUNDS' OWN SCORER ON THAT LIFE ALONE: plain is homeScore at sigma 0, 26-type is homeIn", r.plain.every((v, i) => v === N.homeScore(inner(), [FOUR[i]], 0)) && r.type.every((v, i) => v === S.homeIn(inner(), [FOUR[i]], "type")) &&
        r.weightsHash === c.weightsHash && J(Object.keys(r)) === J(["kind", "arm", "s", "weightsHash", "plain", "type"]));
    ok("!! and the kept lives' mean, summed in order, is the scorer over all of them to the bit, in each scene", r.plain.reduce((a, b) => a + b, 0) / 4 === N.homeScore(inner(), FOUR, 0) && r.type.reduce((a, b) => a + b, 0) / 4 === S.homeIn(inner(), FOUR, "type"));
});

console.log("\n3. THE SPLITS AND THE READINGS (made here)");
section(() => {
    const sp = E.splits(), sp2 = E.splits();
    ok("!! 1000 splits, each two disjoint halves of 200 covering all 400, and the same splits every time (the seed fixes them)", sp.length === 1000 && sp.every((x) => x.a.length === 200 && x.b.length === 200 && new Set([...x.a, ...x.b]).size === 400) && J(sp) === J(sp2) &&
        J(sp[0]) !== J(sp[1]) && J(E.splits(2, 400, 7)) !== J(E.splits(2, 400, 20261128)));
    // L4 went 0 red on the first draft: Sattolo's shuffle in place of Fisher-Yates still gives disjoint halves, so no row saw it. The stream's own splits are pinned now.
    // L4b went 0 red as well: Sattolo's shuffle gave the same first five lives, so five lives were too few to pin. The whole first split is pinned by its hash.
    const h0 = createHash("sha256").update(J(sp[0])).digest("hex").slice(0, 16);
    ok("!! and they are THE REGISTERED STREAM'S splits (Fisher-Yates on xorshift32 from 20261128): the whole first split, pinned by its sha256", h0 === "0969b44170c29403", h0);
    const wh = (a, s) => F.types.lines.find((r) => r.kind === "fly" && r.arm === a && r.s === s).weightsHash;
    // made(lift): every life's plain home 0.5 and its 26-type home 0.5 + lift(arm, s, life index)
    const made = (lift) => { const fl = E.ARMS.flatMap((a) => E.SEEDS.map((s) => ({ kind: "fly", arm: a, s, weightsHash: wh(a, s), plain: Array(400).fill(0.5), type: Array.from({ length: 400 }, (_, i) => 0.5 + lift(a, s, i)) })));
        const f1 = fl[0]; return [{ kind: "whole", arm: "HOMEP", s: 1, plainMean: 0.5, typeMean: f1.type.reduce((x, y) => x + y, 0) / 400 }, ...fl, { kind: "recheck", arm: "HOMEP", s: 1, plain: f1.plain, type: f1.type }]; };
    const home = (a) => a === "HOMEP" || a === "HOME16";
    const steady = made((a) => (home(a) ? 0.04 : 0.02));
    ok("!! the made records pass the checks: 48 flies once each with 400 lives in each scene, the whole-set mean to the bit, HOMEP draw 1 the same twice", E.checkRecords(steady, F).length === 0, E.checkRecords(steady, F).join("; "));
    const fl = steady.filter((r) => r.kind === "fly"), half = E.halfReading(fl, sp[0].a), cl = CL.reading;
    ok("!! a half reading is the course-lift reading on those lives: home-chosen lifted 0.04 and course-chosen 0.02 on every life is 24 above, ABOVE, mean 0.02", half.above === 24 && half.word === CL.WORDS[0] && Math.abs(half.mean - 0.02) < 1e-12);
    // L6 went 0 red on the first draft: every made plain home was 0.5, so a lift read off the 26-type home alone gave the same answer. Here the plain homes differ by arm and reverse it.
    const plainMatters = made((a) => 0);
    for (const r of plainMatters) if (r.kind === "fly") { r.plain = Array(400).fill(home(r.arm) ? 0.55 : 0.50); r.type = Array(400).fill(home(r.arm) ? 0.57 : 0.54); }
    const pm = E.halfReading(plainMatters.filter((r) => r.kind === "fly"), sp[0].a);
    ok("!! the lift is the 26-type home LESS THE PLAIN: the home-chosen at 0.55 -> 0.57 and the course-chosen at 0.50 -> 0.54 is BELOW (lifts 0.02 against 0.04), though the 26-type homes alone would say ABOVE",
        pm.word === CL.WORDS[1] && pm.below === 24 && Math.abs(pm.mean + 0.02) < 1e-12);
    const R = E.reading(steady, F, 200);
    ok("!! a comparison the same on every life never turns round: F1 0, F2 0, F3 0 over every significant half, both ABOVE on every split; the rule NOT written", R.F1 === 0 && R.F2 === 0 && R.F3 === 0 && R.significantHalves === 400 && R.both.above === 1 && R.rule === false);
    // lives 0-199 favour the home-chosen, 200-399 the course-chosen: a split's halves differ by how many of each they hold
    const flip = made((a, s, i) => (home(a) ? (i < 200 ? 0.06 : 0.00) : (i < 200 ? 0.00 : 0.06)) + 0.001 * s);
    const X = E.reading(flip, F, 200), Xs = E.splits(200);
    const byHand = Xs.filter((x) => { const m = (idx) => idx.filter((i) => i < 200).length - 100; return Math.sign(m(x.a)) * Math.sign(m(x.b)) < 0; }).length / 200;
    ok("!! and a comparison that lives in WHICH lives were drawn turns round: lives 0-199 favour the home-chosen and 200-399 the course-chosen, so F1 is the share of splits holding more of one kind in one half -- counted by hand -- and F3 is above 0",
        X.F1 === byHand && X.F1 > 0.3 && X.F3 > 0 && X.F2 > 0, `F1 ${X.F1} (by hand ${byHand}), F2 ${X.F2}, F3 ${X.F3}`);
    // L8 went 0 red: the turning fixture's F3 stayed above 0 when a CANNOT in the other half was not counted as failing to repeat. F3 is counted by hand here.
    let sigH = 0, notH = 0; for (const x of Xs) { const A = E.halfReading(flip.filter((r) => r.kind === "fly"), x.a), B = E.halfReading(flip.filter((r) => r.kind === "fly"), x.b);
        for (const [p, q] of [[A, B], [B, A]]) if (p.word !== CL.WORDS[2]) { sigH++; if (q.word !== p.word) notH++; } }
    ok("!! F3 is every significant half whose other half does not give THE SAME WORD -- a CANNOT there counts against it -- counted by hand over the same 200 splits", X.F3 === notH / sigH && X.significantHalves === sigH, `${X.F3} against ${notH}/${sigH}`);
    ok("!! the rule is the registered one: written for that turning comparison (F3 above 0.10), not for the steady one", X.rule === true && X.F3 > 0.10 && R.rule === false);
    // L8b went 0 red too: in the turning fixture both halves were always significant, so a CANNOT never stood in the other half. Here a noisy comparison (the home-chosen 0.012 up, each
    // life's 26-type home 0.5 +- 0.2 by a fixed stream) makes about half the halves significant and the rest CANNOT.
    let x = 12345; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    const noisy = made(() => 0); for (const r of noisy) if (r.kind === "fly") r.type = Array.from({ length: 400 }, () => 0.5 + (home(r.arm) ? 0.012 : 0) + (rnd() - 0.5) * 0.4);
    noisy[0].typeMean = noisy[1].type.reduce((p, q) => p + q, 0) / 400; noisy[noisy.length - 1].type = noisy[1].type;
    const Y = E.reading(noisy, F, 200);
    ok("!! A CANNOT IN THE OTHER HALF COUNTS AS NOT REPEATING: on a noisy comparison F3 is 0.3521 over 284 significant halves -- it would be 0 if only an opposite word counted",
        Y.checks.length === 0 && Y.significantHalves === 284 && Y.F3.toFixed(4) === "0.3521", `${Y.checks.join("; ")} F3 ${Y.F3} of ${Y.significantHalves}`);
    // L10 went 0 red: both fixtures put F2 and F3 on the same side of their thresholds. The rule's four corners, and its edges, as a function:
    ok("!! the rule is OR, at the registered thresholds, strictly above: F3 0.11 alone writes it, F2 0.011 alone writes it, both at their thresholds does not, no significant half (F3 null) with F2 0 does not",
        E.ruleWritten(0, 0.11) === true && E.ruleWritten(0.011, 0) === true && E.ruleWritten(0.01, 0.10) === false && E.ruleWritten(0, null) === false && E.ruleWritten(0.011, null) === true);
    const bad = (f) => { const v = JSON.parse(J(steady)); f(v); return E.checkRecords(v, F); }, at = (v, a, s) => v.find((r) => r.kind === "fly" && r.arm === a && r.s === s);
    const cases = [["a fly missing", (v) => v.splice(v.indexOf(at(v, "HOME16", 4)), 1), /HOME16 draw 4 is there 0 times/], ["another fly's weights", (v) => { at(v, "H16BYC", 7).weightsHash = at(v, "HOMEP", 7).weightsHash; }, /H16BYC draw 7 is not its arm's committed weights/],
        ["399 lives", (v) => { at(v, "HOMEP", 9).type.pop(); }, /HOMEP draw 9 does not hold a home for each of the 400 lives/], ["a home past 1", (v) => { at(v, "HOMEP", 10).plain[3] = 1.2; }, /HOMEP draw 10 does not hold/],
        ["no whole-set check", (v) => v.shift(), /whole-set check is there 0 times/], ["a whole-set 26-type mean one bit off", (v) => { v[0].typeMean += 1e-15; }, /not the round's scorer over all 400 to the bit/],
        ["a whole-set plain mean one bit off", (v) => { v[0].plainMean += 1e-15; }, /not the round's scorer over all 400 to the bit/],
        ["no second flight", (v) => v.pop(), /flown a second time/], ["a second flight one life off", (v) => { v[v.length - 1].plain = v[v.length - 1].plain.map((x, i) => (i === 5 ? 0.51 : x)); }, /flown a second time/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([n]) => n);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    const G1 = { ...F, sceneTally: { sha256: "0".repeat(64), lines: F.sceneTally.lines } };
    ok("!! the scene-tally round's file is weighed first: another refused by its hash, every reading null", /scene-tally round's file is not the one committed/.test(E.checkRecords(steady, G1)[0]) && E.reading(steady, G1).F1 === null);
    const LL = E.readingLines(R), LX = E.readingLines(X);
    ok("readingLines prints the checks, the whole reading, F1 to F3 and the rule's decision", /^the checks hold/.test(LL[0]) && LL.some((l) => /THE TWO-SETS RULE IS NOT WRITTEN/.test(l)) && LX.some((l) => /THE TWO-SETS RULE IS WRITTEN/.test(l)) && LL.some((l) => /F3 a significant half/.test(l)));
});

console.log("\n4. THE COMMAND");
section(() => {
    const file = path.join(ENG, E.RESULTS), stateOf = () => (fs.existsSync(file) ? `${fs.statSync(file).size}/${fs.statSync(file).mtimeMs}` : "absent"), before = stateOf();
    const csrc = src("tools/ship/takeFlyLifeSets.mjs");
    ok("!! the command is this round's: its library and file, every fly the file does not hold, the whole-set check over all 400 by the scorers, HOMEP draw 1 a second time with its 800 numbers, no score printed",
        /from "\.\/flyLifeSets\.mjs"/.test(csrc) && /path\.join\(ENG, PF\.RESULTS\)/.test(csrc) && /PF\.perLife\(args\.arm, args\.s, committedFiles\(\)\)/.test(csrc) &&
        /plainMean: N\.homeScore\(inner\(\), PF\.LIVES, 0\), typeMean: S\.homeIn\(inner\(\), PF\.LIVES, "type"\)/.test(csrc) && /\(\{ kind: "recheck", arm: rec\.arm, s: rec\.s, plain: rec\.plain, type: rec\.type \}\)/.test(csrc) && /no score is printed/.test(csrc));
    const me = src("tools/ship/flyLifeSets-selfcheck.mjs"), cut = me.indexOf("console.log(\"\\n5. THE VERDICT"), pre = me.slice(0, cut), post = me.slice(cut);
    const calls = [...pre.matchAll(/E\.perLife\(([^)]*)\)/g)].map((m) => m[1]), verdictCalls = [...post.matchAll(/E\.perLife\(([^)]*)\)/g)].map((m) => m[1]);
    ok("!! THIS GATE FLIES NOTHING OF THE ROUND'S BEFORE ITS VERDICT AND LEAVES ITS FILE AS IT WAS: in sections 1 to 4 one perLife on its own 4 lives (none of the round's); the verdict re-flies one committed fly, H16BYC draw 12, and nothing else; no process",
        cut > 0 && calls.length === 1 && /, FOUR$/.test(calls[0]) && verdictCalls.length === 1 && verdictCalls[0] === '"H16BYC", 12, F' && !FOUR.some((x) => E.LIVES.includes(x)) &&
        !/import[^;]*child_process/.test(me) && stateOf() === before);
});

console.log("\n5. THE VERDICT (the results file committed unread at afa8daee1, then read once; H16BYC draw 12 flown again here on the 400 lives, about two minutes)");
section(() => {
    const HS = "7a12c3276658f59b30dd71c76b673aae1f204b1f7467cc82e13b85e6407afc29", L = E.fileOf(fs.readFileSync(path.join(ENG, E.RESULTS))), R = E.reading(L.lines, F), f4 = (x) => x.toFixed(4);
    ok("!! THE RESULTS FILE IS THE ONE COMMITTED UNREAD (sha256 7a12c327...), 50 records; the checks hold", L.sha256 === HS && L.lines.length === 50 && R.checks.length === 0, R.checks.join("; "));
    ok("!! THE WHOLE 400 READ ABOVE (19 above, 5 below of 24, p 6.611e-3), where the course-lift round read BELOW", R.whole.word === E.WORDS[0] && R.whole.above === 19 && R.whole.below === 5 && R.whole.p.toExponential(3) === "6.611e-3");
    ok("!! F1 0.3070, F2 0.0730, F3 0.7932 of 1180 significant halves; both ABOVE 0.1220, both BELOW 0.0000, both CANNOT 0.0150; THE TWO-SETS RULE IS WRITTEN",
        f4(R.F1) === "0.3070" && f4(R.F2) === "0.0730" && f4(R.F3) === "0.7932" && R.significantHalves === 1180 && f4(R.both.above) === "0.1220" && f4(R.both.below) === "0.0000" && f4(R.both.cannot) === "0.0150" && R.rule === true);
    const r12 = L.lines.find((r) => r.kind === "fly" && r.arm === "H16BYC" && r.s === 12), again = E.perLife("H16BYC", 12, F);
    ok("!! H16BYC draw 12 flown again here on the 400 lives in both scenes: the record's 800 numbers to the bit", J(again) === J(r12));
    const note = src("brain/FLY_LIFE_SETS_WIP.md").replace(/\s+/g, " "), back = src("brain/BACKLOG_2026-11-12_BRAIN_PROJECTS.md");
    ok("!! the note's section 9 says it: the file and its hash, the whole 400 against the course-lift round, F1 to F3 against the expectations, the rule and how it binds the next rounds; the backlog row DONE",
        /## 9\. The result \(the whole results file committed unread at afa8daee1, then read once\)/.test(note) && /sha256 7a12c3276658f59b/.test(note) && /\*\*The whole 400 lives: ABOVE\*\* \(19 above, 5 below of 24, p 6\.611e-3/.test(note) &&
        ["| F1 the halves disagree in sign | about 0.30 | **0.3070** |", "| F2 one half ABOVE, the other BELOW | about 0.02 | **0.0730** |", "| F3 a significant half the other does not repeat | about 0.30 | **0.7932** (of 1180 significant halves) |"].every((r) => note.includes(r)) &&
        /\*\*THE TWO-SETS RULE IS WRITTEN\*\*/.test(note) && /its word is reported as one set's word -- a description -- not as a result/.test(note) &&
        /\| `fly-life-sets` \|[^\n]*DONE 2026-11-28[^\n]*THE TWO-SETS RULE IS WRITTEN/.test(back));
});

// 2026-12-02 (definitionGates, the v4937 publish merge): named by rows that hold them.
ok("parseArgs is the scene-tally round's command words: run (with --jobs N), read, and nothing else", J(E.parseArgs(["run"])) === J(TS.parseArgs(["run"])) && J(E.parseArgs(["read"])) === J({ cmd: "read" }) &&
    J(E.parseArgs(["run", "--jobs", "2"])) === J(TS.parseArgs(["run", "--jobs", "2"])) && E.parseArgs(["bogus"]) === null && E.parseArgs([]) === null);
ok("SCENE_TALLY_SHA256 is the scene-tally file's committed hash, the one the corrected tally's rounds check", E.SCENE_TALLY_SHA256 === G.SCENE_TALLY_SHA256 && /^[0-9a-f]{64}$/.test(E.SCENE_TALLY_SHA256));

console.log(`\nflyLifeSets-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
