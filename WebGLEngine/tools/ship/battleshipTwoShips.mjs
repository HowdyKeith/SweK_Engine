// WebGLEngine/tools/ship/battleshipTwoShips.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// TWO BATTLESHIPS, AN ESCORT BY EACH (registered first in docs/BATTLESHIP-TWO-SHIPS.md, before this code). space-battleship.html offers a second battleship, and no fair number is known with one: from the beam the attackers win nearly all, from the bow
// few. The page's fight, 120 s on the engine's own rotation step, with two ships and an escort that stays by each (brain/escortNear.mjs; by the other ship once its own is lost), from bow, beam, stern and swarm: each of the page's three hands at all
// the guns against each of its four choices of attackers, eleven or twelve of them, the gunners green, or for the hand gunner's rule SOFT, between middle and green (TWELVE), and four of those pairs with no escorts (NONE). Seeds 17401-17656, 256 a
// start, so every count of the fairness rule is doubled. Per fight the winner, the attackers shot down, how many ships and escorts are left and how far the furthest escort is from its ship, both ships' hit points and rounds and the tick. Flies the
// seeds in four parallel shares. Writes brain/rig-results/battleship-two-ships.json unread; --read reads it once. The gate is tools/ship/battleshipTwoShips-selfcheck.mjs.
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

export const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "brain", "rig-results", "battleship-two-ships.json");
export const SEEDS = Object.freeze(Array.from({ length: 256 }, (_, i) => 17401 + i)), SHARES = 4, SECONDS = 120, SHIPS = 2, ESCORTS = 2;
const HANDS = Object.freeze({ rule: null, fix: FLY_HANDS.fix, gpu: TRAINED.gpu });
/** The sight between `middle` and `green`: the mean of their delay and aim error, and middle's way of seeing. */
export const SOFT = Object.freeze({ delay: 0.52, sigma: 0.048, observe: Object.freeze({ window: 0.58, sigmaRange: 0.012 }) });
/** Each setup's hand, attackers, their number, the gunners' sight and the escorts: the twelve with one by each ship, and four with none. */
export const FLOWN = Object.freeze({
    "rule-pd12": ["rule", "pd", 12, "soft", "near"], "rule-mix12": ["rule", "mix", 12, "soft", "near"], "rule-league12": ["rule", "league", 12, "soft", "near"], "rule-shipped12": ["rule", "shipped", 12, "soft", "near"],
    "fix-pd12": ["fix", "pd", 12, "green", "near"], "fix-mix11": ["fix", "mix", 11, "green", "near"], "fix-league12": ["fix", "league", 12, "green", "near"], "fix-shipped12": ["fix", "shipped", 12, "green", "near"],
    "gpu-pd12": ["gpu", "pd", 12, "green", "near"], "gpu-mix11": ["gpu", "mix", 11, "green", "near"], "gpu-league12": ["gpu", "league", 12, "green", "near"], "gpu-shipped12": ["gpu", "shipped", 12, "green", "near"],
    "rule-pd12-none": ["rule", "pd", 12, "soft", "none"], "rule-shipped12-none": ["rule", "shipped", 12, "soft", "none"], "fix-pd12-none": ["fix", "pd", 12, "green", "none"], "fix-shipped12-none": ["fix", "shipped", 12, "green", "none"],
});
export const SETUPS = Object.freeze(Object.keys(FLOWN)), TWELVE = Object.freeze(SETUPS.slice(0, 12)), NONE = Object.freeze(SETUPS.slice(12));
export const ARM_SPECS = Object.freeze(Object.fromEntries(SETUPS.flatMap((setup) => BS.KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const LEAST = 24, TOTAL = Object.freeze([256, 768]), OPEN_AT_MOST = 341, BY_THEIR_SHIP = 250, SHARE = 0.9;

/** The ship escort k stays by: its own, the first's the first and the second's the second, or the other once that is lost. */
const shipOf = (arena, k) => { const caps = arena.crafts.filter((c) => c.kind === "capital"); return caps[k].dead ? caps[1 - k] : caps[k]; };
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`battleshipTwoShips: no arm ${name}`);
    setOrientationDefault("rk4");   // said here, so that this round flies the page's step whatever else a process has imported
    const [hand, pilot, fighters, gunners, escort] = FLOWN[S.setup]; let b = null;
    b = BS.build(seed, S.kind, { pilot: PILOTS[pilot], gunners: gunners === "soft" ? SOFT : gunners, fighters, network: HANDS[hand], seconds: SECONDS, ships: SHIPS, ...(escort === "near" ? { escorts: ESCORTS, escortPilot: Array.from({ length: ESCORTS }, (_, k) => nearShip(() => b && shipOf(b.arena, k))) } : {}) }); return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name); SA.runSpaceArena(arena); const t = BS.tally(arena), team = arena.crafts[0].team, ships = arena.crafts.filter((c) => c.kind === "capital" && !c.dead), escorts = arena.crafts.filter((c) => c.kind === "fighter" && c.team === team);
    const off = ships.length ? escorts.flatMap((c, k) => (c.dead ? [] : [Math.hypot(...c.body.pos.map((v, i) => v - shipOf(arena, k).body.pos[i]))])) : [];
    return { seed, arm: name, winner: t.winner, killed: t.killed, shipsLeft: ships.length, escortsLeft: escorts.filter((c) => !c.dead).length, furthest: off.length ? Math.max(...off) : null, hp: t.ships.reduce((q, c) => q + c.hpLeft, 0), fired: t.ships.reduce((q, c) => q + c.seatRounds, 0), tick: t.ticks };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (is) => F.filter(is).length;
        per[a] = { fights: F.length, ship: n((f) => f.winner === "ship"), attackers: n((f) => f.winner === "fighters"), neither: n((f) => f.winner === "none"), shipsLost: F.reduce((q, f) => q + SHIPS - f.shipsLeft, 0), escortsLost: F.reduce((q, f) => q + (FLOWN[ARM_SPECS[a].setup][4] === "near" ? ESCORTS : 0) - f.escortsLeft, 0), anyLeft: n((f) => f.shipsLeft > 0 && f.escortsLeft > 0), byTheirShip: n((f) => f.furthest !== null && f.furthest <= BY_THEIR_SHIP), medianS: median(F.map((f) => f.tick / 30)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Set(fights.map((f) => `${f.arm} ${f.seed}`)), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), read = (v) => (valid ? v : "VOID"), WON = { ship: "the ships", attackers: "the attackers" };
    const total = Object.fromEntries(SETUPS.map((s) => [s, Object.fromEntries(["ship", "attackers", "neither", "shipsLost", "escortsLost", "anyLeft", "byTheirShip"].map((k) => [k, BS.KINDS.reduce((q, kind) => q + per[`${s}-${kind}`][k], 0)]))]));
    const why = Object.fromEntries(SETUPS.map((s) => [s, Object.entries(WON).flatMap(([k, who]) => [...BS.KINDS.filter((kind) => per[`${s}-${kind}`][k] < LEAST).map((kind) => `${kind}: ${who} ${per[`${s}-${kind}`][k]}`), ...(total[s][k] < TOTAL[0] || total[s][k] > TOTAL[1] ? [`${who} ${total[s][k]} in all`] : [])])]));
    const fair = (s) => !why[s].length, all = (ss, yes) => { const no = ss.filter((s) => !fair(s)); return read(no.length ? `NOT SHOWN (${no.map((s) => `${s}, wins -- ${why[s].join("; ")}`).join(" | ")})` : yes); }, worse = NONE.filter((s) => !(per[`${s.slice(0, -5)}-beam`].ship > per[`${s}-beam`].ship)), open = TWELVE.filter((s) => total[s].neither > OPEN_AT_MOST), away = TWELVE.filter((s) => total[s].byTheirShip < SHARE * total[s].anyLeft);
    return { valid, per, total, why, fair: valid ? SETUPS.filter(fair) : [],
        r1: all(TWELVE, "WITH AN ESCORT BY EACH SHIP ALL TWELVE ARE FAIR"),
        r2: read(open.length ? `NOT SHOWN (${open.map((s) => `${s}: ${total[s].neither} of 1024 have none`).join("; ")})` : "TWO FIGHTS IN THREE HAVE A WINNER"),
        r3: read(worse.length ? `NOT SHOWN (${worse.map((s) => `${s.slice(0, -5)}: ${per[`${s.slice(0, -5)}-beam`].ship} with, ${per[`${s}-beam`].ship} without`).join("; ")})` : "THE ESCORTS HELP FROM THE BEAM"),
        r4: read(away.length ? `NOT SHOWN (${away.map((s) => `${s}: ${total[s].byTheirShip} of ${total[s].anyLeft}`).join("; ")})` : "THEY STAY BY THEIR SHIPS") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("battleshipTwoShips", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "battleship-two-ships", registered: "docs/BATTLESHIP-TWO-SHIPS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
