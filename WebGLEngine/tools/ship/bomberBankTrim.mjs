// WebGLEngine/tools/ship/bomberBankTrim.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHETHER THE ANGLE-OF-ATTACK TRIM PUTS THE NOSE LOW IN A BANK (registered first in docs/BOMBER-BANK-TRIM.md, before this code). tools/ship/bomberDefaultFights.mjs's plain fight at scale 2 with the jet
// default (pitch-level-floor), regular gunners, three fighters, 300 s; beam and head-on starts, each BASE (as it is) and BANK (every jet's guide with alphaTrimBank: the trim x cos bank, brain/dogfightTask.mjs
// pursuit); seeds 6501-6532. On the stern rounds' ticks (a jet and the bomber fly, the jet has rounds, is in its trigger range and closing; before the step): noseOf's signed pitch error, would-fire and the jet's
// bank. Per fight the bomber's status and each jet's end status. CHECK: 99% per arm. Writes brain/rig-results/bomber-bank-trim.json unread; --read reads it once. The gate is tools/ship/bomberBankTrim-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as DF from "./bomberDefaultFights.mjs";
import * as N1 from "./bomberScale4Nose.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-bank-trim.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 6501 + i));
export const ARM_SPECS = Object.freeze({ "beam-base": Object.freeze({ kind: "beam", bank: false }), "beam-bank": Object.freeze({ kind: "beam", bank: true }), "head-base": Object.freeze({ kind: "head-on", bank: false }), "head-bank": Object.freeze({ kind: "head-on", bank: true }) });
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const JET = "pitch-level-floor", SCALE = 2, BANKED = 0.5, LEVEL = 0.2, AGREE = N2.AGREE;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r4 = (x) => (x === null ? null : Math.round(x * 1e4) / 1e4);

/** The arm's arena: the plain fight at scale 2 with the jet default, and for a BANK arm each jet's guide with alphaTrimBank. */
export function armArena(seed, arm) {
    const S = ARM_SPECS[arm]; if (!S) throw new Error(`bomberBankTrim: no arm ${arm}`);
    const b = DF.arenaOf(seed, { kind: S.kind, scale: SCALE, gunners: "regular", jet: JET });
    if (S.bank) for (const c of b.arena.crafts.slice(1)) c.guide = Object.freeze({ ...c.guide, alphaTrimBank: true });
    return b;
}
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), ticks = [];
    let agree = 0, checked = 0;
    while (!arena.done) {
        const now = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne" || N2.closingOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel) <= 0) continue;
            const n = N1.noseOf(c.state, b.state, BM.partCentres(b.bomber, b.state), c.gun, c.spec, c.guide); if (!n) continue;
            const t = { p: r4(n.pitchErr), fire: n.fire, bank: r4(F.attitude(c.state).bank) }; ticks.push(t); now.push([c, t]);
        }
        A.stepArena(arena);
        for (const [c, t] of now) { checked++; if (!!(c.last && (c.last.fire || c.last.held)) === t.fire) agree++; }
    }
    return { seed, arm, bomberStatus: b.status, agree, checked, jets: jets.map((c) => c.status), ticks };
}
const isBanked = (t) => Math.abs(t.bank) >= BANKED, isLevel = (t) => Math.abs(t.bank) <= LEVEL;
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F_ = fights.filter((f) => f.arm === a), T = F_.flatMap((f) => f.ticks), J = F_.flatMap((f) => f.jets), lostBy = {}, B = T.filter(isBanked);
        for (const s of J) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F_.length, shotDown: F_.filter((f) => f.bomberStatus === "destroyed").length, jetsLost: J.filter((s) => s !== "airborne").length, lostBy, agree: F_.reduce((s, f) => s + f.agree, 0),
            checked: F_.reduce((s, f) => s + f.checked, 0), ticks: T.length, bankedShare: T.length ? r4(B.length / T.length) : null, trig: T.filter((t) => t.fire).length,
            medSigned: r4(median(T.map((t) => t.p))), medAbs: r4(median(T.map((t) => Math.abs(t.p)))), bankedSigned: r4(median(B.map((t) => t.p))), levelSigned: r4(median(T.filter(isLevel).map((t) => t.p))) };
    }
    return per;
}
/** Readings 1 and 2 pool beam and head-on per treatment. */
export function pooled(fights, bank) {
    const T = fights.filter((f) => ARM_SPECS[f.arm].bank === bank).flatMap((f) => f.ticks);
    return { banked: r4(median(T.filter(isBanked).map((t) => t.p))), level: r4(median(T.filter(isLevel).map((t) => t.p))) };
}
export function reading(fights) {
    const per = report(fights), P0 = pooled(fights, false), P1 = pooled(fights, true), sum = (bank, k) => ARMS.filter((a) => ARM_SPECS[a].bank === bank).reduce((s, a) => s + per[a][k], 0);
    const valid = ARMS.every((a) => per[a].fights === SEEDS.length && per[a].checked > 0 && per[a].agree >= AGREE * per[a].checked);
    return { per, base: P0, bank: P1, valid,
        r1: !valid ? "VOID" : P0.banked !== null && P0.level !== null && P0.banked <= -0.006 && Math.abs(P0.level) <= 0.5 * Math.abs(P0.banked) ? "THE NOSE SITS LOW WHEN BANKED" : "NOT SHOWN",
        r2: !valid ? "VOID" : P0.banked !== null && P1.banked !== null && P0.banked < 0 && Math.abs(P1.banked) <= 0.5 * Math.abs(P0.banked) ? "THE BANK TRIM LIFTS THE NOSE" : "NOT SHOWN",
        r3: !valid ? "VOID" : sum(true, "shotDown") >= sum(false, "shotDown") + 4 ? "MORE BOMBERS GO DOWN" : "NOT SHOWN",
        r4: !valid ? "VOID" : sum(true, "jetsLost") >= sum(false, "jetsLost") + 5 ? "THE BANK TRIM COSTS JETS" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-bank-trim", registered: "docs/BOMBER-BANK-TRIM.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
