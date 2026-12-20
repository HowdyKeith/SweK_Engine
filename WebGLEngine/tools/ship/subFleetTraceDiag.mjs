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

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const from = Number(arg("--from", 41001)), count = Number(arg("--count", 12)), seconds = Number(arg("--seconds", 240)), arm = arg("--arm", "fleet-keel"), stepS = Number(arg("--step", 5));
const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })), STALL_S = 150, NEAR = 30, deg = (r) => ((r * 180 / Math.PI) % 360 + 360) % 360, angd = (a, b) => { let d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };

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
            if (sn.arrivals > seen[j]) { seen[j] = sn.arrivals; Object.assign(L, fresh(t)); L.gx = sn.goal ? sn.goal.x : null; L.gy = sn.goal ? sn.goal.y : null; }
        }
        states = next;
    }
    const out = [];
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
