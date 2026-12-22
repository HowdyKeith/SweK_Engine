// WebGLEngine/brain/subFleetRoute-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node brain/subFleetRoute-selfcheck.mjs      (about 20 s)
// SABOTAGE LOG (18 mutants, each run red BY NAME then restored, 17 red): ladder without the 0 s rung (2 red); h15 at 20 s (3); the first rung counted as a fallback (2); no ladder (2); never no-route (2); default look-ahead 10 s (1); h15 without the hold (1); Y1 bar 0.6 (2); Y1 strict (1); Y4 bar raised (1); Y5 bar 1.4 (2); Y6 strict (1); verdict OR (2); --write guard off (1); second-write guard off (1); HELD38 short by one seed (2); summarize drops fallback plans (1). ONE EQUIVALENT: removing the 1e-9 slack from Y7 (a <= bar) stays green because 1.1 times a whole count is never below the exact tenth (checked for 1 to 399); the slack is kept as harmless.
//
// FOLLOW-UP 38 of brain/SUB_FIELD_NAV_WIP.md (the look-ahead ladder), held to its word before HELD38 is flown: the arms and options; the navigator's fall back through 30, 10 and 0 s on a probe where only the full look-ahead has no route; the study's judgements at each boundary; the command.
"use strict";
// v4951 (the ship's rig verify) -- the --write row compared the command's NATIVE path (path.join) with a forward-slash endsWith, so it went red on the win32 rig;
// it now normalises separators before comparing. SABOTAGE (run, then tools/ship/subFleetRouteStudy.mjs restored md5-identical): its output file named .json
// instead of .jsonl -> 2 RED, by name: the arms row and this write row, on linux.
import * as F from "./subFleetNav.mjs";
import * as H from "./subHardNav.mjs";
import * as TN from "./subTankNav.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as V from "../tools/ship/subFleetRouteStudy.mjs";
import * as S12 from "../tools/ship/subFleetStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
console.log("subFleetRoute-selfcheck -- the look-ahead ladder\n");

console.log("1. THE ARMS");
ok("!! the names and the look-aheads: ladder [30, 10, 0], h15 [15]", F.KEEL_LADDER === "fleet-keel-ladder" && F.KEEL_H15 === "fleet-keel-h15" && same(F.LADDER_HORIZONS, [H.HORIZON_S, 10, 0]) && H.HORIZON_S === 30 && same(F.H15_HORIZONS, [15]));
ok("!! keelOptions: the ladder and h15 carry keel, hold 1 and their look-aheads; the earlier keel arms carry none", same(F.keelOptions("fleet-keel-ladder"), { keel: true, holdSpeed: 1, horizons: [30, 10, 0] }) && same(F.keelOptions("fleet-keel-h15"), { keel: true, holdSpeed: 1, horizons: [15] }) && same(F.keelOptions("fleet-keel"), { keel: true, holdSpeed: 1 }) && F.keelOptions("fleet-keel-nohold").horizons === undefined && F.keelOptions("fleet-keel-hold2").horizons === undefined);
ok("!! the study's arms: reference, keel, ladder (designated), h15; HELD38 is seeds 38001 to 38030; DEV 1 to 10; the output file; the bars", same(V.ARMS, ["any+predict", "fleet-keel", "fleet-keel-ladder", "fleet-keel-h15"]) && V.DESIGNATED === "fleet-keel-ladder" && V.KEEL === "fleet-keel" && V.SHORT === "fleet-keel-h15" && V.HELD38.length === 30 && V.HELD38[0] === 38001 && V.HELD38[29] === 38030 && V.SETS.held38 === V.HELD38 && same(V.SETS.dev, F.SETS.dev) && V.OUT === "brain/subFleetHeld38.jsonl" && same(V.THRESH, { contactFraction: 0.5, arrivalFraction: 0.9, noRouteFraction: 0.5, arrivalGain: 1.10, contactPrice: 1.5, seaFactor: 1.10 }));
ok("flyFleet refuses an unknown arm and names the new ones", (() => { try { F.flyFleet(S12.pilot, 1, 4, "nope", { seconds: 1 }); return false; } catch (e) { return ["fleet-keel-ladder", "fleet-keel-h15"].every((a) => String(e.message).includes(a)); } })());

console.log("\n2. THE NAVIGATOR");
{
    const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })), scene = TN.tankScene(1), x = 250, y = 150;
    const st = S.createState({ pos: [x, y, -25], speed: 2.5, heading: 0, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model });
    const subs = [[277.6, 151.5, -0.94, -2.32], [256.1, 107.9, -2.37, -0.79], [275.5, 135.9, 1.64, -1.89], [294.3, 153.6, -2.37, 0.81], [220, 146.3, 2.32, 0.94], [220.6, 155.6, -0.58, -2.43]].map(([sx, sy, vx, vy]) => ({ x: sx, y: sy, vx, vy, depth: 25 }));
    const probe = (o) => { const nv = F.createFleetNavigator(scene, { seed: 3, others: () => subs, keel: true, ...o }), t = nv.step(st, 0, 0.05), s = nv.snapshot(); return { noRoute: s.noRoutePlans, fallback: s.fallbackPlans, speed: t.speed }; };
    ok("!! six subs crossing the courier's patch: the 30 s look-ahead finds no route and holds at 1 m/s (default and explicit [30] alike)", same(probe({}), { noRoute: 1, fallback: 0, speed: 1 }) && same(probe({ horizons: [30] }), { noRoute: 1, fallback: 0, speed: 1 }));
    ok("!! the ladder finds the route at a shorter look-ahead: no no-route plan, one fallback plan, and no hold (the cruise 3)", same(probe({ horizons: F.LADDER_HORIZONS }), { noRoute: 0, fallback: 1, speed: 3 }));
    ok("!! a ladder whose rungs are all unusable still holds: [30, 30] is the default's no route, no fallback", same(probe({ horizons: [30, 30] }), { noRoute: 1, fallback: 0, speed: 1 }));
    ok("h15 alone finds a route on this probe without a fallback", same(probe({ horizons: F.H15_HORIZONS }), { noRoute: 0, fallback: 0, speed: 3 }));
    ok("`fleet` (no keel) with horizons set still plans with them and never holds", probe({ keel: false, horizons: F.LADDER_HORIZONS }).speed === 3);
    const a = F.flyFleet(S12.pilot, 1, 8, F.KEEL_LADDER, { seconds: 60 }), b = F.flyFleet(S12.pilot, 1, 8, F.KEEL_FLEET, { seconds: 60 }), c = F.flyFleet(S12.pilot, 1, 8, F.KEEL_H15, { seconds: 60 });
    ok("!! over 60 s with eight subs the ladder falls back at least once, the keel arm never does, h15 never does, and the three flights differ", a.arm === "fleet-keel-ladder" && a.fallbackPlans > 0 && b.fallbackPlans === 0 && c.fallbackPlans === 0 && a.travel !== b.travel && c.travel !== b.travel, `fallbacks ${a.fallbackPlans}, no-route ${a.noRoutePlans} against ${b.noRoutePlans}`);
}

console.log("\n3. THE STUDY");
{
    const cell = (n, arm, o = {}) => ({ n, arm, runs: 30, subs: n * 30, subContacts: 10, seaHits: 10, arrivals: 100, travel: 1000, plans: 1000, noRoutePlans: 100, fallbackPlans: 0, lost: 0, medianContacts: 1, ...o });
    const mk = (ref, kl, ld, h15) => { const c = {}; for (const n of F.SIZES) { c[V.cellKey(n, "any+predict")] = cell(n, "any+predict", ref); c[V.cellKey(n, "fleet-keel")] = cell(n, "fleet-keel", kl); c[V.cellKey(n, "fleet-keel-ladder")] = cell(n, "fleet-keel-ladder", ld); c[V.cellKey(n, "fleet-keel-h15")] = cell(n, "fleet-keel-h15", h15); } return c; };
    let j = V.judge(mk({}, {}, { subContacts: 5, arrivals: 90 }, {}));
    ok("!! GAIN at exactly half (10 of 20) and KEEPS MOVING at exactly 0.9: SUPPORTED; Y2 and Y3 follow", j.gain && j.moves && j.verdict === "SUPPORTED" && j.y2 && j.y3);
    j = V.judge(mk({}, {}, { subContacts: 5.5, arrivals: 90 }, {}));
    ok("!! GAIN fails at 11 of 20: PARTLY", !j.gain && j.moves && j.verdict === "PARTLY SUPPORTED");
    ok("!! KEEPS MOVING fails at 179 of 200: PARTLY", (() => { const q = V.judge(mk({}, {}, { subContacts: 5, arrivals: 89.5 }, {})); return q.gain && !q.moves && q.verdict === "PARTLY SUPPORTED"; })());
    ok("neither: NOT SUPPORTED", V.judge(mk({}, {}, { subContacts: 9, arrivals: 50 }, {})).verdict === "NOT SUPPORTED");
    ok("!! Y1 at exactly half of the keel arm's no-route share (50 of 1000 against 100 of 1000) holds, 51 does not; the share is of plans, not of count", V.judge(mk({}, { noRoutePlans: 100 }, { noRoutePlans: 50 }, {})).y1 === true && V.judge(mk({}, { noRoutePlans: 100 }, { noRoutePlans: 51 }, {})).y1 === false && V.judge(mk({}, { noRoutePlans: 100, plans: 1000 }, { noRoutePlans: 100, plans: 2000 }, {})).y1 === true);
    ok("!! Y4 at exactly 1.10 times the keel arm's arrivals holds, below does not", V.judge(mk({}, { arrivals: 100 }, { arrivals: 110 }, {})).y4 === true && V.judge(mk({}, { arrivals: 100 }, { arrivals: 109.5 }, {})).y4 === false);
    ok("!! Y5 at exactly 1.5 times the keel arm's sub contacts holds, below does not", V.judge(mk({}, { subContacts: 10 }, { subContacts: 15 }, {})).y5 === true && V.judge(mk({}, { subContacts: 10 }, { subContacts: 14.5 }, {})).y5 === false);
    ok("!! Y6 h15 at exactly the keel arm's arrivals holds, below does not", V.judge(mk({}, { arrivals: 100 }, {}, { arrivals: 100 })).y6 === true && V.judge(mk({}, { arrivals: 100 }, {}, { arrivals: 99 })).y6 === false);
    ok("!! Y7 at exactly 1.10 times the keel arm's sea hits holds, above does not", V.judge(mk({}, { seaHits: 10 }, { seaHits: 11 }, {})).y7 === true && V.judge(mk({}, { seaHits: 10 }, { seaHits: 11.5 }, {})).y7 === false);
    ok("a missing cell is a miss, never a throw", (() => { const c = mk({}, {}, {}, {}); for (const n of F.SIZES) { delete c[V.cellKey(n, "fleet-keel-ladder")]; delete c[V.cellKey(n, "fleet-keel-h15")]; } const q = V.judge(c); return !q.gain && !q.y1 && !q.y4 && !q.y5 && !q.y6 && !q.y7; })());
    const runs = [{ n: 4, arm: "fleet-keel-ladder", subs: 4, subContacts: 1, seaHits: 2, arrivals: 3, travel: 100, plans: 10, noRoutePlans: 1, fallbackPlans: 4, lost: 0 }, { n: 4, arm: "fleet-keel-ladder", subs: 4, subContacts: 3, seaHits: 1, arrivals: 5, travel: 50, plans: 10, noRoutePlans: 0, fallbackPlans: 2, lost: 1 }, { n: 8, arm: "fleet-keel-h15", subs: 8, subContacts: 7, seaHits: 0, arrivals: 1, travel: 5, plans: 2, noRoutePlans: 0, fallbackPlans: 0, lost: 0 }];
    const cs = V.summarize(runs), k = cs[V.cellKey(4, "fleet-keel-ladder")];
    ok("!! summarize sums per size and arm, fallback plans too, the median of contacts per run, only the cells flown", same(Object.keys(cs).sort(), ["4|fleet-keel-ladder", "8|fleet-keel-h15"]) && k.runs === 2 && k.subContacts === 4 && k.seaHits === 3 && k.arrivals === 8 && k.travel === 150 && k.plans === 20 && k.noRoutePlans === 1 && k.fallbackPlans === 6 && k.lost === 1 && k.medianContacts === 2);
    ok("the table lists each cell and the text names Y1 to Y7", V.table(cs, "t").split("\n").length === 4 && ["Y1", "Y2", "Y3", "Y4", "Y5", "Y6", "Y7"].every((p) => V.verdictText(V.judge(cs)).includes(p)));
    const errs = []; const fakeRun = (seed, n, arm) => ({ arm, n, subs: n, subContacts: 0, seaHits: 0, arrivals: 0, travel: 0, plans: 0, noRoutePlans: 0, fallbackPlans: 0, lost: 0 });
    const cmd = (a, io = {}) => V.command(a, { out: () => {}, err: (m) => errs.push(m), exists: () => false, fly: fakeRun, ...io });
    ok("!! the command refuses an unknown set or argument, --write with dev, --write with --seeds, --seconds with held38, bad numbers, and a second write (nothing written)", cmd(["--set", "x"]) === 2 && cmd(["--bogus"]) === 2 && cmd(["--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held38", "--seeds", "2", "--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held38", "--seconds", "10"]) === 2 && cmd(["--seeds", "0"]) === 2 && cmd(["--seconds", "-1"]) === 2
        && (() => { let w = false; const r = cmd(["--set", "held38", "--write"], { exists: () => true, writeFile: () => { w = true; } }); return r === 2 && !w; })());
    let wrote = null;
    ok("--set held38 --write writes one line per run (30 x 2 x 4 = 240) to brain/subFleetHeld38.jsonl", cmd(["--set", "held38", "--write"], { writeFile: (f, d) => { wrote = [f, d]; } }) === 0 && wrote[0].replace(/\\/g, "/").endsWith("brain/subFleetHeld38.jsonl") && wrote[1].trim().split("\n").length === 240 && JSON.parse(wrote[1].split("\n")[0]).set === "held38");
    const order = []; cmd(["--set", "dev", "--seeds", "1"], { fly: (seed, n, arm) => { order.push(`${seed}|${n}|${arm}`); return fakeRun(seed, n, arm); } });
    ok("the runs go seed-major, then size, then arm", same(order, ["1|4|any+predict", "1|4|fleet-keel", "1|4|fleet-keel-ladder", "1|4|fleet-keel-h15", "1|8|any+predict", "1|8|fleet-keel", "1|8|fleet-keel-ladder", "1|8|fleet-keel-h15"]));
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exitCode = fails === 0 ? 0 : 1;
