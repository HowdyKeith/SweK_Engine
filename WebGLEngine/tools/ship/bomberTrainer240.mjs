// WebGLEngine/tools/ship/bomberTrainer240.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// TRAINER FIGHTS OF 240 S FROM EVERY START (registered first in docs/BOMBER-TRAINER-240.md, before this code). The page's trainer fight (scale 2, BF.build's default pilots, the hand gunner's rule) flown 240 s from
// the beam, behind, head-on and mixed: REG-3, MID-3 and GRN-3 (three trainers; regular, middle, green gunners) and MID-5 (five, middle); seeds 9301-9332. Per fight the bomber's and each trainer's end and when, the
// hits and the tick, also as they stood at 90 s (today's page). A bomber is DOWN when shot down, SURVIVED when still airborne, RAMMED when lost in a collision. The check: seeds 9301-9304 also flown at 90 s must be
// the 240 s fight as it stood at 90 s. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-trainer-240.json unread; --read reads it once.
// The gate is tools/ship/bomberTrainer240-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-trainer-240.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 9301 + i)), CHECK_SEEDS = SEEDS.slice(0, 4), SHARES = 4, SECONDS = 240, TODAY = 90;
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const SETUPS = Object.freeze({ "reg-3": Object.freeze({ fighters: 3, gunners: "regular" }), "mid-3": Object.freeze({ fighters: 3, gunners: "middle" }), "mid-5": Object.freeze({ fighters: 5, gunners: "middle" }), "grn-3": Object.freeze({ fighters: 3, gunners: "green" }) });
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name, seconds = SECONDS) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberTrainer240: no arm ${name}`);
    return BF.build(seed, S.kind, { fighterClass: "trainer", fighters: S.fighters, gunners: S.gunners, seconds });
}
const standing = (arena) => ({ bomber: arena.crafts[0].status, trainers: arena.crafts.slice(1).map((c) => c.status), hits: BF.tally(arena).hitsOnBomber, tick: arena.i });
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), mark = Math.round(TODAY / arena.dt), ends = new Map(); let at90 = null;
    while (!arena.done) { A.stepArena(arena); for (const c of arena.crafts) if (c.status !== "airborne" && !ends.has(c.id)) ends.set(c.id, arena.t); if (arena.i === mark) at90 = standing(arena); }
    const end = standing(arena);
    return { seed, arm: name, ...end, ends: arena.crafts.map((c) => ends.get(c.id) ?? null), at90: at90 ?? end };   // over before 90 s: it stood as it ended
}
/** The 90 s fight, as today's page flies it. */
export const checkOf = (seed, name) => ({ seed, arm: name, short: standing(A.runArena(armArena(seed, name, TODAY).arena)) });

const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const open = (s) => s.bomber === "airborne" && s.trainers.includes("airborne");
const count = (S) => ({ down: S.filter((s) => s.bomber === "destroyed").length, survived: S.filter((s) => s.bomber === "airborne").length, rammed: S.filter((s) => s.bomber === "collided").length, open: S.filter(open).length });
const flying = (s) => JSON.stringify([s.bomber, s.trainers]);
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), lostBy = {};
        for (const s of F.flatMap((f) => f.trainers)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, at90: count(F.map((f) => f.at90)), at240: count(F), changed: F.filter((f) => flying(f) !== flying(f.at90)).length, fell: F.filter((f) => FELL.includes(f.bomber)).length, medianS: median(F.map((f) => f.tick / 30)), trainers: F.flatMap((f) => f.trainers).length, lostBy };
    }
    return per;
}
export function reading(fights, checks) {
    const per = report(fights), checkHolds = checks.length === CHECK_SEEDS.length * ARMS.length && checks.every((c) => { const f = fights.find((x) => x.seed === c.seed && x.arm === c.arm); return !!f && JSON.stringify(f.at90) === JSON.stringify(c.short); });
    const valid = checkHolds && ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), gate = (as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const arms = (s) => KINDS.map((k) => `${s}-${k}`), total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["at90", "at240"].map((t) => [t, Object.fromEntries(["down", "survived", "rammed", "open"].map((k) => [k, arms(s).reduce((n, a) => n + per[a][t][k], 0)]))]))]));
    const every = (s, tag) => { const bad = arms(s).flatMap((a, i) => (per[a].at240.down < 3 ? [`${KINDS[i]}: too few down`] : per[a].at240.survived < 3 ? [`${KINDS[i]}: too few survive`] : [])); return gate(arms(s)) ?? (bad.length ? `NOT SHOWN (${bad.join("; ")})` : "EVERY START IS TWO-SIDED AT 240 S" + tag); };
    const still = Object.keys(SETUPS).flatMap((s) => [`${s}-beam`, `${s}-stern`]), changed = still.reduce((n, a) => n + per[a].changed, 0);
    return { per, checkHolds, valid, unflyable, total, r1: every("mid-3", ""), r2: every("mid-5", " (FIVE)"),
        r3: gate(still) ?? (changed === 0 ? "THE BEAM AND BEHIND DO NOT CHANGE" : `NOT SHOWN (${changed} of ${still.length * SEEDS.length} differ)`),
        r4: gate(arms("reg-3")) ?? (total["reg-3"].at240.down <= 3 ? "THE DEFAULT FIGHT STAYS HOPELESS" : "NOT SHOWN"),
        r5: gate(arms("grn-3")) ?? (total["grn-3"].at240.survived < 12 ? "GREEN GUNNERS LOSE NEARLY EVERY BOMBER" : "NOT SHOWN") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberTrainer240", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const R = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(R.fights, R.checks); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) { const S = shareSeeds(Number(at)); process.stdout.write(JSON.stringify({ fights: S.flatMap((s) => ARMS.map((a) => flyArm(s, a))), checks: S.filter((s) => CHECK_SEEDS.includes(s)).flatMap((s) => ARMS.map((a) => checkOf(s, a))) })); }
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const R = await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i))), order = (x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm), fights = R.flatMap((r) => r.fights).sort(order), checks = R.flatMap((r) => r.checks).sort(order);
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-trainer-240", registered: "docs/BOMBER-TRAINER-240.md", flownAt: new Date().toISOString(), fights, checks }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights, ${checks.length} checks) -- unread; commit it, then --read once`);
    }
}
