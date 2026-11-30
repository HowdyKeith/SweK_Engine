// WebGLEngine/tools/ship/tankTurnAwayStudy-selfcheck.mjs -- the gate of tools/ship/tankTurnAwayStudy.mjs and its command (FOLLOW-UP 19 of brain/SUB_FIELD_NAV_WIP.md). Flies only a DEV sea (3), never HELD19.
// SABOTAGED 2026-11-30 (the definitionGates naming rows), each alone on a backup copy of the module and restored (red rows by name): K1 rec's arm inverted 2 | K2 rec's lost from hits 1.
//
//   1  THE SETS      HELD19 tank seas 19001-19060, DEV 1-12, the arm any+predict, the two arms off and on, alpha 0.05, the guard 0.9, the verdict words word for word
//   2  THE READING   readQ on fixtures: fewer contacts is a win, more a loss, equal a tie (not counted); pairing by seed only; the registered bar either way; nothing paired NOT WEIGHED
//   3  THE GUARD     ON's arrivals at least 0.9 of OFF's over the paired seas; the default ON only on a CUTS reading AND the guard; R1-R4 scored from the rows
//   4  THE CHECKS    every arm once on every seed and every travel finite; the degeneracy test (no fire; or OFF's flight in every sea); partOf covers the set once
//   5  THE FLIGHTS   DEV sea 3 flown by fly(): off then on, the records carry the fields read, OFF is tankNavRun's flight with no fire, ON fires
//   6  THE COMMAND   export-free; held refused before DEV passes and without --part; an unknown option refused; the usage; held-read on no parts reads NOT WEIGHED with the default OFF
// SABOTAGED 2026-11-30, each alone on a backup copy and restored (red rows by name): Y1 a tie counted as a win 4 | Y2 the guard at 0.8 2 | Y3 the guard strict 1 | Y4 the default ignoring the guard 1 | Y5 the arms
//   swapped in the record 1 | Y6 HELD19 shifted 2 | Y7 an unpaired sea counted 1 | Y8 the same-flight degeneracy not tested 1 | Y9 the parts overlap 1 | Y10 R3 strict 1 | Y11 ON flown before OFF 3 | Y12 the
//   bar at 0.1 2 | Y13 a non-finite travel passing 1 | Y14 the wrong arm flown 3. None went 0 red.
// FIRST RUN (the gate's own errors, fixed): a row named the 9-to-2 fixture's contacts 22 and 49 (they are 58 and 55: forty ties of one each); the OFF flight was first checked only against flyCourier, the
//   function it calls, and now also against FOLLOW-UP 4's committed record (arrivals and contacts; its travel has drifted 1.6 m since 2026-11-03, the same at the commit before this round, so it is not compared).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as S from "./tankTurnAwayStudy.mjs";
import { flyCourier } from "./tankNavRun.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };   // 2026-11-30 (assertionShape): a row's condition is EVALUATED where it is written, never a function handed to ok()
const J = JSON.stringify;
const row = (arm, seed, hits, arrivals = 5, o = {}) => ({ arm, seed, hits, arrivals, travel: 1000, lost: null, ticks: 18000, fires: arm === "on" ? 10 : 0, turns: 0, stuck: 0, ...o });
const fix = (wins, losses, ties, base = 0) => { const rs = []; let s = base; for (let i = 0; i < wins; i++, s++) rs.push(row("off", s, 2), row("on", s, 1)); for (let i = 0; i < losses; i++, s++) rs.push(row("off", s, 0), row("on", s, 3)); for (let i = 0; i < ties; i++, s++) rs.push(row("off", s, 1), row("on", s, 1)); return rs; };

console.log("tankTurnAwayStudy-selfcheck -- FOLLOW-UP 19's study\n");
console.log("1. THE SETS");
ok("!! HELD19 is tank seas 19001 to 19060, DEV 1 to 12, the arm any+predict, the arms off and on, alpha 0.05, the guard 0.9", holds(() => S.HELD19.length === 60 && S.HELD19[0] === 19001 && S.HELD19[59] === 19060 && S.DEV19.length === 12 && S.DEV19[0] === 1 && S.DEV19[11] === 12
    && S.ARM === "any+predict" && J(S.ARMS) === J(["off", "on"]) && S.ALPHA === 0.05 && S.GUARD === 0.9 && !S.HELD19.some((x) => x <= 1230)));
ok("!! the verdict words as registered", holds(() => J(S.WORDS) === J(["TURN-AWAY CUTS CONTACTS", "TURN-AWAY ADDS CONTACTS", "NO DIFFERENCE SHOWN"])));
console.log("\n2. THE READING");
{
    const w = S.readQ(fix(9, 2, 40)), l = S.readQ(fix(0, 6, 40)), nd = S.readQ(fix(4, 2, 40)), one = S.readQ(fix(1, 6, 40));
    ok("!! 9 to 2 reads TURN-AWAY CUTS CONTACTS (p 67/2048), 0 to 6 TURN-AWAY ADDS CONTACTS (1/64), 4 to 2 and 1 to 6 NO DIFFERENCE SHOWN; wins, losses, ties and pairs counted", holds(() => w.reading === S.WORDS[0] && w.wins === 9 && w.losses === 2 && w.ties === 40 && w.n === 51 && Math.abs(w.pA - 67 / 2048) < 1e-12
        && l.reading === S.WORDS[1] && Math.abs(l.pB - 1 / 64) < 1e-12 && nd.reading === S.WORDS[2] && one.reading === S.WORDS[2]), J([w.reading, l.reading, nd.reading, one.reading]));
    ok("!! fewer contacts is a win, more a loss, EQUAL a tie (two contacts each is not a win)", holds(() => { const q = S.readQ([row("off", 1, 2), row("on", 1, 2), row("off", 2, 3), row("on", 2, 2), row("off", 3, 0), row("on", 3, 1)]); return q.wins === 1 && q.losses === 1 && q.ties === 1; }));
    ok("!! an unpaired sea is not counted, and nothing paired reads NOT WEIGHED", holds(() => { const u = S.readQ([...fix(5, 0, 1), row("on", 99, 0), row("off", 98, 9)]); return u.n === 6 && u.wins === 5 && S.readQ([]).reading === "NOT WEIGHED"; }));
}
console.log("\n3. THE GUARD");
{
    const g = (offA, onA) => S.guardOf([row("off", 1, 0, offA), row("on", 1, 0, onA)]);
    ok("!! the guard holds at 0.9 of OFF's arrivals and not below: 90 of 100 holds, 89 fails; over paired seas only; nothing paired fails", holds(() => g(100, 90).holds && !g(100, 89).holds && g(100, 90).off === 100 && g(100, 90).on === 90
        && S.guardOf([row("off", 1, 0, 10), row("on", 1, 0, 9), row("off", 2, 0, 50)]).holds && !S.guardOf([]).holds));
    const cuts = S.readQ(fix(9, 2, 40)), nd = S.readQ(fix(4, 2, 40));
    ok("!! the default is ON only on TURN-AWAY CUTS CONTACTS with the guard holding; either alone leaves it OFF", holds(() => S.defaultOf(cuts, { holds: true }) === "on" && S.defaultOf(cuts, { holds: false }) === "off" && S.defaultOf(nd, { holds: true }) === "off" && S.defaultOf(S.readQ(fix(0, 6, 40)), { holds: true }) === "off"));
    ok("!! R1-R4 from the rows: on 9-to-2 fixtures (OFF 58 contacts, ON 55: 40 ties of 1 each) R1 held, R2 held, R3 missed, R4 held; a lost vessel misses R4; two thirds exactly holds R3", holds(() => {
        const p = S.predictions(fix(9, 2, 40)), lost = S.predictions([...fix(9, 2, 40), row("off", 500, 0, 5, { lost: "surfaced" }), row("on", 500, 0)]), r3 = S.predictions([row("off", 1, 3), row("on", 1, 2)]);
        return p.r1 && p.r2 && !p.r3 && p.r4 && !lost.r4 && r3.r3;
    }));
}
console.log("\n4. THE CHECKS");
{
    const rs = S.ARMS.flatMap((arm) => [1, 2].map((seed) => row(arm, seed, 0)));
    ok("!! every arm once on every seed and every travel finite: passes; a missing flight, a doubled one and a non-finite travel each fail with a reason", holds(() => S.checksOf(rs, [1, 2]).ok && /flown 0 times/.test(S.checksOf(rs.slice(1), [1, 2]).failures[0]) && /flown 2 times/.test(S.checksOf([...rs, rs[0]], [1, 2]).failures[0])
        && /not finite/.test(S.checksOf([...rs.slice(0, -1), { ...rs.at(-1), travel: NaN }], [1, 2]).failures[0])));
    ok("!! degenerate when ON never fires, or ON flies OFF's flight in every sea; not when it fires and one sea differs", holds(() => S.degenerate([row("off", 1, 1), row("on", 1, 0, 5, { fires: 0 })]).degenerate === true && S.degenerate([row("off", 1, 1), row("on", 1, 1)]).degenerate === true
        && S.degenerate([row("off", 1, 1), row("on", 1, 1), row("off", 2, 1), row("on", 2, 1, 5, { travel: 999 })]).degenerate === false));
    ok("partOf splits HELD19 into parts that cover it once", holds(() => { const ps = [0, 1, 2, 3].map((k) => S.partOf(S.HELD19, k, 4)); return J(ps.flat().sort((a, b) => a - b)) === J(S.HELD19) && ps.every((p) => p.length === 15); }));
    ok("summarize counts each arm: contacts, arrivals, the seas with each, the rule's counters, the lost", holds(() => { const s = S.summarize([row("off", 1, 2, 3), row("off", 2, 0, 0), row("on", 1, 1, 4, { turns: 3, stuck: 2, lost: "surfaced" })]); return s.off.n === 2 && s.off.hits === 2 && s.off.seasWithContact === 1 && s.off.seasWithArrival === 1 && s.off.arrivals === 3 && s.on.turns === 3 && s.on.stuck === 2 && s.on.lost === 1 && s.on.fires === 10 && s.off.travel === 2000; }));
}
console.log("\n5. THE FLIGHTS");
{
    let rows = null, err = ""; try { rows = S.fly([3]); } catch (e) { err = e.message; }
    const ref = flyCourier(3, "any+predict"), f4 = fs.readFileSync(path.join(HERE, "..", "..", "brain", "tankNavRun.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l)).find((r) => r.seed === 3 && r.arm === "any+predict");   // FOLLOW-UP 4's committed record of the same flight
    ok("!! fly() flies OFF then ON, records every field read; OFF is tankNavRun's flight and FOLLOW-UP 4's committed record of it (brain/tankNavRun.jsonl, sea 3: 5 arrivals, 3 contacts; its travel, 1723.57 m, is not compared: the same flight sails 1725.16 m at the commit before this round too, a drift older than it) with no fire, ON fires and its flight differs", holds(() => rows && rows.length === 2 && rows[0].arm === "off" && rows[1].arm === "on" && rows.every((r) => ["arm", "seed", "arrivals", "hits", "travel", "lost", "ticks", "fires", "turns", "stuck"].every((k) => k in r))
        && rows[0].fires === 0 && rows[0].hits === ref.hits && rows[0].arrivals === ref.arrivals && rows[0].travel === ref.travel && f4 && rows[0].hits === f4.hits && rows[0].arrivals === f4.arrivals && rows[1].fires > 0 && rows[1].travel !== rows[0].travel), err || J(rows));
    const seen = []; S.fly([7, 8], { flyOne: (seed, arm, o) => { seen.push([seed, arm, o.turnAway]); return { seed, turnAway: o.turnAway, arrivals: 0, hits: 0, travel: 0, lost: null, ticks: 0, fires: 0, turns: 0, stuck: 0 }; } });
    ok("!! every flight is the registered arm, the turn-away OFF then ON, sea by sea", holds(() => J(seen) === J([[7, "any+predict", false], [7, "any+predict", true], [8, "any+predict", false], [8, "any+predict", true]])), J(seen));
}
console.log("\n6. THE COMMAND");
{
    const cmd = path.join(HERE, "tankTurnAwayCmd.mjs"), src = fs.readFileSync(cmd, "utf8"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "tta-")), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" });
    const noDev = run("held", "--part", "0/4", "--dir", dir), noPart = run("held", "--dir", dir), unk = run("dev", "--bogus"), usage = run(), read = run("held-read", "--dir", dir);
    fs.writeFileSync(path.join(dir, "dev.json"), J({ checks: { ok: true }, degenerate: { degenerate: true } }));
    const degen = run("held", "--part", "0/4", "--dir", dir);
    ok("!! the command is export-free; held refused before DEV passes, on a degenerate DEV and without --part; an unknown option refused; the usage; held-read on no parts says NOT WEIGHED and the default OFF", holds(() => !/^export\s/m.test(src) && noDev.status === 2 && /DEV has not passed/.test(noDev.stderr) && degen.status === 2 && /DEV has not passed/.test(degen.stderr)
        && noPart.status === 2 && unk.status === 2 && usage.status === 0 && /tankTurnAwayCmd/.test(usage.stdout) && /verdict: NOT WEIGHED/.test(read.stdout) && /the default: OFF/.test(read.stdout)),
        J({ noDev: noDev.status, degen: degen.status, noPart: noPart.status, unk: unk.status, usage: usage.status, read: read.stdout.slice(0, 160) }));
    fs.rmSync(dir, { recursive: true, force: true });
}
ok("reportLines names the sets", holds(() => S.reportLines().join(" ").includes("19001") && S.reportLines().join(" ").includes("FOLLOW-UP 19")));
{   // 2026-11-30 (definitionGates): rec by name
    const full = { turnAway: true, seed: 4, arrivals: 2, hits: 1, travel: 300, lost: 0, ticks: 9, fires: 1, turns: 2, stuck: 0, extra: 7 }, on = S.rec(full), off = S.rec({ ...full, turnAway: false });
    ok("rec names the arm from turnAway (on, off) and keeps exactly the fields a row is read by", holds(() => on.arm === "on" && off.arm === "off" && JSON.stringify(Object.keys(on)) === JSON.stringify(["arm", "seed", "arrivals", "hits", "travel", "lost", "ticks", "fires", "turns", "stuck"]) && Object.keys(on).slice(1).every((k) => on[k] === full[k])));
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
