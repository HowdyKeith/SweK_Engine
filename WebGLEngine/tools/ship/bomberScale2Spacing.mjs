// WebGLEngine/tools/ship/bomberScale2Spacing.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// SPACING THE THREE JETS AT SCALE 2 (registered first in docs/BOMBER-SCALE2-SPACING.md, before this code). SPACED: each fighter's aimPart is tools/ship/bomberFighterSpacing.mjs AIM_PARTS
// (centre, left wing tip, right wing tip), set on the crafts before the fight. The reach round's scale-2 arena (tools/ship/bomberPitchGainReach.mjs); arms BASE-S2, PITCH-S2 and each SPACED;
// seeds 5101-5132. Every collision event a jet is in is recorded with what it hit, as the scale-2 rams round did; CHECK: jet-bomber collisions against bombers rammed, within one, per arm.
// Writes brain/rig-results/bomber-scale2-spacing.json unread; --read reads it once. The gate is tools/ship/bomberScale2Spacing-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as FS from "./bomberFighterSpacing.mjs";
import * as PR from "./bomberPitchGainReach.mjs";
import * as S4 from "./bomberScale4Rams.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale2-spacing.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 5101 + i));
export const ARMS = Object.freeze(["base-s2", "pitch-s2", "base-s2-spaced", "pitch-s2-spaced"]);
export const BARS = Object.freeze({ jetJetFewer: 4, rams: 3, gunfire: S4.BARS.gunfire, kill: S4.BARS.kill });

export function armArena(seed, arm) {
    const out = PR.armArena(seed, arm.replace("-spaced", ""));
    if (arm.endsWith("-spaced")) out.arena.crafts.slice(1).forEach((c, i) => { c.aimPart = FS.AIM_PARTS[i]; });
    return out;
}
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), ids = new Set(jets.map((c) => c.id)), hits = [];
    while (!arena.done) { A.stepArena(arena); for (const e of arena.events) if (e.type === "collision" && ids.has(e.craft)) hits.push({ jet: e.craft, hit: e.with === b.id ? "bomber" : "jet" }); }
    return { seed, arm, bomberStatus: b.status, hits, fighters: jets.map((c) => ({ id: c.id, status: c.status, aimPart: c.aimPart, firedPerAttack: c.extra().firedPerAttack })) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), H = F.flatMap((f) => f.hits), js = F.flatMap((f) => f.fighters);
        per[a] = { shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, rammed: F.filter((f) => f.bomberStatus === "collided").length,
            jetBomber: H.filter((h) => h.hit === "bomber").length, jetJet: H.filter((h) => h.hit === "jet").length, toGunners: js.filter((j) => j.status === "destroyed").length,
            collided: js.filter((j) => j.status === "collided").length, firstPassFired: js.reduce((s, j) => s + j.firedPerAttack[0], 0), reattackFired: js.reduce((s, j) => s + j.firedPerAttack.slice(1).reduce((u, n) => u + n, 0), 0) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), ok = ARMS.every((a) => Math.abs(per[a].jetBomber - per[a].rammed) <= 1), out = { per, valid: ok };
    for (const g of ["pitch", "base"]) {
        const P = per[`${g}-s2`], X = per[`${g}-s2-spaced`];
        out[g] = { r1: !ok ? "VOID" : X.jetJet <= 0.5 * P.jetJet && X.jetJet <= P.jetJet - BARS.jetJetFewer ? "SPACING CUTS THE JET COLLISIONS" : "NOT SHOWN",
            r2: !ok ? "VOID" : X.rammed <= P.rammed - BARS.rams ? "SPACING TAKES OUT THE RAMS" : "NOT SHOWN",
            r3: !ok ? "VOID" : X.shotDown >= BARS.gunfire ? "GUNFIRE STILL WINS" : "NOT SHOWN",
            r4: !ok ? "VOID" : X.shotDown + X.rammed <= P.shotDown + P.rammed - BARS.kill ? "IT COSTS THE KILL" : "NOT SHOWN" };
    }
    return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        console.log(`CHECK (bomber collisions = bombers rammed, within one): ${r.valid}`);
        for (const g of ["pitch", "base"]) console.log(`${g.toUpperCase()} SPACED: R1 (jets on jets): ${r[g].r1}; R2 (rams): ${r[g].r2}; R3 (gunfire): ${r[g].r3}; R4 (the cost): ${r[g].r4}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale2-spacing", registered: "docs/BOMBER-SCALE2-SPACING.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
