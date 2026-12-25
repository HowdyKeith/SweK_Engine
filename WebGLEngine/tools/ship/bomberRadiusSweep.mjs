// WebGLEngine/tools/ship/bomberRadiusSweep.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHICH HIT-SPHERE RADIUS FACTOR WINS THE SCALE-2 BEAM WITHOUT A ONE-SIDED FIGHT (registered first in docs/BOMBER-RADIUS-SWEEP.md, before this code). The jets' fight at scale 2 as it is (the jet default,
// regular gunners, three fighters, 300 s), built as tools/ship/bomberBeamSpheres.mjs builds it, from the beam, behind and head-on, at radius factors (build's bomberRadiusScale) 1.0, 1.15, 1.3 and 1.5;
// seeds 7601-7632. Per fight the bomber's end and each jet's; the height round's unflyable-arm rule. Writes brain/rig-results/bomber-radius-sweep.json unread; --read reads it once.
// The gate is tools/ship/bomberRadiusSweep-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as DF from "./bomberDefaultFights.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-radius-sweep.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 7601 + i));
export const KINDS = Object.freeze(["beam", "stern", "head-on"]), FACTORS = Object.freeze([1, 1.15, 1.3, 1.5]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(KINDS.flatMap((kind) => FACTORS.map((f) => [`${kind}-${f}`, Object.freeze({ kind, factor: f })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const JET = BF.DEFAULT_JET, WIN = 16, BALANCE = 10, UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberRadiusSweep: no arm ${name}`);
    return BF.build(seed, S.kind, { scale: 2, gunners: "regular", bomberRadiusScale: S.factor === 1 ? null : S.factor, fighterClass: "jet", jet: JET, seconds: DF.SECONDS });
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), b = arena.crafts[0];
    A.runArena(arena);
    return { seed, arm: name, bomberStatus: b.status, jets: arena.crafts.slice(1).map((c) => c.status) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.jets), ends = {}, lostBy = {};
        for (const f of F) ends[f.bomberStatus] = (ends[f.bomberStatus] || 0) + 1;
        for (const s of J) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, bomberEnds: ends, fell: F.filter((f) => FELL.includes(f.bomberStatus)).length, jetsLost: J.filter((s) => s !== "airborne").length, lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const beam = (f) => per[`beam-${f}`].shotDown, survivors = (f) => KINDS.reduce((s, k) => s + per[`${k}-${f}`].fights - per[`${k}-${f}`].shotDown, 0);
    const smallest = [1.15, 1.3, 1.5].find((f) => beam(f) >= WIN) ?? null;
    return { per, valid, unflyable, smallest, survivorsAt: smallest === null ? null : survivors(smallest),
        r1: gate("beam-1.3") ?? (beam(1.3) >= WIN ? "1.3 WINS THE BEAM" : "NOT SHOWN"),
        r2: gate("beam-1.15") ?? (beam(1.15) >= WIN ? "1.15 WINS THE BEAM" : "NOT SHOWN"),
        r3: gate(...FACTORS.map((f) => `beam-${f}`)) ?? (FACTORS.slice(1).every((f, i) => beam(f) >= beam(FACTORS[i]) - 2) ? "THE BEAM GROWS WITH THE RADIUS" : "NOT SHOWN"),
        r4: gate(...ARMS) ?? (smallest !== null && survivors(smallest) >= BALANCE ? `A BALANCED FACTOR EXISTS (${smallest})` : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-radius-sweep", registered: "docs/BOMBER-RADIUS-SWEEP.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
