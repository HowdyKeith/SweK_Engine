// WebGLEngine/tools/ship/bomberFloorCheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHETHER THE 250 m FLOOR HOLDS UP ACROSS SCALES AND ATTACKS (registered first in docs/BOMBER-FLOOR-CHECK.md, before this code). NO CHANGE TO THE DEFAULT. Twelve conditions on tools/ship/bomberDefaultFights.mjs's
// fight (the default jet, regular gunners, three fighters, 300 s): the plain fight at scales 2, 3 and 4 with stern, beam and head-on starts, and bomber.html's line-up (lineup: true) at scale 2 with the same three;
// each BASE (as it is) and FLOOR (every jet's guide minAltitude 250, nothing else); seeds 6401-6432. Per fight the bomber's status and each jet's end status; on the stern round's ticks noseOf's signed pitch error,
// would-fire and whether the floor holds the ask (tools/ship/bomberSternFloor.mjs floorHolds). CHECK: 99% per arm. Writes brain/rig-results/bomber-floor-check.json unread; --read reads it once.
// The gate is tools/ship/bomberFloorCheck-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as DF from "./bomberDefaultFights.mjs";
import * as N1 from "./bomberScale4Nose.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";
import * as SF from "./bomberSternFloor.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-floor-check.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 6401 + i));
export const KINDS = Object.freeze(["stern", "beam", "head-on"]);
export const CONDS = Object.freeze([...[2, 3, 4].flatMap((scale) => KINDS.map((kind) => Object.freeze({ id: `plain-s${scale}-${kind}`, kind, scale, lineup: false }))),
    ...KINDS.map((kind) => Object.freeze({ id: `lineup-s2-${kind}`, kind, scale: 2, lineup: true }))]);
export const ARMS = Object.freeze(["base", "floor"]);
export const FLOOR_M = SF.FLOOR_M, AGREE = N2.AGREE, GROUND = Object.freeze(["crashed", "touchdown"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r4 = (x) => (x === null ? null : Math.round(x * 1e4) / 1e4);
const condOf = (id) => { const c = CONDS.find((x) => x.id === id); if (!c) throw new Error(`bomberFloorCheck: no condition ${id}`); return c; };

/** The arena for a condition and an arm: the fight, and for FLOOR each jet's guide with minAltitude FLOOR_M. */
export function armArena(seed, condId, arm) {
    const c = condOf(condId), b = DF.arenaOf(seed, { kind: c.kind, scale: c.scale, gunners: "regular", lineup: c.lineup });
    if (arm === "floor") for (const j of b.arena.crafts.slice(1)) j.guide = Object.freeze({ ...j.guide, minAltitude: FLOOR_M });
    return b;
}
export function flyArm(seed, condId, arm) {
    const { arena } = armArena(seed, condId, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), ticks = [];
    let agree = 0, checked = 0;
    while (!arena.done) {
        const now = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne" || N2.closingOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel) <= 0) continue;
            const n = N1.noseOf(c.state, b.state, BM.partCentres(b.bomber, b.state), c.gun, c.spec, c.guide); if (!n) continue;
            const t = { p: r4(n.pitchErr), fire: n.fire, floor: SF.floorHolds(c.state, b.state, c.spec, c.guide) }; ticks.push(t); now.push([c, t]);
        }
        A.stepArena(arena);
        for (const [c, t] of now) { checked++; if (!!(c.last && (c.last.fire || c.last.held)) === t.fire) agree++; }
    }
    return { seed, cond: condId, arm, bomberStatus: b.status, agree, checked, jets: jets.map((c) => c.status), ticks };
}
export function report(fights) {
    const per = {};
    for (const c of CONDS) for (const a of ARMS) {
        const F = fights.filter((f) => f.cond === c.id && f.arm === a), T = F.flatMap((f) => f.ticks), J = F.flatMap((f) => f.jets), lostBy = {};
        for (const s of J) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        (per[c.id] ||= {})[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, jetsLost: J.filter((s) => s !== "airborne").length, ground: J.filter((s) => GROUND.includes(s)).length, lostBy,
            agree: F.reduce((s, f) => s + f.agree, 0), checked: F.reduce((s, f) => s + f.checked, 0), ticks: T.length, floorShare: T.length ? r4(T.filter((t) => t.floor).length / T.length) : null,
            trig: T.filter((t) => t.fire).length, medSigned: r4(median(T.map((t) => t.p))), medAbs: r4(median(T.map((t) => Math.abs(t.p)))) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), ids = (f) => CONDS.filter(f).map((c) => c.id), d = (id, k) => per[id].floor[k] - per[id].base[k], sum = (L, k) => L.reduce((s, id) => s + d(id, k), 0);
    const valid = CONDS.every((c) => ARMS.every((a) => per[c.id][a].fights === SEEDS.length && (per[c.id][a].checked === 0 || per[c.id][a].agree >= AGREE * per[c.id][a].checked)));
    const above = ids((c) => !c.lineup && c.scale > 2), s2 = ids((c) => !c.lineup && c.scale === 2), page = ids((c) => c.lineup);
    return { per, valid,
        r1: !valid ? "VOID" : above.every((id) => Math.abs(d(id, "shotDown")) <= 2 && Math.abs(d(id, "jetsLost")) <= 3) ? "NOTHING CHANGES ABOVE SCALE 2" : "NOT SHOWN",
        r2: !valid ? "VOID" : s2.every((id) => d(id, "shotDown") >= 0) && sum(s2, "shotDown") >= 8 ? "SCALE 2 GAINS ON EVERY ATTACK" : "NOT SHOWN",
        r3: !valid ? "VOID" : CONDS.every((c) => d(c.id, "jetsLost") < 5) ? "NO CONDITION COSTS JETS" : "NOT SHOWN",
        r4: !valid ? "VOID" : sum(page, "shotDown") >= 4 ? "THE PAGE GAINS" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const c of CONDS) for (const a of ARMS) console.log(`${c.id} ${a}: ${JSON.stringify(r.per[c.id][a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => CONDS.flatMap((c) => ARMS.map((a) => flyArm(s, c.id, a))));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-floor-check", registered: "docs/BOMBER-FLOOR-CHECK.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
