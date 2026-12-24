// WebGLEngine/tools/ship/bomberPageScales.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PAGE'S NEW JET SETUP AT SCALES 3 AND 4 (registered first in docs/BOMBER-PAGE-SCALES.md, before this code). The page's jet fight (the jet default, 300 s, regular gunners, three fighters) at scales 3 and 4
// from the beam, behind, head-on and mixed: OLD (bomberRadiusScale null, JL.wrapJets), NEW (no radius option -- radii as they were at these scales -- then JL.wrapPage by each jet's start) and NEW-1.15
// (as NEW with bomberRadiusScale 1.15); seeds 8501-8532. Per fight the bomber's end and each jet's; the height round's unflyable-arm rule.
// Writes brain/rig-results/bomber-page-scales.json unread; --read reads it once. The gate is tools/ship/bomberPageScales-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-page-scales.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 8501 + i));
export const SCALES = Object.freeze([3, 4]), KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]), SECONDS = 300, RADIUS = 1.15;
export const ARM_SPECS = Object.freeze(Object.fromEntries(SCALES.flatMap((scale) => KINDS.flatMap((kind) => [["old", "old", null], ["new", "new", undefined], ["new-1.15", "new", RADIUS]].map(([t, page, radius]) => [`s${scale}-${kind}-${t}`, Object.freeze({ scale, kind, page, radius })])))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

/** The arm's arena. OLD is the page as it was; NEW is what the page would build at that scale; NEW-1.15 adds the radius. */
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberPageScales: no arm ${name}`);
    const opts = { scale: S.scale, gunners: "regular", fighterClass: "jet", seconds: SECONDS, ...(S.radius === undefined ? {} : { bomberRadiusScale: S.radius }) };
    const b = BF.build(seed, S.kind, opts);
    if (S.page === "new") JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); else JL.wrapJets(b.arena);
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
    const d = (s, k, t) => per[`s${s}-${k}-${t}`].shotDown, others = ["stern", "head-on", "mixed"], out = { per, valid, unflyable, newSurvivors: {} };
    for (const s of SCALES) {
        const a = (k, t) => `s${s}-${k}-${t}`;
        out.newSurvivors[s] = KINDS.reduce((n, k) => n + (per[a(k, "new")].bomberEnds.airborne || 0), 0);
        out[`r1@${s}`] = gate(a("beam", "new"), a("beam", "old")) ?? (d(s, "beam", "new") - d(s, "beam", "old") >= 8 ? `THE NEW PAGE WINS MORE BEAMS AT ${s}` : "NOT SHOWN");
        out[`r2@${s}`] = gate(a("beam", "new-1.15"), a("beam", "new")) ?? (d(s, "beam", "new-1.15") - d(s, "beam", "new") >= 8 ? `THE RADIUS IS NEEDED AT ${s}` : "NOT SHOWN");
        out[`r3@${s}`] = gate(...others.flatMap((k) => [a(k, "new"), a(k, "old")])) ?? (others.every((k) => d(s, k, "new") - d(s, k, "old") >= -2) ? `NO START IS WORSE AT ${s}` : "NOT SHOWN");
        out[`r4@${s}`] = gate(...KINDS.map((k) => a(k, "new"))) ?? (out.newSurvivors[s] >= 12 ? `THE NEW PAGE STAYS TWO-SIDED AT ${s}` : "NOT SHOWN");
    }
    return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-page-scales", registered: "docs/BOMBER-PAGE-SCALES.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
