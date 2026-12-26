// WebGLEngine/tools/ship/bomberPageBeamfix.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PAGE'S JETS WITHOUT THE LINE-UP ON THE BEAM (registered first in docs/BOMBER-PAGE-BEAMFIX.md, before this code). The page's jets at scale 2 as it is (the jet default, 300 s, regular gunners, three fighters)
// from the beam, behind, head-on and mixed: TODAY (JL.wrapJets on every jet, radii as they are), FIX-1.0 (every jet whose own start, BF.build's scenario.fighters[i].kind, is the beam flies the plain fight; every
// other jet as today) and FIX-1.15 (the same with bomberRadiusScale 1.15); seeds 8301-8332. Per fight the bomber's end and each jet's; the height round's unflyable-arm rule.
// Writes brain/rig-results/bomber-page-beamfix.json unread; --read reads it once. The gate is tools/ship/bomberPageBeamfix-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-page-beamfix.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 8301 + i));
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]), SECONDS = 300, RADIUS = 1.15;
export const ARM_SPECS = Object.freeze(Object.fromEntries(KINDS.flatMap((kind) => [[`${kind}-today`, Object.freeze({ kind, fix: false, radius: null })], [`${kind}-fix-1`, Object.freeze({ kind, fix: true, radius: null })], [`${kind}-fix-1.15`, Object.freeze({ kind, fix: true, radius: RADIUS })]])));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

/** The arm's arena. TODAY wraps every jet as wrapJets does; FIX wraps only the jets that do not start on the beam, the same way, and leaves the beam's jets the plain fight's. */
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberPageBeamfix: no arm ${name}`);
    const b = BF.build(seed, S.kind, { scale: 2, gunners: "regular", fighterClass: "jet", seconds: SECONDS, bomberRadiusScale: S.radius }), bomber = b.arena.crafts[0];
    if (!S.fix) JL.wrapJets(b.arena);
    else b.arena.crafts.slice(1).forEach((c, i) => { if (b.scenario.fighters[i].kind !== "beam") c.pilot = JL.lineupPilot(JL.slidePilot(c.pilot, bomber), bomber, c); });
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
    const up = (a, b) => per[a].shotDown - per[b].shotDown, others = ["stern", "head-on", "mixed"], survivors = KINDS.reduce((s, k) => s + per[`${k}-fix-1.15`].fights - per[`${k}-fix-1.15`].shotDown, 0);
    return { per, valid, unflyable, fixSurvivors: survivors,
        r1: gate("beam-fix-1.15", "beam-today") ?? (up("beam-fix-1.15", "beam-today") >= 8 ? "THE FIX WINS THE PAGE'S BEAM" : "NOT SHOWN"),
        r2: gate("beam-fix-1.15", "beam-fix-1") ?? (up("beam-fix-1.15", "beam-fix-1") >= 8 ? "THE RADIUS IS NEEDED" : "NOT SHOWN"),
        r3: gate(...others.flatMap((k) => [`${k}-fix-1.15`, `${k}-today`])) ?? (others.every((k) => up(`${k}-fix-1.15`, `${k}-today`) >= -2) ? "NO OTHER START IS WORSE" : "NOT SHOWN"),
        r4: gate(...KINDS.map((k) => `${k}-fix-1.15`)) ?? (survivors >= 12 ? "THE PAGE STAYS TWO-SIDED" : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-page-beamfix", registered: "docs/BOMBER-PAGE-BEAMFIX.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
