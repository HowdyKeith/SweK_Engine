// WebGLEngine/tools/ship/bomberBoomZoom.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// FIRE AND BREAK AWAY: BOOM AND ZOOM (registered first in docs/BOMBER-BOOM-ZOOM.md, before this code). The gun-dive round's DIVE (tools/ship/bomberGunDive.mjs's diveLaw, imported, unchanged) plus a
// break-away rule: in a dive, BREAK at the first tick it has fired in this dive and is under BREAK_RANGE (250 m), or is under CLOSE_RANGE (150 m) whatever it has fired; ZOOM on a fixed flight-path
// angle of +0.3 rad, heading the break's heading turned 0.6 rad away from the bomber's side, asking 52 m/s, until over 600 m; then HOLD at the bomber's altitude + 300 m and dive again under 300 m
// horizontally. Arms DIVE and BOOM, gunners firing and SILENT, seeds 1101-1132, 400 s. Writes brain/rig-results/bomber-boom-zoom.json unread; --read reads it once.
// The gate is tools/ship/bomberBoomZoom-selfcheck.mjs (it flies no seed of the round).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as AF from "../../brain/autopilotFlight.mjs";
import * as DS from "./bomberDiveShape.mjs";
import * as GD from "./bomberGunDive.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-boom-zoom.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 1101 + i));
export const BREAK_RANGE = 250, CLOSE_RANGE = 150, ZOOM_GAMMA = 0.3, TURN_AWAY = 0.6, ZOOM_SPEED = 52, CLEAR_RANGE = 600, HOLD = 300, RELEASE = 300;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/** The zoom's controls: the dive law's pitch channel with gammaCmd fixed at ZOOM_GAMMA; roll, yaw and throttle the autopilot's for `target`. */
export function zoomControls(state, target, wind = [0, 0, 0]) {
    const g = AF.AUTOPILOT_FLIGHT, gd = AF.guidance(state, target, wind), c = AF.lawsFrom(gd), V = Math.hypot(state.vel[0], state.vel[1], state.vel[2]);
    const gamma = V > 1e-9 ? Math.asin(clamp(state.vel[2] / V, -1, 1)) : 0;
    const pitch = gd.upright * (gd.stickTrim + g.kBankInv * gd.invCos + GD.K_GAMMA * (ZOOM_GAMMA - gamma)) - g.kQ * gd.rates.pitch;
    return { ...c, pitch: clamp(Number.isFinite(pitch) ? pitch : 0, -1, 1) };
}

/** Which way to turn away: +1 (right, heading up) when the bomber is on the trainer's left, -1 when on its right. */
export function awaySign(state, bomberPos) {
    const a = F_heading(state), f = [Math.cos(a), -Math.sin(a)], los = [bomberPos[0] - state.pos[0], bomberPos[1] - state.pos[1]];
    return f[0] * los[1] - f[1] * los[0] > 0 ? 1 : -1;   // (forward x line of sight).z positive: the bomber on the left (dogfightTask.pursuit's own convention)
}
const F_heading = (state) => Math.atan2(-state.vel[1], state.vel[0]);

/**
 * The BOOM run pilot (the height rule's run pilot from the first release on): DIVE -> BREAK -> ZOOM -> HOLD -> DIVE ... Records on the craft (`extra()`): dives started, rounds fired in each dive,
 * breaks, and the times of each break and each re-release.
 */
export function boomPilot(bomber, pilot, craft) {
    const dive = GD.diveLaw(bomber);
    let mode = "dive", lastFired = null, breakHeading = 0;   // lastFired is read at the first call, the release: the first pass's rounds are not the dive's
    const rec = { dives: 1, firedPerDive: [0], breaks: 0, breakAt: [], releaseAt: [] };
    craft.extra = () => JSON.parse(JSON.stringify(rec));
    craft.boomMode = () => mode;
    return (state, target, wind) => {
        const t = craft.clock ? Math.round(craft.clock() * 1000) / 1000 : null;
        if (lastFired === null) lastFired = craft.gun.fired;
        if (craft.gun.fired > lastFired) { if (mode === "dive") rec.firedPerDive[rec.dives - 1] += craft.gun.fired - lastFired; lastFired = craft.gun.fired; }
        const q = bomber.state.pos, p = state.pos, r = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), h = Math.hypot(p[0] - q[0], p[1] - q[1]);
        if (mode === "dive" && ((rec.firedPerDive[rec.dives - 1] > 0 && r < BREAK_RANGE) || r < CLOSE_RANGE)) {
            mode = "zoom"; rec.breaks += 1; rec.breakAt.push(t); breakHeading = AF.wrapAngle(F_heading(state) + awaySign(state, q) * TURN_AWAY);
        } else if (mode === "zoom" && r > CLEAR_RANGE) mode = "hold";
        else if (mode === "hold" && h < RELEASE) { mode = "dive"; rec.dives += 1; rec.firedPerDive.push(0); rec.releaseAt.push(t); }
        if (mode === "dive") return dive(state, target, wind);
        if (mode === "zoom") return zoomControls(state, { heading: breakHeading, altitude: state.pos[2], airspeed: ZOOM_SPEED }, wind);
        return pilot(state, { ...target, altitude: q[2] + HOLD }, wind);
    };
}

export const SHAPES = Object.freeze({ dive: GD.SHAPES.dive, boom: Object.freeze({ offset: HOLD, release: RELEASE, vsMax: null, runPilot: (bomber, pilot, craft) => boomPilot(bomber, pilot, craft) }) });
export const ARMS = Object.freeze(["dive", "boom", "silent+dive", "silent+boom"]);
export const BARS = Object.freeze({ lives: 8, again: 10, down: 4 }), BREAK_SHARE = 0.5, CRASH_SHARE = 0.25;
export const flyArm = (seed, arm) => DS.flyArm(seed, arm, DS.SECONDS, SHAPES);

/** Check 1 for two arms per group. */
export function firstPass(fights) {
    const bad = [];
    for (const group of [["dive", "boom"], ["silent+dive", "silent+boom"]]) for (const seed of new Set(fights.map((f) => f.seed))) {
        const sig = group.map((a) => { const f = fights.find((x) => x.arm === a && x.seed === seed); return f ? JSON.stringify(f.fighters.map((x) => x.leftAt)) : "missing"; });
        if (new Set(sig).size !== 1 || sig.includes("missing")) bad.push(`${group[0]} seed ${seed}`);
    }
    return bad;
}
const GROUND = new Set(["crashed", "touchdown"]);
/** Checks 2 and 3 from SILENT BOOM. */
export function checks(fights) {
    const rel = fights.filter((f) => f.arm === "silent+boom").flatMap((f) => f.fighters).filter((x) => x.releasedAt !== null);
    const broke = rel.filter((x) => x.extra && x.extra.breaks > 0).length, bad = rel.filter((x) => GROUND.has(x.status) || (x.status === "collided" && x.collidedWith === "bomber")).length;
    return { released: rel.length, broke, crashed: bad, breaks: rel.length > 0 && broke >= BREAK_SHARE * rel.length, flies: rel.length > 0 && bad < CRASH_SHARE * rel.length };
}
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function reading(fights) {
    const per = DS.report(fights, ARMS), ck = checks(fights);
    for (const a of ARMS) { const all = fights.filter((f) => f.arm === a).flatMap((f) => f.fighters);
        per[a].multiDiveFirers = all.filter((x) => x.extra && x.extra.firedPerDive.filter((n) => n > 0).length >= 2).length;
        per[a].dives = all.reduce((s, x) => s + (x.extra ? x.extra.dives : x.releasedAt !== null ? 1 : 0), 0);
        per[a].breaks = all.reduce((s, x) => s + (x.extra ? x.extra.breaks : 0), 0);
        per[a].breakToRelease = median(all.flatMap((x) => (x.extra ? x.extra.releaseAt.map((t, i) => (t !== null && x.extra.breakAt[i] !== null ? t - x.extra.breakAt[i] : null)).filter((v) => v !== null) : []))); }
    const D = per.dive, B = per.boom, voidBoom = !(ck.breaks && ck.flies);
    return { per, void: firstPass(fights), checks: ck,
        r1: voidBoom ? "VOID" : B.returnersToGunners <= D.returnersToGunners - BARS.lives ? "IT LIVES LONGER" : "NOT SHOWN",
        r2: voidBoom ? "VOID" : B.multiDiveFirers >= D.multiDiveFirers + BARS.again ? "IT COMES BACK AGAIN" : "NOT SHOWN",
        r3: voidBoom ? "VOID" : B.bomberDown >= D.bomberDown + BARS.down ? "IT BRINGS THE BOMBER DOWN" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.fights), n = (v, d = 0) => (v === null || v === undefined ? "-" : v.toFixed(d));
        console.log(r.void.length ? `CHECK 1 FAILED -- THE ROUND IS VOID: ${r.void.join(", ")}` : "check 1, first pass: the same in both arms on every seed (64 groups)");
        console.log(`checks 2 and 3 (SILENT BOOM): the break happens ${r.checks.breaks ? "yes" : "NO -- VOID"} (${r.checks.broke} of ${r.checks.released} released broke); the rule flies ${r.checks.flies ? "yes" : "NO -- VOID"} (${r.checks.crashed} on the ground or in the bomber)`);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of} (second-pass hit in ${p.fightsSecondHit}), ${p.hits} rounds hit (${p.secondHits} second pass) from ${p.fired} fired (${p.firedSecond} second pass), bomber down ${p.bomberDown}; to the gunners ${p.toGunners}, collided with a fighter ${p.collidedFighter}, with the bomber ${p.collidedBomber}, to the ground ${p.toGround}, flying ${p.flying}; released ${p.released}, came back ${p.returners}, fired on the second pass ${p.firedSecondAny}, returners lost to the gunners ${p.returnersToGunners}; dives ${p.dives}, breaks ${p.breaks}, fired in two or more dives ${p.multiDiveFirers}, median break to re-release ${n(p.breakToRelease, 1)} s; median top speed ${n(p.medianMaxRunSpeed, 1)}`); }
        for (const f of J.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits (${f.secondHits} second pass), bomber ${f.bomberStatus}; ${f.fighters.map((x) => `${x.id} ${x.status}${x.killedAt !== null ? " at " + x.killedAt.toFixed(0) : ""} fired ${x.fired}/${x.firedSecond}${x.extra ? " dives " + x.extra.dives + " [" + x.extra.firedPerDive.join(",") + "]" : ""}`).join("; ")}`);
        console.log(`READING 1 (survival): ${r.r1}`); console.log(`READING 2 (passes): ${r.r2}`); console.log(`READING 3 (the bomber): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberBoomZoom: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberBoomZoom.mjs", registered: "docs/BOMBER-BOOM-ZOOM.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
