// WebGLEngine/tools/ship/bomberApartPilots.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// KEEPING APART THE TRAINERS OF THE PILOTS NOT TRAINED TO FIGHT (registered first in docs/BOMBER-APART-PILOTS.md, before this code). bomber.html keeps its trainers apart (brain/bomberKeepApart.mjs) whichever pilot flies them, and the
// round behind that flew the two pilots trained to fight. Three trainers as the page flies the others' now (no trim, the gunners' lead carried on, 240 s) at scale 2 from the beam, behind, head-on and mixed, flown by the PD autopilot
// (PD), the fruit fly trained to fly (FLYER) and the GPU Brain trained to fly (GFLYER), kept apart and not (the FREE setups), against middle gunners on the hand gunner's rule and against the page's opening ones, FLYNET behind the green
// sight (the NET setups). Seeds 12101-12228, 128 a start. Per fight the bomber's end and when, each trainer's end, how many collided before firing, the rounds the trainers fired, the hits on the bomber, the hits and the rounds of its
// gunners and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision; LOST TO EACH OTHER is trainers lost in collisions, less one for each rammed bomber. Flies the seeds in four parallel shares. Writes
// brain/rig-results/bomber-apart-pilots.json unread; --read reads it once. The gate is tools/ship/bomberApartPilots-selfcheck.mjs.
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
import { PLAIN_GUIDE } from "./bomberGpuBeam.mjs";
import { KINDS, FELL } from "./bomberJetsBehind.mjs";
import { HANDS } from "./bomberTrainedGunners.mjs";
import { PILOT_FILES } from "./bomberTrainerSkills.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-apart-pilots.json");
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights);
const PILOTS = Object.freeze({ pd: null, flight: PF.pilotFor(weights(PILOT_FILES.flight)), gpuFlight: MF.pilotFor(weights(PILOT_FILES.gpuFlight)) });   // null is BF.build's default, the PD autopilot
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 12101 + i)), SHARES = 4, SECONDS = 240, TRAINERS = 3;
const pair = (name, pilot, gunners, hand) => [[name, Object.freeze({ pilot, gunners, hand, apart: true })], [`${name}free`, Object.freeze({ pilot, gunners, hand, apart: false })]];
export const SETUPS = Object.freeze(Object.fromEntries([...pair("pd", "pd", "middle", "rule"), ...pair("flyer", "flight", "middle", "rule"), ...pair("gflyer", "gpuFlight", "middle", "rule"), ...pair("pdnet", "pd", "green", "flynet"), ...pair("flyernet", "flight", "green", "flynet"), ...pair("gflyernet", "gpuFlight", "green", "flynet")]));
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 8, LEAST = 12, TOTAL = Object.freeze([128, 384]), QUARTER = 0.25, CLEAR = 32, RAMS = 6, HARM = 24;
const MIDDLE = ["pd", "flyer", "gflyer"], NET = MIDDLE.map((s) => `${s}net`), both = (ss) => ss.flatMap((s) => [s, `${s}free`]), NAMES = { pd: "THE PD AUTOPILOT", flyer: "THE FRUIT FLY TRAINED TO FLY", gflyer: "THE GPU BRAIN TRAINED TO FLY" };

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberApartPilots: no arm ${name}`);
    // the lead is said here, so that this round reproduces whatever the default becomes
    const b = BF.build(seed, S.kind, { fighters: TRAINERS, gunners: { ...BF.GUNNERS[S.gunners], fullLead: true }, network: HANDS[S.hand], fighterClass: "trainer", seconds: SECONDS, pilot: PILOTS[S.pilot] });
    for (const c of b.arena.crafts.slice(1)) c.guide = PLAIN_GUIDE;
    if (S.apart) wrapTrainers(b.arena);
    return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), bomber = arena.crafts[0], trainers = arena.crafts.slice(1); let endAt = null;
    while (!arena.done) { A.stepArena(arena); if (endAt === null && bomber.status !== "airborne") endAt = arena.t; }
    const t = BF.tally(arena);
    return { seed, arm: name, bomber: bomber.status, endAt, fighters: trainers.map((c) => c.status), cold: trainers.filter((c) => c.status === "collided" && c.gun.fired === 0).length, shots: trainers.reduce((n, c) => n + c.gun.fired, 0), hits: t.hitsOnBomber, landed: t.bomber.hitsDealt, fired: t.bomber.seatRounds, tick: arena.i };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, sum = (k) => F.reduce((q, f) => q + f[k], 0), lostBy = {};
        for (const s of F.flatMap((f) => f.fighters)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, each: (lostBy.collided || 0) - n("collided"), cold: sum("cold"), shot: lostBy.destroyed || 0, lostBy, medianS: median(F.map((f) => f.tick / 30)), shots: sum("shots"), landed: sum("landed") };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`), gate = (...ss) => (!valid ? "VOID" : ss.flatMap(arms).some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["down", "survived", "rammed", "each", "cold", "shots", "landed"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const sum = (ss, k) => ss.reduce((n, s) => n + total[s][k], 0), free = (ss) => ss.map((s) => `${s}free`), says = (yes, bad) => (bad.length ? `NOT SHOWN (${bad.join("; ")})` : yes);
    const helps = (s) => { const w = total[s].down, o = total[`${s}free`].down; return gate(s, `${s}free`) ?? (w - o >= CLEAR ? `IT HELPS ${NAMES[s]}` : o - w >= CLEAR ? `IT HURTS ${NAMES[s]}` : `NO CLEAR DIFFERENCE (${w} with it, ${o} without, of 512)`); };
    const cost = (ss, k, yes, bad) => gate(...both(ss)) ?? says(yes, bad(sum(ss, k), sum(free(ss), k)) ? [`${sum(ss, k)} with it, ${sum(free(ss), k)} without, of 1536`] : []);
    return { per, valid, unflyable, total, why,
        r1: gate(...both(MIDDLE)) ?? says("IT KEEPS THEM APART", MIDDLE.filter((s) => total[s].each > QUARTER * total[`${s}free`].each).map((s) => `${s}: ${total[s].each} with it, ${total[`${s}free`].each} without`)),
        r2: helps("pd"), r3: helps("flyer"), r4: helps("gflyer"),
        r5: gate(...MIDDLE) ?? says("THEIR FIGHTS ARE FAIR", MIDDLE.flatMap((s) => why[s].map((w) => `${s} ${w}`))),
        r6: cost(MIDDLE, "rammed", "IT DOES NOT RAM", (w, o) => w - o > RAMS),
        r7: cost(NET, "down", "NO HARM AGAINST THE OPENING GUNNERS", (w, o) => o - w > HARM) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberApartPilots", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-apart-pilots", registered: "docs/BOMBER-APART-PILOTS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
