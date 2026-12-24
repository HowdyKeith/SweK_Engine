// WebGLEngine/tools/ship/bomberGpuBeam.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GPU BRAIN'S BEAM ATTACK, LOST TO THE TRIM (registered first in docs/BOMBER-GPU-BEAM.md, before this code). bomber.html's trainer fight as it is (three trainers, the trim, kept apart, regular gunners, scale 2,
// 240 s) from the beam, behind, head-on and mixed, with three rules: PAGE, START (a trainer whose own start, BF.build's scenario.fighters[i].kind, is the beam flies without the trim) and HALF (every trainer's trim
// is halved: the height asked is raised by half of range x (angle of attack + boresight), except on ticks the guidance is breaking off); GPU (the GPU Brain trained to fight) flies all three and FLY (the fruit fly
// trained to fight, the page's opening pilot) PAGE and START; seeds 10001-10064. Per fight the bomber's end and when, each trainer's end, the hits and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED
// lost in a collision. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-gpu-beam.json unread; --read reads it once. The gate is tools/ship/bomberGpuBeam-selfcheck.mjs.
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
import { attitude } from "../../physics/mechanics/flightModel6dof.mjs";
import { wrapTrainers } from "../../brain/bomberKeepApart.mjs";
import { PILOT_FILES } from "./bomberTrimConfirm.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-gpu-beam.json");
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights);
const PILOT_FNS = { fly: PF.pilotFor(weights(PILOT_FILES.fly)), gpu: MF.pilotFor(weights(PILOT_FILES.gpu)) };
export const SEEDS = Object.freeze(Array.from({ length: 64 }, (_, i) => 10001 + i)), SHARES = 4, SECONDS = 240;
export const PAGE_GUIDE = Object.freeze({ ...D.GUIDE, alphaTrim: true }), PLAIN_GUIDE = D.GUIDE;
export const RULES = Object.freeze({ gpu: Object.freeze(["page", "start", "half"]), fly: Object.freeze(["page", "start"]) }), KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(RULES).flatMap((pilot) => RULES[pilot].flatMap((rule) => KINDS.map((kind) => [`${pilot}-${rule}-${kind}`, Object.freeze({ pilot, rule, kind })])))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

/** HALF's target for the guidance's: half of the trim's offset (range x (angle of attack + boresight)) given back to the height asked; the guidance's own while it breaks off. */
export function halfAsked(craft, bomber, target, state = craft.state) {
    const p = D.pursuit(state, bomber.state, craft.spec, PAGE_GUIDE);
    return p.breaking ? target : { ...target, altitude: target.altitude + 0.5 * p.range * (attitude(state).alpha + craft.spec.boresight) };
}
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberGpuBeam: no arm ${name}`);
    const b = BF.build(seed, S.kind, { fighters: 3, gunners: "regular", fighterClass: "trainer", seconds: SECONDS, pilot: PILOT_FNS[S.pilot] }), bomber = b.arena.crafts[0];
    b.arena.crafts.slice(1).forEach((c, i) => {
        c.guide = S.rule === "start" && b.scenario.fighters[i].kind === "beam" ? PLAIN_GUIDE : PAGE_GUIDE;
        if (S.rule === "half") { const inner = c.pilot; c.pilot = (state, target, wind) => inner(state, halfAsked(c, bomber, target, state), wind); }
    });
    wrapTrainers(b.arena);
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
    const total = Object.fromEntries(Object.keys(RULES).flatMap((p) => RULES[p].map((r) => [`${p}-${r}`, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, arms(`${p}-${r}`).reduce((n, x) => n + per[x][k], 0)]))]))), says = (why, yes) => (why.length ? `NOT SHOWN (${why.join("; ")})` : yes);
    const inAll = (s) => (total[s].down < 64 || total[s].down > 192 ? [`${total[s].down} down in all`] : []), unfair = (s) => [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < 6 ? [`${k}: ${x.down} down`] : []), ...(x.survived < 6 ? [`${k}: ${x.survived} survive`] : [])]; }), ...inAll(s)];
    const drop = (a, b, n) => KINDS.filter((k) => per[`${a}-${k}`].down < per[`${b}-${k}`].down - n).map((k) => `${k}: ${per[`${a}-${k}`].down} down against ${per[`${b}-${k}`].down}`), out = { per, valid, unflyable, total, pageFair: unfair("gpu-page") };
    for (const r of ["start", "half"]) {
        const g = gate(...arms(`gpu-${r}`), ...arms("gpu-page"));
        out[`r1@${r}`] = gate(`gpu-${r}-beam`, "gpu-page-beam") ?? (per[`gpu-${r}-beam`].down - per["gpu-page-beam"].down >= 16 ? "THE BEAM COMES BACK" : "NOT SHOWN");
        out[`r2@${r}`] = g ?? says(drop(`gpu-${r}`, "gpu-page", 6).filter((w) => !w.startsWith("beam")), "IT COSTS NOTHING ELSEWHERE");
        out[`r3@${r}`] = gate(...arms(`gpu-${r}`)) ?? says(unfair(`gpu-${r}`), "THE FIGHT IS FAIR");
    }
    const f = total["fly-start"], fp = total["fly-page"];
    out.r4 = gate(...arms("fly-start"), ...arms("fly-page")) ?? says([...(f.down < fp.down - 10 ? [`${f.down} down against ${fp.down}`] : []), ...drop("fly-start", "fly-page", 12), ...inAll("fly-start")], "START SUITS THE FRUIT FLY TOO");
    out.r5 = gate(...["page", "start", "half"].flatMap((r) => arms(`gpu-${r}`))) ?? (["start", "half"].every((r) => total[`gpu-${r}`].rammed <= total["gpu-page"].rammed + 3) ? "NEITHER RAMS" : "NOT SHOWN");
    return out;
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberGpuBeam", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-gpu-beam", registered: "docs/BOMBER-GPU-BEAM.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
