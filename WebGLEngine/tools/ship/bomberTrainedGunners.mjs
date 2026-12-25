// WebGLEngine/tools/ship/bomberTrainedGunners.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GUNNERS TRAINED FOR THIS BOMBER, AGAINST TODAY'S FIGHTERS (registered first in docs/BOMBER-TRAINED-GUNNERS.md, before this code). bomber.html's own fights at scale 2 from the beam, behind, head-on and mixed: PAGE (three
// fruit fly trainers, regular sight, the hand gunner's rule), then the green sight with a network trained for this bomber as every seat's hand: FLY3 and FLY4 (three and four fruit fly trainers, FLYNET, the fruit fly's), MLP3 and
// MLP4 (the same, GPUNET, the GPU Brain's), BRAIN3 (three GPU Brain trainers, FLYNET), JET2 (two jets, FLYNET); and FLY3R (FLYNET behind the regular sight). Trainers as the page flies them: 240 s, the trim but for the GPU
// Brain's that start on the beam, kept apart. Jets as the page builds them: the jet default, 300 s, no radius option, JL.wrapPage by each jet's start. Seeds 10301-10364. Per fight the bomber's end and when, each fighter's
// end, the hits, the rounds its gunners fired and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-trained-gunners.json
// unread; --read reads it once. The gate is tools/ship/bomberTrainedGunners-selfcheck.mjs.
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
import { PILOT_FILES } from "./bomberTrimConfirm.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-trained-gunners.json");
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights);
const PILOTS = { fly: PF.pilotFor(weights(PILOT_FILES.fly)), gpu: MF.pilotFor(weights(PILOT_FILES.gpu)) };
const HAND_FILES = Object.freeze({ flynet: "bomberSeatGunnerWeights.json", gpunet: "bomberSeatGunnerMlpWeights.json" });
export const HANDS = Object.freeze({ rule: null, flynet: Object.freeze({ module: SG, weights: weights(HAND_FILES.flynet) }), gpunet: Object.freeze({ module: MG, weights: weights(HAND_FILES.gpunet) }) });
export const SEEDS = Object.freeze(Array.from({ length: 64 }, (_, i) => 10301 + i)), SHARES = 4, TRAINER_SECONDS = 240, JET_SECONDS = 300;
const setup = (by, fighters, gunners, hand) => Object.freeze({ by, fighters, gunners, hand });
export const SETUPS = Object.freeze({ page: setup("fly", 3, "regular", "rule"), fly3: setup("fly", 3, "green", "flynet"), mlp3: setup("fly", 3, "green", "gpunet"), fly4: setup("fly", 4, "green", "flynet"), mlp4: setup("fly", 4, "green", "gpunet"), fly3r: setup("fly", 3, "regular", "flynet"), brain3: setup("gpu", 3, "green", "flynet"), jet2: setup("jet", 2, "green", "flynet") });
export const OPENING = Object.freeze(["fly3", "mlp3", "fly4", "mlp4"]);
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberTrainedGunners: no arm ${name}`);
    const o = { fighters: S.fighters, gunners: S.gunners, network: HANDS[S.hand] };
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
    return { seed, arm: name, bomber: bomber.status, endAt, fighters: arena.crafts.slice(1).map((c) => c.status), hits: t.hitsOnBomber, fired: t.bomber.seatRounds, tick: arena.i };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, lostBy = {};
        for (const s of F.flatMap((f) => f.fighters)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, medianS: median(F.map((f) => f.tick / 30)), medianFired: median(F.map((f) => f.fired)), lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`), gate = (...ss) => (!valid ? "VOID" : ss.flatMap(arms).some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < 6 ? [`${k}: ${x.down} down`] : []), ...(x.survived < 6 ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < 64 || total[s].down > 192 ? [`${total[s].down} down in all`] : [])]]));
    const fair = (s) => !why[s].length, says = (s, yes, no = "NOT SHOWN") => (fair(s) ? yes : `${no} (${why[s].join("; ")})`), suits = OPENING.filter(fair), off = (s) => Math.abs(total[s].down - 128), more = per["fly3-head-on"].down - per["page-head-on"].down;
    return { per, valid, unflyable, total, why,
        r1: gate(...OPENING) ?? (suits.length ? `TRAINED GUNNERS MAKE THE FRUIT FLY'S FIGHT FAIR: ${suits.join(", ")}` : `NOT SHOWN (${OPENING.map((s) => `${s}: ${why[s].join("; ")}`).join(" | ")})`),
        r2: gate("fly3", "page") ?? (more >= 6 ? "HEAD-ON OPENS UP" : `NOT SHOWN (${per["page-head-on"].down} -> ${per["fly3-head-on"].down})`),
        r3: gate(...OPENING) ?? (suits.length ? `THE EVENEST IS ${suits.reduce((b, s) => (off(s) < off(b) ? s : b))}` : "NONE"),
        r4: gate("brain3") ?? says("brain3", "THE SAME GUNNERS SUIT THE GPU BRAIN"),
        r5: gate("jet2") ?? says("jet2", "THE SAME GUNNERS SUIT THE JETS"),
        r6: gate("fly3r") ?? (total.fly3r.down <= 12 ? "ON THE DEFAULT SIGHT THE TRAINERS ARE HOPELESS" : `NOT SHOWN (${total.fly3r.down} of 256 down)`),
        r7: gate("page") ?? says("page", "TODAY'S OPENING FIGHT IS FAIR", "TODAY'S OPENING FIGHT IS NOT FAIR") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberTrainedGunners", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-trained-gunners", registered: "docs/BOMBER-TRAINED-GUNNERS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
