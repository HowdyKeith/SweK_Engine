// WebGLEngine/world/placeNames-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node world/placeNames-selfcheck.mjs   (about 2 s, no browser)
//
// *** THE PLACES ARE REAL ONES, AND A NAME IS A NAME FOR GOOD. *** Checked on the land the engine builds, the default one and the one with climates: a mountain is named where there is a mountain, and it is
// called the same on every visit, whichever way you come. Then the model's side with a stand-in for it: what it answers is used only when it is a name, it is asked one thing at a time and left alone when it is
// not there, and nothing on the screen changes under the player's eyes.
//
// NOT HERE: a real model (tried by hand with Dory; what it answered is quoted below as fixtures), and the look of the title.
"use strict";
import { mainText } from "../tools/ship/mainText.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { VoxelWorld } from "./world.js";
import { farHeightAt, SEA } from "../render/farGround.mjs";
import { biomeAt } from "./worleyBiomes.js";
import { planetSpec } from "./procPlanet.js";
import { OllamaClient } from "../ai/OllamaClient.js";
import { codeOnly } from "../tools/ship/sourceScan.mjs";
import { CELL, placesIn, Atlas } from "./places.mjs";
import { nameFor, question, misnames, readAnswer, PlaceNames, PlaceGuide, SYSTEM } from "./placeNames.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("placeNames-selfcheck -- finding places, naming them, arriving at them\n");
const say = console.log, quiet = (f) => { console.log = () => {}; try { return f(); } finally { console.log = say; } };
const land = quiet(() => new VoxelWorld()), climates = quiet(() => { const w = new VoxelWorld(); w.useWorleyBiomes = true; return w; });

console.log("1. *** THE PLACES ***");
const square = (w) => { const out = []; for (let cz = -3; cz < 3; cz++) for (let cx = -3; cx < 3; cx++) out.push(...placesIn(w, cx, cz)); return out; };
const A = square(land), B = square(climates), kinds = (l) => [...new Set(l.map((p) => p.kind))].sort();
ok("the default land has mountains, deserts, lakes and grassland to name, a handful in every 1,000 blocks", ["desert", "lake", "mountain", "plains"].every((k) => kinds(A).includes(k)) && A.length > 25 && A.length < 90, `${A.length} places in ${6 * CELL} x ${6 * CELL}`);
ok("...and the land with climates has forests and more", kinds(B).length >= 6 && kinds(B).includes("forest"), kinds(B).join(", "));
const around = (w, p, r, f) => { let n = 0, hit = 0; for (let a = 0; a < 24; a++) for (const s of [0.25, 0.5, 0.75]) { const x = Math.round(p.x + Math.cos(a / 24 * 2 * Math.PI) * r * s), z = Math.round(p.z + Math.sin(a / 24 * 2 * Math.PI) * r * s); n++; if (f(x, z)) hit++; } return hit / n; };
const is = { desert: (w) => (x, z) => w._biomeKind(w._biomeAt(x, z)) === "desert", plains: (w) => (x, z) => w._biomeKind(w._biomeAt(x, z)) === "plains", mountain: (w) => (x, z) => w._biomeKind(w._biomeAt(x, z)) === "mountain", lake: (w) => (x, z) => farHeightAt(w, x, z) < SEA };
for (const k of ["desert", "plains", "lake", "mountain"]) { const l = A.filter((p) => p.kind === k), shares = l.map((p) => around(land, p, p.radius, is[k](land))); ok(`!! *** where it says ${k} there is ${k}: most of the land out to the place's edge is ***`, l.length > 3 && Math.min(...shares) >= (k === "lake" ? 0.3 : 0.6), `${l.length} of them, the least has ${(100 * Math.min(...shares)).toFixed(0)}%`); }
{ const kindAt = (w, x, z) => (farHeightAt(w, x, z) < SEA ? "lake" : w.useWorleyBiomes ? biomeAt(x, z, w.biomeSeed).primary : w._biomeKind(w._biomeAt(x, z))), least = (w, l) => Math.min(...l.filter((p) => p.kind !== "lake").map((p) => { const [x, z] = p.id.split(":")[1].split(",").map(Number); let n = 0; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (kindAt(w, x + 12 * i, z + 12 * j) === p.kind) n++; return n / 121; }));
  const shares = [least(land, A), least(climates, B)]; ok("a small patch of sand is no desert: of the 120 blocks around the middle of a place, more than half is that", Math.min(...shares) >= 0.6, `at least ${shares.map((v) => (100 * v).toFixed(0) + "%").join(" and ")}`); }
{ const l = A.filter((p) => p.kind === "mountain"), top = l.every((p) => [[-3, 0], [3, 0], [0, -3], [0, 3], [2, 2], [-2, -2]].every(([a, b]) => farHeightAt(land, p.x + a, p.z + b) <= p.y)), high = Math.min(...l.map((p) => p.y)), plain = A.filter((p) => p.kind === "plains").map((p) => p.y);
  ok("!! *** a mountain is named at its top, and the tops are the high ground ***", l.length > 5 && top && high > 40 && high > Math.max(...plain), `${l.length} tops, the lowest ${high} blocks up; grassland at most ${Math.max(...plain)}`); }
ok("in the land with climates a forest is a forest", B.filter((p) => p.kind === "forest").every((p) => biomeAt(p.x, p.z, climates.biomeSeed).primary === "forest"));
{ let least = Infinity; for (const p of A) for (const q of A) if (p !== q && p.kind === q.kind && p.kind !== "mountain") least = Math.min(least, Math.max(Math.abs(p.x - q.x), Math.abs(p.z - q.z))); ok("two places of a kind keep their distance, also across the squares they are looked for in", least > 96, `at least ${least} blocks`); }
{ const one = new Atlas(land), two = new Atlas(land), get = (a, spots) => { let l; for (const [x, z] of spots) for (let i = 0; i < 40; i++) l = a.near(x, z, 300); return l.map((p) => p.id + "/" + p.radius).sort().join(); };
  ok("!! *** the same places from whichever side you come ***", get(one, [[-900, 0], [-400, 0], [0, 0]]) === get(two, [[700, 700], [0, 0]]) && one.near(0, 0).length > 3, `${one.near(0, 0).length} around the start`);
  const slow = new Atlas(land); let most = 0; for (let i = 0; i < 30; i++) { const n = slow.squares.size; slow.near(5000, 5000); most = Math.max(most, slow.squares.size - n); } ok("...and it looks at one new square a call at most, so no frame waits for it", most === 1);
  for (let i = 0; i < 260; i++) slow.near(i * 900, 0); ok("...and forgets the squares far behind", slow.squares.size <= 200);
  const flat = quiet(() => { const w = new VoxelWorld(); w.flatten({ floorY: 9 }); return w; }), loaded = quiet(() => new VoxelWorld()); loaded._heightOverride = () => 20; ok("a flat floor has no places, and neither has a landscape loaded from a height map, whose mountains have names already", new Atlas(flat).near(0, 0).length === 0 && new Atlas(loaded).near(0, 0).length === 0); }

console.log("\n2. *** THE BUILT-IN NAMES ***");
const own = new PlaceNames(), first = A.map((p) => own.of(p).name), again = square(land).map((p) => new PlaceNames().of(p).name);
ok("!! *** the same place always gets the same name ***", first.join() === again.join() && first.length === A.length, first.slice(0, 5).join(", "));
{ const seen = new Set(first); ok("...and places near each other different ones", seen.size > 0.9 * A.length && A.every((p, i) => A.every((q, k) => i === k || first[i] !== first[k] || Math.hypot(p.x - q.x, p.z - q.z) > 500)), `${seen.size} names for ${A.length} places`); }
const every = [...A, ...B].map((p) => own.of(p)), towns = Array.from({ length: 300 }, (_, i) => nameFor("city", i)), worlds = Array.from({ length: 300 }, (_, i) => nameFor("planet", planetSpec(i).seed));
ok("every one of them is a name a model's answer would have to pass for: one to three words, short enough for the screen", [...every.map((a) => a.name), ...towns, ...worlds].every((n) => readAnswer(JSON.stringify({ name: n }))?.name === n && n.split(" ").length <= 3 && n.length <= 24), `the longest is ${[...every.map((a) => a.name), ...towns, ...worlds].sort((a, b) => b.length - a.length)[0]}`);
ok("cities and planets get names as well, hardly any twice", new Set(towns).size > 270 && new Set(worlds).size > 270, `${towns.slice(0, 3).join(", ")}; ${worlds.slice(0, 3).join(", ")}`);
ok("the line under the name says what is there", every.every((a) => a.by === "engine" && /^[A-Z].*\.$/.test(a.line)), every.find((a) => /mountains/.test(a.line)).line);
ok("...and not one of them calls a place something it is not", [...A, ...B].every((p) => !misnames(own.of(p).name, p.kind)));

console.log("\n3. *** WHAT A MODEL ANSWERS ***");
const good = [['{"name": "Pale Dune Lake", "line": "Blue water holds the last light of the desert."}', "Pale Dune Lake"], ['```json\n{"name": "Frostspire City", "line": "Walls of stone guard towering spires on a frozen plain."}\n```', "Frostspire City"], ['Sure! {"name":"silent ridge.","line":"The wind never stops."} Hope it helps', "Silent ridge"], ['{"name": "Val d\'Or", "line": 7}', "Val d'Or"], ['{"name": "Äyräs-Tor", "line": ""}', "Äyräs-Tor"]];
ok("a name in JSON is taken, with or without a fence or chatter around it", good.every(([t, n]) => readAnswer(t)?.name === n), good.map(([t]) => readAnswer(t)?.name).join(", "));
const bad = [null, undefined, "", "Silent Ridge", "{name: Silent}", '{"line": "no name"}', '{"name": ""}', '{"name": 12}', '{"name": "The Great Endless Burning Sands Of Time"}', '{"name": "' + "a".repeat(60) + '"}', '{"name": "http://x.y/z"}', '{"name": "Ridge 7000!!"}', '["Silent Ridge"]', '{"name": ["a"]}'];
ok("!! *** anything else is not, and the place keeps the name it has ***", bad.every((t) => readAnswer(t) === null));
{ const a = readAnswer('{"name": "**Iron** \\"Horn\\"", "line": "<i>Loud</i> and *cold*"}'); ok("no markup gets through", a.name === "Iron Horn" && !/[<>*]/.test(a.line) && readAnswer('{"name": "<b>Iron</b> Horn"}') === null, JSON.stringify(a)); }
ok("a line that is far too long is left out, and the name stays", readAnswer(JSON.stringify({ name: "Iron Horn", line: "x ".repeat(200) })).line === "");

{ const wrong = [["Silver Dune Lake", "desert"], ["Lake Mara", "plains"], ["Mount Orin", "lake"], ["Whispering Sands", "forest"], ["Iron Peaks", "tundra"]], right = [["Silver Dune Lake", "lake"], ["Lake Mara", "lake"], ["Pale Dunes Desert", "desert"], ["Mount Orin", "mountain"], ["Elder Wood", "taiga"], ["Tiger Forest", "jungle"], ["Lakeside Meadows", "plains"], ["Silver Lake", "city"], ["Azure Basin", "lake"]];
  ok("!! *** \"Silver Dune Lake\" is no name for a desert, which Dory gave one ***", wrong.every(([n, k]) => misnames(n, k)) && right.every(([n, k]) => !misnames(n, k)), [...wrong.filter(([n, k]) => !misnames(n, k)), ...right.filter(([n, k]) => misnames(n, k))].join("; ")); }

console.log("\n4. *** ASKING IT ***");
{ const at = (x, z, kind) => ({ id: kind + x + z, kind, x, z, y: 50, radius: 90 }), text = question(at(0, 0, "desert"), [at(200, 0, "mountain"), at(0, -150, "lake"), at(0, 500, "forest"), at(0, 100, "desert")], ["Old Tor"], (q) => (q.kind === "lake" ? "Azure Basin" : null));
  ok("it is told what the place is and what lies next to it, the nearest first, on which side, and by name", text === "Name this desert: a desert of pale sand dunes, about 180 blocks wide. To the north of it lies Azure Basin, a small blue lake. To the east of it lies a range of steep gray mountains. Other places are called Old Tor: do not use those names.", text); }
const shelf = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), m }; };
const [p1, p2, p3] = A;
{ let t = 0, calls = 0, wait; const store = shelf(), names = new PlaceNames({ storage: store, now: () => t, ask: (s, q) => { calls++; wait = { s, q }; return new Promise((r) => (wait.done = r)); } });
  const one = names.want(p1, A); const two = await names.want(p2, A); ok("one question at a time", calls === 1 && two === false && names.busy === p1.id && wait.s === SYSTEM && wait.q === question(p1, A));
  ok("until it has answered, the place has its built-in name", names.of(p1).by === "engine"); wait.done('{"name": "Old Corner", "line": "Dory was here."}'); await one;
  ok("!! *** then it has the model's, and keeps it after a reload ***", names.of(p1).name === "Old Corner" && names.of(p1).by === "model" && new PlaceNames({ storage: store }).of(p1).line === "Dory was here.");
  await names.want(p1, A); ok("it is not asked about that place again", calls === 1);
  const three = names.want(p2, A); ok("it is told which names are taken", /Other places are called Old Corner: do not/.test(wait.q)); wait.done('{"name": "old corner", "line": ""}'); await three; ok("...and a name that is taken is not given twice", names.of(p2).by === "engine");
  const four = names.want(p2, A); wait.done("no idea"); await four; const n = calls; await names.want(p2, A); ok("after two useless answers a place is let be", calls === n && names.of(p2).by === "engine");
  const five = names.want(p3, A); wait.done(null); await five; const m = calls; t = 5000; await names.want(p3, A); const rested = calls === m; t = 20000; const six = names.want(p3, A); ok("!! *** with nobody there it asks again only after a while, and holds it against no place ***", rested && calls === m + 1); wait.done('{"name": "Third Place"}'); await six; ok("...and gets the name then", names.of(p3).name === "Third Place"); }
{ const names = new PlaceNames({ ask: async () => '{"name": "Silver Dune Lake", "line": "Dry as a bone."}' }), dry = { id: "dry", kind: "desert", x: 0, z: 0, y: 12, radius: 90 }, wet = { ...dry, id: "wet", kind: "lake" }; await names.want(dry); await names.want(wet); ok("a desert it calls a lake keeps the built-in name; a lake gets it", names.of(dry).by === "engine" && names.of(wet).name === "Silver Dune Lake"); }
{ const names = new PlaceNames({ ask: () => { throw new Error("down"); } }); ok("an error from the client is not an error here", (await names.want(p1)) === false && names.busy === null && names.of(p1).name.length > 3); }
{ const store = shelf(); store.setItem("voxelengine.placeNamesKept", "{broken"); ok("neither is a broken shelf, or none", new PlaceNames({ storage: store }).kept.size === 0 && new PlaceNames({ storage: { getItem() { throw new Error("no"); } } }).kept.size === 0);
  let i = 0; const names = new PlaceNames({ storage: store, ask: async () => `{"name": "Place ${String.fromCharCode(65 + (i % 26), 97 + ((i / 26) | 0) % 26, 97 + (i++ % 7))}"}` }); for (let k = 0; k < 430; k++) await names.want({ id: "x" + k, kind: "lake", x: 0, z: 0, y: 0, radius: 30 }); ok("the shelf does not grow for ever", names.kept.size === 400 && !names.kept.has("x0") && JSON.parse(store.getItem("voxelengine.placeNamesKept")).length === 400); }

console.log("\n5. *** ARRIVING ***");
const spot = (id, x, z, radius, kind = "desert") => ({ id, kind, x, z, y: 20, radius }), big = spot("big", 0, 0, 100), pond = spot("pond", 0, 0, 24, "lake"), other = spot("other", 300, 0, 100, "mountain");
/** Walks a route at a steady speed with a clock of its own. ask(question, seconds since the start) gives a model's answer, or { after, text } for one that takes `after` seconds. */
const walk = async (route, { places = [big, other], ask = null, speed = 12, step = 0.4 } = {}) => {
  let t = 1e6; const shown = [], pending = [], since = () => (t - 1e6) / 1000;
  const names = new PlaceNames({ now: () => t, ask: ask && ((s, q) => { const a = ask(q, since()); return a?.after === undefined ? Promise.resolve(a) : new Promise((r) => pending.push({ at: since() + a.after, r, text: a.text })); }) });
  const g = new PlaceGuide({ names, now: () => t, show: (a, p) => shown.push({ t: since(), id: p.id, ...a }) }); let [x, z] = route[0];
  const tick = async () => { t += step * 1000; for (const p of pending.splice(0)) if (p.at <= since()) p.r(p.text); else pending.push(p); for (let i = 0; i < 6; i++) await null; g.step({ x, z }, places); for (let i = 0; i < 6; i++) await null; };
  for (const [tx, tz, rest = 0] of route) { for (;;) { const d = Math.hypot(tx - x, tz - z); if (d < 1e-6) break; const s = Math.min(1, speed * step / d); x += (tx - x) * s; z += (tz - z) * s; await tick(); } for (let r = 0; r < rest; r += step) await tick(); }
  return { shown, names };
};
{ const { shown } = await walk([[-200, 0], [500, 0]]); ok("!! *** walking through two places shows each name once, as you come in ***", shown.map((s) => s.id).join() === "big,other" && shown[0].t > 7 && shown[0].t < 10, shown.map((s) => `${s.name} after ${s.t.toFixed(0)} s`).join(", ")); }
{ const { shown } = await walk([[-110, 0], ...Array.from({ length: 12 }, (_, i) => [i % 2 ? -108 : -92, 0])]); ok("going to and fro across the edge shows it once", shown.length === 1); }
{ const { shown } = await walk([[-200, 0], [0, 0, 10], [-200, 0], [0, 0, 10]]); ok("coming back a minute later does not show it again", shown.length === 1); const late = await walk([[-200, 0], [0, 0, 10], [-200, 0, 700], [0, 0, 10]]); ok("...coming back much later does", late.shown.length === 2 && late.shown[0].name === late.shown[1].name); }
{ const { shown } = await walk([[-200, 0], [0, 0, 5]], { places: [big, pond] }); ok("in a lake in a desert it is the lake you have come to", shown.map((s) => s.id).join() === "big,pond", shown.map((s) => s.t.toFixed(0) + " s").join(", ")); }
{ const { shown } = await walk([[-900, 0], [900, 0]], { speed: 150 }); ok("flying past at speed is not arriving", shown.length === 0); const jump = await walk([[-900, 0], [-899, 0], [0, 0, 3]], { speed: 5000 }); ok("...but landing somewhere is", jump.shown.length === 1); }
{ const { shown } = await walk([[-200, 0], [500, 0]], { ask: (q) => (/^Name this mountain range/.test(q) ? '{"name": "Iron Horn", "line": "It hums."}' : '{"name": "Pale Dunes", "line": ""}') }); ok("!! *** a model is asked on the way, so its names are there on arrival ***", shown.map((s) => s.name).join() === "Pale Dunes,Iron Horn" && shown.every((s) => s.by === "model") && shown[0].t < 10); }
{ const asked = [], near = spot("behind", -240, 0, 100), ahead = spot("ahead", 0, 0, 100), aside = Array.from({ length: 6 }, (_, i) => spot("aside" + i, 0, 260 + 30 * i, 60)); let n = 0; const { shown } = await walk([[-130, 0], [60, 0]], { places: [near, ...aside, ahead], speed: 20, ask: (q, at) => { asked.push(at); return `{"name": "Place ${"ABCDEFGH"[n++]}"}`; } });
  ok("the place you are heading for comes first, not the nearer one behind you", shown.length === 1 && shown[0].name === "Place A" && shown[0].by === "model", shown.map((s) => s.name).join());
  const gaps = asked.slice(1).map((a, i) => a - asked[i]); ok("...and those off your way are asked about at leisure", asked.length > 2 && gaps.every((g) => g >= 4), `${asked.length} questions, at ${asked.map((a) => a.toFixed(1)).join(", ")} s`); }
{ const { shown } = await walk([[-130, 0], [-20, 0, 12]], { places: [big], ask: () => ({ after: 5, text: '{"name": "Late Corner"}' }) });
  ok("!! *** when it is still writing as you arrive, the title waits for it ***", shown.length === 1 && shown[0].name === "Late Corner" && shown[0].t > 5 && shown[0].t < 7, shown.map((s) => `${s.name} after ${s.t.toFixed(1)} s`).join(", ")); }
{ const west = spot("west", -300, 0, 100, "lake"), { shown } = await walk([[-130, 0], [-140, 0], [-20, 0, 12]], { places: [big, west], ask: (q) => (/^Name this lake/.test(q) ? { after: 5, text: '{"name": "West Corner"}' } : { after: 2, text: '{"name": "Late Corner"}' }) });
  ok("...also when it is busy with a place you turned away from: this one waits its turn", shown.length === 1 && shown[0].name === "Late Corner", shown.map((s) => `${s.name} after ${s.t.toFixed(1)} s`).join(", ")); }
{ const { shown } = await walk([[-130, 0], [0, 0, 20]], { places: [big, pond], speed: 50 }); ok("two names do not come on top of each other: the second waits until the first has gone", shown.map((s) => s.id).join() === "big,pond" && shown[1].t - shown[0].t >= 8, `${(shown[1]?.t - shown[0].t).toFixed(1)} s apart`); }
{ const { shown, names } = await walk([[-200, 0], [-20, 0, 20]], { places: [big], ask: () => ({ after: 24, text: '{"name": "Too Late"}' }) }), at = shown[0];
  ok("a slow one is waited for, but not for long: then the built-in name is shown", shown.length === 1 && at.by === "engine" && at.t > 8 && at.t < 17, `${at.t.toFixed(1)} s after the start`);
  ok("...and what it writes after that is not swapped in on the screen, but is the name from the next visit on", names.of(big).name === "Too Late"); }

console.log("\n6. *** IN THE ENGINE ***");
const main = codeOnly(mainText(path.join(ENG, "main.js"))), title = codeOnly(fs.readFileSync(path.join(ENG, "ui/placeTitle.mjs"), "utf8"));
ok("the title is written as text, never as HTML", /name\.textContent = /.test(title) && /line\.textContent = /.test(title) && !/innerHTML|insertAdjacentHTML/.test(title));
ok("the engine steps the guide on its own land only, not on a stage that hides it, and not behind the switch", ((i) => i > 0 && /if \(!placeNames\.on \|\| document\.hidden \|\| _stageHidesBackground\(\) \|\| skyRenderer\.mode\) return;\s*$/.test(main.slice(i - 200, i)))(main.indexOf("placeGuide.step(")));
{ const sent = [], keep = globalThis.fetch; globalThis.fetch = async (url, init) => { if (init?.body) sent.push(JSON.parse(init.body)); throw new Error("stand-in"); };
  try { const c = new OllamaClient(), say = console.warn; console.warn = () => {}; for (const b of ["ollama", "dory"]) { c.useBackend(b); c.available = true; await c.generate("Q", { system: "S", num_predict: 5 }); } console.warn = say; } finally { globalThis.fetch = keep; }
  ok("!! *** both kinds of model server get the instructions with the question; Ollama's own way dropped them ***", sent[0]?.system === "S" && sent[0].prompt === "Q" && sent[1]?.messages?.[0]?.role === "system" && sent[1].messages[0].content === "S", JSON.stringify(sent.map((b) => b.system ?? b.messages?.[0]))); }
console.log(`\nplaceNames-selfcheck: ${fails ? fails + " FAILURE(S)" : "all checks pass"}`);
process.exit(fails ? 1 : 0);
