// WebGLEngine/tools/ship/bomberJetSlide.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A HEAD-ON JET PASS OFFSET TO ONE SIDE (registered first in docs/BOMBER-JET-SLIDE.md, before this code). Inside SLIDE_RANGE (350 m) of the bomber's centre and closing faster than 40 m/s, the jet's
// target HEADING becomes the line of sight turned to pass OFFSET (40 m) to the side it is already on (right when dead ahead); altitude and airspeed stay the pursuit's. Head-on, the jet class, the
// default fight, seeds 1601-1632, 300 s, arms {jet, jet-slide} x {firing, SILENT}; recorded by tools/ship/bomberJetClass.mjs's flyArm. Writes brain/rig-results/bomber-jet-slide.json unread.
// The gate is tools/ship/bomberJetSlide-selfcheck.mjs (it flies no seed of the round).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as AF from "../../brain/autopilotFlight.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JC from "./bomberJetClass.mjs";
import * as JB from "./bomberJetBreak.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-jet-slide.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 1601 + i));
export const SLIDE_RANGE = 350, OFFSET = 40, SLIDE_CLOSING = 40, SECONDS = 300, SLID_SHARE = 0.5;
export const ARMS = Object.freeze(["jet", "jet-slide", "silent+jet", "silent+jet-slide"]);
/** 2026-12-21 (docs/BOMBER-SCALE4-RAMS.md): the slide's range and offset as an argument; this is this round's, and every default. */
export const SLIDE = Object.freeze({ range: SLIDE_RANGE, offset: OFFSET });
export const BARS = JB.BARS;

/** The slide's heading for a jet at `pos` moving `vel` against a bomber at `q` moving `qv`, or null outside the slide (range >= SLIDE_RANGE or closing <= SLIDE_CLOSING). */
export function slideHeading(pos, vel, q, qv, geo = SLIDE) {
    const d = [q[0] - pos[0], q[1] - pos[1], q[2] - pos[2]], r = Math.hypot(...d);
    if (!(r > 1e-9)) return null;
    const closing = -((qv[0] - vel[0]) * d[0] + (qv[1] - vel[1]) * d[1] + (qv[2] - vel[2]) * d[2]) / r;
    if (r >= geo.range || closing <= SLIDE_CLOSING) return null;
    const los = Math.atan2(-d[1], d[0]), h = Math.atan2(-vel[1], vel[0]), f = [Math.cos(h), -Math.sin(h)];
    const left = f[0] * d[1] - f[1] * d[0] > 0;   // (forward x line of sight).z > 0: the bomber is on the jet's left -> pass it on the left, aiming right of it (heading up)
    const side = left ? 1 : f[0] * d[1] - f[1] * d[0] < 0 ? -1 : 1;
    return AF.wrapAngle(los + side * Math.atan(geo.offset / r));
}
/** The pilot wrapper: the slide's heading when it applies, the pursuit's target otherwise. Records on the craft how many ticks it slid. */
export function slidePilot(pilot, bomber, craft, geo = SLIDE) {
    let ticks = 0;
    craft.extra = () => ({ slideTicks: ticks });
    return (state, target, wind) => {
        const h = slideHeading(state.pos, state.vel, bomber.state.pos, bomber.state.vel, geo);
        if (h === null) return pilot(state, target, wind);
        ticks += 1;
        return pilot(state, { ...target, heading: h }, wind);
    };
}
export function armArena(seed, arm) {
    const b = BF.build(seed, "head-on", { bomberRadiusScale: null, fighterClass: "jet", jet: "fighting", scale: 2, gunners: "regular", seconds: SECONDS }), bomber = b.arena.crafts[0];
    if (b.partsTrigger !== true) throw new Error("bomberJetSlide: the registered fight flies the parts trigger, the default");
    if (arm.endsWith("slide")) for (const c of b.arena.crafts.slice(1)) c.pilot = slidePilot(c.pilot, bomber, c);
    if (arm.startsWith("silent+")) for (const st of bomber.seats) { const d = st.decide; st.decide = (...a) => ({ ...d(...a), fire: false }); st.silenced = true; }
    return b;
}
export const flyArm = (seed, arm) => ({ ...JC.flyArm(seed, arm, armArena(seed, arm)), arm });

/** The check: in SILENT JET-SLIDE at least half the jets slid. */
export function slideCheck(fights) {
    const all = fights.filter((f) => f.arm === "silent+jet-slide").flatMap((f) => f.fighters), slid = all.filter((x) => x.extra && x.extra.slideTicks > 0).length;
    return { jets: all.length, slid, ok: all.length > 0 && slid >= SLID_SHARE * all.length };
}
export function reading(fights) {
    const per = JB.report(fights.map((f) => ({ ...f, arm: f.arm.replace("jet-slide", "jet-break400") }))), ck = slideCheck(fights);
    const P = { jet: per.jet, "jet-slide": per["jet-break400"], "silent+jet": per["silent+jet"], "silent+jet-slide": per["silent+jet-break400"] }, J = P.jet, S = P["jet-slide"];
    for (const a of ARMS) P[a].slid = fights.filter((f) => f.arm === a).flatMap((f) => f.fighters).filter((x) => x.extra && x.extra.slideTicks > 0).length;
    if (!ck.ok) return { per: P, check: ck, r1: "VOID", r2: "VOID", r3: "VOID" };
    return { per: P, check: ck,
        r1: S.rammed <= BARS.ramShare * J.rammed && S.rammed <= J.rammed - BARS.ramFewer ? "IT STOPS RAMMING" : "NOT SHOWN",
        r2: S.shotDown >= J.shotDown - BARS.shotSlack ? "IT SHOOTS DOWN AT LEAST AS MANY" : "IT SHOOTS DOWN FEWER",
        r3: S.firedAfterLeave >= BARS.secondFire ? "ITS SECOND PASS FIRES" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights);
        console.log(`check: ${r.check.ok ? "yes" : "NO -- VOID"} (${r.check.slid} of ${r.check.jets} silent JET-SLIDE jets slid)`);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: hit in ${p.fightsWithHit}/${p.of}, ${p.hits} rounds hit from ${p.fired} fired, bombers shot down ${p.shotDown}, rammed ${p.rammed}; jets to the gunners ${p.toGunners}, in the bomber ${p.collidedBomber}, with a fighter ${p.collidedFighter}, flying ${p.flying}; slid ${p.slid}; came back ${p.returned}, fired after leaving ${p.firedAfterLeave}`); }
        for (const f of Jd.fights) console.log(`  ${f.arm} seed ${f.seed}: ${f.roundsHit} hits, bomber ${f.bomberStatus}; ${f.fighters.map((x) => `${x.id} ${x.status}${x.collidedWith ? " (" + x.collidedWith + ")" : ""} fired ${x.fired}`).join("; ")}`);
        console.log(`READING 1 (the rams): ${r.r1}`); console.log(`READING 2 (the gunfire): ${r.r2}`); console.log(`READING 3 (the second pass): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberJetSlide: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberJetSlide.mjs", registered: "docs/BOMBER-JET-SLIDE.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
