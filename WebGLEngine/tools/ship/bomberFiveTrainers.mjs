// WebGLEngine/tools/ship/bomberFiveTrainers.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// FIVE TRAINERS OF THE SIMPLER PILOTS AGAINST TRAINED GUNNERS (registered first in docs/BOMBER-FIVE-TRAINERS.md, before this code). bomber.html keeps three trainers when a trained gunners' hand is picked while one of the five pilots not
// trained to fight flies, and three have almost no fight. The page's fights as they are now at scale 2 from the beam, behind, head-on and mixed: trainers without the trim, kept apart, 240 s, flown by the PD autopilot (pd), the fruit fly
// trained to fly (flyer) and the GPU Brain trained to fly (gflyer), against gunners behind the green sight who carry the lead on: five trainers against FLYNET and GPUNET, trained for this bomber, and SHIPFLY and SHIPGPU, trained in the
// battleship (the ...5 setups), and three against SHIPGPU (shipgpu3, the page's). Seeds 12501-12628, 128 a start. Per fight the bomber's end and when, each trainer's end, the hits on the bomber, the hits and the rounds of its gunners and
// the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-five-trainers.json unread; --read reads it once. The gate is
// tools/ship/bomberFiveTrainers-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import { wrapTrainers } from "../../brain/bomberKeepApart.mjs";
import { PLAIN_GUIDE } from "./bomberGpuBeam.mjs";
import { KINDS, FELL } from "./bomberJetsBehind.mjs";
import { SHIP_FILES } from "./bomberShipHands.mjs";
import { HANDS as BOMBER_HANDS } from "./bomberTrainedGunners.mjs";
import { PILOT_FILES } from "./bomberTrainerSkills.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-five-trainers.json");
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights);
const HANDS = Object.freeze({ flynet: BOMBER_HANDS.flynet, gpunet: BOMBER_HANDS.gpunet, shipfly: Object.freeze({ module: SG, weights: weights(SHIP_FILES.shipfly) }), shipgpu: Object.freeze({ module: MG, weights: weights(SHIP_FILES.shipgpu) }) });
const PILOTS = Object.freeze({ pd: null, flyer: PF.pilotFor(weights(PILOT_FILES.flight)), gflyer: MF.pilotFor(weights(PILOT_FILES.gpuFlight)) });   // null is BF.build's default, the PD autopilot
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 12501 + i)), SHARES = 4, SECONDS = 240;
const FLIERS = Object.freeze(Object.keys(PILOTS)), FOES = [["flynet", 5], ["gpunet", 5], ["shipfly", 5], ["shipgpu", 5], ["shipgpu", 3]];
export const SETUPS = Object.freeze(Object.fromEntries(FLIERS.flatMap((pilot) => FOES.map(([hand, trainers]) => [`${pilot}-${hand}${trainers}`, Object.freeze({ pilot, hand, trainers })]))));
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 8, LEAST = 12, TOTAL = Object.freeze([128, 384]), FAR_MORE = 48;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberFiveTrainers: no arm ${name}`);
    // the lead is said here, so that this round reproduces whatever the default becomes
    const b = BF.build(seed, S.kind, { fighters: S.trainers, gunners: { ...BF.GUNNERS.green, fullLead: true }, network: HANDS[S.hand], fighterClass: "trainer", seconds: SECONDS, pilot: PILOTS[S.pilot] });
    for (const c of b.arena.crafts.slice(1)) c.guide = PLAIN_GUIDE;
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
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`), gate = (ss) => (!valid ? "VOID" : ss.flatMap(arms).some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const says = (yes, bad) => (bad.length ? `NOT SHOWN (${bad.join("; ")})` : yes), of = (foe) => FLIERS.map((p) => `${p}-${foe}`);
    const suit = (foe, yes) => gate(of(foe)) ?? says(yes, FLIERS.flatMap((p) => why[`${p}-${foe}`].map((w) => `${p} ${w}`)));
    const more = FLIERS.map((p) => [p, total[`${p}-shipgpu5`].down, total[`${p}-shipgpu3`].down]).filter(([, five, three]) => five - three < FAR_MORE);
    return { per, valid, unflyable, total, why, fair: Object.keys(SETUPS).filter((s) => !why[s].length),
        r1: suit("flynet5", "FIVE SUIT THE GUNNERS THE PAGE OPENS WITH"),
        r2: suit("gpunet5", "AND THE GPU BRAIN'S TRAINED FOR THIS BOMBER"),
        r3: suit("shipfly5", "AND THE FRUIT FLY'S TRAINED IN THE BATTLESHIP"),
        r4: suit("shipgpu5", "AND THE GPU BRAIN'S TRAINED IN THE BATTLESHIP"),
        r5: gate([...of("shipgpu5"), ...of("shipgpu3")]) ?? says("FIVE HAVE FAR MORE OF A FIGHT THERE THAN THREE", more.map(([p, five, three]) => `${p}: ${five} with five, ${three} with three, of 512`)) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberFiveTrainers", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-five-trainers", registered: "docs/BOMBER-FIVE-TRAINERS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
