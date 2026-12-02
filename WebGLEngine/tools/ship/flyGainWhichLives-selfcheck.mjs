// WebGLEngine/tools/ship/flyGainWhichLives-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainWhichLives-selfcheck.mjs      (about a minute; IT NEVER RUNS THE ROUND -- it reads no score of the many-lives file, only its hash, and starts no process)
//
// THE GATE OF THE WHICH-LIVES ROUND (registered in brain/FLY_GAIN_WHICH_LIVES_WIP.md before tools/ship/flyGainWhichLives.mjs and tools/ship/takeFlyGainWhichLives.mjs existed): on which
// lives does the corrected tally gain?
//
//   1  THE ROUND'S NUMBERS      the seed, the stream, the words, the many-lives file's hash; the registration says the same
//   2  THE ARITHMETIC           the slope, its t and bootstrap; Welch's t and its bootstrap; the three-column fit; each on data whose answer is known
//   3  THE RECORDS              a many-lives file made here, effects planted: what is told and what is not; the split matters; the broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict this gate reads no score of the many-lives file
//   5  THE VERDICT              the committed records, as read in the note's section 7, measured again from the many-lives file to the bit
// SABOTAGE LOG (2026-12-01) -- byte-safe runner, this gate alone, rows red: W1 own home over every unit (both sides) 2 | W2 the slope over the y variance 4 | W3 the slope's bootstrap
//   unpaired 5 | W4 Welch's df pooled 1 | W5 the difference's bootstrap set 2 first 1 | W6 the fit's columns swapped 2 | W7 Q3 at a third 1 | W8 Q1 falls on one set 1 | W9 the stream at
//   the many-lives seed 2 | W10 an expectation moved 1 | W11 the command skips the many-lives checks 1 | W12 the many-lives hash unchecked 1 | W13 the t's p one-sided 3. Before the log:
//   a Q3 check that read no word of the library's (now q3WordOf, tested at the edge), and a set-order slip in bootDiff the gate could not see (now a reference written here).
// VERDICT SABOTAGES (2026-12-01) -- the same runner, rows red: V1 the gain from the odd draws 6 | V2 the results file a bit off 3 | V3 the note's wrong expectation unsaid 1 | V4 the
//   results read before the verdict 1 | V5 the many-lives round's own check moved 2 | V6 Q3 at a twentieth 2.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./flyGainWhichLives.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as PG from "./flyGainManyLives.mjs";
import * as A from "./flyAuditLifeUnit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const gauss = (g) => () => { let u = 0; while (u === 0) u = g(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * g()); };

console.log("flyGainWhichLives-selfcheck -- the which-lives round (does a life's gain depend on its own home?): the numbers, the arithmetic, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    const sha = W.fileOf(fs.readFileSync(path.join(ENG, W.MANY))).sha256;
    ok("!! the records are the many-lives file as committed (its hash, read without its scores)", W.MANY === PG.RESULTS && W.MANY_SHA256 === sha && sha === "6d8a17a645849994bfa40d348dbb16c8a2a34228665851d928c2d255484170ac");
    ok("!! the stream at seed 20261203, 100,000 resamples, alpha 0.01, its own results file; the words", W.SEED === 20261203 && W.B === 100000 && W.ALPHA === 0.01 && W.RESULTS === "brain/flyGainWhichLivesRound.jsonl" && W.N_LIVES === 1200 &&
        J(W.READINGS) === J(["C26", "C2"]) && J(W.WORDS_Q1) === J(["RISES WITH OWN HOME", "FALLS WITH OWN HOME", "CANNOT BE TOLD"]) && J(W.WORDS_Q2) === J(["SET 2 HIGHER", "SET 2 LOWER", "CANNOT BE TOLD"]) &&
        J(W.WORDS_Q3) === J(["ACCOUNTS FOR THE GAP", "DOES NOT ACCOUNT FOR IT"]));
    const note = src("brain/FLY_GAIN_WHICH_LIVES_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: Keith's choice, the gap as seen and not tested, the split, the three questions, the stream, the expectations",
        /Keith chose \*\*which lives gain\*\*/.test(note) && /\*\*Its answer was already seen\*\*/.test(note) && /the \*\*even\*\* draws \(2, 4, \.\.\., 12; for C26 of every arm\) give the life's \*\*gain\*\*/.test(note) &&
        /\*\*FALLS WITH OWN HOME\*\* if the slope is below zero on both sets/.test(note) && /\*\*ACCOUNTS FOR THE GAP\*\* if the adjusted gap's size is at most half the unadjusted's/.test(note) &&
        /mulberry32 seed 20261203, in this order: Q1 C26 set 1, C26 set 2, C2 set 1, C2 set 2; then Q2 C26, C2\./.test(note) && /Q1: C26 FALLS WITH OWN HOME 55/.test(note) && /Q2: either reading's sets differ 10/.test(note));
});

console.log("\n2. THE ARITHMETIC (on data whose answer is known)");
section(() => {
    const g = gauss(M.mulberry32(11)), n = 1200, x = Array.from({ length: n }, () => 0.5 + 0.1 * g()), y = x.map((v) => 0.02 - 0.3 * v + 0.05 * g());
    const o = W.ols(x, y), mx = mean(x), my = mean(y), b = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / x.reduce((s, v) => s + (v - mx) ** 2, 0);
    ok("!! THE SLOPE IS LEAST SQUARES: the planted -0.3 found within its error, the slope the covariance over the variance, df n - 2", Math.abs(o.b - b) < 1e-12 && Math.abs(o.b + 0.3) < 3 * o.se && o.df === 1198 && o.n === 1200 && Math.abs(o.a - (my - b * mx)) < 1e-12,
        `${o.b.toFixed(4)} se ${o.se.toFixed(4)}`);
    const res = y.map((v, i) => v - o.a - o.b * x[i]), se = Math.sqrt(res.reduce((s, r) => s + r * r, 0) / (n - 2) / x.reduce((s, v) => s + (v - mx) ** 2, 0));
    ok("!! the slope's se from the residuals; its t; its p the incomplete beta's and the density integral's", Math.abs(o.se / se - 1) < 1e-9 && Math.abs(o.t - o.b / o.se) < 1e-12 && Math.abs(o.p - M.tPNumeric(o.t, o.df)) <= 1e-9 * Math.max(o.p, 1e-300));
    const flat = W.ols(x, x.map(() => 0.05 * g()));
    ok("a slope of nothing: not told at 0.01 (this seed)", flat.p > 0.01, flat.p.toFixed(3));
    const bs = W.bootSlope(x, y, M.mulberry32(3)), z = 2.5758;
    ok("!! THE SLOPE'S BOOTSTRAP: lives resampled with their pairs; the 99% interval holds the slope and is about 2 x 2.576 se wide", bs.lo < o.b && o.b < bs.hi && Math.abs((bs.hi - bs.lo) / (2 * z * o.se) - 1) < 0.1, `[${bs.lo.toFixed(4)}, ${bs.hi.toFixed(4)}]`);
    const pairs = W.bootSlope([0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5], M.mulberry32(9));
    ok("!! pairs kept: on y = x every resample's slope is 1 (where it is defined)", (Number.isNaN(pairs.lo) || Math.abs(pairs.lo - 1) < 1e-12) && Math.abs(pairs.hi - 1) < 1e-12, J(pairs));
    const y1 = Array.from({ length: n }, () => 0.5 + 0.2 * g()), y2 = Array.from({ length: 900 }, () => 0.53 + 0.1 * g()), w = W.welch(y1, y2);
    const v1 = y1.reduce((s, v) => s + (v - mean(y1)) ** 2, 0) / (n - 1) / n, v2 = y2.reduce((s, v) => s + (v - mean(y2)) ** 2, 0) / 899 / 900;
    ok("!! WELCH'S t: set 2 less set 1, the unequal-variance se, the Welch-Satterthwaite df (not an integer), its p two ways", Math.abs(w.diff - (mean(y2) - mean(y1))) < 1e-15 && Math.abs(w.t - w.diff / Math.sqrt(v1 + v2)) < 1e-9 &&
        Math.abs(w.df - (v1 + v2) ** 2 / (v1 * v1 / (n - 1) + v2 * v2 / 899)) < 1e-6 && w.df !== Math.round(w.df) && Math.abs(w.p - M.tPNumeric(w.t, w.df)) <= 1e-9 * Math.max(w.p, 1e-300), `t ${w.t.toFixed(2)} df ${w.df.toFixed(1)}`);
    const bd = W.bootDiff(y1, y2, M.mulberry32(4));
    ok("!! its bootstrap: each set resampled on its own; the interval holds the difference and is about 2 x 2.576 se wide", bd.lo < w.diff && w.diff < bd.hi && Math.abs((bd.hi - bd.lo) / (2 * z * Math.sqrt(v1 + v2)) - 1) < 0.1, `[${bd.lo.toFixed(4)}, ${bd.hi.toFixed(4)}]`);
    const refDiff = (a, c, rng) => { const out = new Float64Array(W.B), rs = (y) => { let t = 0; for (let i = 0; i < y.length; i++) t += y[Math.floor(rng() * y.length)]; return t / y.length; };
        for (let k = 0; k < W.B; k++) { const m1 = rs(a); const m2 = rs(c); out[k] = m2 - m1; } out.sort(); return { lo: out[499], hi: out[99500] }; };
    const refSlope = (xs, ys, rng) => { const out = new Float64Array(W.B), m = xs.length; for (let k = 0; k < W.B; k++) { const ix = Array.from({ length: m }, () => Math.floor(rng() * m)), u = ix.map((i) => xs[i]), v = ix.map((i) => ys[i]), mu = mean(u), mv = mean(v);
        out[k] = u.reduce((t, q, i) => t + (q - mu) * (v[i] - mv), 0) / u.reduce((t, q) => t + (q - mu) ** 2, 0); } out.sort(); return { lo: out[499], hi: out[99500] }; };
    const sa = [0.1, 0.4, 0.35, 0.8, 0.2], sc = [0.5, 0.9, 0.3, 0.7, 0.65, 0.1], sx = [0.1, 0.5, 0.2, 0.9, 0.4, 0.7], sy = [0.3, 0.1, 0.4, -0.2, 0.2, 0.0], d1 = W.bootDiff(sa, sc, M.mulberry32(21)), d2 = refDiff(sa, sc, M.mulberry32(21));
    const s1 = W.bootSlope(sx, sy, M.mulberry32(22)), s2 = refSlope(sx, sy, M.mulberry32(22));
    ok("!! BOTH BOOTSTRAPS ARE THE REGISTERED ONES, written again here: set 1 drawn before set 2 in each resample; a slope resample's lives drawn once for x and y; the 500th and 99,501st", Math.abs(d1.lo - d2.lo) < 1e-12 && Math.abs(d1.hi - d2.hi) < 1e-12 &&
        Math.abs(s1.lo - s2.lo) < 1e-9 && Math.abs(s1.hi - s2.hi) < 1e-9, J([d1, d2, s1, s2]));
    const sv = Array.from({ length: n }, (_, i) => i % 3 === 0 ? 1 : 0), yy = x.map((v, i) => 0.3 - 0.1 * v + 0.05 * sv[i]), f = W.fit3(x, sv, yy);
    ok("!! THE THREE-COLUMN FIT: y = 0.3 - 0.1 x + 0.05 s found exactly", Math.abs(f.a - 0.3) < 1e-10 && Math.abs(f.bx + 0.1) < 1e-10 && Math.abs(f.bs - 0.05) < 1e-10, J(f));
});

console.log("\n3. THE RECORDS (a many-lives file made here, effects planted)");
section(() => {
    const g = gauss(M.mulberry32(77)), n = 1200, clip = (v) => Math.min(1, Math.max(0, v));
    // a life's difficulty; C26: gain falls with it (-0.3 a unit of own home) on both sets, set 2's lives home higher (+0.06), so its gain is lower and own home accounts for it;
    // C2: the gain does not depend on the life, a gap of +0.03 on set 2 that own home does not account for, and each unit's own home noisy (where a split-less slope is fooled)
    const base = { 1: Array.from({ length: n }, () => 0.45 + 0.08 * g()), 2: Array.from({ length: n }, () => 0.51 + 0.08 * g()) }, base2 = { 1: Array.from({ length: n }, () => 0.5 + 0.08 * g()), 2: Array.from({ length: n }, () => 0.5 + 0.08 * g()) };
    const rec = (kind, k, s, extra) => { const own = [], corr = [];
        for (let l = 0; l < n; l++) { if (kind === "fly") { const o = clip(base[k][l] + 0.03 * g()); own.push(o); corr.push(clip(o + 0.04 - 0.3 * (base[k][l] - 0.5) + 0.02 * g())); }
            else { const o = clip(base2[k][l] + 0.15 * g()); own.push(o); corr.push(clip(base2[k][l] + 0.03 + (k === 2 ? 0.03 : 0) + 0.02 * g())); } }
        return { kind, ...extra, s, set: k, corr, own }; };
    const lines = [];
    for (const k of [1, 2]) for (const arm of PG.ARMS) for (const s of PG.SEEDS) lines.push(rec("fly", k, s, { arm }));
    for (const k of [1, 2]) for (const s of PG.DRAWS) lines.push(rec("tdraw", k, s, {}));
    const many = { sha256: W.MANY_SHA256, lines };
    const sp = W.split(lines, "C26", 1), ev = lines.filter((r) => r.kind === "fly" && r.set === 1 && r.s % 2 === 0), od = lines.filter((r) => r.kind === "fly" && r.set === 1 && r.s % 2 === 1);
    ok("!! THE SPLIT: the even draws give the gain (corr less own), the odd draws the own home; C26 24 and 24 over every arm, C2 6 and 6", J(sp.units) === J([24, 24]) && J(W.split(lines, "C2", 2).units) === J([6, 6]) &&
        Math.abs(sp.gain[5] - mean(ev.map((r) => r.corr[5] - r.own[5]))) < 1e-15 && Math.abs(sp.own[5] - mean(od.map((r) => r.own[5]))) < 1e-15 && Math.abs(sp.gainSwap[7] - mean(od.map((r) => r.corr[7] - r.own[7]))) < 1e-15 &&
        Math.abs(sp.ownAll[9] - mean([...ev, ...od].map((r) => r.own[9]))) < 1e-15 && new Set(ev.map((r) => r.arm)).size === 4);
    const t0 = Date.now(), recs = W.measure(lines), ms = Date.now() - t0, R = W.reading(recs, many, []), by = Object.fromEntries(R.readings.map((r) => [r.name, r]));
    ok("!! the made records pass the checks (a source, four Q1 sets, two Q2 and two Q3 readings)", R.checks.length === 0 && recs.length === 9 && J(recs.map((r) => r.kind)) === J(["source", "q1", "q1", "q1", "q1", "q2", "q2", "q3", "q3"]), R.checks.slice(0, 2).join("; ") + ` (${ms} ms)`);
    ok("!! THE PLANTED EFFECTS: C26 FALLS WITH OWN HOME, its sets differ (SET 2 HIGHER) and own home ACCOUNTS FOR THE GAP; C2 CANNOT BE TOLD, its sets do not differ, DOES NOT ACCOUNT FOR IT",
        by.C26.q1word === 1 && by.C26.q1.every((s) => s.word === 1) && by.C26.q2.word === 0 && by.C26.q3word === 0 && by.C2.q1word === 2 && by.C2.q2.word === 2 && by.C2.q3word === 1,
        J(R.readings.map((r) => [r.name, r.q1.map((s) => [s.b.toFixed(3), s.word]), r.q1word, r.q2.diff.toFixed(4), r.q2.word, r.q3.unadjusted.toFixed(4), r.q3.adjusted.toFixed(4), r.q3word])));
    const all = (k) => { const u = lines.filter((r) => r.kind === "tdraw" && r.set === k); return { x: Array.from({ length: n }, (_, l) => mean(u.map((r) => r.own[l]))), y: Array.from({ length: n }, (_, l) => mean(u.map((r) => r.corr[l] - r.own[l]))) }; };
    const fooled = W.ols(all(1).x, all(1).y);
    ok("!! WHY THE SPLIT: on C2's planted lives (no dependence) own home on both sides gives a slope told below zero; the split's is not told", fooled.b < 0 && fooled.p < 1e-6 && by.C2.q1[0].word === 2, `split-less slope ${fooled.b.toFixed(3)}, t ${fooled.t.toFixed(1)}`);
    ok("!! THE RULE: each set's t and interval from the stream at seed 20261203 in the registration's order, a direction only if both; a reading's word only if both sets give it", (() => {
        const rng = M.mulberry32(W.SEED), S = {}; for (const nm of W.READINGS) for (const k of [1, 2]) S[nm + k] = W.split(lines, nm, k);
        const q1 = W.READINGS.flatMap((nm) => [1, 2].map((k) => ({ nm, k, b: W.bootSlope(S[nm + k].own, S[nm + k].gain, rng) }))), q2 = W.READINGS.map((nm) => W.bootDiff(S[nm + 1].ownAll, S[nm + 2].ownAll, rng));
        return q1.every(({ nm, k, b }) => { const s = by[nm].q1[k - 1]; return s.lo === b.lo && s.hi === b.hi && s.word === M.wordOf({ p: s.p, mean: s.b, lo: s.lo, hi: s.hi }).word; }) && W.READINGS.every((nm, i) => by[nm].q2.lo === q2[i].lo && by[nm].q2.hi === q2[i].hi); })());
    const oneSet = recs.map((r) => (r.kind === "q1" && r.name === "C2" && r.set === 1 ? { ...r, b: -0.2, lo: -0.3, hi: -0.1, p: 1e-9 } : r));
    ok("!! one set's slope told alone is not a word: C2 told below on set 1 only stays CANNOT BE TOLD; both below FALLS, both above RISES, one each way CANNOT; and such records are refused as not measured", (() => {
        const q = oneSet.filter((r) => r.kind === "q1" && r.name === "C2").map((r) => M.wordOf({ p: r.p, mean: r.b, lo: r.lo, hi: r.hi })); const w = (a, b) => W.q1WordOf([{ word: a }, { word: b }]);
        return q[0].word === 1 && q[1].word === 2 && W.q1WordOf(q) === 2 && w(1, 1) === 1 && w(0, 0) === 0 && w(0, 1) === 2 && w(1, 2) === 2 && W.q1WordOf([{ word: 1 }]) === 2 && W.reading(oneSet, many, []).readings === null && by.C26.q1word === W.q1WordOf(by.C26.q1); })());
    const q3 = recs.find((r) => r.kind === "q3" && r.name === "C26"), sp1 = W.split(lines, "C26", 1), sp2 = W.split(lines, "C26", 2);
    ok("!! Q3: the unadjusted gap set 2's mean gain less set 1's (the even draws'), the adjusted the set indicator's coefficient beside own home over 2,400 lives", Math.abs(q3.unadjusted - (mean(sp2.gain) - mean(sp1.gain))) < 1e-15 &&
        Math.abs(q3.adjusted - W.fit3([...sp1.own, ...sp2.own], [...sp1.own.map(() => 0), ...sp2.own.map(() => 1)], [...sp1.gain, ...sp2.gain]).bs) < 1e-15);
    ok("!! Q3's half: an adjusted gap of exactly half the unadjusted accounts for it, just over half does not, either sign; the reading's Q3 words are this rule's", W.q3WordOf({ adjusted: 0.01, unadjusted: 0.02 }) === 0 && W.q3WordOf({ adjusted: -0.0100001, unadjusted: 0.02 }) === 1 &&
        W.q3WordOf({ adjusted: 0.0100001, unadjusted: -0.02 }) === 1 && W.q3WordOf({ adjusted: 0, unadjusted: -0.001 }) === 0 && W.q3WordOf({ adjusted: 0.03, unadjusted: 0.02 }) === 1 && R.readings.every((r) => r.q3word === W.q3WordOf(r.q3)));
    const bad = (f) => { const v = JSON.parse(J(recs)); f(v); return W.checkRecords(v, many, []); };
    const cases = [["a record missing", (v) => v.pop(), /the records are 8, not the 9/], ["a slope a billionth off", (v) => { v[2].b += 1e-9; }, /q1 C26 on set 2: not the many-lives file/],
        ["Q2's bootstrap moved", (v) => { v[6].lo -= 1e-9; }, /q2 C2: not the many-lives file/], ["the source's seed", (v) => { v[0].seed = 20261202; }, /the source record is not the registered one/],
        ["Q3 adjusted moved", (v) => { v[7].adjusted = 0; }, /q3 C26: not the many-lives file/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([nm]) => nm);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    ok("!! a many-lives file not the one committed, or failing the checks of the round that made it, is refused before anything is read; every word null", /^the many-lives round's file is not the one committed/.test(W.checkRecords(recs, { ...many, sha256: "0".repeat(64) }, [])[0]) &&
        /^the many-lives round's file fails its own checks: x/.test(W.checkRecords(recs, many, ["x"])[0]) && W.reading(recs, many, ["x"]).readings === null);
    const LL = W.readingLines(R);
    ok("readingLines prints the checks, each set's slope, and every word", /^the checks hold/.test(LL[0]) && LL.filter((l) => /^ {2}Q1 set [12]: slope /.test(l)).length === 4 && LL.includes("  Q1 -> FALLS WITH OWN HOME") && LL.includes("  Q2 -> SET 2 HIGHER") &&
        LL.includes("  Q3 -> ACCOUNTS FOR THE GAP") && LL.includes("  Q3 -> DOES NOT ACCOUNT FOR IT"));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words are run and read, and nothing else", J(W.parseArgs(["run"])) === J({ cmd: "run" }) && J(W.parseArgs(["read"])) === J({ cmd: "read" }) && [[], ["run", "x"], ["job"], ["bogus"]].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainWhichLives.mjs");
    ok("!! the command is this round's: its library, the many-lives file checked by the round that made it first, refused if the file is there, no score printed", /from "\.\/flyGainWhichLives\.mjs"/.test(c) && /PG\.checkRecords\(mf\.lines, ALL, af\)/.test(c) &&
        /mf\.sha256 !== W\.MANY_SHA256/.test(c) && /if \(fs\.existsSync\(FILE\)\) \{ console\.error\(`\$\{W\.RESULTS\} is already there; this round runs once`\)/.test(c) && /W\.measure\(mf\.lines\)/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyGainWhichLives-selfcheck.mjs");
    const MARK = "// ==" + "= THE VERDICT", parts = me.split(MARK), pre = parts[0], reads = [...pre.matchAll(/path\.join\(ENG, (W\.\w+)\)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE READS NO SCORE OF THE MANY-LIVES FILE (its one read of it is the hash) nor this round's results, and starts no process", parts.length === 2 && reads.length === 1 && reads[0][1] === "W.MANY" &&
        pre.slice(reads[0].index, reads[0].index + 60).includes(")).sha256") && !/import[^;]*child_process/.test(me), J(reads.map((m) => pre.slice(m.index, m.index + 50))));
});

// === THE VERDICT (brain/FLY_GAIN_WHICH_LIVES_WIP.md section 7): the only reads of the many-lives file's scores and of this round's results are below this line
console.log("\n5. THE VERDICT (the committed records, as read in the note's section 7)");
section(() => {
    const RF = W.fileOf(fs.readFileSync(path.join(ENG, W.RESULTS))), MF = W.fileOf(fs.readFileSync(path.join(ENG, W.MANY)));
    ok("!! the round's file is the one committed unread and read once: 9 records", RF.sha256 === "8ab5c24f3bcab2b223ff81d655a4045841c298cbf21419bbb8c866068f3b57d1" && RF.lines.length === 9, RF.sha256.slice(0, 16));
    const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), AF = PG.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS))), R = W.reading(RF.lines, MF, PG.checkRecords(MF.lines, ALL, AF)), LL = W.readingLines(R);
    ok("!! the checks hold on it: the many-lives file passes its round's checks, and every record is that file measured again here, to the bit", R.checks.length === 0, R.checks.slice(0, 2).join("; "));
    const want = ["", "C26", "  Q1 set 1: slope -0.3898 (se 0.0221), t -17.60, p 7.355e-62 BELOW | 99% [-0.4522, -0.3304] BELOW: BELOW; r -0.4533, own home 0.6224 sd 0.2713; halves swapped slope -0.4222 t -18.61", "  Q1 set 2: slope -0.4125 (se 0.0218), t -18.93, p 3.942e-70 BELOW | 99% [-0.4723, -0.3558] BELOW: BELOW; r -0.4799, own home 0.5824 sd 0.2832; halves swapped slope -0.4451 t -19.75", "  Q1 -> FALLS WITH OWN HOME", "  Q2 own home set 1 0.6190 (sd 0.2713), set 2 0.5806 (sd 0.2833): set 2 less set 1 -0.0384, t -3.39 (df 2393.6), p 7.035e-4 BELOW | 99% [-0.0680, -0.0096] BELOW", "  Q2 -> SET 2 LOWER", "  Q3 the gap (even draws' gain) unadjusted +0.0170, adjusted for own home +0.0010 (own home's slope -0.4017)", "  Q3 -> ACCOUNTS FOR THE GAP", "", "C2", "  Q1 set 1: slope -0.4678 (se 0.0231), t -20.27, p 8.678e-79 BELOW | 99% [-0.5324, -0.4065] BELOW: BELOW; r -0.5054, own home 0.6334 sd 0.2761; halves swapped slope -0.4987 t -20.23", "  Q1 set 2: slope -0.5186 (se 0.0229), t -22.62, p 1.256e-94 BELOW | 99% [-0.5831, -0.4558] BELOW: BELOW; r -0.5471, own home 0.5878 sd 0.2868; halves swapped slope -0.5442 t -22.52", "  Q1 -> FALLS WITH OWN HOME", "  Q2 own home set 1 0.6330 (sd 0.2741), set 2 0.5882 (sd 0.2851): set 2 less set 1 -0.0448, t -3.93 (df 2394.3), p 8.911e-5 BELOW | 99% [-0.0740, -0.0155] BELOW", "  Q2 -> SET 2 LOWER", "  Q3 the gap (even draws' gain) unadjusted +0.0284, adjusted for own home +0.0059 (own home's slope -0.4941)", "  Q3 -> ACCOUNTS FOR THE GAP"];
    ok("!! THE READING IS THE NOTE'S: both FALL WITH OWN HOME on both sets, SET 2 LOWER, own home ACCOUNTS FOR THE GAP", J(LL.slice(1)) === J(want) && R.readings.every((r) => r.q1word === 1 && r.q2.word === 1 && r.q3word === 0),
        J(LL.slice(1).filter((l, i) => l !== want[i])));
    const note = src("brain/FLY_GAIN_WHICH_LIVES_WIP.md").replace(/\s+/g, " ");
    ok("the note's section 7 says it: the hash, the words, the two wrong expectations", /## 7\. The result/.test(note) && note.includes("sha256 8ab5c24f3bcab2b223ff81d655a4045841c298cbf21419bbb8c866068f3b57d1") &&
        /\| C26 \|[^|]*\|[^|]*\| \*\*FALLS WITH OWN HOME\*\* \|[^|]*\| \*\*SET 2 LOWER\*\* \|[^|]*\| \*\*ACCOUNTS FOR THE GAP\*\* \|/.test(note) &&
        /\| C2 \|[^|]*\|[^|]*\| \*\*FALLS WITH OWN HOME\*\* \|[^|]*\| \*\*SET 2 LOWER\*\* \|[^|]*\| \*\*ACCOUNTS FOR THE GAP\*\* \|/.test(note) && /\*\*that expectation was wrong\*\*/.test(note));
});

console.log(`\nflyGainWhichLives-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
