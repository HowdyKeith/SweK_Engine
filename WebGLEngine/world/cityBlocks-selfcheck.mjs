// WebGLEngine/world/cityBlocks-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node world/cityBlocks-selfcheck.mjs   (about 3 s, no browser)
//
// *** A CITY OF BLOCKS HAS COLORS, STREETS AND LIGHTS, AND STANDS ON GROUND THAT GOES ON. *** Without downloaded models both city demos were white boxes on a white floor that ended in the air: a third of the
// houses were made of a block that had no color, so it was drawn white and glowed. This reads the plan of many cities, builds one with the engine's own CityGen in the engine's own world, and meshes it.
//
// NOT HERE: how it looks (tried by hand in the engine page; openPages.mjs --demos opens both demos), and a city of downloaded models.
"use strict";
import { mainText } from "../tools/ship/mainText.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { VoxelWorld } from "./world.js";
import { CityGen } from "./CityGen.js";
import { VOXEL } from "./voxelFormat.js";
import { PALETTE, isBuilt, meshSlopes } from "./chunkMesherCore.js";
import { MaterialRegistry } from "../engine/MaterialRegistry.js";
import { buildTile, word } from "../render/farGround.mjs";
import { codeOnly } from "../tools/ship/sourceScan.mjs";
import { cityPlan, layCity, liftCity, WALLS, WINDOWS, STREET } from "./cityBlocks.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("cityBlocks-selfcheck -- a city without downloaded models\n");
const say = console.log, quiet = (f) => { console.log = () => {}; try { return f(); } finally { console.log = say; } };

console.log("1. *** THE COLORS ***");
{
    const ids = Object.entries(VOXEL).filter(([, id]) => id !== VOXEL.AIR), bare = ids.filter(([, id]) => !PALETTE[id]).map(([n]) => n), built = ids.filter(([, id]) => isBuilt(id)), registry = new MaterialRegistry();
    ok("!! *** every block has a color of its own; one without is drawn white and glows, as rubble was ***", bare.length === 0, bare.join() || `${ids.length} blocks`);
    ok("the engine's two lists of colors agree on the city's blocks and on rubble", [...built, ["RUBBLE", VOXEL.RUBBLE]].every(([, id]) => { const c = registry.getColor(id); return c && [0, 1, 2].every((k) => Math.abs(c[k] - PALETTE[id][k]) < 1e-6); }), `${built.length} built blocks`);
    const glows = built.filter(([, id]) => Math.max(...PALETTE[id]) >= 0.85).map(([n]) => n);
    ok("!! *** of the city's blocks only a lit window glows ***", glows.join() === "WINDOW_LIT", glows.join());
    const apart = (a, b) => Math.hypot(...[0, 1, 2].map((k) => PALETTE[a][k] - PALETTE[b][k]));
    ok("no two house colors are hard to tell apart, and a street is far darker than its pavement and its line", WALLS.every((a, i) => WALLS.every((b, j) => i === j || apart(a, b) > 0.12)) && [VOXEL.PAVEMENT, VOXEL.ROAD_LINE].every((id) => apart(VOXEL.ASPHALT, id) > 0.4));
}

console.log("\n2. *** THE PLAN ***");
{
    const key = JSON.stringify, sizes = [[6, 6, 12], [4, 4, 16], [1, 1, 12], [3, 8, 9], [2, 2, 4], [20, 20, 7]], plans = sizes.flatMap(([rows, cols, spacing]) => [1, 2, 3, 4, 5].map((seed) => ({ rows, cols, spacing, seed, top: 40, plan: cityPlan({ rows, cols, spacing, seed, top: 40 }) })));
    ok("the same seed plans the same city, another seed another", key(cityPlan({ seed: 7 })) === key(cityPlan({ seed: 7 })) && key(cityPlan({ seed: 7 })) !== key(cityPlan({ seed: 8 })));
    let onStreet = 0, met = 0, high = 0, lamps = 0, twice = 0;
    for (const { plan, top, spacing } of plans) {
        const floor = new Map(plan.ground.map(([x, z, id]) => [x + "," + z, id])), taken = new Set(); if (floor.size !== plan.ground.length) twice++;
        for (const r of plan.rects) { if (r.h > top || r.w < 1 || r.d < 1) high++; for (let x = r.x; x < r.x + r.w; x++) for (let z = r.z; z < r.z + r.d; z++) { const k = x + "," + z, id = floor.get(k); if (taken.has(k)) met++; taken.add(k); if (spacing >= 9 && id !== VOXEL.PAVEMENT) onStreet++; } }
        if (spacing >= 9) for (const [x, y, z] of plan.posts) if (y === 1 && (taken.has(x + "," + z) || [VOXEL.ASPHALT, VOXEL.ROAD_LINE, undefined].includes(floor.get(x + "," + z)))) lamps++;
    }
    ok("!! *** no house stands in a street or in another house, and none is higher than the world has room for ***", !onStreet && !met && !high && !twice, `${plans.reduce((n, p) => n + p.plan.rects.length, 0)} houses in ${plans.length} cities`);
    ok("lamps and trees stand on the pavement or the grass, clear of streets and houses", lamps === 0, `${lamps} out of place`);
    const big = cityPlan({ rows: 6, cols: 6, spacing: 12, seed: 3 }), at = new Map(big.ground.map(([x, z, id]) => [x + "," + z, id])); let across = 0; while (across < 20 && [VOXEL.ASPHALT, VOXEL.ROAD_LINE].includes(at.get((across - STREET / 2) + ",6"))) across++;
    const crossings = big.ground.filter(([x, z, id]) => id === VOXEL.ROAD_LINE && Math.abs(((x % 12) + 12) % 12 - 0) < 2 && Math.abs(((z % 12) + 12) % 12 - 0) < 2).length;
    ok("a street is as wide as it says, has a line down the middle, and none across a crossing", across === STREET && big.ground.some(([, , id]) => id === VOXEL.ROAD_LINE) && crossings === 0, `${across} wide, ${crossings} at crossings`);
    const paints = plans.map(({ plan }) => plan.rects.map((r) => r.mat)), many = new Set(paints.flat());
    ok("all the paints are used, and never the same one twice in a row", many.size === WALLS.length && paints.every((p) => p.every((m, i) => !i || m !== p[i - 1])));
    ok("some cities have a park, with trees in it", plans.some(({ plan }) => plan.parks.length && plan.posts.some(([, , , id]) => id === VOXEL.LEAVES)));
}

console.log("\n3. *** BUILT IN THE ENGINE'S WORLD ***");
{
    const world = quiet(() => new VoxelWorld()), floorY = 8, center = { x: 5, z: -3 }, S = world.chunkSize; quiet(() => world.flatten({ floorY, floorVoxel: VOXEL.GRASS, endless: true }));
    const dump = () => { const out = []; for (let x = -45; x < 55; x++) for (let z = -55; z < 45; z++) for (let y = 0; y < 60; y++) { const id = world.getVoxel(x, y, z); if (id) out.push(x + "," + y + "," + z + "," + id); } return out.join(";"); }, empty = dump();
    const plan = cityPlan({ rows: 6, cols: 6, spacing: 12, seed: 3, top: world.chunkHeight - floorY - 2 }), gen = new CityGen(world);
    layCity(world, plan, { center, floorY }); gen.generateFrom(plan.rects, { centerX: center.x, centerZ: center.z, groundY: floorY, seed: 3 });
    const count = new Map(); for (const line of dump().split(";")) { const id = +line.slice(line.lastIndexOf(",") + 1); count.set(id, (count.get(id) || 0) + 1); }
    const lit = count.get(VOXEL.WINDOW_LIT) || 0, dark = count.get(VOXEL.WINDOW) || 0;
    ok("!! *** the houses have dark windows and lit ones, and no snow for glass ***", lit > 50 && dark > lit && !count.get(VOXEL.SNOW), `${dark} dark, ${lit} lit`);
    ok("nothing in it is a block without a color", [...count.keys()].every((id) => PALETTE[id]));
    let ramps = 0; const near = (cx, cz) => world.chunks.get(cx + "," + cz)?.voxels || null;
    for (let cx = -3; cx <= 3; cx++) for (let cz = -4; cz <= 2; cz++) ramps += meshSlopes({ voxels: near(cx, cz), neighbors: Object.fromEntries([-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dz) => [dx + "," + dz, near(cx + dx, cz + dz)]))), size: S, height: world.chunkHeight, cx, cz }).verts.length;
    ok("!! *** no ramp of earth leans on a wall, a lamp or a tree; they were the black spikes at the foot of every house ***", ramps === 0, `${ramps} numbers of ramp`);
    gen.unbuild(); liftCity(world, plan, { center, floorY });
    ok("!! *** cleared, the floor is as it was before the city ***", dump() === empty);
    const same = (windows) => { const set = [], g = new CityGen({ setVoxel: (...v) => set.push(v.join()), getVoxel: () => 0 }); g.generateFrom([{ x: 0, z: 0, w: 6, d: 6, h: 12, ...(windows ? { windows } : {}) }], { seed: 5 }); return set; }, plain = same(null), own = same(WINDOWS);
    ok("a house that brings no windows of its own gets the glass it always had, and one that does has them in the same places", plain.some((v) => v.endsWith("," + VOXEL.SNOW)) && !plain.some((v) => WINDOWS.includes(+v.split(",")[3])) && plain.length === own.length && plain.every((v, i) => v.endsWith(",5") ? WINDOWS.includes(+own[i].split(",")[3]) : v === own[i]));

    console.log("\n4. *** THE GROUND GOES ON ***");
    const tile = buildTile(world, 1, 1, 8, (id) => PALETTE[id], [0, 0, 1], { plant() { throw new Error("a tree on a bare floor"); } }), words = new Uint32Array(tile.data.buffer); let off = 0, tint = 0;
    for (let i = 0; i < tile.data.length; i += 4) { if (tile.data[i + 1] > floorY + 1) off++; if (words[i + 3] !== word(PALETTE[VOXEL.GRASS], 1)) tint++; }
    ok("!! *** past the loaded ground the same floor goes on: its height, its color, no hills, no sea, no trees ***", tile.quads > 0 && tile.top === floorY + 1 && !off && !tint, `${tile.quads} quads`);
    ok("a floor is endless only when that is asked for", world.flatFloor.endless === true && (quiet(() => world.flatten({ floorY: 2 })), world.flatFloor.endless === false));
}

console.log("\n5. *** THE ENGINE USES IT ***");
{
    const pack = codeOnly(fs.readFileSync(path.join(ENG, "ui/cityPack.js"), "utf8")), main = codeOnly(mainText(path.join(ENG, "main.js")));
    ok("the city command plans, lays and clears it with this file, on an endless floor of grass", /cityPlan\(/.test(pack) && /layCity\(/.test(pack) && /_blocks\.unbuild\(\); _lift\(\)/.test(pack) && /floorVoxel: VOXEL\.GRASS, endless: true/.test(pack));
    ok("the page draws the far ground round a flat world only when its floor is endless", /_hillsShown = \(\) => farGround\.enabled && \(!world\.flat \|\| !!world\.flatFloor\?\.endless\)/.test(main));
}
console.log(`\ncityBlocks-selfcheck: ${fails ? fails + " FAILURE(S)" : "all checks pass"}`);
process.exit(fails ? 1 : 0);
