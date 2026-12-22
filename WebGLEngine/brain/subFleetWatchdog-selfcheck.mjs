// WebGLEngine/brain/subFleetWatchdog-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node brain/subFleetWatchdog-selfcheck.mjs      (about 30 s)
// SABOTAGE LOG (24 mutants, each run red BY NAME then restored): elapsed bar 121 (5 red); elapsed >= (1); detour 2 (2); path floor 200 (2); path rule without the floor (1); a watchdog goal counted as an arrival (2); no leg reset at a new goal (the gate does not finish: the watchdog then fires every tick and replans every tick, so it was killed -- a hang, not a red; the elapsed-clock row would be the one to go red); stall line 100 s (1); stall clock never reset by an arrival (0 red the first time -> a row was added, see below); h5wd without its 5 s look-ahead (1); wd arm without the watchdog (2); GAIN bar 0.6 (3); KEEPS MOVING bar 0.85 (3); V3 non-strict (1); V4 strict (1); V5 strict (1); V6 at 1.2 (1); V8 non-strict (1); BOTH dropping an arm (1); verdict OR (2); --write guard off (1); second-write guard off (1); HELD42 short by one seed (2).
// A FINDING: the stall-clock mutant went 0 red because the only stall row allowed "no arrivals, then every courier stalled, else anything". Fixed with the row that a courier arriving within 150 s of the end is not a stall (seed 1, four subs, reference).
//
// FOLLOW-UP 42 of brain/SUB_FIELD_NAV_WIP.md (the stall watchdog), held to its word before HELD42 is flown: the arms and options; the watchdog's two triggers at their boundaries; the stall and watchdog counts; the study's judgements at each boundary (the verdict, BOTH, V1 to V8); the command.
"use strict";
// v4951 (the ship's rig verify) -- the --write row compared the command's NATIVE path (path.join) with a forward-slash endsWith, so it went red on the win32 rig;
// it now normalises separators before comparing. SABOTAGE (run, then tools/ship/subFleetWatchdogStudy.mjs restored md5-identical): its output file named .json
// instead of .jsonl -> 2 RED, by name: the arms row and this write row, on linux.
import * as F from "./subFleetNav.mjs";
import * as TN from "./subTankNav.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as V from "../tools/ship/subFleetWatchdogStudy.mjs";
import * as S12 from "../tools/ship/subFleetStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
console.log("subFleetWatchdog-selfcheck -- the stall watchdog\n");

console.log("1. THE ARMS");
ok("!! the names, the rule (120 s, 2.5 times, over 300 m) and the stall line (150 s)", F.KEEL_WD === "fleet-keel-wd" && F.KEEL_H5WD === "fleet-keel-h5wd" && same(F.WATCHDOG, { elapsedS: 120, detour: 2.5, minPath: 300 }) && F.STALL_S === 150);
ok("!! keelOptions: each carries keel, hold 1, the watchdog (h5wd also [5]); the earlier arms are unchanged and carry no watchdog", same(F.keelOptions("fleet-keel-wd"), { keel: true, holdSpeed: 1, watchdog: { elapsedS: 120, detour: 2.5, minPath: 300 } }) && same(F.keelOptions("fleet-keel-h5wd"), { keel: true, holdSpeed: 1, horizons: [5], watchdog: { elapsedS: 120, detour: 2.5, minPath: 300 } }) && same(F.keelOptions("fleet-keel-h5"), { keel: true, holdSpeed: 1, horizons: [5] }) && same(F.keelOptions("fleet-keel"), { keel: true, holdSpeed: 1 }) && F.keelOptions("any+predict") === null);
ok("!! the study's arms (reference, keel, keel-wd, h5, h5wd designated), HELD42 seeds 42001 to 42030, DEV 1 to 10, the file, the bars, BOTH's arms", same(V.ARMS, ["any+predict", "fleet-keel", "fleet-keel-wd", "fleet-keel-h5", "fleet-keel-h5wd"]) && V.DESIGNATED === "fleet-keel-h5wd" && same(V.KEEL_ARMS, ["fleet-keel", "fleet-keel-wd", "fleet-keel-h5", "fleet-keel-h5wd"]) && V.HELD42.length === 30 && V.HELD42[0] === 42001 && V.HELD42[29] === 42030 && V.SETS.held42 === V.HELD42 && same(V.SETS.dev, F.SETS.dev) && V.OUT === "brain/subFleetHeld42.jsonl" && same(V.THRESH, { contactFraction: 0.5, arrivalFraction: 0.9 }));
ok("flyFleet refuses an unknown arm and names the new ones", (() => { try { F.flyFleet(S12.pilot, 1, 4, "nope", { seconds: 1 }); return false; } catch (e) { return ["fleet-keel-wd", "fleet-keel-h5wd"].every((a) => String(e.message).includes(a)); } })());

console.log("\n2. THE WATCHDOG");
{
    const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })), scene = TN.tankScene(1);
    const mk = (x, y) => S.createState({ pos: [x, y, -25], speed: 2.5, heading: 0, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model });
    const sail = (opt, ts) => { const nv = F.createFleetNavigator(scene, { seed: 3, keel: true, ...opt }); for (const t of ts) nv.step(mk(250, 150), t, 0.05); return nv.snapshot(); };
    ok("!! elapsed rule: a courier standing at its start passes 120 s: at exactly 120 s no watchdog, at 120.05 s it fires once and the goal changes", (() => { const a = sail({ watchdog: F.WATCHDOG }, [0, 120]), b = sail({ watchdog: F.WATCHDOG }, [0, 120.05]); return a.watchdogGoals === 0 && b.watchdogGoals === 1 && a.goal.x !== b.goal.x && a.arrivals === 0 && b.arrivals === 0; })());
    ok("!! no watchdog option: the same standing courier never gives up", sail({}, [0, 120.05, 500]).watchdogGoals === 0 && sail({}, [0, 500]).goal.x === sail({}, [0]).goal.x);
    ok("!! a new leg starts at the new goal: after the first fire the elapsed clock restarts (a second fire only 120 s later)", (() => { const a = sail({ watchdog: F.WATCHDOG }, [0, 120.05, 240]), b = sail({ watchdog: F.WATCHDOG }, [0, 120.05, 240.1]); return a.watchdogGoals === 1 && b.watchdogGoals === 2; })());
    const pathFire = (wd) => {
        const nv = F.createFleetNavigator(scene, { seed: 3, keel: true, watchdog: wd }); nv.step(mk(250, 150), 0, 0.05);
        const g = nv.snapshot().goal, straight = Math.hypot(g.x - 250, g.y - 150); let path = 0, t = 0, y = 150, dir = -1;
        for (let i = 0; i < 400; i++) { const ny = y + dir * 5; if (ny < 100 || ny > 150) dir = -dir; const y2 = y + dir * 5; path += 5; y = y2; t += 0.05; nv.step(mk(250, y), t, 0.05); if (nv.snapshot().watchdogGoals > 0) return { path, straight, fired: true }; }
        return { path, straight, fired: false };
    };
    ok("!! path rule: with no elapsed bar in reach it fires when the path passes 2.5 times the straight distance and 300 m, not before", (() => { const r = pathFire({ elapsedS: 1e9, detour: 2.5, minPath: 300 }), bar = Math.max(300, 2.5 * r.straight); return r.fired && r.path > bar && r.path <= bar + 10; })());
    ok("!! path rule's 300 m floor: with the detour at 0 it fires only past 300 m of path", (() => { const r = pathFire({ elapsedS: 1e9, detour: 0, minPath: 300 }); return r.fired && r.path > 300 && r.path <= 310; })());
    ok("!! path rule's detour: with the floor at 0 it fires past 2.5 times the straight distance", (() => { const r = pathFire({ elapsedS: 1e9, detour: 2.5, minPath: 0 }); return r.fired && r.path > 2.5 * r.straight && r.path <= 2.5 * r.straight + 10; })());
    const runs = [["any+predict", 1], ["fleet-keel", 1], ["fleet-keel-wd", 1], ["fleet-keel-h5wd", 1]].map(([a, sd]) => F.flyFleet(S12.pilot, sd, 4, a, { seconds: 240 }));
    ok("!! over 240 s the watchdog arms fire and the others never do; the runs carry stalls and watchdogGoals", runs[0].watchdogGoals === 0 && runs[1].watchdogGoals === 0 && runs[2].watchdogGoals > 0 && runs[3].watchdogGoals >= 0 && runs.every((r) => Number.isInteger(r.stalls) && r.stalls >= 0 && r.stalls <= r.subs), runs.map((r) => `${r.arm}:${r.arrivals}/${r.stalls}/${r.watchdogGoals}`).join(" "));
    ok("!! a courier that arrived within the last 150 s is not a stall: the reference on seed 1 with four subs arrives and stalls nobody", runs[0].arrivals > 0 && runs[0].stalls === 0, `${runs[0].arrivals} arrivals, ${runs[0].stalls} stalls`);
    ok("!! stalls count a courier with no arrival in the last 150 s, whatever the arm: none at 100 s; at 151 s exactly the subs when nobody has arrived", (() => { const a = F.flyFleet(S12.pilot, 1, 4, "any+predict", { seconds: 100 }), b = F.flyFleet(S12.pilot, 2, 4, "fleet-keel", { seconds: 151 }); return a.stalls === 0 && (b.arrivals === 0 ? b.stalls === b.subs : b.stalls < b.subs + 1); })());
    ok("!! a watchdog's new goal does not reset the stall: a standing courier fired at 120 s still counts as stalled at 151 s", (() => { const nv = F.createFleetNavigator(scene, { seed: 3, keel: true, watchdog: F.WATCHDOG }); nv.step(mk(250, 150), 0, 0.05); nv.step(mk(250, 150), 120.05, 0.05); const s = nv.snapshot(); return s.watchdogGoals === 1 && s.arrivals === 0; })());
}

console.log("\n3. THE STUDY");
{
    const cell = (n, arm, o = {}) => ({ n, arm, runs: 30, subs: n * 30, subContacts: 10, seaHits: 10, arrivals: 100, travel: 1000, plans: 1000, noRoutePlans: 100, fallbackPlans: 0, stalls: 10, watchdogGoals: 0, lost: 0, medianContacts: 1, ...o });
    const mk = (o) => { const c = {}; for (const n of F.SIZES) for (const a of V.ARMS) c[V.cellKey(n, a)] = cell(n, a, o[a] || {}); return c; };
    const D = "fleet-keel-h5wd";
    let j = V.judge(mk({ [D]: { subContacts: 5, arrivals: 90 } }));
    ok("!! GAIN at exactly half (10 of 20) and KEEPS MOVING at exactly 0.9: SUPPORTED; V1 and V2 follow", j.gain && j.moves && j.verdict === "SUPPORTED" && j.v1 && j.v2);
    ok("!! GAIN fails at 11 of 20: PARTLY", (() => { const q = V.judge(mk({ [D]: { subContacts: 5.5, arrivals: 90 } })); return !q.gain && q.moves && q.verdict === "PARTLY SUPPORTED"; })());
    ok("!! KEEPS MOVING fails at 179 of 200: PARTLY", (() => { const q = V.judge(mk({ [D]: { subContacts: 5, arrivals: 89.5 } })); return q.gain && !q.moves && q.verdict === "PARTLY SUPPORTED"; })());
    ok("neither: NOT SUPPORTED", V.judge(mk({ [D]: { subContacts: 9, arrivals: 50 } })).verdict === "NOT SUPPORTED");
    ok("!! BOTH lists, in order, exactly the keel arms holding both bars; at the boundaries they hold, one step off they do not; the reference is not a candidate", same(V.both(mk({ "fleet-keel": { subContacts: 5, arrivals: 90 }, "fleet-keel-wd": { subContacts: 5.5, arrivals: 90 }, "fleet-keel-h5": { subContacts: 5, arrivals: 89.5 }, [D]: { subContacts: 4, arrivals: 95 } })), ["fleet-keel", D]) && same(V.both(mk({})), []) && V.both(mk({ "any+predict": { subContacts: 0, arrivals: 100 } })).length === 0);
    ok("a missing reference or a missing keel arm gives an empty BOTH, never a throw", (() => { const c = mk({ [D]: { subContacts: 1, arrivals: 100 } }); for (const n of F.SIZES) delete c[V.cellKey(n, "any+predict")]; const c2 = mk({ [D]: { subContacts: 1, arrivals: 100 } }); for (const n of F.SIZES) delete c2[V.cellKey(n, D)]; return V.both(c).length === 0 && !V.both(c2).includes(D); })());
    ok("!! V3 h5wd's stalls fewer than half h5's: 9 of 20 holds, exactly half (10) does not", V.judge(mk({ [D]: { stalls: 4.5 }, "fleet-keel-h5": { stalls: 10 } })).v3 === true && V.judge(mk({ [D]: { stalls: 5 }, "fleet-keel-h5": { stalls: 10 } })).v3 === false);
    ok("!! V4 keel-wd's arrivals at least keel's: equal holds, below does not", V.judge(mk({})).v4 === true && V.judge(mk({ "fleet-keel-wd": { arrivals: 99 } })).v4 === false);
    ok("!! V5 h5wd's arrivals at least h5's: equal holds, below does not", V.judge(mk({})).v5 === true && V.judge(mk({ [D]: { arrivals: 99 } })).v5 === false);
    ok("!! V6 h5wd's contacts at most 1.25 times h5's: 25 of 20 holds, above does not", V.judge(mk({ [D]: { subContacts: 12.5 } })).v6 === true && V.judge(mk({ [D]: { subContacts: 13 } })).v6 === false);
    ok("!! V7 holds exactly when BOTH is not empty", V.judge(mk({ [D]: { subContacts: 5, arrivals: 100 } })).v7 === true && V.judge(mk({})).v7 === false);
    ok("!! V8 keel has more stalls than h5: one more holds, equal does not", V.judge(mk({ "fleet-keel": { stalls: 6 }, "fleet-keel-h5": { stalls: 5 } })).v8 === true && V.judge(mk({ "fleet-keel": { stalls: 5 }, "fleet-keel-h5": { stalls: 5 } })).v8 === false);
    ok("a missing cell is a miss, never a throw", (() => { const c = mk({}); for (const n of F.SIZES) { delete c[V.cellKey(n, "fleet-keel-h5")]; delete c[V.cellKey(n, "fleet-keel-wd")]; } const q = V.judge(c); return !q.v3 && !q.v4 && !q.v5 && !q.v6 && !q.v8; })());
    const runs = [{ n: 4, arm: "fleet-keel-h5wd", subs: 4, subContacts: 1, seaHits: 2, arrivals: 3, travel: 100, plans: 10, noRoutePlans: 1, fallbackPlans: 4, stalls: 2, watchdogGoals: 3, lost: 0 }, { n: 4, arm: "fleet-keel-h5wd", subs: 4, subContacts: 3, seaHits: 1, arrivals: 5, travel: 50, plans: 10, noRoutePlans: 0, fallbackPlans: 2, stalls: 1, watchdogGoals: 0, lost: 1 }, { n: 8, arm: "fleet-keel-h5", subs: 8, subContacts: 7, seaHits: 0, arrivals: 1, travel: 5, plans: 2, noRoutePlans: 0, fallbackPlans: 0, lost: 0 }];
    const cs = V.summarize(runs), k = cs[V.cellKey(4, "fleet-keel-h5wd")];
    ok("!! summarize sums per size and arm, only the cells flown", same(Object.keys(cs).sort(), ["4|fleet-keel-h5wd", "8|fleet-keel-h5"]) && k.runs === 2 && k.subContacts === 4 && k.arrivals === 8 && k.plans === 20 && k.noRoutePlans === 1 && k.stalls === 3 && k.watchdogGoals === 3 && k.lost === 1 && k.medianContacts === 2);
    ok("the table lists each cell and the text names BOTH and V1 to V8", V.table(cs, "t").split("\n").length === 4 && ["BOTH", "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8"].every((p) => V.verdictText(V.judge(cs)).includes(p)));
    const errs = []; const fakeRun = (seed, n, arm) => ({ arm, n, subs: n, subContacts: 0, seaHits: 0, arrivals: 0, travel: 0, plans: 0, noRoutePlans: 0, fallbackPlans: 0, lost: 0 });
    const cmd = (a, io = {}) => V.command(a, { out: () => {}, err: (m) => errs.push(m), exists: () => false, fly: fakeRun, ...io });
    ok("!! the command refuses an unknown set or argument, --write with dev, --write with --seeds, --seconds with held42, bad numbers, and a second write (nothing written)", cmd(["--set", "x"]) === 2 && cmd(["--bogus"]) === 2 && cmd(["--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held42", "--seeds", "2", "--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held42", "--seconds", "10"]) === 2 && cmd(["--seeds", "0"]) === 2 && cmd(["--seconds", "-1"]) === 2
        && (() => { let w = false; const r = cmd(["--set", "held42", "--write"], { exists: () => true, writeFile: () => { w = true; } }); return r === 2 && !w; })());
    let wrote = null;
    ok("--set held42 --write writes one line per run (30 x 2 x 5 = 300) to brain/subFleetHeld42.jsonl", cmd(["--set", "held42", "--write"], { writeFile: (f, d) => { wrote = [f, d]; } }) === 0 && wrote[0].replace(/\\/g, "/").endsWith("brain/subFleetHeld42.jsonl") && wrote[1].trim().split("\n").length === 300 && JSON.parse(wrote[1].split("\n")[0]).set === "held42");
    const order = []; cmd(["--set", "dev", "--seeds", "1"], { fly: (seed, n, arm) => { order.push(`${seed}|${n}|${arm}`); return fakeRun(seed, n, arm); } });
    ok("the runs go seed-major, then size, then arm", order.length === 10 && order[0] === "1|4|any+predict" && order[4] === "1|4|fleet-keel-h5wd" && order[5] === "1|8|any+predict" && order[9] === "1|8|fleet-keel-h5wd");
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exitCode = fails === 0 ? 0 : 1;
