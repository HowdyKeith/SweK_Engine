// WebGLEngine/tools/ship/bomberReattackApproach.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE RE-ATTACK'S APPROACH, A DIAGNOSTIC (registered first in docs/BOMBER-REATTACK-APPROACH.md, before this code). NO CHANGE TO THE FIGHT: tools/ship/bomberJetReattack.mjs's re-attack rule, imported,
// gunners SILENT, in the WIDE geometry (that round's) and the STRAIGHT one (tools/ship/bomberReattackStraight.mjs's), seeds 2201-2232. For EVERY attack, the first pass included as the control: its
// APPROACH WINDOW (within 650 m and closing), and at the window's first tick the gun's angle off the line of sight split into azimuth and elevation, the heading error to the pursuit's commanded heading,
// the height above the bomber, the closing speed and the range; over the window the median gun angle and the smallest closest-miss ratio. Also recorded (not in the registered stops): the ticks the trigger was
// HELD for a friend in line, since a held attack fires nothing with its nose on. Checked tick by tick against the arena's trigger.
// Writes brain/rig-results/bomber-reattack-approach.json unread; --read reads it once. The gate is tools/ship/bomberReattackApproach-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import * as G from "../../physics/mechanics/flightGuns.mjs";
import * as RA from "./bomberJetReattack.mjs";
import * as JSP from "./bomberJetSecondPass.mjs";
import * as RS from "./bomberReattackStraight.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-reattack-approach.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 2201 + i));
export const ARMS = Object.freeze(["silent+wide", "silent+straight"]);
export const NOSE_OFF = 0.2;   // rad, the registered line between NOSE OFF and NOSE ON (chosen, not fitted)
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), r4 = (x) => Math.round(x * 10000) / 10000;

/** An arm's arena: the re-attack rule, gunners silent, in that arm's geometry. */
export function armArena(seed, arm) { return RA.armArena(seed, "silent+slide+reattack", arm.endsWith("straight") ? RS.STRAIGHT : RA.GEOMETRY); }
/** The gun's angle off the line of sight from `pos` to `target`, split: azimuth (signed, ground plane, heading sense) and elevation (signed, gun above the line positive). */
export function gunSplit(dir, pos, target) {
    const d = [target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]], r = Math.hypot(...d);
    return { azimuth: wrap(Math.atan2(-dir[1], dir[0]) - Math.atan2(-d[1], d[0])), elevation: Math.asin(Math.max(-1, Math.min(1, dir[2]))) - Math.asin(Math.max(-1, Math.min(1, d[2] / r))) };
}
/** An attack's approach stop, by the registered names; null when it fired. */
export function stopOf(at) {
    if (at.fired > 0) return null;
    if (!at.window) return "NEVER CLOSING IN RANGE";
    return at.medianGunAngle > NOSE_OFF ? "NOSE OFF ON THE APPROACH" : "NOSE ON, MISSING";
}

export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), bomber = arena.crafts[0], jets = arena.crafts.slice(1), cur = new Map(), done = [];
    let disagree = 0, ticks = 0;
    const close = (id) => { const r = cur.get(id); if (!r) return; const w = r.win;
        done.push({ id, k: r.k, fired: r.fired, held: r.held, window: w.length, first: r.first, medianGunAngle: w.length ? r4(median(w.map((v) => v.gunAngle))) : null,
            minRatio: w.length ? Math.round(Math.min(...w.map((v) => v.ratio)) * 1000) / 1000 : null }); cur.delete(id); };
    while (!arena.done) {
        const view = new Map();
        if (bomber.status === "airborne") for (const c of jets) if (c.status === "airborne") {
            const v = JSP.triggerView(c, bomber); view.set(c.id, v);
            const k = c.extra().attacks, r = cur.get(c.id);
            if (c.reattackMode() === "attack") {
                if (!r || r.k !== k) { close(c.id); cur.set(c.id, { k, win: [], fired: 0, held: 0, first: null }); }
                const rr = cur.get(c.id);
                if (v.range <= c.guide.maxRange && v.closing > 0) {
                    if (!rr.first) {
                        const g = gunSplit(G.muzzleOf(c.state, c.spec).dir, c.state.pos, bomber.state.pos), cmd = D.pursuit(c.state, bomber.state, c.spec, c.guide).target.heading;
                        rr.first = { gunAngle: r4(v.gunAngle), azimuth: r4(g.azimuth), elevation: r4(g.elevation), headingError: r4(wrap(cmd - F.attitude(c.state).heading)),
                            height: Math.round((c.state.pos[2] - bomber.state.pos[2]) * 10) / 10, closing: Math.round(v.closing * 10) / 10, range: Math.round(v.range) };
                    }
                    rr.win.push(v);
                }
            } else if (r) close(c.id);
        }
        const before = new Map(jets.map((c) => [c.id, c.gun.fired]));
        A.stepArena(arena);
        for (const c of jets) {
            if (!view.has(c.id) || !c.last) continue;
            ticks += 1; if (!!(c.last.fire || c.last.held) !== view.get(c.id).fire) disagree += 1;
            const r = cur.get(c.id); if (r) { r.fired += c.gun.fired - before.get(c.id); if (c.last.held) r.held += 1; }
        }
    }
    for (const id of [...cur.keys()]) close(id);
    return { seed, arm, t: arena.t, check: { ticks, disagree }, attacks: done };
}
function summary(L) {
    const stops = {}; for (const at of L) { const s = stopOf(at) || "FIRED"; stops[s] = (stops[s] || 0) + 1; }
    const W = L.filter((x) => x.first), f = (key) => (W.length ? r4(median(W.map((x) => x.first[key]))) : null), fa = (key) => (W.length ? r4(median(W.map((x) => Math.abs(x.first[key])))) : null);
    const az = fa("azimuth"), el = fa("elevation");
    return { attacks: L.length, stops, heldAttacks: L.filter((x) => !x.fired && x.held > 0).length, main: Object.entries(stops).filter(([s]) => s !== "FIRED").sort((x, y) => y[1] - x[1])[0]?.[0] || null, withWindow: W.length,
        medianWindowTicks: median(W.map((x) => x.window)), medianWindowGunAngle: W.length ? r4(median(W.map((x) => x.medianGunAngle))) : null, medianMinRatio: W.length ? median(W.map((x) => x.minRatio)) : null,
        first: { gunAngle: f("gunAngle"), absAzimuth: az, absElevation: el, larger: az === null ? null : el > az ? "ELEVATION" : "AZIMUTH", absHeadingError: fa("headingError"), height: f("height"), closing: f("closing"), range: f("range") } };
}
export function reading(fights) {
    const per = {};
    for (const a of ARMS) { const L = fights.filter((x) => x.arm === a).flatMap((x) => x.attacks); per[a] = { reattacks: summary(L.filter((x) => x.k >= 2)), firstPasses: summary(L.filter((x) => x.k === 1)) }; }
    const check = fights.reduce((s, x) => ({ ticks: s.ticks + x.check.ticks, disagree: s.disagree + x.check.disagree }), { ticks: 0, disagree: 0 });
    return { per, check, void: check.disagree > 0 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights);
        console.log(r.void ? `CHECK FAILED -- VOID (${r.check.disagree} of ${r.check.ticks} ticks disagree)` : `check: the recorder's trigger agrees with the arena's on all ${r.check.ticks} ticks`);
        for (const a of ARMS) for (const which of ["firstPasses", "reattacks"]) console.log(`${a} ${which}: ${JSON.stringify(r.per[a][which])}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberReattackApproach: ${OUT} is already there -- the diagnostic has been run once and is not run again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberReattackApproach.mjs", registered: "docs/BOMBER-REATTACK-APPROACH.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
