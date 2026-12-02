// WebGLEngine/tools/ship/subShipReplay-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subShipReplay-selfcheck.mjs      (about three minutes: sub-vs-ship3d.html in headless Chromium)
//
// THE SUB-VERSUS-SHIP PAGE'S CAMPAIGN, REPLAYS, KEYBOARD AND CREDITED AI, HELD (sub-vs-ship3d.html). Split out of tools/ship/subShipView-selfcheck.mjs on 2026-12-02
// (Keith: "split its replay and game-flow sections into a third file"), where they were sections 13-16; the rows are as they were there, and their sabotage logs
// stay at the bottom of that file.
//   1  THE CAMPAIGN, REPLAYS AND ACCESSIBILITY                                          (was 13)
//   2  THE REPLAY PLAYER, THE HEDGEHOG SCREEN, TODAY'S CHALLENGE, THE KEYBOARD, THE CONTRAST  (was 14)
//   3  THE CREDITED SHIP; 3b THE K-GUN ON EVERY AI HEDGEHOG SHIP, THE THIRD CO-TRAINING'S SUB  (was 15, 15b)
//   4  THE K-GUN, TWO PLAYERS, THE GHOST RACE, THE SETTINGS                             (was 16)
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

const require = createRequire(import.meta.url), { chromium } = resolvePlaywright(require), ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const section = async (fn) => { try { await fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n")[1]); } };
console.log("subShipReplay-selfcheck -- sub-vs-ship3d.html: the campaign, replays, the keyboard and the credited AI\n");
const nodeDuel = (cls, helm, seed) => D.duel({ tactics: TA.makeTactician(), pilot: AS.pilot() }, D.scenario(seed, { cls, helm }));

const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json" };
const srv = http.createServer((q, r) => {
    const f = path.join(ENG, decodeURIComponent(q.url.split("?")[0])); if (f.startsWith(ENG) && fs.existsSync(f) && fs.statSync(f).isFile()) { r.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" }); return r.end(fs.readFileSync(f)); }
    r.writeHead(404); r.end();
});
await new Promise((res) => srv.listen(0, "127.0.0.1", res));
const browser = await chromium.launch({ args: [...WEBGL_DEFAULT_ARGS], ...(HEADLESS_SHELL ? { executablePath: HEADLESS_SHELL } : {}) });

console.log("1. THE CAMPAIGN, REPLAYS AND ACCESSIBILITY (2026-11-29)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`;
    const p7 = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), e7 = []; p7.on("pageerror", (e) => e7.push(e.message));
    await p7.goto(`${base}?cls=corvette&seed=3&play=ship&pause=1`); await p7.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    // a game played with keys: turns, a charge, a salvo; then to its end
    const codec = await p7.evaluate(() => { const h = window.__subShip, a = []; let x = 7; for (let i = 0; i < 500; i++) { x = (x * 1103515245 + 12345) % 2147483648; a.push(x % 7 < 4 ? 0 : x % 37000); }
        const e = h.encodeLooks(a), b = h.decodeLooks(e); return { same: a.length === b.length && a.every((v, i) => v === b[i]), short: h.encodeLooks(Array(900).fill(0)).length }; });
    await p7.evaluate(() => window.__subShip.advance(5)); await p7.keyboard.down("d"); await p7.evaluate(() => window.__subShip.advance(8)); await p7.keyboard.up("d");
    await p7.keyboard.press(" "); await p7.keyboard.press("h"); await p7.keyboard.down("a"); await p7.evaluate(() => window.__subShip.advance(6)); await p7.keyboard.up("a");
    const first = await p7.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 200 && !h.live.d.done; i++) h.advance(10); const r = h.run.r;
        return { url: h.replayUrl, shareShown: !document.getElementById("share").hidden, r: { ticks: r.ticks, shipHp: r.shipHp, subHp: r.subHp, fired: r.fired, dropped: r.dropped, salvos: r.salvos || 0, sub: JSON.stringify(h.live.d.sub) } }; });
    await p7.close();
    const p8 = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), e8 = []; p8.on("pageerror", (e) => e8.push(e.message));
    await p8.goto(first.url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base)); await p8.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    const again = await p8.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 400 && !h.live.d.done; i++) h.advance(10); const r = h.run.r;
        return { replaying: !!h.live.rec.replay, keysText: document.getElementById("keys").textContent, r: { ticks: r.ticks, shipHp: r.shipHp, subHp: r.subHp, fired: r.fired, dropped: r.dropped, salvos: r.salvos || 0, sub: JSON.stringify(h.live.d.sub) } }; });
    await p8.close();
    ok("!! THE LOOKS' KEYS ROUND-TRIP THROUGH THE CODE (500 looks), and a quiet game's 900 looks are a few characters", codec.same && codec.short < 12, JSON.stringify(codec));
    ok("!! A SHARED REPLAY IS THE SAME GAME: its link, opened, plays the recorded keys and ends where the game ended -- the same ticks, hit points, torpedoes, charges, salvos and sub", first.shareShown && again.replaying && /replay/.test(again.keysText) && JSON.stringify(first.r) === JSON.stringify(again.r) && first.r.dropped + first.r.salvos > 0 && e7.length + e8.length === 0, JSON.stringify({ a: { ...first.r, sub: undefined }, b: { ...again.r, sub: undefined }, err: e7[0] || e8[0] }));
    // the campaign: from its first stage; a stage done moves it on, one failed does not
    const p9 = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), e9 = []; p9.on("pageerror", (e) => e9.push(e.message));
    await p9.goto(`${base}?pause=1`); await p9.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    const camp = await p9.evaluate(() => { const h = window.__subShip, out = {}; try { localStorage.removeItem("subShip.campaign"); } catch {}
        const sel = document.getElementById("mission"); sel.value = "campaign"; sel.dispatchEvent(new Event("change"));
        out.first = h.state.mission; out.set = { you: h.state.you, cls: h.state.cls, sub: h.state.sub }; out.stage0 = h.campaignStage();
        h.live.d.result = ((f) => () => ({ ...f(), winner: "sub", subFate: "afloat" }))(h.live.d.result);   // a stage won: the sub sinks the freighter
        for (let i = 0; i < 400 && !h.live.d.done; i++) h.advance(10);
        out.goal = h.MISSIONS[out.first].goal(h.run.r); out.stage1 = h.campaignStage(); out.next = !!document.getElementById("nextStage");
        if (out.next) document.getElementById("nextStage").click(); out.second = h.state.mission;
        h.live.d.result = ((f) => () => ({ ...f(), winner: null, subFate: "sunk" }))(h.live.d.result);   // a stage lost
        for (let i = 0; i < 400 && !h.live.d.done; i++) h.advance(10); out.stage2 = h.campaignStage(); out.tryAgain = /try again/.test(document.getElementById("end").textContent);
        out.order = [...h.CAMPAIGN]; return out; });
    await p9.close();
    ok("!! THE CAMPAIGN: it starts at its first stage (sink the freighter, you the sub); a stage done moves it on, and Next mission sets up the next (survive); a stage failed stays, with try again",
        camp.stage0 === 0 && camp.first === "freighter" && camp.set.you === "sub" && camp.goal && camp.stage1 === 1 && camp.next && camp.second === "survive" && camp.stage2 === 1 && camp.tryAgain && camp.order.at(-1) === "huntHider" && camp.order.at(-2) === "huntTrained" && e9.length === 0, JSON.stringify(camp));
    // accessibility: every select named by a label, captions in an aria-live region
    const pA = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 });
    await pA.goto(`${base}?cls=corvette&helm=hunter&sub=plain&seed=1&pause=1`); await pA.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    const acc = await pA.evaluate(() => { const h = window.__subShip, sels = [...document.querySelectorAll("select")], unl = sels.filter((s) => !document.querySelector(`label[for="${s.id}"]`)).map((s) => s.id);
        document.getElementById("captionsBtn").click(); const cap = document.getElementById("captions"); h.sound.lastTick = -1; h.captions.log.length = 0;
        const ev = h.run.r.events; h.soundTo(ev[ev.length - 1].tick); const kinds = new Set(ev.map((e) => e.type));
        return { n: sels.length, unlabelled: unl, live: cap.getAttribute("aria-live"), pressed: document.getElementById("captionsBtn").getAttribute("aria-pressed"), captioned: h.captions.log.length, blast: kinds.has("blast") ? h.captions.log.includes("a depth charge explodes") : null, text: cap.textContent }; });
    await pA.close();
    ok("!! ACCESSIBLE: every picker named by its label; the captions, turned on, put each sound into words in an aria-live region (a hunter corvette's blasts among them)",
        acc.n >= 8 && acc.unlabelled.length === 0 && acc.live === "polite" && acc.pressed === "true" && acc.captioned > 0 && acc.blast === true && acc.text.length > 0, JSON.stringify(acc));
});

console.log("2. THE REPLAY PLAYER, THE HEDGEHOG SCREEN, TODAY'S CHALLENGE, THE KEYBOARD AND THE CONTRAST (2026-11-30)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url, opts = {}) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1, ...opts }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    // a game played as the sub, then its replay: stepped to the end at once, scrubbed, the sonar as it was at each look
    const A = await newPage(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await A.pg.evaluate(() => window.__subShip.advance(4)); await A.pg.keyboard.down("d"); await A.pg.evaluate(() => window.__subShip.advance(10)); await A.pg.keyboard.up("d"); await A.pg.keyboard.press("p");
    // (2026-12-02) more pings, from two minutes in (the ship is closing then), so the replay has looks that heard echoes
    await A.pg.evaluate(() => window.__subShip.advance(100)); for (let k = 0; k < 14; k++) { await A.pg.keyboard.press("p"); await A.pg.evaluate(() => window.__subShip.advance(10)); }
    const game = await A.pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 300 && !h.live.d.done; i++) h.advance(10); return { url: h.replayUrl, ticks: h.run.r.ticks, shipHp: h.run.r.shipHp }; }); await A.pg.close();
    const B = await newPage(game.url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#"));
    const rp = await B.pg.evaluate(() => { const h = window.__subShip, r = h.run, out = { replay: !!r.replay, live: !!r.live, seconds: r.seconds, ticks: r.r.ticks, shipHp: r.r.shipHp, looks: r.obsLog.length, sonarShown: !document.getElementById("sonar").hidden };
        const a = h.at(r.seconds * 0.8), mid = h.obsAt(r.seconds * 0.8), early = h.obsAt(0.5); out.tAt = h.state.t; out.scrub = Number(document.getElementById("scrub").value);
        out.midT = mid && mid.t; out.earlyT = early && early.t; out.midOk = !!mid && mid.t <= r.seconds * 0.8 + 0.2 && mid.t > r.seconds * 0.8 - 1.5; out.rowSub = a.sub.x;
        // (added when its mutant came back green) WHAT THE SONAR DRAWS is that moment's look: at 40 scrubbed times, its marks are the look's contacts, echoes and pings
        out.drawn = []; for (let k = 1; k <= 40; k++) { const t = r.seconds * k / 41; h.at(t); h.drawSonar(); const o = h.obsAt(t), want = o ? (o.contacts || []).length + (o.echoes || []).length + (o.pings || []).length : 0; out.drawn.push([Number(document.getElementById("sonar").dataset.marks), want]); }
        // (added 2026-12-02, when a sonar blind to echoes came back green: no sampled moment held an echo) and at every look that DID hear an echo
        const withEcho = r.obsLog.filter(([, o]) => o && o.echoes && o.echoes.length).slice(0, 6); out.echoLooks = withEcho.length;
        out.echoDrawn = withEcho.map(([, o]) => { h.at(o.t + 1e-3); h.drawSonar(); const sh = h.obsAt(o.t + 1e-3), want = sh ? (sh.contacts || []).length + (sh.echoes || []).length + (sh.pings || []).length : -1; return [Number(document.getElementById("sonar").dataset.marks), want, sh ? (sh.echoes || []).length : 0]; });
        out.drawnOk = out.drawn.every(([a, b]) => a === b) && new Set(out.drawn.map(([, b]) => b)).size > 1 && out.echoLooks > 0 && out.echoDrawn.every(([a, b, e]) => a === b && e > 0); out.drawn = out.drawn.map(([a, b]) => `${a}/${b}`).join(" ");
        h.at(r.seconds * 0.2); out.back = h.state.t; out.subBack = h.at(r.seconds * 0.2).sub.x !== a.sub.x; return out; }); await B.pg.close();
    ok("!! THE REPLAY PLAYER: the link's game is stepped to its end at once (the same ticks and hit points as played), then scrubbed back and forth like a watched duel",
        rp.replay && !rp.live && rp.ticks === game.ticks && rp.shipHp === game.shipHp && Math.abs(rp.tAt - rp.seconds * 0.8) < 1e-9 && rp.scrub === 800 && Math.abs(rp.back - rp.seconds * 0.2) < 1e-9 && rp.subBack && B.errs.length + A.errs.length === 0, JSON.stringify({ ...rp, err: A.errs[0] || B.errs[0] }));
    ok("!! AND ITS SONAR IS THE PLAYER'S AT THAT MOMENT: each look kept, the one shown the last at or before the scrubbed time", rp.sonarShown && rp.looks > 100 && rp.midOk && rp.earlyT < rp.midT && rp.drawnOk, `${rp.looks} looks; at ${(rp.seconds * 0.8).toFixed(1)} s the look of ${rp.midT}; drawn/wanted ${rp.drawn}; at looks with echoes ${JSON.stringify(rp.echoDrawn)}`);
    // the hedgehog screen: two hedgehog corvettes, ahead and astern; its campaign stage
    const C = await newPage(`${base}?mission=hedgehogScreen&seed=2&pause=1`);
    const hs = await C.pg.evaluate(() => { const h = window.__subShip, sc = h.run.sc; return { you: h.state.you, escort: h.state.escort, escorts: (sc.escorts || []).map((e) => e.helm + "/" + e.cls), stage: h.CAMPAIGN.indexOf("hedgehogScreen"), screen: h.CAMPAIGN.indexOf("screen"), meshes: h.escortMeshes.length }; }); await C.pg.close();
    ok("!! THE HEDGEHOG SCREEN: you the sub, the freighter screened by TWO HEDGEHOG corvettes (both drawn); in the campaign, the stage after the hunting screen", hs.you === "sub" && hs.escort === "screen-hh" && JSON.stringify(hs.escorts) === '["hedgehog/corvette","hedgehog/corvette"]' && hs.meshes === 2 && hs.stage === hs.screen + 1 && C.errs.length === 0, JSON.stringify(hs));
    // today's challenge: the same mission and seed for a day, other days others; its best kept for that day
    const Dp = await newPage(`${base}?mission=daily&daily=2026-11-30&pause=1`);
    const dl = await Dp.pg.evaluate(() => { const h = window.__subShip, t = h.dailyOf("2026-11-30"), days = Array.from({ length: 40 }, (_, i) => h.dailyOf(`2027-01-${String(i % 28 + 1).padStart(2, "0")}-${i}`));
        const m = h.MISSIONS[t.mission]; return { t, same: JSON.stringify(h.dailyOf("2026-11-30")) === JSON.stringify(t), state: { mission: h.state.mission, seed: h.state.seed, daily: h.state.daily, you: h.state.you }, setOk: Object.entries(m.set).every(([k, v]) => h.state[k] === v), key: h.bestKey(),
            missions: new Set(days.map((d) => d.mission)).size, seeds: new Set(days.map((d) => d.seed)).size, inRange: days.every((d) => d.seed >= 1 && d.seed <= 8 && h.DAILY.includes(d.mission)), picker: document.getElementById("mission").value }; }); await Dp.pg.close();
    ok("!! TODAY'S CHALLENGE: ?mission=daily opens one campaign mission and one seed for the day, set up as that mission; the same for the same day, others on other days; its best kept for that day",
        dl.same && dl.state.mission === dl.t.mission && dl.state.seed === dl.t.seed && dl.state.daily === "2026-11-30" && dl.setOk && dl.key === "subShip.best.daily.2026-11-30" && dl.picker === "daily" && dl.missions >= 4 && dl.seeds >= 5 && dl.inRange && Dp.errs.length === 0, JSON.stringify(dl));
    // the keyboard: Space on a focused button presses it and fires nothing; a mouse click gives the focus back; the end screen takes the focus; Escape closes it
    const E = await newPage(`${base}?cls=corvette&seed=2&play=sub&pause=1`);
    await E.pg.focus("#captionsBtn"); await E.pg.keyboard.press(" "); const kb1 = await E.pg.evaluate(() => { const h = window.__subShip; h.advance(1); return { fired: h.run.events.filter((e) => e.type === "fire").length, cap: h.captions.on }; });
    await E.pg.click("#mute"); const kb2 = await E.pg.evaluate(() => document.activeElement && document.activeElement.id);
    await E.pg.keyboard.press(" "); const kb3 = await E.pg.evaluate(() => { const h = window.__subShip; h.advance(1); return h.run.events.filter((e) => e.type === "fire").length; });
    const kb4 = await E.pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 300 && !h.live.d.done; i++) h.advance(10); return { shown: !document.getElementById("end").hidden, focus: document.activeElement && document.activeElement.id }; });
    await E.pg.keyboard.press("Escape"); const kb5 = await E.pg.evaluate(() => document.getElementById("end").hidden); await E.pg.close();
    ok("!! THE KEYBOARD: Space on a focused button presses it and fires no torpedo; a button clicked with the mouse gives its focus back (Space fires again); the end screen takes the focus, Escape closes it",
        kb1.fired === 0 && kb1.cap === true && kb2 !== "mute" && kb3 === 1 && kb4.shown && (kb4.focus === "again" || kb4.focus === "nextStage") && kb5 && E.errs.length === 0, JSON.stringify({ kb1, kb2, kb3, kb4, kb5 }));
    // the contrast: the button turns it on and off; a system that asks for more contrast gets it by itself
    const F = await newPage(`${base}?pause=1`);
    const ct = await F.pg.evaluate(() => { try { localStorage.removeItem("subShip.contrast"); } catch {} const b = document.getElementById("contrast"), ink = () => getComputedStyle(document.documentElement).getPropertyValue("--ink").trim(), off = { c: document.documentElement.dataset.contrast, ink: ink() };
        b.click(); const on = { c: document.documentElement.dataset.contrast, ink: ink(), pressed: b.getAttribute("aria-pressed"), panel: getComputedStyle(document.documentElement).getPropertyValue("--panel").trim() }; b.click(); try { localStorage.removeItem("subShip.contrast"); } catch {} return { off, on, back: document.documentElement.dataset.contrast }; }); await F.pg.close();
    const G = await newPage(`${base}?pause=1`, { reducedMotion: "no-preference" }); await G.pg.emulateMedia({ contrast: "more" }).catch(() => {});
    await G.pg.reload(); await G.pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); const auto = await G.pg.evaluate(() => document.documentElement.dataset.contrast); await G.pg.close();
    ok("!! HIGH CONTRAST: the button turns it on (white on black) and off; a system asking for more contrast opens with it on", ct.off.c !== "high" && ct.on.c === "high" && ct.on.ink === "#fff" && ct.on.panel === "#000" && ct.on.pressed === "true" && ct.back !== "high" && auto === "high" && F.errs.length === 0, JSON.stringify({ ...ct, auto }));
});

console.log("3. THE CREDITED SHIP (2026-11-30: tools/ship/takeSubShipArmsRace4.mjs A)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, res = {};
    for (const diff of ["hard", "normal"]) {
        const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
        await pg.goto(`${base}?cls=corvette&seed=3&play=sub&diff=${diff}&pause=1`); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
        res[diff] = await pg.evaluate(() => { const h = window.__subShip; h.advance(60); const pings = h.run.events.filter((e) => e.type === "shipPing" && e.tick * (1 / 30) <= 60).length; return { helm: h.state.helm, numbers: h.state.helmNumbers, pings }; });
        res[diff].credited = await pg.evaluate(() => import("/brain/shipHelm.mjs").then((m) => m.HEDGEHOG_CREDITED)); res[diff].errs = errs.length; await pg.close();
    }
    const H = res.hard, N = res.normal;
    ok("!! HARD, AS THE SUB: THE HEDGEHOG SHIP FLIES THE CREDITED NUMBERS (and, since tools/ship/takeSubShipKgun.mjs A, its K-gun) -- pinging every 2 s (some 30 pings in the first minute, against the default's 10 a notch down); normal keeps the hunter's own",
        H.helm === "hedgehog" && JSON.stringify(H.numbers) === JSON.stringify({ ...H.credited, kgun: true }) && H.credited.pingEvery === 2 && H.pings >= 25 && N.numbers === null && N.helm === "hunter" && N.pings <= 12 && H.errs + N.errs === 0, JSON.stringify({ hard: { pings: H.pings, numbers: !!H.numbers }, normal: { pings: N.pings, helm: N.helm } }));
});

console.log("3b. THE K-GUN ON EVERY AI HEDGEHOG SHIP, AND THE THIRD CO-TRAINING'S SUB (2026-11-30: tools/ship/takeSubShipKgun.mjs A and B, takeSubShipArmsRace5.mjs A)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }), errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    await pg.goto(`${base}?pause=1`); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 });
    // watched duels, replayed in node with and without the K-gun: the page's must be the K-gun's, for the hedgehog picked by hand and for the hedgehog screen's corvettes
    const got = await pg.evaluate(() => { const h = window.__subShip, out = {}; h.pick({ cls: "corvette", helm: "hedgehog", seed: 2, escort: "none", sub: "screen-raider" }); out.alone = JSON.stringify(h.run.r.events);
        h.pick({ cls: "freighter", helm: "zigzag", seed: 2, escort: "screen-hh", sub: "screen-raider" }); out.screen = JSON.stringify(h.run.r.events); out.opts = (h.run.sc.escorts || []).map((e) => e.opts && e.opts.kgun); return out; });
    const trainedNow = await pg.evaluate(() => Promise.all([import("/brain/subShipTrainedSub.mjs")]).then(([m]) => JSON.stringify(m.CO3_THETA)));
    await pg.close();
    const CA = await import("../../brain/subConvoyAttack.mjs"), HM = await import("../../brain/shipHelm.mjs"), sa = D.scenario(2, { cls: "corvette", helm: "hedgehog" });
    const alone = (kg) => JSON.stringify(D.duel({ tactics: CA.makeScreenRaider(), pilot: AS.pilot() }, sa, kg ? { helm: HM.makeHelm("hedgehog", { base: sa.ship.heading, kgun: true }) } : {}).events);
    const ss = (kg) => D.scenario(2, { cls: "freighter", helm: "zigzag", escorts: D.ESCORT_SCREEN.map((st) => ({ cls: "corvette", helm: "hedgehog", station: st, ...(kg ? { opts: { kgun: true } } : {}) })) }), screen = (kg) => JSON.stringify(D.duel({ tactics: CA.makeScreenRaider(), pilot: AS.pilot() }, ss(kg)).events);
    const near = (a, b) => { const x = JSON.parse(a), y = JSON.parse(b); return x.length === y.length && x.every((e, i) => e.tick === y[i].tick && e.type === y[i].type); };
    const aOn = alone(true), aOff = alone(false), sOn = screen(true), sOff = screen(false);
    ok("!! EVERY AI HEDGEHOG SHIP THROWS THE K-GUN: the hedgehog picked by hand flies node's K-gun duel, and so do the hedgehog screen's two corvettes (each told kgun)",
        near(got.alone, aOn) && !near(got.alone, aOff) && near(got.screen, sOn) && !near(got.screen, sOff) && JSON.stringify(got.opts) === "[true,true]" && errs.length === 0, JSON.stringify({ alone: [near(got.alone, aOn), near(got.alone, aOff)], screen: [near(got.screen, sOn), near(got.screen, sOff)], opts: got.opts }));
    const TS = await import("../../brain/subShipTrainedSub.mjs"), rec = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "subShipCoTrained3.json"), "utf8"));
    const src = fs.readFileSync(path.join(ENG, "sub-vs-ship3d.html"), "utf8");
    ok("!! THE PAGE'S \"trained\" SUB IS THE THIRD CO-TRAINING'S (credited over the trained sub): the page makes it with makeCo3Sub, whose numbers are the record's last sub",
        /state\.sub === "trained" \? makeCo3Sub\(\)/.test(src) && trainedNow === JSON.stringify(rec.pairs.at(-1).sub) && JSON.stringify(TS.CO3_THETA) !== JSON.stringify(TS.TRAINED_THETA));
});

console.log("4. THE K-GUN, TWO PLAYERS, THE GHOST RACE, THE SETTINGS (2026-11-30)");
await section(async () => {
    const base = `http://127.0.0.1:${srv.address().port}/sub-vs-ship3d.html`, newPage = async (url, opts = {}) => { const pg = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1, ...opts }), errs = []; pg.on("pageerror", (e) => errs.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__subShip && window.__subShip.frames > 1, null, { timeout: 120000 }); return { pg, errs }; };
    const count = (pg, t) => pg.evaluate((tt) => window.__subShip.run.events.filter((e) => e.type === tt).map((e) => ({ side: e.side, set: e.set })), t);
    // the K-gun as the ship: K to starboard, J to port, at the charges' set depth
    const A = await newPage(`${base}?cls=corvette&seed=2&play=ship&pause=1`);
    await A.pg.evaluate(() => window.__subShip.advance(2)); await A.pg.keyboard.press("k"); await A.pg.evaluate(() => window.__subShip.advance(10)); await A.pg.keyboard.press("j"); await A.pg.evaluate(() => window.__subShip.advance(2));
    const kg = await count(A.pg, "kgun"), keysText = await A.pg.evaluate(() => document.getElementById("keys").textContent); await A.pg.close();
    ok("!! THE SHIP'S K-GUN: K throws to starboard, J to port, each one charge at the set depth; the keys say so", kg.length === 2 && kg[0].side === 1 && kg[1].side === -1 && kg.every((e) => e.set === 30) && /K-gun/.test(keysText) && A.errs.length === 0, JSON.stringify(kg));
    // two players at one keyboard: each side's keys move only its own boat, and a press is never taken by the other side
    const B = await newPage(`${base}?cls=corvette&seed=2&play=both&pause=1`);
    const r0 = await B.pg.evaluate(() => window.__subShip.advance(3));
    await B.pg.keyboard.down("d"); await B.pg.keyboard.down("ArrowLeft"); const r1 = await B.pg.evaluate(() => window.__subShip.advance(6)); await B.pg.keyboard.up("d"); await B.pg.keyboard.up("ArrowLeft");
    const before = await B.pg.evaluate(() => window.__subShip.run.events.map((e) => e.type));
    await B.pg.keyboard.press(" "); await B.pg.keyboard.press("/"); await B.pg.keyboard.press("."); const after = await B.pg.evaluate(() => { window.__subShip.advance(1); return window.__subShip.run.events.map((e) => e.type); });
    const n = (L, t) => L.filter((x) => x === t).length, two = { subTurn: r1.sub.heading - r0.sub.heading, shipTurn: r1.ship.heading - r0.ship.heading, fire: n(after, "fire") - n(before, "fire"), drop: n(after, "drop") - n(before, "drop"), hh: n(after, "hedgehog") - n(before, "hedgehog"), text: await B.pg.evaluate(() => /two players/.test(document.getElementById("keys").textContent)) };
    await B.pg.close();
    ok("!! TWO PLAYERS, ONE KEYBOARD: D turns the SUB to starboard while the left arrow turns the SHIP to port; Space fires one torpedo, / rolls one charge, . throws one salvo -- none taken by the other side",
        two.subTurn > 0.1 && two.shipTurn < -0.1 && two.fire === 1 && two.drop === 1 && two.hh === 1 && two.text && B.errs.length === 0, JSON.stringify(two));
    // the ghost race: a game played and shared, then raced -- the recorded run stepped alongside, drawn, and scored on the end screen
    const C = await newPage(`${base}?cls=corvette&seed=4&play=sub&pause=1`);
    await C.pg.evaluate(() => window.__subShip.advance(4)); await C.pg.keyboard.down("a"); await C.pg.evaluate(() => window.__subShip.advance(12)); await C.pg.keyboard.up("a");
    const played = await C.pg.evaluate(() => { const h = window.__subShip; for (let i = 0; i < 300 && !h.live.d.done; i++) h.advance(10); return { url: h.replayUrl, score: Number(document.getElementById("endScore").textContent), end: { ticks: h.run.r.ticks, shipHp: h.run.r.shipHp, sub: JSON.stringify(h.run.r.sub.pos) } }; }); await C.pg.close();
    const Dg = await newPage(played.url.replace(/^https?:\/\/[^/]+\/sub-vs-ship3d\.html/, base).replace("#", "?pause=1#") + "&ghost=1");
    const race = await Dg.pg.evaluate(() => { const h = window.__subShip, out = { live: !!h.run.live, replay: !!(h.live.rec && h.live.rec.replay), ghost: !!h.ghost }; h.advance(30); const g = h.ghost.trace.at(-1);
        out.sameTick = h.ghost.d.tick === h.live.d.tick; out.meshAt = h.ghostMesh && h.ghostMesh.visible && Math.hypot(h.ghostMesh.position.x - g.sub.x, h.ghostMesh.position.z - g.sub.y) < 1e-6; out.apart = Math.hypot(g.sub.x - h.run.trace.at(-1).sub.x, g.sub.y - h.run.trace.at(-1).sub.y);
        for (let i = 0; i < 300 && !h.live.d.done; i++) h.advance(10); const m = /the ghost scored ([-\d.]+)/.exec(document.getElementById("end").textContent); out.ghostScore = m ? Number(m[1]) : null; const gr = h.ghost.d.result(); out.ghostEnd = { ticks: gr.ticks, shipHp: gr.shipHp, sub: JSON.stringify(gr.sub.pos) }; out.liveSub = JSON.stringify(h.run.r.sub.pos); return out; }); await Dg.pg.close();
    ok("!! THE GHOST RACE: the link with ghost=1 is played LIVE, the recorded run stepped tick for tick beside it and drawn where it is; the end screen gives the ghost's score -- the score the recorded game made",
        race.live && !race.replay && race.ghost && race.sameTick && race.meshAt && race.apart > 1 && race.ghostScore !== null && Math.abs(race.ghostScore - played.score) < 0.006 && JSON.stringify(race.ghostEnd) === JSON.stringify(played.end) && race.liveSub !== played.end.sub && C.errs.length + Dg.errs.length === 0, JSON.stringify({ ...race, played: played.score }));
    // the settings: a key moved (fire to X), the old one then dead, the standard keys back; reduced motion takes the flash away and follows the system
    const E = await newPage(`${base}?cls=corvette&seed=2&play=sub&pause=1`);
    await E.pg.evaluate(() => { try { localStorage.removeItem("subShip.keys"); localStorage.removeItem("subShip.calm"); } catch {} });
    await E.pg.click("#settingsBtn"); await E.pg.click('[data-rebind="space"]'); await E.pg.keyboard.press("x");
    const st1 = await E.pg.evaluate(() => ({ bound: window.__subShip.binding[" "], shown: document.getElementById("settings").textContent.includes("X"), kept: localStorage.getItem("subShip.keys") }));
    await E.pg.keyboard.press("Escape"); const closed = await E.pg.evaluate(() => document.getElementById("settings").hidden);
    const f0 = (await count(E.pg, "fire")).length; await E.pg.keyboard.press(" "); await E.pg.evaluate(() => window.__subShip.advance(1)); const f1 = (await count(E.pg, "fire")).length;
    await E.pg.keyboard.press("x"); await E.pg.evaluate(() => window.__subShip.advance(1)); const f2 = (await count(E.pg, "fire")).length;
    await E.pg.click("#settingsBtn"); await E.pg.click("#keysReset"); const back = await E.pg.evaluate(() => window.__subShip.binding[" "]); await E.pg.click("#calmBox");
    const calm = await E.pg.evaluate(() => { const h = window.__subShip; h.pick({ mission: "free", you: "watch", cls: "corvette", helm: "hunter", seed: 1, sub: "plain", escort: "none" }); const b = h.run.r.events.find((e) => e.type === "blast"); h.at(b.tick / 30 + 0.2); return { on: h.calm.on, flash: h.flash.intensity }; });
    await E.pg.click("#calmBox"); const loud = await E.pg.evaluate(() => { const h = window.__subShip, b = h.run.r.events.find((e) => e.type === "blast"); h.at(b.tick / 30 + 0.2); return h.flash.intensity; });
    await E.pg.evaluate(() => { try { localStorage.removeItem("subShip.keys"); localStorage.removeItem("subShip.calm"); } catch {} }); await E.pg.close();
    const F = await newPage(`${base}?pause=1`, { reducedMotion: "reduce" }), sysCalm = await F.pg.evaluate(() => window.__subShip.calm.on); await F.pg.close();
    ok("!! THE SETTINGS: fire moved to X (shown, kept) -- then Space fires nothing and X fires; Escape closes them; the standard keys come back", st1.bound === "x" && st1.shown && /"x"/.test(st1.kept) && closed && f1 === f0 && f2 === f0 + 1 && back === " " && E.errs.length === 0, JSON.stringify({ st1, closed, f0, f1, f2, back }));
    ok("!! REDUCED MOTION: on, a blast throws no flash of light (off, it does); a system asking for reduced motion opens with it on", calm.on && calm.flash === 0 && loud > 0 && sysCalm === true && F.errs.length === 0, JSON.stringify({ calm, loud, sysCalm }));
});

await browser.close(); srv.close();
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
