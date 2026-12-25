// WebGLEngine/tools/ship/battleshipMiddle.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// GUNNERS BETWEEN REGULAR AND GREEN FOR THE BATTLESHIP PAGE (registered first in docs/BATTLESHIP-MIDDLE.md, before this code). space-battleship.html's fight as the page calls battleshipFight.build (one ship facing its enemy, eight attackers,
// 120 s, the engine's own rotation step, the hand gunner's rule in every seat) against MIDDLE gunners, a fifth of the way from regular to green in every number, for the attackers' shipped pilot, the PD autopilot, the league-trained pilot and the
// page's mix of the three in turn; and the shipped pilot against regular ones beside it. Bow, beam, stern and swarm, seeds 14101-14228, 128 a start. Per fight the winner, the attackers shot down, rammed and still flying, the ship's hit points
// left, the rounds each attacker fired and the tick. Flies the seeds in four parallel shares. Writes brain/rig-results/battleship-middle.json unread; --read reads it once. The gate is tools/ship/battleshipMiddle-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import { setOrientationDefault } from "../../physics/mechanics/rigidBody6dof.mjs";
import { PILOT_FILES } from "./battleshipGuns.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "battleship-middle.json");
const pilotOf = (id) => P6.pilotFor(Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, PILOT_FILES[id]), "utf8")).weights)), SHIPPED = pilotOf("shipped"), LEAGUE = pilotOf("league");
const PILOTS = Object.freeze({ shipped: SHIPPED, pd: undefined, league: LEAGUE, mix: Object.freeze([undefined, SHIPPED, LEAGUE]) });   // undefined is the arena's default, the PD autopilot
/** A fifth of the way from battleshipFight's regular to its green in every number. */
export const MIDDLE = Object.freeze({ delay: 0.44, sigma: 0.036, observe: Object.freeze({ window: 0.58, sigmaRange: 0.012 }) });
const GUNS = Object.freeze({ reg: BS.GUNNERS.regular, mid: MIDDLE });
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 14101 + i)), SHARES = 4, ATTACKERS = 8, SECONDS = 120;
export const SETUPS = Object.freeze(Object.fromEntries([["shipped", "reg"], ["shipped", "mid"], ["pd", "mid"], ["league", "mid"], ["mix", "mid"]].map(([pilot, guns]) => [`${pilot}-${guns}`, Object.freeze({ pilot, guns })])));
export const ARM_SPECS = Object.freeze(Object.fromEntries(Object.keys(SETUPS).flatMap((setup) => BS.KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind, ...SETUPS[setup] })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const LEAST = 12, TOTAL = Object.freeze([128, 384]), OPEN_AT_MOST = 128, FEW = 12, SILENT = 1536, SELDOM = 205;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`battleshipMiddle: no arm ${name}`);
    setOrientationDefault("rk4");   // said here, so that this round flies the page's step whatever else a process has imported
    return BS.build(seed, S.kind, { pilot: PILOTS[S.pilot], gunners: GUNS[S.guns], fighters: ATTACKERS, seconds: SECONDS });
}
/** What is recorded of a fight, from its battleshipFight.tally. */
export const rowOf = (seed, arm, t) => ({ seed, arm, winner: t.winner, killed: t.killed, rammed: t.rammed, flying: t.flying, hp: t.ship.hpLeft, fired: t.fighters.map((f) => f.fired), tick: t.ticks });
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
    const total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["ship", "attackers", "neither", "rammed", "fired", "silent"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))])), WON = { ship: "the ship", attackers: "the attackers" };
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.entries(WON).flatMap(([k, who]) => [...BS.KINDS.filter((kind) => per[`${s}-${kind}`][k] < LEAST).map((kind) => `${kind}: ${who} ${per[`${s}-${kind}`][k]}`), ...(total[s][k] < TOTAL[0] || total[s][k] > TOTAL[1] ? [`${who} ${total[s][k]} in all`] : [])])]));
    const M = total["shipped-mid"], gap = (t) => Math.abs(t.ship - t.attackers), others = ["pd-mid", "league-mid", "mix-mid"], won = others.map((s) => total[s].attackers), quiet = [total["pd-mid"].silent, M.silent];
    return { per, valid, total, why, gap: { reg: gap(total["shipped-reg"]), mid: gap(M) }, fair: Object.keys(SETUPS).filter((s) => !why[s].length),
        r1: read(why["shipped-mid"].length ? `NOT SHOWN (wins -- ${why["shipped-mid"].join("; ")})` : "MIDDLE IS A FAIR FIGHT FOR THE SHIPPED PILOT"),
        r2: read(M.neither <= OPEN_AT_MOST ? "MOST FIGHTS HAVE A WINNER" : `NOT SHOWN (${M.neither} of 512 have none)`),
        r3: read(2 * gap(M) <= gap(total["shipped-reg"]) ? "MORE EVEN THAN REGULAR" : `NOT SHOWN (the wins differ by ${gap(M)}, by ${gap(total["shipped-reg"])} against regular)`),
        r4: read(won.reduce((n, v) => n + v, 0) <= FEW ? "THE OTHER PILOTS CANNOT WIN" : `NOT SHOWN (of 512 each -- ${others.map((s, i) => `${SETUPS[s].pilot}: ${won[i]}`).join("; ")})`),
        r5: read(quiet[0] >= SILENT && quiet[1] <= SELDOM ? "MANY OF THE AUTOPILOT'S NEVER FIRE" : `NOT SHOWN (${quiet[0]} of the autopilot's 4096 never fire, ${quiet[1]} of the shipped pilot's)`) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("battleshipMiddle", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "battleship-middle", registered: "docs/BATTLESHIP-MIDDLE.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
