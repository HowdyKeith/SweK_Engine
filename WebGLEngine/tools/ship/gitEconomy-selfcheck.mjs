#!/usr/bin/env node
// WebGLEngine/tools/ship/gitEconomy-selfcheck.mjs -- v4534 (was v4299, Level 13)
//
// GRADES world/gitEconomy.mjs: THE GAME'S ECONOMY RUNNING AMONG THE VENDORED REPOSITORIES, WITH ITS OWN LIFE.
//
// ---- *** v4534 -- TWO RED ROWS, NEITHER OF THEM ABOUT THE ECONOMY *** ---------------------------------------
//
// Both were measuring something other than what they said, and the economy was right in both cases.
//
// (1) "EVERY DEPARTURE WAS THE BEST MARGIN ON OFFER" re-derived the best margin and missed TWO OF bestRoute'S
//     FOUR RULES: it skips a market that is CLOSED and one that CANNOT PAY -- "a market that cannot pay is
//     not a destination" -- and the scan skipped neither. So it found richer margins at destinations the ship
//     is RIGHT to refuse. MEASURED: 26 violations of 430 choices, and ALL 26 ARE MARKETS THAT CANNOT PAY --
//     0 closed, 0 unexplained. A market holding 159 credits was being counted as a missed 480-credit sale.
//     The rules stay RE-DERIVED rather than borrowed from bestRoute -- a checker that asks the thing it
//     checks to define "best" agrees by construction -- and what the scan WOULD flag without them is counted,
//     so the repair is a number (26 -> 0) rather than a story about one.
//
// (2) "NO TREASURY RAN DRY OVER A HUNDRED DAYS" MEASURED ONE INSTANT: THE LAST. a.brokeMarkets is a snapshot,
//     and being briefly dry is routine churn here -- ALL EIGHTEEN markets go dry at some tick, nine at once
//     at the peak, and the day-100 reading is whatever the churn happens to be (1 as it stands; 2 with the
//     three newest bodies removed, 3 with one). *** I FIRST GUESSED THE THREE NEW BODIES HAD THINNED THE
//     CREDIT SUPPLY AND MEASURED THE OPPOSITE: removing them makes it WORSE. *** The prose meant "ran dry" as
//     a lasting state, so that is what is asserted -- bankruptcy, which IS terminal, and RECOVERY: every
//     treasury that empties trades its way back. Worst unbroken spell 20 ticks, 5.0 days of 100.
//
// v4534 SABOTAGES, RESULTS BY NAME:
//   IA. the cannot-pay rule is dropped from the scan  -> 3 RED   <- the historical defect, reproduced
//   IB. bestRoute sells to a market that cannot pay   -> 2 RED
//   IC. the dry-spell scan never records a spell      -> *** 0 RED, THEN 2 RED ***
//   ID. the spell counter never resets                -> *** 0 RED, THEN 2 RED ***
//   IE. the load-bearing counter is faked to non-zero -> 2 RED
//   IF. bankruptcy is no longer terminal              -> 3 RED
//
// IC AND ID WERE BOTH MY OWN NEW INSTRUMENTATION. Zeroing every spell passed, because "no spell reached 400"
// is true of no spells at all -- the check could not tell "everyone recovered" from "nothing was measured".
// Deleting the reset, so a spell became the cumulative dry count, passed too. Both are asserted directly now:
// a spell was seen, and at least one market's dry TIME is split across several spells, which only holds if
// the counter resets. keyhunt is dry 108 ticks with a longest spell of 15, and that gap is the proof.
//
// NOT ASSERTED: that a five-day dry spell is acceptable. That is an economy design question, and a bound
// chosen here would be a tolerance picked to pass rather than a property.
//
// "Not accurate" is the brief, so this does not grade prices against anything. It grades what a simulation
// owes even when it is a toy: every ton accounted for, every credit accounted for, the same run from the same
// seed, traders always between bodies that exist, routes that are the best margin at the moment they are
// chosen, and -- the point -- routes that CHANGE because trading changed the prices.
"use strict";
import { until } from "./askPage.mjs";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { makeGitEconomy, marketsOf, goodOf, GOODS, reprice, PRICE_FLOOR, PRICE_CEIL, BASE, RECIPES, DEFAULTS } from "../../world/gitEconomy.mjs";
import { buildOrrery } from "../../world/orrery.mjs";
import { traders } from "../../world/traderGraph.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const report = (s) => console.log(`  ----  ${s}`);
const system = buildOrrery(JSON.parse(fs.readFileSync(path.join(ENG, "orrery.json"), "utf8")).bodies, { today: "2026-09-01" });

console.log("\n1. MARKETS FROM THE BODIES, PRICES FROM COVERAGE");
{
    const M = marketsOf(system);
    ok(`every body is a market: ${M.length}`, M.length === system.bodies.length && M.every((m) => GOODS.every((g) => m.stock[g] >= 0 && m.trade[g] > 0)));
    ok("a file is one of four goods, and the sort is by what it is", goodOf("x.wasm") === "binaries" && goodOf("a/b.js") === "source" && goodOf("orrery.json") === "data" && goodOf("LICENSE") === "docs");
    const wasm = M.find((m) => m.name === "wasm"), draco = M.find((m) => m.name === "draco");
    ok("  a body of binaries stocks binaries; a body of source stocks source", wasm && draco && wasm.stock.binaries > wasm.stock.source && draco.stock.source > draco.stock.binaries, `wasm ${JSON.stringify(wasm && wasm.stock)}; draco ${JSON.stringify(draco && draco.stock)}`);
    ok("*** prices are consequences: a glut is cheap, a shortage dear, and the band is stated ***", M.every((m) => GOODS.every((g) => m.trade[g] >= BASE[g] * PRICE_FLOOR && m.trade[g] <= BASE[g] * PRICE_CEIL)) && new Set(M.map((m) => m.trade.source)).size > 1);
    const m0 = { stock: { source: 10, binaries: 1, data: 1, docs: 1 }, need: { source: 10, binaries: 10, data: 10, docs: 10 }, trade: {} }; reprice(m0);
    ok("  reprice: at coverage 1 the price is the base; at 1/10 it is the ceiling", m0.trade.source === BASE.source && m0.trade.binaries === BASE.binaries * PRICE_CEIL);
    ok("the crew is git's contributors plus a hauler per body", makeGitEconomy(system).ships.length === traders().length + system.bodies.length, `${traders().length} contributors + ${system.bodies.length} haulers`);
}

// *** ONE PASS, TWO ANSWERS, AND THE SAME CODE GIVES BOTH. *** bestRoute skips a market that is CLOSED and
// one that CANNOT PAY ("a market that cannot pay is not a destination"); the departure scan below re-derives
// those rules rather than borrowing them, because a checker that asks the thing it checks to define "best"
// agrees with it by construction. `rules` turns the two skips off, so "what the scan says" and "what it
// would say without them" come from ONE function -- a second loop for the counterfactual would be a copy
// that can drift from the thing it is meant to be the counterfactual OF. The counters are taken before the
// skip so a rule that removes nothing is visible as such.
const scanChoice = (here, markets, best, t, rules) => {
    const r = { violations: 0, closed: 0, cannotPay: 0, pairs: 0 };
    for (const m of markets) for (const g of GOODS) {
        if (m.id === here.id || here.stock[g] <= 0) continue;
        r.pairs++;
        const closed = !(t >= (m.opens || 0));                  // bestRoute: !isOpen(m)
        const cannotPay = m.credits < m.trade[g];               // bestRoute: cannot pay
        if (closed) r.closed++; else if (cannotPay) r.cannotPay++;
        if (rules && (closed || cannotPay)) continue;
        if (m.trade[g] - here.trade[g] > best.margin * 1.06) r.violations++;
    }
    return r;
};
// The fixture the rules are PROVED on: one market that is open and can pay at an ordinary margin, one that
// cannot pay, one that is closed, and the last two priced far above the best route on offer. Nothing about
// the tree, so the proof does not move when the tree does.
const RULE_FIXTURE = Object.freeze({
    here: { id: 0, stock: Object.fromEntries(GOODS.map((g, i) => [g, i === 0 ? 9 : 0])), trade: Object.fromEntries(GOODS.map((g) => [g, 10])) },
    best: { margin: 20 },
    markets: [{ id: 1, opens: 0, credits: 1e6, trade: Object.fromEntries(GOODS.map((g) => [g, 25])) },
              { id: 2, opens: 0, credits: 1, trade: Object.fromEntries(GOODS.map((g) => [g, 500])) },
              { id: 3, opens: 1e6, credits: 1e6, trade: Object.fromEntries(GOODS.map((g) => [g, 500])) }],
});

console.log("\n2. A HUNDRED DAYS OF LIFE, ACCOUNTED FOR TO THE UNIT");
{
    const e = makeGitEconomy(system, { seed: 7 });
    const before = e.accounting();
    let routesOk = true, offSegment = 0, routeChecks = 0;
    let routeViolations = 0, skippedClosed = 0, skippedCannotPay = 0, wouldFlagWithoutRules = 0;
    // Every market's dry spells, measured ACROSS the hundred days rather than sampled at the end of them.
    const dryTicks = new Map(), dryLongest = new Map(), drySpell = new Map();
    const routeChoices = new Map();
    for (let i = 0; i < 400; i++) {
        // *** v4534 -- THIS SCAN MISSED TWO OF bestRoute'S FOUR RULES AND CALLED ITS CORRECT CHOICES WRONG. ***
        // bestRoute skips a market that is CLOSED and one that CANNOT PAY (`m.credits < sellP` -- "a market
        // that cannot pay is not a destination"); the scan skipped neither, so it found richer margins at
        // destinations the ship is right to refuse. MEASURED: 26 violations of 430 choices, and ALL 26 are
        // markets that cannot pay -- 0 closed, 0 unexplained. A market holding 159 credits was counted as a
        // missed 480-credit sale.
        //
        // The rules are RE-DERIVED here rather than taken from bestRoute, deliberately: a checker that asks
        // the thing it checks to define "best" agrees with it by construction and can only ever pass. That is
        // why they are spelled out again, and why they must be kept in step -- the row below asserts the
        // populations match, so a rule added to bestRoute and not to this scan is a red rather than a drift.
        for (const s of e.ships) if (s.to == null) { const b = e.bestRoute(s); if (b) { routeChecks++; const here = e.uni.systemById[s.at];
            const on = scanChoice(here, e.markets, b, e.t, true), off = scanChoice(here, e.markets, b, e.t, false);
            if (on.violations) routesOk = false;
            routeViolations += on.violations; skippedClosed += on.closed; skippedCannotPay += on.cannotPay;
            wouldFlagWithoutRules += off.violations; } }
        e.step(0.25);
        for (const m of e.markets) {
            const k = m.name || m.id, cheapest = Math.min(...GOODS.map((g) => m.trade[g]));
            if (m.credits < cheapest) {
                dryTicks.set(k, (dryTicks.get(k) || 0) + 1);
                drySpell.set(k, (drySpell.get(k) || 0) + 1);
                dryLongest.set(k, Math.max(dryLongest.get(k) || 0, drySpell.get(k)));
            } else drySpell.set(k, 0);
        }
        for (const s of e.ships) { if (s.to != null && (!e.uni.systemById[s.from] || !e.uni.systemById[s.to])) offSegment++; if (s.to != null) { const k = s.from + ">" + s.to + ":" + s.cargoGood; routeChoices.set(k, (routeChoices.get(k) || 0) + 1); } }
    }
    const a = e.accounting();
    ok("*** every ton is where the ledger says: stock + holds + consumed - produced equals the start ***", a.tonsConserved && a.total === before.initialTons, `${a.total} of ${before.initialTons} tons`);
    ok("*** every trader's credits are start + earned - spent - upkeep, and traders + treasuries - minted is the starting total ***", a.creditsOk && a.creditsConserved, `${a.creditsTotal} of ${a.initialCredits} credits; ${a.treasuries} in treasuries, ${a.traderCredits} in holds, ${a.ledger.minted} minted`);
    ok("  v4300: production ran recipes -- goods were MADE from other goods, not only moved", a.ledger.recipesRun > 100 && GOODS.some((g) => a.ledger.produced[g] > 0) && RECIPES.length === 3, `${a.ledger.recipesRun} runs`);
    ok("  v4300: upkeep was paid, and it circulates -- it sits in a treasury, not in a sink", a.ledger.upkeep > 0 && a.creditsConserved, `${a.ledger.upkeep} paid`);
    // *** v4534 -- "OVER A HUNDRED DAYS" WAS MEASURED AT ONE INSTANT: THE LAST ONE. *** a.brokeMarkets is a
    // snapshot, and being briefly dry is ROUTINE CHURN in this economy rather than a failure -- measured
    // across the run, ALL EIGHTEEN markets go dry at some tick, nine are dry simultaneously at the peak, and
    // the reading at day 100 is whatever the churn happens to be (1 here; 2 with three bodies removed, 3 with
    // one). The prose meant "ran dry" as a lasting state, so that is what is asserted: bankruptcy, which IS
    // terminal, and RECOVERY -- no market stays dry. The distribution is reported.
    const dryWorst = Math.max(0, ...dryLongest.values());
    const neverRecovered = [...dryLongest.entries()].filter(([, v]) => v >= 400).map(([k]) => k);
    // *** THE MEASUREMENT MUST BE ALIVE, AND THE SPELL ARITHMETIC MUST ACTUALLY RESET. *** Sabotage IC zeroed
    // every longest-spell and this row PASSED -- "no spell reached 400" is true of no spells at all, so the
    // check could not tell "everyone recovered" from "nothing was measured". Sabotage ID deleted the reset,
    // making a spell the cumulative dry count, and that passed too. Both are asserted directly now: a spell
    // was seen, and at least one market's dry TIME is split across SEVERAL spells, which only holds if the
    // counter resets -- keyhunt is dry 108 ticks with a longest spell of 15, and that gap is the proof.
    const split = [...dryTicks.entries()].filter(([k, v]) => (dryLongest.get(k) || 0) < v);
    ok("  at the default upkeep nobody went bankrupt", a.bankrupt === 0, `${a.bankrupt} bankrupt of ${e.ships.length} traders`);
    ok("!! *** AND NO MARKET STAYS DRY: every treasury that empties trades its way back ***",
       neverRecovered.length === 0 && dryTicks.size > 0 && dryWorst < 400 &&
       dryWorst > 0 && split.length > 0,
       neverRecovered.length ? "NEVER RECOVERED: " + neverRecovered.join(", ")
         : `${dryTicks.size} of ${e.markets.length} markets ran dry at some tick, worst unbroken spell ` +
           `${dryWorst} ticks (${(dryWorst * 0.25).toFixed(1)} days of 100), and every one recovered. ` +
           `${split.length} markets' dry time is split across SEVERAL spells, which is what proves the ` +
           "counter resets rather than accumulating. " +
           `${a.brokeMarkets} happen to be dry at the final tick, WHICH IS THE NUMBER THIS ROW USED TO ASSERT ` +
           "TO ZERO -- a snapshot of a quantity that moves, standing for a claim about a hundred days.");
    const dryTop = [...dryLongest.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4)
        .map(([k, v]) => `${k} ${v}`).join(", ");
    report(`dry-spell distribution, longest first: ${dryTop} ticks. NOT ASSERTED: that a five-day dry spell ` +
        "is acceptable -- that is an economy design question, and a bound chosen here would be a tolerance " +
        "picked to pass rather than a property.");
    ok("  traders traded", e.events.length > 100 && e.ships.every((s) => s.trips > 0), `${e.events.length} events, trips ${e.ships.map((s) => s.trips).join("/")}`);
    ok("*** every departure was the best margin per ton on offer at that moment (within the 5% preference noise) ***", routesOk && routeChecks > 50, `${routeChecks} choices checked, ${routeViolations} violations; ${skippedCannotPay} (good, market) pairs skipped because THE MARKET CANNOT PAY and ${skippedClosed} because it is closed -- bestRoute's own two rules, re-derived here rather than borrowed from it`);
    // *** THE TWO RULES ARE LOAD-BEARING, MEASURED. *** An exclusion that removes nothing is indistinguishable
    // from no exclusion, so what the scan would have flagged without them is counted: those are the false
    // violations this row reported for as long as the rules were missing.
    // *** v4534, SECOND WRITING -- AND THE FIRST ONE ASSERTED A PROPERTY OF THE TREE AS A PROPERTY OF THE
    // RULES. *** It required wouldFlagWithoutRules > 0 on the LIVE economy: "the repair is a number, not a
    // story". The number was 26 of 430 choices the day it was written, and it is 0 of 287 today -- because
    // the v4534 orrery re-bake changed the sim (three bodies arrived, every arrival date corrected, so every
    // orbit and every flight time moved) and the tree stopped producing a market that both cannot pay AND
    // undercuts the best route. THE RULES ARE STILL LOAD-BEARING; the live economy simply stopped
    // demonstrating it, and a check that needs the world to keep supplying its own counterexample is a
    // check that goes red on a correct tree. So the proof is a FIXTURE, run through the same scanChoice the
    // live rows use, and the live count is REPORTED beside it as the observation it always was.
    const fixOn = scanChoice(RULE_FIXTURE.here, RULE_FIXTURE.markets, RULE_FIXTURE.best, 0, true);
    const fixOff = scanChoice(RULE_FIXTURE.here, RULE_FIXTURE.markets, RULE_FIXTURE.best, 0, false);
    ok("!! *** WITHOUT bestRoute'S RULES THIS SCAN FLAGS CORRECT CHOICES -- proved on a fixture, not on the tree's mood ***",
       fixOn.violations === 0 && fixOff.violations === 2 && fixOn.cannotPay === 1 && fixOn.closed === 1 &&
       fixOn.pairs === 3 && routeViolations === 0,
       `fixture: ${fixOff.violations} false violations with the rules OFF (the market holding 1 credit ` +
       `against a price of 500, and the one that has not opened), ${fixOn.violations} with them ON. ` +
       `Live tree today: ${wouldFlagWithoutRules} would be flagged without them, ${routeViolations} with ` +
       `them, over ${routeChecks} departures -- it was 26 of 430 before the v4534 re-bake, WHICH IS WHY ` +
       "THIS ROW NO LONGER ASSERTS IT. A ship is right to refuse a 480-credit sale to a market holding 159.");
    report(`the two rules were exercised ${skippedCannotPay} times (cannot pay) and ${skippedClosed} times ` +
        `(closed) on the live tree this run, and changed the verdict ${wouldFlagWithoutRules} times. ` +
        "EXERCISED AND LOAD-BEARING ARE DIFFERENT QUESTIONS and only the second is asserted, on the fixture.");
    ok("  no trader was ever between bodies that do not exist", offSegment === 0);
    ok("*** the routes are many and they changed: trading moved the prices, and the prices moved the traders ***", routeChoices.size >= 20, `${routeChoices.size} distinct (from, to, good) routes over 100 days`);
    const first = e.ships[0].log.filter((l) => l.bought).map((l) => l.to), late = first.slice(-5), early = first.slice(0, 5);
    ok("  the first trader's destinations vary over the run", new Set(first).size >= 3, `${e.ships[0].name}: ${early.join(", ")} ... ${late.join(", ")}`);
    ok("  a market's price moved during the run", e.markets.some((m) => GOODS.some((g) => m.trade[g] !== marketsOf(system).find((x) => x.name === m.name).trade[g])));
    const e2 = makeGitEconomy(system, { seed: 7 }); for (let i = 0; i < 400; i++) e2.step(0.25);
    ok("*** the same seed gives the same hundred days, event for event ***", JSON.stringify(e2.events) === JSON.stringify(e.events) && e2.accounting().total === a.total);
    const e3 = makeGitEconomy(system, { seed: 8 }); for (let i = 0; i < 400; i++) e3.step(0.25);
    ok("CONTROL: a different seed gives a different life", JSON.stringify(e3.events) !== JSON.stringify(e.events));
    // v4300 -- the loops can close on somebody: a punishing upkeep bankrupts haulers, and the books still balance
    const hard = makeGitEconomy(system, { seed: 7, upkeep: 900 }); for (let i = 0; i < 800; i++) hard.step(0.25); const h = hard.accounting();
    ok("*** v4300: at 900 credits a day of upkeep, haulers go BANKRUPT, and every ton and credit is still accounted for ***", h.bankrupt > 0 && h.active > 0 && h.tonsConserved && h.creditsConserved, `${h.bankrupt} bankrupt, ${h.active} still trading, after 200 days`);
    ok("  a bankrupt ship leaves the sky: its record has radius 0 and it makes no more events", hard.ships.filter((x) => x.bankrupt).every((x) => hard.records()[x.id * 4 + 3] === 0) && hard.events.some((x) => /is bankrupt/.test(x)));
    ok("  a market that cannot pay says so instead of buying on credit", (() => { const poor = makeGitEconomy(system, { seed: 7, treasury: 200 }); for (let i = 0; i < 200; i++) poor.step(0.25); return poor.events.some((x) => /cannot pay/.test(x)) && poor.accounting().creditsConserved; })());
    ok("records() places every ship in the orrery's plane, slightly above it", (() => { const r = e.records(); for (let i = 0; i < e.ships.length; i++) if (r[i * 4 + 2] !== Math.fround(0.05) || r[i * 4 + 3] !== Math.fround(0.12)) return false; return r.length === e.ships.length * 4; })());
    report("sample: " + e.events.slice(-2).join(" | "));
}

console.log("\n3. THE PAGE: LIFE ON, THE LOG MOVES, AND THE POINTER NAMES A TRADER OR A BODY");
{
    const pw = resolvePlaywright(createRequire(import.meta.url));
    // v4778 rig: `!pw` is never true -- resolvePlaywright returns an object; the field is pw.chromium
    if (!pw.chromium || !fs.existsSync(HEADLESS_SHELL)) { console.log("  SKIP  no browser -- " + (browserSkipReason(pw.chromium, pw.from, HEADLESS_SHELL) || "no headless shell")); fails++; }
    else {
        const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".json": "application/json" };
        const srv = http.createServer((q, s2) => { const u = decodeURIComponent(String(q.url).split("?")[0]); const f = path.join(ENG, u === "/" ? "orrery-gpu.html" : u);
            if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s2.writeHead(404); return s2.end("no"); }
            s2.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); s2.end(fs.readFileSync(f)); });
        await new Promise((r) => srv.listen(0, "127.0.0.1", r));
        const br = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: [...webglLaunchArgs().args] });
        const pg = await br.newPage({ viewport: { width: 800, height: 600 } }); const errs = []; pg.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
        await pg.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: "load" });
        // 2027-01-01 (docs/slow-gates-under-the-line.md): two pauses of 2.5 s are now the most that is waited, not what is always waited
        const log1 = await until(() => pg.evaluate(() => document.getElementById("trade").textContent), (t) => t.length > 20, 2500);
        const st = await until(() => pg.evaluate(() => ({ route: document.getElementById("route").textContent, log: document.getElementById("trade").textContent, drawn: document.getElementById("drawn").textContent })), (s) => s.log.length > 20 && s.log !== log1 && /traders/.test(s.drawn), 2500);
        // *** v4534 -- THIS SWEPT A 40-PIXEL GRID AND PASSED FOR AS LONG AS SOMETHING HAPPENED TO SIT ON ONE
        // OF ITS 240 POINTS. *** The v4534 orrery re-bake moved every orbit and it named nothing -- with
        // picking working perfectly. Measured before believing it: a 12-pixel in-page scan found traders at
        // (440,288) and (488,312), three pixels wide, sitting between the grid's lines; 6 of 1053 samples at
        // 20 pixels hit anything at all. THE ROW WAS MEASURING WHERE THE ORBITS HAPPENED TO BE. It aims now:
        // the page publishes window.__labelled (id, name, and the body's centre in CSS pixels) from the list
        // the labels already compute, and the pointer goes THERE. And because the bodies orbit while we are
        // deciding -- aiming from a hook read 700 ms earlier missed by more than the body's 20-pixel radius
        // -- it is a closed loop: re-read, re-aim, up to 25 times, which lands on the first pass in practice.
        // The claim is stronger than the one it replaces: the HUD must name THE BODY WE AIMED AT, not merely
        // something. If the page publishes no hook at all, aimed stays null and the row says so.
        // *** v4920 -- AND IT AIMED AT THE LARGEST BODY WHEREVER IT WAS, INCLUDING UNDER THE HUD. *** v4920's rotation returned
        // this row red, three runs of three alone: "aimed at three at (525, 537) 25 times and the HUD never named it".
        // Nothing disagreed. #hud is 542 x 596 CSS pixels at (12, 10) in this section's 800 x 600 viewport -- measured --
        // and takes pointer events, so a pointer at (525, 537) is over the panel and the canvas never hears it; the
        // page's text stays "point at something", not even "nothing under the pointer". Which body is largest and where
        // it stands is the orbit's business, so the row passed on the days that body stood right of the panel. v4534
        // found this row measuring where the orbits happened to be and this is the same fault one layer in.
        // It aims now at the largest labelled body THE POINTER CAN REACH: one whose centre, asked of the page itself
        // with elementFromPoint, is the canvas. If the list is never empty and none is ever reachable, the row is red
        // and says that, which is a different sentence from a pick that missed.
        // NOT FIXED, because it is the product and not this gate: at 800 x 600 the panel covers 67% of the canvas and
        // a body behind it cannot be pointed at. A person has a larger window; the row cannot assume one.
        // SABOTAGES (v4920): the page's pointer offset by 60 px -> 1 red, this row, "aimed at fonts at (660, 250), on the
        // canvas, 25 times"; the filter inverted, so only covered bodies are aimed at -> 1 red, this row.
        // *** v4935 -- AND THE DEFAULT VIEW STOPPED LABELLING ANYTHING, WITH NO LINE OF THE PAGE OR THIS GATE CHANGED. *** The bodies are
        // this repository's own git history, so their sizes move as the repository grows -- every checkout reads the same .git. The v4935
        // rotation returned this row red, and so did v4925's and v4932's trees on the same day (measured in a worktree): at the default
        // camera the largest body's metric was 0.00755 (three), under the label line of 0.00803 (lodTh.thresholds[1] at 800 px on webgl2),
        // so labelsFor listed none and there was nothing to aim at. The same fault as v4534 and v4920, one layer further in: the row was
        // measuring where the repository's sizes happened to sit against a fixed line. A person dollies in with the wheel to see names,
        // so the gate does: over the canvas right of the panel, one notch at a time, until something is labelled (at most 12 notches).
        // The claim is unchanged -- the HUD must name THE BODY AIMED AT; only the distance it is asked from moves.
        // SABOTAGE (v4935, restored): the page's wheel handler made to dolly nothing -> 1 red, this row, "no window.__labelled after 12 notch(es)".
        // *** 2026-12-22 -- AND THE LARGEST BODY CAN BE THE FASTEST. *** vendor/emotes and vendor/handcraft arrived, 11.6 and 8.9 MB, and this row went red, four
        // runs of four: aimed at emotes, the HUD read handcraft or never named it. The pick is right. A body's orbit is its age, the page runs about 180 days a second at its
        // default speed, and a body on its first day has a period of 32.6 -- five and a half turns a second, some 35 pixels between the aim and the read for a body
        // 5.6 pixels in radius. Every earlier arrival was small, so the largest had always been an old, slow one (male-cns, male-cns's period 2,790).
        // Aiming at the slowest body instead was tried and is not enough: some seconds only the two fast ones are labelled. So the gate does what a person does to point at
        // a moving thing: once a labelled body is in reach it sets the page's own SPEED slider to 0, reads where the bodies stand, aims at the largest, and reads the HUD.
        // If the pointer missed, or nothing was in reach, time runs on for a moment and it tries again. The claim is unchanged: the HUD must name THE BODY AIMED AT.
        // SABOTAGES (2026-12-22, each restored, sha256 identical), all this row: G1 the page's pointer 60 px off -> 1 red ("on the canvas, 25 times"); G2 the HUD names the next
        // body -> 1 red; G3 the slider never set to 0 -> 0 red at first (with the orbits running it can still hit, by luck), so the row now also asks that the page's clock
        // read the same when it aimed and when it read; re-run, 1 red.
        let dollies = 0;
        for (; dollies < 12; dollies++) {
            if (await pg.evaluate(() => (window.__labelled || []).length)) break;
            await pg.mouse.move(700, 300); await pg.mouse.wheel(0, -120); await pg.waitForTimeout(250);
        }
        let named = null, aimed = null, inFront = 0, aimTries = 0, covered = 0, listed = 0, stood = false;
        // the page publishes a new __labelled array every frame it draws: two new arrays are one whole frame begun after the slider moved
        const twoFrames = () => pg.evaluate(async () => { for (let k = 0, was = window.__labelled, end = Date.now() + 5000; k < 2 && Date.now() < end;) { if (window.__labelled !== was) { was = window.__labelled; k++; } else await new Promise((r) => setTimeout(r, 5)); } });
        const clock = () => pg.evaluate(() => document.getElementById("t").textContent);
        const pace = await pg.evaluate(() => document.getElementById("speed").value), speed = (v) => pg.evaluate((x) => { document.getElementById("speed").value = x; }, v);
        for (; aimTries < 25 && !named; aimTries++) {
            await speed("0"); await twoFrames();   // the frame in flight may have read the old speed; the one after it has not
            const all = await pg.evaluate(() => (window.__labelled || []).map((b) => { const e = document.elementFromPoint(b.x, b.y); return { ...b, reach: !!e && e.tagName === "CANVAS" }; })), at = await clock();
            listed += all.length; covered += all.filter((b) => !b.reach).length;
            const L = all.filter((b) => b.reach);
            if (!L.length) { await speed(pace); await pg.waitForTimeout(400); continue; }      // nothing labelled in reach just now (behind the panel, or out of view); they move
            const t = L.slice().sort((x, y) => y.rpx - x.rpx)[0]; aimed = t;
            await pg.mouse.move(Math.round(t.x), Math.round(t.y)); await pg.waitForTimeout(400);   // the page picks every fourth frame
            const txt = await pg.evaluate(() => document.getElementById("pick").textContent); stood = at === await clock();
            // 2027-01-01 -- a trader docked at a body can stand in front of it, and then the page rightly names the trader ("... docked at male-cns, 40 t data, 1880 cr"; about one run in three). That is no answer about the body: it is counted and
            // time goes on until it has left. Any BODY that is named is the answer, the wrong one too.
            const trader = /^\[[^\]]*\] /.test(txt); if (!trader && / -- /.test(txt)) named = txt; else { if (trader) inFront++; await speed(pace); await pg.waitForTimeout(400); }
        }
        await speed(pace);
        // SABOTAGES (v4925, against orrery-gpu.html's style, each restored): the panel's pointer-events:none removed -> 1 red
        // (the trade log's middle reaches DIV); the controls' pointer-events:auto removed -> 1 red (the slider reaches the
        // canvas); the fold's display:none rule removed -> 1 red (617, 597, 597 px).
        // v4925 -- THE PANEL'S TEXT PASSES THE POINTER TO THE CANVAS, ITS CONTROLS DO NOT, AND IT FOLDS (orrery-gpu.html #hud).
        // Asked of the page itself with elementFromPoint, which honours pointer-events, at the middle of a text line and
        // of a control; then the fold button is clicked twice and the panel's height read each time.
        const hudCheck = await pg.evaluate(async () => {
            const at = (el) => { const r = el.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e ? e.tagName + (e.id ? "#" + e.id : "") : "none"; };
            const hud = document.getElementById("hud"), h0 = hud.getBoundingClientRect().height;
            const r = { text: at(document.getElementById("trade")), races: at(document.getElementById("races")), control: at(document.getElementById("tilt")), h0 };
            document.getElementById("hudFold").click(); await new Promise((q) => setTimeout(q, 50));
            r.h1 = hud.getBoundingClientRect().height; r.label1 = document.getElementById("hudFold").textContent; r.tradeShown1 = getComputedStyle(document.getElementById("trade")).display;
            document.getElementById("hudFold").click(); await new Promise((q) => setTimeout(q, 50));
            r.h2 = hud.getBoundingClientRect().height; r.label2 = document.getElementById("hudFold").textContent; r.tradeShown2 = getComputedStyle(document.getElementById("trade")).display;
            return r;
        }).catch((e) => ({ err: String(e).slice(0, 160) }));
        await br.close(); srv.close();
        ok("*** v4925 -- the HUD panel's TEXT lets the pointer through to the canvas, and its CONTROLS still catch it ***",
            hudCheck.text === "CANVAS#stage" && hudCheck.races === "CANVAS#stage" && hudCheck.control === "INPUT#tilt",
            `the trade log's middle reaches ${hudCheck.text}, the races line's ${hudCheck.races}, the tilt slider's ${hudCheck.control}${hudCheck.err ? "; " + hudCheck.err : ""}`);
        ok("  and the panel FOLDS to its title line and comes back: its height, open, folded, open again",
            hudCheck.h1 < hudCheck.h0 * 0.25 && hudCheck.tradeShown1 === "none" && hudCheck.tradeShown2 !== "none" && hudCheck.h2 > hudCheck.h0 * 0.8 && hudCheck.label1 === "show panel" && hudCheck.label2 === "hide panel",
            `${Math.round(hudCheck.h0)}, ${Math.round(hudCheck.h1)}, ${Math.round(hudCheck.h2)} px -- not to the pixel: the trade log is live and changes its own height between reads`);
        ok("the page loads with life on and reports the traders", /traders/.test(st.drawn), st.drawn);
        ok("*** the trade log fills and moves ***", st.log.length > 20 && st.log !== log1, st.log.slice(0, 120));
        ok("*** THE POINTER, AIMED AT A NAMED BODY, NAMES THAT BODY AND ITS PRICES ***",
           !!named && !!aimed && named.startsWith(aimed.name + " -- ") && stood,
           named ? `${stood ? "" : "THE CLOCK MOVED BETWEEN THE AIM AND THE READ: "}aimed at ${aimed.name} (radius ${aimed.rpx.toFixed(1)} px) on try ${aimTries}${dollies ? ` after ${dollies} notch(es) of dolly` : ""}, and the HUD ` +
                   `reads: ${named} (${covered} of the ${listed} labelled bodies read were behind the HUD panel and passed over; ${inFront} time(s) a trader stood in front)`
                 : aimed ? `aimed at ${aimed.name} at (${Math.round(aimed.x)}, ${Math.round(aimed.y)}), on the canvas, 25 times ` +
                           "and the HUD never named it -- the pick and the projection disagree about where it is"
                 : listed ? `${covered} of ${listed} labelled bodies read over 25 tries were behind the HUD panel and none was ever on the ` +
                            "canvas where a pointer reaches it -- nothing was aimed at, so nothing is claimed"
                         : `the page published no window.__labelled after ${dollies} notch(es) of dolly: no labelled body to aim at, so nothing ` +
                           "here was pointed at. Not a pass and not a skip -- see #labelled on the HUD.");
        ok("  and the page threw nothing", errs.filter((e) => !/favicon/.test(e)).length === 0, errs.slice(0, 2).join(" | ") || "clean");
    }
}

// =============================================================================================================
// SABOTAGE LOG -- applied, gate run, exit code read, restored. MEASURED at Level 13.
//   A  a sale no longer restocks the market -> exit=1, 1 red: the ledger finds 365 of 3,004 tons. Everything else
//      stays green -- traders still trade, credits still balance -- because a leak is invisible to every check
//      but the one that counts tons. That check exists for this.
//   B  the WORST margin chosen instead of the best -> exit=1, 2 red: "every departure was the best margin" has 0
//      choices to check (a worst-first trader buys nothing profitable and never departs) and the first trader
//      goes nowhere. Life stops, and the gate says where.
//   C  (v4300) production mints nothing -> exit=1, 4 red: the credit ledger finds 597,780 of 530,000 -- more money
//      than ever existed, because minting was removed from the ledger but not from the treasuries. Every check
//      that leans on creditsConserved goes with it. A leak in either direction is visible only to the total.
//   D  (v4300) bankruptcy never declared -> exit=1, 2 red: at 900 a day, 0 bankrupt and 22 still "trading" on
//      nothing, and no ship ever leaves the sky.
//   0  (found, not planted) the gate's own route check drew from the seeded stream and broke determinism; the
//      preference noise is now a pure hash of (tick, ship, market, good), so an observer cannot move a choice.
console.log(fails ? "\nFAIL -- " + fails + " check(s)" : "\nALL GREEN");
console.log("unchecked here: WHETHER THIS IS A GOOD ECONOMY. v4300 closed the loops Level 13 named -- treasuries, " +
    "recipes, upkeep, bankruptcy -- and found on the way that with upkeep as a pure sink the universe deflates in " +
    "200 days (14 empty treasuries), so production mints and upkeep circulates. Whether the parameters make a " +
    "LIVELY economy rather than a merely balanced one is a matter of taste this gate does not have; the only " +
    "money source is production and the only sink is nothing, so the total grows by what is made.");
process.exit(fails ? 1 : 0);
