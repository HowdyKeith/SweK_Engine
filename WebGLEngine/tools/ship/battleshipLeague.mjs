// WebGLEngine/tools/ship/battleshipLeague.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE LEAGUE PILOT'S AIM, TRIMMED (registered first in docs/BATTLESHIP-LEAGUE.md, before this code). space-battleship.html's fight as the page calls battleshipFight.build (one ship facing its enemy, 120 s, the engine's own rotation step, regular
// gunners on the hand gunner's rule in every seat) against seven fighters flown by the league-trained pilot as it is (league7), with the trim (trim7), with 0.8 and 1.2 times it (less7, more7), eight with it (trim8), and the page's mix of three,
// eight fighters, as it is (mix) and with the trim on its league fighters (mixtrim). THE TRIM: while such a fighter strafes its network is shown, for its turning and its thrust, the ship's centre moved by E x r (r the line to it, E a small fixed
// angle in the fighter's own frame), and for whether to fire the ship as it is. Bow, beam, stern and swarm, seeds 14501-14628, 128 a start. Per fight what battleshipMiddle.mjs records. Flies the seeds in four parallel shares. Writes
// brain/rig-results/battleship-league.json unread; --read reads it once. The gate is tools/ship/battleshipLeague-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { aimAhead } from "../../brain/fighterAimAhead.mjs";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import { rotateByQuat, setOrientationDefault } from "../../physics/mechanics/rigidBody6dof.mjs";
import { PILOT_FILES } from "./battleshipGuns.mjs";
import { rowOf } from "./battleshipMiddle.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "battleship-league.json");
export const SEEDS = Object.freeze(Array.from({ length: 128 }, (_, i) => 14501 + i)), SHARES = 4, SECONDS = 120;

/** The angle E, rad, about the fighter's own axes. */
export const TRIM = Object.freeze([0, -0.03, -0.055]);
/** The pilot `fly` with its aim trimmed by `trim` while it strafes; at any other time that pilot to the bit. */
export const trimAim = (fly, trim = TRIM) => (body, target, opts = {}) => {
    const today = fly(body, target, opts); if (!(opts.standoff > SA.STRAFE_RANGE)) return today;
    const r = target.pos.map((v, k) => v - body.pos[k]), e = rotateByQuat(body.q, trim), moved = [e[1] * r[2] - e[2] * r[1], e[2] * r[0] - e[0] * r[2], e[0] * r[1] - e[1] * r[0]];
    return { ...fly(body, { ...target, pos: target.pos.map((v, k) => v + moved[k]) }, opts), firing: today.firing };
};
const pilotOf = (id) => P6.pilotFor(Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, PILOT_FILES[id]), "utf8")).weights)), LEAGUE = pilotOf("league"), SHIPPED = pilotOf("shipped"), AUTOPILOT = aimAhead(), times = (k) => TRIM.map((v) => v * k);
/** Each setup's attackers: how many, and the pilots dealt to them in turn. */
export const FLOWN = Object.freeze({ league7: [7, [LEAGUE]], trim7: [7, [trimAim(LEAGUE)]], less7: [7, [trimAim(LEAGUE, times(0.8))]], more7: [7, [trimAim(LEAGUE, times(1.2))]], trim8: [8, [trimAim(LEAGUE)]], mix: [8, [AUTOPILOT, SHIPPED, LEAGUE]], mixtrim: [8, [AUTOPILOT, SHIPPED, trimAim(LEAGUE)]] });
export const SETUPS = Object.freeze(Object.keys(FLOWN));
export const ARM_SPECS = Object.freeze(Object.fromEntries(SETUPS.flatMap((setup) => BS.KINDS.map((kind) => [`${setup}-${kind}`, Object.freeze({ setup, kind })]))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const LEAST = 12, TOTAL = Object.freeze([128, 384]), FEW = 12, FEW_MIX = 26, TIMES = 2.5;

export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`battleshipLeague: no arm ${name}`);
    setOrientationDefault("rk4");   // said here, so that this round flies the page's step whatever else a process has imported
    const [fighters, pilot] = FLOWN[S.setup]; return BS.build(seed, S.kind, { pilot, gunners: "regular", fighters, seconds: SECONDS });
}
export function flyArm(seed, name) { const { arena } = armArena(seed, name); SA.runSpaceArena(arena); return rowOf(seed, name, BS.tally(arena)); }
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }, sum = (v) => v.reduce((q, x) => q + x, 0);
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (w) => F.filter((f) => f.winner === w).length, fired = F.flatMap((f) => f.fired), dealt = FLOWN[ARM_SPECS[a].setup][1].length;
        per[a] = { fights: F.length, ship: n("ship"), attackers: n("fighters"), neither: n("none"), medianKilled: median(F.map((f) => f.killed)), rammed: sum(F.map((f) => f.rammed)), medianHp: median(F.map((f) => f.hp)), fired: sum(fired), firedBy: Array.from({ length: dealt }, (_, p) => sum(F.flatMap((f) => f.fired.filter((_v, i) => i % dealt === p)))), silent: fired.filter((v) => v === 0).length, medianS: median(F.map((f) => f.tick / 30)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Set(fights.map((f) => `${f.arm} ${f.seed}`)), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), read = (v) => (valid ? v : "VOID"), arms = (s) => BS.KINDS.map((k) => `${s}-${k}`);
    const total = Object.fromEntries(SETUPS.map((s) => [s, Object.fromEntries(["ship", "attackers", "neither", "rammed", "fired", "silent"].map((k) => [k, sum(arms(s).map((x) => per[x][k]))]))])), WON = { ship: "the ship", attackers: "the attackers" };
    const why = Object.fromEntries(SETUPS.map((s) => [s, Object.entries(WON).flatMap(([k, who]) => [...BS.KINDS.filter((kind) => per[`${s}-${kind}`][k] < LEAST).map((kind) => `${kind}: ${who} ${per[`${s}-${kind}`][k]}`), ...(total[s][k] < TOTAL[0] || total[s][k] > TOTAL[1] ? [`${who} ${total[s][k]} in all`] : [])])]));
    const { league7: L, trim7: T, trim8: E, mix: M } = total, sides = [["less7", "0.8 of it"], ["more7", "1.2 of it"]].filter(([s]) => why[s].length).map(([s, name]) => `${name}, wins -- ${why[s].join("; ")}`);
    const fair = (s, name) => read(why[s].length ? `NOT SHOWN (wins -- ${why[s].join("; ")})` : name);
    return { per, valid, total, why, fair: SETUPS.filter((s) => !why[s].length),
        r1: fair("trim7", "SEVEN TRIMMED ARE A FAIR FIGHT"),
        r2: fair("mixtrim", "THE TRIMMED MIX IS A FAIR FIGHT"),
        r3: read(L.attackers <= FEW && M.attackers <= FEW_MIX && T.fired >= TIMES * L.fired ? "THE TRIM IS WHAT DOES IT" : `NOT SHOWN (untrimmed, seven win ${L.attackers} of 512 and the mix ${M.attackers}; ${T.fired} rounds against ${L.fired})`),
        r4: read(sides.length ? `NOT SHOWN (${sides.join(" | ")})` : "NOT ON A KNIFE'S EDGE"),
        r5: read(E.attackers > TOTAL[1] ? "EIGHT ARE TOO MANY" : `NOT SHOWN (eight win ${E.attackers} of 512)`) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("battleshipLeague", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT)} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "battleship-league", registered: "docs/BATTLESHIP-LEAGUE.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT)} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
