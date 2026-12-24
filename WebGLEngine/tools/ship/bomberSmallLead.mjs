// WebGLEngine/tools/ship/bomberSmallLead.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A SMALL LEAD, OR A LEAD ON THE HEAD-ON PASS ONLY, WITH THE PAGE'S TRIM (registered first in docs/BOMBER-SMALL-LEAD.md, before this code). bomber.html's trainer fight as it now is (three trainers, regular gunners,
// scale 2, 240 s, alphaTrim) from the beam, behind, head-on and mixed, with three aims: TRIM (the page), SMALL (the trim and leadTime 1 at all times) and PASS (the trim, and leadTime 3 on every tick a trainer closes
// on the bomber faster than 70 m/s, set before the tick from the states it starts with); flown by FLY (the fruit fly trained to fight, the page's opening pilot) and GPU (the GPU Brain trained to fight); seeds
// 9701-9764. Per fight the bomber's end and when, each trainer's end, the hits and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares.
// Writes brain/rig-results/bomber-small-lead.json unread; --read reads it once. The gate is tools/ship/bomberSmallLead-selfcheck.mjs.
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
export const OUT = path.join(BRAIN, "rig-results", "bomber-small-lead.json");
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights);
const PILOT_FNS = { fly: PF.pilotFor(weights(PILOT_FILES.fly)), gpu: MF.pilotFor(weights(PILOT_FILES.gpu)) };
export const SEEDS = Object.freeze(Array.from({ length: 64 }, (_, i) => 9701 + i)), SHARES = 4, SECONDS = 240, PASS_CLOSING = 70;
const guide = (leadTime) => Object.freeze({ ...D.GUIDE, alphaTrim: true, leadTime });
/** Each aim's guide while a trainer is not closing fast, and while it is. */
export const AIM_GUIDES = Object.freeze({ trim: Object.freeze({ slow: guide(0), fast: guide(0) }), small: Object.freeze({ slow: guide(1), fast: guide(1) }), pass: Object.freeze({ slow: guide(0), fast: guide(3) }) });
export const PILOTS = Object.freeze(["fly", "gpu"]), AIMS = Object.freeze(["trim", "small", "pass"]), KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(PILOTS.flatMap((pilot) => AIMS.flatMap((aim) => KINDS.map((kind) => [`${pilot}-${aim}-${kind}`, Object.freeze({ pilot, aim, kind })])))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

/** How fast a closes on b, m/s: dogfightTask.pursuit's closing speed. */
export const closing = (a, b) => { const d = b.pos.map((v, k) => v - a.pos[k]), r = Math.hypot(...d); return r > 1e-9 ? -d.reduce((n, v, k) => n + v * (b.vel[k] - a.vel[k]), 0) / r : 0; };
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberSmallLead: no arm ${name}`);
    return BF.build(seed, S.kind, { fighters: 3, gunners: "regular", fighterClass: "trainer", seconds: SECONDS, pilot: PILOT_FNS[S.pilot] });
}
/** One tick of an arm: each trainer's guide is set from the states the tick starts with. */
export function stepArm(arena, aim) {
    const b = arena.crafts[0], G = AIM_GUIDES[aim];
    for (const c of arena.crafts.slice(1)) c.guide = closing(c.state, b.state) > PASS_CLOSING ? G.fast : G.slow;
    return A.stepArena(arena);
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), bomber = arena.crafts[0], { aim } = ARM_SPECS[name]; let endAt = null;
    while (!arena.done) { stepArm(arena, aim); if (endAt === null && bomber.status !== "airborne") endAt = arena.t; }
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
    const unfair = (s) => [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < 6 ? [`${k}: ${x.down} down`] : []), ...(x.survived < 6 ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < 64 || total[s].down > 192 ? [`${total[s].down} down in all`] : [])];
    const says = (why, yes) => (why.length ? `NOT SHOWN (${why.join("; ")})` : yes), key = (f) => JSON.stringify([f.bomber, f.endAt, f.trainers, f.hits, f.tick]), still = PILOTS.flatMap((p) => ["beam", "stern"].map((k) => [`${p}-trim-${k}`, `${p}-pass-${k}`])), at = new Map(fights.map((f) => [`${f.arm} ${f.seed}`, key(f)]));
    const changed = still.reduce((n, [t, p]) => n + SEEDS.filter((s) => at.get(`${t} ${s}`) !== at.get(`${p} ${s}`)).length, 0), g = total["gpu-pass"], gt = total["gpu-trim"], heads = (a) => PILOTS.map((p) => `${p}-${a}-head-on`), headOnRammed = Object.fromEntries(AIMS.map((a) => [a, heads(a).reduce((n, x) => n + per[x].rammed, 0)]));
    const spoiled = [...(g.down < gt.down - 10 ? [`${g.down} down against ${gt.down}`] : []), ...(g.survived < 24 ? [`${g.survived} survive`] : []), ...KINDS.filter((k) => per[`gpu-pass-${k}`].down < per[`gpu-trim-${k}`].down - 12).map((k) => `${k}: ${per[`gpu-pass-${k}`].down} down against ${per[`gpu-trim-${k}`].down}`)];
    return { per, valid, unflyable, total, headOnRammed, changed,
        r1: gate(...arms("fly-pass")) ?? says(unfair("fly-pass"), "THE LEAD ON THE PASS IS FAIR"),
        r2: gate("fly-pass-head-on", "fly-trim-head-on") ?? (per["fly-pass-head-on"].down - per["fly-trim-head-on"].down >= 8 ? "THE LEAD ON THE PASS WINS HEAD-ON" : "NOT SHOWN"),
        r3: gate(...still.flat()) ?? (changed === 0 ? "IT TOUCHES ONLY HEAD-ON" : `NOT SHOWN (${changed} of ${still.length * SEEDS.length} differ)`),
        r4: gate(...arms("fly-small")) ?? says(unfair("fly-small"), "THE SMALL LEAD IS FAIR"),
        r5: gate(...arms("gpu-pass"), ...arms("gpu-trim")) ?? says(spoiled, "THE GPU BRAIN'S FIGHT IS NOT SPOILED"),
        r6: gate(...heads("pass"), ...heads("trim")) ?? (headOnRammed.pass <= headOnRammed.trim + 3 ? "IT DOES NOT RAM" : "NOT SHOWN") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberSmallLead", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-small-lead", registered: "docs/BOMBER-SMALL-LEAD.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
