// WebGLEngine/tools/ship/bomberGpuFair.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A FAIR FIGHT FOR THE GPU BRAIN'S TRAINERS (registered first in docs/BOMBER-GPU-FAIR.md, before this code). bomber.html's own trainer fight at scale 2, flown by the GPU Brain trained to fight, from the beam, behind,
// head-on and mixed: GPU3 (the page: three trainers, regular gunners), GPU2 (two) and GPU3V (three against the jet round's VETERAN gunners, halfway from regular to ace in every number). Trainers as the page flies them:
// 240 s, the trim but for those that start on the beam, kept apart. Seeds 10201-10264. Per fight the bomber's end and when, each trainer's end, the hits and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED
// lost in a collision; a fight is OPEN when the bomber and a trainer are still flying as its time runs out. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-gpu-fair.json unread; --read reads it
// once. The gate is tools/ship/bomberGpuFair-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { wrapTrainers } from "../../brain/bomberKeepApart.mjs";
import { PAGE_GUIDE, PLAIN_GUIDE } from "./bomberGpuBeam.mjs";
import { VETERAN } from "./bomberJetFair.mjs";
import { PILOT_FILES } from "./bomberTrimConfirm.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-gpu-fair.json");
const GPU = MF.pilotFor(Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, PILOT_FILES.gpu), "utf8")).weights));
export const SEEDS = Object.freeze(Array.from({ length: 64 }, (_, i) => 10201 + i)), SHARES = 4, SECONDS = 240;
export const SETUPS = Object.freeze({ gpu3: Object.freeze({ fighters: 3, gunners: "regular" }), gpu2: Object.freeze({ fighters: 2, gunners: "regular" }), gpu3v: Object.freeze({ fighters: 3, gunners: VETERAN }) });
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberGpuFair: no arm ${name}`);
    const b = BF.build(seed, S.kind, { fighters: S.fighters, gunners: S.gunners, fighterClass: "trainer", seconds: SECONDS, pilot: GPU });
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
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`), gate = (...ss) => (!valid ? "VOID" : ss.flatMap(arms).some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["down", "survived", "rammed", "open"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < 6 ? [`${k}: ${x.down} down`] : []), ...(x.survived < 6 ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < 64 || total[s].down > 192 ? [`${total[s].down} down in all`] : [])]]));
    const says = (s, yes, no = "NOT SHOWN") => (why[s].length ? `${no} (${why[s].join("; ")})` : yes), off = (s, k) => Math.abs(per[`${s}-${k}`].down - 32), worse = KINDS.filter((k) => off("gpu2", k) - off("gpu3", k) > 6);
    return { per, valid, unflyable, total, why,
        r1: gate("gpu2") ?? says("gpu2", "TWO TRAINERS MAKE IT FAIR"),
        r2: gate("gpu3v") ?? says("gpu3v", "VETERAN GUNNERS MAKE IT FAIR"),
        r3: gate("gpu3") ?? says("gpu3", "TODAY'S FIGHT IS FAIR", "TODAY'S FIGHT IS NOT FAIR"),
        r4: gate("gpu2", "gpu3") ?? (worse.length ? `NOT SHOWN (${worse.map((k) => `${k}: ${off("gpu3", k)} -> ${off("gpu2", k)} from even`).join("; ")})` : "NO START GETS LESS EVEN"),
        r5: gate("gpu2") ?? (total.gpu2.open <= 25 ? "TWO TRAINERS RUN TO A FINISH" : `NOT SHOWN (${total.gpu2.open} of 256 open)`) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberGpuFair", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-gpu-fair", registered: "docs/BOMBER-GPU-FAIR.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
