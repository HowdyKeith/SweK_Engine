// WebGLEngine/brain/subFleetSweep-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node brain/subFleetSweep-selfcheck.mjs      (about 20 s)
// SABOTAGE LOG (17 mutants, each run red BY NAME then restored, all 17 red): h10 at 12 s (2 red); h20 at 25 s (2); h15f0 without the 0 s rung (3); h10 without the keel (1); GAIN bar 0.6 (2); KEEPS MOVING bar 0.85 (2); PEAK tie to the shorter (1); PEAK including the 30 s arm (1); Z3 tests 10 s (1); chains strict (2); Z6 on counts not shares (1); Z5 on sea hits (1); Z7 strict (1); verdict OR (2); --write guard off (1); second-write guard off (1); HELD39 short by one seed (2). One row written from a guess was wrong on first run (no-route plans over 60 s are not monotone in the look-ahead: 19/14/15/12/5 for 30/10/15/20/15+0 s) and was dropped, not bent.
//
// FOLLOW-UP 39 of brain/SUB_FIELD_NAV_WIP.md (the look-ahead sweep), held to its word before HELD39 is flown: the arms and options; the navigator at 10, 15, 20 and 30 s on the probe of subFleetRoute-selfcheck; the study's judgements at each boundary (PEAK, the three chains, the verdict); the command.
"use strict";
// v4951 (the ship's rig verify) -- the --write row compared the command's NATIVE path (path.join) with a forward-slash endsWith, so it went red on the win32 rig;
// it now normalises separators before comparing. SABOTAGE (run, then tools/ship/subFleetSweepStudy.mjs restored md5-identical): its output file named .json
// instead of .jsonl -> 2 RED, by name: the arms row and this write row, on linux.
import * as F from "./subFleetNav.mjs";
import * as TN from "./subTankNav.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as V from "../tools/ship/subFleetSweepStudy.mjs";
import * as S12 from "../tools/ship/subFleetStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
console.log("subFleetSweep-selfcheck -- the look-ahead sweep\n");

console.log("1. THE ARMS");
ok("!! the names and the look-aheads: h10 [10], h20 [20], h15f0 [15, 0]", F.KEEL_H10 === "fleet-keel-h10" && F.KEEL_H20 === "fleet-keel-h20" && F.KEEL_H15F0 === "fleet-keel-h15f0" && same(F.H10_HORIZONS, [10]) && same(F.H20_HORIZONS, [20]) && same(F.H15F0_HORIZONS, [15, 0]));
ok("!! keelOptions: each carries keel, hold 1 and its look-aheads; the earlier arms are unchanged", same(F.keelOptions("fleet-keel-h10"), { keel: true, holdSpeed: 1, horizons: [10] }) && same(F.keelOptions("fleet-keel-h20"), { keel: true, holdSpeed: 1, horizons: [20] }) && same(F.keelOptions("fleet-keel-h15f0"), { keel: true, holdSpeed: 1, horizons: [15, 0] }) && same(F.keelOptions("fleet-keel-h15"), { keel: true, holdSpeed: 1, horizons: [15] }) && same(F.keelOptions("fleet-keel"), { keel: true, holdSpeed: 1 }));
ok("!! the study's arms (reference, keel, h10, h15 designated, h20, h15f0), HELD39 seeds 39001 to 39030, DEV 1 to 10, the file, the bars", same(V.ARMS, ["any+predict", "fleet-keel", "fleet-keel-h10", "fleet-keel-h15", "fleet-keel-h20", "fleet-keel-h15f0"]) && V.DESIGNATED === "fleet-keel-h15" && V.HELD39.length === 30 && V.HELD39[0] === 39001 && V.HELD39[29] === 39030 && V.SETS.held39 === V.HELD39 && same(V.SETS.dev, F.SETS.dev) && V.OUT === "brain/subFleetHeld39.jsonl" && same(V.THRESH, { contactFraction: 0.5, arrivalFraction: 0.9 }) && same(V.LOOKS, [[10, "fleet-keel-h10"], [15, "fleet-keel-h15"], [20, "fleet-keel-h20"], [30, "fleet-keel"]]));
ok("flyFleet refuses an unknown arm and names the new ones", (() => { try { F.flyFleet(S12.pilot, 1, 4, "nope", { seconds: 1 }); return false; } catch (e) { return ["fleet-keel-h10", "fleet-keel-h20", "fleet-keel-h15f0"].every((a) => String(e.message).includes(a)); } })());

console.log("\n2. THE NAVIGATOR");
{
    const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })), scene = TN.tankScene(1), x = 250, y = 150;
    const st = S.createState({ pos: [x, y, -25], speed: 2.5, heading: 0, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model });
    const subs = [[277.6, 151.5, -0.94, -2.32], [256.1, 107.9, -2.37, -0.79], [275.5, 135.9, 1.64, -1.89], [294.3, 153.6, -2.37, 0.81], [220, 146.3, 2.32, 0.94], [220.6, 155.6, -0.58, -2.43]].map(([sx, sy, vx, vy]) => ({ x: sx, y: sy, vx, vy, depth: 25 }));
    const probe = (o) => { const nv = F.createFleetNavigator(scene, { seed: 3, others: () => subs, keel: true, ...o }), t = nv.step(st, 0, 0.05), s = nv.snapshot(); return { noRoute: s.noRoutePlans, fallback: s.fallbackPlans, speed: t.speed }; };
    ok("!! on the crossing probe 10 and 15 s find a route, 20 and 30 s do not and hold at 1 m/s", same(probe({ horizons: F.H10_HORIZONS }), { noRoute: 0, fallback: 0, speed: 3 }) && same(probe({ horizons: F.H15_HORIZONS }), { noRoute: 0, fallback: 0, speed: 3 }) && same(probe({ horizons: F.H20_HORIZONS }), { noRoute: 1, fallback: 0, speed: 1 }) && same(probe({}), { noRoute: 1, fallback: 0, speed: 1 }));
    ok("!! [20, 0] falls back (one fallback plan, no hold); [15, 0] needs none", same(probe({ horizons: [20, 0] }), { noRoute: 0, fallback: 1, speed: 3 }) && same(probe({ horizons: F.H15F0_HORIZONS }), { noRoute: 0, fallback: 0, speed: 3 }));
    const runs = ["fleet-keel", "fleet-keel-h10", "fleet-keel-h15", "fleet-keel-h20", "fleet-keel-h15f0"].map((a) => F.flyFleet(S12.pilot, 1, 8, a, { seconds: 60 }));
    ok("!! over 60 s with eight subs the five keel arms are five different flights; the single look-aheads never fall back", new Set(runs.map((r) => r.travel.toFixed(6))).size === 5 && [0, 1, 2, 3].every((i) => runs[i].fallbackPlans === 0) && runs.map((r) => r.arm).join() === "fleet-keel,fleet-keel-h10,fleet-keel-h15,fleet-keel-h20,fleet-keel-h15f0", runs.map((r) => r.travel.toFixed(0)).join("/"));
}

console.log("\n3. THE STUDY");
{
    const cell = (n, arm, o = {}) => ({ n, arm, runs: 30, subs: n * 30, subContacts: 10, seaHits: 10, arrivals: 100, travel: 1000, plans: 1000, noRoutePlans: 100, fallbackPlans: 0, lost: 0, medianContacts: 1, ...o });
    const mk = (o) => { const c = {}; for (const n of F.SIZES) for (const a of V.ARMS) c[V.cellKey(n, a)] = cell(n, a, o[a] || {}); return c; };
    let j = V.judge(mk({ "fleet-keel-h15": { subContacts: 5, arrivals: 90 } }));
    ok("!! GAIN at exactly half (10 of 20) and KEEPS MOVING at exactly 0.9: SUPPORTED; Z1 and Z2 follow", j.gain && j.moves && j.verdict === "SUPPORTED" && j.z1 && j.z2);
    ok("!! GAIN fails at 11 of 20: PARTLY", (() => { const q = V.judge(mk({ "fleet-keel-h15": { subContacts: 5.5, arrivals: 90 } })); return !q.gain && q.moves && q.verdict === "PARTLY SUPPORTED"; })());
    ok("!! KEEPS MOVING fails at 179 of 200: PARTLY", (() => { const q = V.judge(mk({ "fleet-keel-h15": { subContacts: 5, arrivals: 89.5 } })); return q.gain && !q.moves && q.verdict === "PARTLY SUPPORTED"; })());
    ok("neither: NOT SUPPORTED", V.judge(mk({ "fleet-keel-h15": { subContacts: 9, arrivals: 50 } })).verdict === "NOT SUPPORTED");
    const pk = (a10, a15, a20) => V.peak(mk({ "fleet-keel-h10": { arrivals: a10 }, "fleet-keel-h15": { arrivals: a15 }, "fleet-keel-h20": { arrivals: a20 } }));
    ok("!! PEAK: the most arrivals of 10, 15, 20; a tie goes to the longer look-ahead; the 30 s arm is not a candidate", pk(120, 110, 100) === 10 && pk(100, 120, 110) === 15 && pk(100, 110, 120) === 20 && pk(120, 120, 100) === 15 && pk(100, 120, 120) === 20 && pk(110, 110, 110) === 20 && V.peak(mk({ "fleet-keel": { arrivals: 999 } })) === 20);
    ok("!! Z3 holds exactly when PEAK is 15", V.judge(mk({ "fleet-keel-h15": { arrivals: 120 } })).z3 === true && V.judge(mk({ "fleet-keel-h10": { arrivals: 120 } })).z3 === false && V.judge(mk({ "fleet-keel-h20": { arrivals: 120 } })).z3 === false);
    const dec = (k, v) => mk({ "fleet-keel-h10": { [k]: v[0] }, "fleet-keel-h15": { [k]: v[1] }, "fleet-keel-h20": { [k]: v[2] }, "fleet-keel": { [k]: v[3] } });
    ok("!! Z4 (arrivals): 10 >= 15 >= 20 >= 30 holds with ties, a rise anywhere breaks it", V.judge(dec("arrivals", [4, 3, 2, 1])).z4 === true && V.judge(dec("arrivals", [3, 3, 3, 3])).z4 === true && V.judge(dec("arrivals", [4, 3, 3.5, 1])).z4 === false && V.judge(dec("arrivals", [3, 4, 2, 1])).z4 === false && V.judge(dec("arrivals", [4, 3, 2, 2.5])).z4 === false);
    ok("!! Z5 (sub contacts): the same chain on contacts", V.judge(dec("subContacts", [4, 3, 2, 1])).z5 === true && V.judge(dec("subContacts", [4, 3, 3.5, 1])).z5 === false && V.judge(dec("subContacts", [4, 3, 2, 2.5])).z5 === false);
    ok("!! Z6 (no-route share rises with the look-ahead): 10 <= 15 <= 20 <= 30 holds with ties, a fall anywhere breaks it; the share is of plans", V.judge(dec("noRoutePlans", [10, 20, 30, 40])).z6 === true && V.judge(dec("noRoutePlans", [10, 10, 10, 10])).z6 === true && V.judge(dec("noRoutePlans", [10, 30, 20, 40])).z6 === false && V.judge(dec("noRoutePlans", [10, 20, 30, 25])).z6 === false
        && V.judge(mk({ "fleet-keel-h10": { noRoutePlans: 50, plans: 500 }, "fleet-keel-h15": { noRoutePlans: 100, plans: 1000 } })).z6 === true && V.judge(mk({ "fleet-keel-h10": { noRoutePlans: 100, plans: 500 }, "fleet-keel-h15": { noRoutePlans: 100, plans: 1000 } })).z6 === false);
    ok("!! Z7 h15f0's arrivals at least h15's: equal holds, below does not", V.judge(mk({ "fleet-keel-h15f0": { arrivals: 100 } })).z7 === true && V.judge(mk({ "fleet-keel-h15f0": { arrivals: 99 } })).z7 === false);
    ok("a missing cell is a miss, never a throw", (() => { const c = mk({}); for (const n of F.SIZES) { delete c[V.cellKey(n, "fleet-keel-h20")]; delete c[V.cellKey(n, "fleet-keel-h15f0")]; } const q = V.judge(c); return q.peak === null && !q.z3 && !q.z4 && !q.z5 && !q.z6 && !q.z7; })());
    const runs = [{ n: 4, arm: "fleet-keel-h15", subs: 4, subContacts: 1, seaHits: 2, arrivals: 3, travel: 100, plans: 10, noRoutePlans: 1, fallbackPlans: 4, lost: 0 }, { n: 4, arm: "fleet-keel-h15", subs: 4, subContacts: 3, seaHits: 1, arrivals: 5, travel: 50, plans: 10, noRoutePlans: 0, fallbackPlans: 2, lost: 1 }, { n: 8, arm: "fleet-keel-h20", subs: 8, subContacts: 7, seaHits: 0, arrivals: 1, travel: 5, plans: 2, noRoutePlans: 0, fallbackPlans: 0, lost: 0 }];
    const cs = V.summarize(runs), k = cs[V.cellKey(4, "fleet-keel-h15")];
    ok("!! summarize sums per size and arm, only the cells flown", same(Object.keys(cs).sort(), ["4|fleet-keel-h15", "8|fleet-keel-h20"]) && k.runs === 2 && k.subContacts === 4 && k.arrivals === 8 && k.plans === 20 && k.noRoutePlans === 1 && k.fallbackPlans === 6 && k.lost === 1 && k.medianContacts === 2);
    ok("the table lists each cell and the text names PEAK and Z1 to Z7", V.table(cs, "t").split("\n").length === 4 && ["PEAK", "Z1", "Z2", "Z3", "Z4", "Z5", "Z6", "Z7"].every((p) => V.verdictText(V.judge(cs)).includes(p)));
    const errs = []; const fakeRun = (seed, n, arm) => ({ arm, n, subs: n, subContacts: 0, seaHits: 0, arrivals: 0, travel: 0, plans: 0, noRoutePlans: 0, fallbackPlans: 0, lost: 0 });
    const cmd = (a, io = {}) => V.command(a, { out: () => {}, err: (m) => errs.push(m), exists: () => false, fly: fakeRun, ...io });
    ok("!! the command refuses an unknown set or argument, --write with dev, --write with --seeds, --seconds with held39, bad numbers, and a second write (nothing written)", cmd(["--set", "x"]) === 2 && cmd(["--bogus"]) === 2 && cmd(["--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held39", "--seeds", "2", "--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held39", "--seconds", "10"]) === 2 && cmd(["--seeds", "0"]) === 2 && cmd(["--seconds", "-1"]) === 2
        && (() => { let w = false; const r = cmd(["--set", "held39", "--write"], { exists: () => true, writeFile: () => { w = true; } }); return r === 2 && !w; })());
    let wrote = null;
    ok("--set held39 --write writes one line per run (30 x 2 x 6 = 360) to brain/subFleetHeld39.jsonl", cmd(["--set", "held39", "--write"], { writeFile: (f, d) => { wrote = [f, d]; } }) === 0 && wrote[0].replace(/\\/g, "/").endsWith("brain/subFleetHeld39.jsonl") && wrote[1].trim().split("\n").length === 360 && JSON.parse(wrote[1].split("\n")[0]).set === "held39");
    const order = []; cmd(["--set", "dev", "--seeds", "1"], { fly: (seed, n, arm) => { order.push(`${seed}|${n}|${arm}`); return fakeRun(seed, n, arm); } });
    ok("the runs go seed-major, then size, then arm", order.length === 12 && order[0] === "1|4|any+predict" && order[5] === "1|4|fleet-keel-h15f0" && order[6] === "1|8|any+predict" && order[11] === "1|8|fleet-keel-h15f0");
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exitCode = fails === 0 ? 0 : 1;
