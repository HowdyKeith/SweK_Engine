// WebGLEngine/tools/ship/bomberHeadonAim.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// CORRECTING THE TRAINERS' AIM ON THE HEAD-ON PASS (registered first in docs/BOMBER-HEADON-AIM.md, before this code). bomber.html's trainer fight as it opens (three trainers, the fruit fly trained to fight, regular
// gunners, scale 2, 240 s) from the beam, behind, head-on and mixed, with four guides set on every trainer: BASE (dogfightTask.GUIDE), LEAD (leadTime 3), TRIM (alphaTrim), BOTH; seeds 9401-9464. Per fight the
// bomber's end and when, each trainer's end, the hits and the tick; head-on, each trainer's first pass as docs/BOMBER-TRAINER-HEADON.md defines it. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a
// collision. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-headon-aim.json unread; --read reads it once. The gate is tools/ship/bomberHeadonAim-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-headon-aim.json"), PILOT_FILE = "pilotDogfightWeightsDefault.json";
const FLY = PF.pilotFor(Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, PILOT_FILE), "utf8")).weights));
export const SEEDS = Object.freeze(Array.from({ length: 64 }, (_, i) => 9401 + i)), SHARES = 4, SECONDS = 240, REACH = 450, BREAK = 140, AFTER_S = 2, FIRST_PASS_S = 40;
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const GUIDES = Object.freeze({ base: D.GUIDE, lead: Object.freeze({ ...D.GUIDE, leadTime: 3 }), trim: Object.freeze({ ...D.GUIDE, alphaTrim: true }), both: Object.freeze({ ...D.GUIDE, leadTime: 3, alphaTrim: true }) });
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(GUIDES).flatMap((guide) => KINDS.map((kind) => [`${guide}-${kind}`, Object.freeze({ guide, kind })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberHeadonAim: no arm ${name}`);
    const b = BF.build(seed, S.kind, { fighters: 3, gunners: "regular", fighterClass: "trainer", seconds: SECONDS, pilot: FLY });
    b.arena.crafts.slice(1).forEach((c) => { c.guide = GUIDES[S.guide]; });
    return b;
}
/** Flies an arena to its end and logs each trainer's first pass; it only reads. `arena.i` counts ticks done, so before a step it is the tick about to be flown. */
export function flyArena(arena) {
    const bomber = arena.crafts[0], hz = Math.round(1 / arena.dt), L = arena.crafts.slice(1).map((c) => ({ c, p: null, before: Infinity })); let endAt = null;
    while (!arena.done) {
        for (const q of L) {
            const { c } = q; if (q.p && q.p.end) { if (q.p.hits === null && arena.i >= q.p.to + AFTER_S * hz) { q.p.hits = c.hits; q.p.fired = c.gun.fired; } continue; }
            if (c.status !== "airborne") { if (q.p) { q.p.end = "lost"; q.p.to = arena.i; } continue; }
            const r = Math.hypot(...c.state.pos.map((v, k) => v - bomber.state.pos[k]));
            if (!q.p) { if (r <= REACH) q.p = { from: arena.i, to: null, end: null, solution: 0, fired: 0, hits: null }; }
            else if (r <= BREAK || r > q.before) { q.p.end = r <= BREAK ? "through" : "opened"; q.p.to = arena.i; }
            if (q.p && !q.p.end && D.fireControlParts(c.state, bomber.state, BM.partCentres(bomber.bomber, bomber.state), c.gun, c.spec, c.guide).fire) q.p.solution++;
            q.before = r;
        }
        A.stepArena(arena);
        if (endAt === null && bomber.status !== "airborne") endAt = arena.t;
    }
    for (const q of L) if (q.p) { if (!q.p.end) { q.p.end = q.c.status === "airborne" ? "time" : "lost"; q.p.to = arena.i; } if (q.p.hits === null) { q.p.hits = q.c.hits; q.p.fired = q.c.gun.fired; } }
    return { bomber: bomber.status, endAt, trainers: arena.crafts.slice(1).map((c) => c.status), hits: BF.tally(arena).hitsOnBomber, tick: arena.i, passes: L.map((q) => q.p) };
}
export function flyArm(seed, name) { const f = flyArena(armArena(seed, name).arena); if (ARM_SPECS[name].kind !== "head-on") delete f.passes; return { seed, arm: name, ...f }; }

export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, lostBy = {};
        for (const s of F.flatMap((f) => f.trainers)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, trainers: F.flatMap((f) => f.trainers).length, lostBy };
        if (ARM_SPECS[a].kind === "head-on") {
            const P = F.flatMap((f) => f.passes).filter(Boolean), done = P.filter((p) => p.end === "through" || p.end === "opened");
            Object.assign(per[a], { downOnPass: F.filter((f) => f.bomber === "destroyed" && f.endAt <= FIRST_PASS_S).length, passes: { finished: done.length, lostIn: P.filter((p) => p.end === "lost").length, onTarget: done.filter((p) => p.solution > 0).length, fired: done.reduce((k, p) => k + p.fired, 0), hits: done.reduce((k, p) => k + p.hits, 0) } });
        }
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const total = Object.fromEntries(Object.keys(GUIDES).map((g) => [g, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, KINDS.reduce((n, kind) => n + per[`${g}-${kind}`][k], 0)]))]));
    const share = (g) => { const p = per[`${g}-head-on`].passes; return p.finished ? (100 * p.onTarget) / p.finished : 0; }, others = ["beam", "stern", "mixed"], worse = others.filter((k) => per[`both-${k}`].down < per[`base-${k}`].down - 5);
    return { per, valid, unflyable, total, onTargetPct: Object.fromEntries(Object.keys(GUIDES).map((g) => [g, Math.round(share(g) * 10) / 10])),
        r1: gate("lead-head-on", "base-head-on") ?? (share("lead") - share("base") >= 15 - 1e-9 ? "THE LEAD PUTS THEM ON TARGET" : "NOT SHOWN"),
        r2: gate("both-head-on", "base-head-on") ?? (per["both-head-on"].down - per["base-head-on"].down >= 6 ? "THE AIM WINS HEAD-ON" : "NOT SHOWN"),
        r3: gate(...others.flatMap((k) => [`both-${k}`, `base-${k}`])) ?? (worse.length ? `NOT SHOWN (${worse.join(", ")})` : "NO OTHER START IS WORSE"),
        r4: gate(...KINDS.map((k) => `both-${k}`)) ?? (total.both.down >= 24 && total.both.survived >= 24 ? "THE FIGHT STAYS TWO-SIDED" : "NOT SHOWN"),
        r5: gate("both-head-on", "base-head-on") ?? (per["both-head-on"].rammed <= per["base-head-on"].rammed + 2 ? "IT IS NOT RAMMING" : "NOT SHOWN") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberHeadonAim", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-headon-aim", registered: "docs/BOMBER-HEADON-AIM.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
