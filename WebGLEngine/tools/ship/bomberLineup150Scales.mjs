// WebGLEngine/tools/ship/bomberLineup150Scales.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE 150 m/s LINE-UP AT SCALES 2, 3 AND 4 (registered first in docs/BOMBER-LINEUP150-SCALES.md, before this code). No change to either rule: LINE-UP (120 m/s) and LINE-UP-150 from
// tools/ship/bomberReattackLineup.mjs and tools/ship/bomberReattackLineup150.mjs, imported, the arena given the scale. Gunners firing. Seeds 2801-2832. Per scale, checks (the re-attack happens, the rule
// flies, it lines up) and readings (second-pass fire, bombers shot down), LINE-UP-150 against LINE-UP. Writes brain/rig-results/bomber-lineup150-scales.json unread; --read reads it once.
// The gate is tools/ship/bomberLineup150Scales-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as JC from "./bomberJetClass.mjs";
import * as LU from "./bomberReattackLineup.mjs";
import * as L150 from "./bomberReattackLineup150.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-lineup150-scales.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 2801 + i));
export const SCALES = Object.freeze([2, 3, 4]), RULES = Object.freeze(["lineup", "lineup150"]);
export const ARMS = Object.freeze(SCALES.flatMap((s) => RULES.map((r) => `${r}/${s}`)));
export const BARS = LU.BARS;
export const parseArm = (arm) => { const [rule, s] = arm.split("/"); return { rule, scale: Number(s) }; };

export function armArena(seed, arm) { const { rule, scale } = parseArm(arm); return LU.armArena(seed, "lineup", rule === "lineup150" ? L150.LINEUP150 : LU.LINEUP, scale); }
export const flyArm = (seed, arm) => ({ ...JC.flyArm(seed, arm, armArena(seed, arm)), arm });

const GROUND = new Set(["crashed", "touchdown"]);
export function checksAt(fights, scale) {
    const all = fights.filter((f) => f.arm === `lineup150/${scale}`).flatMap((f) => f.fighters), left = all.filter((x) => x.leftAt !== null), again = left.filter((x) => x.extra.attacks >= 2).length;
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
            hitsAfterFirstReattack: Fs.reduce((s, f) => { const ts = f.fighters.map((x) => x.extra.takenAtSecond).filter((v) => v !== null); return s + (ts.length ? f.roundsHit - Math.min(...ts) : 0); }, 0) }];
    }));
}
export function reading(fights) {
    const per = report(fights), at = {};
    for (const s of SCALES) {
        const ck = checksAt(fights, s), B = per[`lineup/${s}`], S = per[`lineup150/${s}`], v = !(ck.happens && ck.flies && ck.linesUp);
        at[s] = { checks: ck, r1: v ? "VOID" : S.firedInReattack >= BARS.secondFire ? "ITS SECOND PASS FIRES" : "NOT SHOWN", r2: v ? "VOID" : S.shotDown >= B.shotDown + BARS.down ? "IT BRINGS THE BOMBER DOWN" : "NOT SHOWN" };
    }
    return { per, at };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: ${p.hits} rounds hit (${p.hitsAfterFirstReattack} after a first re-attack began), bombers shot down ${p.shotDown}, rammed ${p.rammed}; jets to the gunners ${p.toGunners}, flying ${p.flying}; re-attacks ${p.reattacks}, jets firing in a re-attack ${p.firedInReattack} (${p.roundsInReattacks} rounds)`); }
        for (const s of SCALES) { const c = r.at[s].checks; console.log(`SCALE ${s}: checks happens ${c.happens} (${c.again} of ${c.left}), flies ${c.flies} (${c.crashed} of ${c.jets}), lines up ${c.linesUp} (${c.lined} of ${c.handBacks}); READING 1: ${r.at[s].r1}; READING 2: ${r.at[s].r2}`); }
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberLineup150Scales: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberLineup150Scales.mjs", registered: "docs/BOMBER-LINEUP150-SCALES.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
