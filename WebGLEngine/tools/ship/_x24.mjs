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
await browser.close(); srv.close(); console.log(fails ? fails + " FAILED" : "ALL PASS"); process.exit(fails ? 1 : 0);
