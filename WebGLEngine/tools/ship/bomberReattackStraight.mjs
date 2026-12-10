// WebGLEngine/tools/ship/bomberReattackStraight.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A RE-ATTACK FROM NEARLY DEAD AHEAD (registered first in docs/BOMBER-REATTACK-STRAIGHT.md, before this code). The re-attack round's rule (tools/ship/bomberJetReattack.mjs, imported) with ONE
// change in the STRAIGHT arms: extend to 5,500 m ahead and 500 m aside, turn in at 5,000 m ahead (about 5.7 degrees off the nose) instead of 3,500 / 1,500 / 3,000. Arms {reattack,
// reattack-straight} x {firing, SILENT}, seeds 2101-2132. Writes brain/rig-results/bomber-reattack-straight.json unread; --read reads it once. The gate is tools/ship/bomberReattackStraight-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as JC from "./bomberJetClass.mjs";
import * as RA from "./bomberJetReattack.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-reattack-straight.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 2101 + i));
export const STRAIGHT = Object.freeze({ ahead: 5500, side: 500, turnIn: 5000 });
export const ARMS = Object.freeze(["reattack", "reattack-straight", "silent+reattack", "silent+reattack-straight"]);
export const BARS = Object.freeze({ secondFire: 10, down: 6, costs: 8 });
/** An arm's arena: the re-attack round's SLIDE+REATTACK, with the STRAIGHT geometry in the straight arms. */
export function armArena(seed, arm) { return RA.armArena(seed, (arm.startsWith("silent+") ? "silent+" : "") + "slide+reattack", arm.endsWith("straight") ? STRAIGHT : RA.GEOMETRY); }
export const flyArm = (seed, arm) => ({ ...JC.flyArm(seed, arm, armArena(seed, arm)), arm });

const GROUND = new Set(["crashed", "touchdown"]);
export function checks(fights) {
    const all = fights.filter((f) => f.arm === "silent+reattack-straight").flatMap((f) => f.fighters), left = all.filter((x) => x.leftAt !== null), again = left.filter((x) => x.extra.attacks >= 2).length;
    const bad = all.filter((x) => GROUND.has(x.status) || (x.status === "collided" && x.collidedWith === "bomber")).length;
    return { left: left.length, again, crashed: bad, jets: all.length, happens: left.length > 0 && again >= 0.5 * left.length, flies: all.length > 0 && bad < 0.25 * all.length };
}
export function report(fights) {
    return Object.fromEntries(ARMS.map((a) => {
        const F = fights.filter((f) => f.arm === a), all = F.flatMap((f) => f.fighters);
        return [a, { of: F.length, hits: F.reduce((s, f) => s + f.roundsHit, 0), shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, rammed: F.filter((f) => f.bomberStatus === "collided").length,
            toGunners: all.filter((x) => x.status === "destroyed").length, flying: all.filter((x) => x.status === "airborne").length, reattacks: all.reduce((s, x) => s + (x.extra.attacks - 1), 0),
            firedInReattack: all.filter((x) => x.extra.firedPerAttack.slice(1).some((n) => n > 0)).length,
            hitsAfterFirstReattack: F.reduce((s, f) => { const ts = f.fighters.map((x) => x.extra.takenAtSecond).filter((v) => v !== null); return s + (ts.length ? f.roundsHit - Math.min(...ts) : 0); }, 0) }];
    }));
}
export function reading(fights) {
    const per = report(fights), ck = checks(fights), B = per.reattack, S = per["reattack-straight"], v = !(ck.happens && ck.flies);
    return { per, checks: ck,
        r1: v ? "VOID" : S.firedInReattack >= BARS.secondFire ? "ITS SECOND PASS FIRES" : "NOT SHOWN",
        r2: v ? "VOID" : S.shotDown >= B.shotDown + BARS.down ? "IT BRINGS THE BOMBER DOWN" : "NOT SHOWN",
        r3: v ? "VOID" : S.toGunners >= B.toGunners + BARS.costs ? "IT COSTS JETS" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights), c = r.checks;
        console.log(`check 1, the re-attack happens: ${c.happens ? "yes" : "NO -- VOID"} (${c.again} of ${c.left}); check 2, the rule flies: ${c.flies ? "yes" : "NO -- VOID"} (${c.crashed} of ${c.jets})`);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: ${p.hits} rounds hit (${p.hitsAfterFirstReattack} after a first re-attack began), bombers shot down ${p.shotDown}, rammed ${p.rammed}; jets to the gunners ${p.toGunners}, flying ${p.flying}; re-attacks ${p.reattacks}, jets firing in a re-attack ${p.firedInReattack}`); }
        console.log(`READING 1 (the second pass): ${r.r1}`); console.log(`READING 2 (the bomber): ${r.r2}`); console.log(`READING 3 (the cost): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberReattackStraight: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberReattackStraight.mjs", registered: "docs/BOMBER-REATTACK-STRAIGHT.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")}`);
}
