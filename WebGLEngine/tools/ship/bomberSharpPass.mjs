// WebGLEngine/tools/ship/bomberSharpPass.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A SHARPER TURN ON THE HEAD-ON PASS (registered first in docs/BOMBER-SHARP-PASS.md, before this code). bomber.html's three trainers flown by the fruit fly trained to fight, as the page builds them now (scale 2, 240 s, the trim, kept apart, the
// gunners' lead carried on), from the beam, behind, head-on and mixed, against regular gunners on the hand gunner's rule (reg) and the ones the page opens with, FLYNET behind the green sight (open), with two aims: the page's (page), and one
// (sharp) that, while a trainer closes on the bomber faster than FAST m/s, sets leadTime LEAD and, further than the guide's breakRange from it, asks its pilot for TURN times the turn the guidance asks for, before what keeps the trainers apart is
// added. Seeds 13901-14028, 128 a start. Per fight the bomber's end and when, each trainer's end, the hits on the bomber and how many of them came in the first EARLY s, the hits and the rounds of its gunners and the tick. DOWN is shot down,
// SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-sharp-pass.json unread; --read reads it once. The gate is tools/ship/bomberSharpPass-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import { attitude } from "../../physics/mechanics/flightModel6dof.mjs";
import { wrapTrainers } from "../../brain/bomberKeepApart.mjs";
import { PAGE_GUIDE } from "./bomberGpuBeam.mjs";
import { KINDS, FELL } from "./bomberJetsBehind.mjs";
import { closing } from "./bomberSmallLead.mjs";
import { HANDS } from "./bomberTrainedGunners.mjs";
import { PILOT_FILES } from "./bomberTrainerSkills.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-sharp-pass.json");
const FLY = PF.pilotFor(Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, PILOT_FILES.dogfight), "utf8")).weights));
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 13901 + i)), SHARES = 4, SECONDS = 240, FAST = 70, LEAD = 2, TURN = 2, EARLY = 20;
const GUNS = Object.freeze({ reg: Object.freeze({ sight: "regular", network: null }), open: Object.freeze({ sight: "green", network: HANDS.flynet }) }), AIMS = Object.freeze(["page", "sharp"]);
export const SETUPS = Object.freeze(Object.fromEntries(Object.keys(GUNS).flatMap((guns) => AIMS.map((aim) => [`${guns}-${aim}`, Object.freeze({ guns, aim })]))));
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 8, LEAST = 12, TOTAL = Object.freeze([128, 384]), MORE = 16, RAMS = 6;
export const PASS_GUIDE = Object.freeze({ ...PAGE_GUIDE, leadTime: LEAD });

const wrapped = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** `pilot` asked for TURN times the turn it is told to make while its aircraft closes on `bomber` (a craft) faster than FAST from further than the guide's breakRange, and for what it is told at any other time. */
export const sharpPilot = (pilot, bomber) => (state, target, wind) => {
    if (bomber.status !== "airborne" || Math.hypot(...bomber.state.pos.map((v, k) => v - state.pos[k])) <= PAGE_GUIDE.breakRange || closing(state, bomber.state) <= FAST) return pilot(state, target, wind);
    const h = attitude(state).heading;
    return pilot(state, { ...target, heading: h + TURN * wrapped(target.heading - h) }, wind);
};
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberSharpPass: no arm ${name}`);
    const g = GUNS[S.guns], b = BF.build(seed, S.kind, { gunners: { ...BF.GUNNERS[g.sight], fullLead: true }, network: g.network, fighters: 3, fighterClass: "trainer", seconds: SECONDS, pilot: FLY }), [bomber, ...trainers] = b.arena.crafts;
    for (const c of trainers) c.guide = PAGE_GUIDE;
    wrapTrainers(b.arena);
    if (S.aim === "sharp") for (const c of trainers) c.pilot = sharpPilot(c.pilot, bomber);
    return b;
}
/** One tick of an arm: with the sharp aim each trainer's guide is set from the states the tick starts with. */
function stepArm(arena, aim) {
    const [bomber, ...trainers] = arena.crafts;
    if (aim === "sharp") for (const c of trainers) c.guide = closing(c.state, bomber.state) > FAST ? PASS_GUIDE : PAGE_GUIDE;
    return A.stepArena(arena);
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), [bomber, ...trainers] = arena.crafts, { aim } = ARM_SPECS[name]; let endAt = null, early = 0;
    while (!arena.done) { stepArm(arena, aim); if (arena.t <= EARLY) early = trainers.reduce((n, c) => n + c.hits, 0); if (endAt === null && bomber.status !== "airborne") endAt = arena.t; }
    const t = BF.tally(arena);
    return { seed, arm: name, bomber: bomber.status, endAt, fighters: trainers.map((c) => c.status), hits: t.hitsOnBomber, early, landed: t.bomber.hitsDealt, fired: t.bomber.seatRounds, tick: arena.i };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, sum = (k) => F.reduce((q, f) => q + f[k], 0), lostBy = {};
        for (const s of F.flatMap((f) => f.fighters)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, downEarly: F.filter((f) => f.bomber === "destroyed" && f.endAt <= EARLY).length, early: sum("early"), hits: sum("hits"), medianS: median(F.map((f) => f.tick / 30)), lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Map(fights.map((f) => [`${f.arm} ${f.seed}`, JSON.stringify({ ...f, arm: 0 })])), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), arms = (s) => KINDS.map((k) => `${s}-${k}`), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT);
    const gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null), total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const fair = (s, yes) => gate(...arms(s)) ?? (why[s].length ? `NOT SHOWN (${why[s].join("; ")})` : yes), still = Object.keys(GUNS).flatMap((g) => ["beam", "stern"].map((k) => [`${g}-page-${k}`, `${g}-sharp-${k}`])), differ = valid ? still.reduce((n, [p, q]) => n + SEEDS.filter((s) => at.get(`${p} ${s}`) !== at.get(`${q} ${s}`)).length, 0) : null;
    const [p, q] = AIMS.map((a) => per[`reg-${a}-head-on`].down), heads = AIMS.map((a) => Object.keys(GUNS).map((g) => `${g}-${a}-head-on`)), [rp, rq] = heads.map((as) => as.reduce((n, a) => n + per[a].rammed, 0));
    return { per, valid, unflyable, total, why, differ, rammed: { page: rp, sharp: rq },
        r1: gate("reg-page-head-on", "reg-sharp-head-on") ?? (q - p >= MORE ? "THE SHARP PASS WINS HEAD-ON" : `NOT SHOWN (${q} down against ${p})`),
        r2: fair("reg-sharp", "A FAIR FIGHT AGAINST REGULAR GUNNERS"),
        r3: fair("open-sharp", "THE OPENING FIGHT STAYS FAIR"),
        r4: gate(...still.flat()) ?? (differ === 0 ? "IT TOUCHES ONLY HEAD-ON" : `NOT SHOWN (${differ} of 512 differ)`),
        r5: gate(...heads.flat()) ?? (rq - rp <= RAMS ? "IT DOES NOT RAM" : `NOT SHOWN (${rq} rammed against ${rp})`) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberSharpPass", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT)} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-sharp-pass", registered: "docs/BOMBER-SHARP-PASS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT)} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
