// WebGLEngine/tools/ship/bomberPagePair.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// NO SLIDE AND 1.15x RADII TOGETHER ON THE PAGE (registered first in docs/BOMBER-PAGE-PAIR.md, before this code). The page's jets at scale 2 as it is (the jet default, 300 s, regular gunners, three fighters)
// from the beam, behind and head-on: TODAY (JL.wrapJets, radii as they are), NOSLIDE (the line-up alone, as tools/ship/bomberLineupNoslide.mjs builds it) and PAIR (the line-up alone with bomberRadiusScale 1.15);
// seeds 8101-8132. Per fight the bomber's end and each jet's; the height round's unflyable-arm rule. Writes brain/rig-results/bomber-page-pair.json unread; --read reads it once.
// The gate is tools/ship/bomberPagePair-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-page-pair.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 8101 + i));
export const KINDS = Object.freeze(["beam", "stern", "head-on"]), SECONDS = 300, RADIUS = 1.15;
export const ARM_SPECS = Object.freeze(Object.fromEntries(KINDS.flatMap((kind) => [[`${kind}-today`, Object.freeze({ kind, slide: true, radius: null })], [`${kind}-noslide`, Object.freeze({ kind, slide: false, radius: null })], [`${kind}-pair`, Object.freeze({ kind, slide: false, radius: RADIUS })]])));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberPagePair: no arm ${name}`);
    const b = BF.build(seed, S.kind, { scale: 2, gunners: "regular", fighterClass: "jet", seconds: SECONDS, bomberRadiusScale: S.radius }), bomber = b.arena.crafts[0];
    if (S.slide) JL.wrapJets(b.arena); else for (const c of b.arena.crafts.slice(1)) c.pilot = JL.lineupPilot(c.pilot, bomber, c);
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
    const up = (a, b) => per[a].shotDown - per[b].shotDown, survivors = KINDS.reduce((s, k) => s + per[`${k}-pair`].fights - per[`${k}-pair`].shotDown, 0);
    return { per, valid, unflyable, pairSurvivors: survivors,
        r1: gate("beam-pair", "beam-today") ?? (up("beam-pair", "beam-today") >= 8 ? "THE PAIR WINS THE PAGE'S BEAM" : "NOT SHOWN"),
        r2: gate("beam-pair", "beam-noslide") ?? (up("beam-pair", "beam-noslide") >= 4 ? "THE RADIUS ADDS TO NO SLIDE" : "NOT SHOWN"),
        r3: gate("stern-pair", "stern-today", "head-on-pair", "head-on-today") ?? (["stern", "head-on"].every((k) => up(`${k}-pair`, `${k}-today`) >= -2) ? "NO OTHER START IS WORSE" : "NOT SHOWN"),
        r4: gate(...KINDS.map((k) => `${k}-pair`)) ?? (survivors >= 10 ? "THE PAGE STAYS TWO-SIDED" : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-page-pair", registered: "docs/BOMBER-PAGE-PAIR.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
