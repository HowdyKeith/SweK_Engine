// WebGLEngine/tools/ship/bomberJetSkills.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// HOW MANY JETS FOR WHICH GUNNERS (registered first in docs/BOMBER-JET-SKILLS.md, before this code). bomber.html sets two jets whatever the gunners' skill. Its jets and gunners as they are since 2026-12-23 (the lead carried on, a 900 m
// reach, a 1.5 s watch; leadTime 2.0 and the bank trim), at scale 2 from the beam, behind, head-on and mixed, the rule at the guns: two, three and four jets against ace gunners (ACE2, ACE3, ACE4) and two against middle ones
// (MIDDLE2). Seeds 11701-11828, 128 a start, so the usual rules are doubled. Per fight the bomber's end and when, each fighter's end, the hits on the bomber, the hits and the rounds of its gunners and the tick. DOWN is shot down,
// SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-jet-skills.json unread; --read reads it once. The gate is tools/ship/bomberJetSkills-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import { KINDS, FELL } from "./bomberJetsBehind.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-jet-skills.json");
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 11701 + i)), SHARES = 4, JET_SECONDS = 300, REACH = 900, WATCH = 1.5;
export const JET_AIM = Object.freeze({ leadTime: 2, alphaTrimBank: true });
const setup = (jets, gunners) => Object.freeze({ jets, gunners });
export const SETUPS = Object.freeze({ ace2: setup(2, "ace"), ace3: setup(3, "ace"), ace4: setup(4, "ace"), middle2: setup(2, "middle") });
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 8, LEAST = 12, TOTAL = Object.freeze([128, 384]), NEARER = 20;

/** The page's fight of `jets` jets against the rule at `gunners`' skill. The lead, the reach, the watch and the jets' aim are said here, so that this round reproduces whatever the defaults become. */
export function pageArena(seed, kind, jets, gunners) {
    const G = BF.GUNNERS[gunners], b = BF.build(seed, kind, { fighters: jets, gunners: { ...G, fullLead: true, maxRange: REACH, observe: { ...G.observe, window: WATCH } }, fighterClass: "jet", seconds: JET_SECONDS });
    b.arena.crafts.slice(1).forEach((c) => { c.guide = Object.freeze({ ...c.guide, ...JET_AIM }); });
    JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind));
    return b;
}
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberJetSkills: no arm ${name}`);
    return pageArena(seed, S.kind, S.jets, S.gunners);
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
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, lostBy = {};
        for (const s of F.flatMap((f) => f.fighters)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, medianS: median(F.map((f) => f.tick / 30)), medianFired: median(F.map((f) => f.fired)), landed: F.reduce((q, f) => q + f.landed, 0), shot: lostBy.destroyed || 0, lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`), gate = (...ss) => (!valid ? "VOID" : ss.flatMap(arms).some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const says = (s, yes) => gate(s) ?? (why[s].length ? `NOT SHOWN (${why[s].join("; ")})` : yes), off = (s) => Math.abs(total[s].down - 256), M = total.middle2.down;
    return { per, valid, unflyable, total, why,
        r1: gate("ace2") ?? (total.ace2.down < TOTAL[0] ? "ACE GUNNERS STOP TWO JETS" : `NOT SHOWN (${total.ace2.down} of 512 down)`),
        r2: says("ace3", "THREE JETS GIVE THEM A FIGHT"),
        r3: says("ace4", "SO DO FOUR"),
        r4: gate("ace3", "ace4") ?? (off("ace4") - off("ace3") >= NEARER ? "THREE IS THE EVENER NUMBER" : `NOT SHOWN (three ${total.ace3.down}, four ${total.ace4.down} of 512)`),
        r5: gate("middle2") ?? (M > TOTAL[1] ? "TWO JETS ARE TOO MANY FOR MIDDLE GUNNERS" : `NOT SHOWN (${M} of 512 down; ${why.middle2.length ? `not fair: ${why.middle2.join("; ")}` : "fair"})`) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberJetSkills", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-jet-skills", registered: "docs/BOMBER-JET-SKILLS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
