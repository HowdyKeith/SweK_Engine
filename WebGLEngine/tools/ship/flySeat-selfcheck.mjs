#!/usr/bin/env node
// WebGLEngine/tools/ship/flySeat-selfcheck.mjs -- 2027-01-01 -- brain/flySeat.mjs: which flights section 26 of brain/FLY_RAIN_WORLD_WIP.md registered, how they are scored, and what the page does with them. The scenes and the reading are flyBlind-selfcheck's.
// Run: node tools/ship/flySeat-selfcheck.mjs (under a second, pure).
"use strict";
import fs from "node:fs";
import { SEAT_RUNS as Q, SEAT_BOUNDS, seatJobs, scoreSeat, seatTaken } from "../../brain/flySeat.mjs";
import { blindJobs } from "../../brain/flyBlind.mjs";

let fails = 0, passes = 0;
const ok = (n, c, d = "") => { c ? passes++ : fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + d : ""}`); }, J = JSON.stringify;
console.log("flySeat-selfcheck -- the seat at the limb's end, again"); const note = fs.readFileSync(new URL("../../brain/FLY_RAIN_WORLD_WIP.md", import.meta.url), "utf8"), s26 = note.slice(note.indexOf("\n## 26. ")), jobs = seatJobs(), of = (set, seat) => jobs.filter((j) => j.set === set && j.seat === seat);
ok("the flights are 26.1's: 40 and 10 from below, 8 and 8 level, 11 and 11 with nobody", jobs.length === 88 && /88 flights, gardens 1395 to 1453/.test(s26) && J(["BELOW", "LEVEL", "SIT"].map((s) => ["end", "limb"].map((k) => of(s, k).length))) === "[[40,10],[8,8],[11,11]]");
ok("their gardens are 1395 to 1453, each of one set only, and none flew in section 25", J([...new Set(jobs.map((j) => j.seed))].sort((a, b) => a - b)) === J(Array.from({ length: 59 }, (_, i) => 1395 + i)) && !jobs.some((j) => blindJobs().some((b) => b.seed === j.seed)));
{ const low = of("BELOW", "end"), ways = new Map(); for (const j of low) ways.set(`${j.az}/${j.el}`, (ways.get(`${j.az}/${j.el}`) || 0) + 1); ok("each of section 22's ten ways comes four times, in gardens of its own, and the seat as it is gets the first ten again", ways.size === 10 && [...ways.values()].every((n) => n === 4) && new Set(low.map((j) => j.seed)).size === 40 && of("BELOW", "limb").every((j, i) => j.seed === low[i].seed && j.az === low[i].az && j.el === low[i].el)); }
ok("level they come from 60 and 30 degrees to either side, twice each and to both seats", J(of("LEVEL", "end").map((j) => j.az)) === "[60,-60,30,-30,60,-60,30,-30]" && J(of("LEVEL", "limb").map((j) => j.az)) === J(of("LEVEL", "end").map((j) => j.az)) && jobs.every((j) => j.wind === 10) && of("SIT", "end").every((j) => j.frames === 1000 && j.az === undefined));
ok("the bounds are 26.2's", ["28 of 40 in time or more", "2 of 10 or fewer", "12 in time or more", "at most one fewer", "at most 3 startles more"].every((t) => s26.includes(t)) && J(SEAT_BOUNDS) === J({ below: 28, now: 2, under: 12, level: 1, sits: 3 }));

// made-up flights: `seen` in time, or at nothing (`early`), or never
const row = (j, how) => ({ ...j, n: 400, seen: { RIGHT: how === "seen" ? [[300, 30]] : how === "early" ? [[90, null], [300, 30]] : how === "late" ? [[300, 80]] : [], LEFT: [] } });
const make = ({ end = 28, now = 2, under = 16, le = 7, ll = 8, how = "none" } = {}) => { const left = { u: under, s: end - under, n: now, le, ll }, take = (k) => (left[k] > 0 ? (left[k]--, true) : false); return jobs.map((j) => (j.set === "BELOW" ? row(j, take(j.seat === "limb" ? "n" : Math.abs(j.az) <= 30 ? "u" : "s") ? "seen" : how) : j.set === "LEVEL" ? row(j, take(j.seat === "end" ? "le" : "ll") ? "seen" : how) : row(j, "none"))); };
const sits = (rows, e, l) => { const n = { end: e, limb: l }; return rows.map((r) => { if (r.set !== "SIT" || !n[r.seat]) return r; n[r.seat]--; return { ...r, seen: { RIGHT: [], LEFT: [[500, null]] } }; }); }, held = (rows) => Object.entries(scoreSeat(rows)).map(([, r]) => (r.held === null ? "?" : r.held ? "1" : "0")).join("");
ok("!! every row holds at its bound", held(sits(make(), 3, 0)) === "11111" && seatTaken(sits(make(), 3, 0)), J(scoreSeat(sits(make(), 3, 0))));
ok("!! one under the row that decides, and the seat is not taken", held(make({ end: 27 })) === "01111" && !seatTaken(make({ end: 27 })));
ok("one too many at the seat as it is, or too few from under the branch, misses its own row and decides nothing", held(make({ now: 3 })) === "10111" && seatTaken(make({ now: 3 })) && held(make({ end: 35, under: 11 })) === "11011" && seatTaken(make({ end: 35, under: 11 })));
ok("!! a seat that loses two attackers on the level, or startles four times more at nothing, is not taken however well it sees below", held(make({ end: 40, le: 6 })) === "11101" && !seatTaken(make({ end: 40, le: 6 })) && held(sits(make({ end: 40 }), 6, 2)) === "11110" && !seatTaken(sits(make({ end: 40 }), 6, 2)) && held(sits(make(), 5, 2)) === "11111");
ok("a startle at nothing first, or one only when it is 80 degrees wide, is not in time", held(make({ end: 27, how: "early" }))[0] === "0" && held(make({ end: 27, how: "late" }))[0] === "0");
ok("a flight that is missing leaves its rows unread, and nothing is taken", held(make({ end: 40 }).slice(1)) === "?1?11" && !seatTaken(make({ end: 40 }).slice(1)) && held(make({ end: 40 }).slice(0, -1)) === "1111?" && !seatTaken(make({ end: 40 }).slice(0, -1)));
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exitCode = fails ? 1 : 0;
// Faults put into brain/flySeat.mjs one at a time, 2027-01-01, each of them red: the gardens from one earlier; each of the five bounds one looser; S1 counting the seat as it is too; S4 and S5 turned round; S1, S4 and S5 in turn not counted for the page; missing flights read; 60 degrees taken
// for under the branch; the same way every time; the seats swapped; the level flights at one seat only; half the wind. 18 of 18.
