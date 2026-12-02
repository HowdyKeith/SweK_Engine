// WebGLEngine/tools/ship/flyLifeSetsExchangeable-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyLifeSetsExchangeable-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- before the verdict it draws no life of the round's sets, reads no score of the many-lives
// file, and starts no process)
//
// THE GATE OF THE LIFE-SETS ROUND (registered in brain/FLY_LIFE_SETS_EXCHANGEABLE_WIP.md before tools/ship/flyLifeSetsExchangeable.mjs and tools/ship/takeFlyLifeSetsExchangeable.mjs
// existed): do the fly rounds' life sets differ by where their seeds start?
//
//   1  THE ROUND'S NUMBERS      the cut, the words, the many-lives file's hash; the registration says the same
//   2  THE DRAWS                a life's first five draws are CompassEnv.reset's, and the salted four TypedHomeEnv's second class's, on the gate's own seeds
//   3  THE ARITHMETIC           Kolmogorov's Q, the one- and two-sample D, least squares; each on data whose answer is known
//   4  THE RECORDS              the gate's own two sets (seeds spread over 2^32, and 1 to 1,200) and a many-lives file made here, effects planted; the broken sets refused
//   5  THE COMMAND              it is this round's; before the verdict this gate draws none of the round's lives and reads no score
//   6  THE VERDICT              the committed records, as read in the note's section 7, measured again from the lives and the many-lives file to the bit
// SABOTAGE LOG (2026-12-01) -- byte-safe runner, this gate alone, rows red: S1 the draws one late 4 | S2 the salted stream unsalted 1 | S3 Kolmogorov's Q one term 1 | S4 Stephens'
//   correction dropped 1 | S5 the one-sample D one side 0, A FINDING: every sample's largest gap was on the kept side; now square roots of uniforms too, re-run 1 | S6 the two-sample n
//   summed 2 | S7 R squared about zero 0, A FINDING: R squared was checked only on an exact fit, where it is 1 whatever the spread; now 1 - SSR/SST on a noisy fit, re-run 1 | S8 Q1 on one
//   set 2 | S9 the cut at 0.01 4 | S10 the fit without the wait 1 | S11 the command on set 1 twice 1 | S12 a round life drawn before the verdict 1 | S13 an expectation moved 1 | S14 own
//   home from corr 1 (after the made records' corr was made to differ from own, which it first did not).
// VERDICT SABOTAGES (2026-12-01) -- the same runner, rows red: V1 the results file a bit off 3 | V2 the note's expectations said to hold 1 | V3 the cut at 0.02 5 | V4 each life one seed
//   on 3 | V5 the many-lives round's own check moved 2 | V6 Q3 accounting up to twice the unadjusted gap 3.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as L from "./flyLifeSetsExchangeable.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as PG from "./flyGainManyLives.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import { CompassEnv } from "../../brain/rl/compassEnv.mjs";
import { HomeEnv } from "../../brain/rl/homeEnv.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, TAU = 2 * Math.PI;
const gauss = (g) => () => { let u = 0; while (u === 0) u = g(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * g()); };
// the gate's own lives: SPREAD over all of 2^32 (by a different generator), and NEAR, 1 to 1,200 (whose first xorshift outputs are all small)
const GS = (() => { const g = M.mulberry32(31); return { 1: Array.from({ length: 1200 }, () => 1 + Math.floor(g() * 4294967294)), 2: Array.from({ length: 1200 }, (_, k) => k + 1) }; })();

console.log("flyLifeSetsExchangeable-selfcheck -- the life-sets round (are a set's first draws uniform, do the sets differ, do the draws account for the own-home gap): numbers, draws, arithmetic, records, command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the many-lives file as committed (its hash, read without its scores); the cut 0.002 (0.01 over five); its own results file", L.MANY === PG.RESULTS && L.MANY_SHA256 === L.fileOf(fs.readFileSync(path.join(ENG, L.MANY))).sha256 &&
        L.P_CUT === 0.002 && L.RESULTS === "brain/flyLifeSetsExchangeableRound.jsonl");
    ok("!! the words and the five draws", J(L.WORDS_Q1) === J(["NOT UNIFORM", "CANNOT BE TOLD"]) && J(L.WORDS_Q2) === J(["THE SETS DIFFER", "CANNOT BE TOLD"]) && J(L.WORDS_Q3) === J(["ACCOUNT FOR THE GAP", "DO NOT ACCOUNT FOR IT"]) && L.DRAWS.length === 5);
    const note = src("brain/FLY_LIFE_SETS_EXCHANGEABLE_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: nothing drawn before it, the three questions and their cuts, the expectations", /\*\*No draw of any life has been computed\*\* for this note/.test(note) &&
        /A set is \*\*NOT UNIFORM\*\* if any of its five p is at or under 0\.002 \(0\.01 over five\)/.test(note) && /The reading is \*\*NOT UNIFORM\*\* only if both sets are/.test(note) &&
        /\*\*THE SETS DIFFER\*\* if any of the five p is at or under 0\.002/.test(note) && /\*\*ACCOUNT FOR THE GAP\*\* if the adjusted gap's size is at most half the unadjusted's/.test(note) &&
        /Q1 NOT UNIFORM on both sets: 60\. Q2 THE SETS DIFFER: 60\. Q3 the first draws ACCOUNT FOR THE GAP: 35/.test(note));
});

console.log("\n2. THE DRAWS (on the gate's own seeds)");
section(() => {
    const seeds = [1, 2, 881211, 3000000000, GS[1][5]], c = new CompassEnv(), h = new HomeEnv(), t = new TypedHomeEnv("type");
    ok("!! A LIFE'S FIRST FIVE DRAWS ARE CompassEnv.reset's: the azimuths over 2 pi, the strengths less 0.5, the first gust's wait 40 + floor(u5 x 40); HomeEnv's and the 26-type scene's first class the same", seeds.every((s) => {
        const u = L.drawsOf(s); c.reset(s); h.reset(s); t.reset(s); return c.marks[0].az === u[0] * TAU && c.marks[0].s === 0.5 + u[1] && c.marks[1].az === u[2] * TAU && c.marks[1].s === 0.5 + u[3] && c.gustAt === 40 + Math.floor(u[4] * 40) &&
            J(h.marks) === J(c.marks) && h.gustAt === c.gustAt && J(t.sets[0]) === J(c.marks); }));
    ok("!! the salted four are the 26-type scene's second class's two landmarks", seeds.every((s) => { const v = L.saltedOf(s); t.reset(s); return t.sets[1][0].az === v[0] * TAU && t.sets[1][0].s === 0.5 + v[1] && t.sets[1][1].az === v[2] * TAU && t.sets[1][1].s === 0.5 + v[3]; }));
});

console.log("\n3. THE ARITHMETIC (on data whose answer is known)");
section(() => {
    ok("!! KOLMOGOROV'S Q: 0.0495 at 1.36, 0.0500 at 1.358, 0.0100 at 1.628, 0.2700 at 1.00, 0.9639 at 0.5 (tables); 1 below 0.2; never outside [0, 1]", Math.abs(L.ksP(1.36) - 0.0495) < 2e-4 && Math.abs(L.ksP(1.358) - 0.05) < 2e-4 && Math.abs(L.ksP(0.5) - 0.9639) < 1e-4 && Math.abs(L.ksP(1.628) - 0.01) < 2e-4 && Math.abs(L.ksP(1.0) - 0.27) < 1e-3 &&
        L.ksP(0.1) === 1 && L.ksP(0) === 1 && L.ksP(5) >= 0 && L.ksP(5) < 1e-20 && [0.2, 0.25, 0.3].every((x) => L.ksP(x) <= 1 && L.ksP(x) > 0.99));
    const grid = Array.from({ length: 1000 }, (_, i) => (i + 0.5) / 1000), g = M.mulberry32(5), uni = Array.from({ length: 1200 }, () => g()), sq = uni.map((x) => x * x);
    const brute = (x) => { const s = [...x].sort((a, b) => a - b), n = s.length; let D = 0; for (let i = 0; i < n; i++) D = Math.max(D, Math.abs((i + 1) / n - s[i]), Math.abs(i / n - s[i])); return D; };
    ok("!! THE ONE-SAMPLE D: half a step on a grid; the largest gap either side of each point; uniforms not rejected, their squares rejected", Math.abs(L.ks1(grid).D - 0.0005) < 1e-12 && Math.abs(L.ks1(uni).D - brute(uni)) < 1e-15 &&
        L.ks1(uni).p > L.P_CUT && L.ks1(sq).p < 1e-10 && L.ks1(uni).n === 1200, `uniform p ${L.ks1(uni).p.toFixed(3)}`);
    const rt = uni.map((x) => Math.sqrt(x)), lo = (x) => { const v = [...x].sort((p, q) => p - q); return Math.max(...v.map((q, i) => q - i / v.length)); }, hi = (x) => { const v = [...x].sort((p, q) => p - q); return Math.max(...v.map((q, i) => (i + 1) / v.length - q)); };
    ok("!! the one-sample D is two-sided: on square roots of uniforms (their gap below the diagonal) and on squares (above), each the brute count", lo(rt) > hi(rt) + 0.1 && hi(sq) > lo(sq) + 0.1 && Math.abs(L.ks1(rt).D - brute(rt)) < 1e-15 && Math.abs(L.ks1(sq).D - brute(sq)) < 1e-15,
        `sqrt ${lo(rt).toFixed(3)}/${hi(rt).toFixed(3)}, square ${lo(sq).toFixed(3)}/${hi(sq).toFixed(3)}`);
    const a = uni.slice(0, 700), b = Array.from({ length: 900 }, () => g()), sh = b.map((x) => Math.min(1, x + 0.1));
    const brute2 = (x, y) => { let D = 0; for (const v of [...x, ...y]) D = Math.max(D, Math.abs(x.filter((q) => q <= v).length / x.length - y.filter((q) => q <= v).length / y.length)); return D; };
    ok("!! THE TWO-SAMPLE D: the largest gap of the two empirical distributions (against a brute count), unequal sizes; a sample against itself 0; a shift of 0.1 rejected", Math.abs(L.ks2(a, b).D - brute2(a, b)) < 1e-15 &&
        Math.abs(L.ks2(a, sh).D - brute2(a, sh)) < 1e-15 && L.ks2(a, a).D === 0 && L.ks2(a, b).p > L.P_CUT && L.ks2(a, sh).p < 1e-6 && J(L.ks2(a, b).n) === J([700, 900]));
    ok("!! the two-sample p uses n1 n2 / (n1 + n2)", Math.abs(L.ks2(a, sh).p - L.ksP((Math.sqrt(700 * 900 / 1600) + 0.12 + 0.11 / Math.sqrt(700 * 900 / 1600)) * L.ks2(a, sh).D)) < 1e-15);
    const x1 = uni.map((x) => Math.cos(TAU * x)), x2 = sq, one = uni.map(() => 1), y = uni.map((_, i) => 0.3 + 0.2 * x1[i] - 0.4 * x2[i]), f = L.lsq([one, x1, x2], y), gn = gauss(g), yn = y.map((v) => v + 0.05 * gn()), fn = L.lsq([one, x1, x2], yn);
    ok("!! LEAST SQUARES: an exact fit found with R squared 1; with noise, R squared 1 less the residual over the spread about the mean, and the residual's sum of squares the smallest (a nudge to any coefficient raises it)", Math.abs(f.coef[0] - 0.3) < 1e-10 && Math.abs(f.coef[1] - 0.2) < 1e-10 && Math.abs(f.coef[2] + 0.4) < 1e-10 && Math.abs(f.r2 - 1) < 1e-10 &&
        Math.abs(fn.r2 - (1 - yn.reduce((t, v, i) => t + (v - fn.coef[0] - fn.coef[1] * x1[i] - fn.coef[2] * x2[i]) ** 2, 0) / yn.reduce((t, v) => t + (v - mean(yn)) ** 2, 0))) < 1e-12 && fn.r2 > 0.5 && fn.r2 < 1 &&
        [0, 1, 2].every((k) => { const ss = (c) => yn.reduce((t, v, i) => t + (v - c[0] - c[1] * x1[i] - c[2] * x2[i]) ** 2, 0), c = [...fn.coef]; const base = ss(c); c[k] += 1e-4; return ss(c) > base; }));
});

console.log("\n4. THE RECORDS (the gate's own sets, a many-lives file made here, effects planted)");
section(() => {
    const g = M.mulberry32(77), gn = gauss(g), clip = (v) => Math.min(1, Math.max(0, v)), U = { 1: GS[1].map(L.drawsOf), 2: GS[2].map(L.drawsOf) };
    // C26: own home rises with the first landmark's cos -- so NEAR's lives (u1 all small, cos near 1) home higher, and the draws account for it. C2: a gap of +0.05 the draws do not carry.
    const lines = [];
    for (const k of [1, 2]) for (const arm of PG.ARMS) for (const s of PG.SEEDS) { const own = U[k].map((u) => clip(0.5 + 0.25 * Math.cos(TAU * u[0]) + 0.1 * gn())); lines.push({ kind: "fly", arm, s, set: k, own, corr: own.map((v) => v * 0.9) }); }
    for (const k of [1, 2]) for (const s of PG.DRAWS) { const own = U[k].map(() => clip(0.5 + (k === 2 ? 0.05 : 0) + 0.1 * gn())); lines.push({ kind: "tdraw", s, set: k, own, corr: own.map((v) => v * 0.9) }); }
    const many = { sha256: L.MANY_SHA256, lines }, recs = L.measure(lines, GS), R = L.reading(recs, many, [], GS);
    ok("!! the made records pass the checks: a source, Q1 on each set, Q2, Q3 for C26 and C2", R.checks.length === 0 && J(recs.map((r) => r.kind)) === J(["source", "q1", "q1", "q2", "q3", "q3"]), R.checks.slice(0, 2).join("; "));
    const q1 = R.q1;
    ok("!! Q1: SPREAD's draws CANNOT be told from uniform, NEAR's are NOT UNIFORM; one set alone is not the reading's word", q1[0].word === 1 && q1[1].word === 0 && R.q1word === 1 && L.q1WordOf([{ p: [1e-9] }, { p: [1e-9] }]) === 0 &&
        L.q1WordOf([{ p: [1e-9] }]) === 1 && L.q1WordOf([{ p: [0.5, 0.002] }, { p: [0.0021, 0.001] }]) === 0 && L.q1WordOf([{ p: [0.0021] }, { p: [1e-9] }]) === 1, J(q1.map((s) => s.p.map((p) => p.toExponential(1)))));
    ok("!! Q1's numbers are each draw's one-sample KS on that set; the salted four likewise", [1, 2].every((k) => L.DRAWS.every((_, j) => { const t = L.ks1(U[k].map((u) => u[j])); return q1[k - 1].D[j] === t.D && q1[k - 1].p[j] === t.p && q1[k - 1].means[j] === mean(U[k].map((u) => u[j])); }) &&
        [0, 1, 2, 3].every((j) => q1[k - 1].saltD[j] === L.ks1(GS[k].map((s) => L.saltedOf(s)[j])).D)));
    ok("!! Q2: SPREAD and NEAR DIFFER, by each draw's two-sample KS; the cut at or under 0.002", R.q2.word === 0 && L.DRAWS.every((_, j) => R.q2.D[j] === L.ks2(U[1].map((u) => u[j]), U[2].map((u) => u[j])).D) && L.anyBelow([0.002]) === 0 && L.anyBelow([0.0020001]) === 1);
    const c26 = R.q3[0], c2 = R.q3[1];
    ok("!! Q3: C26's planted gap is the draws', so they ACCOUNT FOR IT; C2's is not, so they DO NOT; the adjusted gap the indicator's coefficient in the nine-column fit", c26.name === "C26" && c26.word === 0 && c2.name === "C2" && c2.word === 1 &&
        Math.abs(c26.unadjusted - (mean(L.ownOf(lines, "C26", 2)) - mean(L.ownOf(lines, "C26", 1)))) < 1e-15 && c26.coef.length === 9 && c26.adjusted === c26.coef[8] && c26.r2 >= c26.r2NoSet,
        J(R.q3.map((q) => [q.name, q.unadjusted.toFixed(3), q.adjusted.toFixed(3), q.r2.toFixed(3)])));
    ok("!! Q3's half: exactly half accounts, just over does not, either sign", L.q3WordOf({ adjusted: 0.01, unadjusted: -0.02 }) === 0 && L.q3WordOf({ adjusted: -0.0100001, unadjusted: 0.02 }) === 1 && L.q3WordOf({ adjusted: 0.03, unadjusted: 0.02 }) === 1);
    ok("!! a life's own home is the mean of own over the reading's records (C26 the 48 flies, C2 the 12 draws)", Math.abs(L.ownOf(lines, "C26", 1)[9] - mean(lines.filter((r) => r.kind === "fly" && r.set === 1).map((r) => r.own[9]))) < 1e-15 &&
        Math.abs(L.ownOf(lines, "C2", 2)[3] - mean(lines.filter((r) => r.kind === "tdraw" && r.set === 2).map((r) => r.own[3]))) < 1e-15);
    const bad = (f) => { const v = JSON.parse(J(recs)); f(v); return L.checkRecords(v, many, [], GS); };
    const cases = [["a record missing", (v) => v.pop(), /the records are 5, not the 6/], ["a D a billionth off", (v) => { v[1].D[2] += 1e-9; }, /q1 on set 1: not the lives/], ["Q2's p moved", (v) => { v[3].p[4] = 0.5; }, /q2: not the lives/],
        ["the source's cut", (v) => { v[0].pCut = 0.01; }, /the source record is not the registered one/], ["Q3 adjusted moved", (v) => { v[4].adjusted = 0; }, /q3 C26: not the lives/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([nm]) => nm);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    ok("!! the records are of the sets named: the same file against other lives is refused", L.checkRecords(recs, many, [], { 1: GS[1], 2: GS[1] }).length > 0);
    ok("!! a many-lives file not the one committed, or failing the checks of the round that made it, is refused before anything is read; every word null", /^the many-lives round's file is not the one committed/.test(L.checkRecords(recs, { ...many, sha256: "0".repeat(64) }, [], GS)[0]) &&
        /^the many-lives round's file fails its own checks: x/.test(L.checkRecords(recs, many, ["x"], GS)[0]) && L.reading(recs, many, ["x"], GS).q1 === null);
    let threw = false; try { L.measure(lines); } catch { threw = true; }
    ok("!! measure will not choose the lives itself: called without the sets it throws", threw);
    const LL = L.readingLines(R);
    ok("readingLines prints the checks and every word", /^the checks hold/.test(LL[0]) && LL.includes("  Q1 -> CANNOT BE TOLD") && LL.includes("  Q2 -> THE SETS DIFFER") && LL.includes("  Q3 -> ACCOUNT FOR THE GAP"));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words are run and read, and nothing else", J(L.parseArgs(["run"])) === J({ cmd: "run" }) && J(L.parseArgs(["read"])) === J({ cmd: "read" }) && [[], ["run", "x"], ["bogus"]].every((a) => L.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyLifeSetsExchangeable.mjs");
    ok("!! the command is this round's: its library on the round's own sets, the many-lives file checked by the round that made it first, refused if the file is there, no score printed", /from "\.\/flyLifeSetsExchangeable\.mjs"/.test(c) &&
        /W\.measure\(mf\.lines, PG\.SETS\)/.test(c) && /W\.reading\(lines, mf, bad, PG\.SETS\)/.test(c) && /PG\.checkRecords\(mf\.lines, ALL, af\)/.test(c) && /mf\.sha256 !== W\.MANY_SHA256/.test(c) &&
        /if \(fs\.existsSync\(FILE\)\) \{ console\.error\(`\$\{W\.RESULTS\} is already there; this round runs once`\)/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyLifeSetsExchangeable-selfcheck.mjs"), MARK = "// ==" + "= THE VERDICT", parts = me.split(MARK), pre = parts[0];
    const reads = [...pre.matchAll(/path\.join\(ENG, (L\.\w+)\)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE DRAWS NONE OF THE ROUND'S LIVES (it never names them) AND READS NO SCORE (its one read of the many-lives file is the hash), and starts no process",
        parts.length === 2 && !new RegExp(["SET" + "_1", "SET" + "_2", "PG\\.SE" + "TS"].join("|")).test(pre) && reads.length === 1 && reads[0][1] === "L.MANY" && pre.slice(reads[0].index, reads[0].index + 40).includes(")).sha256") && !/import[^;]*child_process/.test(me),
        J(reads.map((m) => pre.slice(m.index, m.index + 40))));
});

// === THE VERDICT (brain/FLY_LIFE_SETS_EXCHANGEABLE_WIP.md section 7): the only draws of the round's lives and reads of the round's scores are below this line
console.log("\n6. THE VERDICT (the committed records, as read in the note's section 7)");
section(() => {
    const RF = L.fileOf(fs.readFileSync(path.join(ENG, L.RESULTS))), MF = L.fileOf(fs.readFileSync(path.join(ENG, L.MANY)));
    ok("!! the round's file is the one committed unread and read once: 6 records", RF.sha256 === "3295bfb6c891da560fc22c87ace720328b0215f913048c859bf967181430f53d" && RF.lines.length === 6, RF.sha256.slice(0, 16));
    const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), AF = PG.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS))), R = L.reading(RF.lines, MF, PG.checkRecords(MF.lines, ALL, AF), PG.SETS), LL = L.readingLines(R);
    ok("!! the checks hold on it: the many-lives file passes its round's checks; every record is the round's lives and that file measured again here, to the bit", R.checks.length === 0, R.checks.slice(0, 2).join("; "));
    const want = ["", "Q1 each set's first five draws against the uniform (KS D, p; mean)", "  set 1: u1 D 0.0161 p 9.14e-1 mean 0.498 | u2 D 0.0202 p 7.07e-1 mean 0.503 | u3 D 0.0497 p 5.12e-3 mean 0.472 | u4 D 0.0259 p 3.93e-1 mean 0.508 | u5 D 0.0205 p 6.91e-1 mean 0.509 -> CANNOT BE TOLD", "         the salted stream (described): v1 D 0.0184 p 8.10e-1 | v2 D 0.0180 p 8.27e-1 | v3 D 0.0518 p 3.03e-3 | v4 D 0.0254 p 4.15e-1 -> CANNOT BE TOLD", "  set 2: u1 D 0.0243 p 4.74e-1 mean 0.489 | u2 D 0.0196 p 7.39e-1 mean 0.499 | u3 D 0.0171 p 8.71e-1 mean 0.501 | u4 D 0.0163 p 9.05e-1 mean 0.504 | u5 D 0.0132 p 9.85e-1 mean 0.498 -> CANNOT BE TOLD", "         the salted stream (described): v1 D 0.0210 p 6.62e-1 | v2 D 0.0161 p 9.13e-1 | v3 D 0.0173 p 8.62e-1 | v4 D 0.0158 p 9.23e-1 -> CANNOT BE TOLD", "  Q1 -> CANNOT BE TOLD", "", "Q2 SET_1 against SET_2, each draw (two-sample KS D, p)", "  u1 D 0.0275 p 7.49e-1 | u2 D 0.0308 p 6.12e-1 | u3 D 0.0617 p 1.99e-2 | u4 D 0.0242 p 8.71e-1 | u5 D 0.0275 p 7.49e-1", "  the salted stream (described): v1 D 0.0200 p 9.69e-1 | v2 D 0.0283 p 7.15e-1 | v3 D 0.0617 p 1.99e-2 | v4 D 0.0292 p 6.81e-1 -> CANNOT BE TOLD", "  Q2 -> CANNOT BE TOLD", "", "Q3 own home on the first draws and a set-2 indicator, 2,400 lives", "  C26: gap unadjusted -0.0384, adjusted -0.0374; R squared 0.0064 (without the indicator 0.0019) -> DO NOT ACCOUNT FOR IT", "  C2 (described): gap unadjusted -0.0448, adjusted -0.0436; R squared 0.0089 (without the indicator 0.0028) -> DO NOT ACCOUNT FOR IT", "  Q3 -> DO NOT ACCOUNT FOR IT"];
    ok("!! THE READING IS THE NOTE'S: Q1 CANNOT BE TOLD on either set, Q2 CANNOT BE TOLD, Q3 THE FIRST DRAWS DO NOT ACCOUNT FOR THE GAP", J(LL.slice(1)) === J(want) && R.q1word === 1 && R.q1.every((x) => x.word === 1) && R.q2.word === 1 && R.q3[0].word === 1,
        J(LL.slice(1).filter((l, i) => l !== want[i])));
    const note = src("brain/FLY_LIFE_SETS_EXCHANGEABLE_WIP.md").replace(/\s+/g, " ");
    ok("the note's section 7 says it: the hash, the words, the expectations wrong", /## 7\. The result/.test(note) && note.includes("sha256 3295bfb6c891da560fc22c87ace720328b0215f913048c859bf967181430f53d") &&
        /\*\*Q1: CANNOT BE TOLD\. Q2: CANNOT BE TOLD\. Q3: THE FIRST DRAWS DO NOT ACCOUNT FOR THE GAP\*\*/.test(note) && /\*\*Against the expectations: all three were wrong\.\*\*/.test(note));
});

console.log(`\nflyLifeSetsExchangeable-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
