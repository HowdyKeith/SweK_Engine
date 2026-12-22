// WebGLEngine/brain/subFleetHold-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node brain/subFleetHold-selfcheck.mjs      (about 20 s)
// SABOTAGE LOG (14 mutants, each run red BY NAME then restored): hold ignores null holdSpeed (2 red); hold2 speed 1.5 (3); nohold arm holds (2); hold without keel (1); holdCost bar 1.20 (2); X1 strict (1); X4 strict (1); X6 strict (1); X5 bar (1); verdict OR (2); gain bar loosened (1); --write guard off (1); second-write guard off (1, after the row's stub was made to record rather than throw: first pass it survived at 0 red); HELD37 seed set short by one (2).
//
// FOLLOW-UP 37 of brain/SUB_FIELD_NAV_WIP.md (the hold ablation), held to its word before HELD37 is flown: the arms and options; the navigator's hold at 1, none and 2 m/s on a probe that has no route; the study's judgements at each boundary; the command.
"use strict";
// v4951 (the ship's rig verify) -- the --write row compared the command's NATIVE path (path.join) with a forward-slash endsWith, so it went red on the win32 rig;
// it now normalises separators before comparing. SABOTAGE (run, then tools/ship/subFleetHoldStudy.mjs restored md5-identical): its output file named .json
// instead of .jsonl -> 2 RED, by name: the arms row and this write row, on linux and under a win32 path emulation (path.join etc. swapped for path.win32, process.platform win32), where the old comparison reproduced the rig's red.
import * as F from "./subFleetNav.mjs";
import * as TN from "./subTankNav.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as V from "../tools/ship/subFleetHoldStudy.mjs";
import * as S12 from "../tools/ship/subFleetStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
console.log("subFleetHold-selfcheck -- the hold ablation\n");

console.log("1. THE ARMS");
ok("!! the names and the hold speeds: fleet-keel-nohold, fleet-keel-hold2, 2 m/s, and the keel arm's 1 m/s", F.KEEL_NOHOLD === "fleet-keel-nohold" && F.KEEL_HOLD2 === "fleet-keel-hold2" && F.HOLD_FAST === 2 && F.HOLD_SPEED === 1 && same(F.FLEET_ARMS, ["any+predict", "fleet"]));
ok("!! keelOptions: the three keel arms carry keel and their hold speed (1, none, 2); the others carry none", same(F.keelOptions("fleet-keel"), { keel: true, holdSpeed: 1 }) && same(F.keelOptions("fleet-keel-nohold"), { keel: true, holdSpeed: null }) && same(F.keelOptions("fleet-keel-hold2"), { keel: true, holdSpeed: 2 }) && F.keelOptions("fleet") === null && F.keelOptions("any+predict") === null && F.keelOptions("nope") === null);
ok("!! the study's arms: reference, hold 1, no hold (designated), hold 2; HELD37 is seeds 37001 to 37030; DEV 1 to 10; the output file; the bars", same(V.ARMS, ["any+predict", "fleet-keel", "fleet-keel-nohold", "fleet-keel-hold2"]) && V.DESIGNATED === "fleet-keel-nohold" && V.HELD37.length === 30 && V.HELD37[0] === 37001 && V.HELD37[29] === 37030 && V.SETS.held37 === V.HELD37 && same(V.SETS.dev, F.SETS.dev) && V.OUT === "brain/subFleetHeld37.jsonl" && same(V.THRESH, { contactFraction: 0.5, arrivalFraction: 0.9, holdCost: 1.10, seaFactor: 1.10 }));
ok("flyFleet refuses an unknown arm and names the new ones", (() => { try { F.flyFleet(S12.pilot, 1, 4, "nope", { seconds: 1 }); return false; } catch (e) { return ["fleet-keel-nohold", "fleet-keel-hold2"].every((a) => String(e.message).includes(a)); } })());

console.log("\n2. THE NAVIGATOR");
{
    const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })), scene = TN.tankScene(1), x = 250, y = 150;
    const st = S.createState({ pos: [x, y, -25], speed: 2.5, heading: 0, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model });
    const ring = []; for (let k = 0; k < 14; k++) { const a = k * 2 * Math.PI / 14; ring.push({ x: x + 28 * Math.cos(a), y: y + 28 * Math.sin(a), vx: 0, vy: 0, depth: 25 }); }
    const probe = (o) => { const nv = F.createFleetNavigator(scene, { seed: 3, others: () => ring, ...o }), t = nv.step(st, 0, 0.05); return { noRoute: nv.snapshot().noRoutePlans, speed: t.speed }; };
    ok("!! a ring at the courier's depth leaves no route; the keel arm with the default holds at 1, with holdSpeed null does not hold (the cruise 3), with 2 holds at 2", same(probe({ keel: true }), { noRoute: 1, speed: 1 }) && same(probe({ keel: true, holdSpeed: null }), { noRoute: 1, speed: 3 }) && same(probe({ keel: true, holdSpeed: 2 }), { noRoute: 1, speed: 2 }));
    ok("`fleet` (no keel) never holds, whatever holdSpeed says", probe({ keel: false, holdSpeed: 1 }).speed === 3);
    const a = F.flyFleet(S12.pilot, 1, 8, F.KEEL_NOHOLD, { seconds: 40 }), b = F.flyFleet(S12.pilot, 1, 8, F.KEEL_FLEET, { seconds: 40 }), c = F.flyFleet(S12.pilot, 1, 8, F.KEEL_HOLD2, { seconds: 40 });
    ok("!! over 40 s with eight subs the three keel arms are three different flights (no hold travels furthest; hold 2 is between)", a.arm === "fleet-keel-nohold" && c.arm === "fleet-keel-hold2" && a.travel > b.travel && c.travel > b.travel && a.travel !== c.travel, `${a.travel.toFixed(1)} / ${c.travel.toFixed(1)} / ${b.travel.toFixed(1)}`);
}

console.log("\n3. THE STUDY");
{
    const cell = (n, arm, o = {}) => ({ n, arm, runs: 30, subs: n * 30, subContacts: 10, seaHits: 10, arrivals: 100, travel: 1000, plans: 1000, noRoutePlans: 100, lost: 0, medianContacts: 1, ...o });
    const mk = (ref, h1, nh, h2) => { const c = {}; for (const n of F.SIZES) { c[V.cellKey(n, "any+predict")] = cell(n, "any+predict", ref); c[V.cellKey(n, "fleet-keel")] = cell(n, "fleet-keel", h1); c[V.cellKey(n, "fleet-keel-nohold")] = cell(n, "fleet-keel-nohold", nh); c[V.cellKey(n, "fleet-keel-hold2")] = cell(n, "fleet-keel-hold2", h2); } return c; };
    let j = V.judge(mk({}, {}, { subContacts: 5, arrivals: 90 }, {}));
    ok("!! GAIN at exactly half (10 of 20) and KEEPS MOVING at exactly 0.9 (180 of 200): SUPPORTED; X2 and X3 follow", j.gain && j.moves && j.verdict === "SUPPORTED" && j.x2 && j.x3);
    j = V.judge(mk({}, {}, { subContacts: 5.5, arrivals: 90 }, {}));
    ok("!! GAIN fails at 11 of 20: PARTLY", !j.gain && j.moves && j.verdict === "PARTLY SUPPORTED");
    j = V.judge(mk({}, {}, { subContacts: 5, arrivals: 89.5 }, {}));
    ok("!! KEEPS MOVING fails at 179: PARTLY", j.gain && !j.moves && j.verdict === "PARTLY SUPPORTED");
    ok("neither: NOT SUPPORTED", V.judge(mk({}, {}, { subContacts: 9, arrivals: 50 }, {})).verdict === "NOT SUPPORTED");
    ok("!! X1 at exactly 1.10 times the hold arm's arrivals (220 of 200) holds, 219 does not", V.judge(mk({}, { arrivals: 100 }, { arrivals: 110 }, {})).x1 === true && V.judge(mk({}, { arrivals: 100 }, { arrivals: 109.5 }, {})).x1 === false);
    ok("!! X4: hold 2 between hold 1 and no hold, inclusive; below or above fails", V.judge(mk({}, { arrivals: 100 }, { arrivals: 120 }, { arrivals: 100 })).x4 === true && V.judge(mk({}, { arrivals: 100 }, { arrivals: 120 }, { arrivals: 120 })).x4 === true && V.judge(mk({}, { arrivals: 100 }, { arrivals: 120 }, { arrivals: 99 })).x4 === false && V.judge(mk({}, { arrivals: 100 }, { arrivals: 120 }, { arrivals: 121 })).x4 === false);
    ok("!! X5 the sea at 1.10 times the hold arm's holds (22 of 20), below does not", V.judge(mk({}, { seaHits: 10 }, { seaHits: 11 }, {})).x5 === true && V.judge(mk({}, { seaHits: 10 }, { seaHits: 10.5 }, {})).x5 === false);
    ok("!! X6 travel at least the hold arm's (equal holds), less does not", V.judge(mk({}, { travel: 1000 }, { travel: 1000 }, {})).x6 === true && V.judge(mk({}, { travel: 1000 }, { travel: 999 }, {})).x6 === false);
    ok("a missing cell is a miss, never a throw", (() => { const c = mk({}, {}, {}, {}); for (const n of F.SIZES) { delete c[V.cellKey(n, "fleet-keel-nohold")]; delete c[V.cellKey(n, "fleet-keel-hold2")]; } const q = V.judge(c); return !q.gain && !q.x1 && !q.x4 && !q.x5 && !q.x6; })());
    const runs = [{ n: 4, arm: "fleet-keel", subs: 4, subContacts: 1, seaHits: 2, arrivals: 3, travel: 100, plans: 10, noRoutePlans: 1, lost: 0 }, { n: 4, arm: "fleet-keel", subs: 4, subContacts: 3, seaHits: 1, arrivals: 5, travel: 50, plans: 10, noRoutePlans: 0, lost: 1 }, { n: 8, arm: "fleet-keel-nohold", subs: 8, subContacts: 7, seaHits: 0, arrivals: 1, travel: 5, plans: 2, noRoutePlans: 0, lost: 0 }];
    const cs = V.summarize(runs), k = cs[V.cellKey(4, "fleet-keel")];
    ok("!! summarize sums per size and arm, the median of contacts per run, only the cells flown", same(Object.keys(cs).sort(), ["4|fleet-keel", "8|fleet-keel-nohold"]) && k.runs === 2 && k.subContacts === 4 && k.seaHits === 3 && k.arrivals === 8 && k.travel === 150 && k.plans === 20 && k.noRoutePlans === 1 && k.lost === 1 && k.medianContacts === 2);
    ok("the table lists each cell and the text names X1 to X6", V.table(cs, "t").split("\n").length === 4 && ["X1", "X2", "X3", "X4", "X5", "X6"].every((p) => V.verdictText(V.judge(cs)).includes(p)));
    const errs = []; const fakeRun = (seed, n, arm) => ({ arm, n, subs: n, subContacts: 0, seaHits: 0, arrivals: 0, travel: 0, plans: 0, noRoutePlans: 0, lost: 0 });
    const cmd = (a, io = {}) => V.command(a, { out: () => {}, err: (m) => errs.push(m), exists: () => false, fly: fakeRun, ...io });
    ok("!! the command refuses an unknown set or argument, --write with dev, --write with --seeds, --seconds with held37, bad numbers, and a second write", cmd(["--set", "x"]) === 2 && cmd(["--bogus"]) === 2 && cmd(["--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held37", "--seeds", "2", "--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held37", "--seconds", "10"]) === 2 && cmd(["--seeds", "0"]) === 2 && cmd(["--seconds", "-1"]) === 2 && (() => { let w = false; const r = cmd(["--set", "held37", "--write"], { exists: () => true, writeFile: () => { w = true; } }); return r === 2 && !w; })());
    let wrote = null;
    ok("--set held37 --write writes one line per run (30 x 2 x 4 = 240) to brain/subFleetHeld37.jsonl", cmd(["--set", "held37", "--write"], { writeFile: (f, d) => { wrote = [f, d]; } }) === 0 && wrote[0].replace(/\\/g, "/").endsWith("brain/subFleetHeld37.jsonl") && wrote[1].trim().split("\n").length === 240 && JSON.parse(wrote[1].split("\n")[0]).set === "held37");
    const order = []; cmd(["--set", "dev", "--seeds", "1"], { fly: (seed, n, arm) => { order.push(`${seed}|${n}|${arm}`); return fakeRun(seed, n, arm); } });
    ok("the runs go seed-major, then size, then arm", same(order, ["1|4|any+predict", "1|4|fleet-keel", "1|4|fleet-keel-nohold", "1|4|fleet-keel-hold2", "1|8|any+predict", "1|8|fleet-keel", "1|8|fleet-keel-nohold", "1|8|fleet-keel-hold2"]));
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exitCode = fails === 0 ? 0 : 1;
