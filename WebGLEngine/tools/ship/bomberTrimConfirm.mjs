// WebGLEngine/tools/ship/bomberTrimConfirm.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE TRIM CONFIRMED ON FRESH SEEDS, FOR THE PAGE'S THREE FIGHTING PILOTS (registered first in docs/BOMBER-TRIM-CONFIRM.md, before this code). bomber.html's trainer fight (three trainers, regular gunners, scale 2,
// 240 s) from the beam, behind, head-on and mixed, with the head-on aim round's BASE and TRIM guides (tools/ship/bomberHeadonAim.mjs's GUIDES), flown by FLY (the fruit fly trained to fight, the page's opening
// pilot), GPU (the GPU Brain trained to fight, its CPU twin) and PD (the autopilot); seeds 9601-9664. Per fight the bomber's end and when, each trainer's end, the hits and the tick. DOWN is shot down, SURVIVED
// still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-trim-confirm.json unread; --read reads it once.
// The gate is tools/ship/bomberTrimConfirm-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { GUIDES } from "./bomberHeadonAim.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-trim-confirm.json");
export const PILOT_FILES = Object.freeze({ fly: "pilotDogfightWeightsDefault.json", gpu: "pilotDogfightMlpWeightsDefault.json" });
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights);
/** null is BF.build's default, the PD autopilot. */
const PILOT_FNS = { fly: PF.pilotFor(weights(PILOT_FILES.fly)), gpu: MF.pilotFor(weights(PILOT_FILES.gpu)), pd: null };
export const SEEDS = Object.freeze(Array.from({ length: 64 }, (_, i) => 9601 + i)), SHARES = 4, SECONDS = 240;
export const PILOTS = Object.freeze(["fly", "gpu", "pd"]), AIMS = Object.freeze(["base", "trim"]), KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(PILOTS.flatMap((pilot) => AIMS.flatMap((aim) => KINDS.map((kind) => [`${pilot}-${aim}-${kind}`, Object.freeze({ pilot, aim, kind })])))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberTrimConfirm: no arm ${name}`);
    const b = BF.build(seed, S.kind, { fighters: 3, gunners: "regular", fighterClass: "trainer", seconds: SECONDS, pilot: PILOT_FNS[S.pilot] });
    b.arena.crafts.slice(1).forEach((c) => { c.guide = GUIDES[S.aim]; });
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
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`), gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const total = Object.fromEntries(PILOTS.flatMap((p) => AIMS.map((a) => [`${p}-${a}`, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, arms(`${p}-${a}`).reduce((n, x) => n + per[x][k], 0)]))])));
    const T = total["fly-trim"], unfair = [...KINDS.flatMap((k) => { const x = per[`fly-trim-${k}`]; return [...(x.down < 6 ? [`${k}: ${x.down} down`] : []), ...(x.survived < 6 ? [`${k}: ${x.survived} survive`] : [])]; }), ...(T.down < 64 || T.down > 192 ? [`${T.down} down in all`] : [])];
    const spoiled = (p) => [...(total[`${p}-trim`].down < total[`${p}-base`].down - 10 ? [`${total[`${p}-trim`].down} down against ${total[`${p}-base`].down}`] : []), ...(total[`${p}-trim`].survived < 24 ? [`${total[`${p}-trim`].survived} survive`] : [])];
    const says = (why, yes) => (why.length ? `NOT SHOWN (${why.join("; ")})` : yes), heads = (a) => PILOTS.map((p) => `${p}-${a}-head-on`), headOnRammed = Object.fromEntries(AIMS.map((a) => [a, heads(a).reduce((n, x) => n + per[x].rammed, 0)]));
    return { per, valid, unflyable, total, headOnRammed,
        r1: gate(...arms("fly-trim")) ?? says(unfair, "THE TRIM IS FAIR ON FRESH SEEDS"),
        r2: gate(...arms("fly-trim"), ...arms("fly-base")) ?? (T.down - total["fly-base"].down >= 40 ? "THE TRIM BEATS TODAY'S AIM" : "NOT SHOWN"),
        r3: gate(...arms("gpu-trim"), ...arms("gpu-base")) ?? says(spoiled("gpu"), "THE GPU BRAIN'S FIGHT IS NOT SPOILED"),
        r4: gate(...arms("pd-trim"), ...arms("pd-base")) ?? says(spoiled("pd"), "THE AUTOPILOT'S FIGHT IS NOT SPOILED"),
        r5: gate(...heads("trim"), ...heads("base")) ?? (headOnRammed.trim <= headOnRammed.base + 3 ? "THE TRIM DOES NOT RAM" : "NOT SHOWN") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberTrimConfirm", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-trim-confirm", registered: "docs/BOMBER-TRIM-CONFIRM.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
