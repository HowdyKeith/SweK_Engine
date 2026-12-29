// WebGLEngine/tools/ship/bomberSixAttackers.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// SIX ATTACKERS, OR FIVE, WHERE THREE ARE NO FIGHT (registered first in docs/BOMBER-SIX-ATTACKERS.md, before this code). bomber.html allows five attackers at the most and sends three trainers in five fights where they bring down almost nothing.
// The page's own fights but for the six, at scale 2 from the beam, behind, head-on and mixed: six, five and three trainers (TRIOS). The hands: BF is FLYNET, the fruit fly's trained for the bomber, BG is GPUNET, the GPU Brain's trained for
// it, SF is SHIPFLY, the fruit fly's trained in the battleship. FLY and GPU are trainers flown by the pilot of that name trained to fight, 240 s, the trim but for the GPU Brain's that start on the beam, kept apart, and the fruit fly's with
// the sharper turn. Seeds 15901-16156, 256 a start, so every count of the fairness rule is doubled. Per fight the bomber's end and when, each attacker's end, the hits on the bomber, the hits and the rounds of its gunners and the tick. DOWN
// is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-six-attackers.json unread; --read reads it once. The gate is
// tools/ship/bomberSixAttackers-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as SP from "../../brain/bomberSharpPass.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import { PAGE_GUIDE, PLAIN_GUIDE } from "./bomberGpuBeam.mjs";
import { KINDS, FELL } from "./bomberJetsBehind.mjs";
import { SHIP_FILES } from "./bomberShipHands.mjs";
import { HANDS as BOMBER_HANDS } from "./bomberTrainedGunners.mjs";
import { PILOT_FILES } from "./bomberTrainerSkills.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-six-attackers.json");
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights);
const PILOTS = Object.freeze({ fly: PF.pilotFor(weights(PILOT_FILES.dogfight)), gpu: MF.pilotFor(weights(PILOT_FILES.gpuDogfight)) });
const HANDS = Object.freeze({ bf: BOMBER_HANDS.flynet, bg: BOMBER_HANDS.gpunet, sf: Object.freeze({ module: SG, weights: weights(SHIP_FILES.shipfly) }) });
export const SEEDS = Object.freeze(Array.from({ length: 256 }, (_, i) => 15901 + i)), SHARES = 4, TRAINER_SECONDS = 240;
/** Six, five and today's three for the same hand, attackers and sight. */
export const TRIOS = Object.freeze([["bf", "gpu", "regular"], ["bf", "gpu", "ace"], ["sf", "gpu", "regular"], ["sf", "gpu", "ace"], ["bg", "fly", "regular"]].map(([hand, by, sight]) => Object.freeze([6, 5, 3].map((n) => `${hand}-${by}${n}-${sight}`))));
/** A setup is its name: the hand, the attackers and how many, the sight. */
const setup = (name) => { const [, hand, by, n, sight] = /^(b[fg]|sf)-(fly|gpu)(\d)-(regular|ace)$/.exec(name); return Object.freeze({ hand, by, number: Number(n), sight }); };
export const SETUPS = Object.freeze(Object.fromEntries(TRIOS.flat().map((s) => [s, setup(s)])));
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 16, LEAST = 24, TOTAL = Object.freeze([256, 768]), EVEN = 512;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberSixAttackers: no arm ${name}`);
    // the lead is said here, so that this round reproduces whatever the default becomes
    const b = BF.build(seed, S.kind, { fighters: S.number, gunners: { ...BF.GUNNERS[S.sight], fullLead: true }, network: HANDS[S.hand], fighterClass: "trainer", seconds: TRAINER_SECONDS, pilot: PILOTS[S.by] });
    b.arena.crafts.slice(1).forEach((c, i) => { c.guide = S.by === "gpu" && b.scenario.fighters[i].kind === "beam" ? PLAIN_GUIDE : PAGE_GUIDE; });
    KA.wrapTrainers(b.arena); if (S.by === "fly") SP.wrapTrainers(b.arena);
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
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, gone = (is) => F.reduce((q, f) => q + f.fighters.filter(is).length, 0), sum = (k) => F.reduce((q, f) => q + f[k], 0);
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, medianS: median(F.map((f) => f.tick / 30)), lost: gone((s) => s !== "airborne"), crashed: gone((s) => s === "collided"), landed: sum("landed"), fired: sum("fired") };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Set(fights.map((f) => `${f.arm} ${f.seed}`)), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`);
    const gate = (...ss) => (!valid ? "VOID" : ss.flatMap(arms).some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null), names = Object.keys(SETUPS), total = Object.fromEntries(names.map((s) => [s, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(names.map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const each = Object.fromEntries(names.map((s) => [s, gate(s) ?? (why[s].length ? `NOT FAIR (${why[s].join("; ")})` : "FAIR")])), [six, five, three] = [0, 1, 2].map((i) => TRIOS.map((t) => t[i])), fails = (ss) => ss.filter((s) => why[s].length).map((s) => `${s}: ${why[s].join("; ")}`), isFair = (s) => each[s] === "FAIR", off = (s) => Math.abs(total[s].down - EVEN), farther = TRIOS.filter(([p, q]) => off(p) >= off(q)), fairOnes = (ss) => (ss.some(isFair) ? `NOT SHOWN (fair: ${ss.filter(isFair).join(", ")})` : null);
    return { valid, unflyable, per, total, why, each,
        // what the page could take: of six and five, each that is fair where today's three are not
        could: TRIOS.flatMap(([p, q, t]) => (each[t].startsWith("NOT FAIR") ? [p, q].filter(isFair) : [])),
        r1: gate(...six) ?? (fails(six).length ? `NOT SHOWN (${fails(six).join(" | ")})` : "SIX ARE A FAIR FIGHT IN ALL FIVE"),
        r2: gate(...five) ?? fairOnes(five) ?? "FIVE ARE NOT ENOUGH",
        r3: gate(...three) ?? fairOnes(three) ?? "TODAY'S THREE ARE NOT FAIR",
        r4: gate(...six, ...five) ?? (farther.length ? `NOT SHOWN (${farther.map(([p, q]) => `${p}: ${total[p].down} down, ${total[q].down} with five`).join(" | ")})` : "SIX ARE NEARER TO EVEN THAN FIVE") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberSixAttackers", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-six-attackers", registered: "docs/BOMBER-SIX-ATTACKERS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
