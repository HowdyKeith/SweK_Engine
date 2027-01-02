// WebGLEngine/brain/lplc2Limit-selfcheck.mjs -- the gate of brain/lplc2Limit.mjs (Part 159: a limit on each local motion signal before the model's LPLC2 cells add them up).
//
// It holds: the registered constants; the limit itself; the limited maps with each form of a response to things that appear; that a walk with no limit is Part 153's bit for bit and one with a limit is
// the same walk over maps limited by hand; the share of signals above a limit; that the scan is Part 155's; the arms, the finer limits and the edges; the verdict and the report; the committed run against
// itself; and that no export is left unnamed.
//
// SABOTAGED in a scratch worktree: the log is at the foot of this file.
"use strict";
import fs from "node:fs";
import * as L from "./lplc2Limit.mjs";
import * as C from "./lplc2Calcium.mjs";
import * as D from "./lplc2Decay.mjs";
import * as G from "./lplc2Growth.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const r = L.LIMIT159, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), fly = D.fly155(read("klapoetke2017FigED4g.json")), figure = read("klapoetke2017FigED4.json");

ok("1 the constants are Part 159's", r.ks.length === 17 && near(r.ks[0], 1e4) && near(r.ks[1], 1e4 / Math.sqrt(10)) && near(r.ks[16] * 1e4, 1) && r.between === 3 && same(r.expos, [0.5, 0.75, 1, 1.5, 2]) && r.taus === D.DECAY155.taus && r.gs.length === 13 && near(r.gs[0] * 1e5, 1) && near(r.gs[12], 10)
    && r.passes === 2 && r.bandPasses === 1 && same(r.bandTaus, [1.323, 2.234]) && r.switchShare === 0.5, `${r.ks.length} limits x ${r.expos.length} x ${r.taus.length}`);
ok("2 a signal at the limit is halved, none passes it, the sign is kept, a small one is left alone, and no limit is no change", L.limit159(3, 3) === 1.5 && L.limit159(-3, 3) === -1.5 && L.limit159(1e9, 3) < 3 && L.limit159(1e9, 3) > 2.99 && near(L.limit159(1e-6, 3) * 1e6, 1, 1e-6) && L.limit159(0.1234, Infinity) === 0.1234 && L.limit159(0, 3) === 0);

// 3. the maps, by hand on a 3 x 3 frame
const M = { dh: Float64Array.from([1, -2, 0, 4, 0, 0, 0, 8, 0]), dv: Float64Array.from([0, 3, 0, 0, -6, 0, 0, 0, 0]), q: Float64Array.from([5, 1, 2, 0, 4, 0, 3, 0, 7]) }, lim = (x, k) => x / (1 + Math.abs(x) / k), k3 = 2, g3 = 0.5;
const plain = L.maps159(M, 3, k3), edge = L.maps159(M, 3, k3, { form: "edge", g: g3 }), area = L.maps159(M, 3, k3, { form: "area", g: g3 });
ok("3 without a response each value is limited alone", same(Array.from(plain.maps.dh), Array.from(M.dh, (x) => lim(x, k3))) && same(Array.from(plain.maps.dv), Array.from(M.dv, (x) => lim(x, k3))) && plain.form === null && plain.g === 0 && M.dh[3] === 4);
const eh = Array.from(M.dh, (x, i) => lim(i % 3 < 2 ? x + g3 * (M.q[i] - M.q[i + 1]) : x, k3)), ev = Array.from(M.dv, (x, i) => lim(i < 6 ? x + g3 * (M.q[i] - M.q[i + 3]) : x, k3));
ok("3b EDGE's part joins the motion before the limit, and is not added again after it", same(Array.from(edge.maps.dh), eh) && same(Array.from(edge.maps.dv), ev) && edge.form === null && edge.g === 0);
ok("3c AREA's part is limited by itself and handed on at strength 1, and the motion is limited alone", same(Array.from(area.maps.q), Array.from(M.q, (x) => lim(g3 * x, k3))) && same(Array.from(area.maps.dh), Array.from(plain.maps.dh)) && area.form === "area" && area.g === 1);
ok("3d a limit of 0, none, or an unknown form is refused", refuses(() => L.maps159(M, 3, 0), /above 0/) && refuses(() => L.maps159(M, 3, NaN), /above 0/) && refuses(() => L.maps159(M, 3, 1, { form: "ring" }), /the form is/));

// 4. walks, on two of the population's cells in a small frame
const W = 100, cells = [O.compile151(P.cellOptionsWith({}), 0, 0, W), O.compile151(P.cellOptionsWith({}), 4, -3, W)], short = { W, holdS: 0.02, afterS: 0.01 }, whole = O.stimulus151("grow", short), stim = { ...whole, n: 420, last: 410 }, eq = (a, b) => a.n === b.n && a.last === b.last && same(a.hold, b.hold) && same(a.has, b.has) && a.s.every((s, i) => same(s, b.s[i]));
const free = L.course159(stim, cells, Infinity, { W }), was = G.course153(stim, cells, { W });
ok("4 with no limit a walk is course153's, bit for bit, and EDGE's too", eq(free, was) && eq(L.course159(stim, cells, Infinity, { W, form: "edge", g: 0.3, upTo: "hold" }), G.course153(stim, cells, { W, form: "edge", g: 0.3, upTo: "hold" })) && Math.max(...was.s[0]) > 0, `${was.n} frames, largest sum ${Math.max(...was.s[0]).toFixed(0)}`);
const byHand = (k, how, upTo) => { const model = O.layer151(W), n = upTo ? stim.hold[1] : stim.n, s = cells.map(() => new Float64Array(n)); for (let t = 0; t < n; t++) { const m = model.step(stim.frame(t)).maps; if (!m) continue; const l = L.maps159(m, W, k, how), room = O.prepare151(l.maps, W, { form: l.form, g: l.g }); cells.forEach((c, i) => { s[i][t] = O.sum151(c, room, W); }); } return s; };
const tight = L.course159(stim, cells, 0.5, { W }), pops = L.course159(stim, cells, 0.5, { W, form: "area", g: 0.01, upTo: "hold" }), popsWas = L.course159(stim, cells, 0.5, { W, upTo: "hold" });
ok("4b with a limit it is the cells' own sums over the limited maps, with or without AREA, and the limit makes a difference", byHand(0.5, {}).every((s, i) => same(s, tight.s[i])) && byHand(0.5, { form: "area", g: 0.01 }, true).every((s, i) => same(s, pops.s[i])) && pops.n === stim.hold[1] && Math.max(...tight.s[0]) < Math.max(...was.s[0]) && Math.max(...pops.s[0]) > Math.max(...popsWas.s[0]), `largest sum ${Math.max(...tight.s[0]).toFixed(1)}`);
const sizes = [0, 0, 8, 8, 9, 10, 11, 12, 13, 14, 14, 14], tl = { n: sizes.length, theta: (t) => sizes[t], hold: [0, 0], last: 11 }, drawn = []; const lookAt = (t) => { drawn.push(t); return P.discFrame(sizes[t], W); };
ok("4c a frame is drawn only when the size changes", eq(L.course159(tl, cells, Infinity, { W, frameOf: lookAt }), G.course153(tl, cells, { W, frameOf: (t) => P.discFrame(sizes[t], W) })) && drawn.length === 8 && drawn[1] === 2, `${drawn.length} drawn of ${sizes.length}`);

// 5. the share above a limit
const fake = { hold: [0, 2], last: 4, frame: (t) => t }, model = { step: (t) => (t === 0 ? { maps: null } : { maps: t === 1 ? { dh: [100, 100], dv: [100, 100] } : t > 4 ? { dh: [50, 50], dv: [50, 50] } : { dh: [t, 0], dv: [-10 * t, 0] } }) };
ok("5 above159 counts the signals above zero from the motion's start to its last frame, either sign, over each limit", same(L.above159(fake, [2.5, 3, 0.1, 99], { model }), [5 / 6, 4 / 6, 1, 0]) && refuses(() => L.above159({ ...fake, last: 0 }, [1], { model }), /nothing moved/));
ok("5b a limit is nearly a switch when MORE than half are above it", !L.isSwitch159(0.5) && L.isSwitch159(0.5001) && !L.isSwitch159(0));

// 6. the scan, on courses built by hand
const made = (s, f) => { const has = new Uint8Array(s.n).fill(1); has[0] = 0; const m = s.last - s.hold[1] + 1; return { n: s.n, has, hold: s.hold, last: s.last, s: [0, 1].map((i) => Float64Array.from({ length: s.n }, (_, t) => f(t - s.hold[1] + 1, i, m))) }; };
const grow = made(O.stimulus151("grow"), (j, i, m) => (j > 0 && j <= m ? 2 + i + Math.sin(j / 300) : -1)), parts = O.STEPS151.map((n, g) => made(D.stimulus155(n), (j, i, m) => (j > 0 && j <= m ? 1 + g + i : -0.5))), rows = L.scan159(grow, parts, fly.traces, 7), tops = C.tops157(grow);
ok("6 scan159 is every registered exponent at every decay, no rise, Part 155's miss, with its limit on every row; and the same traces give the same miss", rows.length === 135 && rows.every((x) => x.k === 7 && !("rise" in x)) && new Set(rows.map((x) => `${x.expo}/${x.tau}`)).size === 135 && r.expos.every((e) => D.scan155(grow, parts, fly.traces, e).filter((x) => x.rise === 0).every((x) => rows.find((q) => q.expo === e && q.tau === x.tau).miss === x.miss))
    && [rows[3], rows[70], rows[130]].every((x) => { const c = { kind: "power", expo: x.expo, tau: x.tau }; return D.miss155(C.traces157(parts, C.grow157(grow, c, tops), c, tops), fly.traces).miss === x.miss; }), rows[130].miss.toFixed(3));

// 6b. a response that silences a cell (the amendment)
const c2 = { kind: "power", expo: 2, tau: 1.6 }, dead = { ...grow, s: [grow.s[0], new Float64Array(grow.n).fill(-1)] }; let gone = null; try { gone = L.circles159(parts, dead, c2); } catch { gone = []; }   // a refusal is a red here, not a crash
ok("6b circles159 is circles157 when every cell answers the growing disc, and without end when one does not, so that strength is never the best", same(L.circles159(parts, grow, c2), C.circles157(parts, C.grow157(grow, c2, tops), c2, tops)) && L.circles159(parts, grow, c2).every(Number.isFinite) && same(gone, [Infinity, Infinity, Infinity, Infinity])
    && gone.length === 4 && O.readFit151(gone, figure.staticPct).miss === Infinity && C.best157([{ g: 1, miss: Infinity }, { g: 2, miss: 9 }]).g === 2);
// 7. the arms, the finer limits, the edges
const R = (k, expo, tau, miss) => ({ k, expo, tau, miss }), list = [R(1, 2, 1, 9), R(10, 2, 1.1, 9), R(100, 2, 1, 12), R(1, 0.5, 1, 7), R(10, 1, 1, 7), R(100, 1, 1, 8)], best = L.arms159(list);
ok("7 ONE LIMIT is the best with the output its square, the other the best of all, a tie going to the larger limit", best.limit.k === 10 && best.limit.expo === 2 && best.exponent.k === 10 && best.exponent.expo === 1);
const finer = L.next159(list, best.limit);
ok("7b the finer limits lie three to a side between a best and its neighbours, one side at an end", finer.length === 6 && [0.25, 0.5, 0.75, 1.25, 1.5, 1.75].every((e, i) => near(finer[i], 10 ** e)) && L.next159(list, R(100)).length === 3 && L.next159(list, R(100)).every((k) => k > 10 && k < 100));
ok("7c the edges are named, and an exponent of 2 is none", same(L.edges159({ k: r.ks[0], expo: 0.5, tau: 0.5 }), ["k", "exponent", "decay"]) && same(L.edges159({ k: r.ks[16], expo: 2, tau: 1 }), ["k"]) && same(L.edges159({ k: 1, expo: 2, tau: 3 }), ["decay"]) && same(L.edges159({ k: 1, expo: 1, tau: 1 }), []));

// 8. the verdict and the report
const heard = (w) => ({ times: [-0.001, -0.02, -0.07, -0.17], timingMiss: 0.002, timingWithout: 0.003, timing: w }), silent = { b: 1, d: 2, e: 3, g: 4, i: 5 };
const arm = (k, expo, tau, misses, above, w, form, g, ring) => ({ k, expo, tau, misses, each: [1, 2, 3, 4], ends: [40, 80, 41, 2], above, silent, silence: w[0], ...heard(w[1]), form, forms: Object.fromEntries(O.ONSET151.forms.map((f) => [f, { g: f === form ? g : 7, edge: f === form && g > 5, silenced: f === form ? 0 : 3, circles: [1, 2, 3, 4], misses: f === form ? ring : [9, 9, 9, 9] }])), with: { silent, silence: w[2], growthsMiss: 5.1, growths: w[3], ...heard(w[4]), shares: [0, 0, 0.5, 1, 0, 0], share: w[5] } });
const run = { counted: 83, checked: "x", rows: list, limit: arm(0.5, 2, 1.5, [4, 4.1, 4.2], 0.2, ["KEPT", "KEPT", "LOST", "KEPT", "LOST", "TOO SMALL"], "edge", 0.0123, [0.8, 0.9, 0.7, 0.6]), exponent: arm(r.ks[16], 0.5, 1, [4.9, 5.5, 4.9], 0.6, ["LOST", "LOST", "KEPT", "LOST", "KEPT", "TOO LARGE"], "area", 10, [2, 2, 2, 2]) }, v = L.verdict159(run);
ok("8 the verdict is in the registration's words, ONE LIMIT first", v === "LIMIT: ONE LIMIT k 0.5, decay 1.5 s FITS (miss 4.00); WITH AN EXPONENT k 0.0001, p 0.5, decay 1 s NOT SETTLED (miss 4.90), AT THE EDGE: k and exponent, NEARLY A SWITCH; SILENCE KEPT | LOST; TIMING KEPT | LOST; CIRCLES EDGE g 0.0123 FITS (miss 0.80) | AREA g 10 (AT THE EDGE) DOES NOT FIT (miss 2.00); WITH THE RESPONSE: SILENCE LOST | KEPT; GROWTHS KEPT | LOST; TIMING LOST | KEPT; SHARE TOO SMALL | TOO LARGE", v.slice(0, 70));
const lines = L.report159(run, figure);
ok("8b the report gives each limit's best, both arms with their silent stimuli, looms, circles and what the response did, and the verdict", lines.length === 13 && /100: 12.00 \| 8.00; 10: 9.00 \| 7.00; 1: 9.00 \| 7.00$/.test(lines[1]) && /^ONE LIMIT: k 0.5, p 2, decay 1.5 s, miss 4.00 \(a pixel earlier 4.10, later 4.20; by growth 1.00, 2.00, 3.00, 4.00\); ends 40.00, 80.00, 41.00, 2.00 %; 20.0 % of/.test(lines[2])
    && /silent b 1.00, d 2.00.*\(KEPT\); looms -1.0, -20.0, -70.0, -170.0 ms, miss 2.00 against 3.00 \(KEPT\)/.test(lines[3]) && /EDGE \(the better form\): g 0.0123, circles 1.00.*the fly 3.60, 6.47, 3.02, 1.13.*FITS$/.test(lines[4]) && /AREA: g 7 \(3 strengths left a cell with no answer\), circles/.test(lines[5]) && /shares 0.00, 0.00, 0.50, 1.00.*TOO SMALL/.test(lines[6]) && lines[12] === `VERDICT: ${v}`);

// 2027-01-01 -- what is worked out here is compared with the run within 1 part in 1e9, no longer to the bit: Node 24 raises to a power with another last digit than the Node 22 that made the run (2 ** -4.5), and the publishing computer's 24.15 had this row red with nothing wrong. Numbers that come from the run alone are still compared exactly.
// SABOTAGED: a number of the stored run moved by 1e-7 to 1e-6, or a row taken out (eight, over the four gates mended so) -> each red, this row.
// 9. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2LimitRun.json", import.meta.url))) {
    const x = read("lplc2LimitRun.json"), b = L.arms159(x.rows), base = read("lplc2OnsetRun.json").without.silent, target = O.circles151(figure, { floor: false }), points = read("ache2019FigS3B.json").points.map((z) => z.lplc2ShareMv), quiet = (s, w) => O.readSilence151(s, base, figure).word === `SILENCE ${w}`, kept = (h) => (h.timingMiss <= h.timingWithout + 0.001 ? "KEPT" : "LOST") === h.timing;
    ok("9 the committed run holds every registered limit, its arms are its rows' best, and every word follows from its numbers", x.counted === 83 && r.ks.every((k) => x.rows.filter((q) => near(q.k / k, 1)).length === 135) && new Set(x.rows.map((q) => `${q.k}/${q.expo}/${q.tau}`)).size === x.rows.length && ["limit", "exponent"].every((n) => { const a = x[n]; return ["k", "expo", "tau"].every((c) => a[c] === b[n][c]) && a.misses[0] === b[n].miss
        && quiet(a.silent, a.silence) && kept(a) && quiet(a.with.silent, a.with.silence) && kept(a.with) && C.readGrowths157(a.with.growthsMiss, a.misses[0]) === a.with.growths && O.readShare151(a.with.shares, points).word === a.with.share && a.form === O.better151({ edge: a.forms.edge.misses[0], area: a.forms.area.misses[0] }) && O.ONSET151.forms.every((f) => near(O.readFit151(a.forms[f].circles, target).miss, a.forms[f].misses[0])); }), L.verdict159(x));
} else console.log("  note  brain/lplc2LimitRun.json is not written yet, so its row is not run");

const named = ["LIMIT159", "limit159", "maps159", "course159", "above159", "scan159", "circles159", "arms159", "next159", "edges159", "isSwitch159", "verdict159", "report159"];
ok("10 every export of brain/lplc2Limit.mjs is named here", same(Object.keys(L).sort(), named.slice().sort()), `${named.length} exports`);

console.log(fails ? `lplc2Limit-selfcheck: ${fails} FAILED` : "lplc2Limit-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);

// SABOTAGED 2026-12-31 in scratch worktrees beside UNBROKEN controls (green), before the round was run: 38 ways, 38 red BY NAME. Three got through the first draft and were gaps of the gate's: the share's stand-in had signals of one
// size in both maps, so leaving out one map or every negative signal changed nothing (row 5 now has unlike maps), and the looms' word was the same with and without the response (row 8 now has them differ).
//   the registration: the limits a decade apart, an exponent below 0.5, a tenth as a switch (1)
//   the limit: a hard clip, the sign lost, the signed size in it (2); one map or the other not limited (3); EDGE added after it, handed on to be added twice, its vertical part left out (3b); AREA not limited, limited before its
//   strength, its strength applied twice (3c); a limit of 0 or an unknown form let through (3d)
//   the walk: no limit, no response, the hold walked to the end (4, 4b); a frame drawn every time (4c)
//   the share: the hold, the zeros or the frames after the motion counted, one map only, the negative signals left out, at the limit counted as above (5); half as a switch (5b)
//   the fit: a rise let in, the rows without their limit (6); ONE LIMIT given any exponent, a tie to the smaller limit (7); the finer limits round the wrong one (7b); the exponent's edge not named, 2 named as one (7c)
//   the words: the switch not named, the arms swapped, the looms read without the response (8); no verdict line (8b)
//   the amendment, 4 more ways: a silent cell let through, any answering cell enough, a silenced strength given zeros (6b); the silenced strengths not said (8b)
