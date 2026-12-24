// WebGLEngine/tools/ship/bomberTrainedConfirm.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE TWO FIGHTS THE PAGE CAN NOW SET UP WITHOUT GOOD EVIDENCE (registered first in docs/BOMBER-TRAINED-CONFIRM.md, before this code). bomber.html's own fights at scale 2 from the beam, behind, head-on and mixed, against the
// gunners trained for this bomber behind the green sight: JETS (two jets, FLYNET, the fruit fly's network), JETSG (two jets, GPUNET, the GPU Brain's) and BRAING (three GPU Brain trainers, GPUNET); and JETS0, the page's jets as
// it opens them (two, regular sight, the hand gunner's rule). Flown exactly as tools/ship/bomberTrainedGunners.mjs flies them: jets 300 s, no radius option, JL.wrapPage by each jet's start; trainers 240 s, the trim but for those
// that start on the beam, kept apart. Seeds 10401-10528, 128 a start, so the usual rules are doubled. Per fight the bomber's end and when, each fighter's end, the hits, the rounds its gunners fired and the tick. DOWN is shot
// down, SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-trained-confirm.json unread; --read reads it once. The gate is
// tools/ship/bomberTrainedConfirm-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { wrapTrainers } from "../../brain/bomberKeepApart.mjs";
import { PAGE_GUIDE, PLAIN_GUIDE } from "./bomberGpuBeam.mjs";
import { HANDS } from "./bomberTrainedGunners.mjs";
import { PILOT_FILES } from "./bomberTrimConfirm.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-trained-confirm.json");
const GPU = MF.pilotFor(Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, PILOT_FILES.gpu), "utf8")).weights));
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 10401 + i)), SHARES = 4, TRAINER_SECONDS = 240, JET_SECONDS = 300;
const setup = (jets, fighters, gunners, hand) => Object.freeze({ jets, fighters, gunners, hand });
export const SETUPS = Object.freeze({ jets: setup(true, 2, "green", "flynet"), jetsg: setup(true, 2, "green", "gpunet"), braing: setup(false, 3, "green", "gpunet"), jets0: setup(true, 2, "regular", "rule") });
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 8, LEAST = 12, TOTAL = Object.freeze([128, 384]), FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberTrainedConfirm: no arm ${name}`);
    const o = { fighters: S.fighters, gunners: S.gunners, network: HANDS[S.hand] };
    if (S.jets) {
        const b = BF.build(seed, S.kind, { ...o, fighterClass: "jet", seconds: JET_SECONDS });
        JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind));
        return b;
    }
    const b = BF.build(seed, S.kind, { ...o, fighterClass: "trainer", seconds: TRAINER_SECONDS, pilot: GPU });
    b.arena.crafts.slice(1).forEach((c, i) => { c.guide = b.scenario.fighters[i].kind === "beam" ? PLAIN_GUIDE : PAGE_GUIDE; });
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
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const says = (s, yes) => gate(s) ?? (why[s].length ? `NOT SHOWN (${why[s].join("; ")})` : yes), behind = per["jets-stern"].down, behind0 = per["jets0-stern"].down;
    return { per, valid, unflyable, total, why,
        r1: says("jets", "THE TRAINED GUNNERS SUIT THE JETS"),
        r2: says("braing", "THE GPU BRAIN'S GUNNERS SUIT ITS TRAINERS"),
        r3: says("jetsg", "THE GPU BRAIN'S GUNNERS SUIT THE JETS"),
        r4: gate("jets", "jets0") ?? (behind - behind0 >= 10 ? "FROM BEHIND THE JETS WIN MORE AGAINST THEM" : `NOT SHOWN (${behind0} -> ${behind})`),
        r5: says("jets0", "THE PAGE'S JETS STAY FAIR") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberTrainedConfirm", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-trained-confirm", registered: "docs/BOMBER-TRAINED-CONFIRM.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
