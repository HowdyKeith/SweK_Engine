// WebGLEngine/tools/ship/battleshipRocksNine.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// NINE FOR THE TWO PAIRS THAT FELL SHORT AMONG THE ROCKS (registered first in docs/BATTLESHIP-ROCKS-NINE.md, before this code). tools/ship/battleshipRocksAlone.mjs flew ten of the shipped pilot's against the hand gunner's rule and ten of the
// autopilot's against the fruit fly at one ship alone among the page's 24 rocks, and in the swarm the ship won 21 and 22 of 256 where 24 are needed. The same fight with nine, middle gunners, from bow, beam, stern and swarm. Seeds 25701-25956.
// Per fight what that round recorded. Flies the seeds in four parallel shares. Writes brain/rig-results/battleship-rocks-nine.json unread; --read reads it once. The gate is tools/ship/battleshipRocksNine-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import { setOrientationDefault } from "../../physics/mechanics/rigidBody6dof.mjs";
import { HANDS as FLY_HANDS } from "./battleshipFlyAim.mjs";
import { PILOTS } from "./battleshipTrained.mjs";
import { parseOrExit } from "./cliArgs.mjs";

export const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "brain", "rig-results", "battleship-rocks-nine.json");
export const SEEDS = Object.freeze(Array.from({ length: 256 }, (_, i) => 25701 + i)), SHARES = 4, SECONDS = 120, ROCKS = 24;
const HANDS = Object.freeze({ rule: null, fix: FLY_HANDS.fix });
/** Each setup's hand, attackers, their number and the gunners' sight. */
export const FLOWN = Object.freeze({ "rule-shipped9": ["rule", "shipped", 9, "middle"], "fix-pd9": ["fix", "pd", 9, "middle"] });
export const SETUPS = Object.freeze(Object.keys(FLOWN));
export const ARM_SPECS = Object.freeze(Object.fromEntries(SETUPS.flatMap((setup) => BS.KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const LEAST = 24, TOTAL = Object.freeze([256, 768]), OPEN_AT_MOST = 204;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`battleshipRocksNine: no arm ${name}`);
    setOrientationDefault("rk4");   // said here, so that this round flies the page's step whatever else a process has imported
    const [hand, pilot, fighters, gunners] = FLOWN[S.setup]; return BS.build(seed, S.kind, { pilot: PILOTS[pilot], gunners, fighters, network: HANDS[hand], seconds: SECONDS, ships: 1, escorts: 0, rocks: ROCKS });
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name); SA.runSpaceArena(arena); const t = BS.tally(arena);
    return { seed, arm: name, winner: t.winner, killed: t.killed, struck: t.struck, shipLeft: !arena.crafts[0].dead, hp: t.ship.hpLeft, fired: t.ship.seatRounds, tick: t.ticks };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (is) => F.filter(is).length;
        per[a] = { fights: F.length, ship: n((f) => f.winner === "ship"), attackers: n((f) => f.winner === "fighters"), neither: n((f) => f.winner === "none"), shipLost: n((f) => !f.shipLeft), struck: F.reduce((q, f) => q + f.struck, 0), medianS: median(F.map((f) => f.tick / 30)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Set(fights.map((f) => `${f.arm} ${f.seed}`)), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), read = (v) => (valid ? v : "VOID"), WON = { ship: "the ship", attackers: "the attackers" };
    const total = Object.fromEntries(SETUPS.map((s) => [s, Object.fromEntries(["ship", "attackers", "neither", "shipLost", "struck"].map((k) => [k, BS.KINDS.reduce((q, kind) => q + per[`${s}-${kind}`][k], 0)]))]));
    const why = Object.fromEntries(SETUPS.map((s) => [s, Object.entries(WON).flatMap(([k, who]) => [...BS.KINDS.filter((kind) => per[`${s}-${kind}`][k] < LEAST).map((kind) => `${kind}: ${who} ${per[`${s}-${kind}`][k]}`), ...(total[s][k] < TOTAL[0] || total[s][k] > TOTAL[1] ? [`${who} ${total[s][k]} in all`] : [])])]));
    const open = SETUPS.filter((s) => total[s].neither > OPEN_AT_MOST), asked = (s, yes) => read(why[s].length ? `NOT SHOWN (${s}, wins -- ${why[s].join("; ")})` : yes);
    return { valid, per, total, why, fair: valid ? SETUPS.filter((s) => !why[s].length) : [],
        r1: asked("rule-shipped9", "NINE OF THE SHIPPED PILOT'S ARE FAIR AGAINST THE RULE"),
        r2: asked("fix-pd9", "NINE OF THE AUTOPILOT'S ARE FAIR AGAINST THE FRUIT FLY"),
        r3: read(open.length ? `NOT SHOWN (${open.map((s) => `${s}: ${total[s].neither} of 1024 have none`).join("; ")})` : "FOUR FIGHTS IN FIVE HAVE A WINNER") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("battleshipRocksNine", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "battleship-rocks-nine", registered: "docs/BATTLESHIP-ROCKS-NINE.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
