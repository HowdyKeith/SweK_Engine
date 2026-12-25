// WebGLEngine/tools/ship/bomberJetsBehind.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY JETS WIN FROM BEHIND (registered first in docs/BOMBER-JETS-BEHIND.md, before this code). A gunner's sight sees only where a jet is and works out its velocity from what it saw over handGunner's `observe.window`, 0.5 s behind
// the green sight and 0.6 behind the regular one, which leaves the lead some 90 and 35 m off. bomber.html's two jets at scale 2 from the beam, behind, head-on and mixed, against its three kinds of gunner watching as they do now
// (PAGE FLYNET, GPAGE GPUNET, RPAGE the rule) and for 1.5 s (WATCH, GWATCH, RWATCH), the lead carried on and a 900 m reach. Flown as tools/ship/bomberJetHeadonGuns.mjs flies them. Seeds 11001-11128, 128 a start, so the usual
// rules are doubled. Per fight the bomber's end and when, each fighter's end, the hits on the bomber, the hits and the rounds of its gunners and the tick. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision.
// Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-jets-behind.json unread; --read reads it once. The gate is tools/ship/bomberJetsBehind-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import { HANDS } from "./bomberTrainedGunners.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "bomber-jets-behind.json");
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 11001 + i)), SHARES = 4, FIGHTERS = 2, JET_SECONDS = 300, REACH = 900, LONG = 1.5;
const setup = (gunners, hand, window) => Object.freeze({ gunners, hand, window });
export const SETUPS = Object.freeze({ page: setup("green", "flynet", 0.5), watch: setup("green", "flynet", LONG), gpage: setup("green", "gpunet", 0.5), gwatch: setup("green", "gpunet", LONG), rpage: setup("regular", "rule", 0.6), rwatch: setup("regular", "rule", LONG) });
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 8, LEAST = 12, TOTAL = Object.freeze([128, 384]), FELL = Object.freeze(["touchdown", "crashed"]);

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberJetsBehind: no arm ${name}`);
    // the lead, the reach and the watching are said in every setup, so that this round reproduces whatever the defaults become
    const G = BF.GUNNERS[S.gunners], b = BF.build(seed, S.kind, { fighters: FIGHTERS, gunners: { ...G, fullLead: true, maxRange: REACH, observe: { ...G.observe, window: S.window } }, network: HANDS[S.hand], fighterClass: "jet", seconds: JET_SECONDS });
    JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind));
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
    const D = (s, k) => per[`${s}-${k}`].down, fewer = (a, b, k) => D(a, k) - D(b, k), spread = (s) => Math.max(...KINDS.map((k) => D(s, k))) - Math.min(...KINDS.map((k) => D(s, k)));
    const both = (a, b, k) => `NOT SHOWN (${k}: ${D(a, k)} -> ${D(b, k)})`, gains = (a, b, yes) => gate(a, b) ?? (!why[b].length && fewer(a, b, "stern") >= 12 ? yes : `NOT SHOWN (${[...why[b], ...(fewer(a, b, "stern") >= 12 ? [] : [`stern: ${D(a, "stern")} -> ${D(b, "stern")}`])].join("; ")})`);
    return { per, valid, unflyable, total, why, spread: Object.fromEntries(Object.keys(SETUPS).map((s) => [s, spread(s)])),
        r1: gate("page", "watch") ?? (fewer("page", "watch", "stern") >= 12 ? "WATCHING LONGER OPENS THE ATTACK FROM BEHIND" : both("page", "watch", "stern")),
        r2: gate("page", "watch") ?? (fewer("page", "watch", "head-on") >= 12 ? "HEAD-ON GAINS TOO" : both("page", "watch", "head-on")),
        r3: gate("page", "watch") ?? (Math.abs(fewer("page", "watch", "beam")) <= 12 ? "THE BEAM STAYS AS IT WAS" : both("page", "watch", "beam")),
        r4: gate("watch") ?? (why.watch.length ? `NOT SHOWN (${why.watch.join("; ")})` : "THE FIGHT STAYS FAIR"),
        r5: gate("page", "watch") ?? (spread("page") - spread("watch") >= 12 ? "THE FOUR STARTS ARE MORE ALIKE" : `NOT SHOWN (most less fewest: ${spread("page")} -> ${spread("watch")})`),
        r6: gains("gpage", "gwatch", "THE GPU BRAIN'S GUNNERS GAIN TOO"),
        r7: gains("rpage", "rwatch", "THE RULE'S GUNNERS GAIN TOO"),
        r8: gate("page", "watch") ?? (total.page.down - total.watch.down >= 26 ? "THE PRICE: THE JETS LOSE GROUND IN ALL" : `NOT SHOWN (${total.page.down} -> ${total.watch.down} of 512)`) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberJetsBehind", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-jets-behind", registered: "docs/BOMBER-JETS-BEHIND.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
