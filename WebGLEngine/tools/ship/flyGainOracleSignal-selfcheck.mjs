// WebGLEngine/tools/ship/flyGainOracleSignal-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainOracleSignal-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- before the verdict it flies only its own lives and reads no record of the round's)
//
// THE GATE OF THE ORACLE-SIGNAL ROUND (registered in brain/FLY_GAIN_ORACLE_SIGNAL_WIP.md before brain/rl/turnNumbersTally.mjs, tools/ship/flyGainOracleSignal.mjs and its command existed): a rule on
// what the fly holds at the turn, chosen by a fixed search on D and tested on E1 and E2.
//
//   1  THE ROUND'S NUMBERS      the flies; D, E1 and E2 mixed, 1,200 each, disjoint from every set read and from the gate's own; g, tau, the seed, the numbers, the quantiles, the words; the note
//   2  THE NUMBERS AT THE TURN  TurnNumbersTally flies BEFORE to the bit and keeps lb, lo, d and r as the tallies stand on the turn's tick, before the remake; flyOne's homes are TurnTally BEFORE's and
//                               LEN's to the bit and its numbers those, to six figures, on the gate's own lives
//   3  THE RULE AND THE RECORDS made here: the 154 candidates in their order; the rule chosen on D alone and applied on E; a tie to the earlier; no number takes BEFORE; R1 and R2 better, worse and
//                               not told, a word on both sets; broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no flight on the round's lives, no read of its records
//   5  THE VERDICT              the results file as committed unread at d3508378d, read here; the reading pinned; three flies flown again on four lives each; the note's section 8 and the DONE row
// SABOTAGE LOG (2026-12-10, before any flight of the round; byte-safe runner, this gate alone), rows red: S1 the numbers kept after the remake 3 | S2 d not wrapped 1 | S3 r as lo / lb 3 | S4 the tally
//   bends the flight 1 | S5 the thresholds from E1 0 FIRST (every planted set had the same numbers), 1 after a row whose E sets' angles all lie above D's | S6 the rule chosen on E1 1 | S7 a tie to the
//   later 1 | S8 a missing number takes LEN 1 | S9 the quantile one place up 1 | S10 at least as above 2 | S11 R2 against BEFORE 2 | S12 one set decides R1 1 | S13 the recheck unchecked 1 | S14 numbers
//   to four figures 1 | S15 D is the oracle round's H1 2 | S16 the command's recheck on E1 1 | S17 an expectation moved 1 | S18 a round life flown before the verdict 1 | S19 an all-zero set given a t 1.
//   FIRST PASS (baseline): the section THREW -- a set whose every difference is 0 (the rule always LEN, in R2) has no t, and the t test's continued fraction did not converge; the library now reads such
//   a set as CANNOT, p 1, and still draws its bootstrap stream. Two planted expectations were also wrong (the oracle's room on a half-and-half signal is 0.025, not 0.05; the threshold printed 1.497).
//   Restored, sha256 all identical.
// The gate's own lives (mixedLives(990000000, 12)) were flown while it was written, so their numbers were seen; no life of D, E1 or E2 was.
// VERDICT SABOTAGES (2026-12-11, after the one read; same runner, this gate alone), rows red: V1 the rule chosen on E1 3 | V2 R2 against BEFORE 4 | V3 one set decides R1 1 | V4 the note's
//   R2 word changed 1 | V5 an expectation said to come 1 | V6 the row back to OPEN 1 | V7 the re-flights on five lives 2 | V8 a re-flight's number moved 1 | V9 the pinned sha moved 1 | V10 a tie
//   to the later 1. None went 0 red. FIRST PASS of the verdict: the post-marker row named the process module in its own regex and so matched itself; it now builds the name. Restored, sha256
//   all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import * as W from "./flyGainOracleSignal.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { TurnTally } from "../../brain/rl/turnTally.mjs";
import { TurnNumbersTally } from "../../brain/rl/turnNumbersTally.mjs";
import { HOME_AT } from "../../brain/rl/homeEnv.mjs";
import { CLOCK, wrap } from "../../brain/rl/compassEnv.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), OWN = Object.freeze(mixedLives(990000000, 12));
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL), six = (x) => Number(x.toPrecision(6));
console.log("flyGainOracleSignal-selfcheck -- a rule on what the fly holds at the turn, chosen on D and tested on E1 and E2: the numbers, the turn, the rule and the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the set-off round's 48 flies; g 2, tau 175; the seed 20261213; the recheck 50; the four numbers lb, lo, d, r; the quantiles 5 to 95 by 5; the results file", W.ARMS.length * W.SEEDS.length === 48 && W.G === 2 && W.TAU === 175 && W.SEED === 20261213 &&
        W.RECHECK === 50 && J(W.NUMBERS) === J(["lb", "lo", "d", "r"]) && J(W.QUANTS) === J([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95]) && W.RESULTS === "brain/flyGainOracleSignalRound.jsonl" && W.N_LIVES === 1200);
    ok("!! D, E1 and E2 are mixedLives(800000000, 1200), mixedLives(810000000, 1200) and mixedLives(820000000, 1200)", J(W.D) === J(mixedLives(800000000, 1200)) && J(W.E1) === J(mixedLives(810000000, 1200)) && J(W.E2) === J(mixedLives(820000000, 1200)) &&
        J(W.SET_NAMES) === J({ 1: "D", 2: "E1", 3: "E2" }));
    const read = new Set([700000000, 710000000, 720000000, 730000000, 760000000, 770000000, 780000000, 790000000].flatMap((b) => mixedLives(b, 1200)).concat(W.SO.J1, W.SO.J2, W.SO.SCOPING, A.HELD_C)), mine = [...W.D, ...W.E1, ...W.E2];
    ok("!! disjoint from each other and from every set read (every mixedLives base from 700000000 to 790000000, J1, J2, the scoping lives, the audit's held lives) and from the gate's own",
        new Set(mine).size === 3600 && mine.every((s) => !read.has(s)) && OWN.every((s) => !mine.includes(s)));
    ok("!! the words", J(W.WORDS.R1) === J(["THE RULE CHOSEN ON D HOMES BETTER THAN BEFORE ON FRESH LIVES", "THE RULE CHOSEN ON D HOMES WORSE THAN BEFORE ON FRESH LIVES", "CANNOT BE TOLD"]) &&
        J(W.WORDS.R2) === J(["THE RULE CHOSEN ON D HOMES BETTER THAN LEN EVERYWHERE", "THE RULE CHOSEN ON D HOMES WORSE THAN LEN EVERYWHERE", "CANNOT BE TOLD"]));
    const note = src("brain/FLY_GAIN_ORACLE_SIGNAL_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the four numbers, the 154 rules and their order, the sets, the words, that no scratch number was seen, the expectations", /\*\*lb\*\*, the corrected tally's length/.test(note) && /\*\*r = lb \/ lo\*\* \(none when lo is 0\)/.test(note) &&
        /That is 2 \+ 4 x 19 x 2 = 154 rules/.test(note) && /a tie goes to the earlier/.test(note) && /\*\*D = mixedLives\(800000000, 1200\)\*\*, \*\*E1 = mixedLives\(810000000, 1200\)\*\*, \*\*E2 = mixedLives\(820000000, 1200\)\*\*/.test(note) &&
        /no number in this note comes from a scratch run/.test(note) && /\* R1 BETTER on both sets: 45; CANNOT: 45; WORSE: 10\. \* R2 BETTER on both sets: 30; CANNOT: 50; WORSE: 20\./.test(note) && /recorded to six significant figures/.test(note));
});

console.log("\n2. THE NUMBERS AT THE TURN");
section(() => {
    // A fly that turns nothing: set the tallies, show it the turn's tick, and read what it kept.
    const kept = (h0, o0, clock = HOME_AT) => { const dummy = { phi: 0.3, act() { return [0]; } }, t = new TurnNumbersTally(dummy, 2, 175); t.hx = h0[0]; t.hy = h0[1]; t.ox = o0[0]; t.oy = o0[1];
        const o = new Float64Array(CLOCK + 1); o[CLOCK] = clock; t.act(o); return t.numbers; };
    const cases = [[[3, 4], [10, -2]], [[-7, 1], [2, 9]], [[5, 0], [5, 0.001]], [[0.2, -8], [-6, -6]]];
    const good = cases.every(([h, o]) => { const k = kept(h, o), lb = Math.hypot(...h), lo = Math.hypot(...o), d = Math.abs(wrap(Math.atan2(o[1], o[0]) - Math.atan2(h[1], h[0])));
        return Math.abs(k.lb - lb) < 1e-12 && Math.abs(k.lo - lo) < 1e-12 && Math.abs(k.d - d) < 1e-12 && Math.abs(k.r - lb / lo) < 1e-12 && k.d >= 0 && k.d <= Math.PI; });
    ok("!! ON THE TURN'S TICK, BEFORE THE REMAKE, IT KEEPS lb = |h|, lo = |o|, d = the angle between them in [0, pi] and r = lb / lo (4 tallies, to 1e-12)", good);
    ok("!! no plain sum: r is none and d 0; a tick before the turn keeps nothing", J(kept([3, 4], [0, 0])) === J({ lb: 5, lo: 0, d: 0, r: null }) && kept([3, 4], [1, 1], HOME_AT - 1) === null);
    const c = N.committedOf("HOMEP", 1, F), mk = () => T.flyOf("HOMEP", 1, c.weights);
    let same = true, numsOk = true;
    class Look extends TurnTally { constructor(i) { super(i, "BEFORE", 2, 175); this.saw = null; } act(o) { if (o[CLOCK] === HOME_AT) this.saw = [this.hx, this.hy, this.ox, this.oy]; return super.act(o); } }
    for (const L of OWN.slice(0, 6)) { const a = new TurnNumbersTally(mk(), 2, 175), b = new Look(mk()); if (W.lifeOf(a, L) !== W.lifeOf(b, L)) same = false;
        const [hx, hy, ox, oy] = b.saw, lb = Math.hypot(hx, hy), lo = Math.hypot(ox, oy); if (!(a.numbers && a.numbers.lb === lb && a.numbers.lo === lo && a.numbers.r === lb / lo && a.numbers.d === Math.abs(wrap(Math.atan2(oy, ox) - Math.atan2(hy, hx))))) numsOk = false; }
    ok("!! TurnNumbersTally FLIES BEFORE TO THE BIT, and its numbers are the tallies as they stood on the turn's tick (HOMEP draw 1, 6 of the gate's lives)", same && numsOk);
    const r = W.flyOne("HOMEP", 1, 1, F, OWN), r2 = W.flyOne("H16BYC", 7, 1, F, OWN.slice(0, 4));
    const match = [[r, "HOMEP", 1, OWN], [r2, "H16BYC", 7, OWN.slice(0, 4)]].every(([x, a, s, lives]) => { const cc = N.committedOf(a, s, F), m = () => T.flyOf("HOMEP", s, cc.weights);
        return x.weightsHash === cc.weightsHash && lives.every((L, j) => { const t = new TurnNumbersTally(m(), 2, 175), b = W.lifeOf(t, L);
            return x.before[j] === b && x.len[j] === W.lifeOf(new TurnTally(m(), "LEN", 2, 175), L) && W.NUMBERS.every((n) => x[n][j] === six(t.numbers[n])); }); });
    ok("!! flyOne's homes are TurnTally BEFORE's and LEN's (g 2) to the bit, and its numbers those kept at the turn, to six figures", match);
    ok("!! LEN does something: its home is not BEFORE's on most of the gate's fly-lives", r.len.filter((x, j) => x !== r.before[j]).length > 6);
    const t = new TurnNumbersTally(mk(), 2, 175); W.lifeOf(t, OWN[0]); const o0 = new Float64Array(CLOCK + 1); t.act(o0);
    ok("!! a new life (clock 0) forgets the last life's numbers", t.numbers === null);
});

console.log("\n3. THE RULE AND THE RECORDS (made here)");
// Planted records: a home for every fly-life on every set, LEN's home BEFORE's plus a gain, and numbers made from the life and the draw.
const dOf = (l, s) => 3 * (((l * 7919 + s * 131) % 1000) / 1000);
function planted(gain, nums = (k, l, s) => ({ lb: 100 + ((l * 31 + s) % 97), lo: 120 + ((l * 17 + s) % 89), d: dOf(l, s) }), noise = 0.001) {
    const out = [];
    for (const k of [1, 2, 3]) for (const arm of W.ARMS) for (const s of W.SEEDS) {
        const c = N.committedOf(arm, s, F), before = Array.from({ length: 1200 }, (_, l) => 0.3 + 0.4 * ((l * 7919 + s) % 1000) / 1000), rec = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash, before };
        rec.len = before.map((b, l) => Math.min(1, Math.max(0, b + gain(k, l, s, nums(k, l, s)) + noise * Math.sin(l + s))));
        for (const n of W.NUMBERS) rec[n] = before.map((_, l) => { const x = nums(k, l, s); if (x === null) return null; return n === "r" ? (x.lo > 0 ? six(x.lb / x.lo) : null) : six(x[n]); });
        out.push(rec);
    }
    const first = out.find((r) => r.arm === "HOMEP" && r.s === W.SEEDS[0] && r.set === 1), re = { kind: "recheck" };
    for (const q of ["before", "len", ...W.NUMBERS]) re[q] = first[q].slice(0, 50);
    out.push(re);
    return out;
}
section(() => {
    const base = planted(() => 0, undefined, 0), cs = W.candidates(base), dv = base.filter((r) => r.set === 1).flatMap((r) => r.d).sort((a, b) => a - b);
    ok("!! THE 154 CANDIDATES IN THEIR ORDER: always BEFORE, always LEN, then lb, lo, d, r, each quantile 5 to 95, at least then below; each threshold the point floor(q/100 x (n - 1)) of D's sorted numbers",
        cs.length === 154 && J(cs[0]) === J({ take: "BEFORE" }) && J(cs[1]) === J({ take: "LEN" }) && J(cs[2]) === J({ num: "lb", q: 5, t: cs[2].t, side: "atLeast" }) && cs[3].side === "below" && cs[3].q === 5 &&
        cs[40].num === "lo" && cs[78].num === "d" && cs[153].num === "r" && cs[153].q === 95 && cs[153].side === "below" && cs.slice(78, 116).every((c, i) => c.num === "d" && c.t === dv[Math.floor((c.q / 100) * (dv.length - 1))] && c.q === 5 * (1 + (i >> 1))));
    const far = W.candidates(planted(() => 0, (k, l, s) => ({ lb: 100, lo: 120, d: k === 1 ? dOf(l, s) : 10 + dOf(l, s) }), 0)).filter((c) => c.num === "d");
    ok("!! THE THRESHOLDS COME FROM D ALONE: with every angle on E1 and E2 above 10, every d threshold is still below 3", far.length === 38 && far.every((c) => c.t < 3), J(far.slice(-2)));
    ok("!! A TIE GOES TO THE EARLIER: with LEN the same as BEFORE everywhere, the rule is always BEFORE", J(W.chooseRule(base).rule) === J({ take: "BEFORE" }) && W.chooseRule(base).n === 154);
    const sig = (k, l, s, x) => (x.d >= 1.5 ? 0.05 : -0.05), Rs = W.reading(planted(sig), ALL);
    ok("!! LEN 0.05 better where d is at least 1.5 and 0.05 worse below: the rule is d at least its 50% point (near 1.5), R1 BETTER and R2 BETTER on both sets", Rs.checks.length === 0 && Rs.rule.num === "d" && Rs.rule.side === "atLeast" && Rs.rule.q === 50 &&
        Math.abs(Rs.rule.t - 1.5) < 0.01 && Rs.r1 === 0 && Rs.r2 === 0, J([Rs.checks.slice(0, 2), Rs.rule]));
    ok("the described numbers: the rule takes LEN on about half, agrees with ORACLE almost always, takes nearly all of the oracle's room; the family's best on E is the same rule", Math.abs(Rs.per[0].takes - 0.5) < 0.01 && Rs.per[0].agree > 0.99 && Rs.per[0].share > 0.98 &&
        Rs.per[0].ceil.num === "d" && Rs.per[0].nHi === 600 && Math.abs(Rs.per[0].oracle - 0.025) < 0.002 && Math.abs(Rs.per[0].len) < 0.002);
    const flip = W.reading(planted((k, l, s, x) => (k === 1 ? sig(k, l, s, x) : -sig(k, l, s, x))), ALL);
    ok("!! THE RULE IS CHOSEN ON D ALONE AND APPLIED ON E: the signal reversed on E1 and E2 gives the same rule and R1 WORSE on both", flip.rule.num === "d" && flip.rule.side === "atLeast" && flip.r1 === 1, J(flip.rule));
    const half = W.reading(planted((k, l, s, x) => (k === 3 ? -sig(k, l, s, x) : sig(k, l, s, x))), ALL);
    ok("!! BETTER on E1 and WORSE on E2 is CANNOT (a word needs both sets)", half.R1[0].word === 0 && half.R1[1].word === 1 && half.r1 === 2);
    const all = W.reading(planted(() => 0.05), ALL);
    ok("!! LEN 0.05 better everywhere: the rule is always LEN, R1 BETTER, R2 not told (every difference 0: p 1, CANNOT, no t to fail)", J(all.rule) === J({ take: "LEN" }) && all.r1 === 0 && all.r2 === 2 && all.R2.every((x) => x.mean === 0 && x.p === 1 && x.word === 2), J(all.rule));
    const nil = W.reading(planted(() => -0.05, undefined, 0), ALL);
    ok("!! LEN 0.05 worse everywhere: the rule is always BEFORE, R1 not told (every difference 0), R2 BETTER", J(nil.rule) === J({ take: "BEFORE" }) && nil.r1 === 2 && nil.R1.every((x) => x.p === 1) && nil.r2 === 0, J(nil.rule));
    const nul = planted((k, l, s, x) => (x === null ? 0.3 : sig(k, l, s, x)), (k, l, s) => (l % 10 === 0 ? null : { lb: 100, lo: 120, d: dOf(l, s) }));
    ok("!! A FLY-LIFE WITHOUT THE NUMBERS TAKES BEFORE, whatever LEN would have given it", nul.filter((r) => r.kind === "fly").every((r) => r.before.every((b, l) => l % 10 !== 0 || W.applyRule({ num: "d", q: 5, t: 0, side: "atLeast" }, r, l) === b)) &&
        W.takesLen({ num: "r", side: "below", t: 9 }, { r: [null] }, 0) === false && W.takesLen({ num: "lb", side: "atLeast", t: 1 }, { lb: [1] }, 0) === true && W.takesLen({ num: "lb", side: "below", t: 1 }, { lb: [1] }, 0) === false);
    const good = planted(sig), broke = [["a fly missing", good.filter((r) => !(r.arm === "HOME16" && r.s === 5 && r.set === 2))], ["another fly's weights", good.map((r) => (r.arm === "HOMEP" && r.s === 2 && r.set === 1 ? { ...r, weightsHash: "x" } : r))],
        ["a life missing", good.map((r) => (r.arm === "COURSE64" && r.s === 3 && r.set === 1 ? { ...r, len: r.len.slice(1) } : r))], ["a home above 1", good.map((r) => (r.arm === "COURSE64" && r.s === 4 && r.set === 2 ? { ...r, before: [1.5, ...r.before.slice(1)] } : r))],
        ["a number missing", good.map((r) => (r.arm === "HOMEP" && r.s === 4 && r.set === 3 ? { ...r, d: r.d.slice(1) } : r))], ["an angle above pi", good.map((r) => (r.arm === "HOMEP" && r.s === 5 && r.set === 3 ? { ...r, d: [4, ...r.d.slice(1)] } : r))],
        ["lb kept where lo was not", good.map((r) => (r.arm === "HOMEP" && r.s === 6 && r.set === 2 ? { ...r, lo: [null, ...r.lo.slice(1)] } : r))], ["a fly on a fourth set", good.map((r) => (r.arm === "HOMEP" && r.s === 3 && r.set === 1 ? { ...r, set: 4 } : r))],
        ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, lb: [r.lb[0] + 1, ...r.lb.slice(1)] } : r))], ["no recheck", good.filter((r) => r.kind !== "recheck")], ["a record of no kind", [...good, { kind: "x" }]]];
    const R = broke.map(([n, L]) => [n, W.reading(L, ALL)]);
    ok("!! each of 11 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.R1 === null && x.rule === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = W.readingLines(Rs);
    ok("readingLines prints the checks, the rule, R1 and R2 on each E set, the described numbers, the words", L.length === 10 && /^the rule, best of 154 on D: LEN when d is at least 1\.\d+ \(its 50% point on D\)/.test(L[1]) && L.at(-2) === `-> R1: ${W.WORDS.R1[0]}` && L.at(-1) === `-> R2: ${W.WORDS.R2[0]}` &&
        /the rule takes 9\d\.\d% of the oracle's room/.test(L[6]) && /the family's best here \(not chosen on D\)/.test(L[7]), J(L.slice(1, 2)));
    ok("readingLines says a failed check first and weighs nothing", W.readingLines(R[0][1])[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:");
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K for sets 1 to 3, recheck -- and others are not words", J(W.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(W.parseArgs(["job", "HOME16", "5", "3"])) === J({ cmd: "job", arm: "HOME16", s: 5, k: 3 }) &&
        [["job", "HOME16", "5", "4"], ["job", "HOME16", "5", "0"], ["bogus"], []].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainOracleSignal.mjs");
    ok("!! the command is this round's: every fly on D, E1 and E2, HOMEP draw 1 on D's first 50 lives a second time, no score printed", /FP\.flyOne\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) && /FP\.flyOne\("HOMEP", FP\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), FP\.D\.slice\(0, FP\.RECHECK\)\)/.test(c) &&
        /for \(const k of \[1, 2, 3\]\)/.test(c) && /FP\.reading\(linesOf\(\), allFiles\(\)\)/.test(c) && /import \* as FP from "\.\/flyGainOracleSignal\.mjs"/.test(c) && /no score is printed/.test(c) && !/H1|MIRROR/.test(c));
    const me = src("tools/ship/flyGainOracleSignal-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0].replace(/\/\/.*$/gm, "");
    ok("!! BEFORE THE VERDICT THIS GATE FLIES ONLY ITS OWN LIVES (two flyOne on them, no life of D, E1 or E2), READS NO RECORD OF THE ROUND'S, and starts no process", parts.length === 2 && !/W\.flyOne\([^)]*W\.(D|E1|E2)\b|W\.lifeOf\([^;]*W\.(D|E1|E2)\b|path\.join\(ENG, W\.RESULTS\)/.test(pre) &&
        (pre.match(/W\.flyOne\(/g) || []).length === 2 && /W\.flyOne\("HOMEP", 1, 1, F, OWN\), r2 = W\.flyOne\("H16BYC", 7, 1, F, OWN\.slice\(0, 4\)\)/.test(pre) && !/import[^;]*child_process/.test(me));
});

// === THE VERDICT (brain/FLY_GAIN_ORACLE_SIGNAL_WIP.md section 8): the only flights on the round's lives and reads of its records are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at d3508378d before it was read, and is read here from the file; three flies flown again on four lives each, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, W.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = W.reading(lines, ALL);
    ok("!! the results file is the one the run wrote: 145 records, sha256 9dc610856c09374f... (resumed after two container restarts and one stop by hand)", lines.length === 145 && createHash("sha256").update(bytes).digest("hex") === "9dc610856c09374fbde6aae2130e841f1a23651ea0a75f2a66e62310d44a7511");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(W.readingLines(R)) === J([
        "the checks hold: 48 flies on D, E1 and E2 once each, their committed weights, a home for every life both ways and the four numbers at every turn; HOMEP draw 1 the same twice",
        "the rule, best of 154 on D: LEN when lo is at least 82.8911 (its 10% point on D); its mean gain over BEFORE on D's fly-lives +0.0185",
        "  R1 RULE less BEFORE on E1: mean +0.0184, sd 0.1506, t 4.22, p 2.604e-5 BETTER | 99% [+0.0072, +0.0296] BETTER: BETTER",
        "  R1 RULE less BEFORE on E2: mean +0.0158, sd 0.1595, t 3.42, p 6.402e-4 BETTER | 99% [+0.0039, +0.0277] BETTER: BETTER",
        "  R2 RULE less LEN on E1: mean -0.0014, sd 0.1024, t -0.48, p 6.321e-1 CANNOT | 99% [-0.0091, +0.0062] CANNOT: CANNOT",
        "  R2 RULE less LEN on E2: mean +0.0032, sd 0.1132, t 0.98, p 3.294e-1 CANNOT | 99% [-0.0052, +0.0118] CANNOT: CANNOT",
        "      described E1: less BEFORE, RULE +0.0184 LEN +0.0198 ORACLE +0.0782; the rule takes 23.5% of the oracle's room; it takes LEN on 88.2% of fly-lives and agrees with ORACLE on 54.3% of those where the two ways differ; RULE less BEFORE on the LOW half +0.0635, HIGH half (600) -0.0268; the family's best here (not chosen on D): LEN when d is at least 0.114044 (its 25% point on D), +0.0199",
        "      described E2: less BEFORE, RULE +0.0158 LEN +0.0126 ORACLE +0.0761; the rule takes 20.7% of the oracle's room; it takes LEN on 89.3% of fly-lives and agrees with ORACLE on 55.8% of those where the two ways differ; RULE less BEFORE on the LOW half +0.0529, HIGH half (600) -0.0213; the family's best here (not chosen on D): LEN when lb is at least 88.8541 (its 15% point on D), +0.0176",
        "-> R1: THE RULE CHOSEN ON D HOMES BETTER THAN BEFORE ON FRESH LIVES",
        "-> R2: CANNOT BE TOLD"]), J(W.readingLines(R).slice(1, 3)));
    ok("!! *** THE RULE: LEN WHEN lo IS AT LEAST 82.8911 *** -- *** R1 BETTER ON BOTH SETS *** -- *** R2 CANNOT BE TOLD ***", R.rule.num === "lo" && R.rule.side === "atLeast" && R.rule.t === 82.8911 && R.r1 === 0 && R.R1.every((x) => x.word === 0) && R.r2 === 2 && R.R2.every((x) => x.word === 2));
    const again = (arm, s, k) => { const r = lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === k), a = W.flyOne(arm, s, k, F, W.SETS[k].slice(0, 4));
        return a.weightsHash === r.weightsHash && ["before", "len", "lb", "lo", "d", "r"].every((w) => J(a[w]) === J(r[w].slice(0, 4))); };
    ok("!! FLOWN AGAIN AFTER THE READING (chosen before it): HOMEP draw 1 on D, H16BYC draw 7 on E1 and HOMEP draw 12 on E2 give their first four lives' homes both ways and the four turn numbers to the bit", again("HOMEP", 1, 1) && again("H16BYC", 7, 2) && again("HOMEP", 12, 3));
    const note = src("brain/FLY_GAIN_ORACLE_SIGNAL_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 8. The result"));
    ok("the registration's RESULT SECTION (section 8) carries both words, the rule, the commit, the restarts, the after-seeing line, every expectation against what came",
        /## 8\. The result/.test(note) && res.includes(`\`${W.WORDS.R1[0]}\``) && res.includes(`\`${W.WORDS.R2[2]}\``) && /LEN when lo is at least 82\.8911/.test(res) && /d3508378d/.test(res) && /Two container restarts stopped the run/.test(res) &&
        /\*\*Read after seeing the numbers, and not tested:\*\*/.test(res) && /R1 BETTER \(45\): \*\*came\*\*/.test(res) && /R1 CANNOT \(45\): \*\*did not come\*\*/.test(res) && /R2 CANNOT \(50\): \*\*came\*\*/.test(res) &&
        /R2 BETTER \(30\): \*\*did not come\*\*/.test(res) && /The rule's number lo \(10\): \*\*came\*\*/.test(res) && /\(30, described\): \*\*did not come\*\*/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "fly-gain-oracle-signal"')[1].split("},")[0];
    ok("the backlog row is DONE and names section 8, the rule and both words", /blocker: "DONE -- read 2026-12-11 \(brain\/FLY_GAIN_ORACLE_SIGNAL_WIP\.md section 8\)[^"]*LEN when lo is at least 82\.89[^"]*R1 THE RULE CHOSEN ON D HOMES BETTER THAN BEFORE ON FRESH LIVES[^"]*R2 CANNOT BE TOLD/.test(row));
    const post = src("tools/ship/flyGainOracleSignal-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate flies only the three re-flights, on four lives each, and starts no process", (post.match(/W\.flyOne\(/g) || []).length === 1 && /W\.SETS\[k\]\.slice\(0, 4\)/.test(post) && !/W\.lifeOf\(/.test(post) && !post.includes("child_" + "process"));
});
console.log(`\nflyGainOracleSignal-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
