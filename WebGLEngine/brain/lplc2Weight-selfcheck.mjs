// WebGLEngine/brain/lplc2Weight-selfcheck.mjs -- the gate of brain/lplc2Weight.mjs (Part 161: how the model's LPLC2 cells weigh their fields).
//
// It holds: the registered constants; a cell's sites in degrees about its centre; the measured, flat and falling weights and what they add up to; that weights of 1 give Part 153's walk bit for bit and
// other weights the sums a slow reading gives; the scan, the arms, the finer distances and the edges; the shares by distance; the verdict and the report; the committed run against itself; and that no
// export is left unnamed. The eye map is not here (GPL-3, kept outside), so the command checks the cells' geometry itself.
//
// SABOTAGED in a scratch worktree: the log is at the foot of this file.
"use strict";
import fs from "node:fs";
import * as V from "./lplc2Weight.mjs";
import * as C from "./lplc2Calcium.mjs";
import * as D from "./lplc2Decay.mjs";
import * as G from "./lplc2Growth.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } }, total = (w) => w.reduce((s, x) => s + x, 0);
const r = V.WEIGHT161, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), fly = D.fly155(read("klapoetke2017FigED4g.json")), figure = read("klapoetke2017FigED4.json"), N = P.POP.window, W2 = (N - 1) / 2, px = (x, y) => (y + W2) * N + x + W2, rad = (i) => Math.hypot((i % N) - W2, Math.floor(i / N) - W2);

ok("1 the constants are Part 161's", r.spread === 2.4 && r.ds.length === 11 && r.ds[0] === 80 && near(r.ds[2], 40) && near(r.ds[10], 2.5) && r.between === 3 && same(r.expos, [0.5, 0.75, 1, 1.5, 2]) && r.taus === D.DECAY155.taus && r.middle === 10 && r.moreCentral === 1.5 && r.gs.length === 13 && r.passes === 2 && r.bandPasses === 1, `measured and ${r.ds.length} distances x ${r.expos.length} x ${r.taus.length}`);

// 2. sites about a centre at azimuth 40, elevation 20 (the stored frame has +y to the left)
const rd = Math.PI / 180, dir = (az, el) => { const a = az * rd, e = el * rd; return [Math.cos(e) * Math.cos(a), -Math.cos(e) * Math.sin(a), Math.sin(e)]; }, places = { "0,0": [40, 20], "1,0": [40, 28], "-1,0": [40, 12], "0,1": [40 + 6 / Math.cos(20 * rd), 20], "0,-1": [40 - 6 / Math.cos(20 * rd), 20] }, dirOf = (x, y) => ({ dir: dir(...places[`${x},${y}`]), inside: true });
const counts = [[1, 1, 0, 5], [1, -1, 0, 5], [2, 0, 1, 7], [3, 0, -1, 7], [4, 0, 0, 40]], sites = V.sites161(counts, dirOf);
ok("2 a site 8 degrees above the centre lies 8 north, one to the right lies east, each with its count and layer", near(sites[1][0].n, 8, 0.02) && Math.abs(sites[1][0].e) < 1e-9 && near(sites[1][1].n, -8, 0.02) && near(sites[2][0].e, 6, 0.02) && near(sites[3][0].e, -6, 0.02) && sites[2][0].count === 7 && sites[4].length === 1 && Math.hypot(sites[4][0].e, sites[4][0].n) < 0.1 && refuses(() => V.sites161([], dirOf), /no sites/), `${sites[1][0].n.toFixed(3)} north, ${sites[2][0].e.toFixed(3)} east`);
const two = V.sites161([[1, 0, 1, 1], [1, 0, -1, 1]], dirOf)[1], gap = Math.acos(dir(...places["0,1"]).reduce((s, v, i) => s + v * dir(...places["0,-1"])[i], 0)) / rd;
const heavy = V.sites161([[1, 0, 1, 3], [1, 0, -1, 1]], dirOf)[1];
ok("2b the distances are angles, not chords, from the centre by COUNT", near(-heavy[1].e / heavy[0].e, 3, 0.02) && near(two[0].e - two[1].e, gap, 1e-9) && near(Math.hypot(two[0].e, two[0].n), gap / 2, 1e-9));

// 3. weights
const one = V.measured161([{ e: 10, n: -5, count: 3 }], 700), both = V.measured161([{ e: 10, n: -5, count: 3 }, { e: -20, n: 0, count: 1 }], 700), at = (w, x, y) => w[(Math.round(y + W2 - 0.5) + 0) * N + Math.round(x + W2 - 0.5)];
const mx = one.indexOf(Math.max(...one)), centroid = [0, 1].map((a) => one.reduce((s, v, i) => s + v * ((a ? Math.floor(i / N) : i % N) - W2), 0) / 700);
ok("3 a measured sub-field is a Gaussian of 2.4 degrees at each site, x east and y north, by its count, adding up to the pixels it is given", near(total(one), 700) && near(centroid[0], 10, 1e-6) && near(centroid[1], -5, 1e-6) && near(one.reduce((s, v, i) => s + v * ((i % N) - W2 - 10) ** 2, 0) / 700, 2.4 ** 2, 1e-3) && near(total(both), 700) && near(both[mx] / at(both, -20, 0), 3, 0.05) && refuses(() => V.measured161([], 700), /no weight/), `centre ${centroid.map((x) => x.toFixed(2)).join(", ")}`);
const W = 100, cells = [O.compile151(P.cellOptionsWith({}), 0, 0, W), O.compile151(P.cellOptionsWith({}), 4, -3, W)], flat = V.flat161(cells[0]), opts = P.cellOptionsWith({});
ok("3b flat161 is the cell's four discs, one weight of 1 a pixel, in the arms' order", flat.length === 4 && ["+x", "-x", "+y", "-y"].every((a, b) => total(flat[b]) === opts.M[a].length && opts.M[a].every((i) => flat[b][i] === 1)));
const fell = V.falling161(flat, 8), i1 = opts.M["+x"][40], i2 = opts.M["+x"][400];
ok("3c a falling weight is exp(-r / d) from the CELL's centre inside the disc and nothing outside, adding up to the disc; without end it is the disc to the bit", fell.every((f, b) => near(total(f), total(flat[b])) && f.every((x, i) => (x > 0) === (flat[b][i] > 0))) && near(fell[0][i1] / fell[0][i2], Math.exp((rad(i2) - rad(i1)) / 8)) && rad(i1) !== rad(i2) && V.falling161(flat, Infinity).every((f, b) => same(f, flat[b])) && refuses(() => V.falling161(flat, 0), /above 0/));
const sitesBy = { 1: [{ e: 0, n: 0, count: 1 }], 2: [{ e: 9, n: 0, count: 1 }], 3: [{ e: 0, n: 9, count: 1 }], 4: [{ e: 0, n: -9, count: 1 }] }, own = V.cellWeights161(flat, sitesBy, { "+x": 2, "-x": 1, "+y": 3, "-y": 4 }, { 1: true, 2: true, 3: false, 4: true });
ok("3d each arm takes its own layer's sites and its own disc's total, and an unused layer keeps the disc", own[2] === flat[2] && same(own[0], V.measured161(sitesBy[2], total(flat[0]))) && same(own[1], V.measured161(sitesBy[1], total(flat[1]))) && same(own[3], V.measured161(sitesBy[4], total(flat[3]))));

// 4. walks
const whole = O.stimulus151("grow", { W, holdS: 0.02, afterS: 0.01 }), stim = { ...whole, n: 320, last: 310 }, eq = (a, b) => a.n === b.n && a.last === b.last && same(a.hold, b.hold) && same(a.has, b.has) && a.s.every((s, i) => same(s, b.s[i])), dress = (f) => cells.map((c) => V.weighted161(c, f(V.flat161(c))));
const was = G.course153(stim, cells, { W }), ones = dress((f) => f);
ok("4 weights of 1 give course153 bit for bit, and with each form of a response", eq(V.course161(stim, ones, { W }), was) && ["edge", "area"].every((form) => eq(V.course161(stim, ones, { W, form, g: 0.01, upTo: "hold" }), G.course153(stim, cells, { W, form, g: 0.01, upTo: "hold" }))) && Math.max(...was.s[0]) > 0, `largest sum ${Math.max(...was.s[0]).toFixed(0)}`);
// a slow reading of one frame: random weights over random maps
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, n = W * W, maps = { dh: Float64Array.from({ length: n }, () => rnd() - 0.5), dv: Float64Array.from({ length: n }, () => rnd() - 0.5), q: Float64Array.from({ length: n }, () => rnd()) }, wild = flat.map((_, b) => Float64Array.from({ length: N * N }, (_, i) => (rnd() < 0.3 ? rnd() * (b + 1) : 0)));
const c1 = V.weighted161(cells[1], wild), m0 = O.prepare151(maps, W), mq = O.prepare151(maps, W, { form: "area", g: 0.3 }), bare = { ...cells[1], own: cells[1].own.map((k) => k & 240) }; const slowDrive = (m) => { let s = 0, Q = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const p = y * N + x, i = (cells[1].py0 + y) * W + cells[1].px0 + x; s += (wild[0][p] - wild[1][p]) * m.ax[i] + (wild[2][p] - wild[3][p]) * m.ay[i]; Q += maps.q[i] * (wild[0][p] + wild[1][p] + wild[2][p] + wild[3][p]); } return [s, Q]; };
ok("4b any weights: the drive is each arm's weighted sum with its sign, wherever they lie, the response is read through the same weights, and the inhibitions are the cell's own", near(V.sum161(c1, m0, W), O.sum151(bare, m0, W) + slowDrive(m0)[0]) && near(V.sum161(c1, mq, W), O.sum151(bare, m0, W) + slowDrive(m0)[0] + 0.3 * slowDrive(m0)[1]) && c1.own.every((k, i) => (k & 240) === (cells[1].own[i] & 240) && [0, 1, 2, 3].every((b) => ((k >> b) & 1) === (wild[b][i] > 0 ? 1 : 0))), V.sum161(c1, m0, W).toFixed(3));
const sizes = [0, 0, 8, 8, 9, 10, 11, 12, 13, 14, 14, 14], tl = { n: sizes.length, theta: (t) => sizes[t], hold: [0, 0], last: 11 }, drawn = [], early = dress((f) => V.falling161(f, 5)), small = V.course161(tl, early, { W, frameOf: (t) => { drawn.push(t); return P.discFrame(sizes[t], W); } }), before = G.course153(tl, cells, { W, frameOf: (t) => P.discFrame(sizes[t], W) });
ok("4c a frame is drawn only when the size changes, and a weight on the middle makes a small disc's answer larger", drawn.length === 8 && Math.max(...small.s[0]) > 1.5 * Math.max(...before.s[0]), `${(Math.max(...small.s[0]) / Math.max(...before.s[0])).toFixed(2)} times`);

// 5. the scan, on courses built by hand
const made = (s, f) => { const has = new Uint8Array(s.n).fill(1); has[0] = 0; const m = s.last - s.hold[1] + 1; return { n: s.n, has, hold: s.hold, last: s.last, s: [0, 1].map((i) => Float64Array.from({ length: s.n }, (_, t) => f(t - s.hold[1] + 1, i, m))) }; };
const grow = made(O.stimulus151("grow"), (j, i, m) => (j > 0 && j <= m ? 2 + i + Math.sin(j / 300) : -1)), parts = O.STEPS151.map((s, g) => made(D.stimulus155(s), (j, i, m) => (j > 0 && j <= m ? 1 + g + i : -0.5))), few = { ...r, taus: [0.8, 1.87, 3] }, rows = V.scan161(grow, parts, fly.traces, 7, few), mute = { ...grow, s: [grow.s[0], new Float64Array(grow.n).fill(-1)] }; let dead = []; try { dead = V.scan161(mute, parts, fly.traces, 7, few); } catch { /* a refusal is a red here, not a crash */ }
ok("5 scan161 is Part 155's miss at every exponent and decay, no rise, with its distance; a weight that silences a cell has no miss", rows.length === 15 && rows.every((x) => x.d === 7 && !("rise" in x)) && r.expos.every((e) => D.scan155(grow, parts, fly.traces, e).filter((x) => x.rise === 0 && few.taus.includes(x.tau)).every((x) => rows.find((q) => q.expo === e && q.tau === x.tau).miss === x.miss)) && dead.length === 15 && dead.every((x) => x.miss === null && x.d === 7) && new Set(dead.map((x) => `${x.expo}/${x.tau}`)).size === 15);

// 6. the arms, the finer distances, the edges
const R = (d, expo, tau, miss) => ({ d, expo, tau, miss }), list = [R(null, 2, 1, 8), R(null, 0.5, 1, 2), R(40, 2, 1, 9), R(80, 2, 1.1, 9), R(20, 2, 1, 12), R(20, 0.5, 1, null), R(40, 1, 1, 7), R(80, 0.5, 1, 7.5)], best = V.arms161(list);
ok("6 MEASURED is the synapses' best at the square, ONE WEIGHT the distances', the last any exponent of a distance; a tie to the larger distance, a silenced setting never", best.measured.miss === 8 && best.weight.d === 80 && best.exponent.miss === 7 && best.exponent.d === 40);
ok("6b the finer distances lie three to a side, the synapses' row left out", V.next161(list, best.exponent).length === 6 && V.next161(list, best.weight).length === 3 && V.next161(list, best.weight).every((d) => d > 40 && d < 80) && V.next161(list, { d: 20 }).length === 3 && near(V.next161(list, best.exponent)[1], Math.sqrt(800)));
ok("6c the edges are named, and MEASURED has no distance to be at one", same(V.edges161(R(80, 0.5, 0.5)), ["d", "exponent", "decay"]) && same(V.edges161(R(r.ds[10], 2, 1)), ["d"]) && same(V.edges161(R(null, 2, 3)), ["decay"]) && same(V.edges161(R(40, 1, 1)), []));

// 7. the shares
const dot = (x, y, v) => { const w = new Float64Array(N * N); w[px(x, y)] = v; return w; }, none = new Float64Array(N * N), sh = V.shares161([[dot(3.5, 0.5, 3), dot(12.5, 0.5, 1), none, none], [dot(0.5, 9.5, 1), dot(0.5, 20.5, 1), none, none]]);
ok("7 the shares are each cell's weight by its distance from the centre, averaged over cells", near(sh.middle, (0.75 + 0.5) / 2) && near(sh.rings[0], 0.375) && near(sh.rings[1], 0.25) && near(sh.rings[2], 0.125) && near(sh.rings[4], 0.25) && near(total(sh.rings), 1) && V.shares161([flat]).middle < V.shares161([fell]).middle);
ok("7b a weight is more central than the synapses past 1.5 times their share, not at it", !V.isMoreCentral161(0.3, 0.2) && V.isMoreCentral161(0.301, 0.2) && !V.isMoreCentral161(0.1, 0.2));

// 8. the verdict and the report
const heard = (w) => ({ times: [-0.001, -0.02, -0.07, -0.17], timingMiss: 0.002, timingWithout: 0.003, timing: w }), silent = { b: 1, d: 2, e: 3, g: 4, i: 5 }, rings = [0.1, 0.2, 0.3, 0.2, 0.1, 0.05, 0.05, 0, 0];
const arm = (d, expo, tau, misses, middle, w, form, g, ring) => ({ d, expo, tau, misses, each: [1, 2, 3, 4], ends: [40, 80, 41, 2], middle, rings, silent, silence: w[0], ...heard(w[1]), form, forms: Object.fromEntries(O.ONSET151.forms.map((f) => [f, { g: f === form ? g : 7, edge: f === form && g > 5, silenced: f === form ? 0 : 3, circles: [1, 2, 3, 4], misses: f === form ? ring : [9, 9, 9, 9] }])), with: { silent, silence: w[2], growthsMiss: 5.1, growths: w[3], ...heard(w[4]), shares: [0, 0, 0.5, 1, 0, 0], share: w[5] } });
const run = { counted: 83, checked: "x", discsKept: 4, rows: list, flat: { middle: 0.15, rings }, measured: arm(null, 2, 1.5, [8, 8, 8], 0.2, ["KEPT", "LOST", "KEPT", "KEPT", "LOST", "TOO SMALL"], "edge", 0.5, [2, 2, 2, 2]), weight: arm(12.3456, 2, 1.2, [4, 4, 4.5], 0.25, ["KEPT", "KEPT", "LOST", "KEPT", "LOST", "MATCHES"], "edge", 0.0123, [0.8, 0.9, 0.7, 0.6]), exponent: arm(r.ds[10], 0.5, 1, [4.9, 5.5, 4.9], 0.5, ["LOST", "LOST", "KEPT", "LOST", "KEPT", "TOO LARGE"], "area", 10, [2, 2, 2, 2]) }, v = V.verdict161(run);
ok("8 the verdict is in the registration's words, MEASURED first", v === "WEIGHT: MEASURED decay 1.5 s DOES NOT FIT (miss 8.00); ONE WEIGHT d 12.3, decay 1.2 s FITS (miss 4.00); WITH AN EXPONENT d 2.5, p 0.5, decay 1 s NOT SETTLED (miss 4.90), AT THE EDGE: d and exponent, MORE CENTRAL THAN THE SYNAPSES; SILENCE KEPT | KEPT | LOST; TIMING LOST | KEPT | LOST; CIRCLES EDGE g 0.5 DOES NOT FIT (miss 2.00) | EDGE g 0.0123 FITS (miss 0.80) | AREA g 10 (AT THE EDGE) DOES NOT FIT (miss 2.00); WITH THE RESPONSE: SILENCE KEPT | LOST | KEPT; GROWTHS KEPT | KEPT | LOST; TIMING LOST | LOST | KEPT; SHARE TOO SMALL | MATCHES | TOO LARGE", v.slice(0, 60));
const lines = V.report161(run, figure);
ok("8b the report gives the weight by ring, each distance's best, the three arms with what was held out, and the verdict", lines.length === 20 && /4 sub-fields kept their disc/.test(lines[0]) && /the discs 10.0, 20.0, 30.0/.test(lines[1]) && /the discs 15.0; MEASURED 20.0; ONE WEIGHT 25.0; WITH AN EXPONENT 50.0/.test(lines[2]) && /measured: 8.00 \| 2.00; 80: 9.00 \| 7.50; 40: 9.00 \| 7.00; 20: 12.00 \| 12.00$/.test(lines[3]) && /^MEASURED: p 2, decay 1.5 s, miss 8.00/.test(lines[4]) && /^ONE WEIGHT: d 12.3, p 2/.test(lines[9]) && /3 strengths left a cell/.test(lines[7]) && lines[19] === `VERDICT: ${v}`);

// 2027-01-01 -- what is worked out here is compared with the run within 1 part in 1e9, no longer to the bit: Node 24 raises to a power with another last digit than the Node 22 that made the run (2 ** -4.5), and the publishing computer's 24.15 had this row red with nothing wrong. Numbers that come from the run alone are still compared exactly.
// SABOTAGED: a number of the stored run moved by 1e-7 to 1e-6, or a row taken out (eight, over the four gates mended so) -> each red, this row.
// 9. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2WeightRun.json", import.meta.url))) {
    const x = read("lplc2WeightRun.json"), b = V.arms161(x.rows), base = read("lplc2OnsetRun.json").without.silent, target = O.circles151(figure, { floor: false }), points = read("ache2019FigS3B.json").points.map((z) => z.lplc2ShareMv), quiet = (s, w) => O.readSilence151(s, base, figure).word === `SILENCE ${w}`, kept = (h) => (h.timingMiss <= h.timingWithout + 0.001 ? "KEPT" : "LOST") === h.timing;
    ok("9 the committed run holds the synapses and every registered distance, its arms are its rows' best, every word follows from its numbers, and it carries no angle of the eye map", x.counted === 83 && [null, ...r.ds].every((d) => x.rows.filter((q) => (d === null ? q.d === null : q.d !== null && near(q.d, d))).length === 135) && new Set(x.rows.map((q) => `${q.d}/${q.expo}/${q.tau}`)).size === x.rows.length && !/"(dir|az|el|azimuth|elevation|sites|columns)"/.test(JSON.stringify(x)) && ["measured", "weight", "exponent"].every((k) => { const a = x[k]; return ["d", "expo", "tau"].every((q) => a[q] === b[k][q]) && a.misses[0] === b[k].miss
        && quiet(a.silent, a.silence) && kept(a) && quiet(a.with.silent, a.with.silence) && kept(a.with) && C.readGrowths157(a.with.growthsMiss, a.misses[0]) === a.with.growths && O.readShare151(a.with.shares, points).word === a.with.share && a.form === O.better151({ edge: a.forms.edge.misses[0], area: a.forms.area.misses[0] }) && O.ONSET151.forms.every((f) => near(O.readFit151(a.forms[f].circles, target).miss, a.forms[f].misses[0])); }), V.verdict161(x));
} else console.log("  note  brain/lplc2WeightRun.json is not written yet, so its row is not run");

const named = ["WEIGHT161", "sites161", "measured161", "flat161", "falling161", "cellWeights161", "weighted161", "sum161", "course161", "scan161", "arms161", "next161", "edges161", "shares161", "isMoreCentral161", "verdict161", "report161"];
ok("10 every export of brain/lplc2Weight.mjs is named here", same(Object.keys(V).sort(), named.slice().sort()), `${named.length} exports`);

console.log(fails ? `lplc2Weight-selfcheck: ${fails} FAILED` : "lplc2Weight-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);

// SABOTAGED 2026-12-31 in scratch worktrees beside UNBROKEN controls (green), before the round was run: 44 ways, 44 red BY NAME. Three got through the first draft: a silenced cell crashed the gate where it now goes red (5), the
// test's sites lay evenly about their centre, so a centre that ignored the counts passed (2b has uneven ones), and no row asked for the distances beside the smallest, where the synapses' row could slip in (6b).
//   the registration: the kernel, the distances, the synapses' share allowed (1)
//   the sites: left and right or north and east swapped, the counts lost (2); chords for angles, the centre not by count (2b)
//   the weights: the total not kept, an empty sub-field, upside down, sites counted once, the spread halved (3); the arms' bits out of order (3b); a distance of 0, rising outward, by the square (3c); unused layers measured, every
//   arm from one layer (3d)
//   the sums: the inhibitions' bits lost, the drive's old bits kept, an arm not weighted, two arms' weights swapped, the response not weighted, either inhibition left out (4b); the response not handed on (4); a frame drawn each time (4c)
//   the fit: a silenced cell's miss kept, a rise let in (5); silenced settings in the running, MEASURED or ONE WEIGHT given any exponent, a tie to the smaller distance (6); the synapses among the distances (6b); MEASURED at an edge (6c)
//   the shares: the middle twice as wide, not of the cell's own total, not averaged (7); at 1.5 times named (7b)
//   the words: the synapses' limit not named, the arms in another order, the looms read without the response (8); no verdict line (8b)
