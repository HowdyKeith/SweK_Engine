// WebGLEngine/tools/ship/bomberScale4Rams.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FIRST-PASS RAMS AT SCALE 4 (registered first in docs/BOMBER-SCALE4-RAMS.md, before this code). LINE-UP-150 (tools/ship/bomberReattackLineup150.mjs) at scale 4, head-on, gunners firing,
// three arms: BASE; SCALED SLIDE (the slide's range and offset x the bomber's span over its span at scale 2 -- 700 m, 80 m); EARLY BREAK (the pursuit's break range x the same -- 600 m).
// Seeds 2901-2932. Checks per treatment (the re-attack happens, it lines up); readings against BASE (rams, bombers shot down by gunfire, bombers down in all).
// Writes brain/rig-results/bomber-scale4-rams.json unread; --read reads it once. The gate is tools/ship/bomberScale4Rams-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as JC from "./bomberJetClass.mjs";
import * as JS from "./bomberJetSlide.mjs";
import * as LU from "./bomberReattackLineup.mjs";
import * as L150 from "./bomberReattackLineup150.mjs";
import { GUIDE_JET } from "../../brain/jetFight.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-rams.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 2901 + i));
export const SCALE = 4, ARMS = Object.freeze(["base", "scaled-slide", "early-break"]);
export const BARS = Object.freeze({ rams: 6, gunfire: 24, kill: 6 });
/** The bomber's span at a scale over its span at scale 2: x2 at scale 4. */
export const spanRatio = (s) => BM.metresOf(s) / BM.metresOf(2);
export const SCALED_SLIDE = Object.freeze({ range: JS.SLIDE.range * spanRatio(SCALE), offset: JS.SLIDE.offset * spanRatio(SCALE) });
export const EARLY_BREAK = GUIDE_JET.breakRange * spanRatio(SCALE);

export function armArena(seed, arm) {
    const opts = arm === "scaled-slide" ? { slide: SCALED_SLIDE } : arm === "early-break" ? { breakRange: EARLY_BREAK } : {};
    return LU.armArena(seed, "lineup", L150.LINEUP150, SCALE, opts);
}
export const flyArm = (seed, arm) => ({ ...JC.flyArm(seed, arm, armArena(seed, arm)), arm });

export function report(fights, arms = ARMS) {   // arms: 2026-12-21, for docs/BOMBER-SCALE4-VERTICAL.md; the first is the baseline
    return Object.fromEntries(arms.map((a) => {
        const Fs = fights.filter((f) => f.arm === a), all = Fs.flatMap((f) => f.fighters), hb = all.flatMap((x) => x.extra.handBacks), left = all.filter((x) => x.leftAt !== null);
        const firstHits = Fs.reduce((s, f) => { const ts = f.fighters.map((x) => x.extra.takenAtSecond).filter((v) => v !== null); return s + (ts.length ? Math.min(...ts) : f.roundsHit); }, 0);
        return [a, { of: Fs.length, shotDown: Fs.filter((f) => f.bomberStatus === "destroyed").length, rammed: Fs.filter((f) => f.bomberStatus === "collided").length,
            hits: Fs.reduce((s, f) => s + f.roundsHit, 0), firstPassHits: firstHits, firstPassFired: all.reduce((s, x) => s + x.extra.firedPerAttack[0], 0),
            reattackFired: all.reduce((s, x) => s + x.extra.firedPerAttack.slice(1).reduce((u, n) => u + n, 0), 0), firedInReattack: all.filter((x) => x.extra.firedPerAttack.slice(1).some((n) => n > 0)).length,
            toGunners: all.filter((x) => x.status === "destroyed").length, flying: all.filter((x) => x.status === "airborne").length,
            left: left.length, again: left.filter((x) => x.extra.attacks >= 2).length, handBacks: hb.length, lined: hb.filter((h) => h.linedUp).length }];
    }));
}
export function reading(fights, arms = ARMS) {
    const per = report(fights, arms), B = per[arms[0]], out = { per };
    for (const a of arms.slice(1)) {
        const S = per[a], happens = S.left > 0 && S.again >= 0.5 * S.left, linesUp = S.handBacks > 0 && S.lined >= 0.5 * S.handBacks, v = !(happens && linesUp);
        out[a] = { checks: { happens, linesUp }, r1: v ? "VOID" : S.rammed <= B.rammed - BARS.rams ? "IT TAKES OUT THE RAMS" : "NOT SHOWN",
            r2: v ? "VOID" : S.shotDown >= BARS.gunfire ? "GUNFIRE STILL WINS" : "NOT SHOWN",
            r3: v ? "VOID" : S.shotDown + S.rammed <= B.shotDown + B.rammed - BARS.kill ? "IT COSTS THE KILL" : "NOT SHOWN" };
    }
    return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        for (const a of ARMS.slice(1)) console.log(`${a.toUpperCase()}: checks ${JSON.stringify(r[a].checks)}; READING 1 (rams): ${r[a].r1}; READING 2 (gunfire): ${r[a].r2}; READING 3 (the cost): ${r[a].r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberScale4Rams: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberScale4Rams.mjs", registered: "docs/BOMBER-SCALE4-RAMS.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
