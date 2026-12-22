// WebGLEngine/tools/ship/subFleetGapDiag.mjs -- UNNUMBERED. Export-free command: the DIAGNOSIS of FOLLOW-UP 42 (backlog `nav-keel-arrivals-gap`) in brain/SUB_FIELD_NAV_WIP.md. Not a study: it has no verdict and no bars.
//   node tools/ship/subFleetGapDiag.mjs [--from SEED] [--count N] [--arms a,b,c] [--seconds S]     (defaults 41001, 12, any+predict,fleet-keel,fleet-keel-h5, 240)
// Flies N = 4 and 8 couriers per sea (the same loop as brain/subFleetNav.flyFleet, copied here so each tick can be measured) and breaks the arrivals down: legs, straight distance, path, detour, speed, slow ticks, bearing error, arrivals per courier,
// and the couriers whose unfinished last leg is over 150 s: how near they came to the goal, the share of the leg's plans with no route, the share of ticks slow, and whether another sub sat near the goal while they were within 40 m of it.
"use strict";
import * as F from "../../brain/subFleetNav.mjs";
import * as TN from "../../brain/subTankNav.mjs";
import * as S from "../../physics/mechanics/subModel6dof.mjs";
import * as ST from "../../brain/subTask.mjs";
import * as S12 from "./subFleetStudy.mjs";
import { parseOrExit } from "./cliArgs.mjs";

// v4951 (the ship): through cliArgs.parseOrExit -- an unknown or misspelt option, or one with no value, is refused with exit 2 before anything runs,
// where the old indexOf reader ran on a silent default (cliArgs-selfcheck section 7 found it at the merge).
const CLI = parseOrExit("subFleetGapDiag", { values: { "--from": "number", "--count": "number", "--seconds": "number", "--arms": "string" } }).values;
const arg = (k, d) => (k in CLI ? CLI[k] : d);
const from = Number(arg("--from", 41001)), count = Number(arg("--count", 12)), seconds = Number(arg("--seconds", 240)), arms = arg("--arms", "any+predict,fleet-keel,fleet-keel-h5").split(",");
const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })), STALL_S = 150, NEAR_GOAL = 30, SUB_NEAR_GOAL = 20;

function fly(seed, n, arm, dt = S.DT) {
    const scene = TN.tankScene(seed), starts = F.fleetStarts(scene, n), total = Math.round(seconds / dt), k = starts.length, ko = F.keelOptions(arm);
    let states = starts.map((p) => S.createState({ pos: [p.x, p.y, -p.depth], speed: F.START.speed, heading: p.heading, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model }));
    const alive = starts.map(() => true), liveOthers = (me) => states.map((s, j) => (j !== me && alive[j] ? { x: s.pos[0], y: s.pos[1], vx: s.vel[0], vy: s.vel[1], depth: -s.pos[2] } : null)).filter(Boolean);
    const navs = starts.map((_, j) => (ko ? F.createFleetNavigator(scene, { seed: (seed * 131 + j) >>> 0, others: () => liveOthers(j), ...ko }) : TN.createNavigator(scene, { arm: "any+predict", seed: (seed * 131 + j) >>> 0 })));
    const M = { arrivals: 0, ticks: 0, slow: 0, off: 0, sumSpeed: 0, path: 0, straight: 0, dur: 0, legs: 0, couriers: 0, hist: {}, stall: [], lost: 0 };
    const mk = (x, y) => ({ x, y, t: 0, path: 0, gx: null, gy: null, arr: 0, last: [x, y], minD: Infinity, near: 0, ticks: 0, slow: 0, nearTicks: 0, nearSub: 0, plans0: 0, nr0: 0 });
    const leg = starts.map((p) => mk(p.x, p.y));
    for (let i = 0; i < total; i++) {
        const t = i * dt, next = states.slice();
        for (let j = 0; j < k; j++) {
            if (!alive[j]) continue;
            const st = states[j], target = navs[j].step(st, t, dt), cv = ST.currentAt(null, t), res = S.stepSub(model, st, S12.pilot(st, target, cv), dt, cv, 0);
            if (res.status !== "submerged") { alive[j] = false; M.lost++; continue; }
            next[j] = res.state;
            const sn = navs[j].snapshot(), L = leg[j], x = st.pos[0], y = st.pos[1], sp = Math.hypot(st.vel[0], st.vel[1]);
            if (L.gx === null && sn.goal) { L.gx = sn.goal.x; L.gy = sn.goal.y; }
            if (L.gx !== null) {
                const dd = Math.hypot(L.gx - x, L.gy - y); if (dd < L.minD) L.minD = dd; if (dd < NEAR_GOAL) L.near++;
                if (dd < 40) { L.nearTicks++; if (liveOthers(j).some((o) => Math.hypot(o.x - L.gx, o.y - L.gy) < SUB_NEAR_GOAL)) L.nearSub++; }
                const brg = Math.atan2(L.gy - y, L.gx - x), hd = Math.atan2(st.vel[1], st.vel[0]); let d = Math.abs(brg - hd); if (d > Math.PI) d = 2 * Math.PI - d; if (d > Math.PI / 6) M.off++;
            }
            L.ticks++; if (sp < 2) { L.slow++; M.slow++; } M.ticks++; M.sumSpeed += sp; L.path += Math.hypot(x - L.last[0], y - L.last[1]); L.last = [x, y];
            if (sn.arrivals > L.arr) {
                M.arrivals++; M.legs++; M.path += L.path; M.straight += Math.hypot(L.gx - L.x, L.gy - L.y); M.dur += t - L.t;
                Object.assign(L, mk(x, y), { arr: sn.arrivals, t, gx: sn.goal ? sn.goal.x : null, gy: sn.goal ? sn.goal.y : null, plans0: sn.replans, nr0: sn.noRoutePlans || 0 });
            }
        }
        states = next;
    }
    for (let j = 0; j < k; j++) {
        const L = leg[j], sn = navs[j].snapshot(); M.couriers++; M.hist[sn.arrivals] = (M.hist[sn.arrivals] || 0) + 1;
        if (seconds - L.t > STALL_S) M.stall.push({ seed, n, j, minD: L.minD, nearFrac: L.near / Math.max(1, L.ticks), path: L.path, straight: Math.hypot((L.gx ?? L.x) - L.x, (L.gy ?? L.y) - L.y), noRoute: ((sn.noRoutePlans || 0) - L.nr0) / Math.max(1, sn.replans - L.plans0), slow: L.slow / Math.max(1, L.ticks), subNear: L.nearSub / Math.max(1, L.nearTicks), nearTicks: L.nearTicks });
    }
    return M;
}
const avg = (a) => (a.length ? a.reduce((m, v) => m + v, 0) / a.length : NaN), f = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : "n/a");
console.log(`sea seeds ${from} to ${from + count - 1}, N = 4 and 8, ${seconds} s; a stalled courier has an unfinished last leg of more than ${STALL_S} s; "near" = within ${NEAR_GOAL} m of the goal, "sub near the goal" = another sub within ${SUB_NEAR_GOAL} m of it while the courier is within 40 m`);
for (const arm of arms) {
    const T = { arrivals: 0, ticks: 0, slow: 0, off: 0, sumSpeed: 0, path: 0, straight: 0, dur: 0, legs: 0, couriers: 0, hist: {}, stall: [], lost: 0 };
    for (let s = from; s < from + count; s++) for (const n of [4, 8]) { const m = fly(s, n, arm); for (const key of Object.keys(T)) { if (key === "hist") for (const h in m.hist) T.hist[h] = (T.hist[h] || 0) + m.hist[h]; else if (key === "stall") T.stall.push(...m.stall); else T[key] += m[key]; } }
    console.log(`\n${arm}: arrivals ${T.arrivals} of ${T.couriers} couriers, per courier ${JSON.stringify(T.hist)}; completed legs: straight ${f(T.straight / T.legs)} m, path ${f(T.path / T.legs)} m, detour ${f(T.path / T.straight, 3)}, ${f(T.dur / T.legs)} s, mean speed ${f(T.sumSpeed / T.ticks, 2)} m/s; ticks under 2 m/s ${f(100 * T.slow / T.ticks)} %, off the goal bearing by over 30 deg ${f(100 * T.off / T.ticks)} %; lost ${T.lost}`);
    const A = T.stall.filter((r) => r.minD <= NEAR_GOAL), B = T.stall.filter((r) => r.minD > NEAR_GOAL);
    console.log(`  stalled couriers ${T.stall.length}: came within ${NEAR_GOAL} m ${A.length}, never ${B.length}`);
    for (const [nm, g] of [["near-goal", A], ["far", B]]) if (g.length) console.log(`  ${nm.padEnd(9)} ${String(g.length).padStart(2)}: closest ${f(avg(g.map((r) => r.minD)), 0)} m, path ${f(avg(g.map((r) => r.path)), 0)} m on a straight ${f(avg(g.map((r) => r.straight)), 0)} m, plans with no route ${f(100 * avg(g.map((r) => r.noRoute)))} %, ticks under 2 m/s ${f(100 * avg(g.map((r) => r.slow)))} %, ticks within 30 m ${f(100 * avg(g.map((r) => r.nearFrac)))} %, another sub near the goal in ${f(100 * avg(g.filter((r) => r.nearTicks > 0).map((r) => r.subNear)))} % of the ticks within 40 m`);
}
