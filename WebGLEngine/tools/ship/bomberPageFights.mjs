// WebGLEngine/tools/ship/bomberPageFights.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PAGE'S FIGHTS THAT NO ROUND HAS FLOWN AS THEY ARE NOW (registered first in docs/BOMBER-PAGE-FIGHTS.md, before this code). bomber.html's gunners carry their lead on in every fight since 2026-12-23, and see jets out to 900 m.
// Five of its fights at scale 2 from the beam, behind, head-on and mixed: against GPUNET (the GPU Brain's gunner network trained for this bomber) behind the green sight, two jets (JETG), three GPU Brain trainers (BRAING) and three
// and four fruit fly trainers (FLY3G, FLY4G); against the rule behind the regular sight, two GPU Brain trainers (GPU2R). Flown as tools/ship/bomberJetHeadonGuns.mjs flies them. Seeds 10801-10928, 128 a start, so the usual rules
// are doubled. Per fight the bomber's end and when, each fighter's end, the hits on the bomber, the hits and the rounds of its gunners and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the
// seeds in four parallel shares. Writes brain/rig-results/bomber-page-fights.json unread; --read reads it once. The gate is tools/ship/bomberPageFights-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { wrapTrainers } from "../../brain/bomberKeepApart.mjs";
import { PAGE_GUIDE, PLAIN_GUIDE } from "./bomberGpuBeam.mjs";
import { HANDS } from "./bomberTrainedGunners.mjs";
import { PILOT_FILES } from "./bomberTrimConfirm.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-page-fights.json");
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights), PILOTS = { fly: PF.pilotFor(weights(PILOT_FILES.fly)), gpu: MF.pilotFor(weights(PILOT_FILES.gpu)) };
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 10801 + i)), SHARES = 4, TRAINER_SECONDS = 240, JET_SECONDS = 300, NEAR = 450, FAR = 900;
const setup = (by, fighters, gunners, hand, reach) => Object.freeze({ by, fighters, gunners, hand, reach });
export const SETUPS = Object.freeze({ jetg: setup("jet", 2, "green", "gpunet", FAR), braing: setup("gpu", 3, "green", "gpunet", NEAR), fly3g: setup("fly", 3, "green", "gpunet", NEAR), fly4g: setup("fly", 4, "green", "gpunet", NEAR),
    gpu2r: setup("gpu", 2, "regular", "rule", NEAR) });
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 8, LEAST = 12, TOTAL = Object.freeze([128, 384]), FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberPageFights: no arm ${name}`);
    // the lead and the reach are said in every setup, so that this round reproduces whatever the engine's defaults become
    const o = { fighters: S.fighters, gunners: { ...BF.GUNNERS[S.gunners], fullLead: true, maxRange: S.reach }, network: HANDS[S.hand] };
    if (S.by === "jet") {
        const b = BF.build(seed, S.kind, { ...o, fighterClass: "jet", seconds: JET_SECONDS });
        JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind));
        return b;
    }
    const b = BF.build(seed, S.kind, { ...o, fighterClass: "trainer", seconds: TRAINER_SECONDS, pilot: PILOTS[S.by] });
    b.arena.crafts.slice(1).forEach((c, i) => { c.guide = S.by === "gpu" && b.scenario.fighters[i].kind === "beam" ? PLAIN_GUIDE : PAGE_GUIDE; });
    wrapTrainers(b.arena);
    return b;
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
    const says = (s, yes) => gate(s) ?? (why[s].length ? `NOT SHOWN (${why[s].join("; ")})` : yes), off = (s) => Math.abs(total[s].down - 256);
    return { per, valid, unflyable, total, why,
        r1: says("jetg", "THE GPU BRAIN'S GUNNERS SUIT THE JETS"),
        r2: says("braing", "THEY SUIT THREE GPU BRAIN TRAINERS"),
        r3: says("fly3g", "THEY SUIT THREE FRUIT FLY TRAINERS"),
        r4: says("fly4g", "THEY SUIT FOUR FRUIT FLY TRAINERS"),
        r5: gate("fly3g", "fly4g") ?? (off("fly3g") - off("fly4g") >= 20 ? "FOUR IS THE EVENER NUMBER AGAINST THEM" : `NOT SHOWN (three ${total.fly3g.down}, four ${total.fly4g.down} of 512)`),
        r6: says("gpu2r", "TWO GPU BRAIN TRAINERS SUIT THE RULE") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberPageFights", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-page-fights", registered: "docs/BOMBER-PAGE-FIGHTS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
