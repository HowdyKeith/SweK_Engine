// WebGLEngine/tools/ship/flyGainWayHome-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainWayHome-selfcheck.mjs      (about a minute; IT NEVER RUNS THE ROUND -- before the verdict it flies two lives of its own and the audit's tie lives,
// reads no score of this round's, and starts no process)
//
// THE GATE OF THE WAY-HOME ROUND (registered in brain/FLY_GAIN_WAY_HOME_WIP.md before tools/ship/flyGainWayHome.mjs and tools/ship/takeFlyGainWayHome.mjs existed): is the
// corrected tally's gain, and its cost on homed lives, made in the first 100 ticks home?
//
//   1  THE ROUND'S NUMBERS      the two sets and the scoping lives (none of any earlier fly round's), the seed, the bootstrap's size, the words; the registration says the same
//   2  THE FLYING               a fly's homes are the many-lives round's flight to the bit; its distances and closest ticks an independent re-computation's; the tie the audit's
//   3  THE ARITHMETIC           the two ways round, the halves, E100 and the bootstrap, each held to an independent re-computation
//   4  THE RECORDS              made here, accounts planted: gain and cost early, gain only, neither, gain on one set only, cost on one set only; the broken sets refused
//   5  THE COMMAND              it is this round's; before the verdict no flight of the round's lives, no read of a score; after it, three lives flown again
//   6  THE VERDICT              the results file as committed unread at 07d28a83b: the hash, the checks, the reading to the line, the note, three lives flown again to the bit
// SABOTAGE LOG (2026-12-03) -- byte-safe runner, this gate alone, rows red: W1 G8 on the next block 1 | W2 the tie on G8 too 2 | W3 a median tie goes LOW 2 | W4 one way round only 1 |
//   W5 E100 the corrected less the own 3 | W6 E100 read at 1,050 2 | W7 the distance over the true distance at the start 1 | W8 the closest tick the last of equals 0 -- A FINDING, LEFT
//   SAID: two distances are floats and are never equal on the gate's lives, so the first-of-equals rule is not exercised; the closest tick is described only, never tested |
//   W9 the distances at 1,100, 1,200, 1,300 2 | W10 the interval one place in 1 | W11 AHEAD on one set enough 1 | W12 the seed moved 1 | W13 the measured flies classify themselves 1 |
//   W14 the weights unchecked 1 | W15 the recheck's distances not compared 1 | W16 the closest ticks unchecked 1 | W17 the corrected tally at tau 250 4 | W18 the command's recheck on G8 1 |
//   W19 a round life flown before the verdict 1 | W20 an expectation moved 1. Restored, sha256 all identical.
// THE VERDICT'S SABOTAGES (2026-12-03, after the reading, the same runner, this gate alone): V1 a distance in one record moved in the last place 1 (the hash; the means to 4 places do
//   not move) | V2 AHEAD needs the interval above 0.02 1 | V3 the bootstrap seed moved 2 | V4 E100 read at 1,200 2 | V5 the note's word CANNOT 1 | V6 the note names another commit 1 |
//   V7 the note hides G8's miss 1 | V8 the corrected tally at tau 250 5 | V9 the first re-flight on G8's lives 2 | V10 a fourth life flown after the marker 1. None went 0 red.
//   Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyGainWayHome.mjs";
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

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const TWO = [881411, 881412];
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL), AF = C.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS)));

console.log("flyGainWayHome-selfcheck -- the way-home round (is the correction's gain, and its cost, made in the first 100 ticks home?): the numbers, the flying, the arithmetic, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! two sets of 1,200: 360000001 + 7919 k and 370000001 + 7919 k; the scoping lives 400000001 + 7919 k, k < 150; the distances at 1,050, 1,100 and 1,200", C.G7.length === 1200 && C.G8.length === 1200 &&
        C.G7.every((x, k) => x === 360000001 + 7919 * k) && C.G8.every((x, k) => x === 370000001 + 7919 * k) && C.SETS[1] === C.G7 && C.SETS[2] === C.G8 && C.SCOPING.length === 150 && C.SCOPING.every((x, k) => x === 400000001 + 7919 * k) && J(C.AT) === "[1050,1100,1200]");
    const earlier = [A.AUDIT, A.HELD_C, A.FRESH, G.DEV, TT.HELD_A, TT.HELD_B, TW.DEV, TW.HELD_A, TW.HELD_B, LS.LIVES, LC.LIVES, CT.LIVES, FS.FRESH, H.AUDIT, HO.AUDIT, CO.AUDIT, MU.AUDIT, MM.AUDIT, MO.AUDIT, RA.AUDIT, RA.SCOPING, PG.SET_1, PG.SET_2, ...LF.FRESH, FP.G1, FP.G2, GC.G3, GC.G4, HC.G5, HC.G6, HC.SCOPING, TWO];
    const all = new Set(earlier.flat()), mine = [...C.G7, ...C.G8, ...C.SCOPING], clash = mine.filter((x) => all.has(x));
    ok("!! NONE OF ANY EARLIER FLY ROUND'S LIVES (the ceiling and homed-cost rounds' and its scoping among them), nor of each other's or the scoping lives, nor the gate's own", clash.length === 0 && new Set(mine).size === 2550 && earlier.length === 39, clash.slice(0, 3).join(", "));
    ok("!! the bootstrap's seed 20261208 and 100,000 resamples, the four words, the 48 flies; the tie 3 lives, the recheck 50; the audit's file's hash (no score read)", C.SEED === 20261208 && C.B === 100000 &&
        J(C.WORDS) === J(["THE GAIN AND THE COST ARE BOTH MADE IN THE FIRST 100 TICKS HOME", "THE GAIN IS MADE EARLY, THE COST NOT TOLD THERE", "THE GAIN IS NOT MADE IN THE FIRST 100 TICKS", "CANNOT BE TOLD"]) &&
        C.ARMS.length * C.SEEDS.length === 48 && C.TIE === 3 && C.RECHECK === 50 && C.AUDIT_SHA256 === AF.sha256 && C.RESULTS === "brain/flyGainWayHomeRound.jsonl");
    const note = src("brain/FLY_GAIN_WAY_HOME_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the sets, the scoping lives, the halves, E100, the seed, the words, the expectations", /\*\*G7\*\* = 360000001 \+ 7919 k and \*\*G8\*\* = 370000001 \+ 7919 k, k < 1,200/.test(note) &&
        /On SCOPING lives \(400000001 \+ 7919 k, k < 150; none of any fly round's, and never to be one\)/.test(note) && /cut at the set's median \(lower 600 LOW, upper 600 HIGH, a tie HIGH\)/.test(note) &&
        /\*\*E100\*\* = mean\(own distance at 1,100 - corrected distance at 1,100\)/.test(note) && /100,000 resamples, mulberry32 seed 20261208, one stream: G7 then G8/.test(note) &&
        /\*\*THE GAIN AND THE COST ARE BOTH MADE IN THE FIRST 100 TICKS HOME\*\* if T1 AHEAD and T2 BEHIND on both sets/.test(note) &&
        /T1 AHEAD on both sets: 90/.test(note) && /T2 BEHIND on both: 75/.test(note) && /The first word: 70/.test(note) && /at least half its gain on both sets \(described\): 75/.test(note));
});

console.log("\n2. THE FLYING (on the gate's own lives, and the audit's tie lives)");
section(() => {
    const r = C.flyWay("HOME16", 4, 1, F, TWO), m = PG.flySet("HOME16", 4, 1, F, TWO), a = AF.lines.find((x) => x.kind === "fly" && x.arm === "HOME16" && x.s === 4);
    ok("!! A FLY'S HOMES ARE THE MANY-LIVES ROUND'S FLIGHT, to the bit, both ways and the tie; its committed weights", J([r.corr, r.own, r.tie]) === J([m.corr, m.own, m.tie]) && r.weightsHash === N.committedOf("HOME16", 4, F).weightsHash && r.corrD.length === 2 && r.ownD.length === 2);
    ok("!! on G7 the tie: the first 3 of fly-tally-correct's HELD are the audit's committed homes to the bit; on G8 no tie", J(r.tie) === J({ corr: a.held.corrType.slice(0, 3), own: a.held.ownType.slice(0, 3) }) && !("tie" in C.flyWay("HOME16", 4, 2, F, [TWO[0]])));
    // written separately: the whole track kept, then read at the ticks; the closest by a scan of the track after the turn
    const c = N.committedOf("HOME16", 4, F), track = (fly, seed) => { const env = new TypedHomeEnv("type"), tr = []; let o = env.reset(seed), done = false;
        while (!done) { const st = env.step(fly.act(o)); o = st.obs; done = st.done; tr[env.t] = Math.hypot(env.x, env.y); } return tr; };
    const read = (tr) => { let bt = 1001; for (let t = 1002; t < tr.length; t++) if (tr[t] < tr[bt]) bt = t; return { d: [1050, 1100, 1200].map((t) => Math.round((tr[t] / tr[1000]) * 1e4) / 1e4), close: bt }; };
    const own = TWO.map((x) => read(track(new HomingFly(T.flyOf("HOMEP", 4, c.weights)), x))), cor = TWO.map((x) => read(track(new CorrectingTally(T.flyOf("HOMEP", 4, c.weights), 2, 175), x)));
    const nearD = (A1, B1) => A1.every((v, i) => v.every((y, j) => Math.abs(y - B1[i][j]) <= 1.01e-4));
    ok("!! THE DISTANCES AND THE CLOSEST TICK: from home over the distance at tick 1,000, at 1,050, 1,100 and 1,200, to 4 decimals; the first closest after the turn -- equal to a re-computation from the whole track",
        nearD(own.map((x) => x.d), r.ownD) && nearD(cor.map((x) => x.d), r.corrD) && J(own.map((x) => x.close)) === J(r.ownClose) && J(cor.map((x) => x.close)) === J(r.corrClose) && J(r.ownD) !== J(r.corrD), J([own, r.ownD, r.ownClose, cor, r.corrD, r.corrClose]));
    ok("by default a set's flights are on that set's lives, the tie on the audit's; the corrected tally at g 2, tau 175", C.flyWay.toString().includes("lives = SETS[k], tie = k === 1 ? A.HELD_C.slice(0, TIE) : null") && C.flyWay.toString().includes("new CorrectingTally(inner(), 2, 175)"));
});

// Records made here: per set a life's base b in (0, 1); a fly's own home b plus a little noise and its corrected a little above; its own distances about 1; its corrected the own's less
// delta(b) at every tick, plus noise. delta is the account planted. The closest ticks any after the turn.
const H4 = (arm, s) => N.committedOf(arm, s, F).weightsHash, clip = (v) => Math.min(1, Math.max(0, v));
function make(deltaOf, seed) {
    const g = M.mulberry32(seed), out = [];
    for (const k of [1, 2]) { const base = Array.from({ length: 1200 }, () => 0.02 + 0.96 * g());
        for (const arm of C.ARMS) for (const s of C.SEEDS) { const own = base.map((b) => clip(b + 0.06 * (g() - 0.5))), corr = own.map((o) => clip(o + 0.05 * (g() - 0.3)));
            const ownD = base.map(() => [0, 1, 2].map(() => 0.8 + 0.4 * g())), corrD = ownD.map((v, l) => v.map((y) => y - deltaOf[k - 1](base[l]) + 0.3 * (g() - 0.5)));
            const tick = () => 1001 + Math.floor(500 * g()), ownClose = base.map(tick), corrClose = base.map(tick);
            const a = AF.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s);
            out.push({ kind: "fly", arm, s, set: k, weightsHash: H4(arm, s), corr, own, corrD, ownD, corrClose, ownClose, ...(k === 1 ? { tie: { corr: a.held.corrType.slice(0, 3), own: a.held.ownType.slice(0, 3) } } : {}) }); } }
    const f = out.find((r) => r.arm === "HOMEP" && r.s === 1 && r.set === 1);
    out.push({ kind: "recheck", arm: "HOMEP", s: 1, set: 1, weightsHash: f.weightsHash, ...Object.fromEntries(["corr", "own", "corrD", "ownD", "corrClose", "ownClose"].map((q) => [q, f[q].slice(0, 50)])) });
    return out;
}
const both = (b) => 0.15 - 0.3 * b, gainOnly = (b) => (b < 0.5 ? 0.1 : 0), none = () => 0;
const GAIN = make([gainOnly, gainOnly], 31);

console.log("\n3. THE ARITHMETIC (held to an independent re-computation on made records)");
section(() => {
    const Ws = C.ways(GAIN, 2), idx = Uint32Array.from({ length: 1200 }, (_, i) => i), S = C.statsOn(Ws, idx);
    const u = GAIN.filter((r) => r.kind === "fly" && r.set === 2), ev = u.filter((r) => r.s % 2 === 0), od = u.filter((r) => r.s % 2 === 1);
    const lifeMean = (us, f) => Array.from({ length: 1200 }, (_, l) => mean(us.map((r) => f(r, l))));
    const by = (meas, cls) => { const o = lifeMean(cls, (r, l) => r.own[l]), cut = [...o].sort((a, b) => a - b)[600], hiI = [], loI = [];
        o.forEach((x, i) => (x >= cut ? hiI : loI).push(i));
        const d = lifeMean(meas, (r, l) => r.ownD[l][1] - r.corrD[l][1]), sm = (v, I) => I.reduce((s, i) => s + v[i], 0) / I.length;
        return { t1: sm(d, loI), t2: sm(d, hiI) }; };
    const a = by(ev, od), b = by(od, ev), near = (x, y) => Math.abs(x - y) < 1e-12;
    ok("!! TWO WAYS ROUND: even draws measured and odd classify, then the swap, 24 flies each; the class the classifying half's median cut, a tie HIGH", Ws[0].units.join() === "24,24" && Ws[1].units.join() === "24,24" &&
        Ws.every((w) => w.high.reduce((s, x) => s + x, 0) >= 600) && J([...Ws[0].high]) !== J([...Ws[1].high]));
    ok("!! T1 and T2 are each the mean of the two ways round of a half's mean E100 (LOW, then HIGH), E100 the measured flies' mean of own less corrected distance at 1,100 -- equal to a re-computation written separately",
        near(S.t1, (a.t1 + b.t1) / 2) && near(S.t2, (a.t2 + b.t2) / 2), J([S.t1, (a.t1 + b.t1) / 2, S.t2, (a.t2 + b.t2) / 2]));
    const rng1 = M.mulberry32(77), rng2 = M.mulberry32(77), bs = C.bootSet(Ws, rng1, 2000), t1s = [], t2s = [];
    for (let r = 0; r < 2000; r++) { const I = Uint32Array.from({ length: 1200 }, () => Math.floor(rng2() * 1200)), s = C.statsOn(Ws, I); t1s.push(s.t1); t2s.push(s.t2); }
    t1s.sort((x, y) => x - y); t2s.sort((x, y) => x - y);
    ok("!! THE BOOTSTRAP: one resample of 1,200 lives (with replacement) per draw serves every statistic; the interval the 0.5% and 99.5% order statistics (M.bootstrap's 500th and 99,501st of 100,000)",
        bs.t1.lo === t1s[9] && bs.t1.hi === t1s[1990] && bs.t2.lo === t2s[9] && bs.t2.hi === t2s[1990] && C.bootSet.toString().includes("Math.round(0.005 * b) - 1") && M.bootstrap.toString().includes("means[499], hi: means[99500]"));
});

console.log("\n4. THE RECORDS (made here, accounts planted)");
section(() => {
    ok("!! the made records pass the checks: 48 flies on both sets once each, committed weights, every life's homes, distances and closest ticks, the tie the audit's, the recheck the same", C.checkRecords(GAIN, ALL, AF).length === 0, C.checkRecords(GAIN, ALL, AF).slice(0, 3).join("; "));
    const Rg = C.reading(GAIN, ALL, AF), Rb = C.reading(make([both, both], 32), ALL, AF), Rn = C.reading(make([none, none], 33), ALL, AF), R1 = C.reading(make([both, none], 34), ALL, AF), R2 = C.reading(make([both, gainOnly], 35), ALL, AF);
    const show = (R) => R.sets.map((s) => [s.t1.toFixed(3), s.t2.toFixed(3), s.c1, s.c2]);
    ok("!! THE PLANTED ACCOUNTS: ahead on the low lives and behind on the high BOTH EARLY; ahead on the low only GAIN EARLY; neither NOT MADE EARLY; ahead on one set only CANNOT BE TOLD; behind on one set only CANNOT BE TOLD",
        Rb.word === 0 && Rg.word === 1 && Rn.word === 2 && R1.word === 3 && R1.sets[0].c1 === 0 && R1.sets[1].c1 === 1 && R2.word === 3 && R2.sets.every((s) => s.c1 === 0) && R2.sets[0].c2 === 0 && R2.sets[1].c2 === 1, J([Rb, Rg, Rn, R1, R2].map(show)));
    const W2 = (t1lo, t2hi) => ({ ci: { t1: { lo: t1lo }, t2: { hi: t2hi } } });
    ok("!! the pair's word only if both sets give it", C.wordOf([W2(1, -1), W2(1, -1)]) === 0 && C.wordOf([W2(1, 1), W2(1, 1)]) === 1 && C.wordOf([W2(-1, -1), W2(-1, 1)]) === 2 &&
        C.wordOf([W2(1, -1), W2(-1, -1)]) === 3 && C.wordOf([W2(1, -1), W2(1, 1)]) === 3 && C.wordOf([]) === 3);
    ok("!! the stream: seed 20261208, G7's 100,000 resamples then G8's", (() => { const rng = M.mulberry32(C.SEED), a = C.bootSet(C.ways(GAIN, 1), rng), b = C.bootSet(C.ways(GAIN, 2), rng);
        return J(Rg.sets[0].ci) === J(a) && J(Rg.sets[1].ci) === J(b); })());
    const s1 = Rg.sets[0], u = GAIN.filter((r) => r.kind === "fly" && r.set === 1), t = M.tTest(Array.from({ length: 1200 }, (_, l) => mean(u.map((r) => r.corr[l] - r.own[l]))));
    ok("!! DESCRIBED: the mean gain's t over the 48 flies' life means; each half's E50, E100, E200, gain and closest ticks the same two-ways means", Math.abs(s1.gainT - t.t) < 1e-9 * Math.abs(t.t) && Math.abs(s1.gainMean - t.mean) < 1e-15 && s1.lo.e100 === s1.t1 && s1.hi.e100 === s1.t2 &&
        ["e50", "e200", "gain", "closeO", "closeC"].every((q) => Number.isFinite(s1.lo[q]) && Number.isFinite(s1.hi[q])) && s1.lo.closeO > 1000 && s1.lo.closeO <= 1500, `E100 ${s1.t1.toFixed(3)}`);
    const bad = (f) => { const v = JSON.parse(J(GAIN)); f(v); return C.checkRecords(v, ALL, AF); }, at = (v, a, s, k) => v.find((r) => r.kind === "fly" && r.arm === a && r.s === s && r.set === k);
    const cases = [["a fly missing on G8", (v) => v.splice(v.indexOf(at(v, "HOME16", 4, 2)), 1), /HOME16 draw 4 on G8 is there 0 times/], ["a fly twice", (v) => v.push(at(v, "COURSE64", 2, 1)), /COURSE64 draw 2 on G7 is there 2 times/],
        ["another fly's weights", (v) => { at(v, "H16BYC", 7, 2).weightsHash = at(v, "HOMEP", 7, 2).weightsHash; }, /H16BYC draw 7 on G8 is not its arm's committed weights/], ["a home above 1", (v) => { at(v, "HOMEP", 9, 1).corr[3] = 1.01; }, /HOMEP draw 9 on G7 does not hold a home/],
        ["1,199 lives", (v) => { at(v, "HOMEP", 5, 2).own.pop(); }, /HOMEP draw 5 on G8 does not hold a home/], ["a negative distance", (v) => { at(v, "HOME16", 6, 1).ownD[8][1] = -0.01; }, /HOME16 draw 6 on G7 does not hold three distances/],
        ["two distances", (v) => { at(v, "COURSE64", 3, 2).corrD[5].pop(); }, /COURSE64 draw 3 on G8 does not hold three distances/], ["a closest tick at the turn", (v) => { at(v, "HOMEP", 2, 1).corrClose[4] = 1000; }, /HOMEP draw 2 on G7 does not hold a closest tick/],
        ["a closest tick past the life", (v) => { at(v, "H16BYC", 2, 2).ownClose[4] = 1501; }, /H16BYC draw 2 on G8 does not hold a closest tick/], ["a tie a billionth off", (v) => { at(v, "COURSE64", 11, 1).tie.corr[2] += 1e-9; }, /COURSE64 draw 11 on G7: its tie lives are not/],
        ["G7 without its tie", (v) => { delete at(v, "HOME16", 1, 1).tie; }, /HOME16 draw 1 on G7: its tie lives are not/], ["a tie on G8", (v) => { at(v, "HOME16", 1, 2).tie = { corr: [], own: [] }; }, /HOME16 draw 1 on G8 carries a tie/],
        ["no recheck", (v) => v.splice(v.findIndex((r) => r.kind === "recheck"), 1), /flown a second time/], ["a recheck home that differs", (v) => { v.find((r) => r.kind === "recheck").own[49] += 1e-9; }, /flown a second time/],
        ["a recheck distance that differs", (v) => { v.find((r) => r.kind === "recheck").corrD[7][2] += 1e-4; }, /flown a second time/], ["a recheck closest tick that differs", (v) => { v.find((r) => r.kind === "recheck").ownClose[3] += 1; }, /flown a second time/],
        ["a set 3", (v) => { at(v, "HOMEP", 3, 2).set = 3; }, /HOMEP draw 3 on G9 is not a registered fly/], ["a record of no kind", (v) => v.push({ kind: "tdraw" }), /a record of no registered kind/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([nm]) => nm);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    ok("!! the audit's file not the one committed, or a committed file the flights rest on not passing: refused, the reading null", /^the audit's results file is not the one committed/.test(C.checkRecords(GAIN, ALL, { ...AF, sha256: "0".repeat(64) })[0]) &&
        /^a committed file the flights rest on does not pass/.test(C.checkRecords(GAIN, { ...ALL, [N.FILES.trained]: { sha256: "0".repeat(64), lines: ALL[N.FILES.trained].lines } }, AF)[0] || "") && C.reading(GAIN, ALL, { ...AF, sha256: "0".repeat(64) }).sets === null);
    const LL = C.readingLines(Rb);
    ok("readingLines prints the checks, each set's two calls and what is described, and the word", /^the checks hold/.test(LL[0]) && LL.filter((l) => /^ {2}G[78]: T1 the LOW half's E100 .* AHEAD; T2 the HIGH half's E100 .* BEHIND$/.test(l)).length === 2 &&
        LL.filter((l) => /described: LOW gain .* closest tick own/.test(l)).length === 2 && LL.filter((l) => /described: mean gain/.test(l)).length === 2 && LL.at(-1) === "-> THE GAIN AND THE COST ARE BOTH MADE IN THE FIRST 100 TICKS HOME", J(LL.slice(1, 2)));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K, recheck -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["job", "HOME16", "3", "2"])) === J({ cmd: "job", arm: "HOME16", s: 3, k: 2 }) &&
        J(C.parseArgs(["recheck"])) === J({ cmd: "recheck" }) && [["job", "HOME16", "3", "3"], ["job", "HOME16", "13", "1"], ["tjob", "1", "1"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainWayHome.mjs");
    ok("!! the command is this round's: every fly on G7 and G8, HOMEP draw 1 a second time on G7's first 50, no score printed",
        /FP\.flyWay\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) && /\{ \.\.\.FP\.flyWay\("HOMEP", FP\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), FP\.G7\.slice\(0, FP\.RECHECK\), null\), kind: "recheck" \}/.test(c) &&
        /import \* as FP from "\.\/flyGainWayHome\.mjs"/.test(c) && /for \(const k of \[1, 2\]\) for \(const arm of FP\.ARMS\) for \(const s of FP\.SEEDS\)/.test(c) && /FP\.reading\(linesOf\(\), allFiles\(\), FP\.fileOf\(fs\.readFileSync\(path\.join\(ENG, A\.RESULTS\)\)\)\)/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyGainWayHome-selfcheck.mjs"), MARK = "// ==" + "= THE VERDICT", parts = me.split(MARK), pre = parts[0];
    const callsOf = (txt) => [...txt.matchAll(/C\.flyWay\(/g)].map((m) => { let i = m.index + m[0].length, d = 1; for (; i < txt.length && d > 0; i++) d += txt[i] === "(" ? 1 : txt[i] === ")" ? -1 : 0; return txt.slice(m.index + m[0].length, i - 1); });
    const calls = callsOf(pre).filter((x) => !/^\(|lives = SETS/.test(x)), reads = [...pre.matchAll(/path\.join\(ENG, (C\.\w+)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE FLIES ONLY ITS OWN LIVES (and the audit's tie), READS NO SCORE OF THIS ROUND'S, and starts no process", parts.length === 2 && calls.length === 2 && calls.every((x) => /TWO/.test(x)) &&
        reads.length === 0 && !/import[^;]*child_process/.test(me), J([calls, reads.map((m) => m[1])]));
    const post = callsOf(parts[1] || "");
    ok("!! AFTER THE VERDICT'S MARKER THE GATE FLIES THREE LIVES OF THE ROUND'S AGAIN AND NO MORE: two of G7 and one of G8, and reads the one results file", parts.length === 2 && post.length === 2 &&
        /C\.G7\.slice\(0, 2\)/.test(post[0]) && /C\.G8\.slice\(0, 1\)/.test(post[1]) && ((parts[1] || "").match(/path\.join\(ENG, C\.RESULTS\)/g) || []).length === 1, J(post));
});

// === THE VERDICT (brain/FLY_GAIN_WAY_HOME_WIP.md section 7): the only flights of the round's lives and reads of its scores are below this line
console.log("\n6. THE VERDICT (the committed records, as read in the note's section 7)");
section(() => {
    const RF = C.fileOf(fs.readFileSync(path.join(ENG, C.RESULTS)));
    ok("!! the round's file is the one committed unread and read once: 97 records", RF.sha256 === "3cfe6888d3dadfff3e47602d6436a44ef7af79e2e2a2d63113cbe57346038146" && RF.lines.length === 97, RF.sha256.slice(0, 16));
    const R = C.reading(RF.lines, ALL, AF), LL = C.readingLines(R);
    ok("!! the checks hold on it", R.checks.length === 0, R.checks.slice(0, 2).join("; "));
    const want = ["  G7: T1 the LOW half's E100 +0.1058 99% [+0.0587, +0.1648] AHEAD; T2 the HIGH half's E100 -0.0802 99% [-0.1199, -0.0491] BEHIND",
        "      described: LOW gain +0.1513, E50 +0.0396, E100 +0.1058, E200 +0.2283, E100 over the gain 0.699, closest tick own 1197.2 corrected 1251.3",
        "      described: HIGH gain -0.0670, E50 -0.0465, E100 -0.0802, E200 -0.0956, E100 over the gain 1.197, closest tick own 1294.5 corrected 1264.9",
        "      described: mean gain +0.0422 (t 5.92, p 4.114e-9)",
        "  G8: T1 the LOW half's E100 +0.0627 99% [+0.0161, +0.1124] AHEAD; T2 the HIGH half's E100 -0.0864 99% [-0.1710, -0.0418] BEHIND",
        "      described: LOW gain +0.1288, E50 +0.0193, E100 +0.0627, E200 +0.1591, E100 over the gain 0.487, closest tick own 1199.0 corrected 1247.6",
        "      described: HIGH gain -0.0745, E50 -0.0412, E100 -0.0864, E200 -0.1162, E100 over the gain 1.160, closest tick own 1297.3 corrected 1267.4",
        "      described: mean gain +0.0271 (t 3.98, p 7.357e-5)",
        "-> THE GAIN AND THE COST ARE BOTH MADE IN THE FIRST 100 TICKS HOME"];
    ok("!! THE READING IS THE NOTE'S: T1 AHEAD and T2 BEHIND on G7 and G8 -- THE GAIN AND THE COST ARE BOTH MADE IN THE FIRST 100 TICKS HOME", J(LL.slice(1)) === J(want) && R.word === 0 && R.sets.length === 2 && R.sets.every((x) => x.c1 === 0 && x.c2 === 0),
        J(LL.slice(1).filter((l, i) => l !== want[i])));
    const note = src("brain/FLY_GAIN_WAY_HOME_WIP.md").replace(/\s+/g, " ");
    ok("the note's section 7 says it: the hash, the commit, the word, G8's missed expectation, the gap still widening at 1,200", /## 7\. The result/.test(note) && note.includes("sha256 3cfe6888d3dadfff3e47602d6436a44ef7af79e2e2a2d63113cbe57346038146") && /committed unread at 07d28a83b/.test(note) &&
        /\*\*THE GAIN AND THE COST ARE BOTH MADE IN THE FIRST 100 TICKS HOME\.\*\*/.test(note) && /missed on G8, 0\.487\*\*/.test(note) && /further ahead than its whole final gain/.test(note) && /\*\*What it does not mean\*\*/.test(note));
    const a = C.flyWay("HOMEP", 1, 1, F, C.G7.slice(0, 2), null), b = C.flyWay("H16BYC", 12, 2, F, C.G8.slice(0, 1));
    const ra = RF.lines.find((r) => r.kind === "fly" && r.arm === "HOMEP" && r.s === 1 && r.set === 1), rb = RF.lines.find((r) => r.kind === "fly" && r.arm === "H16BYC" && r.s === 12 && r.set === 2);
    const keys = ["corr", "own", "corrD", "ownD", "corrClose", "ownClose"], cut = (r, n) => keys.map((k) => r[k].slice(0, n));
    ok("!! FLOWN AGAIN TO THE BIT: HOMEP draw 1's first two lives of G7 and H16BYC draw 12's first of G8 are the committed homes, distances and closest ticks, both ways", J(keys.map((k) => a[k])) === J(cut(ra, 2)) && J(keys.map((k) => b[k])) === J(cut(rb, 1)) &&
        a.weightsHash === ra.weightsHash && b.weightsHash === rb.weightsHash, J([a.corrD, ra.corrD.slice(0, 2), b.own, rb.own.slice(0, 1)]));
});

console.log(`\nflyGainWayHome-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
