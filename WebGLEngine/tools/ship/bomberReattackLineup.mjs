// WebGLEngine/tools/ship/bomberReattackLineup.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A RE-ATTACK THAT LINES UP ON THE BOMBER'S RECIPROCAL TRACK FIRST (registered first in docs/BOMBER-REATTACK-LINEUP.md, before this code). A pilot wrapper ATTACK -> EXTEND -> LINE-UP -> ATTACK over the
// slide pilot: EXTEND at 190 m/s to 10,000 m ahead and 1,500 m aside (tools/ship/bomberJetReattack.mjs extendPoint) until 9,000 m ahead; LINE-UP at 120 m/s toward a carrot on the bomber's track line 1,500 m
// nearer the bomber than the jet; hand back to the pursuit within 3,100 m. Arms {reattack, lineup} x {firing, silent}, seeds 2401-2432. Checks: the re-attack happens, the rule flies, it lines up (heading
// within 0.1 rad of the reciprocal and within 500 m of the line at the hand-back, in at least half). Readings against REATTACK: second-pass fire, bombers shot down, jets lost to the gunners.
// Writes brain/rig-results/bomber-reattack-lineup.json unread; --read reads it once. The gate is tools/ship/bomberReattackLineup-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import * as JC from "./bomberJetClass.mjs";
import * as JS from "./bomberJetSlide.mjs";
import * as RA from "./bomberJetReattack.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-reattack-lineup.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 2401 + i));
export const ARMS = Object.freeze(["reattack", "lineup", "silent+reattack", "silent+lineup"]);
export const LINEUP = Object.freeze({ ahead: 10000, side: 1500, startAhead: 9000, extendSpeed: 190, speed: 120, carrot: 1500, handBack: 3100 });
export const LINED = Object.freeze({ heading: 0.1, cross: 500 });
export const BARS = Object.freeze({ secondFire: 10, down: 6, costs: 8 });
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), bearing = (from, to) => Math.atan2(-(to[1] - from[1]), to[0] - from[0]);

/** The LINE-UP carrot for a jet at `pos`: on the bomber's track line, `carrot` m nearer the bomber than the jet's own position along the track. */
export function carrotPoint(pos, bomberState, L = LINEUP) { const { f } = RA.trackOf(bomberState), q = bomberState.pos, a = RA.aheadOf(pos, bomberState) - L.carrot; return [q[0] + f[0] * a, q[1] + f[1] * a]; }
/** How the jet sits against the bomber's reciprocal track: its heading's error from the reciprocal (rad) and its distance off the track line (m, signed). */
export function lineState(pos, heading, bomberState) {
    const { r } = RA.trackOf(bomberState), q = bomberState.pos, hb = Math.atan2(-bomberState.vel[1], bomberState.vel[0]);
    return { headingError: wrap(heading - (hb + Math.PI)), cross: (pos[0] - q[0]) * r[0] + (pos[1] - q[1]) * r[1] };
}
export const linedUp = (h) => Math.abs(h.headingError) <= LINED.heading && Math.abs(h.cross) <= LINED.cross;

/** The LINE-UP wrapper over `inner` (the slide pilot). Records on the craft, as the re-attack round: attacks begun, rounds fired in each, the bomber's hits taken at the second attack; and each hand-back's line. */
export function lineupPilot(inner, bomber, craft, L = LINEUP) {
    let mode = "attack", reach = "never", last = null;
    const rec = { attacks: 1, firedPerAttack: [0], takenAtSecond: null, handBacks: [] }, slideExtra = craft.extra;
    craft.extra = () => ({ ...(slideExtra ? slideExtra() : {}), ...JSON.parse(JSON.stringify(rec)) });
    craft.reattackMode = () => mode;
    const geo = { ahead: L.ahead, side: L.side, turnIn: L.startAhead };
    return (state, target, wind) => {
        if (last === null) last = craft.gun.fired;
        if (craft.gun.fired > last) { if (mode === "attack") rec.firedPerAttack[rec.attacks - 1] += craft.gun.fired - last; last = craft.gun.fired; }
        const q = bomber.state.pos, p = state.pos, r = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
        if (mode === "attack") {
            if (reach === "never" && r < RA.REACH_M) reach = "in";
            else if (reach === "in" && r >= RA.REACH_M) mode = "extend";
        } else if (mode === "extend") {
            if (RA.aheadOf(p, bomber.state) >= L.startAhead) mode = "lineup";
        } else if (r <= L.handBack) {
            mode = "attack"; reach = "never"; rec.attacks += 1; rec.firedPerAttack.push(0);
            const h = lineState(p, F.attitude(state).heading, bomber.state);
            rec.handBacks.push({ headingError: Math.round(h.headingError * 10000) / 10000, cross: Math.round(h.cross), linedUp: linedUp(h) });
            if (rec.takenAtSecond === null) rec.takenAtSecond = bomber.taken;
        }
        if (mode === "attack") return inner(state, target, wind);
        if (mode === "extend") return inner(state, { heading: bearing(p, RA.extendPoint(p, bomber.state, geo)), altitude: q[2], airspeed: L.extendSpeed }, wind);
        return inner(state, { heading: bearing(p, carrotPoint(p, bomber.state, L)), altitude: q[2], airspeed: L.speed }, wind);
    };
}

/** An arm's arena: REATTACK is the re-attack round's rule (its WIDE geometry); LINE-UP this round's. */
export function armArena(seed, arm, L = LINEUP, scale = 2, { slide = JS.SLIDE, breakRange = null, pass = null, basePilot = null, kind = "head-on", gunners = "regular" } = {}) {   // gunners: 2026-12-22 (docs/BOMBER-PITCHGAIN-REACH.md), the seat gunners' preset; the default is every earlier round's   // kind: 2026-12-22 (docs/BOMBER-SCALE4-DIRECTION.md), the scenario the fight is built from; the default is every earlier round's   // basePilot: 2026-12-21 (docs/BOMBER-SCALE4-SHARP.md), the fighters' own pilot replaced before any wrapper   // pass: 2026-12-21 (docs/BOMBER-SCALE4-VERTICAL.md), a wrapper in the slide's place   // slide, breakRange: 2026-12-21 (docs/BOMBER-SCALE4-RAMS.md); the defaults change nothing   // scale: 2026-12-13 (docs/BOMBER-LINEUP150-SCALES.md), the default keeps this round's 2   // L: 2026-12-13 (docs/BOMBER-REATTACK-LINEUP150.md), the rule as an argument; the default is this round's
    if (arm.endsWith("reattack")) return RA.armArena(seed, (arm.startsWith("silent+") ? "silent+" : "") + "slide+reattack");
    const b = BF.build(seed, kind, { bomberRadiusScale: null, fighterClass: "jet", jet: "fighting", scale, gunners, seconds: RA.SECONDS }), bomber = b.arena.crafts[0];
    if (b.partsTrigger !== true) throw new Error("bomberReattackLineup: the registered fight flies the parts trigger, the default");
    for (const c of b.arena.crafts.slice(1)) {
        if (breakRange !== null) c.guide = Object.freeze({ ...c.guide, breakRange });
        if (basePilot) c.pilot = basePilot;
        c.pilot = lineupPilot(pass ? pass(c.pilot, bomber, c) : JS.slidePilot(c.pilot, bomber, c, slide), bomber, c, L);
    }
    if (arm.startsWith("silent+")) for (const st of bomber.seats) { const d = st.decide; st.decide = (...a) => ({ ...d(...a), fire: false }); st.silenced = true; }
    return b;
}
export const flyArm = (seed, arm) => ({ ...JC.flyArm(seed, arm, armArena(seed, arm)), arm });

const GROUND = new Set(["crashed", "touchdown"]);
export function checks(fights) {
    const all = fights.filter((f) => f.arm === "silent+lineup").flatMap((f) => f.fighters), left = all.filter((x) => x.leftAt !== null), again = left.filter((x) => x.extra.attacks >= 2).length;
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
    const per = report(fights), ck = checks(fights), B = per.reattack, S = per.lineup, v = !(ck.happens && ck.flies && ck.linesUp);
    return { per, checks: ck,
        r1: v ? "VOID" : S.firedInReattack >= BARS.secondFire ? "ITS SECOND PASS FIRES" : "NOT SHOWN",
        r2: v ? "VOID" : S.shotDown >= B.shotDown + BARS.down ? "IT BRINGS THE BOMBER DOWN" : "NOT SHOWN",
        r3: v ? "VOID" : S.toGunners >= B.toGunners + BARS.costs ? "IT COSTS JETS" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const Jd = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(Jd.fights), c = r.checks;
        console.log(`check 1, the re-attack happens: ${c.happens ? "yes" : "NO -- VOID"} (${c.again} of ${c.left}); check 2, the rule flies: ${c.flies ? "yes" : "NO -- VOID"} (${c.crashed} of ${c.jets}); check 3, it lines up: ${c.linesUp ? "yes" : "NO -- VOID"} (${c.lined} of ${c.handBacks})`);
        for (const a of ARMS) { const p = r.per[a]; console.log(`${a}: ${p.hits} rounds hit (${p.hitsAfterFirstReattack} after a first re-attack began), bombers shot down ${p.shotDown}, rammed ${p.rammed}; jets to the gunners ${p.toGunners}, flying ${p.flying}; re-attacks ${p.reattacks}, jets firing in a re-attack ${p.firedInReattack} (${p.roundsInReattacks} rounds)`); }
        console.log(`READING 1 (the second pass): ${r.r1}`); console.log(`READING 2 (the bomber): ${r.r2}`); console.log(`READING 3 (the cost): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberReattackLineup: ${OUT} is already there -- the round has been flown once and is not flown again`); process.exit(1); }
    const fights = []; for (const arm of ARMS) for (const s of SEEDS) { fights.push(flyArm(s, arm)); console.error(`flown ${arm} seed ${s}`); }
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberReattackLineup.mjs", registered: "docs/BOMBER-REATTACK-LINEUP.md", when: new Date().toISOString(), seeds: SEEDS, arms: ARMS, fights }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")}`);
}
