// WebGLEngine/tools/ship/bomberReattackHeading.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY THE RE-ATTACKING JET'S HEADING LAGS, A DIAGNOSTIC (registered first in docs/BOMBER-REATTACK-HEADING.md, before this code). NO CHANGE TO THE FIGHT: the approach round's arms
// (tools/ship/bomberReattackApproach.mjs armArena, imported: the re-attack rule, gunners SILENT, WIDE and STRAIGHT), seeds 2301-2332. The jet's pilot is wrapped to capture the commanded heading the
// arena hands it, passing everything through. For every attack (re-attacks from the turn-in, first passes from the start), up to its approach window's first tick: the heading error every 0.5 s, the
// first time |error| < 0.05 rad (SETTLED), and at entry the error and, over the second before, the commanded and heading rates. Checked against the pursuit's own commanded heading on every tick.
// Writes brain/rig-results/bomber-reattack-heading.json unread; --read reads it once. The gate is tools/ship/bomberReattackHeading-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import * as AP from "./bomberReattackApproach.mjs";
import * as JSP from "./bomberJetSecondPass.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-reattack-heading.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 2301 + i));
export const ARMS = AP.ARMS;
export const SETTLE = 0.05, ON_LINE = 0.1, SAMPLE_S = 0.5;   // rad, rad, s -- registered
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), r4 = (x) => Math.round(x * 10000) / 10000;

/** An attack's heading stop, by the registered names; null for an attack that never reached its window. */
export function stopOf(at) {
    if (at.entry === null) return null;
    if (Math.abs(at.entry.error) <= ON_LINE) return "ON LINE AT ENTRY";
    return at.settledAt === null ? "STILL REVERSING" : "LAG AFTER SETTLING";
}
/** The check on one tick: the heading the pilot was handed is the pursuit's (to 1e-9 rad). */
export function sameHeading(handed, pursuit) { return Math.abs(wrap(handed - pursuit)) <= 1e-9; }
/** An arm's arena, the approach round's, with every jet's pilot wrapped to capture what it is handed. */
export function armArena(seed, arm) {
    const b = AP.armArena(seed, arm);
    for (const c of b.arena.crafts.slice(1)) { const p = c.pilot; c.pilot = (s, t, w) => { c.handed = t; return p(s, t, w); }; }
    return b;
}

export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), bomber = arena.crafts[0], jets = arena.crafts.slice(1), cur = new Map(), done = [], dt = arena.dt, every = Math.round(SAMPLE_S / dt), ring = Math.round(1 / dt);
    let checked = 0, mismatch = 0;
    const close = (id) => { const r = cur.get(id); if (!r) return; done.push({ id: r.id, k: r.k, samples: r.samples, settledAt: r.settledAt, entry: r.entry }); cur.delete(id); };
    while (!arena.done) {
        const pre = new Map();
        if (bomber.status === "airborne") for (const c of jets) if (c.status === "airborne" && c.reattackMode() === "attack") {
            const k = c.extra().attacks; let r = cur.get(c.id);
            if (!r || r.k !== k) { close(c.id); r = { id: c.id, k, n: 0, samples: [], settledAt: null, entry: null, hist: [] }; cur.set(c.id, r); }
            pre.set(c.id, { heading: F.attitude(c.state).heading, bank: F.attitude(c.state).bank, pursuit: D.pursuit(c.state, bomber.state, c.spec, c.guide).target.heading, v: JSP.triggerView(c, bomber) });
        }
        A.stepArena(arena);
        for (const c of jets) {
            const p = pre.get(c.id), r = cur.get(c.id); if (!p || !r || !c.handed) continue;
            checked += 1; if (!sameHeading(c.handed.heading, p.pursuit)) mismatch += 1;
            if (r.entry !== null) continue;
            const err = wrap(c.handed.heading - p.heading), t = r.n * dt;
            r.hist.push({ cmd: c.handed.heading, heading: p.heading }); if (r.hist.length > ring + 1) r.hist.shift();
            if (r.settledAt === null && Math.abs(err) < SETTLE) r.settledAt = Math.round(t * 100) / 100;
            if (r.n % every === 0) r.samples.push([Math.round(t * 10) / 10, r4(err), Math.round(p.v.range), r4(p.bank)]);
            if (p.v.range <= c.guide.maxRange && p.v.closing > 0) {
                const h0 = r.hist[0], span = (r.hist.length - 1) * dt;
                r.entry = { t: Math.round(t * 100) / 100, error: r4(err), cmdRate: span > 0 ? r4(wrap(c.handed.heading - h0.cmd) / span) : null, headingRate: span > 0 ? r4(wrap(p.heading - h0.heading) / span) : null, bank: r4(p.bank) };
            }
            r.n += 1;
        }
        for (const c of jets) if (cur.has(c.id) && (c.status !== "airborne" || c.reattackMode() !== "attack" || bomber.status !== "airborne")) close(c.id);
    }
    for (const id of [...cur.keys()]) close(id);
    return { seed, arm, t: arena.t, check: { ticks: checked, mismatch }, attacks: done };
}
function summary(L) {
    const stops = {}; for (const at of L) { const s = stopOf(at) || "NO WINDOW"; stops[s] = (stops[s] || 0) + 1; }
    const E = L.filter((x) => x.entry);
    return { attacks: L.length, stops, main: Object.entries(stops).filter(([s]) => s !== "NO WINDOW").sort((x, y) => y[1] - x[1])[0]?.[0] || null,
        settled: L.filter((x) => x.settledAt !== null).length, medianSettledAt: median(L.filter((x) => x.settledAt !== null).map((x) => x.settledAt)), medianEntryAt: median(E.map((x) => x.entry.t)),
        medianEntryError: E.length ? r4(median(E.map((x) => x.entry.error))) : null, medianCmdRate: E.length ? r4(median(E.map((x) => x.entry.cmdRate))) : null, medianHeadingRate: E.length ? r4(median(E.map((x) => x.entry.headingRate))) : null,
        medianEntryBank: E.length ? r4(median(E.map((x) => x.entry.bank))) : null };
}
export function reading(fights) {
    const per = {};
    for (const a of ARMS) { const L = fights.filter((x) => x.arm === a).flatMap((x) => x.attacks); per[a] = { reattacks: summary(L.filter((x) => x.k >= 2)), firstPasses: summary(L.filter((x) => x.k === 1)) }; }
    const check = fights.reduce((s, x) => ({ ticks: s.ticks + x.check.ticks, mismatch: s.mismatch + x.check.mismatch }), { ticks: 0, mismatch: 0 });
    return { per, check, void: check.mismatch > 0 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights);
        console.log(r.void ? `CHECK FAILED -- VOID (${r.check.mismatch} of ${r.check.ticks} ticks)` : `check: the captured commanded heading is the pursuit's on all ${r.check.ticks} ticks`);
        for (const a of ARMS) for (const which of ["firstPasses", "reattacks"]) console.log(`${a} ${which}: ${JSON.stringify(r.per[a][which])}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberReattackHeading: ${OUT} is already there -- the diagnostic has been run once and is not run again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberReattackHeading.mjs", registered: "docs/BOMBER-REATTACK-HEADING.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
