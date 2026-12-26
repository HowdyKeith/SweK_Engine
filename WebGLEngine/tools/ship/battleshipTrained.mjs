// WebGLEngine/tools/ship/battleshipTrained.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE BATTLESHIP'S TRAINED GUNNERS (registered first in docs/BATTLESHIP-TRAINED.md, before this code). space-battleship.html's fight as the page calls battleshipFight.build (one ship facing its enemy, 120 s, the engine's own rotation step) with
// a trained network as the hand in every gun seat, the fruit fly's (fly) or the GPU Brain's (gpu), against the page's four choices of attackers as the page flies them: the autopilot aiming ahead (pd), the mix of three (mix), the league-trained
// pilot with its trim (league) and the shipped pilot (shipped). Each of the eight at the sight and with the number of fighters chosen on practice seeds, and each hand at the green sight against the autopilot's eight (flygreen, gpugreen). Bow,
// beam, stern and swarm, seeds 14701-14828, 128 a start. Per fight what battleshipMiddle.mjs records. Flies the seeds in four parallel shares. Writes brain/rig-results/battleship-trained.json unread; --read reads it once. The gate is
// tools/ship/battleshipTrained-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { aimAhead } from "../../brain/fighterAimAhead.mjs";
import { trimAim } from "../../brain/fighterTrimAim.mjs";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import { setOrientationDefault } from "../../physics/mechanics/rigidBody6dof.mjs";
import { PILOT_FILES } from "./battleshipGuns.mjs";
import { rowOf } from "./battleshipMiddle.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "battleship-trained.json");
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 14701 + i)), SHARES = 4, SECONDS = 120;
const weightsOf = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights), PD = aimAhead(), SHIPPED = P6.pilotFor(weightsOf(PILOT_FILES.shipped)), LEAGUE = trimAim(P6.pilotFor(weightsOf(PILOT_FILES.league)));
/** The page's two trained hands, and its four choices of attackers as it flies them. */
export const HANDS = Object.freeze({ fly: Object.freeze({ module: SG, weights: weightsOf("seatGunnerWeightsDefault.json") }), gpu: Object.freeze({ module: MG, weights: weightsOf("seatGunnerMlpWeightsDefault.json") }) });
export const PILOTS = Object.freeze({ pd: [PD], mix: [PD, SHIPPED, LEAGUE], league: [LEAGUE], shipped: [SHIPPED] });
/** Each setup's hand, attackers, their number and the gunners' sight. */
export const FLOWN = Object.freeze({
    flypd: ["fly", "pd", 7, "middle"], flymix: ["fly", "mix", 7, "middle"], flyleague: ["fly", "league", 6, "middle"], flyshipped: ["fly", "shipped", 8, "middle"],
    gpupd: ["gpu", "pd", 8, "middle"], gpumix: ["gpu", "mix", 8, "middle"], gpuleague: ["gpu", "league", 7, "middle"], gpushipped: ["gpu", "shipped", 9, "regular"],
    flygreen: ["fly", "pd", 8, "green"], gpugreen: ["gpu", "pd", 8, "green"],
});
export const SETUPS = Object.freeze(Object.keys(FLOWN)), FLY = Object.freeze(SETUPS.slice(0, 4)), GPU = Object.freeze(SETUPS.slice(4, 8)), GREEN = Object.freeze(SETUPS.slice(8));
export const ARM_SPECS = Object.freeze(Object.fromEntries(SETUPS.flatMap((setup) => BS.KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const LEAST = 12, TOTAL = Object.freeze([128, 384]), OPEN_AT_MOST = 64, GREEN_AT_MOST = 51;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`battleshipTrained: no arm ${name}`);
    setOrientationDefault("rk4");   // said here, so that this round flies the page's step whatever else a process has imported
    const [hand, pilot, fighters, gunners] = FLOWN[S.setup]; return BS.build(seed, S.kind, { pilot: PILOTS[pilot], gunners, fighters, network: HANDS[hand], seconds: SECONDS });
}
export function flyArm(seed, name) { const { arena } = armArena(seed, name); SA.runSpaceArena(arena); return rowOf(seed, name, BS.tally(arena)); }
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }, sum = (v) => v.reduce((q, x) => q + x, 0);
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (w) => F.filter((f) => f.winner === w).length, fired = F.flatMap((f) => f.fired);
        per[a] = { fights: F.length, ship: n("ship"), attackers: n("fighters"), neither: n("none"), medianKilled: median(F.map((f) => f.killed)), rammed: sum(F.map((f) => f.rammed)), medianHp: median(F.map((f) => f.hp)), fired: sum(fired), silent: fired.filter((v) => v === 0).length, medianS: median(F.map((f) => f.tick / 30)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Set(fights.map((f) => `${f.arm} ${f.seed}`)), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), read = (v) => (valid ? v : "VOID"), arms = (s) => BS.KINDS.map((k) => `${s}-${k}`);
    const total = Object.fromEntries(SETUPS.map((s) => [s, Object.fromEntries(["ship", "attackers", "neither", "rammed", "fired", "silent"].map((k) => [k, sum(arms(s).map((x) => per[x][k]))]))])), WON = { ship: "the ship", attackers: "the attackers" };
    const why = Object.fromEntries(SETUPS.map((s) => [s, Object.entries(WON).flatMap(([k, who]) => [...BS.KINDS.filter((kind) => per[`${s}-${kind}`][k] < LEAST).map((kind) => `${kind}: ${who} ${per[`${s}-${kind}`][k]}`), ...(total[s][k] < TOTAL[0] || total[s][k] > TOTAL[1] ? [`${who} ${total[s][k]} in all`] : [])])]));
    const four = (set, name) => { const not = set.filter((s) => why[s].length); return read(not.length ? `NOT SHOWN (${not.map((s) => `${s}, wins -- ${why[s].join("; ")}`).join(" | ")})` : name); }, open = [...FLY, ...GPU].filter((s) => total[s].neither > OPEN_AT_MOST);
    return { per, valid, total, why, fair: SETUPS.filter((s) => !why[s].length),
        r1: four(FLY, "THE FRUIT FLY'S FOUR ARE FAIR FIGHTS"),
        r2: four(GPU, "THE GPU BRAIN'S FOUR ARE FAIR FIGHTS"),
        r3: read(open.length ? `NOT SHOWN (${open.map((s) => `${s}: ${total[s].neither} of 512 have none`).join("; ")})` : "NEARLY EVERY FIGHT HAS A WINNER"),
        r4: read(GREEN.every((s) => total[s].ship <= GREEN_AT_MOST) ? "GREEN IS NOT THEIR SIGHT HERE" : `NOT SHOWN (at green the ship wins ${GREEN.map((s) => `${total[s].ship} of 512 with ${s}`).join(" and ")})`) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("battleshipTrained", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "battleship-trained", registered: "docs/BATTLESHIP-TRAINED.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
