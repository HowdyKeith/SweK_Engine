// WebGLEngine/tools/ship/bomberSharperSights.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// HOW MANY ATTACKERS THE TRAINED GUNNERS NEED BEHIND A SHARPER SIGHT (registered first in docs/BOMBER-SHARPER-SIGHTS.md, before this code). With a gunners' hand trained for this bomber bomber.html sends three trainers or two jets whatever
// the sight. The page's own fights at scale 2 from the beam, behind, head-on and mixed, behind the middle, regular and ace sights: nine new numbers of attackers, each beside today's (PAIRS), and two jets at middle. The hands: F is FLYNET, the
// fruit fly's trained for this bomber, G is GPUNET, the GPU Brain's. The attackers: FLY and GPU are trainers flown by the pilot of that name trained to fight, 240 s, the trim but for the GPU Brain's that start on the beam, kept apart, and the
// fruit fly's with the sharper turn; JET the jet default, 300 s, its aim in a turn corrected, JL.wrapPage by each jet's start, met from 900 m and watched for 1.5 s. Seeds 15101-15228, 128 a start. Per fight the bomber's end and when, each
// attacker's end, the hits on the bomber, the hits and the rounds of its gunners and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares. Writes
// brain/rig-results/bomber-sharper-sights.json unread; --read reads it once. The gate is tools/ship/bomberSharperSights-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as SP from "../../brain/bomberSharpPass.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { PAGE_GUIDE, PLAIN_GUIDE } from "./bomberGpuBeam.mjs";
import { KINDS, FELL } from "./bomberJetsBehind.mjs";
import { JET_AIM, JET_SECONDS, REACH, WATCH } from "./bomberJetSkills.mjs";
import { HANDS } from "./bomberTrainedGunners.mjs";
import { PILOT_FILES } from "./bomberTrainerSkills.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-sharper-sights.json");
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights);
const PILOTS = Object.freeze({ fly: PF.pilotFor(weights(PILOT_FILES.dogfight)), gpu: MF.pilotFor(weights(PILOT_FILES.gpuDogfight)) }), HAND_OF = Object.freeze({ f: "flynet", g: "gpunet" });
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 15101 + i)), SHARES = 4, TRAINER_SECONDS = 240;
/** Each new number, and today's for the same hand, attackers and sight. */
export const PAIRS = Object.freeze([["f-fly4-middle", "f-fly3-middle"], ["f-gpu5-middle", "f-gpu3-middle"], ["f-fly5-regular", "f-fly3-regular"], ["f-jet3-regular", "f-jet2-regular"], ["f-fly5-ace", "f-fly3-ace"], ["f-jet3-ace", "f-jet2-ace"],
    ["g-fly4-middle", "g-fly3-middle"], ["g-gpu5-middle", "g-gpu3-middle"], ["g-jet3-regular", "g-jet2-regular"]].map(Object.freeze)), MIDDLE_JETS = Object.freeze(["f-jet2-middle", "g-jet2-middle"]);
/** A setup is its name: the hand, the attackers and how many, the sight. */
const setup = (name) => { const [, h, by, n, sight] = /^([fg])-(fly|gpu|jet)(\d)-(middle|regular|ace)$/.exec(name); return Object.freeze({ hand: HAND_OF[h], by, number: Number(n), sight }); };
export const SETUPS = Object.freeze(Object.fromEntries([...PAIRS.flat(), ...MIDDLE_JETS].map((s) => [s, setup(s)])));
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 8, LEAST = 12, TOTAL = Object.freeze([128, 384]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberSharperSights: no arm ${name}`);
    // the lead, the reach and the watch are said here, so that this round reproduces whatever the defaults become
    const G = BF.GUNNERS[S.sight], jet = S.by === "jet", gunners = { ...G, fullLead: true, ...(jet ? { maxRange: REACH, observe: { ...G.observe, window: WATCH } } : {}) };
    const b = BF.build(seed, S.kind, { fighters: S.number, gunners, network: HANDS[S.hand], ...(jet ? { fighterClass: "jet", seconds: JET_SECONDS } : { fighterClass: "trainer", seconds: TRAINER_SECONDS, pilot: PILOTS[S.by] }) }), attackers = b.arena.crafts.slice(1), kinds = b.scenario.fighters.map((q) => q.kind);
    if (jet) { for (const c of attackers) c.guide = Object.freeze({ ...c.guide, ...JET_AIM }); JL.wrapPage(b.arena, kinds); }
    else { attackers.forEach((c, i) => { c.guide = S.by === "gpu" && kinds[i] === "beam" ? PLAIN_GUIDE : PAGE_GUIDE; }); KA.wrapTrainers(b.arena); if (S.by === "fly") SP.wrapTrainers(b.arena); }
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
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, sum = (k) => F.reduce((q, f) => q + f[k], 0);
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, medianS: median(F.map((f) => f.tick / 30)), lost: F.reduce((q, f) => q + f.fighters.filter((s) => s !== "airborne").length, 0), landed: sum("landed"), fired: sum("fired") };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Set(fights.map((f) => `${f.arm} ${f.seed}`)), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`);
    const gate = (...ss) => (!valid ? "VOID" : ss.flatMap(arms).some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null), names = Object.keys(SETUPS), total = Object.fromEntries(names.map((s) => [s, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(names.map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const each = Object.fromEntries(names.map((s) => [s, gate(s) ?? (why[s].length ? `NOT FAIR (${why[s].join("; ")})` : "FAIR")])), fresh = PAIRS.map((p) => p[0]), today = PAIRS.map((p) => p[1]), fails = (ss) => ss.filter((s) => why[s].length).map((s) => `${s}: ${why[s].join("; ")}`), isFair = (s) => each[s] === "FAIR", D = (s) => total[s].down;
    return { valid, unflyable, per, total, why, each,
        // what the page could take: a new number that is fair where today's is not
        could: PAIRS.filter(([p, q]) => isFair(p) && each[q].startsWith("NOT FAIR")).map((p) => p[0]),
        r1: gate(...fresh) ?? (fails(fresh).length ? `NOT SHOWN (${fails(fresh).join(" | ")})` : "THE NINE NEW NUMBERS ARE FAIR FIGHTS"),
        r2: gate(...today) ?? (today.some(isFair) ? `NOT SHOWN (fair: ${today.filter(isFair).join(", ")})` : "TODAY'S NINE ARE NOT"),
        r3: gate(...MIDDLE_JETS) ?? (fails(MIDDLE_JETS).length ? `NOT SHOWN (${fails(MIDDLE_JETS).join(" | ")})` : "TWO JETS SUIT THE MIDDLE SIGHT"),
        r4: gate("f-fly5-ace", "f-fly5-regular") ?? (D("f-fly5-ace") >= D("f-fly5-regular") ? "ACE IS NO BETTER THAN REGULAR FOR THE FRUIT FLY'S HAND" : `NOT SHOWN (${D("f-fly5-ace")} down at ace, ${D("f-fly5-regular")} at regular)`) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberSharperSights", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-sharper-sights", registered: "docs/BOMBER-SHARPER-SIGHTS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
