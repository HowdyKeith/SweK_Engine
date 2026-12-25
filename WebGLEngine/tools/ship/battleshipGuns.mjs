// WebGLEngine/tools/ship/battleshipGuns.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SPACE BATTLESHIP'S GUNS, AND ITS ATTACKERS (registered first in docs/BATTLESHIP-GUNS.md, before this code). The battleship's gunners use the lead calculation that gave up on the bomber page's jets. Its fights as space-battleship.html
// builds them (one ship facing its enemy, eight attackers, 120 s, the engine's own rotation step, the hand gunner's rule in every seat), from the bow, the beam, astern and all round, against each of four pilots for the attackers (the PD
// autopilot, and the shipped, the league-trained and the close-quarters networks) and behind regular and green gunners, each flown with the lead AS it is and carried on (FULL, handGunner's fullLead). Seeds 12901-12964. Per fight the winner,
// the attackers shot down and rammed, the ship's hit points left, the tick, a digest of the whole tally, the fastest any attacker in reach and under control moved against the ship, the most any spun, how many LOST control (passed 100 rad/s) and
// how many are GONE (a spin or a speed past a million). Flies the seeds in four parallel shares. Writes brain/rig-results/battleship-guns.json unread; --read reads it once. The gate is tools/ship/battleshipGuns-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as BS from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as P6 from "../../brain/pilot6dofPolicy.mjs";
import { setOrientationDefault } from "../../physics/mechanics/rigidBody6dof.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const OUT = path.join(BRAIN, "rig-results", "battleship-guns.json");
export const PILOT_FILES = Object.freeze({ shipped: "pilot6dofWeightsDefault-d18.json", league: "pilot6dofWeightsLeague-d18.json", close: "pilot6dofWeightsClose-d18.json" });   // the page's own files
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8")).weights);
const PILOTS = Object.freeze({ pd: undefined, ...Object.fromEntries(Object.entries(PILOT_FILES).map(([id, f]) => [id, P6.pilotFor(weights(f))])) });   // undefined is the arena's default, the PD autopilot
export const SEEDS = Object.freeze(Array.from({ length: 64 }, (_, i) => 12901 + i)), SHARES = 4, REACH = 600, LOST_AT = 100, GONE_AT = 1e6;
const FLIERS = Object.freeze(Object.keys(PILOTS)), GUNNERS = Object.freeze(["regular", "green"]), LEADS = Object.freeze(["as", "full"]);
export const ARM_SPECS = Object.freeze(Object.fromEntries(FLIERS.flatMap((pilot) => GUNNERS.flatMap((gunners) => BS.KINDS.flatMap((kind) => LEADS.map((lead) => [`${pilot}-${gunners}-${kind}-${lead}`, Object.freeze({ pilot, gunners, kind, lead })]))))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const SLOW = 125, HALF = 2048, FEW = 12, ENDLESS = 192, SELDOM = 26;

const size = (v) => Math.hypot(...v), under = (x, m) => x < m;   // false for a number that is not one
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`battleshipGuns: no arm ${name}`);
    setOrientationDefault("rk4");   // said here, so that this round flies the page's step whatever else a process has imported
    return BS.build(seed, S.kind, { pilot: PILOTS[S.pilot], gunners: { ...BS.GUNNERS[S.gunners], fullLead: S.lead === "full" } });
}
/** What a fight's attackers have done so far, and one tick more of it: who has lost control, who is gone, the most any has spun before it was gone, and the fastest any still under control and in reach has moved against the ship. */
export const newWatch = () => ({ lost: new Set(), gone: new Set(), spin: 0, fastest: 0 });
export function watch(W, ship, raiders) {
    for (const c of raiders) {
        if (c.dead) continue;
        const w = size(c.body.w), v = size(c.body.vel.map((x, k) => x - ship.body.vel[k]));
        if (!under(w, LOST_AT)) W.lost.add(c.id);
        if (!under(w, GONE_AT) || !under(v, GONE_AT)) W.gone.add(c.id);
        if (!W.gone.has(c.id)) W.spin = Math.max(W.spin, w);
        if (!W.lost.has(c.id) && size(c.body.pos.map((x, k) => x - ship.body.pos[k])) <= REACH) W.fastest = Math.max(W.fastest, v);
    }
    return W;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), seen = newWatch();
    while (!arena.done) { SA.stepSpaceArena(arena); watch(seen, arena.crafts[0], arena.crafts.slice(1)); }
    const t = BS.tally(arena);
    return { seed, arm: name, winner: t.winner, killed: t.killed, rammed: t.rammed, hp: t.ship.hpLeft, tick: t.ticks, digest: createHash("sha256").update(JSON.stringify(t)).digest("hex").slice(0, 16), fastest: +seen.fastest.toFixed(2), spin: +seen.spin.toFixed(2), lost: seen.lost.size, gone: seen.gone.size };
}
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const p of FLIERS) for (const g of GUNNERS) {
        const F = fights.filter((f) => f.arm.startsWith(`${p}-${g}-`) && f.arm.endsWith("-as")), n = (w) => F.filter((f) => f.winner === w).length, sum = (k) => F.reduce((q, f) => q + f[k], 0);
        per[`${p}-${g}`] = { fights: F.length, ship: n("ship"), attackers: n("fighters"), neither: n("none"), killed: sum("killed"), rammed: sum("rammed"), lost: sum("lost"), gone: sum("gone"), fastest: Math.max(0, ...F.map((f) => f.fastest)), mostSpin: Math.max(0, ...F.map((f) => f.spin)), medianHp: median(F.map((f) => f.hp)), medianS: median(F.map((f) => f.tick / 30)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), at = new Map(fights.map((f) => [`${f.arm} ${f.seed}`, f])), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), read = (v) => (valid ? v() : "VOID");
    const as = ARMS.filter((a) => a.endsWith("-as")), differ = Object.fromEntries(FLIERS.map((p) => [p, valid ? as.filter((a) => a.startsWith(`${p}-`)).flatMap((a) => SEEDS.filter((s) => at.get(`${a} ${s}`).digest !== at.get(`${a.slice(0, -2)}full ${s}`).digest)).length : null]));
    const both = (p, k) => GUNNERS.reduce((n, g) => n + per[`${p}-${g}`][k], 0), fast = Math.max(...Object.values(per).map((x) => x.fastest)), others = FLIERS.filter((p) => p !== "close"), lost = Object.fromEntries(FLIERS.map((p) => [p, both(p, "lost")])), drawn = (p) => per[`${p}-regular`].neither, names = (o) => Object.entries(o).filter(([, n]) => n).map(([p, n]) => `${p}: ${n}`).join("; ");
    return { per, valid, differ, lost, fastest: fast,
        r1: read(() => (Object.values(differ).every((n) => n === 0) ? "THE LEAD NEVER GIVES UP" : `NOT SHOWN (fights that differ, of 512 -- ${names(differ)})`)),
        r2: read(() => (fast <= SLOW ? "THE BATTLESHIP'S TARGETS ARE SLOW" : `NOT SHOWN (${fast} units a second)`)),
        r3: read(() => (lost.close >= HALF ? "THE CLOSE-QUARTERS PILOT LOSES CONTROL" : `NOT SHOWN (${lost.close} of 4096)`)),
        r4: read(() => (others.reduce((n, p) => n + lost[p], 0) <= FEW ? "NOBODY ELSE DOES" : `NOT SHOWN (of 4096 -- ${names(Object.fromEntries(others.map((p) => [p, lost[p]])))})`)),
        r5: read(() => (drawn("close") >= ENDLESS && drawn("pd") <= SELDOM ? "ITS FIGHTS DO NOT END" : `NOT SHOWN (${drawn("close")} of its 256 have no winner, ${drawn("pd")} of the autopilot's)`)) };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("battleshipGuns", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const { per, ...rest } = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const [k, v] of Object.entries(per)) console.log(`${k}: ${JSON.stringify(v)}`); console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "battleship-guns", registered: "docs/BATTLESHIP-GUNS.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
