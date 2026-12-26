// WebGLEngine/tools/ship/bomberOwnPilots.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHO FLIES THE BOMBER (registered first in docs/BOMBER-OWN-PILOTS.md, before this code). bomber.html offers seven pilots for the bomber itself and every round has flown it with the PD autopilot. The page's fights as they are now at scale 2
// from the beam, behind, head-on and mixed, against FLYNET behind the green sight: its opening one (open: three trainers flown by the fruit fly trained to fight, the trim, kept apart, 240 s) and two jets (jets: the jet default, 300 s,
// their aim in a turn corrected, JL.wrapPage by each jet's start, met from 900 m and watched for 1.5 s), each with every pilot at the bomber: the PD autopilot (pd), the fruit fly and the GPU Brain on hand weights (hand, gpuhand), trained
// to fly (flyer, gflyer) and trained to fight (fighter, gfighter). Seeds 12701-12828, 128 a start. Per fight the bomber's end and when, how far it strayed from its first height while it flew, each fighter's end, the hits on the bomber, the
// hits and the rounds of its gunners and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision, FELL on the ground without being shot down, which is read here and voids nothing. Flies the seeds in four parallel
// shares. Writes brain/rig-results/bomber-own-pilots.json unread; --read reads it once. The gate is tools/ship/bomberOwnPilots-selfcheck.mjs.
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
import { PAGE_GUIDE } from "./bomberGpuBeam.mjs";
import { KINDS, FELL } from "./bomberJetsBehind.mjs";
import { JET_AIM, JET_SECONDS, REACH, WATCH } from "./bomberJetSkills.mjs";
import { HANDS } from "./bomberTrainedGunners.mjs";
import { PILOT_FILES } from "./bomberTrainerSkills.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-own-pilots.json");
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights);
const PILOTS = Object.freeze({ pd: null, hand: PF.pilotFor(PF.handWeights()), gpuhand: MF.pilotFor(MF.handWeights()), flyer: PF.pilotFor(weights(PILOT_FILES.flight)), gflyer: MF.pilotFor(weights(PILOT_FILES.gpuFlight)), fighter: PF.pilotFor(weights(PILOT_FILES.dogfight)), gfighter: MF.pilotFor(weights(PILOT_FILES.gpuDogfight)) });   // null is BF.build's default, the PD autopilot
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 12701 + i)), SHARES = 4, TRAINER_SECONDS = 240;
const FLIERS = Object.freeze(Object.keys(PILOTS)), FIGHTS = Object.freeze(["open", "jets"]);
export const SETUPS = Object.freeze(Object.fromEntries(FLIERS.flatMap((pilot) => FIGHTS.map((fight) => [`${pilot}-${fight}`, Object.freeze({ pilot, fight })]))));
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const LEAST = 12, TOTAL = Object.freeze([128, 384]), DROPS = 512, SPARED = 2, NEAR = 48;

/** One arm's fight, built. `wrap` (docs/BOMBER-HELD-SPEED.md; null, the default, is this round's) is given the bomber's pilot and answers the one to fly. */
export function armArena(seed, name, wrap = null) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberOwnPilots: no arm ${name}`);
    // the lead, the reach and the watch are said here, so that this round reproduces whatever the defaults become
    const G = BF.GUNNERS.green, jet = S.fight === "jets", gunners = { ...G, fullLead: true, ...(jet ? { maxRange: REACH, observe: { ...G.observe, window: WATCH } } : {}) }, own = PILOTS[S.pilot] ? { bomberPilot: wrap ? wrap(PILOTS[S.pilot]) : PILOTS[S.pilot] } : {};
    const b = BF.build(seed, S.kind, { gunners, network: HANDS.flynet, ...own, ...(jet ? { fighters: 2, fighterClass: "jet", seconds: JET_SECONDS } : { fighters: 3, fighterClass: "trainer", seconds: TRAINER_SECONDS, pilot: PILOTS.fighter }) }), fighters = b.arena.crafts.slice(1);
    if (jet) { for (const c of fighters) c.guide = Object.freeze({ ...c.guide, ...JET_AIM }); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); }
    else { for (const c of fighters) c.guide = PAGE_GUIDE; wrapTrainers(b.arena); }
    return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), bomber = arena.crafts[0], z0 = bomber.state.pos[2]; let endAt = null, stray = 0;
    while (!arena.done) { A.stepArena(arena); if (bomber.status === "airborne") stray = Math.max(stray, Math.abs(bomber.state.pos[2] - z0)); else endAt ??= arena.t; }
    const t = BF.tally(arena);
    return { seed, arm: name, bomber: bomber.status, endAt, stray: Math.round(stray), fighters: arena.crafts.slice(1).map((c) => c.status), hits: t.hitsOnBomber, landed: t.bomber.hitsDealt, fired: t.bomber.seatRounds, tick: arena.i };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, fallen = F.filter((f) => FELL.includes(f.bomber)), at = fallen.map((f) => f.endAt), lostBy = {};
        for (const s of F.flatMap((f) => f.fighters)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: fallen.length, fellAt: fallen.length ? [Math.min(...at), Math.max(...at)] : null, unhit: fallen.filter((f) => f.hits === 0).length, medianStray: median(F.map((f) => f.stray)), mostStray: Math.max(0, ...F.map((f) => f.stray)), medianS: median(F.map((f) => f.tick / 30)), landed: F.reduce((q, f) => q + f.landed, 0), shot: lostBy.destroyed || 0, lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), arms = (s) => KINDS.map((k) => `${s}-${k}`), read = (v) => (valid ? v : "VOID");
    const total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["down", "survived", "rammed", "fell", "unhit"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const fell = Object.fromEntries(FLIERS.map((p) => [p, FIGHTS.reduce((n, f) => n + total[`${p}-${f}`].fell, 0)])), says = (yes, bad) => (bad.length ? `NOT SHOWN (${bad.join("; ")})` : yes), unfair = (p) => FIGHTS.flatMap((f) => why[`${p}-${f}`].map((w) => `${p} ${f} ${w}`));
    const far = ["hand", "gpuhand", "flyer", "gflyer"].flatMap((p) => FIGHTS.filter((f) => Math.abs(total[`${p}-${f}`].down - total[`pd-${f}`].down) > NEAR).map((f) => `${p} ${f}: ${total[`${p}-${f}`].down} down, ${total[`pd-${f}`].down} with the autopilot, of 512`));
    return { per, valid, total, why, fell, fair: Object.keys(SETUPS).filter((s) => !why[s].length),
        r1: read(fell.fighter >= DROPS ? "THE FRUIT FLY TRAINED TO FIGHT CANNOT FLY THE BOMBER" : `NOT SHOWN (${fell.fighter} of 1024 fall)`),
        r2: read(says("NOBODY ELSE DROPS IT", FLIERS.filter((p) => p !== "fighter" && fell[p] > SPARED).map((p) => `${p}: ${fell[p]} of 1024 fall`))),
        r3: read(says("FIVE PILOTS KEEP THE FIGHT FAIR", ["pd", "hand", "gpuhand", "flyer", "gflyer"].flatMap(unfair))),
        r4: read(unfair("gfighter").length ? `THE GPU BRAIN TRAINED TO FIGHT MAKES IT UNEVEN (${unfair("gfighter").join("; ")})` : "NOT SHOWN"),
        r5: read(says("FOUR FLY THE AUTOPILOT'S FIGHT, NEAR ENOUGH", far)) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberOwnPilots", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-own-pilots", registered: "docs/BOMBER-OWN-PILOTS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
