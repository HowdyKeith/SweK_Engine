// WebGLEngine/tools/ship/bomberReattackRecord.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY THE JET'S RE-ATTACK NEVER FIRES, A DIAGNOSTIC (registered first in docs/BOMBER-REATTACK-RECORD.md, before this code). NO CHANGE TO THE FIGHT: tools/ship/bomberJetReattack.mjs's
// SLIDE+REATTACK arm, imported, gunners firing and SILENT, seeds 2001-2032. For every re-attack (a jet's second and later attacks): its angle off the bomber's nose and range at the turn-in; while
// within 650 m, tools/ship/bomberJetSecondPass.mjs's triggerView on each tick and whether the slide is steering; the rounds it fired. Checked tick by tick against the arena's trigger.
// Writes brain/rig-results/bomber-reattack-record.json unread; --read reads it once. The gate is tools/ship/bomberReattackRecord-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as RA from "./bomberJetReattack.mjs";
import * as JSP from "./bomberJetSecondPass.mjs";
import * as JS from "./bomberJetSlide.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-reattack-record.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 2001 + i));
export const ARMS = Object.freeze(["slide+reattack", "silent+slide+reattack"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** The angle (rad) of a point off the bomber's nose: 0 dead ahead along its track, pi dead astern (ground plane). */
export function offNose(pos, bomberPos, bomberVel) {
    const h = Math.atan2(-bomberVel[1], bomberVel[0]), f = [Math.cos(h), -Math.sin(h)], d = [pos[0] - bomberPos[0], pos[1] - bomberPos[1]], n = Math.hypot(d[0], d[1]);
    return n > 1e-9 ? Math.acos(Math.max(-1, Math.min(1, (d[0] * f[0] + d[1] * f[1]) / n))) : 0;
}
/** A re-attack's stop, by the registered names; null when it fired. */
export function stopOf(ra) {
    if (ra.fired > 0) return null;
    if (!ra.inRange) return "NEVER IN RANGE";
    if (ra.slideShare > 0.5) return "IN RANGE, SLIDING";
    if (ra.breakShare > 0.5) return "IN RANGE, BREAKING";
    return "IN RANGE, GUN OFF";
}

export function flyArm(seed, arm) {
    const { arena } = RA.armArena(seed, arm), bomber = arena.crafts[0], jets = arena.crafts.slice(1), cur = new Map(), done = [];
    let disagree = 0, ticks = 0;
    const close = (id) => { const r = cur.get(id); if (!r) return; const it = r.ticks;
        done.push({ id, k: r.k, turnInAngle: r.turnInAngle, turnInRange: r.turnInRange, fired: r.fired, inRange: it.length, inRangeS: Math.round(it.length * arena.dt * 1000) / 1000,
            minRatio: it.length ? Math.round(Math.min(...it.map((v) => v.ratio)) * 1000) / 1000 : null, medianGunAngle: it.length ? Math.round(median(it.map((v) => v.gunAngle)) * 10000) / 10000 : null,
            medianClosing: it.length ? Math.round(median(it.map((v) => v.closing)) * 10) / 10 : null, slideShare: it.length ? Math.round((it.filter((v) => v.slide).length / it.length) * 1000) / 1000 : 0,
            breakShare: it.length ? Math.round((it.filter((v) => v.breaking).length / it.length) * 1000) / 1000 : 0 }); cur.delete(id); };
    while (!arena.done) {
        const view = new Map();
        if (bomber.status === "airborne") for (const c of jets) if (c.status === "airborne") {
            const v = JSP.triggerView(c, bomber); view.set(c.id, v);
            const k = c.extra().attacks, r = cur.get(c.id);
            if (k >= 2 && c.reattackMode() === "attack") {
                if (!r || r.k !== k) { close(c.id); const ti = c.turnIns[k - 2]; cur.set(c.id, { k, ticks: [], fired: 0, firedAt: c.gun.fired, turnInAngle: Math.round(offNose(ti.pos, ti.bomber, ti.vel) * 10000) / 10000, turnInRange: Math.round(Math.hypot(ti.pos[0] - ti.bomber[0], ti.pos[1] - ti.bomber[1], ti.pos[2] - ti.bomber[2])) }); }
                const rr = cur.get(c.id);
                if (v.range <= c.guide.maxRange) rr.ticks.push({ ...v, slide: JS.slideHeading(c.state.pos, c.state.vel, bomber.state.pos, bomber.state.vel) !== null });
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
    return { seed, arm, t: arena.t, check: { ticks, disagree }, reattacks: done };
}
export function reading(fights) {
    const per = {};
    for (const a of ARMS) {
        const R = fights.filter((f) => f.arm === a).flatMap((f) => f.reattacks), stops = {};
        for (const ra of R) { const s = stopOf(ra) || "FIRED"; stops[s] = (stops[s] || 0) + 1; }
        const it = R.filter((r) => r.inRange);
        per[a] = { reattacks: R.length, stops, main: Object.entries(stops).filter(([k]) => k !== "FIRED").sort((x, y) => y[1] - x[1])[0]?.[0] || null,
            medianTurnInDeg: R.length ? Math.round(median(R.map((r) => r.turnInAngle)) * 180 / Math.PI * 10) / 10 : null, medianTurnInRange: median(R.map((r) => r.turnInRange)),
            medianInRangeS: median(it.map((r) => r.inRangeS)), medianMinRatio: median(it.map((r) => r.minRatio)), medianGunAngle: median(it.map((r) => r.medianGunAngle)),
            medianClosing: median(it.map((r) => r.medianClosing)), medianSlideShare: median(it.map((r) => r.slideShare)) };
    }
    const check = fights.reduce((s, f) => ({ ticks: s.ticks + f.check.ticks, disagree: s.disagree + f.check.disagree }), { ticks: 0, disagree: 0 });
    return { per, check, void: check.disagree > 0 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights), n = (v, d = 2) => (v === null || v === undefined ? "-" : v.toFixed(d));
        console.log(r.void ? `CHECK FAILED -- VOID (${r.check.disagree} of ${r.check.ticks} ticks disagree)` : `check: the recorder's trigger agrees with the arena's on all ${r.check.ticks} ticks`);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: ${p.reattacks} re-attacks; stops ${JSON.stringify(p.stops)}; MAIN STOP: ${p.main}; turn-in median ${n(p.medianTurnInDeg, 1)} degrees off the nose at ${n(p.medianTurnInRange, 0)} m; within 650 m: median ${n(p.medianInRangeS, 1)} s, closest miss ratio ${n(p.medianMinRatio)}, gun ${n(p.medianGunAngle, 3)} rad off, closing ${n(p.medianClosing, 1)} m/s, ${n(p.medianSlideShare)} of the ticks under the slide`); }
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberReattackRecord: ${OUT} is already there -- the diagnostic has been run once and is not run again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberReattackRecord.mjs", registered: "docs/BOMBER-REATTACK-RECORD.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
