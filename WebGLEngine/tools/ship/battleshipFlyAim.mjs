// WebGLEngine/tools/ship/battleshipFlyAim.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FRUIT FLY GUNNER'S AIM, PUT RIGHT (registered first in docs/BATTLESHIP-FLY-AIM.md, before this code). space-battleship.html's fight as the page calls battleshipFight.build (one ship facing its enemy, 120 s, the engine's own rotation
// step) with the trained fruit fly as the hand in every gun seat. That network adds all but the same correction to its sight's aim whatever it sees, 0.03 rad up and about 0.01 to one side. MENDED, the three weights that make it are nought: its
// seats point where the sight says, and its trigger is as trained. Mended against the page's four choices of attackers at the GPU Brain's sights and numbers (fixpd, fixmix, fixleague, fixshipped) and against the autopilot's eight at regular and
// ace (fixregular, fixace); as it is at those two (flyregular, flyace); and the hand gunner's rule with that correction put in, at regular (ruleoff). Bow, beam, stern and swarm, seeds 14901-15028, 128 a start. Per fight what
// battleshipMiddle.mjs records, and the rounds the ship fired and the damage it did. Flies the seeds in four parallel shares. Writes brain/rig-results/battleship-fly-aim.json unread; --read reads it once. The gate is
// tools/ship/battleshipFlyAim-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import { setOrientationDefault } from "../../physics/mechanics/rigidBody6dof.mjs";
import { rowOf } from "./battleshipMiddle.mjs";
import { HANDS as TRAINED, PILOTS } from "./battleshipTrained.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "battleship-fly-aim.json");
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 14901 + i)), SHARES = 4, SECONDS = 120;

const OUTS = SG.FEATURES * SG.HIDDEN + SG.HIDDEN + SG.REC_EDGES, BIAS = OUTS + SG.HIDDEN * SG.OUTPUTS;
/** Where the correction is in the fruit fly's weights: from its first hidden unit to the yaw, and the biases of the yaw and the pitch. */
export const AIM_WEIGHTS = Object.freeze([OUTS, BIAS, BIAS + 1]);
/** `w` with those three taken from `from`, or nought: the trained network mended, or another one given its correction. */
export const withAim = (w, from = null) => { const o = Float32Array.from(w); for (const i of AIM_WEIGHTS) o[i] = from ? from[i] : 0; return o; };
const FLY = TRAINED.fly.weights;
export const HANDS = Object.freeze({ fly: TRAINED.fly, fix: Object.freeze({ module: SG, weights: withAim(FLY) }), ruleoff: Object.freeze({ module: SG, weights: withAim(SG.handWeights(), FLY) }) });
/** Each setup's hand, attackers, their number and the gunners' sight. */
export const FLOWN = Object.freeze({
    fixpd: ["fix", "pd", 8, "middle"], fixmix: ["fix", "mix", 8, "middle"], fixleague: ["fix", "league", 7, "middle"], fixshipped: ["fix", "shipped", 9, "regular"],
    fixregular: ["fix", "pd", 8, "regular"], fixace: ["fix", "pd", 8, "ace"], flyregular: ["fly", "pd", 8, "regular"], flyace: ["fly", "pd", 8, "ace"], ruleoff: ["ruleoff", "pd", 8, "regular"],
});
export const SETUPS = Object.freeze(Object.keys(FLOWN)), FOUR = Object.freeze(SETUPS.slice(0, 4));
export const ARM_SPECS = Object.freeze(Object.fromEntries(SETUPS.flatMap((setup) => BS.KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const LEAST = 12, TOTAL = Object.freeze([128, 384]), OPEN_AT_MOST = 64, HELPS = 51, HURTS = 26, SPOILED = 128;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`battleshipFlyAim: no arm ${name}`);
    setOrientationDefault("rk4");   // said here, so that this round flies the page's step whatever else a process has imported
    const [hand, pilot, fighters, gunners] = FLOWN[S.setup]; return BS.build(seed, S.kind, { pilot: PILOTS[pilot], gunners, fighters, network: HANDS[hand], seconds: SECONDS });
}
export function flyArm(seed, name) { const { arena } = armArena(seed, name); SA.runSpaceArena(arena); const t = BS.tally(arena); return { ...rowOf(seed, name, t), shipFired: t.ship.seatRounds, shipDamage: t.ship.hitsDealt }; }
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }, sum = (v) => v.reduce((q, x) => q + x, 0);
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (w) => F.filter((f) => f.winner === w).length;
        per[a] = { fights: F.length, ship: n("ship"), attackers: n("fighters"), neither: n("none"), medianKilled: median(F.map((f) => f.killed)), rammed: sum(F.map((f) => f.rammed)), medianHp: median(F.map((f) => f.hp)), shipFired: sum(F.map((f) => f.shipFired)), shipDamage: sum(F.map((f) => f.shipDamage)), medianS: median(F.map((f) => f.tick / 30)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Set(fights.map((f) => `${f.arm} ${f.seed}`)), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), read = (v) => (valid ? v : "VOID"), arms = (s) => BS.KINDS.map((k) => `${s}-${k}`);
    const total = Object.fromEntries(SETUPS.map((s) => [s, Object.fromEntries(["ship", "attackers", "neither", "rammed", "shipFired", "shipDamage"].map((k) => [k, sum(arms(s).map((x) => per[x][k]))]))])), WON = { ship: "the ship", attackers: "the attackers" };
    const why = Object.fromEntries(SETUPS.map((s) => [s, Object.entries(WON).flatMap(([k, who]) => [...BS.KINDS.filter((kind) => per[`${s}-${kind}`][k] < LEAST).map((kind) => `${kind}: ${who} ${per[`${s}-${kind}`][k]}`), ...(total[s][k] < TOTAL[0] || total[s][k] > TOTAL[1] ? [`${who} ${total[s][k]} in all`] : [])])]));
    const not = FOUR.filter((s) => why[s].length), open = FOUR.filter((s) => total[s].neither > OPEN_AT_MOST), W = Object.fromEntries(SETUPS.map((s) => [s, total[s].ship]));
    return { per, valid, total, why, fair: SETUPS.filter((s) => !why[s].length), per100: Object.fromEntries(SETUPS.map((s) => [s, Math.round(1000 * total[s].shipDamage / total[s].shipFired) / 10])),
        r1: read(not.length ? `NOT SHOWN (${not.map((s) => `${s}, wins -- ${why[s].join("; ")}`).join(" | ")})` : "THE MENDED FRUIT FLY'S FOUR ARE FAIR FIGHTS"),
        r2: read(W.fixregular - W.fixpd >= HELPS && W.fixace - W.fixregular >= HELPS ? "MENDED, A SHARPER SIGHT HELPS IT" : `NOT SHOWN (the ship wins ${W.fixpd} of 512 at middle, ${W.fixregular} at regular and ${W.fixace} at ace)`),
        r3: read(W.flyregular - W.flyace >= HURTS ? "AS IT IS, A SHARPER SIGHT HURTS IT" : `NOT SHOWN (the ship wins ${W.flyregular} of 512 at regular and ${W.flyace} at ace)`),
        r4: read(W.ruleoff <= SPOILED ? "THE CORRECTION IS WHAT DOES IT" : `NOT SHOWN (the rule with it wins ${W.ruleoff} of 512)`),
        r5: read(open.length ? `NOT SHOWN (${open.map((s) => `${s}: ${total[s].neither} of 512 have none`).join("; ")})` : "NEARLY EVERY FIGHT HAS A WINNER") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("battleshipFlyAim", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT)} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "battleship-fly-aim", registered: "docs/BATTLESHIP-FLY-AIM.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT)} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
