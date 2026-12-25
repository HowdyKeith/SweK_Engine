// WebGLEngine/brain/subFleetLate-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node brain/subFleetLate-selfcheck.mjs      (about 30 s)
// SABOTAGE LOG (22 mutants, each run red BY NAME then restored): w120 bar 121 (1 red); w150 bar 151 (1); w180 bar 170 (1); time-only with the detour at 2.5 (2); time-only with detour 2.5 and floor 300 (2); w150 without its 5 s look-ahead (1); w150 without the watchdog (0 "FAIL" lines the first time: the keelOptions row read `.watchdog.elapsedS` on undefined and the gate CRASHED, exit 1, instead of going red by name -> the row now reads it with `?.`, re-run 2 red); elapsed >= (1); GAIN bar 0.6 (3); KEEPS MOVING bar 0.85 (3); V3 strict (1); V4 strict (1); V5 strict (1); V6 strict at the upper step (1); V6 strict at the lower step (1); V8 non-strict (1); BOTH dropping an arm (2); verdict OR (2); --write guard off (1); second-write guard off (1); HELD43 short by one seed (2); OUT naming HELD42's file (2).
// A FINDING while writing it: the first run of this gate found the study's OUT still named brain/subFleetHeld42.jsonl (copied from FOLLOW-UP 42): a --write would have refused for FOLLOW-UP 42's data, or overwritten nothing and written the wrong file. Fixed before anything was flown.
//
// FOLLOW-UP 43 of brain/SUB_FIELD_NAV_WIP.md (the time-only give-up bars), held to its word before HELD43 is flown: the arms and options (the path rule at infinity); the time bars at their boundaries; the study's judgements at each boundary (the verdict, BOTH, V1 to V8); the command.
"use strict";
// v4951 (the ship's rig verify) -- the --write row compared the command's NATIVE path (path.join) with a forward-slash endsWith, so it went red on the win32 rig;
// it now normalises separators before comparing. SABOTAGE (run, then tools/ship/subFleetLateStudy.mjs restored md5-identical): its output file named .json
// instead of .jsonl -> 2 RED, by name: the arms row and this write row, on linux.
import * as F from "./subFleetNav.mjs";
import * as TN from "./subTankNav.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as V from "../tools/ship/subFleetLateStudy.mjs";
import * as S12 from "../tools/ship/subFleetStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
console.log("subFleetLate-selfcheck -- the time-only give-up bars\n");

console.log("1. THE ARMS");
const WD = (e) => ({ elapsedS: e, detour: Infinity, minPath: Infinity });
ok("!! the names and the time-only watchdog: path rule at infinity, bars 120, 150, 180 s", F.KEEL_H5W120 === "fleet-keel-h5w120" && F.KEEL_H5W150 === "fleet-keel-h5w150" && F.KEEL_H5W180 === "fleet-keel-h5w180" && [120, 150, 180].every((e) => F.timeOnly(e).elapsedS === e && F.timeOnly(e).detour === Infinity && F.timeOnly(e).minPath === Infinity));
ok("!! keelOptions: each carries keel, hold 1, [5] and its bar; the FOLLOW-UP 42 and earlier arms are unchanged", [120, 150, 180].every((e) => { const o = F.keelOptions(`fleet-keel-h5w${e}`); return o.keel === true && o.holdSpeed === 1 && same(o.horizons, [5]) && o.watchdog?.elapsedS === e && o.watchdog?.detour === Infinity && o.watchdog?.minPath === Infinity; }) && same(F.keelOptions("fleet-keel-h5wd"), { keel: true, holdSpeed: 1, horizons: [5], watchdog: { elapsedS: 120, detour: 2.5, minPath: 300 } }) && same(F.keelOptions("fleet-keel-h5"), { keel: true, holdSpeed: 1, horizons: [5] }));
ok("!! the study's arms (reference, h5 control, w120, w150 designated, w180), HELD43 seeds 43001 to 43030, DEV 1 to 10, the file, the bars, BOTH's arms", same(V.ARMS, ["any+predict", "fleet-keel-h5", "fleet-keel-h5w120", "fleet-keel-h5w150", "fleet-keel-h5w180"]) && V.DESIGNATED === "fleet-keel-h5w150" && same(V.KEEL_ARMS, ["fleet-keel-h5", "fleet-keel-h5w120", "fleet-keel-h5w150", "fleet-keel-h5w180"]) && V.HELD43.length === 30 && V.HELD43[0] === 43001 && V.HELD43[29] === 43030 && V.SETS.held43 === V.HELD43 && same(V.SETS.dev, F.SETS.dev) && V.OUT === "brain/subFleetHeld43.jsonl" && same(V.THRESH, { contactFraction: 0.5, arrivalFraction: 0.9 }));
ok("flyFleet refuses an unknown arm and names the new ones", (() => { try { F.flyFleet(S12.pilot, 1, 4, "nope", { seconds: 1 }); return false; } catch (e) { return ["fleet-keel-h5w120", "fleet-keel-h5w150", "fleet-keel-h5w180"].every((a) => String(e.message).includes(a)); } })());

console.log("\n2. THE TIME BARS");
{
    const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })), scene = TN.tankScene(1);
    const mk = (x, y) => S.createState({ pos: [x, y, -25], speed: 2.5, heading: 0, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model });
    const sail = (wd, ts, at = () => [250, 150]) => { const nv = F.createFleetNavigator(scene, { seed: 3, keel: true, horizons: [5], watchdog: wd }); for (const t of ts) { const [x, y] = at(t); nv.step(mk(x, y), t, 0.05); } return nv.snapshot(); };
    ok("!! each bar is strict at its own second: at exactly 120, 150 and 180 s no watchdog; 0.05 s later it fires once", [120, 150, 180].every((e) => sail(WD(e), [0, e]).watchdogGoals === 0 && sail(WD(e), [0, e + 0.05]).watchdogGoals === 1));
    ok("!! a bar does not fire early: 120 s with the 150 s bar, 150 s with the 180 s bar", sail(WD(150), [0, 120.05]).watchdogGoals === 0 && sail(WD(180), [0, 150.05]).watchdogGoals === 0);
    ok("!! the path rule is inert: a courier flown 6 km in 100 s of jumping never fires a time-only watchdog; the same flight under FOLLOW-UP 42's watchdog does", (() => { const jump = (t) => [250, t % 0.2 < 0.1 ? 150 : 50]; const ts = []; for (let i = 0; i <= 2000; i++) ts.push(i * 0.05); return sail(WD(150), ts, jump).watchdogGoals === 0 && sail(F.WATCHDOG, ts, jump).watchdogGoals > 0; })());
    ok("!! the clock restarts at the new goal: a second fire only one bar later", sail(WD(150), [0, 150.05, 300]).watchdogGoals === 1 && sail(WD(150), [0, 150.05, 300.1]).watchdogGoals === 2);
    const names = ["fleet-keel-h5", "fleet-keel-h5w120", "fleet-keel-h5w150", "fleet-keel-h5w180"], runs = names.map((a) => F.flyFleet(S12.pilot, 2, 8, a, { seconds: 240 }));
    ok("!! over 240 s on seed 2 with eight subs the control never fires and each time bar fires at least once; the four flights differ", runs[0].watchdogGoals === 0 && runs[1].watchdogGoals > 0 && runs[2].watchdogGoals > 0 && runs[3].watchdogGoals > 0 && new Set(runs.map((r) => r.travel.toFixed(4))).size === 4 && runs.every((r) => Number.isInteger(r.stalls) && r.stalls >= 0 && r.stalls <= r.subs), runs.map((r) => `${r.arm}:${r.arrivals}/${r.stalls}/${r.watchdogGoals}`).join(" "));
    ok("!! a bar that is never reached is the control: on seed 1 with four subs no leg lasts past 120 s, so all four arms fly the same flight", (() => { const a = F.flyFleet(S12.pilot, 1, 4, "fleet-keel-h5", { seconds: 240 }), b = F.flyFleet(S12.pilot, 1, 4, "fleet-keel-h5w120", { seconds: 240 }); return a.travel === b.travel && a.arrivals === b.arrivals && b.watchdogGoals === 0; })());
}

console.log("\n3. THE STUDY");
{
    const cell = (n, arm, o = {}) => ({ n, arm, runs: 30, subs: n * 30, subContacts: 10, seaHits: 10, arrivals: 100, travel: 1000, plans: 1000, noRoutePlans: 100, fallbackPlans: 0, stalls: 10, watchdogGoals: 0, lost: 0, medianContacts: 1, ...o });
    const mk = (o) => { const c = {}; for (const n of F.SIZES) for (const a of V.ARMS) c[V.cellKey(n, a)] = cell(n, a, o[a] || {}); return c; };
    const D = "fleet-keel-h5w150";
    let j = V.judge(mk({ [D]: { subContacts: 5, arrivals: 90 } }));
    ok("!! GAIN at exactly half (10 of 20) and KEEPS MOVING at exactly 0.9: SUPPORTED; V1 and V2 follow", j.gain && j.moves && j.verdict === "SUPPORTED" && j.v1 && j.v2);
    ok("!! GAIN fails at 11 of 20: PARTLY", (() => { const q = V.judge(mk({ [D]: { subContacts: 5.5, arrivals: 90 } })); return !q.gain && q.moves && q.verdict === "PARTLY SUPPORTED"; })());
    ok("!! KEEPS MOVING fails at 179 of 200: PARTLY", (() => { const q = V.judge(mk({ [D]: { subContacts: 5, arrivals: 89.5 } })); return q.gain && !q.moves && q.verdict === "PARTLY SUPPORTED"; })());
    ok("neither: NOT SUPPORTED", V.judge(mk({ [D]: { subContacts: 9, arrivals: 50 } })).verdict === "NOT SUPPORTED");
    ok("!! BOTH lists, in order, exactly the keel arms holding both bars; at the boundaries they hold, one step off they do not; the reference is not a candidate", same(V.both(mk({ "fleet-keel-h5": { subContacts: 5, arrivals: 90 }, "fleet-keel-h5w120": { subContacts: 5.5, arrivals: 90 }, [D]: { subContacts: 5, arrivals: 89.5 }, "fleet-keel-h5w180": { subContacts: 4, arrivals: 95 } })), ["fleet-keel-h5", "fleet-keel-h5w180"]) && same(V.both(mk({})), []) && V.both(mk({ "any+predict": { subContacts: 0, arrivals: 100 } })).length === 0);
    ok("a missing reference or a missing keel arm gives an empty BOTH, never a throw", (() => { const c = mk({ [D]: { subContacts: 1, arrivals: 100 } }); for (const n of F.SIZES) delete c[V.cellKey(n, "any+predict")]; const c2 = mk({ [D]: { subContacts: 1, arrivals: 100 } }); for (const n of F.SIZES) delete c2[V.cellKey(n, D)]; return V.both(c).length === 0 && !V.both(c2).includes(D); })());
    ok("!! V3 w150's arrivals at least h5's: equal holds, below does not", V.judge(mk({})).v3 === true && V.judge(mk({ [D]: { arrivals: 99 } })).v3 === false);
    ok("!! V4 w180's arrivals at least h5's: equal holds, below does not", V.judge(mk({})).v4 === true && V.judge(mk({ "fleet-keel-h5w180": { arrivals: 99 } })).v4 === false);
    ok("!! V5 w120's arrivals at least h5's: equal holds, below does not", V.judge(mk({})).v5 === true && V.judge(mk({ "fleet-keel-h5w120": { arrivals: 99 } })).v5 === false);
    ok("!! V6 arrivals rise with the bar: equal holds; w150 below w120 or w180 below w150 fails", V.judge(mk({})).v6 === true && V.judge(mk({ "fleet-keel-h5w120": { arrivals: 101 } })).v6 === false && V.judge(mk({ "fleet-keel-h5w180": { arrivals: 99 } })).v6 === false && V.judge(mk({ "fleet-keel-h5w120": { arrivals: 90 }, [D]: { arrivals: 95 }, "fleet-keel-h5w180": { arrivals: 100 } })).v6 === true);
    ok("!! V7 holds exactly when BOTH is not empty", V.judge(mk({ [D]: { subContacts: 5, arrivals: 100 } })).v7 === true && V.judge(mk({})).v7 === false);
    ok("!! V8 w150's stalls fewer than h5's: one fewer holds, equal does not", V.judge(mk({ [D]: { stalls: 9 } })).v8 === true && V.judge(mk({})).v8 === false);
    ok("a missing cell is a miss, never a throw", (() => { const c = mk({}); for (const n of F.SIZES) { delete c[V.cellKey(n, "fleet-keel-h5")]; delete c[V.cellKey(n, "fleet-keel-h5w120")]; } const q = V.judge(c); return !q.v3 && !q.v4 && !q.v5 && !q.v6 && !q.v8; })());
    const runs = [{ n: 4, arm: "fleet-keel-h5w150", subs: 4, subContacts: 1, seaHits: 2, arrivals: 3, travel: 100, plans: 10, noRoutePlans: 1, fallbackPlans: 4, stalls: 2, watchdogGoals: 3, lost: 0 }, { n: 4, arm: "fleet-keel-h5w150", subs: 4, subContacts: 3, seaHits: 1, arrivals: 5, travel: 50, plans: 10, noRoutePlans: 0, fallbackPlans: 2, stalls: 1, watchdogGoals: 0, lost: 1 }, { n: 8, arm: "fleet-keel-h5", subs: 8, subContacts: 7, seaHits: 0, arrivals: 1, travel: 5, plans: 2, noRoutePlans: 0, fallbackPlans: 0, lost: 0 }];
    const cs = V.summarize(runs), k = cs[V.cellKey(4, "fleet-keel-h5w150")];
    ok("!! summarize sums per size and arm, only the cells flown", same(Object.keys(cs).sort(), ["4|fleet-keel-h5w150", "8|fleet-keel-h5"]) && k.runs === 2 && k.subContacts === 4 && k.arrivals === 8 && k.plans === 20 && k.noRoutePlans === 1 && k.stalls === 3 && k.watchdogGoals === 3 && k.lost === 1 && k.medianContacts === 2);
    ok("the table lists each cell and the text names BOTH and V1 to V8", V.table(cs, "t").split("\n").length === 4 && ["BOTH", "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8"].every((p) => V.verdictText(V.judge(cs)).includes(p)));
    const errs = []; const fakeRun = (seed, n, arm) => ({ arm, n, subs: n, subContacts: 0, seaHits: 0, arrivals: 0, travel: 0, plans: 0, noRoutePlans: 0, fallbackPlans: 0, lost: 0 });
    const cmd = (a, io = {}) => V.command(a, { out: () => {}, err: (m) => errs.push(m), exists: () => false, fly: fakeRun, ...io });
    ok("!! the command refuses an unknown set or argument, --write with dev, --write with --seeds, --seconds with held43, bad numbers, and a second write (nothing written)", cmd(["--set", "x"]) === 2 && cmd(["--bogus"]) === 2 && cmd(["--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held43", "--seeds", "2", "--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held43", "--seconds", "10"]) === 2 && cmd(["--seeds", "0"]) === 2 && cmd(["--seconds", "-1"]) === 2
        && (() => { let w = false; const r = cmd(["--set", "held43", "--write"], { exists: () => true, writeFile: () => { w = true; } }); return r === 2 && !w; })());
    let wrote = null;
    ok("--set held43 --write writes one line per run (30 x 2 x 5 = 300) to brain/subFleetHeld43.jsonl", cmd(["--set", "held43", "--write"], { writeFile: (f, d) => { wrote = [f, d]; } }) === 0 && wrote[0].replace(/\\/g, "/").endsWith("brain/subFleetHeld43.jsonl") && wrote[1].trim().split("\n").length === 300 && JSON.parse(wrote[1].split("\n")[0]).set === "held43");
    const order = []; cmd(["--set", "dev", "--seeds", "1"], { fly: (seed, n, arm) => { order.push(`${seed}|${n}|${arm}`); return fakeRun(seed, n, arm); } });
    ok("the runs go seed-major, then size, then arm", order.length === 10 && order[0] === "1|4|any+predict" && order[4] === "1|4|fleet-keel-h5w180" && order[5] === "1|8|any+predict" && order[9] === "1|8|fleet-keel-h5w180");
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exitCode = fails === 0 ? 0 : 1;
