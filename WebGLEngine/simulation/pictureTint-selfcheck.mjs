// WebGLEngine/simulation/pictureTint-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node simulation/pictureTint-selfcheck.mjs   (under a second, no browser)
//
// *** GRASS IS GREEN AT EVERY HOUR AND IN EVERY WEATHER, AND THERE IS ONE CLOCK. *** Neither was so. The evening rain, the night, snow and being under water tinted the picture with hue-rotate(), which turns every color: fifty
// seconds after the start the grass went pink and the dirt purple. And the hours that brought them on were counted by a clock of their own, with a day of 240 seconds beside the sun's 300: ten minutes in, midnight met noon.
//
// The real DayNightCycle, WeatherSystem, Weather and SwimMode run here. That the last draw of the frame does to a pixel what tintColor() says is render/groundLight-selfcheck.mjs's to check, with the real shader.
//
// SABOTAGES (2026-12-24), each red here: a night or a rain that takes green away; no night; a rain that switches on; hue-rotate back; an hour counted apart from the sun; setting the hour, pausing it or its speed not handed to the sun; a level that
// holds the hour but not the sun, or never lets go; a new array every time; tints added up; a tint that stays after leaving the water; the engine not handing it over.
"use strict";
import { mainText } from "../tools/ship/mainText.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TINT, NO_TINT, PictureTint, tintOfHour, tintColor, stackTints, mixTint } from "./pictureTint.mjs";
import { DayNightCycle } from "./DayNightCycle.js";
import { WeatherSystem } from "./WeatherSystem.js";
import { Weather } from "./Weather.js";
import { SwimMode } from "./SwimMode.js";
import { PALETTE } from "../world/chunkMesherCore.js";
import { codeOnly } from "../tools/ship/sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), read = (f) => fs.readFileSync(path.join(HERE, f), "utf8");
let fails = 0;
const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("pictureTint-selfcheck -- the colors of the evening and the night, and the one clock behind them\n");

const quiet = (f) => { const log = console.log; console.log = () => {}; try { return f(); } finally { console.log = log; } };
/** The engine's own wiring, without the page: main.js makes these four with the same arguments. */
function engine() {
    const sun = new WeatherSystem(), game = { _lastLevel: null }, clock = new DayNightCycle({ sun, ollamaLevelGen: game });
    globalThis.window = { time: { hour: () => clock.getHour() }, dispatchEvent() {} };
    const rain = new Weather({ camera: null, particles: null, ollamaLevelGen: game });
    return { sun, clock, rain, game, step: (dt) => quiet(() => { sun.tick(dt, null); clock.tick(); rain.tick(dt); }) };
}
const pink = ([r, g, b]) => g < Math.min(r, b) * 0.9, blocks = Object.entries(PALETTE).filter(([, c]) => !pink(c));

console.log("1. *** COLORS ***");
{
    const e = engine(); e.sun.cycleSeconds = 300; const seen = new Set(), wrong = []; let looked = 0, grass = Infinity, dim = 1, last = null, jump = 0;
    for (let t = 0; t < 310; t += 0.1) {
        e.step(0.1); const tint = PictureTint.current(); seen.add(e.rain.getKind());
        for (const [id, c] of blocks) { looked++; if (pink(tintColor(c, tint))) wrong.push(`${id} at ${e.clock.getHour().toFixed(1)}`); }
        const g = tintColor(PALETTE[3], tint); grass = Math.min(grass, g[1] / Math.max(g[0], g[2])); dim = Math.min(dim, g[1] / PALETTE[3][1]);
        if (last) jump = Math.max(jump, ...tint.map((v, i) => Math.abs(v - last[i]) / 0.1)); last = tint;
    }
    ok("!! *** over a whole day, evening rain and morning mist included, no block turns pink or purple ***", wrong.length === 0 && looked > 20000 && seen.has("rain") && seen.has("mist"), `${blocks.length} colors, ${looked} looks${wrong.length ? ", wrong: " + wrong.slice(0, 3).join(", ") : ""}`);
    ok("grass is always clearly green, and never dimmed to less than half by the tint", grass > 1.3 && dim > 0.5, `green over the next strongest color: ${grass.toFixed(2)} at the least; ${(100 * dim).toFixed(0)}% of its light left at the least`);
    ok("the tint comes and goes gently: rain at 5 in the evening does not switch on", jump > 0 && jump < 0.12, `it changes by ${jump.toFixed(3)} a second at the most`);
    const half = mixTint(TINT.rain, TINT.snow, 0.5); ok("...because one tint passes into the next in a straight line, from the first to the second", mixTint(TINT.rain, TINT.snow, 0).join() === TINT.rain.join() && mixTint(TINT.rain, TINT.snow, 1).every((v, i) => Math.abs(v - TINT.snow[i]) < 1e-12) && half.every((v, i) => Math.abs(v - (TINT.rain[i] + TINT.snow[i]) / 2) < 1e-12) && half.join() !== TINT.rain.join());
    // the control: the old filter, as the browser works it out (Filter Effects 1, hueRotate)
    const a = 200 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), M = [[0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928], [0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.140, 0.072 - c * 0.072 - s * 0.283], [0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072]];
    const turned = (rgb) => M.map((row) => row.reduce((sum, m, i) => sum + m * rgb[i], 0));
    ok("...and this check can tell: the old rain filter turns the same grass pink", pink(turned(PALETTE[3])), turned(PALETTE[3]).map((v) => v.toFixed(2)).join(", "));
    const each = Object.entries(TINT).filter(([, t]) => t.some((v) => v > 0)), stacked = each.flatMap(([n, t]) => each.map(([m, u]) => [`${n} and ${m}`, stackTints([t, u])]));
    ok("nor does any tint alone, or any two together: snow, or under water at night", [...each, ...stacked].every(([, t]) => blocks.every(([, b]) => !pink(tintColor(b, t)))), `${each.length} tints, ${stacked.length} pairs`);
    const night = tintColor([0.5, 0.5, 0.5], TINT.night), dusk = tintColor([0.5, 0.5, 0.5], TINT.dusk), water = tintColor([0.5, 0.5, 0.5], TINT.underwater);
    ok("night and water lean to blue, sunset to red, and noon to nothing", night[2] > night[1] && night[1] > night[0] && water[2] > water[0] * 1.8 && dusk[0] > dusk[1] && dusk[1] > dusk[2] && tintOfHour(12).every((v) => v === 0));
    ok("nothing in this folder turns the colors for an hour, a weather or water any more", ["DayNightCycle.js", "Weather.js", "SwimMode.js"].every((f) => !/hue-rotate/.test(codeStrings(read(f)))), "vision modes still may: night vision is meant to be green");
}
function codeStrings(src) { return src.split("\n").filter((l) => !/^\s*(\/\/|\*)/.test(l)).join("\n"); }

console.log("\n2. *** ONE CLOCK ***");
{
    const e = engine(); let worst = 0, noon = 1, midnight = -1;
    for (let t = 0; t < 600; t += 0.05) { e.step(0.05); worst = Math.max(worst, Math.abs(e.clock.getHour() - e.sun.timeOfDay * 24)); const h = e.clock.getHour(); if (Math.abs(h - 12) < 0.1) noon = Math.min(noon, e.sun.sunDir[1]); if (h < 0.1 || h > 23.9) midnight = Math.max(midnight, e.sun.sunDir[1]); }
    ok("!! *** in ten minutes the hour never parts from the sun: at 12 it stands overhead, at 0 straight below ***", worst < 1e-9 && noon > 0.99 && midnight < -0.99, `sun's height ${noon.toFixed(3)} at noon, ${midnight.toFixed(3)} at midnight`);
    e.clock.setHour("midnight"); e.step(0); const down = e.sun.sunDir[1]; e.sun.timeOfDay = 0.75; ok("setting the time moves the sun, and moving the sun sets the time", down < -0.99 && Math.abs(e.clock.getHour() - 18) < 1e-9 && e.clock.getPeriod() === "dusk", `${down.toFixed(2)}, then ${e.clock.getHour()} h`);
    e.clock.setSecondsPerDay(100); e.sun.timeOfDay = 0.5; for (let i = 0; i < 250; i++) e.step(0.1); ok("the length of a day is one length", Math.abs(e.clock.getHour() - 18) < 0.01 && e.clock.getStats().secondsPerDay === 100, `a quarter of 100 seconds takes noon to ${e.clock.getHour().toFixed(2)} h`);
    e.clock.pause(); ok("pausing one pauses the other", e.sun._paused === true && e.clock.getStats().paused); e.clock.resume(); ok("...and so does going on", e.sun._paused === false && !e.clock.getStats().paused);
    e.game._lastLevel = { time_of_day: "midnight" }; for (let i = 0; i < 900; i++) e.step(0.1); const held = e.clock.getHour(), dark = e.sun.sunDir[1], age = e.sun._stateAge + e.sun._nextStateChange; e.clock.setHour(3); e.step(0.1); const moved = e.clock.getHour();
    e.game._lastLevel = { name: "a level that names no hour" }; for (let i = 0; i < 50; i++) e.step(0.1);
    ok("a level can hold the hour: the sun stands still for it, can still be set by hand, and goes on when the next level lets go", held === 0 && dark < -0.99 && age > 0 && moved === 3 && e.clock.getHour() > 3.5 && e.clock.getStats().pinnedHour === null, `held at ${held}, set to ${moved}, then ${e.clock.getHour().toFixed(2)} h`);
}

console.log("\n3. who tints, and how it reaches the picture");
{
    for (const k of Object.keys(PictureTint.list())) PictureTint.set(k, null); const none = PictureTint.current(); PictureTint.set("a", TINT.night); const one = PictureTint.current(); PictureTint.set("a", [...TINT.night]); const same = PictureTint.current(); PictureTint.set("b", NO_TINT); PictureTint.set("c", null);
    ok("setting the same tint again, or none, hands back the same array: the frame loop sees that nothing changed", none === NO_TINT && one !== none && same === one && PictureTint.current() === one);
    PictureTint.set("b", TINT.rain); const two = PictureTint.current(), both = tintColor([1, 1, 1], [two[0], two[1], two[2], 0]), by = [0, 1, 2].map((i) => (1 - TINT.night[i]) * (1 - TINT.rain[i])); PictureTint.set("a", null); PictureTint.set("b", null);
    ok("two tints take from what the other leaves, and taking both away leaves none", both.every((v, i) => Math.abs(v - by[i]) < 1e-12) && PictureTint.current() === NO_TINT);
    const swim = new SwimMode({ camera: { position: {}, _gravity: 0 }, ollamaLevelGen: null }); swim._saved = {}; swim._enterSubmergedPhysics(); const wet = PictureTint.get("submerged"); swim._exitWater(); ok("going under water tints the picture, and coming out ends it", wet && wet.every((v, i) => v === TINT.underwater[i]) && PictureTint.get("submerged") === null);
    const main = codeOnly(mainText());
    ok("the engine gives this clock the sun, and hands the tint to the last draw of the frame", /new DayNightCycle\(\{ sun: weatherSystem, ollamaLevelGen \}\)/.test(main) && /bloomPass\.tintAway = PictureTint\.current\(\)/.test(main));
}
console.log(`\npictureTint-selfcheck: ${fails ? fails + " FAILURE(S)" : "all checks pass"}`);
process.exit(fails ? 1 : 0);
