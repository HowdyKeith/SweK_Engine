// WebGLEngine/tools/ship/bomberScale2LevelBreak.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A BREAK THAT PICKS A SIDE WHEN THE JET IS LEVEL WITH THE BOMBER, AT SCALE 2 (registered first in docs/BOMBER-SCALE2-LEVELBREAK.md, before this code). LEVEL BREAK: on every tick the pursuit's own
// break test fires (recomputed as tools/ship/bomberScale4ClimbBreak.mjs does) and the jet is within 3 m of the bomber's centre height, the pilot is given the same target with altitude = its own +
// the guide's breakClimb; every other tick untouched; every attack. Arms PITCH-S2 (the reach round's), PITCH-S2 LEVEL, PITCH-S2 SPACED LEVEL (with tools/ship/bomberFighterSpacing.mjs AIM_PARTS);
// seeds 5201-5232. Collisions recorded as the scale-2 rounds did; CHECK: jet-bomber collisions against bombers rammed, within one, per arm.
// Writes brain/rig-results/bomber-scale2-levelbreak.json unread; --read reads it once. The gate is tools/ship/bomberScale2LevelBreak-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as CB from "./bomberScale4ClimbBreak.mjs";
import * as FS from "./bomberFighterSpacing.mjs";
import * as PR from "./bomberPitchGainReach.mjs";
import * as SP2 from "./bomberScale2Spacing.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale2-levelbreak.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 5201 + i));
export const ARMS = Object.freeze(["pitch-s2", "pitch-s2-level", "pitch-s2-spaced-level"]);
export const BAND_M = 3;

/** LEVEL BREAK over craft's pilot; counts changed targets on craft.levelChanged. */
export function levelPilot(inner, bomber, craft) {
    craft.levelChanged = 0;
    return (state, target, wind) => {
        if (bomber.status === "airborne" && Math.abs(state.pos[2] - bomber.state.pos[2]) <= BAND_M && D.pursuit(state, CB.aimState(craft, bomber), craft.spec, craft.guide).breaking) {
            const alt = state.pos[2] + craft.guide.breakClimb; if (target.altitude !== alt) craft.levelChanged++;
            return inner(state, { ...target, altitude: alt }, wind);
        }
        return inner(state, target, wind);
    };
}
export function armArena(seed, arm) {
    const out = PR.armArena(seed, "pitch-s2"), b = out.arena.crafts[0];
    out.arena.crafts.slice(1).forEach((c, i) => { if (arm.includes("spaced")) c.aimPart = FS.AIM_PARTS[i]; if (arm.endsWith("level")) c.pilot = levelPilot(c.pilot, b, c); });
    return out;
}
export function flyArm(seed, arm) {
    const { arena } = armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), ids = new Set(jets.map((c) => c.id)), hits = [];
    while (!arena.done) { A.stepArena(arena); for (const e of arena.events) if (e.type === "collision" && ids.has(e.craft)) hits.push({ jet: e.craft, hit: e.with === b.id ? "bomber" : "jet" }); }
    return { seed, arm, bomberStatus: b.status, hits, levelChanged: jets.reduce((s, c) => s + (c.levelChanged ?? 0), 0), fighters: jets.map((c) => ({ id: c.id, status: c.status, aimPart: c.aimPart, firedPerAttack: c.extra().firedPerAttack })) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), H = F.flatMap((f) => f.hits), js = F.flatMap((f) => f.fighters);
        per[a] = { shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, rammed: F.filter((f) => f.bomberStatus === "collided").length, jetBomber: H.filter((h) => h.hit === "bomber").length,
            jetJet: H.filter((h) => h.hit === "jet").length, toGunners: js.filter((j) => j.status === "destroyed").length, collided: js.filter((j) => j.status === "collided").length,
            firstPassFired: js.reduce((s, j) => s + j.firedPerAttack[0], 0), reattackFired: js.reduce((s, j) => s + j.firedPerAttack.slice(1).reduce((u, n) => u + n, 0), 0), levelChanged: F.reduce((s, f) => s + f.levelChanged, 0) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), P = per["pitch-s2"], ok = ARMS.every((a) => Math.abs(per[a].jetBomber - per[a].rammed) <= 1), out = { per, valid: ok };
    for (const a of ARMS.slice(1)) { const X = per[a];
        out[a] = { r1: !ok ? "VOID" : X.rammed <= P.rammed - SP2.BARS.rams ? "THE LEVEL BREAK TAKES OUT THE RAMS" : "NOT SHOWN", r2: !ok ? "VOID" : X.shotDown >= SP2.BARS.gunfire ? "GUNFIRE STILL WINS" : "NOT SHOWN",
            r3: !ok ? "VOID" : X.shotDown + X.rammed <= P.shotDown + P.rammed - SP2.BARS.kill ? "IT COSTS THE KILL" : "NOT SHOWN" }; }
    const S = per["pitch-s2-spaced-level"];
    out["pitch-s2-spaced-level"].r4 = !ok ? "VOID" : S.jetJet <= 0.5 * P.jetJet && S.jetJet <= P.jetJet - SP2.BARS.jetJetFewer ? "THE JET COLLISIONS FALL" : "NOT SHOWN";
    return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        console.log(`CHECK (bomber collisions = bombers rammed, within one): ${r.valid}`);
        for (const a of ARMS.slice(1)) console.log(`${a.toUpperCase()}: R1 (rams): ${r[a].r1}; R2 (gunfire): ${r[a].r2}; R3 (the cost): ${r[a].r3}${r[a].r4 ? `; R4 (jets on jets): ${r[a].r4}` : ""}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale2-levelbreak", registered: "docs/BOMBER-SCALE2-LEVELBREAK.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
