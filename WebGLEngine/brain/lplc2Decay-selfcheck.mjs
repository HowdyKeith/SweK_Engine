// WebGLEngine/brain/lplc2Decay-selfcheck.mjs -- the gate of brain/lplc2Decay.mjs (Part 155: the output's exponent and the calcium's decay against the growths' whole time courses).
//
// It holds: the registered grids, bar and sampling; the figure's file; that the traces are calcium151's bit for bit, on courses built by hand; that the scan gives the traces' own miss at every
// setting; the arms, the edges, the words at their bars, the verdict and the report; and that no export is left unnamed.
//
// SABOTAGED in a scratch worktree: the log is at the foot of this file.
"use strict";
import fs from "node:fs";
import * as D from "./lplc2Decay.mjs";
import * as G from "./lplc2Growth.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const d = D.DECAY155, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8"));

// 1. the registration
ok("1 the grids, the bar and the sampling are Part 155's", same(d.expos, [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.75, 1, 1.5, 2]) && d.taus.length === 27 && d.taus[0] === 0.5 && d.taus[26] === 3 && d.taus.includes(1.87) && d.taus.includes(1.8) && d.taus.includes(1.9)
    && d.taus.every((t, i) => !i || t > d.taus[i - 1]) && same(d.rises, [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]) && d.fits === 5 && d.upToS === 6 && d.everyS === 0.25 && d.now.expo === 2 && d.now.tau === O.ONSET151.band[0].tau && d.now.rise === 0,
    `${d.expos.length} x ${d.taus.length} x ${d.rises.length} settings`);

// 2. the figure
const fig = read("klapoetke2017FigED4g.json"), fly = D.fly155(fig), old = read("klapoetke2017FigED4.json");
ok("2 the figure's file is four traces of 25 readings in Part 151's order, off the same image as Part 140's, its peaks within 1.5 % of that reader's", fly.traces.length === 4 && fly.traces.every((t) => t.length === 25) && fig.sha256 === old.sha256 && fly.pixelS === 0.132
    && old.decay.every((q, i) => q.expansion === O.STEPS151[i] && Math.abs(q.peakPct - fig.growths[i].peakPct) < 1.5) && fig.growths.every((g, i) => Math.abs(g.barS - (i ? 1 : 0.75)) <= 0.25), fig.growths.map((g) => `${g.peakPct} at ${g.peakS} s`).join(", "));
ok("2b another order, another set of times and a short trace are refused", refuses(() => D.fly155({ ...fig, growths: [...fig.growths].reverse() }), /the figure's growths/) && refuses(() => D.fly155({ ...fig, tS: fig.tS.map((t) => t + 0.1) }), /times/)
    && refuses(() => D.fly155({ ...fig, growths: fig.growths.map((g, i) => (i ? g : { ...g, pct: g.pct.slice(1) })) }), /times/));

// 3. the stimulus: Part 151's to the motion's last frame, then held to 6 s and the spare
const st = O.STEPS151.map((n) => [D.stimulus155(n), O.stimulus151(n)]);
ok("3 each growth is Part 151's up to its last frame of motion and is then kept past 6 s from its start", st.every(([a, b]) => a.last === b.last && a.hold[1] === b.hold[1] && [0, 1, 1500, a.hold[1], a.last - 1, a.last].every((k) => a.size(k) === b.size(k)) && a.size(a.n - 1) === b.size(b.last) && a.n - 1 - (a.hold[1] - 1) === 6150), st.map(([a]) => a.n).join(", "));
const s0 = D.samples155(st[1][0]);
ok("3b the first reading is the last frame before the disc grows and the rest are 250 frames apart; a pixel later moves them 132 frames; a course too short is refused", s0.length === 25 && st[1][0].size(s0[0]) === 20 && st[1][0].size(s0[0] + 1) > 20 && s0.every((k, i) => k === s0[0] + 250 * i)
    && D.samples155(st[1][0], 0.132)[3] === s0[3] + 132 && D.samples155(st[1][0], -0.132)[0] === s0[0] - 132 && refuses(() => D.samples155(st[1][1]), /of a course of/), `${s0[0]} to ${s0[24]}`);

// 4. the traces on courses built by hand: two unlike cells, a hole in the maps, negative sums, a hold that is not silent; every number is calcium151's own
const course = (name, f) => { const s = name === "grow" ? O.stimulus151("grow") : D.stimulus155(name), has = new Uint8Array(s.n).fill(1); for (const k of [0, 700, 2100, 2101]) has[k] = 0; return { n: s.n, has, hold: s.hold, last: s.last, s: [0, 1].map((i) => Float64Array.from({ length: s.n }, (_, k) => f(k - s.hold[1] + 1, i, s.last - s.hold[1] + 1))) }; };
const grow = course("grow", (j, i, m) => (j < 0 ? (i ? 9 : 0) : j <= m ? 2 + i + 3 * Math.sin(j / (300 + 90 * i)) : -1)), parts = O.STEPS151.map((n, g) => course(n, (j, i, m) => (j < 0 ? 0.2 * i : j <= m + 200 ? 1 + g + i * Math.cos(j / 200) : -0.5)));
const slow = (c, i, { expo, tau, rise }) => { const q = { y: 0, c: 0 }, out = new Float64Array(c.n); let top = 0; for (let k = 0; k < c.n; k++) { if (c.has[k]) { O.calcium151(q, G.out153(c.s[i][k], expo), { tau, rise }); if (k >= c.hold[1] && q.c > top) top = q.c; } out[k] = q.c; } return { out, top }; };
const byHand = (at, shift = 0) => { const tops = [0, 1].map((i) => slow(grow, i, at).top); return parts.map((c) => { const cs = [0, 1].map((i) => slow(c, i, at).out); return D.samples155(c, shift).map((k) => (0 + (100 * cs[0][k]) / tops[0] + (100 * cs[1][k]) / tops[1]) / 2); }); };
const settings = [{ expo: 2, tau: 1.87, rise: 0 }, { expo: 0.25, tau: 0.6, rise: 0.3 }, { expo: 1, tau: 3, rise: 0.8 }], pairs = settings.map((at) => [D.traces155(grow, parts, at), byHand(at)]);
ok("4 traces155 is calcium151's calcium over each cell's own peak to the growing disc, averaged over cells, bit for bit, with and without a rise", pairs.every(([a, b]) => a.length === 4 && a.every((t, g) => same(t, b[g]))) && pairs[0][0][0].some((x) => x > 1), pairs.map(([a]) => a[2][6].toPrecision(6)).join(", "));
const later = D.traces155(grow, parts, settings[1], { shiftS: 0.132 });
ok("4b a shift reads the model later", later.every((t, g) => same(t, byHand(settings[1], 0.132)[g])) && !same(later[0], pairs[1][0][0]));
const mute = { ...grow, s: [grow.s[0], new Float64Array(grow.n).fill(-1)] };
ok("4c a cell that does not answer the growing disc stops both readers", refuses(() => D.traces155(mute, parts, settings[0]), /1 of 2 cells/) && refuses(() => D.scan155(mute, parts, fly.traces, 1), /1 of 2 cells/));
const small = { ...d, taus: [0.6, 1.87, 3], rises: [0, 0.3] }, scan = D.scan155(grow, parts, fly.traces, 0.25, { d: small });
ok("4d scan155 is the traces' own miss at every setting, bit for bit, rises outside and decays inside", scan.length === 6 && scan.map((r) => `${r.expo}/${r.rise}/${r.tau}`).join() === "0.25/0/0.6,0.25/0/1.87,0.25/0/3,0.25/0.3/0.6,0.25/0.3/1.87,0.25/0.3/3"
    && scan.every((r) => r.miss === D.miss155(D.traces155(grow, parts, r), fly.traces).miss) && new Set(scan.map((r) => r.miss)).size === 6, scan.map((r) => r.miss.toFixed(3)).join(", "));

// 5. the score
const off = (g, x) => fly.traces.map((t, i) => t.map((v) => v + (g === i || g < 0 ? x : 0))), m1 = D.miss155(off(-1, 5), fly.traces), m2 = D.miss155(off(2, 6), fly.traces);
ok("5 the miss is the root of the mean square over all hundred readings, and each growth's own beside it", Math.abs(m1.miss - 5) < 1e-9 && Math.abs(m2.miss - 3) < 1e-9 && Math.abs(m2.each[2] - 6) < 1e-9 && m2.each[0] === 0 && m2.each.length === 4 && refuses(() => D.miss155(fly.traces.slice(1), fly.traces), /same shape/), `${m1.miss}, ${m2.miss}`);

// 6. the arms and the edges
const R = (expo, tau, rise, miss) => ({ expo, tau, rise, miss }), rows = [R(0.05, 1.5, 0, 6), R(0.25, 1.87, 0, 12), R(0.25, 1.4, 0, 6), R(2, 1.87, 0, 20), R(2, 0.5, 0, 18), R(0.3, 1.87, 0.4, 3), R(2, 1.87, 0.8, 2.5)], a = D.arms155(rows);
ok("6 arms155: as it stands, the exponent alone, the decay alone, the two with no rise (the first of a tie), and three", a.stands.miss === 20 && a.expo.miss === 12 && a.tau.miss === 18 && a.two === rows[0] && a.three === rows[6] && refuses(() => D.arms155([]), /no rows/));
ok("6b the edges are named, and a rise of 0 is none", same(D.edges155(rows[0]), ["exponent"]) && same(D.edges155(rows[4]), ["exponent", "decay"]) && same(D.edges155(rows[2]), []) && same(D.edges155(rows[6]), ["exponent", "rise"]) && same(D.edges155(R(0.3, 3, 0, 1)), ["decay"]));

// 7. the words
ok("7 FITS at 5.0 and not a hair more, NOT SETTLED when a pixel either way changes it", D.word155([5, 5, 4]) === "FITS" && D.word155([5.0001, 6, 7]) === "DOES NOT FIT" && D.word155([4, 4, 5.1]) === "NOT SETTLED" && D.word155([4, 5.1, 4]) === "NOT SETTLED" && D.word155([5.1, 4, 6]) === "NOT SETTLED" && refuses(() => D.word155([4, 4]), /three misses/) && refuses(() => D.word155([4, NaN, 4]), /three misses/));
const held = (row, misses, x) => ({ ...row, misses, each: [1, 2, 3, 4], traces: fly.traces, silent: { b: 1, d: 2, e: 3, g: 4, i: 5 }, silence: x[0], timing: x[1], circles: x[2], timingMiss: 0.002, timingWithout: 0.003, circlesPct: [0, 0, 0.5, 0] });
const run = { counted: 83, checked: "x", rows, two: held(rows[0], [6, 6.1, 6.2], ["KEPT", "LOST", "STILL EMPTY"]), three: held(rows[5], [3, 3.1, 5.2], ["LOST", "KEPT", "ANSWERED"]) }, v = D.verdict155(run);
ok("7b the verdict is in the registration's words, two constants first", v === "TRACES: TWO CONSTANTS p 0.05, decay 1.5 s DOES NOT FIT (miss 6.00), AT THE EDGE: exponent; THREE p 0.3, decay 1.87 s, rise 0.4 s NOT SETTLED (miss 3.00); SILENCE KEPT | LOST; TIMING LOST | KEPT; CIRCLES STILL EMPTY | ANSWERED", v.slice(0, 90));
const lines = D.report155(run, fly);
ok("8 the report gives the five arms, the fly's peaks, both arms' misses and held-out readings, and the verdict", lines.length === 12 && /83 cells, 7 settings against 100 readings/.test(lines[0]) && /AS IT STANDS: p 2, decay 1.87 s, miss 20.00$/.test(lines[1]) && /THE EXPONENT ALONE: p 0.25/.test(lines[2]) && /THE DECAY ALONE: p 2, decay 0.5 s, miss 18.00, AT THE EDGE: exponent and decay/.test(lines[3])
    && /20 to 40 79.55 at 1.25 s/.test(lines[6]) && /a pixel earlier 6.10, later 6.20; by growth 1.00, 2.00/.test(lines[7]) && /looms miss by 2.00 ms against 3.00 \(LOST\); circles 0.000, 0.000, 0.500, 0.000 % \(STILL EMPTY\)/.test(lines[8]) && lines[11] === `VERDICT: ${v}`, lines[7].slice(0, 80));

// 9. the committed run, once there is one: its bests are its rows' own, and its held-out words follow from its numbers
const file = new URL("./lplc2DecayRun.json", import.meta.url);
if (fs.existsSync(file)) {
    const r = read("lplc2DecayRun.json"), b = D.arms155(r.rows), silent = read("lplc2OnsetRun.json").without.silent, is = (h, row) => h.expo === row.expo && h.tau === row.tau && h.rise === row.rise && h.misses[0] === row.miss && Math.abs(D.miss155(h.traces, fly.traces).miss - row.miss) < 1e-9
        && O.readSilence151(h.silent, silent, old).word === `SILENCE ${h.silence}` && G.readCircles153(h.circlesPct).word === h.circles && (h.timingMiss <= h.timingWithout + 0.001 ? "KEPT" : "LOST") === h.timing;
    ok("9 the committed run holds every registered setting once, its two bests are its rows' least, and their words follow from their numbers", r.counted === 83 && r.rows.length === d.expos.length * d.taus.length * d.rises.length && new Set(r.rows.map((q) => `${q.expo}/${q.tau}/${q.rise}`)).size === r.rows.length && is(r.two, b.two) && is(r.three, b.three), D.verdict155(r));
} else console.log("  note  brain/lplc2DecayRun.json is not written yet, so its row is not run");

// 10. no export is left unnamed
const named = ["DECAY155", "stimulus155", "fly155", "samples155", "traces155", "miss155", "scan155", "arms155", "edges155", "word155", "verdict155", "report155"];
ok("10 every export of brain/lplc2Decay.mjs is named here", same(Object.keys(D).sort(), named.slice().sort()), `${named.length} exports`);

console.log(fails ? `lplc2Decay-selfcheck: ${fails} FAILED` : "lplc2Decay-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);

// SABOTAGED 2026-12-31 in a scratch worktree beside an UNBROKEN control (green), before the round was run: 31 ways, 31 red BY NAME.
//   the registration and the figure: a grid value dropped (1), 1.87 dropped (1), the bar raised (1, 7), the disc not kept to 6 s (3), the figure's order or times not checked (2b)
//   the sampling: one frame late (3b), the shift ignored (3b, 4b)
//   the calcium: frames with no maps not skipped in the leak or the rise (4), the rise ignored or with the decay's form (4), the peak taken from the hold too (4), the step left out (4), the exponent ignored (4)
//   the reading: every cell over the first one's peak, in the traces (4) and in the scan (4d); a silent cell let through, in each (4c); the scan's growing disc or its growths without the rise (4d); the mean of four misses (5)
//   the arms and words: the last of a tie, two constants allowed a rise, the exponent alone at any decay (6); an edge at one end only, a rise of 0 an edge (6b); the moved traces ignored (7);
//     the edge left out of the verdict, the held-out words swapped (7b); the report's circles from another field (8)
