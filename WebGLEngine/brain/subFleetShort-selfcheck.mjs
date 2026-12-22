// WebGLEngine/brain/subFleetShort-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node brain/subFleetShort-selfcheck.mjs      (about 20 s)
// SABOTAGE LOG (18 mutants, each run red BY NAME then restored, all 18 red): h0 at 1 s (2 red); h3 at 4 s (2); h5 at 6 s (2); h10f0 without the 0 s rung (3); h5 without the keel (1); GAIN bar 0.6 (2); KEEPS MOVING bar 0.85 (2); PEAK tie to the shorter (2); W3 including 10 s (1); chains strict (2); W6 factor 3 (1); W7 strict (1); W8 on counts not shares (1); W5 on sea hits (1); verdict OR (2); --write guard off (1); second-write guard off (1); HELD40 short by one seed (2).
//
// FOLLOW-UP 40 of brain/SUB_FIELD_NAV_WIP.md (the shorter look-aheads), held to its word before HELD40 is flown: the arms and options; the navigator at 0, 3, 5 and 10 s; the study's judgements at each boundary (PEAK, the chains, W6, W7, the verdict); the command.
"use strict";
// v4951 (the ship's rig verify) -- the --write row compared the command's NATIVE path (path.join) with a forward-slash endsWith, so it went red on the win32 rig;
// it now normalises separators before comparing. SABOTAGE (run, then tools/ship/subFleetShortStudy.mjs restored md5-identical): its output file named .json
// instead of .jsonl -> 2 RED, by name: the arms row and this write row, on linux.
import * as F from "./subFleetNav.mjs";
import * as TN from "./subTankNav.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as V from "../tools/ship/subFleetShortStudy.mjs";
import * as S12 from "../tools/ship/subFleetStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
console.log("subFleetShort-selfcheck -- the shorter look-aheads\n");

console.log("1. THE ARMS");
ok("!! the names and the look-aheads: h0 [0], h3 [3], h5 [5], h10f0 [10, 0]", F.KEEL_H0 === "fleet-keel-h0" && F.KEEL_H3 === "fleet-keel-h3" && F.KEEL_H5 === "fleet-keel-h5" && F.KEEL_H10F0 === "fleet-keel-h10f0" && same(F.H0_HORIZONS, [0]) && same(F.H3_HORIZONS, [3]) && same(F.H5_HORIZONS, [5]) && same(F.H10F0_HORIZONS, [10, 0]));
ok("!! keelOptions: each carries keel, hold 1 and its look-aheads; the earlier arms are unchanged", same(F.keelOptions("fleet-keel-h0"), { keel: true, holdSpeed: 1, horizons: [0] }) && same(F.keelOptions("fleet-keel-h3"), { keel: true, holdSpeed: 1, horizons: [3] }) && same(F.keelOptions("fleet-keel-h5"), { keel: true, holdSpeed: 1, horizons: [5] }) && same(F.keelOptions("fleet-keel-h10f0"), { keel: true, holdSpeed: 1, horizons: [10, 0] }) && same(F.keelOptions("fleet-keel-h10"), { keel: true, holdSpeed: 1, horizons: [10] }) && same(F.keelOptions("fleet-keel"), { keel: true, holdSpeed: 1 }));
ok("!! the study's arms (reference, h10, h0, h3, h5 designated, h10f0), HELD40 seeds 40001 to 40030, DEV 1 to 10, the file, the bars, the look-aheads", same(V.ARMS, ["any+predict", "fleet-keel-h10", "fleet-keel-h0", "fleet-keel-h3", "fleet-keel-h5", "fleet-keel-h10f0"]) && V.DESIGNATED === "fleet-keel-h5" && V.HELD40.length === 30 && V.HELD40[0] === 40001 && V.HELD40[29] === 40030 && V.SETS.held40 === V.HELD40 && same(V.SETS.dev, F.SETS.dev) && V.OUT === "brain/subFleetHeld40.jsonl" && same(V.THRESH, { contactFraction: 0.5, arrivalFraction: 0.9 }) && same(V.LOOKS, [[0, "fleet-keel-h0"], [3, "fleet-keel-h3"], [5, "fleet-keel-h5"], [10, "fleet-keel-h10"]]));
ok("flyFleet refuses an unknown arm and names the new ones", (() => { try { F.flyFleet(S12.pilot, 1, 4, "nope", { seconds: 1 }); return false; } catch (e) { return ["fleet-keel-h0", "fleet-keel-h3", "fleet-keel-h5", "fleet-keel-h10f0"].every((a) => String(e.message).includes(a)); } })());

console.log("\n2. THE NAVIGATOR");
{
    const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })), scene = TN.tankScene(1), x = 250, y = 150;
    const st = S.createState({ pos: [x, y, -25], speed: 2.5, heading: 0, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model });
    const subs = [[277.6, 151.5, -0.94, -2.32], [256.1, 107.9, -2.37, -0.79], [275.5, 135.9, 1.64, -1.89], [294.3, 153.6, -2.37, 0.81], [220, 146.3, 2.32, 0.94], [220.6, 155.6, -0.58, -2.43]].map(([sx, sy, vx, vy]) => ({ x: sx, y: sy, vx, vy, depth: 25 }));
    const probe = (o) => { const nv = F.createFleetNavigator(scene, { seed: 3, others: () => subs, keel: true, ...o }), t = nv.step(st, 0, 0.05), s = nv.snapshot(); return { noRoute: s.noRoutePlans, fallback: s.fallbackPlans, speed: t.speed }; };
    ok("!! on the crossing probe every look-ahead up to 10 s finds a route (no hold, no fallback) and 30 s does not (hold at 1 m/s); [20, 0] falls back once", [[0], [3], [5], [10], [10, 0]].every((h) => same(probe({ horizons: h }), { noRoute: 0, fallback: 0, speed: 3 })) && same(probe({}), { noRoute: 1, fallback: 0, speed: 1 }) && same(probe({ horizons: [20, 0] }), { noRoute: 0, fallback: 1, speed: 3 }));
    const names = ["fleet-keel-h0", "fleet-keel-h3", "fleet-keel-h5", "fleet-keel-h10", "fleet-keel-h10f0"], runs = names.map((a) => F.flyFleet(S12.pilot, 1, 8, a, { seconds: 60 }));
    ok("!! over 60 s with eight subs the five arms are five different flights, in order; only h10f0 falls back", new Set(runs.map((r) => r.travel.toFixed(6))).size === 5 && runs.map((r) => r.arm).join() === names.join() && [0, 1, 2, 3].every((i) => runs[i].fallbackPlans === 0) && runs[4].fallbackPlans > 0, runs.map((r) => r.travel.toFixed(0)).join("/") + ` fallbacks ${runs[4].fallbackPlans}`);
}

console.log("\n3. THE STUDY");
{
    const cell = (n, arm, o = {}) => ({ n, arm, runs: 30, subs: n * 30, subContacts: 10, seaHits: 10, arrivals: 100, travel: 1000, plans: 1000, noRoutePlans: 100, fallbackPlans: 0, lost: 0, medianContacts: 1, ...o });
    const mk = (o) => { const c = {}; for (const n of F.SIZES) for (const a of V.ARMS) c[V.cellKey(n, a)] = cell(n, a, o[a] || {}); return c; };
    let j = V.judge(mk({ "fleet-keel-h5": { subContacts: 5, arrivals: 90 } }));
    ok("!! GAIN at exactly half (10 of 20) and KEEPS MOVING at exactly 0.9: SUPPORTED; W1 and W2 follow", j.gain && j.moves && j.verdict === "SUPPORTED" && j.w1 && j.w2);
    ok("!! GAIN fails at 11 of 20: PARTLY", (() => { const q = V.judge(mk({ "fleet-keel-h5": { subContacts: 5.5, arrivals: 90 } })); return !q.gain && q.moves && q.verdict === "PARTLY SUPPORTED"; })());
    ok("!! KEEPS MOVING fails at 179 of 200: PARTLY", (() => { const q = V.judge(mk({ "fleet-keel-h5": { subContacts: 5, arrivals: 89.5 } })); return q.gain && !q.moves && q.verdict === "PARTLY SUPPORTED"; })());
    ok("neither: NOT SUPPORTED", V.judge(mk({ "fleet-keel-h5": { subContacts: 9, arrivals: 50 } })).verdict === "NOT SUPPORTED");
    const pk = (a0, a3, a5, a10) => V.peak(mk({ "fleet-keel-h0": { arrivals: a0 }, "fleet-keel-h3": { arrivals: a3 }, "fleet-keel-h5": { arrivals: a5 }, "fleet-keel-h10": { arrivals: a10 } }));
    ok("!! PEAK: the most arrivals of 0, 3, 5, 10; a tie goes to the longer look-ahead", pk(130, 120, 110, 100) === 0 && pk(100, 130, 120, 110) === 3 && pk(100, 110, 130, 120) === 5 && pk(100, 110, 120, 130) === 10 && pk(130, 130, 100, 100) === 3 && pk(100, 100, 130, 130) === 10 && pk(110, 110, 110, 110) === 10);
    ok("!! W3 holds exactly when PEAK is below 10 s", V.judge(mk({ "fleet-keel-h0": { arrivals: 120 } })).w3 === true && V.judge(mk({ "fleet-keel-h5": { arrivals: 120 } })).w3 === true && V.judge(mk({ "fleet-keel-h10": { arrivals: 120 } })).w3 === false && V.judge(mk({})).w3 === false);
    const dec = (k, v) => mk({ "fleet-keel-h0": { [k]: v[0] }, "fleet-keel-h3": { [k]: v[1] }, "fleet-keel-h5": { [k]: v[2] }, "fleet-keel-h10": { [k]: v[3] } });
    ok("!! W4 (arrivals): 0 >= 3 >= 5 >= 10 holds with ties, a rise anywhere breaks it", V.judge(dec("arrivals", [4, 3, 2, 1])).w4 === true && V.judge(dec("arrivals", [3, 3, 3, 3])).w4 === true && V.judge(dec("arrivals", [4, 3, 3.5, 1])).w4 === false && V.judge(dec("arrivals", [3, 4, 2, 1])).w4 === false && V.judge(dec("arrivals", [4, 3, 2, 2.5])).w4 === false);
    ok("!! W5 (sub contacts): the same chain on contacts", V.judge(dec("subContacts", [4, 3, 2, 1])).w5 === true && V.judge(dec("subContacts", [4, 3, 3.5, 1])).w5 === false && V.judge(dec("subContacts", [4, 3, 2, 2.5])).w5 === false);
    ok("!! W6 h0's contacts at least twice h10's: exactly twice holds, below does not", V.judge(mk({ "fleet-keel-h0": { subContacts: 20 }, "fleet-keel-h10": { subContacts: 10 } })).w6 === true && V.judge(mk({ "fleet-keel-h0": { subContacts: 19.5 }, "fleet-keel-h10": { subContacts: 10 } })).w6 === false);
    ok("!! W7 h10f0's arrivals at least h10's: equal holds, below does not", V.judge(mk({})).w7 === true && V.judge(mk({ "fleet-keel-h10f0": { arrivals: 99 } })).w7 === false);
    ok("!! W8 (no-route share rises with the look-ahead): 0 <= 3 <= 5 <= 10 holds with ties, a fall anywhere breaks it; the share is of plans", V.judge(dec("noRoutePlans", [10, 20, 30, 40])).w8 === true && V.judge(dec("noRoutePlans", [10, 10, 10, 10])).w8 === true && V.judge(dec("noRoutePlans", [10, 30, 20, 40])).w8 === false && V.judge(dec("noRoutePlans", [10, 20, 30, 25])).w8 === false
        && V.judge(mk({ "fleet-keel-h0": { noRoutePlans: 50, plans: 500 }, "fleet-keel-h3": { noRoutePlans: 100, plans: 1000 } })).w8 === true && V.judge(mk({ "fleet-keel-h0": { noRoutePlans: 100, plans: 500 }, "fleet-keel-h3": { noRoutePlans: 100, plans: 1000 } })).w8 === false);
    ok("a missing cell is a miss, never a throw", (() => { const c = mk({}); for (const n of F.SIZES) { delete c[V.cellKey(n, "fleet-keel-h0")]; delete c[V.cellKey(n, "fleet-keel-h10f0")]; } const q = V.judge(c); return q.peak === null && !q.w3 && !q.w4 && !q.w5 && !q.w6 && !q.w7 && !q.w8; })());
    const runs = [{ n: 4, arm: "fleet-keel-h5", subs: 4, subContacts: 1, seaHits: 2, arrivals: 3, travel: 100, plans: 10, noRoutePlans: 1, fallbackPlans: 4, lost: 0 }, { n: 4, arm: "fleet-keel-h5", subs: 4, subContacts: 3, seaHits: 1, arrivals: 5, travel: 50, plans: 10, noRoutePlans: 0, fallbackPlans: 2, lost: 1 }, { n: 8, arm: "fleet-keel-h0", subs: 8, subContacts: 7, seaHits: 0, arrivals: 1, travel: 5, plans: 2, noRoutePlans: 0, fallbackPlans: 0, lost: 0 }];
    const cs = V.summarize(runs), k = cs[V.cellKey(4, "fleet-keel-h5")];
    ok("!! summarize sums per size and arm, only the cells flown", same(Object.keys(cs).sort(), ["4|fleet-keel-h5", "8|fleet-keel-h0"]) && k.runs === 2 && k.subContacts === 4 && k.arrivals === 8 && k.plans === 20 && k.noRoutePlans === 1 && k.fallbackPlans === 6 && k.lost === 1 && k.medianContacts === 2);
    ok("the table lists each cell and the text names PEAK and W1 to W8", V.table(cs, "t").split("\n").length === 4 && ["PEAK", "W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"].every((p) => V.verdictText(V.judge(cs)).includes(p)));
    const errs = []; const fakeRun = (seed, n, arm) => ({ arm, n, subs: n, subContacts: 0, seaHits: 0, arrivals: 0, travel: 0, plans: 0, noRoutePlans: 0, fallbackPlans: 0, lost: 0 });
    const cmd = (a, io = {}) => V.command(a, { out: () => {}, err: (m) => errs.push(m), exists: () => false, fly: fakeRun, ...io });
    ok("!! the command refuses an unknown set or argument, --write with dev, --write with --seeds, --seconds with held40, bad numbers, and a second write (nothing written)", cmd(["--set", "x"]) === 2 && cmd(["--bogus"]) === 2 && cmd(["--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held40", "--seeds", "2", "--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held40", "--seconds", "10"]) === 2 && cmd(["--seeds", "0"]) === 2 && cmd(["--seconds", "-1"]) === 2
        && (() => { let w = false; const r = cmd(["--set", "held40", "--write"], { exists: () => true, writeFile: () => { w = true; } }); return r === 2 && !w; })());
    let wrote = null;
    ok("--set held40 --write writes one line per run (30 x 2 x 6 = 360) to brain/subFleetHeld40.jsonl", cmd(["--set", "held40", "--write"], { writeFile: (f, d) => { wrote = [f, d]; } }) === 0 && wrote[0].replace(/\\/g, "/").endsWith("brain/subFleetHeld40.jsonl") && wrote[1].trim().split("\n").length === 360 && JSON.parse(wrote[1].split("\n")[0]).set === "held40");
    const order = []; cmd(["--set", "dev", "--seeds", "1"], { fly: (seed, n, arm) => { order.push(`${seed}|${n}|${arm}`); return fakeRun(seed, n, arm); } });
    ok("the runs go seed-major, then size, then arm", order.length === 12 && order[0] === "1|4|any+predict" && order[5] === "1|4|fleet-keel-h10f0" && order[6] === "1|8|any+predict" && order[11] === "1|8|fleet-keel-h10f0");
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exitCode = fails === 0 ? 0 : 1;
