// WebGLEngine/tools/ship/bomberWatchConfirm.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WATCHING A JET FOR LONGER, CONFIRMED OR NOT (registered first in docs/BOMBER-WATCH-CONFIRM.md, before this code). docs/BOMBER-JETS-BEHIND.md found that the page's gunners lose fewer bombers from behind when they watch a jet for
// 1.5 s and not 0.5; that it makes the four starts more alike passed by 2. Its PAGE and WATCH, flown through its own tools/ship/bomberJetsBehind.mjs, on 256 fresh seeds a start, 11201-11456, with every limit of that round
// doubled and none changed. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-watch-confirm.json unread; --read reads it once. The
// gate is tools/ship/bomberWatchConfirm-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { KINDS, FELL, flyArm } from "./bomberJetsBehind.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-watch-confirm.json");
export const SEEDS = Object.freeze(Array.from({ length: 256 }, (_, i) => 11201 + i)), SHARES = 4, SETUPS = Object.freeze(["page", "watch"]), ARMS = Object.freeze(SETUPS.flatMap((s) => KINDS.map((k) => `${s}-${k}`)));
export const UNFLYABLE_AT = 16, LEAST = 24, TOTAL = Object.freeze([256, 768]), STEP = 24, FURTHER = 52;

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
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), gate = (...ss) => (!valid ? "VOID" : unflyable.some((a) => ss.includes(a.split("-")[0])) ? "VOID (UNFLYABLE)" : null);
    const D = (s, k) => per[`${s}-${k}`].down, sum = (s, q) => KINDS.reduce((n, k) => n + per[`${s}-${k}`][q], 0), spread = (s) => Math.max(...KINDS.map((k) => D(s, k))) - Math.min(...KINDS.map((k) => D(s, k))), fewer = (k) => D("page", k) - D("watch", k), off = (s) => Math.abs(sum(s, "down") - 512);
    const total = Object.fromEntries(SETUPS.map((s) => [s, Object.fromEntries(["down", "survived", "rammed"].map((q) => [q, sum(s, q)]))])), all = total.watch.down;
    const why = [...KINDS.flatMap((k) => { const x = per[`watch-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(all < TOTAL[0] || all > TOTAL[1] ? [`${all} down in all`] : [])];
    const from = (k) => `NOT SHOWN (${k}: ${D("page", k)} -> ${D("watch", k)})`, both = gate("page", "watch");
    return { per, valid, unflyable, total, why, spread: { page: spread("page"), watch: spread("watch") },
        r1: both ?? (spread("page") - spread("watch") >= STEP ? "THE FOUR STARTS ARE MORE ALIKE" : `NOT SHOWN (most less fewest: ${spread("page")} -> ${spread("watch")})`),
        r2: both ?? (fewer("stern") >= STEP ? "WATCHING LONGER OPENS THE ATTACK FROM BEHIND" : from("stern")),
        r3: both ?? (fewer("head-on") >= STEP ? "HEAD-ON GAINS TOO" : from("head-on")),
        r4: both ?? (Math.abs(fewer("beam")) <= STEP ? "THE BEAM STAYS AS IT WAS" : from("beam")),
        r5: gate("watch") ?? (why.length ? `NOT SHOWN (${why.join("; ")})` : "THE FIGHT STAYS FAIR"),
        r6: both ?? (off("watch") - off("page") <= FURTHER ? "THE WHOLE STAYS ABOUT AS EVEN" : `NOT SHOWN (${total.page.down} -> ${all} of 1024)`) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberWatchConfirm", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-watch-confirm", registered: "docs/BOMBER-WATCH-CONFIRM.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
