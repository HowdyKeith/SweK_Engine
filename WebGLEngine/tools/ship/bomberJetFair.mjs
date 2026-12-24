// WebGLEngine/tools/ship/bomberJetFair.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A FAIRER JET FIGHT: FEWER JETS, OR BETTER GUNNERS (registered first in docs/BOMBER-JET-FAIR.md, before this code). bomber.html's own fights at scale 2 from the beam, behind, head-on and mixed: JET3 (the page: three
// jets, regular gunners), JET2 (two), JET3V and JET2V (the same against VETERAN gunners, halfway from regular to ace in every number) and GPU5V (five trainers flown by the GPU Brain trained to fight, VETERAN gunners).
// Jets as the page builds them: the jet default, 300 s, no radius option, JL.wrapPage by each jet's start. Trainers as the page flies them: 240 s, the trim but for the GPU Brain's beam starters, kept apart. Seeds
// 10101-10164. Per fight the bomber's end and when, each fighter's end, the hits and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision; a fight is OPEN when the bomber and a fighter are
// still flying as its time runs out. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-jet-fair.json unread; --read reads it once. The gate is tools/ship/bomberJetFair-selfcheck.mjs.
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
import { PILOT_FILES } from "./bomberTrimConfirm.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-jet-fair.json");
const GPU = MF.pilotFor(Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, PILOT_FILES.gpu), "utf8")).weights));
export const SEEDS = Object.freeze(Array.from({ length: 64 }, (_, i) => 10101 + i)), SHARES = 4, JET_SECONDS = 300, TRAINER_SECONDS = 240;
export const VETERAN = Object.freeze({ delay: 0.325, sigma: 0.021, observe: Object.freeze({ window: 0.6, sigmaRange: 0.007 }) });
export const SETUPS = Object.freeze({ jet3: Object.freeze({ jets: true, fighters: 3, gunners: "regular" }), jet2: Object.freeze({ jets: true, fighters: 2, gunners: "regular" }), jet3v: Object.freeze({ jets: true, fighters: 3, gunners: VETERAN }), jet2v: Object.freeze({ jets: true, fighters: 2, gunners: VETERAN }), gpu5v: Object.freeze({ jets: false, fighters: 5, gunners: VETERAN }) });
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberJetFair: no arm ${name}`);
    if (S.jets) {
        const b = BF.build(seed, S.kind, { fighters: S.fighters, gunners: S.gunners, fighterClass: "jet", seconds: JET_SECONDS });
        JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind));
        return b;
    }
    const b = BF.build(seed, S.kind, { fighters: S.fighters, gunners: S.gunners, fighterClass: "trainer", seconds: TRAINER_SECONDS, pilot: GPU });
    b.arena.crafts.slice(1).forEach((c, i) => { c.guide = b.scenario.fighters[i].kind === "beam" ? PLAIN_GUIDE : PAGE_GUIDE; });
    wrapTrainers(b.arena);
    return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), bomber = arena.crafts[0]; let endAt = null;
    while (!arena.done) { A.stepArena(arena); if (endAt === null && bomber.status !== "airborne") endAt = arena.t; }
    return { seed, arm: name, bomber: bomber.status, endAt, fighters: arena.crafts.slice(1).map((c) => c.status), hits: BF.tally(arena).hitsOnBomber, tick: arena.i };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, lostBy = {};
        for (const s of F.flatMap((f) => f.fighters)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), open: F.filter((f) => f.bomber === "airborne" && f.fighters.includes("airborne")).length, fell: F.filter((f) => FELL.includes(f.bomber)).length, medianS: median(F.map((f) => f.tick / 30)), lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`), gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["down", "survived", "rammed", "open"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < 6 ? [`${k}: ${x.down} down`] : []), ...(x.survived < 6 ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < 64 || total[s].down > 192 ? [`${total[s].down} down in all`] : [])]]));
    const fair = (s) => !why[s].length, off = (s) => Math.abs(total[s].down - 128), says = (s, yes) => (fair(s) ? yes : `NOT SHOWN (${why[s].join("; ")})`), vets = ["jet3v", "jet2v"].filter(fair), jets = ["jet2", "jet3v", "jet2v"].filter(fair);
    return { per, valid, unflyable, total, why,
        r1: gate(...arms("jet2")) ?? says("jet2", "TWO JETS MAKE IT FAIR"),
        r2: gate(...arms("jet3v"), ...arms("jet2v")) ?? (vets.length ? `VETERAN GUNNERS MAKE IT FAIR: ${vets.join(", ")}` : `VETERAN GUNNERS DO NOT (jet3v: ${why.jet3v.join("; ")} | jet2v: ${why.jet2v.join("; ")})`),
        r3: gate(...arms("jet2"), ...arms("jet3v"), ...arms("jet2v")) ?? (jets.length ? `THE EVENEST JET FIGHT IS ${jets.reduce((b, s) => (off(s) < off(b) ? s : b))}` : "NONE"),
        r4: gate(...arms("jet3")) ?? (fair("jet3") ? "TODAY'S JET FIGHT IS FAIR" : `TODAY'S JET FIGHT IS NOT FAIR (${why.jet3.join("; ")})`),
        r5: gate(...arms("jet2")) ?? (total.jet2.open <= 25 ? "TWO JETS RUN TO A FINISH" : `NOT SHOWN (${total.jet2.open} of 256 open)`),
        r6: gate(...arms("gpu5v")) ?? says("gpu5v", "VETERAN GUNNERS SUIT FIVE GPU BRAINS") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberJetFair", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-jet-fair", registered: "docs/BOMBER-JET-FAIR.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
