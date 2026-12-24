// WebGLEngine/tools/ship/battleshipAim.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE AUTOPILOT'S FIGHTERS AIM AHEAD (registered first in docs/BATTLESHIP-AIM.md, before this code). space-battleship.html's fight as the page calls battleshipFight.build (one ship facing its enemy, eight attackers, 120 s, the engine's own
// rotation step, regular gunners on the hand gunner's rule in every seat) with the PD autopilot at the attackers' controls as it is (page), aiming ahead by 0.6 s (ahead), by 0.55 s (ahead55) and by 0.65 s (ahead65), and the page's mix of three
// with its autopilot fighters aiming ahead by 0.6 s (mix). AIMING AHEAD: while a fighter strafes, its nose is asked for where the ship will be seen that much later; whether it fires is judged as today, against today's point. Bow, beam, stern
// and swarm, seeds 14301-14428, 128 a start. Per fight what battleshipMiddle.mjs records. Flies the seeds in four parallel shares. Writes brain/rig-results/battleship-aim.json unread; --read reads it once. The gate is
// tools/ship/battleshipAim-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as AP from "../../brain/autopilot6dof.mjs";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import { setOrientationDefault } from "../../physics/mechanics/rigidBody6dof.mjs";
import { PILOT_FILES } from "./battleshipGuns.mjs";
import { rowOf } from "./battleshipMiddle.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "battleship-aim.json");
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 14301 + i)), SHARES = 4, ATTACKERS = 8, SECONDS = 120, AHEAD = 0.6;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], pilotOf = (id) => P6.pilotFor(Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, PILOT_FILES[id]), "utf8")).weights));
/** The autopilot aiming `ahead` s ahead of its target's bearing while it strafes: its nose is asked for the target moved by that many seconds of the part of its velocity, against the fighter, that is across the line of sight. Its trigger is judged
 * against the target as it is. spaceArena.fighterAim says a fighter strafes by a standoff past the strafing range, which cuts its thrust; asked for anything else it is the autopilot. */
export const aimAhead = (ahead) => (body, target, opts = {}) => {
    const today = AP.decide(body, target, opts);
    if (!(opts.standoff > SA.STRAFE_RANGE)) return today;
    const rel = target.pos.map((v, k) => v - body.pos[k]), vel = target.vel.map((v, k) => v - body.vel[k]), along = dot(vel, rel) / dot(rel, rel);
    return { ...AP.decide(body, { ...target, pos: target.pos.map((v, k) => v + ahead * (vel[k] - along * rel[k])) }, opts), firing: today.firing };
};
const PILOTS = Object.freeze({ page: undefined, ahead: aimAhead(AHEAD), ahead55: aimAhead(0.55), ahead65: aimAhead(0.65), mix: Object.freeze([aimAhead(AHEAD), pilotOf("shipped"), pilotOf("league")]) });   // undefined is the arena's default, the autopilot
export const SETUPS = Object.freeze(Object.keys(PILOTS));
export const ARM_SPECS = Object.freeze(Object.fromEntries(SETUPS.flatMap((setup) => BS.KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const LEAST = 12, TOTAL = Object.freeze([128, 384]), OPEN_AT_MOST = 26, TIMES = 3, SILENT_AT_MOST = 410, FEW = 12;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`battleshipAim: no arm ${name}`);
    setOrientationDefault("rk4");   // said here, so that this round flies the page's step whatever else a process has imported
    return BS.build(seed, S.kind, { pilot: PILOTS[S.setup], gunners: "regular", fighters: ATTACKERS, seconds: SECONDS });
}
export function flyArm(seed, name) { const { arena } = armArena(seed, name); SA.runSpaceArena(arena); return rowOf(seed, name, BS.tally(arena)); }
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (w) => F.filter((f) => f.winner === w).length, fired = F.flatMap((f) => f.fired);
        per[a] = { fights: F.length, ship: n("ship"), attackers: n("fighters"), neither: n("none"), medianKilled: median(F.map((f) => f.killed)), rammed: F.reduce((q, f) => q + f.rammed, 0), medianHp: median(F.map((f) => f.hp)), fired: fired.reduce((q, v) => q + v, 0), silent: fired.filter((v) => v === 0).length, medianS: median(F.map((f) => f.tick / 30)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Set(fights.map((f) => `${f.arm} ${f.seed}`)), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), read = (v) => (valid ? v : "VOID"), arms = (s) => BS.KINDS.map((k) => `${s}-${k}`);
    const total = Object.fromEntries(SETUPS.map((s) => [s, Object.fromEntries(["ship", "attackers", "neither", "rammed", "fired", "silent"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))])), WON = { ship: "the ship", attackers: "the attackers" };
    const why = Object.fromEntries(SETUPS.map((s) => [s, Object.entries(WON).flatMap(([k, who]) => [...BS.KINDS.filter((kind) => per[`${s}-${kind}`][k] < LEAST).map((kind) => `${kind}: ${who} ${per[`${s}-${kind}`][k]}`), ...(total[s][k] < TOTAL[0] || total[s][k] > TOTAL[1] ? [`${who} ${total[s][k]} in all`] : [])])]));
    const A = total.ahead, P = total.page, sides = [["ahead55", "0.55 s"], ["ahead65", "0.65 s"]].filter(([s]) => why[s].length).map(([s, name]) => `${name}, wins -- ${why[s].join("; ")}`);
    return { per, valid, total, why, fair: SETUPS.filter((s) => !why[s].length),
        r1: read(why.ahead.length ? `NOT SHOWN (wins -- ${why.ahead.join("; ")})` : "A FAIR FIGHT AGAINST REGULAR GUNNERS"),
        r2: read(A.neither <= OPEN_AT_MOST ? "NEARLY EVERY FIGHT HAS A WINNER" : `NOT SHOWN (${A.neither} of 512 have none)`),
        r3: read(A.fired >= TIMES * P.fired && A.silent <= SILENT_AT_MOST ? "THEY FIRE" : `NOT SHOWN (${A.fired} rounds against ${P.fired}; ${A.silent} of 4096 never fire)`),
        r4: read(sides.length ? `NOT SHOWN (${sides.join(" | ")})` : "NOT ON A KNIFE'S EDGE"),
        r5: read(P.attackers <= FEW ? "TODAY'S IS NO FIGHT" : `NOT SHOWN (the attackers win ${P.attackers} of 512)`) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("battleshipAim", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT)} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "battleship-aim", registered: "docs/BATTLESHIP-AIM.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT)} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
