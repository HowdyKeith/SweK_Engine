// WebGLEngine/tools/ship/bomberLineupNoslide.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PAGE'S LINE-UP WITHOUT THE SLIDE (registered first in docs/BOMBER-LINEUP-NOSLIDE.md, before this code). The page's jets at scale 2 as it is (the jet default, 300 s, regular gunners, three fighters) from the
// beam, behind and head-on: LINEUP as bomber.html flies them (JL.wrapJets: the line-up over the slide) and NOSLIDE (JL.lineupPilot over the jet's own pilot, no slide); seeds 8001-8032. Per fight the bomber's end
// and each jet's; per jet the time it is destroyed or collides; the height round's unflyable-arm rule. Writes brain/rig-results/bomber-lineup-noslide.json unread; --read reads it once.
// The gate is tools/ship/bomberLineupNoslide-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-lineup-noslide.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 8001 + i));
export const KINDS = Object.freeze(["beam", "stern", "head-on"]), SECONDS = 300;
export const ARM_SPECS = Object.freeze(Object.fromEntries(KINDS.flatMap((kind) => [[`${kind}-lineup`, Object.freeze({ kind, slide: true })], [`${kind}-noslide`, Object.freeze({ kind, slide: false })]])));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]), DEAD = Object.freeze(["destroyed", "collided"]);
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** The arm's arena: the page's jets; LINEUP is wrapJets, NOSLIDE the same line-up over each jet's own pilot. */
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberLineupNoslide: no arm ${name}`);
    const b = BF.build(seed, S.kind, { bomberRadiusScale: null, scale: 2, gunners: "regular", fighterClass: "jet", seconds: SECONDS }), bomber = b.arena.crafts[0];
    if (S.slide) JL.wrapJets(b.arena); else for (const c of b.arena.crafts.slice(1)) c.pilot = JL.lineupPilot(c.pilot, bomber, c);
    return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), b = arena.crafts[0], jets = arena.crafts.slice(1), died = new Map();
    while (!arena.done) { A.stepArena(arena); for (const c of jets) if (!died.has(c.id) && DEAD.includes(c.status)) died.set(c.id, Math.round(arena.t * 100) / 100); }
    return { seed, arm: name, bomberStatus: b.status, jets: jets.map((c) => ({ status: c.status, died: died.get(c.id) ?? null })) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.jets), ends = {}, lostBy = {};
        for (const f of F) ends[f.bomberStatus] = (ends[f.bomberStatus] || 0) + 1;
        for (const j of J) if (j.status !== "airborne") lostBy[j.status] = (lostBy[j.status] || 0) + 1;
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, bomberEnds: ends, fell: F.filter((f) => FELL.includes(f.bomberStatus)).length, jetsLost: J.filter((j) => j.status !== "airborne").length, lostBy,
            medDeathT: median(J.filter((j) => j.died !== null).map((j) => j.died)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT);
    const gate = (k) => (!valid ? "VOID" : unflyable.includes(`${k}-lineup`) || unflyable.includes(`${k}-noslide`) ? "VOID (UNFLYABLE)" : null), d = (k, key) => per[`${k}-noslide`][key] - per[`${k}-lineup`][key];
    const L = per["beam-lineup"].medDeathT, N = per["beam-noslide"].medDeathT;
    return { per, valid, unflyable,
        r1: gate("beam") ?? (d("beam", "shotDown") >= 8 ? "NO SLIDE WINS THE PAGE'S BEAM" : "NOT SHOWN"),
        r2: gate("beam") ?? (L !== null && N !== null && N >= 2 * L ? "WITHOUT THE SLIDE THEY OUTLIVE THE FIRST PASS" : "NOT SHOWN"),
        r3: gate("head-on") ?? (d("head-on", "shotDown") <= -4 || d("head-on", "jetsLost") >= 10 ? "THE SLIDE EARNS ITS PLACE HEAD-ON" : "NOT SHOWN"),
        r4: gate("stern") ?? (d("stern", "shotDown") >= -2 ? "THE STERN IS NO WORSE WITHOUT IT" : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-lineup-noslide", registered: "docs/BOMBER-LINEUP-NOSLIDE.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
