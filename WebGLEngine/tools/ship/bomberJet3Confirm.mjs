// WebGLEngine/tools/ship/bomberJet3Confirm.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THREE JETS AGAINST THE GPU BRAIN'S GUNNERS AT REGULAR, CONFIRMED OR NOT (registered first in docs/BOMBER-JET3-CONFIRM.md, before this code). The sharper-sights round found three jets a fair fight for GPUNET, the GPU Brain's gunners' hand
// trained for the bomber, behind the regular sight, by 2 head-on, and bomber.html's two not one. jet3 and jet2 are that round's g-jet3-regular and g-jet2-regular, flown by its own tool from the beam, behind, head-on and mixed, on seeds
// 15301-15556, 256 a start, so every count of the fairness rule is doubled. Per fight what that round recorded. DOWN is shot down, SURVIVED still airborne, RAMMED lost in a collision. Flies the seeds in four parallel shares. Writes
// brain/rig-results/bomber-jet3-confirm.json unread; --read reads it once, beside that round's own record. The gate is tools/ship/bomberJet3Confirm-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as SS from "./bomberSharperSights.mjs";
import { KINDS, FELL } from "./bomberJetsBehind.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-jet3-confirm.json");
export const SEEDS = Object.freeze(Array.from({ length: 256 }, (_, i) => 15301 + i)), SHARES = 4;
/** Each fight, and its name in the round that flew it first. */
export const SETUPS = Object.freeze({ jet3: "g-jet3-regular", jet2: "g-jet2-regular" });
export const ARMS = Object.freeze(Object.keys(SETUPS).flatMap((s) => KINDS.map((k) => `${s}-${k}`)));
export const UNFLYABLE_AT = 16, LEAST = 24, TOTAL = Object.freeze([256, 768]);
const theirs = (arm) => { if (!ARMS.includes(arm)) throw new Error(`bomberJet3Confirm: no arm ${arm}`); return SETUPS[arm.slice(0, 4)] + arm.slice(4); };

export const flyArm = (seed, arm) => ({ ...SS.flyArm(seed, theirs(arm)), arm });
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), n = (s) => F.filter((f) => f.bomber === s).length, sum = (k) => F.reduce((q, f) => q + f[k], 0);
        per[a] = { fights: F.length, down: n("destroyed"), survived: n("airborne"), rammed: n("collided"), fell: F.filter((f) => FELL.includes(f.bomber)).length, medianS: median(F.map((f) => f.tick / 30)), lost: F.reduce((q, f) => q + f.fighters.filter((s) => s !== "airborne").length, 0), landed: sum("landed"), fired: sum("fired") };
    }
    return per;
}
/** The same fights in the round that flew them first: flown, down and survived from each start, from its committed record. */
export function before() {
    const F = JSON.parse(fs.readFileSync(SS.OUT, "utf8")).fights;
    return Object.fromEntries(ARMS.map((a) => { const G = F.filter((f) => f.arm === theirs(a)); return [a, { fights: G.length, down: G.filter((f) => f.bomber === "destroyed").length, survived: G.filter((f) => f.bomber === "airborne").length }]; }));
}
export function reading(fights, first = null) {
    const per = report(fights), at = new Set(fights.map((f) => `${f.arm} ${f.seed}`)), valid = at.size === fights.length && SEEDS.every((s) => ARMS.every((a) => at.has(`${a} ${s}`))), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), arms = (s) => KINDS.map((k) => `${s}-${k}`);
    const gate = (s) => (!valid ? "VOID" : arms(s).some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null), names = Object.keys(SETUPS), total = Object.fromEntries(names.map((s) => [s, Object.fromEntries(["down", "survived", "rammed"].map((k) => [k, arms(s).reduce((n, x) => n + per[x][k], 0)]))]));
    const why = Object.fromEntries(names.map((s) => [s, [...KINDS.flatMap((k) => { const x = per[`${s}-${k}`]; return [...(x.down < LEAST ? [`${k}: ${x.down} down`] : []), ...(x.survived < LEAST ? [`${k}: ${x.survived} survive`] : [])]; }), ...(total[s].down < TOTAL[0] || total[s].down > TOTAL[1] ? [`${total[s].down} down in all`] : [])]]));
    const left = (k) => per[`jet3-${k}`].survived, thinner = KINDS.filter((k) => k !== "head-on" && left(k) <= left("head-on"));
    const both = first && Object.fromEntries(ARMS.map((a) => [a, Object.fromEntries(["fights", "down", "survived"].map((k) => [k, first[a][k] + per[a][k]]))]));
    return { valid, unflyable, per, total, why, both,
        r1: gate("jet3") ?? (why.jet3.length ? `NOT SHOWN (${why.jet3.join("; ")})` : "THREE JETS ARE A FAIR FIGHT"),
        r2: gate("jet2") ?? (why.jet2.length ? "TODAY'S TWO ARE NOT" : `NOT SHOWN (${total.jet2.down} down in all, and fair)`),
        r3: gate("jet3") ?? (thinner.length ? `NOT SHOWN (${thinner.map((k) => `${left(k)} survive ${k}`).join(", ")}, ${left("head-on")} head-on)` : "HEAD-ON IS WHERE THE BOMBER IS THINNEST") };
}
/** The seeds of one of the SHARES parallel shares; together they are SEEDS, each once. */
export const shareSeeds = (i) => SEEDS.filter((_, k) => k % SHARES === i);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("bomberJet3Confirm", { values: { "--share": "index" }, flags: ["--read"] }), at = cli.values["--share"];   // "index" and not "number": the parser's number refuses 0, the first share
    if (cli.flags.has("--read")) { const { per, ...rest } = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights, before()); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(per[a])}`); console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    if (at !== undefined) process.stdout.write(JSON.stringify(shareSeeds(Number(at)).flatMap((s) => ARMS.map((a) => flyArm(s, a)))));
    else {
        const share = (i) => new Promise((done, fail) => { let out = ""; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--share", String(i)], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => { out += d; }); p.on("error", fail); p.on("close", (code) => (code === 0 ? done(JSON.parse(out)) : fail(new Error(`share ${i} exited ${code}`)))); });
        const fights = (await Promise.all(Array.from({ length: SHARES }, (_, i) => share(i)))).flat().sort((x, y) => x.seed - y.seed || ARMS.indexOf(x.arm) - ARMS.indexOf(y.arm));
        fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-jet3-confirm", registered: "docs/BOMBER-JET3-CONFIRM.md", flownAt: new Date().toISOString(), fights }) + "\n");
        console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
    }
}
