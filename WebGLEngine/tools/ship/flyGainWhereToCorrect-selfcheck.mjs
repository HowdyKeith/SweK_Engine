// WebGLEngine/tools/ship/flyGainWhereToCorrect-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainWhereToCorrect-selfcheck.mjs      (about a minute and a half; IT NEVER RUNS THE ROUND -- before the verdict it flies no life of the round's and reads no record of it)
//
// THE GATE OF THE WHERE-TO-CORRECT ROUND (registered in brain/FLY_GAIN_WHERE_TO_CORRECT_WIP.md before tools/ship/flyGainWhereToCorrect.mjs and tools/ship/takeFlyGainWhereToCorrect.mjs existed).
//
//   1  THE ROUND'S NUMBERS   the sets fresh, a gust draw of its own for each fly, the two halves of the flies, the words, the registration says the same
//   2  THE FLIGHTS           the tie to the hard-lives round's homes; both ways in the fly's own gusts, flown again here
//   3  THE CROSSED SORT      the trap: flies that sort the lives they are measured on make a lead on the easy ones out of chance; the other half's sorting does not, and still tells a real one
//   4  THE RECORDS           made here on committed files: every word each way; broken sets refused
//   5  THE COMMAND           it is this round's
//   6  THE VERDICT           the reading from the committed file, and what the notes and the backlog say of it
//
// SABOTAGED 2026-12-24, 32 ways in a private copy of the tree, every one red (rows red in brackets): W1 the hard-lives round's lives (1); W2 1,200 lives (5); W3 every fly in one gust draw (2); W4
// the halves by draw 1-6 and 7-12 (3); W5 AFTER is corrected on the way out (3); W6 CORR is the fly's own (3); W7 AFTER in gusts of its own (1); W8 the tie flown in the sorting gusts (1); W9 each
// half on its own sorting (4); W10 + on the hard lives (5); W11 one half only (3); W12 the described halves on their own sorting (3); W13 sorted by AFTER alone (2); W14 the difference turned (5);
// W15 one set enough (1); W16 another seed (1); W17 Q2 before Q1 in the stream (3); W18 the tie unchecked (1); W19 only CORR of the tie checked (1); W20 weights unchecked (1); W21 any length of
// record (1); W22 the recheck unchecked (1); W23 the committed file unchecked (1); W24 Q1's words turned (1); W25 AFTER ahead counted where it is behind (2); W26 the arms all one (1); W27 the
// recheck with a tie (1); W28 the command on one set (1); W29 an expectation moved (1); W30 what was seen called a test (1); W31 the look's number moved (1); W32 TAU another (3). W21 and W22 go
// red by the section throwing: the reading weighed a set it should have refused.
// Before them the row on the other half's sorting was red on the untouched code: its planted halves moved a fly's own sorting by 0.0013, against a bar of 0.004. They now move it by over 0.03. The trap was
// drawn once and is now drawn 40 times.
// SABOTAGED AGAIN 2026-12-24, the verdict section, after the reading, 22 ways the same way, every one red the first time: V1 a record's first home changed (7); V2 Q1's word made BETTER in the
// note (1); V3 a number of Q1's row moved (1); V4 the hard lives' row moved (1); V5 an arm's number moved (1); V6 Q1's miss called met (1); V7 the hair's miss called met (1); V8 the stop unsaid
// (1); V9 the question left open (1); V10 the bad sentence not owned (1); V11 CANNOT read as no difference (1); V12 pooling given a word (1); V13 the pooled number moved (1); V14 the after-seen
// part called tested (1); V15 the chance of both moved (1); V16 flies ahead on both moved (1); V17 the hard-lives note's answer turned (1); V18 the set-off note's number moved (1); V19 the row
// still taken (1); V20 the old row left asking (1); V21 one set enough (6); V22 the choice sold as a verdict (1).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./flyGainWhereToCorrect.mjs";
import * as H from "./flyGainHardLives.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";
import { SplitTally } from "../../brain/rl/splitTally.mjs";
import { GustDrawHomeEnv } from "../../brain/rl/gustDrawEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL), hl = W.fileOf(fs.readFileSync(path.join(ENG, H.RESULTS))), OWN = mixedLives(910000000, 6);   // an old scratch prototype's lives, no round's
/** Hard lives by a score, worked out here a second way: the 750 lowest of 1,500 (no two scores here are equal). */
const isHard = (score) => { const rank = score.map((v, l) => [v, l]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), out = Array(score.length).fill(false); for (const l of rank.slice(0, score.length / 2)) out[l] = true; return out; };

console.log("flyGainWhereToCorrect-selfcheck -- the tally corrected only on the way home or all the way: the numbers, the flights, the crossed sort, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! fresh sets: K13 = mixedLives(930000000, 1500), K14 = mixedLives(940000000, 1500), the 48 flies; no life of the hard-lives round's", J(W.BASES) === J({ 13: 930000000, 14: 940000000 }) && J(W.K13) === J(mixedLives(930000000, 1500)) && J(W.K14) === J(mixedLives(940000000, 1500)) && J(W.SETS[13]) === J(W.K13) && J(W.SETS[14]) === J(W.K14) && J(W.NAMES) === "[13,14]" && W.N_LIVES === 1500 && W.ARMS.length * W.SEEDS.length === 48 &&
        (() => { const all = new Set([...W.K13, ...W.K14]); return all.size === 3000 && ![...H.K11, ...H.K12, ...OWN].some((x) => all.has(x)); })());
    const libs = fs.readdirSync(path.join(ENG, "tools", "ship")).filter((f) => f.endsWith(".mjs") && !/^(take)?[fF]lyGainWhereToCorrect/.test(f) && f !== "nextRounds.mjs").filter((f) => /\b9[34]0000000\b/.test(src(path.join("tools", "ship", f))));
    ok("!! no other library uses either base (the lives are fresh)", libs.length === 0, libs.join(", "));
    const fl = W.ARMS.flatMap((a) => W.SEEDS.map((s) => ({ a, d: W.drawOf(a, s), h: W.halfOf(a, s) })));
    ok("!! EVERY FLY HAS A GUST DRAW OF ITS OWN: 1 to 48 in the arms' and draws' order; the halves are the even and the odd places, 24 flies each, six of every arm", J(fl.map((x) => x.d)) === J(Array.from({ length: 48 }, (_, i) => i + 1)) && fl.every((x, i) => x.h === i % 2) && W.ARMS.every((a) => fl.filter((x) => x.a === a && x.h === 0).length === 6) && (() => { try { W.drawOf("X", 1); return false; } catch { return true; } })());
    ok("!! the seed 20261225, the tie 3 lives, the recheck 50, the results file, the two ways of the set-off round at tau 175", W.SEED === 20261225 && W.TIE === 3 && W.RECHECK === 50 && W.RESULTS === "brain/flyGainWhereToCorrectRound.jsonl" && J(W.KEYS) === J(["corr", "after"]) && J(W.WAYS) === J({ corr: [2, 2], after: [0, 2] }) && W.TAU === 175);
    const o = "CORRECTING ONLY ON THE WAY HOME", l = `THE LEAD OF ${o}`;
    ok("!! the words of the two questions: above, below, cannot", J(W.WORDS) === J({ Q1: [`${o} FINDS HOME BETTER THAN CORRECTING ALL THE WAY`, `${o} FINDS HOME WORSE THAN CORRECTING ALL THE WAY`, `${o} CANNOT BE TOLD FROM CORRECTING ALL THE WAY`],
        Q2: [`${l} IS LARGER ON THE EASY LIVES THAN ON THE HARD ONES`, `${l} IS SMALLER ON THE EASY LIVES THAN ON THE HARD ONES`, `${l} CANNOT BE TOLD TO DIFFER BETWEEN THE EASY LIVES AND THE HARD ONES`] }));
    ok("!! the committed file the tie is held to: the hard-lives round's (97 records)", hl.sha256 === W.HL_SHA256 && W.HL_SHA256.startsWith("72d1c61927a20fe9") && hl.lines.length === 97);
    const note = src("brain/FLY_GAIN_WHERE_TO_CORRECT_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the lives, the gust draws, the halves, the seed and its order, the words, the expectations, and what was seen before", /\*\*K13\*\* = mixedLives\(930000000, 1500\) and \*\*K14\*\* = mixedLives\(940000000, 1500\)/.test(note) && /The fly at place i of the 48 \(0 to 47\) flies in gust draw i \+ 1/.test(note) && /mulberry32 seed 20261225, one stream: Q1 K13, Q1 K14, Q2 K13, Q2 K14/.test(note) && /split by place, even and odd \(six draws of every arm in each half\)/.test(note) &&
        [...W.WORDS.Q1, ...W.WORDS.Q2].every((w) => note.includes(w)) && /\* Q1 BETTER 88, CANNOT 11, WORSE 1\. Q2 LARGER 95, CANNOT 5, SMALLER under 1\./.test(note) && /lies between -0\.010 and \+0\.010 on both sets \(88\)\. AFTER is ahead on more than 30 of the 48 flies on both sets \(70\)/.test(note) && /was not a question of that round and carries no word/.test(note) && /they are not a test/.test(note));
    // what the registration says was looked at: the split, on the hard-lives round's committed homes
    const seen = [11, 12].map((k) => { const u = hl.lines.filter((r) => r.kind === "fly" && r.set === k), h = [0, 1].map((z) => W.livesOf(u.filter((r) => W.halfOf(r.arm, r.s) === z))), c = W.crossed(h.map((v) => v.d), h.map((v) => v.score)), t = M.tTest(c.x); return `${t.mean.toFixed(4)} ${t.t.toFixed(2)} ${c.hard.toFixed(4)} ${c.easy.toFixed(4)}`; });
    ok("!! ... and the numbers it leans on are the committed homes' of K11 and K12, by this library's own split", J(seen) === J(["0.0097 4.78 0.0004 0.0198", "0.0096 4.87 -0.0022 0.0169"]) && /signed \+0\.0097 \(t 4\.78\) and \+0\.0096 \(t 4\.87\), hard \+0\.0004 and -0\.0022, easy \+0\.0198 and \+0\.0169/.test(note), J(seen));
});

console.log("\n2. THE FLIGHTS (COURSE64 draw 4; the tie's lives and two of an old prototype's)");
section(() => {
    ok("!! a set other than 13 or 14 is refused", [1, 11, 12, 15].every((k) => { try { W.flyOne("HOMEP", 1, k, F, []); return false; } catch { return true; } }));
    const t = W.flyOne("COURSE64", 4, 13, F, []), h = hl.lines.find((x) => x.kind === "fly" && x.arm === "COURSE64" && x.s === 4 && x.set === 11);
    ok("!! THE TIE ON K13: K11's first 3 lives in the fly's measuring gusts give the hard-lives round's committed CORR and AFTER homes to the bit, two different flights", J(Object.keys(t.tie)) === J(["corr", "after"]) && ["corr", "after"].every((w) => J(t.tie[w]) === J(h[w].slice(0, 3))) && J(t.tie.corr) !== J(t.tie.after), J(t.tie));
    const two = OWN.slice(0, 2), v = W.flyOne("COURSE64", 4, 14, F, two), by = (g, draw) => two.map((L) => { const env = new GustDrawHomeEnv(draw), fly = new SplitTally(T.flyOf("HOMEP", 4, N.committedOf("COURSE64", 4, F).weights), g[0], g[1], 175); let o = env.reset(L), done = false; while (!done) { const r = env.step(fly.act(o)); o = r.obs; done = r.done; } return env.score(); });
    ok("!! *** CORR IS CORRECTED ON BOTH LEGS AND AFTER ONLY ON THE WAY HOME, BOTH IN THE FLY'S OWN GUSTS (draw 16) ***, flown again here", W.drawOf("COURSE64", 4) === 16 && J(v.corr) === J(by([2, 2], 16)) && J(v.after) === J(by([0, 2], 16)) && J(v.corr) !== J(v.after) && J(v.corr) !== J(by([2, 2], 17)), J([v.corr, v.after].map((x) => x.map((y) => +y.toFixed(3)))));
    ok("!! no tie on K14; the record names its fly, its set and its committed weights", v.tie === undefined && v.kind === "fly" && v.set === 14 && v.arm === "COURSE64" && v.s === 4 && v.weightsHash === N.committedOf("COURSE64", 4, F).weightsHash);
});

console.log("\n3. THE CROSSED SORT");
section(() => {
    const r = M.mulberry32(79), gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r()), truth = Array.from({ length: 1500 }, () => 0.2 + 0.6 * r()), hard = isHard(truth);
    // AFTER carries more chance than CORR, each half of the flies chance of its own; real is a lead on the truly easy lives
    const halves = (real) => [0, 1].map(() => { const c = truth.map((t) => t + 0.03 * gauss()), a = truth.map((t, l) => t + (hard[l] ? 0 : real) + 0.15 * gauss()); return { d: a.map((x, l) => x - c[l]), score: a.map((x, l) => (x + c[l]) / 2) }; });
    const tCross = (h) => M.tTest(W.crossed(h.map((v) => v.d), h.map((v) => v.score)).x).t, tSame = (h) => { const lo = h.map((v) => isHard(v.score)); return M.tTest(truth.map((_, l) => meanOf([0, 1].map((z) => (lo[z][l] ? -h[z].d[l] : h[z].d[l]))))).t; }, zero = Array.from({ length: 40 }, () => halves(0)), same = zero.map(tSame), cross = zero.map(tCross), real = tCross(halves(0.06)), wide = cross.filter((t) => Math.abs(t) > 2.576).length;
    ok("!! *** THE TRAP: TWO WAYS THAT DIFFER BY CHANCE ALONE, ONE OF THEM NOISIER. Flies that sort the lives they are measured on make a lead on the easy ones; the other half's sorting does not ***; and a real lead on the truly easy lives is told by it (chance drawn 40 times)", Math.min(...same) > 4 && Math.abs(meanOf(cross)) < 0.5 && wide <= 2 && real > 4, J({ sameLeast: +Math.min(...same).toFixed(1), crossedMean: +meanOf(cross).toFixed(2), crossedBeyond: wide, real: +real.toFixed(1) }));
    const c = W.crossed([[1, 2, 3, 4], [10, 20, 30, 40]], [[0.1, 0.2, 0.3, 0.4], [0.4, 0.1, 0.3, 0.2]]);
    ok("!! by hand on four lives: the even flies' numbers on the odd flies' sorting and the other way about, + on the easy ones", J(c.x) === J([(1 - 10) / 2, (-2 - 20) / 2, (3 + 30) / 2, (-4 + 40) / 2]) && c.hard === (2 + 4 + 10 + 20) / 4 && c.easy === (1 + 3 + 30 + 40) / 4 && c.agree === 2, J(c));
});

console.log("\n4. THE RECORDS (made here, on the committed files)");
/** Good records: a life's home the same for every fly but for f(set, life, way, half) and a little of the fly's own, all in [0, 1]. */
function planted(f, base = (l) => 0.3 + 0.4 * ((l * 0.6180339887) % 1)) {
    const out = [];
    for (const k of W.NAMES) for (const arm of W.ARMS) for (const s of W.SEEDS) {
        const h = W.halfOf(arm, s), rec = { kind: "fly", arm, s, set: k, weightsHash: N.committedOf(arm, s, F).weightsHash };
        W.KEYS.forEach((key, i) => { rec[key] = Array.from({ length: 1500 }, (_, l) => base(l, h) + f(k, l, key, h) + 0.002 * Math.sin(l * 7 + s + i * 3)); });
        if (k === 13) { const x = hl.lines.find((r) => r.kind === "fly" && r.arm === arm && r.s === s && r.set === 11); rec.tie = { corr: x.corr.slice(0, 3), after: x.after.slice(0, 3) }; }
        out.push(rec);
    }
    const first = out.find((r) => r.arm === "HOMEP" && r.s === W.SEEDS[0] && r.set === 13);
    out.push({ kind: "recheck", arm: "HOMEP", s: W.SEEDS[0], set: 13, ...Object.fromEntries(W.KEYS.map((key) => [key, first[key].slice(0, 50)])) });
    return out;
}
section(() => {
    const easy = isHard(Array.from({ length: 1500 }, (_, l) => (l * 0.6180339887) % 1)).map((x) => !x), sgn = (l) => (easy[l] ? 1 : -1), rd = (f, b) => W.reading(planted(f, b), ALL, hl);
    const up = (k, l, w) => (w === "after" ? 0.02 + 0.01 * sgn(l) : 0), down = (k, l, w) => -up(k, l, w), R = { up: rd(up), down: rd(down), zero: rd(() => 0), flat: rd((k, l, w) => (w === "after" ? 0.02 : 0)), split: rd((k, l, w) => (k === 13 ? up : down)(k, l, w)) };
    ok("!! the planted good sets pass every check", Object.values(R).every((x) => x.checks.length === 0), J(R.up.checks.slice(0, 2)));
    ok("!! a lead of 0.03 on the easy lives and 0.01 on the hard: Q1 BETTER by 0.02, Q2 LARGER by 0.01; turned about, WORSE and SMALLER", J(R.up.word) === J({ Q1: 0, Q2: 0 }) && J(R.down.word) === J({ Q1: 1, Q2: 1 }) && R.up.Q.Q1.every((x) => near(x.mean, 0.02, 5e-4) && x.n === 1500) && R.up.Q.Q2.every((x) => near(x.mean, 0.01, 5e-4) && x.n === 1500) && R.up.per.every((p) => near(p.easy, 0.03, 5e-4) && near(p.hard, 0.01, 5e-4) && p.ahead === 48) && R.down.per.every((p) => p.ahead === 0), J([R.up.word, R.down.word]));
    ok("!! CANNOT on both where nothing moves; a lead alike on every life is BETTER on Q1 and CANNOT on Q2; a word needs both sets", J(R.zero.word) === J({ Q1: 2, Q2: 2 }) && J(R.flat.word) === J({ Q1: 0, Q2: 2 }) && J(R.split.word) === J({ Q1: 2, Q2: 2 }) && R.split.Q.Q1[0].word === 0 && R.split.Q.Q1[1].word === 1, J([R.zero.word, R.flat.word, R.split.word]));
    // the two halves of the flies told to disagree: the whole reading worked out here a second way
    // and each half's AFTER ahead by 0.04 on the lives that half itself homes well on
    const home = (l, h) => 0.3 + 0.4 * ((l * (h ? 0.6180339887 : 0.7548776662)) % 1), mixed = planted((k, l, w, h) => 0.05 * Math.sin(l * { corr: 1.7, after: 2.9 }[w] + h + k) + (w === "after" ? 0.04 * (home(l, h) > 0.5 ? 1 : -1) : 0), home).map((r) => (r.kind === "fly" && r.arm === "HOME16" ? { ...r, after: r.after.map((x) => x + 0.05) } : r)), Rm = W.reading(mixed, ALL, hl);
    const same = W.NAMES.every((k, i) => { const u = mixed.filter((r) => r.kind === "fly" && r.set === k), at = (v, g) => Array.from({ length: 1500 }, (_, l) => meanOf(v.map((r) => g(r, l)))), even = u.filter((_, j) => j % 2 === 0), odd = u.filter((_, j) => j % 2 === 1), d = (r, l) => r.after[l] - r.corr[l], s = (r, l) => (r.after[l] + r.corr[l]) / 2, p = Rm.per[i];
        const dE = at(even, d), dO = at(odd, d), hE = isHard(at(even, s)), hO = isHard(at(odd, s)), x = dE.map((v, l) => ((hO[l] ? -v : v) + (hE[l] ? -dO[l] : dO[l])) / 2), own = dE.map((v, l) => ((hE[l] ? -v : v) + (hO[l] ? -dO[l] : dO[l])) / 2), pick = (z) => meanOf([...dE.filter((_, l) => hO[l] === z), ...dO.filter((_, l) => hE[l] === z)]);
        return near(Rm.Q.Q1[i].mean, meanOf(at(u, d))) && near(Rm.Q.Q2[i].mean, meanOf(x)) && meanOf(own) > 0.03 && Math.abs(meanOf(x)) < 0.01 && near(p.hard, pick(true)) && near(p.easy, pick(false)) && p.agree === hE.filter((v, l) => v === hO[l]).length && p.agree < 900 && near(p.mean.corr, meanOf(u.flatMap((r) => r.corr))) && near(p.mean.after, meanOf(u.flatMap((r) => r.after))) &&
            W.ARMS.every((a) => near(p.arms[a], meanOf(u.filter((r) => r.arm === a).flatMap((r) => r.after.map((v, l) => v - r.corr[l]))))) && p.arms.HOME16 > p.arms.HOMEP + 0.04; });
    ok("!! *** Q2 PUTS EACH HALF'S DIFFERENCE ON THE OTHER HALF'S SORTING ***, worked out here a second way where the halves call the lives differently; the described numbers too", Rm.checks.length === 0 && same, J(Rm.per[0]));
    const rng = M.mulberry32(W.SEED), P = planted(up), again = W.NAMES.map((k) => { const u = P.filter((r) => r.kind === "fly" && r.set === k); return M.bootstrap(Array.from({ length: 1500 }, (_, l) => meanOf(u.map((r) => r.after[l] - r.corr[l]))), rng); });
    ok("!! the bootstrap is one seeded stream in the registered order: Q1's two intervals, resampled again here, are the same, and Q2's come after them", again.every((b, i) => near(b.lo, R.up.Q.Q1[i].lo, 1e-12) && near(b.hi, R.up.Q.Q1[i].hi, 1e-12)));
    const good = planted(() => 0), on = (arm, s, k, f) => good.map((r) => (r.kind === "fly" && r.arm === arm && r.s === s && r.set === k ? f(r) : r));
    const broke = [["a fly missing", good.filter((r) => !(r.arm === "HOME16" && r.s === 5 && r.set === 14))], ["a fly twice", [...good, good[3]]], ["another fly's weights", on("HOMEP", 2, 13, (r) => ({ ...r, weightsHash: "x" }))], ["no AFTER flight", on("HOMEP", 2, 14, (r) => { const { after, ...x } = r; return x; })],
        ["a life missing on AFTER", on("COURSE64", 3, 13, (r) => ({ ...r, after: r.after.slice(1) }))], ["only 1,200 lives of CORR", on("COURSE64", 4, 14, (r) => ({ ...r, corr: r.corr.slice(0, 1200) }))], ["a home above 1", on("H16BYC", 2, 14, (r) => ({ ...r, corr: [1.5, ...r.corr.slice(1)] }))], ["a home that is not a number", on("H16BYC", 3, 14, (r) => ({ ...r, after: [NaN, ...r.after.slice(1)] }))],
        ["the tie's CORR another flight", on("HOMEP", 3, 13, (r) => ({ ...r, tie: { ...r.tie, corr: r.tie.after } }))], ["the tie's AFTER another flight", on("HOMEP", 4, 13, (r) => ({ ...r, tie: { ...r.tie, after: r.tie.corr } }))], ["no tie on K13", on("HOMEP", 6, 13, (r) => { const { tie, ...x } = r; return x; })], ["a tie on K14", on("HOMEP", 3, 14, (r) => ({ ...r, tie: { corr: [], after: [] } }))],
        ["a fly on a set not registered", [...good, { ...good[0], set: 12 }]], ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, corr: [0, ...r.corr.slice(1)] } : r))], ["no recheck", good.filter((r) => r.kind !== "recheck")], ["a record of no kind", [...good, { kind: "x" }]]];
    const bad = broke.filter(([, L]) => { const x = W.reading(L, ALL, hl); return !(x.checks.length > 0 && x.Q === null); }).map(([n]) => n);
    ok(`!! checkRecords passes the planted good set, and each of ${broke.length} broken sets is refused with nothing weighed`, W.checkRecords(good, ALL, hl).length === 0 && bad.length === 0, bad.join("; "));
    ok("!! another hard-lives file is refused before anything", W.reading(good, ALL, { ...hl, sha256: "0" }).checks.length === 1 && W.reading(good, ALL, null).checks.length === 1);
    const L = W.readingLines(R.up);
    ok("readingLines prints the checks, each question on K13 and K14 with its word, and two described lines a set; a failed check is the first line", L.length === 13 && ["Q1", "Q2"].every((q, i) => L[1 + 4 * i].startsWith(q) && /^ {2}K13: 1500 lives/.test(L[2 + 4 * i]) && /^ {2}K14: 1500 lives/.test(L[3 + 4 * i]) && L[4 + 4 * i] === `-> ${q}: ${W.WORDS[q][R.up.word[q]]}`) && /described K13: AFTER - CORR hard/.test(L[9]) && /described K14: mean homes .* AFTER ahead on 48 of the 48 flies/.test(L[12]) && /^A CHECK FAILED/.test(W.readingLines(W.reading(broke[0][1], ALL, hl))[0]), J(L.slice(1, 3)));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K (K 13 or 14), recheck -- and others are not words", J(W.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(W.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) &&
        J(W.parseArgs(["job", "HOME16", "5", "14"])) === J({ cmd: "job", arm: "HOME16", s: 5, k: 14 }) && [["job", "HOME16", "5", "1"], ["job", "HOME16", "5", "12"], ["job", "X", "5", "13"], ["bogus"], [], ["read", "x"], ["run", "--jobs", "0"]].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainWhereToCorrect.mjs");
    ok("!! the command is this round's: every fly on K13 and K14, HOMEP draw 1 on K13's first 50 lives a second time with no tie, the hard-lives file as committed, no score printed", /import \* as FP from "\.\/flyGainWhereToCorrect\.mjs"/.test(c) && /FP\.flyOne\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) && /FP\.flyOne\("HOMEP", FP\.SEEDS\[0\], 13, A\.flightF\(allFiles\(\)\), FP\.K13\.slice\(0, FP\.RECHECK\), null\)/.test(c) &&
        /for \(const k of FP\.NAMES\) for \(const arm of FP\.ARMS\) for \(const s of FP\.SEEDS\)/.test(c) && /FP\.reading\(linesOf\(\), allFiles\(\), FP\.fileOf\(fs\.readFileSync\(path\.join\(ENG, H\.RESULTS\)\)\)\)/.test(c) && /no score is printed/.test(c) && !/K11|SetOff/.test(c));
    const whole = src("tools/ship/flyGainWhereToCorrect-selfcheck.mjs"), me = whole.split("// ==" + "= THE VERDICT")[0].replace(/\/\/.*$/gm, ""), flown = [...me.matchAll(/W\.flyOne\(("[A-Z0-9]+", \d, (?:\d+|k), F, [^)]*)\)/g)].map((m) => m[1]);
    ok("!! BEFORE THE VERDICT THIS GATE FLIES NO LIFE OF K13 OR K14, READS NO RECORD OF THIS ROUND'S, and starts no process", J(flown) === J(['"HOMEP", 1, k, F, []', '"COURSE64", 4, 13, F, []', '"COURSE64", 4, 14, F, two']) && !/W\.K1[34]\.slice/.test(me) && !/ENG, W\.RESULTS/.test(me) && !/import[^;]*child_process/.test(whole), J(flown));
});

// === THE VERDICT (brain/FLY_GAIN_WHERE_TO_CORRECT_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 3bcf2e1a5 before it was read, and is read here from the file; three flies flown again on three lives)");
section(() => {
    const got = W.fileOf(fs.readFileSync(path.join(ENG, W.RESULTS))), lines = got.lines, R = W.reading(lines, ALL, hl), P = R.per, f4 = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), flat = (p) => src(p).replace(/\s+/g, " ");
    ok("!! the results file is the one the run wrote: 97 records (96 flies, the recheck), sha256 8b993198cc87...", lines.length === 97 && got.sha256 === "8b993198cc8763d85e812d79af90f107f2d8a067c67b8dbf18c12537fa798d28");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(W.readingLines(R)) === J([
        "the checks hold: the hard-lives file as committed; 48 flies on both sets once each, their committed weights, a home for every one of the 1500 lives both ways; the tie lives that round's CORR and AFTER homes on K11 to the bit; HOMEP draw 1 the same twice",
        "Q1 AFTER - CORR over all lives:",
        "  K13: 1500 lives, mean +0.0049, sd 0.0773, t 2.48, p 1.336e-2 CANNOT | 99% [-0.0003, +0.0100] CANNOT: CANNOT",
        "  K14: 1500 lives, mean +0.0114, sd 0.0748, t 5.90, p 4.501e-9 ABOVE | 99% [+0.0064, +0.0164] ABOVE: ABOVE",
        "-> Q1: CORRECTING ONLY ON THE WAY HOME CANNOT BE TOLD FROM CORRECTING ALL THE WAY",
        "Q2 AFTER - CORR, + on the easy lives and - on the hard ones, each half of the flies on the other's sorting (half the gap between them):",
        "  K13: 1500 lives, mean +0.0150, sd 0.0723, t 8.02, p 2.031e-15 ABOVE | 99% [+0.0102, +0.0198] ABOVE: ABOVE",
        "  K14: 1500 lives, mean +0.0089, sd 0.0701, t 4.92, p 9.446e-7 ABOVE | 99% [+0.0042, +0.0136] ABOVE: ABOVE",
        "-> Q2: THE LEAD OF CORRECTING ONLY ON THE WAY HOME IS LARGER ON THE EASY LIVES THAN ON THE HARD ONES",
        "      described K13: AFTER - CORR hard -0.0100 easy +0.0199; the two halves' scores correlate 0.853 and call 1218 of 1500 lives the same",
        "      described K13: mean homes corr 0.6346, after 0.6395; AFTER - CORR by arm HOMEP +0.0020, COURSE64 +0.0097, HOME16 +0.0031, H16BYC +0.0049; AFTER ahead on 33 of the 48 flies",
        "      described K14: AFTER - CORR hard +0.0025 easy +0.0203; the two halves' scores correlate 0.861 and call 1238 of 1500 lives the same",
        "      described K14: mean homes corr 0.6338, after 0.6452; AFTER - CORR by arm HOMEP +0.0080, COURSE64 +0.0156, HOME16 +0.0089, H16BYC +0.0130; AFTER ahead on 40 of the 48 flies"
    ]), J(W.readingLines(R).filter((l) => l.startsWith("->"))));
    ok("!! *** Q1 CANNOT, Q2 LARGER: over all lives one set tells it and one falls short; that the lead is larger on the easy lives is told on both ***", J(R.word) === J({ Q1: 2, Q2: 0 }) && R.Q.Q1[0].word === 2 && R.Q.Q1[1].word === 0 && R.Q.Q2.every((x) => x.word === 0));
    const fl = lines.filter((r) => r.kind === "fly"), flown = [], diff = [];
    for (const i of [0, 48, 95]) { const r = fl[i], again = W.flyOne(r.arm, r.s, r.set, F, W.SETS[r.set].slice(0, 3), null); flown.push(`${r.arm} ${r.s} K${r.set}`); if (W.KEYS.some((k) => J(again[k]) !== J(r[k].slice(0, 3))) || again.weightsHash !== r.weightsHash) diff.push(i); }
    ok("!! FLOWN AGAIN AFTER THE READING (chosen by place in the file, not by score: the first, 49th and last fly records): each one's first three lives give their homes again to the bit, both ways", new Set(flown).size === 3 && diff.length === 0, J({ flown, diff }));
    const note = flat("brain/FLY_GAIN_WHERE_TO_CORRECT_WIP.md"), res = note.slice(note.indexOf("## 7. The result")), five = note.slice(note.indexOf("## 5."), note.indexOf("## 6."));
    ok("the note's SECTION 7 carries both words, the commit, and the stop said plainly", ["Q1", "Q2"].every((q) => res.includes(`* **${q}**: \`${W.WORDS[q][R.word[q]]}\``)) && /as committed unread at 3bcf2e1a5; sha256 8b993198cc87/.test(res) && /\*\*The run, said plainly: it was stopped once and resumed\.\*\*/.test(res) && /with 45 of its 97 records written/.test(res) && /ran the 52 that were missing in 176\.2 minutes/.test(res));
    const cell = (q) => R.Q[q].map((x) => `${f4(x.mean)}, ${x.t.toFixed(2)}, [${f4(x.lo)}, ${f4(x.hi)}]`).join(" | "), arms = (p) => W.ARMS.map((a) => f4(p.arms[a])).join(" "), home = (p) => `${p.mean.corr.toFixed(4)}, ${p.mean.after.toFixed(4)}`, k3 = (n) => n.toLocaleString("en-US");
    ok("!! ITS TABLES AND NUMBERS ARE THE RECORDS'", res.includes(`| Q1, over all lives | ${cell("Q1")} |`) && res.includes(`(half the gap) | ${cell("Q2")} |`) && res.includes(`| mean home, CORR and AFTER | ${home(P[0])} | ${home(P[1])} |`) && res.includes(`on the hard lives | ${f4(P[0].hard)} | ${f4(P[1].hard)} |`) && res.includes(`on the easy lives | ${f4(P[0].easy)} | ${f4(P[1].easy)} |`) &&
        res.includes(`| by arm: ${W.ARMS.join(", ")} | ${arms(P[0])} | ${arms(P[1])} |`) && res.includes(`| ${P[0].ahead} of 48 | ${P[1].ahead} of 48 |`) && res.includes(`correlate ${P[0].r.toFixed(3)} and ${P[1].r.toFixed(3)}, and they call ${k3(P[0].agree)} and ${k3(P[1].agree)} of the 1,500 lives the same`));
    const came = (b) => (b ? "**came**" : "**did not come**");
    ok("!! EVERY EXPECTATION AGAINST WHAT CAME, the two misses among them, the one by a hair too", res.includes(`Q1 BETTER (88): ${came(R.word.Q1 === 0)}; CANNOT, given 11, did. Q2 LARGER (95): ${came(R.word.Q2 === 0)}.`) && res.includes(`on the hard lives of both sets (88): ${came(P.every((p) => Math.abs(p.hard) <= 0.01))}, by 0.00003 (K13's is ${P[0].hard.toFixed(5)})`) && res.includes(`on both sets (70): ${came(P.every((p) => p.ahead > 30))}.`));
    ok("!! ... what it says: the miss on K13 with its number, the question closed as registered, that section's bad sentence owned, CANNOT not read as no difference", res.includes(`(its interval reaches ${(-R.Q.Q1[0].lo).toFixed(4)} below nothing)`) && /Section 5 says that this answer closes the question for good, and it does\.\*\* No third pair of sets is asked for/.test(res) && /the question would be closed for good/.test(five) && /was badly put: K14 by itself tells them apart/.test(res) && /CANNOT is a rule's answer here, not a sign of no difference/.test(res) &&
        P.every((p) => Math.abs(p.easy - 0.02) < 0.0005) && /costs about 0\.020 of a home/.test(res) && P[0].hard < 0 && P[1].hard > 0 && /That is a choice and not a verdict/.test(res));
    // what was seen after the reading
    const dOf = (L, k) => W.livesOf(L.filter((r) => r.kind === "fly" && r.set === k)).d, four = [[hl.lines, 11], [hl.lines, 12], [lines, 13], [lines, 14]].map(([L, k]) => M.tTest(dOf(L, k))), both = M.tTest([...dOf(lines, 13), ...dOf(lines, 14)]);
    const by = {}; for (const r of fl) (by[`${r.arm} ${r.s}`] ??= {})[r.set] = meanOf(r.after) - meanOf(r.corr); const u = Object.values(by);
    ok("!! SEEN AFTER, AND SAID TO BE: the four sets, the two taken as one with no word, the flies ahead and behind on both", /\*\*Seen after the reading, and not tested\.\*\*/.test(res) && res.includes(`K11 ${f4(four[0].mean)} (t ${four[0].t.toFixed(2)}), K12 ${f4(four[1].mean)} (${four[1].t.toFixed(2)}), K13 ${f4(four[2].mean)} (${four[2].t.toFixed(2)}), K14 ${f4(four[3].mean)} (${four[3].t.toFixed(2)})`) && res.includes(`${f4(both.mean)} (t ${both.t.toFixed(2)})`) &&
        /pooling was thought of after K13 had fallen short, so it carries no word/.test(res) && res.includes(`${u.filter((x) => x[13] > 0 && x[14] > 0).length} of the 48 flies are ahead on both sets and ${u.filter((x) => x[13] < 0 && x[14] < 0).length} are behind on both`));
    // the chance both sets tell a true lead of the pooled size, by simulation on the t scale
    const rg = M.mulberry32(3), z = () => Math.sqrt(-2 * Math.log(rg() + 1e-12)) * Math.cos(2 * Math.PI * rg()), m = [2, 3].map((i) => both.mean / (four[i].sd / Math.sqrt(1500))), N = 200000; let hit = 0; for (let i = 0; i < N; i++) if (m[0] + z() > 2.579 && m[1] + z() > 2.579) hit++;
    ok("!! ... and how often two sets like these would both tell a lead of that size", /told on both sets 89 times in 100/.test(res) && Math.abs(hit / N - 0.89) < 0.012, J(hit / N));
    const hn = flat("brain/FLY_GAIN_HARD_LIVES_WIP.md"), sn = flat("brain/FLY_GAIN_SET_OFF_MIXED_WIP.md"), mark = "**Added 2026-12-24, after `brain/FLY_GAIN_WHERE_TO_CORRECT_WIP.md` was read.**", ha = hn.slice(hn.indexOf(mark)), sa = sn.slice(sn.indexOf(mark)), Q1 = R.Q.Q1;
    ok("!! THE TWO NOTES THAT ASKED IT BEFORE SAY WHAT CAME, with these numbers", hn.includes(mark) && sn.includes(mark) && ha.includes(`**cannot be told**: ${f4(Q1[0].mean)} (t ${Q1[0].t.toFixed(2)}) on K13 and ${f4(Q1[1].mean)} (t ${Q1[1].t.toFixed(2)}) on K14, one set of two`) && ha.includes(`${f4(P[0].easy)} and ${f4(P[1].easy)} there, ${f4(P[0].hard)} and ${f4(P[1].hard)} on the hard ones`) &&
        sa.includes(`${f4(Q1[0].mean)} on K13 and ${f4(Q1[1].mean)} on K14, and by the two-set rule it still **cannot be told**`) && ha.length < 900 && sa.length < 700);
    const rows = src("tools/ship/nextRounds.mjs"), rowOf = (id) => { const i = rows.indexOf(`id: "${id}"`); return i < 0 ? "" : rows.slice(i, rows.indexOf("what:", i)); }, r1 = rowOf("fly-gain-where-to-correct"), r2 = rowOf("fly-gain-after-vs-corr-power");
    ok("!! the backlog: this row DONE with both words, its commit and its numbers; the old row still closed and saying what came", /blocker: "DONE -- read 2026-12-24/.test(r1) && r1.includes("results 3bcf2e1a5") && ["Q1", "Q2"].every((q) => r1.includes(W.WORDS[q][R.word[q]])) && r1.includes(`${f4(Q1[0].mean)}, t ${Q1[0].t.toFixed(2)} on K13 and ${f4(Q1[1].mean)}, t ${Q1[1].t.toFixed(2)} on K14: one set of two`) && /no third pair of sets/.test(r1) && /blocker: "DONE -- CLOSED 2026-12-17/.test(r2) && /still CANNOT BE TOLD, one set of two, and closed with that/.test(r2));
    const post = src("tools/ship/flyGainWhereToCorrect-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("the only lives flown after the reading are the three flies' first three", (post.match(/W\.flyOne\(r\.arm, r\.s, r\.set, F, W\.SETS\[r\.set\]\.slice\(0, 3\), null\)/g) || []).length === 1 && (post.match(/ = W\.flyOne\(/g) || []).length === 1);
});

console.log(`\nflyGainWhereToCorrect-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
