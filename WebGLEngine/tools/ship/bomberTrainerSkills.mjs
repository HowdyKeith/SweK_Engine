// WebGLEngine/tools/ship/bomberTrainerSkills.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// TRAINERS, THEIR PILOTS AND THE GUNNERS' SKILL (registered first in docs/BOMBER-TRAINER-SKILLS.md, before this code). bomber.html put the trim (dogfightTask.GUIDE with alphaTrim) on for every trainer pilot on 2026-12-22, and two of the
// seven had been flown with it. Its trainers and gunners as they are now (kept apart, the gunners' lead carried on, 240 s) at scale 2 from the beam, behind, head-on and mixed, the rule at the guns: three trainers against middle gunners
// flown by the PD autopilot (PD, PDPLAIN), the fruit fly trained to fly (FLYER, FLYERPLAIN) and the GPU Brain trained to fly (GFLYER, GFLYERPLAIN), with the trim and without; five trainers of the fruit fly trained to fight against ace
// gunners (ACE5); and one of it and one of the GPU Brain trained to fight against middle ones (ONE, GONE). Seeds 11901-12028, 128 a start, so the usual rules are doubled. Per fight the bomber's end and when, each trainer's end, the
// rounds the trainers fired, the hits on the bomber, the hits and the rounds of its gunners and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares. Writes
// brain/rig-results/bomber-trainer-skills.json unread; --read reads it once. The gate is tools/ship/bomberTrainerSkills-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { wrapTrainers } from "../../brain/bomberKeepApart.mjs";
import { PAGE_GUIDE, PLAIN_GUIDE } from "./bomberGpuBeam.mjs";
import { KINDS, FELL } from "./bomberJetsBehind.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-trainer-skills.json");
// the page's own names for its pilots, and the files it loads them from; null is BF.build's default, the PD autopilot
export const PILOT_FILES = Object.freeze({ flight: "pilotFlightWeightsDefault.json", dogfight: "pilotDogfightWeightsDefault.json", gpuFlight: "pilotFlightMlpWeightsDefault.json", gpuDogfight: "pilotDogfightMlpWeightsDefault.json" });
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights), PILOTS = Object.freeze({ pd: null, ...Object.fromEntries(Object.entries(PILOT_FILES).map(([id, f]) => [id, (id.startsWith("gpu") ? MF : PF).pilotFor(weights(f))])) });
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 11901 + i)), SHARES = 4, SECONDS = 240;
const setup = (pilot, trainers, gunners, trim) => Object.freeze({ pilot, trainers, gunners, trim });
export const SETUPS = Object.freeze({ pd: setup("pd", 3, "middle", true), pdplain: setup("pd", 3, "middle", false), flyer: setup("flight", 3, "middle", true), flyerplain: setup("flight", 3, "middle", false), gflyer: setup("gpuFlight", 3, "middle", true), gflyerplain: setup("gpuFlight", 3, "middle", false),
    ace5: setup("dogfight", 5, "ace", true), one: setup("dogfight", 1, "middle", true), gone: setup("gpuDogfight", 1, "middle", true) });
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 8, LEAST = 12, TOTAL = Object.freeze([128, 384]), SILENCED = 128, HURT = 64;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberTrainerSkills: no arm ${name}`);
    // the lead is said here, so that this round reproduces whatever the default becomes
    const b = BF.build(seed, S.kind, { fighters: S.trainers, gunners: { ...BF.GUNNERS[S.gunners], fullLead: true }, fighterClass: "trainer", seconds: SECONDS, pilot: PILOTS[S.pilot] });
    b.arena.crafts.slice(1).forEach((c, i) => { c.guide = !S.trim || (S.pilot === "gpuDogfight" && b.scenario.fighters[i].kind === "beam") ? PLAIN_GUIDE : PAGE_GUIDE; });
    wrapTrainers(b.arena);
    return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), bomber = arena.crafts[0], trainers = arena.crafts.slice(1); let endAt = null;
    while (!arena.done) { A.stepArena(arena); if (endAt === null && bomber.status !== "airborne") endAt = arena.t; }
    const t = BF.tally(arena);
    return { seed, arm: name, bomber: bomber.status, endAt, fighters: trainers.map((c) => c.status), shots: trainers.reduce((n, c) => n + c.gun.fired, 0), hits: t.hitsOnBomber, landed: t.bomber.hitsDealt, fired: t.bomber.seatRounds, tick: arena.i };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, lostBy = {};
        for (const s of F.flatMap((f) => f.fighters)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, medianS: median(F.map((f) => f.tick / 30)), medianShots: median(F.map((f) => f.shots)), landed: F.reduce((q, f) => q + f.landed, 0), shot: lostBy.destroyed || 0, lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`), gate = (...ss) => (!valid ? "VOID" : ss.flatMap(arms).some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const D = (s) => total[s].down, says = (s, yes) => gate(s) ?? (why[s].length ? `NOT SHOWN (${why[s].join("; ")})` : yes), hurt = (s, by, yes) => gate(s, `${s}plain`) ?? (D(`${s}plain`) - D(s) >= by ? yes : `NOT SHOWN (${D(s)} with it, ${D(`${s}plain`)} without, of 512)`), many = (s) => `NOT SHOWN (${D(s)} of 512 down)`;
    return { per, valid, unflyable, total, why,
        r1: hurt("pd", SILENCED, "THE TRIM SILENCES THE PD AUTOPILOT"),
        r2: says("pdplain", "WITHOUT IT MIDDLE GUNNERS SUIT IT"),
        r3: hurt("flyer", HURT, "IT HURTS THE FRUIT FLY TRAINED TO FLY"),
        r4: hurt("gflyer", HURT, "AND THE GPU BRAIN TRAINED TO FLY"),
        r5: gate("ace5") ?? (D("ace5") < TOTAL[0] ? "ACE GUNNERS STOP FIVE TRAINERS" : many("ace5")),
        r6: gate("one") ?? (D("one") > TOTAL[1] ? "ONE FRUIT FLY TRAINER IS TOO MANY FOR MIDDLE GUNNERS" : many("one")),
        r7: says("gone", "ONE GPU BRAIN TRAINER SUITS THEM") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberTrainerSkills", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-trainer-skills", registered: "docs/BOMBER-TRAINER-SKILLS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
