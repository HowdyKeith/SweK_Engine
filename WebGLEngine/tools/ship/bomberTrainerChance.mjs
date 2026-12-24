// WebGLEngine/tools/ship/bomberTrainerChance.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT WOULD GIVE THE TRAINERS A CHANCE (registered first in docs/BOMBER-TRAINER-CHANCE.md, before this code). The page's trainer fight (scale 2, BF.SECONDS, BF.build's default pilots, the hand gunner's rule, no
// wrapping) from the beam, behind, head-on and mixed: REG-3, REG-5 and REG-8 (that many trainers, regular gunners), MID-3 and MID-5 (MIDDLE gunners, halfway between regular and green in every number); seeds
// 9001-9032. Per fight the bomber's end, each trainer's, the hits on the bomber and the tick it stopped on. A bomber is DOWN when shot down, SURVIVED when still airborne, RAMMED when lost in a collision.
// Flies the seeds in four parallel shares (a fight depends only on its seed and arm). Writes brain/rig-results/bomber-trainer-chance.json unread; --read reads it once.
// The gate is tools/ship/bomberTrainerChance-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-trainer-chance.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 9001 + i)), SHARES = 4;
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const MIDDLE = Object.freeze({ delay: 0.5, sigma: 0.045, observe: Object.freeze({ window: 0.55, sigmaRange: 0.015 }) });
export const SETUPS = Object.freeze({ "reg-3": { fighters: 3, gunners: "regular" }, "reg-5": { fighters: 5, gunners: "regular" }, "reg-8": { fighters: 8, gunners: "regular" }, "mid-3": { fighters: 3, gunners: MIDDLE }, "mid-5": { fighters: 5, gunners: MIDDLE } });
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberTrainerChance: no arm ${name}`);
    return BF.build(seed, S.kind, { fighterClass: "trainer", fighters: S.fighters, gunners: S.gunners });
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name);
    A.runArena(arena);
    return { seed, arm: name, bomberStatus: arena.crafts[0].status, fighters: arena.crafts.slice(1).map((c) => c.status), hits: BF.tally(arena).hitsOnBomber, tick: arena.i };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), T = F.flatMap((f) => f.fighters), n = (s) => F.filter((f) => f.bomberStatus === s).length, lostBy = {};
        for (const s of T) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomberStatus)).length, hitFights: F.filter((f) => f.hits > 0).length, trainers: T.length, trainersLost: T.filter((s) => s !== "airborne").length, lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const arms = (s) => KINDS.map((k) => `${s}-${k}`), sum = (as, key) => as.reduce((n, a) => n + per[a][key], 0), total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, { down: sum(arms(s), "down"), survived: sum(arms(s), "survived"), rammed: sum(arms(s), "rammed") }]));
    const heads = Object.keys(SETUPS).filter((s) => s !== "reg-3").map((s) => `${s}-head-on`), headOnDown = sum(heads, "down"), two = (s) => total[s].down >= 12 && total[s].survived >= 12;
    return { per, valid, unflyable, total, headOnDown,
        r1: gate(...arms("reg-5")) ?? (total["reg-5"].down >= 12 ? "FIVE TRAINERS HAVE A CHANCE" : "NOT SHOWN"),
        r2: gate(...arms("reg-8")) ?? (total["reg-8"].down >= 12 ? "EIGHT TRAINERS HAVE A CHANCE" : "NOT SHOWN"),
        r3: gate(...arms("mid-3")) ?? (two("mid-3") ? "MIDDLE GUNNERS MAKE IT TWO-SIDED" : "NOT SHOWN"),
        r4: gate(...arms("mid-5")) ?? (two("mid-5") ? "MIDDLE GUNNERS AND FIVE MAKE IT TWO-SIDED" : "NOT SHOWN"),
        r5: gate(...heads) ?? (headOnDown <= 3 ? "HEAD-ON STAYS HOPELESS" : "NOT SHOWN") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberTrainerChance", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-trainer-chance", registered: "docs/BOMBER-TRAINER-CHANCE.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
