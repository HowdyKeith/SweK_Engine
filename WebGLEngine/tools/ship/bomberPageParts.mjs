// WebGLEngine/tools/ship/bomberPageParts.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHICH OF THE THREE CHANGES MAKES THE PAGE ONE-SIDED (registered first in docs/BOMBER-PAGE-PARTS.md, before this code). The page's jet fight at scale 2 (the jet default, 300 s, regular gunners, three fighters)
// from the beam, behind, head-on and mixed: OLD (radii null, wrapJets), +RADIUS (1.15, wrapJets), +NOSLIDE (null, lineupPilot alone on every jet), +BEAMOFF (null, the line-up over the slide on every jet not
// starting on the beam), NEW-1.0 (null, wrapPage) and NEW (no radius option, wrapPage); seeds 8801-8832. Per fight the bomber's end and each jet's; the height round's unflyable-arm rule.
// Writes brain/rig-results/bomber-page-parts.json unread; --read reads it once. The gate is tools/ship/bomberPageParts-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-page-parts.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 8801 + i));
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]), SECONDS = 300, RADIUS = 1.15;
export const SETUPS = Object.freeze({ old: { radius: null, wrap: "jets" }, radius: { radius: RADIUS, wrap: "jets" }, noslide: { radius: null, wrap: "noslide" }, beamoff: { radius: null, wrap: "beamoff" }, "new-1": { radius: null, wrap: "page" }, new: { radius: undefined, wrap: "page" } });
export const SINGLES = Object.freeze(["radius", "noslide", "beamoff"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

/** The arm's arena: the old page with one change, or the new page with or without its radius. */
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberPageParts: no arm ${name}`);
    const b = BF.build(seed, S.kind, { scale: 2, gunners: "regular", fighterClass: "jet", seconds: SECONDS, ...(S.radius === undefined ? {} : { bomberRadiusScale: S.radius }) }), bomber = b.arena.crafts[0], kinds = b.scenario.fighters.map((q) => q.kind);
    if (S.wrap === "jets") JL.wrapJets(b.arena);
    else if (S.wrap === "page") JL.wrapPage(b.arena, kinds);
    else if (S.wrap === "noslide") b.arena.crafts.slice(1).forEach((c) => { c.pilot = JL.lineupPilot(c.pilot, bomber, c); });
    else b.arena.crafts.slice(1).forEach((c, i) => { if (kinds[i] !== "beam") c.pilot = JL.lineupPilot(JL.slidePilot(c.pilot, bomber), bomber, c); });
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
    const arms = (s) => KINDS.map((k) => `${s}-${k}`), downs = (s) => arms(s).reduce((n, a) => n + per[a].shotDown, 0), gain = Object.fromEntries([...SINGLES, "new-1", "new"].map((s) => [s, downs(s) - downs("old")]));
    const G = gain.new, top = SINGLES.reduce((b, s) => (gain[s] > gain[b] ? s : b), SINGLES[0]), beamWins = SINGLES.filter((s) => per[`${s}-beam`].shotDown - per["old-beam"].shotDown >= 8);
    const new1Survivors = arms("new-1").reduce((n, a) => n + (per[a].bomberEnds.airborne || 0), 0), ALL = ["old", ...SINGLES, "new"].flatMap(arms);
    return { per, valid, unflyable, gain, new1Survivors,
        r1: gate(...ALL) ?? (G <= 0 ? "VOID" : gain[top] >= G / 2 ? `ONE CHANGE CARRIES IT: ${top}` : "NO ONE CHANGE CARRIES IT"),
        r2: gate("old-beam", ...SINGLES.map((s) => `${s}-beam`)) ?? (beamWins.length ? beamWins.map((s) => `${s} ALONE WINS THE BEAM`).join("; ") : "NO CHANGE ALONE WINS THE BEAM"),
        r3: gate(...arms("new-1")) ?? (new1Survivors >= 12 ? "WITHOUT THE RADIUS IT IS TWO-SIDED" : "NOT SHOWN"),
        r4: gate("new-1-beam", "new-beam") ?? (per["new-beam"].shotDown - per["new-1-beam"].shotDown >= 8 ? "WITHOUT THE RADIUS THE BEAM IS LOST" : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-page-parts", registered: "docs/BOMBER-PAGE-PARTS.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
