// WebGLEngine/tools/ship/bomberDefaultScale.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PAGE'S DEFAULT SCALE, MEASURED FOR BOTH FIGHTER CLASSES (registered first in docs/BOMBER-DEFAULT-SCALE.md, before this code; backlog bomber-default-scale). The page's fight at scales 2, 3 and 4, regular
// gunners, three fighters, from the beam, behind, head-on and mixed: JET as the page builds it (the jet default, 300 s, no radius option, JL.wrapPage by each jet's start) and TRAINER as the page builds it (the
// trainer class, BF.SECONDS, no wrapping, BF.build's default pilots); seeds 8701-8732. Per fight the bomber's end and each fighter's; the height round's unflyable-arm rule.
// Writes brain/rig-results/bomber-default-scale.json unread; --read reads it once. The gate is tools/ship/bomberDefaultScale-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-default-scale.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 8701 + i));
export const SCALES = Object.freeze([2, 3, 4]), CLASSES = Object.freeze(["jet", "trainer"]), KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]), JET_SECONDS = 300;
export const ARM_SPECS = Object.freeze(Object.fromEntries(SCALES.flatMap((scale) => CLASSES.flatMap((fc) => KINDS.map((kind) => [`s${scale}-${fc}-${kind}`, Object.freeze({ scale, fc, kind })])))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

/** The arm's arena: the page's build for that class, at that scale. */
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberDefaultScale: no arm ${name}`);
    const b = BF.build(seed, S.kind, { scale: S.scale, gunners: "regular", fighterClass: S.fc, ...(S.fc === "jet" ? { seconds: JET_SECONDS } : {}) });
    if (S.fc === "jet") JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind));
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
    const arms = (s, fc) => KINDS.map((k) => `s${s}-${fc}-${k}`), downs = (s, fc) => arms(s, fc).reduce((n, a) => n + per[a].shotDown, 0), out = { per, valid, unflyable, jetSurvivors: {}, trainerDowns: {}, jetDowns: {} };
    for (const s of SCALES) {
        out.jetDowns[s] = downs(s, "jet"); out.jetSurvivors[s] = arms(s, "jet").reduce((n, a) => n + (per[a].bomberEnds.airborne || 0), 0); out.trainerDowns[s] = downs(s, "trainer");
        out[`serves@${s}`] = gate(...arms(s, "jet"), ...arms(s, "trainer")) ?? (out.jetSurvivors[s] >= 12 && out.trainerDowns[s] >= 4 ? `SCALE ${s} SERVES BOTH` : "NOT SHOWN");
    }
    out.r4 = gate(...SCALES.flatMap((s) => arms(s, "jet"))) ?? (SCALES.every((s) => out.jetDowns[s] >= 64) ? "THE JETS WIN AT EVERY SCALE" : "NOT SHOWN");
    return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-default-scale", registered: "docs/BOMBER-DEFAULT-SCALE.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
