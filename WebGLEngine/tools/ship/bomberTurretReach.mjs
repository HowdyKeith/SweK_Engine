// WebGLEngine/tools/ship/bomberTurretReach.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE TURRETS' REACH, MEASURED (registered first in docs/BOMBER-TURRET-REACH.md, before this code). A DIAGNOSTIC: the default bomber fight with ONE fighter, its gun silent, placed before every tick
// at a fixed offset from the bomber in the bomber's own frame (+X forward, +Y left, +Z up), with the bomber's velocity and attitude. The gunners shoot at it through dogfightArena.stepArena,
// untouched. Measured: seconds until it is destroyed, capped at 60. 7 directions x 9 ranges x seeds 1301-1303. Writes brain/rig-results/bomber-turret-reach.json unread; --read reads it once.
// The gate is tools/ship/bomberTurretReach-selfcheck.mjs (it runs no cell of the grid with the grid's seeds).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { rotateByQuat } from "../../physics/mechanics/freeRotation.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-turret-reach.json");
export const SEEDS = Object.freeze([1301, 1302, 1303]);
export const RANGES = Object.freeze([150, 200, 250, 300, 350, 400, 450, 500, 600]);
export const CAP = 60, REACH_KILL_S = 10;
const d = (deg) => (deg * Math.PI) / 180;
/** The directions, unit vectors in the bomber's body frame. */
export const DIRECTIONS = Object.freeze({
    "behind level": Object.freeze([-1, 0, 0]), "behind 30 up": Object.freeze([-Math.cos(d(30)), 0, Math.sin(d(30))]), "behind 45 up": Object.freeze([-Math.cos(d(45)), 0, Math.sin(d(45))]),
    above: Object.freeze([0, 0, 1]), "abeam level": Object.freeze([0, 1, 0]), "behind 45 down": Object.freeze([-Math.cos(d(45)), 0, -Math.sin(d(45))]), below: Object.freeze([0, 0, -1]),
});

/** Where the target goes: the bomber's position plus `range` along `dir` rotated from the bomber's body frame into the world. */
export function placeOf(bomberState, dir, range) {
    const w = rotateByQuat(bomberState.q, dir);
    return [bomberState.pos[0] + w[0] * range, bomberState.pos[1] + w[1] * range, bomberState.pos[2] + w[2] * range];
}

/** One cell: the target held at `range` along `dir` from the start; returns { seconds to kill or null, hits taken, the bomber's rounds fired at it }. */
export function holdTarget(seed, dir, range, cap = CAP) {
    const { arena } = BF.build(seed, "head-on", { bomberRadiusScale: null, fighters: 1, fighterClass: "trainer", scale: 2, gunners: "regular", seconds: cap }), bomber = arena.crafts[0], tgt = arena.crafts[1];
    tgt.fires = false;
    while (!arena.done && tgt.status === "airborne") {
        const b = bomber.state;
        tgt.state = { ...tgt.state, pos: placeOf(b, dir, range), vel: [...b.vel], q: [...b.q], w: [0, 0, 0] };
        A.stepArena(arena);
    }
    return { killS: tgt.status === "destroyed" ? Math.round(tgt.killedAt * 1000) / 1000 : null, status: tgt.status, taken: tgt.taken, fired: tgt.gun.fired };
}

const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
/** The registered report: per direction and range the median seconds to kill (a run not killed counts as never: Infinity), and per direction the reach. */
export function reading(cells) {
    const table = {}, reach = {};
    for (const dn of Object.keys(DIRECTIONS)) {
        table[dn] = {};
        for (const r of RANGES) { const ks = cells.filter((c) => c.direction === dn && c.range === r).map((c) => (c.killS === null ? Infinity : c.killS)); table[dn][r] = ks.length ? median(ks) : null; }
        const within = RANGES.filter((r) => table[dn][r] !== null && table[dn][r] <= REACH_KILL_S);
        reach[dn] = within.length ? Math.max(...within) : null;
    }
    return { table, reach };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) {
        const J = JSON.parse(fs.readFileSync(OUT, "utf8")), r = reading(J.cells);
        console.log(`median seconds to kill a held target (of ${SEEDS.length} seeds; "-" not killed in ${CAP} s); ranges ${RANGES.join(", ")} m`);
        for (const dn of Object.keys(DIRECTIONS)) console.log(`${dn.padEnd(16)} ${RANGES.map((x) => (Number.isFinite(r.table[dn][x]) ? r.table[dn][x].toFixed(1) : "-").padStart(6)).join("")}   reach (killed within ${REACH_KILL_S} s): ${r.reach[dn] === null ? "none" : r.reach[dn] + " m"}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`bomberTurretReach: ${OUT} is already there -- the diagnostic has been run once and is not run again`); process.exit(1); }
    const cells = [];
    for (const [dn, dir] of Object.entries(DIRECTIONS)) for (const r of RANGES) for (const s of SEEDS) cells.push({ direction: dn, range: r, seed: s, ...holdTarget(s, dir, r) });
    fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: "tools/ship/bomberTurretReach.mjs", registered: "docs/BOMBER-TURRET-REACH.md", when: new Date().toISOString(), seeds: SEEDS, ranges: RANGES, cap: CAP, cells }) + "\n");
    console.error(`wrote ${path.relative(process.cwd(), OUT).replace(/\\/g, "/")} (${cells.length} cells)`);
}
