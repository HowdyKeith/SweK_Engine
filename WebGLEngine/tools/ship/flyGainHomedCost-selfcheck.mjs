// WebGLEngine/tools/ship/flyGainHomedCost-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainHomedCost-selfcheck.mjs      (about two minutes; IT NEVER RUNS THE ROUND -- before the verdict it flies two lives of its own and the audit's tie lives,
// reads no score of this round's, and starts no process)
//
// THE GATE OF THE HOMED-COST ROUND (registered in brain/FLY_GAIN_HOMED_COST_WIP.md before tools/ship/flyGainHomedCost.mjs and tools/ship/takeFlyGainHomedCost.mjs existed): is the
// ceiling round's cost on homed lives in the tally's aim at the turn for home?
//
//   1  THE ROUND'S NUMBERS      the two sets and the scoping lives (none of any earlier fly round's), the seed, the bootstrap's size, the words; the registration says the same
//   2  THE FLYING               a fly's homes are the many-lives round's flight to the bit; its aims an independent re-computation's; the tie lives the audit's committed homes
//   3  THE ARITHMETIC           the two ways round, the halves, dA and the bootstrap, each held to an independent re-computation
//   4  THE RECORDS              made here, accounts planted: more on homed lives, alike, none, more on one set only, turned on one set only; the broken sets refused
//   5  THE COMMAND              it is this round's; before the verdict no flight of the round's lives, no read of a score; after it, exactly the re-flight
//   6  THE VERDICT              the committed records as read in the note's section 7, its hash, its reading to the line, three of its lives flown again to the bit
// SABOTAGE LOG (2026-12-03) -- byte-safe runner, this gate alone, rows red: H1 G6 on the next block 1 | H2 the tie on G6 too 2 | H3 a median tie goes LOW 2 | H4 one way round only 1 |
//   H5 dA the corrected aim's size alone 3 | H6 the aim a tick early 1 | H7 the aim not rounded 1 | H8 T1 the LOW half 1 | H9 the interval one place in 1 | H10 TURNED on one set enough 2 |
//   H11 the seed moved 1 | H12 the measured flies classify themselves 1 | H13 the weights unchecked 1 | H14 the recheck's aims not compared 1 | H15 the aims unchecked 1 |
//   H16 the corrected tally at tau 250 4 | H17 the command's recheck on G6 1 | H18 a round life flown before the verdict 1 | H19 an expectation moved 1. Restored, sha256 all identical.
// VERDICT SABOTAGE LOG (2026-12-03) -- same runner, after the records were read: V1 the hash one digit off 1 | V2 a record fewer 1 | V3 the bootstrap seed moved 2 | V4 the note's
//   word changed 1 | V5 G6's miss misstated 1 | V6 the re-flight on the next lives 2 | V7 the post-marker calls held to one call fewer 1 | V8 the re-flight's aims not compared 0 --
//   A FINDING: nothing held the re-flight to its aims; section 5 now requires the comparison's keys to name both aims, and V8 run again went 1 red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyGainHomedCost.mjs";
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
import { HOME_AT } from "../../brain/rl/homeEnv.mjs";
import * as T from "./flyTrainedHome.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const TWO = [881411, 881412];
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL), AF = C.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS)));

console.log("flyGainHomedCost-selfcheck -- the homed-cost round (is the cost on homed lives in the tally's aim at the turn?): the numbers, the flying, the arithmetic, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! two sets of 1,200: 340000001 + 7919 k and 350000001 + 7919 k; the scoping lives 390000001 + 7919 k, k < 150", C.G5.length === 1200 && C.G6.length === 1200 && C.G5.every((x, k) => x === 340000001 + 7919 * k) && C.G6.every((x, k) => x === 350000001 + 7919 * k) &&
        C.SETS[1] === C.G5 && C.SETS[2] === C.G6 && C.SCOPING.length === 150 && C.SCOPING.every((x, k) => x === 390000001 + 7919 * k));
    const earlier = [A.AUDIT, A.HELD_C, A.FRESH, G.DEV, TT.HELD_A, TT.HELD_B, TW.DEV, TW.HELD_A, TW.HELD_B, LS.LIVES, LC.LIVES, CT.LIVES, FS.FRESH, H.AUDIT, HO.AUDIT, CO.AUDIT, MU.AUDIT, MM.AUDIT, MO.AUDIT, RA.AUDIT, RA.SCOPING, PG.SET_1, PG.SET_2, ...LF.FRESH, FP.G1, FP.G2, GC.G3, GC.G4, TWO];
    const all = new Set(earlier.flat()), mine = [...C.G5, ...C.G6, ...C.SCOPING], clash = mine.filter((x) => all.has(x));
    ok("!! NONE OF ANY EARLIER FLY ROUND'S LIVES (the fresh-pair and ceiling rounds' among them), nor of each other's or the scoping lives, nor the gate's own", clash.length === 0 && new Set(mine).size === 2550 && earlier.length === 36, clash.slice(0, 3).join(", "));
    ok("!! the bootstrap's seed 20261207 and 100,000 resamples, the four words, the 48 flies; the tie 3 lives, the recheck 50; the audit's file's hash (no score read)", C.SEED === 20261207 && C.B === 100000 &&
        J(C.WORDS) === J(["THE CORRECTION TURNS THE HOMED LIVES' AIM AWAY, MORE THAN THE OTHERS'", "IT TURNS THEIR AIM AWAY, NO MORE THAN THE OTHERS' TOLD", "THE AIM AT THE TURN DOES NOT CARRY THE COST", "CANNOT BE TOLD"]) &&
        C.ARMS.length * C.SEEDS.length === 48 && C.TIE === 3 && C.RECHECK === 50 && C.AUDIT_SHA256 === AF.sha256 && C.RESULTS === "brain/flyGainHomedCostRound.jsonl");
    const note = src("brain/FLY_GAIN_HOMED_COST_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the sets, the scoping lives, the halves, dA, the seed, the words, the expectations", /\*\*G5\*\* = 340000001 \+ 7919 k and \*\*G6\*\* = 350000001 \+ 7919 k, k < 1,200/.test(note) &&
        /On SCOPING lives \(390000001 \+ 7919 k, k < 150; none of any fly round's, and never to be one\)/.test(note) && /cut at the set's median \(lower 600 LOW, upper 600 HIGH, a tie HIGH\)/.test(note) &&
        /\*\*dA\*\* = mean\(\|corrected aim\| - \|own aim\|\)/.test(note) && /100,000 resamples, mulberry32 seed 20261207, one stream: G5 then G6/.test(note) &&
        /\*\*THE CORRECTION TURNS THE HOMED LIVES' AIM AWAY, MORE THAN THE OTHERS'\*\* if T1 TURNED AWAY and T2 MORE on both sets/.test(note) &&
        /T1 TURNED AWAY on both sets: 85/.test(note) && /The first word \(T2 MORE on both\): 45/.test(note) && /r of gain with dA negative on both sets: 85/.test(note) && /dA above zero on both \(described, no interval\): 70/.test(note));
});

console.log("\n2. THE FLYING (on the gate's own lives, and the audit's tie lives)");
section(() => {
    const r = C.flyAim("HOME16", 4, 1, F, TWO), m = PG.flySet("HOME16", 4, 1, F, TWO), a = AF.lines.find((x) => x.kind === "fly" && x.arm === "HOME16" && x.s === 4);
    ok("!! A FLY'S HOMES ARE THE MANY-LIVES ROUND'S FLIGHT, to the bit, both ways and the tie; its committed weights", J([r.corr, r.own, r.tie]) === J([m.corr, m.own, m.tie]) && r.weightsHash === N.committedOf("HOME16", 4, F).weightsHash && r.corrAim.length === 2 && r.ownAim.length === 2);
    ok("!! on G5 the tie: the first 3 of fly-tally-correct's HELD are the audit's committed homes to the bit; on G6 no tie", J(r.tie) === J({ corr: a.held.corrType.slice(0, 3), own: a.held.ownType.slice(0, 3) }) && !("tie" in C.flyAim("HOME16", 4, 2, F, [TWO[0]])));
    // the aim written separately: the angle from the true way home to the tally's, by cross and dot, after the step of tick HOME_AT
    const c = N.committedOf("HOME16", 4, F), aimBy = (fly, seed) => { const env = new TypedHomeEnv("type"); let o = env.reset(seed), done = false, v = null;
        while (!done) { const st = env.step(fly.act(o)); o = st.obs; done = st.done; if (env.t === 1000) v = Math.atan2(env.x * fly.hy - env.y * fly.hx, env.x * fly.hx + env.y * fly.hy); } return v; };
    const own = TWO.map((x) => aimBy(new HomingFly(T.flyOf("HOMEP", 4, c.weights)), x)), cor = TWO.map((x) => aimBy(new CorrectingTally(T.flyOf("HOMEP", 4, c.weights), 2, 175), x));
    ok("!! THE AIM: the angle from the true direction home to minus the home vector at tick 1,000, after its step, wrapped, to 6 decimals -- equal to a re-computation by cross and dot", HOME_AT === 1000 &&
        own.every((x, i) => Math.abs(x - r.ownAim[i]) <= 5.1e-7) && cor.every((x, i) => Math.abs(x - r.corrAim[i]) <= 5.1e-7) && r.ownAim.concat(r.corrAim).every((x) => Number(x.toFixed(6)) === x) && J(r.ownAim) !== J(r.corrAim), J([own, r.ownAim, cor, r.corrAim]));
    ok("by default a set's flights are on that set's lives, the tie on the audit's; the corrected tally at g 2, tau 175", C.flyAim.toString().includes("lives = SETS[k], tie = k === 1 ? A.HELD_C.slice(0, TIE) : null") && C.flyAim.toString().includes("new CorrectingTally(inner(), 2, 175)"));
});

// Records made here: per set a life's base b in (0, 1); a fly's own home b plus a little noise and its corrected a little above; its own aim's size uniform in (0.8, 1.6), either sign; its
// corrected aim |own| + delta(b) + noise (never below 0.5 nor above 2.3, so nothing is cut off), the sign the own's. delta is the account planted.
const H4 = (arm, s) => N.committedOf(arm, s, F).weightsHash, clip = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
function make(deltaOf, seed) {
    const g = M.mulberry32(seed), out = [];
    for (const k of [1, 2]) { const base = Array.from({ length: 1200 }, () => 0.02 + 0.96 * g());
        for (const arm of C.ARMS) for (const s of C.SEEDS) { const own = base.map((b) => clip(b + 0.06 * (g() - 0.5))), corr = own.map((o) => clip(o + 0.05 * (g() - 0.3)));
            const ownAim = base.map(() => (g() < 0.5 ? -1 : 1) * (0.8 + 0.8 * g())), corrAim = ownAim.map((x, l) => Math.sign(x) * (Math.abs(x) + deltaOf[k - 1](base[l]) + 0.6 * (g() - 0.5)));
            const a = AF.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s);
            out.push({ kind: "fly", arm, s, set: k, weightsHash: H4(arm, s), corr, own, corrAim, ownAim, ...(k === 1 ? { tie: { corr: a.held.corrType.slice(0, 3), own: a.held.ownType.slice(0, 3) } } : {}) }); } }
    const f = out.find((r) => r.arm === "HOMEP" && r.s === 1 && r.set === 1);
    out.push({ kind: "recheck", arm: "HOMEP", s: 1, set: 1, weightsHash: f.weightsHash, corr: f.corr.slice(0, 50), own: f.own.slice(0, 50), corrAim: f.corrAim.slice(0, 50), ownAim: f.ownAim.slice(0, 50) });
    return out;
}
const more = (b) => 0.02 + 0.15 * b, alike = () => 0.08, none = () => 0;
const ALIKE = make([alike, alike], 21);

console.log("\n3. THE ARITHMETIC (held to an independent re-computation on made records)");
section(() => {
    const Ws = C.ways(ALIKE, 2), idx = Uint32Array.from({ length: 1200 }, (_, i) => i), S = C.statsOn(Ws, idx);
    const u = ALIKE.filter((r) => r.kind === "fly" && r.set === 2), ev = u.filter((r) => r.s % 2 === 0), od = u.filter((r) => r.s % 2 === 1);
    const lifeMean = (us, f) => Array.from({ length: 1200 }, (_, l) => mean(us.map((r) => f(r, l))));
    const by = (meas, cls) => { const o = lifeMean(cls, (r, l) => r.own[l]), cut = [...o].sort((a, b) => a - b)[600], hiI = [], loI = [];
        o.forEach((x, i) => (x >= cut ? hiI : loI).push(i));
        const d = lifeMean(meas, (r, l) => Math.abs(r.corrAim[l]) - Math.abs(r.ownAim[l])), sm = (v, I) => I.reduce((s, i) => s + v[i], 0) / I.length;
        return { t1: sm(d, hiI), dAim: sm(d, hiI) - sm(d, loI) }; };
    const a = by(ev, od), b = by(od, ev), near = (x, y) => Math.abs(x - y) < 1e-12;
    ok("!! TWO WAYS ROUND: even draws measured and odd classify, then the swap, 24 flies each; the class the classifying half's median cut, a tie HIGH", Ws[0].units.join() === "24,24" && Ws[1].units.join() === "24,24" &&
        Ws.every((w) => w.high.reduce((s, x) => s + x, 0) >= 600) && J([...Ws[0].high]) !== J([...Ws[1].high]));
    ok("!! T1 and D_aim are each the mean of the two ways round of a half's mean dA, dA the measured flies' mean of |corrected aim| less |own aim| -- equal to a re-computation written separately",
        near(S.t1, (a.t1 + b.t1) / 2) && near(S.dAim, (a.dAim + b.dAim) / 2), J([S.t1, (a.t1 + b.t1) / 2]));
    const rng1 = M.mulberry32(77), rng2 = M.mulberry32(77), bs = C.bootSet(Ws, rng1, 2000), t1s = [], das = [];
    for (let r = 0; r < 2000; r++) { const I = Uint32Array.from({ length: 1200 }, () => Math.floor(rng2() * 1200)), s = C.statsOn(Ws, I); t1s.push(s.t1); das.push(s.dAim); }
    t1s.sort((x, y) => x - y); das.sort((x, y) => x - y);
    ok("!! THE BOOTSTRAP: one resample of 1,200 lives (with replacement) per draw serves every statistic; the interval the 0.5% and 99.5% order statistics (M.bootstrap's 500th and 99,501st of 100,000)",
        bs.t1.lo === t1s[9] && bs.t1.hi === t1s[1990] && bs.dAim.lo === das[9] && bs.dAim.hi === das[1990] && C.bootSet.toString().includes("Math.round(0.005 * b) - 1") && M.bootstrap.toString().includes("means[499], hi: means[99500]"));
    const x = [1, 2, 3, 4, 5], y = [2, 1, 4, 3, 6];
    ok("Pearson's r is Pearson's r (a worked case: 10 / sqrt(148))", Math.abs(C.pearson(x, y) - 10 / Math.sqrt(148)) < 1e-12 && Math.abs(C.pearson(x, x.map((v) => -3 * v + 1)) + 1) < 1e-12);
});

console.log("\n4. THE RECORDS (made here, accounts planted)");
section(() => {
    ok("!! the made records pass the checks: 48 flies on both sets once each, committed weights, homes in [0, 1] and aims in [-pi, pi], the tie the audit's, the recheck the same", C.checkRecords(ALIKE, ALL, AF).length === 0, C.checkRecords(ALIKE, ALL, AF).slice(0, 3).join("; "));
    const Ra = C.reading(ALIKE, ALL, AF), Rm = C.reading(make([more, more], 22), ALL, AF), Rn = C.reading(make([none, none], 23), ALL, AF), R1 = C.reading(make([more, alike], 24), ALL, AF), Rt = C.reading(make([alike, none], 25), ALL, AF);
    const show = (R) => R.sets.map((s) => [s.t1.toFixed(3), s.dAim.toFixed(3), s.c1, s.c2]);
    ok("!! THE PLANTED ACCOUNTS: a worsening rising with the life MORE THAN THE OTHERS'; an even one NO MORE TOLD; none DOES NOT CARRY; more on one set only CANNOT BE TOLD; turned on one set only CANNOT BE TOLD",
        Rm.word === 0 && Ra.word === 1 && Rn.word === 2 && R1.word === 3 && R1.sets[0].c2 === 0 && R1.sets[1].c2 === 2 && Rt.word === 3 && Rt.sets[0].c1 === 0 && Rt.sets[1].c1 === 1, J([Rm, Ra, Rn, R1, Rt].map(show)));
    const W2 = (t1lo, dlo, dhi) => ({ ci: { t1: { lo: t1lo }, dAim: { lo: dlo, hi: dhi } } });
    ok("!! the pair's word only if both sets give it", C.wordOf([W2(1, 1, 2), W2(1, 1, 2)]) === 0 && C.wordOf([W2(1, 1, 2), W2(-1, 1, 2)]) === 3 && C.wordOf([W2(-1, 1, 2), W2(-1, -2, -1)]) === 2 &&
        C.wordOf([W2(1, -1, 1), W2(1, -2, -1)]) === 1 && C.wordOf([W2(1, 1, 2), W2(1, -1, 1)]) === 3 && C.wordOf([]) === 3);
    ok("!! the stream: seed 20261207, G5's 100,000 resamples then G6's", (() => { const rng = M.mulberry32(C.SEED), a = C.bootSet(C.ways(ALIKE, 1), rng), b = C.bootSet(C.ways(ALIKE, 2), rng);
        return J(Ra.sets[0].ci) === J(a) && J(Ra.sets[1].ci) === J(b); })());
    const s1 = Ra.sets[0], u = ALIKE.filter((r) => r.kind === "fly" && r.set === 1), gl = Array.from({ length: 1200 }, (_, l) => mean(u.map((r) => r.corr[l] - r.own[l]))), dl = Array.from({ length: 1200 }, (_, l) => mean(u.map((r) => Math.abs(r.corrAim[l]) - Math.abs(r.ownAim[l])))), t = M.tTest(gl);
    ok("!! DESCRIBED: the mean gain's t over the 48 flies' life means; r of a life's gain with its dA over the 48", s1.gainT === t.t && Math.abs(s1.gainMean - t.mean) < 1e-15 && Math.abs(s1.r - C.pearson(gl, dl)) < 1e-15 && Math.abs(s1.lo.aC - s1.lo.aO - s1.lo.dA) < 1e-12, `r ${s1.r.toFixed(3)}`);
    const bad = (f) => { const v = JSON.parse(J(ALIKE)); f(v); return C.checkRecords(v, ALL, AF); }, at = (v, a, s, k) => v.find((r) => r.kind === "fly" && r.arm === a && r.s === s && r.set === k);
    const cases = [["a fly missing on G6", (v) => v.splice(v.indexOf(at(v, "HOME16", 4, 2)), 1), /HOME16 draw 4 on G6 is there 0 times/], ["a fly twice", (v) => v.push(at(v, "COURSE64", 2, 1)), /COURSE64 draw 2 on G5 is there 2 times/],
        ["another fly's weights", (v) => { at(v, "H16BYC", 7, 2).weightsHash = at(v, "HOMEP", 7, 2).weightsHash; }, /H16BYC draw 7 on G6 is not its arm's committed weights/], ["a home above 1", (v) => { at(v, "HOMEP", 9, 1).corr[3] = 1.01; }, /HOMEP draw 9 on G5 does not hold a home/],
        ["1,199 lives", (v) => { at(v, "HOMEP", 5, 2).own.pop(); }, /HOMEP draw 5 on G6 does not hold a home/], ["an aim past pi", (v) => { at(v, "HOME16", 6, 1).ownAim[8] = 3.2; }, /HOME16 draw 6 on G5 does not hold an aim/],
        ["an aim missing", (v) => { at(v, "COURSE64", 3, 2).corrAim.pop(); }, /COURSE64 draw 3 on G6 does not hold an aim/], ["a tie a billionth off", (v) => { at(v, "COURSE64", 11, 1).tie.corr[2] += 1e-9; }, /COURSE64 draw 11 on G5: its tie lives are not/],
        ["G5 without its tie", (v) => { delete at(v, "HOME16", 1, 1).tie; }, /HOME16 draw 1 on G5: its tie lives are not/], ["a tie on G6", (v) => { at(v, "HOME16", 1, 2).tie = { corr: [], own: [] }; }, /HOME16 draw 1 on G6 carries a tie/],
        ["no recheck", (v) => v.splice(v.findIndex((r) => r.kind === "recheck"), 1), /flown a second time/], ["a recheck home that differs", (v) => { v.find((r) => r.kind === "recheck").own[49] += 1e-9; }, /flown a second time/],
        ["a recheck aim that differs", (v) => { v.find((r) => r.kind === "recheck").corrAim[7] += 1e-6; }, /flown a second time/],
        ["a set 3", (v) => { at(v, "HOMEP", 3, 2).set = 3; }, /HOMEP draw 3 on G7 is not a registered fly/], ["a record of no kind", (v) => v.push({ kind: "tdraw" }), /a record of no registered kind/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([nm]) => nm);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    ok("!! the audit's file not the one committed, or a committed file the flights rest on not passing: refused, the reading null", /^the audit's results file is not the one committed/.test(C.checkRecords(ALIKE, ALL, { ...AF, sha256: "0".repeat(64) })[0]) &&
        /^a committed file the flights rest on does not pass/.test(C.checkRecords(ALIKE, { ...ALL, [N.FILES.trained]: { sha256: "0".repeat(64), lines: ALL[N.FILES.trained].lines } }, AF)[0] || "") && C.reading(ALIKE, ALL, { ...AF, sha256: "0".repeat(64) }).sets === null);
    const LL = C.readingLines(Rm);
    ok("readingLines prints the checks, each set's two calls and what is described, and the word", /^the checks hold/.test(LL[0]) && LL.filter((l) => /^ {2}G[56]: T1 the HIGH half's dA .* TURNED AWAY; T2 D_aim .* MORE$/.test(l)).length === 2 &&
        LL.filter((l) => /described: LOW \|own aim\|/.test(l)).length === 2 && LL.filter((l) => /r of a life's gain with its dA/.test(l)).length === 2 && LL.at(-1) === "-> THE CORRECTION TURNS THE HOMED LIVES' AIM AWAY, MORE THAN THE OTHERS'", J(LL.slice(1, 2)));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K, recheck -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["job", "HOME16", "3", "2"])) === J({ cmd: "job", arm: "HOME16", s: 3, k: 2 }) &&
        J(C.parseArgs(["recheck"])) === J({ cmd: "recheck" }) && [["job", "HOME16", "3", "3"], ["job", "HOME16", "13", "1"], ["tjob", "1", "1"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainHomedCost.mjs");
    ok("!! the command is this round's: every fly on G5 and G6, HOMEP draw 1 a second time on G5's first 50, no score printed",
        /FP\.flyAim\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) && /\{ \.\.\.FP\.flyAim\("HOMEP", FP\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), FP\.G5\.slice\(0, FP\.RECHECK\), null\), kind: "recheck" \}/.test(c) &&
        /import \* as FP from "\.\/flyGainHomedCost\.mjs"/.test(c) && /for \(const k of \[1, 2\]\) for \(const arm of FP\.ARMS\) for \(const s of FP\.SEEDS\)/.test(c) && /FP\.reading\(linesOf\(\), allFiles\(\), FP\.fileOf\(fs\.readFileSync\(path\.join\(ENG, A\.RESULTS\)\)\)\)/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyGainHomedCost-selfcheck.mjs"), MARK = "// ==" + "= THE VERDICT", parts = me.split(MARK), pre = parts[0];
    const callsOf = (txt) => [...txt.matchAll(/C\.flyAim\(/g)].map((m) => { let i = m.index + m[0].length, d = 1; for (; i < txt.length && d > 0; i++) d += txt[i] === "(" ? 1 : txt[i] === ")" ? -1 : 0; return txt.slice(m.index + m[0].length, i - 1); });
    const calls = callsOf(pre).filter((x) => !/^\(|lives = SETS/.test(x)), reads = [...pre.matchAll(/path\.join\(ENG, (C\.\w+)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE FLIES ONLY ITS OWN LIVES (and the audit's tie), READS NO SCORE OF THIS ROUND'S, and starts no process", parts.length === 2 && calls.length === 2 && calls.every((x) => /TWO/.test(x)) &&
        reads.length === 0 && !/import[^;]*child_process/.test(me), J([calls, reads.map((m) => m[1])]));
    const pc = callsOf(parts[1] || "");
    ok("!! after the verdict marker, exactly the re-flight: HOMEP draw 1 on G5's first two lives (no tie) and H16BYC draw 12 on G6's first, compared on homes AND aims both ways", J(pc) === J(['"HOMEP", 1, 1, F, C.G5.slice(0, 2), null', '"H16BYC", 12, 2, F, C.G6.slice(0, 1)']) &&
        (parts[1] || "").includes('const keys = ["corr", "own", "corrAim", "ownAim"]'), J(pc));
});

// === THE VERDICT (brain/FLY_GAIN_HOMED_COST_WIP.md section 7): the only flights of the round's lives and reads of its scores are below this line
console.log("\n6. THE VERDICT (the committed records, as read in the note's section 7)");
section(() => {
    const RF = C.fileOf(fs.readFileSync(path.join(ENG, C.RESULTS)));
    ok("!! the round's file is the one committed unread and read once: 97 records", RF.sha256 === "c5f9de007f1a9b082fd694b81277af44e3a7491f8984dfdb0d488049dc33a6ef" && RF.lines.length === 97, RF.sha256.slice(0, 16));
    const R = C.reading(RF.lines, ALL, AF), LL = C.readingLines(R);
    ok("!! the checks hold on it", R.checks.length === 0, R.checks.slice(0, 2).join("; "));
    const want = ["  G5: T1 the HIGH half's dA +0.0792 99% [+0.0472, +0.1120] TURNED AWAY; T2 D_aim +0.0675 99% [+0.0133, +0.1237] MORE",
        "      described: LOW |own aim| 0.5445, |corrected aim| 0.5562, dA +0.0117, gain +0.1509; HIGH |own aim| 0.3368, |corrected aim| 0.4160, dA +0.0792, gain -0.0726",
        "      described: mean gain +0.0391 (t 5.64, p 2.157e-8); r of a life's gain with its dA -0.3128",
        "  G6: T1 the HIGH half's dA +0.0590 99% [+0.0258, +0.0938] TURNED AWAY; T2 D_aim +0.0559 99% [-0.0026, +0.1148] neither",
        "      described: LOW |own aim| 0.5888, |corrected aim| 0.5919, dA +0.0030, gain +0.1488; HIGH |own aim| 0.3583, |corrected aim| 0.4172, dA +0.0590, gain -0.0783",
        "      described: mean gain +0.0353 (t 4.78, p 2.006e-6); r of a life's gain with its dA -0.3045",
        "-> CANNOT BE TOLD"];
    ok("!! THE READING IS THE NOTE'S: T1 TURNED AWAY on G5 and G6, T2 MORE on G5 only -- CANNOT BE TOLD", J(LL.slice(1)) === J(want) && R.word === 3 && R.sets.length === 2 && R.sets.every((x) => x.c1 === 0) && R.sets[0].c2 === 0 && R.sets[1].c2 === 2,
        J(LL.slice(1).filter((l, i) => l !== want[i])));
    const note = src("brain/FLY_GAIN_HOMED_COST_WIP.md").replace(/\s+/g, " ");
    ok("the note's section 7 says it: the hash, the word, G6's miss, the low half's gain with its aim unchanged", /## 7\. The result/.test(note) && note.includes("sha256 c5f9de007f1a9b082fd694b81277af44e3a7491f8984dfdb0d488049dc33a6ef") &&
        /\*\*CANNOT BE TOLD\*\*: on both sets the corrected tally aims the homed lives further from home/.test(note) && /\*\*G6's D_aim interval misses by 0\.0026\*\*/.test(note) &&
        /\*\*The low half gains \+0\.15 of home with an aim at the turn almost unchanged\*\*/.test(note));
    const a = C.flyAim("HOMEP", 1, 1, F, C.G5.slice(0, 2), null), b = C.flyAim("H16BYC", 12, 2, F, C.G6.slice(0, 1));
    const ra = RF.lines.find((r) => r.kind === "fly" && r.arm === "HOMEP" && r.s === 1 && r.set === 1), rb = RF.lines.find((r) => r.kind === "fly" && r.arm === "H16BYC" && r.s === 12 && r.set === 2);
    const keys = ["corr", "own", "corrAim", "ownAim"], cut = (r, n) => keys.map((k) => r[k].slice(0, n));
    ok("!! FLOWN AGAIN TO THE BIT: HOMEP draw 1's first two lives of G5 and H16BYC draw 12's first of G6 are the committed homes and aims, both ways", J(keys.map((k) => a[k])) === J(cut(ra, 2)) && J(keys.map((k) => b[k])) === J(cut(rb, 1)) &&
        a.weightsHash === ra.weightsHash && b.weightsHash === rb.weightsHash, J([a.corrAim, ra.corrAim.slice(0, 2), b.own, rb.own.slice(0, 1)]));
});

console.log(`\nflyGainHomedCost-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
