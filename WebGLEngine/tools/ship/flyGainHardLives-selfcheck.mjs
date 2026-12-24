// WebGLEngine/tools/ship/flyGainHardLives-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainHardLives-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- before the verdict it flies no life of the round's and reads no record of it)
//
// THE GATE OF THE HARD-LIVES ROUND (registered in brain/FLY_GAIN_HARD_LIVES_WIP.md before brain/rl/gustDrawEnv.mjs, tools/ship/flyGainHardLives.mjs and tools/ship/takeFlyGainHardLives.mjs existed).
//
//   1  THE ROUND'S NUMBERS   the sets fresh, the gust draws all different, the words, the registration says the same
//   2  THE GUSTS             a plain life's own draws put through the new scene fly the plain life; two draws of a life share its landmarks and goals and nothing else; the gusts are the plain rule's
//   3  THE FLIGHTS           the tie to the committed homes; which flight is flown in which gusts
//   4  THE SORT              the trap: chance alone looks like help for hard lives when they are sorted in the same gusts, and not in others; a real one is still told
//   5  THE RECORDS           made here on committed files: every word each way; broken sets refused
//   6  THE COMMAND           it is this round's
//   7  THE VERDICT           the committed records, read once; the two missed expectations; what was seen after the reading; three flies flown again
// SABOTAGE LOG (2026-12-23, before any of the round's lives was flown; each in a private copy of the tree, restored by hash, this gate alone; rows red): B1 the plain gusts left on 4 |
//   B2 the gusts from the life's own stream 3 | B3 the draw left out of the seed 4 | B4 the life left out of the seed 3 | B5 gusts half as large 2 | B6 gusts from the start 2 |
//   B7 every 40 to 59 ticks after the first 2 | B8 the gust after the tick 2 | B9 the 11-class scene 1 | B10 any draw taken 1 | B11 sorted and measured in one draw 2 |
//   B12 every fly in the same two draws 2 | B13 SORT flown in the measuring gusts 1 | B14 SORT flown corrected 1 | B15 the ways each in a draw of its own 1 | B16 AFTER is BEFORE 2 |
//   B17 sorted by the homes measured 1 | B18 Q2 on the hard lives 3 | B19 Q3 reads the full correction 2 | B20 Q1 not signed 4 | B21 the old way sorted by SORT 1 | B22 one set enough 1 |
//   B23 another seed 1 | B24 the tie unchecked 1 | B25 only OWN of the tie checked 1 | B26 weights unchecked 1 | B27 SORT not looked for 1 | B28 the recheck unchecked 1 |
//   B29 the committed file unchecked 1 | B30 the even-cut round's lives 1 | B31 Q1's words turned 2 | B32 the quarters easiest first 1 | B33 the recheck with a tie 1 | B34 the command on one set 1 |
//   B35 an expectation moved 1 | B36 the prototype called a test 1.
//   All red the first time. Before them the trap's planted real help was too weak for its own row (0.04, then 0.06, against a bar of t 4 it should only just reach); it is 0.1 and the bar was not moved.
// SABOTAGE LOG OF THE VERDICT (2026-12-24, section 7, after the reading; the same way): V1 a record's first home changed 2 | V2 Q1's word made MORE in the note 1 | V3 a number of the result's table
//   moved 1 | V4 the halves' table moved 1 | V5 a missed expectation called met 1 | V6 the other miss called met 1 | V7 the stop unsaid 1 | V8 hard less easy moved 1 | V9 what was seen after called a test 1 |
//   V10 AFTER less CORR given a word 1 | V11 the earlier rounds' spread moved 1 | V12 the quarter not said to be picked after 1 | V13 the even-cut note's answer turned 1 | V14 its numbers turned 1 |
//   V15 the row back to TAKEN 1 | V16 the power row says it was tested 1 | V17 the library sorts by the homes measured 9 | V18 Q3 reads the full correction 8 | V19 SORT flown in the measuring gusts 2 |
//   V20 the flight after the reading on the other set's lives 2. All red the first time. With three rows widened on 2026-12-24 to name BASES, MEASURED and lifeIn: V21 lifeIn flies the next draw 3 |
//   V22 the measured ways turned round 2. V21 was red at first by the older rows alone: the new one held lifeIn against flights lifeIn had flown; it is held against lives flown by hand now.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./flyGainHardLives.mjs";
import * as SO from "./flyGainSetOff.mjs";
import * as SOM from "./flyGainSetOffMixed.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";
import { SplitTally } from "../../brain/rl/splitTally.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { CALM, GUST, LIFE_STEPS, stream, wrap } from "../../brain/rl/compassEnv.mjs";
import { GustDrawHomeEnv, gustSeed } from "../../brain/rl/gustDrawEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const corrOf = (a, b) => { const p = meanOf(a), q = meanOf(b); let x = 0, y = 0, z = 0; a.forEach((v, i) => { x += (v - p) * (b[i] - q); y += (v - p) ** 2; z += (b[i] - q) ** 2; }); return x / Math.sqrt(y * z); };
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL), som = W.fileOf(fs.readFileSync(path.join(ENG, SOM.RESULTS))), OWN = mixedLives(910000000, 6);   // the scratch prototype's lives, no round's

console.log("flyGainHardLives-selfcheck -- the correction's gain on lives sorted hard or easy by homes flown in other gusts: the numbers, the gusts, the flights, the sort, the records, the command, the verdict\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! fresh sets: K11 = mixedLives(870000000, 1200), K12 = mixedLives(880000000, 1200), the 48 flies; not the prototype's", J(W.BASES) === J({ 11: 870000000, 12: 880000000 }) && J(W.K11) === J(mixedLives(870000000, 1200)) && J(W.K12) === J(mixedLives(880000000, 1200)) && J(W.SETS[11]) === J(W.K11) && J(W.SETS[12]) === J(W.K12) && W.N_LIVES === 1200 && W.ARMS.length * W.SEEDS.length === 48 && !OWN.some((L) => W.K11.includes(L) || W.K12.includes(L)));
    const libs = fs.readdirSync(path.join(ENG, "tools", "ship")).filter((f) => f.endsWith(".mjs") && !/^(take)?[fF]lyGainHardLives/.test(f) && f !== "nextRounds.mjs").filter((f) => /\b8[78]0000000\b/.test(src(path.join("tools", "ship", f))));
    ok("!! no other library uses either base (the lives are fresh)", libs.length === 0, libs.join(", "));
    const d = W.ARMS.flatMap((a) => W.SEEDS.map((s) => W.drawsOf(a, s))), all = d.flatMap((x) => [x.sort, x.measure]);
    ok("!! EVERY FLY SORTS AND MEASURES IN GUST DRAWS OF ITS OWN: 96 different ones, 1 to 96, the fly at place i in 2i + 1 and 2i + 2", new Set(all).size === 96 && Math.min(...all) === 1 && Math.max(...all) === 96 && d.every((x, i) => x.sort === 2 * i + 1 && x.measure === 2 * i + 2) && W.placeOf("HOMEP", 1) === 0 && W.placeOf("H16BYC", 12) === 47 && (() => { try { W.placeOf("X", 1); return false; } catch { return true; } })());
    ok("!! the seed 20261224, the tie 3 lives, the recheck 50, the results file, the four flights in order, the three ways of the set-off round at tau 175", W.SEED === 20261224 && W.TIE === 3 && W.RECHECK === 50 && W.RESULTS === "brain/flyGainHardLivesRound.jsonl" && J(W.KEYS) === J(["sort", ...W.MEASURED]) && J(W.MEASURED) === J(["own", "corr", "after"]) && J(W.WAYS) === J({ own: [0, 0], corr: [2, 2], after: [0, 2] }) && W.TAU === 175);
    const s = "SORTED BY HOMES FLOWN IN OTHER GUSTS,", t = (x) => [`${s} ${x} HELPS THE HARD LIVES MORE THAN THE EASY ONES`, `${s} ${x} HELPS THE HARD LIVES LESS THAN THE EASY ONES`, `${s} ${x} CANNOT BE TOLD TO HELP EITHER MORE`];
    const q2 = ["ON THE EASY LIVES THE FULL CORRECTION FINDS HOME BETTER THAN THE FLY'S OWN TALLY", "ON THE EASY LIVES THE FULL CORRECTION FINDS HOME WORSE THAN THE FLY'S OWN TALLY", "ON THE EASY LIVES THE FULL CORRECTION CANNOT BE TOLD FROM THE FLY'S OWN TALLY"];
    ok("!! the words of the three questions: above, below, cannot", J(W.WORDS) === J({ Q1: t("THE FULL CORRECTION"), Q2: q2, Q3: t("CORRECTING ONLY ON THE WAY HOME") }));
    ok("!! the committed file the tie is held to: the set-off mixed round's (97 records)", som.sha256 === W.SOM_SHA256 && W.SOM_SHA256.startsWith("09d322a6ee47f405") && som.lines.length === 97);
    const note = src("brain/FLY_GAIN_HARD_LIVES_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the lives, the gust draws, the seed and its order, the words, the expectations, and what the prototype was", /\*\*K11\*\* = mixedLives\(870000000, 1200\) and \*\*K12\*\* = mixedLives\(880000000, 1200\)/.test(note) && /sorts in gust draw 2i \+ 1 and measures in 2i \+ 2/.test(note) && /mulberry32 seed 20261224, one stream: Q1 K11, Q1 K12, Q2 K11, \.\.\. Q3 K12/.test(note) &&
        [...W.WORDS.Q1, ...W.WORDS.Q2, W.WORDS.Q3[0]].every((w) => note.includes(w)) && /\* Q1 MORE 92, CANNOT 7, LESS 1\. Q2 CANNOT 60, WORSE 27, BETTER 13\. Q3 LESS 62, CANNOT 23, MORE 15\./.test(note) && /They are 120 lives and 8 flies, and they are not a test/.test(note) && /LOW - HIGH gap for CORR than the clean one on both sets \(97\)\. SORT and OWN life means correlate above 0\.8 on both sets \(85\)/.test(note));
});

/** A committed fly made fresh, one of the ways. */
const flyOf = (arm, s, w) => new SplitTally(T.flyOf("HOMEP", s, N.committedOf(arm, s, F).weights), ...W.WAYS[w], W.TAU);
/** The gusts of a life without a fly: its heading held but for them (no scene is drawn). */
class Still extends GustDrawHomeEnv { _obs() { return []; } }
const gustsOf = (seed, draw) => { const e = new Still(draw), out = []; e.reset(seed); const goals = [e.goal]; let was = e.th, done = false; while (!done) { const t = e.t; done = e.step([0]).done; if (e.th !== was) { out.push({ t, by: wrap(e.th - was) }); was = e.th; } if (e.goal !== goals.at(-1)) goals.push(e.goal); } return { out, goals }; };

console.log("\n2. THE GUSTS (brain/rl/gustDrawEnv.mjs)");
section(() => {
    let worst = 0, ticks = 0, gusts = 0; const same = [];
    for (const seed of [OWN[0], OWN[1], SOM.K1[0]]) for (const w of ["own", "corr"]) {
        // the plain life, with every number its stream gives written down by what it was for
        const p = new TypedHomeEnv("type"), pf = flyOf("COURSE64", 4, w), r = stream(seed), path1 = [], forGust = [], forGoal = []; let o = p.reset(seed), done = false; for (let i = 0; i < 4; i++) r(); const firstGap = 40 + Math.floor(r() * 40);
        const inner = p.r; while (!done) { const took = [], g = p.t >= CALM && p.gustAt - 1 <= 0; p.r = () => { const v = inner(); took.push(v); return v; }; const x = p.step(pf.act(o)); if (g) { forGust.push(...took.splice(0, 3)); gusts++; } forGoal.push(...took); o = x.obs; done = x.done; path1.push([p.th, p.x, p.y, p.goal]); }
        // the same numbers through the new scene: its goals from the one list, its gusts from the other
        const n = new GustDrawHomeEnv(1), nf = flyOf("COURSE64", 4, w); let q = n.reset(seed), i = 0; same.push(J(n.sets) === J(p.sets)); n.r = () => forGoal.shift(); n.gusts = () => forGust.shift(); n.nextGust = firstGap; done = false;
        while (!done) { const x = n.step(nf.act(q)); q = x.obs; done = x.done; const a = path1[i++]; worst = Math.max(worst, Math.abs(wrap(n.th - a[0])), Math.abs(n.x - a[1]), Math.abs(n.y - a[2]), Math.abs(wrap(n.goal - a[3]))); ticks++; }
        same.push(Math.abs(n.score() - p.score()) < 1e-9 && forGust.length === 0 && forGoal.length === 0);
    }
    ok("!! *** GIVEN THE NUMBERS A PLAIN LIFE'S STREAM GAVE ITS GUSTS AND ITS GOALS, THE NEW SCENE FLIES THAT PLAIN LIFE *** (three lives, two ways: heading, place and goal at every tick)", worst < 1e-9 && ticks === 6 * LIFE_STEPS && gusts > 60 && same.every(Boolean), `the most apart ${worst.toExponential(1)} over ${ticks} ticks and ${gusts} gusts`);
    const a = gustsOf(OWN[2], 1), b = gustsOf(OWN[2], 2), a2 = gustsOf(OWN[2], 1), e1 = new GustDrawHomeEnv(1), e2 = new GustDrawHomeEnv(2); const o1 = e1.reset(OWN[2]), o2 = e2.reset(OWN[2]);
    ok("!! TWO DRAWS OF A LIFE share its landmarks, its first view and all its goals, and no gust; a draw is the same every time", J(e1.sets) === J(e2.sets) && J([...o1]) === J([...o2]) && a.goals.length === LIFE_STEPS / 50 + 1 && J(a.goals) === J(b.goals) && J(a) === J(a2) && !a.out.some((x) => b.out.some((y) => y.by === x.by)) && J(a.out.map((x) => x.t)) !== J(b.out.map((x) => x.t)), `${a.out.length} and ${b.out.length} gusts, ${a.goals.length} goals`);
    const lives = mixedLives(920000000, 600), G = lives.map((L) => gustsOf(L, 1).out), H = lives.map((L) => gustsOf(L, 2).out), by = G.flat().map((x) => x.by), gaps = G.flatMap((v) => v.map((x, i) => x.t - (i ? v[i - 1].t : CALM - 1))), sd = Math.sqrt(meanOf(by.map((x) => x * x)));
    ok("!! THE GUSTS ARE THE PLAIN RULE'S: none before tick 500, 40 to 79 ticks apart with every gap seen, their mean near 0 and their sd near 0.4 radians", G.flat().every((x) => x.t >= CALM + 39) && Math.min(...gaps) === 40 && Math.max(...gaps) === 79 && new Set(gaps).size === 40 && Math.abs(meanOf(gaps) - 59.5) < 0.5 && Math.abs(meanOf(by)) < 0.015 && Math.abs(sd - GUST) < 0.01, `${by.length} gusts, gaps ${meanOf(gaps).toFixed(1)}, mean ${meanOf(by).toFixed(4)}, sd ${sd.toFixed(3)}`);
    const first = (V) => V.map((v) => v[0].by), net = (V) => V.map((v) => v.reduce((s, x) => s + x.by, 0)), c = [corrOf(first(G), first(H)), corrOf(net(G), net(H)), corrOf(G.map((v) => v[0].t), H.map((v) => v[0].t))];
    ok("!! ONE DRAW SAYS NOTHING OF THE NEXT: over 600 lives neither the first gust, nor when it comes, nor the sum of a life's gusts goes with the other draw's", c.every((x) => Math.abs(x) < 0.12), J(c.map((x) => +x.toFixed(3))));
    ok("!! a gust draw is a whole number from 1; 96 draws of a set's lives are 115,200 different streams", [0, -1, 1.5, "1", undefined].every((x) => { try { new GustDrawHomeEnv(x); return false; } catch { return true; } }) && new Set(W.K11.flatMap((L) => Array.from({ length: 96 }, (_, j) => gustSeed(L, j + 1)))).size > 115190);
});

console.log("\n3. THE FLIGHTS (COURSE64 draw 4; the tie's lives and two of the prototype's)");
section(() => {
    ok("!! a set other than 11 or 12 is refused", [1, 9, 10, 13].every((k) => { try { W.flyOne("HOMEP", 1, k, F, []); return false; } catch { return true; } }));
    const t = W.flyOne("COURSE64", 4, 11, F, []), so = som.lines.find((x) => x.kind === "fly" && x.arm === "COURSE64" && x.s === 4 && x.set === 1);
    ok("!! THE TIE ON K11: K1's first 3 lives in the plain scene give the set-off mixed round's committed OWN, CORR and AFTER homes to the bit, three different flights", ["own", "corr", "after"].every((w) => J(t.tie[w]) === J(so[w].slice(0, 3))) && new Set(Object.values(t.tie).map(J)).size === 3 && Object.keys(t.tie).length === 3, J(t.tie.corr));
    const two = OWN.slice(0, 2), v = W.flyOne("COURSE64", 4, 12, F, two), d = W.drawsOf("COURSE64", 4), by = (w, draw) => two.map((L) => { const env = new GustDrawHomeEnv(draw), fly = flyOf("COURSE64", 4, w); let o = env.reset(L), done = false; while (!done) { const r = env.step(fly.act(o)); o = r.obs; done = r.done; } return env.score(); });
    ok("!! *** SORT IS THE FLY'S OWN TALLY IN ITS SORTING GUSTS, AND OWN, CORR AND AFTER ARE ALL IN ITS MEASURING GUSTS ***, flown again here", d.sort === 31 && d.measure === 32 && J(v.sort) === J(by("own", 31)) && J(v.own) === J(by("own", 32)) && J(v.corr) === J(by("corr", 32)) && J(v.after) === J(by("after", 32)) && J(v.sort) !== J(v.own), J([v.sort, v.own, v.corr, v.after].map((x) => x.map((y) => +y.toFixed(3)))));
    ok("!! lifeIn flies one life in the gust draw it is given: the home of the same life flown here by hand in draw 31, and in draw 32", W.lifeIn(flyOf("COURSE64", 4, "own"), two[1], 31) === by("own", 31)[1] && W.lifeIn(flyOf("COURSE64", 4, "corr"), two[1], 32) === by("corr", 32)[1]);
    ok("!! no tie on K12; the record names its fly, its set and its committed weights", v.tie === undefined && v.kind === "fly" && v.set === 12 && v.weightsHash === N.committedOf("COURSE64", 4, F).weightsHash && SO.WAYS.after[1] === 2);
});

/** A set's life means over its 48 flies, and a half's mean, worked out here a second way. */
const lifeMeans = (lines, k) => { const u = lines.filter((r) => r.kind === "fly" && r.set === k); return Object.fromEntries(W.KEYS.map((key) => [key, Array.from({ length: 1200 }, (_, l) => meanOf(u.map((r) => r[key][l])))])); };
const isHard = (score) => { const cut = [...score].sort((a, b) => a - b)[600]; return score.map((v) => v < cut); }, gapOf = (v, hard) => meanOf(v.filter((_, l) => hard[l])) - meanOf(v.filter((_, l) => !hard[l]));

console.log("\n4. THE SORT");
section(() => {
    const r = M.mulberry32(78), gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r()), truth = Array.from({ length: 1200 }, () => 0.2 + 0.6 * r()), way = (more = () => 0) => truth.map((t) => t + more(t) + 0.12 * gauss());
    const tOf = (g, score) => { const h = isHard(score); return M.tTest(g.map((x, l) => (h[l] ? x : -x))).t; }, sort = way(), own = way(), corr = way(), g = corr.map((c, l) => c - own[l]), help = way((t) => (t < 0.5 ? 0.1 : 0)), real = help.map((c, l) => c - own[l]);
    ok("!! *** THE TRAP: TWO WAYS THAT DIFFER BY CHANCE ALONE. Sorted by the homes measured, the hard lives look helped; sorted by homes flown in other gusts, they do not ***; and a real help on the truly hard lives is told by that sort", tOf(g, own) > 4 && Math.abs(tOf(g, sort)) < 2.58 && tOf(real, sort) > 4, J([tOf(g, own), tOf(g, sort), tOf(real, sort)].map((x) => +x.toFixed(1))));
});

console.log("\n5. THE RECORDS (made here, on the committed files)");
const squeeze = (o) => 0.2 + 0.6 * o;
/** Good records: every flight a fly's committed OWN home on K1 or K2, squeezed, moved by f(set, life, flight). */
function planted(f) {
    const out = [];
    for (const k of W.NAMES) for (const arm of W.ARMS) for (const s of W.SEEDS) {
        const c = N.committedOf(arm, s, F), of = (set) => som.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === set), base = of(k - 10).own, rec = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash };
        W.KEYS.forEach((key, i) => { rec[key] = base.map((o, l) => squeeze(o) + f(k, l, key) + 0.002 * Math.sin(l * 7 + s + i * 3)); });
        if (k === 11) { const so = of(1); rec.tie = { own: so.own.slice(0, 3), corr: so.corr.slice(0, 3), after: so.after.slice(0, 3) }; }
        out.push(rec);
    }
    const first = out.find((r) => r.arm === "HOMEP" && r.s === W.SEEDS[0] && r.set === 11);
    out.push({ kind: "recheck", arm: "HOMEP", s: W.SEEDS[0], set: 11, ...Object.fromEntries(W.KEYS.map((key) => [key, first[key].slice(0, 50)])) });
    return out;
}
section(() => {
    const hard = W.NAMES.map((k) => { const u = som.lines.filter((r) => r.kind === "fly" && r.set === k - 10); return isHard(Array.from({ length: 1200 }, (_, l) => meanOf(u.map((r) => r.own[l])))); }), rd = (f) => W.reading(planted(f), ALL, som), sgn = (k, l) => (hard[k - 11][l] ? 1 : -1), near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
    const up = (k, l, w) => ({ sort: 0, own: 0, corr: 0.03, after: -0.02 }[w] * sgn(k, l)), down = (k, l, w) => -up(k, l, w), flat = (k, l, w) => ({ sort: 0, own: 0, corr: 0.03, after: 0.02 }[w]);
    const R = { up: rd(up), down: rd(down), zero: rd(() => 0), flat: rd(flat), split: rd((k, l, w) => (k === 11 ? up : down)(k, l, w)) };
    ok("!! the planted good sets pass every check, 600 lives a half", Object.values(R).every((x) => x.checks.length === 0 && x.per.every((p) => p.low === 600)), J(R.up.checks.slice(0, 2)));
    ok("!! a full correction worth 0.03 on the hard lives and costing the easy ones as much, one on the way home the other way round: Q1 MORE, Q2 WORSE, Q3 LESS; turned about, LESS, BETTER, MORE", J(R.up.word) === J({ Q1: 0, Q2: 1, Q3: 1 }) && J(R.down.word) === J({ Q1: 1, Q2: 0, Q3: 0 }) && R.up.Q.Q1.every((x) => near(x.mean, 0.03, 5e-4) && x.n === 1200) && R.up.Q.Q2.every((x) => near(x.mean, -0.03, 5e-4) && x.n === 600) && R.up.Q.Q3.every((x) => near(x.mean, -0.02, 5e-4)), J([R.up.word, R.down.word]));
    ok("!! CANNOT on all three where nothing moves; help alike on every life is CANNOT on Q1 and Q3 and BETTER on Q2; a word needs both sets", J(R.zero.word) === J({ Q1: 2, Q2: 2, Q3: 2 }) && J(R.flat.word) === J({ Q1: 2, Q2: 0, Q3: 2 }) && J(R.split.word) === J({ Q1: 2, Q2: 2, Q3: 2 }) && R.split.Q.Q1[0].word === 0 && R.split.Q.Q1[1].word === 1, J([R.zero.word, R.flat.word, R.split.word]));
    const mixed = planted((k, l, w) => 0.12 * Math.sin(l * { sort: 1.7, own: 2.9, corr: 4.3, after: 5.9 }[w])), Rm = W.reading(mixed, ALL, som), at = W.NAMES.every((k, i) => { const w = lifeMeans(mixed, k), h = isHard(w.sort), h2 = isHard(w.own), D = { corr: w.corr.map((x, l) => x - w.own[l]), after: w.after.map((x, l) => x - w.own[l]), out: w.corr.map((x, l) => x - w.after[l]) }, half = (v, c, y) => meanOf(v.filter((_, l) => c[l] === y)), p = Rm.per[i];
        const rank = w.sort.map((v, l) => [v, l]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
        return near(Rm.Q.Q1[i].mean, gapOf(D.corr, h) / 2) && near(Rm.Q.Q2[i].mean, half(D.corr, h, false)) && near(Rm.Q.Q3[i].mean, gapOf(D.after, h) / 2) && Object.keys(D).every((x) => near(p.clean[x].lo, half(D[x], h, true)) && near(p.clean[x].hi, half(D[x], h, false)) && near(p.old[x].lo, half(D[x], h2, true)) && near(p.old[x].hi, half(D[x], h2, false))) &&
            near(p.r, corrOf(w.sort, w.own)) && near(p.all.corr.mean, meanOf(D.corr)) && near(p.all.after.mean, meanOf(D.after)) && near(p.quarters.corr[0], meanOf(rank.slice(0, 300).map((l) => D.corr[l]))) && near(p.quarters.after[3], meanOf(rank.slice(900).map((l) => D.after[l]))) && W.KEYS.every((key) => near(p.mean[key], meanOf(w[key]))); });
    ok("!! *** EVERY QUESTION IS SORTED BY SORT AND NOT BY THE HOMES IT MEASURES ***, worked out here a second way where the two orders differ; the described old way by OWN, the quarters and the means too", Rm.checks.length === 0 && at && Rm.per.every((p) => Math.abs(p.clean.corr.lo - p.old.corr.lo) > 0.005), J([Rm.per[0].clean.corr, Rm.per[0].old.corr]));
    const rng = M.mulberry32(W.SEED), P = planted(up), w = W.NAMES.map((k) => lifeMeans(P, k)), g = w.map((x) => x.corr.map((c, l) => c - x.own[l])), h = w.map((x) => isHard(x.sort)), again = [...g.map((v, i) => v.map((x, l) => (h[i][l] ? x : -x))), ...g.map((v, i) => v.filter((_, l) => !h[i][l]))].map((d) => M.bootstrap(d, rng));
    ok("!! the bootstrap is one seeded stream in the registered order (Q1 K11, Q1 K12, Q2 K11, Q2 K12, ...): the first four intervals, resampled again here, are the same", again.every((b, i) => { const x = R.up.Q[i < 2 ? "Q1" : "Q2"][i % 2]; return near(b.lo, x.lo, 1e-12) && near(b.hi, x.hi, 1e-12); }));
    const good = planted(() => 0), on = (arm, s, k, f) => good.map((r) => (r.kind === "fly" && r.arm === arm && r.s === s && r.set === k ? f(r) : r));
    const broke = [["a fly missing", good.filter((r) => !(r.arm === "HOME16" && r.s === 5 && r.set === 12))], ["a fly twice", [...good, good[3]]], ["another fly's weights", on("HOMEP", 2, 11, (r) => ({ ...r, weightsHash: "x" }))], ["no sorting flight", on("HOMEP", 2, 12, (r) => { const { sort, ...x } = r; return x; })],
        ["a life missing on AFTER", on("COURSE64", 3, 11, (r) => ({ ...r, after: r.after.slice(1) }))], ["only 600 lives of SORT", on("COURSE64", 4, 12, (r) => ({ ...r, sort: r.sort.slice(0, 600) }))], ["a home above 1", on("H16BYC", 2, 12, (r) => ({ ...r, corr: [1.5, ...r.corr.slice(1)] }))], ["a home that is not a number", on("H16BYC", 3, 12, (r) => ({ ...r, own: [NaN, ...r.own.slice(1)] }))],
        ["the tie's OWN another flight", on("HOMEP", 3, 11, (r) => ({ ...r, tie: { ...r.tie, own: [0.5, 0.5, 0.5] } }))], ["the tie's CORR another flight", on("HOMEP", 3, 11, (r) => ({ ...r, tie: { ...r.tie, corr: r.tie.after } }))], ["the tie's AFTER another flight", on("HOMEP", 4, 11, (r) => ({ ...r, tie: { ...r.tie, after: r.tie.own } }))], ["no tie on K11", on("HOMEP", 6, 11, (r) => { const { tie, ...x } = r; return x; })],
        ["a tie on K12", on("HOMEP", 3, 12, (r) => ({ ...r, tie: { own: [], corr: [], after: [] } }))], ["a fly on a set not registered", [...good, { ...good[0], set: 10 }]], ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, sort: [0, ...r.sort.slice(1)] } : r))], ["no recheck", good.filter((r) => r.kind !== "recheck")], ["a record of no kind", [...good, { kind: "x" }]]];
    const bad = broke.filter(([, L]) => { const x = W.reading(L, ALL, som); return !(x.checks.length > 0 && x.Q === null); }).map(([n]) => n);
    ok(`!! checkRecords passes the planted good set, and each of ${broke.length} broken sets is refused with nothing weighed`, W.checkRecords(good, ALL, som).length === 0 && bad.length === 0, bad.join("; "));
    ok("!! another set-off mixed file is refused before anything", W.reading(good, ALL, { ...som, sha256: "0" }).checks.length === 1 && W.reading(good, ALL, null).checks.length === 1);
    const L = W.readingLines(R.up);
    ok("readingLines prints the checks, each question on K11 and K12 with its word, and three described lines a set; a failed check is the first line", L.length === 19 && ["Q1", "Q2", "Q3"].every((q, i) => L[1 + 4 * i].startsWith(q) && /^ {2}K11: /.test(L[2 + 4 * i]) && /^ {2}K12: /.test(L[3 + 4 * i]) && L[4 + 4 * i] === `-> ${q}: ${W.WORDS[q][R.up.word[q]]}`) && /described K11: SORT and OWN/.test(L[13]) && /described K12: by quarters/.test(L[18]) && /^A CHECK FAILED/.test(W.readingLines(W.reading(broke[0][1], ALL, som))[0]), J(L.slice(1, 3)));
});

console.log("\n6. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K (K 11 or 12), recheck -- and others are not words", J(W.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(W.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) &&
        J(W.parseArgs(["job", "HOME16", "5", "12"])) === J({ cmd: "job", arm: "HOME16", s: 5, k: 12 }) && [["job", "HOME16", "5", "1"], ["job", "HOME16", "5", "10"], ["job", "X", "5", "11"], ["bogus"], [], ["read", "x"], ["run", "--jobs", "0"]].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainHardLives.mjs");
    ok("!! the command is this round's: every fly on K11 and K12, HOMEP draw 1 on K11's first 50 lives a second time with no tie, the committed file read, no score printed", /import \* as FP from "\.\/flyGainHardLives\.mjs"/.test(c) && /FP\.flyOne\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) && /FP\.flyOne\("HOMEP", FP\.SEEDS\[0\], 11, A\.flightF\(allFiles\(\)\), FP\.K11\.slice\(0, FP\.RECHECK\), null\)/.test(c) &&
        /for \(const k of FP\.NAMES\) for \(const arm of FP\.ARMS\) for \(const s of FP\.SEEDS\)/.test(c) && /FP\.reading\(linesOf\(\), allFiles\(\), FP\.fileOf\(fs\.readFileSync\(path\.join\(ENG, SOM\.RESULTS\)\)\)\)/.test(c) && /no score is printed/.test(c) && !/EvenCut/.test(c));
    const whole = src("tools/ship/flyGainHardLives-selfcheck.mjs"), me = whole.split("// ==" + "= THE VERDICT")[0].replace(/\/\/.*$/gm, ""), flown = [...me.matchAll(/W\.flyOne\(("[A-Z0-9]+", \d, (?:\d+|k), F, [^)]*)\)/g)].map((m) => m[1]);
    ok("!! BEFORE THE VERDICT THIS GATE FLIES NO LIFE OF K11 OR K12, READS NO RECORD OF THIS ROUND'S, and starts no process", J(flown) === J(['"HOMEP", 1, k, F, []', '"COURSE64", 4, 11, F, []', '"COURSE64", 4, 12, F, two']) && !/W\.K1[12]\.slice/.test(me) && !/ENG, W\.RESULTS/.test(me) && !/import[^;]*child_process/.test(whole), J(flown));
});

// === THE VERDICT (brain/FLY_GAIN_HARD_LIVES_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n7. THE VERDICT (the whole results file was committed at 06ce100c7 before it was read, and is read here from the file; three flies flown again on three lives)");
section(() => {
    const got = W.fileOf(fs.readFileSync(path.join(ENG, W.RESULTS))), lines = got.lines, R = W.reading(lines, ALL, som), f4 = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), flat = (p) => src(p).replace(/\s+/g, " ");
    ok("!! the results file is the one the run wrote: 97 records (96 flies, the recheck), sha256 72d1c61927a2...", lines.length === 97 && got.sha256 === "72d1c61927a20fe97943d3bc0bc89013fa431b8de421d44193db3273cbbb96ae");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(W.readingLines(R)) === J([
        "the checks hold: the set-off mixed file as committed; 48 flies on both sets once each, their committed weights, a home for every one of the 1,200 lives in all four flights; the tie lives the committed OWN, CORR and AFTER homes on K1 to the bit; HOMEP draw 1 the same twice",
        "Q1 CORR - OWN, signed by the sort (half the gap between the halves):",
        "  K11: 1200 lives, mean +0.0034, sd 0.0775, t 1.51, p 1.317e-1 CANNOT | 99% [-0.0024, +0.0092] CANNOT: CANNOT",
        "  K12: 1200 lives, mean +0.0080, sd 0.0795, t 3.50, p 4.836e-4 ABOVE | 99% [+0.0022, +0.0140] ABOVE: ABOVE",
        "-> Q1: SORTED BY HOMES FLOWN IN OTHER GUSTS, THE FULL CORRECTION CANNOT BE TOLD TO HELP EITHER MORE",
        "Q2 CORR - OWN on the easy lives:",
        "  K11: 600 lives, mean +0.0273, sd 0.0584, t 11.45, p 1.422e-27 ABOVE | 99% [+0.0211, +0.0334] ABOVE: ABOVE",
        "  K12: 600 lives, mean +0.0241, sd 0.0612, t 9.65, p 1.367e-20 ABOVE | 99% [+0.0175, +0.0304] ABOVE: ABOVE",
        "-> Q2: ON THE EASY LIVES THE FULL CORRECTION FINDS HOME BETTER THAN THE FLY'S OWN TALLY",
        "Q3 AFTER - OWN, signed by the sort (half the gap between the halves):",
        "  K11: 1200 lives, mean -0.0088, sd 0.0582, t -5.22, p 2.095e-7 BELOW | 99% [-0.0131, -0.0044] BELOW: BELOW",
        "  K12: 1200 lives, mean -0.0088, sd 0.0560, t -5.46, p 5.878e-8 BELOW | 99% [-0.0130, -0.0047] BELOW: BELOW",
        "-> Q3: SORTED BY HOMES FLOWN IN OTHER GUSTS, CORRECTING ONLY ON THE WAY HOME HELPS THE HARD LIVES LESS THAN THE EASY ONES",
        "      described K11: SORT and OWN life means correlate 0.887; mean homes sort 0.6047, own 0.6035, corr 0.6341, after 0.6442; over all lives CORR +0.0307 (t 14.92), AFTER +0.0407 (t 33.25)",
        "      described K11: sorted in other gusts CORR hard +0.0340 easy +0.0273, AFTER hard +0.0320 easy +0.0495, CORR - AFTER hard +0.0021 easy -0.0222; the old way, in the same gusts, CORR hard +0.0431 easy +0.0182, AFTER hard +0.0350 easy +0.0465",
        "      described K11: by quarters of the sort, hardest first, CORR +0.0461 +0.0220 +0.0325 +0.0221; AFTER +0.0233 +0.0406 +0.0499 +0.0491",
        "      described K12: SORT and OWN life means correlate 0.883; mean homes sort 0.6045, own 0.6054, corr 0.6375, after 0.6448; over all lives CORR +0.0321 (t 15.22), AFTER +0.0394 (t 33.54)",
        "      described K12: sorted in other gusts CORR hard +0.0402 easy +0.0241, AFTER hard +0.0306 easy +0.0483, CORR - AFTER hard +0.0095 easy -0.0242; the old way, in the same gusts, CORR hard +0.0431 easy +0.0211, AFTER hard +0.0315 easy +0.0474",
        "      described K12: by quarters of the sort, hardest first, CORR +0.0478 +0.0325 +0.0268 +0.0214; AFTER +0.0197 +0.0415 +0.0469 +0.0496"
    ]), J(W.readingLines(R).filter((l) => l.startsWith("->"))));
    ok("!! *** Q1 CANNOT, Q2 BETTER, Q3 LESS: the full correction helps the easy lives; that it helps the hard ones more is not told; corrected only on the way home the easy ones gain more ***", J(R.word) === J({ Q1: 2, Q2: 0, Q3: 1 }));
    const fl = lines.filter((r) => r.kind === "fly"), flown = [], diff = [];
    for (const i of [0, 48, 95]) { const r = fl[i], again = W.flyOne(r.arm, r.s, r.set, F, W.SETS[r.set].slice(0, 3), null); flown.push(`${r.arm} ${r.s} K${r.set}`); if (W.KEYS.some((k) => J(again[k]) !== J(r[k].slice(0, 3))) || again.weightsHash !== r.weightsHash) diff.push(i); }
    ok("!! FLOWN AGAIN AFTER THE READING (chosen by place in the file, not by score: the first, 49th and last fly records): each one's first three lives give their four homes again to the bit", new Set(flown).size === 3 && diff.length === 0, J({ flown, diff }));
    const note = flat("brain/FLY_GAIN_HARD_LIVES_WIP.md"), res = note.slice(note.indexOf("## 7. The result")), P = R.per;
    ok("the note's SECTION 7 carries the three words, the commit, and the stop said plainly", ["Q1", "Q2", "Q3"].every((q) => res.includes(`* **${q}**: \`${W.WORDS[q][R.word[q]]}\``)) && /as committed unread at 06ce100c7; sha256 72d1c61927a2/.test(res) &&
        /\*\*The run, said plainly: it was stopped once and resumed\.\*\*/.test(res) && /with 30 of its 97 records written/.test(res) && /ran the 67 that were missing in 264\.4 minutes/.test(res));
    const cell = (q) => R.Q[q].map((x) => `${f4(x.mean)}, ${x.t.toFixed(2)}, [${f4(x.lo)}, ${f4(x.hi)}]`).join(" | "), row = (k) => P.flatMap((p) => [p.clean[k].lo, p.clean[k].hi]).map(f4).join(" | "), four = (v) => v.map(f4).join(" ");
    ok("!! ITS TABLES AND NUMBERS ARE THE RECORDS'", ["Q1", "Q2", "Q3"].every((q) => res.includes(`${cell(q)} |`)) && res.includes(`| CORR, the full correction | ${row("corr")} |`) && res.includes(`| AFTER, on the way home only | ${row("after")} |`) && res.includes(`| CORR - AFTER, what the way out's part does | ${row("out")} |`) &&
        res.includes(`gives CORR hard ${f4(P[0].old.corr.lo)} easy ${f4(P[0].old.corr.hi)} on K11 and ${f4(P[1].old.corr.lo)}, ${f4(P[1].old.corr.hi)} on K12`) && res.includes(`correlate ${P[0].r.toFixed(3)} and ${P[1].r.toFixed(3)}`) &&
        res.includes(`CORR gains ${four(P[0].quarters.corr)} on K11 and ${four(P[1].quarters.corr)} on K12`));
    const gap = (p, k) => p.clean[k].lo - p.clean[k].hi, came = (b) => (b ? "**came**" : "**did not come**"), oldWider = P.every((p) => p.old.corr.lo - p.old.corr.hi > gap(p, "corr"));
    ok("!! EVERY EXPECTATION AGAINST WHAT CAME, the two misses among them", res.includes(`Q1 MORE (92): ${came(R.word.Q1 === 0)}; CANNOT, given 7, did.`) && res.includes(`Q2 CANNOT (60): ${came(R.word.Q2 === 2)}; BETTER, given 13, did.`) && res.includes(`Q3 LESS (62): ${came(R.word.Q3 === 1)}.`) &&
        res.includes(`larger than the clean one on both sets (97): ${came(oldWider)}.`) && res.includes(`above 0.8 on both (85): ${came(P.every((p) => p.r > 0.8))}.`) && /The two misses are the prototype's/.test(res));
    ok("!! ... what it says: Q1 is not settled (one set of two), hard less easy as the records have it, CANNOT proves nothing", /\*\*Whether it helps hard lives more is not settled\.\*\* K12 alone says so and K11 does not/.test(res) && R.Q.Q1[0].word === 2 && R.Q.Q1[1].word === 0 && res.includes(`Hard less easy is ${f4(gap(P[0], "corr"))} and ${f4(gap(P[1], "corr"))}`) &&
        res.includes(`about ${(2 * Math.max(...R.Q.Q1.map((x) => x.hi))).toFixed(3)}.`) && P.every((p) => Math.abs(gap(p, "after") + 0.018) < 0.001) && /CANNOT is not a proof of nothing/.test(res));
    // what was seen after the reading
    const lifeOf = (L, k, key) => { const u = L.filter((r) => r.kind === "fly" && r.set === k); return Array.from({ length: 1200 }, (_, l) => meanOf(u.map((r) => r[key][l]))); }, less = (L, k, a, b) => { const x = lifeOf(L, k, a), y = lifeOf(L, k, b); return x.map((v, i) => v - y[i]); };
    const sd = (v) => M.tTest(v).sd.toFixed(3), T0 = [11, 12].map((k) => M.tTest(less(lines, k, "after", "corr"))), was = [1, 2].map((k) => M.tTest(less(som.lines, k, "after", "corr")).sd);
    ok("!! SEEN AFTER, AND SAID TO BE: the spreads here and on the set-off mixed round's K1 and K2, whose 48 flies shared a life's gusts", /\*\*Seen after the reading, and not tested\.\*\*/.test(res) && res.includes(`from ${sd(lifeOf(som.lines, 1, "own"))} and ${sd(lifeOf(som.lines, 2, "own"))} on the set-off mixed round's K1 and K2 to ${sd(lifeOf(lines, 11, "own"))} and ${sd(lifeOf(lines, 12, "own"))} here`) &&
        res.includes(`from ${sd(less(som.lines, 1, "corr", "own"))} and ${sd(less(som.lines, 2, "corr", "own"))} to ${sd(less(lines, 11, "corr", "own"))} and ${sd(less(lines, 12, "corr", "own"))}`));
    const own1 = lifeOf(som.lines, 1, "own"), c1 = less(som.lines, 1, "corr", "own"), cut = [...own1].sort((a, b) => a - b)[600], side = (z) => meanOf(c1.filter((_, l) => (own1[l] < cut) === z)), times = meanOf(was) ** 2 / meanOf(T0.map((x) => x.sd)) ** 2;
    ok("!! ... the old cut on K1 beside the same cut here; AFTER less CORR over all lives, which carries no word, and the eight times", res.includes(`read LOW ${f4(side(true))} HIGH ${f4(side(false))} on K1 reads ${f4(P[0].old.corr.lo)} and ${f4(P[0].old.corr.hi)} on K11`) && times > 7.5 && times < 9.5 &&
        res.includes(`${f4(T0[0].mean)} (t ${T0[0].t.toFixed(2)}) on K11 and ${f4(T0[1].mean)} (t ${T0[1].t.toFixed(2)}) on K12`) && /It was not a question of this round and carries no word/.test(res) && was.every((x) => x.toFixed(3) === "0.213") && T0.every((x) => x.sd.toFixed(3) === "0.073" || x.sd.toFixed(3) === "0.074"), J({ times, sds: T0.map((x) => x.sd) }));
    const welch = [11, 12].map((k) => { const s = lifeOf(lines, k, "sort"), d = less(lines, k, "corr", "own"), o = s.map((v, l) => [v, l]).sort((a, b) => a[0] - b[0]).map((x) => d[x[1]]), a = M.tTest(o.slice(0, 300)), b = M.tTest(o.slice(900)); return { d: a.mean - b.mean, t: (a.mean - b.mean) / Math.sqrt(a.sd ** 2 / 300 + b.sd ** 2 / 300) }; });
    ok("!! ... and the hardest quarter less the easiest, said to have been picked out after seeing", res.includes(`${f4(welch[0].d)} (Welch's t ${welch[0].t.toFixed(2)}) and ${f4(welch[1].d)} (${welch[1].t.toFixed(2)}). The quarter was picked out after seeing.`), J(welch));
    const even = flat("brain/FLY_GAIN_EVEN_CUT_WIP.md"), add = even.slice(even.indexOf("**Added 2026-12-24, after `brain/FLY_GAIN_HARD_LIVES_WIP.md` was read")), rows = src("tools/ship/nextRounds.mjs"), rowOf = (id) => { const i = rows.indexOf(`id: "${id}"`); return i < 0 ? "" : rows.slice(i, rows.indexOf("what:", i)); };
    ok("!! THE EVEN-CUT NOTE'S OPEN QUESTION IS ANSWERED THERE, with these numbers", add.length < 1200 && even.includes("**Added 2026-12-24, after") && add.includes(`(${f4(P[0].clean.corr.hi)} and ${f4(P[1].clean.corr.hi)} over OWN, both sets told)`) && add.includes(`(hard less easy ${f4(gap(P[0], "corr"))} and ${f4(gap(P[1], "corr"))}, one set of two)`) &&
        add.includes(`(${f4(gap(P[0], "after"))} and ${f4(gap(P[1], "after"))})`) && /\*\*cannot be told\*\*/.test(add));
    const r1 = rowOf("fly-gain-hard-lives"), r2 = rowOf("fly-gain-after-vs-corr-power");
    ok("!! the backlog: this row DONE with its three words and its commit; the power row still closed, with what was seen here said to be untested", /blocker: "DONE -- read 2026-12-24/.test(r1) && r1.includes("results 06ce100c7") && ["Q1", "Q2", "Q3"].every((q) => r1.includes(W.WORDS[q][R.word[q]])) && /blocker: "DONE -- CLOSED 2026-12-17/.test(r2) &&
        r2.includes(`seen there after the reading and not tested, AFTER less CORR is ${f4(T0[0].mean)} and ${f4(T0[1].mean)}`) && /ADDED 2026-12-24, still closed/.test(r2));
    const post = src("tools/ship/flyGainHardLives-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("the only lives flown after the reading are the three flies' first three", (post.match(/W\.flyOne\(r\.arm, r\.s, r\.set, F, W\.SETS\[r\.set\]\.slice\(0, 3\), null\)/g) || []).length === 1 && (post.match(/ = W\.flyOne\(/g) || []).length === 1);
});

console.log(`\nflyGainHardLives-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
