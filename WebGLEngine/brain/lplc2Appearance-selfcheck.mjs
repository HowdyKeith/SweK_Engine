// WebGLEngine/brain/lplc2Appearance-selfcheck.mjs -- the gate of brain/lplc2Appearance.mjs (Part 189: the published fits with the disc's appearance counted).
//
// It holds: the registered detectors and bars; every detector's model against the walk that published it, frame for frame; the peaks in the waits against a sum done by hand, for each stage; the three misses together; a published
// fit read again and its word; the agreement with a published run; the bests and the price; the verdict and the report; the committed run; every export.
//
// SABOTAGED in scratch worktrees (2026-12-31): 50 breaks of the library beside UNBROKEN controls. (A first run of 49 counted for nothing: its controls were red, row 2's cells never answering the plain detector.)
//   the detectors and bars (8) -> 1, 1b; the models (4) -> 2; the waits and the scan (13) -> 3, 4, 4b; a published fit again (11) -> 5 to 5c; the agreement (4) -> 5d; the bests (6) -> 6 to 6c; the words (4) -> 7, 7b.
//   GOT THROUGH, 45 of 50 red on the first draft: a growing disc's top taken in its wait too (twice; the made wait was no larger than the motion), a fit read at the grid's decay or bend (the rows asked for were that one), and a word
//   given by the growths WITH the appearance (both lay on one side of the bar). The rows were changed and all five go red.
"use strict";
import fs from "node:fs";
import * as A from "./lplc2Appearance.mjs";
import * as B from "./lplc2Bend.mjs";
import * as D from "./lplc2Decay.mjs";
import * as G from "./lplc2Growth.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as U from "./lplc2Output.mjs";
import * as V from "./lplc2Weight.mjs";
import * as X from "./lplc2Release.mjs";
import * as Y from "./lplc2Layout.mjs";
import * as Z from "./lplc2Slow.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && Array.from(a).every((x, i) => x === b[i]), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } }, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8"));
const r = A.APPEAR189, W = P.POP.window, T = N.t5of175(read("arenz2017T5.json")).filters, step = P.POP.step;

ok("1 the eleven detectors, as published", r.detectors.map((d) => [d.name, d.run, d.as, d.detector, d.state, d.c].join("/")).join() === "SHARP/Speeds/SHARP///,EYE/Speeds/EYE///,TM1/Inputs/TM1/TM1/control/,TM9/Inputs/TM9/TM9/control/,THREE 0.01/Inputs/THREE/THREE/control/0.01,TM9 RAW/Slow/TM9 RAW/TM9/raw/,TM9 MIXED/Slow/TM9 MIXED/TM9/mixed/,THREE RAW 0.001/Slow/THREE RAW/THREE/raw/0.001,THREE MIXED 0.0001/Slow/THREE MIXED/THREE/mixed/0.0001,THREE MIXED 0.01/Candidates/THREE MIXED 0.01/THREE/mixed/0.01,THREE CDM 0.001/Candidates/THREE CDM 0.001/THREE/cdm/0.001"
    && read("lplc2InputsRun.json").c === 0.01 && read("lplc2SlowRun.json").cs.RAW === 0.001 && read("lplc2SlowRun.json").cs.MIXED === 0.0001 && r.detectors.every((d) => read(`lplc2${d.run}Run.json`).arms[`${d.as} PLAIN`]) && refuses(() => A.detector189("TM2"), /no detector named TM2/));
ok("1b the stages and the bars", r.stages.join() === "PLAIN,BEND,TIRE" && [r.growths, r.speeds, r.appears, r.near, r.under, r.whole].join() === "5,7.5,1,0.25,15,0.01");

// 2. the models, against the walks that published them
const arms = Object.fromEntries(["+x", "-x", "+y", "-y"].map((a, i) => [a, { layer: i + 1, offset: 6 + i, radius: 12 + i }])), plain = [0, 3].map((more) => O.compile151(G.cellOptionsFor153(Object.fromEntries(Object.entries(arms).map(([k, x]) => [k, { ...x, radius: x.radius + more }])), 40, G.AS_IT_STANDS), 0, 0, W)), flat = (c) => V.weighted161(c, V.flat161(c)), cells = plain.map(flat);
const stim = { ...O.stimulus151("grow", { holdS: 0.005, afterS: 0.002 }), n: 12, last: 10 }, long = { ...O.stimulus151("grow", { holdS: 0.02, afterS: 0.01 }), n: 320, last: 310 }, own = [O.compile151(P.cellOptionsWith({}), 0, 0, W)], mine = (name) => Y.walk187(name === "SHARP" ? long : stim, { it: name === "SHARP" ? own.map(flat) : cells }, { model: A.model189(name, T), every: 1 }).it, eq = (a, b) => a.s.every((s, i) => s.every((x, t) => (a.has[t] === b.has[t] && (!a.has[t] || x === b.s[i][t])))) && a.has.some((h) => h) && a.s[0].some((x) => x !== 0), slow = Z.course177(stim, plain, { states: Z.filters177(T), cs: { RAW: 0.001, MIXED: 0.0001 } });
const v175 = N.course175(stim, cells, { filters: T.control, c: 0.01 }), first = V.course161(stim, cells, { W, model: N.layer175("THREE", { w: W, filters: Z.filters177(T).MIXED, c: 0.01 }) }), cdm = V.course161(stim, cells, { W, model: N.layer175("THREE", { w: W, filters: T.cdm, c: 0.001 }) }), whole = { SHARP: S.course173("SHARP", long, own, flat), EYE: S.course173("EYE", stim, plain, flat), TM1: v175.TM1, TM9: v175.TM9, "THREE 0.01": v175.THREE, "TM9 RAW": slow["TM9 RAW"], "TM9 MIXED": slow["TM9 MIXED"], "THREE RAW 0.001": slow["THREE RAW"], "THREE MIXED 0.0001": slow["THREE MIXED"], "THREE MIXED 0.01": first, "THREE CDM 0.001": cdm };
const bad = r.detectors.filter((d) => !eq(mine(d.name), whole[d.name])).map((d) => d.name); ok("2 each detector's walk is the one that published it, bit for bit", bad.length === 0, bad.join() || "eleven");

// 3. the waits
const rnd = (seed) => { let x = seed; return () => (x = (x * 48271) % 2147483647) / 2147483647; }, made = (n, hold, seed) => { const q = rnd(seed); return { n, hold: [1, hold], last: n - 3, has: new Uint8Array(n).fill(1), s: [0, 1].map(() => Float64Array.from({ length: n }, () => q() * 100)) }; }, grow = (() => { const g = made(60, 20, 7); g.s.forEach((q) => { for (let k = 5; k < 15; k++) q[k] *= 20; }); return g; })(), growths = [11, 12, 13, 14].map((q) => made(50, 20, q)), byHand = (s, tau, from, to) => { let c = 0, m = 0; for (let k = 0; k < to; k++) { c = c * Math.exp(-step / tau) + s[k] * step; if (k >= from && c > m) m = c; } return m; };
const hand = (g, cs, tau, K) => cs.map((c) => [0, 1].reduce((a, i) => a + U.bend165((100 * byHand(c.s[i], tau, 0, c.hold[1])) / byHand(g.s[i], tau, g.hold[1], g.n), K), 0) / 2), w3 = A.waits189(grow, growths, 0.02, [Infinity, 50]);
ok("3 a wait's peak over the growing disc's, each through the bend, meaned over the cells", w3.length === 2 && w3[0].every((x, i) => near(x, hand(grow, growths, 0.02, Infinity)[i])) && w3[1].every((x, i) => near(x, hand(grow, growths, 0.02, 50)[i])) && w3[0].every((x) => x > 5));

// 4. the scan
const fly3 = X.fly171(read("klapoetke2017FigED3.json")), traces = D.fly155(read("klapoetke2017FigED4g.json")).traces, fly = { growths: traces, curves: fly3.curves, appears: read("klapoetke2017FigED4.json").staticPct };
const course = (st, a, wait) => ({ n: st.n, hold: st.hold, last: st.last, has: new Uint8Array(st.n).fill(1), s: [1, 2].map((q) => Float64Array.from({ length: st.n }, (_, k) => { if (k < st.hold[1]) return k >= 1 && k < 200 ? wait * q : 0; const j = (k - st.hold[1]) / (st.last - st.hold[1]); return j > 0 && j <= 1 ? q * a * (0.2 + Math.sin(3 * j) * q) : 0; })) });
const layer = { grow: course(D.stimulus155("grow"), 1, 0.3), growths: O.STEPS151.map((n, i) => course(D.stimulus155(n), 1 / (i + 1), 0.6 / (i + 1))), speeds: Object.fromEntries(S.SPEEDS173.curves.map((v) => [v, course(X.stimulus171(v), 1, 0.2)])) }, small = { ...S.SPEEDS173, taus: [0.7, 1.9], Ks: [1000, 50], us: [0.1, 1] };
const powered = (c, p) => ({ ...c, s: c.s.map((s) => s.map((x) => (x > 0 ? x ** p : 0))) }), g5 = powered(layer.grow, 0.5), gs5 = layer.growths.map((c) => powered(c, 0.5)), rows = Object.fromEntries(r.stages.map((st) => [st, A.scan189(layer, fly, "X", st, 0.5, small)]));
const want = (x) => { if ("u" in x) { const tot = B.totals169(g5), t = (c) => B.tire169(c, x.u, tot); return hand(t(g5), gs5.map(t), x.tau, Infinity); } return hand(g5, gs5, x.tau, x.K ?? Infinity); };
ok("4 the scan: Part 173's rows, each with its four waits at its own decay, bend or store, and their miss", r.stages.every((st) => { const was = S.scan173(layer, fly, "X", st, 0.5, small); return was.length === { PLAIN: 2, BEND: 4, TIRE: 4 }[st] && rows[st].length === was.length && rows[st].every((x, i) => x.arm === `X ${st}` && x.joint === was[i].joint && x.tau === was[i].tau && x.K === was[i].K && x.u === was[i].u && want(x).every((y, j) => near(y, x.pct[j], 1e-9)) && near(x.appearing, Math.sqrt(x.pct.reduce((a, y, j) => a + (y - fly.appears[j]) ** 2, 0) / 4))); }) && new Set(Object.values(rows).flat().map((x) => x.appearing)).size === 10);
ok("4b the three together: each miss once", Object.values(rows).flat().every((x) => near(3 * x.three ** 2, x.growths ** 2 + x.speeds ** 2 + x.appearing ** 2)));

// 5. a published fit again
const bare = A.bare189(layer), all = [bare.grow, ...bare.growths, ...Object.values(bare.speeds)], src = [layer.grow, ...layer.growths, ...Object.values(layer.speeds)];
ok("5 without the appearance: every course nought until its growth starts, the rest as it was", all.length === 8 && Object.keys(bare.speeds).join() === Object.keys(layer.speeds).join() && all.every((c, q) => c.s.every((s, i) => s.every((x, k) => x === (k < c.hold[1] ? 0 : src[q].s[i][k])))) && layer.grow.s[0][5] === 0.3);
const pub = (st, i, g) => { const { pct, appearing, three, ...x } = rows[st][i]; return { ...x, arm: `OLD NAME ${st}`, growths: g ?? x.growths }; }, ag = (st, i, g, k) => A.again189(layer, fly, "X", pub(st, i, g), { ...r, growths: k }), bareRow = (st, i) => A.scan189(bare, fly, "X", st, 0.5, small)[i], pairs = [["PLAIN", 0], ["PLAIN", 1], ["BEND", 1], ["BEND", 2], ["TIRE", 2], ["TIRE", 1]];
ok("5b read again at its own setting, with the appearance and without", pairs.every(([st, i]) => { const x = ag(st, i, undefined, 5), b = bareRow(st, i); return x.stage === st && JSON.stringify(x.now) === JSON.stringify(rows[st][i]) && x.bare.growths === b.growths && x.bare.speeds === b.speeds && x.bare.growths !== x.now.growths && x.published.arm === `OLD NAME ${st}`; }));
const bg = bareRow("PLAIN", 1).growths, mid = (bg + rows.PLAIN[1].growths) / 2; ok("5c LEANED, HOLDS or no fit, by the growths without the appearance", ag("PLAIN", 1, mid - 1, mid).word === (bg > mid ? "LEANED" : "HOLDS") && ag("PLAIN", 1, bg - 1, bg - 0.5).word === "LEANED" && ag("PLAIN", 1, bg - 1, bg).word === "HOLDS" && ag("PLAIN", 1, bg + 1, bg + 0.5).word === "NO FIT" && ag("PLAIN", 1, bg + 0.5, bg + 0.5).word === "HOLDS");
const kn = [{ stage: "BEND", expo: 1, tau: 1, K: 10, joint: 9 }, { stage: "BEND", expo: 1, tau: 1, K: 20, joint: 14.9 }, { stage: "PLAIN", expo: 1, tau: 1, joint: 15 }, { stage: "TIRE", expo: 1, tau: 1, u: 2, joint: 3 }], my = [{ stage: "TIRE", expo: 1, tau: 1, u: 2, joint: 3.3 }, { stage: "TIRE", expo: 1, tau: 1, u: 3, joint: 70 }, { stage: "BEND", expo: 1, tau: 1, K: 20, joint: 14.5 }, { stage: "BEND", expo: 1, tau: 1, K: 10, joint: 9.1 }, { stage: "PLAIN", expo: 1, tau: 1, joint: 90 }], gp = A.gap189(my, kn);
ok("5d the agreement: the largest gap at the same stage and constants, under the limit only", near(gp.worst, 0.4) && gp.n === 3 && refuses(() => A.gap189(my.slice(1), kn), /TIRE,1,1,,2 is missing/));

// 6. the bests
const q = (arm, expo, a, b, c) => ({ arm, expo, tau: 1.2, growths: a, speeds: b, joint: S.joint173(a, b), appearing: c, three: Math.sqrt((a * a + b * b + c * c) / 3), pct: [c, c, c, c] }), R1 = [q("SHARP PLAIN", 0.3, 4, 6, 20), q("SHARP PLAIN", 0.4, 7, 7, 4.0), q("SHARP PLAIN", 0.5, 12, 12, 1), q("SHARP PLAIN", 0.6, 7, 7, 4.0), q("SHARP PLAIN", 0.7, 6.5, 6.5, 4.1), q("SHARP PLAIN", 0.8, 13, 13, 0.2)], b1 = A.bests189(R1, fly);
ok("6 the least of the three together, of the joint at each price, and of each miss alone; the first of a tie", b1.three === R1[4] && b1.any === R1[0] && b1.none === R1[1] && b1.had === R1[2] && b1.alone.growths === R1[0] && b1.alone.appearing === R1[5] && b1.alone.speeds === R1[0] && b1.served === 0 && A.bests189(R1.slice(0, 1), fly).had === null);
const sv = q("SHARP PLAIN", 1, 5, 7.5, 1), at = (a, b, c) => A.bests189([q("x", 1, a, b, c)], fly).served; ok("6b served only with all three bars met", A.bests189([sv, ...R1], fly).served === 1 && at(5.01, 7, 1) === 0 && at(5, 7.51, 1) === 0 && at(5, 7, 1.01) === 0);
const b2 = A.bests189([R1[5]], fly), b3 = A.bests189([q("SHARP BEND", 0.9, 5, 5, 3)], fly), m = A.merge189([b2, b1, b3, A.bests189([sv], fly)]); ok("6c several bests in one", A.merge189([b1, b3]).had === b1.had && A.merge189([b3, b2]).had === b2.had && m.three === b3.three && m.any === b3.any && m.had.expo === 1 && m.alone.growths === R1[0] && m.alone.appearing === R1[5] && m.served === 1 && A.merge189([b3]).had === null);

// 7. the words
const refit = Object.fromEntries(r.detectors.flatMap((d) => r.stages.map((st) => [`${d.name} ${st}`, A.bests189(R1.map((x) => ({ ...x, arm: `${d.name} ${st}`, ...(st === "BEND" ? { K: 31.62, three: x.three - (d.name === "TM1" ? 1 : 0) } : {}), ...(st === "TIRE" ? { u: 0.316 } : {}) })), fly)]))), pb = (word, g, b) => ({ stage: "PLAIN", published: { ...q("THREE PLAIN", 0.3, g, 9) }, now: q("a", 0.3, g, 9, 17.72), bare: { growths: b, speeds: 9.6 }, word }), run = { counted: 2, settings: 7, checked: "x", fly: fly.appears, published: { "A PLAIN": pb("LEANED", 4.89, 8.9), "B PLAIN": pb("HOLDS", 4, 4.5), "C PLAIN": pb("LEANED", 3.9, 7), "D PLAIN": pb("NO FIT", 9, 9) }, refit }, v = A.verdict189(run), lines = A.report189(JSON.parse(JSON.stringify(run)));
ok("7 the verdict is in the registration's words", v === "APPEARANCE: PUBLISHED FITS 2 LEANED, 1 HOLD; REFIT BEST TM1 BEND p 0.7, decay 1.2 s, K 31.6: GROWTHS 6.50, SPEEDS 6.50, APPEARING 4.10; ALL THREE NOT SERVED; PRICE 5.10 (SHARP PLAIN p 0.3, decay 1.2 s) ANY, 7.00 (SHARP PLAIN p 0.4, decay 1.2 s) NO WORSE THAN NONE, 12.00 (SHARP PLAIN p 0.5, decay 1.2 s) APPEARING HAD"
    && /ALL THREE SERVED by 1 settings; .*, NO SETTING APPEARING HAD$/.test(A.verdict189({ published: {}, refit: { a: { ...A.bests189([sv], fly), had: null } } })), v);
ok("7b the report: every published fit, every detector refitted, the verdict", lines.length === 2 + 4 + 11 + 1 && lines[1] === "THE FLY on a disc appearing: 3.6, 6.5, 3.0, 1.1 %" && lines[2] === "PUBLISHED A PLAIN (THREE PLAIN p 0.3, decay 1.2 s): growths 4.89, without the appearance 8.90 LEANED; speeds 9.00, 9.60; appearing 17.7, 17.7, 17.7, 17.7 %, miss 17.72" && /^REFIT SHARP: SHARP PLAIN p 0\.7, decay 1\.2 s: GROWTHS 6\.50, SPEEDS 6\.50, APPEARING 4\.10 \(4\.1, 4\.1, 4\.1, 4\.1 %\); any 5\.10 .*; no worse than none 7\.00 .*; appearing had 12\.00 .*; alone: growths p 0\.3 4\.00, speeds p 0\.3 6\.00, appearing p 0\.8 0\.20$/.test(lines[6]) && lines[17] === `VERDICT: ${v}`);

// 8. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2AppearanceRun.json", import.meta.url))) {
    const x = read("lplc2AppearanceRun.json"), s = S.SPEEDS173, old = Object.fromEntries(r.detectors.map((d) => [d.name, read(`lplc2${d.run}Run.json`)])), pubs = r.detectors.flatMap((d) => r.stages.filter((st) => old[d.name].arms[`${d.as} ${st}`]).map((st) => [d, st]));
    ok("8 the committed run: 31 published fits read again at their own settings, 33 refits, their misses and words", x.counted === 83 && x.settings === 11 * s.expos.length * s.taus.length * (1 + s.Ks.length + s.us.length) && pubs.length === 31 && Object.keys(x.published).join() === pubs.map(([d, st]) => `${d.name} ${st}`).join() && Object.keys(x.refit).join() === r.detectors.flatMap((d) => r.stages.map((st) => `${d.name} ${st}`)).join()
        && pubs.every(([d, st]) => { const y = x.published[`${d.name} ${st}`]; return JSON.stringify(y.published) === JSON.stringify(old[d.name].arms[`${d.as} ${st}`].row) && Math.abs(y.now.joint - y.published.joint) <= r.near && y.word === (y.published.growths > 5 ? "NO FIT" : y.bare.growths > 5 ? "LEANED" : "HOLDS") && near(y.now.appearing, Math.sqrt(y.now.pct.reduce((a, z, j) => a + (z - x.fly[j]) ** 2, 0) / 4)); })
        && Object.entries(x.refit).every(([k, b]) => b.three.arm === k && near(3 * b.three.three ** 2, b.three.growths ** 2 + b.three.speeds ** 2 + b.three.appearing ** 2) && b.any.joint <= b.three.joint && (b.had === null || (b.had.appearing <= 1 && b.none.joint <= b.had.joint))) && x.fly.join() === fly.appears.join());
} else console.log("  note  brain/lplc2AppearanceRun.json is not written yet, so its row is not run");

const named = ["APPEAR189", "detector189", "model189", "waits189", "scan189", "bare189", "again189", "gap189", "bests189", "merge189", "verdict189", "report189"];
ok("9 every export of brain/lplc2Appearance.mjs is named here", Object.keys(A).sort().join() === named.slice().sort().join(), `${named.length} exports`);

console.log(fails ? `lplc2Appearance-selfcheck: ${fails} FAILED` : "lplc2Appearance-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
