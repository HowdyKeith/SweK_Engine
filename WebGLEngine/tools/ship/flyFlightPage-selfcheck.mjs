// WebGLEngine/tools/ship/flyFlightPage-selfcheck.mjs -- 2026-12-29 -- THE PAGE WHERE THE FLYING FLY CAN BE WATCHED (rain-garden-flight.html, ui/flyFlightView.mjs). Its words and its map, then the page itself on a bridge of its own: it opens, draws, and its fly is where the registered flight of that garden has it.
// NOT MEASURED here: how fast it runs on a real card (drawn by the processor here, at about 1% of real speed), a whole flight on the page, and how it looks to a person.
"use strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } from "./playwrightResolve.mjs";
import { startBridge } from "./pageOpen.mjs";
import { NOSES, createSurger, SURGE } from "../../brain/flySurge.mjs";
import { layOut } from "../../brain/flySurgeRuns.mjs";
import { gardenFor, keyValues, makeFlightKit, FLIGHT_RUNS } from "../../brain/flyFlightRuns.mjs";
import { FLOWN, saysOf, tallyOf, toMap } from "../../ui/flyFlightView.mjs";
let fails = 0; const ok = (n, c, d = "") => { console.log(`${c ? "  PASS  " : "  FAIL  "}${n}${d ? "  -- " + d : ""}`); if (!c) fails++; }, ENG = fileURLToPath(new URL("../../", import.meta.url));
console.log("1. The words and the map");
ok("every fly on the list is one that can fly", FLOWN.length >= 2 && FLOWN.every(([id, name]) => NOSES[id] && name));
const src = fs.readFileSync(ENG + "brain/flySurge.mjs", "utf8"), modes = [...new Set([...src.matchAll(/S\.mode = "(\w+)"|mode: "(\w+)"/g)].map((m) => m[1] || m[2]))], says = modes.map((mode) => saysOf({ mode, met: 1 }));
ok("every way it can be flying has its own words", modes.length >= 5 && says.every(Boolean) && new Set(says).size === modes.length - (modes.includes("look") && modes.includes("cast") ? 0 : 1), modes.join(", ")); ok("a search before it has smelt anything is not a lost scent", saysOf({ mode: "cast", met: 0 }) !== saysOf({ mode: "cast", met: 2 }));
ok("the three ends of a flight are told apart", new Set(["found", "touched", "lost"].map((how) => saysOf({}, { how, t: 12.34 }))).size === 3 && /12\.3 seconds/.test(saysOf({}, { how: "found", t: 12.34 })));
const [a, b] = [FLOWN[0], FLOWN[1]], t = tallyOf([{ fly: a[0], how: "found" }, { fly: a[0], how: "touched" }, { fly: b[0], how: "lost" }]); ok("the tally counts each fly by itself", t.includes(`${a[1]}: 2 flights, found the flower in 1, flew into the birch in 1.`) && t.includes(`${b[1]}: 1 flight, found the flower in 0`) && t.includes("lost its way in 1"), t); ok("...and says so when there is none", /No flight/.test(tallyOf([])));
const p = toMap(60, -20), q = toMap.back(p.x, p.y); ok("the map goes there and back, with the wind blowing down it", Math.abs(q.x - 60) < 1e-9 && Math.abs(q.y + 20) < 1e-9 && toMap(100, 0).y > toMap(0, 0).y); ok("...and the whole flight is on it", [[SURGE.off, 60], [SURGE.off, -60], [-20, 0]].every(([x, y]) => { const m = toMap(x, y); return m.x > 0 && m.x < 752 && m.y > 0 && m.y < 640; }));
console.log("2. The page");
const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL); if (skip) { console.log("  the page is NOT opened: " + skip); console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0); }
const { PRESENT_ARGS } = await import("./presentArgs.mjs"), bridge = await startBridge(ENG), errors = []; let browser = null;
try {
    browser = await chromium.launch({ executablePath: HEADLESS_SHELL, args: [...PRESENT_ARGS] }); const page = await (await browser.newContext({ viewport: { width: 390, height: 700 } })).newPage(); page.on("pageerror", (e) => errors.push(e.message)); const seed = 10036;
    await page.goto(`${bridge.base}/rain-garden-flight.html?seed=${seed}&fly=${b[0]}`, { waitUntil: "domcontentloaded", timeout: 60000 }); await page.waitForFunction(() => (window.flyFlight && window.flyFlight.k >= 8) || document.getElementById("stop").textContent, null, { timeout: 90000, polling: 200 });
    const got = await page.evaluate(() => ({ why: document.getElementById("stop").textContent, f: window.flyFlight, wide: document.documentElement.scrollWidth, says: document.getElementById("doing").textContent, small: [...document.querySelectorAll("main button, main select")].filter((e) => e.getBoundingClientRect().height < 44).length })); ok("it opens and flies, with nothing in the way", !got.why && !errors.length && got.f?.k >= 8, got.why || errors.join("; ") || `${got.f.k} steps`);
    const kit = makeFlightKit({ lattice: JSON.parse(fs.readFileSync(ENG + "brain/flyLatticeCalibration48Run.json", "utf8")) }), g = gardenFor(kit, { seed, tree: true, rate: 0 }, keyValues(kit), { ...FLIGHT_RUNS, wind: SURGE.wind }), at = layOut(seed, g.state.tree), f = createSurger({ ...at, nose: b[0] }); for (let k = 0; k < got.f.k; k++) f.step({ t: (k + 1) * 0.01 });
    ok("its fly is where that garden's registered flight has it", got.f.seed === seed && got.f.fly === b[0] && Math.hypot(got.f.x - f.S.x, got.f.y - f.S.y) < 1e-9, `${got.f.x.toFixed(3)}, ${got.f.y.toFixed(3)}`); ok("...with the flower, the way the wind blows and how hard as in that flight", JSON.stringify([got.f.flower, got.f.toward, got.f.wind]) === JSON.stringify([at.source, at.toward, SURGE.wind]), `${got.f.wind} m/s`); ok("it fits a phone, with buttons a thumb can hit", got.wide <= 390 && got.small === 0, `${got.wide} wide`); ok("it says what the fly is doing", /^It /.test(got.says), got.says);
    await page.click("#next"); await page.waitForFunction((s) => (window.flyFlight && window.flyFlight.seed === s + 1 && window.flyFlight.k >= 1) || document.getElementById("stop").textContent, seed, { timeout: 60000, polling: 200 }); ok("Another garden is another one", await page.evaluate((s) => window.flyFlight.seed === s + 1 && !document.getElementById("stop").textContent, seed));
} catch (e) { ok("the page can be driven", false, String(e.message).slice(0, 300)); } finally { await browser?.close(); await bridge.stop(); }
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
