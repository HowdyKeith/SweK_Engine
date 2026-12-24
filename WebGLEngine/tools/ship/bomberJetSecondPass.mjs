// WebGLEngine/tools/ship/bomberJetSecondPass.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY THE JET'S SECOND PASS NEVER FIRES, A DIAGNOSTIC (registered first in docs/BOMBER-JET-SECOND-PASS.md, before this code). NO CHANGE TO THE FIGHT: the jet-class round's head-on jet fight, gunners
// firing and SILENT, seeds 1701-1732, 300 s. From each jet's first leave of 600 m it records its ammunition, whether it comes back within 600 m and within the trigger's 650 m, and while within 650 m
// the trigger's closest miss ratio (dogfightTask.fireControlParts' own arithmetic), the gun axis's angle off the line of sight, the closing speed, the seconds, and the share of ticks in the pursuit's
// break. Added at code time, before any run, after Keith's remark that jet pilots fire short bursts: each jet's burst lengths, in all passes (report only). Checked against the arena's own trigger.
// Writes brain/rig-results/bomber-jet-second-pass.json unread; --read reads it once. The gate is tools/ship/bomberJetSecondPass-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as G from "../../physics/mechanics/flightGuns.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-jet-second-pass.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 1701 + i));
export const ARMS = Object.freeze(["jet", "silent+jet"]), SECONDS = 300, REACH_M = 600;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

export function armArena(seed, arm) {
    const b = BF.build(seed, "head-on", { bomberRadiusScale: null, fighterClass: "jet", jet: "fighting", scale: 2, gunners: "regular", seconds: SECONDS });
    if (b.partsTrigger !== true) throw new Error("bomberJetSecondPass: the registered fight flies the parts trigger, the default");
    if (arm.startsWith("silent+")) for (const st of b.arena.crafts[0].seats) { const d = st.decide; st.decide = (...a) => ({ ...d(...a), fire: false }); st.silenced = true; }
    return b;
}

/** The trigger's view of one jet against the bomber now: { range, closing, ratio (miss / (fireTolerance x part radius); <= 1 fires), gunAngle (rad off the line of sight), breaking }. */
export function triggerView(c, bomber) {
    const parts = BM.partCentres(bomber.bomber, bomber.state), fc = D.fireControlParts(c.state, bomber.state, parts, c.gun, c.spec, c.guide);
    const d = [bomber.state.pos[0] - c.state.pos[0], bomber.state.pos[1] - c.state.pos[1], bomber.state.pos[2] - c.state.pos[2]], r = Math.hypot(...d);
    const closing = -((bomber.state.vel[0] - c.state.vel[0]) * d[0] + (bomber.state.vel[1] - c.state.vel[1]) * d[1] + (bomber.state.vel[2] - c.state.vel[2]) * d[2]) / r;
    const m = G.muzzleOf(c.state, c.spec), gunAngle = Math.acos(Math.max(-1, Math.min(1, (m.dir[0] * d[0] + m.dir[1] * d[1] + m.dir[2] * d[2]) / r)));
    const ratio = fc.part >= 0 && Number.isFinite(fc.miss) ? fc.miss / (c.guide.fireTolerance * parts[fc.part].radius) : Infinity;
    const g = c.guide, breaking = (r < g.breakRange && closing > g.breakClosing) || (r < g.keepOutRange && closing > g.keepOutClosing);
    return { range: r, closing, ratio, gunAngle, breaking, fire: fc.fire, ammo: c.gun.ammo };
}

/** One fight, recorded. The check: on every tick the recorder's trigger agrees with the arena's (fire or held). */
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), bomber = arena.crafts[0], jets = arena.crafts.slice(1);
    const R = new Map(jets.map((c) => [c.id, { state: "never", leftAt: null, ammoAtLeave: null, returned: false, inTrigger: [], firedAfter: 0, firedAtLeave: 0, bursts: [], run: 0 }]));
    let disagree = 0, ticks = 0;
    while (!arena.done) {
        const view = new Map();
        if (bomber.status === "airborne") for (const c of jets) if (c.status === "airborne") {
            const v = triggerView(c, bomber), r = R.get(c.id); view.set(c.id, v);
            if (r.state === "never" && v.range < REACH_M) r.state = "in";
            else if (r.state === "in" && v.range >= REACH_M) { r.state = "out"; if (r.leftAt === null) { r.leftAt = arena.t; r.ammoAtLeave = c.gun.ammo; r.firedAtLeave = c.gun.fired; } }
            else if (r.state === "out" && v.range < REACH_M) { r.state = "in"; r.returned = true; }
            if (r.leftAt !== null && v.range <= c.guide.maxRange) r.inTrigger.push(v);
        }
        A.stepArena(arena);
        for (const c of jets) {
            if (!view.has(c.id) || !c.last) continue;
            ticks += 1;
            const r = R.get(c.id), armed = !!(c.last.fire || c.last.held);
            if (armed !== view.get(c.id).fire) disagree += 1;
            if (c.last.fire) r.run += 1; else if (r.run) { r.bursts.push(r.run); r.run = 0; }
        }
    }
    for (const c of jets) { const r = R.get(c.id); if (r.run) r.bursts.push(r.run); if (r.leftAt !== null) r.firedAfter = c.gun.fired - r.firedAtLeave; }
    const tl = BF.tally(arena), dt = arena.dt;
    return { seed, arm, t: arena.t, bomberStatus: tl.bomber.status, check: { ticks, disagree },
        jets: tl.fighters.map((f) => { const r = R.get(f.id), it = r.inTrigger;
            return { id: f.id, status: f.status, fired: f.fired, leftAt: r.leftAt === null ? null : Math.round(r.leftAt * 1000) / 1000, ammoAtLeave: r.ammoAtLeave, returned: r.returned, firedAfter: r.firedAfter,
                inTriggerS: Math.round(it.length * dt * 1000) / 1000, minRatio: it.length ? Math.round(Math.min(...it.map((v) => v.ratio)) * 1000) / 1000 : null,
                medianGunAngle: it.length ? Math.round(median(it.map((v) => v.gunAngle)) * 10000) / 10000 : null, medianClosing: it.length ? Math.round(median(it.map((v) => v.closing)) * 10) / 10 : null,
                breakShare: it.length ? Math.round((it.filter((v) => v.breaking).length / it.length) * 1000) / 1000 : null,
                burstsS: r.bursts.map((n) => Math.round(n * dt * 1000) / 1000) }; }) };
}

/** A returner's stop, by the registered names: AMMUNITION, NEVER IN RANGE, IN RANGE BREAKING (over half its in-range ticks in the break), IN RANGE GUN OFF; null if it fired after its leave. */
export function stopOf(j) {
    if (j.leftAt === null || j.firedAfter > 0) return null;
    if (j.ammoAtLeave !== null && j.ammoAtLeave <= 0) return "AMMUNITION";
    if (!j.inTriggerS) return "NEVER IN RANGE";
    return j.breakShare > 0.5 ? "IN RANGE, BREAKING" : "IN RANGE, GUN OFF";
}
export function reading(fights) {
    const out = {};
    for (const a of ARMS) {
        const J = fights.filter((f) => f.arm === a).flatMap((f) => f.jets), left = J.filter((j) => j.leftAt !== null), stops = {};
        for (const j of left) { const s = stopOf(j); if (s) stops[s] = (stops[s] || 0) + 1; }
        const it = left.filter((j) => j.inTriggerS > 0);
        out[a] = { jets: J.length, left: left.length, returned: left.filter((j) => j.returned).length, firedAfter: left.filter((j) => j.firedAfter > 0).length, stops,
            main: Object.entries(stops).sort((x, y) => y[1] - x[1])[0]?.[0] || null, medianAmmoAtLeave: median(left.map((j) => j.ammoAtLeave)),
            medianInTriggerS: median(it.map((j) => j.inTriggerS)), medianMinRatio: median(it.map((j) => j.minRatio)), medianGunAngle: median(it.map((j) => j.medianGunAngle)),
            medianClosing: median(it.map((j) => j.medianClosing)), medianBreakShare: median(it.map((j) => j.breakShare)),
            medianBurstS: median(J.flatMap((j) => j.burstsS)), bursts: J.reduce((s, j) => s + j.burstsS.length, 0) };
    }
    const check = fights.reduce((s, f) => ({ ticks: s.ticks + f.check.ticks, disagree: s.disagree + f.check.disagree }), { ticks: 0, disagree: 0 });
    return { per: out, check, void: check.disagree > 0 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights), n = (v, d = 2) => (v === null || v === undefined ? "-" : v.toFixed(d));
        console.log(r.void ? `CHECK FAILED -- THE RECORD IS VOID (${r.check.disagree} of ${r.check.ticks} ticks disagree)` : `check: the recorder's trigger agrees with the arena's on all ${r.check.ticks} ticks`);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: ${p.jets} jets, ${p.left} left 600 m, ${p.returned} came back, ${p.firedAfter} fired after leaving; stops ${JSON.stringify(p.stops)}, MAIN STOP: ${p.main}; median ammunition at the leave ${n(p.medianAmmoAtLeave, 0)}; within 650 m after leaving: median ${n(p.medianInTriggerS, 1)} s, closest miss ratio ${n(p.medianMinRatio)}, gun ${n(p.medianGunAngle, 3)} rad off the line of sight, closing ${n(p.medianClosing, 1)} m/s, ${n(p.medianBreakShare)} of the ticks in the break; bursts ${p.bursts}, median ${n(p.medianBurstS)} s`); }
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberJetSecondPass: ${OUT} is already there -- the diagnostic has been run once and is not run again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberJetSecondPass.mjs", registered: "docs/BOMBER-JET-SECOND-PASS.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
