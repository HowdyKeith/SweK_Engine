// WebGLEngine/tools/ship/bomberKeepApart.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// KEEPING THE PAGE'S TRAINERS APART (registered first in docs/BOMBER-KEEP-APART.md, before this code). bomber.html's trainer fight (three trainers, the trim, regular gunners, scale 2, 240 s) from the beam, behind,
// head-on and mixed, with three rules: PAGE (as it is), PARTS (aimPart: the centre, the left wing tip, the right wing tip) and APART (while a flying team-mate is within 30 m, the heading asked of the pilot is turned
// away from the nearest one's side by 0.15 rad x (1 - distance / 30)); flown by FLY (the fruit fly trained to fight, the page's opening pilot) and GPU (the GPU Brain trained to fight); seeds 9801-9864. Per fight
// the bomber's end and when, each trainer's end, the hits and the tick. LOST TO EACH OTHER is trainers lost in collisions less one for each rammed bomber. Flies the seeds in four parallel shares.
// Writes brain/rig-results/bomber-keep-apart.json unread; --read reads it once. The gate is tools/ship/bomberKeepApart-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { PILOT_FILES } from "./bomberTrimConfirm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-keep-apart.json");
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights);
const PILOT_FNS = { fly: PF.pilotFor(weights(PILOT_FILES.fly)), gpu: MF.pilotFor(weights(PILOT_FILES.gpu)) };
export const SEEDS = Object.freeze(Array.from({ length: 64 }, (_, i) => 9801 + i)), SHARES = 4, SECONDS = 240, NEAR_M = 30, TURN_RAD = 0.15, ABREAST_M = 0.5;
export const PAGE_GUIDE = Object.freeze({ ...D.GUIDE, alphaTrim: true }), AIM_PARTS = Object.freeze([null, "left wing tip", "right wing tip"]);
export const PILOTS = Object.freeze(["fly", "gpu"]), RULES = Object.freeze(["page", "parts", "apart"]), KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(PILOTS.flatMap((pilot) => RULES.flatMap((rule) => KINDS.map((kind) => [`${pilot}-${rule}-${kind}`, Object.freeze({ pilot, rule, kind })])))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

/** How far to turn the heading asked (rad, right positive) for a craft (id, pos, vel) with these team-mates ([{ id, pos }], flying): away from the nearest within NEAR_M, the more the nearer; 0 with none. */
export function turnAway(me, mates) {
    let n = null, nd = NEAR_M;
    for (const q of mates) { const d = Math.hypot(...q.pos.map((v, k) => v - me.pos[k])); if (d < nd) { nd = d; n = q; } }
    if (!n) return 0;
    const h = Math.atan2(-me.vel[1], me.vel[0]), right = -(n.pos[0] - me.pos[0]) * Math.sin(h) - (n.pos[1] - me.pos[1]) * Math.cos(h);   // the mate's distance to the right: the heading's right-hand side is (-sin h, -cos h)
    const away = Math.abs(right) > ABREAST_M ? -Math.sign(right) : me.id > n.id ? 1 : -1;
    return away * TURN_RAD * (1 - nd / NEAR_M);
}
/** The APART rule round a craft's pilot. */
export function apartPilot(inner, craft, trainers) {
    return (state, target, wind) => { const turn = turnAway({ id: craft.id, pos: state.pos, vel: state.vel }, trainers.filter((q) => q !== craft && q.status === "airborne").map((q) => ({ id: q.id, pos: q.state.pos }))); return inner(state, turn ? { ...target, heading: target.heading + turn } : target, wind); };
}
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberKeepApart: no arm ${name}`);
    const b = BF.build(seed, S.kind, { fighters: 3, gunners: "regular", fighterClass: "trainer", seconds: SECONDS, pilot: PILOT_FNS[S.pilot] }), trainers = b.arena.crafts.slice(1);
    trainers.forEach((c, i) => { c.guide = PAGE_GUIDE; if (S.rule === "parts") c.aimPart = AIM_PARTS[i]; if (S.rule === "apart") c.pilot = apartPilot(c.pilot, c, trainers); });
    return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), bomber = arena.crafts[0]; let endAt = null;
    while (!arena.done) { A.stepArena(arena); if (endAt === null && bomber.status !== "airborne") endAt = arena.t; }
    return { seed, arm: name, bomber: bomber.status, endAt, trainers: arena.crafts.slice(1).map((c) => c.status), hits: BF.tally(arena).hitsOnBomber, tick: arena.i };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, lostBy = {};
        for (const s of F.flatMap((f) => f.trainers)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, lostBy, toEachOther: Math.max(0, (lostBy.collided || 0) - n("collided")) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`), gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const total = Object.fromEntries(PILOTS.flatMap((p) => RULES.map((a) => [`${p}-${a}`, Object.fromEntries(["down", "survived", "rammed", "toEachOther"].map((k) => [k, arms(`${p}-${a}`).reduce((n, x) => n + per[x][k], 0)]))])));
    const says = (why, yes) => (why.length ? `NOT SHOWN (${why.join("; ")})` : yes), P = total["fly-page"], T = total["fly-apart"], Q = total["fly-parts"], g = total["gpu-apart"], gp = total["gpu-page"], ho = per["fly-apart-head-on"].down, hp = per["fly-page-head-on"].down;
    const unfair = [...["beam", "stern", "mixed"].flatMap((k) => { const x = per[`fly-apart-${k}`]; return [...(x.down < 6 ? [`${k}: ${x.down} down`] : []), ...(x.survived < 6 ? [`${k}: ${x.survived} survive`] : [])]; }), ...(T.down < 64 || T.down > 192 ? [`${T.down} down in all`] : []), ...(ho < hp - 4 ? [`head-on: ${ho} down against ${hp}`] : [])];
    const spoiled = [...(g.down < gp.down - 10 ? [`${g.down} down against ${gp.down}`] : []), ...(g.survived < 24 ? [`${g.survived} survive`] : []), ...KINDS.filter((k) => per[`gpu-apart-${k}`].down < per[`gpu-page-${k}`].down - 12).map((k) => `${k}: ${per[`gpu-apart-${k}`].down} down against ${per[`gpu-page-${k}`].down}`)];
    const rammed = Object.fromEntries(RULES.map((a) => [a, PILOTS.reduce((n, p) => n + total[`${p}-${a}`].rammed, 0)])), fly = [...arms("fly-apart"), ...arms("fly-page")], gpu = [...arms("gpu-apart"), ...arms("gpu-page")];
    return { per, valid, unflyable, total, rammed,
        r1: gate(...fly) ?? (T.toEachOther * 4 <= P.toEachOther ? "TURNING AWAY KEEPS THEM APART" : "NOT SHOWN"),
        r2: gate(...fly) ?? (T.down - P.down >= 16 ? "IT PAYS" : "NOT SHOWN"),
        r3: gate(...fly) ?? says(unfair, "THE FIGHT STAYS FAIR"),
        r4: gate(...arms("fly-parts"), ...arms("fly-page")) ?? (Q.toEachOther * 2 <= P.toEachOther && Q.down - P.down >= 16 ? "THE BUILT-IN OPTION WOULD DO" : "NOT SHOWN"),
        r5: gate(...gpu) ?? says(spoiled, "THE GPU BRAIN'S FIGHT IS NOT SPOILED"),
        r6: gate(...fly, ...gpu) ?? (rammed.apart <= rammed.page + 3 ? "IT DOES NOT RAM" : "NOT SHOWN") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT)} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const at = process.argv.indexOf("--share");
    if (at > 0) process.stdout.write(JSON.stringify(shareSeeds(Number(process.argv[at + 1])).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-keep-apart", registered: "docs/BOMBER-KEEP-APART.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT)} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
