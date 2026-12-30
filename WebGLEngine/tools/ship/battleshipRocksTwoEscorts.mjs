// WebGLEngine/tools/ship/battleshipRocksTwoEscorts.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ONE BATTLESHIP AND ITS TWO NEAR ESCORTS AMONG THE ROCKS (registered first in docs/BATTLESHIP-ROCKS-TWO-ESCORTS.md, before this code). With two escorts space-battleship.html sets the same attackers with its rocks as without, and the rocks
// take about one in five of them. The page's fight, 120 s on the engine's own rotation step, with the field of 24 rocks brain/spaceRocks.mjs lays for the seed and the start, and two escorts each flown by brain/escortNear.mjs by a pilot of its
// own, from bow, beam, stern and swarm: each of the page's three hands at all the guns against each of its four choices of attackers, nine to twelve of them as practice found, with the page's own gunners. Seeds 28701-28956, 256 a start. Per
// fight the winner, the attackers shot down and lost to a rock, whether the ship is left, how many escorts are and how many a rock took, the ship's hit points and rounds and the tick. Flies the seeds in four parallel shares. Writes
// brain/rig-results/battleship-rocks-two-escorts.json unread; --read reads it once. The gate is tools/ship/battleshipRocksTwoEscorts-selfcheck.mjs.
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

export const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "brain", "rig-results", "battleship-rocks-two-escorts.json");
export const SEEDS = Object.freeze(Array.from({ length: 256 }, (_, i) => 28701 + i)), SHARES = 4, SECONDS = 120, ESCORTS = 2, ROCKS = 24;
const HANDS = Object.freeze({ rule: null, fix: FLY_HANDS.fix, gpu: TRAINED.gpu });
/** Each setup's hand, attackers, their number and the gunners' sight. */
export const FLOWN = Object.freeze({
    "rule-pd11": ["rule", "pd", 11, "regular"], "rule-mix11": ["rule", "mix", 11, "regular"], "rule-league12": ["rule", "league", 12, "regular"], "rule-shipped9": ["rule", "shipped", 9, "middle"],
    "fix-pd11": ["fix", "pd", 11, "middle"], "fix-mix11": ["fix", "mix", 11, "middle"], "fix-league12": ["fix", "league", 12, "middle"], "fix-shipped10": ["fix", "shipped", 10, "regular"],
    "gpu-pd11": ["gpu", "pd", 11, "middle"], "gpu-mix11": ["gpu", "mix", 11, "middle"], "gpu-league12": ["gpu", "league", 12, "middle"], "gpu-shipped10": ["gpu", "shipped", 10, "regular"],
});
export const SETUPS = Object.freeze(Object.keys(FLOWN));
export const ARM_SPECS = Object.freeze(Object.fromEntries(SETUPS.flatMap((setup) => BS.KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const LEAST = 24, TOTAL = Object.freeze([256, 768]), OPEN_AT_MOST = 102, STRUCK_AT_MOST = 40;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`battleshipRocksTwoEscorts: no arm ${name}`);
    setOrientationDefault("rk4");   // said here, so that this round flies the page's step whatever else a process has imported
    const [hand, pilot, fighters, gunners] = FLOWN[S.setup]; let b = null; b = BS.build(seed, S.kind, { pilot: PILOTS[pilot], gunners, fighters, network: HANDS[hand], seconds: SECONDS, ships: 1, escorts: ESCORTS, rocks: ROCKS, escortPilot: Array.from({ length: ESCORTS }, () => nearShip(() => b && b.arena.crafts[0])) }); return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name); SA.runSpaceArena(arena); const t = BS.tally(arena), [ship, ...rest] = arena.crafts, own = rest.filter((c) => c.team === ship.team);
    return { seed, arm: name, winner: t.winner, killed: t.killed, struck: t.struck, shipLeft: !ship.dead, escortsLeft: own.filter((c) => !c.dead).length, escortsStruck: own.filter((c) => c.status === "struck").length, hp: t.ship.hpLeft, fired: t.ship.seatRounds, tick: t.ticks };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (is) => F.filter(is).length;
        per[a] = { fights: F.length, ship: n((f) => f.winner === "ship"), attackers: n((f) => f.winner === "fighters"), neither: n((f) => f.winner === "none"), shipLost: n((f) => !f.shipLeft), escortsLeft: F.reduce((q, f) => q + f.escortsLeft, 0), escortsStruck: F.reduce((q, f) => q + f.escortsStruck, 0), struck: F.reduce((q, f) => q + f.struck, 0), medianS: median(F.map((f) => f.tick / 30)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Set(fights.map((f) => `${f.arm} ${f.seed}`)), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), read = (v) => (valid ? v : "VOID"), WON = { ship: "the ship", attackers: "the attackers" };
    const total = Object.fromEntries(SETUPS.map((s) => [s, Object.fromEntries(["ship", "attackers", "neither", "shipLost", "escortsLeft", "escortsStruck", "struck"].map((k) => [k, BS.KINDS.reduce((q, kind) => q + per[`${s}-${kind}`][k], 0)]))]));
    const why = Object.fromEntries(SETUPS.map((s) => [s, Object.entries(WON).flatMap(([k, who]) => [...BS.KINDS.filter((kind) => per[`${s}-${kind}`][k] < LEAST).map((kind) => `${kind}: ${who} ${per[`${s}-${kind}`][k]}`), ...(total[s][k] < TOTAL[0] || total[s][k] > TOTAL[1] ? [`${who} ${total[s][k]} in all`] : [])])]));
    const no = SETUPS.filter((s) => why[s].length), hit = SETUPS.filter((s) => total[s].escortsStruck > STRUCK_AT_MOST), open = SETUPS.filter((s) => total[s].neither > OPEN_AT_MOST);
    return { valid, per, total, why, fair: valid ? SETUPS.filter((s) => !why[s].length) : [],
        r1: read(no.length ? `NOT SHOWN (${no.map((s) => `${s}, wins -- ${why[s].join("; ")}`).join(" | ")})` : "ALL TWELVE ARE FAIR"),
        r2: read(hit.length ? `NOT SHOWN (${hit.map((s) => `${s}: ${total[s].escortsStruck} of 2048 lost to one`).join("; ")})` : "THE ESCORTS KEEP CLEAR OF THE ROCKS"),
        r3: read(open.length ? `NOT SHOWN (${open.map((s) => `${s}: ${total[s].neither} of 1024 have none`).join("; ")})` : "NINE FIGHTS IN TEN HAVE A WINNER") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("battleshipRocksTwoEscorts", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "battleship-rocks-two-escorts", registered: "docs/BATTLESHIP-ROCKS-TWO-ESCORTS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
