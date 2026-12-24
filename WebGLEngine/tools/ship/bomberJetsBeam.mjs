// WebGLEngine/tools/ship/bomberJetsBeam.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY JETS DO BADLY FROM THE BEAM (registered first in docs/BOMBER-JETS-BEAM.md, before this code). In the turn a beam attack takes, a jet's gun is half a second ahead of the swinging line to the bomber and 0.012 rad low. bomber.html's
// two jets at scale 2 from the beam, behind, head-on and mixed against its three kinds of gunner as they are now (tools/ship/bomberJetsBehind.mjs's WATCH, GWATCH and RWATCH), steering as they do now (PAGE, GPAGE, RPAGE: leadTime
// 2.5) and with both corrections (AIM, GAIM, RAIM: leadTime 2.0 and alphaTrimBank); and from the beam with each alone (LEAD, BANK). Seeds 11501-11628, 128 a start, so the usual rules are doubled. Per fight the bomber's end and
// when, each fighter's end, how many jets had fired by 60 s, the hits on the bomber, the hits and the rounds of its gunners and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in
// four parallel shares. Writes brain/rig-results/bomber-jets-beam.json unread; --read reads it once. The gate is tools/ship/bomberJetsBeam-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JB from "./bomberJetsBehind.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-jets-beam.json");
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 11501 + i)), SHARES = 4, FIRST_PASS_S = 60, NOW = 2.5, ON_LINE = 2;
export const KINDS = JB.KINDS;
// gunners: the setup of the round before that has them; leadTime, bankTrim: the jets' guide; kinds: the starts it is flown from
const setup = (gunners, leadTime, bankTrim, kinds = KINDS) => Object.freeze({ gunners, leadTime, bankTrim, kinds });
export const SETUPS = Object.freeze({ page: setup("watch", NOW, false), aim: setup("watch", ON_LINE, true), lead: setup("watch", ON_LINE, false, Object.freeze(["beam"])), bank: setup("watch", NOW, true, Object.freeze(["beam"])),
    gpage: setup("gwatch", NOW, false), gaim: setup("gwatch", ON_LINE, true), rpage: setup("rwatch", NOW, false), raim: setup("rwatch", ON_LINE, true) });
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.entries(SETUPS).flatMap(([setup, S]) => S.kinds.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...S })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS)), FULL = Object.freeze(Object.keys(SETUPS).filter((s) => SETUPS[s].kinds.length === KINDS.length));
export const UNFLYABLE_AT = 8, LEAST = 12, TOTAL = Object.freeze([128, 384]), STEP = 12, JETS = 32;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberJetsBeam: no arm ${name}`);
    const b = JB.armArena(seed, `${S.gunners}-${S.kind}`);
    b.arena.crafts.slice(1).forEach((c) => { c.guide = Object.freeze({ ...c.guide, leadTime: S.leadTime, alphaTrimBank: S.bankTrim }); });
    return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), [bomber, ...jets] = arena.crafts; let endAt = null, early = 0;
    while (!arena.done) { A.stepArena(arena); if (endAt === null && bomber.status !== "airborne") endAt = arena.t; if (arena.t <= FIRST_PASS_S) early = jets.filter((c) => c.gun.fired > 0).length; }
    const t = BF.tally(arena);
    return { seed, arm: name, bomber: bomber.status, endAt, fighters: jets.map((c) => c.status), early, hits: t.hitsOnBomber, landed: t.bomber.hitsDealt, fired: t.bomber.seatRounds, tick: arena.i };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, sum = (q) => F.reduce((t, f) => t + f[q], 0), lostBy = {};
        for (const s of F.flatMap((f) => f.fighters)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => JB.FELL.includes(f.bomber)).length, early: sum("early"), medianS: median(F.map((f) => f.tick / 30)), medianFired: median(F.map((f) => f.fired)), landed: sum("landed"), shot: lostBy.destroyed || 0, lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT);
    const gate = (...arms) => (!valid ? "VOID" : arms.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null), arms = (...ss) => ss.flatMap((s) => SETUPS[s].kinds.map((k) => `${s}-${k}`));
    const D = (s, k) => per[`${s}-${k}`].down, total = Object.fromEntries(FULL.map((s) => [s, Object.fromEntries(["down", "survived", "rammed"].map((q) => [q, KINDS.reduce((n, k) => n + per[`${s}-${k}`][q], 0)]))]));
    const why = Object.fromEntries(FULL.map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const spread = Object.fromEntries(FULL.map((s) => [s, Math.max(...KINDS.map((k) => D(s, k))) - Math.min(...KINDS.map((k) => D(s, k)))])), off = (s) => Math.abs(total[s].down - 256), more = (a, b) => D(b, "beam") - D(a, "beam"), from = (a, b, k) => `${k}: ${D(a, k)} -> ${D(b, k)}`;
    const alone = ["lead", "bank"].filter((s) => more("page", s) >= STEP), moved = KINDS.filter((k) => k !== "beam" && Math.abs(D("aim", k) - D("page", k)) > STEP), E = (s) => per[`${s}-beam`].early;
    const gains = (a, b, yes) => gate(...arms(a, b)) ?? (!why[b].length && more(a, b) >= STEP ? yes : `NOT SHOWN (${[...why[b], ...(more(a, b) >= STEP ? [] : [from(a, b, "beam")])].join("; ")})`);
    return { per, valid, unflyable, total, why, spread,
        r1: gate("page-beam", "aim-beam") ?? (more("page", "aim") >= STEP ? "THE TWO CORRECTIONS OPEN THE BEAM FOR THE JETS" : `NOT SHOWN (${from("page", "aim", "beam")})`),
        r2: gate("page-beam", "aim-beam") ?? (E("aim") - E("page") >= JETS ? "THEY GET THEIR SHOT ON THE FIRST PASS" : `NOT SHOWN (jets that had fired: ${E("page")} -> ${E("aim")} of 256)`),
        r3: gate("page-beam", "lead-beam", "bank-beam") ?? (alone.length ? `NOT SHOWN (${alone.map((s) => `${s}: ${D("page", "beam")} -> ${D(s, "beam")}`).join("; ")})` : "NEITHER DOES IT ALONE"),
        r4: gate(...arms("aim")) ?? (why.aim.length ? `NOT SHOWN (${why.aim.join("; ")})` : "THE FIGHT STAYS FAIR"),
        r5: gate(...arms("page", "aim")) ?? (moved.length ? `NOT SHOWN (${moved.map((k) => from("page", "aim", k)).join("; ")})` : "THE OTHER STARTS STAY AS THEY WERE"),
        r6: gate(...arms("page", "aim")) ?? (spread.page - spread.aim >= STEP ? "THE FOUR STARTS ARE MORE ALIKE" : `NOT SHOWN (most less fewest: ${spread.page} -> ${spread.aim})`),
        r7: gate(...arms("page", "aim")) ?? (off("aim") < off("page") ? "THE WHOLE IS MORE EVEN" : `NOT SHOWN (${total.page.down} -> ${total.aim.down} of 512)`),
        r8: gains("gpage", "gaim", "THE SAME AGAINST THE GPU BRAIN'S GUNNERS"),
        r9: gains("rpage", "raim", "THE SAME AGAINST THE RULE'S GUNNERS") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberJetsBeam", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-jets-beam", registered: "docs/BOMBER-JETS-BEAM.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
