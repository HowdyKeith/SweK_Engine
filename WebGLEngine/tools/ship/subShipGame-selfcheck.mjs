// WebGLEngine/tools/ship/subShipGame-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subShipGame-selfcheck.mjs      (about three minutes: sub-vs-ship3d.html in headless Chromium)
//
// THE SUB-VERSUS-SHIP GAME'S LATER FEATURES, HELD (sub-vs-ship3d.html). Split out of tools/ship/subShipView-selfcheck.mjs on 2026-12-01 (Keith: "split its newer
// sections into their own check"), where they were sections 17-19; the rows are as they were there.
//   1  THE TUTORIAL, THE SCORES, THE TOUCH CONTROLS          (was 17)
//   2  THE PAIR AGAINST THE HIDER, THE SHIP'S TUTORIAL, HOW A BEST WAS WON, A PHONE'S SCREEN   (was 18)
//   3  WHERE THE MATE SAILS, AND WHO SANK THE SUB, HARD WITH A MATE   (was 19)
//   4  YOUR MATE'S FIXES ON YOUR SONAR, THE PAIR MISSION'S TIP, THE CAMPAIGN'S SUMMARY   (2026-12-01)
//   5  FOLLOW YOUR MATE, HUNT THE ATTACKER, THE PAIR'S TUTORIAL   (2026-12-02)
//   6  THE DAILY CHALLENGE WITH A MATE, WHAT CHANGED, YOUR MATE'S FIXES IN A REPLAY   (2026-12-02)
//   7  PRACTISE AGAINST THIS OPPONENT, THE MATE IN THE SCORES, WHAT CHANGED FROM THE READINGS   (2026-12-02)
//   8  NOTHING COVERS WHAT YOU PRESS: the note, the end screen   (2026-12-02)
//   9  TAKE OVER A REPLAY, THE SCORES BY MISSION, YOUR MATE'S FIX HEARD   (2026-12-02)
//  10  RACE FROM HERE, YOUR BEST RUN TO WATCH AGAIN   (2026-12-04)
//  11  THE RACE SCORED AS IT GOES, SHARE YOUR BEST   (2026-12-04)
//  12  THE LEAD AS A BAR, SHARE AS A RACE   (2026-12-04)
//  13  THE RACE'S END AS A BAR, THE RACES KEPT BESIDE THE BEST   (2026-12-04)
//  14  REMATCH THE GHOST, THE RACES IN THE CAMPAIGN'S SUMMARY   (2026-12-04)
//  15  YOUR BEST RACE WIN, THE GHOST'S PATH ON THE SONAR   (2026-12-04)
//  16  YOUR MATE'S EXPERIMENTAL HELM, WHOSE RUN YOU RACE, THE GHOST'S PATH AS A SETTING AND A TRAIL   (2026-12-04)
//  17  YOUR MATE'S MAP, RACES AGAINST FRIENDS, THE TRAIL'S LENGTH   (2026-12-04)
//  18  THE FAINT HOLD NOT CREDITED, WHAT YOUR MATE DID, WHAT IT CHASES, YOUR FRIENDS EXPORTED AND IMPORTED   (2026-12-04)
//  19  THE AGREE HOLD FOR YOUR MATE, YOUR MATE'S GAME AS A TIMELINE AND A REPLAY, YOUR FRIENDS AS A LINK   (2026-12-04)
//  20  WHAT YOUR MATE CHASED IN A REPLAY, THE TOUR OF YOUR MATE'S GAME, ONE FRIEND'S LATEST RACE AS A SHORT LINK   (2026-12-04)
//  21  THE SEA'S DETAIL: LIGHT ON A SOFTWARE RENDERER, FULL OR LIGHT BY CHOICE, AND WHAT IT SAVES   (2026-12-04)
//  22  YOUR MATE'S STATION IN A REPLAY, A FRIEND'S LINK INTO THE RACE, MEASURE MY FRAME RATE, THE LIGHT SEA'S TWO TIERS   (2026-12-04)
//  23  THE SEA'S TIERS BLENDED, THE SEA OFFER AFTER A SLOW GAME, YOUR TALLY AGAINST A FRIEND ON THE END SCREEN   (2026-12-05)
//  24  YOUR FRIENDS IN ORDER OF YOUR RECORD, THE FINE SEA GROWN ON A FAST COMPUTER, THE KEPT MEASUREMENT IN THE SETTINGS   (2026-12-05)
//  25  THE HARD MATE'S STATION AT THE START, ONLY THE FRIENDS WHO BEAT YOU LAST TIME, THE FINE SEA SHOWN BOTH WAYS   (2026-12-05)
//  26  WHERE YOUR MATE KEPT STATION, THE FRIENDS FILTER BY MISSION   (2026-12-05)
//  27  THE ENEMY MATE ON THE HARD END SCREEN, EACH FRIEND'S MISSION BESIDE THEIR NAME, L FOR YOUR FRIENDS   (2026-12-05)
//  28  THE ENEMY MATE'S GAME AS A STRIP, THE MISSION ON YOUR TALLY, THE KEYS THAT STAY THE SAME   (2026-12-05)
//  29  WATCH THE ENEMY MATE'S GAME, WHAT "WON BY" MEANS, ESC CLOSES THE DIALOG BEFORE THE END SCREEN   (2026-12-05)
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, HEADLESS_SHELL, WEBGL_DEFAULT_ARGS } from "./playwrightResolve.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as EVA from "../../brain/subChargeEvasion.mjs";
import { MEASURED_FAINT_FIGHT } from "./shipHelmReactFight.mjs";

const require = createRequire(import.meta.url), { chromium } = resolvePlaywright(require), ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const section = async (fn) => { try { await fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n")[1]); } };
console.log("subShipGame-selfcheck -- sub-vs-ship3d.html: the game's later features\n");
const nodeDuel = (cls, helm, seed) => D.duel({ tactics: TA.makeTactician(), pilot: AS.pilot() }, D.scenario(seed, { cls, helm }));

const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json" };
const srv = http.createServer((q, r) => {
    const f = path.join(ENG, decodeURIComponent(q.url.split("?")[0])); if (f.startsWith(ENG) && fs.existsSync(f) && fs.statSync(f).isFile()) { r.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" }); return r.end(fs.readFileSync(f)); }
    r.writeHead(404); r.end();
});
await new Promise((res) => srv.listen(0, "127.0.0.1", res));
const browser = await chromium.launch({ args: [...WEBGL_DEFAULT_ARGS], ...(HEADLESS_SHELL ? { executablePath: HEADLESS_SHELL } : {}) });

console.log("1. THE TUTORIAL, THE SCORES, THE TOUCH CONTROLS (2026-11-30)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url, opts = {}) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1, ...opts }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    const tut = (pg) => pg.evaluate(() => ({ now: document.getElementById("tutor").dataset.now, hidden: document.getElementById("tutor").hidden, done: (window.__subShip.tutor || { done: [] }).done.slice(), text: document.getElementById("tutor").textContent }));
    // the tutorial: the sub against a zigzagging freighter, its steps ticked off one by one by the player's own keys
    const A = await newPage(`${base}?mission=tutorial&pause=1`), seen = [];
    const set = await A.pg.evaluate(() => { const s = window.__subShip.state; return { you: s.you, cls: s.cls, helm: s.helm, escort: s.escort }; }); seen.push((await tut(A.pg)).now);
    for (const k of ["d", "s", "e"]) { await A.pg.keyboard.down(k); await A.pg.evaluate(() => window.__subShip.advance(1)); await A.pg.keyboard.up(k); seen.push((await tut(A.pg)).now); }
    for (const k of ["p", " "]) { await A.pg.keyboard.press(k); await A.pg.evaluate(() => window.__subShip.advance(1)); seen.push((await tut(A.pg)).now); }
    const t1 = await tut(A.pg), sink = await A.pg.evaluate(() => ({ won: window.__subShip.tutorOf([], { winner: "sub" }).done.includes("sink"), lost: window.__subShip.tutorOf([], { winner: "ship" }).done.includes("sink") }));
    ok("!! THE TUTORIAL: the sub against a lone zigzagging freighter; turn, depth, speed, ping and fire each ticked off by its own key, in order; the last step is the freighter sunk",
        set.you === "sub" && set.cls === "freighter" && set.helm === "zigzag" && set.escort === "none" && !t1.hidden && JSON.stringify(seen) === JSON.stringify(["turn", "depth", "speed", "ping", "fire", "sink"]) && sink.won && !sink.lost && /Turn: hold D or A|Turn: hold A or D/.test(t1.text) && A.errs.length === 0, JSON.stringify({ seen, set }));
    // the same steps at the same times in its replay: the steps are read off the recorded looks
    await A.pg.evaluate(() => window.__subShip.advance(500)); const url = await A.pg.evaluate(() => window.__subShip.replayUrl), live = (await tut(A.pg)).done; await A.pg.close();
    const R = await newPage(url.replace(/^http:\/\/[^/]+/, `http://127.0.0.1:${srv.address().port}`).replace("#", "?pause=1#")); const early = await R.pg.evaluate(() => { const h = window.__subShip; h.at(0.5); return (h.tutor || { done: [] }).done.length; }); await R.pg.evaluate(() => { const h = window.__subShip; h.at(h.run.seconds); }); const replayed = (await tut(R.pg)).done; await R.pg.close();
    ok("!! ITS REPLAY TICKS THE SAME STEPS, BY THE TIME SHOWN (read off the recorded keys, not the keyboard): none at the start, all of the live game's at the end", !!url && early === 0 && replayed.length >= 5 && JSON.stringify(replayed) === JSON.stringify(live) && R.errs.length === 0, JSON.stringify({ live, replayed, early }));
    const F = await newPage(`${base}?play=sub&pause=1`), freeTut = await tut(F.pg); await F.pg.close();
    ok("!! AND NO TUTORIAL ON ANY OTHER MISSION", freeTut.hidden === true);
    // the scores: every best kept here, labelled, the campaign's stage; Escape closes it
    const S = await newPage(`${base}?pause=1`);
    await S.pg.evaluate(() => { localStorage.setItem("subShip.best.hunt.ship.hard", "0.75"); localStorage.setItem("subShip.best.freighter.sub.normal", "1.2"); localStorage.setItem("subShip.best.daily.2026-11-30", "0.5"); localStorage.setItem("subShip.campaign", "2"); localStorage.setItem("unrelated", "9"); });
    await S.pg.click("#scoresBtn"); const sc = await S.pg.evaluate(() => { const el = document.getElementById("scores"); return { hidden: el.hidden, rows: el.dataset.rows, text: el.textContent }; });
    await S.pg.keyboard.press("Escape"); const closed = await S.pg.evaluate(() => document.getElementById("scores").hidden);
    await S.pg.evaluate(() => localStorage.clear()); await S.pg.close();
    ok("!! THE SCORES: every best this browser keeps (and only those), by mission label, side and difficulty, today's challenges by day, the campaign's stage; Escape closes it",
        !sc.hidden && sc.rows === "3" && /hunt the sub\s*ship\s*hard\s*0\.75/.test(sc.text) && /sink the freighter\s*sub\s*normal\s*1\.20/.test(sc.text) && /today's challenge, 2026-11-30/.test(sc.text) && /stage 3 of 7 \(break the screen\)/.test(sc.text) && !/9\.00/.test(sc.text) && closed && S.errs.length === 0, sc.text.replace(/\s+/g, " ").slice(0, 200));
    // the touch controls: the ship's K-gun and charge depth on its own buttons, none of them the sub's; SLOW and FAST for both
    const T = await newPage(`${base}?cls=corvette&seed=2&play=ship&pause=1&touch=1`), shown = (pg) => pg.evaluate(() => [...document.querySelectorAll("#touch button")].filter((b) => !b.hidden).map((b) => b.dataset.k).join(""));
    const shipKeys = await shown(T.pg); await T.pg.evaluate(() => window.__subShip.advance(2));
    const tap = async (k) => { const b = T.pg.locator(`#touch button[data-k="${k}"]`); await b.dispatchEvent("pointerdown"); await T.pg.evaluate(() => window.__subShip.advance(1)); await b.dispatchEvent("pointerup"); };
    const v0 = await T.pg.evaluate(() => window.__subShip.live.want.shipSpeed); await tap("q"); const v1 = await T.pg.evaluate(() => window.__subShip.live.want.shipSpeed);
    await tap("k"); const kg = await T.pg.evaluate(() => window.__subShip.run.events.filter((e) => e.type === "kgun").map((e) => e.side)); await T.pg.close();
    const U = await newPage(`${base}?cls=corvette&seed=2&play=sub&pause=1&touch=1`), subKeys = await shown(U.pg); await U.pg.close();
    ok("!! TOUCH: the ship has SLOW, FAST, the charge depth and both K-guns on buttons (K-gun starboard throws to starboard, SLOW slows it); the sub has SLOW and FAST but none of the ship's",
        ["q", "e", "r", "f", "j", "k", "h"].every((k) => shipKeys.includes(k)) && !shipKeys.includes("w") && v1 < v0 && JSON.stringify(kg) === "[1]" && ["q", "e", "w", "s"].every((k) => subKeys.includes(k)) && !["j", "k", "r", "f", "h"].some((k) => subKeys.includes(k)) && T.errs.length === 0 && U.errs.length === 0, JSON.stringify({ shipKeys, subKeys, v0, v1, kg }));
});
console.log("2. THE PAIR AGAINST THE HIDER, THE SHIP'S TUTORIAL, HOW A BEST WAS WON, A PHONE'S SCREEN (2026-12-01)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url, opts = {}) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1, ...opts }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    // the pair: you a hedgehog corvette, your mate another with the K-gun 250 m AHEAD and abeam (tools/ship/takeSubShipPairStation.mjs), against the hider -- the campaign's last stage; node's duel for it
    const A = await newPage(`${base}?mission=huntHider&seed=3&pause=1`);
    const HM18 = await import("../../brain/shipHelm.mjs"), got = await A.pg.evaluate(() => { const h = window.__subShip, sc = h.run.sc, out = { you: h.state.you, sub: h.state.sub, escorts: (sc.escorts || []).map((e) => ({ helm: e.helm, cls: e.cls, kgun: !!(e.opts && e.opts.kgun), station: [e.station[0], Math.abs(e.station[1])] })), meshes: h.escortMeshes.length, last: h.CAMPAIGN.at(-1) };
        // (added when the hider swapped for the co3 sub came back green) the hider the page FLIES: a watched duel with it, against the hedgehog with the K-gun
        h.pick({ mission: "free", you: "watch", cls: "corvette", helm: "hedgehog", seed: 5, escort: "none", sub: "hider" }); return { ...out, watched: JSON.stringify(h.run.r.events) }; });
    await A.pg.close();
    const scW = D.scenario(5, { cls: "corvette", helm: "hedgehog" }), flown = (mk) => JSON.parse(JSON.stringify(D.duel({ tactics: mk(), pilot: AS.pilot() }, scW, { helm: HM18.makeHelm("hedgehog", { base: scW.ship.heading, kgun: true }) }).events)), sameRun = (a, b) => a.length === b.length && a.every((e, i) => e.tick === b[i].tick && e.type === b[i].type), watched = JSON.parse(got.watched);
    const TS = await import("../../brain/subShipTrainedSub.mjs"), rec1 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "subShipCoTrained.json"), "utf8"));
    ok("!! HUNT THE HIDER, AS A PAIR: you the ship (a hedgehog corvette), the hider (the first co-training's round-2 sub) against you, your mate a hedgehog corvette with the K-gun 250 m ahead and abeam (its default since 2026-12-03), drawn; the campaign's last stage; the hider the page flies is node's (a watched duel, event for event)",
        got.you === "ship" && got.sub === "hider" && JSON.stringify(got.escorts) === JSON.stringify([{ helm: "hedgehog", cls: "corvette", kgun: true, station: [250, 250] }]) && sameRun(watched, flown(TS.makeHider)) && !sameRun(watched, flown(TS.makeCo3Sub)) && got.meshes === 1 && got.last === "huntHider" && JSON.stringify(TS.HIDER_THETA) === JSON.stringify(rec1.pairs[2].sub) && A.errs.length === 0, JSON.stringify({ ...got, watched: watched.length }));
    // the ship's tutorial: its steps ticked off by the ship's own keys, in order
    const T = await newPage(`${base}?mission=tutorialShip&pause=1`), seen = [], now = () => T.pg.evaluate(() => document.getElementById("tutor").dataset.now);
    seen.push(await now());
    for (const k of ["a", "e"]) { await T.pg.keyboard.down(k); await T.pg.evaluate(() => window.__subShip.advance(1)); await T.pg.keyboard.up(k); seen.push(await now()); }
    await T.pg.keyboard.press("p"); await T.pg.evaluate(() => window.__subShip.advance(1)); seen.push(await now());
    await T.pg.keyboard.down("f"); await T.pg.evaluate(() => window.__subShip.advance(1)); await T.pg.keyboard.up("f"); seen.push(await now());
    for (const k of [" ", "h", "k"]) { await T.pg.keyboard.press(k); await T.pg.evaluate(() => window.__subShip.advance(9)); seen.push(await now()); }
    const tset = await T.pg.evaluate(() => ({ you: window.__subShip.state.you, sub: window.__subShip.state.sub, title: document.getElementById("tutor").textContent.slice(0, 40), sink: window.__subShip.tutorOf([], { subFate: "sunk" }, "ship").done.includes("sink") }));
    await T.pg.close();
    ok("!! THE SHIP'S TUTORIAL: you the ship against the plain sub; turn, speed, ping, the charges' depth, a charge, the hedgehog and the K-gun each ticked off by its own key, in order; the last step the sub sunk",
        tset.you === "ship" && tset.sub === "plain" && /as the ship/.test(tset.title) && tset.sink && JSON.stringify(seen) === JSON.stringify(["turn", "speed", "ping", "depth", "drop", "hedgehog", "kgun", "sink"]) && T.errs.length === 0, JSON.stringify({ seen, tset }));
    // how a best was won: the end of a game stores it beside the best, and the scores list shows it
    const H = await newPage(`${base}?mission=hunt&seed=2&pause=1`);
    await H.pg.evaluate(() => localStorage.clear()); await H.pg.evaluate(() => window.__subShip.advance(500));
    const how = await H.pg.evaluate(() => { const h = window.__subShip, r = h.run.r, k = h.bestKey(); return { stored: localStorage.getItem(k.replace("subShip.best.", "subShip.how.")), want: h.howOf(r, "ship"), sunk: r.subFate === "sunk", t: Math.round(r.ticks / 30) }; });
    await H.pg.click("#scoresBtn"); const list = await H.pg.evaluate(() => document.getElementById("scores").textContent); await H.pg.evaluate(() => localStorage.clear()); await H.pg.close();
    ok("!! HOW A BEST WAS WON: the end of the game stores it beside the best (the sub sunk and when, or what was left), and the scores list shows it",
        !!how.stored && how.stored === how.want && (how.sunk ? how.stored === `sank the sub at ${how.t} s` : /got away|lost at/.test(how.stored)) && list.includes(how.stored) && H.errs.length === 0, JSON.stringify(how));
    // a phone's screen: the touch controls shown by themselves, each a finger's size, inside the screen, none over another, nothing wider than the screen; a tap fires
    const PHONE = { viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }, P = await newPage(`${base}?cls=corvette&seed=2&play=sub&pause=1`, PHONE);   // an iPhone 13's screen, by hand
    const lay = await P.pg.evaluate(() => { const bs = [...document.querySelectorAll("#touch button")].filter((b) => !b.hidden).map((b) => b.getBoundingClientRect()), W = innerWidth, Hh = innerHeight;
        const over = bs.some((a, i) => bs.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1));
        return { shown: !document.getElementById("touch").hidden, n: bs.length, small: bs.filter((r) => r.width < 44 || r.height < 44).length, outside: bs.filter((r) => r.left < 0 || r.right > W || r.top < 0 || r.bottom > Hh).length, over, wide: document.documentElement.scrollWidth > W + 1, W }; });
    const f0 = await P.pg.evaluate(() => window.__subShip.run.events.filter((e) => e.type === "fire").length);
    await P.pg.tap('#touch button[data-k=" "]'); await P.pg.evaluate(() => window.__subShip.advance(1)); const f1 = await P.pg.evaluate(() => window.__subShip.run.events.filter((e) => e.type === "fire").length);
    await P.pg.close();
    ok("!! A PHONE'S SCREEN (390 x 664, touch, an iPhone 13's): the touch controls shown by themselves, every button at least 44 px, inside the screen, none over another, the page no wider than the screen; a tap on FIRE fires one torpedo",
        lay.shown && lay.n >= 7 && lay.small === 0 && lay.outside === 0 && !lay.over && !lay.wide && f1 - f0 === 1 && P.errs.length === 0, JSON.stringify({ ...lay, fired: f1 - f0 }));
});
console.log("3. WHERE THE MATE SAILS, AND WHO SANK THE SUB (2026-12-01)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    // the mate's station, as picked: astern, abeam, ahead (ahead-or-astern kept; abeam on the sub's side); the picker and ?mate= agree; a replay link carries it
    const A = await newPage(`${base}?mission=huntHider&mate=abeam&seed=3&pause=1`);   // abeam: not the default (ahead), so ?mate= is what sets it
    const st = await A.pg.evaluate(() => { const h = window.__subShip, out = { url: [h.state.mate, document.getElementById("mate").value, h.run.sc.escorts[0].station[0]] };
        for (const m of ["astern", "abeam", "ahead"]) { h.pick({ mate: m }); out[m] = [h.run.sc.escorts[0].station[0], Math.abs(h.run.sc.escorts[0].station[1])]; } return out; });
    await A.pg.evaluate(() => window.__subShip.advance(500)); const link = await A.pg.evaluate(() => window.__subShip.replayUrl); await A.pg.close();
    ok("!! WHERE THE MATE SAILS: ?mate= and the picker set its station -- astern 250 m back, abeam 300 m off, ahead 250 m on -- and a replay link carries it",
        JSON.stringify(st.url) === '["abeam","abeam",0]' && JSON.stringify(st.astern) === "[-250,250]" && JSON.stringify(st.abeam) === "[0,300]" && JSON.stringify(st.ahead) === "[250,250]" && /[#&]mate=ahead/.test(link || "") && A.errs.length === 0, JSON.stringify({ ...st, link: !!link }));
    // who sank the sub: the end screen names the ship whose charge or bomb it was (the loss event's `by`) -- played with the player idle until the mate sinks one
    const B = await newPage(`${base}?mission=huntHider&mate=ahead&seed=1&pause=1`);
    const seen = await B.pg.evaluate(() => { const h = window.__subShip; for (let seed = 1; seed <= 8; seed++) { h.pick({ mission: "huntHider", sub: "plain", mate: "ahead", seed }); h.advance(500);
        const loss = h.run.events.find((e) => e.type === "loss" && e.who === "sub"); if (loss) { const el = document.getElementById("sunkBy"); return { seed, by: loss.by, shown: el ? el.textContent : null, word: h.sunkBy(h.run.events) }; } } return null; });
    const pure = await B.pg.evaluate(() => { const h = window.__subShip, D2 = 2; return [h.sunkBy([{ type: "loss", who: "sub", by: D2 }], "ship", "pair"), h.sunkBy([{ type: "loss", who: "sub", by: D2 + 1 }], "ship", "pair"), h.sunkBy([{ type: "loss", who: "sub", by: D2 + 2 }], "sub", "screen"), h.sunkBy([{ type: "loss", who: "ship" }], "ship", "pair")]; });
    await B.pg.close();
    ok("!! WHO SANK THE SUB: the end screen names it from the loss event -- your ship, your mate (as the ship in a pair), an escort by number; nothing when the sub was not sunk",
        !!seen && seen.shown === `the sub was sunk by ${seen.word}` && (seen.by === 2 ? seen.word === "your ship" : seen.word === "your mate") && JSON.stringify(pure) === JSON.stringify(["your ship", "your mate", "escort 2", null]) && B.errs.length === 0, JSON.stringify({ seen, pure }));
    // hard as the sub against the hedgehog: the hard ship and a mate (tools/ship/takeSubShipPair.mjs, credited); normal and an escort named: none added
    const Hd = await newPage(`${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&diff=hard&pause=1`);
    const hp = await Hd.pg.evaluate(() => { const h = window.__subShip, m = (sc) => (sc.escorts || []).map((e) => [e.helm, e.cls, !!(e.opts && e.opts.kgun), e.station[0], Math.abs(e.station[1])]); const out = { hard: m(h.run.sc), meshes: h.escortMeshes.length, numbers: !!h.state.helmNumbers };
        h.pick({ diff: "normal", helm: "hedgehog" }); out.normal = m(h.run.sc); h.pick({ diff: "hard", helm: "hedgehog", escort: "screen" }); out.screen = m(h.run.sc).length; return out; });
    await Hd.pg.close();
    ok("!! HARD, AS THE SUB, AGAINST THE HEDGEHOG: the hard ship and its MATE (a hedgehog corvette with the K-gun, 200 m AHEAD and 125 m off -- tools/ship/takeSubShipMateStation.mjs, then takeSubShipMateClose.mjs, takeSubShipMateShort.mjs and takeSubShipMateMid.mjs -- drawn); normal has none; an escort named keeps its own",
        JSON.stringify(hp.hard) === '[["hedgehog","corvette",true,200,125]]' && hp.meshes === 1 && hp.numbers && JSON.stringify(hp.normal) === "[]" && hp.screen === 2 && Hd.errs.length === 0, JSON.stringify(hp));
    // the loss event's `by` is the ship whose weapon it was: node's duel, a charge by the lead alone, and the mate's in a pair
    const TA2 = await import("../../brain/subTactics.mjs"), HM2 = await import("../../brain/shipHelm.mjs");
    const one = D.duel({ tactics: TA2.makeTactician(), pilot: AS.pilot() }, D.scenario(1, { cls: "corvette", helm: "hunter" })), l1 = one.events.find((e) => e.type === "loss" && e.who === "sub");
    ok("!! THE DUEL SAYS WHOSE WEAPON SANK THE SUB (brain/subShipDuel.mjs): a lone hunter's kill is the ship's (id 2)", !!l1 && l1.by === D.SHIP_ID, JSON.stringify(l1));
});
console.log("4. YOUR MATE'S FIXES ON YOUR SONAR, THE PAIR MISSION'S TIP, THE CAMPAIGN'S SUMMARY (2026-12-01)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    // the mate's fixes: in the pair, the player's look carries them, and the sonar draws one hollow ring for each; alone, none -- and each is where the mate's echo put the sub
    const A = await newPage(`${base}?mission=huntHider&seed=2&pause=1`);
    const got = await A.pg.evaluate(() => { const h = window.__subShip; let best = null; for (let k = 0; k < 40 && !best; k++) { h.advance(10); const o = h.live.obs; if (o && o.mateFixes && o.mateFixes.length) best = { n: o.mateFixes.length, marks: Number(document.getElementById("sonar").dataset.mateMarks), t: o.t, depthOk: o.mateFixes.every((f) => Number.isFinite(f.x) && Number.isFinite(f.y) && Number.isFinite(f.depth) && o.t - f.t <= 30 && o.t >= f.t) }; } return best; });
    const tip = await A.pg.evaluate(() => ({ now: document.getElementById("tutor").dataset.now, text: document.getElementById("tutor").textContent, hidden: document.getElementById("tutor").hidden }));
    await A.pg.close();
    const B = await newPage(`${base}?cls=corvette&seed=2&play=ship&pause=1`), alone = { fixes: false, echoes: 0 }; for (let k = 0; k < 20; k++) { await B.pg.keyboard.press("p"); const o = await B.pg.evaluate(() => { const h = window.__subShip; let fixes = false, echoes = 0; for (let j = 0; j < 20; j++) { h.advance(0.5); const ob = h.live.obs; fixes ||= !!(ob && ob.mateFixes); echoes += ob && ob.echoes ? ob.echoes.length : 0; } return { fixes, echoes }; }); alone.fixes ||= o.fixes; alone.echoes += o.echoes; }
    // (made stronger when a ship shown its own fixes came back green: the lone player had never pinged) the player pings 20 times and hears echoes -- and is shown no fixes
    Object.assign(alone, await B.pg.evaluate(() => ({ marks: document.getElementById("sonar").dataset.mateMarks, tip: document.getElementById("tutor").hidden }))); await B.pg.close();
    ok("!! YOUR MATE'S FIXES: in the pair your look carries them (each within the last 30 s, a place and a depth) and the sonar draws one hollow ring each; alone, none -- not even your own pings' echoes",
        !!got && got.n > 0 && got.marks === got.n && got.depthOk && alone.fixes === false && alone.echoes > 0 && alone.marks === "0" && A.errs.length + B.errs.length === 0, JSON.stringify({ got, alone }));
    ok("!! THE PAIR MISSION'S TIP: shown (your mate, its fixes on your sonar, the hider's standing off); no tip on a game without one", !tip.hidden && tip.now === "tip" && /mate/.test(tip.text) && /sonar/.test(tip.text) && alone.tip === true, tip.text.slice(0, 90));
    // the duel's fixes are the mate's echoes, placed as its helm places them: node's duel, a pair, the lead's looks
    const HM = await import("../../brain/shipHelm.mjs"), sc = D.scenario(2, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: [-250, 250], opts: { kgun: true } }] });
    const mateHeard = [], leadSaw = []; const mateHelm = HM.makeHelm("hedgehog", { base: sc.escort.heading, station: sc.escort.station, kgun: true });
    D.duel({ tactics: TA.makeTactician(), pilot: AS.pilot() }, sc, { helm: (o) => { if (o.mateFixes) leadSaw.push(...o.mateFixes.map((f) => JSON.stringify(f))); return { heading: o.self.heading, speed: 3 }; }, escortHelm: (o) => { for (const e of o.echoes || []) mateHeard.push(JSON.stringify({ ...HM.datumOf(o.self, e), t: o.t })); return mateHelm(o); } });
    const heard = new Set(mateHeard);
    ok("!! THE FIXES ARE THE MATE'S OWN ECHOES, PLACED AS ITS HELM PLACES THEM (brain/subShipDuel.mjs; node's duel): every fix the lead is shown is one its mate heard", leadSaw.length > 0 && leadSaw.every((f) => heard.has(f)), `${leadSaw.length} shown, ${heard.size} heard`);
    // the attacker (tools/ship/takeSubShipAttacker.mjs A, credited): normal as the ship faces it, and the sub the page flies is the record's (a watched duel against node's)
    const At = await newPage(`${base}?pause=1`);
    const att = await At.pg.evaluate(() => { const h = window.__subShip; h.pick({ you: "ship", diff: "normal" }); const normal = h.state.sub; h.pick({ you: "watch", cls: "corvette", helm: "hedgehog", seed: 1, escort: "none", sub: "attacker" }); return { normal, events: JSON.stringify(h.run.r.events) }; });
    await At.pg.close();
    const TS = await import("../../brain/subShipTrainedSub.mjs"), AR = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "subShipAttacker.json"), "utf8")), sc1 = D.scenario(1, { cls: "corvette", helm: "hedgehog" });
    const runOf = (th) => D.duel({ tactics: TS.makeSub(th), pilot: AS.pilot() }, sc1, { helm: HM.makeHelm("hedgehog", { base: sc1.ship.heading, kgun: true }) }).events.map((e) => e.tick + e.type).join(), pageRun = JSON.parse(att.events).map((e) => e.tick + e.type).join();
    ok("!! THE ATTACKER: normal difficulty as the ship faces it; the page flies brain/subShipAttacker.json's numbers (its watched duel is node's, and not the trained sub's)", att.normal === "attacker" && pageRun === runOf(AR.theta) && pageRun !== runOf(TS.TRAINED_THETA) && At.errs.length === 0, att.normal);
    // the campaign's summary: the stage reached the last, the game won, and the end screen lists every stage with its best
    const C = await newPage(`${base}?pause=1`);
    const sum = await C.pg.evaluate(() => { localStorage.setItem("subShip.campaign", "6"); localStorage.setItem("subShip.best.freighter.sub.normal", "0.9"); localStorage.setItem("subShip.best.huntHider.ship.normal", "1.25"); const h = window.__subShip; h.startCampaign(); h.run.r = { ...h.run.r }; return { stage: h.state.campaignStage, mission: h.state.mission }; });
    const won = await C.pg.evaluate(() => { const h = window.__subShip, html = h.campaignSummary(); const d = document.createElement("div"); d.innerHTML = html; const rows = [...d.querySelectorAll("tr")].slice(1).map((tr) => [...tr.children].map((td) => td.textContent)); return rows; });
    await C.pg.evaluate(() => localStorage.clear()); await C.pg.close();
    ok("!! THE CAMPAIGN'S SUMMARY: the last stage is the pair's; the summary lists all seven stages in order, as whom, and each best kept (a dash where none)",
        sum.stage === 6 && sum.mission === "huntHider" && won.length === 7 && won[0][0] === "sink the freighter" && won[0][2] === "0.90" && won[6][0] === "hunt the hider, as a pair" && won[6][1] === "ship" && won[6][2] === "1.25" && won[1][2] === "-" && C.errs.length === 0, JSON.stringify(won));
});
console.log("5. FOLLOW YOUR MATE, HUNT THE ATTACKER, THE PAIR'S TUTORIAL (2026-12-02)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    // follow: the orbit camera looks at the middle of the sub and YOUR ship, or the sub and your MATE's; the game is not restarted by the pick
    const F = await newPage(`${base}?mission=huntHider&seed=3&pause=1`);
    const cam = await F.pg.evaluate(() => { const h = window.__subShip; h.advance(60); const tick = h.live.d.tick, row = h.advance(0), look = () => { const d = new h.camera.position.constructor(); h.camera.getWorldDirection(d); return d; };
        const mid = (s) => ({ x: (row.sub.x + s.x) / 2, z: (row.sub.y + s.y) / 2 }), toward = (m) => { const p = h.camera.position, d = look(), dx = m.x - p.x, dz = m.z - p.z, n = Math.hypot(dx, dz); return (dx * d.x + dz * d.z) / (n * Math.hypot(d.x, d.z)); };
        const you = toward(mid(row.ship)); const sel = document.getElementById("follow"); sel.value = "mate"; sel.dispatchEvent(new Event("change")); h.advance(0); const mate = toward(mid(row.ships[1])), youAfter = toward(mid(row.ship));
        return { you, mate, youAfter, sameGame: h.live.d.tick === tick, follow: h.state.follow }; });
    await F.pg.close();
    ok("!! FOLLOW YOUR MATE: the orbit camera looks at the middle of the sub and your ship, and, picked, at the middle of the sub and your mate; the game goes on (not restarted)",
        cam.you > 0.999 && cam.mate > 0.999 && cam.youAfter < cam.mate && cam.sameGame && cam.follow === "mate" && F.errs.length === 0, JSON.stringify(cam));
    // hunt the attacker: you the ship against it; and the daily challenge has it among its missions (a day that gives it)
    const H = await newPage(`${base}?mission=huntAttacker&pause=1`);
    const ha = await H.pg.evaluate(() => { const h = window.__subShip; let day = null; for (let i = 0; i < 400 && !day; i++) { const d = `2027-${String(1 + (i % 12)).padStart(2, "0")}-${String(1 + (i % 28)).padStart(2, "0")}-${i}`; if (h.dailyOf(d).mission === "huntAttacker") day = d; }
        return { you: h.state.you, sub: h.state.sub, daily: h.DAILY.slice(), day, campaign: h.CAMPAIGN.includes("huntAttacker") }; });
    await H.pg.close();
    ok("!! HUNT THE ATTACKER: you the ship against the attacker; the daily challenge's missions are the campaign's and this one (some day gives it), and the campaign does not have it",
        ha.you === "ship" && ha.sub === "attacker" && ha.daily.at(-1) === "huntAttacker" && ha.daily.length === 8 && !!ha.day && !ha.campaign && H.errs.length === 0, JSON.stringify(ha));
    // the pair's tutorial: turn, ping, your mate's fixes seen, an attack -- in order, each by its own key or by what the sonar showed
    const T = await newPage(`${base}?mission=tutorialPair&seed=2&pause=1`), now = () => T.pg.evaluate(() => document.getElementById("tutor").dataset.now), seen = [await now()];
    await T.pg.keyboard.down("a"); await T.pg.evaluate(() => window.__subShip.advance(1)); await T.pg.keyboard.up("a"); seen.push(await now());
    await T.pg.keyboard.press("p"); await T.pg.evaluate(() => window.__subShip.advance(1)); seen.push(await now());
    const sawAt = await T.pg.evaluate(() => { const h = window.__subShip; for (let k = 0; k < 400; k++) { h.advance(1); if (document.getElementById("tutor").dataset.now !== "mate") return { t: h.live.obs && h.live.obs.t, mate: !!(h.live.looks && h.live.looks.length) }; } return null; });
    seen.push(await now()); await T.pg.keyboard.press(" "); await T.pg.evaluate(() => window.__subShip.advance(9)); seen.push(await now());
    const tset = await T.pg.evaluate(() => ({ escort: window.__subShip.state.escort, title: document.getElementById("tutor").textContent.slice(0, 40) })); await T.pg.close();
    ok("!! THE PAIR'S TUTORIAL: you and your mate against the plain sub; turn, ping, your mate's fixes on your sonar (ticked when a look first carries them), an attack, each in order; the last the sub sunk",
        tset.escort === "pair" && /as a pair/.test(tset.title) && JSON.stringify(seen) === JSON.stringify(["turn", "ping", "mate", "attack", "sink"]) && !!sawAt && sawAt.mate && T.errs.length === 0, JSON.stringify({ seen, sawAt }));
});
console.log("6. THE DAILY CHALLENGE WITH A MATE, WHAT CHANGED, YOUR MATE'S FIXES IN A REPLAY (2026-12-02)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    // the daily challenge with a mate: some days a solo ship mission comes with one -- never a mission that is not a solo ship one; that day's game has the pair
    const D1 = await newPage(`${base}?pause=1`);
    const day = await D1.pg.evaluate(() => { const h = window.__subShip; let pairDay = null, solo = 0, soloPair = 0, wrong = 0; for (let i = 0; i < 300; i++) { const d = `2027-${String(1 + (i % 12)).padStart(2, "0")}-${String(1 + (i % 28)).padStart(2, "0")}-${i}`, t = h.dailyOf(d), m = h.MISSIONS[t.mission].set;
        const isSolo = m && m.you === "ship" && m.escort === "none"; if (isSolo) { solo++; if (t.pair) soloPair++; } else if (t.pair) wrong++; if (t.pair && !pairDay) pairDay = d; } return { pairDay, solo, soloPair, wrong }; });
    await D1.pg.close();
    const D2 = await newPage(`${base}?mission=daily&daily=${encodeURIComponent(day.pairDay)}&pause=1`), dg = await D2.pg.evaluate(() => { const h = window.__subShip; return { escort: h.state.escort, escorts: (h.run.sc.escorts || []).length, you: h.state.you }; }); await D2.pg.close();
    ok("!! TODAY'S CHALLENGE WITH A MATE: some days (about one in two) a solo ship mission comes with one, and that day's game has the pair; no other mission ever does",
        !!day.pairDay && day.wrong === 0 && day.soloPair > 0 && day.soloPair < day.solo && dg.escort === "pair" && dg.escorts === 1 && dg.you === "ship" && D2.errs.length === 0, JSON.stringify({ day, dg }));
    // what changed: a fresh browser sees every change; "got it" keeps the newest date; the next load shows none; a newer change shows alone
    const N = await newPage(`${base}?pause=1`);
    const news = await N.pg.evaluate(async () => { localStorage.removeItem("subShip.seenNews"); const h = window.__subShip; h.showNews(); const el = document.getElementById("news"), first = { shown: !el.hidden, count: Number(el.dataset.count), n: h.CHANGES.length };
        document.getElementById("newsOk").click(); const kept = localStorage.getItem("subShip.seenNews"); h.showNews(); const after = !el.hidden; localStorage.setItem("subShip.seenNews", h.CHANGES[0].date); h.showNews(); const partial = el.hidden ? 0 : Number(el.dataset.count), wantPartial = h.CHANGES.filter((c) => c.date > h.CHANGES[0].date).length; localStorage.removeItem("subShip.seenNews"); return { first, kept, after, partial, wantPartial, newest: h.CHANGES.at(-1).date, studies: h.CHANGES.every((c) => /^tools\/ship\/takeSubShip\w+\.mjs$/.test(c.study)) }; });
    await N.pg.close();
    ok("!! WHAT CHANGED: a fresh browser sees every change, each naming its study; \"got it\" keeps the newest date and the next look shows nothing; only changes newer than the date kept are shown",
        news.first.shown && news.first.count === news.first.n && news.kept === news.newest && news.after === false && news.partial === news.wantPartial && news.partial >= 1 && news.partial < news.first.n && news.studies && N.errs.length === 0, JSON.stringify(news));
    // your mate's fixes in a replay: a pair game played and shared; scrubbed to looks that carried the mate's fixes, the sonar draws one ring each
    const P = await newPage(`${base}?mission=huntHider&seed=2&pause=1`);
    const url = await P.pg.evaluate(() => { const h = window.__subShip; h.advance(500); return h.replayUrl; }); await P.pg.close();
    const R = await newPage(url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#"));
    const rp = await R.pg.evaluate(() => { const h = window.__subShip, L = h.run.obsLog.filter(([, o]) => o && o.mateFixes && o.mateFixes.length).slice(0, 5);
        return { looks: L.length, drawn: L.map(([, o]) => { const t = o.t + 0.25; h.at(t); h.drawSonar(); const sh = h.obsAt(t); return [Number(document.getElementById("sonar").dataset.mateMarks), sh && sh.mateFixes ? sh.mateFixes.length : 0]; }) }; });
    await R.pg.close();
    ok("!! YOUR MATE'S FIXES IN A REPLAY: the looks that carried them are kept, and scrubbed to one, the sonar draws its fixes, one ring each", rp.looks > 0 && rp.drawn.every(([a, b]) => a === b) && rp.drawn.some(([, b]) => b > 0) && R.errs.length === 0, JSON.stringify(rp));
});
console.log("7. PRACTISE AGAINST THIS OPPONENT, THE MATE IN THE SCORES, WHAT CHANGED FROM THE READINGS (2026-12-02)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    // practise: from a campaign stage's end, the same opponent and settings as free play on the next seed, a new live game
    const P = await newPage(`${base}?pause=1`);
    const pr = await P.pg.evaluate(() => { localStorage.setItem("subShip.campaign", "4"); const h = window.__subShip; h.startCampaign(); const before = { sub: h.state.sub, helm: h.state.helm, escort: h.state.escort, you: h.state.you, cls: h.state.cls, seed: h.state.seed, mission: h.state.mission }; h.advance(500);
        const btn = document.getElementById("practice"); if (!btn) return { before, btn: false }; btn.click(); const s = h.state; localStorage.clear(); return { before, btn: true, after: { sub: s.sub, helm: s.helm, escort: s.escort, you: s.you, cls: s.cls, seed: s.seed, mission: s.mission, stage: s.campaignStage }, live: !!h.live && !h.live.d.done, endHidden: document.getElementById("end").hidden }; });
    await P.pg.close();
    const same = pr.btn && ["sub", "helm", "escort", "you", "cls"].every((k) => pr.after[k] === pr.before[k]);
    ok("!! PRACTISE AGAINST THIS OPPONENT: the end screen's button starts free play with the same opponent and settings on the next seed -- out of the campaign -- a new live game",
        same && pr.after.mission === "free" && pr.after.stage === undefined && pr.after.seed === pr.before.seed % 8 + 1 && pr.before.mission === "hunt" && pr.live && pr.endHidden && P.errs.length === 0, JSON.stringify(pr));
    // the mate in the scores: a best won with a mate keeps its place and the list shows it; a best won alone shows none
    const M = await newPage(`${base}?mission=huntHider&mate=ahead&seed=3&pause=1`);
    const ms = await M.pg.evaluate(() => { localStorage.clear(); const h = window.__subShip; h.advance(500); const key = h.bestKey(), mate = localStorage.getItem(key.replace("subShip.best.", "subShip.mate.")); const row = h.bestList().find((x) => x.key === key);
        document.getElementById("scoresBtn").click(); const text = document.getElementById("scores").textContent; localStorage.clear(); return { mate, rowMate: row && row.mate, header: /mate/.test(text) }; });
    await M.pg.close();
    const S2 = await newPage(`${base}?mission=hunt&seed=2&pause=1`), solo = await S2.pg.evaluate(() => { localStorage.clear(); const h = window.__subShip; h.advance(500); const row = h.bestList().find((x) => x.key === h.bestKey()); localStorage.clear(); return row ? row.mate : "no row"; }); await S2.pg.close();
    ok("!! THE MATE IN THE SCORES: a best won with a mate keeps where it sailed (ahead) and the list shows it in its own column; a best won alone has none", ms.mate === "ahead" && ms.rowMate === "ahead" && ms.header && solo === "" && M.errs.length + S2.errs.length === 0, JSON.stringify({ ms, solo }));
    // what changed, from the readings: the page's list IS brain/subShipChanges.json, and that file is the builder's (tools/ship/buildSubShipChanges-selfcheck.mjs holds that)
    const W = await newPage(`${base}?pause=1`), pageList = await W.pg.evaluate(() => JSON.stringify(window.__subShip.CHANGES));
    const capped = await W.pg.evaluate(() => { localStorage.removeItem("subShip.seenNews"); window.__subShip.showNews(); const el = document.getElementById("news"); return { items: el.querySelectorAll("li").length, more: /and \d+ earlier/.test(el.textContent) }; }); await W.pg.close();
    const fileList = JSON.stringify(JSON.parse(fs.readFileSync(path.join(ENG, "brain", "subShipChanges.json"), "utf8")));
    ok("!! WHAT CHANGED COMES FROM THE STUDIES' READINGS: the page's list is brain/subShipChanges.json, every entry naming the study whose credited reading made it; the note shows the three newest and counts the rest", pageList === fileList && JSON.parse(pageList).length >= 6 && capped.items === 3 && capped.more && W.errs.length === 0, `${JSON.parse(pageList).length} changes; the note shows ${capped.items}, the rest counted`);
});
console.log("8. NOTHING COVERS WHAT YOU PRESS (2026-12-02: the what-changed note, the end screen)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, topmost = () => (els) => els.map((b) => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && (e === b || b.contains(e)); });
    // on a phone, with the note showing (all changes fresh): every touch button is the topmost thing at its own centre
    const ph = await browser.newPage({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }); await ph.goto(`${base}?cls=corvette&seed=2&play=sub&pause=1`); await ph.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    const phone = await ph.evaluate(() => { localStorage.removeItem("subShip.seenNews"); window.__subShip.showNews(); const bs = [...document.querySelectorAll("#touch button")].filter((b) => !b.hidden), news = !document.getElementById("news").hidden;
        const top = bs.map((b) => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && (e === b || b.contains(e)); }); return { news, n: bs.length, top }; }); await ph.close();
    // on a desktop, with the note showing and the settings open, then the end screen up: every settings button, and every button on the bar, is topmost
    const dk = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }); await dk.goto(`${base}?mission=hunt&seed=2&pause=1`); await dk.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    const desk = await dk.evaluate(() => { localStorage.removeItem("subShip.seenNews"); const h = window.__subShip; h.showNews(); document.getElementById("settingsBtn").click(); const at = (bs) => bs.map((b) => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && (e === b || b.contains(e)); });
        const settings = at([...document.querySelectorAll("#settings button")]); document.getElementById("settingsClose").click(); h.advance(500); const bar = at([...document.querySelectorAll("#hud button")].filter((b) => !b.hidden && b.offsetParent)); localStorage.removeItem("subShip.seenNews"); return { settings, bar, end: !document.getElementById("end").hidden }; }); await dk.close();
    ok("!! NOTHING COVERS WHAT YOU PRESS: on a phone with the what-changed note up, every touch button is topmost; on a desktop with it up, every settings button is, and with the end screen up, every button on the bar",
        phone.news && phone.n >= 7 && phone.top.every(Boolean) && desk.settings.length > 5 && desk.settings.every(Boolean) && desk.end && desk.bar.length > 5 && desk.bar.every(Boolean), JSON.stringify({ phone: phone.top.filter((x) => !x).length, settings: desk.settings.filter((x) => !x).length, bar: desk.bar.filter((x) => !x).length }));
});
console.log("9. TAKE OVER A REPLAY, THE SCORES BY MISSION, YOUR MATE'S FIX HEARD (2026-12-02)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    // take over: a game played (the sub turning and pinging) and shared; its replay scrubbed to 60 s and taken over -- the same game, live, at 60 s, where the replay had it
    const A = await newPage(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await A.pg.keyboard.down("d"); await A.pg.evaluate(() => window.__subShip.advance(20)); await A.pg.keyboard.up("d"); await A.pg.keyboard.press("p");
    const url = await A.pg.evaluate(() => { const h = window.__subShip; h.advance(500); return h.replayUrl; }); await A.pg.close();
    const B = await newPage(url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#"));
    const tk = await B.pg.evaluate(() => { const h = window.__subShip, row = h.at(60), was = { x: row.sub.x, y: row.sub.y, depth: row.sub.depth, shipX: row.ship.x }; const btn = document.getElementById("takeOver"); if (!btn) return { btn: false }; btn.click();
        const live = h.live, now = live && live.d, tr = h.run.trace.at(-1); return { btn: true, live: !!live && !h.run.replay, done: now && now.done, end: h.run.trace.length, tick: now && now.tick, t: h.state.t, was, at: tr && { x: tr.sub.x, y: tr.sub.y, depth: tr.sub.depth, shipX: tr.ship.x }, keys: document.getElementById("keys").textContent.slice(0, 40), until: live && live.rec.until, look: live && live.rec.look }; });
    const after = await B.pg.evaluate(() => { const h = window.__subShip; h.advance(5); return { tick: h.live.d.tick, bits: h.live.rec.bits.length, look: h.live.rec.look }; }); await B.pg.close();
    const near = (a, b) => Math.abs(a - b) < 6;   // the trace row nearest 60 s against the replay's row at 60 s (rows every 0.2 s: within a few metres)
    ok("!! TAKE OVER A REPLAY: the replay scrubbed to 60 s and taken over is the same game, LIVE, at 60 s -- the sub and the ship where the replay had them -- the keys yours from there",
        tk.btn && tk.live && Math.abs(tk.tick * (1 / 30) - 60) < 0.6 && !tk.done && near(tk.at.x, tk.was.x) && near(tk.at.y, tk.was.y) && near(tk.at.shipX, tk.was.shipX) && /you have it/.test(tk.keys) && tk.until === tk.look && after.tick > tk.tick && after.bits === after.look && B.errs.length === 0, JSON.stringify({ ...tk, after, errs: B.errs }).slice(0, 400));
    // the scores by mission: one heading a mission, its rows under it
    const S = await newPage(`${base}?pause=1`);
    const sc = await S.pg.evaluate(() => { localStorage.setItem("subShip.best.hunt.ship.hard", "0.75"); localStorage.setItem("subShip.best.hunt.ship.normal", "0.5"); localStorage.setItem("subShip.best.freighter.sub.normal", "1.2"); document.getElementById("scoresBtn").click();
        const rows = [...document.querySelectorAll("#scores tr")].map((tr) => tr.classList.contains("group") ? "G:" + tr.textContent.trim() : "R:" + tr.children.length); localStorage.clear(); return rows; });
    await S.pg.close();
    ok("!! THE SCORES BY MISSION: a heading for each mission, its bests under it (hunt the sub: two, at hard and normal; sink the freighter: one)", JSON.stringify(sc) === JSON.stringify(["R:5", "G:hunt the sub", "R:5", "R:5", "G:sink the freighter", "R:5"]), JSON.stringify(sc));
    // your mate's fix heard: in the pair, live, the first fix of the mate's sounds once (logged with the sound off too); never in a lone game
    const M = await newPage(`${base}?mission=huntHider&seed=2&pause=1`);
    const mf = await M.pg.evaluate(() => { const h = window.__subShip; let at = null; for (let k = 0; k < 60 && at === null; k++) { h.advance(5); if (h.sound.log.includes("mateFix")) at = h.live.d.tick; } return { at, n: h.sound.log.filter((x) => x === "mateFix").length, first: h.live.lastMateFix }; }); await M.pg.close();
    const L1 = await newPage(`${base}?cls=corvette&seed=2&play=ship&pause=1`), lone = await L1.pg.evaluate(() => { const h = window.__subShip; h.advance(300); return h.sound.log.includes("mateFix"); }); await L1.pg.close();
    ok("!! YOUR MATE'S FIX HEARD: in the pair, the mate's first fix sounds (and is logged with the sound off); a lone ship hears none", mf.at !== null && mf.n >= 1 && Number.isFinite(mf.first) && lone === false && M.errs.length + L1.errs.length === 0, JSON.stringify({ mf, lone }));
});
console.log("10. RACE FROM HERE, YOUR BEST RUN TO WATCH AGAIN (2026-12-04)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    // a game played as the sub and ended: a new best, so its run is kept beside it -- the scores list links it, and the link opens it as a replay
    const A = await newPage(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await A.pg.evaluate(() => localStorage.clear()); await A.pg.keyboard.down("d"); await A.pg.evaluate(() => window.__subShip.advance(20)); await A.pg.keyboard.up("d"); await A.pg.keyboard.press("p");
    const kept = await A.pg.evaluate(() => { const h = window.__subShip; h.advance(500); const key = h.bestKey().replace("subShip.best.", "subShip.run."), run = localStorage.getItem(key); document.getElementById("scoresBtn").click(); const a = document.querySelector("#scores a.run");
        return { url: h.replayUrl, run, href: a && a.getAttribute("href"), ended: !document.getElementById("end").hidden }; });
    await A.pg.close();
    const W = await newPage(`${base}${kept.href ? kept.href.replace(/^.*sub-vs-ship3d\.html/, "") : "?none"}`), watched = await W.pg.evaluate(() => { const h = window.__subShip; return { replay: !!h.state.replaying, live: !!h.live && !h.run.replay }; }); await W.pg.close();
    ok("!! YOUR BEST RUN TO WATCH AGAIN: a new best keeps its run (the replay link's own), the scores list links it (\"watch\"), and the link opens it as a replay",
        kept.ended && !!kept.run && kept.url.endsWith("#" + kept.run) && /\?watch=1#r=/.test(kept.href || "") && kept.href.endsWith(kept.run) && watched.replay && W.errs.length === 0, JSON.stringify({ ...kept, url: !!kept.url, run: (kept.run || "").slice(0, 30), href: (kept.href || "").slice(0, 40), watched }));
    // race from here: the replay scrubbed to 60 s and raced -- the game yours from 60 s, the recorded run going on beside it as the ghost, tick for tick
    const B = await newPage(kept.url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#"));
    const rc = await B.pg.evaluate(() => { const h = window.__subShip, at70 = h.at(70), want = { x: at70.sub.x, y: at70.sub.y }; h.at(60); const btn = document.getElementById("raceFrom"); if (!btn) return { btn: false }; btn.click();
        const live = h.live, g0 = live.ghost && live.ghost.d.tick, t0 = live.d.tick, keys = document.getElementById("keys").textContent; h.advance(10); const gt = live.ghost.trace.at(-1);
        return { btn: true, ghost: !!live.ghost, g0, t0, same: live.ghost.d.tick === live.d.tick, keys: /racing the recorded run/.test(keys), want, got: { x: gt.sub.x, y: gt.sub.y }, at: live.d.tick }; });
    await B.pg.close();
    const P = await newPage(kept.url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#")), plain = await P.pg.evaluate(() => { const h = window.__subShip; h.at(60); document.getElementById("takeOver").click(); return !!h.live.ghost; }); await P.pg.close();
    ok("!! RACE FROM HERE: the replay raced from 60 s is yours from 60 s with the recorded run as the ghost, kept at your time; 10 s on, the ghost is where the replay had the sub at 70 s; TAKE OVER alone brings no ghost",
        rc.btn && rc.ghost && rc.g0 === rc.t0 && Math.abs(rc.t0 / 30 - 60) < 0.6 && rc.same && rc.keys && Math.hypot(rc.got.x - rc.want.x, rc.got.y - rc.want.y) < 6 && plain === false && B.errs.length + P.errs.length === 0, JSON.stringify({ ...rc, plain }));
});
console.log("11. THE RACE SCORED AS IT GOES, SHARE YOUR BEST (2026-12-04)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    // a game played as the sub to its end, so there is a run to race and a best to share
    const A = await newPage(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await A.pg.evaluate(() => localStorage.clear()); await A.pg.keyboard.down("d"); await A.pg.evaluate(() => window.__subShip.advance(20)); await A.pg.keyboard.up("d"); await A.pg.keyboard.press("p");
    const url = await A.pg.evaluate(() => { const h = window.__subShip; h.advance(500); return h.replayUrl; });
    // share your best: the button copies the run's watch link; where the clipboard is refused, the link is shown to copy by hand
    const sh = await A.pg.evaluate(async () => {
        const got = []; Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: (t) => { got.push(t); return Promise.resolve(); } } });
        document.getElementById("scoresBtn").click(); const b = document.querySelector("#scores button.share"), a = document.querySelector("#scores a.run"); if (!b) return { btn: false };
        b.click(); await new Promise((r) => setTimeout(r, 50)); const copied = b.textContent;
        const shown = []; window.prompt = (m, t) => { shown.push(t); return null; }; Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("denied")) } });
        b.click(); await new Promise((r) => setTimeout(r, 50));
        return { btn: true, got, copied, shown, run: b.dataset.run, href: a && a.href, want: `${location.origin}${location.pathname}?watch=1#${b.dataset.run}` }; });
    await A.pg.close();
    ok("!! SHARE YOUR BEST: each kept run's row has a share button; it copies the run's watch link (the same link \"watch\" opens), and where the clipboard is refused it shows the link to copy",
        sh.btn && sh.got.length === 1 && sh.got[0] === sh.want && sh.want === sh.href && sh.copied === "copied" && sh.shown.length === 1 && sh.shown[0] === sh.want && url.endsWith("#" + sh.run) && A.errs.length === 0, JSON.stringify({ ...sh, want: (sh.want || "").slice(0, 60) }));
    // the race scored as it goes: raced from 60 s, the two scores level at the start; then the sub turned hard for 30 s -- each score its own game's, so far
    const B = await newPage(url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#"));
    const r0 = await B.pg.evaluate(() => { const h = window.__subShip; h.at(60); document.getElementById("raceFrom").click(); const el = document.getElementById("raceScore"); return el ? { el: true, you: el.dataset.you, ghost: el.dataset.ghost, text: el.textContent } : { el: false }; });
    await B.pg.keyboard.down("a"); await B.pg.evaluate(() => window.__subShip.advance(30)); await B.pg.keyboard.up("a");
    const r1 = await B.pg.evaluate(() => { const h = window.__subShip, el = document.getElementById("raceScore"); h.advance(400); const at = (x) => x.toFixed(3); return { you: el.dataset.you, ghost: el.dataset.ghost, text: el.textContent,
        liveYou: at(h.live.d.result().score), liveGhost: at(h.live.ghost.d.result().score), done: h.live.d.done, endText: document.getElementById("end").textContent }; });
    await B.pg.close();
    const P = await newPage(url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#")), plain = await P.pg.evaluate(() => { const h = window.__subShip; h.at(60); document.getElementById("takeOver").click(); return !!document.getElementById("raceScore"); }); await P.pg.close();
    const word = (y, g) => (+y > +g ? /you lead/ : +y < +g ? /the ghost leads/ : /level/);
    ok("!! THE RACE SCORED AS IT GOES: raced from 60 s, the two scores are shown and level at the start; at the end each is its own game's score (yours, the ghost's), they differ, and the lead is named; TAKE OVER alone shows none",
        r0.el && r0.you === r0.ghost && /level/.test(r0.text) && r1.done && r1.you === r1.liveYou && r1.ghost === r1.liveGhost && r1.you !== r1.ghost && word(r1.you, r1.ghost).test(r1.text) && plain === false && B.errs.length + P.errs.length === 0, JSON.stringify({ r0, r1: { ...r1, endText: r1.endText.slice(0, 80) }, plain }));
});
console.log("12. THE LEAD AS A BAR, SHARE AS A RACE (2026-12-04)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    const A = await newPage(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await A.pg.evaluate(() => localStorage.clear()); await A.pg.keyboard.down("d"); await A.pg.evaluate(() => window.__subShip.advance(20)); await A.pg.keyboard.up("d"); await A.pg.keyboard.press("p");
    // share as a race: a second button beside share; its link is the run with ghost=1, and it opens as a race (live, the recorded run its ghost), not a replay
    const sh = await A.pg.evaluate(async () => { window.__subShip.advance(500);
        const got = []; Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: (t) => { got.push(t); return Promise.resolve(); } } });
        document.getElementById("scoresBtn").click(); const b = document.querySelector("#scores button.share.race"), w = document.querySelector("#scores button.share:not(.race)"); if (!b || !w) return { btn: false };
        b.click(); await new Promise((r) => setTimeout(r, 50)); w.click(); await new Promise((r) => setTimeout(r, 50));
        return { btn: true, got, label: b.textContent, run: b.dataset.run, want: `${location.origin}${location.pathname}?race=1#${b.dataset.run}&ghost=1` }; });
    await A.pg.close();
    const R = await newPage((sh.got && sh.got[0] || base + "?none").replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base)), raced = await R.pg.evaluate(() => { const h = window.__subShip; return { racing: !!h.state.racing, replaying: !!h.state.replaying, ghost: !!(h.live && h.live.ghost), bar: !!document.querySelector("#raceScore .raceBar") }; }); await R.pg.close();
    ok("!! SHARE AS A RACE: a second button copies the run's link with ghost=1 (share still copies the watch link), and that link opens straight into a race -- live, the run its ghost, the lead bar shown",
        sh.btn && sh.got.length === 2 && sh.got[0] === sh.want && /\?watch=1#/.test(sh.got[1]) && !/ghost=1/.test(sh.got[1]) && sh.label === "copied" && raced.racing && !raced.replaying && raced.ghost && raced.bar && R.errs.length === 0, JSON.stringify({ ...sh, got: (sh.got || []).map((u) => u.slice(-30)), want: (sh.want || "").slice(-30), raced }));
    // the lead as a bar: from the middle, right when you lead, left when the ghost does, its length the lead (a full half is one point); no score numbers in its text
    const B = await newPage(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    const bar = await B.pg.evaluate(() => { const h = window.__subShip; h.live.ghost = { d: h.live.d, trace: [] }; document.getElementById("keys").insertAdjacentHTML("beforeend", `<div id="raceScore"></div>`); const el = document.getElementById("raceScore"), out = [];
        // the ghost stood in for by the live duel itself, then its result shifted: the bar read at a lead of +0.3, -0.6 and 0
        const real = h.live.d.result; for (const shift of [0.3, -0.6, 0, 1.7]) { h.live.d.result = () => ({ ...real(), score: real().score }); const g = h.live.ghost; g.d = { ...h.live.d, result: () => ({ ...real(), score: real().score - shift }), step: () => false, tick: h.live.d.tick };
            h.live.raceShown = -1e9; h.advance(0.01); const i = el.querySelector(".raceBar i"); out.push({ side: el.dataset.side, lead: el.dataset.lead, left: parseFloat(i.style.left), width: parseFloat(i.style.width), text: el.textContent.trim(), aria: el.getAttribute("aria-label") }); }
        return out; });
    await B.pg.close();
    const [p, m, z, big] = bar;
    ok("!! THE LEAD AS A BAR: +0.3 runs right of the middle (15% of the bar), -0.6 left (30%), level none, a lead past one point a full half; the text names the lead without numbers; the numbers kept for a screen reader",
        p.side === "you" && Math.abs(p.left - 50) < 1e-6 && Math.abs(p.width - 15) < 1e-6 && m.side === "ghost" && Math.abs(m.left - 20) < 1e-6 && Math.abs(m.width - 30) < 1e-6 && z.side === "level" && z.width === 0 && Math.abs(big.width - 50) < 1e-6
        && p.text === "you lead" && m.text === "the ghost leads" && z.text === "level" && bar.every((b) => !/\d/.test(b.text) && /\d\.\d\d/.test(b.aria || "")) && B.errs.length === 0, JSON.stringify(bar));
});
console.log("13. THE RACE'S END AS A BAR, THE RACES KEPT BESIDE THE BEST (2026-12-04)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); };
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await pg.evaluate(() => localStorage.clear()); await pg.keyboard.down("d"); await pg.evaluate(() => window.__subShip.advance(20)); await pg.keyboard.up("d"); await pg.keyboard.press("p");
    const url = await pg.evaluate(() => { const h = window.__subShip; h.advance(500); return h.replayUrl; });
    const raceUrl = url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#") + "&ghost=1";
    // a race run to its end: the end screen draws the bar as it finished, its side the two final scores'; the result is kept beside this mission's best
    const endOf = () => pg.evaluate(() => { const h = window.__subShip; h.advance(500); const el = document.getElementById("endRace"), i = el && el.querySelector(".raceBar i"), key = h.bestKey().replace("subShip.best.", "subShip.race.");
        return el ? { side: el.dataset.side, you: +el.dataset.you, ghost: +el.dataset.ghost, endScore: +document.getElementById("endScore").textContent, ghostScore: h.live.ghost.score, width: i && parseFloat(i.style.width), text: el.textContent.trim(), kept: JSON.parse(localStorage.getItem(key) || "null") } : { el: false }; });
    await open(raceUrl); const r1 = await endOf();
    await open(raceUrl); await pg.keyboard.down("a"); await pg.evaluate(() => window.__subShip.advance(40)); await pg.keyboard.up("a"); const r2 = await endOf();
    const list = await pg.evaluate(() => { document.getElementById("scoresBtn").click(); const r = document.querySelector("#scores .races"); return r ? r.textContent : null; });
    // a plain game's end keeps no race and draws no race bar
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); const plain = await pg.evaluate(() => { const h = window.__subShip, before = Object.keys(localStorage).filter((k) => k.startsWith("subShip.race.")).map((k) => localStorage.getItem(k)).join(); h.advance(500);
        return { bar: !!document.getElementById("endRace"), same: Object.keys(localStorage).filter((k) => k.startsWith("subShip.race.")).map((k) => localStorage.getItem(k)).join() === before }; });
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    const sideOf = (r) => (r.you > r.ghost + 1e-9 ? "you" : r.you < r.ghost - 1e-9 ? "ghost" : "level"), word = { you: "you won the race", ghost: "the ghost won the race", level: "a tied race" };
    const tally = r2.kept ? { won: 0, lost: 0, tied: 0, [{ you: "won", ghost: "lost", level: "tied" }[r1.side]]: 0 } : null; if (tally) { for (const r of [r1, r2]) tally[{ you: "won", ghost: "lost", level: "tied" }[r.side]]++; }
    ok("!! THE RACE'S END AS A BAR: at the end of a race the bar is drawn as it finished -- your end score against the ghost's, its side and length theirs, the result named in words, not numbers",
        [r1, r2].every((r) => r.side && Math.abs(r.you - r.endScore) < 0.006 && Math.abs(r.ghost - r.ghostScore) < 0.0006 && r.side === sideOf(r) && Math.abs(r.width - Math.min(1, Math.abs(r.you - r.ghost)) * 50) < 0.1 && r.text === word[r.side] && !/\d/.test(r.text)) && errs.length === 0, JSON.stringify([r1, r2].map((r) => ({ ...r, kept: undefined }))));
    ok("!! THE RACES KEPT BESIDE THE BEST: each race's result is tallied under its mission's best (two races, two counted, the last one's side kept), the scores list shows the tally; a plain game keeps none and draws no bar",
        !!r1.kept && !!r2.kept && r1.kept.won + r1.kept.lost + r1.kept.tied === 1 && r2.kept.won === tally.won && r2.kept.lost === tally.lost && r2.kept.tied === tally.tied && r2.kept.last === r2.side
        && list === `races: ${tally.won} won, ${tally.lost} lost${tally.tied ? `, ${tally.tied} tied` : ""}` && plain.bar === false && plain.same, JSON.stringify({ k1: r1.kept, k2: r2.kept, list, plain }));
});
console.log("14. REMATCH THE GHOST, THE RACES IN THE CAMPAIGN'S SUMMARY (2026-12-04)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); };
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await pg.evaluate(() => localStorage.clear()); await pg.keyboard.down("d"); await pg.evaluate(() => window.__subShip.advance(20)); await pg.keyboard.up("d"); await pg.keyboard.press("p");
    const url = await pg.evaluate(() => { const h = window.__subShip; h.advance(500); return h.replayUrl; });
    const raceUrl = url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#") + "&ghost=1", replayUrl = url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#");
    // a race run to its end, then REMATCH: the end screen goes, a new live race starts from the beginning with the ghost beside it; finished, it is tallied again
    const rematch = () => pg.evaluate(() => { const h = window.__subShip, old = h.live, btn = document.getElementById("rematch"); if (!btn) return { btn: false }; btn.click(); const live = h.live;
        return { btn: true, fresh: live !== old, ghost: !!(live && live.ghost), hidden: document.getElementById("end").hidden, tick: live.d.tick, gtick: live.ghost && live.ghost.d.tick, keys: document.getElementById("keys").textContent }; });
    const tallyOf = () => pg.evaluate(() => { const k = window.__subShip.bestKey().replace("subShip.best.", "subShip.race."), t = JSON.parse(localStorage.getItem(k) || "null"); return t ? t.won + t.lost + t.tied : 0; });
    await open(raceUrl); await pg.evaluate(() => window.__subShip.advance(500)); const n1 = await tallyOf(); const full = await rematch();
    await pg.evaluate(() => window.__subShip.advance(500)); const n2 = await tallyOf(), ended = await pg.evaluate(() => !document.getElementById("end").hidden && !!document.getElementById("rematch"));
    // a race taken over at 60 s and run to its end: REMATCH takes over at 60 s again, racing
    await open(replayUrl); await pg.evaluate(() => { const h = window.__subShip; h.at(60); document.getElementById("raceFrom").click(); h.advance(500); }); const taken = await rematch();
    // a plain game taken over (no race) ends with no rematch
    await open(replayUrl); const plain = await pg.evaluate(() => { const h = window.__subShip; h.at(60); document.getElementById("takeOver").click(); h.advance(500); return { ended: !document.getElementById("end").hidden, btn: !!document.getElementById("rematch") }; });
    // the campaign's summary: a races column -- the tally kept under each stage's best, a dash where none was raced
    await open(`${base}?pause=1`);
    const sum = await pg.evaluate(() => { localStorage.clear(); const h = window.__subShip; localStorage.setItem(`subShip.race.freighter.sub.${h.state.diff}`, JSON.stringify({ won: 3, lost: 1, tied: 0, last: "you" })); localStorage.setItem(`subShip.race.huntHider.ship.${h.state.diff}`, JSON.stringify({ won: 0, lost: 2, tied: 1, last: "level" }));
        const d = document.createElement("div"); d.innerHTML = h.campaignSummary(); const head = [...d.querySelectorAll("tr")][0], rows = [...d.querySelectorAll("tr")].slice(1);
        return { head: [...head.children].map((c) => c.textContent), rows: rows.map((tr) => { const c = tr.querySelector(".races"); return [tr.children[0].textContent, c ? c.textContent : null]; }) }; });
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    ok("!! REMATCH THE GHOST: a race's end offers it; it starts a new live race from the beginning with the ghost beside it, the end screen gone; that race ends and is tallied too",
        full.btn && full.fresh && full.ghost && full.hidden && full.tick <= 1 && full.gtick === full.tick && n1 === 1 && n2 === 2 && ended && errs.length === 0, JSON.stringify({ full, n1, n2, ended }));
    ok("!! A TAKEN-OVER RACE IS REMATCHED FROM WHERE IT WAS TAKEN OVER (60 s), racing; a plain take-over's end offers no rematch",
        taken.btn && taken.fresh && taken.ghost && taken.hidden && Math.abs(taken.tick / 30 - 60) < 0.6 && taken.gtick === taken.tick && /racing the recorded run/.test(taken.keys) && plain.ended && !plain.btn && errs.length === 0, JSON.stringify({ taken, plain }));
    const row = (name) => (sum.rows.find((r) => r[0] === name) || [])[1];
    ok("!! THE RACES IN THE CAMPAIGN'S SUMMARY: a races column, each stage's tally as kept (a tie named only when there was one), a dash where none was raced",
        sum.head.includes("races") && sum.rows.length === 7 && row("sink the freighter") === "3 won, 1 lost" && row("hunt the hider, as a pair") === "0 won, 2 lost, 1 tied" && sum.rows.filter((r) => r[1] === "-").length === 5, JSON.stringify(sum));
});
console.log("15. YOUR BEST RACE WIN, THE GHOST'S PATH ON THE SONAR (2026-12-04)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); };
    const hold = async (key, s) => { if (!key) return; await pg.keyboard.down(key); await pg.evaluate((n) => window.__subShip.advance(n), s); await pg.keyboard.up(key); };
    const record = async (key, ping = true) => { await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => localStorage.clear()); await hold(key, 20); if (ping) await pg.keyboard.press("p");
        const url = await pg.evaluate(() => { const h = window.__subShip; h.advance(500); return h.replayUrl; }); return url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#"); };
    // a recorded run that dives (the ghost scores -1.50), raced four times: a tie (nothing kept yet, nothing kept), a win by 0.63, a win by 1.50, a win by 0.63 again
    // -- the widest win is kept
    const dived = await record("d"), raced = [];
    for (const key of ["d", "s", "a", "s"]) { await open(dived + "&ghost=1"); await hold(key, 30);
        raced.push(await pg.evaluate(() => { const h = window.__subShip; h.advance(500); const el = document.getElementById("endRace"), kept = JSON.parse(localStorage.getItem(h.bestKey().replace("subShip.best.", "subShip.raceRun.")) || "null");
            return { side: el.dataset.side, margin: +el.dataset.you - +el.dataset.ghost, run: h.replayUrl.split("#")[1], kept }; })); }
    const list = await pg.evaluate(() => { const got = []; Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: (t) => { got.push(t); return Promise.resolve(); } } });
        const h = window.__subShip; localStorage.setItem(h.bestKey().replace("subShip.best.", "subShip.run."), "r=planted");   // the mission's best run, kept apart from the race win
        document.getElementById("scoresBtn").click(); const w = document.querySelector("#scores .raceWin"), a = w && w.querySelector("a.raceRun"), b = w && w.querySelector("button.share.race"); if (b) b.click();
        return { text: w && w.textContent, href: a && a.getAttribute("href"), btnRun: b && b.dataset.run, got }; });
    // and where the clipboard is refused, the link is shown to copy by hand and the button keeps its own words
    await new Promise((r) => setTimeout(r, 50)); const label = await pg.evaluate(() => { const shown = []; window.prompt = (m, t) => { shown.push(t); return null; }; Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("denied")) } });
        const b = document.querySelector("#scores .raceWin button.share.race"); b.click(); return new Promise((res) => setTimeout(() => res([b.textContent, b.dataset.url, shown[0]]), 50)); });
    const [tie, w1, w2, w3] = raced;
    ok("!! YOUR BEST RACE WIN: a won race keeps its run (with the margin), a tie keeps nothing, a wider win replaces it, a narrower one does not",
        w1.side === "you" && Math.abs(w1.kept.margin - w1.margin) < 0.002 && w1.kept.run === w1.run && tie.side === "level" && tie.kept === null && w2.side === "you" && w2.margin > w1.margin + 0.1 && w2.kept.run === w2.run && w2.run !== w1.run
        && w3.side === "you" && w3.margin < w2.margin && w3.kept.run === w2.run && errs.length === 0, JSON.stringify({ errs, m: raced.map((r) => ({ side: r.side, margin: r.margin, kept: r.kept && r.kept.margin, same: r.kept && r.kept.run === r.run })) }));
    ok("!! THE SCORES LIST LINKS IT: \"your best race win\" (by the margin) opens that run to watch, and \"share your best race\" copies the link that races it (ghost=1), keeping its own label",
        !!list.text && list.text.includes(`by ${w2.margin.toFixed(2)}`) && list.href === `/sub-vs-ship3d.html?watch=1#${w2.run}` && list.btnRun === w2.run && list.got.length === 1 && list.got[0].endsWith(`?race=1#${w2.run}&ghost=1&won=${w2.margin.toFixed(2)}`)
        && label[0] === "share your best race" && label[1] === list.got[0] && label[2] === list.got[0], JSON.stringify({ ...list, href: (list.href || "").slice(0, 40), btnRun: !!list.btnRun, got: list.got.map((g) => g.slice(-30)), label: label && label[0] }));
    // THE GHOST'S PATH: a run raced doing the same (nothing at all, not even a ping) -- the ghost is where you are, the sonar's centre, its path one point a second, at most a minute of it
    const still = await record("", false); await open(still + "&ghost=1");   // no ping either: the race does exactly what the run did
    // the points it should draw: the ghost's rows on a whole second, from a minute before the look (the tick before it: see the apart row) up to it, none past it
    const same = await pg.evaluate(() => { const h = window.__subShip, cv = document.getElementById("sonar"), want = () => { const now = Math.round(h.live.obs.t * 30) - 1; return h.live.ghost.trace.filter((r) => r.tick % 30 === 0 && r.tick <= now && now - r.tick <= 1800).length; };
        h.advance(10); const a = { marks: +cv.dataset.ghostMarks, want: want(), now: cv.dataset.ghostNow, W: cv.width }; h.advance(90); return { a, b: { marks: +cv.dataset.ghostMarks, want: want(), now: cv.dataset.ghostNow } }; });
    // a run raced turning away: the ghost's mark at its distance from where you were at the last look (the ghost's trace between its two rows about the tick before:
    // brain/subShipDuel.mjs takes a look before its tick's move and writes a trace row after it), 600 m to the rim
    await open(dived + "&ghost=1"); await hold("a", 30);
    const apart = await pg.evaluate(() => { const h = window.__subShip, cv = document.getElementById("sonar"), self = h.live.obs.self, look = Math.round(h.live.obs.t * 30) - 1, tr = h.live.ghost.trace, j0 = tr.findIndex((r) => r.tick > look), j = j0 < 0 ? tr.length - 1 : j0, a = tr[j - 1], b = tr[j];   // past the last row: carried on from the last two
        const k = (look - a.tick) / (b.tick - a.tick), gx = a.sub.x + (b.sub.x - a.sub.x) * k, gy = a.sub.y + (b.sub.y - a.sub.y) * k, d = Math.hypot(gx - self.x, gy - self.y), [x, y] = cv.dataset.ghostNow.split(",").map(Number), R = cv.width / 2 - 6;
        // where the sonar puts it: your bow up, right of the bow to the right (the convention every mark on it keeps)
        const rel = Math.atan2(-(gy - self.y), gx - self.x) - self.heading, wx = cv.width / 2 + Math.sin(rel) * R * d / 600, wy = cv.width / 2 - Math.cos(rel) * R * d / 600;
        return { same: j > 0 && a.tick <= look && k > 0.05, d, k, r: Math.hypot(x - cv.width / 2, y - cv.width / 2), want: R * d / 600, off: Math.hypot(x - wx, y - wy), marks: +cv.dataset.ghostMarks }; });
    // no ghost: a plain game and a replay draw no path
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); const plain = await pg.evaluate(() => { window.__subShip.advance(20); return document.getElementById("sonar").dataset.ghostMarks; });
    await open(dived); const replay = await pg.evaluate(() => { const h = window.__subShip; h.at(30); return document.getElementById("sonar").dataset.ghostMarks || "0"; });
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    const c = same.a.W / 2;
    ok("!! THE GHOST'S PATH ON THE SONAR: raced doing the same, the ghost sits at the centre (where you are); its path a point a second up to the look and none past it (10 or so at 10 s), never more than a minute (60 or so at 100 s)",
        same.a.now === `${c.toFixed(2)},${c.toFixed(2)}` && same.a.marks === same.a.want && same.a.want >= 10 && same.b.marks === same.b.want && same.b.want >= 60 && same.b.want <= 61 && same.b.now === same.a.now && errs.length === 0, JSON.stringify(same));
    ok("!! APART, ITS MARK IS WHERE IT IS FROM YOU (its distance, to 600 m at the rim, and its bearing off your bow), placed at the look's own time; A PLAIN GAME AND A REPLAY DRAW NO PATH",
        apart.same && apart.d > 20 && apart.d < 600 && Math.abs(apart.r - apart.want) < 0.01 && apart.off < 0.01 && apart.marks > 0 && plain === "0" && replay === "0" && errs.length === 0, JSON.stringify({ apart, plain, replay }));
});
console.log("16. YOUR MATE'S EXPERIMENTAL HELM, WHOSE RUN YOU RACE, THE GHOST'S PATH AS A SETTING AND A TRAIL (2026-12-04)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); };
    const local = (url) => url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#");
    // YOUR MATE'S HELM: hunt the hider as a pair (you the ship, your mate a hedgehog corvette), seed 6, 120 s with no keys: the faint-hold mate sails elsewhere
    const mateAt = (s) => pg.evaluate((n) => { const h = window.__subShip; h.advance(n); const r = h.run.trace.at(-1); return r.ships ? [r.ships[1].x, r.ships[1].y] : null; }, s);
    await open(`${base}?mission=huntHider&seed=6&pause=1`); await pg.evaluate(() => localStorage.clear()); const plain = await mateAt(120);
    await open(`${base}?mission=huntHider&seed=6&mateHelm=faint&pause=1`); const pick = await pg.evaluate(() => { const s = document.getElementById("mateHelm"); return { v: s.value, label: s.selectedOptions[0].textContent, n: s.options.length, db: window.__subShip.MATE_FAINT_DB }; });
    const faint = await mateAt(120), endOf = () => pg.evaluate(() => { const h = window.__subShip; h.advance(600); const r = h.run.trace.at(-1); return { url: h.replayUrl, at: [r.ships[1].x, r.ships[1].y], tick: r.tick, mate: localStorage.getItem(h.bestKey().replace("subShip.best.", "subShip.mate.")) }; });
    const ended = await endOf();
    // the replay link carries it: played back, the same game to its end; with it taken off the link, another game (the plain mate's)
    await open(local(ended.url)); const again = await endOf(); await open(local(ended.url).replace("&mateHelm=faint", "")); const without = await endOf();
    // the AI hard ship's mate (you the sub on hard, hardPair()) is not yours: the picker leaves it plain
    await open(`${base}?cls=corvette&seed=6&play=sub&diff=hard&pause=1`); const aiPlain = await mateAt(60); await open(`${base}?cls=corvette&seed=6&play=sub&diff=hard&mateHelm=faint&pause=1`); const aiFaint = await mateAt(60);
    const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    ok("!! YOUR MATE'S HELM, EXPERIMENTAL: a picker (plain, \"holds on a faint contact (experimental, not credited)\", and since section 19 the agree hold); the faint-hold mate at the level measured (tools/ship/shipHelmReactFight.mjs, 9 dB) sails elsewhere than the plain one (seed 6, 120 s); the replay link carries it (the same game again, and without it the plain game); the best keeps it beside the station",
        pick.v === "faint" && pick.n === 3 && pick.db === MEASURED_FAINT_FIGHT.faint && pick.label === "holds on a faint contact (experimental, not credited)" && plain && faint && far(plain, faint) > 10 && /mateHelm=faint/.test(ended.url) && far(again.at, ended.at) < 1e-9 && again.tick === ended.tick && far(without.at, ended.at) > 1
        && ended.mate === "ahead, holds on faint" && errs.length === 0, JSON.stringify({ pick, plain, faint, ended: ended.at, again: again.at, without: without.at, mate: ended.mate }));
    ok("!! ONLY YOUR MATE: the hard AI ship's mate (you the sub on hard) sails the plain helm whatever the picker says", aiPlain && aiFaint && far(aiPlain, aiFaint) < 1e-9, JSON.stringify({ aiPlain, aiFaint }));
    // WHOSE RUN YOU RACE: a name set in the settings rides on the links you share as races; your best race win's carries what you won it by
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => localStorage.clear()); await pg.keyboard.down("d"); await pg.evaluate(() => window.__subShip.advance(20)); await pg.keyboard.up("d"); await pg.keyboard.press("p");
    const run = await pg.evaluate(() => { const h = window.__subShip; h.advance(500); return h.replayUrl; });
    await open(local(run) + "&ghost=1"); await pg.keyboard.down("a"); await pg.evaluate(() => window.__subShip.advance(30)); await pg.keyboard.up("a"); await pg.evaluate(() => window.__subShip.advance(500));
    const shared = await pg.evaluate(() => { document.getElementById("settingsBtn").click(); const box = document.getElementById("nameBox"); box.value = "Ann <img src=x>"; box.dispatchEvent(new Event("change"));
        const kept = localStorage.getItem("subShip.name"); document.getElementById("settingsBtn").click(); const got = []; Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: (t) => { got.push(t); return Promise.resolve(); } } });
        document.getElementById("scoresBtn").click(); for (const b of document.querySelectorAll("#scores button.share.race")) b.click(); return { kept, shown: box.value, got }; });
    const raceWin = shared.got.find((u) => /&won=/.test(u)), best = shared.got.find((u) => !/&won=/.test(u));
    ok("!! YOUR NAME, ON RACES YOU SHARE: kept from the settings with no markup in it, carried as by= on both race links; the best race win's also carries won= (what you won it by)",
        shared.kept === "Ann img src=x" && shared.shown === shared.kept && shared.got.length === 2 && !!raceWin && !!best && raceWin.includes(`&by=${encodeURIComponent("Ann img src=x")}`) && best.includes(`&by=${encodeURIComponent("Ann img src=x")}`) && /&won=1\.50$/.test(raceWin) && errs.length === 0, JSON.stringify(shared));
    // a friend's link opened: their name and margin over the race, as text; a link written to break the page draws no markup, and a margin out of reason is dropped
    const raceOf = async (extra) => { await open(local(run) + "&ghost=1" + extra); return pg.evaluate(() => { const el = document.getElementById("raceBy"); return el ? { text: el.textContent, html: el.innerHTML, imgs: document.querySelectorAll("#keys img").length } : null; }); };
    const friend = await raceOf("&by=Bo&won=1.25"), amp = await raceOf(`&by=${encodeURIComponent("Tom &amp; Jerry")}`), evil = await raceOf(`&by=${encodeURIComponent('<img src=x onerror="window.__pwned=1">')}&won=99`), plainRace = await raceOf("");
    const endName = await (async () => { await open(local(run) + "&ghost=1&by=Bo"); return pg.evaluate(() => { window.__subShip.advance(500); const n = document.getElementById("ghostName"); return n && n.textContent; }); })();
    const pwned = await pg.evaluate(() => !!window.__pwned);
    ok("!! WHOSE RUN YOU RACE: a friend's link shows \"racing Bo's run -- they won its own race by 1.25\" and names the ghost at the end; markup in a name is text (and cut to 24 characters), a margin of 99 is dropped, \"&amp;\" stays as written; a link with neither shows nothing",
        friend && friend.text === "racing Bo's run -- they won its own race by 1.25" && evil && evil.imgs === 0 && !/<img/i.test(evil.html) && evil.text === "racing img src=x onerror=\"windo's run" && plainRace === null && amp && amp.text === "racing Tom &amp; Jerry's run" && endName === "Bo's run" && !pwned && errs.length === 0,
        JSON.stringify({ friend, evil, amp, plainRace, endName }));
    // THE GHOST'S PATH AS A SETTING, AND ITS TRAIL IN 3D: on by default -- the trail a point a second, the last 20 s, ending at the ghost; off in the settings, neither the sonar's path nor the trail
    await open(local(run) + "&ghost=1"); await pg.evaluate(() => localStorage.clear()); await open(local(run) + "&ghost=1");
    // 40.4 s: not on a whole second, so the ghost's newest row is not one of the trail's own
    const on = await pg.evaluate(() => new Promise((res) => { const h = window.__subShip; h.advance(40.4); requestAnimationFrame(() => requestAnimationFrame(() => { const t = h.ghostTrail, n = t.geometry.drawRange.count, p = t.geometry.attributes.position, m = h.ghostMesh.position;
        res({ on: h.ghostPath.on, visible: t.visible, n, last: [p.getX(n - 1) - m.x, p.getZ(n - 1) - m.z], marks: +document.getElementById("sonar").dataset.ghostMarks }); })); }));
    await pg.evaluate(() => { document.getElementById("settingsBtn").click(); const b = document.getElementById("ghostPathBox"); b.checked = false; b.dispatchEvent(new Event("change")); });
    const kept = await pg.evaluate(() => localStorage.getItem("subShip.ghostPath")); await open(local(run) + "&ghost=1");
    const off = await pg.evaluate(() => new Promise((res) => { const h = window.__subShip; h.advance(40); requestAnimationFrame(() => requestAnimationFrame(() => res({ on: h.ghostPath.on, visible: h.ghostTrail.visible, marks: document.getElementById("sonar").dataset.ghostMarks, mesh: h.ghostMesh && h.ghostMesh.visible }))); }));
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    ok("!! THE GHOST'S TRAIL IN 3D: on by default, 21 or 22 points (a point a second for the last 20 s, and the ghost's own), its last point at the ghost", on.on && on.visible && on.n >= 21 && on.n <= 22 && Math.hypot(...on.last) < 1e-3 && on.marks > 0 && errs.length === 0, JSON.stringify(on));
    ok("!! THE GHOST'S PATH IS A SETTING: turned off, kept in this browser -- no path on the sonar, no trail; the ghost itself still drawn", kept === "0" && !off.on && !off.visible && off.marks === "0" && off.mesh === true && errs.length === 0, JSON.stringify({ kept, off }));
});
console.log("17. YOUR MATE'S MAP, RACES AGAINST FRIENDS, THE TRAIL'S LENGTH (2026-12-04)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); };
    const local = (url) => url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#");
    // WATCHING YOUR MATE CHANGES NOTHING IT DOES: the plain mate watched, against the duel's own mate, and the faint-hold mate watched against itself unwatched -- the same games
    await open(`${base}?mission=huntHider&seed=6&pause=1`); await pg.evaluate(() => localStorage.clear());
    const same = await pg.evaluate(async () => { const D = await import("/brain/subShipDuel.mjs"), HELM = await import("/brain/shipHelm.mjs"), AS = await import("/brain/autopilotSub.mjs"), TA = await import("/brain/subTactics.mjs"), R = await import("/brain/shipHelmReact.mjs"), h = window.__subShip, out = [];
        for (let seed = 1; seed <= 4; seed++) { const sc = D.scenario(seed, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: [250, 250], opts: { kgun: true } }] }), e = sc.escorts[0], key = (r) => JSON.stringify([r.score, r.ticks, r.winner, r.subFate]);
            const fly = (mate) => key(D.duel({ tactics: TA.makeTactician(), pilot: AS.pilot() }, sc, { ...(mate ? { escortHelm: mate } : {}) })), faint = () => R.makeReactingMate({ base: e.heading, station: e.station, faint: 9, kgun: true });
            out.push(fly(null) === fly(h.watchedMate(HELM.makeHelm("hedgehog", { base: e.heading, station: e.station, kgun: true }), e.station)) && fly(faint()) === fly(h.watchedMate(faint(), e.station))); }
        return out; });
    // YOUR MATE'S MAP: hunt the hider as a pair, seed 6 -- shown as the ship with a mate, your mate where its station is at the start, its mode each second for two minutes
    const modesOf = async (mh) => { await open(`${base}?mission=huntHider&seed=6&pause=1${mh ? `&mateHelm=${mh}` : ""}`); return pg.evaluate(() => { const h = window.__subShip, cv = document.getElementById("mateMap"), seen = [];
        h.advance(1); const start = { shown: !document.getElementById("mateBox").hidden, mate: cv.dataset.mate.split(",").map(Number), station: cv.dataset.station.split(",").map(Number) };
        for (let i = 0; i < 120; i++) { h.advance(1); const t = document.getElementById("mateMode").textContent; if (seen.at(-1) !== t) seen.push(t); } return { start, seen }; }); };
    const plain = await modesOf(""), faint = await modesOf("faint");
    // as the sub in the same pair game (the mate still there, your foe's now): no map
    await open(`${base}?mission=huntHider&seed=6&pause=1`); const asSub = await pg.evaluate(() => { const y = document.getElementById("you"); y.value = "sub"; y.dispatchEvent(new Event("change")); const h = window.__subShip; h.advance(5); return document.getElementById("mateBox").hidden && !!(h.live && h.live.mate); });
    await open(`${base}?cls=corvette&seed=6&play=ship&pause=1`); const alone = await pg.evaluate(() => { window.__subShip.advance(5); return document.getElementById("mateBox").hidden; });
    const near = (a, b, d) => Math.hypot(a[0] - b[0], a[1] - b[1]) < d, ok3 = (L) => L.every((t) => /^mate: (keeping station (ahead|abeam|astern)|hunting|holding on a faint contact|sunk)$/.test(t));
    ok("!! WATCHING YOUR MATE CHANGES NOTHING IT DOES: the plain mate watched plays the duel's own mate's games, the faint-hold mate watched plays its own (seeds 1-4)", same.length === 4 && same.every(Boolean) && errs.length === 0, JSON.stringify(same));
    ok("!! YOUR MATE'S MAP: shown when you are the ship with a mate (not as the sub, not alone); at the start your mate sits on its station's ring; its mode named as it changes -- keeping station ahead, hunting; the faint-hold mate also holding on a faint contact, the plain one never",
        plain.start.shown && near(plain.start.mate, plain.start.station, 3) && ok3(plain.seen) && ok3(faint.seen) && plain.seen[0] === "mate: keeping station ahead" && plain.seen.includes("mate: hunting") && !plain.seen.includes("mate: holding on a faint contact")
        && faint.seen.includes("mate: holding on a faint contact") && asSub && alone && errs.length === 0, JSON.stringify({ plain, faint: faint.seen, asSub, alone }));
    // RACES AGAINST FRIENDS: a friend's run raced twice (the second from the list's "rematch"); your own race is not kept as a friend's
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => localStorage.clear()); await pg.keyboard.down("d"); await pg.evaluate(() => window.__subShip.advance(20)); await pg.keyboard.up("d"); await pg.keyboard.press("p");
    const run = await pg.evaluate(() => { const h = window.__subShip; h.advance(500); return h.replayUrl; });
    await open(local(run) + "&ghost=1"); await pg.evaluate(() => window.__subShip.advance(500)); const own = await pg.evaluate(() => window.__subShip.readFriends().length);
    await open(local(run) + "&ghost=1&by=" + encodeURIComponent("Tom &amp; Jerry") + "&won=1.25"); await pg.keyboard.down("a"); await pg.evaluate(() => window.__subShip.advance(30)); await pg.keyboard.up("a");
    const first = await pg.evaluate(() => { const h = window.__subShip; h.advance(500); document.getElementById("scoresBtn").click(); const a = document.querySelector("#friends a.raceAgain"); return { F: h.readFriends(), href: a && a.getAttribute("href"), row: [...(document.querySelector("#friends tr:nth-child(2)") || { children: [] }).children].map((td) => td.textContent) }; });
    await open(base.replace(/\/sub-vs-ship3d\.html$/, "") + first.href.replace("?race=1#", "?race=1&pause=1#"));
    // the second race flown with the friend's own keys: a tie, and the tally must say so
    await pg.keyboard.down("d"); await pg.evaluate(() => window.__subShip.advance(20)); await pg.keyboard.up("d"); await pg.keyboard.press("p"); await pg.evaluate(() => window.__subShip.advance(500));
    const second = await pg.evaluate(() => { document.getElementById("scoresBtn").click(); return { F: window.__subShip.readFriends(), cells: [...document.querySelectorAll("#friends td")].map((td) => td.textContent), html: document.getElementById("friends").innerHTML }; });
    const f1 = first.F[0], f2 = second.F[0];
    ok("!! RACES AGAINST FRIENDS: a friend's run raced is kept (their name, their margin, the mission, your result); \"race again\" races it again with their name, and the tally grows (one entry, two races: a win, then a tie flown with the friend's own keys); your own race is not kept as a friend's",
        own === 0 && first.F.length === 1 && f1.by === "Tom &amp; Jerry" && f1.won === 1.25 && f1.tally.won === 1 && f1.last === "you" && /by=Tom%20%26amp%3B%20Jerry/.test(first.href || "") && /won=1\.25/.test(first.href || "")
        && second.F.length === 1 && f2.key === f1.key && f2.tally.won === 1 && f2.tally.lost === 0 && f2.tally.tied === 1 && f2.last !== "you" && f2.last !== "ghost" && errs.length === 0, JSON.stringify({ own, f1, href: (first.href || "").slice(-60), f2: f2 && f2.tally }));
    ok("!! THE LIST SHOWS IT AS TEXT: the name as written (\"Tom &amp; Jerry\", not \"Tom & Jerry\"), the margin, the mission, the tally",
        first.row[0] === "Tom &amp; Jerry (won by 1.25) · free play" && first.row[1] === "1 won, 0 lost" && second.cells[1] === "1 won, 0 lost, 1 tied" && second.cells[0] === "Tom &amp; Jerry (won by 1.25) · free play" && !/<b>|<img/i.test(second.html), JSON.stringify({ row: first.row, cells: second.cells.slice(0, 4) }));
    // THE TRAIL'S LENGTH: 10, 20 or 40 s, kept; 40 s gives 41 or 42 points 60.4 s in, 10 s gives 11 or 12
    const trail = async (len) => { await open(local(run) + "&ghost=1"); await pg.evaluate((v) => { document.getElementById("settingsBtn").click(); const sel = document.getElementById("trailLen"); sel.value = String(v); sel.dispatchEvent(new Event("change")); document.getElementById("settingsBtn").click(); }, len);
        await open(local(run) + "&ghost=1"); return pg.evaluate(() => new Promise((res) => { const h = window.__subShip; h.advance(60.4); requestAnimationFrame(() => requestAnimationFrame(() => res({ kept: localStorage.getItem("subShip.ghostTrailS"), s: h.ghostPath.trailS, n: h.ghostTrail.geometry.drawRange.count }))); })); };
    const t40 = await trail(40), t10 = await trail(10);
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    ok("!! THE TRAIL'S LENGTH IS A SETTING (10, 20 or 40 s), kept: at 40 s, 41 or 42 points; at 10 s, 11 or 12", t40.kept === "40" && t40.s === 40 && t40.n >= 41 && t40.n <= 42 && t10.kept === "10" && t10.s === 10 && t10.n >= 11 && t10.n <= 12 && errs.length === 0, JSON.stringify({ t40, t10 }));
});
console.log("18. THE FAINT HOLD NOT CREDITED, WHAT YOUR MATE DID, WHAT IT CHASES, YOUR FRIENDS EXPORTED AND IMPORTED (2026-12-04)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1, acceptDownloads: true }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    // the browser stalls for seconds once after the page opens (2.6 s traced; 30 s seen once, under load): it tears down a compositor and waits for the software
    // GPU to finish the WebGL frames queued (~250 ms each). Long loops of advance() hold the frames back, so the wait lands later. Not the game's (a minimal
    // three.js page has none); navigations are given 180 s
    pg.setDefaultNavigationTimeout(180000);
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); };
    // WHAT YOUR MATE DOES, played to the end: hunt the hider as a pair, seed 6, the plain mate and the faint-hold one. Each second: its mode; the chase line's
    // presence; and where the line is drawn against where it should point (the bearing of the boat it hunts, turned to your bow up), when it is all on the map
    const play = async (mh) => { await open(`${base}?mission=huntHider&seed=6&pause=1${mh ? `&mateHelm=${mh}` : ""}`); return pg.evaluate(() => { const h = window.__subShip, cv = document.getElementById("mateMap"), seen = { hunting: 0, chase: 0, chaseNotHunting: 0, aimed: 0, off: [] };
        for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) { h.advance(1); if (!document.getElementById("end").hidden) break; const mode = document.getElementById("mateMode").textContent, ch = cv.dataset.chase;
            if (mode === "mate: hunting") seen.hunting++; if (ch) { seen.chase++; if (mode !== "mate: hunting") seen.chaseNotHunting++;
                const c = h.live.mate.chase(), row = h.run.trace.at(-1), you = row.ship, m = row.ships[1], mp = cv.dataset.mate.split(",").map(Number), ep = ch.split(",").map(Number), ex = m.x + Math.cos(c.bearing) * 300, ey = m.y - Math.sin(c.bearing) * 300;
                const sub = row.sub, toSub = Math.atan2(-(sub.y - m.y), sub.x - m.x); seen.toSub = (seen.toSub || 0) + 1; if (Math.abs(Math.atan2(Math.sin(c.bearing - toSub), Math.cos(c.bearing - toSub))) < 0.3) seen.onSub = (seen.onSub || 0) + 1;
                if (Math.hypot(ex - you.x, ey - you.y) < 790 && Math.hypot(m.x - you.x, m.y - you.y) < 790) { const want = c.bearing - you.heading, got = Math.atan2(ep[0] - mp[0], -(ep[1] - mp[1])), d = Math.abs(Math.atan2(Math.sin(got - want), Math.cos(got - want))); seen.aimed++; if (d > 0.02) seen.off.push(+d.toFixed(3)); } } }
        const hist = h.live.mate.history(), secs = h.run.r.ticks * 0.0333333;
        return { seen, hist, did: (document.getElementById("mateDid") || {}).textContent || null, ended: !document.getElementById("end").hidden, ticks: h.run.r.ticks, label: [...document.querySelectorAll("#mateHelm option")].map((o) => o.textContent) }; }); };
    const plain = await play(""), faint = await play("faint");
    // the seconds counted to the mode it was IN: a stand-in helm that keeps station (brain/shipHelm.mjs stationOf's order) for 10 s and then steers away, a look
    // every 0.5 s to 20 s -- 10 s kept station, 10 s hunted, one hunt begun
    const timed = await pg.evaluate(async () => { const HELM = await import("/brain/shipHelm.mjs"), self = { x: 0, y: 0, heading: 0, speed: 4, maxSpeed: 10 }, guide = { x: 100, y: 300, heading: 0, speed: 5 };
        const w = window.__subShip.watchedMate((obs) => (obs.t < 10 ? HELM.stationOf(obs.self, obs.guide, [250, 250]) : { heading: 2, speed: 3 }), [250, 250]);
        for (let t = 0; t <= 20; t += 0.5) w({ t, self, guide, contacts: [], pings: [], echoes: [] }); return w.history(); });
    const totalOk = (p) => Math.abs(p.hist.station + p.hist.hunting + p.hist.holding - p.ticks / 30) < 1.5;
    ok("!! THE FAINT HOLD IS LABELLED NOT CREDITED where you choose your mate's helm", plain.label.includes("holds on a faint contact (experimental, not credited)") && plain.label.includes("plain"), JSON.stringify(plain.label));
    ok("!! WHAT YOUR MATE DID, on the end screen: the seconds it kept station and hunted (adding up to the game's length), how often it began to hunt; the faint-hold mate's holds too, the plain mate's none",
        timed.station === 10 && timed.hunting === 10 && timed.hunts === 1 && timed.holds === 0 && plain.ended && faint.ended && totalOk(plain) && totalOk(faint) && plain.hist.holds === 0 && plain.hist.holding === 0 && faint.hist.holds > 0 && faint.hist.holding > 0 && plain.hist.hunts > 1
        && plain.did === `your mate kept station ${Math.round(plain.hist.station)} s, hunted ${Math.round(plain.hist.hunting)} s (${plain.hist.hunts} times)` && /, held on a faint contact (once|twice|\d+ times) \(\d+ s\)$/.test(faint.did) && errs.length === 0,
        JSON.stringify({ timed, p: plain.did, f: faint.did, ph: plain.hist, fh: faint.hist, t: [plain.ticks, faint.ticks] }));
    ok("!! WHAT IT CHASES: a line from your mate along the bearing of the boat it hunts -- drawn only while it hunts (most of those seconds), pointing where the boat was heard -- which is where the sub is (within 0.3 rad, 8 times in 10)",
        plain.seen.chase > 10 && plain.seen.chase <= plain.seen.hunting && plain.seen.chaseNotHunting === 0 && faint.seen.chaseNotHunting === 0 && plain.seen.aimed > 5 && plain.seen.off.length === 0 && plain.seen.onSub >= 0.8 * plain.seen.toSub && faint.seen.onSub >= 0.8 * faint.seen.toSub && errs.length === 0, JSON.stringify({ p: plain.seen, f: faint.seen }));
    // YOUR FRIENDS EXPORTED AND IMPORTED -- the merge and the cleaning first (the page's own functions), then through the scores dialog
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => localStorage.clear());
    const pure = await pg.evaluate(() => { const h = window.__subShip, f = (key, won, when, by) => ({ key, by, won: 1.5, mission: "free play", you: "sub", last: "you", lastYou: 1, lastGhost: 0, when, tally: { won, lost: 0, tied: 0 } });
        const file = (L) => JSON.stringify({ kind: "subShip.friends", v: 1, friends: L }), out = {};
        out.notList = [h.importFriends("not json"), h.importFriends(JSON.stringify({ kind: "other", friends: [] })), h.importFriends(JSON.stringify([f("a=1", 1, 5, "Ann")]))];
        out.first = h.importFriends(file([f("a=1", 1, 5, "<b>Ann</b>"), { ...f("b=1", 1, 6, "Bo"), tally: { won: -1, lost: 0, tied: 0 } }, { ...f("c=1", 1, 7, "Cy"), key: "by=Cy" }, { ...f("d=1", 2, 8, "Di"), tally: { won: 1.5, lost: 0, tied: 0 } }]));
        out.afterFirst = h.readFriends(); out.again = h.importFriends(file(out.afterFirst));
        out.more = h.importFriends(file([f("a=1", 3, 4, "Ann")])); out.fewer = h.importFriends(file([f("a=1", 2, 99, "Ann")])); out.afterMore = h.readFriends();
        out.cap = h.mergeFriends([], Array.from({ length: 25 }, (_, i) => f(`k=${i}`, 1, i, "x"))).map((x) => x.when);
        out.clean = h.cleanFriend({ ...f("e=1", 1, 1, "E\u0007ve"), mission: "x".repeat(80), you: "boat", last: "nobody", won: "1", extra: "<script>" }); localStorage.clear(); return out; });
    ok("!! AN IMPORTED LIST IS CHECKED: not a friends list, refused (-1); an entry with a bad tally or a key holding by=, dropped; the name cleaned as a link's is; the rest of an entry put in range; nothing else kept",
        pure.notList.every((n) => n === -1) && pure.first === 1 && pure.afterFirst.length === 1 && pure.afterFirst[0].by === "bAnn/b" && pure.afterFirst[0].key === "a=1"
        && pure.clean.by === "Eve" && pure.clean.mission.length === 60 && pure.clean.you === "sub" && pure.clean.last === null && pure.clean.won === null && !("extra" in pure.clean) && errs.length === 0, JSON.stringify({ n: pure.notList, first: pure.first, a: pure.afterFirst, clean: pure.clean }));
    ok("!! MERGED, NOT DOUBLED: your own list imported again brings in nothing; an entry with more races replaces yours, one with fewer does not (however new); the newest 20 kept",
        pure.again === 0 && pure.more === 1 && pure.fewer === 0 && pure.afterMore.length === 1 && pure.afterMore[0].tally.won === 3 && pure.cap.length === 20 && pure.cap[0] === 24 && pure.cap[19] === 5, JSON.stringify({ again: pure.again, more: pure.more, fewer: pure.fewer, t: pure.afterMore[0] && pure.afterMore[0].tally, cap: [pure.cap.length, pure.cap[0], pure.cap.at(-1)] }));
    // through the dialog: a friend's race kept, exported as a file; the list cleared; the file imported back -- the same list, shown
    await pg.evaluate(() => { localStorage.setItem("subShip.friends", JSON.stringify([{ key: "r=0.2&seed=4&ghost=1", by: "Tom", won: 1.25, mission: "free play", you: "sub", last: "you", lastYou: 1, lastGhost: 0, when: 5, tally: { won: 2, lost: 1, tied: 0 } }])); document.getElementById("scoresBtn").click(); });
    const [dl] = await Promise.all([pg.waitForEvent("download"), pg.click("#friendsExport")]), text = fs.readFileSync(await dl.path(), "utf8"), name = dl.suggestedFilename();
    await pg.evaluate(() => { localStorage.removeItem("subShip.friends"); document.getElementById("scoresBtn").click(); document.getElementById("scoresBtn").click(); });
    const emptyExport = await pg.evaluate(() => document.getElementById("friendsExport").disabled);
    await pg.setInputFiles("#friendsFile", { name, mimeType: "application/json", buffer: Buffer.from(text) });
    await pg.waitForFunction(() => document.getElementById("friendsMsg").textContent !== "");
    const back = await pg.evaluate(() => ({ msg: document.getElementById("friendsMsg").textContent, F: window.__subShip.readFriends(), cells: [...document.querySelectorAll("#friends td")].map((td) => td.textContent) }));
    await pg.setInputFiles("#friendsFile", { name: "x.json", mimeType: "application/json", buffer: Buffer.from("{\"kind\":\"nope\"}") });
    await pg.waitForFunction(() => document.getElementById("friendsMsg").textContent === "that is not a friends list", null, { timeout: 5000 }).catch(() => {});
    const bad = await pg.evaluate(() => document.getElementById("friendsMsg").textContent);
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    const exported = JSON.parse(text);
    ok("!! EXPORT AND IMPORT THROUGH THE SCORES DIALOG: the file is your list (sub-vs-ship-friends.json); with no friends, nothing to export; the file imported into an empty list gives it back, shown (\"1 friend imported\"); a file that is not one is said to be not one",
        name === "sub-vs-ship-friends.json" && exported.kind === "subShip.friends" && exported.friends.length === 1 && exported.friends[0].by === "Tom" && emptyExport === true
        && back.msg === "1 friend imported" && back.F.length === 1 && back.F[0].key === "r=0.2&seed=4&ghost=1" && back.F[0].tally.lost === 1 && back.cells[0] === "Tom (won by 1.25) · free play" && back.cells[1] === "2 won, 1 lost"
        && bad === "that is not a friends list" && errs.length === 0, JSON.stringify({ name, n: exported.friends.length, emptyExport, back, bad }));
});
console.log("19. THE AGREE HOLD FOR YOUR MATE, YOUR MATE'S GAME AS A TIMELINE AND A REPLAY, YOUR FRIENDS AS A LINK (2026-12-04)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    pg.setDefaultNavigationTimeout(180000);   // the once-after-opening wait, section 18's note
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); };
    const local = (url) => url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base);
    // THE AGREE HOLD, played to the end (hunt the hider as a pair, seed 6): the picker, what the map says, where the mate sails against the plain one, the end line,
    // the timeline whole, and the replay links
    const game = async (mh) => { await open(`${base}?mission=huntHider&seed=6&pause=1${mh ? `&mateHelm=${mh}` : ""}`); return pg.evaluate(() => { const h = window.__subShip, modes = new Set(), strip = [], at60 = {};
        for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) { h.advance(1); modes.add(document.getElementById("mateMode").textContent); if (i % 60 === 0) strip.push(+document.getElementById("mateStrip").dataset.segs); if (i === 60) { const m = h.run.trace.at(-1).ships[1]; at60.x = m.x; at60.y = m.y; } }
        const tl = document.getElementById("mateTimeline"), segs = h.live.mate.timeline(), g = tl.getContext("2d"), cols = segs.filter((sg) => sg.to - sg.from > 6).slice(0, 6).map((sg) => { const x = Math.round(tl.width * ((sg.from + sg.to) / 2) / (h.run.r.ticks / 30)), p = g.getImageData(x, 7, 1, 1).data; return [sg.kind, `#${[...p].slice(0, 3).map((v) => v.toString(16).padStart(2, "0")).join("")}`]; });
        return { modes: [...modes], strip, at60, segs, cols, end: h.run.r.ticks / 30, label: tl.getAttribute("aria-label"), words: h.timelineWords(segs), did: document.getElementById("mateDid").textContent, watch: document.getElementById("watchMate").getAttribute("href"), watchShown: !document.getElementById("watchMate").hidden,
            replay: h.replayUrl, score: h.run.r.score, ticks: h.run.r.ticks, opts: [...document.querySelectorAll("#mateHelm option")].map((o) => [o.value, o.textContent]) }; }); };
    const agree = await game("agree"), plain = await game("");
    const KC = { station: "#5fd7ff", hunting: "#ffd666", holding: "#c49bff" };
    ok("!! THE AGREE HOLD FOR YOUR MATE: a third choice, labelled not credited; its mate sails elsewhere than the plain one; the map says \"holding until two looks agree\" (never \"on a faint contact\"); the end line says how often it held",
        agree.opts.some(([v, t]) => v === "agree" && t === "holds until two looks agree (experimental, not credited)") && agree.opts.length === 3 && Math.hypot(agree.at60.x - plain.at60.x, agree.at60.y - plain.at60.y) > 20
        && agree.modes.includes("mate: holding until two looks agree") && !agree.modes.includes("mate: holding on a faint contact") && !plain.modes.includes("mate: holding until two looks agree") && / held until two looks agreed (once|twice|\d+ times) \(\d+ s\)$/.test(agree.did) && errs.length === 0,
        JSON.stringify({ opts: agree.opts.length, a60: agree.at60, p60: plain.at60, modes: agree.modes, did: agree.did }));
    const contiguous = (S, end) => S.length > 2 && S[0].from === 0 && S.every((sg, i) => i === 0 || (S[i - 1].to === sg.from && S[i - 1].kind !== sg.kind)) && Math.abs(S.at(-1).to - end) < 1;
    ok("!! YOUR MATE'S GAME AS A TIMELINE: on the map as the game goes (its stretches growing), and whole on the end screen -- from 0 to the end without a gap, each stretch a change of what it did, each in its colour (station, hunting, holding), and said in words for a screen reader",
        contiguous(agree.segs, agree.end) && contiguous(plain.segs, plain.end) && agree.strip.at(-1) > agree.strip[0] && agree.segs.some((sg) => sg.kind === "holding") && !plain.segs.some((sg) => sg.kind === "holding")
        && agree.cols.length >= 3 && agree.cols.every(([k, c]) => c === KC[k]) && agree.label === agree.words && /^your mate's game: kept station 0 to \d+ s, (held|hunted) \d+ to /.test(agree.label) && errs.length === 0,
        JSON.stringify({ n: agree.segs.length, first: agree.segs.slice(0, 3), cols: agree.cols, strip: agree.strip, label: (agree.label || "").slice(0, 120) }));
    // the replay link carries the agree helm and plays the same game; "watch your mate's game" is that replay with the camera on your mate
    await open(local(agree.replay).replace("#", "?pause=1#")); const again = await pg.evaluate(() => { const h = window.__subShip; h.advance(600); return { score: h.run.r.score, ticks: h.run.r.ticks, helm: document.getElementById("mateHelm").value }; });
    await open(base.replace(/\/sub-vs-ship3d\.html$/, "") + agree.watch.replace("?watch=1", "?watch=1&pause=1"));
    // in the replay the map follows the replay's time: at 9.5, 10.5, 30 and 200 s, what it says is what the mate's timeline says it was doing then, and it is
    // drawn where it was then (on its station at 9.5 and 10.5 s, about you; away hunting at 30 and 200 s, in two places)
    const watched = await pg.evaluate(() => { const h = window.__subShip, say = { station: "mate: keeping station", hunting: "mate: hunting", holding: "mate: holding until two looks agree" }, hits = [];
        for (const t of [9.5, 10.5, 30, 200]) { h.at(t); const k = h.live.mate.timeline().filter((sg) => sg.from <= h.state.t).at(-1).kind; hits.push([+h.state.t.toFixed(2), document.getElementById("mateMode").textContent, say[k], document.getElementById("mateMap").dataset.mate]); }
        return { follow: document.getElementById("follow").value, replay: /a replay/.test(document.getElementById("keys").textContent), map: !document.getElementById("mateBox").hidden, helm: document.getElementById("mateHelm").value, hits, strip: +document.getElementById("mateStrip").dataset.segs }; });
    ok("!! THE REPLAY: the link carries the agree helm and plays the same game again; \"watch your mate's game\" opens that replay with the camera on your mate, its map shown and saying what the mate was doing at the replay's time (its strip filled to then)",
        /mateHelm=agree/.test(agree.replay) && again.helm === "agree" && again.score === agree.score && again.ticks === agree.ticks && agree.watchShown && /\?watch=1&follow=mate#r=/.test(agree.watch) && watched.follow === "mate" && watched.replay && watched.map && watched.helm === "agree" && watched.hits.every(([, got, want]) => got === want) && new Set(watched.hits.map((x) => x[2])).size >= 2 && watched.hits[2][3] !== watched.hits[3][3] && watched.strip > 2 && watched.strip < agree.segs.length && errs.length === 0,
        JSON.stringify({ again, a: [agree.score, agree.ticks], watch: (agree.watch || "").slice(0, 60), watched }));
    // YOUR FRIENDS AS A LINK: encoded and decoded (a name with an accent survives), offered on opening and kept only on "Import them", the link gone after
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => localStorage.clear());
    const F = [{ key: "r=0.2&seed=4&ghost=1", by: "Zoë", won: 1.25, mission: "free play", you: "sub", last: "you", lastYou: 1, lastGhost: 0, when: 5, tally: { won: 2, lost: 1, tied: 0 } }, { key: "r=0.3&seed=5&ghost=1", by: "<i>Al</i>", won: null, mission: "survive", you: "sub", last: "ghost", lastYou: 0, lastGhost: 1, when: 4, tally: { won: 0, lost: 1, tied: 0 } },
        { key: "r=0.4&seed=6&ghost=1", by: "Tom &amp; Jerry", won: 0.5, mission: "survive", you: "sub", last: "tie", lastYou: 0, lastGhost: 0, when: 3, tally: { won: 0, lost: 0, tied: 1 } }];
    // ("???>>>~~~" makes "/" and "+" in plain base64: the link's code has neither)
    const code = await pg.evaluate((F) => { const h = window.__subShip, c = h.friendsCode(F), odd = h.friendsCode([{ ...F[0], by: "???>>>~~~" }]); return { c, back: JSON.parse(h.friendsText(c)), urlSafe: /^[A-Za-z0-9_-]+$/.test(c) && /^[A-Za-z0-9_-]+$/.test(odd) && JSON.parse(h.friendsText(odd)).friends[0].by === "???>>>~~~" }; }, F);
    await open(`${base}?pause=1#friends=${code.c}`);
    const offer = await pg.evaluate(() => ({ shown: !document.getElementById("friendsOffer").hidden, text: document.getElementById("friendsOfferText").textContent, before: window.__subShip.readFriends().length, take: !document.getElementById("friendsTake").hidden }));
    await pg.click("#friendsTake"); const took = await pg.evaluate(() => ({ msg: document.getElementById("friendsOfferMsg").textContent, F: window.__subShip.readFriends() }));
    await pg.click("#friendsSkip"); const after = await pg.evaluate(() => ({ hidden: document.getElementById("friendsOffer").hidden, hash: location.hash }));
    await open(`${base}?pause=1#friends=${code.c.slice(0, 30)}`); const damaged = await pg.evaluate(() => ({ text: document.getElementById("friendsOfferText").textContent, take: !document.getElementById("friendsTake").hidden }));
    await pg.evaluate(() => localStorage.clear()); await open(`${base}?pause=1#friends=${code.c}`); await pg.click("#friendsSkip"); const declined = await pg.evaluate(() => window.__subShip.readFriends().length);
    ok("!! YOUR FRIENDS AS A LINK: the list encoded URL-safe and back (\"Zoë\" kept); opening the link OFFERS it -- whose races, how many -- and keeps nothing until \"Import them\" (then checked like a file: \"<i>Al</i>\" cleaned); declined, nothing kept; the link taken off the address after; a damaged link offers nothing",
        code.urlSafe && code.back.friends[0].by === "Zoë" && offer.shown && offer.before === 0 && offer.take && offer.text === "This link holds races against 3 friends: Zoë, iAl/i, Tom &amp; Jerry. Add them to your list?"
        && took.msg === "3 friends imported" && took.F.length === 3 && took.F[1].by === "iAl/i" && after.hidden && after.hash === "" && damaged.text === "This friends link is damaged -- nothing to import." && !damaged.take && declined === 0 && errs.length === 0,
        JSON.stringify({ offer, took: took.msg, n: took.F.length, after, damaged, declined }));
    // sharing it: the link copied (or shown to copy by hand) and the same list; a list too long for a link sent to the file; nothing to share with no friends
    await pg.evaluate((F) => { localStorage.setItem("subShip.friends", JSON.stringify(F)); document.getElementById("scoresBtn").click(); }, F);
    let shown = null; pg.once("dialog", async (d) => { shown = d.defaultValue(); await d.accept(); });
    await pg.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("no clipboard here")); }); await pg.click("#friendsLink"); await pg.waitForFunction(() => document.getElementById("friendsMsg").textContent !== "");
    const shared = await pg.evaluate((u) => ({ msg: document.getElementById("friendsMsg").textContent, list: u ? JSON.parse(window.__subShip.friendsText(u.split("#friends=")[1])).friends.length : -1 }), shown);
    const big = Array.from({ length: 20 }, (_, i) => ({ ...F[0], key: `r=${"x".repeat(500)}${i}`, when: i }));
    await pg.evaluate((B) => { localStorage.setItem("subShip.friends", JSON.stringify(B)); const s = document.getElementById("scoresBtn"); s.click(); s.click(); document.getElementById("friendsLink").click(); }, big);
    const tooBig = await pg.evaluate(() => document.getElementById("friendsMsg").textContent);
    await pg.evaluate(() => { localStorage.removeItem("subShip.friends"); const s = document.getElementById("scoresBtn"); s.click(); s.click(); }); const none = await pg.evaluate(() => document.getElementById("friendsLink").disabled);
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    ok("!! SHARING THE LINK: \"Share friends as a link\" gives the link (copied, or shown to copy by hand), holding your list; a list too long for a link is sent to the file; with no friends there is nothing to share",
        shared.msg === "link ready" && /^http:\/\/127\.0\.0\.1:\d+\/sub-vs-ship3d\.html#friends=[A-Za-z0-9_-]+$/.test(shown || "") && shared.list === 3 && tooBig === "too many races to share as a link -- export a file instead" && none === true && errs.length === 0,
        JSON.stringify({ shared, url: (shown || "").slice(0, 70), tooBig, none }));
});
console.log("20. WHAT YOUR MATE CHASED IN A REPLAY, THE TOUR OF YOUR MATE'S GAME, ONE FRIEND'S LATEST RACE AS A SHORT LINK (2026-12-04)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    pg.setDefaultNavigationTimeout(180000);   // the once-after-opening wait, section 18's note
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); };
    const local = (url) => url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base);
    // THE FIRST PAIR GAME YOU FINISH AS THE SHIP (a fresh browser): the tour, stepped through -- each step outlines one part, the one it speaks of -- and, while it
    // plays, the chase line's place on your mate's map every 5 s (the hider as a pair, seed 6, the agree hold)
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => localStorage.clear());
    const play = async (url) => { await open(url); return pg.evaluate(() => { const h = window.__subShip, cv = document.getElementById("mateMap"), seen = [];
        for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) { h.advance(1); if (i % 5 === 0) seen.push([h.state.t, cv.dataset.chase || null]); }
        return { seen, replay: h.replayUrl, tour: !document.getElementById("mateTour").hidden, step: document.getElementById("mateTour").dataset.step || null }; }); };
    const first = await play(`${base}?mission=huntHider&seed=6&pause=1&mateHelm=agree`);
    const steps = await pg.evaluate(() => { const out = []; for (let i = 0; i < 6 && !document.getElementById("mateTour").hidden; i++) { const on = [...document.querySelectorAll(".tourOn")].map((e) => e.id);
        out.push({ step: document.getElementById("mateTour").dataset.step, on, text: document.getElementById("mateTourText").textContent, btn: document.getElementById("mateTourNext").textContent, focus: document.activeElement && document.activeElement.id }); document.getElementById("mateTourNext").click(); }
        return { out, hidden: document.getElementById("mateTour").hidden, left: document.querySelectorAll(".tourOn").length, kept: localStorage.getItem("subShip.mateTour") }; });
    const want = ["mateTimeline", "watchMate"];
    ok("!! THE TOUR, the first pair game you finish as the ship: shown on the end screen, each step outlining the part it speaks of -- your mate's whole game on the timeline, then the link to watch it -- the last step \"Done\"; then gone, nothing left outlined, and remembered",
        first.tour && steps.out.filter((x) => want.includes(x.step)).map((x) => x.step).join() === want.join() && steps.out.every((x) => x.on.length === 1 && x.on[0] === x.step) && /whole game/.test(steps.out.find((x) => x.step === "mateTimeline").text) && /Watch your mate's game/.test(steps.out.find((x) => x.step === "watchMate").text)
        && steps.out.at(-1).btn === "Done" && steps.out.slice(0, -1).every((x) => x.btn === "Next") && steps.out[0].focus === "mateTourNext" && steps.hidden && steps.left === 0 && steps.kept === "seen" && errs.length === 0, JSON.stringify({ tour: first.tour, steps }));
    // shown ONCE: the next pair game, no tour; in a fresh browser, "Skip the tour" ends it at once and it is remembered too; a game as the sub (no mate) never shows it
    const second = await play(`${base}?mission=huntHider&seed=7&pause=1`);
    await pg.evaluate(() => localStorage.clear()); const third = await play(`${base}?mission=huntHider&seed=7&pause=1`); await pg.evaluate(() => document.getElementById("mateTourSkip").click());   // (in the page: a pg.click here once timed out in the once-after-opening wait)
    const skipped = await pg.evaluate(() => ({ hidden: document.getElementById("mateTour").hidden, left: document.querySelectorAll(".tourOn").length, kept: localStorage.getItem("subShip.mateTour") }));
    await pg.evaluate(() => localStorage.clear()); const asSub = await play(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    ok("!! THE TOUR IS SHOWN ONCE: not on the next pair game; \"Skip the tour\" ends it, nothing outlined, and remembered; never after a game without your mate",
        !second.tour && third.tour && skipped.hidden && skipped.left === 0 && skipped.kept === "seen" && !asSub.tour && errs.length === 0, JSON.stringify({ second: second.tour, third: third.tour, skipped, asSub: asSub.tour }));
    // WHAT IT CHASED, IN THE REPLAY: at each of those times the replay draws the chase line where the game drew it -- and none where the game drew none
    await open(local(first.replay).replace("#", "?pause=1#"));
    const back = await pg.evaluate((seen) => { const h = window.__subShip, cv = document.getElementById("mateMap"); return seen.map(([t]) => { h.at(t); return cv.dataset.chase || null; }); }, first.seen);
    const near = (a, b) => (a === null) === (b === null) && (a === null || a.split(",").every((v, i) => Math.abs(+v - +b.split(",")[i]) < 1.5));
    const lines = first.seen.filter(([, c]) => c).length, blank = first.seen.length - lines, same = first.seen.filter(([, c], i) => near(c, back[i])).length;
    ok("!! WHAT YOUR MATE CHASED, IN THE REPLAY: the chase line drawn at each time where the game drew it (to 1.5 px), and not drawn where the game drew none",
        lines >= 3 && blank >= 3 && same === first.seen.length && errs.length === 0, JSON.stringify({ lines, blank, same, n: first.seen.length, diff: first.seen.map(([t, c], i) => [t, c, back[i]]).filter(([, c, b]) => !near(c, b)).slice(0, 4) }));
    // ONE FRIEND'S LATEST RACE AS A SHORT LINK: only that race (no tally, no date), much shorter than the list link of the same friend; read back the same, the tally
    // that one race; opened, offered as that race, and imported on "Import them" (cleaned like a file); a damaged one offers nothing
    const F = [{ key: "r=0.2.1*4.0*9&seed=4&ghost=1", by: "Zoë", won: 1.25, mission: "free play", you: "sub", last: "you", lastYou: 1.2345, lastGhost: 0.5, when: 5, tally: { won: 7, lost: 3, tied: 2 } }, { key: "r=0.3&seed=5&ghost=1", by: "<i>Al</i>", won: null, mission: "survive", you: "sub", last: "ghost", lastYou: 0, lastGhost: 1, when: 4, tally: { won: 0, lost: 1, tied: 0 } }];
    await open(`${base}?pause=1`); await pg.evaluate(() => localStorage.clear());
    const code = await pg.evaluate((F) => { const h = window.__subShip, c = h.friendCode(F[0]), c2 = h.friendCode(F[1]); return { c, c2, len: h.friendLink(F[0]).length, listLen: h.friendsCode([F[0]]).length, max: h.FRIEND_LINK_MAX, back: h.friendOf(c), back2: h.friendOf(c2), bad: h.friendOf(c.slice(0, 20)), urlSafe: /^[A-Za-z0-9_-]+$/.test(c) }; }, F);
    ok("!! ONE FRIEND'S LATEST RACE, ENCODED: URL-safe, well short of the list link (and of FRIEND_LINK_MAX); read back the same run, name, mission, who won and the scores (to 2 places), the tally that one race; a cut code reads as nothing",
        code.urlSafe && code.c.length < code.listLen * 0.8 && code.len < code.max && code.back.key === F[0].key && code.back.by === "Zoë" && code.back.won === 1.25 && code.back.mission === "free play" && code.back.last === "you" && code.back.lastYou === 1.23 && code.back.lastGhost === 0.5
        && JSON.stringify(code.back.tally) === '{"won":1,"lost":0,"tied":0}' && code.back2.by === "iAl/i" && JSON.stringify(code.back2.tally) === '{"won":0,"lost":1,"tied":0}' && code.bad === null && errs.length === 0, JSON.stringify(code));
    await open(`${base}?pause=1#friend=${code.c}`);
    const offer = await pg.evaluate(() => ({ shown: !document.getElementById("friendsOffer").hidden, text: document.getElementById("friendsOfferText").textContent, before: window.__subShip.readFriends().length }));
    await pg.click("#friendsTake"); const took = await pg.evaluate(() => ({ msg: document.getElementById("friendsOfferMsg").textContent, F: window.__subShip.readFriends() })); await pg.click("#friendsSkip"); const gone = await pg.evaluate(() => location.hash);
    await open(`${base}?pause=1#friend=${code.c.slice(0, 20)}`); const damaged = await pg.evaluate(() => ({ text: document.getElementById("friendsOfferText").textContent, take: !document.getElementById("friendsTake").hidden }));
    ok("!! A ONE-FRIEND LINK OPENED: offered as that race (whose, which mission, won or lost), nothing kept until \"Import them\" -- then that friend, the one race; the offer's part taken off the link after (the race it opened kept: section 22); a damaged one offers nothing",
        offer.shown && offer.before === 0 && offer.text === "This link holds the latest race against Zoë (free play): won. Add it to your list?" && took.msg === "1 friend imported" && took.F.length === 1 && took.F[0].key === F[0].key && took.F[0].tally.won === 1
        && gone === "#r=0.2.1*4.0*9&seed=4&ghost=1&by=Zo%C3%AB&won=1.25" && damaged.text === "This friends link is damaged -- nothing to import." && !damaged.take && errs.length === 0, JSON.stringify({ offer, took: took.msg, F: took.F, gone, damaged }));
    // shared from the scores: each friend's row has "share this race", giving that friend's short link (copied, or shown to copy by hand); a run too long for a text says so
    await pg.evaluate((F) => { localStorage.setItem("subShip.friends", JSON.stringify(F)); navigator.clipboard.writeText = () => Promise.reject(new Error("no clipboard here")); document.getElementById("scoresBtn").click(); }, F);
    let shown = null; pg.once("dialog", async (d) => { shown = d.defaultValue(); await d.accept(); });
    const rows = await pg.evaluate(() => document.querySelectorAll("#friends button.friendShare").length);
    await pg.click("#friends tr:nth-child(3) button.friendShare"); await pg.waitForFunction(() => document.querySelectorAll("#friends button.friendShare")[1].dataset.url);
    const sharedKey = await pg.evaluate((u) => (u ? window.__subShip.friendOf(u.split("#friend=")[1]).key : null), shown), rowKey = await pg.evaluate(() => document.querySelectorAll("#friends button.friendShare")[1].dataset.key);   // (the list in order of your record, 2026-12-05: the row's own friend)
    await pg.evaluate((F) => { localStorage.setItem("subShip.friends", JSON.stringify([{ ...F[0], key: `r=${"x".repeat(2000)}` }])); const s = document.getElementById("scoresBtn"); s.click(); s.click(); document.querySelector("#friends button.friendShare").click(); }, F);
    const tooLong = await pg.evaluate(() => document.querySelector("#friends button.friendShare").textContent);
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    ok("!! SHARING ONE FRIEND'S RACE: a \"share this race\" on each friend's row, giving that friend's short link (copied, or shown to copy by hand); a run too long for a text says to share the list",
        rows === 2 && /^http:\/\/127\.0\.0\.1:\d+\/sub-vs-ship3d\.html#friend=[A-Za-z0-9_-]+$/.test(shown || "") && sharedKey === rowKey && F.some((f) => f.key === rowKey) && tooLong === "too long for a text -- share the list" && errs.length === 0, JSON.stringify({ rows, url: (shown || "").slice(0, 80), sharedKey, tooLong }));
});
console.log("21. THE SEA'S DETAIL: LIGHT ON A SOFTWARE RENDERER, FULL OR LIGHT BY CHOICE, AND WHAT IT SAVES (2026-12-04)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    pg.setDefaultNavigationTimeout(180000);   // the once-after-opening wait, section 18's note
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); };
    const sea = () => pg.evaluate(() => { const h = window.__subShip, gl = document.getElementById("view").getContext("webgl2") || document.getElementById("view").getContext("webgl"); return { sea: h.SEA, n: h.seaN, tris: h.seaTris, tiers: !!h.sea.near, aa: gl.getContextAttributes().antialias, pref: h.seaPref, tag: document.getElementById("view").dataset.sea }; });
    await open(`${base}?cls=corvette&seed=4`); await pg.evaluate(() => localStorage.clear()); await open(`${base}?cls=corvette&seed=4`);
    const auto = await sea(), names = await pg.evaluate(() => { const f = window.__subShip.seaDetailOf; return [f("auto", "Google SwiftShader"), f("auto", "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)"), f("auto", "llvmpipe (LLVM 15.0.7, 256 bits)"), f("auto", "NVIDIA GeForce RTX 3060/PCIe/SSE2"), f("auto", "Intel(R) UHD Graphics 620"), f("auto", ""), f("full", "Google SwiftShader"), f("light", "NVIDIA GeForce RTX 3060")]; });
    ok("!! THE SEA ON AUTO (this browser renders in software): light -- two tiers, under 12,000 triangles (the full sea's 39,200), no antialiasing; auto takes light only for a software renderer's name (SwiftShader, llvmpipe), full for a GPU or no name; a choice of full or light is kept whatever the name",
        auto.pref === "auto" && auto.sea === "light" && auto.tag === "light" && auto.tiers && auto.tris < 12000 && auto.aa === false && names.join() === "light,light,light,full,full,full,full,light" && errs.length === 0, JSON.stringify({ auto, names }));
    // chosen in the settings: kept, said to apply when the page next opens, and taken then; ?sea= wins over what is kept
    await pg.evaluate(() => document.getElementById("settingsBtn").click());
    const opts = await pg.evaluate(() => [...document.querySelectorAll("#seaPref option")].map((o) => [o.value, o.textContent]));
    await pg.selectOption("#seaPref", "full"); const said = await pg.evaluate(() => ({ msg: document.getElementById("seaMsg").textContent, kept: localStorage.getItem("subShip.sea"), still: window.__subShip.SEA }));
    await open(`${base}?cls=corvette&seed=4`); const full = await sea(); await open(`${base}?cls=corvette&seed=4&sea=light`); const byUrl = await sea();
    ok("!! THE SEA BY CHOICE: the setting offers auto (saying which it gives here), full and light; a change is kept and said to apply when the page next opens (not before), and then the full sea -- the 140-cell grid, antialiased; ?sea=light wins over what is kept",
        opts.map((o) => o[0]).join() === "auto,full,light" && opts[0][1] === "auto (light here)" && said.kept === "full" && said.msg === "the full sea from the next time the page opens" && said.still === "light"
        && full.sea === "full" && full.n === 140 && !full.tiers && full.tris === 39200 && full.aa === true && full.pref === "full" && byUrl.sea === "light" && byUrl.tiers && byUrl.aa === false && errs.length === 0, JSON.stringify({ opts, said, full, byUrl }));
    // WHAT IT SAVES: the frame time, light against full, here (software rendering): light under 80% of full (measured 41 ms against 91-95 ms for the 70-cell light
    // sea; 57-76 ms against 154-167 ms for the two tiers, on a busier machine)
    const frameMs = async (v) => { await open(`${base}?cls=corvette&seed=4&sea=${v}`); await pg.waitForTimeout(4000); return pg.evaluate(async () => { const f0 = window.__subShip.frames, t0 = performance.now(); await new Promise((r) => setTimeout(r, 6000)); return (performance.now() - t0) / Math.max(1, window.__subShip.frames - f0); }); };
    const msFull = await frameMs("full"), msLight = await frameMs("light");
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    ok("!! WHAT THE LIGHT SEA SAVES: a frame under 80% of the full sea's, on this software renderer", msLight < msFull * 0.8 && errs.length === 0, JSON.stringify({ msFull: +msFull.toFixed(1), msLight: +msLight.toFixed(1) }));
});
console.log("22. YOUR MATE'S STATION IN A REPLAY, A FRIEND'S LINK INTO THE RACE, MEASURE MY FRAME RATE, THE LIGHT SEA'S TWO TIERS (2026-12-04)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    pg.setDefaultNavigationTimeout(180000);   // the once-after-opening wait, section 18's note
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); };
    const local = (url) => url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base);
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); });
    // YOUR MATE'S STATION IN A REPLAY: a pair game (the hider, seed 6, the agree hold) played, the station ring's place on your mate's map and the station kept every
    // 5 s; then its replay at the same times -- the ring where the game drew it, and the station the same, including after the mate moved to its second station
    await open(`${base}?mission=huntHider&seed=6&pause=1&mateHelm=agree`);
    const live = await pg.evaluate(() => { const h = window.__subShip, cv = document.getElementById("mateMap"), seen = [];
        for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) { h.advance(1); if (i % 5 === 0) seen.push([h.state.t, cv.dataset.station || null, JSON.stringify(h.live.mate.station())]); }
        return { seen, replay: h.replayUrl, raceHash: h.replayUrl.split("#")[1] }; });
    await open(local(live.replay).replace("#", "?pause=1#"));
    const back = await pg.evaluate((seen) => { const h = window.__subShip, cv = document.getElementById("mateMap"); return seen.map(([t]) => { h.at(t); return [cv.dataset.station || null, JSON.stringify(h.live.mate.stationAt(t))]; }); }, live.seen);
    const near = (a, b) => a && b && a.split(",").every((v, i) => Math.abs(+v - +b.split(",")[i]) < 1.5), kinds = new Set(live.seen.map((x) => x[2]));
    const same = live.seen.filter(([, ring, st], i) => near(ring, back[i][0]) && st === back[i][1]).length;
    ok("!! YOUR MATE'S STATION, IN THE REPLAY: at each time the ring drawn where the game drew it (to 1.5 px) and the station the one the mate kept then -- across the change from its first station to its second",
        kinds.size >= 2 && same === live.seen.length && errs.length === 0, JSON.stringify({ kinds: [...kinds], same, n: live.seen.length, diff: live.seen.map((x, i) => [x[0], x[1], back[i][0], x[2], back[i][1]]).filter((x, i) => !(near(x[1], x[2]) && x[3] === x[4])).slice(0, 3) }));
    // A FRIEND'S LINK INTO THE RACE: one friend's latest race (a real run, raced) opened on its own reopens as that race -- the ghost, whose run, what they won by --
    // with the offer over it; taken, that friend kept under the race's own key; closed, the race's link stays (only the offer's part gone). A friend's entry that is
    // not a race is offered where it opened.
    const F = { key: `${live.raceHash}&ghost=1`, by: "Zoë", won: 1.25, mission: "hunt the hider", you: "ship", last: "you", lastYou: 1, lastGhost: 0.5, when: 5, tally: { won: 1, lost: 0, tied: 0 } };
    const code = await pg.evaluate((F) => window.__subShip.friendCode(F), F);
    await pg.goto("about:blank"); await pg.goto(`${base}?pause=1#friend=${code}`); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1 && /(^#|&)r=/.test(location.hash), null, { timeout: 120000 });
    const raced = await pg.evaluate(() => ({ racing: window.__subShip.state.racing, ghost: !!window.__subShip.live && !!window.__subShip.live.ghost, by: (document.getElementById("raceBy") || {}).textContent || "", offer: !document.getElementById("friendsOffer").hidden, text: document.getElementById("friendsOfferText").textContent, hash: location.hash, search: location.search }));
    // taken, and the race played to its end with the offer still open (its part still on the link): the race counted on the same friend -- one entry, two races
    await pg.click("#friendsTake"); const ended = await pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) h.advance(1); const F = h.readFriends(); return { over: !document.getElementById("end").hidden, n: F.length, races: F[0] ? F[0].tally.won + F[0].tally.lost + F[0].tally.tied : 0 }; });
    await pg.click("#friendsSkip");
    const after = await pg.evaluate(() => ({ F: window.__subShip.readFriends(), hash: location.hash }));
    const plain = await pg.evaluate((F) => window.__subShip.friendCode({ ...F, key: "seed=3&mission=survive" }), F);
    await open(`${base}?pause=1#friend=${plain}`); const notRace = await pg.evaluate(() => ({ offer: !document.getElementById("friendsOffer").hidden, racing: window.__subShip.state.racing, hash: location.hash.slice(0, 8) }));
    ok("!! A FRIEND'S LINK INTO THE RACE: opened, the race against that run (the ghost, \"racing Zoë's run -- they won its own race by 1.25\", the page's settings kept) with the offer over it; taken, the friend kept under the race's key, and the race once over counted on that same friend; closed, the race's link stays without the offer; a friend that is not a race offered where it opened",
        raced.racing && raced.ghost && raced.by === "racing Zoë's run -- they won its own race by 1.25" && raced.offer && /latest race against Zoë/.test(raced.text) && /&friend=/.test(raced.hash) && raced.search === "?pause=1"
        && ended.over && ended.n === 1 && ended.races === 2 && after.F.length === 1 && after.F[0].key === F.key && /(^#|&)r=/.test(after.hash) && /&ghost=1/.test(after.hash) && !/friend=/.test(after.hash) && notRace.offer && !notRace.racing && notRace.hash === "#friend=" && errs.length === 0,
        JSON.stringify({ raced: { ...raced, hash: raced.hash.slice(0, 40) }, ended, after: { n: after.F.length, key: after.F[0] && after.F[0].key === F.key, hash: after.hash.slice(-60) }, notRace }));
    // MEASURE MY FRAME RATE: the button measures, keeps what it measured (and on which sea), and says what it means -- on the light sea, only its cost; on the full sea
    // (chosen), slow here, so choose light. A kept measurement on the full sea slower than 30 a second makes auto light; faster, or taken on the light sea, does not
    await open(`${base}?cls=corvette&seed=4`); await pg.evaluate(() => document.getElementById("settingsBtn").click()); await pg.click("#seaMeasure");
    await pg.waitForFunction(() => /a frame/.test(document.getElementById("seaMsg").textContent), null, { timeout: 30000 });
    const onLight = await pg.evaluate(() => ({ msg: document.getElementById("seaMsg").textContent, kept: JSON.parse(localStorage.getItem("subShip.seaMs")) }));
    await open(`${base}?cls=corvette&seed=4&sea=full`); await pg.evaluate(() => document.getElementById("settingsBtn").click()); await pg.click("#seaMeasure");
    await pg.waitForFunction(() => /a frame/.test(document.getElementById("seaMsg").textContent), null, { timeout: 30000 });
    const onFull = await pg.evaluate(() => { const f = window.__subShip.seaDetailOf, G = "NVIDIA GeForce RTX 3060"; return { msg: document.getElementById("seaMsg").textContent, kept: JSON.parse(localStorage.getItem("subShip.seaMs")),
        rule: [f("auto", G, { ms: 60, sea: "full" }), f("auto", G, { ms: 20, sea: "full" }), f("auto", G, { ms: 60, sea: "light" }), f("auto", G, null), f("full", G, { ms: 90, sea: "full" })] }; });
    ok("!! MEASURE MY FRAME RATE: measured and kept with the sea it was measured on; on the light sea it says only that; on a chosen full sea, slow here, it says so and to choose light; auto goes light on a slow full-sea measurement only",
        /^\d+ ms a frame \(\d+ a second\) on the light sea$/.test(onLight.msg) && onLight.kept.sea === "light" && onLight.kept.ms > 0 && /^\d+ ms a frame \(\d+ a second\): slow for the full sea -- choose light for a smoother game$/.test(onFull.msg)
        && onFull.kept.sea === "full" && onFull.kept.ms > 1000 / 30 && onFull.rule.join() === "light,full,full,full,full" && errs.length === 0, JSON.stringify({ onLight, onFull }));
    // THE LIGHT SEA'S TWO TIERS: a fine near tier (cells the full sea's) where the camera looks and a coarse far one, the near drawn first and the far after it
    // (2026-12-05: blended at the edge, section 23 -- the stencil that cut them is gone); the near tier follows the view, rebuilt when that point crosses a 100 m square
    await open(`${base}?cls=corvette&seed=4&sea=light&pause=1`);
    const tiers = await pg.evaluate(() => { const h = window.__subShip, S = h.sea, gl = document.getElementById("view").getContext("webgl2"), T = window.__subShip.THREE || null, nm = S.near.material, fm = S.far.material, p = h.seaLookPoint(), cell = (w) => (2 * w.half) / w.n;
        // where the camera's view meets the sea, worked here from the camera itself (its matrix's -z), capped at 600 m out
        const c = h.camera.position, e = h.camera.matrixWorld.elements, dir = [-e[8], -e[9], -e[10]], fl = Math.hypot(dir[0], dir[2]), dd = dir[1] < -1e-3 ? Math.min(600, (c.y / -dir[1]) * fl) : 600, own = [c.x + (dir[0] / fl) * dd, c.z + (dir[2] / fl) * dd];
        return { stencil: [nm.stencilWrite, fm.stencilWrite], near: [nm.userData.fade.uSeaS.value, S.near.mesh.renderOrder], far: [fm.userData.fade.uSeaS.value, S.far.mesh.renderOrder], cells: [cell(S.near.water), cell(S.far.water)], half: S.near.water.half, centre: h.seaCentre, look: p.map((v) => Math.round(v / 100) * 100), own: own.map((v) => Math.round(v / 100) * 100), fromCam: Math.hypot(own[0] - c.x, own[1] - c.z) }; });
    const moved = await pg.evaluate(() => { const h = window.__subShip, c0 = JSON.stringify(h.seaCentre); document.getElementById("follow").value = "sub"; document.getElementById("follow").dispatchEvent(new Event("change")); h.at(200); return new Promise((r) => setTimeout(() => r({ c0, c1: JSON.stringify(h.seaCentre), look: JSON.stringify(h.seaLookPoint().map((v) => Math.round(v / 100) * 100)) }), 1500)); });
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    ok("!! THE LIGHT SEA'S TWO TIERS: the near tier (cells 12.9 m, the full sea's; 400 m about where the camera looks) fading out at its edge and drawn first, the far tier (60 m cells) fading in there and drawn after; no stencil; the near tier moves with the view",
        tiers.stencil.join() === "false,false" && tiers.near.join() === "1,2" && tiers.far.join() === "-1,3" && Math.abs(tiers.cells[0] - 1800 / 140) < 0.1 && tiers.cells[1] === 60 && tiers.half === 400
        && JSON.stringify(tiers.centre) === JSON.stringify(tiers.own) && tiers.fromCam > 50 && JSON.stringify(tiers.centre) === JSON.stringify(tiers.look) && moved.c1 !== moved.c0 && moved.c1 === moved.look && errs.length === 0, JSON.stringify({ tiers, moved }));
});
console.log("23. THE SEA'S TIERS BLENDED, THE SEA OFFER AFTER A SLOW GAME, YOUR TALLY AGAINST A FRIEND ON THE END SCREEN (2026-12-05)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    pg.setDefaultNavigationTimeout(180000);   // the once-after-opening wait, section 18's note
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); };
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); });
    // THE TIERS BLENDED: the sea alone (everything else hidden, no fog), seen from 300 m straight above the near tier's edge, drawn and read at once -- the column
    // brightness steps less across the cut's place with the blend than with the band cut to nothing; inside the near tier the far tier draws nothing (the near tier hidden: there, only the background -- read from a shot with no sea at all)
    await open(`${base}?cls=corvette&seed=4&sea=light&pause=1`);
    const blend = await pg.evaluate(() => { const h = window.__subShip, S = h.sea, T = h.camera, sc = h.scene, keep = new Set([S.mesh]), hid = [];
        for (const o of sc.children) if (!keep.has(o) && o.visible && !o.isLight) { o.visible = false; hid.push(o); } const fog = sc.fog; sc.fog = null;
        const c = S.centre, edge = h.NEAR_HALF - 4 - h.SEA_BLEND / 2, cv = document.createElement("canvas"); cv.width = h.renderer.domElement.width; cv.height = h.renderer.domElement.height; const g = cv.getContext("2d");
        const shoot = (x, z) => { T.position.set(x, 300, z); T.up.set(0, 0, -1); T.lookAt(x, 0, z); T.updateMatrixWorld(); h.renderer.render(sc, T); g.drawImage(h.renderer.domElement, 0, 0); return g.getImageData(0, 0, cv.width, cv.height).data; };
        const cols = (px) => { const W = cv.width, H = cv.height, out = []; for (let b = 0; b < W / 16; b++) { let sum = 0, n = 0; for (let y = 0; y < H; y += 2) for (let x = b * 16; x < b * 16 + 16; x++) { const i = (y * W + x) * 4; sum += px[i] + px[i + 1] + px[i + 2]; n++; } out.push(sum / n); } return out; };
        // the cut's own place on the screen (the band's outer end, SEA_EDGE_IN inside the near tier): the brightness just inside it against just outside it, over the
        // whole height -- a hard cut is near water against far water there; blended, the near tier has faded out on both sides
        const P = () => { const v = new (h.camera.position.constructor)(c[0] + h.NEAR_HALF - 4, 0, c[1]).project(T); return Math.round((v.x + 1) / 2 * cv.width); };
        const step = (px) => { const W = cv.width, H = cv.height, p = P(), mean = (x0, x1) => { let sum = 0, n = 0; for (let y = 0; y < H; y += 2) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 4; sum += px[i] + px[i + 1] + px[i + 2]; n++; } return sum / n; }; return Math.abs(mean(p - 20, p - 4) - mean(p + 4, p + 20)); };
        const F = [S.near.material.userData.fade, S.far.material.userData.fade], band = F[0].uSeaB.value;
        const soft = step(shoot(c[0] + edge, c[1])); for (const f of F) f.uSeaB.value = 0.01; const hard = step(shoot(c[0] + edge, c[1])); for (const f of F) f.uSeaB.value = band;
        // inside: the near tier hidden, the far tier alone over a patch well inside the band -- the background's colour (the scene's) everywhere there
        S.mesh.visible = false; const ref = shoot(c[0] + 100, c[1]), bg = [ref[0], ref[1], ref[2]]; S.mesh.visible = true;   // the background as drawn
        S.near.mesh.visible = false; const px = shoot(c[0] + 100, c[1]), W = cv.width, diff = (p, i) => Math.abs(p[i] - bg[0]) + Math.abs(p[i + 1] - bg[1]) + Math.abs(p[i + 2] - bg[2]); let off = 0, n = 0; for (let y = 200; y < 400; y += 7) for (let x = 300; x < 600; x += 7) { const i = (y * W + x) * 4; n++; if (diff(px, i) > 6) off++; }
        const out = shoot(c[0] + h.NEAR_HALF + 120, c[1]); let seaOut = 0; for (let y = 200; y < 400; y += 7) for (let x = 300; x < 600; x += 7) { const i = (y * W + x) * 4; if (diff(out, i) > 6) seaOut++; }
        S.near.mesh.visible = true; sc.fog = fog; for (const o of hid) o.visible = true;
        // the far tier's share keeps the sea's opacity through the band: near (opacity x f) over far adds to the sea's own opacity, not to more nor to less
        const gl = h.renderer.getContext(), srcs = (h.renderer.info.programs || []).map((p) => (gl.getAttachedShaders(p.program) || []).map((sh) => gl.getShaderSource(sh)).join("\n")), keeps = srcs.some((t) => t.includes("(1.0 - (1.0 - opacity) / (1.0 - opacity * f)) / opacity"));
        return { soft: +soft.toFixed(1), hard: +hard.toFixed(1), band, inside: off / n, outside: seaOut / n, keeps, signs: F.map((f) => f.uSeaS.value), centres: F.map((f) => [f.uSeaC.value.x, f.uSeaC.value.y].join()), centre: c.join() }; });
    ok("!! THE SEA'S TIERS BLENDED: across the near tier's edge the brightness steps under half as much as with the band cut to nothing; the far tier draws nothing well inside the near tier, and draws outside it; both blended about the near tier's centre",
        blend.soft < blend.hard * 0.5 && blend.hard > 3 && blend.band === 60 && blend.keeps && blend.inside === 0 && blend.outside > 0.9 && blend.signs.join() === "1,-1" && blend.centres.every((x) => x === blend.centre) && errs.length === 0, JSON.stringify(blend));
    // THE SEA OFFER: on the full sea, a first game whose frames ran slower than 30 a second ends with the offer -- how fast it ran -- and "Measure and decide": slow
    // here, "Use the light sea" takes the light sea from the next open. Once only: the next slow game, no offer; on the light sea, or with a measurement kept, none
    const slowGame = async (url) => { await open(url); return pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 40; i++) h.gameFrames.push(100); for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) h.advance(1);
        const o = document.getElementById("seaOffer"); return o ? { shown: true, text: document.getElementById("seaOfferText").textContent, go: !!document.getElementById("seaOfferGo") } : { shown: false }; }); };
    await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); });   // (nothing kept from before: an earlier section measures the frame rate)
    const first = await slowGame(`${base}?cls=corvette&seed=4&play=sub&pause=1&sea=full`);
    await pg.evaluate(() => document.getElementById("seaOfferGo").click()); await pg.waitForFunction(() => /a frame/.test(document.getElementById("seaOfferText").textContent) || document.getElementById("seaOfferLight"), null, { timeout: 90000, polling: 500 });   // (polled: frames crawl in the once-after-opening wait)
    const measured = await pg.evaluate(() => ({ text: document.getElementById("seaOfferText").textContent, light: !!document.getElementById("seaOfferLight"), kept: JSON.parse(localStorage.getItem("subShip.seaMs")) }));
    await pg.evaluate(() => document.getElementById("seaOfferLight").click()); const took = await pg.evaluate(() => ({ text: document.getElementById("seaOfferText").textContent, pref: localStorage.getItem("subShip.sea") }));
    await pg.evaluate(() => { localStorage.removeItem("subShip.sea"); localStorage.removeItem("subShip.seaMs"); }); const again = await slowGame(`${base}?cls=corvette&seed=5&play=sub&pause=1&sea=full`);
    await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); }); const onLight = await slowGame(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); localStorage.setItem("subShip.seaMs", JSON.stringify({ ms: 20, sea: "full", when: 1 })); }); const measuredBefore = await slowGame(`${base}?cls=corvette&seed=4&play=sub&pause=1&sea=full`);
    await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); }); const fast = await (async () => { await open(`${base}?cls=corvette&seed=4&play=sub&pause=1&sea=full`); return pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 40; i++) h.gameFrames.push(20); for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) h.advance(1); return !!document.getElementById("seaOffer"); }); })();
    // and the frame times are the game's own: a live game played unpaused records them
    await pg.evaluate(() => localStorage.clear()); await open(`${base}?cls=corvette&seed=4&play=sub`); await pg.waitForTimeout(2500); const recorded = await pg.evaluate(() => window.__subShip.gameFrames.length);
    ok("!! THE SEA OFFER: after a slow first game on the full sea (about 10 frames a second), offered on the end screen; measured, slow here, \"Use the light sea\" takes it from the next open; never again after; not on the light sea, nor with a measurement kept, nor after a game that ran fast; a live game records its frame times",
        first.shown && first.text === "This game ran at about 10 frames a second. A lighter sea may run smoother." && first.go && measured.light && /slow for the full sea/.test(measured.text) && measured.kept.sea === "full"
        && took.pref === "light" && took.text === "the light sea from the next time the page opens" && !again.shown && !onLight.shown && !measuredBefore.shown && !fast && recorded > 10 && errs.length === 0,
        JSON.stringify({ first, measured: { ...measured, kept: measured.kept && measured.kept.sea }, took, again: again.shown, onLight: onLight.shown, measuredBefore: measuredBefore.shown, fast, recorded }));
    // YOUR TALLY AGAINST A FRIEND: a race against a named run ends with your tally against it -- a race, then two -- and "your friends" opens the list; the name
    // only as text; a race against a run with no name or margin (no friend kept) shows no tally
    await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); });
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); const runHash = await pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) h.advance(1); return h.replayUrl.split("#")[1]; });
    const race = async (extra) => { await open(`${base}?pause=1#${runHash}&ghost=1${extra}`); return pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) h.advance(1); const t = document.getElementById("friendTally"); return t ? { text: t.firstChild.textContent, html: t.innerHTML, btn: !!document.getElementById("friendsOpen") } : null; }); };
    const one = await race("&by=%3Ci%3EZo%C3%AB%3C%2Fi%3E"), two = await race("&by=%3Ci%3EZo%C3%AB%3C%2Fi%3E");
    await pg.click("#friendsOpen"); const list = await pg.evaluate(() => ({ shown: !document.getElementById("scores").hidden, rows: document.querySelectorAll("#friends tr").length, focus: document.activeElement && document.activeElement.id }));
    const nameless = await race("");
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    const tallyRe = (n) => new RegExp(`^you against iZoë/i in free play: \\d+ won, \\d+ lost(, \\d+ tied)? \\(${n === 1 ? "1 race" : `${n} races`}\\)$`);
    ok("!! YOUR TALLY AGAINST A FRIEND: the race's end shows your tally against that run -- 1 race, then 2 -- its name as text (\"<i>Zoë</i>\" cleaned, no tag in the page); \"your friends\" opens the list; a race against a nameless run shows none",
        one && two && tallyRe(1).test(one.text) && tallyRe(2).test(two.text) && !/<i>/.test(two.html) && one.btn && list.shown && list.rows === 2 && list.focus === "scoresClose" && nameless === null && errs.length === 0,
        JSON.stringify({ one: one && one.text, two: two && two.text, list, nameless }));
});

console.log("24. YOUR FRIENDS IN ORDER OF YOUR RECORD, THE FINE SEA GROWN ON A FAST COMPUTER, THE KEPT MEASUREMENT IN THE SETTINGS (2026-12-05)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    pg.setDefaultNavigationTimeout(180000);   // the once-after-opening wait, section 18's note
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000, polling: 500 }); };
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); });
    // YOUR FRIENDS IN ORDER: the friends who have beaten you most first (wins less losses, lowest first), then the more raced, then as kept; each row's "rematch"
    // names whose run it is; the kept list keeps its own order
    const F = [["Ann", 3, 1, 0], ["Bo", 0, 1, 0], ["Cy", 1, 2, 0], ["Di", 0, 0, 2], ["Ed", 0, 1, 0]].map(([by, won, lost, tied], i) => ({ key: `r=0.2.1*4.0*9&seed=${10 + i}&ghost=1`, by, won: 1, mission: "free play", you: "sub", last: "you", tally: { won, lost, tied } }));
    const friends = await pg.evaluate((F) => { const h = window.__subShip; localStorage.setItem("subShip.friends", JSON.stringify(F)); const pure = h.friendsByRecord(F).map((f) => f.by); document.getElementById("scoresBtn").click();
        const rows = [...document.querySelectorAll("#friends tr")].slice(1), a = rows.map((r) => r.querySelector("a.raceAgain"));
        return { pure, shown: rows.map((r) => r.children[0].textContent.split(" ")[0]), text: a.map((x) => x && x.textContent), label: a.map((x) => x && x.getAttribute("aria-label")), firstHref: a[0] && a[0].getAttribute("href"), note: (document.getElementById("friendsOrder") || {}).textContent, kept: h.readFriends().map((f) => f.by), empty: h.friendsByRecord([]).length }; }, F);
    ok("!! YOUR FRIENDS IN ORDER OF YOUR RECORD: the friends who have beaten you most first, then the more raced, then as kept (Cy, Bo, Ed, Di, Ann), said above the list; each a \"rematch\" naming whose run it races, into that race; the kept list not reordered",
        friends.pure.join() === "Cy,Bo,Ed,Di,Ann" && friends.shown.join() === "Cy,Bo,Ed,Di,Ann" && friends.text.every((t) => t === "rematch") && friends.label[0] === "rematch Cy" && friends.label[4] === "rematch Ann"
        && /seed=12&ghost=1&by=Cy/.test(friends.firstHref || "") && friends.note === "the friends who have beaten you most first" && friends.kept.join() === "Ann,Bo,Cy,Di,Ed" && friends.empty === 0 && errs.length === 0, JSON.stringify(friends));
    // THE FINE SEA GROWN: the rule (a measurement on the light sea at 60 a second or quicker grows it; measured grown, it stays while under 30 a second), and the
    // page under each -- the near tier 600 m with twice the cells (the same 12.9 m), faded at its own edge; the full sea untouched
    const rule = await pg.evaluate(() => { const t = window.__subShip.nearTierOf, L = (ms, near) => ({ ms, sea: "light", when: 1, ...(near ? { near } : {}) });
        return [t("light", null), t("light", { ms: 5, sea: "full", when: 1 }), t("light", L(12, 400)), t("light", L(16.6)), t("light", L(17, 400)), t("light", L(25, 600)), t("light", L(33, 600)), t("light", L(34, 600)), t("full", L(12, 400))].join(); });
    const seaUnder = async (m, sea = "light") => { await pg.evaluate((m) => { if (m) localStorage.setItem("subShip.seaMs", JSON.stringify(m)); else localStorage.removeItem("subShip.seaMs"); }, m); await open(`${base}?cls=corvette&seed=4&sea=${sea}&pause=1`);
        return pg.evaluate(() => { const h = window.__subShip, S = h.sea, fades = S.near ? [S.near.material, S.far.material].map((x) => x.userData.fade.uSeaH.value) : [];
            return { tier: h.NEAR_TIER, half: h.NEAR_HALF, tris: S.tris(), cell: S.near ? +((2 * S.near.water.half) / S.near.water.n).toFixed(1) : null, fades: fades.join(), ds: document.getElementById("view").dataset.near }; }); };
    const plain = await seaUnder(null), fast = await seaUnder({ ms: 12, sea: "light", when: Date.now(), near: 400 }), slowGrown = await seaUnder({ ms: 40, sea: "light", when: Date.now(), near: 600 }), full = await seaUnder({ ms: 12, sea: "light", when: Date.now(), near: 400 }, "full");
    // measured on the grown tier here (a software renderer, slow): kept with the tier it was measured on, and the fine sea goes back from the next open
    await seaUnder({ ms: 12, sea: "light", when: Date.now(), near: 400 }); const said = await pg.evaluate(async () => { const told = []; const m = await window.__subShip.measureFrameRate((t) => told.push(t)); return { near: m.near, slow: m.ms > 1000 / 30, msg: told[told.length - 1], kept: JSON.parse(localStorage.getItem("subShip.seaMs")).near }; });
    const back = await pg.evaluate(() => window.__subShip.nearTierOf("light", JSON.parse(localStorage.getItem("subShip.seaMs"))));
    ok("!! THE FINE SEA GROWN ON A FAST COMPUTER: a light-sea measurement at 60 a second or quicker grows the near tier (600 m, 12.9 m cells, about twice the triangles, faded at its own edge); measured grown it stays under 30 a second and goes back over; a full-sea measurement or the full sea, never",
        rule === "base,base,grown,grown,base,grown,grown,base,base" && plain.tier === "base" && plain.half === 400 && plain.tris === 9488 && plain.cell === 12.9 && plain.fades === "396,396" && plain.ds === "base"
        && fast.tier === "grown" && fast.half === 600 && fast.tris === 19098 && fast.cell === 12.9 && fast.fades === "596,596" && fast.ds === "grown" && slowGrown.tier === "base" && slowGrown.tris === 9488
        && full.tier === "base" && full.tris === 39200 && full.ds === "" && said.near === 600 && said.kept === 600 && (said.slow ? back === "base" && / on the light sea -- the fine sea back to its usual size from the next time the page opens$/.test(said.msg) : back === "grown" && / on the light sea$/.test(said.msg)) && errs.length === 0,
        JSON.stringify({ rule, plain, fast, slowGrown, full, said, back }));
    // THE KEPT MEASUREMENT IN THE SETTINGS: what was measured, on which sea and fine sea, how long ago -- or that there is none; the button "measure again" once
    // there is one, and a measurement taken there said at once
    const words = await pg.evaluate(() => { const k = window.__subShip.seaKeptText, now = 1e12; return [k(null, now), k({ ms: 20, sea: "full", when: now - 2 * 3600000 }, now), k({ ms: 12.4, sea: "light", near: 600, when: now - 30000 }, now), k({ ms: 30, sea: "light", near: 400, when: now - 86400000 }, now), k({ ms: 30, sea: "full", when: now - 5 * 60000 }, now)]; });
    await pg.evaluate(() => localStorage.removeItem("subShip.seaMs")); await open(`${base}?cls=corvette&seed=4&sea=full&pause=1`);
    const before = await pg.evaluate(() => { document.getElementById("settingsBtn").click(); return { btn: document.getElementById("seaMeasure").textContent, kept: document.getElementById("seaKept").textContent }; });
    await pg.evaluate(() => document.getElementById("seaMeasure").click()); await pg.waitForFunction(() => document.getElementById("seaMeasure").textContent === "measure again", null, { timeout: 90000, polling: 500 });
    const after = await pg.evaluate(() => ({ btn: document.getElementById("seaMeasure").textContent, kept: document.getElementById("seaKept").textContent, msg: document.getElementById("seaMsg").textContent }));
    await open(`${base}?cls=corvette&seed=4&sea=full&pause=1`); const reopened = await pg.evaluate(() => { document.getElementById("settingsBtn").click(); return { btn: document.getElementById("seaMeasure").textContent, kept: document.getElementById("seaKept").textContent }; });
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    ok("!! THE KEPT MEASUREMENT IN THE SETTINGS: how fast, on which sea (and fine sea), how long ago, or none yet; \"measure my frame rate\" until there is one, then \"measure again\"; a measurement there said at once and kept for the next open",
        words[0] === "not measured yet: auto goes by what the computer says it is" && words[1] === "last measured 2 h ago: 20 ms a frame (50 a second) on the full sea" && words[2] === "last measured just now: 12 ms a frame (81 a second) on the light sea, the wider fine sea"
        && words[3] === "last measured 1 day ago: 30 ms a frame (33 a second) on the light sea, the usual fine sea" && words[4] === "last measured 5 min ago: 30 ms a frame (33 a second) on the full sea"
        && before.btn === "measure my frame rate" && before.kept === words[0] && after.btn === "measure again" && /^last measured just now: \d+ ms a frame \(\d+ a second\) on the full sea$/.test(after.kept) && /ms a frame/.test(after.msg)
        && reopened.btn === "measure again" && /^last measured (just now|1 min ago): /.test(reopened.kept) && errs.length === 0, JSON.stringify({ words, before, after, reopened }));
});

console.log("25. THE HARD MATE'S STATION AT THE START, ONLY THE FRIENDS WHO BEAT YOU LAST TIME, THE FINE SEA SHOWN BOTH WAYS (2026-12-05)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    pg.setDefaultNavigationTimeout(180000);   // the once-after-opening wait, section 18's note
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000, polling: 500 }); };
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); });
    // THE HARD MATE'S STATION AT THE START: on hard as the sub against the hedgehog, the opening box says where the mate keeps station -- the station it is given --
    // and when a registered study last moved it; not on normal, not with an escort named, not in a replay
    const said = async (url) => { await open(url); return pg.evaluate(() => { const h = window.__subShip, el = document.getElementById("hardMate"), e = (h.run.sc.escorts || [])[0];
        return { text: el ? el.textContent : null, inKeys: !!(el && el.closest("#keys")), station: e ? [e.station[0], Math.abs(e.station[1])].join() : null, line: h.hardMateLine(), replay: h.replayUrl }; }); };
    const hard = await said(`${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&diff=hard&pause=1`), normal = await said(`${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&diff=normal&pause=1`), screen = await said(`${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&diff=hard&escort=screen&pause=1`);
    await pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) h.advance(1); });
    await open(`${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&diff=hard&pause=1`); const runUrl = await pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) h.advance(1); return h.replayUrl; });
    await open(base + "?watch=1#" + runUrl.split("#")[1]); const inReplay = await pg.evaluate(() => !!document.getElementById("hardMate"));
    ok("!! THE HARD MATE'S STATION AT THE START: hard as the sub against the hedgehog, the opening box says \"the hard ship's mate keeps station 200 m ahead and 125 m off (moved 2026-12-05 by a registered study)\" -- the station the mate is given; not on normal, with an escort named, or in a replay",
        hard.text === "the hard ship's mate keeps station 200 m ahead and 125 m off (moved 2026-12-05 by a registered study)" && hard.inKeys && hard.station === "200,125" && hard.line === hard.text
        && normal.text === null && screen.text === null && !inReplay && errs.length === 0, JSON.stringify({ hard, normal: normal.text, screen: screen.text, inReplay }));
    // ONLY THE FRIENDS WHO BEAT YOU LAST TIME: a box above the list keeps to the friends whose run won the latest race (still in order of your record), kept for the
    // next open; none of them, it says so; unticked, all again
    const F = [["Ann", 3, 1, "you"], ["Bo", 0, 1, "ghost"], ["Cy", 1, 2, "ghost"], ["Di", 0, 0, "tie"], ["Ed", 0, 1, "you"]].map(([by, won, lost, last], i) => ({ key: `r=0.2.1*4.0*9&seed=${10 + i}&ghost=1`, by, won: 1, mission: "free play", you: "sub", last, tally: { won, lost, tied: 0 } }));
    const rows = () => pg.evaluate(() => ({ names: [...document.querySelectorAll("#friends tr")].slice(1).map((r) => r.children[0].textContent.split(" ")[0]), box: !!document.getElementById("friendsBeatMe"), ticked: !!(document.getElementById("friendsBeatMe") || {}).checked, none: !!document.getElementById("friendsNone"), focus: document.activeElement && document.activeElement.id }));
    await pg.evaluate((F) => { localStorage.clear(); localStorage.setItem("subShip.friends", JSON.stringify(F)); }, F); await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await pg.evaluate(() => document.getElementById("scoresBtn").click()); const all = await rows();
    await pg.evaluate(() => document.getElementById("friendsBeatMe").click()); const beat = await rows(); const kept = await pg.evaluate(() => localStorage.getItem("subShip.friendsBeatMe"));
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => document.getElementById("scoresBtn").click()); const reopened = await rows();
    await pg.evaluate((F) => { localStorage.setItem("subShip.friends", JSON.stringify(F.filter((f) => f.last !== "ghost"))); const s = document.getElementById("scoresBtn"); s.click(); s.click(); }, F); const noneBeat = await rows();
    await pg.evaluate(() => document.getElementById("friendsBeatMe").click()); const unticked = await rows();
    const pure = await pg.evaluate((F) => F.filter(window.__subShip.beatYouLast).map((f) => f.by).join(), F);
    ok("!! ONLY THE FRIENDS WHO BEAT YOU LAST TIME: ticked, the list keeps to them (Cy, Bo -- still in order of your record), kept for the next open; none of them, it says so; unticked, all of them again",
        all.names.join() === "Cy,Bo,Ed,Di,Ann" && all.box && !all.ticked && !all.none && beat.names.join() === "Cy,Bo" && beat.ticked && beat.focus === "friendsBeatMe" && kept === '{"*":true}'
        && reopened.names.join() === "Cy,Bo" && reopened.ticked && noneBeat.names.length === 0 && noneBeat.none && unticked.names.join() === "Ed,Di,Ann" && !unticked.ticked && pure === "Bo,Cy" && errs.length === 0,
        JSON.stringify({ all, beat, kept, reopened, noneBeat, unticked, pure }));
    // THE FINE SEA SHOWN BOTH WAYS: "show the two fine seas" in the settings on the light sea, at any time (2026-12-05: it was offered once, after the first
    // measurement) -- the fine sea switched to the wider one and back, said as it goes, both tiers fading at its edge each time, ending on the one in use; still
    // there after a measurement; not on the full sea
    await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); }); await open(`${base}?cls=corvette&seed=4&sea=light&pause=1`);
    const tiers = () => pg.evaluate(() => { const S = window.__subShip.sea; return { half: S.nearHalf, tris: S.tris(), fades: [S.near.material, S.far.material].map((m) => m.userData.fade.uSeaH.value).join() }; });
    const steps = await pg.evaluate(async () => { const h = window.__subShip, S = h.sea, out = []; out.push({ half: S.setNear("grown"), tris: S.tris(), fades: [S.near.material, S.far.material].map((m) => m.userData.fade.uSeaH.value).join() }); S.setNear("base"); return out; });
    await pg.evaluate(() => document.getElementById("settingsBtn").click());
    const offered = await pg.evaluate(() => { const d = document.getElementById("seaDemo"); return d ? d.textContent : null; });
    const told = await pg.evaluate(async () => { const t = []; const shown = await window.__subShip.seaDemo(4, 50, (x) => t.push(x)); return { shown, t }; }); const after = await tiers();
    const odd = await pg.evaluate(async () => (await window.__subShip.seaDemo(3, 50, () => {})).join()); const afterOdd = await tiers();   // (an odd count ends on the wider one: the demo itself must come back)
    await pg.evaluate(() => document.getElementById("seaDemo").click()); await pg.waitForFunction(() => !document.getElementById("seaDemo").disabled && /^back to/.test(document.getElementById("seaMsg").textContent), null, { timeout: 90000, polling: 500 });
    const clicked = await pg.evaluate(() => document.getElementById("seaMsg").textContent); const afterClick = await tiers();
    await open(`${base}?cls=corvette&seed=4&sea=light&pause=1`); await pg.evaluate(() => document.getElementById("settingsBtn").click()); await pg.evaluate(() => window.__subShip.measureFrameRate()); const second = await pg.evaluate(() => !!document.getElementById("seaDemo") && !document.getElementById("seaDemo").disabled);
    await pg.evaluate(() => localStorage.removeItem("subShip.seaMs")); await open(`${base}?cls=corvette&seed=4&sea=full&pause=1`); await pg.evaluate(() => document.getElementById("settingsBtn").click());
    const onFull = await pg.evaluate(async () => { await window.__subShip.measureFrameRate(); return { button: !!document.getElementById("seaDemo"), shown: (await window.__subShip.seaDemo(2, 10, () => {})).length }; });
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    ok("!! THE FINE SEA SHOWN BOTH WAYS: \"show the two fine seas\" in the settings on the light sea, at any time, switches the fine sea wider (600 m, twice the triangles, faded at its edge) and back, saying which, ending on the one in use; still there after a measurement; not on the full sea",
        steps[0].half === 600 && steps[0].tris === 19098 && steps[0].fades === "596,596" && offered === "show the two fine seas" && told.shown.join() === "600,400,600,400"
        && told.t.join("|") === "showing the wider fine sea (600 m)|showing the usual fine sea (400 m)|showing the wider fine sea (600 m)|showing the usual fine sea (400 m)|back to the usual fine sea (400 m), the one in use"
        && after.half === 400 && after.tris === 9488 && after.fades === "396,396" && odd === "600,400,600" && afterOdd.half === 400 && afterOdd.tris === 9488 && afterOdd.fades === "396,396" && clicked === "back to the usual fine sea (400 m), the one in use" && afterClick.tris === 9488 && second && !onFull.button && onFull.shown === 0 && errs.length === 0,
        JSON.stringify({ steps, offered, told, after, odd, afterOdd, clicked, afterClick, second, onFull }));
});

console.log("26. WHERE YOUR MATE KEPT STATION, THE FRIENDS FILTER BY MISSION (2026-12-05)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    pg.setDefaultNavigationTimeout(180000);   // the once-after-opening wait, section 18's note
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000, polling: 500 }); };
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); });
    // WHERE YOUR MATE KEPT STATION: the end screen of a pair game as the ship says the station your mate kept -- or each in turn, with how long, when it moved
    // (the faint-hold mate moves from its first station to its second once it has reacted); the words pure on the stations its watcher kept
    const words = await pg.evaluate(() => { const h = window.__subShip; return [h.stationWords([250, 250]), h.stationWords([-250, -250]), h.stationWords([0, 300]), h.mateStationText([[0, [250, 250]]], 100), h.mateStationText([[0, [250, 250]], [42.3, [0, 300]]], 100), h.mateStationText([[0, [250, 250]], [10, [0, 300]], [30, [-250, 250]]], 50), h.mateStationText([], 10)]; });
    const pair = async (mh) => { await open(`${base}?mission=huntHider&seed=6&pause=1${mh ? `&mateHelm=${mh}` : ""}`); return pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) h.advance(1);
        const el = document.getElementById("mateStation"), st = h.live.mate.stations(); return { text: el ? el.textContent : null, stations: st, want: h.mateStationText(st, h.run.r.ticks / 30), afterDid: !!(el && el.previousElementSibling && el.previousElementSibling.id === "mateDid") }; }); };
    const plain = await pair(""), faint = await pair("faint");
    await open(`${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&diff=hard&pause=1`); const asSub = await pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) h.advance(1); return !!document.getElementById("mateStation"); });
    ok("!! WHERE YOUR MATE KEPT STATION: a pair game's end screen says it, after what your mate did -- one station, or each in turn with how long; the words (ahead, astern, abeam; metres off); not as the sub",
        words[0] === "250 m ahead and 250 m off" && words[1] === "250 m astern and 250 m off" && words[2] === "abeam, 300 m off" && words[3] === "your mate kept station 250 m ahead and 250 m off"
        && words[4] === "your mate kept station 250 m ahead and 250 m off for 42 s, then abeam, 300 m off for 58 s" && words[5] === "your mate kept station 250 m ahead and 250 m off for 10 s, abeam, 300 m off for 20 s, then 250 m astern and 250 m off for 20 s" && words[6] === null
        && plain.text && plain.text === plain.want && plain.afterDid && faint.text === faint.want && faint.stations.length >= 1 && !asSub && errs.length === 0,
        JSON.stringify({ words, plain, faint: { text: faint.text, n: faint.stations.length }, asSub }));
    // THE FRIENDS FILTER BY MISSION: a mission picker over the list (all missions, or one -- kept), and the "beat you last time" box kept for each choice on its own;
    // the earlier kept "1" read as all missions ticked
    const F = [["Ann", "free play", "ghost"], ["Bo", "hunt the hider", "ghost"], ["Cy", "hunt the hider", "you"], ["Di", "free play", "you"]].map(([by, mission, last], i) => ({ key: `r=0.2.1*4.0*9&seed=${20 + i}&ghost=1`, by, won: 1, mission, you: "sub", last, tally: { won: 0, lost: 0, tied: 0 } }));
    const view = () => pg.evaluate(() => ({ names: [...document.querySelectorAll("#friends tr")].slice(1).map((r) => r.children[0].textContent.split(" ")[0]).sort().join(), mission: (document.getElementById("friendsMission") || {}).value, options: [...document.querySelectorAll("#friendsMission option")].map((o) => o.textContent).join("|"), ticked: !!(document.getElementById("friendsBeatMe") || {}).checked, none: (document.getElementById("friendsNone") || {}).textContent || null }));
    const pick = (v) => pg.evaluate((v) => { const s = document.getElementById("friendsMission"); s.value = v; s.dispatchEvent(new Event("change")); }, v), tick = () => pg.evaluate(() => document.getElementById("friendsBeatMe").click());
    await pg.evaluate((F) => { localStorage.clear(); localStorage.setItem("subShip.friends", JSON.stringify(F)); localStorage.setItem("subShip.friendsBeatMe", "1"); }, F); await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await pg.evaluate(() => document.getElementById("scoresBtn").click()); const old = await view();
    await pick("hunt the hider"); const hider = await view(); await tick(); const hiderBeat = await view();
    await pick("free play"); const free = await view(); await pick(""); const back = await view();
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => document.getElementById("scoresBtn").click()); const reopenedAll = await view(); await pick("hunt the hider"); const reopenedHider = await view();
    await tick(); await pick("free play"); await tick(); const freeBeat = await view();
    await pg.evaluate((F) => localStorage.setItem("subShip.friends", JSON.stringify(F.filter((f) => f.by !== "Bo"))), F); await pick("hunt the hider"); await tick(); const noneHider = await view(); await tick(); await pick("free play");
    const keptMission = await pg.evaluate(() => localStorage.getItem("subShip.friendsMission")), keptBeat = await pg.evaluate(() => JSON.parse(localStorage.getItem("subShip.friendsBeatMe")));
    await pg.evaluate((F) => localStorage.setItem("subShip.friends", JSON.stringify(F.filter((f) => f.mission !== "free play"))), F); await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => document.getElementById("scoresBtn").click()); const gone = await view();
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    ok("!! THE FRIENDS FILTER BY MISSION: a picker of all missions or one (kept); the box kept for each on its own (ticked for one mission, not the others; the old \"1\" read as all ticked); none who beat you in that mission said so; a kept mission no longer in the list shows all",
        old.ticked && old.names === "Ann,Bo" && old.mission === "" && old.options === "all missions|free play|hunt the hider" && hider.names === "Bo,Cy" && !hider.ticked && hiderBeat.names === "Bo" && hiderBeat.ticked
        && free.names === "Ann,Di" && !free.ticked && back.names === "Ann,Bo" && back.ticked && reopenedAll.mission === "" && reopenedAll.ticked && reopenedHider.names === "Bo" && reopenedHider.ticked
        && freeBeat.names === "Ann" && freeBeat.ticked && noneHider.names === "" && noneHider.none === "none of your friends beat you last time in hunt the hider" && keptMission === "free play" && JSON.stringify(keptBeat) === '{"*":true,"free play":true}' && gone.mission === "" && gone.names === "Bo" && gone.ticked && errs.length === 0,
        JSON.stringify({ old, hider, hiderBeat, free, back, reopenedAll, reopenedHider, freeBeat, noneHider, keptMission, keptBeat, gone }));
});
console.log("27. THE ENEMY MATE ON THE HARD END SCREEN, EACH FRIEND'S MISSION BESIDE THEIR NAME, L FOR YOUR FRIENDS (2026-12-05)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    pg.setDefaultNavigationTimeout(180000);   // the once-after-opening wait, section 18's note
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000, polling: 500 }); };
    const hard = `${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&diff=hard&pause=1`, toEnd = () => pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) h.advance(1); return !document.getElementById("end").hidden; });
    await open(hard); await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); });
    // THE ENEMY MATE, AS THE SUB ON HARD: watched as your own mate is (the same helm the duel makes, so the same games -- seeds 1-4, the hard ship and its mate at
    // HARD_MATE_AT); the end screen says where it kept station and how long it kept it and hunted you; never shown as "your mate" (no live.mate, no map box)
    const same = await pg.evaluate(async () => { const D = await import("/brain/subShipDuel.mjs"), HELM = await import("/brain/shipHelm.mjs"), AS = await import("/brain/autopilotSub.mjs"), TA = await import("/brain/subTactics.mjs"), h = window.__subShip, out = [];
        for (let seed = 1; seed <= 4; seed++) { const sc = D.scenario(seed, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: h.HARD_MATE_AT, opts: { kgun: true } }] }), e = sc.escorts[0], key = (r) => JSON.stringify([r.score, r.ticks, r.winner, r.subFate]);
            const fly = (mate) => key(D.duel({ tactics: TA.makeTactician(), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...HELM.HEDGEHOG_CREDITED, kgun: true }), ...(mate ? { escortHelm: mate } : {}) }));
            out.push(fly(null) === fly(h.watchedMate(HELM.makeHelm("hedgehog", { base: e.heading, station: e.station, kgun: true }), e.station))); }
        // and the page's own helms for this hard game (helmOf: the hard ship and the watched enemy mate) against the duel's own mate, the trained sub, seeds 1-4
        for (let seed = 1; seed <= 4; seed++) { const sc = D.scenario(seed, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: h.HARD_MATE_AT, opts: { kgun: true } }] }), key = (r) => JSON.stringify([r.score, r.ticks, r.winner, r.subFate]), helms = h.helmOf(null, sc);
            out.push(!!helms.enemyMate && key(D.duel({ tactics: TA.makeTactician(), pilot: AS.pilot() }, sc, helms)) === key(D.duel({ tactics: TA.makeTactician(), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...HELM.HEDGEHOG_CREDITED, kgun: true }) }))); }
        // seed 16 against the screen raider: a game where the mate throws its K-gun (most do not), event for event -- a mate built without it is another game
        { const CA = await import("/brain/subConvoyAttack.mjs"), sc = D.scenario(16, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: h.HARD_MATE_AT, opts: { kgun: true } }] }), fly = (o) => D.duel({ tactics: CA.makeScreenRaider(), pilot: AS.pilot() }, sc, o).events;
            const mine = fly(h.helmOf(null, sc)), theirs = fly({ helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...HELM.HEDGEHOG_CREDITED, kgun: true }) });
            out.push(theirs.some((e) => e.type === "kgun" && e.ship === 3) && JSON.stringify(mine) === JSON.stringify(theirs)); }
        return out; });
    const words = await pg.evaluate(() => { const h = window.__subShip; return [h.enemyMateText([200, -125], { station: 300.4, hunting: 120, hunts: 2 }), h.enemyMateText([200, 125], { station: 480, hunting: 0, hunts: 0 })]; });
    await open(hard); const ended = await toEnd();
    const end = await pg.evaluate(() => { const h = window.__subShip, el = document.getElementById("enemyMate"), m = h.live.enemyMate, hist = m && m.history();
        return { text: el ? el.textContent : null, want: m ? h.enemyMateText(m.station(), hist) : null, station: m ? m.station() : null, sum: hist ? hist.station + hist.hunting + hist.holding : null, secs: h.run.r.ticks / 30, mate: h.live.mate, box: document.getElementById("mateBox") ? document.getElementById("mateBox").hidden : true }; });
    await open(`${base}?mission=huntHider&seed=6&pause=1`); await toEnd(); const asShip = await pg.evaluate(() => !!document.getElementById("enemyMate"));
    await open(`${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&diff=normal&pause=1`); await toEnd(); const normal = await pg.evaluate(() => !!document.getElementById("enemyMate"));
    await open(`${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&diff=hard&escort=screen-hh&pause=1`); await toEnd(); const screen = await pg.evaluate(() => !!document.getElementById("enemyMate") || !!window.__subShip.live.enemyMate);
    ok("!! THE ENEMY MATE ON THE HARD END SCREEN: as the sub on hard, where it kept station (200 m ahead and 125 m off) and how long it kept it and hunted you, over the whole game; watching it changes no game (seeds 1-4, and the page's own helms against the duel's, one game where the mate throws its K-gun); not \"your mate\"; not as the ship, not on normal, not against a screen",
        same.length === 9 && same.every(Boolean) && words[0] === "the enemy mate kept station 200 m ahead and 125 m off: on station 300 s, hunting you 120 s (twice)" && words[1] === "the enemy mate kept station 200 m ahead and 125 m off: on station 480 s, hunting you 0 s"
        && ended && end.text && end.text === end.want && /^the enemy mate kept station 200 m ahead and 125 m off: on station \d+ s, hunting you \d+ s/.test(end.text) && Math.abs(Math.abs(end.station[1]) - 125) < 1e-9 && end.station[0] === 200
        && Math.abs(end.sum - end.secs) < 1 && end.mate === null && end.box !== false && !asShip && !normal && !screen && errs.length === 0, JSON.stringify({ same, words, ended, end, asShip, normal, screen }));
    // EACH FRIEND'S MISSION BESIDE THEIR NAME: in the all-missions view the name's cell carries the mission (" · free play") and the mission column is gone; one mission
    // picked, the names alone (the mission is the picker's)
    const F = [["Ann", "free play", "ghost"], ["Bo", "hunt the hider", "ghost"]].map(([by, mission, last], i) => ({ key: `r=0.2.1*4.0*9&seed=${30 + i}&ghost=1`, by, won: 1, mission, you: "sub", last, tally: { won: 0, lost: 1, tied: 0 } }));
    const table = () => pg.evaluate(() => ({ head: [...document.querySelectorAll("#friends th")].map((t) => t.textContent).join("|"), cells: [...document.querySelectorAll("#friends tr")].slice(1).map((r) => [...r.children].map((td) => td.textContent).slice(0, 2).join("/")).sort().join(";") }));
    await pg.evaluate((F) => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); localStorage.setItem("subShip.friends", JSON.stringify(F)); }, F); await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await pg.evaluate(() => document.getElementById("scoresBtn").click()); const all = await table();
    await pg.evaluate(() => { const s = document.getElementById("friendsMission"); s.value = "free play"; s.dispatchEvent(new Event("change")); }); const one = await table();
    await pg.evaluate(() => { const s = document.getElementById("friendsMission"); s.value = ""; s.dispatchEvent(new Event("change")); document.getElementById("scores").hidden = true; });
    ok("!! EACH FRIEND'S MISSION BESIDE THEIR NAME: with all missions, \"Ann (won by 1.00) · free play\", no mission column; with one mission, the names alone",
        all.head === "whose run and mission|you|" && all.cells === "Ann (won by 1.00) · free play/0 won, 1 lost;Bo (won by 1.00) · hunt the hider/0 won, 1 lost"
        && one.head === "whose run|you|" && one.cells === "Ann (won by 1.00)/0 won, 1 lost" && errs.length === 0, JSON.stringify({ all, one }));
    // L FOR YOUR FRIENDS: on the end screen, with friends kept, it says so and L opens the list (focus on its close button; Escape shuts it); not before the end,
    // not with no friends kept, not from a field, not while a key is being rebound; with a modifier held, nothing
    const state = () => pg.evaluate(() => ({ scores: !document.getElementById("scores").hidden, list: !!document.getElementById("friends"), focus: document.activeElement && document.activeElement.id, hint: (document.getElementById("friendsKey") || {}).textContent || null }));
    await pg.keyboard.press("l"); const before = await state();
    await toEnd(); const atEnd = await state();
    // (read while the end screen is up: Escape below shuts it with the list, as it always has)
    const pure = await pg.evaluate(() => { const h = window.__subShip, k = (o) => h.friendsKeyOn({ key: "l", ctrlKey: false, metaKey: false, altKey: false, target: { tagName: "BUTTON" }, ...o });
        return [k({}), k({ key: "L" }), k({ target: { tagName: "INPUT" } }), k({ target: { tagName: "SELECT" } }), k({ key: "k" }), k({ altKey: true }), h.FRIENDS_KEY]; });
    await pg.keyboard.down("Control"); await pg.keyboard.press("l"); await pg.keyboard.up("Control"); const ctrl = await state();
    await pg.keyboard.press("l"); const opened = await state(); await pg.keyboard.press("Escape"); const shut = await state();
    await pg.evaluate(() => localStorage.removeItem("subShip.friends")); await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await toEnd(); const noneHint = await state(); await pg.keyboard.press("l"); const none = await state();
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    ok("!! L FOR YOUR FRIENDS: the end screen says \"press L for your friends\" and L opens the list, its close button focused, Escape shutting it; nothing before the end, with Ctrl held, from a field, for another key; no friends kept, no word and no list",
        !before.scores && atEnd.hint === "press L for your friends" && !atEnd.scores && !ctrl.scores && opened.scores && opened.list && opened.focus === "scoresClose" && !shut.scores
        && JSON.stringify(pure) === '[true,true,false,false,false,false,"l"]' && noneHint.hint === null && !none.scores && errs.length === 0, JSON.stringify({ before, atEnd, ctrl, opened, shut, pure, noneHint, none }));
});
console.log("28. THE ENEMY MATE'S GAME AS A STRIP, THE MISSION ON YOUR TALLY, THE KEYS THAT STAY THE SAME (2026-12-05)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    pg.setDefaultNavigationTimeout(180000);   // the once-after-opening wait, section 18's note
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000, polling: 500 }); };
    const toEnd = () => pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) h.advance(1); return !document.getElementById("end").hidden; });
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); });
    // THE ENEMY MATE'S GAME AS A STRIP: as the sub on hard, under the note, its game coloured by what it did (kept station, hunted, held) over the whole game, with
    // the key; its label says it in words, as "the enemy mate's game"; the strips' stretches add up to what the note says; your own mate's strip keeps its words
    await open(`${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&diff=hard&pause=1`); const ended = await toEnd();
    const strip = await pg.evaluate(() => { const h = window.__subShip, cv = document.getElementById("enemyTimeline"), m = h.live.enemyMate, segs = m.timeline(), hist = m.history(), d = cv && cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
        let painted = 0; if (d) for (let i = 3; i < d.length; i += 4) if (d[i] > 0) painted++;
        const per = (k) => segs.filter((g) => g.kind === k).reduce((a, g) => a + (g.to - g.from), 0);
        return { label: cv && cv.getAttribute("aria-label"), want: h.timelineWords(segs, "the enemy mate's game"), painted, size: cv ? cv.width * cv.height : 0, first: segs[0] && segs[0].from, station: per("station"), hunting: per("hunting"), hist, key: !!document.querySelector("#enemyGame .mateKey"), afterNote: !!(document.getElementById("enemyGame") && document.getElementById("enemyGame").previousElementSibling && document.getElementById("enemyGame").previousElementSibling.id === "enemyMate") }; });
    const yours = await pg.evaluate(() => window.__subShip.timelineWords([{ from: 0, to: 10, kind: "station" }]));
    await open(`${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&diff=normal&pause=1`); await toEnd(); const normal = await pg.evaluate(() => !!document.getElementById("enemyTimeline"));
    ok("!! THE ENEMY MATE'S GAME AS A STRIP: as the sub on hard, under its note, painted over the whole game with the key; labelled \"the enemy mate's game: ...\"; its stretches the note's seconds; your own mate's label as it was; none on normal",
        ended && strip.label && strip.label === strip.want && /^the enemy mate's game: /.test(strip.label) && strip.painted > strip.size * 0.9 && strip.first === 0 && strip.key && strip.afterNote
        && Math.abs(strip.station - strip.hist.station) < 0.1 && Math.abs(strip.hunting - strip.hist.hunting) < 0.1 && yours === "your mate's game: kept station 0 to 10 s" && !normal && errs.length === 0,
        JSON.stringify({ ended, strip: { ...strip, label: (strip.label || "").slice(0, 90) }, yours, normal }));
    // THE KEYS THAT STAY THE SAME: the settings list them under the ones you can change -- Esc, and L for your friends (the key the end screen answers to); L is
    // not one of the standard keys, so it never takes one's place
    await pg.evaluate(() => document.getElementById("settingsBtn").click());
    const keys = await pg.evaluate(() => { const h = window.__subShip; return { rows: [...document.querySelectorAll("#fixedKeys .fixedKey")].map((r) => r.textContent), fixed: h.FIXED_KEYS.map(([k]) => k).join(), friendsKey: h.FRIENDS_KEY, standard: Object.keys(h.binding), after: !!(document.getElementById("keysReset") && document.getElementById("fixedKeys") && (document.getElementById("keysReset").compareDocumentPosition(document.getElementById("fixedKeys")) & Node.DOCUMENT_POSITION_FOLLOWING)), fits: (() => { const el = document.getElementById("settings"); return el.scrollHeight <= el.clientHeight; })() }; });
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    ok("!! THE KEYS THAT STAY THE SAME: the settings list Esc and L (your friends, on the end screen) after the keys you can change, the whole panel still showing on a 600 px screen; L is the end screen's key and not a standard one",
        keys.rows.length === 2 && keys.rows[0] === "Esc closes what is open" && keys.rows[1] === "L your friends, on the end screen" && keys.fits
        && keys.fixed === "Esc,L" && keys.friendsKey === "l" && !keys.standard.includes("l") && keys.after && errs.length === 0, JSON.stringify(keys));
});
console.log("29. WATCH THE ENEMY MATE'S GAME, WHAT \"WON BY\" MEANS, ESC CLOSES THE DIALOG BEFORE THE END SCREEN (2026-12-05)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    pg.setDefaultNavigationTimeout(180000);   // the once-after-opening wait, section 18's note
    const open = async (url) => { await pg.goto("about:blank"); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000, polling: 500 }); };
    const toEnd = () => pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 600 && document.getElementById("end").hidden; i++) h.advance(1); return !document.getElementById("end").hidden; });
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`); await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); });
    // WATCH THE ENEMY MATE'S GAME: as the sub on hard, the map of the mate never shows while the game is played (what the enemy mate does is not yours to see then);
    // the end screen links the game's replay with the camera on the enemy mate, and that replay shows the map saying "enemy mate: ..." -- what its timeline says
    // it was doing at the replay's time, its strip filled to then; your own mate's map, as the ship, keeps "mate: ..."
    await open(`${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&diff=hard&pause=1`);
    const during = await pg.evaluate(() => { const h = window.__subShip; h.advance(30); return { box: document.getElementById("mateBox").hidden, enemy: !!h.live.enemyMate }; });
    const ended = await toEnd(), link = await pg.evaluate(() => { const a = document.getElementById("watchEnemy"); return a ? { shown: !a.hidden, href: a.getAttribute("href"), inGame: !!a.closest("#enemyGame") } : null; });
    let watched = null;
    if (link && link.href) { await open(base.replace(/\/sub-vs-ship3d\.html$/, "") + link.href.replace("?watch=1", "?watch=1&pause=1"));
        watched = await pg.evaluate(() => { const h = window.__subShip, say = { station: "keeping station", hunting: "hunting" }, hits = [];
            for (const t of [5, 30, 60, 120]) { h.at(t); const k = h.live.enemyMate.timeline().filter((sg) => sg.from <= h.state.t).at(-1).kind; hits.push([+h.state.t.toFixed(2), document.getElementById("mateMode").textContent, say[k] || null, +document.getElementById("mateStrip").dataset.segs]); }
            return { follow: h.state.follow, box: !document.getElementById("mateBox").hidden, yours: !!h.live.mate, hits }; }); }
    await open(`${base}?mission=huntHider&seed=6&pause=1`); const mine = await pg.evaluate(() => { window.__subShip.advance(5); return document.getElementById("mateMode").textContent; });
    ok("!! WATCH THE ENEMY MATE'S GAME: no mate map while a hard game is played as the sub; the end screen links its replay following the mate, and there the map says \"enemy mate: ...\", what its timeline says then; your own mate's map still says \"mate: ...\"",
        during.enemy && during.box && ended && link && link.shown && link.inGame && /\?watch=1&follow=mate#r=/.test(link.href) && /diff=hard/.test(link.href)
        && watched && watched.follow === "mate" && watched.box && !watched.yours && watched.hits.every(([, text, want]) => text.startsWith("enemy mate: ") && (want === null || text === `enemy mate: ${want}`))
        && watched.hits.some(([, , want]) => want !== null) && /^mate: /.test(mine) && errs.length === 0,
        JSON.stringify({ during, ended, link, watched, mine }));
    // WHAT "WON BY" MEANS: under the friends list's order line, a line saying it is the points their run won its own race by, when they shared it -- only when a friend has one
    await open(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    const F = (won) => [{ key: "r=0.2&seed=4&ghost=1", by: "Tom", ...(won === null ? {} : { won }), mission: "free play", you: "sub", last: "you", lastYou: 1, lastGhost: 0, when: 5, tally: { won: 2, lost: 1, tied: 0 } }];
    const legend = async (won) => pg.evaluate((L) => { localStorage.setItem("subShip.friends", JSON.stringify(L)); const s = document.getElementById("scoresBtn"); document.getElementById("scores").hidden = true; s.click(); const el = document.getElementById("friendsWonBy"), T = document.getElementById("friendsOrder");
        return { text: el ? el.textContent : null, afterList: !!(el && T && (T.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) }; }, F(won));
    const withWon = await legend(1.25), without = await legend(null);
    ok("!! WHAT \"WON BY\" MEANS: a line under your friends says what the margin is when a friend shared one, and none when no friend did",
        withWon.text === "won by: the points their run won its own race by, when they shared it" && withWon.afterList && without.text === null && errs.length === 0, JSON.stringify({ withWon, without }));
    // ESC CLOSES THE DIALOG FIRST: with your friends (L) or the settings open over the end screen, Esc closes that and leaves the end screen up, the focus back on it;
    // a second Esc closes the end screen
    await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("subShip.mateTour", "seen"); });
    const esc = async (open1) => { await open(`${base}?cls=corvette&helm=hedgehog&seed=2&play=sub&pause=1`); const e = await toEnd();
        await pg.evaluate((w) => { if (w === "friends") window.__subShip.openFriends(); else document.getElementById("settingsBtn").click(); }, open1);
        const shown = await pg.evaluate((w) => !document.getElementById(w === "friends" ? "scores" : "settings").hidden, open1);
        await pg.keyboard.press("Escape"); const one = await pg.evaluate((w) => ({ dialog: !document.getElementById(w === "friends" ? "scores" : "settings").hidden, end: !document.getElementById("end").hidden, focus: document.activeElement && document.activeElement.id }), open1);
        await pg.keyboard.press("Escape"); const two = await pg.evaluate(() => !document.getElementById("end").hidden);
        return { e, shown, one, two }; };
    const fr = await esc("friends"), se = await esc("settings");
    await pg.evaluate(() => localStorage.clear()); await pg.close();
    ok("!! ESC CLOSES THE DIALOG FIRST: your friends or the settings open over the end screen -- Esc closes the dialog only (the focus back on the end screen's button), a second Esc the end screen",
        [fr, se].every((x) => x.e && x.shown && !x.one.dialog && x.one.end && !x.two && ["friendsOpen", "again"].includes(x.one.focus)) && errs.length === 0, JSON.stringify({ fr, se }));
});
await browser.close(); srv.close();
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-12-01, the pair against the hider, the ship's tutorial, how a best was won, a phone's screen): 10 mutants. 8 RED at first:
//   - the mate without the K-gun;
//   - the hider not the campaign's last stage;
//   - the ship's depth step on W and S;
//   - the K-gun step on J only;
//   - the ship's tutorial given the sub's steps;
//   - how never stored;
//   - how not listed;
//   - the touch buttons too small for a finger.
// THE HIDER SWAPPED FOR THE CO3 SUB and THE MATE MOVED AHEAD were GREEN: the row checked the hider's numbers, not the sub the page flies, and compared the station
// without its signs. It now flies a watched duel with the hider against node's (on seed 5, where the two subs' runs differ: on seeds 1-4 they differ only in
// numbers), and keeps the ahead-or-astern sign. Both are red now.
// SABOTAGE LOG (2026-12-01, where the mate sails, who sank the sub, hard with a mate; and the duel's `by`): 6 mutants, ALL 6 RED:
//   - the mate picker ignored;
//   - the replay link without the mate;
//   - every kill named the lead's;
//   - no sunk-by line;
//   - hard without the mate;
//   - the duel's loss without who sank it (brain/subShipDuel.mjs).
// SABOTAGE LOG (2026-12-01, section 4 and the duel's fixes): 7 mutants. 6 RED at first:
//   - the mate's fixes not drawn;
//   - no tip;
//   - the summary missing the first stage;
//   - the attacker flown as the co3 sub;
//   - normal as the ship the knuckle again;
//   - the fixes placed at the hearer, not the sub (brain/subShipDuel.mjs).
// A SHIP SHOWN ITS OWN FIXES was GREEN: the lone player had never pinged, so it had none of its own to be shown. The row now pings 20 times, wants echoes heard,
// and still no fixes; red. (The first try at that read the last look of every 10 s, and saw no echoes: it now steps a look at a time.)
// SABOTAGE LOG (2026-12-02, section 5): 4 mutants, all RED:
//   - follow ignored;
//   - the daily challenge without the attacker hunt;
//   - the pair tutorial's mate step always done;
//   - the attacker hunt against the knuckling sub.
// SABOTAGE LOG (2026-12-02, section 6): 5 mutants, all RED -- the daily never with a mate; the daily's mate on any mission; the daily's mate not set up; what
// changed never kept; what changed ignoring the date kept. (And the convoy default the raider again, RED in tools/ship/subShipView-selfcheck.mjs section 8.)
// SABOTAGE LOG (2026-12-02, sections 7-8): 8 mutants. 6 RED at once: practise doing nothing; the mate never kept; what changed by hand again (2 red); the note
// uncapped; the bar under the end screen (the section threw at the covered click: counted red); and, in tools/ship/subShipReplay-selfcheck.mjs, the note over
// the dialogs once the note was long. THE TOUCH BUTTONS UNDER THE NOTE and THE NOTE OVER THE DIALOGS (each one guard off) were GREEN: each is one of two guards
// that both keep the note off what you press (where it sits, and what draws on top), so either alone changes nothing a player sees. Section 8 now asks the outcome
// -- every button topmost at its own centre with the note up -- and with BOTH guards off, each is red (2 red, 1 red).
// SABOTAGE (2026-12-02, section 9): 8 mutants, all RED -- take over from the beginning (no fast-forward); take over still playing the recording; take over
// without the recorded keys; no take-over button; the scores not grouped (two rows red); the scores sorted by score, not mission; the mate's fix silent; the cue
// with no mate (the section throws). The take-over row scrubs to 60 s: the recorded game ends near 120 s, and a game already over has nothing to take over.
// SABOTAGE RE-SWEEP (2026-12-02, sections 1-4 against today's page): 17 mutants, rebuilt from the logs above on the page as it now stands (15 on the page,
// 2 on brain/subShipDuel.mjs), ALL 17 RED -- the sub's depth step always done; the scores without the daily; the touch buttons for both sides; too small; the
// hider alone; the hider not the campaign's last; how never stored; the mate ahead moved astern; ?mate= ignored; the mate's kill named the lead's; hard without
// the mate; the mate's fixes not drawn; no tip; the summary without the first stage; the attacker flown as the co3 sub; the charge's kill without who; the
// fixes the lead's own.
// SABOTAGE (2026-12-03, the pair's mate now starts ahead): ?mate= ignored -- RED only because the row now opens with mate=abeam (it opened with mate=ahead, which
// became the default: ignoring ?mate= would have passed); the pair's mate back astern -- RED here and in tools/ship/subShipChoices-selfcheck.mjs.
// SABOTAGE (2026-12-04, section 10): 7 mutants, all RED -- race bringing no ghost; the ghost from the start, not the taken-over tick; race from here taking over
// only; take over racing too; the best run never kept; the best run not linked; the watch link changing only the hash (the page would not load the replay).
// (The first run of section 10 found the page itself broken: a comment added to takeOverAt swallowed the rest of its line. Every section timed out; fixed.)
// SABOTAGE (2026-12-04, section 11): 7 mutants, all RED -- the race score never shown; never updated; the ghost scored as you; the lead named backwards; share
// copying the page, not the run; share without the copy-by-hand fallback; the share button not bound.
// SABOTAGE (2026-12-04, section 12): 8 mutants, all RED -- the bar always drawn rightward; not scaled by the lead; never capped; the numbers back in its text;
// no numbers for a screen reader; share as a race copying the watch link; the race link without ghost=1; no share-as-a-race button.
// SABOTAGE (2026-12-04, section 13): 8 mutants, all RED -- no end bar (2 red); the end bar against half the ghost's score; the end bar in the running words; the
// race never kept; the tally overwritten, not added; a win counted as a loss; the tally not listed; a plain game kept as a race (red in 11 sections: it throws on
// every plain game's end -- loud, not quiet). (The first run of section 13 failed on the check, not the page: the same race URL opened twice is only a hash change,
// so the second "race" was the first one's finished page. The row now opens a blank page between.)
// SABOTAGE (2026-12-04, section 14): 8 mutants, 7 RED -- no rematch button (2 red); the rematch always from the start; a taken-over race rematched without
// racing; where it was taken over never kept; no races column; a tie always named; no dash where none was raced. THE REMATCH LEAVING THE END SCREEN UP was
// GREEN, and rightly: runDuel hides the end screen itself, so the rematch's own hide changed nothing a player sees. It was taken out of the page, not tested.
// SABOTAGE (2026-12-04, section 15; flown on the section alone): 14 mutants. 11 RED at first -- the race win never kept; a narrower win replacing it; no best
// race in the list; shared as a watch link; the share label reset; no ghost path; the whole path, not a minute; every row, not a point a second; half scale; not
// turned with your bow; the ghost's ship drawn when you are the sub. THREE GREEN: A TIE KEPT (the tie came after a win was kept, so it could not show -- the tie
// is now raced first, with nothing kept: red); THE LINK TO THE BEST RUN, NOT THE RACE WIN (the two were the same run -- the row now plants another best run:
// red); DRAWN IN REPLAYS TOO (a replay has no live game, so no ghost: the guard was redundant and is taken out of the page, the replay row still holds).
// THE GHOST'S PATH, AGAIN (2026-12-04): the full run found the identical race's ghost 0.2 px off the centre, and only sometimes -- the recording had pinged and
// the racer had not, at a moment real time decided (the still run now records no ping). With that gone it was still 0.02 px off, every time: a REAL ERROR IN
// THE PAGE. The sonar draws about where you were at the last look, and the ghost was put at its newest trace row, a few ticks on; and a look is taken BEFORE its
// tick's move while a trace row is written AFTER it. The ghost is now placed at the tick before the look, between its two rows about it, carried on from the last
// two where the look is past them. Re-swept, 13 mutants, ALL RED: no path; the whole path; every row; half scale; not turned with your bow; mirrored; the
// ghost's ship; the ghost at its newest row; at the row before, not between; not carried past the last row; the look's own tick; rows past the look drawn (GREEN
// until the point counts were made exact: the ghost's whole-second rows up to the tick before the look); and the share label row's own.
// SABOTAGE (2026-12-04, section 16; flown on the section alone): 22 mutants. 19 RED at first -- your mate's faint helm never made; made for the AI's mate too;
// ?mateHelm= ignored; the replay link without it; the replay ignoring it; no "experimental" label; the best without it; the name not carried; the margin not
// carried; the name not cleaned (2 red); any margin taken; no banner; the ghost unnamed at the end; no trail; the trail the whole run; the trail and the sonar's
// path regardless of the setting (one each); the setting never kept; off by default. THREE GREEN: FAINT AT 14 dB (seed 6 plays the same at 9 and 14 -- the row
// now asks the page's level is the one measured, tools/ship/shipHelmReactFight.mjs: red); THE BANNER AS HTML (a cleaned name has no < or >, so it read the same
// -- the row now races "Tom &amp; Jerry", which HTML would show as "Tom & Jerry": red); THE TRAIL NOT ENDING AT THE GHOST (40 s is a whole second, where the
// ghost's newest row is one of the trail's own -- the row now stops at 40.4 s: red). Section 15's share row now expects won= on the best race win's link.
// (2026-12-04) THE FULL RUN AFTER SECTION 16 found section 8 red: the settings dialog, grown by the name and the ghost's-path lines, overflowed its 80vh by 58 px
// at 900 x 600, so three buttons sat below the fold, under whatever was behind them. The rows are 1 px padded now (not 3) and the two checkboxes share a line;
// it fits unscrolled at 900 x 600 and on a 390 x 664 phone. A real fault in the page, caught by an old row.
// SABOTAGE (2026-12-04, section 17; flown on the section alone, ONE worker -- three browsers at once timed the section's page loads out, every mutant "threw"):
// 15 mutants. 14 RED at first -- watching your mate alters its order; no faint-hold mode; everything called keeping station; the station ring on the wrong side;
// the map shown as the sub too (GREEN until the row played the sub IN the pair game -- a sub game with no mate hid it anyway: red); the map hidden always
// (the section throws: red); your own races kept as friends'; each race a new entry; the friend's key keeping by/won; the name as HTML; race again without the
// name (2 red each, but HTML 1); the trail's length not kept; the trail ignoring it; the kept length not read. ONE GREEN: THE TALLY COUNTING EVERY RACE A WIN
// (both of the row's races were wins -- the second is now flown with the friend's own keys, a tie, and the tally must read 1 won, 0 lost, 1 tied: red).
// The plain mate's map flips between "keeping station ahead" and "hunting" every few seconds on seed 6: that is the helm, which turns on every boat it hears,
// faint or not -- the chase the faint hold leaves out.
// SABOTAGE (2026-12-04, section 18; flown on the section alone, one worker): 19 mutants. 17 RED at first -- the label without "not credited"; hunts not counted;
// holds not counted; no end line; the holds left out of it; the chase line while holding too; mirrored; none; an imported name not cleaned; a bad tally kept
// (2 red); a by= key kept (2); the newer winning over the more raced; the import replacing your list; unknown fields kept; export always enabled; no import
// message (the section throws: red); imported but not kept (3). TWO GREEN, both rows that checked the page against itself: THE TIME COUNTED TO THE MODE IT WENT
// TO (the end line is written from the same history it was compared with -- a stand-in helm now keeps station exactly 10 s and steers away 10 s, and the history
// must read 10 and 10: red); THE CHASE ON THE RELATIVE BEARING (the line was compared with the chase's own bearing -- that bearing is now compared with the true
// bearing from your mate to the sub, 8 times in 10 within 0.3 rad; it is 449 of 449: red).
// FOUND WRITING IT: a pair game stalls for seconds about a minute in (up to 30 s seen; the page before this round does too), and the next navigation timed out
// at Playwright's default 30 s -- the section gives navigations 180 s.
// (2026-12-04) THE STALL, TRACED (not "a minute in"): once, about a second after the page opens, the browser destroys a compositor (~LayerTreeHost) and must
// Finish() the GPU first -- and the software GPU still has the queued WebGL frames to draw, ~250 ms each: 2.6 s. It lands wherever the first frames do, and a
// row that runs advance() for minutes in one evaluate holds them back. Compiling every shader at load first changed nothing (tried, and taken out); a minimal
// three.js page shows no such wait, a page with a heavy frame does. On a real GPU the queue is milliseconds. Nothing in the game to fix; the 180 s stays.
// SABOTAGE (2026-12-04, section 19; flown on the section alone, one worker): 24 mutants. 21 RED at first -- no agree choice (3 red); its label without "not
// credited"; the agree choice playing the plain mate (2); its holds called faint; the replay link without it; the pickers not set by a replay; the timeline from
// the first look; a stretch per look; the timeline in one colour; no words for it; no strip on the map (2); the watch link without follow; no map in a replay;
// the replay map's mode the final one; its strip the whole game; the friends link taken unasked; imported unchecked; left on the address; a damaged link
// offered; no length limit; the share button enabled with no friends. THREE GREEN: THE REPLAY MAP AT THE GAME'S END (its words came from the timeline, right;
// where it drew the mate was not asked -- now on station at 9.5 and 10.5 s and in two places at 30 and 200 s: red); THE OFFER'S NAMES AS HTML (cleaned names
// have no < or >, so text and HTML read alike -- a friend "Tom &amp; Jerry" now: red); NOT URL-SAFE (the list's code had no + or / to replace -- "???>>>~~~"
// makes both: red).
// FOUND WRITING IT: a replay set the game from its link but left the pickers on the page's defaults (the agree replay showed "plain"); the mate's map showed
// only in a live game; the timeline began at the first look, a few ticks in. All fixed in the page.
// SABOTAGE LOG (2026-12-04, section 20): 15 mutants, ALL 15 RED:
//   - the replay drawing no chase line; the kept chase read regardless of the time; only the chase lines kept, not the blanks between (the replay row);
//   - the tour not remembered (2 red); the tour outlining nothing; its last step never "Done"; the old outline left on; "Skip" leaving it up (2 red);
//   - one friend's scores unrounded; its tally every race won; its entry not cleaned (the encoding row);
//   - the one-friend link not offered, no "share this race" button (each, the section threw at the click: counted red);
//   - no length guard for a text; the first friend shared whichever row was pressed (the sharing row).
// SABOTAGE LOG (2026-12-04, section 21): 11 mutants, ALL 11 RED -- auto always full; the light sea antialiased; the light sea's grid full; ?sea= ignored; the
//   kept choice ignored; the choice not kept; the grid or the antialiasing fixed whatever the choice; the message without "the next time the page opens"; the
//   auto option not saying which it gives; a light choice read as full.
// SABOTAGE LOG (2026-12-04, section 22): 18 mutants. 16 RED at first:
//   - the replay's ring at the game's last station; the kept station read regardless of the time; only the first station kept (the station row);
//   - the link not reopened as the race (the section threw at the wait); the page's settings dropped; whose run not carried; no offer over the race (the section
//     threw at the click); closing the offer dropping the race's link (the race row);
//   - the measurement not kept (the section threw reading it); kept as the full sea's whatever the sea; the rule blind to which sea; the light sea's message bare;
//   - no stencil buffer; the far tier not masked; the near tier fixed at the middle; the near tier coarse (the tiers row).
// THE RACE'S KEY KEEPING THE OFFER'S PART and THE LOOK POINT AT THE CAMERA were GREEN: the race row closed the offer (taking its part off the link) before any race
// ended, and the tiers row checked the near tier against the page's own look point. The race row now plays the race to its end with the offer still open and
// wants one friend with two races; the tiers row works the view's meeting with the sea from the camera itself. Both red now.
// (Section 21 swept again for the two-tier light sea: 7 mutants, ALL 7 RED, among them the light sea drawn as one grid.)
// (Section 22's tiers row, the tiers since blended rather than masked: no stencil wanted, the near tier fading out and the far tier in, drawn near then far.)
// SABOTAGE LOG (2026-12-05, section 23): 16 mutants. 14 RED at first:
//   - the tiers cut hard; the far tier's centre left behind on a recentre; the far tier fading the near tier's way (the blend row);
//   - no offer (the section threw at the click); the offer blind to a kept measurement, offered on the light sea, offered whatever the speed; "Use the light
//     sea" not kept; the game's frames not kept; measuring nothing (the section threw at the wait) (the offer row);
//   - a tally on any race; the tally's count wrong; "your friends" opening nothing; no tally shown (the section threw reading it) (the tally row).
// THE FAR SHARE LINEAR and THE OFFER NOT ONCE were GREEN: nothing asked that the far tier's share keep the sea's opacity through the band, and the second slow
// game still had the first's measurement kept, which alone held the offer back. The blend row now wants the compiled shader's opacity-keeping share, and the
// offer row clears the kept measurement before the second game, so only the offer's own key holds it back. Both red now.
// SABOTAGE LOG (2026-12-05, section 24): 19 mutants, ALL 19 RED:
//   - the friends ordered best record first; ties with the fewer raced first; ties not as kept; the list not sorted at all; no word on the order; "rematch" not
//     naming whose run (the friends row);
//   - the fine sea grown at 30 a second, not 60; grown and never shrinking; grown on a full-sea measurement; grown with coarse cells; the tier worked out and not
//     used; the tier a measurement was taken on not kept; a change of tier not said (the fine-sea row);
//   - the kept measurement not said after measuring; the button never "measure again" (the section threw at the wait); the settings' button the same whatever is
//     kept; the hours counted in minutes; the fine sea not named; the settings opened without the kept measurement (the settings row).
// SABOTAGE LOG (2026-12-05, section 25): 21 mutants. 20 RED at first:
//   - the station said as fixed numbers; without its date; dated by the oldest change; never said; said in any game; said in replays (the station row);
//   - "beat you" read as you winning; the box ignored; not kept; no word when none; the filtered list unsorted; the focus lost (the friends row);
//   - the far or the near tier's edge left at the old size; the near tier not rebuilt; the demo showing one tier only; not saying which; offered after a later
//     measurement; offered on the full sea; its button left (the section threw at the wait) (the fine-sea row).
// THE DEMO NOT COMING BACK was GREEN: four steps end on the tier in use anyway. The row now also runs three, which end on the wider one; the demo must come back
// itself. Red now.
// SABOTAGE LOG (2026-12-05, section 26, and section 25's demo row as changed): 18 mutants, ALL 18 RED:
//   - astern said as ahead; abeam not named; each station's time counted from the start; only the first station said; the stations not kept; the line never
//     shown (the station row);
//   - the mission picker ignored; one box for every mission; ticking kept for all missions; the old "1" forgotten; the mission not kept; a mission no longer in the
//     list kept; "none" without its mission; the picker dead (the mission row);
//   - the demo button only once measured (the section threw reading it); shown on the full sea; left disabled after (the section threw at the wait); dead (the
//     section threw at the wait) (section 25's demo row).
// SABOTAGE LOG (2026-12-05, section 27): 16 mutants planted in sub-vs-ship3d.html. 14 RED at first -- the enemy mate shown as your mate, its note's hunting time
//   dropped, its note gone; the mission always or never beside the name, the heading unchanged; the key K, the key before the end, with no friends kept, with Ctrl
//   held, from a field; the word said with no friends kept; L opening nothing; the list opened without the focus on its close button. 2 GREEN at first: THE ENEMY
//   MATE BUILT WITHOUT ITS K-GUN (the row flew its own helm, not the page's; and the mate seldom throws -- no game of seeds 1-30 against the tactician, nor 1-6
//   against the five study subs, turned on it) -- now red by the page's own helms (helmOf) against the duel's own mate, on seed 16 against the screen raider,
//   where the mate throws; THE ENEMY WATCHED IN ANY SUB GAME WITH ESCORTS -- now red by a hard game against a screen.
// SABOTAGE LOG (2026-12-05, section 28, with section 23's tally row): 10 mutants planted in sub-vs-ship3d.html, ALL 10 RED -- the enemy strip gone, labelled in
//   your mate's words, drawn on a 1000 s scale, without its key; your mate's strip's words changed; the tally without its mission (section 23's row); the fixed
//   keys' L shown as K, their table gone, Esc's text cut, their table above the standard-keys button.
// SABOTAGE LOG (2026-12-05, section 28's keys moved to the buttons' line, after section 8 caught the panel running past a 600 px screen): 5 mutants, ALL 5 RED --
//   L shown as K, the list gone, Esc's words cut, the list ahead of the buttons, and the first layout back (a heading, a row each, close on its own line: red in
//   section 8, its close button covered, and in section 28, the panel scrolling).
// SABOTAGE LOG (2026-12-05, section 29): 12 mutants planted in sub-vs-ship3d.html, ALL 12 RED -- no link to watch the enemy mate; the link not following the
//   mate; the enemy mate's map shown while the game is played; never shown; the enemy mate called "mate"; your own mate called "enemy mate"; the "won by" line
//   with no margin kept; never; Esc closing the end screen under your friends; under the settings; the focus left in the closed friends list; in the closed
//   settings (FOUND WRITING IT: the settings' Esc left the focus on a hidden field -- it now goes back to the end screen, as the friends list's does).
