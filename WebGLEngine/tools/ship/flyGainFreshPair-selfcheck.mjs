// WebGLEngine/tools/ship/flyGainFreshPair-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainFreshPair-selfcheck.mjs      (about a minute; IT NEVER RUNS THE ROUND -- before the verdict it flies two lives of its own and the audit's tie lives, reads only
// the fresh-sets file's hash, and starts no process)
//
// THE GATE OF THE FRESH-PAIR ROUND (registered in brain/FLY_GAIN_FRESH_PAIR_WIP.md before tools/ship/flyGainFreshPair.mjs and tools/ship/takeFlyGainFreshPair.mjs existed): is the
// corrected tally's gain there on a fresh pair of sets?
//
//   1  THE ROUND'S NUMBERS      the two sets (none of any earlier fly round's), the seed, the words; the registration says the same
//   2  THE FLYING               a fly's two ways a life at a time are the many-lives round's flight; the tie lives the audit's committed homes to the bit
//   3  THE RECORDS              made here, gains planted: what holds, what does not, what is worse; the described numbers; the broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no flight of the round's lives, no read of a score; after it, only the re-flight
//   5  THE VERDICT              the committed records as read in the note's section 7, its hash, its reading to the line, two of its lives flown again to the bit
// SABOTAGE LOG (2026-12-02) -- byte-safe runner, this gate alone, rows red: P1 G2 on G1's lives 2 | P2 G1 on SET_2's lives 2 | P3 the tie on G2 too 2 | P4 the difference own less corrected 3 |
//   P5 holds on one set 2 | P6 the many-lives seed 1 | P7 the stream G2 first 3 | P8 the tie's corrected not compared 1 | P9 the recheck's own not compared 1 | P10 the weights unchecked 1 |
//   P11 the fresh-sets hash unchecked 1 | P12 the command's recheck on G2 1 | P13 a round life flown before the verdict 2 | P14 an expectation moved 1 | P15 the slope with own on both
//   sides 1 | P16 the z over the sd 1.
// VERDICT SABOTAGE LOG (2026-12-02) -- same runner, after the records were read: V1 the hash one digit off 1 | V2 a record fewer 1 | V3 the bootstrap seed moved 2 | V4 the z over the
//   fresh sets' sd 2 | V5 the note's word changed 1 | V6 the re-flight on the next lives 2 | V7 the post-marker calls held to one call fewer 1. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as FP from "./flyGainFreshPair.mjs";
import * as PG from "./flyGainManyLives.mjs";
import * as LF from "./flyLifeSetsFresh.mjs";
import * as W from "./flyGainWhichLives.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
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
const TWO = [881411, 881412];
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL), AF = FP.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS)));

console.log("flyGainFreshPair-selfcheck -- the fresh-pair round (C26's gain on two fresh sets of 1,200): the numbers, the flying, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! two sets of 1,200: 300000001 + 7919 k and 310000001 + 7919 k", FP.G1.length === 1200 && FP.G2.length === 1200 && FP.G1.every((x, k) => x === 300000001 + 7919 * k) && FP.G2.every((x, k) => x === 310000001 + 7919 * k) && FP.SETS[1] === FP.G1 && FP.SETS[2] === FP.G2);
    const earlier = [A.AUDIT, A.HELD_C, A.FRESH, G.DEV, TT.HELD_A, TT.HELD_B, TW.DEV, TW.HELD_A, TW.HELD_B, LS.LIVES, LC.LIVES, CT.LIVES, FS.FRESH, H.AUDIT, HO.AUDIT, CO.AUDIT, MU.AUDIT, MM.AUDIT, MO.AUDIT, RA.AUDIT, RA.SCOPING, PG.SET_1, PG.SET_2, ...LF.FRESH, TWO];
    const all = new Set(earlier.flat()), mine = [...FP.G1, ...FP.G2], clash = mine.filter((x) => all.has(x));
    ok("!! NONE OF ANY EARLIER FLY ROUND'S LIVES (the many-lives and fresh-sets rounds' among them), nor of each other's, nor the gate's own", clash.length === 0 && new Set(mine).size === 2400 && earlier.length === 32, clash.slice(0, 3).join(", "));
    ok("!! the bootstrap's seed 20261205, the words, the 48 flies; the tie 3 lives, the recheck 50; the audit's and the fresh-sets files' hashes (no score read)", FP.SEED === 20261205 && J(FP.WORDS) === J(["HOLDS ON A FRESH PAIR", "WORSE ON A FRESH PAIR", "CANNOT BE TOLD"]) &&
        FP.ARMS.length * FP.SEEDS.length === 48 && FP.TIE === 3 && FP.RECHECK === 50 && FP.AUDIT_SHA256 === AF.sha256 && FP.FRESH === LF.RESULTS && FP.FRESH_SHA256 === FP.fileOf(fs.readFileSync(path.join(ENG, FP.FRESH))).sha256 && FP.RESULTS === "brain/flyGainFreshPairRound.jsonl");
    const note = src("brain/FLY_GAIN_FRESH_PAIR_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the sets, the rule, both sets needed, the expectations", /\*\*G1\*\* = 300000001 \+ 7919 k and \*\*G2\*\* = 310000001 \+ 7919 k, k < 1,200/.test(note) && /mulberry32 seed 20261205, one stream: G1 then G2/.test(note) &&
        /\*\*C26 HOLDS ON A FRESH PAIR if BETTER on both sets\*\*/.test(note) && /C26 HOLDS ON A FRESH PAIR: 60/.test(note) && /within 0\.20 to 0\.30: 80/.test(note));
});

console.log("\n2. THE FLYING (on the gate's own lives, and the audit's tie lives)");
section(() => {
    const r = FP.flyPair("HOME16", 4, 1, F, TWO), m = PG.flySet("HOME16", 4, 1, F, TWO), a = AF.lines.find((x) => x.kind === "fly" && x.arm === "HOME16" && x.s === 4);
    ok("!! A FLY'S TWO WAYS ARE THE MANY-LIVES ROUND'S FLIGHT, to the bit, its committed weights", J(r) === J(m) && r.weightsHash === N.committedOf("HOME16", 4, F).weightsHash && r.corr.length === 2 && r.own.length === 2);
    ok("!! on G1 the tie: the first 3 of fly-tally-correct's HELD are the audit's committed homes to the bit; on G2 no tie", J(r.tie) === J({ corr: a.held.corrType.slice(0, 3), own: a.held.ownType.slice(0, 3) }) && !("tie" in FP.flyPair("HOME16", 4, 2, F, [TWO[0]])));
    ok("by default a set's flights are on that set's lives, the tie on the audit's", FP.flyPair.toString().includes("lives = SETS[k], tie = k === 1 ? A.HELD_C.slice(0, TIE) : null"));
});

console.log("\n3. THE RECORDS (made here, gains planted)");
section(() => {
    const g = M.mulberry32(6), gn = gauss(g), clip = (v) => Math.min(1, Math.max(0, v)), n = 1200, H4 = (arm, s) => N.committedOf(arm, s, F).weightsHash;
    const freshLines = []; for (let k = 1; k <= 8; k++) for (const [arm] of LF.FLIES) freshLines.push({ kind: "own", arm, s: 1, set: k, own: Array.from({ length: n }, () => clip(0.6 + 0.29 * gn())) });
    const fresh = { sha256: FP.FRESH_SHA256, lines: freshLines };
    const make = (gain) => { const base = { 1: Array.from({ length: n }, () => 0.6 + 0.2 * gn()), 2: Array.from({ length: n }, () => 0.6 + 0.2 * gn()) }, out = [];
        for (const k of [1, 2]) for (const arm of FP.ARMS) for (const s of FP.SEEDS) { const own = base[k].map((b) => clip(b + 0.05 * gn())), corr = own.map((o, l) => clip(o + gain[k] - 0.3 * (base[k][l] - 0.6) + 0.15 * gn()));
            const a = AF.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s); out.push({ kind: "fly", arm, s, set: k, weightsHash: H4(arm, s), corr, own, ...(k === 1 ? { tie: { corr: a.held.corrType.slice(0, 3), own: a.held.ownType.slice(0, 3) } } : {}) }); }
        const f = out.find((r) => r.arm === "HOMEP" && r.s === 1 && r.set === 1); out.push({ kind: "recheck", arm: "HOMEP", s: 1, set: 1, weightsHash: f.weightsHash, corr: f.corr.slice(0, 50), own: f.own.slice(0, 50) }); return out; };
    const both = make({ 1: 0.03, 2: 0.03 }), one = make({ 1: 0.03, 2: 0 }), worse = make({ 1: -0.03, 2: -0.03 });
    ok("!! the made records pass the checks: 48 flies on both sets once each, committed weights, homes in [0, 1], the tie the audit's, the recheck the same", FP.checkRecords(both, ALL, AF).length === 0, FP.checkRecords(both, ALL, AF).slice(0, 3).join("; "));
    const Rb = FP.reading(both, ALL, AF, fresh), Ro = FP.reading(one, ALL, AF, fresh), Rw = FP.reading(worse, ALL, AF, fresh);
    ok("!! THE PLANTED GAINS: +0.03 on both sets HOLDS ON A FRESH PAIR; on one set only CANNOT BE TOLD; -0.03 on both WORSE ON A FRESH PAIR", Rb.word === 0 && Rb.sets.every((s) => s.word === 0) && Ro.word === 2 && Ro.sets[0].word === 0 && Ro.sets[1].word === 2 && Rw.word === 1,
        J([Rb, Ro, Rw].map((R) => R.sets.map((s) => [s.mean.toFixed(3), s.t.toFixed(1), s.word]))));
    ok("!! the pair's word only if both sets give it", FP.wordOf([{ word: 0 }, { word: 0 }]) === 0 && FP.wordOf([{ word: 1 }, { word: 1 }]) === 1 && FP.wordOf([{ word: 0 }, { word: 1 }]) === 2 && FP.wordOf([{ word: 0 }, { word: 2 }]) === 2 && FP.wordOf([{ word: 0 }]) === 2);
    ok("!! the reading is the many-lives rule: each set's t, interval and word from the mean round's library, the stream at seed 20261205, G1 then G2", (() => { const rng = M.mulberry32(FP.SEED);
        return [1, 2].every((k) => { const d = FP.lifeMeans(both, k), t = M.tTest(d), b = M.bootstrap(d, rng), s = Rb.sets[k - 1]; return s.t === t.t && s.p === t.p && s.lo === b.lo && s.hi === b.hi && s.word === M.wordOf({ ...t, ...b }).word; }); })());
    ok("!! a life's difference is its mean over the 48 flies, corrected less own", (() => { const u = both.filter((r) => r.kind === "fly" && r.set === 2); return Math.abs(FP.lifeMeans(both, 2)[33] - mean(u.map((r) => r.corr[33] - r.own[33]))) < 1e-15 && u.length === 48; })());
    const s1 = Rb.sets[0], sp = W.split(both, "C26", 1), fa = LF.anova(Array.from({ length: 8 }, (_, j) => LF.lifeMeans(freshLines, j + 1))), fm = mean(Array.from({ length: 8 }, (_, j) => mean(LF.lifeMeans(freshLines, j + 1))));
    const u4 = both.filter((r) => r.kind === "fly" && r.set === 1 && r.s === 1), own4 = mean(Array.from({ length: 1200 }, (_, l) => mean(u4.map((r) => r.own[l]))));
    ok("!! DESCRIBED: the slope of gain on own home is the which-lives split's (falling, as planted); own home over the 48; the 4 draw-1 flies' z against the fresh sets' mean and sampling se", s1.slope === W.ols(sp.own, sp.gain).b && s1.slope < -0.1 &&
        Math.abs(s1.own48 - mean(sp.ownAll)) < 1e-15 && u4.length === 4 && Math.abs(s1.own4 - own4) < 1e-15 && Math.abs(s1.z - (own4 - fm) / Math.sqrt(fa.msw / 1200)) < 1e-12 && Rb.pooled.n === 2400, `slope ${s1.slope.toFixed(3)} z ${s1.z.toFixed(2)}`);
    const bad = (f) => { const v = JSON.parse(J(both)); f(v); return FP.checkRecords(v, ALL, AF); }, at = (v, a, s, k) => v.find((r) => r.kind === "fly" && r.arm === a && r.s === s && r.set === k);
    const cases = [["a fly missing on G2", (v) => v.splice(v.indexOf(at(v, "HOME16", 4, 2)), 1), /HOME16 draw 4 on G2 is there 0 times/], ["a fly twice", (v) => v.push(at(v, "COURSE64", 2, 1)), /COURSE64 draw 2 on G1 is there 2 times/],
        ["another fly's weights", (v) => { at(v, "H16BYC", 7, 2).weightsHash = at(v, "HOMEP", 7, 2).weightsHash; }, /H16BYC draw 7 on G2 is not its arm's committed weights/], ["a home above 1", (v) => { at(v, "HOMEP", 9, 1).corr[3] = 1.01; }, /HOMEP draw 9 on G1 does not hold/],
        ["1,199 lives", (v) => { at(v, "HOMEP", 5, 2).own.pop(); }, /HOMEP draw 5 on G2 does not hold/], ["a tie a billionth off", (v) => { at(v, "COURSE64", 11, 1).tie.corr[2] += 1e-9; }, /COURSE64 draw 11 on G1: its tie lives are not/],
        ["G1 without its tie", (v) => { delete at(v, "HOME16", 1, 1).tie; }, /HOME16 draw 1 on G1: its tie lives are not/], ["a tie on G2", (v) => { at(v, "HOME16", 1, 2).tie = { corr: [], own: [] }; }, /HOME16 draw 1 on G2 carries a tie/],
        ["no recheck", (v) => v.splice(v.findIndex((r) => r.kind === "recheck"), 1), /flown a second time/], ["a recheck that differs", (v) => { v.find((r) => r.kind === "recheck").own[49] += 1e-9; }, /flown a second time/],
        ["a set 3", (v) => { at(v, "HOMEP", 3, 2).set = 3; }, /HOMEP draw 3 on G3 is not a registered fly/], ["a record of no kind", (v) => v.push({ kind: "tdraw" }), /a record of no registered kind/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([nm]) => nm);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    ok("!! the audit's file not the one committed, a committed file the flights rest on not passing, or the fresh-sets file not the one committed: refused, the reading null", /^the audit's results file is not the one committed/.test(FP.checkRecords(both, ALL, { ...AF, sha256: "0".repeat(64) })[0]) &&
        /^a committed file the flights rest on does not pass/.test(FP.checkRecords(both, { ...ALL, [N.FILES.trained]: { sha256: "0".repeat(64), lines: ALL[N.FILES.trained].lines } }, AF)[0] || "") && FP.reading(both, ALL, AF, { ...fresh, sha256: "0".repeat(64) }).sets === null);
    const LL = FP.readingLines(Rb);
    ok("readingLines prints the checks, each set's numbers and what is described, and the word", /^the checks hold/.test(LL[0]) && LL.filter((l) => /^ {2}G[12]: mean /.test(l)).length === 2 && LL.filter((l) => /described: own home/.test(l)).length === 2 && LL.at(-1) === "-> HOLDS ON A FRESH PAIR");
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K, recheck -- and others are not words", J(FP.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(FP.parseArgs(["job", "HOME16", "3", "2"])) === J({ cmd: "job", arm: "HOME16", s: 3, k: 2 }) &&
        J(FP.parseArgs(["recheck"])) === J({ cmd: "recheck" }) && [["job", "HOME16", "3", "3"], ["job", "HOME16", "13", "1"], ["tjob", "1", "1"], ["bogus"], [], ["read", "x"]].every((a) => FP.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainFreshPair.mjs");
    ok("!! the command is this round's: every fly on G1 and G2, HOMEP draw 1 a second time on G1's first 50, the fresh-sets file for the described place, no score printed",
        /FP\.flyPair\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) && /\{ \.\.\.FP\.flyPair\("HOMEP", FP\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), FP\.G1\.slice\(0, FP\.RECHECK\), null\), kind: "recheck" \}/.test(c) &&
        /for \(const k of \[1, 2\]\) for \(const arm of FP\.ARMS\) for \(const s of FP\.SEEDS\)/.test(c) && /FP\.fileOf\(fs\.readFileSync\(path\.join\(ENG, FP\.FRESH\)\)\)/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyGainFreshPair-selfcheck.mjs"), MARK = "// ==" + "= THE VERDICT", parts = me.split(MARK), pre = parts[0];
    const calls = [...pre.matchAll(/FP\.flyPair\(/g)].map((m) => { let i = m.index + m[0].length, d = 1; for (; i < pre.length && d > 0; i++) d += pre[i] === "(" ? 1 : pre[i] === ")" ? -1 : 0; return pre.slice(m.index + m[0].length, i - 1); }).filter((x) => !/args\.|FP\.G1\.slice\(0, FP\.RECHECK\)/.test(x));
    const reads = [...pre.matchAll(/path\.join\(ENG, (FP\.\w+)\)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE FLIES ONLY ITS OWN LIVES (and the audit's tie) AND READS NO SCORE OF THIS ROUND'S OR THE FRESH SETS' (its one read of the fresh-sets file is the hash), and starts no process",
        parts.length === 2 && calls.length === 2 && calls.every((x) => /TWO/.test(x)) && reads.length === 1 && reads[0][1] === "FP.FRESH" && pre.slice(reads[0].index, reads[0].index + 40).includes(")).sha256") && !/import[^;]*child_process/.test(me), J([calls, reads.map((m) => m[1])]));
    const post = parts[1] || "", pc = [...post.matchAll(/FP\.flyPair\(/g)].map((m) => { let i = m.index + m[0].length, d = 1; for (; i < post.length && d > 0; i++) d += post[i] === "(" ? 1 : post[i] === ")" ? -1 : 0; return post.slice(m.index + m[0].length, i - 1); });
    ok("!! after the verdict marker, exactly the re-flight: HOMEP draw 1 on G1's first two lives (no tie) and H16BYC draw 12 on G2's first", J(pc) === J(['"HOMEP", 1, 1, F, FP.G1.slice(0, 2), null', '"H16BYC", 12, 2, F, FP.G2.slice(0, 1)']), J(pc));
});

// === THE VERDICT (brain/FLY_GAIN_FRESH_PAIR_WIP.md section 7): the only flights of the round's lives and reads of its scores are below this line
console.log("\n5. THE VERDICT (the committed records, as read in the note's section 7)");
section(() => {
    const RF = FP.fileOf(fs.readFileSync(path.join(ENG, FP.RESULTS))), FF = FP.fileOf(fs.readFileSync(path.join(ENG, FP.FRESH)));
    ok("!! the round's file is the one committed unread and read once: 97 records", RF.sha256 === "3d1e01c4faca4e7621d9b5d11c08665eb919f3464acb16ca35726c1e16683ddd" && RF.lines.length === 97, RF.sha256.slice(0, 16));
    const R = FP.reading(RF.lines, ALL, AF, FF), LL = FP.readingLines(R);
    ok("!! the checks hold on it", R.checks.length === 0, R.checks.slice(0, 2).join("; "));
    const want = ["  G1: mean +0.0271, sd 0.2454, t 3.83, p 1.337e-4 BETTER | 99% [+0.0088, +0.0453] BETTER; median +0.0218, sign 657/535/8 p 1.098e-3: BETTER",
        "      described: own home 0.6036 (48 flies); the 4 draw-1 flies' 0.6101, z -0.05 against the fresh sets; gain on own home slope -0.4140 (t -18.83)",
        "  G2: mean +0.0266, sd 0.2380, t 3.86, p 1.172e-4 BETTER | 99% [+0.0090, +0.0441] BETTER; median +0.0242, sign 666/525/9 p 1.536e-4: BETTER",
        "      described: own home 0.6011 (48 flies); the 4 draw-1 flies' 0.6082, z -0.28 against the fresh sets; gain on own home slope -0.3785 (t -18.12)",
        "  both sets' 2,400 lives (described): mean +0.0268, t 5.44", "-> HOLDS ON A FRESH PAIR"];
    ok("!! THE READING IS THE NOTE'S: C26 BETTER on G1 and on G2 by t and bootstrap both -- HOLDS ON A FRESH PAIR", J(LL.slice(1)) === J(want) && R.word === 0 && R.sets.every((x) => x.word === 0), J(LL.slice(1).filter((l, i) => l !== want[i])));
    const note = src("brain/FLY_GAIN_FRESH_PAIR_WIP.md").replace(/\s+/g, " ");
    ok("the note's section 7 says it: the hash, the word, both sets middling, the many-lives pair its extremes", /## 7\. The result/.test(note) && note.includes("sha256 3d1e01c4faca4e7621d9b5d11c08665eb919f3464acb16ca35726c1e16683ddd") &&
        /\*\*C26 HOLDS ON A FRESH PAIR\*\*: the corrected tally less the fly's own, 26-type scene, is BETTER on both fresh sets/.test(note) && /\*\*both sets are middling, as sets drawn for nothing should be\*\*/.test(note) &&
        /The many-lives round's CANNOT BE TOLD was its pair's extremes/.test(note));
    const a = FP.flyPair("HOMEP", 1, 1, F, FP.G1.slice(0, 2), null), b = FP.flyPair("H16BYC", 12, 2, F, FP.G2.slice(0, 1));
    const ra = RF.lines.find((r) => r.kind === "fly" && r.arm === "HOMEP" && r.s === 1 && r.set === 1), rb = RF.lines.find((r) => r.kind === "fly" && r.arm === "H16BYC" && r.s === 12 && r.set === 2);
    ok("!! FLOWN AGAIN TO THE BIT: HOMEP draw 1's first two lives of G1 and H16BYC draw 12's first of G2 are the committed homes, both ways", J([a.corr, a.own]) === J([ra.corr.slice(0, 2), ra.own.slice(0, 2)]) && J([b.corr, b.own]) === J([rb.corr.slice(0, 1), rb.own.slice(0, 1)]) &&
        a.weightsHash === ra.weightsHash && b.weightsHash === rb.weightsHash, J([a.corr, ra.corr.slice(0, 2), b.own, rb.own.slice(0, 1)]));
});

console.log(`\nflyGainFreshPair-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
