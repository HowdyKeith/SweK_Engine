// WebGLEngine/tools/ship/subPlanEdgeStudy-selfcheck.mjs -- the gate of tools/ship/subPlanEdgeStudy.mjs and its command (FOLLOW-UP 18 of brain/SUB_FIELD_NAV_WIP.md). Flies only DEV seeds (1 and 2), never HELD18.
// SABOTAGED 2026-11-30 (the definitionGates naming rows), each alone on a backup copy of the module and restored (red rows by name): E1 rec dropping edgeFires 3 | E2 rec's stuck from turns 1 | E3 KIND renamed 4.
//
//   1  THE SETS      HELD18 17701-17760, DEV 1-30, the three arms in the registered order, the two questions' arms and verdict words word for word
//   2  THE TEST      signP is the exact binomial tail (9 to 2: 0.0327; 5 to 0: 0.0313; 4 to 2: 0.3438; 0 to 0: 1), checked against a sum written out here
//   3  THE READING   readQ on fixtures: a win, a loss either way and no difference, pairing by seed only (an unpaired seed is not counted)
//   4  THE CHECKS    every arm once on every seed and every path finite; the degeneracy test (no edge-only fire; or the same flight as the reference on every seed); partOf covers the set once
//   5  THE FLIGHTS   two DEV seeds flown by fly(): the records carry the fields read, edgeFires is counted, and the reference's flights are FOLLOW-UP 13's (its own arm, flown here)
//   6  THE COMMAND   export-free; held refused before DEV passes and without --part; an unknown option refused; the usage; held-read on no parts reads NOT WEIGHED
// SABOTAGED 2026-11-30, each alone on a backup copy and restored (red rows by name): Y1 the tail off by one 1 | Y3 a tie counted as a win 2 | Y4 Q1's arms swapped 1 | Y5 HELD18 on HELD13 2 | Y6 a non-finite path
//   not checked 1 | Y7 the same-flight degeneracy not tested 1 | Y8 the parts overlap 1 | Y9 HELD flown before DEV 1 | Y10 an unpaired seed counted 1. None went 0 red.
// FIRST RUN (the gate's own errors, fixed): the 9-to-2 tail was written 78/2048 (it is 67/2048: the code had it right), and a fixture expected 1 to 6 to clear the bar (p 8/128 does not; the fixture is 0 to 6).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as S from "./subPlanEdgeStudy.mjs";
import * as A from "../../brain/subAvoidNav.mjs";
import * as H from "../../brain/subHardNav.mjs";
import { pilot } from "./subAvoidStudy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };   // 2026-11-30 (assertionShape): a row's condition is EVALUATED where it is written, never a function handed to ok()
const J = JSON.stringify, near = (a, b, e = 1e-12) => Math.abs(a - b) < e;

console.log("subPlanEdgeStudy-selfcheck -- FOLLOW-UP 18's study\n");
console.log("1. THE SETS");
ok("!! HELD18 is 17701 to 17760, DEV 1 to 30, the arms least, least-edge, plan in that order", holds(() => S.HELD18.length === 60 && S.HELD18[0] === 17701 && S.HELD18[59] === 17760 && S.DEV18.length === 30 && S.DEV18[0] === 1 && J(S.ARMS) === J(A.PLAN_ARMS) && S.ALPHA === 0.05));
ok("!! Q1 is least-edge against least, Q2 plan against least-edge, their verdict words as registered", holds(() => S.QUESTIONS.q1.a === A.LEASTEDGE_DESIGNATED && S.QUESTIONS.q1.b === A.LEAST_DESIGNATED && J(S.QUESTIONS.q1.words) === J(["LEAST-EDGE BEATS LEAST", "LEAST BEATS LEAST-EDGE", "NO DIFFERENCE SHOWN"])
    && S.QUESTIONS.q2.a === A.PLAN_DESIGNATED && S.QUESTIONS.q2.b === A.PLAN_REFERENCE && J(S.QUESTIONS.q2.words) === J(["PLAN BEATS LEAST-EDGE", "LEAST-EDGE BEATS PLAN", "NO DIFFERENCE SHOWN"])));
console.log("\n2. THE TEST");
const tail = (w, l) => { const n2 = w + l; let s = 0; const C = (a, b) => { let c = 1; for (let i = 1; i <= b; i++) c = (c * (a - i + 1)) / i; return c; }; for (let k = w; k <= n2; k++) s += C(n2, k); return n2 ? s / 2 ** n2 : 1; };
ok("!! signP is the exact one-sided binomial tail: 9 to 2 is 0.0327 (FOLLOW-UP 13's p 0.033), 5 to 0 is 0.0313, 4 to 2 is 0.3438, 0 to 0 is 1, and equal to the sum written out for every split up to 12", holds(() => near(S.signP(9, 2), 67 / 2048) && near(S.signP(5, 0), 1 / 32) && near(S.signP(4, 2), 22 / 64) && S.signP(0, 0) === 1
    && [...Array(13).keys()].every((m) => [...Array(m + 1).keys()].every((w) => near(S.signP(w, m - w), tail(w, m - w))))), J([S.signP(9, 2), S.signP(5, 0), S.signP(4, 2)]));
console.log("\n3. THE READING");
{
    const q = S.QUESTIONS.q2, row = (arm, seed, reached) => ({ arm, seed, reached, status: reached ? "reached" : "left", path: 1 });
    const fix = (wins, losses, ties) => { const rs = []; let s = 0; for (let i = 0; i < wins; i++, s++) rs.push(row(q.a, s, true), row(q.b, s, false)); for (let i = 0; i < losses; i++, s++) rs.push(row(q.a, s, false), row(q.b, s, true)); for (let i = 0; i < ties; i++, s++) rs.push(row(q.a, s, true), row(q.b, s, true)); return rs; };
    const w = S.readQ(fix(9, 2, 40), q), l = S.readQ(fix(0, 6, 40), q), nd = S.readQ(fix(4, 2, 40), q);
    ok("!! 9 to 2 reads PLAN BEATS LEAST-EDGE, 0 to 6 LEAST-EDGE BEATS PLAN (1 to 6 would not: p 8/128), 4 to 2 NO DIFFERENCE SHOWN; the counts and the pairs", w.reading === "PLAN BEATS LEAST-EDGE" && w.wins === 9 && w.losses === 2 && w.n === 51 && l.reading === "LEAST-EDGE BEATS PLAN" && nd.reading === "NO DIFFERENCE SHOWN", J([w.reading, l.reading, nd.reading]));
    const un = S.readQ([...fix(5, 0, 1), row(q.a, 99, true)], q);
    ok("!! an unpaired seed is not counted, and nothing paired reads NOT WEIGHED", un.n === 6 && un.wins === 5 && S.readQ([], q).reading === "NOT WEIGHED");
}
console.log("\n4. THE CHECKS");
{
    const rs = S.ARMS.flatMap((arm) => [1, 2].map((seed) => ({ arm, seed, path: 3, status: "reached" })));
    ok("!! every arm once on every seed and every path finite: passes; a missing flight, a doubled one and a non-finite path each fail with a reason", holds(() => S.checksOf(rs, [1, 2]).ok && /flown 0 times/.test(S.checksOf(rs.slice(1), [1, 2]).failures[0]) && /flown 2 times/.test(S.checksOf([...rs, rs[0]], [1, 2]).failures[0]) && /not finite/.test(S.checksOf([...rs.slice(0, -1), { ...rs.at(-1), path: NaN }], [1, 2]).failures[0])));
    const fl = (arm, seed, o = {}) => ({ arm, seed, status: "reached", ticks: 10, path: 5, edgeFires: 0, ...o });
    ok("!! degenerate when no edge-only fire, or the plan arm flies its reference's flight on every seed; not when either differs", holds(() => S.degenerate([fl(S.ARMS[1], 1), fl(S.ARMS[2], 1, { edgeFires: 3 })]).degenerate === true && S.degenerate([fl(S.ARMS[1], 1), fl(S.ARMS[2], 1, { ticks: 11 })]).degenerate === true
        && S.degenerate([fl(S.ARMS[1], 1), fl(S.ARMS[2], 1, { edgeFires: 3, ticks: 11 })]).degenerate === false));
    ok("partOf splits HELD18 into parts that cover it once", holds(() => { const ps = [0, 1, 2, 3].map((k) => S.partOf(S.HELD18, k, 4)); const all = ps.flat().sort((a, b) => a - b); return J(all) === J(S.HELD18) && ps.every((p) => p.length === 15); }));
}
console.log("\n5. THE FLIGHTS");
{
    let rows = null, err = ""; try { rows = S.fly([1, 2], [S.ARMS[1], S.ARMS[2]]); } catch (e) { err = e.message; }
    const ref = [1, 2].map((s) => A.flyAvoid(pilot, H.hardScenario(s, "hard-traffic"), A.LEASTEDGE_DESIGNATED));
    ok("!! fly() records every field read, counts edge-only fires on the plan arm only, and the reference's flights are FOLLOW-UP 13's own arm's", holds(() => rows && rows.length === 4 && rows.every((r) => ["arm", "seed", "status", "reached", "path", "ticks", "fires", "turns", "stuck", "edgeFires"].every((k) => k in r))
        && rows.filter((r) => r.arm === S.ARMS[2]).reduce((s, r) => s + r.edgeFires, 0) > 0 && rows.filter((r) => r.arm === S.ARMS[1]).every((r) => r.edgeFires === 0)
        && rows.filter((r) => r.arm === S.ARMS[1]).every((r, i) => r.status === ref[i].status && r.ticks === ref[i].ticks && r.path === ref[i].path)), err || J(rows && rows.map((r) => [r.arm.slice(-10), r.seed, r.status, r.edgeFires])));
    ok("summarize counts each arm's outcomes and adds its counters", holds(() => { const s = S.summarize(rows); return s[S.ARMS[2]].n === 2 && s[S.ARMS[2]].reached + s[S.ARMS[2]].left + s[S.ARMS[2]].collided + s[S.ARMS[2]].timeout === 2 && s[S.ARMS[2]].edgeFires === rows.filter((r) => r.arm === S.ARMS[2]).reduce((a, r) => a + r.edgeFires, 0) && !(S.ARMS[0] in s); }));
    ok("goalsInBand finds a goal inside the band (none on HELD18, as the planner's field makes walls of it)", holds(() => S.goalsInBand(S.HELD18).length === 0));
}
console.log("\n6. THE COMMAND");
{
    const cmd = path.join(HERE, "subPlanEdgeCmd.mjs"), src = fs.readFileSync(cmd, "utf8"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "spe-")), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" });
    const noDev = run("held", "--part", "0/4", "--dir", dir), noPart = run("held", "--dir", dir), unk = run("dev", "--bogus"), usage = run(), read = run("held-read", "--dir", dir);
    ok("!! the command is export-free; held refused before DEV passes and without --part; an unknown option refused; the usage; held-read on no parts says NOT WEIGHED", holds(() => !/^export\s/m.test(src) && noDev.status === 2 && /DEV has not passed/.test(noDev.stderr) && noPart.status === 2 && unk.status === 2 && usage.status === 0 && /subPlanEdgeCmd/.test(usage.stdout) && /Q1: NOT WEIGHED/.test(read.stdout)),
        J({ noDev: noDev.status, noPart: noPart.status, unk: unk.status, usage: usage.status, read: read.stdout.slice(0, 120) }));
    fs.rmSync(dir, { recursive: true, force: true });
}
ok("reportLines names the sets", holds(() => S.reportLines().join(" ").includes("17701") && S.reportLines().join(" ").includes("FOLLOW-UP 18")));
{   // 2026-11-30 (definitionGates): rec and KIND by name
    const full = { arm: "a", seed: 3, status: "ok", hit: false, reached: true, t: 1, path: 2, ticks: 3, fires: 4, turns: 5, stuck: 0, edgeFires: 1, extra: 9, trace: [1] }, r = S.rec(full);
    ok("rec keeps exactly the twelve fields a row is read by (arm, seed, status, hit, reached, t, path, ticks, fires, turns, stuck, edgeFires) and drops the rest", holds(() => JSON.stringify(Object.keys(r)) === JSON.stringify(["arm", "seed", "status", "hit", "reached", "t", "path", "ticks", "fires", "turns", "stuck", "edgeFires"]) && Object.keys(r).every((k) => r[k] === full[k])));
    ok("KIND is the registered scenario kind, \"hard-traffic\"", S.KIND === "hard-traffic");
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
