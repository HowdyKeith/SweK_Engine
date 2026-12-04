// WebGLEngine/tools/ship/flyGainSetOff-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainSetOff-selfcheck.mjs      (about a minute; IT NEVER RUNS THE ROUND -- before the verdict it flies only the gate's own two lives, reads no record of the round's, and
// starts no process)
//
// THE GATE OF THE SET-OFF ROUND (registered in brain/FLY_GAIN_SET_OFF_WIP.md before brain/rl/splitTally.mjs, tools/ship/flyGainSetOff.mjs and tools/ship/takeFlyGainSetOff.mjs existed):
// the corrected tally split at the turn -- does correcting only after the turn find home better than the full correction?
//
//   1  THE ROUND'S NUMBERS      J1 and J2 (none of any earlier fly round's), the scoping lives the way-home round's, the ways, the seed, the words; the registration says the same
//   2  THE TALLY                (0, 0) the own tally and (2, 2) the corrected to the bit; BEFORE and AFTER each equal to a corrected tally whose g is changed by hand at the turn
//   3  THE FLYING               OWN and CORR the many-lives round's flight to the bit, the distance at 1,100 the way-home round's; BEFORE and AFTER the split tally's
//   4  THE RECORDS              made here, differences planted: better, worse, one set only, for S1 and S2; the stream; the described halves; the broken sets refused
//   5  THE COMMAND              it is this round's; before the verdict no flight of J1's or J2's lives, no read of the round's records
// SABOTAGE LOG (2026-12-04) -- byte-safe runner, this gate alone, rows red: T1 J2 on the next block 1 | T2 the split at or after the turn's tick 1 | T3 g gA on every tick 2 |
//   T4 BEFORE and AFTER swapped 2 | T5 tau 250 4 | T6 the distance at 1,050 2 | T7 S1 against OWN 2 | T8 the stream S2 first 1 | T9 one set's word enough 2 | T10 the seed moved 1 |
//   T11 the tie's CORR unchecked 1 | T12 the recheck's distances not compared 1 | T13 a negative distance let through 1 | T14 the HIGH half's tie to LOW 1 | T15 E100 the other way round 1 |
//   T16 the command's recheck with its tie 1 | T17 a J1 life flown before the verdict 4 | T18 an expectation moved 1 | T19 the scoping lives the gated round's 1 | T20 a tie on J2 too 1.
//   Restored, sha256 all identical.
// VERDICT SABOTAGE LOG (2026-12-04, after the read) -- same runner, rows red: V1 S1 against OWN in the reading 3 | V2 the seed moved 2 | V3 E100 the other way round 2 |
//   V4 a tie on the cut LOW 2 | V5 AFTER's g 3 3 | V6 one value of the records changed 1 | V7 the note says S1 BETTER 1 | V8 the note forgets the restart 1 |
//   V9 a third re-flight after the marker 1 | V10 the re-flight's J2 life from J1 1. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyGainSetOff.mjs";
import { SplitTally } from "../../brain/rl/splitTally.mjs";
import * as GT from "./flyTallyGated.mjs";
import * as WH from "./flyGainWayHome.mjs";
import * as HC from "./flyGainHomedCost.mjs";
import * as GC from "./flyGainCeiling.mjs";
import * as FP from "./flyGainFreshPair.mjs";
import * as PG from "./flyGainManyLives.mjs";
import * as LF from "./flyLifeSetsFresh.mjs";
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
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { HomingFly } from "../../brain/rl/homingFly.mjs";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";
import * as T from "./flyTrainedHome.mjs";
import { CLOCK } from "../../brain/rl/compassEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const TWO = [881421, 881422];
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL), AUD = C.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS)));

console.log("flyGainSetOff-selfcheck -- the set-off round (the corrected tally split at the turn): the numbers, the tally, the flying, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    const blk = (v, n, a) => v.length === n && v.every((x, k) => x === a + 7919 * k);
    ok("!! J1 and J2 1,200 lives from 450000001 and 460000001, + 7919 k; the scoping lives the way-home round's", blk(C.J1, 1200, 450000001) && blk(C.J2, 1200, 460000001) && C.SETS[1] === C.J1 && C.SETS[2] === C.J2 && J(C.SCOPING) === J(WH.SCOPING));
    const earlier = [A.AUDIT, A.HELD_C, A.FRESH, G.DEV, TT.HELD_A, TT.HELD_B, TW.DEV, TW.HELD_A, TW.HELD_B, LS.LIVES, LC.LIVES, CT.LIVES, FS.FRESH, H.AUDIT, HO.AUDIT, CO.AUDIT, MU.AUDIT, MM.AUDIT, MO.AUDIT, RA.AUDIT, RA.SCOPING,
        PG.SET_1, PG.SET_2, ...LF.FRESH, FP.G1, FP.G2, GC.G3, GC.G4, HC.G5, HC.G6, HC.SCOPING, WH.G7, WH.G8, WH.SCOPING, GT.DEV, GT.H1, GT.H2, GT.SCOPING, TWO];
    const all = new Set(earlier.flat()), mine = [...C.J1, ...C.J2], clash = mine.filter((x) => all.has(x));
    ok("!! NONE OF ANY EARLIER FLY ROUND'S LIVES (the gated round's and every scoping set among them), nor of each other's, nor the gate's own", clash.length === 0 && new Set(mine).size === 2400 && earlier.length === 46, clash.slice(0, 3).join(", "));
    ok("!! the ways OWN (0, 0), CORR (2, 2), BEFORE (2, 0), AFTER (0, 2); tau 175; the distance at 1,100; the seed 20261210; the tie 3; the recheck 50; the words; the file",
        J(C.WAYS) === J({ own: [0, 0], corr: [2, 2], before: [2, 0], after: [0, 2] }) && C.TAU === 175 && C.AT === 1100 && C.SEED === 20261210 && C.TIE === 3 && C.RECHECK === 50 && C.AUDIT_SHA256 === PG.AUDIT_SHA256 &&
        J(C.WORDS.S1) === J(["CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FULL CORRECTION", "CORRECTING ONLY AFTER THE TURN FINDS HOME WORSE THAN THE FULL CORRECTION", "CANNOT BE TOLD"]) &&
        J(C.WORDS.S2) === J(["CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S OWN", "CORRECTING ONLY AFTER THE TURN FINDS HOME WORSE THAN THE FLY'S OWN", "CANNOT BE TOLD"]) &&
        C.RESULTS === "brain/flyGainSetOffRound.jsonl" && C.ARMS.length * C.SEEDS.length === 48);
    const note = src("brain/FLY_GAIN_SET_OFF_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the ways, the lives, the stream, the words, the expectations", /\*\*OWN\*\* \(0, 0\)/.test(note) && /\*\*CORR\*\* \(2, 2\)/.test(note) && /\*\*BEFORE\*\* \(2, 0\); \*\*AFTER\*\* \(0, 2\)\. Tau 175/.test(note) &&
        /\*\*J1\*\* = 450000001 \+ 7919 k and \*\*J2\*\* = 460000001 \+ 7919 k, k < 1,200/.test(note) && /mulberry32 seed 20261210, one stream: S1 on J1, S1 on J2, S2 on J1, S2 on J2/.test(note) &&
        /\*\*S1: AFTER less CORR\.\*\* \*\*CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FULL CORRECTION\*\* if BETTER on both/.test(note) && /\*\*S2: AFTER less OWN\.\*\* \*\*CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S OWN\*\*/.test(note) &&
        /S1 BETTER on both sets: 55/.test(note) && /S1 WORSE on both: 10/.test(note) && /S2 BETTER on both: 85/.test(note) && /the HIGH half's AFTER gain within 0\.02 of 0 on both sets, 65/.test(note) && /BEFORE above AFTER's on both sets, 80/.test(note));
});

const c4 = N.committedOf("HOME16", 4, F), inner = () => T.flyOf("HOMEP", 4, c4.weights), home = (fly, L) => C.lifeOf(fly, L).home;
console.log("\n2. THE TALLY (brain/rl/splitTally.mjs, on the gate's own lives)");
section(() => {
    const end = (fly, L) => { const env = new TypedHomeEnv("type"); let o = env.reset(L), done = false; while (!done) { const r = env.step(fly.act(o)); o = r.obs; done = r.done; } return [env.score(), fly.hx, fly.hy]; };
    ok("!! (0, 0) IS THE OWN TALLY AND (2, 2) THE CORRECTED, to the bit: the home and the home vector at the life's end, on both of the gate's lives",
        TWO.every((L) => J(end(new SplitTally(inner(), 0, 0, 175), L)) === J(end(new HomingFly(inner()), L)) && J(end(new SplitTally(inner(), 2, 2, 175), L)) === J(end(new CorrectingTally(inner(), 2, 175), L))));
    // written separately: a corrected tally whose g is set by hand on the first tick whose observation's clock reads 1,000
    const byHand = (g0, g1) => { const f = new CorrectingTally(inner(), g0, 175), a = f.act.bind(f); f.act = (o) => { if (o[CLOCK] === 1000) f.g = g1; return a(o); }; return f; };
    const pairs = TWO.map((L) => [end(new SplitTally(inner(), 2, 0, 175), L), end(byHand(2, 0), L), end(new SplitTally(inner(), 0, 2, 175), L), end(byHand(0, 2), L)]);
    ok("!! BEFORE (2, 0) AND AFTER (0, 2) ARE A CORRECTED TALLY WHOSE g IS CHANGED BY HAND AT THE TURN, to the bit", pairs.every(([b, bh, a, ah]) => J(b) === J(bh) && J(a) === J(ah)), J(pairs.map((p) => p.map((x) => x[0]))));
    ok("!! and each is neither the own nor the corrected on these lives (the split is felt both sides of the turn)", pairs.every(([b, , a], i) => { const o = end(new HomingFly(inner()), TWO[i]), cr = end(new CorrectingTally(inner(), 2, 175), TWO[i]); return J(b) !== J(o) && J(b) !== J(cr) && J(a) !== J(o) && J(a) !== J(cr); }));
    const refuses = (f) => { try { f(); return false; } catch { return true; } };
    ok("a negative g or a tau of 0 is refused", refuses(() => new SplitTally(inner(), -1, 2, 175)) && refuses(() => new SplitTally(inner(), 2, -0.5, 175)) && refuses(() => new SplitTally(inner(), 2, 2, 0)));
});

console.log("\n3. THE FLYING (on the gate's own lives)");
section(() => {
    const r = C.flyOne("HOME16", 4, 1, F, TWO, null), m = PG.flySet("HOME16", 4, 1, F, TWO, null), wh = WH.flyWay("HOME16", 4, 1, F, TWO, null);
    ok("!! OWN AND CORR ARE THE MANY-LIVES ROUND'S FLIGHT, to the bit; its committed weights; no tie when not asked", J([r.own, r.corr]) === J([m.own, m.corr]) && r.weightsHash === c4.weightsHash && r.tie === undefined && r.kind === "fly" && r.set === 1);
    ok("!! THE DISTANCE AT 1,100 OVER THE TURN'S is the way-home round's, both ways", J(r.ownD) === J(wh.ownD.map((d) => d[1])) && J(r.corrD) === J(wh.corrD.map((d) => d[1])), J([r.ownD, wh.ownD]));
    ok("!! BEFORE AND AFTER are the split tally's (2, 0) and (0, 2)", J(r.before) === J(TWO.map((L) => home(new SplitTally(inner(), 2, 0, 175), L))) && J(r.after) === J(TWO.map((L) => home(new SplitTally(inner(), 0, 2, 175), L))));
    ok("by default the set's lives and, on J1 only, the audit's first 3 tie lives", C.flyOne.toString().includes("lives = SETS[k], tie = k === 1 ? A.HELD_C.slice(0, TIE) : null"));
});

const H4 = (arm, s) => N.committedOf(arm, s, F).weightsHash, clip = (v) => Math.min(1, Math.max(0, v)), W = ["own", "corr", "before", "after"];
// records made here: per set a life's base; each fly's own home about it, each other way the own plus its planted difference, with noise; on J1 the audit's own tie homes
function recordsOf(plants, seed) {
    const g = M.mulberry32(seed), out = [];
    for (const k of [1, 2]) { const base = Array.from({ length: 1200 }, () => 0.1 + 0.8 * g()), p = plants[k - 1];
        for (const arm of C.ARMS) for (const s of C.SEEDS) { const r = { kind: "fly", arm, s, set: k, weightsHash: H4(arm, s) }; r.own = base.map((b) => clip(b + 0.2 * (g() - 0.5)));
            for (const w of ["corr", "before", "after"]) r[w] = r.own.map((o) => clip(o + p[w] + 0.2 * (g() - 0.5)));
            for (const w of W) r[w + "D"] = base.map(() => Number((0.3 + g()).toFixed(4)));
            if (k === 1) { const a = AUD.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s); r.tie = { own: a.held.ownType.slice(0, 3), corr: a.held.corrType.slice(0, 3) }; }
            out.push(r); } }
    const f = out.find((r) => r.arm === "HOMEP" && r.s === 1 && r.set === 1), re = { kind: "recheck", arm: "HOMEP", s: 1, set: 1, weightsHash: f.weightsHash };
    for (const w of W) { re[w] = f[w].slice(0, 50); re[w + "D"] = f[w + "D"].slice(0, 50); }
    out.push(re); return out;
}
const P = (corr, before, after) => ({ corr, before, after }), BETTER = recordsOf([P(0.01, -0.02, 0.04), P(0.01, -0.02, 0.04)], 61);

console.log("\n4. THE RECORDS (made here, differences planted)");
section(() => {
    ok("!! the made records pass the checks: the audit's file, 48 flies on both sets once each, committed weights, homes and distances four ways, the tie, the recheck the same", C.checkRecords(BETTER, ALL, AUD).length === 0, C.checkRecords(BETTER, ALL, AUD).slice(0, 3).join("; "));
    const Rb = C.reading(BETTER, ALL, AUD), Rw = C.reading(recordsOf([P(0.04, 0, 0.01), P(0.04, 0, 0.01)], 62), ALL, AUD), R1 = C.reading(recordsOf([P(0.01, 0, 0.04), P(0.01, 0, 0.01)], 63), ALL, AUD);
    const Rk = C.reading(recordsOf([P(0.01, 0, -0.03), P(0.01, 0, -0.03)], 64), ALL, AUD);
    const show = (R) => [R.S1.map((s) => [s.mean.toFixed(3), s.word]), R.S2.map((s) => [s.mean.toFixed(3), s.word]), R.s1, R.s2];
    ok("!! THE PLANTED DIFFERENCES: AFTER above CORR on both sets S1 BETTER (and above OWN, S2 BETTER); below CORR on both S1 WORSE (still above OWN, S2 BETTER); above on one set only CANNOT BE TOLD; below OWN on both S2 WORSE",
        Rb.s1 === 0 && Rb.s2 === 0 && Rw.s1 === 1 && Rw.s2 === 0 && R1.s1 === 2 && R1.S1[0].word === 0 && R1.S1[1].word === 2 && Rk.s1 === 1 && Rk.s2 === 1, J([Rb, Rw, R1, Rk].map(show)));
    ok("!! the pair's word only if both sets give it", C.pairWord({ word: 0 }, { word: 0 }) === 0 && C.pairWord({ word: 1 }, { word: 1 }) === 1 && C.pairWord({ word: 0 }, { word: 1 }) === 2 && C.pairWord({ word: 0 }, { word: 2 }) === 2 && C.pairWord({ word: 2 }, { word: 2 }) === 2);
    const rng = M.mulberry32(C.SEED), d = (k, f) => C.lifeMeans(BETTER, k, f), ac = (r, l) => r.after[l] - r.corr[l], ao = (r, l) => r.after[l] - r.own[l];
    const want = [d(1, ac), d(2, ac), d(1, ao), d(2, ao)].map((v) => ({ ...M.tTest(v), ...M.bootstrap(v, rng) }));
    ok("!! THE RULE AND THE STREAM: each set's t and the many-lives bootstrap, seed 20261210, S1 J1, S1 J2, S2 J1, S2 J2; the word the many-lives rule's", [...Rb.S1, ...Rb.S2].every((s, i) => s.t === want[i].t && s.lo === want[i].lo && s.hi === want[i].hi && s.word === M.wordOf(want[i]).word));
    const u = BETTER.filter((r) => r.kind === "fly" && r.set === 2);
    ok("!! a life's difference is its mean over the 48 flies", Math.abs(d(2, ac)[77] - mean(u.map((r) => r.after[77] - r.corr[77]))) < 1e-15 && u.length === 48);
    const ds = Rb.desc[1], own = C.lifeMeans(BETTER, 2, (r, l) => r.own[l]), cut = [...own].sort((a, b) => a - b)[600], I = own.map((_, i) => i).filter((i) => own[i] >= cut), L = own.map((_, i) => i).filter((i) => own[i] < cut);
    const gB = C.lifeMeans(BETTER, 2, (r, l) => r.before[l] - r.own[l]), eA = C.lifeMeans(BETTER, 2, (r, l) => r.ownD[l] - r.afterD[l]);
    ok("!! DESCRIBED: each way's gain; the halves (the median of the 48-fly own home, a tie HIGH), BEFORE's gain and AFTER's E100 (OWN's distance less AFTER's) -- equal to a re-computation",
        Math.abs(ds.gain.after - mean(d(2, ao))) < 1e-12 && Math.abs(ds.hi.gain.before - mean(I.map((i) => gB[i]))) < 1e-12 && Math.abs(ds.lo.e100.after - mean(L.map((i) => eA[i]))) < 1e-12 && ds.hi.n === I.length && ds.lo.n + ds.hi.n === 1200 &&
        ds.hi.gain.own === 0 && Math.abs(ds.beforeT - M.tTest(gB).t) < 1e-12);
    const LL = C.readingLines(Rb);
    ok("readingLines prints the checks, four calls, what is described, and the two words", LL.length === 13 && /^the checks hold/.test(LL[0]) && /^  S1 AFTER less CORR on J1: mean/.test(LL[1]) && /^  S2 AFTER less OWN on J2: mean/.test(LL[4]) &&
        /described J2 HIGH \(\d+\): gain CORR/.test(LL[10]) && LL.at(-2) === "-> S1: CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FULL CORRECTION" && LL.at(-1) === "-> S2: CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S OWN", J(LL.slice(5, 7)));
    const bad = (f, aud = AUD) => { const v = JSON.parse(J(BETTER)); f(v); return C.checkRecords(v, ALL, aud); }, at = (v, a, s, k) => v.find((r) => r.kind === "fly" && r.arm === a && r.s === s && r.set === k);
    const cases = [["a fly missing on J2", (v) => v.splice(v.indexOf(at(v, "HOME16", 4, 2)), 1), /HOME16 draw 4 on J2 is there 0 times/], ["a fly twice", (v) => v.push(at(v, "COURSE64", 2, 1)), /COURSE64 draw 2 on J1 is there 2 times/],
        ["another fly's weights", (v) => { at(v, "H16BYC", 7, 2).weightsHash = at(v, "HOMEP", 7, 2).weightsHash; }, /H16BYC draw 7 on J2 is not its arm's committed weights/], ["an AFTER home above 1", (v) => { at(v, "HOMEP", 9, 1).after[3] = 1.01; }, /HOMEP draw 9 on J1 does not hold a home/],
        ["1,199 BEFORE lives", (v) => { at(v, "HOMEP", 5, 2).before.pop(); }, /HOMEP draw 5 on J2 does not hold a home/], ["a negative distance", (v) => { at(v, "HOME16", 6, 1).beforeD[8] = -0.1; }, /HOME16 draw 6 on J1 does not hold a distance/],
        ["no AFTER distances", (v) => { delete at(v, "HOME16", 2, 2).afterD; }, /HOME16 draw 2 on J2 does not hold a distance/], ["a tie that differs", (v) => { at(v, "COURSE64", 3, 1).tie.corr[1] += 1e-9; }, /COURSE64 draw 3 on J1: its tie lives are not the audit's/],
        ["no tie on J1", (v) => { delete at(v, "COURSE64", 5, 1).tie; }, /COURSE64 draw 5 on J1: its tie lives/], ["a tie on J2", (v) => { at(v, "COURSE64", 5, 2).tie = at(v, "COURSE64", 5, 1).tie; }, /carries a tie, which only J1 does/],
        ["no recheck", (v) => v.splice(v.findIndex((r) => r.kind === "recheck"), 1), /flown a second time/], ["a recheck that differs", (v) => { v.find((r) => r.kind === "recheck").afterD[49] += 1e-4; }, /flown a second time/],
        ["a set 3", (v) => { at(v, "HOMEP", 3, 2).set = 3; }, /HOMEP draw 3 on J3 is not a registered fly/], ["a record of no kind", (v) => v.push({ kind: "tdraw" }), /a record of no registered kind/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([n]) => n);
    ok(`!! each of ${cases.length} broken sets is refused by name`, f2.length === 0, f2.join(", "));
    ok("!! the audit's file not the one committed, or a committed file the flights rest on not passing: refused, the reading null", /^the audit's results file is not the one committed/.test(bad(() => {}, { ...AUD, sha256: "0".repeat(64) })[0] || "") &&
        /^a committed file the flights rest on does not pass/.test(C.checkRecords(BETTER, { ...ALL, [N.FILES.trained]: { sha256: "0".repeat(64), lines: ALL[N.FILES.trained].lines } }, AUD)[0] || "") && C.reading(BETTER, ALL, { ...AUD, sha256: "x" }).S1 === null);
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K, recheck -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) &&
        J(C.parseArgs(["job", "HOME16", "3", "2"])) === J({ cmd: "job", arm: "HOME16", s: 3, k: 2 }) && J(C.parseArgs(["recheck"])) === J({ cmd: "recheck" }) && J(C.parseArgs(["read"])) === J({ cmd: "read" }) &&
        [["held"], ["job", "HOME16", "3", "3"], ["job", "HOME16", "13", "1"], ["bogus"], [], ["read", "x"], ["run", "--jobs", "0"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainSetOff.mjs");
    ok("!! the command is this round's: every fly on J1 and J2, HOMEP draw 1 a second time on J1's first 50 without its tie, the audit's file read, no score printed",
        /FP\.flyOne\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) && /FP\.flyOne\("HOMEP", FP\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), FP\.J1\.slice\(0, FP\.RECHECK\), null\)/.test(c) &&
        /FP\.reading\(linesOf\(\), allFiles\(\), FP\.fileOf\(fs\.readFileSync\(path\.join\(ENG, A\.RESULTS\)\)\)\)/.test(c) && /import \* as FP from "\.\/flyGainSetOff\.mjs"/.test(c) && /no score is printed/.test(c) &&
        /for \(const k of \[1, 2\]\) for \(const arm of FP\.ARMS\) for \(const s of FP\.SEEDS\)/.test(c) && !/flyGainWayHome/.test(c));
    const me = src("tools/ship/flyGainSetOff-selfcheck.mjs"), MARK = "// ==" + "= THE VERDICT", parts = me.split(MARK), pre = parts[0];
    const callsOf = (txt, fn) => [...txt.matchAll(new RegExp(`C\\.${fn}\\(`, "g"))].map((m) => { let i = m.index + m[0].length, d = 1; for (; i < txt.length && d > 0; i++) d += txt[i] === "(" ? 1 : txt[i] === ")" ? -1 : 0; return txt.slice(m.index + m[0].length, i - 1); });
    const calls = callsOf(pre, "flyOne").filter((x) => !/^\(|lives = /.test(x)), reads = [...pre.matchAll(/path\.join\(ENG, (C\.\w+)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE FLIES ONLY ITS OWN LIVES, READS NO RECORD OF THE ROUND'S, and starts no process", parts.length === 2 && calls.length === 1 && calls.every((x) => /TWO/.test(x)) && reads.length === 0 && !/import[^;]*child_process/.test(me), J([calls, reads.map((m) => m[1])]));
    const pcalls = callsOf(parts[1] || "", "flyOne");
    ok("!! AFTER THE VERDICT'S MARKER THE GATE FLIES THREE LIVES: two re-flights, each on a slice of at most two lives, no tie", pcalls.length === 2 && pcalls.every((x) => /\.slice\(0, [12]\), null$/.test(x)), J(pcalls));
});

// === THE VERDICT (brain/FLY_GAIN_SET_OFF_WIP.md section 7): the only flights of J1's and J2's lives and reads of the round's records are below this line
console.log("\n6. THE VERDICT (the committed records, as read in the note's section 7)");
section(() => {
    const RF = C.fileOf(fs.readFileSync(path.join(ENG, C.RESULTS)));
    ok("!! the round's file is the one committed unread and read once: 97 records", RF.sha256 === "11040ccad322b273737000a35355bb9ecb93418268f775cb32da110d7cacf0d5" && RF.lines.length === 97, RF.sha256.slice(0, 16));
    const R = C.reading(RF.lines, ALL, AUD), LL = C.readingLines(R);
    ok("!! the checks hold on it", R.checks.length === 0, R.checks.slice(0, 2).join("; "));
    const want = ["  S1 AFTER less CORR on J1: mean +0.0119, sd 0.2101, t 1.97, p 4.956e-2 CANNOT | 99% [-0.0036, +0.0278] CANNOT: CANNOT",
        "  S1 AFTER less CORR on J2: mean -0.0022, sd 0.2186, t -0.35, p 7.276e-1 CANNOT | 99% [-0.0184, +0.0140] CANNOT: CANNOT",
        "  S2 AFTER less OWN on J1: mean +0.0368, sd 0.1382, t 9.22, p 1.347e-19 BETTER | 99% [+0.0265, +0.0471] BETTER: BETTER",
        "  S2 AFTER less OWN on J2: mean +0.0328, sd 0.1328, t 8.55, p 3.580e-17 BETTER | 99% [+0.0230, +0.0427] BETTER: BETTER",
        "      described J1: gain over OWN CORR +0.0248, BEFORE -0.0198, AFTER +0.0368 (BEFORE's t -3.22)",
        "      described J1 LOW (600): gain CORR +0.1345, BEFORE +0.0539, AFTER +0.0800; E100 CORR +0.0867, BEFORE +0.0511, AFTER +0.0275",
        "      described J1 HIGH (600): gain CORR -0.0849, BEFORE -0.0935, AFTER -0.0065; E100 CORR -0.0640, BEFORE -0.0694, AFTER -0.0083",
        "      described J2: gain over OWN CORR +0.0350, BEFORE -0.0075, AFTER +0.0328 (BEFORE's t -1.20)",
        "      described J2 LOW (600): gain CORR +0.1519, BEFORE +0.0732, AFTER +0.0714; E100 CORR +0.0849, BEFORE +0.0425, AFTER +0.0280",
        "      described J2 HIGH (600): gain CORR -0.0819, BEFORE -0.0882, AFTER -0.0058; E100 CORR -0.0970, BEFORE -0.0897, AFTER -0.0089",
        "-> S1: CANNOT BE TOLD",
        "-> S2: CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S OWN"];
    ok("!! THE READING IS THE NOTE'S: S1 CANNOT BE TOLD on both sets; S2 BETTER on both", J(LL.slice(1)) === J(want) && R.s1 === 2 && R.s2 === 0, J(LL.slice(1).filter((l, i) => l !== want[i])));
    const note = src("brain/FLY_GAIN_SET_OFF_WIP.md").replace(/\s+/g, " ");
    ok("the note's section 7 says it: the hash, the commit, the two starts, the words, S1's missed expectation", /## 7\. The result/.test(note) && note.includes("sha256 11040ccad322b273737000a35355bb9ecb93418268f775cb32da110d7cacf0d5") &&
        /committed unread at 9af3410eb/.test(note) && /\*\*two starts\*\*/.test(note) && /\*\*S1: CANNOT BE TOLD\. S2: CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S OWN\.\*\*/.test(note) &&
        /S1 BETTER on both sets, 55: \*\*did not come\*\*/.test(note) && /\*\*What it does not mean\*\*/.test(note));
    const a = C.flyOne("HOMEP", 1, 1, F, C.J1.slice(0, 2), null), b = C.flyOne("H16BYC", 12, 2, F, C.J2.slice(0, 1), null);
    const ra = RF.lines.find((r) => r.kind === "fly" && r.arm === "HOMEP" && r.s === 1 && r.set === 1), rb = RF.lines.find((r) => r.kind === "fly" && r.arm === "H16BYC" && r.s === 12 && r.set === 2);
    const keys = W.flatMap((w) => [w, w + "D"]), cut = (r, n) => keys.map((k) => r[k].slice(0, n));
    ok("!! FLOWN AGAIN TO THE BIT: HOMEP draw 1's first two lives of J1 (before the restart) and H16BYC draw 12's first of J2 (after it) are the committed homes and distances all four ways", J(keys.map((k) => a[k])) === J(cut(ra, 2)) && J(keys.map((k) => b[k])) === J(cut(rb, 1)) &&
        a.weightsHash === ra.weightsHash && b.weightsHash === rb.weightsHash, J([a.after, ra.after.slice(0, 2), b.after, rb.after.slice(0, 1)]));
});

console.log(`\nflyGainSetOff-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
