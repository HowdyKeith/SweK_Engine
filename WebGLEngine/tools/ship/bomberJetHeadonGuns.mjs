// WebGLEngine/tools/ship/bomberJetHeadonGuns.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY NO GUNNER CAN HIT A JET HEAD-ON (registered first in docs/BOMBER-JET-HEADON-GUNS.md, before this code). The gunners' sight gives up its lead calculation on a target that closes at more than about half the round's speed;
// gunSeats.handGunner's `fullLead` carries it on. bomber.html's own fights at scale 2 from the beam, behind, head-on and mixed. Two jets against FLYNET behind the green sight: PAGE (as the page has it), FIX (fullLead), REACH
// (the sight's reach 900 m, not 450), BOTH; against the rule behind the regular sight: RULE and RULEBOTH; and three trainers with FIX's gunners, flown by the fruit fly (FLY3FIX) and the GPU Brain (BRAIN3FIX). Flown as
// tools/ship/bomberTrainedGunners.mjs flies them. Seeds 10601-10728, 128 a start, so the usual rules are doubled. Per fight the bomber's end and when, each fighter's end, the hits on the bomber, the hits and the rounds of its
// gunners and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-jet-headon-guns.json unread; --read reads it once. The
// gate is tools/ship/bomberJetHeadonGuns-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { wrapTrainers } from "../../brain/bomberKeepApart.mjs";
import { PAGE_GUIDE, PLAIN_GUIDE } from "./bomberGpuBeam.mjs";
import { HANDS } from "./bomberTrainedGunners.mjs";
import { PILOT_FILES } from "./bomberTrimConfirm.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-jet-headon-guns.json");
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights), PILOTS = { fly: PF.pilotFor(weights(PILOT_FILES.fly)), gpu: MF.pilotFor(weights(PILOT_FILES.gpu)) };
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 10601 + i)), SHARES = 4, TRAINER_SECONDS = 240, JET_SECONDS = 300, NEAR = 450, FAR = 900;
const setup = (by, fighters, gunners, hand, fixed, reach) => Object.freeze({ by, fighters, gunners, hand, fixed, reach });
export const SETUPS = Object.freeze({ page: setup("jet", 2, "green", "flynet", false, NEAR), fix: setup("jet", 2, "green", "flynet", true, NEAR), reach: setup("jet", 2, "green", "flynet", false, FAR), both: setup("jet", 2, "green", "flynet", true, FAR),
    rule: setup("jet", 2, "regular", "rule", false, NEAR), ruleboth: setup("jet", 2, "regular", "rule", true, FAR), fly3fix: setup("fly", 3, "green", "flynet", true, NEAR), brain3fix: setup("gpu", 3, "green", "flynet", true, NEAR) });
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 8, LEAST = 12, TOTAL = Object.freeze([128, 384]), FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberJetHeadonGuns: no arm ${name}`);
    // the lead and the reach are said in every setup, so that this round reproduces whatever the engine's defaults become
    const o = { fighters: S.fighters, gunners: { ...BF.GUNNERS[S.gunners], fullLead: S.fixed, maxRange: S.reach }, network: HANDS[S.hand] };
    if (S.by === "jet") {
        const b = BF.build(seed, S.kind, { ...o, fighterClass: "jet", seconds: JET_SECONDS });
        JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind));
        return b;
    }
    const b = BF.build(seed, S.kind, { ...o, fighterClass: "trainer", seconds: TRAINER_SECONDS, pilot: PILOTS[S.by] });
    b.arena.crafts.slice(1).forEach((c, i) => { c.guide = S.by === "gpu" && b.scenario.fighters[i].kind === "beam" ? PLAIN_GUIDE : PAGE_GUIDE; });
    wrapTrainers(b.arena);
    return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), bomber = arena.crafts[0]; let endAt = null;
    while (!arena.done) { A.stepArena(arena); if (endAt === null && bomber.status !== "airborne") endAt = arena.t; }
    const t = BF.tally(arena);
    return { seed, arm: name, bomber: bomber.status, endAt, fighters: arena.crafts.slice(1).map((c) => c.status), hits: t.hitsOnBomber, landed: t.bomber.hitsDealt, fired: t.bomber.seatRounds, tick: arena.i };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, lostBy = {};
        for (const s of F.flatMap((f) => f.fighters)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, medianS: median(F.map((f) => f.tick / 30)), medianFired: median(F.map((f) => f.fired)), landed: F.reduce((q, f) => q + f.landed, 0), shot: lostBy.destroyed || 0, lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`), gate = (...ss) => (!valid ? "VOID" : ss.flatMap(arms).some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const fair = (s) => !why[s].length, H = (s) => per[`${s}-head-on`], even = (s) => Math.abs(total[s].down - 256), fewer = (a, b) => H(a).down - H(b).down, gain = fewer("rule", "ruleboth");
    const notFair = ["fly3fix", "brain3fix"].filter((s) => !fair(s));
    return { per, valid, unflyable, total, why,
        r1: gate("reach", "both") ?? (H("reach").shot <= 5 && H("both").shot >= 40 ? "THE CALCULATION IS WHAT SILENCES THE GUNS" : `NOT SHOWN (jets shot down head-on: reach ${H("reach").shot}, both ${H("both").shot} of 256)`),
        r2: gate("fix", "page") ?? (Math.abs(fewer("page", "fix")) <= 8 ? "FIXING IT ALONE CHANGES LITTLE" : `NOT SHOWN (head-on: ${H("page").down} -> ${H("fix").down})`),
        r3: gate("both", "page") ?? (fewer("page", "both") >= 12 ? "HEAD-ON OPENS UP FOR THE BOMBER" : `NOT SHOWN (${H("page").down} -> ${H("both").down})`),
        r4: gate("both") ?? (fair("both") ? "THE JET FIGHT STAYS FAIR" : `NOT SHOWN (${why.both.join("; ")})`),
        r5: gate("both", "page") ?? (even("both") < even("page") ? "THE JET FIGHT IS MORE EVEN" : `NOT SHOWN (${total.page.down} -> ${total.both.down} of 512)`),
        r6: gate("ruleboth", "rule") ?? (fair("ruleboth") && gain >= 12 ? "THE RULE'S GUNNERS GAIN TOO" : `NOT SHOWN (${[...why.ruleboth, ...(gain >= 12 ? [] : [`head-on: ${H("rule").down} -> ${H("ruleboth").down}`])].join("; ")})`),
        r7: gate("fly3fix", "brain3fix") ?? (notFair.length ? `NOT SHOWN (${notFair.map((s) => `${s}: ${why[s].join("; ")}`).join(" | ")})` : "THE FIX LEAVES THE TRAINERS' FIGHTS FAIR") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberJetHeadonGuns", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-jet-headon-guns", registered: "docs/BOMBER-JET-HEADON-GUNS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
