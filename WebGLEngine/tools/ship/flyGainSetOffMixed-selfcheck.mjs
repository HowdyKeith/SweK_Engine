// WebGLEngine/tools/ship/flyGainSetOffMixed-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainSetOffMixed-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- before the verdict it flies only the set-off round's tie lives and reads no record of this round's)
//
// THE GATE OF THE SET-OFF-MIXED ROUND (registered in brain/FLY_GAIN_SET_OFF_MIXED_WIP.md before tools/ship/flyGainSetOffMixed.mjs and tools/ship/takeFlyGainSetOffMixed.mjs existed): the set-off
// round's S2 again, on mixed lives.
//
//   1  THE ROUND'S NUMBERS      the set-off round's file and flies; M1 and M2 mixed, 1,200 each, disjoint from every set they could meet; the seed; the words; the registration says the same
//   2  THE FLIGHT               OWN and AFTER are the set-off round's ways: its tie lives fly its committed homes to the bit
//   3  THE RECORDS              made here: S2M BETTER, WORSE and CANNOT, a word on both sets; broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no flight on the round's lives, no read of its records
// SABOTAGE LOG (2026-12-08) -- byte-safe runner, this gate alone, rows red: T1 M2 the arithmetic J2 2 | T2 M1 at the scratch lives' base 2 | T3b AFTER at g 1 2 | T4 AFTER as CORR 1 | T5 S2M reversed
//   2 | T6 one set decides 1 | T7 the tie unchecked 1 | T8 the set-off file unchecked 1 | T9 the command's recheck on J1 1 | T10 a round life flown before the verdict 1 | T11 an expectation moved 1.
//   FINDING: T3 (AFTER at g 1 on the round's lives) went 0 red twice -- the tie flew its own copy of the code, so breaking the round's line left the tie whole. flyOne now flies the round's lives and the
//   tie through one path (GA), and section 2 checks 20 of J1's lives for one fly; T3b breaks that path and goes red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./flyGainSetOffMixed.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL), so = W.SO.fileOf(fs.readFileSync(path.join(ENG, W.SO.RESULTS)));

console.log("flyGainSetOffMixed-selfcheck -- the set-off-mixed round (the set-off round's S2 on mixed lives): the numbers, the flight, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the set-off round's results file as committed, its 48 flies, tau 175", so.sha256 === W.SO_SHA256 && W.ARMS.length * W.SEEDS.length === 48 && W.TAU === 175);
    ok("!! M1 and M2 are mixedLives(800000000, 1200) and mixedLives(810000000, 1200)", J(W.M1) === J(mixedLives(800000000, 1200)) && J(W.M2) === J(mixedLives(810000000, 1200)) && W.N_LIVES === 1200);
    const others = new Set([...W.SO.J1, ...W.SO.J2, ...W.SO.SCOPING, ...A.HELD_C, ...mixedLives(700000000, 150), ...mixedLives(710000000, 150)]), mine = [...W.M1, ...W.M2];
    ok("!! disjoint from each other, from J1, J2, the set-off round's scoping lives, the audit's held lives and the mixed scratch lives used so far", new Set(mine).size === 2400 && mine.every((s) => !others.has(s)));
    ok("!! the seed 20261208, the tie 3 lives, the recheck 50, the results file, the words", W.SEED === 20261208 && W.TIE === 3 && W.RECHECK === 50 && W.RESULTS === "brain/flyGainSetOffMixedRound.jsonl" &&
        J(W.WORDS.S2M) === J(["ON MIXED LIVES, CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S OWN", "ON MIXED LIVES, CORRECTING ONLY AFTER THE TURN FINDS HOME WORSE THAN THE FLY'S OWN", "CANNOT BE TOLD"]));
    const note = src("brain/FLY_GAIN_SET_OFF_MIXED_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the sets, the ways, the seed, the expectations", /\*\*M1 = `mixedLives\(800000000, 1200\)` and M2 = `mixedLives\(810000000, 1200\)`\*\*/.test(note) && /mulberry32 seed 20261208/.test(note) && /S2M BETTER on both sets: 85\./.test(note) && /within 0\.015 of the set-off round's \(\+0\.033 to \+0\.037\): 65/.test(note));
});

console.log("\n2. THE FLIGHT (the set-off round's tie lives)");
section(() => {
    let tied = true;
    for (const [arm, s] of [["HOMEP", 1], ["COURSE64", 2], ["H16BYC", 7]]) { const r = W.flyOne(arm, s, 1, F, []), c = so.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === 1);
        if (J(r.tie.own) !== J(c.own.slice(0, 3)) || J(r.tie.after) !== J(c.after.slice(0, 3)) || r.weightsHash !== N.committedOf(arm, s, F).weightsHash) tied = false; }
    ok("!! OWN AND AFTER ARE THE SET-OFF ROUND'S WAYS: three flies on J1's first 3 lives fly its committed OWN and AFTER homes to the bit", tied);
    const wide = W.flyOne("HOME16", 5, 1, F, [], W.SO.J1.slice(0, 20)), c5 = so.lines.find((x) => x.kind === "fly" && x.arm === "HOME16" && x.s === 5 && x.set === 1);
    ok("!! and on 20 of J1's lives (HOME16 draw 5) both ways fly the committed homes to the bit, AFTER differing from OWN on some", J(wide.tie.own) === J(c5.own.slice(0, 20)) && J(wide.tie.after) === J(c5.after.slice(0, 20)) && wide.tie.after.some((x, i) => x !== wide.tie.own[i]));
    ok("!! only M1 carries the tie", W.flyOne("HOMEP", 1, 2, F, []).tie === undefined);
});

console.log("\n3. THE RECORDS (made here)");
const wob = (o, x, q) => { const v = o + x + (o > 0.06 && o < 0.94 ? 0.001 * Math.sin(q) : 0); return Math.min(1, Math.max(0, v)); };
function planted(f) {
    const out = [];
    for (const k of [1, 2]) for (const arm of W.ARMS) for (const s of W.SEEDS) {
        const c = N.committedOf(arm, s, F), base = so.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === k).own;
        const r = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash, own: base.slice(), after: base.map((o, l) => wob(o, f(k, l), l * 3 + s)) };
        if (k === 1) { const so1 = so.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === 1); r.tie = { own: so1.own.slice(0, 3), after: so1.after.slice(0, 3) }; }
        out.push(r);
    }
    const first = out.find((r) => r.arm === "HOMEP" && r.s === W.SEEDS[0] && r.set === 1);
    out.push({ kind: "recheck", own: first.own.slice(0, 50), after: first.after.slice(0, 50) });
    return out;
}
section(() => {
    const Rb = W.reading(planted(() => 0.03), ALL, so), Rw = W.reading(planted(() => -0.03), ALL, so), R0 = W.reading(planted(() => 0), ALL, so), Rh = W.reading(planted((k) => (k === 1 ? 0.03 : -0.03)), ALL, so);
    ok("!! S2M: above on every life BETTER, below WORSE, none CANNOT; BETTER on M1 and WORSE on M2 is CANNOT (a word needs both sets)", Rb.checks.length === 0 && Rb.s2m === 0 && Rw.s2m === 1 && R0.s2m === 2 && Rh.S2M[0].word === 0 && Rh.S2M[1].word === 1 && Rh.s2m === 2, J(Rb.checks.slice(0, 2)));
    const good = planted(() => 0.03), broke = [["a fly missing", good.filter((r) => !(r.arm === "HOME16" && r.s === 5 && r.set === 2))], ["another fly's weights", good.map((r) => (r.arm === "HOMEP" && r.s === 2 && r.set === 1 ? { ...r, weightsHash: "x" } : r))],
        ["a life missing", good.map((r) => (r.arm === "COURSE64" && r.s === 3 && r.set === 1 ? { ...r, after: r.after.slice(1) } : r))], ["a tie another flight", good.map((r) => (r.arm === "HOMEP" && r.s === 3 && r.set === 1 ? { ...r, tie: { ...r.tie, after: [0.5, 0.5, 0.5] } } : r))],
        ["a tie on M2", good.map((r) => (r.arm === "HOMEP" && r.s === 3 && r.set === 2 ? { ...r, tie: { own: [], after: [] } } : r))], ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, own: [0, ...r.own.slice(1)] } : r))], ["a record of no kind", [...good, { kind: "x" }]]];
    const R = broke.map(([n, L]) => [n, W.reading(L, ALL, so)]);
    ok("!! each of 7 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.S2M === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    ok("!! another set-off file is refused before anything", W.reading(good, ALL, { ...so, sha256: "0" }).checks.length === 1);
    const L = W.readingLines(Rb);
    ok("readingLines prints the checks, S2M on each set, the halves, the word", L.length === 6 && L.at(-1) === `-> S2M: ${W.WORDS.S2M[0]}`);
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K, recheck -- and others are not words", J(W.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(W.parseArgs(["job", "HOME16", "5", "2"])) === J({ cmd: "job", arm: "HOME16", s: 5, k: 2 }) &&
        [["job", "HOME16", "5", "3"], ["bogus"], [], ["read", "x"]].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainSetOffMixed.mjs");
    ok("!! the command is this round's: every fly on both mixed sets, HOMEP draw 1 on M1's first 50 lives a second time with no tie, the set-off round's file read, no score printed", /FP\.flyOne\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) &&
        /FP\.flyOne\("HOMEP", FP\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), FP\.M1\.slice\(0, FP\.RECHECK\), null\)/.test(c) && /FP\.SO\.fileOf\(fs\.readFileSync\(path\.join\(ENG, FP\.SO\.RESULTS\)\)\)/.test(c) && /import \* as FP from "\.\/flyGainSetOffMixed\.mjs"/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyGainSetOffMixed-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0].replace(/\/\/.*$/gm, "");
    const flights = [...pre.matchAll(/W\.flyOne\(([^)]*)\)/g)].map((m) => m[1]);
    ok("!! BEFORE THE VERDICT THIS GATE FLIES NO LIFE OF THE ROUND'S (every flyOne over no lives, the tie the set-off round's), READS NO RECORD OF THIS ROUND'S, and starts no process", parts.length === 2 && flights.length === 3 && flights.every((x) => /, F, \[\](, W\.SO\.J1\.slice\(0, 20)?$/.test(x)) &&
        !/path\.join\(ENG, W\.RESULTS\)/.test(pre) && !/import[^;]*child_process/.test(me), J(flights));
});

// === THE VERDICT (brain/FLY_GAIN_SET_OFF_MIXED_WIP.md section 6): the only flights on the round's lives and reads of its records are below this line
console.log(`\nflyGainSetOffMixed-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
