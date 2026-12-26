// WebGLEngine/tools/ship/bomberAimGunners.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE TRAINERS' BETTER AIM AGAINST EACH GUNNER SKILL (registered first in docs/BOMBER-AIM-GUNNERS.md, before this code). bomber.html's trainer fight as it opens (three trainers, the fruit fly trained to fight,
// scale 2, 240 s) from the beam, behind, head-on and mixed: the head-on aim round's four guides (BASE, LEAD, TRIM, BOTH: tools/ship/bomberHeadonAim.mjs's GUIDES) against perfect, ace and regular gunners; seeds
// 9501-9532. Per fight the bomber's end and when, each trainer's end, the hits and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. A pairing is FAIR when every start has at least
// 3 of 32 down and 3 surviving and 32 to 96 of 128 are down in all. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-aim-gunners.json unread; --read reads it once.
// The gate is tools/ship/bomberAimGunners-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import { GUIDES, PILOT_FILE } from "./bomberHeadonAim.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-aim-gunners.json");
const FLY = PF.pilotFor(Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, PILOT_FILE), "utf8")).weights));
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 9501 + i)), SHARES = 4, SECONDS = 240;
export const AIMS = Object.freeze(["base", "lead", "trim", "both"]), SKILLS = Object.freeze(["perfect", "ace", "regular"]), KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
/** Every pairing of an aim and a skill, in the order ties are broken. */
export const PAIRS = Object.freeze(AIMS.flatMap((aim) => SKILLS.map((g) => `${aim}-${g}`)));
export const ARM_SPECS = Object.freeze(Object.fromEntries(AIMS.flatMap((aim) => SKILLS.flatMap((gunners) => KINDS.map((kind) => [`${aim}-${gunners}-${kind}`, Object.freeze({ aim, gunners, kind })])))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberAimGunners: no arm ${name}`);
    const b = BF.build(seed, S.kind, { fighters: 3, gunners: S.gunners, fighterClass: "trainer", seconds: SECONDS, pilot: FLY });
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
/** One pairing: its totals, and what keeps it from being fair ([] when it is). */
export function pairing(per, pair) {
    const arms = KINDS.map((k) => `${pair}-${k}`), sum = (key) => arms.reduce((n, a) => n + per[a][key], 0), down = sum("down"), why = KINDS.flatMap((k, i) => [...(per[arms[i]].down < 3 ? [`${k}: ${per[arms[i]].down} down`] : []), ...(per[arms[i]].survived < 3 ? [`${k}: ${per[arms[i]].survived} survive`] : [])]);
    if (down < 32 || down > 96) why.push(`${down} down in all`);
    return { down, survived: sum("survived"), rammed: sum("rammed"), byStart: Object.fromEntries(KINDS.map((k, i) => [k, per[arms[i]].down])), why };
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), bad = (pairs) => unflyable.some((a) => pairs.some((p) => a.startsWith(p + "-"))), gate = (pairs) => (!valid ? "VOID" : bad(pairs) ? "VOID (UNFLYABLE)" : null);
    const pairs = Object.fromEntries(PAIRS.map((p) => [p, pairing(per, p)])), corrected = PAIRS.filter((p) => !p.startsWith("base-")), today = PAIRS.filter((p) => p.startsWith("base-")), fair = corrected.filter((p) => !pairs[p].why.length), fairToday = today.filter((p) => !pairs[p].why.length);
    const off = (p) => Math.abs(pairs[p].down - 64), evenest = fair.length ? fair.reduce((b, p) => (off(p) < off(b) || (off(p) === off(b) && pairs[p].rammed < pairs[b].rammed) ? p : b)) : null;
    return { per, pairs, valid, unflyable, headOnRammed: Object.fromEntries(AIMS.map((a) => [a, SKILLS.reduce((n, g) => n + per[`${a}-${g}-head-on`].rammed, 0)])),
        r1: gate(corrected) ?? (fair.length ? `A CORRECTED AIM HAS A FAIR PAIRING: ${fair.join(", ")}` : "NO CORRECTED AIM HAS A FAIR PAIRING"),
        r2: gate(corrected) ?? (evenest ? `THE EVENEST IS ${evenest}` : "NONE"),
        r3: gate(today) ?? (fairToday.length ? `TODAY'S AIM IS FAIR WITH ${fairToday.map((p) => p.slice(5)).join(", ")}` : "TODAY'S AIM HAS NO FAIR PAIRING"),
        r4: gate(["both-regular", "both-ace"]) ?? (pairs["both-regular"].down - pairs["both-ace"].down >= 16 ? "BETTER GUNNERS STILL MATTER" : "NOT SHOWN"),
        r5: gate(["both-perfect"]) ?? (pairs["both-perfect"].down > 64 ? "BOTH BEATS EVEN PERFECT GUNNERS" : "NOT SHOWN") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberAimGunners", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights), { per, pairs, ...rest } = r; for (const p of PAIRS) { const lost = {}; for (const k of KINDS) for (const [s, n] of Object.entries(per[`${p}-${k}`].lostBy)) lost[s] = (lost[s] || 0) + n; console.log(`${p}: ${JSON.stringify({ ...pairs[p], survivedByStart: KINDS.map((k) => per[`${p}-${k}`].survived), trainersLost: lost })}`); } console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-aim-gunners", registered: "docs/BOMBER-AIM-GUNNERS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
