// WebGLEngine/tools/ship/bomberBeamSpheres.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHETHER BIGGER HIT SPHERES WIN THE SCALE-2 BEAM IN THE DEFAULT FIGHT (registered first in docs/BOMBER-BEAM-SPHERES.md, before this code). Scale 2 as it is (43.3 m/s, 500 m), regular gunners, three
// fighters. Jets (the jet default, bomberDefaultFights' 300 s) from the beam, behind and head-on, each BASE, RADII (build's bomberRadiusScale 1.5: radii x 1.5, centres kept) and PARTS (bomberPartsScale 3); trainers
// (the trainer class at its default, BF.SECONDS) from the beam, BASE and RADII; seeds 7401-7432. Per fight the bomber's end and each fighter's; the height round's unflyable-arm rule.
// Writes brain/rig-results/bomber-beam-spheres.json unread; --read reads it once. The gate is tools/ship/bomberBeamSpheres-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as DF from "./bomberDefaultFights.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-beam-spheres.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 7401 + i));
export const RADIUS = 1.5, KINDS = Object.freeze(["beam", "stern", "head-on"]);
const arm = (cls, kind, radius, parts) => Object.freeze({ cls, kind, radius, parts });
export const ARM_SPECS = Object.freeze({ ...Object.fromEntries(KINDS.flatMap((k) => [[`${k}-base`, arm("jet", k, null, null)], [`${k}-radii`, arm("jet", k, RADIUS, null)], [`${k}-parts`, arm("jet", k, null, 3)]])),
    "trainer-base": arm("trainer", "beam", null, null), "trainer-radii": arm("trainer", "beam", RADIUS, null) });
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const JET = BF.DEFAULT_JET, UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberBeamSpheres: no arm ${name}`);
    const opts = { scale: 2, gunners: "regular", bomberRadiusScale: S.radius, bomberPartsScale: S.parts };
    return S.cls === "jet" ? BF.build(seed, S.kind, { ...opts, fighterClass: "jet", jet: JET, seconds: DF.SECONDS }) : BF.build(seed, S.kind, { ...opts, fighterClass: "trainer" });
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), b = arena.crafts[0];
    A.runArena(arena);
    return { seed, arm: name, bomberStatus: b.status, fighters: arena.crafts.slice(1).map((c) => c.status), r0: Math.round(b.bomber.parts[0].radius * 1000) / 1000, seconds: arena.seconds };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.fighters), lostBy = {}, ends = {};
        for (const s of J) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        for (const f of F) ends[f.bomberStatus] = (ends[f.bomberStatus] || 0) + 1;
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, bomberEnds: ends, fell: F.filter((f) => FELL.includes(f.bomberStatus)).length, fightersLost: J.filter((s) => s !== "airborne").length, lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const up = (a, b) => per[a].shotDown - per[b].shotDown;
    return { per, valid, unflyable,
        r1: gate("beam-radii", "beam-base") ?? (up("beam-radii", "beam-base") >= 8 ? "BIGGER SPHERES WIN THE BEAM" : "NOT SHOWN"),
        r2: gate("beam-radii", "beam-base", "beam-parts") ?? (up("beam-parts", "beam-base") >= 8 && Math.abs(up("beam-radii", "beam-parts")) <= 4 ? "THE RADII ARE ENOUGH" : "NOT SHOWN"),
        r3: gate("stern-radii", "stern-base", "head-on-radii", "head-on-base") ?? (up("stern-radii", "stern-base") + up("head-on-radii", "head-on-base") >= 4 ? "THE OTHER STARTS GET EASIER TOO" : "NOT SHOWN"),
        r4: gate("trainer-radii", "trainer-base") ?? (up("trainer-radii", "trainer-base") >= 4 ? "TRAINERS GAIN TOO" : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-beam-spheres", registered: "docs/BOMBER-BEAM-SPHERES.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
