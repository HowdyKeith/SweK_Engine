#!/usr/bin/env node
// WebGLEngine/tools/ship/subRidgePassStudy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node tools/ship/subRidgePassStudy-selfcheck.mjs
// FOLLOW-UP 47 of brain/SUB_FIELD_NAV_WIP.md: the two plans and the seas as registered, a short tank, the judgements by hand, the command, and (once flown) the recorded tanks.
// SABOTAGES (2026-12-23, 10, each in a copy, restored and compared by checksum; all red): S1 the set shifted, S4 the arrivals' bar at 0.9: the registered numbers | S2 the wrong count, S9 the threads' tanks in the order they finish, S10 sorted by seed: the short tank | S3 totals alone, S5 crowds either way, S6 first without arrivals: the judgements |
//   S7 a second write, S8 --write shows the read: the command. S9 WAS 0 RED AT FIRST: with two seeds the threads can happen to finish in an order that hides it; five seeds since
// AFTER THE READ (3, all red): S11 a kept tank edited, S12 round first on the page, S13 the boats judged by the total alone: section 5
"use strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as G from "./subRidgePassStudy.mjs";
import { CHOICES } from "../../brain/subTankRidge.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0;
const ok = (name, c, d) => { n++; if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${name}${d ? "   " + d : ""}`); }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b), ARMS = Object.keys(G.ARMS);

console.log("\n1. as registered");
ok("the arms: over the ridge and round it, both with the pass and the 40 m look; HELD47 47001 to 47048, DEV 1 to 6; bars half, 5 percent, 0.95, a fifth, 40, a fifth", same(G.ARMS, { over: { look: 40, ice: false, pass: true, round: false }, round: { look: 40, ice: false, pass: true, round: true } }) && G.SETS.held47.length === 48 && G.SETS.held47[0] === 47001 && G.SETS.held47[47] === 47048 && same(G.SETS.dev, [1, 2, 3, 4, 5, 6]) && same(G.BARS, { share: 0.5, p: 0.05, arrivals: 0.95, r2: 0.2, r6: 40, noWay: 0.2 }));

console.log("\n2. a short tank");
const short = { seconds: 40, subs: 6 }, a = G.fly(1, "over", short), b = G.fly(1, "round", short);
ok("a tank is its seed: the same again; the two plans share the ridge and its pass and swim differently", same(a, G.fly(1, "over", short)) && a.crest === b.crest && a.pass === b.pass && a.travel !== b.travel, JSON.stringify(b));
ok("the counts are the tank's: plans of both, and only the plan round the ridge can fail to find a way round", a.plans > 60 && b.plans > 60 && a.overs === 0 && b.overs > 0 && same(Object.keys(a), ["seed", "arm", "crest", "pass", ...G.KEYS]), `${b.overs} of ${b.plans}`);
ok("an unknown arm is refused by name", (() => { try { G.fly(1, "under"); return false; } catch (e) { return /under/.test(e.message); } })());
const one = { seconds: 3, subs: 2 }; ok("worker threads give the list one thread gives, in its order", same(await G.evaluateAll([4, 9, 3, 7, 1], one, 2), G.evaluate([4, 9, 3, 7, 1], one)) && same(G.evaluate([4], one).map((r) => r.arm), ARMS));

console.log("\n3. the judgements, by hand");
/** 48 tanks an arm; each key of `spec[arm]` is a number (every tank) or a function of the tank's place. */
const make = (spec) => Array.from({ length: 48 }, (_, i) => ARMS.map((arm) => ({ seed: i, arm, ...Object.fromEntries(Object.entries({ aground: 2, lost: 2, arrivals: 20, hits: 5, subHits: 1, plans: 100, overs: 0, travel: 1000 }).map(([k, d]) => { const v = spec[arm]?.[k] ?? d; return [k, typeof v === "function" ? v(i) : v]; })) }))).flat(), J = (spec) => G.judge(make(spec)), first = (k, x, y) => (i) => (i < k ? x : y);
ok("GOING ROUND SAVES BOATS at half and 6 tanks to 0; not over half, not at 5 to 0, not the wrong way round", J({ over: { aground: first(6, 2, 0) }, round: { aground: first(6, 1, 0) } }).saves && !J({ over: { aground: first(6, 3, 0) }, round: { aground: first(6, 2, 0) } }).saves && !J({ over: { aground: first(5, 2, 0) }, round: { aground: 0 } }).saves && !J({ over: { aground: 0 }, round: { aground: 0 } }).saves);
ok("IT KEEPS ITS ARRIVALS at 0.95 of over's and not below", J({ round: { arrivals: 19 } }).keeps && !J({ round: { arrivals: first(1, 18, 19) } }).keeps);
ok("THE PASS CROWDS with more contacts in 6 tanks to 0, not at 5 to 0, not with fewer", J({ round: { subHits: first(6, 2, 1) } }).crowds && !J({ round: { subHits: first(5, 2, 1) } }).crowds && !J({ round: { subHits: 0 } }).crowds);
ok("`round` stands first when it saves boats and keeps its arrivals, else `over`", J({ round: { aground: 0 } }).first === "round" && J({ round: { aground: 0, arrivals: 18 } }).first === "over" && J({}).first === "over");
const f = J({ over: { aground: (i) => (i % 4 ? 2 : 1) }, round: { aground: (i) => (i % 4 ? 1 : 3), overs: 21 } }); ok("fewer and more are counted tank by tank; the plans that found no way are a share of the plans made", f.boats.less === 36 && f.boats.more === 12 && Math.abs(f.noWay - 0.21) < 1e-12);
const e = (spec) => G.expectations(J(spec)).map((r) => r[2]).join();
ok("R1 to R6 at their edges", e({ over: { aground: first(20, 2, 0) }, round: { aground: first(8, 1, 0), subHits: 2, hits: 4 } }) === "true,true,true,true,true,true" && e({ over: { aground: first(39, 1, 0) }, round: { aground: first(8, 1, 0), arrivals: 18 } }) === "true,false,false,false,false,false", `${e({ over: { aground: first(39, 1, 0) }, round: { aground: first(8, 1, 0), arrivals: 18 } })}`);
const L = G.lines(make({ round: { aground: 0, overs: 3 } })).L; ok("a line an arm with its totals, the comparisons, the verdicts", L.length === 4 && /^ {2}over .*aground 96 .*arrivals 960 .*contacts 240 .*between subs 48 .*plans 4800, 0 with/.test(L[0]) && /4800, 144 with no way round/.test(L[1]) && /aground fewer in 48 tanks, more in 0/.test(L[2]) && /SAVES BOATS: YES; IT KEEPS ITS ARRIVALS: YES; THE PASS CROWDS: NO; first on the page: round$/.test(L[3]), L[3]);

console.log("\n4. the command");
const run = async (argv, io = {}) => { const o = [], er = [], w = []; const code = await G.command(argv, { out: (m) => o.push(m), err: (m) => er.push(m), writeFile: (p, t) => w.push([p.replace(/\\/g, "/"), t]), rows: () => make({}), exists: () => false, ...io }); return { code, o: o.join("\n"), e: er.join("\n"), w }; };
ok("unknown set and argument are refused by name; --write goes with held47 only; a second write is refused", (await run(["--set", "held46"])).code === 2 && (await run(["--set"])).code === 2 && /"--bogus"/.test((await run(["--bogus"])).e) && (await run(["--write"])).code === 2 && (await run(["--set", "held47", "--write"], { exists: () => true })).code === 2);
const w = await run(["--set", "held47", "--write"]); ok("--write writes the 96 tanks and shows none of them", w.code === 0 && w.w.length === 1 && w.w[0][0].endsWith("/" + G.OUT) && w.w[0][1].trim().split("\n").length === 96 && !/aground|YES|NO;/.test(w.o), w.o);
ok("the read scores R1 to R6; DEV does not", ((await run(["--set", "held47"])).o.match(/forecast/g) || []).length === 6 && !/forecast/.test((await run([])).o));

console.log("\n5. the read (FOLLOW-UP 47, held47, flown once)");
const kept = fs.readFileSync(path.join(ENG, G.OUT), "utf8"), rows = kept.trim().split("\n").map((l) => JSON.parse(l)), j = G.judge(rows), listed = Object.keys(CHOICES).filter((k) => CHOICES[k]?.pass);
ok("THE READ: the committed file is the one flown, 48 tanks an arm, seeds 47001 to 47048", crypto.createHash("md5").update(kept).digest("hex") === "bef8f04d4ad22ac298a7a869dc67b931" && G.SETS.held47.every((s, i) => rows[2 * i].seed === s && rows[2 * i].arm === "over" && rows[2 * i + 1].seed === s && rows[2 * i + 1].arm === "round"));
ok("  ...going round does not save boats by the rule (45 to 27, but fewer in 13 tanks and more in 7, p 0.26) and does not keep its arrivals (903 to 771); R6 alone held", j.sums.over.aground === 45 && j.sums.round.aground === 27 && j.boats.less === 13 && j.boats.more === 7 && !j.saves && j.sums.over.arrivals === 903 && j.sums.round.arrivals === 771 && !j.keeps && !j.crowds && G.expectations(j).map((r) => r[2]).join() === "false,false,false,false,false,true", `p ${j.boats.p.toFixed(2)}, arrivals ${(j.sums.round.arrivals / j.sums.over.arrivals).toFixed(2)}`);
ok("  ...so `over` stands first among the page's choices with a pass", j.first === "over" && listed[0] === j.first && listed.length === 2, listed.join());

console.log(fails ? `\n[subRidgePassStudy-selfcheck] ${fails} of ${n} FAILED` : `\n[subRidgePassStudy-selfcheck] all ${n} passed`);
process.exit(fails ? 1 : 0);
