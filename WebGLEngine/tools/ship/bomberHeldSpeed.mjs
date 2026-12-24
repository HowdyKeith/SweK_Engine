// WebGLEngine/tools/ship/bomberHeldSpeed.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FRUIT FLY TRAINED TO FIGHT, FLYING THE BOMBER WITH ITS SPEED HELD (registered first in docs/BOMBER-HELD-SPEED.md, before this code). Asked for the bomber's speed it lets the bomber slow down until it sinks (docs/BOMBER-OWN-PILOTS.md).
// The two fights of that round as its tool builds them (open: three trainers flown by the fruit fly trained to fight; jets: two jets), each with three pilots at the bomber: the PD autopilot (pd), the fruit fly trained to fight asked for
// START m/s more than the bomber is told (fixed), and the same with that amount adjusted as it flies (held): 30 times a second by RATE of the shortfall in speed per second, between 0 and MOST. The amounts are in the pilot's own metres: the arena
// shows it a trainer's world. Seeds 13701-13828, 128 a start. Per fight what that round recorded, the bomber's average speed while it flew and the engines it had left. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision,
// FELL on the ground without being shot down, which is read here and voids nothing. Flies the seeds in four parallel shares. Writes brain/rig-results/bomber-held-speed.json unread; --read reads it once. The gate is
// tools/ship/bomberHeldSpeed-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import { KINDS, FELL } from "./bomberJetsBehind.mjs";
import * as OP from "./bomberOwnPilots.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-held-speed.json");
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 13701 + i)), SHARES = 4, START = 8, RATE = 0.1, MOST = 20, TICK = 1 / 30;
const PILOTS = Object.freeze(["pd", "fixed", "held"]), FIGHTS = Object.freeze(["open", "jets"]);
export const SETUPS = Object.freeze(Object.fromEntries(PILOTS.flatMap((pilot) => FIGHTS.map((fight) => [`${pilot}-${fight}`, Object.freeze({ pilot, fight })]))));
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const LEAST = 12, TOTAL = Object.freeze([128, 384]), SPARED = 2, NEAR = 48, SOME = 12, ENGINES = 4;

/** `pilot` asked for `start` m/s more than it is told: the same all the way (rate 0), or raised while it flies slower than it was told and lowered while it flies faster, by `rate` of the difference per second, between 0 and `most`. One per
 * fight: it remembers the amount. */
export function askMore(pilot, { start = START, rate = 0, most = MOST } = {}) {
    let more = start;
    return (state, target, wind = [0, 0, 0]) => {
        const flown = Math.hypot(...state.vel.map((v, k) => v - wind[k]));
        more = Math.min(most, Math.max(0, more + rate * (target.airspeed - flown) * TICK));
        return pilot(state, { ...target, airspeed: target.airspeed + more }, wind);
    };
}
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberHeldSpeed: no arm ${name}`);
    const wrap = { fixed: (p) => askMore(p), held: (p) => askMore(p, { rate: RATE }) }[S.pilot];
    return OP.armArena(seed, `${wrap ? "fighter" : "pd"}-${S.fight}-${S.kind}`, wrap);
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), bomber = arena.crafts[0], z0 = bomber.state.pos[2]; let endAt = null, stray = 0, sum = 0, n = 0;
    while (!arena.done) { A.stepArena(arena); if (bomber.status === "airborne") { stray = Math.max(stray, Math.abs(bomber.state.pos[2] - z0)); sum += Math.hypot(...bomber.state.vel); n++; } else endAt ??= arena.t; }
    const t = BF.tally(arena);
    return { seed, arm: name, bomber: bomber.status, endAt, stray: Math.round(stray), speed: +(sum / n).toFixed(1), engines: t.bomber.enginesRunning, fighters: arena.crafts.slice(1).map((c) => c.status), hits: t.hitsOnBomber, landed: t.bomber.hitsDealt, fired: t.bomber.seatRounds, tick: arena.i };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, fallen = F.filter((f) => FELL.includes(f.bomber)), at = fallen.map((f) => f.endAt);
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: fallen.length, fellAt: fallen.length ? [Math.min(...at), Math.max(...at)] : null, short: fallen.filter((f) => f.engines < ENGINES).length, medianStray: median(F.map((f) => f.stray)), mostStray: Math.max(0, ...F.map((f) => f.stray)), medianSpeed: median(F.map((f) => f.speed)), medianS: median(F.map((f) => f.tick / 30)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), arms = (s) => KINDS.map((k) => `${s}-${k}`), read = (v) => (valid ? v : "VOID");
    const total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["down", "survived", "rammed", "fell", "short"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const of = (p, k) => FIGHTS.reduce((n, f) => n + total[`${p}-${f}`][k], 0), fell = Object.fromEntries(PILOTS.map((p) => [p, of(p, "fell")])), short = of("fixed", "short");
    const unfair = FIGHTS.flatMap((f) => why[`held-${f}`].map((w) => `${f} ${w}`)), far = FIGHTS.filter((f) => Math.abs(total[`held-${f}`].down - total[`pd-${f}`].down) > NEAR).map((f) => `${f}: ${total[`held-${f}`].down} down, ${total[`pd-${f}`].down} with the autopilot, of 512`);
    return { per, valid, total, why, fell, short,
        r1: read(fell.held <= SPARED ? "HELD KEEPS THE BOMBER UP" : `NOT SHOWN (${fell.held} of 1024 fall)`),
        r2: read(unfair.length ? `NOT SHOWN (${unfair.join("; ")})` : "A FAIR FIGHT"),
        r3: read(far.length ? `NOT SHOWN (${far.join("; ")})` : "THE AUTOPILOT'S FIGHT, NEAR ENOUGH"),
        r4: read(fell.fixed >= SOME ? "A FIXED AMOUNT IS NOT ENOUGH" : `NOT SHOWN (${fell.fixed} of 1024 fall)`),
        r5: read(!fell.fixed ? "NOTHING TO READ" : short * 10 >= fell.fixed * 9 ? "IT IS THE LOST ENGINE" : `NOT SHOWN (${short} of the ${fell.fixed} that fell)`) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberHeldSpeed", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT)} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-held-speed", registered: "docs/BOMBER-HELD-SPEED.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT)} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
