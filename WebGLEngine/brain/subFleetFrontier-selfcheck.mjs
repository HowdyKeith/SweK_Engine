// WebGLEngine/brain/subFleetFrontier-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node brain/subFleetFrontier-selfcheck.mjs      (about 20 s)
// SABOTAGE LOG (19 mutants, each run red BY NAME then restored, 18 red): h5f0 without the 0 s rung (3 red); h3f0 at 4 s (2); h5f0 without the keel (1); GAIN bar 0.6 (5); KEEPS MOVING bar 0.85 (3); V5 strict (1); V5 low bar (1); V5 high bar (1); V6 strict (1); V7 strict (1); V8 on the wrong arm (1); V4 on the wrong arm (1); BOTH dropping an arm (2); V3 needing two arms (1); verdict OR (2); --write guard off (1); second-write guard off (1); HELD41 short by one seed (2). ONE EQUIVALENT: removing BOTH's early return for a missing reference stays green because a missing reference pools to zero arrivals and the arrivals test then fails every arm anyway.
//
// FOLLOW-UP 41 of brain/SUB_FIELD_NAV_WIP.md (the frontier replicate), held to its word before HELD41 is flown: the arms and options; the navigator at 3 s, 5 s and their 0 s fall-backs; the study's judgements at each boundary (the verdict, BOTH, V1 to V8); the command.
"use strict";
// v4951 (the ship's rig verify) -- the --write row compared the command's NATIVE path (path.join) with a forward-slash endsWith, so it went red on the win32 rig;
// it now normalises separators before comparing. SABOTAGE (run, then tools/ship/subFleetFrontierStudy.mjs restored md5-identical): its output file named .json
// instead of .jsonl -> 2 RED, by name: the arms row and this write row, on linux.
import * as F from "./subFleetNav.mjs";
import * as TN from "./subTankNav.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as V from "../tools/ship/subFleetFrontierStudy.mjs";
import * as S12 from "../tools/ship/subFleetStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
console.log("subFleetFrontier-selfcheck -- the frontier replicate\n");

console.log("1. THE ARMS");
ok("!! the names and the look-aheads: h5f0 [5, 0], h3f0 [3, 0]", F.KEEL_H5F0 === "fleet-keel-h5f0" && F.KEEL_H3F0 === "fleet-keel-h3f0" && same(F.H5F0_HORIZONS, [5, 0]) && same(F.H3F0_HORIZONS, [3, 0]));
ok("!! keelOptions: each carries keel, hold 1 and its look-aheads; the earlier arms are unchanged", same(F.keelOptions("fleet-keel-h5f0"), { keel: true, holdSpeed: 1, horizons: [5, 0] }) && same(F.keelOptions("fleet-keel-h3f0"), { keel: true, holdSpeed: 1, horizons: [3, 0] }) && same(F.keelOptions("fleet-keel-h10f0"), { keel: true, holdSpeed: 1, horizons: [10, 0] }) && same(F.keelOptions("fleet-keel-h5"), { keel: true, holdSpeed: 1, horizons: [5] }) && same(F.keelOptions("fleet-keel-h3"), { keel: true, holdSpeed: 1, horizons: [3] }) && same(F.keelOptions("fleet-keel"), { keel: true, holdSpeed: 1 }));
ok("!! the study's arms (reference, h3, h5, h10f0, h5f0 designated, h3f0), HELD41 seeds 41001 to 41030, DEV 1 to 10, the file, the bars, BOTH's arms", same(V.ARMS, ["any+predict", "fleet-keel-h3", "fleet-keel-h5", "fleet-keel-h10f0", "fleet-keel-h5f0", "fleet-keel-h3f0"]) && V.DESIGNATED === "fleet-keel-h5f0" && same(V.KEEL_ARMS, ["fleet-keel-h3", "fleet-keel-h5", "fleet-keel-h10f0", "fleet-keel-h5f0", "fleet-keel-h3f0"]) && V.HELD41.length === 30 && V.HELD41[0] === 41001 && V.HELD41[29] === 41030 && V.SETS.held41 === V.HELD41 && same(V.SETS.dev, F.SETS.dev) && V.OUT === "brain/subFleetHeld41.jsonl" && same(V.THRESH, { contactFraction: 0.5, arrivalFraction: 0.9 }));
ok("flyFleet refuses an unknown arm and names the new ones", (() => { try { F.flyFleet(S12.pilot, 1, 4, "nope", { seconds: 1 }); return false; } catch (e) { return ["fleet-keel-h5f0", "fleet-keel-h3f0"].every((a) => String(e.message).includes(a)); } })());

console.log("\n2. THE NAVIGATOR");
{
    const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })), scene = TN.tankScene(1), x = 250, y = 150;
    const st = S.createState({ pos: [x, y, -25], speed: 2.5, heading: 0, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model });
    const subs = [[277.6, 151.5, -0.94, -2.32], [256.1, 107.9, -2.37, -0.79], [275.5, 135.9, 1.64, -1.89], [294.3, 153.6, -2.37, 0.81], [220, 146.3, 2.32, 0.94], [220.6, 155.6, -0.58, -2.43]].map(([sx, sy, vx, vy]) => ({ x: sx, y: sy, vx, vy, depth: 25 }));
    const probe = (o) => { const nv = F.createFleetNavigator(scene, { seed: 3, others: () => subs, keel: true, ...o }), t = nv.step(st, 0, 0.05), s = nv.snapshot(); return { noRoute: s.noRoutePlans, fallback: s.fallbackPlans, speed: t.speed }; };
    ok("!! on the crossing probe [5, 0] and [3, 0] find a route on the first rung (no hold, no fallback); [20, 0] falls back once; [30] holds", same(probe({ horizons: [5, 0] }), { noRoute: 0, fallback: 0, speed: 3 }) && same(probe({ horizons: [3, 0] }), { noRoute: 0, fallback: 0, speed: 3 }) && same(probe({ horizons: [20, 0] }), { noRoute: 0, fallback: 1, speed: 3 }) && same(probe({}), { noRoute: 1, fallback: 0, speed: 1 }));
    const names = ["fleet-keel-h3", "fleet-keel-h5", "fleet-keel-h10f0", "fleet-keel-h5f0", "fleet-keel-h3f0"], runs = names.map((a) => F.flyFleet(S12.pilot, 1, 8, a, { seconds: 60 }));
    ok("!! over 60 s with eight subs the five arms are five different flights, in order; the single look-aheads never fall back, the ladders do", new Set(runs.map((r) => r.travel.toFixed(6))).size === 5 && runs.map((r) => r.arm).join() === names.join() && runs[0].fallbackPlans === 0 && runs[1].fallbackPlans === 0 && runs[2].fallbackPlans > 0 && runs[3].fallbackPlans > 0 && runs[4].fallbackPlans > 0, runs.map((r) => r.travel.toFixed(0) + "/" + r.fallbackPlans).join(" "));
}

console.log("\n3. THE STUDY");
{
    const cell = (n, arm, o = {}) => ({ n, arm, runs: 30, subs: n * 30, subContacts: 10, seaHits: 10, arrivals: 100, travel: 1000, plans: 1000, noRoutePlans: 100, fallbackPlans: 0, lost: 0, medianContacts: 1, ...o });
    const mk = (o) => { const c = {}; for (const n of F.SIZES) for (const a of V.ARMS) c[V.cellKey(n, a)] = cell(n, a, o[a] || {}); return c; };
    const D = "fleet-keel-h5f0";
    let j = V.judge(mk({ [D]: { subContacts: 5, arrivals: 90 } }));
    ok("!! GAIN at exactly half (10 of 20) and KEEPS MOVING at exactly 0.9: SUPPORTED; V1 and V2 follow", j.gain && j.moves && j.verdict === "SUPPORTED" && j.v1 && j.v2);
    ok("!! GAIN fails at 11 of 20: PARTLY", (() => { const q = V.judge(mk({ [D]: { subContacts: 5.5, arrivals: 90 } })); return !q.gain && q.moves && q.verdict === "PARTLY SUPPORTED"; })());
    ok("!! KEEPS MOVING fails at 179 of 200: PARTLY", (() => { const q = V.judge(mk({ [D]: { subContacts: 5, arrivals: 89.5 } })); return q.gain && !q.moves && q.verdict === "PARTLY SUPPORTED"; })());
    ok("neither: NOT SUPPORTED", V.judge(mk({ [D]: { subContacts: 9, arrivals: 50 } })).verdict === "NOT SUPPORTED");
    ok("!! BOTH lists, in order, exactly the keel arms holding both bars; at the boundaries (half, 0.9) they hold, one step off they do not; the reference is not a candidate", same(V.both(mk({ "fleet-keel-h3": { subContacts: 5, arrivals: 90 }, "fleet-keel-h5": { subContacts: 5.5, arrivals: 90 }, "fleet-keel-h10f0": { subContacts: 5, arrivals: 89.5 }, [D]: { subContacts: 5, arrivals: 100 }, "fleet-keel-h3f0": { subContacts: 4, arrivals: 95 } })), ["fleet-keel-h3", D, "fleet-keel-h3f0"]) && same(V.both(mk({})), []) && V.both(mk({ "any+predict": { subContacts: 0, arrivals: 100 } })).length === 0);
    ok("a missing reference or a missing keel arm gives an empty BOTH, never a throw", (() => { const c = mk({ [D]: { subContacts: 1, arrivals: 100 } }); for (const n of F.SIZES) delete c[V.cellKey(n, "any+predict")]; const c2 = mk({ [D]: { subContacts: 1, arrivals: 100 } }); for (const n of F.SIZES) delete c2[V.cellKey(n, D)]; return V.both(c).length === 0 && !V.both(c2).includes(D); })());
    ok("!! V3 holds exactly when BOTH is not empty", V.judge(mk({ [D]: { subContacts: 5, arrivals: 100 } })).v3 === true && V.judge(mk({})).v3 === false);
    ok("!! V4 h5 GAIN again: exactly half holds, above does not", V.judge(mk({ "fleet-keel-h5": { subContacts: 5 } })).v4 === true && V.judge(mk({ "fleet-keel-h5": { subContacts: 5.5 } })).v4 === false);
    const r5 = (a) => V.judge(mk({ "fleet-keel-h5": { arrivals: a } })).v5;
    ok("!! V5 h5's arrivals between 0.845 and 0.905 of the reference's, inclusive: 84.5 and 90.5 hold, 84.4 and 90.6 do not", r5(84.5) === true && r5(90.5) === true && r5(84.4) === false && r5(90.6) === false && r5(88) === true);
    ok("!! V6 h5f0's contacts at most h5's: equal holds, above does not", V.judge(mk({ [D]: { subContacts: 10 } })).v6 === true && V.judge(mk({ [D]: { subContacts: 11 } })).v6 === false);
    ok("!! V7 h3f0's arrivals at least h3's: equal holds, below does not", V.judge(mk({})).v7 === true && V.judge(mk({ "fleet-keel-h3f0": { arrivals: 99 } })).v7 === false);
    ok("!! V8 h10f0 holds GAIN again: exactly half holds, above does not", V.judge(mk({ "fleet-keel-h10f0": { subContacts: 5 } })).v8 === true && V.judge(mk({ "fleet-keel-h10f0": { subContacts: 5.5 } })).v8 === false);
    ok("a missing cell is a miss, never a throw", (() => { const c = mk({}); for (const n of F.SIZES) { delete c[V.cellKey(n, "fleet-keel-h5")]; delete c[V.cellKey(n, "fleet-keel-h3f0")]; } const q = V.judge(c); return !q.v4 && !q.v5 && !q.v6 && !q.v7; })());
    const runs = [{ n: 4, arm: "fleet-keel-h5f0", subs: 4, subContacts: 1, seaHits: 2, arrivals: 3, travel: 100, plans: 10, noRoutePlans: 1, fallbackPlans: 4, lost: 0 }, { n: 4, arm: "fleet-keel-h5f0", subs: 4, subContacts: 3, seaHits: 1, arrivals: 5, travel: 50, plans: 10, noRoutePlans: 0, fallbackPlans: 2, lost: 1 }, { n: 8, arm: "fleet-keel-h3", subs: 8, subContacts: 7, seaHits: 0, arrivals: 1, travel: 5, plans: 2, noRoutePlans: 0, fallbackPlans: 0, lost: 0 }];
    const cs = V.summarize(runs), k = cs[V.cellKey(4, "fleet-keel-h5f0")];
    ok("!! summarize sums per size and arm, only the cells flown", same(Object.keys(cs).sort(), ["4|fleet-keel-h5f0", "8|fleet-keel-h3"]) && k.runs === 2 && k.subContacts === 4 && k.arrivals === 8 && k.plans === 20 && k.noRoutePlans === 1 && k.fallbackPlans === 6 && k.lost === 1 && k.medianContacts === 2);
    ok("the table lists each cell and the text names BOTH and V1 to V8", V.table(cs, "t").split("\n").length === 4 && ["BOTH", "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8"].every((p) => V.verdictText(V.judge(cs)).includes(p)));
    const errs = []; const fakeRun = (seed, n, arm) => ({ arm, n, subs: n, subContacts: 0, seaHits: 0, arrivals: 0, travel: 0, plans: 0, noRoutePlans: 0, fallbackPlans: 0, lost: 0 });
    const cmd = (a, io = {}) => V.command(a, { out: () => {}, err: (m) => errs.push(m), exists: () => false, fly: fakeRun, ...io });
    ok("!! the command refuses an unknown set or argument, --write with dev, --write with --seeds, --seconds with held41, bad numbers, and a second write (nothing written)", cmd(["--set", "x"]) === 2 && cmd(["--bogus"]) === 2 && cmd(["--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held41", "--seeds", "2", "--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held41", "--seconds", "10"]) === 2 && cmd(["--seeds", "0"]) === 2 && cmd(["--seconds", "-1"]) === 2
        && (() => { let w = false; const r = cmd(["--set", "held41", "--write"], { exists: () => true, writeFile: () => { w = true; } }); return r === 2 && !w; })());
    let wrote = null;
    ok("--set held41 --write writes one line per run (30 x 2 x 6 = 360) to brain/subFleetHeld41.jsonl", cmd(["--set", "held41", "--write"], { writeFile: (f, d) => { wrote = [f, d]; } }) === 0 && wrote[0].replace(/\\/g, "/").endsWith("brain/subFleetHeld41.jsonl") && wrote[1].trim().split("\n").length === 360 && JSON.parse(wrote[1].split("\n")[0]).set === "held41");
    const order = []; cmd(["--set", "dev", "--seeds", "1"], { fly: (seed, n, arm) => { order.push(`${seed}|${n}|${arm}`); return fakeRun(seed, n, arm); } });
    ok("the runs go seed-major, then size, then arm", order.length === 12 && order[0] === "1|4|any+predict" && order[5] === "1|4|fleet-keel-h3f0" && order[6] === "1|8|any+predict" && order[11] === "1|8|fleet-keel-h3f0");
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exitCode = fails === 0 ? 0 : 1;
