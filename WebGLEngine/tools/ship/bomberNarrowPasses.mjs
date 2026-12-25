// WebGLEngine/tools/ship/bomberNarrowPasses.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// TWO NARROW PASSES, ON FRESH SEEDS (registered first in docs/BOMBER-NARROW-PASSES.md, before this code). Two fights against SHIPGPU, the GPU Brain's gunners' hand trained in the battleship, behind the green sight, passed the fairness rule at
// its edge: flyer5, five trainers flown by the fruit fly trained to fly (bomberFiveTrainers' flyer-shipgpu5), and gbrain3, three flown by the GPU Brain trained to fight (bomberShipHands' gbrain3). Each as the tool that flew it first builds it, from
// the beam, behind, head-on and mixed, on seeds 13401-13656, 256 a start, so every count of the fairness rule is doubled. Per fight what those rounds recorded. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the
// seeds in four parallel shares. Writes brain/rig-results/bomber-narrow-passes.json unread; --read reads it once, beside the two rounds' own records. The gate is tools/ship/bomberNarrowPasses-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as FT from "./bomberFiveTrainers.mjs";
import * as SH from "./bomberShipHands.mjs";
import { KINDS, FELL } from "./bomberJetsBehind.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-narrow-passes.json");
export const SEEDS = Object.freeze(Array.from({ length: 256 }, (_, i) => 13401 + i)), SHARES = 4;
// each fight, the round whose tool builds it and its name there
export const SETUPS = Object.freeze({ flyer5: Object.freeze({ round: FT, as: "flyer-shipgpu5" }), gbrain3: Object.freeze({ round: SH, as: "gbrain3" }) });
export const ARMS = Object.freeze(Object.keys(SETUPS).flatMap((s) => KINDS.map((k) => `${s}-${k}`)));
export const UNFLYABLE_AT = 16, LEAST = 24, TOTAL = Object.freeze([256, 768]);
const setupOf = (arm) => { const s = arm.slice(0, arm.indexOf("-")); if (!ARMS.includes(arm)) throw new Error(`bomberNarrowPasses: no arm ${arm}`); return { ...SETUPS[s], kind: arm.slice(s.length + 1) }; };

export function flyArm(seed, arm) { const S = setupOf(arm); return { ...S.round.flyArm(seed, `${S.as}-${S.kind}`), arm }; }
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, lostBy = {};
        for (const s of F.flatMap((f) => f.fighters)) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, medianS: median(F.map((f) => f.tick / 30)), medianFired: median(F.map((f) => f.fired)), landed: F.reduce((q, f) => q + f.landed, 0), shot: lostBy.destroyed || 0, lostBy };
    }
    return per;
}
/** The same two fights in the rounds that flew them first: bombers down and flown from each start, from their committed records. */
export function before() {
    const out = {};
    for (const [s, S] of Object.entries(SETUPS)) { const F = JSON.parse(fs.readFileSync(S.round.OUT, "utf8")).fights; for (const k of KINDS) { const G = F.filter((f) => f.arm === `${S.as}-${k}`); out[`${s}-${k}`] = { fights: G.length, down: G.filter((f) => f.bomber === "destroyed").length }; } }
    return out;
}
export function reading(fights, first = null) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`), gate = (...ss) => (!valid ? "VOID" : ss.flatMap(arms).some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const total = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(Object.keys(SETUPS).map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const fair = (s, yes) => gate(s) ?? (why[s].length ? `NOT SHOWN (${why[s].join("; ")})` : yes), others = (s) => KINDS.filter((k) => k !== "beam" && per[`${s}-${k}`].down <= per[`${s}-beam`].down).map((k) => `${s}: ${per[`${s}-${k}`].down} down ${k}, ${per[`${s}-beam`].down} from the beam`), thin = Object.keys(SETUPS).flatMap(others);
    const both = first && Object.fromEntries(ARMS.map((a) => [a, { fights: first[a].fights + per[a].fights, down: first[a].down + per[a].down }]));
    return { per, valid, unflyable, total, why, both,
        r1: fair("flyer5", "FIVE OF THE FRUIT FLY'S ARE A FAIR FIGHT"),
        r2: fair("gbrain3", "THREE OF THE GPU BRAIN'S ARE A FAIR FIGHT"),
        r3: gate("flyer5", "gbrain3") ?? (thin.length ? `NOT SHOWN (${thin.join("; ")})` : "THE BEAM IS WHERE BOTH ARE THINNEST") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberNarrowPasses", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const { per, ...rest } = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights, before()); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(per[a])}`); console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-narrow-passes", registered: "docs/BOMBER-NARROW-PASSES.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
