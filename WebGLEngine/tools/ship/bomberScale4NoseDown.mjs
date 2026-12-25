// WebGLEngine/tools/ship/bomberScale4NoseDown.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT POINTS THE SHARP NOSE LOW, A DIAGNOSTIC (registered first in docs/BOMBER-SCALE4-NOSEDOWN.md, before this code). NO CHANGE TO THE FIGHT: the sharp round's BASE and SHARP arenas, seeds
// 3701-3732. The nose re-run's recorder and window (tools/ship/bomberScale4Nose.mjs noseOf; within 350 m and closing, each jet's first attack). On each window tick, before the step: the pitch
// error, split into the PATH term (velocity elevation minus the aim solution's) and the ATTITUDE term (gun-line elevation minus velocity elevation; the two sum to the pitch error), the height above
// the bomber's centre and the climb rate; after the step, the height asked (craft.last.target.altitude minus the jet's altitude). CHECK: the re-run's, tick by tick against the arena's trigger.
// Writes brain/rig-results/bomber-scale4-nosedown.json unread; --read reads it once. The gate is tools/ship/bomberScale4NoseDown-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as G from "../../physics/mechanics/flightGuns.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as SH from "./bomberScale4Sharp.mjs";
import * as N1 from "./bomberScale4Nose.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-scale4-nosedown.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 3701 + i));
export const ARMS = N1.ARMS, WINDOW_M = N2.WINDOW_M, AGREE = N2.AGREE, SPLIT = 0.08, ASK_M = -10;
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r4 = (x) => (x === null ? null : Math.round(x * 1e4) / 1e4);
const asin = (x) => Math.asin(Math.max(-1, Math.min(1, x)));

/** The pitch error's split: attitude = gun-line elevation - velocity elevation; path = pitchErr - attitude (= velocity elevation - the aim solution's). */
export function splitOf(state, spec, pitchErr) {
    const d = G.muzzleOf(state, spec).dir, v = state.vel, attitude = asin(d[2]) - asin(v[2] / Math.hypot(v[0], v[1], v[2]));
    return { attitude, path: pitchErr - attitude };
}

export function flyArm(seed, arm) {
    const { arena } = SH.armArena(seed, arm), b = arena.crafts[0], jets = arena.crafts.slice(1), win = [];
    let agree = 0, checked = 0;
    while (!arena.done) {
        const now = [];
        if (b.status === "airborne") for (const c of jets) {
            if (c.status !== "airborne" || c.extra().attacks !== 1 || c.reattackMode() !== "attack") continue;
            const n = N1.noseOf(c.state, b.state, BM.partCentres(b.bomber, b.state), c.gun, c.spec, c.guide); if (!n) continue;
            const t = { fire: n.fire, inWin: n.range <= WINDOW_M && N2.closingOf(c.state.pos, c.state.vel, b.state.pos, b.state.vel) > 0, pitch: n.pitchErr, ...splitOf(c.state, c.spec, n.pitchErr),
                dz: c.state.pos[2] - b.state.pos[2], climb: c.state.vel[2], z: c.state.pos[2] };
            now.push([c, t]);
        }
        A.stepArena(arena);
        for (const [c, t] of now) { checked++; if (!!(c.last && (c.last.fire || c.last.held)) === t.fire) agree++;
            if (t.inWin) win.push({ id: c.id, pitch: r4(t.pitch), path: r4(t.path), attitude: r4(t.attitude), dz: r4(t.dz), climb: r4(t.climb), asked: c.last && c.last.target ? r4(c.last.target.altitude - t.z) : null }); }
    }
    return { seed, arm, bomberStatus: b.status, agree, checked, win };
}

export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), w = F.flatMap((f) => f.win), m = (k) => r4(median(w.map((x) => x[k]).filter((x) => x !== null)));
        per[a] = { agree: F.reduce((s, f) => s + f.agree, 0), checked: F.reduce((s, f) => s + f.checked, 0), winTicks: w.length,
            pitch: m("pitch"), path: m("path"), attitude: m("attitude"), dz: m("dz"), climb: m("climb"), asked: m("asked") };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), B = per.base, S = per.sharp, ok = ARMS.every((a) => per[a].checked > 0 && per[a].agree >= AGREE * per[a].checked);
    const dPath = S.path - B.path, dAtt = S.attitude - B.attitude;
    return { per, valid: ok, dPath: r4(dPath), dAtt: r4(dAtt),
        r1: !ok ? "VOID" : dPath <= -SPLIT && Math.abs(dPath) >= 2 * Math.abs(dAtt) ? "THE PATH POINTS LOW" : "NOT SHOWN",
        r2: !ok ? "VOID" : dAtt <= -SPLIT && Math.abs(dAtt) >= 2 * Math.abs(dPath) ? "THE NOSE SITS BELOW THE PATH" : "NOT SHOWN",
        r3: !ok ? "VOID" : S.asked !== null && B.asked !== null && S.asked <= ASK_M && B.asked > ASK_M ? "IT IS ASKED TO DESCEND" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights);
        for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`);
        console.log(`Dpath ${r.dPath}, Datt ${r.dAtt}; CHECK (tick by tick): ${r.valid}; READING 1 (path): ${r.r1}; READING 2 (attitude): ${r.r2}; READING 3 (the ask): ${r.r3}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-scale4-nosedown", registered: "docs/BOMBER-SCALE4-NOSEDOWN.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
