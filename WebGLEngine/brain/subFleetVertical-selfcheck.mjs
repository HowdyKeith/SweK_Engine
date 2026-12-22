// WebGLEngine/brain/subFleetVertical-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node brain/subFleetVertical-selfcheck.mjs      (about 25 s)
// SABOTAGED 2026-12-20, 22 mutants (11 in brain/subFleetNav.mjs's new lines, 11 in the study), each alone on a backup copy and restored: the keel without the half height 2 red | the keel margin 5 m 2 | a full-depth keel 3 | the hold speed 2 m/s 1 | no hold 2 | the hold for `fleet` as well 1 |
//   the hold flag never set 2 | the keel option unused 1 | the arm never keel 1 | the arm check 1 | GAIN `<=` -> `<` 2 | KEEPS MOVING 2 | V4 `>=` -> `>` 1 (THE GATE FOUND A REAL FLAW IN THE STUDY: 1.10 x 200 is 220.00000000000003, so V4 failed at exactly its own bar; fixed with a 1e-9 slack) |
//   V5 1 | V6 1 | V7 1 | V1 1 | --write with dev 1 | --seconds with held35 1 | the run order 1 | the median 1. ONE SURVIVOR on the first pass: the other subs' depths read as 0 (the keel is then 0.6 m and blocks nothing): a row was added (section 4, eight subs, 60 s) and it is red.
//
// FOLLOW-UP 35 of brain/SUB_FIELD_NAV_WIP.md (`fleet-keel`, the other subs as discs with a keel), held to its word before HELD35 is flown:
//   1  THE CONSTANTS  the arm, the hold speed, the sets, the registered thresholds
//   2  THE OBSTACLE   subKeelObstacle by hand (keel = depth + the half height; the rest is subObstacle's)
//   3  THE NAVIGATOR  a ring of subs at the courier's depth blocks the plan and the courier holds at 1 m/s; a ring shallower than the courier by 12 m does not block it; a ring deeper does; `fleet` (no keel) is blocked by the shallow ring and does NOT hold
//   4  THE FLEET      the arm is accepted and listed in the refusal; a record; determinism
//   5  THE STUDY      the judgements by hand at each boundary, the cells, the command's arguments
"use strict";
// v4951 (the ship's rig verify) -- the --write row compared the command's NATIVE path (path.join) with a forward-slash endsWith, so it went red on the win32 rig;
// it now normalises separators before comparing. SABOTAGE (run, then tools/ship/subFleetVerticalStudy.mjs restored md5-identical): its output file named .json
// instead of .jsonl -> 2 RED, by name: the arms row and this write row, on linux.
import * as F from "./subFleetNav.mjs";
import * as H from "./subHardNav.mjs";
import * as TN from "./subTankNav.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as V from "../tools/ship/subFleetVerticalStudy.mjs";
import * as S12 from "../tools/ship/subFleetStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const near = (a, b, e = 1e-9) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throws = (f) => { try { f(); return false; } catch { return true; } };
console.log("subFleetVertical-selfcheck -- the other subs as discs with a keel\n");

console.log("1. THE CONSTANTS");
ok("!! the arm is named fleet-keel, the hold speed is 1 m/s (the cruise is 2.5), FLEET_ARMS is unchanged", F.KEEL_FLEET === "fleet-keel" && F.HOLD_SPEED === 1 && same(F.FLEET_ARMS, ["any+predict", "fleet"]) && !F.FLEET_ARMS.includes(F.KEEL_FLEET));
ok("!! the three arms of the study: reference, control fleet, designated fleet-keel", same(V.ARMS, ["any+predict", "fleet", "fleet-keel"]) && V.CONTROL === "fleet" && V.KEEL === "fleet-keel");
ok("!! HELD35 is seeds 35001 to 35030; DEV is 1 to 10; the output file", V.HELD35.length === 30 && V.HELD35[0] === 35001 && V.HELD35[29] === 35030 && V.SETS.held35 === V.HELD35 && same(V.SETS.dev, F.SETS.dev) && V.OUT === "brain/subFleetHeld35.jsonl");
ok("!! the registered bars: contacts 0.5, arrivals 0.9, V4 1.10, sea 1.5, no-route half, V7 twice, median 1", same(V.THRESH, { contactFraction: 0.5, arrivalFraction: 0.9, v4: 1.10, seaFactor: 1.5, noRouteFraction: 0.5, contactVsFleet: 2, medianContacts: 1 }));

console.log("\n2. THE OBSTACLE");
{
    const o = F.subKeelObstacle({ x: 10, y: 20, vx: 1, vy: -1, depth: 25 }, 3, 3001), f = F.subObstacle({ x: 10, y: 20, vx: 1, vy: -1 }, 3, 3001);
    ok("!! the keel is the sub's depth plus the vessel's half height (25 + 0.6)", near(o.keel, 25 + H.VRADIUS) && near(o.keel, 25.6));
    ok("the rest is the full-depth disc's (a ship, a sub, radius 4, group, time)", same({ ...o, keel: 0 }, { ...f, keel: 0 }) && o.type === "ship" && o.sub === true && o.r === 4 && o.t0 === 3 && o.group === 3001);
    ok("!! the plan blocks a sub at 25 m (keel 25.6) for a courier planning at 20 m or at 30.5 m (keel + the plan's 5 m is 30.6) and not at 30.7 m", H.planShapes({ obstacles: [o], minDepth: 20 }, 0).length === 1 && H.planShapes({ obstacles: [o], minDepth: 30.5 }, 0).length === 1 && H.planShapes({ obstacles: [o], minDepth: 30.7 }, 0).length === 0);
}

console.log("\n3. THE NAVIGATOR");
{
    const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })), scene = TN.tankScene(1), x = 250, y = 150;
    const st = S.createState({ pos: [x, y, -25], speed: 2.5, heading: 0, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model });
    const ring = (d) => { const r = []; for (let k = 0; k < 14; k++) { const a = k * 2 * Math.PI / 14; r.push({ x: x + 28 * Math.cos(a), y: y + 28 * Math.sin(a), vx: 0, vy: 0, depth: 25 + d }); } return r; };
    const probe = (rg, keel) => { const nv = F.createFleetNavigator(scene, { seed: 3, others: () => rg, keel }), t = nv.step(st, 0, 0.05); return { noRoute: nv.snapshot().noRoutePlans, speed: t.speed }; };
    const none = probe([], true), same0 = probe(ring(0), true), shallow = probe(ring(-12), true), deep = probe(ring(12), true), fleetShallow = probe(ring(-12), false), fleetNone = probe([], false);
    ok("!! no other subs: a plan with a route and the cruise speed 3 (the keel option changes nothing)", none.noRoute === 0 && none.speed === 3 && same(fleetNone, none));
    ok("!! a ring at the courier's own depth blocks the plan (no route) and the courier holds at 1 m/s", same0.noRoute === 1 && same0.speed === F.HOLD_SPEED);
    ok("!! a ring 12 m shallower is passed under: a route, the cruise speed", shallow.noRoute === 0 && shallow.speed === 3);
    ok("a ring 12 m deeper blocks the plan (the courier is above it: the column reaches the surface) and holds", deep.noRoute === 1 && deep.speed === F.HOLD_SPEED);
    ok("!! `fleet` (full-depth columns) is blocked by the shallow ring too, and does NOT hold: it flies on at the cruise speed", fleetShallow.noRoute === 1 && fleetShallow.speed === 3);
}

console.log("\n4. THE FLEET");
{
    ok("!! flyFleet refuses an unknown arm and names the keel arm in the refusal", (() => { try { F.flyFleet(S12.pilot, 1, 4, "nope", { seconds: 1 }); return false; } catch (e) { return String(e.message).includes("fleet-keel") && String(e.message).includes("main-fleet"); } })());
    const a = F.flyFleet(S12.pilot, 1, 4, F.KEEL_FLEET, { seconds: 20 }), b = F.flyFleet(S12.pilot, 1, 4, F.KEEL_FLEET, { seconds: 20 }), f = F.flyFleet(S12.pilot, 1, 4, "fleet", { seconds: 20 });
    ok("a keel run: the record carries the arm, four subs, finite counts; deterministic", a.arm === "fleet-keel" && a.subs === 4 && Number.isFinite(a.travel) && a.plans > 0 && same(a, b));
    const k8 = F.flyFleet(S12.pilot, 1, 8, F.KEEL_FLEET, { seconds: 60 }), f8 = F.flyFleet(S12.pilot, 1, 8, "fleet", { seconds: 60 });
    ok("!! at eight subs the other subs' DEPTHS reach the plan: the keel arm finds no route in some plans (19) and in fewer than `fleet` (28); with every depth read as 0 it finds none", k8.noRoutePlans > 0 && k8.noRoutePlans < f8.noRoutePlans, `${k8.noRoutePlans} against ${f8.noRoutePlans}`);
    ok("the keel arm and the fleet arm are different flights over the same sea (the plans differ)", a.noRoutePlans !== f.noRoutePlans || a.travel !== f.travel);
}

console.log("\n5. THE STUDY");
{
    const cell = (n, arm, o = {}) => ({ n, arm, runs: 30, subs: n * 30, subContacts: 10, seaHits: 10, arrivals: 100, travel: 1000, plans: 1000, noRoutePlans: 100, lost: 0, medianContacts: 1, ...o });
    const mk = (ref, ctl, keel) => { const c = {}; for (const n of F.SIZES) { c[V.cellKey(n, "any+predict")] = cell(n, "any+predict", ref); c[V.cellKey(n, "fleet")] = cell(n, "fleet", ctl); c[V.cellKey(n, "fleet-keel")] = cell(n, "fleet-keel", keel); } return c; };
    // pooled over two sizes: reference 20 contacts, 200 arrivals
    let j = V.judge(mk({}, {}, { subContacts: 5, arrivals: 90 }));
    ok("!! GAIN at exactly half (10 of 20) and KEEPS MOVING at exactly 0.9 (180 of 200): SUPPORTED", j.gain === true && j.moves === true && j.verdict === "SUPPORTED");
    j = V.judge(mk({}, {}, { subContacts: 5.5, arrivals: 90 }));
    ok("!! GAIN fails at 11 of 20 contacts: PARTLY SUPPORTED", j.gain === false && j.moves === true && j.verdict === "PARTLY SUPPORTED");
    j = V.judge(mk({}, {}, { subContacts: 5, arrivals: 89.5 }));
    ok("!! KEEPS MOVING fails at 179 of 200: PARTLY SUPPORTED", j.gain === true && j.moves === false && j.verdict === "PARTLY SUPPORTED");
    j = V.judge(mk({}, {}, { subContacts: 9, arrivals: 50 }));
    ok("neither: NOT SUPPORTED", j.verdict === "NOT SUPPORTED");
    j = V.judge(mk({}, { arrivals: 100 }, { subContacts: 5, arrivals: 110 }));
    ok("!! V4 holds at exactly 1.10 times fleet's arrivals (220 of 200) and fails just under (219)", j.v4 === true && V.judge(mk({}, { arrivals: 100 }, { subContacts: 5, arrivals: 109.5 })).v4 === false);
    ok("!! V5: the sea at 1.5 times holds (30 of 20), 31 does not", V.judge(mk({}, {}, { seaHits: 15 })).v5 === true && V.judge(mk({}, {}, { seaHits: 15.5 })).v5 === false);
    ok("!! V6: the no-route share at half of fleet's holds (5% against 10%), above does not", V.judge(mk({}, {}, { noRoutePlans: 50 })).v6 === true && V.judge(mk({}, {}, { noRoutePlans: 51 })).v6 === false);
    ok("!! V7: sub contacts at twice fleet's hold (20 against 10 each size), above does not", V.judge(mk({}, {}, { subContacts: 20 })).v7 === true && V.judge(mk({}, {}, { subContacts: 21 })).v7 === false);
    ok("!! V1 reads the reference's median N = 8 run (1 holds, 0.5 does not)", V.judge(mk({ medianContacts: 1 }, {}, {})).v1 === true && V.judge(mk({ medianContacts: 0.5 }, {}, {})).v1 === false);
    ok("a missing keel cell is a miss, never a throw", (() => { const c = mk({}, {}, {}); delete c[V.cellKey(4, "fleet-keel")]; delete c[V.cellKey(8, "fleet-keel")]; const q = V.judge(c); return q.gain === false && q.v4 === false && q.v6 === false; })());
    const runs = [{ n: 4, arm: "fleet-keel", subs: 4, subContacts: 1, seaHits: 2, arrivals: 3, travel: 100, plans: 10, noRoutePlans: 1, lost: 0 }, { n: 4, arm: "fleet-keel", subs: 4, subContacts: 3, seaHits: 1, arrivals: 5, travel: 50, plans: 10, noRoutePlans: 0, lost: 1 }, { n: 8, arm: "any+predict", subs: 8, subContacts: 7, seaHits: 0, arrivals: 1, travel: 5, plans: 2, noRoutePlans: 0, lost: 0 }];
    const cs = V.summarize(runs), k = cs[V.cellKey(4, "fleet-keel")];
    ok("!! summarize sums runs per size and arm, takes the median of contacts per run, and holds only the cells flown", same(Object.keys(cs).sort(), ["4|fleet-keel", "8|any+predict"]) && k.runs === 2 && k.subContacts === 4 && k.seaHits === 3 && k.arrivals === 8 && k.travel === 150 && k.plans === 20 && k.noRoutePlans === 1 && k.lost === 1 && k.medianContacts === 2);
    ok("the table lists each cell and the text names every prediction", V.table(cs, "t").split("\n").length === 4 && ["V1", "V2", "V3", "V4", "V5", "V6", "V7"].every((p) => V.verdictText(V.judge(cs)).includes(p)));
    const errs = []; const cmd = (a, io = {}) => V.command(a, { out: () => {}, err: (m) => errs.push(m), fly: () => ({ arm: "any+predict", n: 4, subs: 4, subContacts: 0, seaHits: 0, arrivals: 0, travel: 0, plans: 0, noRoutePlans: 0, lost: 0 }), ...io });
    ok("!! the command refuses an unknown set or argument, --write with dev, --write with --seeds, --seconds with held35, bad numbers", cmd(["--set", "x"]) === 2 && cmd(["--bogus"]) === 2 && cmd(["--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held35", "--seeds", "2", "--write"]) === 2 && cmd(["--set", "held35", "--seconds", "10"]) === 2 && cmd(["--seeds", "0"]) === 2 && cmd(["--seconds", "-1"]) === 2);
    let wrote = null; const lines = [];
    ok("--set held35 --write writes one line per run (30 seas x 2 sizes x 3 arms = 180) to brain/subFleetHeld35.jsonl", cmd(["--set", "held35", "--write"], { out: (m) => lines.push(m), writeFile: (f2, d) => { wrote = [f2, d]; } }) === 0 && wrote[0].replace(/\\/g, "/").endsWith("brain/subFleetHeld35.jsonl") && wrote[1].trim().split("\n").length === 180 && JSON.parse(wrote[1].split("\n")[0]).set === "held35");
    let order = []; cmd(["--set", "dev", "--seeds", "1"], { fly: (seed, n, arm) => { order.push(`${seed}|${n}|${arm}`); return { arm, n, subs: n, subContacts: 0, seaHits: 0, arrivals: 0, travel: 0, plans: 0, noRoutePlans: 0, lost: 0 }; } });
    ok("the runs go seed-major, then size, then arm", same(order, ["1|4|any+predict", "1|4|fleet", "1|4|fleet-keel", "1|8|any+predict", "1|8|fleet", "1|8|fleet-keel"]));
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exitCode = fails === 0 ? 0 : 1;
