// WebGLEngine/tools/ship/subFleetTraceDiag.mjs -- UNNUMBERED. Export-free command: the TRACE of three stalled keel legs in brain/SUB_FIELD_NAV_WIP.md (backlog `nav-keel-stall-trace`). Not a study: no verdict, no bars.
//   node tools/ship/subFleetTraceDiag.mjs [--from SEED] [--count N] [--arm ARM] [--seconds S] [--step S]     (defaults 41001, 12, fleet-keel, 240, 5)
// Flies the seas as subFleetCauseDiag does, logs every courier once a second, and prints, for the first near-goal stalled leg (closest approach within 30 m) and the first two far ones, the leg's rows every --step seconds from 40 s into the leg to its end:
// time into the leg, position, depth, speed, the velocity heading, the plan's target heading and speed, the bearing to the goal, the distance to the goal, the nearest other sub (distance, bearing from the courier), the gap to the nearest static obstacle and whether the latest plan had no route. A summary line follows each.
"use strict";
import * as F from "../../brain/subFleetNav.mjs";
import * as TN from "../../brain/subTankNav.mjs";
import * as H from "../../brain/subHardNav.mjs";
import * as S from "../../physics/mechanics/subModel6dof.mjs";
import * as ST from "../../brain/subTask.mjs";
import * as S12 from "./subFleetStudy.mjs";
import { parseOrExit } from "./cliArgs.mjs";

// v4951 (the ship): through cliArgs.parseOrExit -- an unknown or misspelt option, or one with no value, is refused with exit 2 before anything runs,
// where the old indexOf reader ran on a silent default (cliArgs-selfcheck section 7 found it at the merge).
const CLI = parseOrExit("subFleetTraceDiag", { values: { "--from": "number", "--count": "number", "--seconds": "number", "--arm": "string", "--step": "number" } }).values;
const arg = (k, d) => (k in CLI ? CLI[k] : d);
const from = Number(arg("--from", 41001)), count = Number(arg("--count", 12)), seconds = Number(arg("--seconds", 240)), arm = arg("--arm", "fleet-keel"), stepS = Number(arg("--step", 5));
const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })), STALL_S = 150, NEAR = 30, deg = (r) => ((r * 180 / Math.PI) % 360 + 360) % 360, angd = (a, b) => { let d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };

const AGG = [];
function fly(seed, n, dt = S.DT) {
    const scene = TN.tankScene(seed), starts = F.fleetStarts(scene, n), total = Math.round(seconds / dt), k = starts.length, ko = F.keelOptions(arm), perSec = Math.round(1 / dt);
    let states = starts.map((p) => S.createState({ pos: [p.x, p.y, -p.depth], speed: F.START.speed, heading: p.heading, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model }));
    const alive = starts.map(() => true), liveOthers = (me) => states.map((s, j) => (j !== me && alive[j] ? { x: s.pos[0], y: s.pos[1], vx: s.vel[0], vy: s.vel[1], depth: -s.pos[2] } : null)).filter(Boolean);
    const navs = starts.map((_, j) => F.createFleetNavigator(scene, { seed: (seed * 131 + j) >>> 0, others: () => liveOthers(j), ...ko }));
    const fresh = (t) => ({ t, gx: null, gy: null, rows: [], minD: Infinity }), leg = starts.map(() => fresh(0)), seen = starts.map(() => 0), lastRep = starts.map(() => 0), lastNR = starts.map(() => 0), nrFlag = starts.map(() => false);
    for (let i = 0; i < total; i++) {
        const t = i * dt, next = states.slice();
        for (let j = 0; j < k; j++) {
            if (!alive[j]) continue;
            const st = states[j], tg = navs[j].step(st, t, dt), cv = ST.currentAt(null, t), res = S.stepSub(model, st, S12.pilot(st, tg, cv), dt, cv, 0);
            if (res.status !== "submerged") { alive[j] = false; continue; }
            next[j] = res.state;
            const sn = navs[j].snapshot(), L = leg[j], x = st.pos[0], y = st.pos[1];
            if (L.gx === null && sn.goal) { L.gx = sn.goal.x; L.gy = sn.goal.y; }
            if (sn.replans > lastRep[j]) { lastRep[j] = sn.replans; nrFlag[j] = (sn.noRoutePlans || 0) > lastNR[j]; lastNR[j] = sn.noRoutePlans || 0; }
            if (L.gx !== null) {
                const dg = Math.hypot(L.gx - x, L.gy - y); if (dg < L.minD) L.minD = dg;
                if (i % perSec === 0) {
                    const os = liveOthers(j).map((o) => ({ d: Math.hypot(o.x - x, o.y - y), b: Math.atan2(o.y - y, o.x - x) })).sort((a, b) => a.d - b.d)[0];
                    const gap = scene.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, -st.pos[2], t, TN.sceneAt)), Infinity);
                    L.rows.push({ t: t - L.t, x, y, z: -st.pos[2], sp: Math.hypot(st.vel[0], st.vel[1]), vh: Math.atan2(st.vel[1], st.vel[0]), th: tg.heading, ts: tg.speed, br: Math.atan2(L.gy - y, L.gx - x), dg, od: os ? os.d : NaN, ob: os ? os.b : NaN, gap, nr: nrFlag[j] });
                }
            }
            if (sn.arrivals > seen[j]) { seen[j] = sn.arrivals; AGG.push({ dur: t - L.t, rows: L.rows }); Object.assign(L, fresh(t)); L.gx = sn.goal ? sn.goal.x : null; L.gy = sn.goal ? sn.goal.y : null; }
        }
        states = next;
    }
    const out = [];
    for (let j = 0; j < k; j++) AGG.push({ dur: seconds - leg[j].t, rows: leg[j].rows });
    for (let j = 0; j < k; j++) if (seconds - leg[j].t > STALL_S) out.push({ seed, n, j, goal: [leg[j].gx, leg[j].gy], minD: leg[j].minD, rows: leg[j].rows });
    return out;
}
const f = (v, d = 0) => (Number.isFinite(v) ? v.toFixed(d) : "n/a");
const stalls = [];
for (let s = from; s < from + count && stalls.length < 40; s++) for (const n of [4, 8]) stalls.push(...fly(s, n));
const near = stalls.filter((l) => l.minD <= NEAR), far = stalls.filter((l) => l.minD > NEAR), pick = [...near.slice(0, 1).map((l) => ["near-goal", l]), ...far.slice(0, 2).map((l) => ["far", l])];
console.log(`${arm}, seas ${from} to ${from + count - 1}, N = 4 and 8, ${seconds} s: ${stalls.length} stalled legs (unfinished, over ${STALL_S} s), ${near.length} came within ${NEAR} m of the goal; the first near-goal and the first two far legs follow`);
for (const [kind, l] of pick) {
    console.log(`\n${kind} leg: sea ${l.seed}, N = ${l.n}, courier ${l.j}, goal (${f(l.goal[0])}, ${f(l.goal[1])}), closest approach ${f(l.minD)} m, ${l.rows.length} s logged`);
    console.log("  t(s)  x    y    z   speed vel-hd tgt-hd tgt-sp brg-goal d-goal | nearest sub: d, brg | static gap | no-route");
    l.rows.filter((r) => Math.round(r.t) >= 40 && Math.round(r.t) % stepS === 0).forEach((r) => console.log(`  ${String(Math.round(r.t)).padStart(4)} ${f(r.x).padStart(4)} ${f(r.y).padStart(4)} ${f(r.z).padStart(3)} ${f(r.sp, 1).padStart(5)} ${f(deg(r.vh)).padStart(6)} ${f(deg(r.th)).padStart(6)} ${f(r.ts, 1).padStart(6)} ${f(deg(r.br)).padStart(8)} ${f(r.dg).padStart(6)} | ${f(r.od).padStart(4)} ${f(deg(r.ob)).padStart(4)} | ${f(r.gap).padStart(5)} | ${r.nr ? "NO ROUTE" : ""}`));
    const R = l.rows.filter((r) => r.t >= 40), sh = (c) => (R.length ? (100 * R.filter(c).length / R.length).toFixed(0) : "n/a");
    console.log(`  summary from 40 s into the leg (${R.length} s): speed under 1.5 m/s ${sh((r) => r.sp < 1.5)} %; plan target heading more than 60 deg off the velocity heading ${sh((r) => angd(r.th, r.vh) > Math.PI / 3)} %; target heading more than 60 deg off the goal bearing ${sh((r) => angd(r.th, r.br) > Math.PI / 3)} %; nearest sub within 30 m ${sh((r) => r.od < 30)} %; static gap under 20 m ${sh((r) => r.gap < 20)} %; no route ${sh((r) => r.nr)} %; distance to goal ${f(Math.min(...R.map((r) => r.dg)))} to ${f(Math.max(...R.map((r) => r.dg)))} m`);
}

// AGGREGATE over every leg of the same seas (finished or not): the share of a leg's seconds spent on a plan with no route, the share spent with the velocity heading over 60 deg off the plan's target heading, the share with no route AND over 60 deg off, and the mean turn rate of the velocity heading (deg per second between rows one second apart) at speeds under 1.5 m/s and over 2.5 m/s.
{
    const turn = (rows, pred) => { const v = []; for (let i = 1; i < rows.length; i++) if (pred(rows[i - 1])) v.push(angd(rows[i].vh, rows[i - 1].vh) * 180 / Math.PI); return v; };
    const avg = (a) => (a.length ? a.reduce((m, x) => m + x, 0) / a.length : NaN), pct = (v) => (Number.isFinite(v) ? (100 * v).toFixed(1) : "n/a");
    console.log(`\nall legs of ${arm} on these seas (${AGG.length} legs):`);
    for (const [nm, g] of [["NORMAL (150 s or less)", AGG.filter((l) => l.dur <= STALL_S)], ["LONG (over 150 s)", AGG.filter((l) => l.dur > STALL_S)]]) {
        const R = g.flatMap((l) => l.rows), nr = R.filter((r) => r.nr), off = (r) => angd(r.th, r.vh) > Math.PI / 3;
        console.log(`  ${nm.padEnd(22)} ${String(g.length).padStart(4)} legs, ${R.length} s: no route ${pct(nr.length / R.length)} %; velocity over 60 deg off target ${pct(R.filter(off).length / R.length)} %; no route AND over 60 deg off ${pct(nr.filter(off).length / R.length)} %; nearest sub over 60 m away while no route ${pct(nr.filter((r) => r.od > 60).length / Math.max(1, nr.length))} % of the no-route seconds; turn rate at under 1.5 m/s ${avg(g.flatMap((l) => turn(l.rows, (r) => r.sp < 1.5))).toFixed(2)} deg/s, at over 2.5 m/s ${avg(g.flatMap((l) => turn(l.rows, (r) => r.sp > 2.5))).toFixed(2)} deg/s`);
    }
    const ls = AGG.filter((l) => l.rows.length > 20).map((l) => ({ dur: l.dur, share: l.rows.filter((r) => r.nr).length / l.rows.length })), md = avg(ls.map((l) => l.dur)), ms = avg(ls.map((l) => l.share));
    const cov = ls.reduce((m, l) => m + (l.dur - md) * (l.share - ms), 0), vd = ls.reduce((m, l) => m + (l.dur - md) ** 2, 0), vs = ls.reduce((m, l) => m + (l.share - ms) ** 2, 0);
    const sorted = [...ls].sort((a, b) => a.dur - b.dur), third = Math.floor(sorted.length / 3);
    console.log(`  dose and duration over ${ls.length} legs of over 20 s: correlation of a leg's duration with its no-route share ${(cov / Math.sqrt(vd * vs)).toFixed(2)}; no-route share by duration third: shortest ${pct(avg(sorted.slice(0, third).map((l) => l.share)))} %, middle ${pct(avg(sorted.slice(third, 2 * third).map((l) => l.share)))} %, longest ${pct(avg(sorted.slice(2 * third).map((l) => l.share)))} %; durations ${avg(sorted.slice(0, third).map((l) => l.dur)).toFixed(0)}, ${avg(sorted.slice(third, 2 * third).map((l) => l.dur)).toFixed(0)}, ${avg(sorted.slice(2 * third).map((l) => l.dur)).toFixed(0)} s`);
}
