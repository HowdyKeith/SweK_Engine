// WebGLEngine/tools/ship/bomberScale4SternSwing.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// IS THE SHARP JET'S NOSE SWINGING ASTERN, AND WHICH GAIN DRIVES IT? (registered first in docs/BOMBER-SCALE4-STERNSWING.md, before this code). The stern re-run's arena; arms STERN and STERN SHARP
// (tools/ship/bomberScale4Direction.mjs's own), STERN ALT (kAltVs 1.0, kVsPitch 0.12) and STERN PITCH (kAltVs 0.25, kVsPitch 0.36), each decide() on the jet's model as the sharp round's pilot is;
// seeds 4601-4632. On every first-attack tick in the trigger range, before the step: noseOf's pitch error and trigger. A crossing is a change of the pitch error's sign between two recorded ticks of
// one jet one arena tick apart; each jet's rate is crossings over the seconds such pairs span. CHECK: the nose re-run's, tick by tick against craft.last.fire || held, 99% per arm.
// Writes brain/rig-results/bomber-scale4-sternswing.json unread; --read reads it once. The gate is tools/ship/bomberScale4SternSwing-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as AF from "../../brain/autopilotFlight.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as LU from "./bomberReattackLineup.mjs";
import * as L150 from "./bomberReattackLineup150.mjs";
import * as SH from "./bomberScale4Sharp.mjs";
import * as DIR from "./bomberScale4Direction.mjs";
import * as N1 from "./bomberScale4Nose.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-sternswing.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 4601 + i));
export const ARMS = Object.freeze(["stern", "stern-sharp", "stern-alt", "stern-pitch"]);
export const GAINS = Object.freeze({ "stern-alt": Object.freeze({ ...AF.AUTOPILOT_JET_FIGHT, kAltVs: 1.0 }), "stern-pitch": Object.freeze({ ...AF.AUTOPILOT_JET_FIGHT, kVsPitch: 0.36 }) });
export const AGREE = N2.AGREE;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r4 = (x) => (x === null ? null : Math.round(x * 1e4) / 1e4);

export const pilotOf = (g) => (state, target, wind) => AF.decide(state, target, wind, { ...g, model: AF.jetModel() }).controls;
export function armArena(seed, arm) {
    if (arm === "stern" || arm === "stern-sharp") return DIR.armArena(seed, arm);
    return LU.armArena(seed, "lineup", L150.LINEUP150, SH.SCALE, { kind: "stern", basePilot: pilotOf(GAINS[arm]) });
}
/** Crossings of the pitch error's sign between ticks one arena tick apart, and the seconds those pairs span. */
export function crossingsOf(ticks, dt = A.DT) {
    let n = 0, pairs = 0;
    for (let i = 1; i < ticks.length; i++) { if (Math.abs(ticks[i].t - ticks[i - 1].t - dt) > dt * 1e-6) continue; pairs++; if (Math.sign(ticks[i].p) !== Math.sign(ticks[i - 1].p) && ticks[i].p !== 0 && ticks[i - 1].p !== 0) n++; }
    return { n, secs: pairs * dt, rate: pairs ? n / (pairs * dt) : null };
}

export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), rec = new Map(jets.map((c) => [c.id, []]));
    let agree = 0, checked = 0;
    while (!arena.done) {
        const now = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne" || c.extra().attacks !== 1 || c.reattackMode() !== "attack") continue;
            const n = N1.noseOf(c.state, b.state, BM.partCentres(b.bomber, b.state), c.gun, c.spec, c.guide); if (!n) continue;
            const t = { t: arena.t, p: n.pitchErr, fire: n.fire }; rec.get(c.id).push(t); now.push([c, t]);
        }
        A.stepArena(arena);
        for (const [c, t] of now) { checked++; if (!!(c.last && (c.last.fire || c.last.held)) === t.fire) agree++; }
    }
    return { seed, arm, bomberStatus: b.status, agree, checked, jets: jets.map((c) => { const ts = rec.get(c.id), x = crossingsOf(ts);
        return { id: c.id, status: c.status, ticks: ts.length, trig: ts.filter((t) => t.fire).length, crossings: x.n, crossSecs: r4(x.secs), rate: x.rate === null ? null : r4(x.rate), absPitch: ts.map((t) => r4(Math.abs(t.p))), pitch: ts.map((t) => r4(t.p)) }; }) };
}

export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), js = F.flatMap((f) => f.jets);
        per[a] = { agree: F.reduce((s, f) => s + f.agree, 0), checked: F.reduce((s, f) => s + f.checked, 0), ticks: js.reduce((s, j) => s + j.ticks, 0), trig: js.reduce((s, j) => s + j.trig, 0),
            medRate: r4(median(js.filter((j) => j.rate !== null).map((j) => j.rate))), medAbsPitch: r4(median(js.flatMap((j) => j.absPitch))), medPitch: r4(median(js.flatMap((j) => j.pitch))),
            shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, rammed: F.filter((f) => f.bomberStatus === "collided").length, toGunners: js.filter((j) => j.status === "destroyed").length };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), S = per.stern, X = per["stern-sharp"], H = per["stern-alt"], P = per["stern-pitch"], ok = ARMS.every((a) => per[a].checked > 0 && per[a].agree >= AGREE * per[a].checked);
    const twice = (x, y) => x !== null && y !== null && x >= 2 * y, hAt = twice(H.medAbsPitch, S.medAbsPitch), pAt = twice(P.medAbsPitch, S.medAbsPitch);
    return { per, valid: ok, r1: !ok ? "VOID" : twice(X.medRate, S.medRate) && twice(X.medAbsPitch, S.medAbsPitch) ? "IT OSCILLATES" : "NOT SHOWN",
        r2: !ok ? "VOID" : hAt && !pAt ? "THE HEIGHT GAIN DRIVES IT" : "NOT SHOWN", r3: !ok ? "VOID" : pAt && !hAt ? "THE PITCH GAIN DRIVES IT" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        console.log(`CHECK (tick by tick): ${r.valid}; READING 1 (the swing): ${r.r1}; READING 2 (height gain): ${r.r2}; READING 3 (pitch gain): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale4-sternswing", registered: "docs/BOMBER-SCALE4-STERNSWING.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
