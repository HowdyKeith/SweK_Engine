// WebGLEngine/tools/ship/bomberPageGunners.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PAGE'S NEW JET SETUP AGAINST EACH GUNNER SKILL (registered first in docs/BOMBER-PAGE-GUNNERS.md, before this code). The page's jet fight exactly as bomber.html builds it (scale 2, the jet default, 300 s,
// three fighters, no radius option, then JL.wrapPage by each jet's start) with perfect, ace, regular and green gunners, from the beam, behind, head-on and mixed; seeds 8601-8632. Per fight the bomber's end and
// each jet's; the height round's unflyable-arm rule. Writes brain/rig-results/bomber-page-gunners.json unread; --read reads it once. The gate is tools/ship/bomberPageGunners-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-page-gunners.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 8601 + i));
export const SKILLS = Object.freeze(["perfect", "ace", "regular", "green"]), KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]), SECONDS = 300;
export const ARM_SPECS = Object.freeze(Object.fromEntries(SKILLS.flatMap((gunners) => KINDS.map((kind) => [`${gunners}-${kind}`, Object.freeze({ gunners, kind })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

/** The arm's arena: bomber.html's jet fight with that gunner skill. */
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberPageGunners: no arm ${name}`);
    const b = BF.build(seed, S.kind, { gunners: S.gunners, fighterClass: "jet", seconds: SECONDS });
    JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind));
    return b;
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
    const arms = (g) => KINDS.map((k) => `${g}-${k}`), survivors = Object.fromEntries(SKILLS.map((g) => [g, arms(g).reduce((n, a) => n + (per[a].bomberEnds.airborne || 0), 0)])), downs = (g) => arms(g).reduce((n, a) => n + per[a].shotDown, 0);
    return { per, valid, unflyable, survivors,
        r1: gate(...arms("ace")) ?? (survivors.ace >= 12 ? "ACE GUNNERS MAKE IT TWO-SIDED" : "NOT SHOWN"),
        r2: gate(...arms("perfect")) ?? (survivors.perfect >= 12 ? "PERFECT GUNNERS MAKE IT TWO-SIDED" : "NOT SHOWN"),
        r3: gate(...ARMS) ?? (survivors.perfect >= survivors.ace && survivors.ace >= survivors.regular && survivors.regular >= survivors.green ? "SKILL ORDERS THE FIGHT" : "NOT SHOWN"),
        r4: gate(...arms("perfect")) ?? (downs("perfect") >= 32 ? "THE JETS STILL WIN AGAINST PERFECT GUNNERS" : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-page-gunners", registered: "docs/BOMBER-PAGE-GUNNERS.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
