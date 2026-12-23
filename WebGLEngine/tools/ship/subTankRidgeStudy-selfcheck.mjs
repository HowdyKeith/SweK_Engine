#!/usr/bin/env node
// WebGLEngine/tools/ship/subTankRidgeStudy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node tools/ship/subTankRidgeStudy-selfcheck.mjs
// FOLLOW-UP 46 of brain/SUB_FIELD_NAV_WIP.md: the arms and seas as registered, a short tank, the judgements by hand, the command, and (once flown) the recorded tanks.
// SABOTAGES (2026-12-23, 10, each in a copy, restored and compared by checksum; all red): S1 the ice arm without ice, S8 T2 at 4: the registered numbers | S2 the wrong count, S3 threads out of order: the short tank | S4 totals alone, S5 arrivals free, S6 60 m without its share, S7 more as good as fewer: the judgements |
//   S9 a second write, S10 --write shows the read: the command
// After the read, 2 more, both red in the row THE READ: S11 one boat less in the recorded tanks, S12 the sign test's bar at 7 percent (which the arms' row and three judgements catch too).
"use strict";
import fs from "node:fs";
import * as G from "./subTankRidgeStudy.mjs";

let n = 0, fails = 0;
const ok = (name, c, d) => { n++; if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${name}${d ? "   " + d : ""}`); }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b), ARMS = Object.keys(G.ARMS);

console.log("\n1. as registered");
ok("the arms: blind, 20 m, 40 m, 40 m with the ice rule, 60 m; 6 couriers, 600 s; HELD46 46001 to 46024, DEV 1 to 6; bars 24, half, 5 percent, 0.95, 3", same(G.ARMS, { blind: { look: 0, ice: false }, look20: { look: 20, ice: false }, look40: { look: 40, ice: false }, "look40+ice": { look: 40, ice: true }, look60: { look: 60, ice: false } }) && G.SUBS === 6 && G.SECONDS === 600 && G.SETS.held46.length === 24 && G.SETS.held46[0] === 46001 && G.SETS.held46[23] === 46024 && same(G.SETS.dev, [1, 2, 3, 4, 5, 6]) && same(G.BARS, { matters: 24, share: 0.5, p: 0.05, arrivals: 0.95, t2: 3 }));

console.log("\n2. a short tank");
const short = { seconds: 90, subs: 2 }, a = G.fly(2, "blind", short), b = G.fly(2, "look40", short);
ok("a tank is its seed: the same again, and the arm is what differs", same(a, G.fly(2, "blind", short)) && a.crest === b.crest && !same({ ...a, arm: 0 }, { ...b, arm: 0 }), JSON.stringify(b));
ok("the counts are the tank's: with nothing holding them off some strike the ridge, and a boat aground is a boat lost", a.aground > 0 && a.lost >= a.aground && b.aground < a.aground);
ok("an unknown arm is refused by name", (() => { try { G.fly(1, "look50"); return false; } catch (e) { return /look50/.test(e.message); } })());
const one = { seconds: 5, subs: 2 }; ok("worker threads give the list one thread gives, in its order", same(await G.evaluateAll([4, 3], one, 2), G.evaluate([4, 3], one)) && same(G.evaluate([4], one).map((r) => r.arm), ARMS));

console.log("\n3. the judgements, by hand");
/** 24 tanks an arm; each key of `spec[arm]` is a number (every tank) or a function of the tank's place. */
const make = (spec) => Array.from({ length: 24 }, (_, i) => ARMS.map((arm) => ({ seed: i, arm, crest: 20, lost: 0, subHits: 0, noRoute: 0, ...Object.fromEntries(["aground", "arrivals", "hits"].map((k) => { const v = spec[arm]?.[k] ?? { aground: 2, arrivals: 20, hits: 5 }[k]; return [k, typeof v === "function" ? v(i) : v]; })) }))).flat(), J = (spec) => G.judge(make(spec)), first = (k, x, y) => (i) => (i < k ? x : y);
ok("THE RIDGE MATTERS at 24 boats, not at 23", J({ blind: { aground: 1 } }).matters && !J({ blind: { aground: first(23, 1, 0) } }).matters);
ok("LOOKING SAVES BOATS at half and 6 tanks to 0, not over half, not at 5 to 0", J({ look20: { aground: first(6, 2, 0) }, look40: { aground: first(6, 1, 0) } }).saves && !J({ look20: { aground: first(6, 3, 0) }, look40: { aground: first(6, 2, 0) } }).saves && !J({ look20: { aground: first(5, 2, 0) }, look40: { aground: 0 } }).saves);
ok("THE ICE RULE HELPS with fewer contacts in 6 tanks to 0 and 0.95 of the arrivals, not at 5 to 0, not with fewer arrivals, not the wrong way round", J({ "look40+ice": { hits: first(6, 4, 5), arrivals: 19 } }).helps && !J({ "look40+ice": { hits: first(5, 4, 5) } }).helps && !J({ "look40+ice": { hits: 1, arrivals: first(1, 18, 19) } }).helps && !J({ "look40+ice": { hits: 9 } }).helps);
ok("60 m on the page at half the losses of 40 m and 6 tanks to 0, not over half, not at 5 to 0; the ice rule is added to either", J({ look40: { aground: first(6, 2, 0) }, look60: { aground: first(6, 1, 0) } }).page === "look60" && J({ look40: { aground: first(6, 3, 0) }, look60: { aground: first(6, 2, 0) } }).page === "look40" && J({ look40: { aground: first(5, 2, 0) }, look60: { aground: 0 } }).page === "look40" && J({ look60: { aground: 0 }, "look40+ice": { hits: 0 } }).page === "look60+ice" && J({ "look40+ice": { hits: 0 } }).page === "look40+ice");
const f = J({ look20: { aground: (i) => (i % 4 ? 2 : 1) }, look40: { aground: (i) => (i % 4 ? 1 : 3) } }).boats; ok("fewer and more are counted tank by tank", f.less === 18 && f.more === 6);
const all = { blind: { aground: 1 }, look20: { aground: first(6, 2, 0), arrivals: 20 }, look40: { aground: first(3, 1, 0) }, "look40+ice": { hits: 1 }, look60: { aground: 0 } }, e1 = G.expectations(J(all)).map((r) => r[2]), e2 = G.expectations(J({ blind: { aground: 0 }, look20: { aground: 0, arrivals: 21 }, look40: { aground: first(4, 1, 0) } })).map((r) => r[2]), e6 = G.expectations(J({ look60: { aground: 0 } }))[5][2];
ok("T1 to T6 at their edges", same(e1, [true, true, true, true, true, false]) && same(e2, [false, false, false, false, false, false]) && e6 === true, `${e1} / ${e2} / ${e6}`);
const L = G.lines(make(all)).L; ok("a line an arm with its totals, the three comparisons, the verdicts", L.length === 9 && /^ {2}look20 .*aground 12 .*arrivals 480 .*contacts 120 /.test(L[1]) && /THE RIDGE MATTERS: YES; LOOKING SAVES BOATS: YES; THE ICE RULE HELPS: YES; the page uses look40\+ice$/.test(L[8]), L[8]);

console.log("\n4. the command");
const run = async (argv, io = {}) => { const o = [], e = [], w = []; const code = await G.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), writeFile: (p, t) => w.push([p.replace(/\\/g, "/"), t]), rows: () => make(all), exists: () => false, ...io }); return { code, o: o.join("\n"), e: e.join("\n"), w }; };
ok("unknown set and argument are refused by name; --write goes with held46 only; a second write is refused", (await run(["--set", "held45"])).code === 2 && (await run(["--set"])).code === 2 && /"--bogus"/.test((await run(["--bogus"])).e) && (await run(["--write"])).code === 2 && (await run(["--set", "held46", "--write"], { exists: () => true })).code === 2);
const w = await run(["--set", "held46", "--write"]); ok("--write writes the 120 tanks and shows none of them", w.code === 0 && w.w.length === 1 && w.w[0][0].endsWith("/" + G.OUT) && w.w[0][1].trim().split("\n").length === 120 && !/aground|YES/.test(w.o), w.o);
ok("the read scores T1 to T6; DEV does not", ((await run(["--set", "held46"])).o.match(/forecast/g) || []).length === 6 && !/forecast/.test((await run([])).o));

const file = new URL("../../" + G.OUT, import.meta.url);
if (fs.existsSync(file)) {
    console.log("\n5. the recorded tanks");
    const F = fs.readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l));
    ok("120 tanks over the registered seeds, five arms each", F.length === 120 && same(F.map((r) => [r.seed, r.arm]), G.SETS.held46.flatMap((s) => ARMS.map((arm) => [s, arm]))));
    const R = G.judge(F), T = (k) => ARMS.map((arm) => R.sums[arm][k]).join();
    ok("THE READ (once, 2026-12-23): lost 868, 270, 44, 49, 21 on the floor; arrivals 354, 400, 434, 415, 426; contacts 342, 238, 188, 210, 198; the ridge matters, looking saves boats, the ice rule does not help, the page keeps 40 m; T1, T3 and T5 held, T2, T4 and T6 did not",
        T("aground") === "868,270,44,49,21" && T("arrivals") === "354,400,434,415,426" && T("hits") === "342,238,188,210,198" && R.matters && R.saves && !R.helps && R.page === "look40" && G.expectations(R).map((r) => r[2]).join() === "true,false,true,false,true,false", `${T("aground")} / ${T("arrivals")} / ${T("hits")}`);
}
console.log(fails ? `\n[subTankRidgeStudy-selfcheck] ${fails} of ${n} FAILED` : `\n[subTankRidgeStudy-selfcheck] all ${n} passed`);
process.exit(fails ? 1 : 0);
