// WebGLEngine/tools/ship/flyGainSetOffMixed-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainSetOffMixed-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- before the verdict it flies no life at all and reads no record of the round's; it starts no process)
//
// THE GATE OF THE SET-OFF ROUND ON MIXED LIVES (registered in brain/FLY_GAIN_SET_OFF_MIXED_WIP.md before tools/ship/flyGainSetOffMixed.mjs and tools/ship/takeFlyGainSetOffMixed.mjs existed).
// The set-off round's arithmetic is gated by tools/ship/flyGainSetOff-selfcheck.mjs and is called here unchanged; this gate holds only what this round changes.
//
//   1  THE ROUND'S NUMBERS      K1 and K2 the registered mixed draws, 2,400 distinct lives, none of any earlier fly round's (nor the way-out and short-tally scratch draws); the file; the words held
//   2  THE FLYING               a spy in the set-off round's flyOne's place: K1 with the audit's 3 tie lives, K2 with none, the arm, draw and flight passed through; the recheck HOMEP draw 1 on K1's first 50
//   3  THE READING              the held words on readings made here: S1 CANNOT and S2 BETTER held, any other word DID NOT HOLD; a failed check weighs nothing; the lines name K1 and K2, never J1 or J2
//   4  THE COMMAND              it is this round's: this library's flyOne, recheck, reading and file, none of the set-off round's
//   5  THE VERDICT              the results file as committed unread at 7df6836b5: the checks, the reading to the line, both words held, one fly again on 10 lives, the note
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, this gate alone, rows red: M01 K2 on the next base 1 | M02 K1 1,199 lives 2 | M03 the tie on K2 too 1 | M04 the tie 4 lives 1 |
//   M05 set 2 flown on K1 1 | M06 the recheck on K2 1 | M07 the recheck with the tie 1 | M08 S1 held on BETTER 3 | M09 the held words swapped 2 | M10 held on a failed check 1 |
//   M11 the lines keep J1 and J2 1 | M12 the set-off round's file 2 | M13 set 3 let through 2 | C01 the command's file the set-off round's 1 | C02 its flyOne 1 | C03 its reading 1 |
//   C04 the recheck on J1 1. Restored, sha256 all identical.
// THE VERDICT'S SABOTAGES (2026-12-06, after the reading, the same runner, this gate alone): V1 the held word on BETTER 5 | V2 K2 on the next base 2 (the re-flight among them) | V3 the lines keeping J1 and J2 2.
"use strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as X from "./flyGainSetOffMixed.mjs";
import * as C from "./flyGainSetOff.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";
import * as GT from "./flyTallyGated.mjs";
import * as WH from "./flyGainWayHome.mjs";
import * as HC from "./flyGainHomedCost.mjs";
import * as GC from "./flyGainCeiling.mjs";
import * as FP from "./flyGainFreshPair.mjs";
import * as PG from "./flyGainManyLives.mjs";
import * as LF from "./flyLifeSetsFresh.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as G from "./flyTallyCorrect.mjs";
import * as TT from "./flyTallyTrained.mjs";
import * as TW from "./flyTallyWide.mjs";
import * as LS from "./flyLifeSets.mjs";
import * as LC from "./flyLivesCarry.mjs";
import * as CT from "./flyCorrectionTracks.mjs";
import * as FS from "./flyTallyShare.mjs";
import * as H from "./flyHome.mjs";
import * as HO from "./flyHomeOffset.mjs";
import * as CO from "./flyCompass.mjs";
import * as MU from "./flyMushroom.mjs";
import * as MM from "./flyMushroomMany.mjs";
import * as MO from "./flyMushroomOdours.mjs";
import * as RA from "./flyRam.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");

console.log("flyGainSetOffMixed-selfcheck -- the set-off round on mixed lives: the numbers, the flying, the reading, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! K1 = mixedLives(720000000, 1200) and K2 = mixedLives(730000000, 1200), the sets 1 and 2",
        J(X.K1) === J(mixedLives(720000000, 1200)) && J(X.K2) === J(mixedLives(730000000, 1200)) && X.SETS[1] === X.K1 && X.SETS[2] === X.K2 && X.K1.length === 1200 && X.K2.length === 1200);
        ok("!! BASES are the two streams' starts, 720000000 and 730000000, and the sets are drawn from them (v4939)", J(X.BASES) === J({ 1: 720000000, 2: 730000000 }) && J(X.K1) === J(mixedLives(X.BASES[1], 1200)) && J(X.K2) === J(mixedLives(X.BASES[2], 1200)));
    const earlier = [C.J1, C.J2, C.SCOPING, mixedLives(700000000, 150), mixedLives(710000000, 150),
        A.AUDIT, A.HELD_C, A.FRESH, G.DEV, TT.HELD_A, TT.HELD_B, TW.DEV, TW.HELD_A, TW.HELD_B, LS.LIVES, LC.LIVES, CT.LIVES, FS.FRESH, H.AUDIT, HO.AUDIT, CO.AUDIT, MU.AUDIT, MM.AUDIT, MO.AUDIT, RA.AUDIT, RA.SCOPING,
        PG.SET_1, PG.SET_2, ...LF.FRESH, FP.G1, FP.G2, GC.G3, GC.G4, HC.G5, HC.G6, HC.SCOPING, WH.G7, WH.G8, WH.SCOPING, GT.DEV, GT.H1, GT.H2, GT.SCOPING, [881421, 881422]];
    const all = new Set(earlier.flat()), mine = [...X.K1, ...X.K2], clash = mine.filter((x) => all.has(x));
    ok("!! 2,400 distinct lives, NONE OF ANY EARLIER FLY ROUND'S (the set-off round's J1, J2 and scoping lives, the way-out and short-tally scratch draws, every set the set-off gate names)",
        clash.length === 0 && new Set(mine).size === 2400 && earlier.length === 51 && earlier.every((v) => Array.isArray(v) && v.length > 0), clash.slice(0, 3).join(", "));
    ok("!! the file this round's, not the set-off round's; the arms, draws, tie and recheck the set-off round's",
        X.RESULTS === "brain/flyGainSetOffMixedRound.jsonl" && X.RESULTS !== C.RESULTS && X.ARMS === C.ARMS && X.SEEDS === C.SEEDS && X.TIE === 3 && X.RECHECK === 50 && X.parseArgs === C.parseArgs);
    const so = src("brain/FLY_GAIN_SET_OFF_WIP.md");
    ok("!! the held words are the set-off round's verdict (S1 CANNOT BE TOLD, S2 BETTER THAN THE FLY'S OWN), as its note says them",
        X.ARITHMETIC.s1 === 2 && X.ARITHMETIC.s2 === 0 && so.includes("**S1: CANNOT BE TOLD. S2: CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S OWN.**") &&
        J(X.HELD_WORDS) === J(["HELD FROM THE ARITHMETIC SETS", "DID NOT HOLD"]));
    const reg = src("brain/FLY_GAIN_SET_OFF_MIXED_WIP.md");
    ok("!! the registration says the same: the two bases, the tie, the recheck, the seed, the file", reg.includes("K1 = mixedLives(720000000, 1200)") && reg.includes("K2 = mixedLives(730000000, 1200)") &&
        reg.includes("first 3") && reg.includes("first 50") && reg.includes("20261210") && reg.includes(X.RESULTS));
});

console.log("\n2. THE FLYING (a spy in the set-off round's flyOne's place; no life is flown)");
section(() => {
    const calls = [], spy = (...a) => { calls.push(a); return { kind: "fly", got: a.length }; }, F = { tag: "F" };
    const r1 = X.flyOne("HOMEP", 7, 1, F, spy), r2 = X.flyOne("DRIFT", 9, 2, F, spy);
    ok("!! on set 1: the arm, the draw, the set, the flight, K1 and the audit's first 3 HELD lives as the tie", calls[0][0] === "HOMEP" && calls[0][1] === 7 && calls[0][2] === 1 && calls[0][3] === F &&
        calls[0][4] === X.K1 && J(calls[0][5]) === J(A.HELD_C.slice(0, 3)) && r1.kind === "fly");
    ok("!! on set 2: K2 and no tie", calls[1][0] === "DRIFT" && calls[1][1] === 9 && calls[1][2] === 2 && calls[1][3] === F && calls[1][4] === X.K2 && calls[1][5] === null && r2.kind === "fly");
    let threw = 0; for (const k of [0, 3, "1"]) { try { X.flyOne("HOMEP", 1, k, F, spy); } catch { threw++; } }
    ok("!! a set other than 1 or 2 refused, nothing flown", threw === 3 && calls.length === 2);
    const rc = X.recheckOf(F, spy);
    ok("!! the recheck: HOMEP draw 1 on K1's first 50 lives, no tie, marked recheck", J(calls[2].slice(0, 3)) === J(["HOMEP", C.SEEDS[0], 1]) && calls[2][3] === F &&
        J(calls[2][4]) === J(X.K1.slice(0, 50)) && calls[2][5] === null && rc.kind === "recheck" && C.SEEDS[0] === 1);
});

console.log("\n3. THE READING (on readings made here)");
section(() => {
    const S = (word) => ({ mean: 0.01, sd: 0.1, t: 2, p: 0.01, wt: word, lo: -0.01, hi: 0.02, wb: word, word });
    const h = { n: 600, gain: { corr: 0, before: 0, after: 0 }, e100: { corr: 0, before: 0, after: 0 } }, d = { gain: { corr: 0, before: 0, after: 0 }, beforeT: 1, lo: h, hi: h };
    const R = (s1, s2) => ({ checks: [], S1: [S(s1), S(s1)], S2: [S(s2), S(s2)], s1, s2, desc: [d, d] });
    const words = [[2, 0, 0, 0], [0, 0, 1, 0], [1, 0, 1, 0], [2, 2, 0, 1], [2, 1, 0, 1], [0, 1, 1, 1]].map(([s1, s2, w1, w2]) => { const x = X.heldOf(R(s1, s2)); return x.held1 === w1 && x.held2 === w2; });
    ok("!! S1 CANNOT held, S1 BETTER or WORSE did not; S2 BETTER held, S2 CANNOT or WORSE did not", words.every(Boolean), J(words));
    const bad = X.heldOf({ checks: ["broken"], S1: null, S2: null });
    ok("!! a failed check weighs nothing: no held word", !("held1" in bad) && !("held2" in bad));
    const L = X.readingLines(X.heldOf(R(2, 0))), Lb = X.readingLines(X.heldOf(R(0, 2))).join("\n"), t = L.join("\n");
    ok("!! the lines name K1 and K2, never J1 or J2, and say both held words", /\bK1\b/.test(t) && /\bK2\b/.test(t) && !/\bJ[12]\b/.test(t) &&
        t.includes("S1 beside the set-off round's CANNOT BE TOLD: HELD FROM THE ARITHMETIC SETS") && t.includes("S2 beside the set-off round's BETTER THAN THE FLY'S OWN: HELD FROM THE ARITHMETIC SETS") &&
        Lb.includes("CANNOT BE TOLD: DID NOT HOLD") && Lb.includes("BETTER THAN THE FLY'S OWN: DID NOT HOLD"));
    const Lf = X.readingLines(bad).join("\n");
    ok("!! a failed check's lines say so and no held word", Lf.includes("A CHECK FAILED") && !Lf.includes("HELD FROM") && !Lf.includes("DID NOT HOLD"));
});

console.log("\n4. THE COMMAND");
section(() => {
    const c = src("tools/ship/takeFlyGainSetOffMixed.mjs");
    ok("!! the command flies, rechecks, reads and writes this round's (X.flyOne, X.recheckOf, X.reading, X.readingLines, X.RESULTS), never the set-off round's",
        /X\.flyOne\(/.test(c) && /X\.recheckOf\(/.test(c) && /X\.reading\(/.test(c) && /X\.readingLines\(/.test(c) && /path\.join\(ENG, X\.RESULTS\)/.test(c) &&
        !/FP\.(flyOne|reading|readingLines|RESULTS|J1|J2|SETS)\b/.test(c) && c.includes("brain/FLY_GAIN_SET_OFF_MIXED_WIP.md"));
});

// === THE VERDICT (brain/FLY_GAIN_SET_OFF_MIXED_WIP.md section 7): the only read of the round's records and the only flight of its lives are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at 7df6836b5 before it was read, and is read here from the file; one fly flown again on 10 lives, seconds)");
section(() => {
    const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
    const bytes = fs.readFileSync(path.join(ENG, X.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
    const ALL = A.loadFiles((p2) => fs.readFileSync(path.join(ENG, p2))), R = X.reading(lines, ALL, C.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS))));
    ok("!! the results file is the one the run wrote: 97 records, sha256 09d322a6ee47f405...", lines.length === 97 && createHash("sha256").update(bytes).digest("hex") === "09d322a6ee47f4054192ac3c10d7ca416d23aafcc617af94963339d0e6d3cd07");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once (the bootstrap's stream the same)", R.checks.length === 0 && JSON.stringify(X.readingLines(R).slice(1)) === JSON.stringify([
        "  S1 AFTER less CORR on K1: mean +0.0064, sd 0.2127, t 1.05, p 2.957e-1 CANNOT | 99% [-0.0093, +0.0223] CANNOT: CANNOT",
        "  S1 AFTER less CORR on K2: mean +0.0078, sd 0.2130, t 1.27, p 2.027e-1 CANNOT | 99% [-0.0081, +0.0237] CANNOT: CANNOT",
        "  S2 AFTER less OWN on K1: mean +0.0404, sd 0.1343, t 10.43, p 1.908e-24 BETTER | 99% [+0.0306, +0.0506] BETTER: BETTER",
        "  S2 AFTER less OWN on K2: mean +0.0364, sd 0.1224, t 10.29, p 7.264e-24 BETTER | 99% [+0.0274, +0.0455] BETTER: BETTER",
        "      described K1: gain over OWN CORR +0.0340, BEFORE -0.0148, AFTER +0.0404 (BEFORE's t -2.39)",
        "      described K1 LOW (600): gain CORR +0.1366, BEFORE +0.0529, AFTER +0.0819; E100 CORR +0.0906, BEFORE +0.0616, AFTER +0.0329",
        "      described K1 HIGH (600): gain CORR -0.0686, BEFORE -0.0824, AFTER -0.0011; E100 CORR -0.0570, BEFORE -0.0633, AFTER +0.0041",
        "      described K2: gain over OWN CORR +0.0285, BEFORE -0.0180, AFTER +0.0364 (BEFORE's t -2.96)",
        "      described K2 LOW (600): gain CORR +0.1347, BEFORE +0.0485, AFTER +0.0758; E100 CORR +0.1343, BEFORE +0.1012, AFTER +0.0369",
        "      described K2 HIGH (600): gain CORR -0.0776, BEFORE -0.0845, AFTER -0.0030; E100 CORR -0.0602, BEFORE -0.0670, AFTER +0.0006",
        "-> S1: CANNOT BE TOLD",
        "-> S2: CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S OWN",
        "-> S1 beside the set-off round's CANNOT BE TOLD: HELD FROM THE ARITHMETIC SETS",
        "-> S2 beside the set-off round's BETTER THAN THE FLY'S OWN: HELD FROM THE ARITHMETIC SETS"]));
    ok("!! *** S1 CANNOT BE TOLD AND S2 BETTER, BOTH HELD FROM THE ARITHMETIC SETS ***", R.s1 === 2 && R.s2 === 0 && R.held1 === 0 && R.held2 === 0);
    const rec = lines.find((r) => r.kind === "fly" && r.arm === "COURSE64" && r.s === 6 && r.set === 2), again = C.flyOne("COURSE64", 6, 2, A.flightF(ALL), X.K2.slice(0, 10), null);
    ok("!! FLOWN AGAIN AFTER THE READING: COURSE64 draw 6 on K2's first 10 lives gives its record's homes all four ways to the bit", ["own", "corr", "before", "after"].every((w) => JSON.stringify(again[w]) === JSON.stringify(rec[w].slice(0, 10))));
    const note = fs.readFileSync(path.join(ENG, "brain", "FLY_GAIN_SET_OFF_MIXED_WIP.md"), "utf8").replace(/\s+/g, " "), res = note.slice(note.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words held, the commit, the sha, every expectation against what came, and the follow-up", /## 7\. The result/.test(note) && /7df6836b5/.test(res) && /09d322a6ee47f405/.test(res) &&
        /S1: CANNOT BE TOLD -- HELD FROM THE ARITHMETIC SETS/.test(res) && /S2 HELD \(BETTER on both sets\), 85: \*\*came\*\*/.test(res) && /S1 HELD \(CANNOT BE TOLD\), 70: \*\*came\*\*/.test(res) && /fly-gain-after-vs-corr-power/.test(res));
});

console.log(`\nflyGainSetOffMixed-selfcheck: ${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
