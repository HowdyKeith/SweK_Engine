// WebGLEngine/brain/subRoughFloor-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node brain/subRoughFloor-selfcheck.mjs      (about 10 s)
// SABOTAGED 2026-12-20, 19 mutants, each alone on a backup copy and restored: the chord sign in du 4 red | profile exponent 4 -> 2 2 | the gaussian's 2 sigma^2 -> sigma^2 1 | v0 ignored 1 | the noisy condition given sd 0 1 | the ridge range's lower fraction 0.35 -> 0.25 1 |
//   the ridge height without the sinusoid at its centre 4 | the noise sd doubled 2 | the noise ignoring the tick 3 | the flight ignoring the noise 1 | FLOOR HELPS `>=` -> `>` 1 | NOISE-ROBUST `>=` -> `>` (reach) 1 | degeneracy `>` half -> `>=` 1 | clear `&&` -> `||` 2 |
//   groundings `<=` -> `<` (floor) 1 and (noise) 1 | --write allowed with dev 1 (the first pass of this mutant WROTE a file: the gate's command row gave it no writeFile; fixed by deleting the file, the row still reads the refusal) | R5's forecast 25 -> 35 1. ONE SURVIVOR, EQUIVALENT:
//   the crest check's tolerance 1.0 -> 99 (the crest as flown is the drawn crest to rounding, by construction: the ridge's height is computed from the floor at its centre, so the check cannot fire unless roughParams itself is broken, which its own rows catch).
//
// FOLLOW-UP 34 of brain/SUB_FIELD_NAV_WIP.md, held to its word before HELD34 is flown: the constants; the floor by hand (the crest, the profile, the flat floor); the noise (deterministic, zero mean, the sd asked); the flight (sonarSd 0 is the old flight; unknown condition refused);
// the study (the registered judgements by hand, the degeneracy check, the command's arguments).
"use strict";
// v4951 (the ship's rig verify) -- the --write row compared the command's NATIVE path (path.join) with a forward-slash endsWith, so it went red on the win32 rig;
// it now normalises separators before comparing. SABOTAGE (run, then tools/ship/subRoughFloorStudy.mjs restored md5-identical): its output file named .json
// instead of .jsonl -> 2 RED, by name: the arms row and this write row, on linux.
import * as R from "./subRoughFloor.mjs";
import * as T from "./subTerrain3dNav.mjs";
import * as H from "./subHardNav.mjs";
import * as MT from "./missionTask.mjs";
import * as S from "../tools/ship/subRoughFloorStudy.mjs";
import * as P from "../tools/ship/subTerrainStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const near = (a, b, e = 1e-9) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throws = (f) => { try { f(); return false; } catch { return true; } };
console.log("subRoughFloor-selfcheck -- a floor that rises into the vessel's depth\n");

console.log("1. THE CONSTANTS");
ok("!! the conditions exact and noisy; the sonar error is the terrain mission's 0.3 m", same(R.CONDITIONS, ["exact", "noisy"]) && R.SONAR_SD === 0.3 && R.SONAR_SD === MT.SONAR_NOISE);
ok("!! HELD34 is seeds 34001 to 34060; DEV is subHardNav's 1 to 30", R.HELD34.length === 60 && R.HELD34[0] === 34001 && R.HELD34[59] === 34060 && R.SETS.held34 === R.HELD34 && R.SETS.dev === T.SETS.dev);
ok("!! the registered ranges: base 25..45, sinusoid 2..4 m over 100..160 m, ridge at 0.35..0.65 of the chord, 20 m off, sigma 22, half width 50..90, crest 14..26", same(R.ROUGH, { baseLo: 25, baseHi: 45, aLo: 2, aHi: 4, lLo: 100, lHi: 160, fracLo: 0.35, fracHi: 0.65, offMax: 20, sigma: 22, halfLo: 50, halfHi: 90, crestLo: 14, crestHi: 26 }));
ok("the study writes its flights to brain/subRoughFloorHeld34.jsonl", S.OUT === "brain/subRoughFloorHeld34.jsonl");
ok("!! the study's rule: floor gain 8, groundings at most half, noise reach 3, noise groundings 2; R1 15, R2 3, R3 45, R7 10; the clear margin 3 m", same(S.RULE, { floorGain: 8, floorGroundFrac: 0.5, noiseReach: 3, noiseGround: 2, r1: 15, r2: 3, r3: 45, r7: 10 }) && S.CLEAR_M === 3);

console.log("\n2. THE FLOOR");
{
    let inRange = true, det = true, crestOk = true;
    for (let seed = 1; seed <= 40; seed++) {
        const q = R.roughParams(seed), r = R.ROUGH;
        if (!(q.base >= r.baseLo && q.base <= r.baseHi && q.a >= r.aLo && q.a <= r.aHi && q.l >= r.lLo && q.l <= r.lHi && q.half >= r.halfLo && q.half <= r.halfHi && q.crest >= r.crestLo && q.crest <= r.crestHi && Math.abs(q.v0) <= r.offMax && q.H >= 0)) inRange = false;
        const chord = Math.hypot(H.hardScenario(seed, T.KIND).goal.x - H.hardScenario(seed, T.KIND).start.x, H.hardScenario(seed, T.KIND).goal.y - H.hardScenario(seed, T.KIND).start.y);
        if (!(q.u0 >= r.fracLo * chord - 1e-6 && q.u0 <= r.fracHi * chord + 1e-6)) inRange = false;
        if (!same(q, R.roughParams(seed))) det = false;
        if (!near(R.crestAt(q).depth, q.crest, 1.0)) crestOk = false;
    }
    ok("!! roughParams in the registered ranges for 40 seeds, and the ridge on the middle third of the chord", inRange);
    ok("roughParams deterministic; the crest as flown within 1 m of the crest drawn", det && crestOk);
    ok("different seeds draw different floors", !same(R.roughParams(1), R.roughParams(2)));
    const flat = { base: 30, a: 0, l: 100, p: 0, u0: 100, v0: 0, half: 60, crest: 30, H: 0, ux: 1, uy: 0, sx: 0, sy: 0 }, ridge = { ...flat, H: 12, crest: 18 }, f = R.floorFn(flat), g = R.floorFn(ridge);
    ok("!! a flat floor is its base everywhere", near(f(0, 0), 30) && near(f(333, -77), 30));
    ok("!! the ridge's crest is base - H at its centre line", near(g(100, 0), 18));
    ok("the ridge falls to the base far along the chord (5 sigma) and far across it (3 half widths)", near(g(100 + 5 * R.ROUGH.sigma, 0), 30, 1e-4) && near(g(100, 180), 30, 1e-9));
    ok("the profile across is flat-topped: 99% of the height at half a half width, 37% at one", near(30 - g(100, 30), 12 * Math.exp(-0.0625), 1e-9) && near(30 - g(100, 60), 12 * Math.exp(-1), 1e-9));
    ok("the profile along the chord is Gaussian: exp(-1/2) of the height at one sigma", near(30 - g(100 + R.ROUGH.sigma, 0), 12 * Math.exp(-0.5), 1e-9) && near(g(100 + 17, 0), g(100 - 17, 0)));
    const turned = { ...flat, H: 12, ux: 0, uy: 1, u0: 100 }, gt = R.floorFn(turned);
    ok("a chord along +y puts the ridge across x: the crest at y = 100, and the profile across is in x", near(gt(0, 100), 30 - 12) && near(gt(60, 100), 30 - 12 * Math.exp(-1), 1e-9));
    const off = R.floorFn({ ...ridge, v0: 20 });
    ok("v0 shifts the ridge across the chord: the crest is at v = 20, not 0", near(off(100, 20), 18) && off(100, 0) > 18 + 0.1);
    const sin = R.floorFn({ ...flat, a: 3, l: 100, p: 0 });
    ok("the sinusoid runs along the chord: base + a sin(2 pi u / l)", near(sin(25, 999), 33, 1e-9) && near(sin(0, 5), 30));
}

console.log("\n3. THE READING ERROR");
{
    const t = (x, y) => 40 + 0 * x * y, n1 = T.noisyFloor(t, 5, 3, 0.3), n2 = T.noisyFloor(t, 5, 3, 0.3), n3 = T.noisyFloor(t, 5, 4, 0.3), n4 = T.noisyFloor(t, 6, 3, 0.3);
    ok("!! deterministic: the same seed, tick and point give the same reading", n1(10, 20) === n2(10, 20));
    ok("a fresh draw for another tick, another seed, another point", n1(10, 20) !== n3(10, 20) && n1(10, 20) !== n4(10, 20) && n1(10, 20) !== n1(10, 21));
    let m = 0, v = 0; const K = 4000; for (let k = 0; k < K; k++) m += T.noisyFloor(t, 1, k, 0.3)(1, 2) - 40;
    m /= K; for (let k = 0; k < K; k++) v += (T.noisyFloor(t, 1, k, 0.3)(1, 2) - 40 - m) ** 2; v = Math.sqrt(v / K);
    ok("!! over 4000 ticks the error has mean 0 (within 0.03) and the sd asked (within 5 percent)", Math.abs(m) < 0.03 && Math.abs(v - 0.3) < 0.015, `mean ${m.toFixed(4)}, sd ${v.toFixed(4)}`);
    ok("sd 0.6 doubles the spread", Math.abs(Math.sqrt(Array.from({ length: 2000 }, (_, k) => (T.noisyFloor(t, 1, k, 0.6)(1, 2) - 40) ** 2).reduce((a, b) => a + b, 0) / 2000) - 0.6) < 0.03);
}

console.log("\n4. THE FLIGHT");
{
    const pilot = P.pilot, fn = R.floorFn(R.roughParams(7));
    ok("an unknown condition is refused", throws(() => R.flyRough(pilot, 7, "any", "dark")));
    const a = T.flyTerrain(pilot, 7, "any+floor", { terrain: fn }), b = T.flyTerrain(pilot, 7, "any+floor", { terrain: fn, sonarSd: 0 });
    ok("!! sonarSd 0 is the exact flight (the option's default changes nothing)", same(a, b));
    const e = R.flyRough(pilot, 7, "any+floor", "exact"), n = R.flyRough(pilot, 7, "any+floor", "noisy");
    ok("!! the exact condition is flyTerrain over the rough floor; the record carries the condition and the crest", same({ ...e, condition: undefined, crest: undefined }, { ...a, condition: undefined, crest: undefined }) && e.condition === "exact" && n.condition === "noisy" && near(e.crest, R.roughParams(7).crest));
    ok("the noisy flight differs from the exact one in the floor gap it keeps (the reading moved the target)", n.minFloor !== e.minFloor);
    const all = R.evaluateRough(pilot, [7, 8]);
    ok("evaluateRough: seed-major, then condition, then arm, 12 flights for two seeds", all.length === 12 && all[0].seed === 7 && all[0].condition === "exact" && all[0].arm === "any" && all[3].condition === "noisy" && all[3].arm === "any" && all[6].seed === 8);
    ok("`any` flies blind to the floor: its flight is the same in both conditions", same({ ...all[0], condition: 0 }, { ...all[3], condition: 0 }));
}

console.log("\n5. THE STUDY");
{
    const cell = (reached, grounded, collided, dived = 0, time = 100) => ({ n: 60, reached, rate: reached / 60, grounded, collided, left: 0, timeout: 60 - reached - grounded - collided, other: 0, dived, medianTime: time });
    const fl = (arm, cond, seed, status, path = 100, t = 100, dives = 0) => ({ arm, condition: cond, seed, status, reached: status === "reached", grounded: status === "grounded", path, chord: 100, t: status === "reached" ? t : null, dives });
    const mkFlights = (counts) => { const out = []; for (const cond of R.CONDITIONS) for (const [arm, [reach, ground]] of Object.entries(counts[cond])) for (let i = 0; i < 20; i++) out.push(fl(arm, cond, i + 1, i < reach ? "reached" : i < reach + ground ? "grounded" : "timeout")); return out; };
    const same2 = { any: [4, 14], "any+floor": [14, 3], "any+3d": [14, 3] };
    let j = S.judge(mkFlights({ exact: same2, noisy: same2 }));
    ok("!! FLOOR HELPS at exactly +8 reached and groundings at most half (here 14 vs 4 is +10; 3 against 14)", j.floorHelps === true);
    j = S.judge(mkFlights({ exact: { any: [8, 6], "any+floor": [15, 3], "any+3d": [15, 3] }, noisy: same2 }));
    ok("!! FLOOR HELPS needs the +8: 15 against 8 is +7, not enough", j.floorHelps === false);
    j = S.judge(mkFlights({ exact: { any: [7, 6], "any+floor": [15, 3], "any+3d": [15, 3] }, noisy: same2 }));
    ok("!! FLOOR HELPS at +8 exactly (15 against 7)", j.floorHelps === true);
    j = S.judge(mkFlights({ exact: { any: [7, 6], "any+floor": [15, 4], "any+3d": [15, 4] }, noisy: same2 }));
    ok("!! FLOOR HELPS needs groundings at most half (4 against 6 is more than half)", j.floorHelps === false);
    j = S.judge(mkFlights({ exact: { any: [7, 6], "any+floor": [15, 3], "any+3d": [15, 3] }, noisy: { any: [7, 6], "any+floor": [12, 5], "any+3d": [12, 5] } }));
    ok("!! NOISE-ROBUST at -3 reached and +2 groundings exactly (12 of 15, 5 of 3)", j.noiseRobust === true);
    j = S.judge(mkFlights({ exact: { any: [7, 6], "any+floor": [15, 3], "any+3d": [15, 3] }, noisy: { any: [7, 6], "any+floor": [11, 5], "any+3d": [11, 5] } }));
    ok("!! NOISE-ROBUST fails at 11 of 15 (-4)", j.noiseRobust === false);
    j = S.judge(mkFlights({ exact: { any: [7, 6], "any+floor": [15, 3], "any+3d": [15, 3] }, noisy: { any: [7, 6], "any+floor": [12, 6], "any+3d": [12, 6] } }));
    ok("!! NOISE-ROBUST fails at +3 groundings", j.noiseRobust === false);
    const ex = S.expectations(S.judge(mkFlights({ exact: { any: [4, 15], "any+floor": [15, 3], "any+3d": [15, 3] }, noisy: same2 })));
    ok("expectations: eight, in the order R1 to R8, each with its forecast percent", ex.length === 8 && same(ex.map((x) => x[1]), [65, 65, 55, 70, 25, 60, 45, 70]) && ex[0][0].startsWith("R1") && ex[7][0].startsWith("R8"));
    ok("R1 is at least 15 of 60 and R2 at most 3 (the counts here are of 20, so R1 holds at 15 and R2 holds at 3)", ex[0][2] === true && ex[1][2] === true);
    ok("R3 is at least 45 of 60 (15 of 20 fails)", ex[2][2] === false);
    // checks
    const seeds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const ck = S.checksOf(seeds, [{ seed: 1, condition: "exact", arm: "any", path: NaN }]);
    ok("!! a path that is not finite fails the checks and names the flight", ck.ok === false && ck.failures.some((f) => f.includes("1 exact any")));
    const ck2 = S.checksOf(seeds, []);
    ok("the checks on ten DEV seeds pass and count the seeds under the floor and the clear ones", ck2.ok === true && ck2.under + 0 === seeds.filter((s) => { const g = S.endGaps(s); return g.start <= 0 || g.goal <= 0; }).length && ck2.clear === seeds.filter(S.endsClear).length);
    const ck3 = S.checksOf(Array.from({ length: 30 }, (_, i) => i + 1), []);
    ok("!! DEV 1 to 30: 9 seeds have a start or goal at or under the floor and 17 are clear by 3 m (the DEV note's figures), not degenerate", ck3.ok && ck3.under === 9 && ck3.clear === 17, `${ck3.under}, ${ck3.clear}`);
    ok("the degeneracy bar is MORE than half: exactly half passes", S.checksOf(Array.from({ length: 4 }, () => 1), []).ok === (S.endGaps(1).start > 0 && S.endGaps(1).goal > 0));
    // command
    const errs = []; const cmd = (a, io = {}) => S.command(a, { out: () => {}, err: (m) => errs.push(m), flights: () => [], ...io });
    ok("!! the command refuses an unknown set, an unknown argument, --write with dev, --write with --seeds, a bad --seeds", cmd(["--set", "x"]) === 2 && cmd(["--bogus"]) === 2 && cmd(["--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held34", "--seeds", "3", "--write"]) === 2 && cmd(["--seeds", "0"]) === 2 && cmd(["--seeds", "2.5"]) === 2);
    let wrote = null; const lines = [];
    ok("--set held34 --write writes one line per flight to the file", cmd(["--set", "held34", "--write"], { out: (m) => lines.push(m), flights: (s) => [{ seed: s[0], condition: "exact", arm: "any", path: 1, status: "reached", reached: true, chord: 1, t: 1, dives: 0 }], writeFile: (f, d) => { wrote = [f, d]; } }) === 0 && wrote && wrote[0].replace(/\\/g, "/").endsWith("brain/subRoughFloorHeld34.jsonl") && wrote[1].trim().split("\n").length === 1 && JSON.parse(wrote[1]).set === "held34");
    ok("a real set prints the expectations; DEV does not", lines.some((l) => l.includes("expectation (about")) && (() => { const d = []; cmd(["--set", "dev"], { out: (m) => d.push(m) }); return !d.some((l) => l.includes("expectation (about")); })());
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exitCode = fails === 0 ? 0 : 1;
