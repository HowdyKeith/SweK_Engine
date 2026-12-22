// WebGLEngine/tools/ship/bomberJetBreak.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A JET BREAK-OFF THAT DOES NOT RAM (registered first in docs/BOMBER-JET-BREAK.md, before this code). The one change: the BREAK arms' fighters fly GUIDE_JET with breakRange 400 m instead of 300.
// Head-on, the jet class, the default fight (parts trigger), seeds 1501-1532, 300 s; arms {jet, jet-break400} x {gunners firing, SILENT}. Flown and recorded by tools/ship/bomberJetClass.mjs's
// flyArm. Writes brain/rig-results/bomber-jet-break.json unread; --read reads it once. The gate is tools/ship/bomberJetBreak-selfcheck.mjs (it flies no seed of the round).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import { GUIDE_JET } from "../../brain/jetFight.mjs";
import * as JC from "./bomberJetClass.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-jet-break.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 1501 + i));
export const BREAK_RANGE = 400, SECONDS = 300;
export const GUIDE_BREAK = Object.freeze({ ...GUIDE_JET, breakRange: BREAK_RANGE });
export const ARMS = Object.freeze(["jet", "jet-break400", "silent+jet", "silent+jet-break400"]);
export const BARS = Object.freeze({ ramShare: 0.25, ramFewer: 5, shotSlack: 2, secondFire: 10 });

/** The arena for an arm: the jet class, head-on, the default fight; BREAK arms' fighters fly GUIDE_BREAK; silent arms' seats never fire. */
export function armArena(seed, arm) {
    const b = BF.build(seed, "head-on", { bomberRadiusScale: null, fighterClass: "jet", jet: "fighting", scale: 2, gunners: "regular", seconds: SECONDS });
    if (b.partsTrigger !== true) throw new Error("bomberJetBreak: the registered fight flies the parts trigger, the default");
    if (arm.endsWith("break400")) for (const c of b.arena.crafts.slice(1)) c.guide = GUIDE_BREAK;
    if (arm.startsWith("silent+")) for (const st of b.arena.crafts[0].seats) { const d = st.decide; st.decide = (...a) => ({ ...d(...a), fire: false }); st.silenced = true; }
    return b;
}
/** The check: BREAK arms' fighters carry GUIDE_BREAK, the others GUIDE_JET itself. */
export function guideCheck(seed = SEEDS[0]) {
    return ARMS.every((a) => armArena(seed, a).arena.crafts.slice(1).every((c) => (a.endsWith("break400") ? c.guide === GUIDE_BREAK : c.guide === GUIDE_JET)));
}
export const flyArm = (seed, arm) => ({ ...JC.flyArm(seed, arm, armArena(seed, arm)), arm });

/** Per arm: bombers shot down (destroyed) and rammed (collided), and the rest of the jet-class report. */
export function report(fights) {
    return Object.fromEntries(ARMS.map((a) => {
        const F = fights.filter((f) => f.arm === a), all = F.flatMap((f) => f.fighters);
        return [a, { of: F.length, fightsWithHit: F.filter((f) => f.roundsHit > 0).length, hits: F.reduce((s, f) => s + f.roundsHit, 0), fired: all.reduce((s, x) => s + x.fired, 0),
            shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, rammed: F.filter((f) => f.bomberStatus === "collided").length, toGunners: all.filter((x) => x.status === "destroyed").length,
            collidedBomber: all.filter((x) => x.status === "collided" && x.collidedWith === "bomber").length, collidedFighter: all.filter((x) => x.status === "collided" && x.collidedWith === "fighter").length,
            flying: all.filter((x) => x.status === "airborne").length, returned: all.filter((x) => x.returned).length, firedAfterLeave: all.filter((x) => x.firedAfterLeave > 0).length }];
    }));
}
export function reading(fights, checked = true) {
    const per = report(fights), J = per.jet, B = per["jet-break400"];
    if (!checked) return { per, r1: "VOID", r2: "VOID", r3: "VOID" };
    return { per,
        r1: B.rammed <= BARS.ramShare * J.rammed && B.rammed <= J.rammed - BARS.ramFewer ? "IT STOPS RAMMING" : "NOT SHOWN",
        r2: B.shotDown >= J.shotDown - BARS.shotSlack ? "IT SHOOTS DOWN AT LEAST AS MANY" : "IT SHOOTS DOWN FEWER",
        r3: B.firedAfterLeave >= BARS.secondFire ? "ITS SECOND PASS FIRES" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights, Jd.guideCheck === true);
        console.log(Jd.guideCheck === true ? "check: every BREAK fighter carries breakRange 400 and nothing else changed; every JET fighter GUIDE_JET" : "CHECK FAILED -- THE ROUND IS VOID");
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of}, ${p.hits} rounds hit from ${p.fired} fired, bombers shot down ${p.shotDown}, rammed ${p.rammed}; jets to the gunners ${p.toGunners}, in the bomber ${p.collidedBomber}, with a fighter ${p.collidedFighter}, flying ${p.flying}; came back ${p.returned}, fired after leaving ${p.firedAfterLeave}`); }
        for (const f of Jd.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits, bomber ${f.bomberStatus}; ${f.fighters.map((x) => `${x.id} ${x.status}${x.collidedWith ? " (" + x.collidedWith + ")" : ""} fired ${x.fired}/${x.firedAfterLeave}`).join("; ")}`);
        console.log(`READING 1 (the rams): ${r.r1}`); console.log(`READING 2 (the gunfire): ${r.r2}`); console.log(`READING 3 (the second pass): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberJetBreak: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const ok = guideCheck(), fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberJetBreak.mjs", registered: "docs/BOMBER-JET-BREAK.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, guideCheck: ok, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
