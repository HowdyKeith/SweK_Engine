// WebGLEngine/tools/ship/bomberBigTrainers.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PAGE'S TRAINERS AGAINST BIGGER BOMBERS (registered first in docs/BOMBER-BIG-TRAINERS.md, before this code). bomber.html's trainer fight as it was at registration (three trainers, the trim, regular gunners,
// 240 s) at scales 2, 3 and 4 from the beam, behind, head-on and mixed, flown by FLY (the fruit fly trained to fight, the page's opening pilot) and GPU (the GPU Brain trained to fight); seeds 9901-9964. Per fight
// the bomber's end and when, each trainer's end, the hits and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares.
// Writes brain/rig-results/bomber-big-trainers.json unread; --read reads it once. The gate is tools/ship/bomberBigTrainers-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { PILOT_FILES } from "./bomberTrimConfirm.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-big-trainers.json");
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights);
const PILOT_FNS = { fly: PF.pilotFor(weights(PILOT_FILES.fly)), gpu: MF.pilotFor(weights(PILOT_FILES.gpu)) };
export const SEEDS = Object.freeze(Array.from({ length: 64 }, (_, i) => 9901 + i)), SHARES = 4, SECONDS = 240;
export const PAGE_GUIDE = Object.freeze({ ...D.GUIDE, alphaTrim: true });
export const PILOTS = Object.freeze(["fly", "gpu"]), SCALES = Object.freeze([2, 3, 4]), KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(PILOTS.flatMap((pilot) => SCALES.flatMap((scale) => KINDS.map((kind) => [`${pilot}-s${scale}-${kind}`, Object.freeze({ pilot, scale, kind })])))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberBigTrainers: no arm ${name}`);
    const b = BF.build(seed, S.kind, { scale: S.scale, fighters: 3, gunners: "regular", fighterClass: "trainer", seconds: SECONDS, pilot: PILOT_FNS[S.pilot] });
    b.arena.crafts.slice(1).forEach((c) => { c.guide = PAGE_GUIDE; });
    return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), bomber = arena.crafts[0]; let endAt = null;
    while (!arena.done) { A.stepArena(arena); if (endAt === null && bomber.status !== "airborne") endAt = arena.t; }
    return { seed, arm: name, bomber: bomber.status, endAt, trainers: arena.crafts.slice(1).map((c) => c.status), hits: BF.tally(arena).hitsOnBomber, tick: arena.i };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, lostBy = {};
        for (const s of F.flatMap((f) => f.trainers)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, lostBy, toEachOther: Math.max(0, (lostBy.collided || 0) - n("collided")) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`), gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const total = Object.fromEntries(PILOTS.flatMap((p) => SCALES.map((s) => [`${p}-s${s}`, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, arms(`${p}-s${s}`).reduce((n, x) => n + per[x][k], 0)]))]))), off = (s) => Math.abs(total[`fly-s${s}`].down - 128);
    const unfair = (s) => [...["beam", "stern", "mixed"].flatMap((k) => { const x = per[`fly-s${s}-${k}`]; return [...(x.down < 6 ? [`${k}: ${x.down} down`] : []), ...(x.survived < 6 ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[`fly-s${s}`].down < 64 || total[`fly-s${s}`].down > 192 ? [`${total[`fly-s${s}`].down} down in all`] : [])];
    const evenest = SCALES.reduce((b, s) => (off(s) < off(b) || (off(s) === off(b) && b === 2) ? s : b)), serves = [3, 4].filter((s) => !unfair(s).length), can = (p, s, who) => gate(...arms(`${p}-s${s}`)) ?? (total[`${p}-s${s}`].down >= 24 ? `${who} CAN WIN AT ${s}` : "NOT SHOWN");
    return { per, valid, unflyable, total, why: Object.fromEntries([3, 4].map((s) => [s, unfair(s)])),
        "r1@3": can("fly", 3, "THE PAGE'S TRAINERS"), "r1@4": can("fly", 4, "THE PAGE'S TRAINERS"), "r2@3": can("gpu", 3, "THE GPU BRAIN"), "r2@4": can("gpu", 4, "THE GPU BRAIN"),
        r3: gate(...SCALES.flatMap((s) => arms(`fly-s${s}`))) ?? `SCALE ${evenest} IS THE EVENEST`,
        r4: gate("fly-s4-stern") ?? (per["fly-s4-stern"].down <= 2 ? "FROM BEHIND IS LOST AT 4" : "NOT SHOWN"),
        r5: gate(...arms("fly-s3"), ...arms("fly-s4")) ?? (serves.length ? `A SCALE ABOVE 2 SERVES THE PAGE: ${serves.join(", ")}` : "NO SCALE ABOVE 2 SERVES THE PAGE") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberBigTrainers", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-big-trainers", registered: "docs/BOMBER-BIG-TRAINERS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
