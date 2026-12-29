// WebGLEngine/tools/ship/battleshipOneEscort.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ONE ESCORT BESIDE THE BATTLESHIP (registered first in docs/BATTLESHIP-ONE-ESCORT.md, before this code). space-battleship.html offers a fighter of the ship's own side as an escort, and its fair pairs of gunners' skill and attackers were flown
// without one. The page's fight, 120 s on the engine's own rotation step, with one escort, from bow, beam, stern and swarm: the hand gunner's rule, the trained fruit fly with its aim put right (FIX) and the trained GPU Brain at all the guns,
// against the page's autopilot, mix and shipped pilot, with the page's sights and numbers, and ten of the shipped pilot's beside its nine against the two trained hands. Seeds 16201-16456, 256 a start, so every count of the fairness rule is
// doubled. The attackers win when the ship and the escort are gone, the ship's side when they are. Per fight the winner, the attackers shot down, whether the ship and the escort are left, the ship's hit points and rounds and the tick. Flies the
// seeds in four parallel shares. Writes brain/rig-results/battleship-one-escort.json unread; --read reads it once. The gate is tools/ship/battleshipOneEscort-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import { setOrientationDefault } from "../../physics/mechanics/rigidBody6dof.mjs";
import { HANDS as FLY_HANDS } from "./battleshipFlyAim.mjs";
import { HANDS as TRAINED, PILOTS } from "./battleshipTrained.mjs";
import { parseOrExit } from "./cliArgs.mjs";

export const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "brain", "rig-results", "battleship-one-escort.json");
export const SEEDS = Object.freeze(Array.from({ length: 256 }, (_, i) => 16201 + i)), SHARES = 4, SECONDS = 120, ESCORTS = 1;
const HANDS = Object.freeze({ rule: null, fix: FLY_HANDS.fix, gpu: TRAINED.gpu });
/** Each setup's hand, attackers, their number and the gunners' sight: today's seven, ten of the shipped pilot's, and today's nine. */
export const FLOWN = Object.freeze({
    "rule-pd8": ["rule", "pd", 8, "regular"], "rule-mix8": ["rule", "mix", 8, "regular"], "rule-shipped8": ["rule", "shipped", 8, "middle"], "fix-pd8": ["fix", "pd", 8, "middle"], "fix-mix8": ["fix", "mix", 8, "middle"], "gpu-pd8": ["gpu", "pd", 8, "middle"], "gpu-mix8": ["gpu", "mix", 8, "middle"],
    "fix-shipped10": ["fix", "shipped", 10, "regular"], "gpu-shipped10": ["gpu", "shipped", 10, "regular"], "fix-shipped9": ["fix", "shipped", 9, "regular"], "gpu-shipped9": ["gpu", "shipped", 9, "regular"],
});
export const SETUPS = Object.freeze(Object.keys(FLOWN)), SEVEN = Object.freeze(SETUPS.slice(0, 7)), TENS = Object.freeze(SETUPS.slice(7, 9)), NINES = Object.freeze(SETUPS.slice(9));
export const ARM_SPECS = Object.freeze(Object.fromEntries(SETUPS.flatMap((setup) => BS.KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const LEAST = 24, TOTAL = Object.freeze([256, 768]), OPEN_AT_MOST = 128;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`battleshipOneEscort: no arm ${name}`);
    setOrientationDefault("rk4");   // said here, so that this round flies the page's step whatever else a process has imported
    const [hand, pilot, fighters, gunners] = FLOWN[S.setup]; return BS.build(seed, S.kind, { pilot: PILOTS[pilot], gunners, fighters, network: HANDS[hand], seconds: SECONDS, ships: 1, escorts: ESCORTS });
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name); SA.runSpaceArena(arena); const t = BS.tally(arena), left = (c) => !c.dead, [ship, ...rest] = arena.crafts;
    return { seed, arm: name, winner: t.winner, killed: t.killed, shipLeft: left(ship), escortLeft: rest.some((c) => c.team === ship.team && left(c)), hp: t.ship.hpLeft, fired: t.ship.seatRounds, tick: t.ticks };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (is) => F.filter(is).length;
        per[a] = { fights: F.length, ship: n((f) => f.winner === "ship"), attackers: n((f) => f.winner === "fighters"), neither: n((f) => f.winner === "none"), shipLost: n((f) => !f.shipLeft), escortLost: n((f) => !f.escortLeft), medianS: median(F.map((f) => f.tick / 30)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Set(fights.map((f) => `${f.arm} ${f.seed}`)), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), read = (v) => (valid ? v : "VOID"), WON = { ship: "the ship", attackers: "the attackers" };
    const total = Object.fromEntries(SETUPS.map((s) => [s, Object.fromEntries(["ship", "attackers", "neither", "shipLost", "escortLost"].map((k) => [k, BS.KINDS.reduce((q, kind) => q + per[`${s}-${kind}`][k], 0)]))]));
    const why = Object.fromEntries(SETUPS.map((s) => [s, Object.entries(WON).flatMap(([k, who]) => [...BS.KINDS.filter((kind) => per[`${s}-${kind}`][k] < LEAST).map((kind) => `${kind}: ${who} ${per[`${s}-${kind}`][k]}`), ...(total[s][k] < TOTAL[0] || total[s][k] > TOTAL[1] ? [`${who} ${total[s][k]} in all`] : [])])]));
    const fair = (s) => !why[s].length, all = (ss, yes) => { const no = ss.filter((s) => !fair(s)); return read(no.length ? `NOT SHOWN (${no.map((s) => `${s}, wins -- ${why[s].join("; ")}`).join(" | ")})` : yes); }, nines = NINES.filter(fair), open = [...SEVEN, ...TENS].filter((s) => total[s].neither > OPEN_AT_MOST);
    return { valid, per, total, why, fair: valid ? SETUPS.filter(fair) : [],
        // where the page could send ten: fair, and today's nine with the same hand not
        could: valid ? TENS.filter((s, i) => fair(s) && !fair(NINES[i])) : [],
        r1: all(SEVEN, "TODAY'S SEVEN ARE FAIR WITH AN ESCORT"),
        r2: all(TENS, "TEN OF THE SHIPPED PILOT'S ARE FAIR"),
        r3: read(nines.length ? `NOT SHOWN (fair: ${nines.join(", ")})` : "NINE ARE NOT"),
        r4: read(open.length ? `NOT SHOWN (${open.map((s) => `${s}: ${total[s].neither} of 1024 have none`).join("; ")})` : "NEARLY EVERY FIGHT HAS A WINNER") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("battleshipOneEscort", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "battleship-one-escort", registered: "docs/BATTLESHIP-ONE-ESCORT.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
