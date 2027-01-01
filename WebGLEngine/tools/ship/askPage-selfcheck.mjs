#!/usr/bin/env node
// WebGLEngine/tools/ship/askPage-selfcheck.mjs -- 2027-01-01 -- tools/ship/askPage.mjs (docs/slow-gates-under-the-line.md): asking a page until a row's condition holds, never for longer than the pause it replaces, and never saying "yes" for a page that does not.
// Run: node tools/ship/askPage-selfcheck.mjs (under a second, pure: a clock made up here).
"use strict";
import { until, framesOf } from "./askPage.mjs";

let fails = 0, passes = 0;
const ok = (n, c, d = "") => { c ? passes++ : fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + d : ""}`); };
console.log("askPage-selfcheck -- asking instead of waiting");
/** A page whose reading is f(ms since the start), each reading taking `cost` ms, with a clock of its own. */
const page = (f, cost = 0) => { const P = { t: 1000, reads: 0, slept: [] }; P.spent = () => P.t - 1000; return Object.assign(P, { read: async () => { P.t += cost; P.reads++; return f(P.t - 1000); }, clock: { now: () => P.t, sleep: async (ms) => { P.slept.push(ms); P.t += ms; } }, }); };

{ const P = page((t) => (t >= 100 ? "ready" : "not yet")), v = await until(P.read, (x) => x === "ready", 700, P.clock); ok("!! a page that is ready after 100 ms is read then, not after 700", v === "ready" && P.spent() === 100, `${P.spent()} ms, ${P.reads} readings`); }
{ const P = page(() => "ready"), v = await until(P.read, (x) => x === "ready", 700, P.clock); ok("one that is ready at once is read once", v === "ready" && P.reads === 1 && P.spent() === 0); }
{ const P = page((t) => "wrong at " + t), v = await until(P.read, () => false, 700, P.clock); ok("!! one that never gets there is given its 700 ms and not more, and its LAST reading comes back for the row to fail on", v === "wrong at 700" && P.spent() === 700, `${v}; ${P.reads} readings`); }
{ const P = page((t) => t, 90), v = await until(P.read, () => false, 300, P.clock); ok("slow readings do not add up: the last one begins when the time is over, or once it is", v >= 300 && v <= 300 + 2 * 90 + 20, `${v} ms`); }
{ const P = page((t) => { if (t < 60) throw new Error("no such element"); return 5; }), v = await until(P.read, (x) => x === 5, 700, P.clock); ok("a reading that throws is not yet, as is a condition that throws", v === 5 && P.spent() === 60 && await until(page(() => null).read, (x) => x.length > 0, 0) === null); }
{ const P = page(() => { throw new Error("gone"); }); let said = ""; try { await until(P.read, () => true, 100, P.clock); } catch (e) { said = e.message; } ok("!! a page that throws to the end throws in the gate too, after its time", said === "gone" && P.spent() === 100); }
{ const P = page(() => 0); await until(P.read, () => false, 50, { ...P.clock, every: 20 }); ok("it asks every 20 ms and the last time at the end", P.slept.join() === "20,20,10" && P.reads === 4, P.slept.join()); }
{   // framesOf runs in the page: here with the page's two functions made up
    const keep = [globalThis.requestAnimationFrame, globalThis.setTimeout, globalThis.clearTimeout], run = async (frames) => { const q = []; let late = null, off = 0; globalThis.requestAnimationFrame = (f) => q.push(f); globalThis.setTimeout = (f, ms) => { late = { f, ms }; return 7; }; globalThis.clearTimeout = (id) => { if (id === 7) off++; }; try { const p = framesOf({ evaluate: (f, a) => f(a) }, 6, 260); for (let i = 0; i < frames && q.length; i++) q.shift()(); const waiting = q.length; if (frames < 6) late.f(); return { n: await p, ms: late.ms, off, waiting }; } finally { [globalThis.requestAnimationFrame, globalThis.setTimeout, globalThis.clearTimeout] = keep; } };
    const a = await run(9), b = await run(2); ok("!! framesOf: six drawn frames and no more, or as many as came when the time is over", a.n === 6 && a.waiting === 0 && a.off === 1 && a.ms === 260 && b.n === 2 && b.off === 0, JSON.stringify([a, b]));
}
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exitCode = fails ? 1 : 0;

// Faults put into askPage.mjs one at a time, 2027-01-01, 10 of 10 caught: never stopping early; waiting twice as long; the first reading handed back; what throws taken for good; what throws last swallowed; the last wait not shortened; only a good reading handed back; a frame too many; the frames without an end
// (the gate then ends with node's exit 13, no row printed); the cap answering what was asked for.
