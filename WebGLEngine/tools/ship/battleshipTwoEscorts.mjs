// WebGLEngine/tools/ship/battleshipTwoEscorts.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// TWO ESCORTS THAT STAY BY THE BATTLESHIP (registered first in docs/BATTLESHIP-TWO-ESCORTS.md, before this code). space-battleship.html flies one escort beside one ship by brain/escortNear.mjs, and with it every pair has a fair number; two still
// go where the attackers go. The page's fight, 120 s on the engine's own rotation step, with two escorts, each by a near pilot of its own, from bow, beam, stern and swarm: each of the page's three hands at all the guns against each of its four
// choices of attackers, at the number practice found (TWELVE), and four pairs with two of today's escorts and the page's numbers (FAR). Seeds 17101-17356, 256 a start, so every count of the fairness rule is doubled. Per fight the winner, the
// attackers shot down, whether the ship is left, how many escorts are and how far the furthest of them is, the ship's hit points and rounds and the tick. Flies the seeds in four parallel shares. Writes brain/rig-results/battleship-two-escorts.json
// unread; --read reads it once. The gate is tools/ship/battleshipTwoEscorts-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import { nearShip } from "../../brain/escortNear.mjs";
import { setOrientationDefault } from "../../physics/mechanics/rigidBody6dof.mjs";
import { HANDS as FLY_HANDS } from "./battleshipFlyAim.mjs";
import { HANDS as TRAINED, PILOTS } from "./battleshipTrained.mjs";
import { parseOrExit } from "./cliArgs.mjs";

export const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "brain", "rig-results", "battleship-two-escorts.json");
export const SEEDS = Object.freeze(Array.from({ length: 256 }, (_, i) => 17101 + i)), SHARES = 4, SECONDS = 120, ESCORTS = 2;
const HANDS = Object.freeze({ rule: null, fix: FLY_HANDS.fix, gpu: TRAINED.gpu });
/** Each setup's hand, attackers, their number, the gunners' sight and the escorts: the twelve with near ones, and four with today's. */
export const FLOWN = Object.freeze({
    "rule-pd8": ["rule", "pd", 8, "regular", "near"], "rule-mix8": ["rule", "mix", 8, "regular", "near"], "rule-league10": ["rule", "league", 10, "regular", "near"], "rule-shipped7": ["rule", "shipped", 7, "middle", "near"],
    "fix-pd8": ["fix", "pd", 8, "middle", "near"], "fix-mix8": ["fix", "mix", 8, "middle", "near"], "fix-league10": ["fix", "league", 10, "middle", "near"], "fix-shipped8": ["fix", "shipped", 8, "regular", "near"],
    "gpu-pd8": ["gpu", "pd", 8, "middle", "near"], "gpu-mix8": ["gpu", "mix", 8, "middle", "near"], "gpu-league10": ["gpu", "league", 10, "middle", "near"], "gpu-shipped8": ["gpu", "shipped", 8, "regular", "near"],
    "rule-pd8-far": ["rule", "pd", 8, "regular", "far"], "rule-league7-far": ["rule", "league", 7, "regular", "far"], "fix-mix8-far": ["fix", "mix", 8, "middle", "far"], "fix-shipped9-far": ["fix", "shipped", 9, "regular", "far"],
});
export const SETUPS = Object.freeze(Object.keys(FLOWN)), TWELVE = Object.freeze(SETUPS.slice(0, 12)), FAR = Object.freeze(SETUPS.slice(12));
export const ARM_SPECS = Object.freeze(Object.fromEntries(SETUPS.flatMap((setup) => BS.KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const LEAST = 24, TOTAL = Object.freeze([256, 768]), OPEN_AT_MOST = 51, BY_THEIR_SHIP = 200, SHARE = 0.9;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`battleshipTwoEscorts: no arm ${name}`);
    setOrientationDefault("rk4");   // said here, so that this round flies the page's step whatever else a process has imported
    const [hand, pilot, fighters, gunners, escort] = FLOWN[S.setup]; let b = null; b = BS.build(seed, S.kind, { pilot: PILOTS[pilot], gunners, fighters, network: HANDS[hand], seconds: SECONDS, ships: 1, escorts: ESCORTS, ...(escort === "near" ? { escortPilot: Array.from({ length: ESCORTS }, () => nearShip(() => b && b.arena.crafts[0])) } : {}) }); return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name); SA.runSpaceArena(arena); const t = BS.tally(arena), left = (c) => !c.dead, [ship, ...rest] = arena.crafts, escorts = rest.filter((c) => c.team === ship.team && left(c));
    return { seed, arm: name, winner: t.winner, killed: t.killed, shipLeft: left(ship), escortsLeft: escorts.length, furthest: escorts.length ? Math.max(...escorts.map((c) => Math.hypot(...c.body.pos.map((v, k) => v - ship.body.pos[k])))) : null, hp: t.ship.hpLeft, fired: t.ship.seatRounds, tick: t.ticks };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (is) => F.filter(is).length;
        per[a] = { fights: F.length, ship: n((f) => f.winner === "ship"), attackers: n((f) => f.winner === "fighters"), neither: n((f) => f.winner === "none"), shipLost: n((f) => !f.shipLeft), escortsLost: F.reduce((q, f) => q + ESCORTS - f.escortsLeft, 0), anyLeft: n((f) => f.shipLeft && f.escortsLeft > 0), byTheirShip: n((f) => f.shipLeft && f.escortsLeft > 0 && f.furthest <= BY_THEIR_SHIP), medianS: median(F.map((f) => f.tick / 30)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Set(fights.map((f) => `${f.arm} ${f.seed}`)), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), read = (v) => (valid ? v : "VOID"), WON = { ship: "the ship", attackers: "the attackers" };
    const total = Object.fromEntries(SETUPS.map((s) => [s, Object.fromEntries(["ship", "attackers", "neither", "shipLost", "escortsLost", "anyLeft", "byTheirShip"].map((k) => [k, BS.KINDS.reduce((q, kind) => q + per[`${s}-${kind}`][k], 0)]))]));
    const why = Object.fromEntries(SETUPS.map((s) => [s, Object.entries(WON).flatMap(([k, who]) => [...BS.KINDS.filter((kind) => per[`${s}-${kind}`][k] < LEAST).map((kind) => `${kind}: ${who} ${per[`${s}-${kind}`][k]}`), ...(total[s][k] < TOTAL[0] || total[s][k] > TOTAL[1] ? [`${who} ${total[s][k]} in all`] : [])])]));
    const fair = (s) => !why[s].length, all = (ss, yes) => { const no = ss.filter((s) => !fair(s)); return read(no.length ? `NOT SHOWN (${no.map((s) => `${s}, wins -- ${why[s].join("; ")}`).join(" | ")})` : yes); }, fars = FAR.filter(fair), open = TWELVE.filter((s) => total[s].neither > OPEN_AT_MOST), away = TWELVE.filter((s) => total[s].byTheirShip < SHARE * total[s].anyLeft);
    return { valid, per, total, why, fair: valid ? SETUPS.filter(fair) : [],
        r1: all(TWELVE, "WITH TWO NEAR ESCORTS ALL TWELVE ARE FAIR"),
        r2: read(open.length ? `NOT SHOWN (${open.map((s) => `${s}: ${total[s].neither} of 1024 have none`).join("; ")})` : "NEARLY EVERY FIGHT HAS A WINNER"),
        r3: read(fars.length ? `NOT SHOWN (fair: ${fars.join(", ")})` : "TODAY'S FOUR ARE NOT FAIR"),
        r4: read(away.length ? `NOT SHOWN (${away.map((s) => `${s}: ${total[s].byTheirShip} of ${total[s].anyLeft}`).join("; ")})` : "THEY STAY BY THEIR SHIP") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("battleshipTwoEscorts", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "battleship-two-escorts", registered: "docs/BATTLESHIP-TWO-ESCORTS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
