// WebGLEngine/world/avatarTown.mjs -- 2026-12-24
//
// A SMALL TOWN TO WALK ABOUT IN AS YOUR OWN AVATAR (avatar-town.html). This file is the town without a picture: what stands on each tile, where a walker can go, who is near
// enough to talk to, and what a walk clip should be called. The pieces are Kenney's city kit (vendor/kenney-city, CC0), which the racing city uses; one tile is TILE metres.
// Gate: tools/ship/avatarTown-selfcheck.mjs.
"use strict";
import { onPier } from "./townPlaces.mjs"; import { statueWall } from "./townFlyStand.mjs"; import { mindWall } from "./townMind.mjs"; import { vegasWall } from "./townVegas.mjs"; import { YARD } from "./labYard.mjs"; import { HOME, inHome, homeWall } from "./townHome.mjs"; import { onLot, footing, tooDeep } from "./townPond.mjs"; import { onBeach, beachAt, EDGE as LAST } from "./townBeach.mjs"; import { screenWall } from "./townScreen.mjs"; import { boardWall } from "./townBoard.mjs";

export const TILE = 8, REACH = 3.2, WALK = 1.9, RUN = 5, BODY = 0.35;   // metres, and metres a second
// a b c d buildings, g garage, t T trees, . grass, p pavement, F fountain, w the pond (2026-12-24, world/townPond.mjs draws its own ground), and the roads: | - straight, + crossing, L a lit straight road going up and down, = one going across
export const MAP = Object.freeze([
    "TbcdTatbT",
    "a|.t|.tLc",
    "d+-=+--+b",
    "tL.p|ppLT",
    "b|ppFpp|d",
    "gLpp.pp|a",
    "c+--+=-+t",
    "T|wwL.a|c",
    "Tdb.|cbTT",
]);
const PIECE = { a: "building-small-a", b: "building-small-b", c: "building-small-c", d: "building-small-d", g: "building-garage", t: "grass-trees", T: "grass-trees-tall", ".": "grass", p: "pavement", F: "pavement-fountain", "|": "road-straight", "-": "road-straight", "=": "road-straight-lightposts", L: "road-straight-lightposts", "+": "road-intersection" };
const SIZE = MAP.length, HALF = SIZE / 2, SOLID = { a: 0.46, b: 0.46, c: 0.46, d: 0.46, g: 0.46, F: 0.26 };   // half widths, in tiles

export const tileAt = (x, z) => { const i = Math.floor(x / TILE + HALF), j = Math.floor(z / TILE + HALF); return i < 0 || j < 0 || i >= SIZE || j >= SIZE ? null : MAP[j][i]; };
/** Every piece to place: { name, x, z, turn } in metres and radians. */
export function pieces() {
    const out = []; for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) {
        const c = MAP[j][i]; if (c === "w") continue; const up = c === "|" || c === "L", road = (I, J) => J >= 0 && J < SIZE && I >= 0 && I < SIZE && "|-=L+".includes(MAP[J][I]); let turn = up ? 0 : c === "-" || c === "=" ? Math.PI / 2 : 0;
        if ("abcdg".includes(c)) turn = road(i, j + 1) ? 0 : road(i + 1, j) ? Math.PI / 2 : road(i, j - 1) ? Math.PI : road(i - 1, j) ? -Math.PI / 2 : 0;   // the door toward a road
        out.push({ name: PIECE[c], tile: c, x: (i + 0.5 - HALF) * TILE, z: (j + 0.5 - HALF) * TILE, turn });
    } return out;
}
/** How high the ground is, in metres. 2026-12-24: the asphalt of a street tile lies 0.4 m under its pavement (measured on the models: 0 inside 0.375 of a tile from the middle, 0.05 of a tile outside 0.4), and people had been walking on the air above it. */
export const PAVEMENT = 0.4, ASPHALT = 0.375;
export function heightAt(x, z) {
    if (Math.hypot(x - YARD.x, z - YARD.z) < YARD.pad) return PAVEMENT + YARD.step;   // 2026-12-24 -- the physics lab's pad
    if (onLot(x, z)) return footing(x, z);   // 2026-12-24 -- the pond
    if (inHome(x, z)) return PAVEMENT + HOME.step;   // 2026-12-24 -- the floor of "my home"
    if (z > LAST && !onPier(x, z, 0)) return beachAt(x, z);   // 2026-12-24 -- the beach
    const c = tileAt(x, z); if (!c || !"|-=L+".includes(c) || onPier(x, z, 0)) return PAVEMENT; const off = (v) => Math.abs((((v / TILE + HALF) % 1) + 1) % 1 - 0.5), u = c === "+" ? Math.min(off(x), off(z)) : c === "-" || c === "=" ? off(z) : off(x);
    return u <= ASPHALT ? 0 : u >= 0.4 ? PAVEMENT : PAVEMENT * (0.5 + 0.5 * (u - ASPHALT) / 0.025);
}
/** 2026-12-25 -- the fountain is round, and at the height of a head its rim stands out: 2.18 m below, 2.76 above, measured on the model. It was a square of 2.08, and people walked along it with their chests in the stone. */
const RIM = 2.76, WALLS = pieces().filter((p) => SOLID[p.tile]).map((p) => ({ x: p.x, z: p.z, h: SOLID[p.tile] * TILE, round: p.tile === "F" ? RIM : 0 })), EDGE = HALF * TILE - 0.6;
// 2026-12-24 -- the road south goes on over the water: world/townPlaces.mjs has the pier. And the beach on both sides of it is open (world/townBeach.mjs)
export const walled = (x, z, r = 0) => WALLS.some((w) => (w.round ? Math.hypot(x - w.x, z - w.z) < w.round + r : Math.abs(x - w.x) < w.h + r && Math.abs(z - w.z) < w.h + r));   // in a house. The camera asks this on the beach and the pier, where it may hang over the sea
let solid = null;
/** 2026-12-27 -- what else stands in the way of a walker: your own scanned rooms (world/roomSolid.mjs). f(x, z, r) or null. */
export function setSolid(f) { solid = f; }
export const blocked = (x, z, r = BODY) => (!!solid && solid(x, z, r)) || standing(x, z, r);
/** The same without them: what a camera cannot stand in. It looks over your scanned walls, which are cut low for it. */
export const rooted = (x, z, r = BODY) => !onPier(x, z, r) && (Math.abs(x) > EDGE || z < -EDGE || (z > EDGE && !onBeach(x, z, r)) || tooDeep(x, z, r) || walled(x, z, r) || homeWall(x, z, r) || screenWall(x, z, r) || statueWall(x, z, r) || mindWall(x, z, r) || vegasWall(x, z, r) || boardWall(x, z, r));
const more = new Map();
/** 2026-12-31 -- what the owner has put in the town (world/townThings.mjs) and the houses of their other SweKs (world/townRow.mjs). f(x, z, r), or null when there is none; one for each `key`. */
export function alsoSolid(key, f) { if (f) more.set(key, f); else more.delete(key); }
const placed = (x, z, r) => { for (const f of more.values()) if (f(x, z, r)) return true; return false; };
export const standing = (x, z, r = BODY) => rooted(x, z, r) || placed(x, z, r);
/** One step for a walker at p, sliding along what it meets. others are { x, z } it cannot walk through. Returns the new place; never one that is blocked. */
export function move(p, dx, dz, others = []) {
    const far = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(far / 0.2)); let { x, z } = p; const clash = (X, Z) => others.some((o) => { const d = Math.hypot(X - o.x, Z - o.z); return d < 2 * BODY + 0.1 && d < Math.hypot(x - o.x, z - o.z); });
    for (let i = 0; i < n; i++) { const X = x + dx / n, Z = z + dz / n; const shut = placed(x, z, BODY) ? rooted : solid && solid(x, z, BODY) ? standing : blocked;   /* whoever is already inside one, because it was put there, may walk out */ if (!shut(X, z, BODY) && !clash(X, z)) x = X; if (!shut(x, Z, BODY) && !clash(x, Z)) z = Z; } return { x, z };
}
/** Who is within reach, nearest first, or null. */
export const near = (p, folk, reach = REACH) => folk.map((f) => ({ f, d: Math.hypot(p.x - f.x, p.z - f.z) })).filter((o) => o.d <= reach).sort((a, b) => a.d - b.d).map((o) => o.f)[0] || null;
/** The clips a body has for standing, walking and running, by name, or null for one it lacks. */
export function gaits(names) { const by = (...rs) => { for (const r of rs) { const n = names.find((x) => r.test(x)); if (n) return n; } return null; }; const walk = by(/^walk(ing)?$/i, /walk(?!jump)/i), run = by(/^run(ning)?$/i, /run|jog|sprint/i); return { stand: by(/^idle$/i, /idle/i, /^standing$/i), walk: walk || run, run: run || walk }; }
/** From one heading to another the short way round, no faster than `most` radians. */
export const steer = (from, to, most) => { const d = Math.atan2(Math.sin(to - from), Math.cos(to - from)); return from + Math.max(-most, Math.min(most, d)); };
export const HOMES = Object.freeze([{ x: 5.2, z: 6.2 }, { x: -6.6, z: 4.6 }]), START = Object.freeze({ x: 0, z: 14 });
