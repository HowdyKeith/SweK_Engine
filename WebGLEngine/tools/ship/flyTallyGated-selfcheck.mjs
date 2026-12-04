// WebGLEngine/tools/ship/flyTallyGated-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyTallyGated-selfcheck.mjs      (about a minute; IT NEVER RUNS THE ROUND -- before the verdict it flies two lives of its own, reads no record of DEV's or
// HELD's, and starts no process)
//
// THE GATE OF THE GATED-TALLY ROUND (registered in brain/FLY_TALLY_GATED_WIP.md before brain/rl/gatedTally.mjs, tools/ship/flyTallyGated.mjs and tools/ship/takeFlyTallyGated.mjs
// existed): a tally that keeps both and falls back to the fly's own when they disagree at the turn -- does it improve on the correction?
//
//   1  THE ROUND'S NUMBERS      DEV, H1, H2 and the scoping lives (none of any earlier fly round's), the grid, the seed, the words; the registration says the same
//   2  THE TALLY                the gated tally at pi is the corrected tally and below 0 the own, to the bit; its disagreement an independent re-computation's; the switch at D
//   3  THE FLYING               a HELD fly's own and corrected ways are the many-lives round's flight to the bit; a DEV fly's means the gated tally's on its lives
//   4  THE CHOOSING             the highest 48-fly mean, a tie to the larger D; pi ends the round
//   5  THE RECORDS              made here, differences planted: better, worse, one set only, each for K1 and K2; the stream; the broken sets refused
//   6  THE COMMAND              it is this round's; before the verdict no flight of DEV's or HELD's lives, no read of their records; after it, three lives and no DEV setting
//   7  THE VERDICT              both files' hashes and counts; the reading pinned line for line; the note's section 7; three lives flown again to the bit
// SABOTAGE LOG (2026-12-03) -- byte-safe runner, this gate alone, rows red: T1 H2 on the next block 1 | T2 the switch at or above D 1 | T3 the switch decided again every tick 2 |
//   T4 the own vector not integrated after the turn 1 | T5 the switch shows the corrected anyway 1 | T6 the disagreement against the reversed own 2 | T7 a tie to the smaller D 1 |
//   T8 pi left out of the grid 2 | T9 K1 the corrected less the gated 3 | T10 the stream K2 first 1 | T11 one set's word enough 2 | T12 the seed moved 1 | T13 the D unchecked 1 |
//   T14 pi not refused 1 | T15 the weights unchecked 1 | T16 the recheck's gated not compared 1 | T17 the corrected tally at tau 250 3 | T18 the command flies HELD at pi 1 |
//   T19 a HELD life flown before the verdict 1 | T20 an expectation moved 1. Restored, sha256 all identical.
// THE VERDICT'S SABOTAGES (2026-12-04) -- same runner, this gate alone, rows red: V1 a home in one HELD record moved in the last place 1 (the hash) | V2 the bootstrap seed moved 2 |
//   V3 the corrected tally at tau 250 4 | V4 the HIGH half's tie to LOW 2 | V5 the note's K1 word IMPROVES 1 | V6 the note names another commit 1 | V7 the note hides K1's miss 1 |
//   V8 the second re-flight on H1's lives 1 | V9 a third life flown after the marker 2 | V10 K2's word read from K1's sets 2. V1-V9 restored by the runner; the container restarted
//   during V10, which was left in place, restored from git and run again alone (restored, sha256 all identical).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyTallyGated.mjs";
import * as WH from "./flyGainWayHome.mjs";
import { GatedTally } from "../../brain/rl/gatedTally.mjs";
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

import { CLOCK, wrap } from "../../brain/rl/compassEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const TWO = [881411, 881412];
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL);

console.log("flyTallyGated-selfcheck -- the gated-tally round (keep both tallies, fall back to the own when they disagree): the numbers, the tally, the flying, the choosing, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    const blk = (v, n, a) => v.length === n && v.every((x, k) => x === a + 7919 * k);
    ok("!! DEV 200 lives from 420000001, H1 and H2 1,200 from 430000001 and 440000001, the scoping 150 from 410000001, each + 7919 k", blk(C.DEV, 200, 420000001) && blk(C.H1, 1200, 430000001) && blk(C.H2, 1200, 440000001) && blk(C.SCOPING, 150, 410000001) && C.SETS[1] === C.H1 && C.SETS[2] === C.H2);
    const earlier = [A.AUDIT, A.HELD_C, A.FRESH, G.DEV, TT.HELD_A, TT.HELD_B, TW.DEV, TW.HELD_A, TW.HELD_B, LS.LIVES, LC.LIVES, CT.LIVES, FS.FRESH, H.AUDIT, HO.AUDIT, CO.AUDIT, MU.AUDIT, MM.AUDIT, MO.AUDIT, RA.AUDIT, RA.SCOPING, PG.SET_1, PG.SET_2, ...LF.FRESH, FP.G1, FP.G2, GC.G3, GC.G4, HC.G5, HC.G6, HC.SCOPING, WH.G7, WH.G8, WH.SCOPING, TWO];
    const all = new Set(earlier.flat()), mine = [...C.DEV, ...C.H1, ...C.H2, ...C.SCOPING], clash = mine.filter((x) => all.has(x));
    ok("!! NONE OF ANY EARLIER FLY ROUND'S LIVES (the way-home round's and every scoping set among them), nor of each other's, nor the gate's own", clash.length === 0 && new Set(mine).size === 2750 && earlier.length === 42, clash.slice(0, 3).join(", "));
    ok("!! the grid 0.3, 0.45, 0.6, 0.8, 1.1 and pi; g 2, tau 175; the seed 20261209; the recheck 50; the words; the files", J(C.GRID) === J([0.3, 0.45, 0.6, 0.8, 1.1, Math.PI]) && C.G === 2 && C.TAU === 175 && C.SEED === 20261209 && C.RECHECK === 50 &&
        J(C.WORDS.K1) === J(["THE GATE IMPROVES ON THE CORRECTION", "THE GATE COSTS", "CANNOT BE TOLD"]) && J(C.WORDS.K2) === J(["THE GATED TALLY FINDS HOME BETTER THAN THE FLY'S OWN", "THE GATED TALLY FINDS HOME WORSE THAN THE FLY'S OWN", "CANNOT BE TOLD"]) &&
        C.WORDS.NOTHING === "THE GATE FINDS NOTHING ON DEV" && C.DEV_RESULTS === "brain/flyTallyGatedDev.jsonl" && C.RESULTS === "brain/flyTallyGatedRound.jsonl" && C.ARMS.length * C.SEEDS.length === 48);
    const note = src("brain/FLY_TALLY_GATED_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the lives, the grid, the tie rule, the stream, the words, the expectations", /\*\*DEV: 200 lives, 420000001 \+ 7919 k\.\*\* \*\*HELD: two sets of 1,200, H1 = 430000001 \+ 7919 k and H2 = 440000001 \+ 7919 k\.\*\*/.test(note) &&
        /On SCOPING lives \(410000001 \+ 7919 k, k < 150; none of any fly round's, and never to be one\)/.test(note) && /from \*\*0\.3, 0\.45, 0\.6, 0\.8, 1\.1, and pi\*\* by the 48-fly mean home of the gated tally on DEV; a tie to the larger D/.test(note) &&
        /mulberry32 seed 20261209, one stream: K1 on H1, K1 on H2, K2 on H1, K2 on H2/.test(note) && /\*\*THE GATE IMPROVES ON THE CORRECTION\*\* if BETTER on both sets/.test(note) &&
        /DEV chooses a D below pi: 85/.test(note) && /K1 BETTER on both sets: 55/.test(note) && /K2 BETTER on both: 70/.test(note));
});

const home = (fly, seed) => C.lifeHome(fly, seed);
console.log("\n2. THE TALLY (brain/rl/gatedTally.mjs, on the gate's own lives)");
section(() => {
    const c = N.committedOf("HOME16", 4, F), inner = () => T.flyOf("HOMEP", 4, c.weights);
    ok("!! AT PI IT IS THE CORRECTED TALLY, BELOW 0 THE OWN, to the bit, on both of the gate's lives", TWO.every((L) => home(new GatedTally(inner(), 2, 175, Math.PI), L) === home(new CorrectingTally(inner(), 2, 175), L) && home(new GatedTally(inner(), 2, 175, -1), L) === home(new HomingFly(inner()), L)));
    // written separately: the two tallies flown on their own to the observation at tick 1,000, their vectors read there
    const at = (fly, seed) => { const env = new TypedHomeEnv("type"); let o = env.reset(seed); while (o[CLOCK] < 1000) { const r = env.step(fly.act(o)); o = r.obs; } return Math.atan2(fly.hy, fly.hx); };
    const want = TWO.map((L) => Math.abs(wrap(at(new CorrectingTally(inner(), 2, 175), L) - at(new HomingFly(inner()), L))));
    const got = TWO.map((L) => { const g = new GatedTally(inner(), 2, 175, 0.6); home(g, L); return g.disagree; });
    ok("!! THE DISAGREEMENT: the angle between the corrected and the own vector at the first tick from HOME_AT -- equal to the two tallies flown on their own and read there", want.every((x, i) => x === got[i]) && want.every((x) => x > 0), J([want, got]));
    const sw = (D) => { const g = new GatedTally(inner(), 2, 175, D); home(g, TWO[0]); return g.useOwn; };
    ok("!! THE SWITCH: the own when the disagreement is more than D, the corrected when it is not (D just under, at, and just over it)", sw(want[0] - 1e-12) === true && sw(want[0]) === false && sw(want[0] + 1e-12) === false);
    ok("the gated tally's switch and disagreement start again each life", (() => { const g = new GatedTally(inner(), 2, 175, 0.6); home(g, TWO[0]); const d0 = g.disagree; home(g, TWO[1]); return g.disagree === got[1] && d0 === got[0]; })());
});

console.log("\n3. THE FLYING (on the gate's own lives)");
section(() => {
    const r = C.heldOne("HOME16", 4, 1, F, 0.6, TWO), m = PG.flySet("HOME16", 4, 1, F, TWO, null);
    ok("!! A HELD FLY'S OWN AND CORRECTED WAYS ARE THE MANY-LIVES ROUND'S FLIGHT, to the bit; its committed weights; its D", J([r.own, r.corr]) === J([m.own, m.corr]) && r.weightsHash === N.committedOf("HOME16", 4, F).weightsHash && r.D === 0.6 && r.gated.length === 2 && r.switched.every((x) => x === 0 || x === 1));
    const c = N.committedOf("HOME16", 4, F), inner = () => T.flyOf("HOMEP", 4, c.weights), dv = C.devOne("HOME16", 4, F, TWO);
    const want = C.GRID.map((D) => mean(TWO.map((L) => home(new GatedTally(inner(), 2, 175, D), L)))), wsw = C.GRID.map((D) => mean(TWO.map((L) => { const g = new GatedTally(inner(), 2, 175, D); home(g, L); return g.useOwn ? 1 : 0; })));
    ok("!! A DEV FLY'S MEANS: the gated tally's mean home at every setting, and the share switched -- equal to a re-computation", J(dv.means) === J(want) && J(dv.switched) === J(wsw) && dv.means.at(-1) === mean(m.corr), J([dv.means, want]));
    ok("by default DEV on DEV's lives, HELD on the set's", C.devOne.toString().includes("lives = DEV") && C.heldOne.toString().includes("lives = SETS[k]"));
});

const H4 = (arm, s) => N.committedOf(arm, s, F).weightsHash, clip = (v) => Math.min(1, Math.max(0, v));
const devOf = (bump, seed = 41) => { const g = M.mulberry32(seed); return C.ARMS.flatMap((arm) => C.SEEDS.map((s) => ({ kind: "dev", arm, s, weightsHash: H4(arm, s), means: C.GRID.map((_, i) => clip(0.6 + bump[i] + 0.02 * (g() - 0.5))), switched: C.GRID.map((_, i) => (i === 5 ? 0 : 0.5 - 0.08 * i)) }))); };
const DEV_AT = (i) => devOf(C.GRID.map((_, j) => (j === i ? 0.05 : 0)));

console.log("\n4. THE CHOOSING (made DEV records)");
section(() => {
    ok("!! the made DEV records pass DEV's checks", C.checkDev(DEV_AT(2), ALL).length === 0, C.checkDev(DEV_AT(2), ALL).slice(0, 2).join("; "));
    ok("!! THE HIGHEST 48-FLY MEAN CHOOSES: a bump at each setting chooses that setting", C.GRID.every((D, i) => C.choose(DEV_AT(i)).D === D));
    const tie = C.ARMS.flatMap((arm) => C.SEEDS.map((s) => ({ kind: "dev", arm, s, weightsHash: H4(arm, s), means: [0.6, 0.6, 0.7, 0.7, 0.6, 0.6], switched: [0, 0, 0, 0, 0, 0] })));
    ok("!! a tie goes to the larger D", C.choose(tie).D === 0.8);
    const badDev = (f) => { const v = JSON.parse(J(DEV_AT(2))); f(v); return C.checkDev(v, ALL); };
    const cases = [["a fly missing", (v) => v.pop(), /is there 0 times/], ["another fly's weights", (v) => { v[3].weightsHash = v[4].weightsHash; }, /not its arm's committed weights/], ["a mean above 1", (v) => { v[7].means[2] = 1.2; }, /a mean home and a share for every setting/],
        ["five settings", (v) => { v[9].switched.pop(); }, /a mean home and a share for every setting/], ["a record of no kind", (v) => v.push({ kind: "fly" }), /of no registered kind/]];
    const f2 = cases.filter(([, f, re]) => !badDev(f).some((m) => re.test(m))).map(([n]) => n);
    ok(`!! each of ${cases.length} broken DEV sets is refused by name`, f2.length === 0, f2.join(", "));
});

// HELD records made here: per set a life's base; each fly's own home about it, its corrected the own plus dC, its gated the corrected plus dG, with noise; dC and dG planted per set.
function heldOf(dev, plants, seed) {
    const g = M.mulberry32(seed), D = C.choose(dev).D, out = [];
    for (const k of [1, 2]) { const base = Array.from({ length: 1200 }, () => 0.1 + 0.8 * g()), [dC, dG] = plants[k - 1];
        for (const arm of C.ARMS) for (const s of C.SEEDS) { const own = base.map((b) => clip(b + 0.2 * (g() - 0.5))), corr = own.map((o) => clip(o + dC + 0.2 * (g() - 0.5))), gated = corr.map((x) => clip(x + dG + 0.2 * (g() - 0.5)));
            out.push({ kind: "fly", arm, s, set: k, D, weightsHash: H4(arm, s), own, corr, gated, switched: base.map(() => (g() < 0.2 ? 1 : 0)) }); } }
    const f = out.find((r) => r.arm === "HOMEP" && r.s === 1 && r.set === 1);
    out.push({ kind: "recheck", arm: "HOMEP", s: 1, set: 1, D, weightsHash: f.weightsHash, own: f.own.slice(0, 50), corr: f.corr.slice(0, 50), gated: f.gated.slice(0, 50), switched: f.switched.slice(0, 50) });
    return out;
}
const DEV2 = DEV_AT(2), BETTER = heldOf(DEV2, [[0.02, 0.03], [0.02, 0.03]], 51);

console.log("\n5. THE RECORDS (made here, differences planted)");
section(() => {
    ok("!! the made HELD records pass the checks: DEV whole, 48 flies on both sets once each at DEV's D, committed weights, homes three ways and a switch, the recheck the same", C.checkRecords(BETTER, DEV2, ALL).length === 0, C.checkRecords(BETTER, DEV2, ALL).slice(0, 3).join("; "));
    const Rb = C.reading(BETTER, DEV2, ALL), Rw = C.reading(heldOf(DEV2, [[0.02, -0.03], [0.02, -0.03]], 52), DEV2, ALL), R1 = C.reading(heldOf(DEV2, [[0.02, 0.03], [0.02, 0]], 53), DEV2, ALL);
    const Rk = C.reading(heldOf(DEV2, [[-0.05, 0.03], [-0.05, 0.03]], 54), DEV2, ALL);
    const show = (R) => [R.K1.map((s) => [s.mean.toFixed(3), s.word]), R.K2.map((s) => [s.mean.toFixed(3), s.word]), R.k1, R.k2];
    ok("!! THE PLANTED DIFFERENCES: gated above corrected on both sets IMPROVES (and above own, BETTER); below on both COSTS; above on one set only CANNOT BE TOLD; above corrected but below own K1 IMPROVES and K2 WORSE",
        Rb.k1 === 0 && Rb.k2 === 0 && Rw.k1 === 1 && R1.k1 === 2 && R1.K1[0].word === 0 && R1.K1[1].word === 2 && Rk.k1 === 0 && Rk.k2 === 1, J([Rb, Rw, R1, Rk].map(show)));
    ok("!! the pair's word only if both sets give it", C.pairWord({ word: 0 }, { word: 0 }) === 0 && C.pairWord({ word: 1 }, { word: 1 }) === 1 && C.pairWord({ word: 0 }, { word: 1 }) === 2 && C.pairWord({ word: 0 }, { word: 2 }) === 2 && C.pairWord({ word: 2 }, { word: 2 }) === 2);
    const rng = M.mulberry32(C.SEED), d = (k, f) => C.lifeMeans(BETTER, k, f), gc = (r, l) => r.gated[l] - r.corr[l], go = (r, l) => r.gated[l] - r.own[l];
    const want = [d(1, gc), d(2, gc), d(1, go), d(2, go)].map((v) => ({ ...M.tTest(v), ...M.bootstrap(v, rng) }));
    ok("!! THE RULE AND THE STREAM: each set's t and the many-lives bootstrap, seed 20261209, K1 H1, K1 H2, K2 H1, K2 H2; the word the many-lives rule's", [...Rb.K1, ...Rb.K2].every((s, i) => s.t === want[i].t && s.lo === want[i].lo && s.hi === want[i].hi && s.word === M.wordOf(want[i]).word));
    const u = BETTER.filter((r) => r.kind === "fly" && r.set === 1);
    ok("!! a life's difference is its mean over the 48 flies", Math.abs(d(1, gc)[77] - mean(u.map((r) => r.gated[77] - r.corr[77]))) < 1e-15 && u.length === 48);
    const ds = Rb.desc[0], own = C.lifeMeans(BETTER, 1, (r, l) => r.own[l]), cut = [...own].sort((a, b) => a - b)[600], I = own.map((_, i) => i).filter((i) => own[i] >= cut);
    const gG = C.lifeMeans(BETTER, 1, go), lossC = C.lifeMeans(BETTER, 1, (r, l) => Math.max(0, r.own[l] - r.corr[l]));
    ok("!! DESCRIBED: the share switched; the HIGH half (the median of the 48-fly own home, a tie HIGH) its gated gain and its loss share -- equal to a re-computation", Math.abs(ds.switched - mean(u.map((r) => mean(r.switched)))) < 1e-12 &&
        Math.abs(ds.hi.gainG - mean(I.map((i) => gG[i]))) < 1e-12 && Math.abs(ds.hi.lossShareC - mean(I.map((i) => lossC[i])) / mean(I.map((i) => own[i]))) < 1e-12 && I.length >= 600);
    const bad = (f, dev = DEV2) => { const v = JSON.parse(J(BETTER)); f(v); return C.checkRecords(v, dev, ALL); }, at = (v, a, s, k) => v.find((r) => r.kind === "fly" && r.arm === a && r.s === s && r.set === k);
    const cases = [["a fly missing on H2", (v) => v.splice(v.indexOf(at(v, "HOME16", 4, 2)), 1), /HOME16 draw 4 on H2 is there 0 times/], ["a fly twice", (v) => v.push(at(v, "COURSE64", 2, 1)), /COURSE64 draw 2 on H1 is there 2 times/],
        ["another fly's weights", (v) => { at(v, "H16BYC", 7, 2).weightsHash = at(v, "HOMEP", 7, 2).weightsHash; }, /H16BYC draw 7 on H2 is not its arm's committed weights/], ["a gated home above 1", (v) => { at(v, "HOMEP", 9, 1).gated[3] = 1.01; }, /HOMEP draw 9 on H1 does not hold a home/],
        ["1,199 own lives", (v) => { at(v, "HOMEP", 5, 2).own.pop(); }, /HOMEP draw 5 on H2 does not hold a home/], ["a switch of 2", (v) => { at(v, "HOME16", 6, 1).switched[8] = 2; }, /HOME16 draw 6 on H1 does not hold a switch/],
        ["another D", (v) => { at(v, "COURSE64", 3, 2).D = 0.8; }, /COURSE64 draw 3 on H2 is not flown at DEV's D/], ["no recheck", (v) => v.splice(v.findIndex((r) => r.kind === "recheck"), 1), /flown a second time/],
        ["a recheck that differs", (v) => { v.find((r) => r.kind === "recheck").gated[49] += 1e-9; }, /flown a second time/], ["a set 3", (v) => { at(v, "HOMEP", 3, 2).set = 3; }, /HOMEP draw 3 on H3 is not a registered fly/],
        ["a record of no kind", (v) => v.push({ kind: "tdraw" }), /a record of no registered kind/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([n]) => n);
    ok(`!! each of ${cases.length} broken HELD sets is refused by name`, f2.length === 0, f2.join(", "));
    ok("!! DEV not passing, or DEV choosing pi: refused, the reading null -- and pi's refusal is the round's word", /^DEV does not pass/.test(bad(() => {}, DEV2.slice(1))[0]) && bad(() => {}, DEV_AT(5))[0] === "DEV chose pi: THE GATE FINDS NOTHING ON DEV, and HELD is not flown" &&
        C.reading(BETTER, DEV_AT(5), ALL).K1 === null);
    ok("!! a committed file the flights rest on not passing: refused", /^DEV does not pass: a committed file the flights rest on does not pass/.test(C.checkRecords(BETTER, DEV2, { ...ALL, [N.FILES.trained]: { sha256: "0".repeat(64), lines: ALL[N.FILES.trained].lines } })[0] || ""));
    const LL = C.readingLines(Rb);
    ok("readingLines prints the checks, DEV's choice, four calls, what is described, and the two words", /^the checks hold/.test(LL[0]) && /^ {2}DEV chose D = 0\.6 /.test(LL[1]) && LL.filter((l) => /^ {2}K[12] gated less (corrected|own) on H[12]: .*: BETTER$/.test(l)).length === 4 &&
        LL.filter((l) => /described H[12]: switched/.test(l)).length === 2 && LL.at(-2) === "-> K1: THE GATE IMPROVES ON THE CORRECTION" && LL.at(-1) === "-> K2: THE GATED TALLY FINDS HOME BETTER THAN THE FLY'S OWN", J(LL.slice(1, 3)));
});

console.log("\n6. THE COMMAND");
section(() => {
    ok("!! the command's words: dev and held (with --jobs N), read, devjob ARM S, job ARM S K, recheck -- and others are not words", J(C.parseArgs(["dev"])) === J({ cmd: "dev", jobs: 4 }) && J(C.parseArgs(["held", "--jobs", "3"])) === J({ cmd: "held", jobs: 3 }) &&
        J(C.parseArgs(["devjob", "HOME16", "3"])) === J({ cmd: "devjob", arm: "HOME16", s: 3 }) && J(C.parseArgs(["job", "HOME16", "3", "2"])) === J({ cmd: "job", arm: "HOME16", s: 3, k: 2 }) && J(C.parseArgs(["recheck"])) === J({ cmd: "recheck" }) &&
        [["run"], ["job", "HOME16", "3", "3"], ["devjob", "HOME16", "13"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyTallyGated.mjs");
    ok("!! the command is this round's: DEV's jobs, HELD's at DEV's D only if DEV passes and did not choose pi, HOMEP draw 1 a second time on H1's first 50, no score or choice printed",
        /FP\.devOne\(args\.arm, args\.s, A\.flightF\(allFiles\(\)\)\)/.test(c) && /FP\.heldOne\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\), devD\(\)\)/.test(c) && /FP\.heldOne\("HOMEP", FP\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), devD\(\), FP\.H1\.slice\(0, FP\.RECHECK\)\)/.test(c) &&
        /dev = linesIn\(DEVFILE\), bad = FP\.checkDev\(dev, allFiles\(\)\); if \(bad\.length\) throw/.test(c) && /if \(D === Math\.PI\) \{ console\.log\(`DEV chose pi: \$\{FP\.WORDS\.NOTHING\}\. HELD is not flown\.`\); \}/.test(c) &&
        /import \* as FP from "\.\/flyTallyGated\.mjs"/.test(c) && /no score is printed/.test(c) && !/console\.log\([^)]*choose\(/.test(c));
    const me = src("tools/ship/flyTallyGated-selfcheck.mjs"), MARK = "// ==" + "= THE VERDICT", parts = me.split(MARK), pre = parts[0];
    const callsOf = (txt, fn) => [...txt.matchAll(new RegExp(`C\\.${fn}\\(`, "g"))].map((m) => { let i = m.index + m[0].length, d = 1; for (; i < txt.length && d > 0; i++) d += txt[i] === "(" ? 1 : txt[i] === ")" ? -1 : 0; return txt.slice(m.index + m[0].length, i - 1); });
    const calls = [...callsOf(pre, "heldOne"), ...callsOf(pre, "devOne")].filter((x) => !/^\(|lives = /.test(x)), reads = [...pre.matchAll(/path\.join\(ENG, (C\.\w+)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE FLIES ONLY ITS OWN LIVES, READS NO RECORD OF DEV'S OR HELD'S, and starts no process", parts.length === 2 && calls.length === 2 && calls.every((x) => /TWO/.test(x)) && reads.length === 0 && !/import[^;]*child_process/.test(me), J([calls, reads.map((m) => m[1])]));
    const post = parts[1] || "", pcalls = [...callsOf(post, "heldOne"), ...callsOf(post, "devOne")];
    ok("!! AFTER THE VERDICT'S MARKER THE GATE FLIES THREE LIVES AND NO DEV SETTING: two re-flights, each on a slice of at most two lives", pcalls.length === 2 && pcalls.every((x) => /\.slice\(0, [12]\)$/.test(x)) && callsOf(post, "devOne").length === 0, J(pcalls));
});

// === THE VERDICT (brain/FLY_TALLY_GATED_WIP.md section 7): the only flights of DEV's and HELD's lives and reads of their records are below this line
console.log("\n7. THE VERDICT (the committed records, as read in the note's section 7)");
section(() => {
    const RF = C.fileOf(fs.readFileSync(path.join(ENG, C.RESULTS))), DF = C.fileOf(fs.readFileSync(path.join(ENG, C.DEV_RESULTS)));
    ok("!! the round's files are the ones committed unread and read once: DEV's 48 records, HELD's 97", DF.sha256 === "18d10a999769aec5e875f0e21fcec157980ab3d9e5b4c99bde34ef9723b13a82" && DF.lines.length === 48 &&
        RF.sha256 === "8a7775c2be6538d25cc10a34c247a27b1ad0bb31098302c834aeb0c61c17d757" && RF.lines.length === 97, `${DF.sha256.slice(0, 16)} ${RF.sha256.slice(0, 16)}`);
    const R = C.reading(RF.lines, DF.lines, ALL), LL = C.readingLines(R);
    ok("!! the checks hold on it", R.checks.length === 0, R.checks.slice(0, 2).join("; "));
    const want = ["  DEV chose D = 0.3 (48-fly mean home by setting: 0.6172, 0.6167, 0.6141, 0.6146, 0.6120, 0.6111)",
        "  K1 gated less corrected on H1: mean -0.0041, sd 0.1881, t -0.75, p 4.548e-1 CANNOT | 99% [-0.0181, +0.0099] CANNOT: CANNOT",
        "  K1 gated less corrected on H2: mean -0.0100, sd 0.1953, t -1.78, p 7.521e-2 CANNOT | 99% [-0.0247, +0.0044] CANNOT: CANNOT",
        "  K2 gated less own on H1: mean +0.0317, sd 0.1168, t 9.41, p 2.461e-20 BETTER | 99% [+0.0232, +0.0405] BETTER: BETTER",
        "  K2 gated less own on H2: mean +0.0240, sd 0.1255, t 6.63, p 5.208e-11 BETTER | 99% [+0.0147, +0.0334] BETTER: BETTER",
        "      described H1: switched to the own 40.4% of fly-lives; corrected less own +0.0358 (t 5.37)",
        "      described H1: LOW gain corrected +0.1315, gated +0.0681, loss share 0.1065 / 0.0295; HIGH gain corrected -0.0599, gated -0.0046, loss share 0.1310 / 0.0449",
        "      described H2: switched to the own 38.2% of fly-lives; corrected less own +0.0341 (t 4.91)",
        "      described H2: LOW gain corrected +0.1291, gated +0.0640, loss share 0.1323 / 0.0358; HIGH gain corrected -0.0610, gated -0.0160, loss share 0.1286 / 0.0588",
        "-> K1: CANNOT BE TOLD",
        "-> K2: THE GATED TALLY FINDS HOME BETTER THAN THE FLY'S OWN"];
    ok("!! THE READING IS THE NOTE'S: D 0.3; K1 CANNOT BE TOLD on both sets; K2 BETTER on both", J(LL.slice(1)) === J(want) && R.D === 0.3 && R.k1 === 2 && R.k2 === 0, J(LL.slice(1).filter((l, i) => l !== want[i])));
    const note = src("brain/FLY_TALLY_GATED_WIP.md").replace(/\s+/g, " ");
    ok("the note's section 7 says it: both hashes, both commits, the words, the grid's edge, K1's missed expectation", /## 7\. The result/.test(note) && note.includes("sha256 8a7775c2be6538d25cc10a34c247a27b1ad0bb31098302c834aeb0c61c17d757") &&
        note.includes("sha256 18d10a999769aec5e875f0e21fcec157980ab3d9e5b4c99bde34ef9723b13a82") && /committed unread at 5807e70ec/.test(note) && /committed at 32ce076ea/.test(note) &&
        /\*\*K1: CANNOT BE TOLD\. K2: THE GATED TALLY FINDS HOME BETTER THAN THE FLY'S OWN\.\*\*/.test(note) && /the smallest setting in the grid/.test(note) && /K1 BETTER on both sets, 55: \*\*did not come\*\*/.test(note) && /\*\*What it does not mean\.\*\*/.test(note));
    const a = C.heldOne("HOMEP", 1, 1, F, R.D, C.H1.slice(0, 2)), b = C.heldOne("H16BYC", 12, 2, F, R.D, C.H2.slice(0, 1));
    const ra = RF.lines.find((r) => r.kind === "fly" && r.arm === "HOMEP" && r.s === 1 && r.set === 1), rb = RF.lines.find((r) => r.kind === "fly" && r.arm === "H16BYC" && r.s === 12 && r.set === 2);
    const keys = ["own", "corr", "gated", "switched"], cut = (r, n) => keys.map((k) => r[k].slice(0, n));
    ok("!! FLOWN AGAIN TO THE BIT: HOMEP draw 1's first two lives of H1 and H16BYC draw 12's first of H2 are the committed homes all three ways and the switch", J(keys.map((k) => a[k])) === J(cut(ra, 2)) && J(keys.map((k) => b[k])) === J(cut(rb, 1)) &&
        a.weightsHash === ra.weightsHash && b.weightsHash === rb.weightsHash && ra.D === 0.3 && rb.D === 0.3, J([a.gated, ra.gated.slice(0, 2), b.gated, rb.gated.slice(0, 1)]));
});

console.log(`\nflyTallyGated-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
