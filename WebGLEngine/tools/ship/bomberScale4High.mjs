// WebGLEngine/tools/ship/bomberScale4High.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SHARP JET HELD A LITTLE ABOVE THE BOMBER'S CENTRE (registered first in docs/BOMBER-SCALE4-HIGH.md, before this code). HIGH +H: on every tick the bomber flies, the jet is within its own
// trigger range (650 m) and closing, and the pursuit's own break test does NOT fire (recomputed as the climbing-break round's, tools/ship/bomberScale4ClimbBreak.mjs aimState), the fighter's pilot
// is given the same target with altitude + H; every other tick untouched; every attack. Arms BASE and SHARP (the sharp round's), SHARP HIGH 4, SHARP HIGH 10; seeds 4001-4032. The same wrapper
// with H = 0 counts, in every arm and changing nothing, the break ticks and those flown above the bomber's centre. Readings: the climbing-break round's four, each treatment against BASE.
// Writes brain/rig-results/bomber-scale4-high.json unread; --read reads it once. The gate is tools/ship/bomberScale4High-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as D from "../../brain/dogfightTask.mjs";
import * as JC from "./bomberJetClass.mjs";
import * as S4 from "./bomberScale4Rams.mjs";
import * as SH from "./bomberScale4Sharp.mjs";
import * as CB from "./bomberScale4ClimbBreak.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-high.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 4001 + i));
export const ARMS = Object.freeze(["base", "sharp", "sharp-high4", "sharp-high10"]);
export const HIGH = Object.freeze({ base: 0, sharp: 0, "sharp-high4": 4, "sharp-high10": 10 });

/** HIGH +H over craft's pilot; with H = 0 it only counts. Counts on craft.high = { changed, breakTicks, breakAbove }. */
export function highPilot(inner, bomber, craft, H) {
    const n = (craft.high = { changed: 0, breakTicks: 0, breakAbove: 0 });
    return (state, target, wind) => {
        if (bomber.status !== "airborne") return inner(state, target, wind);
        const aim = CB.aimState(craft, bomber), p = D.pursuit(state, aim, craft.spec, craft.guide);
        if (p.breaking) { n.breakTicks++; if (state.pos[2] > bomber.state.pos[2]) n.breakAbove++; return inner(state, target, wind); }
        const d = bomber.state.pos, r = Math.hypot(state.pos[0] - d[0], state.pos[1] - d[1], state.pos[2] - d[2]);
        if (H === 0 || r > craft.guide.maxRange || N2.closingOf(state.pos, state.vel, bomber.state.pos, bomber.state.vel) <= 0) return inner(state, target, wind);
        n.changed++; return inner(state, { ...target, altitude: target.altitude + H }, wind);
    };
}
export function armArena(seed, arm) {
    const out = SH.armArena(seed, arm === "base" ? "base" : "sharp"), b = out.arena.crafts[0];
    for (const c of out.arena.crafts.slice(1)) c.pilot = highPilot(c.pilot, b, c, HIGH[arm]);
    return out;
}
export const flyArm = (seed, arm) => { const a = armArena(seed, arm), f = JC.flyArm(seed, arm, a), js = a.arena.crafts.slice(1), sum = (k) => js.reduce((s, c) => s + c.high[k], 0);
    return { ...f, arm, high: { changed: sum("changed"), breakTicks: sum("breakTicks"), breakAbove: sum("breakAbove") } }; };
const tally = (fights, a) => { const F = fights.filter((f) => f.arm === a), s = (k) => F.reduce((u, f) => u + f.high[k], 0); return { changed: s("changed"), breakTicks: s("breakTicks"), breakAbove: s("breakAbove") }; };
export const report = (fights) => { const per = S4.report(fights, ARMS); for (const a of ARMS) per[a].high = tally(fights, a); return per; };
export function reading(fights) {
    const r = S4.reading(fights, ARMS), B = r.per.base, S = r.per.sharp;
    for (const a of ARMS.slice(1)) { const X = r.per[a]; r[a].r4 = r[a].r1 === "VOID" ? "VOID" : X.firstPassFired >= 0.5 * B.firstPassFired && X.firstPassFired >= 3 * S.firstPassFired ? "THE FIRST PASS FIRES AGAIN" : "NOT SHOWN"; }
    for (const a of ARMS) r.per[a].high = tally(fights, a);
    return r;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        for (const a of ARMS.slice(1)) console.log(`${a.toUpperCase()}: checks ${JSON.stringify(r[a].checks)}; READING 1 (rams): ${r[a].r1}; READING 2 (gunfire): ${r[a].r2}; READING 3 (the cost): ${r[a].r3}; READING 4 (the first pass): ${r[a].r4}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale4-high", registered: "docs/BOMBER-SCALE4-HIGH.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
