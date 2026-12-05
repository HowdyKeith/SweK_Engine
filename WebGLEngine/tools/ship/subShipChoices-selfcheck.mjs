// WebGLEngine/tools/ship/subShipChoices-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subShipChoices-selfcheck.mjs      (about a minute: sub-vs-ship3d.html in headless Chromium)
//
// EVERY AI CHOICE THE GAME MAKES, AND WHAT DECIDED IT, IN ONE TABLE (Keith, 2026-12-02: "one combined check for the game's AI choices"). sub-vs-ship3d.html picks the
// AI the player meets from about a dozen verdicts; each was held by a row somewhere in three page checks. Here, one row a choice: the page is opened as a player
// would open it (?play=, ?diff=, ?escort=, ?helm=), what it set up is read back (the sub, the ship's helm and numbers, the escorts), and it must be the choice the
// table names -- and every study the table cites must still read as the choice needs it (credited, or not credited where the choice is to keep what was).
// A study read again, or a page edit, that moves a choice off its verdict is red here, with the study named.
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, HEADLESS_SHELL, WEBGL_DEFAULT_ARGS } from "./playwrightResolve.mjs";

const require = createRequire(import.meta.url), { chromium } = resolvePlaywright(require), ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), HERE = path.join(ENG, "tools", "ship");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("subShipChoices-selfcheck -- every AI choice the game makes, and what decided it\n");
const reading = (study) => JSON.parse(fs.readFileSync(path.join(HERE, study + ".reading.json"), "utf8"));
const creditedOf = (study, fight) => { const r = reading(study); return fight ? r[fight].credited === true : r.credited === true; };
const H = await import("../../brain/shipHelm.mjs"), TS = await import("../../brain/subShipTrainedSub.mjs");
const HARD = JSON.stringify({ ...H.HEDGEHOG_CREDITED, kgun: true });
// THE TABLE: [what the player does, the page's query, what must be set up, the studies that decided it as [study, fight, credited?]]
export const CHOICES = Object.freeze([
    ["as the sub, easy: a zigzagging ship", "play=sub&diff=easy", (g) => g.helm === "zigzag" && !g.numbers, []],
    ["as the sub, normal: the hunter", "play=sub&diff=normal", (g) => g.helm === "hunter" && !g.numbers, []],
    ["as the sub, hard: the hedgehog ship with the credited numbers and the K-gun, and a mate sailing 200 m ahead and 125 m off", "play=sub&diff=hard", (g) => g.helm === "hedgehog" && g.numbers === HARD && g.escorts === '[["hedgehog","corvette",true,200,125]]',
        [["takeSubShipArmsRace4", "A", true], ["takeSubShipKgun", "A", true], ["takeSubShipPair", null, true], ["takeSubShipPoolShip", null, false], ["takeSubShipRound6Ship", null, false], ["takeSubShipMate", null, false], ["takeSubShipArmsRace6", "A", false], ["takeSubShipMateStation", "A", true], ["takeSubShipMateStation", "B", true],
            ["takeSubShipMateAbeam", null, false], ["takeSubShipMateNear", null, false], ["takeSubShipMateFar", null, false], ["takeSubShipMateClose", null, true], ["takeSubShipMateCloser", null, false], ["takeSubShipMateShort", null, true], ["takeSubShipMateTight", null, false], ["takeSubShipMateShorter", null, false], ["takeSubShipMateMid", null, true]]],   // (2026-12-05) where ahead: 200 m on, 150 m off
    ["as the ship, easy: the plain sub", "play=ship&diff=easy", (g) => g.sub === "plain", []],
    ["as the ship, normal: the attacker", "play=ship&diff=normal", (g) => g.sub === "attacker", [["takeSubShipAttacker", "A", true]]],
    ["as the ship, hard: the wary sub", "play=ship&diff=hard", (g) => g.sub === "wary", [["takeSubShipAttacker", "B", false], ["takeSubShipArmsRace5", "B", false]]],
    ["watching, no escort and no sub named: the trained sub, which is the third co-training's", "pause=1", (g) => g.sub === "trained" && g.trainedIs === "co3", [["takeSubShipArmsRace5", "A", true], ["takeSubShipArmsRace6", "B", false]]],
    ["watching, one escort and no sub named: the attacker", "escort=corvette", (g) => g.sub === "attacker", [["takeSubShipConvoyAttacker", null, true], ["takeSubShipConvoySub", null, false]]],
    ["watching, a screen and no sub named: the hedgehog-screen sub", "escort=screen", (g) => g.sub === "hh-raider", [["takeSubShipScreenRaid", null, true], ["takeSubShipConvoySub", null, false], ["takeSubShipHhSub", null, false], ["takeSubShipHhSub2", null, true]]],
    ["watching, the hedgehog screen and no sub named: the hedgehog-screen sub", "escort=screen-hh", (g) => g.sub === "hh-raider", [["takeSubShipHhSub2", null, true]]],
    ["the hedgehog helm picked by hand throws the K-gun", "helm=hedgehog&sub=plain", (g) => g.helm === "hedgehog" && g.numbers === '{"kgun":true}', [["takeSubShipKgun", "B", true]]],
    ["the hedgehog screen's corvettes throw the K-gun", "escort=screen-hh&sub=plain", (g) => g.escorts === '[["hedgehog","corvette",true,150,150],["hedgehog","corvette",true,-150,150]]', [["takeSubShipKgun", "B", true]]],
    ["the pair's mate is the default mate, not the trained one, and starts ahead", "mission=huntHider", (g) => g.escorts === '[["hedgehog","corvette",true,250,250]]' && g.mateNumbers === "default", [["takeSubShipMate", null, false], ["takeSubShipHider", null, true], ["takeSubShipPairStation", "A", false], ["takeSubShipPairStation", "B", true]]],
    // (2026-12-04) TODAY'S CHALLENGE: the day picks the mission, the seed and, on a lone hunt, sometimes a mate -- the same choices, reached by the day
    ["the daily on a hunt-the-attacker day (2026-12-01): the attacker, you alone, the day's seed", "mission=daily&daily=2026-12-01", (g) => g.daily === "2026-12-01" && g.mission === "huntAttacker" && g.you === "ship" && g.sub === "attacker" && g.escort === "none" && g.escorts === "[]" && g.seed === 2, [["takeSubShipAttacker", "A", true]]],
    ["the daily with a mate (2026-12-12): the attacker hunted as a pair, your mate the default mate, starting ahead", "mission=daily&daily=2026-12-12", (g) => g.mission === "huntAttacker" && g.sub === "attacker" && g.escort === "pair" && g.escorts === '[["hedgehog","corvette",true,250,250]]' && g.mateNumbers === "default" && g.seed === 5,
        [["takeSubShipPair", null, true], ["takeSubShipPairStation", "B", true], ["takeSubShipMate", null, false]]],
    ["the daily on a hedgehog-screen day (2026-12-05): you the sub, the freighter screened by two hedgehog corvettes with the K-gun", "mission=daily&daily=2026-12-05", (g) => g.mission === "hedgehogScreen" && g.you === "sub" && g.escorts === '[["hedgehog","corvette",true,150,150],["hedgehog","corvette",true,-150,150]]' && g.seed === 4, [["takeSubShipKgun", "B", true]]],
    // (2026-12-04) THE FOLLOW CAMERA: on your ship unless you pick your mate
    ["the camera follows your ship by default, in the pair too", "mission=huntHider", (g) => g.follow === "you", [], "2026-12-02"],
    ["?follow=mate follows your mate", "mission=huntHider&follow=mate", (g) => g.follow === "mate", [], "2026-12-02"]]);

const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json" };
const srv = http.createServer((q, r) => { const f = path.join(ENG, decodeURIComponent(q.url.split("?")[0])); if (f.startsWith(ENG) && fs.existsSync(f) && fs.statSync(f).isFile()) { r.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" }); return r.end(fs.readFileSync(f)); } r.writeHead(404); r.end(); });
await new Promise((res) => srv.listen(0, "127.0.0.1", res));
const browser = await chromium.launch({ args: [...WEBGL_DEFAULT_ARGS], ...(HEADLESS_SHELL ? { executablePath: HEADLESS_SHELL } : {}) });
const co3 = JSON.stringify(TS.CO3_THETA);
for (const [what, query, want, studies, designed = "2026-11-29"] of CHOICES) {
    const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    await pg.goto(`http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html?${query}${query.includes("pause") ? "" : "&pause=1"}`); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    const g = await pg.evaluate(async () => { const h = window.__subShip, s = h.state, sc = h.run.sc, TSm = await import("/brain/subShipTrainedSub.mjs");
        return { sub: s.sub, helm: s.helm, numbers: s.helmNumbers ? JSON.stringify(s.helmNumbers) : null, escorts: JSON.stringify((sc.escorts || (sc.escort ? [sc.escort] : [])).map((e) => [e.helm, e.cls, !!(e.opts && e.opts.kgun), e.station[0], Math.abs(e.station[1])])),
            mateNumbers: sc.escorts && sc.escorts[0] && sc.escorts[0].opts && Object.keys(sc.escorts[0].opts).length === 1 ? "default" : "other", trainedIs: JSON.stringify(TSm.CO3_THETA), daily: s.daily, mission: s.mission, you: s.you, escort: s.escort, mate: s.mate, seed: s.seed, follow: s.follow }; });
    await pg.close();
    g.trainedIs = g.trainedIs === co3 ? "co3" : "other";
    const bad = studies.filter(([st, fight, cr]) => creditedOf(st, fight) !== cr).map(([st, fight, cr]) => `${st}${fight ? " " + fight : ""} should read ${cr ? "credited" : "not credited"}`);
    ok(`!! ${what.toUpperCase()}${studies.length ? ` (${studies.map(([st, f, cr]) => `${st.replace("takeSubShip", "")}${f ? " " + f : ""}${cr ? "" : " not"}`).join(", ")})` : ` (a design choice, ${designed})`}`, want(g) && bad.length === 0 && errs.length === 0, bad.join("; ") || JSON.stringify(g).slice(0, 160));
}
await browser.close(); srv.close();
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-12-02): 5 mutants, all RED -- the hard ship without its mate; normal as the ship facing the knuckle; the convoy's default sub the raider
// (two rows red); the hand-picked hedgehog without the K-gun; the pair study's reading flipped to not credited.
// SABOTAGE LOG (2026-12-04, today's challenge and the follow camera): 6 mutants, all RED -- the daily never with a mate; the daily's mate astern; the daily's
// seed ignored (3 red); the daily without the attacker hunt (3 red: every day's mission moves); the camera on the mate by default; ?follow= ignored.
// SABOTAGE LOG (2026-12-05, the hard mate 150 m off): 2 mutants, both RED -- HARD_MATE_AT back at [250, 250]; the hard game giving its mate the station kind's
//   [250, 250] instead of HARD_MATE_AT (the hard-as-the-sub row).
