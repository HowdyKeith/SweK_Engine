// WebGLEngine/brain/lplc2Calcium-selfcheck.mjs -- the gate of brain/lplc2Calcium.mjs (Part 157: LPLC2's calcium compressed apart from its output, and the response to things that appear asked again).
//
// It holds: the registered constants; the three drives; that the peaks and traces are calcium151's bit for bit on courses built by hand; that the scan is the traces' own miss; the search over the
// strength; the words at their bars; the verdict and the report; the committed run against itself; and that no export is left unnamed.
//
// SABOTAGED in a scratch worktree: the log is at the foot of this file.
"use strict";
import fs from "node:fs";
import * as C from "./lplc2Calcium.mjs";
import * as D from "./lplc2Decay.mjs";
import * as G from "./lplc2Growth.mjs";
import * as O from "./lplc2Onset.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const r = C.CALCIUM157, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), fly = D.fly155(read("klapoetke2017FigED4g.json")), figure = read("klapoetke2017FigED4.json");

// 1. the registration
const p156 = read("lplc2DecayRun.json").two;
ok("1 the constants are Part 157's, and the power's are Part 156's own", r.power.kind === "power" && r.power.expo === 0.1 && r.power.tau === 1.6 && p156.expo === r.power.expo && p156.tau === r.power.tau && r.fs.length === 17 && r.fs[0] === 1 && near(r.fs[4], 0.1) && near(r.fs[16], 1e-4) && r.taus === D.DECAY155.taus
    && r.gs.length === 23 && near(r.gs[0] * 1e10, 1) && near(r.gs[22], 10) && near(r.gs[21] / r.gs[20], Math.sqrt(10)) && r.between === 3 && r.passes === 2 && r.bandPasses === 1 && same(r.bandTaus, [1.323, 2.234]) && r.growthsWorse === 1, `${r.fs.length} x ${r.taus.length} saturations, ${r.gs.length} strengths`);

// 2. the drives
const sat = C.drive157({ kind: "saturation", f: 0.5 }, 10), pow = C.drive157({ kind: "power", expo: 0.1 }, 10), sq = C.drive157({ kind: "square" }, 10);
ok("2 the saturation is out / (out + half): a half where the sum is f of the cell's largest, linear in the output far below it, never over 1, nothing for a negative sum", sat(5) === 0.5 && near(sat(10), 0.8) && near(sat(0.002) / sat(0.001), 4, 1e-6) && sat(1e6) < 1 && sat(1e6) > 0.999 && sat(0) === 0 && sat(-5) === 0);
ok("2b the power and the square are Part 153's output, and anything else is refused", pow(3) === G.out153(3, 0.1) && pow(-3) === 0 && sq(3) === 9 && sq(-3) === 0 && refuses(() => C.drive157({ kind: "log" }, 1), /no compression/) && refuses(() => C.drive157({ kind: "saturation", f: 0 }, 1), /above 0/) && refuses(() => C.drive157({ kind: "saturation", f: 1 }, 0), /above 0/));

// 3. courses built by hand: two unlike cells, holes in the maps, a hold that answers, negative stretches
const course = (stim, f) => { const has = new Uint8Array(stim.n).fill(1); for (const k of [0, 700, 2100, 2101]) has[k] = 0; const m = stim.last - stim.hold[1] + 1; return { n: stim.n, has, hold: stim.hold, last: stim.last, s: [0, 1].map((i) => Float64Array.from({ length: stim.n }, (_, k) => f(k - stim.hold[1] + 1, i, m, k))) }; };
const grow = course(O.stimulus151("grow"), (j, i, m) => (j < 0 ? 0.3 * i : j <= m ? 2 + i + 1.5 * Math.sin(j / (300 + 90 * i)) : -1)); grow.s[0][2100] = 1e6;   // a frame with no maps, which must not be anybody's largest
const parts = O.STEPS151.map((n, g) => course(D.stimulus155(n), (j, i, m, k) => (j < 0 ? (k < 300 ? 0.4 + g * 0.2 * i : 0.1 * i) : j <= m + 200 ? 1 + g + i * Math.cos(j / 200) : -0.5)));
const tops = C.tops157(grow), calcia = [{ kind: "square", tau: 1.87 }, { kind: "power", expo: 0.1, tau: 1.6 }, { kind: "saturation", f: 0.3, tau: 0.8 }];
const slow = (c, i, how) => { const top = Math.max(...Array.from(grow.s[i]).filter((_, k) => grow.has[k])), f = (s) => (s <= 0 ? 0 : how.kind === "square" ? s * s : how.kind === "power" ? Math.pow(s, how.expo) : (s * s) / (s * s + (how.f * top) ** 2)), q = { y: 0, c: 0 }, all = []; let hold = 0, move = 0;
    for (let k = 0; k < c.n; k++) { if (c.has[k]) { O.calcium151(q, f(c.s[i][k]), { tau: how.tau, rise: 0 }); if (k < c.hold[1]) hold = Math.max(hold, q.c); else move = Math.max(move, q.c); } all.push(q.c); } return { hold, move, all }; };
ok("3 each cell's largest sum is over the frames with maps", tops.length === 2 && tops.every((t, i) => t < 10 && t === Math.max(...Array.from(grow.s[i]).filter((_, k) => grow.has[k]))), tops.map((t) => t.toFixed(4)).join(", "));
const moves = calcia.map((c) => C.grow157(grow, c, tops));
ok("4 grow157, circles157 and silent157 are calcium151's peaks over each cell's own, bit for bit, for all three drives", calcia.every((c, q) => {
    const g = [0, 1].map((i) => slow(grow, i, c).move), pct = (k, w) => (0 + (100 * slow(k, 0, c)[w]) / g[0] + (100 * slow(k, 1, c)[w]) / g[1]) / 2, sil = [...parts, grow];
    return same(moves[q], g) && same(C.circles157(parts, moves[q], c, tops), parts.map((x) => pct(x, "hold"))) && same(O.SILENT151.map((s) => C.silent157(sil, moves[q], c, tops)[s]), sil.map((x) => pct(x, "move")));
}) && new Set(moves.flat()).size === 6, C.circles157(parts, moves[2], calcia[2], tops).map((x) => x.toFixed(2)).join(", "));
ok("4b traces157 is the same calcium at Part 155's times, moved when asked, and for a power it is traces155 bit for bit", calcia.every((c, q) => [0, 0.132].every((shiftS) => C.traces157(parts, moves[q], c, tops, { shiftS }).every((t, j) => same(t, D.samples155(parts[j], shiftS).map((k) => (0 + (100 * slow(parts[j], 0, c).all[k]) / moves[q][0] + (100 * slow(parts[j], 1, c).all[k]) / moves[q][1]) / 2)))))
    && D.traces155(grow, parts, { expo: 0.1, tau: 1.6, rise: 0 }).every((t, j) => same(t, C.traces157(parts, moves[1], calcia[1], tops)[j])));
const mute = { ...grow, s: [grow.s[0], new Float64Array(grow.n).fill(-1)] };
ok("4c a cell that does not answer the growing disc stops the reading", refuses(() => C.grow157(mute, calcia[1], tops), /1 of 2 cells/) && refuses(() => C.scan157(mute, parts, fly.traces, 0.3), /above 0/));
const scan = C.scan157(grow, parts, fly.traces, 0.3, { taus: [0.8, 1.87] });
ok("5 scan157 is the traces' own miss at every decay, bit for bit", scan.length === 2 && scan.every((x) => x.kind === "saturation" && x.f === 0.3 && x.miss === D.miss155(C.traces157(parts, C.grow157(grow, x, tops), x, tops), fly.traces).miss) && scan[0].miss !== scan[1].miss && scan[1].tau === 1.87, scan.map((x) => x.miss.toFixed(3)).join(", "));

// 6. the search
const R = (g, miss) => ({ g, miss }), nx = C.next157([R(1, 3), R(100, 2), R(10, 1)]);
ok("6 next157 fills both sides of the best evenly in the logarithm, one side at an end, whatever order the rows come in", nx.length === 6 && [10 ** 0.25, 10 ** 0.5, 10 ** 0.75, 10 ** 1.25, 10 ** 1.5, 10 ** 1.75].every((x, i) => near(nx[i], x)) && C.next157([R(1, 1), R(10, 2)]).length === 3 && C.next157([R(1, 2), R(10, 1)]).every((x) => x > 1 && x < 10));
ok("6b the best is the smallest miss, the first of a tie, and an empty list is refused", C.best157([R(1, 2), R(2, 1), R(3, 1)]).g === 2 && refuses(() => C.best157([]), /no rows/));
const want = figure.staticPct, asked = [], at = (peak) => async (gs) => { asked.push(gs.length); return gs.map((g) => want.map((x) => x + 2 * Math.abs(Math.log10(g / peak)))); };
const found = await C.search157(at(0.0123), want, 2), coarse = await C.search157(at(0.0123), want, 1), last = await C.search157(at(1e4), want, 2);
ok("6c search157 runs the grid and then as many finer passes as asked, finds the strength, and names a best at the grid's end", same(asked, [23, 6, 6, 23, 6, 23, 3, 3]) && Math.abs(Math.log10(found.g / 0.0123)) <= 0.5 / 32 + 1e-9 && found.miss <= coarse.miss && !found.edge && found.tried === 35 && near(found.circles[0], want[0] + found.miss) && last.edge && near(last.g, 10), `${found.g.toPrecision(4)} for 0.0123, miss ${found.miss.toFixed(3)}`);

// 7. the words
ok("7 the circles FIT at 1.0 and not a hair more, and one member of the band the other way makes it NOT SETTLED", C.circlesWord157([1, 1, 0.5, 0.2]) === "FITS" && C.circlesWord157([1.0001, 2, 3, 4]) === "DOES NOT FIT" && C.circlesWord157([0.9, 0.9, 0.9, 1.1]) === "NOT SETTLED" && C.circlesWord157([1.1, 0.9, 1.1, 1.1]) === "NOT SETTLED");
ok("7b the growths are KEPT to 1.0 worse", C.readGrowths157(5.78, 4.78) === "KEPT" && C.readGrowths157(5.79, 4.78) === "LOST" && C.readGrowths157(3, 4.78) === "KEPT");
ok("7c the saturation's edges are named", same(C.edges157({ f: r.fs[16], tau: 0.5 }), ["f", "decay"]) && same(C.edges157({ f: r.fs[0], tau: 1.6 }), ["f"]) && same(C.edges157({ f: r.fs[8], tau: 1.6 }), []));

// 8. the verdict and the report
const held = (w) => ({ silent: { b: 1, d: 2, e: 3, g: 4, i: 5 }, silence: w[0], growthsMiss: 5.1, growths: w[1], times: [-0.001, -0.02, -0.07, -0.17], timingMiss: 0.002, timingWithout: 0.003, timing: w[2], shares: [0, 0, 0.5, 1, 0, 0], share: w[3] });
const side = (form, g, misses, w) => ({ form, silence: w[0], growths: w[1], timing: w[2], share: w[3], forms: Object.fromEntries(O.ONSET151.forms.map((f) => [f, { g: f === form ? g : 7, edge: f === form && g > 5, circles: [1, 2, 3, 4], misses: f === form ? misses : [9, 9, 9, 9], heldOut: held(w) }])) });
const run = { counted: 83, checked: "x", calcium: { kind: "saturation", f: 0.01, tau: 0.5, misses: [4, 4.1, 5.5], each: [1, 2, 3, 4], power: 4.783 }, saturation: side("edge", 0.01234, [0.8, 0.9, 0.7, 0.6], ["KEPT", "KEPT", "LOST", "TOO SMALL"]), power: side("area", 10, [2, 2, 2, 2], ["LOST", "LOST", "KEPT", "TOO LARGE"]) }, v = C.verdict157(run);
ok("8 the verdict is in the registration's words, saturation first", v === "CALCIUM: SATURATION f 0.01, decay 0.5 s NOT SETTLED (miss 4.00), AT THE EDGE: decay AGAINST THE POWER'S 4.78; CIRCLES: SATURATION EDGE g 0.0123 FITS (miss 0.80), POWER AREA g 10 (AT THE EDGE) DOES NOT FIT (miss 2.00); SILENCE KEPT | LOST; GROWTHS KEPT | LOST; TIMING LOST | KEPT; SHARE TOO SMALL | TOO LARGE", v.slice(0, 80));
const lines = C.report157(run, figure);
ok("8b the report gives the growths' fit, the fly's circles, both forms under both calciums with what was held out, and the verdict", lines.length === 12 && /earlier 4.10, later 5.50; by growth 1.00, 2.00/.test(lines[1]) && /3.60, 6.47, 3.02, 1.13/.test(lines[2]) && /^SATURATION, EDGE \(the better form\): g 0.0123, circles 1.00, 2.00, 3.00, 4.00, miss 0.80 \(decay 1.323 s 0.90, 2.234 s 0.70, 1.13 % off 0.60\): FITS/.test(lines[3])
    && /^POWER, AREA \(the better form\): g 10 AT THE EDGE/.test(lines[9]) && /looms -1.0, -20.0, -70.0, -170.0 ms, miss 2.00 against 3.00 \(LOST\); shares 0.00, 0.00, 0.50, 1.00/.test(lines[4]) && lines[11] === `VERDICT: ${v}`);

// 9. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2CalciumRun.json", import.meta.url))) {
    const x = read("lplc2CalciumRun.json"), b = C.best157(x.rows), silent = read("lplc2OnsetRun.json").without.silent, target = O.circles151(figure, { floor: false }), sides = [["saturation", x.calcium.misses[0]], ["power", x.calcium.power]];
    ok("9 the committed run holds every saturation once, its best is its rows' least, its power is Part 156's, and every word follows from its numbers", x.counted === 83 && x.rows.length === r.fs.length * r.taus.length && new Set(x.rows.map((q) => `${q.f}/${q.tau}`)).size === x.rows.length && b.f === x.calcium.f && b.tau === x.calcium.tau && b.miss === x.calcium.misses[0] && x.calcium.power === p156.misses[0]
        && sides.every(([k, base]) => { const s = x[k], h = s.forms[s.form].heldOut; return s.form === O.better151({ edge: s.forms.edge.misses[0], area: s.forms.area.misses[0] }) && ["silence", "growths", "timing", "share"].every((w) => s[w] === h[w]) && O.ONSET151.forms.every((f) => { const q = s.forms[f], o = q.heldOut;
            return O.readFit151(q.circles, target).miss === q.misses[0] && O.readSilence151(o.silent, silent, figure).word === `SILENCE ${o.silence}` && C.readGrowths157(o.growthsMiss, base) === o.growths && (o.timingMiss <= o.timingWithout + 0.001 ? "KEPT" : "LOST") === o.timing && O.readShare151(o.shares, read("ache2019FigS3B.json").points.map((z) => z.lplc2ShareMv)).word === o.share; }); }), C.verdict157(x));
} else console.log("  note  brain/lplc2CalciumRun.json is not written yet, so its row is not run");

// 10. no export is left unnamed
const named = ["CALCIUM157", "tops157", "drive157", "grow157", "circles157", "silent157", "traces157", "scan157", "best157", "edges157", "next157", "search157", "circlesWord157", "readGrowths157", "verdict157", "report157"];
ok("10 every export of brain/lplc2Calcium.mjs is named here", same(Object.keys(C).sort(), named.slice().sort()), `${named.length} exports`);

console.log(fails ? `lplc2Calcium-selfcheck: ${fails} FAILED` : "lplc2Calcium-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);

// SABOTAGED 2026-12-31 in a scratch worktree beside an UNBROKEN control (green), before the round was run: 34 ways, 34 red BY NAME.
//   the registration: the power's exponent, the parts' grid cut at 0.001, the strengths in whole decades (1)
//   the drives: the largest sum counting frames with no maps (3); the half not squared, one half for all cells, a saturation of the sum, not rectified (2); an unknown compression or a zero part let through, the square left out (2b)
//   the calcium: frames with no maps not skipped, the hold one frame long, the circles from the motion, the silent stimuli from the hold, the decay ignored (4); a silent cell let through (4c)
//   the traces and the scan: the shift ignored, every cell over the first one's peak (4b, 5), the scan's part ignored (5)
//   the search: the last of a tie (6b); finer strengths even in g, one side only, rows in no order (6); one pass whatever was asked, the edge never said (6c)
//   the words: the band ignored, the bar strict (7); growths kept to any miss (7b); the decay's edge not named (7c); the held-out words swapped, the other form read (8); no verdict line (8b)
