// WebGLEngine/brain/lplc2Bend-selfcheck.mjs -- the gate of brain/lplc2Bend.mjs (Part 169: a recording that bends or a cell that tires, on the model's LPLC2 cells).
//
// It holds: the registered grids; a cell's total and its store against a slow way and a closed form; the readings in per cent, the curve on each cell and not on the mean; both scans against calcium stepped by hand, and
// with neither stage against Part 155's own scan bit for bit; the best rows, edges, the four things an arm must do, the choice; the verdict and the report; the committed run against itself; and that no export is unnamed.
//
// SABOTAGED in scratch worktrees (2026-12-31): 47 breaks of the library, 47 red by name on the first draft, four UNBROKEN controls green.
//   grids (3) -> 1; the total and the store: from the start, past the motion, empty frames, another cell's total, emptied before the output or by the frame, the refill's absence, end and unit, four refusals -> 2 to 2d;
//   the leak, the peak, a mute cell, one cell's peak for all, the shift, the curve on the mean, peaks unbent -> 3 to 3c; the scans: K unused, either side not tired, partials by their own totals, the arms' pairs, the
//   exponent, an unknown arm -> 4 to 4d; ties, mixed arms, edges, null -> 5 to 5c; the four demands and the choice (8) -> 5d, 5e.
"use strict";
import fs from "node:fs";
import * as B from "./lplc2Bend.mjs";
import * as D from "./lplc2Decay.mjs";
import * as G from "./lplc2Growth.mjs";
import * as L from "./lplc2Linger.mjs";
import * as O from "./lplc2Onset.mjs";
import * as U from "./lplc2Output.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), all = (a, b, e) => a.length === b.length && Array.from(a).every((x, i) => near(x, b[i], e)), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const r = B.BEND169, d = D.DECAY155, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), fly = D.fly155(read("klapoetke2017FigED4g.json")).traces, whole = L.whole167(read("klapoetke2017FigED4a.json"));

ok("1 the grids are Part 169's", r.Ks.length === 16 && r.Ks[0] === Infinity && near(r.Ks[1], 10 ** 3.5) && near(r.Ks[15], 1) && near(r.Ks[5] / r.Ks[6], 10 ** 0.25) && r.us.length === 14 && r.us[0] === 0 && near(r.us[1], 10 ** -1.5) && near(r.us[13], 10 ** 1.5) && same(r.refills, [1.25, 2.5, 5, 10]) && same(r.expos, [0.25, 0.3, 0.4, 0.5, 0.75, 1, 1.5, 2]) && r.taus === d.taus && r.clear === 1 && same(r.arms, ["BEND", "TIRE", "TIRE AND REFILL"]));

// 2. the store, on a small course: two cells, a frame with no maps, an output before the motion
const tiny = { n: 9, has: Uint8Array.from([1, 1, 1, 1, 0, 1, 1, 1, 1]), hold: [1, 3], last: 6, s: [Float64Array.from([0, 0, 2, 4, 9, 4, 1, 3, 0]), Float64Array.from([0, 1, 0, 2, 9, 0, 6, 0, 5])] }, tot = B.totals169(tiny, 0.1);
ok("2 a cell's total is its output over the motion alone, frames with no maps left out", all(tot, [0.9, 0.8]), tot.join(", "));
const byHand = (s, T, u, f) => { let R = 1; const out = []; for (let k = 0; k < 9; k++) { if (!tiny.has[k]) { out.push(0); continue; } out.push(s[k] * R); R *= Math.exp((-u * s[k] * 0.1) / T); if (f) R = 1 - (1 - R) * Math.exp(-0.1 / f); } return out; }, t1 = B.tire169(tiny, 1.5, tot, null, 0.1), t2 = B.tire169(tiny, 1.5, tot, 0.4, 0.1);
ok("2b the output is the drive times what is left, the store falls after it by its share of the cell's own total, and refills if it does", [0, 1].every((i) => all(t1.s[i], byHand(tiny.s[i], tot[i], 1.5, null), 1e-12) && all(t2.s[i], byHand(tiny.s[i], tot[i], 1.5, 0.4), 1e-12)) && !all(t1.s[0], t2.s[0], 1e-3) && t1.has === tiny.has && t1.last === 6 && t1.hold === tiny.hold);
const flat = { n: 1001, has: new Uint8Array(1001).fill(1), hold: [0, 1], last: 1000, s: [new Float64Array(1001).fill(7)] }, spent = B.tire169(flat, 1, B.totals169(flat));
ok("2c a use of 1 leaves e^-1 of a steady cell's output at the growth's end, whatever its size", near(spent.s[0][1000] / 7, Math.exp(-1), 1e-9), (spent.s[0][1000] / 7).toFixed(4));
ok("2d no use is the course itself; a negative use, a missing total and an empty one are refused", B.tire169(tiny, 0, tot) === tiny && refuses(() => B.tire169(tiny, -1, tot), /a use of 0/) && refuses(() => B.tire169(tiny, 1, [1]), /one total a cell/) && refuses(() => B.tire169(tiny, 1, [1, 0]), /nothing to its total/));

// 3. readings, on made courses as long as the real ones
const made = (name, f) => { const s = D.stimulus155(name), has = new Uint8Array(s.n).fill(1); for (const k of [0, 700, 2100, 2101]) has[k] = 0; return { n: s.n, has, hold: s.hold, last: s.last, s: [0, 1].map((i) => Float64Array.from({ length: s.n }, (_, k) => f(k - s.hold[1] + 1, i, s.last - s.hold[1] + 1))) }; };
const grow = made("grow", (j, i, m) => (j < 0 ? 0.3 * i : j <= m ? 2 + i + 1.5 * Math.sin(j / (300 + 90 * i)) : -1)), parts = O.STEPS151.map((n, g) => made(n, (j, i, m) => (j < 0 ? 0.1 * i : j <= m ? 1 + 0.4 * g + 0.7 * i * Math.cos(j / 200) : -0.5)));
const outs = (c, p) => c.s.map((s) => Float64Array.from(s, (x, k) => (c.has[k] ? G.out153(x, p) : 0))), slow = (y, c, tau) => { const out = new Float64Array(c.n); let ca = 0, top = 0; for (let k = 0; k < c.n; k++) { if (c.has[k]) { ca = ca * Math.exp(-0.001 / tau) + y[k] * 0.001; if (k >= c.hold[1]) top = Math.max(top, ca); } out[k] = ca; } return { out, top }; };
const pc = (p, tau, stage, cs, shift = 0) => { const gy = outs(grow, p), T = gy.map((y) => { let a = 0; for (let k = grow.hold[1]; k <= grow.last; k++) a += y[k] * 0.001; return a; }), go = (c) => outs(c, p).map((y, i) => (stage ? tiredSlow(y, c, stage.u / T[i], stage.refill) : y)), tops = go(grow).map((y) => slow(y, grow, tau).top); return cs.map((c) => { const at = D.samples155(c, shift), ys = go(c); return ys.map((y, i) => { const m = slow(y, c, tau).out; return at.map((k) => (100 * m[k]) / tops[i]); }); }); };
const tiredSlow = (y, c, use, refill) => { let R = 1; return y.map((x, k) => { if (!c.has[k]) return 0; const o = x * R; R *= Math.exp(-use * x * 0.001); if (refill) R = 1 - (1 - R) * Math.exp(-0.001 / refill); return o; }); };
const g5 = L.course167(grow, 0.5, 0), p5 = parts.map((c) => L.course167(c, 0.5, 0)), per = B.percents169(g5, p5, 1.6), hand = pc(0.5, 1.6, null, parts);
ok("3 every cell's reading is its calcium over its own peak to the growing disc", per.length === 4 && per.every((c, g) => c.length === 2 && c.every((x, i) => all(x, hand[g][i], 1e-9))) && !all(per[0][0], per[0][1], 1e-2) && all(B.percents169(g5, p5, 1.6, { shiftS: 0.132 })[1][0], pc(0.5, 1.6, null, parts, 0.132)[1][0], 1e-9) && refuses(() => B.percents169({ ...g5, s: [g5.s[0], new Float64Array(g5.n)] }, p5, 1), /1 of 2 cells/));
const bent = B.mean169(per, 40), eachBent = per.map((c) => Array.from(c[0], (_, q) => (c[0][q] * 140) / (c[0][q] + 40) / 2 + (c[1][q] * 140) / (c[1][q] + 40) / 2));
ok("3b the curve is on each cell, before the mean; with none it is the mean", bent.every((t, g) => all(t, eachBent[g], 1e-9)) && B.mean169(per)[2].every((x, q) => near(x, (per[2][0][q] + per[2][1][q]) / 2, 1e-12)) && !near(bent[1][4], U.bend165(B.mean169(per)[1][4], 40), 1e-6));
ok("3c peaks go through the same curve, and with none are percent151's to the bit", near(B.peaksIn169([1, 3], [2, 4], 50), (75 + (75 * 150) / 125) / 2) && B.peaksIn169([0.3, 0.7], [1.1, 0.9]) === O.percent151([0.3, 0.7], [1.1, 0.9]) && refuses(() => B.peaksIn169([1], [0]), /does not answer/));

// 4. the scans
const small = { ...r, Ks: [Infinity, 100, 5], us: [0, 1, 8], refills: [0.5, 3], taus: [0.8, 1.87] }, missOf = (perCells, K = Infinity) => D.miss155(perCells.map((c) => c[0].map((_, q) => (U.bend165(c[0][q], K) + U.bend165(c[1][q], K)) / 2)), fly).miss, sb = B.scan169(grow, parts, fly, 0.5, "BEND", { r: small }), st = B.scan169(grow, parts, fly, 0.5, "TIRE", { r: small }), sr = B.scan169(grow, parts, fly, 0.5, "TIRE AND REFILL", { r: small }), old = D.scan155(grow, parts, fly, 0.5, { d: { ...d, taus: small.taus, rises: [0] } }).map((x) => x.miss);
ok("4 BEND's rows are the slow way's misses, K outside and the decay inside", sb.map((x) => `${x.arm} ${x.expo} ${x.K} ${x.tau}`).join() === [Infinity, 100, 5].flatMap((K) => [0.8, 1.87].map((t) => `BEND 0.5 ${K} ${t}`)).join() && sb.every((x) => near(x.miss, missOf(pc(0.5, x.tau, null, parts), x.K))) && new Set(sb.map((x) => x.miss)).size === 6, sb.map((x) => x.miss.toFixed(2)).join(", "));
ok("4b TIRE's are, with no refill, every course emptied by the growing disc's totals, that disc too", st.map((x) => `${x.arm} ${x.u} ${x.refill} ${x.tau}`).join() === [0, 1, 8].flatMap((u) => [0.8, 1.87].map((t) => `TIRE ${u} null ${t}`)).join() && st.every((x) => near(x.miss, missOf(pc(0.5, x.tau, x, parts)))) && new Set(st.map((x) => x.miss)).size === 6, st.map((x) => x.miss.toFixed(2)).join(", "));
ok("4c TIRE AND REFILL's are, at every use above 0 and every refill", sr.map((x) => `${x.arm} ${x.u} ${x.refill} ${x.tau}`).join() === [1, 8].flatMap((u) => [0.5, 3].flatMap((f) => [0.8, 1.87].map((t) => `TIRE AND REFILL ${u} ${f} ${t}`))).join() && sr.every((x) => near(x.miss, missOf(pc(0.5, x.tau, x, parts)))) && new Set(sr.map((x) => x.miss)).size === 8);
ok("4d with neither stage both are Part 155's scan, bit for bit; an unknown arm is refused", same(sb.slice(0, 2).map((x) => x.miss), old) && same(st.slice(0, 2).map((x) => x.miss), old) && refuses(() => B.scan169(grow, parts, fly, 1, "OTHER"), /the arms are/));

// 5. rows, edges, the choice
const row = (arm, expo, c, tau, miss) => ({ arm, expo, ...(arm === "BEND" ? { K: c } : { u: c, refill: arm === "TIRE" ? null : 5 }), tau, miss }), rows = [row("TIRE", 0.25, 0, 2.5, 8.2), row("TIRE", 0.5, 0, 2.9, 8.1), row("TIRE", 0.5, 2, 1.4, 6), row("TIRE", 1, 2, 1.4, 6), row("BEND", 0.5, 30, 1.2, 4), row("BEND", 0.5, Infinity, 2.9, 8.1), row("TIRE AND REFILL", 0.4, 3, 1.5, 5)], best = B.best169(rows);
ok("5 each arm's best is its own least, the first of a tie, and the one without has no use", best.without === rows[1] && best.TIRE === rows[2] && best.BEND === rows[4] && best["TIRE AND REFILL"] === rows[6] && refuses(() => B.best169(rows.slice(0, 4)), /no rows/));
const E = (x) => B.edges169(x).join();
ok("5b the edges: the last K and use, the refill's two ends, the exponent 0.25, the decay's two ends; what the model has is none", E(row("BEND", 2, r.Ks[15], 1, 0)) === "K" && E(row("BEND", 2, Infinity, 1, 0)) === "" && E(row("TIRE", 0.25, r.us[13], 3, 0)) === "u,exponent,decay" && E(row("TIRE", 2, 0, 0.5, 0)) === "decay" && E({ ...row("TIRE AND REFILL", 1, 1, 1, 0), refill: 10 }) === "refill" && E({ ...row("TIRE AND REFILL", 1, 1, 1, 0), refill: 1.25 }) === "refill" && E(row("TIRE AND REFILL", 1, 1, 1, 0)) === "");
ok("5c a file's K of null is no bend, and nothing else is touched", B.revive169({ K: null, u: 1 }).K === Infinity && B.revive169({ K: 4 }).K === 4 && !("K" in B.revive169({ u: 0 })));
const X = (fit, wh, sil = "KEPT", tim = "KEPT") => ({ misses: [fit, fit, fit], whole: [wh, wh, wh], silence: sil, timing: { word: tim } }), H = B.holds169(X(5, 7.5)), no = X(9, 9, "LOST", "LOST"), ch = (a, b, c) => B.choose169({ BEND: a, TIRE: b, "TIRE AND REFILL": c });
ok("5d an arm must fit, foretell the whole, keep the silence and keep the timing", Object.values(H).join() === "true,true,true,true" && Object.values(B.holds169(no)).join() === "false,false,false,false" && B.holds169({ ...X(4, 4), misses: [4, 4, 6] }).fits === false && B.holds169({ ...X(4, 4), whole: [4, 4, 8] }).whole === false && B.holds169(X(4, 4, "LOST")).silence === false && B.holds169(X(4, 4, "KEPT", "LOST")).timing === false);
ok("5e the choice: the one that stands; of BEND and TIRE the smaller sum by more than 1; the refill only alone; or none and who failed the fewest", ch(X(4, 6), no, X(1, 1)) === "BEND STANDS" && ch(no, X(4, 6), X(1, 1)) === "TIRE STANDS" && ch(no, no, X(4, 6)) === "TIRE AND REFILL STANDS" && ch(X(4, 6), X(4, 7.1), no) === "BEND STANDS, THE BETTER OF TWO" && ch(X(4, 7), X(3, 5), no) === "TIRE STANDS, THE BETTER OF TWO" && ch(X(4, 6), X(4, 7), no) === "UNDECIDED: BEND AND TIRE STAND"
    && ch(X(4, 9), X(9, 4), no) === "NONE STANDS (fewest of the four failed: BEND and TIRE, 1)" && ch(no, X(4, 9, "LOST"), no) === "NONE STANDS (fewest of the four failed: TIRE, 2)");

// 6. the verdict and the report
const full = (x, wh, sil, tim) => ({ ...x, misses: [x.miss, x.miss + 0.1, x.miss + 0.2], each: [1, 2, 3, 4], traces: fly, whole: [wh, wh, wh], wholeTrace: whole.pct, silent: Object.fromEntries(O.SILENT151.map((s, i) => [s, i / 10])), silence: sil, timing: { times: [-0.001, -0.02, -0.06, -0.16], miss: 0.009, without: 0.004, word: tim }, circlesPct: [0.1, 0.2, 0.3, 0.4], circles: "STILL EMPTY" });
const run = { counted: 2, checked: "x", without: rows[0], rows, arms: { BEND: full(rows[4], 6, "LOST", "KEPT"), TIRE: full(rows[2], 8, "KEPT", "LOST"), "TIRE AND REFILL": full(rows[6], 5, "KEPT", "LOST") } }, v = B.verdict169(run), lines = B.report169(JSON.parse(JSON.stringify(run)), whole);
ok("6 the verdict is in the registration's words", v === "BEND OR TIRE: BEND K 30, p 0.5, decay 1.2 s FITS (miss 4.00, 8.20 without); TIRE u 2, p 0.5, decay 1.4 s DOES NOT FIT (miss 6.00, 8.20 without); TIRE AND REFILL u 3, refill 5 s, p 0.4, decay 1.5 s NOT SETTLED (miss 5.00, 8.20 without); WHOLE FORETOLD (6.00) | NOT FORETOLD (8.00) | FORETOLD (5.00); SILENCE LOST | KEPT | KEPT; TIMING KEPT | LOST | LOST; CIRCLES STILL EMPTY | STILL EMPTY | STILL EMPTY; NONE STANDS (fewest of the four failed: BEND, 1)", v.slice(0, 70));
ok("6b the report gives each arm with what was held out, each exponent's best and the verdict, from a file as written", lines.length === 3 + 9 + 8 + 1 && /peak 94.0 % at 2.00 s/.test(lines[1]) && /^BEND: K 30, p 0.5, decay 1.2 s: miss 4.00, 4.10, 4.20; by growth 1.00/.test(lines[3]) && /^TIRE AND REFILL: u 3, refill 5 s/.test(lines[9]) && /looms -1.0, -20.0, -60.0, -160.0 ms \(miss 9.00 against 4.00\)/.test(lines[5]) && lines[15] === "  p 0.5: BEND 4.00 (K 30, 1.2 s); TIRE 6.00 (u 2, 1.4 s); TIRE AND REFILL -" && lines[20] === `VERDICT: ${v}`, String(lines.length));

// 7. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2BendRun.json", import.meta.url))) {
    const x = read("lplc2BendRun.json"), back = x.rows.map(B.revive169), was = read("lplc2DecayRun.json").rows.filter((q) => q.rise === 0), b = B.best169(back), n = r.expos.length * r.taus.length;
    ok("7 the committed run: every setting once, those with neither stage Part 155's, each arm the best of its rows with its own trace's miss", back.length === n * (16 + 14 + 52) && new Set(back.map((q) => [q.arm, q.expo, q.K, q.u, q.refill, q.tau].join())).size === back.length && [back.filter((q) => q.K === Infinity), back.filter((q) => q.u === 0)].every((o) => o.length === n && o.every((q) => was.find((w) => w.expo === q.expo && w.tau === q.tau).miss === q.miss))
        && r.arms.every((k) => x.arms[k].misses[0] === b[k].miss && x.arms[k].tau === b[k].tau && D.miss155(x.arms[k].traces, fly).miss === b[k].miss && L.rms167(x.arms[k].wholeTrace, whole.pct) === x.arms[k].whole[0]) && x.without.miss === b.without.miss);
} else console.log("  note  brain/lplc2BendRun.json is not written yet, so its row is not run");

const named = ["BEND169", "totals169", "tire169", "percents169", "mean169", "peaksIn169", "scan169", "best169", "edges169", "revive169", "holds169", "choose169", "verdict169", "report169"];
ok("8 every export of brain/lplc2Bend.mjs is named here", same(Object.keys(B).sort(), named.slice().sort()), `${named.length} exports`);

console.log(fails ? `lplc2Bend-selfcheck: ${fails} FAILED` : "lplc2Bend-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
