// WebGLEngine/tools/ship/battleshipTwoShipsLeague.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// TWO BATTLESHIPS, AN ESCORT BY EACH, THE GPU BRAIN AGAINST ELEVEN OR TWELVE LEAGUE-TRAINED (registered first in docs/BATTLESHIP-TWO-SHIPS-LEAGUE.md, before this code): the pair that passed tools/ship/battleshipTwoShips.mjs exactly at the limit, at
// twelve, flown again, and with one attacker fewer on the same seeds. That round's fight: 120 s on the engine's own rotation step, two ships, an escort that stays by each (brain/escortNear.mjs; by the other ship once its own is lost), the trained
// GPU Brain at all the guns of both, green, from bow, beam, stern and swarm. Seeds 18701-18956, 256 a start, so every count of the fairness rule is doubled. Records what that round's tool does. Flies the seeds in four parallel shares. Writes
// brain/rig-results/battleship-two-ships-league.json unread; --read reads it once. The gate is tools/ship/battleshipTwoShipsLeague-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import { nearShip } from "../../brain/escortNear.mjs";
import { setOrientationDefault } from "../../physics/mechanics/rigidBody6dof.mjs";
import { HANDS as TRAINED, PILOTS } from "./battleshipTrained.mjs";
import { parseOrExit } from "./cliArgs.mjs";

export const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "brain", "rig-results", "battleship-two-ships-league.json");
export const SEEDS = Object.freeze(Array.from({ length: 256 }, (_, i) => 18701 + i)), SHARES = 4, SECONDS = 120, SHIPS = 2, ESCORTS = 2;
/** Each setup's hand, attackers, their number and the gunners' sight. */
export const FLOWN = Object.freeze({ "gpu-league11": ["gpu", "league", 11, "green"], "gpu-league12": ["gpu", "league", 12, "green"] });
export const SETUPS = Object.freeze(Object.keys(FLOWN));
export const ARM_SPECS = Object.freeze(Object.fromEntries(SETUPS.flatMap((setup) => BS.KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const LEAST = 24, TOTAL = Object.freeze([256, 768]), OPEN_AT_MOST = 341, BY_THEIR_SHIP = 250, SHARE = 0.9;

/** The ship escort k stays by: its own, the first's the first and the second's the second, or the other once that is lost. */
const shipOf = (arena, k) => { const caps = arena.crafts.filter((c) => c.kind === "capital"); return caps[k].dead ? caps[1 - k] : caps[k]; };
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`battleshipTwoShipsLeague: no arm ${name}`);
    setOrientationDefault("rk4");   // said here, so that this round flies the page's step whatever else a process has imported
    const [hand, pilot, fighters, gunners] = FLOWN[S.setup]; let b = null;
    b = BS.build(seed, S.kind, { pilot: PILOTS[pilot], gunners, fighters, network: TRAINED[hand], seconds: SECONDS, ships: SHIPS, escorts: ESCORTS, escortPilot: Array.from({ length: ESCORTS }, (_, k) => nearShip(() => b && shipOf(b.arena, k))) }); return b;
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
        per[a] = { fights: F.length, ship: n((f) => f.winner === "ship"), attackers: n((f) => f.winner === "fighters"), neither: n((f) => f.winner === "none"), shipsLost: F.reduce((q, f) => q + SHIPS - f.shipsLeft, 0), escortsLost: F.reduce((q, f) => q + ESCORTS - f.escortsLeft, 0), anyLeft: n((f) => f.shipsLeft > 0 && f.escortsLeft > 0), byTheirShip: n((f) => f.furthest !== null && f.furthest <= BY_THEIR_SHIP), medianS: median(F.map((f) => f.tick / 30)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Set(fights.map((f) => `${f.arm} ${f.seed}`)), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), read = (v) => (valid ? v : "VOID"), WON = { ship: "the ships", attackers: "the attackers" };
    const total = Object.fromEntries(SETUPS.map((s) => [s, Object.fromEntries(["ship", "attackers", "neither", "shipsLost", "escortsLost", "anyLeft", "byTheirShip"].map((k) => [k, BS.KINDS.reduce((q, kind) => q + per[`${s}-${kind}`][k], 0)]))]));
    const why = Object.fromEntries(SETUPS.map((s) => [s, Object.entries(WON).flatMap(([k, who]) => [...BS.KINDS.filter((kind) => per[`${s}-${kind}`][k] < LEAST).map((kind) => `${kind}: ${who} ${per[`${s}-${kind}`][k]}`), ...(total[s][k] < TOTAL[0] || total[s][k] > TOTAL[1] ? [`${who} ${total[s][k]} in all`] : [])])]));
    const least = Object.fromEntries(SETUPS.map((s) => [s, Math.min(...BS.KINDS.flatMap((kind) => [per[`${s}-${kind}`].ship, per[`${s}-${kind}`].attackers]))])), [L, M] = SETUPS, fair = (s, yes) => read(why[s].length ? `NOT SHOWN (wins -- ${why[s].join("; ")})` : yes);
    const open = SETUPS.filter((s) => total[s].neither > OPEN_AT_MOST), away = SETUPS.filter((s) => total[s].byTheirShip < SHARE * total[s].anyLeft);
    return { valid, per, total, why, least,
        r1: fair(L, "ELEVEN ARE FAIR"),
        r2: fair(M, "TWELVE ARE FAIR AGAIN"),
        r3: read(!why[L].length && least[L] > least[M] ? "ELEVEN IS THE SAFER" : `NOT SHOWN (the least ${least[L]} with eleven${why[L].length ? ", which are not fair," : ""} and ${least[M]} with twelve)`),
        r4: read(open.length ? `NOT SHOWN (${open.map((s) => `${s}: ${total[s].neither} of 1024 have none`).join("; ")})` : "TWO FIGHTS IN THREE HAVE A WINNER"),
        r5: read(away.length ? `NOT SHOWN (${away.map((s) => `${s}: ${total[s].byTheirShip} of ${total[s].anyLeft}`).join("; ")})` : "THEY STAY BY THEIR SHIPS") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("battleshipTwoShipsLeague", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "battleship-two-ships-league", registered: "docs/BATTLESHIP-TWO-SHIPS-LEAGUE.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
