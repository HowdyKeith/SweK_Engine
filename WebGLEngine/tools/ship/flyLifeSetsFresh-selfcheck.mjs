// WebGLEngine/tools/ship/flyLifeSetsFresh-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyLifeSetsFresh-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- before the verdict it flies only two lives of its own, reads only the many-lives file's
// hash, and starts no process)
//
// THE GATE OF THE FRESH-SETS ROUND (registered in brain/FLY_LIFE_SETS_FRESH_WIP.md before tools/ship/flyLifeSetsFresh.mjs and tools/ship/takeFlyLifeSetsFresh.mjs existed): do fresh
// life sets' own homes vary more than sampling allows?
//
//   1  THE ROUND'S NUMBERS      the 8 fresh sets (none of any earlier fly round's), the 4 flies, the seed, the word; the registration says the same
//   2  THE FLYING               a fly's own home a life at a time is the 26-type scene's, its committed weights (on the gate's own lives)
//   3  THE ARITHMETIC           the F and its p (two groups: the pooled t squared and its p), the permutation p against a reference written here
//   4  THE RECORDS              a many-lives file and records made here, a spread planted and not; what is told and what is not; the broken sets refused
//   5  THE COMMAND              it is this round's; before the verdict no flight of the round's lives, no read of a score
//   6  THE VERDICT              the committed records as read in the note's section 7; three lives flown again to the bit
// SABOTAGE LOG (2026-12-02) -- byte-safe runner, this gate alone, rows red: F1 the fresh sets on SET_2's lives 2 | F2 own home in the class scene 1 | F3 draw 2 1 | F4 the within df n - 1 2 |
//   F5 the F's p with its dfs swapped 3 | F6 the permutation p without its one 2 | F7 the word on either test 1 | F8 a life's own home one fly's 1 | F9 the tie not compared 1 | F10 the
//   recheck not compared 1 | F11 the weights unchecked 1 | F12 the command's tie on SET_2 1 | F13 a fresh life flown before the verdict 2 | F14 an expectation moved 1 | F15 SET_2 placed
//   from SET_1 1. (The made "alike" sets give F 0.08 at seed 41, a low draw: across seeds 1-30 the same construction gives 0.11 to 2.76, mean about 1.1.)
// VERDICT SABOTAGES (2026-12-02) -- the same runner, rows red: V1 the results file a bit off 1 | V2 the note's two-sets rule said to fall 1 | V3 the z over the sd, not the se 2 | V4 the
//   re-flight widened 2 | V5 the many-lives round's own check moved 2 | V6 the shuffles one seed on 1.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as LF from "./flyLifeSetsFresh.mjs";
import * as PG from "./flyGainManyLives.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as S from "./flySceneTypes.mjs";
import * as T from "./flyTrainedHome.mjs";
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
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, TAU = 2 * Math.PI;
const gauss = (g) => () => { let u = 0; while (u === 0) u = g(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * g()); };
const TWO = [881311, 881312];
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL);

console.log("flyLifeSetsFresh-selfcheck -- the fresh-sets round (do sets built alike differ in difficulty?): the numbers, the flying, the arithmetic, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! eight fresh sets of 1,200: 220000001 + 10000000 (j - 1) + 7919 k", LF.FRESH.length === 8 && LF.FRESH.every((s, j) => s.length === 1200 && s.every((x, k) => x === 220000001 + 10000000 * j + 7919 * k)));
    const earlier = [A.AUDIT, A.HELD_C, A.FRESH, G.DEV, TT.HELD_A, TT.HELD_B, TW.DEV, TW.HELD_A, TW.HELD_B, LS.LIVES, LC.LIVES, CT.LIVES, FS.FRESH, H.AUDIT, HO.AUDIT, CO.AUDIT, MU.AUDIT, MM.AUDIT, MO.AUDIT, RA.AUDIT, RA.SCOPING, PG.SET_1, PG.SET_2, TWO];
    const all = new Set(earlier.flat()), mine = LF.FRESH.flat(), clash = mine.filter((x) => all.has(x));
    ok("!! NONE OF ANY EARLIER FLY ROUND'S LIVES (the many-lives sets among them), nor of each other's, nor the gate's own", clash.length === 0 && new Set(mine).size === 9600 && earlier.length === 24, clash.slice(0, 3).join(", "));
    ok("!! draw 1 of each arm; the seed 20261204, 10,000 shuffles, alpha 0.01; the tie 3 lives, the recheck 50; the many-lives file as committed (its hash, no score read)", J(LF.FLIES) === J(PG.ARMS.map((a) => [a, 1])) && LF.FLIES.length === 4 &&
        LF.SEED === 20261204 && LF.P === 10000 && LF.ALPHA === 0.01 && LF.TIE === 3 && LF.RECHECK === 50 && LF.RESULTS === "brain/flyLifeSetsFreshRound.jsonl" && LF.MANY_SHA256 === LF.fileOf(fs.readFileSync(path.join(ENG, LF.MANY))).sha256 &&
        J(LF.WORDS) === J(["THE SETS VARY", "CANNOT BE TOLD"]));
    const note = src("brain/FLY_LIFE_SETS_FRESH_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the scope Keith chose, the sets, the test and its two p, the expectations", /Keith chose \*\*4 flies, 8 sets\*\*/.test(note) && /F_j = 220000001 \+ 10000000 \(j - 1\) \+ 7919 k, k < 1,200/.test(note) &&
        /\*\*THE SETS VARY\*\* if both p are at or under 0\.01/.test(note) && /10,000 shuffles, mulberry32 seed 20261204/.test(note) && /THE SETS VARY: 25/.test(note) && /SET_2's mean the lowest of the ten: 30/.test(note));
});

console.log("\n2. THE FLYING (on the gate's own lives)");
section(() => {
    const r = LF.flyOwn("COURSE64", "tie", F, TWO), c = N.committedOf("COURSE64", 1, F);
    ok("!! A FLY'S OWN HOME A LIFE AT A TIME IS THE 26-TYPE SCENE'S, its committed weights (draw 1)", r.weightsHash === c.weightsHash && r.s === 1 && r.kind === "tie" && r.set === null &&
        TWO.every((x, i) => r.own[i] === S.homeIn(T.flyOf("HOMEP", 1, c.weights), [x], "type")));
    ok("by default a fresh set's flight is on that set's lives", LF.flyOwn.toString().includes("lives = FRESH[k - 1]"));
});

console.log("\n3. THE ARITHMETIC");
section(() => {
    const g = gauss(M.mulberry32(9)), a = Array.from({ length: 400 }, () => 0.5 + 0.2 * g()), b = Array.from({ length: 500 }, () => 0.53 + 0.2 * g()), r = LF.anova([a, b]);
    const sp = ((a.length - 1) * a.reduce((s, x) => s + (x - mean(a)) ** 2, 0) / (a.length - 1) + (b.length - 1) * b.reduce((s, x) => s + (x - mean(b)) ** 2, 0) / (b.length - 1)) / (a.length + b.length - 2);
    const t = (mean(b) - mean(a)) / Math.sqrt(sp * (1 / a.length + 1 / b.length)), pt = M.tPNumeric(t, a.length + b.length - 2);
    ok("!! THE F ON TWO GROUPS IS THE POOLED t SQUARED, its p the t's (by the density's integral), df 1 and n - 2", Math.abs(r.F - t * t) < 1e-9 * t * t && r.df1 === 1 && r.df2 === 898 && Math.abs(r.p - pt) <= 1e-8 * pt, `F ${r.F.toFixed(3)} p ${r.p.toExponential(3)}`);
    const gs = [[1, 2, 3], [2, 3, 4, 5], [7, 8]], gm = mean(gs.flat()), ssb = gs.reduce((s, x) => s + x.length * (mean(x) - gm) ** 2, 0), ssw = gs.reduce((s, x) => s + x.reduce((u, v) => u + (v - mean(x)) ** 2, 0), 0), r3 = LF.anova(gs);
    ok("!! the mean squares: between over k - 1, within over n - k", Math.abs(r3.msb - ssb / 2) < 1e-12 && Math.abs(r3.msw - ssw / 6) < 1e-12 && r3.df1 === 2 && r3.df2 === 6 && LF.anova([[1, 2], [1, 2], [1, 2]]).F === 0 && LF.anova([[1, 2], [1, 2]]).p === 1);
    ok("the F's p at the 1% point of F(7, 9592) (2.6393, from the incomplete beta's inverse found here by bisection) is 0.01", (() => { let lo = 1, hi = 5; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (LF.anova.length && pOf(m) > 0.01) lo = m; else hi = m; } return Math.abs(lo - 2.6393) < 2e-3; })());
    function pOf(f) { return Math.min(1, LC.regIncBeta(9592 / (9592 + 7 * f), 9592 / 2, 7 / 2)); }
    const small = [[0.1, 0.4, 0.3, 0.9, 0.2], [0.5, 0.8, 0.7], [0.3, 0.6, 0.65, 0.2]], ref = (groups, rng) => { const all = groups.flat(), F0 = LF.anova(groups).F; let ge = 0;
        for (let t2 = 0; t2 < LF.P; t2++) { for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } const gg = [all.slice(0, 5), all.slice(5, 8), all.slice(8)]; if (LF.anova(gg).F >= F0) ge++; } return (1 + ge) / (LF.P + 1); };
    ok("!! THE PERMUTATION p IS THE REGISTERED ONE, written again here: Fisher-Yates over the pooled lives, the groups' sizes kept, (1 + at or above) / 10,001", LF.permute(small, M.mulberry32(3)) === ref(small, M.mulberry32(3)), `${LF.permute(small, M.mulberry32(3))}`);
    const far = [Array.from({ length: 50 }, () => g()), Array.from({ length: 50 }, () => 3 + g())];
    ok("a spread no shuffle reaches: p is 1 / 10,001", LF.permute(far, M.mulberry32(4)) === 1 / 10001);
    ok("!! the word only if both p are at or under 0.01", LF.wordOf(0.01, 0.01) === 0 && LF.wordOf(0.0100001, 1e-9) === 1 && LF.wordOf(1e-9, 0.0100001) === 1 && LF.wordOf(0.5, 0.5) === 1);
});

console.log("\n4. THE RECORDS (made here, a spread planted and not)");
section(() => {
    const g = M.mulberry32(41), gn = gauss(g), clip = (v) => Math.min(1, Math.max(0, v)), H = (c) => N.committedOf(c, 1, F).weightsHash;
    // a made many-lives file: the 4 flies' own homes on its two sets, SET_2 planted low; its hash forged as the committed one, its own checks taken as passed
    const manyLines = [1, 2].flatMap((k) => PG.ARMS.map((arm) => ({ kind: "fly", arm, s: 1, set: k, own: Array.from({ length: 1200 }, () => clip(0.55 - (k === 2 ? 0.1 : 0) + 0.25 * gn())) })));
    const many = { sha256: LF.MANY_SHA256, lines: manyLines };
    const make = (shift) => { const lines = [];
        for (let k = 1; k <= 8; k++) for (const [arm] of LF.FLIES) lines.push({ kind: "own", arm, s: 1, set: k, weightsHash: H(arm), own: Array.from({ length: 1200 }, () => clip(0.55 + shift(k) + 0.25 * gn())) });
        for (const [arm] of LF.FLIES) lines.push({ kind: "tie", arm, s: 1, set: null, weightsHash: H(arm), own: manyLines.find((r) => r.arm === arm && r.set === 1).own.slice(0, 3) });
        const f1 = lines.find((r) => r.arm === "HOMEP" && r.set === 1); lines.push({ kind: "recheck", arm: "HOMEP", s: 1, set: null, weightsHash: H("HOMEP"), own: f1.own.slice(0, 50) }); return lines; };
    const flat = make(() => 0), spread = make((k) => 0.012 * (k - 4.5));
    ok("!! the made records pass the checks: 4 flies on 8 sets once each, committed weights, homes in [0, 1], the ties the many-lives file's, the recheck the same", LF.checkRecords(flat, ALL, many, []).length === 0 && LF.checkRecords(spread, ALL, many, []).length === 0,
        LF.checkRecords(flat, ALL, many, []).slice(0, 3).join("; "));
    const R0 = LF.reading(flat, ALL, many, []), R1 = LF.reading(spread, ALL, many, []);
    ok("!! THE PLANTED: sets drawn alike CANNOT BE TOLD apart, sets spread by 0.012 a step VARY, by the F and the shuffles both", R0.word === 1 && R0.p > 0.01 && R0.pPerm > 0.01 && R1.word === 0 && R1.p <= 0.01 && R1.pPerm <= 0.01,
        `alike F ${R0.F.toFixed(2)} p ${R0.p.toFixed(3)}/${R0.pPerm.toFixed(3)}; spread F ${R1.F.toFixed(2)} p ${R1.p.toExponential(1)}/${R1.pPerm.toExponential(1)}`);
    ok("!! a life's own home is the 4 flies' mean; the F the anova of the 8 sets'; the shuffles from seed 20261204", Math.abs(LF.lifeMeans(spread, 3)[7] - mean(spread.filter((r) => r.kind === "own" && r.set === 3).map((r) => r.own[7]))) < 1e-15 &&
        R1.F === LF.anova(Array.from({ length: 8 }, (_, j) => LF.lifeMeans(spread, j + 1))).F && R1.pPerm === LF.permute(Array.from({ length: 8 }, (_, j) => LF.lifeMeans(spread, j + 1)), M.mulberry32(LF.SEED)));
    ok("!! SET_1 and SET_2 placed from the many-lives file's same 4 flies: the planted-low SET_2 below all 8, z against the fresh mean and the sampling se", R0.place[1].rank === 1 && R0.place[1].z < -5 && R0.place[1].mean === mean(LF.manyMeans(manyLines, 2)) &&
        Math.abs(R0.place[0].z - (R0.place[0].mean - mean(R0.means)) / Math.sqrt(R0.msw / 1200)) < 1e-12, J(R0.place.map((x) => [x.rank, x.z.toFixed(2)])));
    ok("the between-set sd: sqrt((MSB - MSW) / 1,200), 0 when MSB is the smaller", Math.abs(R1.between - Math.sqrt((R1.msb - R1.msw) / 1200)) < 1e-15 && (R0.msb >= R0.msw || R0.between === 0));
    const bad = (f) => { const v = JSON.parse(J(flat)); f(v); return LF.checkRecords(v, ALL, many, []); }, at = (v, a, k) => v.find((r) => r.kind === "own" && r.arm === a && r.set === k);
    const cases = [["a fly missing on F5", (v) => v.splice(v.indexOf(at(v, "HOME16", 5)), 1), /HOME16 draw 1 on F5 is there 0 times/], ["a fly twice", (v) => v.push(at(v, "HOMEP", 2)), /HOMEP draw 1 on F2 is there 2 times/],
        ["another fly's weights", (v) => { at(v, "H16BYC", 3).weightsHash = at(v, "HOMEP", 3).weightsHash; }, /H16BYC own on F3 is not its arm's committed weights/], ["a home above 1", (v) => { at(v, "COURSE64", 8).own[9] = 1.01; }, /COURSE64 own on F8 does not hold/],
        ["1,199 lives", (v) => { at(v, "HOMEP", 6).own.pop(); }, /HOMEP own on F6 does not hold/], ["a tie a billionth off", (v) => { v.find((r) => r.kind === "tie" && r.arm === "HOME16").own[1] += 1e-9; }, /HOME16 draw 1 on SET_1's first 3 lives is not/],
        ["a tie missing", (v) => v.splice(v.findIndex((r) => r.kind === "tie" && r.arm === "HOMEP"), 1), /HOMEP draw 1 on SET_1's first 3 lives is not/], ["a recheck that differs", (v) => { v.find((r) => r.kind === "recheck").own[49] += 1e-9; }, /flown a second time/],
        ["a set 9", (v) => { at(v, "HOMEP", 4).set = 9; }, /HOMEP own on F9 is not a registered fly and set/], ["a record of no kind", (v) => v.push({ kind: "x" }), /a record of no registered kind/], ["draw 2", (v) => { at(v, "HOMEP", 7).s = 2; }, /is not a registered fly and set/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([nm]) => nm);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    ok("!! a many-lives file not the one committed, or failing the checks of the round that made it, is refused before anything is read; the word null", /^the many-lives round's file is not the one committed/.test(LF.checkRecords(flat, ALL, { ...many, sha256: "0".repeat(64) }, [])[0]) &&
        /^the many-lives round's file fails its own checks: x/.test(LF.checkRecords(flat, ALL, many, ["x"])[0]) && LF.reading(flat, ALL, many, ["x"]).word === null);
    const LL = LF.readingLines(R1);
    ok("readingLines prints the checks, the sets, the F and both p, each fly, SET_1 and SET_2, and the word", /^the checks hold/.test(LL[0]) && LL.some((l) => /^F \d/.test(l) && /permutation p/.test(l)) && LL.some((l) => /^each fly alone: HOMEP F/.test(l)) && LL.some((l) => /^SET_1 and SET_2 among them/.test(l)) && LL.at(-1) === "-> THE SETS VARY");
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM K, tie ARM, recheck -- and others are not words", J(LF.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(LF.parseArgs(["job", "HOME16", "8"])) === J({ cmd: "job", arm: "HOME16", k: 8 }) &&
        J(LF.parseArgs(["tie", "HOMEP"])) === J({ cmd: "tie", arm: "HOMEP" }) && J(LF.parseArgs(["recheck"])) === J({ cmd: "recheck" }) && [["job", "HOME16", "9"], ["job", "X", "1"], ["tie"], ["bogus"], [], ["read", "x"]].every((a) => LF.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyLifeSetsFresh.mjs");
    ok("!! the command is this round's: each fly on each fresh set, each fly's tie on SET_1's first 3, HOMEP on F1's first 50 again; the many-lives file checked by the round that made it; no score printed",
        /LF\.flyOwn\(args\.arm, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) && /LF\.flyOwn\(args\.arm, "tie", A\.flightF\(allFiles\(\)\), PG\.SET_1\.slice\(0, LF\.TIE\)\)/.test(c) && /LF\.flyOwn\("HOMEP", "recheck", A\.flightF\(allFiles\(\)\), LF\.FRESH\[0\]\.slice\(0, LF\.RECHECK\)\)/.test(c) &&
        /for \(let k = 1; k <= 8; k\+\+\) for \(const \[arm\] of LF\.FLIES\)/.test(c) && /PG\.checkRecords\(mf\.lines, ALL, af\)/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyLifeSetsFresh-selfcheck.mjs"), MARK = "// ==" + "= THE VERDICT", parts = me.split(MARK), pre = parts[0];
    const calls = [...pre.matchAll(/LF\.flyOwn\(/g)].map((m) => { let i = m.index + m[0].length, d = 1; for (; i < pre.length && d > 0; i++) d += pre[i] === "(" ? 1 : pre[i] === ")" ? -1 : 0; return pre.slice(m.index + m[0].length, i - 1); }).filter((x) => !x.includes("args."));
    const reads = [...pre.matchAll(/path\.join\(ENG, (LF\.\w+)\)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE FLIES ONLY ITS OWN TWO LIVES AND READS NO SCORE (its one read of the many-lives file is the hash), and starts no process", parts.length === 2 && calls.length === 1 && /, TWO$/.test(calls[0]) &&
        reads.length === 1 && reads[0][1] === "LF.MANY" && pre.slice(reads[0].index, reads[0].index + 40).includes(")).sha256") && !/import[^;]*child_process/.test(me), J([calls, reads.map((m) => m[1])]));
    const post = [...(parts[1] || "").matchAll(/LF\.flyOwn\(([^)]*\)[^)]*)\)/g)].map((m) => m[1]);
    ok("!! after the verdict marker, exactly the re-flight: HOMEP on F1's first two lives and H16BYC on F8's first", J(post) === J(['"HOMEP", 1, F, LF.FRESH[0].slice(0, 2)', '"H16BYC", 8, F, LF.FRESH[7].slice(0, 1)']), J(post));
});

// === THE VERDICT (brain/FLY_LIFE_SETS_FRESH_WIP.md section 7): the only flights of the round's lives and reads of its scores are below this line
console.log("\n6. THE VERDICT (the committed records, as read in the note's section 7)");
section(() => {
    const RF = LF.fileOf(fs.readFileSync(path.join(ENG, LF.RESULTS))), MF = LF.fileOf(fs.readFileSync(path.join(ENG, LF.MANY)));
    ok("!! the round's file is the one committed unread and read once: 37 records", RF.sha256 === "a90b385860953b1ff3193b590da6bdd32d00690eaeff27411c34e50c52c27ec7" && RF.lines.length === 37, RF.sha256.slice(0, 16));
    const AF = PG.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS))), R = LF.reading(RF.lines, ALL, MF, PG.checkRecords(MF.lines, ALL, AF)), LL = LF.readingLines(R);
    ok("!! the checks hold on it", R.checks.length === 0, R.checks.slice(0, 2).join("; "));
    const want = ["", "the fresh sets (a life's own home, the 4 flies' mean): F1 0.6156 (sd 0.2760), F2 0.6223 (sd 0.2820), F3 0.6111 (sd 0.2965), F4 0.6053 (sd 0.2882), F5 0.5948 (sd 0.2964), F6 0.6093 (sd 0.2887), F7 0.6066 (sd 0.2876), F8 0.6191 (sd 0.2881)", "F 1.094 (df 7, 9592), p 3.637e-1; permutation p 3.600e-1; between-set sd 0.0026", "each fly alone: HOMEP F 1.06 p 3.863e-1, COURSE64 F 1.08 p 3.728e-1, HOME16 F 1.10 p 3.583e-1, H16BYC F 1.08 p 3.728e-1", "SET_1 and SET_2 among them (described): SET_1 0.6285, above all 8, z 2.16; SET_2 0.5855, below all 8, z -3.01", "-> CANNOT BE TOLD"];
    ok("!! THE READING IS THE NOTE'S: the fresh sets CANNOT BE TOLD apart (F 1.094, both p about 0.36); SET_1 above all 8, SET_2 below all 8", J(LL.slice(1)) === J(want) && R.word === 1 && R.place[0].rank === 9 && R.place[1].rank === 1,
        J(LL.slice(1).filter((l, i) => l !== want[i])));
    const note = src("brain/FLY_LIFE_SETS_FRESH_WIP.md").replace(/\s+/g, " ");
    ok("the note's section 7 says it: the hash, the word, where the many-lives sets fall, the two-sets rule standing", /## 7\. The result/.test(note) && note.includes("sha256 a90b385860953b1ff3193b590da6bdd32d00690eaeff27411c34e50c52c27ec7") &&
        /\*\*CANNOT BE TOLD\*\*: the eight fresh sets' means vary no more than 1,200 lives' sampling allows/.test(note) && /\*\*SET_1 0\.6285, above all 8 fresh sets \(z \+2\.16\); SET_2 0\.5855, below all 8 \(z -3\.01\)\*\*/.test(note) && /\*\*The two-sets rule stands\*\*/.test(note));
    const a = LF.flyOwn("HOMEP", 1, F, LF.FRESH[0].slice(0, 2)), b = LF.flyOwn("H16BYC", 8, F, LF.FRESH[7].slice(0, 1)), ra = RF.lines.find((r) => r.kind === "own" && r.arm === "HOMEP" && r.set === 1), rb = RF.lines.find((r) => r.kind === "own" && r.arm === "H16BYC" && r.set === 8);
    ok("!! FLOWN AGAIN TO THE BIT: HOMEP's first two lives of F1 and H16BYC's first of F8 are the committed own homes", J(a.own) === J(ra.own.slice(0, 2)) && J(b.own) === J(rb.own.slice(0, 1)) && a.weightsHash === ra.weightsHash && b.weightsHash === rb.weightsHash, J([a.own, ra.own.slice(0, 2), b.own, rb.own.slice(0, 1)]));
});

console.log(`\nflyLifeSetsFresh-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
