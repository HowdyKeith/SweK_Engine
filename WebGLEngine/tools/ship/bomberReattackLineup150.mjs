// WebGLEngine/tools/ship/bomberReattackLineup150.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE LINE-UP FLOWN AT THE GUN'S SPEED (registered first in docs/BOMBER-REATTACK-LINEUP150.md, before this code). ONE change to the line-up round's rule (tools/ship/bomberReattackLineup.mjs, imported):
// the LINE-UP phase at 150 m/s, not 120 -- the speed the jet's gun is boresighted for. Arms {lineup, lineup150} x {firing, silent}, seeds 2701-2732. Checks and readings as the line-up round's, with
// LINE-UP-150 against LINE-UP. Writes brain/rig-results/bomber-reattack-lineup150.json unread; --read reads it once. The gate is tools/ship/bomberReattackLineup150-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as JC from "./bomberJetClass.mjs";
import * as LU from "./bomberReattackLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-reattack-lineup150.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 2701 + i));
export const ARMS = Object.freeze(["lineup", "lineup150", "silent+lineup", "silent+lineup150"]);
export const LINEUP150 = Object.freeze({ ...LU.LINEUP, speed: 150 });
export const BARS = LU.BARS;

/** An arm's arena: the line-up round's, at 150 m/s in the LINE-UP-150 arms. */
export function armArena(seed, arm) { const silent = arm.startsWith("silent+"); return LU.armArena(seed, (silent ? "silent+" : "") + "lineup", arm.endsWith("150") ? LINEUP150 : LU.LINEUP); }
export const flyArm = (seed, arm) => ({ ...JC.flyArm(seed, arm, armArena(seed, arm)), arm });

const GROUND = new Set(["crashed", "touchdown"]);
export function checks(fights) {
    const all = fights.filter((f) => f.arm === "silent+lineup150").flatMap((f) => f.fighters), left = all.filter((x) => x.leftAt !== null), again = left.filter((x) => x.extra.attacks >= 2).length;
    const bad = all.filter((x) => GROUND.has(x.status) || (x.status === "collided" && x.collidedWith === "bomber")).length, hb = all.flatMap((x) => x.extra.handBacks), lined = hb.filter((h) => h.linedUp).length;
    return { left: left.length, again, crashed: bad, jets: all.length, handBacks: hb.length, lined,
        happens: left.length > 0 && again >= 0.5 * left.length, flies: all.length > 0 && bad < 0.25 * all.length, linesUp: hb.length > 0 && lined >= 0.5 * hb.length };
}
export function report(fights) {
    return Object.fromEntries(ARMS.map((a) => {
        const Fs = fights.filter((f) => f.arm === a), all = Fs.flatMap((f) => f.fighters);
        return [a, { of: Fs.length, hits: Fs.reduce((s, f) => s + f.roundsHit, 0), shotDown: Fs.filter((f) => f.bomberStatus === "destroyed").length, rammed: Fs.filter((f) => f.bomberStatus === "collided").length,
            toGunners: all.filter((x) => x.status === "destroyed").length, flying: all.filter((x) => x.status === "airborne").length, reattacks: all.reduce((s, x) => s + (x.extra.attacks - 1), 0),
            firedInReattack: all.filter((x) => x.extra.firedPerAttack.slice(1).some((n) => n > 0)).length, roundsInReattacks: all.reduce((s, x) => s + x.extra.firedPerAttack.slice(1).reduce((u, n) => u + n, 0), 0),
            hitsAfterFirstReattack: Fs.reduce((s, f) => { const ts = f.fighters.map((x) => x.extra.takenAtSecond).filter((v) => v !== null); return s + (ts.length ? f.roundsHit - Math.min(...ts) : 0); }, 0),
            linedUp: all.flatMap((x) => x.extra.handBacks).filter((h) => h.linedUp).length, handBacks: all.flatMap((x) => x.extra.handBacks).length }];
    }));
}
export function reading(fights) {
    const per = report(fights), ck = checks(fights), B = per.lineup, S = per.lineup150, v = !(ck.happens && ck.flies && ck.linesUp);
    return { per, checks: ck,
        r1: v ? "VOID" : S.firedInReattack >= BARS.secondFire ? "ITS SECOND PASS FIRES" : "NOT SHOWN",
        r2: v ? "VOID" : S.shotDown >= B.shotDown + BARS.down ? "IT BRINGS THE BOMBER DOWN" : "NOT SHOWN",
        r3: v ? "VOID" : S.toGunners >= B.toGunners + BARS.costs ? "IT COSTS JETS" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights), c = r.checks;
        console.log(`check 1, the re-attack happens: ${c.happens ? "yes" : "NO -- VOID"} (${c.again} of ${c.left}); check 2, the rule flies: ${c.flies ? "yes" : "NO -- VOID"} (${c.crashed} of ${c.jets}); check 3, it lines up: ${c.linesUp ? "yes" : "NO -- VOID"} (${c.lined} of ${c.handBacks})`);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: ${p.hits} rounds hit (${p.hitsAfterFirstReattack} after a first re-attack began), bombers shot down ${p.shotDown}, rammed ${p.rammed}; jets to the gunners ${p.toGunners}, flying ${p.flying}; re-attacks ${p.reattacks} (${p.linedUp} of ${p.handBacks} lined up), jets firing in a re-attack ${p.firedInReattack} (${p.roundsInReattacks} rounds)`); }
        console.log(`READING 1 (the second pass): ${r.r1}`); console.log(`READING 2 (the bomber): ${r.r2}`); console.log(`READING 3 (the cost): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberReattackLineup150: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberReattackLineup150.mjs", registered: "docs/BOMBER-REATTACK-LINEUP150.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
