// WebGLEngine/tools/ship/bomberSpheresReach.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT 1.5x HIT-SPHERE RADII DO BEYOND THE JETS' BEAM (registered first in docs/BOMBER-SPHERES-REACH.md, before this code). Scale 2 as it is (43.3 m/s, 500 m), regular gunners, three fighters, built as
// tools/ship/bomberBeamSpheres.mjs builds them: trainers (BF.SECONDS) from behind and head-on, jets (the jet default, 300 s) from the beam, behind and head-on, each BASE and RADII (bomberRadiusScale 1.5); seeds
// 7501-7532. Per fight the bomber's end, each fighter's end, every enemy hit on the bomber by part kind (engine or not), the engine kills and the engines running at the end; the height round's unflyable rule.
// Writes brain/rig-results/bomber-spheres-reach.json unread; --read reads it once. The gate is tools/ship/bomberSpheresReach-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as DF from "./bomberDefaultFights.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-spheres-reach.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 7501 + i));
export const RADIUS = 1.5;
const arm = (cls, kind, radius) => Object.freeze({ cls, kind, radius });
export const ARM_SPECS = Object.freeze({ "trainer-stern-base": arm("trainer", "stern", null), "trainer-stern-radii": arm("trainer", "stern", RADIUS), "trainer-head-on-base": arm("trainer", "head-on", null), "trainer-head-on-radii": arm("trainer", "head-on", RADIUS),
    ...Object.fromEntries(["beam", "stern", "head-on"].flatMap((k) => [[`jet-${k}-base`, arm("jet", k, null)], [`jet-${k}-radii`, arm("jet", k, RADIUS)]])) });
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const JET = BF.DEFAULT_JET, UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r3 = (x) => (x === null ? null : Math.round(x * 1000) / 1000);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberSpheresReach: no arm ${name}`);
    const opts = { scale: 2, gunners: "regular", bomberRadiusScale: S.radius };
    return S.cls === "jet" ? BF.build(seed, S.kind, { ...opts, fighterClass: "jet", jet: JET, seconds: DF.SECONDS }) : BF.build(seed, S.kind, { ...opts, fighterClass: "trainer" });
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), b = arena.crafts[0], kinds = b.bomber.parts.map((p) => p.kind);
    let hits = 0, engineHits = 0, engineKills = 0;
    while (!arena.done) {
        A.stepArena(arena);
        for (const e of arena.events) {
            if (e.type === "hit" && e.victim === b.id && !e.friendly) { hits++; if (e.part !== undefined && kinds[e.part] === "engine") engineHits++; }
            if (e.type === "engine" && e.craft === b.id) engineKills++;
        }
    }
    return { seed, arm: name, bomberStatus: b.status, fighters: arena.crafts.slice(1).map((c) => c.status), hits, engineHits, engineKills, enginesEnd: b.enginesRunning };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.fighters), ends = {}, sum = (k) => F.reduce((s, f) => s + f[k], 0);
        for (const f of F) ends[f.bomberStatus] = (ends[f.bomberStatus] || 0) + 1;
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, bomberEnds: ends, fell: F.filter((f) => FELL.includes(f.bomberStatus)).length, fightersLost: J.filter((s) => s !== "airborne").length,
            hits: sum("hits"), engineHits: sum("engineHits"), engineShare: sum("hits") ? r3(sum("engineHits") / sum("hits")) : null, engineKills: sum("engineKills"), medEnginesEnd: median(F.map((f) => f.enginesEnd)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const up = (a, b) => per[a].shotDown - per[b].shotDown, jets = (t) => ["beam", "stern", "head-on"].map((k) => `jet-${k}-${t}`), pooled = (t) => { const h = jets(t).reduce((s, a) => s + per[a].hits, 0); return h ? jets(t).reduce((s, a) => s + per[a].engineHits, 0) / h : null; };
    const s0 = pooled("base"), s1 = pooled("radii");
    return { per, valid, unflyable, engineShare: { base: r3(s0), radii: r3(s1) },
        r1: gate("trainer-stern-radii", "trainer-stern-base") ?? (up("trainer-stern-radii", "trainer-stern-base") >= 4 ? "TRAINERS GAIN FROM BEHIND" : "NOT SHOWN"),
        r2: gate("trainer-head-on-radii", "trainer-head-on-base") ?? (up("trainer-head-on-radii", "trainer-head-on-base") >= 4 ? "TRAINERS GAIN HEAD-ON" : "NOT SHOWN"),
        r3: gate(...jets("base"), ...jets("radii")) ?? (s0 !== null && s1 !== null && s1 >= 1.5 * s0 && s1 > s0 ? "MORE HITS LAND ON ENGINES" : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-spheres-reach", registered: "docs/BOMBER-SPHERES-REACH.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
