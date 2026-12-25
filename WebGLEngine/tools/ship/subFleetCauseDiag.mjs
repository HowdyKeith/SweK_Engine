// WebGLEngine/tools/ship/subFleetCauseDiag.mjs -- UNNUMBERED. Export-free command: the DIAGNOSIS OF THE KEEL ARM'S STALL CAUSE in brain/SUB_FIELD_NAV_WIP.md (backlog `nav-keel-stall-cause`). Not a study: it has no verdict and no bars.
//   node tools/ship/subFleetCauseDiag.mjs [--from SEED] [--count N] [--arms a,b,c] [--seconds S]     (defaults 41001, 12, any+predict,fleet-keel,fleet-keel-h5, 240)
// Copies subFleetGapDiag's loop and, for every leg (a goal drawn to its arrival, or to the end), logs at each replan: the plan's heading, whether the plan found no route, the least distance from the goal to any other sub's straight-line track over the plan's look-ahead (the "goal covered" test), and the distance to the nearest other sub.
// A leg over 150 s (finished or not) is LONG; the rest are NORMAL. For each group it reports four things the diagnosis could not tell apart: a replan flip share (consecutive replans whose headings differ by over 90 degrees: an oscillating plan), a goal-covered share (goal within 15 m of an other sub's track), a pair share (another courier also on a long leg within 40 m for the tick: a mutual lock), and the span of the courier's positions over its last 100 s on the leg (a courier circling in place has a small span). A fifth, added after the first run found none of the four to separate the groups: for ticks within 12 m of the goal in plan view, the share more than 4 m off the goal's depth (the reach test needs 10 m in plan AND 4 m in depth), and the speed there.
"use strict";
import * as F from "../../brain/subFleetNav.mjs";
import * as TN from "../../brain/subTankNav.mjs";
import * as S from "../../physics/mechanics/subModel6dof.mjs";
import * as ST from "../../brain/subTask.mjs";
import * as S12 from "./subFleetStudy.mjs";
import { parseOrExit } from "./cliArgs.mjs";

// v4951 (the ship): through cliArgs.parseOrExit -- an unknown or misspelt option, or one with no value, is refused with exit 2 before anything runs,
// where the old indexOf reader ran on a silent default (cliArgs-selfcheck section 7 found it at the merge).
const CLI = parseOrExit("subFleetCauseDiag", { values: { "--from": "number", "--count": "number", "--seconds": "number", "--arms": "string" } }).values;
const arg = (k, d) => (k in CLI ? CLI[k] : d);
const from = Number(arg("--from", 41001)), count = Number(arg("--count", 12)), seconds = Number(arg("--seconds", 240)), arms = arg("--arms", "any+predict,fleet-keel,fleet-keel-h5").split(",");
const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })), LONG_S = 150, COVER_M = 15, PAIR_M = 40, NEAR_M = 12, SPAN_S = 100;
const horizonOf = (arm) => { const o = F.keelOptions(arm); return o && o.horizons ? o.horizons[0] : 30; };

function fly(seed, n, arm, dt = S.DT) {
    const scene = TN.tankScene(seed), starts = F.fleetStarts(scene, n), total = Math.round(seconds / dt), k = starts.length, ko = F.keelOptions(arm), H = horizonOf(arm);
    let states = starts.map((p) => S.createState({ pos: [p.x, p.y, -p.depth], speed: F.START.speed, heading: p.heading, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model }));
    const alive = starts.map(() => true), liveOthers = (me) => states.map((s, j) => (j !== me && alive[j] ? { x: s.pos[0], y: s.pos[1], vx: s.vel[0], vy: s.vel[1], depth: -s.pos[2] } : null)).filter(Boolean);
    const navs = starts.map((_, j) => (ko ? F.createFleetNavigator(scene, { seed: (seed * 131 + j) >>> 0, others: () => liveOthers(j), ...ko }) : TN.createNavigator(scene, { arm: "any+predict", seed: (seed * 131 + j) >>> 0 })));
    const newLeg = (t) => ({ t, gx: null, gy: null, hd: [], nr: [], cover: [], pair: 0, pairTicks: 0, trail: [], rep0: null, near: 0, wrongZ: 0, nearSpeed: 0, minZ: Infinity });
    const leg = starts.map(() => newLeg(0)), seen = starts.map(() => 0), lastRep = starts.map(() => 0), legs = [], longNow = starts.map(() => false);
    const close = (j, t, finished) => { const L = leg[j]; legs.push({ dur: t - L.t, finished, hd: L.hd, nr: L.nr, cover: L.cover, pair: L.pairTicks ? L.pair / L.pairTicks : 0, trail: L.trail, near: L.near, wrongZ: L.wrongZ, nearSpeed: L.near ? L.nearSpeed / L.near : NaN, minZ: L.minZ }); };
    for (let i = 0; i < total; i++) {
        const t = i * dt, next = states.slice();
        for (let j = 0; j < k; j++) {
            if (!alive[j]) continue;
            const st = states[j], target = navs[j].step(st, t, dt), cv = ST.currentAt(null, t), res = S.stepSub(model, st, S12.pilot(st, target, cv), dt, cv, 0);
            if (res.status !== "submerged") { alive[j] = false; continue; }
            next[j] = res.state;
            const sn = navs[j].snapshot(), L = leg[j], x = st.pos[0], y = st.pos[1];
            if (L.gx === null && sn.goal) { L.gx = sn.goal.x; L.gy = sn.goal.y; }
            if (sn.replans > lastRep[j] && L.gx !== null) {
                lastRep[j] = sn.replans; L.hd.push(target.heading); L.nr.push(i > 0 && (sn.noRoutePlans || 0) > (L.nr0 || 0) ? 1 : 0); L.nr0 = sn.noRoutePlans || 0;
                const os = liveOthers(j); let m = Infinity;
                for (const o of os) for (let tau = 0; tau <= H; tau += 1) m = Math.min(m, Math.hypot(L.gx - (o.x + o.vx * tau), L.gy - (o.y + o.vy * tau)));
                L.cover.push(m < COVER_M ? 1 : 0);
            }
            if (L.gx !== null && sn.goal && Math.hypot(L.gx - x, L.gy - y) < NEAR_M) { L.near++; const dz = Math.abs(-st.pos[2] - sn.goal.depth); if (dz > 4) L.wrongZ++; L.minZ = Math.min(L.minZ, dz); L.nearSpeed += Math.hypot(st.vel[0], st.vel[1]); }
            if (i % 20 === 0) L.trail.push([t, x, y]);
            L.pairTicks++; L.longPair = false;
            if (t - L.t > LONG_S) for (let q = 0; q < k; q++) if (q !== j && alive[q] && t - leg[q].t > LONG_S && Math.hypot(states[q].pos[0] - x, states[q].pos[1] - y) < PAIR_M) { L.pair++; break; }
            if (sn.arrivals > seen[j]) { seen[j] = sn.arrivals; close(j, t, true); leg[j] = newLeg(t); leg[j].gx = sn.goal ? sn.goal.x : null; leg[j].gy = sn.goal ? sn.goal.y : null; leg[j].nr0 = sn.noRoutePlans || 0; lastRep[j] = sn.replans; }
        }
        states = next;
    }
    for (let j = 0; j < k; j++) if (seconds - leg[j].t > 1) close(j, seconds, false);
    return legs;
}
const avg = (a) => (a.length ? a.reduce((m, v) => m + v, 0) / a.length : NaN), f = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : "n/a");
const flip = (hd) => { let c = 0, m = 0; for (let i = 1; i < hd.length; i++) { let d = Math.abs(hd[i] - hd[i - 1]); if (d > Math.PI) d = 2 * Math.PI - d; m++; if (d > Math.PI / 2) c++; } return m ? c / m : NaN; };
const span = (trail, end) => { const p = trail.filter((q) => q[0] >= end - SPAN_S); if (p.length < 2) return NaN; let r = 0; for (const a of p) for (const b of p) r = Math.max(r, Math.hypot(a[1] - b[1], a[2] - b[2])); return r; };
console.log(`sea seeds ${from} to ${from + count - 1}, N = 4 and 8, ${seconds} s; a LONG leg lasts over ${LONG_S} s (finished or not); flip = consecutive replans whose headings differ by over 90 deg; covered = goal within ${COVER_M} m of another sub's straight track over the look-ahead at a replan; pair = another courier on a long leg within ${PAIR_M} m; span = the widest distance between two positions of the last ${SPAN_S} s of the leg`);
for (const arm of arms) {
    const all = [];
    for (let s = from; s < from + count; s++) for (const n of [4, 8]) all.push(...fly(s, n, arm).map((l) => ({ ...l, seed: s, n })));
    console.log(`\n${arm}: ${all.length} legs`);
    { const u = all.filter((l) => l.dur > LONG_S && !l.finished), by = (key) => { const m = {}; for (const l of u) m[l[key]] = (m[l[key]] || 0) + 1; return JSON.stringify(m); }; console.log(`  long unfinished legs by fleet size ${by("n")} (of ${all.filter((l) => l.n === 4 && !l.finished).length} and ${all.filter((l) => l.n === 8 && !l.finished).length} unfinished-or-last legs), by sea seed ${by("seed")}`); }
    for (const [nm, g] of [["NORMAL", all.filter((l) => l.dur <= LONG_S)], ["LONG", all.filter((l) => l.dur > LONG_S)], ["LONG unfinished", all.filter((l) => l.dur > LONG_S && !l.finished)]]) {
        if (!g.length) { console.log(`  ${nm.padEnd(16)} 0 legs`); continue; }
        console.log(`  ${nm.padEnd(16)} ${String(g.length).padStart(4)} legs, mean ${f(avg(g.map((l) => l.dur)), 0)} s: replans ${f(avg(g.map((l) => l.hd.length)), 0)}, flip ${f(100 * avg(g.map((l) => flip(l.hd)).filter(Number.isFinite)))} %, no-route ${f(100 * avg(g.map((l) => avg(l.nr)).filter(Number.isFinite)))} %, covered ${f(100 * avg(g.map((l) => avg(l.cover)).filter(Number.isFinite)))} %, pair ${f(100 * avg(g.map((l) => l.pair)))} %, span ${f(avg(g.map((l) => span(l.trail, l.trail.length ? l.trail[l.trail.length - 1][0] : 0)).filter(Number.isFinite)), 0)} m`);
        const nr = g.filter((l) => l.near > 0); console.log(`  ${"".padEnd(16)} legs with ticks within ${NEAR_M} m of the goal in plan view: ${nr.length} of ${g.length}; of those ticks the share more than 4 m off the goal depth ${f(100 * avg(nr.map((l) => l.wrongZ / l.near)))} %, mean speed there ${f(avg(nr.map((l) => l.nearSpeed)), 2)} m/s, least depth error ${f(avg(nr.map((l) => l.minZ)), 1)} m`);
    }
}
