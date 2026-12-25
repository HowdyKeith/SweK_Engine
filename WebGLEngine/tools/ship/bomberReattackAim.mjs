// WebGLEngine/tools/ship/bomberReattackAim.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY A LINED-UP RE-ATTACK STILL MISSES, A DIAGNOSTIC (registered first in docs/BOMBER-REATTACK-AIM.md, before this code). NO CHANGE TO THE FIGHT: gunners SILENT, LINE-UP
// (tools/ship/bomberReattackLineup.mjs armArena) and REATTACK (the re-attack round's, WIDE), seeds 2601-2632. On every approach-window tick (within 650 m and closing) of every attack, first passes as the
// control: the trigger's chosen part and its lead solution, the gun's angle from that solution split into azimuth and elevation, the airspeed and angle of attack. Checked against the arena's trigger, and the
// miss rebuilt from the chosen part against the trigger's own. Per attack: its best tick and the window's medians; its AIM STOP; one named outcome, THE SPEED GUESS.
// Writes brain/rig-results/bomber-reattack-aim.json unread; --read reads it once. The gate is tools/ship/bomberReattackAim-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import * as G from "../../physics/mechanics/flightGuns.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as JSP from "./bomberJetSecondPass.mjs";
import * as LU from "./bomberReattackLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-reattack-aim.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 2601 + i));
export const ARMS = Object.freeze(["silent+lineup", "silent+reattack"]);
export const GUESS = Object.freeze({ slower: 10, alphaUp: 0.01 });   // m/s, rad -- registered
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), r4 = (x) => Math.round(x * 10000) / 10000;
export const armArena = (seed, arm) => LU.armArena(seed, arm);

/** The gun direction's angle from a solution direction, split: azimuth (signed, heading sense) and elevation (signed, the gun ABOVE the solution positive). */
export function aimSplit(gunDir, solDir) {
    const el = (d) => Math.asin(Math.max(-1, Math.min(1, d[2] / Math.hypot(...d))));
    return { azimuth: wrap(Math.atan2(-gunDir[1], gunDir[0]) - Math.atan2(-solDir[1], solDir[0])), elevation: el(gunDir) - el(solDir) };
}
/** The trigger's miss for one part, rebuilt as fireControlParts builds it. */
export function partMiss(gunDir, sol, spec) { const c = Math.max(-1, Math.min(1, gunDir[0] * sol.dir[0] + gunDir[1] * sol.dir[1] + gunDir[2] * sol.dir[2])); return Math.sin(Math.acos(c)) * sol.t * spec.muzzleSpeed; }
/** An attack's aim stop, by the registered names; null when it fired. */
export function stopOf(at) {
    if (at.fired > 0) return null;
    if (!at.window) return "NEVER CLOSING IN RANGE";
    return Math.abs(at.best.elevation) > Math.abs(at.best.azimuth) ? "OFF IN ELEVATION" : "OFF IN AZIMUTH";
}

export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), bomber = arena.crafts[0], jets = arena.crafts.slice(1), cur = new Map(), done = [];
    let disagree = 0, ticks = 0, missChecked = 0, missOff = 0;
    const close = (id) => { const r = cur.get(id); if (!r) return; const w = r.win, b = w.length ? w.reduce((x, y) => (y.ratio < x.ratio ? y : x)) : null;
        done.push({ id, k: r.k, fired: r.fired, window: w.length, best: b && { ratio: Math.round(b.ratio * 1000) / 1000, part: b.part, azimuth: r4(b.azimuth), elevation: r4(b.elevation), airspeed: Math.round(b.airspeed * 10) / 10, alpha: r4(b.alpha), range: Math.round(b.range) },
            medianAirspeed: w.length ? Math.round(median(w.map((v) => v.airspeed)) * 10) / 10 : null, medianAlpha: w.length ? r4(median(w.map((v) => v.alpha))) : null }); cur.delete(id); };
    while (!arena.done) {
        const view = new Map();
        if (bomber.status === "airborne") for (const c of jets) if (c.status === "airborne") {
            const v = JSP.triggerView(c, bomber); view.set(c.id, v);
            const k = c.extra().attacks, r = cur.get(c.id);
            if (c.reattackMode() === "attack") {
                if (!r || r.k !== k) { close(c.id); cur.set(c.id, { k, win: [], fired: 0 }); }
                if (v.range <= c.guide.maxRange && v.closing > 0 && c.gun.ammo > 0) {
                    const parts = BM.partCentres(bomber.bomber, bomber.state), fc = D.fireControlParts(c.state, bomber.state, parts, c.gun, c.spec, c.guide);
                    if (fc.part >= 0) {
                        const m = G.muzzleOf(c.state, c.spec), sol = G.aimSolution(m, parts[fc.part].center, bomber.state.vel, c.spec), s = aimSplit(m.dir, sol.dir), at = F.attitude(c.state);
                        missChecked += 1; if (Math.abs(partMiss(m.dir, sol, c.spec) - fc.miss) > 1e-6) missOff += 1;
                        cur.get(c.id).win.push({ ratio: fc.miss / parts[fc.part].radius, part: parts[fc.part].name, azimuth: s.azimuth, elevation: s.elevation, airspeed: at.airspeed, alpha: at.alpha, range: v.range });
                    }
                }
            } else if (r) close(c.id);
        }
        const before = new Map(jets.map((c) => [c.id, c.gun.fired]));
        A.stepArena(arena);
        for (const c of jets) {
            if (!view.has(c.id) || !c.last) continue;
            ticks += 1; if (!!(c.last.fire || c.last.held) !== view.get(c.id).fire) disagree += 1;
            const r = cur.get(c.id); if (r) r.fired += c.gun.fired - before.get(c.id);
        }
    }
    for (const id of [...cur.keys()]) close(id);
    return { seed, arm, t: arena.t, check: { ticks, disagree, missChecked, missOff }, attacks: done };
}
function summary(L) {
    const stops = {}; for (const at of L) { const s = stopOf(at) || "FIRED"; stops[s] = (stops[s] || 0) + 1; }
    const B = L.filter((x) => x.best), elev = L.filter((x) => stopOf(x) === "OFF IN ELEVATION"), m = (f) => (B.length ? r4(median(B.map(f))) : null);
    return { attacks: L.length, stops, main: Object.entries(stops).filter(([s]) => s !== "FIRED").sort((x, y) => y[1] - x[1])[0]?.[0] || null,
        elevationAbove: elev.filter((x) => x.best.elevation > 0).length, elevationOf: elev.length,
        best: { ratio: m((x) => x.best.ratio), azimuth: m((x) => x.best.azimuth), elevation: m((x) => x.best.elevation), absAzimuth: m((x) => Math.abs(x.best.azimuth)), absElevation: m((x) => Math.abs(x.best.elevation)),
            airspeed: m((x) => x.best.airspeed), alpha: m((x) => x.best.alpha), range: m((x) => x.best.range) } };
}
export function reading(fights) {
    const per = {};
    for (const a of ARMS) { const L = fights.filter((x) => x.arm === a).flatMap((x) => x.attacks); per[a] = { reattacks: summary(L.filter((x) => x.k >= 2)), firstPasses: summary(L.filter((x) => x.k === 1)) }; }
    const check = fights.reduce((s, x) => ({ ticks: s.ticks + x.check.ticks, disagree: s.disagree + x.check.disagree, missChecked: s.missChecked + x.check.missChecked, missOff: s.missOff + x.check.missOff }), { ticks: 0, disagree: 0, missChecked: 0, missOff: 0 });
    const R = per["silent+lineup"].reattacks, P = per["silent+lineup"].firstPasses, v = check.disagree > 0 || check.missOff > 0;
    const a = R.main === "OFF IN ELEVATION" && R.elevationAbove * 2 > R.elevationOf, b = R.best.airspeed !== null && P.best.airspeed !== null && R.best.airspeed <= P.best.airspeed - GUESS.slower,
        c = R.best.alpha !== null && P.best.alpha !== null && R.best.alpha >= P.best.alpha + GUESS.alphaUp;
    return { per, check, void: v, guess: { a, b, c }, speedGuess: v ? "VOID" : a && b && c ? "SUPPORTED" : "NOT SUPPORTED" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights), k = r.check;
        console.log(r.void ? `CHECK FAILED -- VOID (${k.disagree} of ${k.ticks} ticks disagree; ${k.missOff} of ${k.missChecked} rebuilt misses off)` : `checks: the trigger agrees on all ${k.ticks} ticks; the rebuilt miss matches on all ${k.missChecked} window ticks`);
        for (const a of ARMS) for (const which of ["firstPasses", "reattacks"]) console.log(`${a} ${which}: ${JSON.stringify(r.per[a][which])}`);
        console.log(`THE SPEED GUESS: ${r.speedGuess}  (a ${r.guess.a}, b ${r.guess.b}, c ${r.guess.c})`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberReattackAim: ${OUT} is already there -- the diagnostic has been run once and is not run again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberReattackAim.mjs", registered: "docs/BOMBER-REATTACK-AIM.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
