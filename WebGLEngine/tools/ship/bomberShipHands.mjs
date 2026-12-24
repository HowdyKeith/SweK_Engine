// WebGLEngine/tools/ship/bomberShipHands.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GUNNERS' HANDS TRAINED IN THE BATTLESHIP (registered first in docs/BOMBER-SHIP-HANDS.md, before this code). bomber.html offers two gunners' hands trained in the space battleship, SHIPFLY (the fruit fly's network) and SHIPGPU (the
// GPU Brain's), and gave them the regular sight until this round; they were trained behind a green one. The page's fights as they are now at scale 2 from the beam, behind, head-on and mixed: three fruit fly trainers behind the regular sight (FPAGE,
// GPAGE) and behind the green one (FFLY3, GFLY3), four of them against SHIPGPU (GFLY4), three GPU Brain trainers (FBRAIN3, GBRAIN3) and two jets (FJET2, GJET2), the F setups against SHIPFLY and the G ones against SHIPGPU. Trainers: 240 s,
// the trim but for the GPU Brain's that start on the beam, kept apart. Jets: the jet default, 300 s, their aim in a turn corrected, JL.wrapPage by each jet's start, met from 900 m and watched for 1.5 s. Seeds 12301-12428, 128 a start. Per
// fight the bomber's end and when, each fighter's end, the hits on the bomber, the hits and the rounds of its gunners and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel
// shares. Writes brain/rig-results/bomber-ship-hands.json unread; --read reads it once. The gate is tools/ship/bomberShipHands-selfcheck.mjs.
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
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import { wrapTrainers } from "../../brain/bomberKeepApart.mjs";
import { PAGE_GUIDE, PLAIN_GUIDE } from "./bomberGpuBeam.mjs";
import { KINDS, FELL } from "./bomberJetsBehind.mjs";
import { JET_AIM, JET_SECONDS, REACH, WATCH } from "./bomberJetSkills.mjs";
import { PILOT_FILES } from "./bomberTrainerSkills.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-ship-hands.json");
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights);
export const SHIP_FILES = Object.freeze({ shipfly: "seatGunnerWeightsDefault.json", shipgpu: "seatGunnerMlpWeightsDefault.json" });   // the page's own files for the two hands
const HANDS = Object.freeze({ shipfly: Object.freeze({ module: SG, weights: weights(SHIP_FILES.shipfly) }), shipgpu: Object.freeze({ module: MG, weights: weights(SHIP_FILES.shipgpu) }) });
const PILOTS = Object.freeze({ fly: PF.pilotFor(weights(PILOT_FILES.dogfight)), brain: MF.pilotFor(weights(PILOT_FILES.gpuDogfight)) });
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 12301 + i)), SHARES = 4, TRAINER_SECONDS = 240;
const setup = (hand, sight, fighter, number) => Object.freeze({ hand, sight, fighter, number });
export const SETUPS = Object.freeze({ fpage: setup("shipfly", "regular", "fly", 3), ffly3: setup("shipfly", "green", "fly", 3), fbrain3: setup("shipfly", "green", "brain", 3), fjet2: setup("shipfly", "green", "jet", 2),
    gpage: setup("shipgpu", "regular", "fly", 3), gfly3: setup("shipgpu", "green", "fly", 3), gfly4: setup("shipgpu", "green", "fly", 4), gbrain3: setup("shipgpu", "green", "brain", 3), gjet2: setup("shipgpu", "green", "jet", 2) });
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 8, LEAST = 12, TOTAL = Object.freeze([128, 384]), HOPELESS = 24;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberShipHands: no arm ${name}`);
    // the lead, the reach and the watch are said here, so that this round reproduces whatever the defaults become
    const G = BF.GUNNERS[S.sight], jet = S.fighter === "jet", gunners = { ...G, fullLead: true, ...(jet ? { maxRange: REACH, observe: { ...G.observe, window: WATCH } } : {}) };
    const b = BF.build(seed, S.kind, { fighters: S.number, gunners, network: HANDS[S.hand], ...(jet ? { fighterClass: "jet", seconds: JET_SECONDS } : { fighterClass: "trainer", seconds: TRAINER_SECONDS, pilot: PILOTS[S.fighter] }) }), fighters = b.arena.crafts.slice(1), kinds = b.scenario.fighters.map((q) => q.kind);
    if (jet) { for (const c of fighters) c.guide = Object.freeze({ ...c.guide, ...JET_AIM }); JL.wrapPage(b.arena, kinds); }
    else { fighters.forEach((c, i) => { c.guide = S.fighter === "brain" && kinds[i] === "beam" ? PLAIN_GUIDE : PAGE_GUIDE; }); wrapTrainers(b.arena); }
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
    const D = (s) => total[s].down, fair = (s, yes) => gate(s) ?? (why[s].length ? `NOT SHOWN (${why[s].join("; ")})` : yes), both = [...why.fjet2.map((w) => `FJET2 ${w}`), ...why.gjet2.map((w) => `GJET2 ${w}`)];
    return { per, valid, unflyable, total, why, fair: Object.keys(SETUPS).filter((s) => !why[s].length),
        r1: gate("fpage", "gpage") ?? (D("fpage") <= HOPELESS && D("gpage") <= HOPELESS ? "BEHIND THE PAGE'S SIGHT THE TRAINERS ARE HOPELESS" : `NOT SHOWN (FPAGE ${D("fpage")} down, GPAGE ${D("gpage")}, of 512)`),
        r2: fair("ffly3", "GREEN MAKES THE FRUIT FLY'S HAND A FAIR FIGHT"),
        r3: gate("gfly3") ?? (D("gfly3") < TOTAL[0] ? "THREE TRAINERS ARE TOO FEW FOR THE GPU BRAIN'S HAND" : `NOT SHOWN (${D("gfly3")} of 512 down)`),
        r4: fair("gfly4", "FOUR ARE ENOUGH"),
        r5: fair("fbrain3", "THREE GPU BRAIN TRAINERS SUIT THE FRUIT FLY'S HAND"),
        r6: fair("gbrain3", "AND THE GPU BRAIN'S HAND"),
        r7: gate("fjet2", "gjet2") ?? (both.length ? `NOT SHOWN (${both.join("; ")})` : "TWO JETS SUIT BOTH") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberShipHands", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-ship-hands", registered: "docs/BOMBER-SHIP-HANDS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
