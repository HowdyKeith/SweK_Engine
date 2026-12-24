// WebGLEngine/tools/ship/bomberLineupReattack.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHETHER THE LINE-UP'S RE-ATTACK LOSES THE PAGE'S BEAM, A DIAGNOSTIC (registered first in docs/BOMBER-LINEUP-REATTACK.md, before this code). NO CHANGE TO THE FIGHT: the beam start at scale 2 as it is, the jet
// default, 300 s, regular gunners, three fighters; REATTACK (the line-up with no slide, as tools/ship/bomberPagePair.mjs builds NOSLIDE) and PLAIN (as tools/ship/bomberRadiusSweep.mjs builds it), at radii x 1.15
// (read) and as they are (reported); seeds 8201-8232. Per jet the rounds fired and its end; for the re-attack arms the line-up leg on each tick the jet and the bomber fly; per fight the bomber's end; the height
// round's unflyable-arm rule. Writes brain/rig-results/bomber-lineup-reattack.json unread; --read reads it once. The gate is tools/ship/bomberLineupReattack-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as RS from "./bomberRadiusSweep.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-lineup-reattack.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 8201 + i));
export const ARM_SPECS = Object.freeze({ "reattack-1.15": Object.freeze({ reattack: true, radius: 1.15 }), "plain-1.15": Object.freeze({ reattack: false, radius: 1.15 }),
    "reattack-1": Object.freeze({ reattack: true, radius: 1 }), "plain-1": Object.freeze({ reattack: false, radius: 1 }) });
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const SECONDS = 300, LEGS = Object.freeze(["attack", "extend", "lineup"]), UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberLineupReattack: no arm ${name}`);
    if (!S.reattack) return RS.armArena(seed, `beam-${S.radius}`);
    const b = BF.build(seed, "beam", { scale: 2, gunners: "regular", fighterClass: "jet", seconds: SECONDS, bomberRadiusScale: S.radius === 1 ? null : S.radius }), bomber = b.arena.crafts[0];
    for (const c of b.arena.crafts.slice(1)) c.pilot = JL.lineupPilot(c.pilot, bomber, c);
    return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), b = arena.crafts[0], jets = arena.crafts.slice(1), legs = new Map(jets.map((c) => [c.id, { attack: 0, extend: 0, lineup: 0 }]));
    while (!arena.done) {
        if (b.status === "airborne") for (const c of jets) if (c.status === "airborne" && c.reattackMode) legs.get(c.id)[c.reattackMode()]++;
        A.stepArena(arena);
    }
    return { seed, arm: name, bomberStatus: b.status, jets: jets.map((c) => ({ status: c.status, fired: c.gun.fired, legs: legs.get(c.id) })) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.jets), ends = {}, lostBy = {}, legT = { attack: 0, extend: 0, lineup: 0 };
        for (const f of F) ends[f.bomberStatus] = (ends[f.bomberStatus] || 0) + 1;
        for (const j of J) { if (j.status !== "airborne") lostBy[j.status] = (lostBy[j.status] || 0) + 1; for (const l of LEGS) legT[l] += j.legs[l]; }
        const tot = LEGS.reduce((s, l) => s + legT[l], 0);
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, bomberEnds: ends, fell: F.filter((f) => FELL.includes(f.bomberStatus)).length, jetsLost: J.filter((j) => j.status !== "airborne").length, lostBy,
            fired: J.reduce((s, j) => s + j.fired, 0), legShare: tot ? Object.fromEntries(LEGS.map((l) => [l, Math.round(legT[l] / tot * 1e4) / 1e4])) : null };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), R = per["reattack-1.15"], P = per["plain-1.15"];
    const gate = !valid ? "VOID" : unflyable.includes("reattack-1.15") || unflyable.includes("plain-1.15") ? "VOID (UNFLYABLE)" : null;
    return { per, valid, unflyable,
        r1: gate ?? (P.shotDown - R.shotDown >= 8 ? "THE RE-ATTACK LOSES THE BEAM" : "NOT SHOWN"),
        r2: gate ?? (P.jetsLost - R.jetsLost >= 10 ? "THE RE-ATTACK KEEPS JETS ALIVE" : "NOT SHOWN"),
        r3: gate ?? (R.legShare && R.legShare.extend + R.legShare.lineup >= 0.5 ? "THE RE-ATTACK TAKES THEM AWAY" : "NOT SHOWN"),
        r4: gate ?? (R.fired <= 0.5 * P.fired ? "THEY FIRE LESS UNDER IT" : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-lineup-reattack", registered: "docs/BOMBER-LINEUP-REATTACK.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
