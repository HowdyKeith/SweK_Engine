// WebGLEngine/vpx/townTable.mjs -- 2026-12-24 -- AVATAR TOWN AS A VISUAL PINBALL TABLE, SMALL: the fountain, two houses and the fly.
//
// Keith: "Could avatar town be inside a real visual pinball table?", then "build the car first, then the small test table". What it is there to find out, in the real program:
//   do the town's own models load and look right, and does a ball bounce off them. The T key makes the table find out by itself: 72 balls are shot at the houses and the fountain from eight sides at
//   three speeds, two at the fly, one goes by the plunger and one by the drain, and the sign says how many did what they should.
// HOW A HOUSE IS MADE SOLID was tried both ways in the real program (Visual Pinball 10.9, built from its source on Linux, 2026-12-24): a house that stopped balls with its own 436 triangles let two of 24
// climb a window sill (48 and 90 high, where 25 is lying on the ground) and sent the fastest off at anything from 6 to 19; one that is only looked at, with an unseen wall round its outline, kept
// all 24 on the ground (28 at most) and sent the fastest off at 17 to 21. So both have the wall.
//
// WHOSE IS WHAT: the buildings, the fountain, the streets and the trees are Kenney's (MIT, vendor/kenney-city/LICENSE.md, whose notice the table carries); the fly is this engine's, and what makes it
// jump is the published model of a real fly's Giant Fiber (Ache et al. 2019, brain/flyGfLoomModel.mjs) with the rule round it that the town's fly had until 2026-12-25 (world/townFly.mjs; that one has a trained circuit now). The rest, script and
// sounds included, was made here. Nothing of Visual Pinball's own tables or scripts is in it.
//
//   townTable({ model })      model(name) gives a .glb's bytes, model.colours the picture that colours them. Gives what vpx/vpxFile.mjs writes, and beside it `plan`: where everything stands, and `floor` and `paints`: the pictures, for world/townPinballScene.mjs.
// Lengths: 50 to a ball (27 mm). x to the right, y toward the player. Gate: tools/ship/townPinball-selfcheck.mjs.
"use strict";
import { above, below, depth, flyModel, joined, outline, placed, plate, readModel } from "./shapes.mjs";
import { encodePng, flower, fromAbove, letter, LETTERS } from "./pictures.mjs";
import { poseAt } from "../render/flyBody.mjs";
import { sounds } from "./sounds.mjs";
import { tableScript } from "./townScript.mjs";
import { THINK } from "./townBrainScript.mjs";
import { NUMBERS } from "../brain/townPinballWeights.mjs";

export const WIDE = 952, LONG = 2162, TILE = 166, LEFT = 22, RIGHT = 852, MID = 437, LANE = [866, 922], BALL = 25, SLAB = 0.06, FLY = 28;
/** The ground, a tile to a letter, from the far end to the player: - and | streets, 1 and 2 their corners, < and > where one runs into another, p paving, F the fountain's square, . grass. The columns' middles are at x = 105, 271, 437, 603, 769. */
export const GROUND = [".....", "1---2", "|...|", "|.p.|", "|pFp|", "|.p.|", ">---<", "|...|", "|...|", "|...|", ">---<", ".....", ".....", "....."];
const TILES = { "-": ["road-straight", 90], "|": ["road-straight", 0], 1: ["road-corner", -90], 2: ["road-corner", 0], ">": ["road-split", -90], "<": ["road-split", 90], p: ["pavement", 0], F: ["pavement-fountain", 0], ".": ["grass", 0] };
export const AT = Object.freeze({ ada: { x: 271, y: 420, turn: -20 }, bo: { x: 603, y: 420, turn: 20 }, fountain: { x: MID, y: 83 + 4 * TILE }, flippers: { left: { x: 278.214, y: 1803.27 }, right: { x: 595.786, y: 1803.27 } }, drain: { x: MID, y: 2092 } });
/** The flowers the fly goes between, all in its garden. */
export const FLOWERS = Object.freeze([[437, 1330], [250, 1230], [624, 1230], [330, 1440], [544, 1440], [437, 1200], [215, 1390], [659, 1390]].map(([x, y]) => Object.freeze({ x, y })));
const PETALS = [[232, 84, 120], [150, 110, 226], [248, 244, 238], [244, 132, 60], [98, 150, 240], [240, 96, 96], [214, 120, 214], [250, 226, 120]];
/** Kenney's notice, as the kit's own LICENSE.md has it, on one line: it goes with the table wherever the table goes. */
const credit = (licence) => { const words = String(licence || "").replace(/\s+/g, " ").trim(); if (!/^MIT License Copyright \(c\) \d+ Kenney Permission is hereby granted/.test(words)) throw new Error("the notice that must go with Kenney's buildings is missing"); return "Buildings, fountain, streets and trees: City Builder Starter Kit. " + words; };

const P = (...list) => list.map(([x, y]) => ({ x, y })), mirror = (points) => points.map((p) => ({ x: 2 * MID - p.x, y: p.y })).reverse();
/** The arch over the far end: what is outside a half circle of 450 round (472, 470). */
const ARCH = [...P([922, 470], [WIDE, 470], [WIDE, 0], [0, 0], [0, 470], [LEFT, 470]), ...Array.from({ length: 47 }, (_, i) => { const a = Math.PI * (1 - (i + 1) / 48); return { x: 472 + 450 * Math.cos(a), y: 470 - 450 * Math.sin(a) }; })];
const LAWN = P([LEFT, 1628], [266, 1771.4], [256, 1790], [250, 1842], [402, 2040], [402, LONG], [LEFT, LONG]);   // the corner under a street's end: down it the ball rolls to its flipper, and under the flipper to the drain. It reaches that far so that a ball held on a raised flipper lies past the pivot and rolls on when the flipper is let down: until 2026-12-25 it ended 16 sooner, and such a ball lay in the notch for good
export const WALLS = Object.freeze({ Arch: ARCH, LeftSide: P([0, 470], [LEFT, 470], [LEFT, LONG], [0, LONG]), RightSide: P([LANE[1], 470], [WIDE, 470], [WIDE, LONG], [LANE[1], LONG]), Divider: P([RIGHT, 504], [LANE[0], 494], [LANE[0], LONG], [RIGHT, LONG]), LeftLawn: LAWN, RightLawn: mirror(LAWN), Bottom: P([402, 2132], [472, 2132], [472, LONG], [402, LONG]), LeftHedge: P([LEFT, 520], [58, 584], [58, 610], [LEFT, 674]), RightHedge: P([RIGHT, 520], [RIGHT, 674], [816, 610], [816, 584]) });

export const SIGN = Object.freeze({ letters: 16, rows: 2, step: 42, tall: 63, lean: 28, x: MID, y: 1990, z: 76 });
const MATERIALS = [{ name: "Ground", colour: 0xffffff, shine: 0x202020, rough: 0.12, edge: 0.25, bounce: 0.25, friction: 0.075 }, { name: "Model", colour: 0xffffff, wrap: 0.3, rough: 0.2, edge: 0.05 }, { name: "Stone", colour: 0xa9a498, wrap: 0.25, rough: 0.3, edge: 0.1 }, { name: "Lawn", colour: 0x2f8f5c, wrap: 0.3, rough: 0.1, edge: 0.05 }, { name: "Hedge", colour: 0x2f7d4f, wrap: 0.35, rough: 0.1, edge: 0.05 }, { name: "Plastic", colour: 0xf4f1ea, shine: 0x505050, wrap: 0.2, rough: 0.7, edge: 0.3 }, { name: "Rubber", colour: 0xd8433a, wrap: 0.3, rough: 0.2, edge: 0.1 }, { name: "Metal", colour: 0xb8bcc4, metal: 1, rough: 0.8, edge: 0.8 }, { name: "Water", colour: 0x7fd4f0, shine: 0x808080, rough: 0.8, edge: 0.5, through: 0.75 }, { name: "Fly", colour: 0xffffff, wrap: 0.25, rough: 0.5, edge: 0.2, through: 0.999 }];
const nameOf = (ch) => "a" + ch.charCodeAt(0);

export async function townTable({ model }, { scale = 4096 / LONG } = {}) {
    const kit = {}, get = async (name) => (kit[name] = kit[name] || readModel(await model(name))), paint = model.colours, slab = SLAB + 0.002;
    // the ground: every tile from above, the lawn each house stands on among them, and the flowers of the garden
    const tiles = []; for (const [r, row] of GROUND.entries()) for (const [c, ch] of [...row].entries()) { const [name, turn] = TILES[ch], m = await get(name); tiles.push({ mesh: placed(ch === "F" ? below(m, slab) : m, { x: LEFT + TILE * (c + 0.5), y: TILE * (r + 0.5), scale: TILE, turn }), picture: paint }); }
    for (let r = 0; r < 14; r++) tiles.push({ mesh: placed(await get("pavement"), { x: (LANE[0] + LANE[1]) / 2, y: 60 * (r * 2.7 + 0.5), z: 1, scale: TILE }), picture: paint });
    const houses = {}; for (const [who, name] of [["ada", "building-small-a"], ["bo", "building-small-b"]]) { const m = await get(name), { x, y, turn } = AT[who]; tiles.push({ mesh: placed(below(m, slab), { x, y, z: 2, scale: TILE * 0.88, turn }), picture: paint }); houses[who] = placed(above(m, slab), { z: -SLAB * TILE, scale: TILE, turn }); houses[who].round = outline(houses[who], [22, 25.5, 28, 32]).map(([px, py]) => [px + x, py + y]); }
    const floor = fromAbove(tiles, { wide: WIDE, long: LONG, scale }); FLOWERS.forEach((f, i) => flower(floor, f.x, f.y, 34, PETALS[i], i));
    const picture = async (name, p) => ({ name, file: name + ".png", wide: p.wide, tall: p.tall, bytes: await encodePng(p) }), sits = flyModel(poseAt("rest", 0), FLY), flies = flyModel(poseAt("flight", 0.4), FLY);
    const pictures = [await picture("ground", floor), await picture("kenney", paint), await picture("fly", sits.picture), await picture("flying", flies.picture)]; for (const ch of LETTERS) pictures.push(await picture(nameOf(ch), letter(ch)));

    const parts = [], add = (kind, fields, more) => { parts.push([kind, fields, more]); return fields.name; }, wall = (name, points, fields) => add("wall", { name, top: 50, topMaterial: "Stone", sideMaterial: "Stone", ...fields }, { points });
    for (const [name, points] of Object.entries(WALLS)) wall(name, points, /Lawn$/.test(name) ? { topMaterial: "Lawn" } : /Hedge$/.test(name) ? { topMaterial: "Hedge", sideMaterial: "Hedge", top: 58 } : {});
    for (const [who, name] of [["ada", "Ada"], ["bo", "Bo"]]) { add("model", { name: name + "House", at: [AT[who].x, AT[who].y, 0], picture: "kenney", material: "Model", still: 1 }, { mesh: houses[who] }); wall(name + "Wall", houses[who].round.map(([x, y]) => ({ x, y })), { top: 130, topSeen: 0, sideSeen: 0, tells: 1, tellsFrom: 0.5, bounce: 0.35, topMaterial: "", sideMaterial: "", mirrored: 0 }); }
    add("model", { name: "FountainModel", at: [AT.fountain.x, AT.fountain.y, 0], picture: "kenney", material: "Model", still: 1 }, { mesh: placed(above(await get("pavement-fountain"), slab), { z: -SLAB * TILE, scale: TILE }) });
    add("bumper", { name: "Fountain", at: [AT.fountain.x, AT.fountain.y], radius: 58, force: 9, tellsFrom: 0.5, tall: 90, capSeen: 0, baseSeen: 0, ringSeen: 0, skirtSeen: 0, mirrored: 0 });
    // the water that jumps when it is hit: a ring of drops round a tall one
    const drop = (x, y, z, r) => { const R = 5, S = 8, m = { at: [], out: [], uv: [], faces: [] }; for (let i = 0; i <= R; i++) for (let k = 0; k < S; k++) { const a = Math.PI * i / R, b = 2 * Math.PI * k / S, n = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]; m.at.push(x + r * n[0], y + r * n[1], z + r * 1.3 * n[2]); m.out.push(...n); m.uv.push(0, 0); } for (let i = 0; i < R; i++) for (let k = 0; k < S; k++) { const a = i * S + k, b = i * S + (k + 1) % S; if (i) m.faces.push(a, a + S, b); if (i < R - 1) m.faces.push(b, a + S, b + S); } return m; };
    add("model", { name: "Splash", at: [AT.fountain.x, AT.fountain.y, 0], material: "Water", seen: 0, unlitOld: 90 }, { mesh: joined(drop(0, 0, 96, 9), ...Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return drop(34 * Math.cos(a), 34 * Math.sin(a), 74 + (i % 3) * 8, 5 + (i % 2) * 2); })) });
    // trees where no ball comes: on the lawns under the flippers and behind the arch
    const grove = async (name, spots) => placed(joined(...await Promise.all(spots.map(async ([x, y, s, turn, kind]) => placed(above(await get(kind), slab), { x, y, z: 50 - SLAB * s, scale: s, turn })))), {}); add("model", { name: "Trees", at: [0, 0, 0], picture: "kenney", material: "Model", still: 1 }, { mesh: await grove("Trees", [[88, 1800, 120, 20, "grass-trees-tall"], [786, 1800, 120, 70, "grass-trees-tall"], [70, 70, 120, 0, "grass-trees-tall"], [882, 70, 120, 90, "grass-trees"], [170, 1880, 90, 140, "grass-trees"], [704, 1880, 90, 200, "grass-trees"]]) });
    add("model", { name: "Fly", at: [FLOWERS[0].x, FLOWERS[0].y, 0], picture: "fly", material: "Fly" }, { mesh: sits.mesh }); add("model", { name: "FlyUp", at: [FLOWERS[0].x, FLOWERS[0].y, 0], picture: "flying", material: "Fly", seen: 0 }, { mesh: flies.mesh });
    for (const [name, at] of [["AdaLight", [AT.ada.x + 40, AT.ada.y + 96]], ["BoLight", [AT.bo.x - 40, AT.bo.y + 96]], ["FountainLight", [AT.fountain.x, AT.fountain.y]], ["GardenLight", [FLOWERS[0].x, FLOWERS[0].y]]]) add("light", { name, at, reach: 170, bright: 14, colour: name === "FountainLight" ? 0x9fe0ff : 0xffb457, bulb: 1, halo: 40, onBall: 1 }, { points: Array.from({ length: 12 }, (_, i) => ({ x: at[0] + 170 * Math.cos(i * Math.PI / 6), y: at[1] + 170 * Math.sin(i * Math.PI / 6), smooth: 1 })) });
    // what every table has
    const flipper = (name, at, rest, up) => add("flipper", { name, at: [at.x, at.y], rest, up, baseRadius: 20.6, endRadius: 11.8, length: 117.6, comesBack: 0.05, mass: 0.7, strength: 2600, bounceFalls: 0.001, friction: 0.8, rampUp: 0, damping: 0.25, rubberThick: 5.9, rubberThickOld: 5, rubberFrom: 17.6, rubberFromOld: 17, rubberWide: 23.5, rubberWideOld: 23, material: "Plastic", rubber: "Rubber" });
    flipper("LeftFlipper", AT.flippers.left, 120.5, 70); flipper("RightFlipper", AT.flippers.right, -120.5, -70);
    add("plunger", { name: "Plunger", at: [(LANE[0] + LANE[1]) / 2, 2105], stroke: 155, pullSpeed: 0.25, fireSpeed: 100, look: 3, realStrength: 100, real: 1, park: 0.1667, material: "Metal", springTurns: 16 });
    add("gate", { name: "LaneGate", at: [(LANE[0] + LANE[1]) / 2, 466], wide: 58, turn: -22, material: "Metal", bounce: 0.2 });
    add("kicker", { name: "Drain", at: [AT.drain.x, AT.drain.y], radius: 28, accuracy: 0.9 });
    for (const [name, every] of [["Rest", 700], ["Sprites", 15], ["Splashes", 20], ["Checks", 1], ["Sleep", 400], [THINK.name, THINK.every]]) add("timer", { name, at: [40, 2140], every, timer: name === "Sprites" ? 1 : 0 });
    const signs = []; for (let r = 0; r < SIGN.rows; r++) for (let i = 0; i < SIGN.letters; i++) { const c = Math.cos(SIGN.lean * Math.PI / 180), s = Math.sin(SIGN.lean * Math.PI / 180), k = (r - (SIGN.rows - 1) / 2) * SIGN.tall; signs.push(add("model", { name: `Letter${r * SIGN.letters + i}`, at: [SIGN.x + (i - (SIGN.letters - 1) / 2) * SIGN.step, SIGN.y + k * c, SIGN.z - k * s], picture: nameOf(" "), material: "Model", unlitOld: 210, mirrored: 0 }, { mesh: plate(SIGN.step, SIGN.tall, SIGN.lean) })); }

    const plan = { ada: houses.ada.round, bo: houses.bo.round, fountain: Array.from({ length: 24 }, (_, i) => [AT.fountain.x + 58 * Math.cos(i * Math.PI / 12), AT.fountain.y + 58 * Math.sin(i * Math.PI / 12)]), flowers: FLOWERS, signs, brain: NUMBERS };
    return { info: { TableName: "SweK Town Table", AuthorName: "SweK Engine", TableVersion: "0.1", TableBlurb: "Avatar Town on a pinball table: a small one to test with", TableDescription: "The fountain, two houses and a fly that jumps out of the way. Press T and the table tests itself, or B and a brain plays it. " + credit(model.licence), TableRules: "Hit both houses to light their lamps, then the fountain. Catch the fly: it sees a slow ball coming. B: a brain plays, and B again gives you the table back." }, table: { wide: WIDE, long: LONG, picture: "ground", material: "Ground", light: 1, lamps: 12, sky: 5, behind: 0x05080c, stand: [10, -60] }, materials: MATERIALS, pictures, sounds: sounds(), parts, script: tableScript(plan), plan, floor, paints: { kenney: paint, fly: sits.picture, flying: flies.picture } };
}
export { depth };
