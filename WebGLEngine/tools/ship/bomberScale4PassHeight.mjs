// WebGLEngine/tools/ship/bomberScale4PassHeight.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// HOW HIGH THE JET GETS THROUGH THE PASS AT SCALE 4, A DIAGNOSTIC (registered first in docs/BOMBER-SCALE4-PASSHEIGHT.md, before this code; its first run was VOID and this
// file now flies the re-run, docs/BOMBER-SCALE4-PASSHEIGHT2.md, with one correction: a collision is credited to the pass that ended within 0.2 s before it, because the arena reports a ram
// from the closest approach between two ticks, one tick after the range has begun to open. The first run's record, brain/rig-results/bomber-scale4-passheight.json, stays as committed). NO CHANGE TO THE FIGHT: the vertical round's arms
// (tools/ship/bomberScale4Vertical.mjs armArena, imported), seeds 3101-3132. A PASS is one approach of one jet, from within 650 m and closing until the range stops closing, it rams, or the attack
// ends. Per pass: dz (height above the bomber's centre) at 650 m, at 350 m and at the closest approach; the closest range and sideways offset; from 350 m to the closest, the median climb rate and
// commanded dz; the time; and whether it rammed, checked against the arena's collisions.
// Writes brain/rig-results/bomber-scale4-passheight.json unread; --read reads it once. The gate is tools/ship/bomberScale4PassHeight-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as SV from "./bomberScale4Vertical.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-passheight2.json");   // the re-run's; the first run's was bomber-scale4-passheight.json
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 3201 + i));   // the re-run's fresh seeds; the first run flew 3101-3132
export const LATE_RAM_S = 0.2;   // the re-run's correction
export const ARMS = SV.ARMS, OPEN_M = 650, WINDOW_M = 350;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r1 = (x) => Math.round(x * 10) / 10;

/** The jet's place against the bomber: range, closing speed, height above its centre, and the sideways offset from its track. */
export function relate(p, v, q, qv) {
    const d = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], r = Math.hypot(...d), h = Math.atan2(qv[1], qv[0]);
    return { r, closing: r > 1e-9 ? -((v[0] - qv[0]) * d[0] + (v[1] - qv[1]) * d[1] + (v[2] - qv[2]) * d[2]) / r : 0, dz: d[2], lateral: -d[0] * Math.sin(h) + d[1] * Math.cos(h) };
}
/** The height the jet is asked for, above the bomber's centre: the vertical pass's in its window, otherwise the pursuit's own target altitude (the break's climb included). */
export function commandedDz(arm, c, b) {
    if (arm !== "base" && SV.inWindow(c.state.pos, c.state.vel, b.state.pos, b.state.vel)) return arm === "over" ? SV.CLEARANCE : -SV.CLEARANCE;
    return D.pursuit(c.state, b.state, c.spec, c.guide).target.altitude - b.state.pos[2];
}

export function flyArm(seed, arm) {
    const { arena } = SV.armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), cur = new Map(), done = [];
    let rams = 0, collisions = 0;
    const lastClosed = new Map();
    const close = (id, rammed = false) => { const P = cur.get(id); if (!P) return; cur.delete(id);
        done.push({ id, k: P.k, dz650: r1(P.dz650), dz350: P.dz350 === null ? null : r1(P.dz350), dzClosest: r1(P.best.dz), rClosest: r1(P.best.r), lateralClosest: r1(P.best.lateral),
            climb: P.win.length ? r1(median(P.win.map((w) => w.climb))) : null, cmdDz: P.win.length ? r1(median(P.win.map((w) => w.cmd))) : null,
            tWindow: P.t350 === null ? null : Math.round((P.best.t - P.t350) * 100) / 100, rammed }); if (rammed) rams++; lastClosed.set(id, { idx: done.length - 1, t: arena.t }); };
    const ram = (id) => { if (cur.has(id)) return close(id, true); const lc = lastClosed.get(id);
        if (lc && arena.t - lc.t <= LATE_RAM_S + 1e-9 && !done[lc.idx].rammed) { done[lc.idx].rammed = true; rams++; } };
    while (!arena.done) {
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne") continue;
            const g = relate(c.state.pos, c.state.vel, b.state.pos, b.state.vel), k = c.extra().attacks, P = cur.get(c.id);
            if (P && (P.k !== k || c.reattackMode() !== "attack" || g.closing <= 0)) close(c.id);
            if (!cur.has(c.id) && c.reattackMode() === "attack" && g.r <= OPEN_M && g.closing > 0 && !(P && P.k === k && P.ended))
                cur.set(c.id, { k, dz650: g.dz, dz350: null, t350: null, best: { ...g, t: arena.t }, win: [] });
            const Q = cur.get(c.id); if (!Q) continue;
            if (g.r < Q.best.r) Q.best = { ...g, t: arena.t };
            if (g.r <= WINDOW_M) { if (Q.dz350 === null) { Q.dz350 = g.dz; Q.t350 = arena.t; } Q.win.push({ climb: c.state.vel[2], cmd: commandedDz(arm, c, b) }); }
        }
        A.stepArena(arena);
        for (const e of arena.events) if (e.type === "collision" && e.with === b.id) { collisions++; ram(e.craft); }
    }
    for (const id of [...cur.keys()]) close(id);
    return { seed, arm, t: arena.t, check: { rams, collisions }, passes: done };
}
function summary(L) {
    const m = (f) => { const v = L.map(f).filter((x) => x !== null && x !== undefined); return v.length ? r1(median(v)) : null; };
    const W = L.filter((p) => p.dz350 !== null);
    return { passes: L.length, rammed: L.filter((p) => p.rammed).length, dz650: m((p) => p.dz650), dz350: m((p) => p.dz350), dzClosest: m((p) => p.dzClosest), gained: W.length ? r1(median(W.map((p) => p.dzClosest - p.dz350))) : null,
        rClosest: m((p) => p.rClosest), lateralClosest: m((p) => Math.abs(p.lateralClosest)), climb: m((p) => p.climb), cmdDz: m((p) => p.cmdDz), tWindow: m((p) => p.tWindow) };
}
export function reading(fights) {
    const per = {};
    for (const a of ARMS) { const L = fights.filter((f) => f.arm === a).flatMap((f) => f.passes);
        per[a] = { first: summary(L.filter((p) => p.k === 1)), reattacks: summary(L.filter((p) => p.k >= 2)), rammedOnly: summary(L.filter((p) => p.rammed)) }; }
    const check = fights.reduce((s, f) => ({ rams: s.rams + f.check.rams, collisions: s.collisions + f.check.collisions }), { rams: 0, collisions: 0 });
    return { per, check, void: check.rams !== check.collisions };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights);
        console.log(r.void ? `CHECK FAILED -- VOID (${r.check.rams} recorded rams against ${r.check.collisions} collisions)` : `check: ${r.check.rams} recorded rams, ${r.check.collisions} collisions with the bomber`);
        for (const a of ARMS) for (const w of ["first", "reattacks", "rammedOnly"]) console.log(`${a} ${w}: ${JSON.stringify(r.per[a][w])}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberScale4PassHeight: ${OUT} is already there -- the diagnostic has been run once and is not run again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberScale4PassHeight.mjs", registered: "docs/BOMBER-SCALE4-PASSHEIGHT2.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
