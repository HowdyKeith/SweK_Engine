// WebGLEngine/tools/ship/bomberScaleToday.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE BOMBER'S SCALE UNDER TODAY'S DEFAULT (registered first in docs/BOMBER-SCALE-TODAY.md, before this code). Twelve arms of the default fight (parts trigger, regular gunners, firing, 300 s):
// {trainer, jet} x {head-on, stern} x {scale 2, 3, 4}, seeds 1801-1816; recorded by tools/ship/bomberJetClass.mjs's flyArm. Per arm THE BOMBER HOLDS (4 or fewer of 16 down), THE FIGHTERS WIN
// (12 or more) or CONTESTED. Writes brain/rig-results/bomber-scale-today.json unread; --read reads it once. The gate is tools/ship/bomberScaleToday-selfcheck.mjs (it flies no seed of the round).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import * as JC from "./bomberJetClass.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale-today.json");
export const SEEDS = Object.freeze(Array.from({ length: 16 }, (_, i) => 1801 + i));
export const CLASSES = Object.freeze(["trainer", "jet"]), KINDS = Object.freeze(["head-on", "stern"]), SCALES = Object.freeze([2, 3, 4]), SECONDS = 300;
export const ARMS = Object.freeze(CLASSES.flatMap((c) => KINDS.flatMap((k) => SCALES.map((s) => `${c}/${k}/${s}`))));
export const HOLDS = 4, WINS = 12;
export const parseArm = (arm) => { const [cls, kind, s] = arm.split("/"); return { cls, kind, scale: Number(s) }; };

export function armArena(seed, arm) {
    const { cls, kind, scale } = parseArm(arm), b = BF.build(seed, kind, { bomberRadiusScale: null, fighterClass: cls, jet: "fighting", scale, gunners: "regular", seconds: SECONDS });
    if (b.partsTrigger !== true) throw new Error("bomberScaleToday: the registered fight flies the parts trigger, the default");
    return b;
}
export const flyArm = (seed, arm) => ({ ...JC.flyArm(seed, arm, armArena(seed, arm)), arm });
export const verdictOf = (down) => (down <= HOLDS ? "THE BOMBER HOLDS" : down >= WINS ? "THE FIGHTERS WIN" : "CONTESTED");

export function reading(fights) {
    const per = Object.fromEntries(ARMS.map((a) => {
        const F = fights.filter((f) => f.arm === a), all = F.flatMap((f) => f.fighters), shot = F.filter((f) => f.bomberStatus === "destroyed").length, rammed = F.filter((f) => f.bomberStatus === "collided").length;
        return [a, { of: F.length, down: shot + rammed, shotDown: shot, rammed, fightsWithHit: F.filter((f) => f.roundsHit > 0).length, toGunners: all.filter((x) => x.status === "destroyed").length,
            collided: all.filter((x) => x.status === "collided").length, toGround: all.filter((x) => x.status === "crashed" || x.status === "touchdown").length, verdict: verdictOf(shot + rammed) }];
    }));
    const balanced = Object.fromEntries(CLASSES.flatMap((c) => KINDS.map((k) => [`${c}/${k}`, SCALES.filter((s) => per[`${c}/${k}/${s}`].verdict === "CONTESTED")])));
    return { per, balanced };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a.padEnd(18)} down ${String(p.down).padStart(2)}/${p.of} (shot ${p.shotDown}, rammed ${p.rammed}), hit in ${p.fightsWithHit}, to the gunners ${p.toGunners}, collided ${p.collided}, ground ${p.toGround}: ${p.verdict}`); }
        for (const [k, v] of Object.entries(r.balanced)) console.log(`balanced scale, ${k}: ${v.length ? v.join(", ") : "none"}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberScaleToday: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberScaleToday.mjs", registered: "docs/BOMBER-SCALE-TODAY.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
