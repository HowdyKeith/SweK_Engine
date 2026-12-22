// WebGLEngine/tools/ship/bomberDefaultFights.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PLAIN JET FIGHT, AS bomber.html FLIES IT, for the three rounds on the new jet default (docs/BOMBER-DEFAULT-GREEN.md, -BEAM.md, -COLLISIONS.md, registered before this code): brain/bomberFight.mjs
// build() with the jet class, three fighters, the parts trigger, 300 s, no wrapper; `jet` the setting ("fighting" the old jet, default the new); `spaced` sets each fighter's aimPart to
// tools/ship/bomberFighterSpacing.mjs AIM_PARTS. Every collision event a fighter is in is recorded with what it hit; the check is the scale-2 rounds' (jet-bomber collisions = bombers rammed, within one).
// The rounds' tools are tools/ship/bomberDefaultGreen.mjs, bomberDefaultBeam.mjs and bomberDefaultCollisions.mjs; this library's gate is tools/ship/bomberDefaultFights-selfcheck.mjs.
"use strict";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as FS from "./bomberFighterSpacing.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";

export const SECONDS = 300;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// jet: "pitch-level" -- 2026-12-22, when the default moved to "pitch-level-floor" (docs/BOMBER-FLOOR-CHECK.md), the rounds flown through this library had all flown "pitch-level"; it stays their default so they reproduce their records.
export function arenaOf(seed, { kind, scale, gunners, jet = "pitch-level", spaced = false, lineup = false }) {   // lineup: 2026-12-22 (docs/BOMBER-PAGE-JET.md), brain/bomberJetLineup.mjs wrapJets, as bomber.html flies its jets
    const b = BF.build(seed, kind, { bomberRadiusScale: null, fighterClass: "jet", jet, scale, gunners, seconds: SECONDS });
    if (spaced) b.arena.crafts.slice(1).forEach((c, i) => { c.aimPart = FS.AIM_PARTS[i]; });
    if (lineup) JL.wrapJets(b.arena);
    return b;
}
export function flyPlain(seed, cond) {
    const { arena } = arenaOf(seed, cond), b = arena.crafts[0], jets = arena.crafts.slice(1), ids = new Set(jets.map((c) => c.id)), hits = [];
    let downAt = null;
    while (!arena.done) { A.stepArena(arena); if (downAt === null && b.status !== "airborne") downAt = arena.t; for (const e of arena.events) if (e.type === "collision" && ids.has(e.craft)) hits.push({ jet: e.craft, hit: e.with === b.id ? "bomber" : "jet" }); }
    return { seed, bomberStatus: b.status, downAt, hits, fighters: jets.map((c) => ({ id: c.id, status: c.status, fired: c.gun.fired })) };
}
export function summarise(F) {
    const H = F.flatMap((f) => f.hits), js = F.flatMap((f) => f.fighters);
    return { of: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, rammed: F.filter((f) => f.bomberStatus === "collided").length, jetBomber: H.filter((h) => h.hit === "bomber").length,
        jetJet: H.filter((h) => h.hit === "jet").length, toGunners: js.filter((j) => j.status === "destroyed").length, collided: js.filter((j) => j.status === "collided").length,
        fired: js.reduce((s, j) => s + j.fired, 0), medDownAt: median(F.filter((f) => f.downAt !== null).map((f) => f.downAt)) };
}
export const checkOk = (S) => Math.abs(S.jetBomber - S.rammed) <= 1;
/** The green and beam rounds' four readings, NEW against OLD of one condition. */
export function oldNew(O, N, ok) {
    return { r1: !ok ? "VOID" : N.rammed <= O.rammed - 3 ? "THE NEW JET RAMS LESS" : "NOT SHOWN", r2: !ok ? "VOID" : N.shotDown >= 24 ? "GUNFIRE WINS" : "NOT SHOWN",
        r3: !ok ? "VOID" : N.shotDown + N.rammed <= O.shotDown + O.rammed - 6 ? "IT COSTS THE KILL" : "NOT SHOWN", r4: !ok ? "VOID" : N.toGunners >= O.toGunners + 12 ? "THE GUNNERS TAKE MORE JETS" : "NOT SHOWN" };
}
