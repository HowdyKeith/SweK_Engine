// WebGLEngine/brain/flySing.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySing-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 44 (79a8a7a76f).
//
// THE MALE SINGS BACK (stage 18). His song command, pIP10, is driven in Shiu's model on his whole nervous system, and the motor neurons a fly sings with are watched.
//   * THE CELLS (vendor/male-cns/song-circuit.json, tools/flySingCells.py): by the release's own names. The controls are 20 other commands with one cell a side and about as many output synapses.
//   * THE SONG (loudnessOf): how fast the four song motor neurons fire, smoothed over 10 ms, 1 at 100 Hz. A STAND-IN: no wing is modelled and no carrier is worked out.
//   * THE LISTENER (listen): stage 12b's ear (brain/flyDaySong.mjs), at 0.5 cm straight ahead, its cells driven by that loudness where 12b's were by a recording's pips.
//   * THE ROWS (score) are section 44.3's, worked out from the raw run.
// Pure: no node import, no DOM, no Math.random.
"use strict";
import { LIF_PARAMS, constantsOf, inputsOf, makeState, stepCpu, stepCpuActive, thresholdOf } from "./lifShiuWgsl.mjs";
import { TASTE, paramsOf, signOf } from "./flyTaste.mjs";
import { SONG, drivesOf } from "./flyDaySong.mjs";

const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i), mean = (l) => l.reduce((s, x) => s + x, 0) / l.length;
/** Section 44's fixed choices. */
export const SING = Object.freeze({ section: 44, registeredAt: "79a8a7a76f", file: "vendor/male-cns/song-circuit.json", run: "brain/flyDay-stage18.run.json",
    graph: "c3429a41188fc932a3e2efebb8081958ab9e23761654947dc267646bc69ec604", bodies: 166700, hz: 150, steps: 10000,
    counts: Object.freeze({ command: 2, pulser: 2, dpr1: 2, tn1a: 22, sine: 2, pulse: 2, wing: 67 }), controls: 20, full: 100, tauMs: 10, at: Object.freeze({ cm: 0.5, e: 0 }), earSeed: 1700000001, earStride: 7919,
    bars: Object.freeze({ fires: 5, runaway: 77453, above: 19, half: 0.5, songs: 8, beat: Object.freeze({ from: 200, to: 1000, lo: 10, hi: 100, in: Object.freeze([25, 35]), lines: 5, times: 3, smooth: 10 }) }),
    forecast: Object.freeze({ CELLS: 0.97, WIRED: 0.65, CALM: 0.80, MIDDLE: 0.75, SINE: 0.50, PULSE: 0.40, SPECIFIC: 0.50, "BY-TN1A": 0.50, BEAT: 0.07, HEARD: 0.45, TELLS: 0.40, CLAIM: 0.30 }) });
const arm = (name, drive, seeds, o = {}) => ({ name, drive, seeds: range(0, seeds), hz: SING.hz, times: 1, silence: [], ...o });
/** The arms in the run's order, given the controls' names. `drive` and `silence` name groups, or a control by its type; `times` multiplies the weight 1/k, and null is Shiu's own weight. */
export const armsOf = (controls) => [arm("COMMAND", ["command"], 10), arm("PULSER", ["pulser"], 10), arm("BOTH", ["command", "pulser"], 10), arm("COMMAND, TN1A silenced", ["command"], 10, { silence: ["tn1a"] }),
    arm("COMMAND, DPR1 silenced", ["command"], 10, { silence: ["dpr1"] }), ...controls.map((t) => arm(`control ${t}`, [`type ${t}`], 2)),
    ...[50, 100, 200].map((hz) => arm(`COMMAND at ${hz} Hz`, ["command"], 5, { hz })), ...[0.75, 1.25, 1.5].map((times) => arm(`COMMAND at x${times}`, ["command"], 5, { times })),
    arm("COMMAND unscaled", ["command"], 5, { times: null }), arm("DPR1", ["dpr1"], 5), arm("TN1A", ["tn1a"], 5)];

/** The file's groups as places in a net: { command, pulser, dpr1, tn1a, sine, pulse, wing, "type X" of every paired command }. A named cell that is not in the net: a throw. */
export function groupsOf(file, ids) {
    const at = new Map(Array.from(ids, (x, i) => [x, i])), place = (b) => { if (!at.has(b)) throw new Error(`flySing: body ${b} is not in the graph`); return at.get(b); }, g = { command: [], pulser: [], dpr1: [], tn1a: [], sine: [], pulse: [] };
    for (const [b, is] of file.song) g[is].push(place(b)); g.wing = file.wing.map(([b]) => place(b)); for (const [t, l, r] of file.commands) g[`type ${t}`] = [place(l), place(r)]; return g;
}
/** A cell's output synapses in the net. */
export const outOf = (net, i) => { let s = 0; for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) s += Math.abs(net.cnt[e]); return s; };
/** The controls: of the paired commands, neither cell inhibiting, the song's own two left out, the 20 nearest the song command in mean output synapses by ratio. [[type, mean output synapses]]. */
export function controlsOf(file, net, groups) {
    const size = (l) => mean(l.map((i) => outOf(net, i))), own = size(groups.command), far = (s) => (s > 0 ? Math.abs(Math.log(s / own)) : Infinity);
    return file.commands.filter(([t, , , a, b]) => t !== "pIP10" && t !== "pMP2" && signOf(a) > 0 && signOf(b) > 0).map(([t]) => [t, size(groups[`type ${t}`])]).sort((a, b) => far(a[1]) - far(b[1]) || (a[0] < b[0] ? -1 : 1)).slice(0, SING.controls);
}
/** Every cell's input synapses in the net. */
export function inputsTo(net) { const s = new Float64Array(net.n); for (let e = 0; e < net.E; e++) s[net.col[e]] += Math.abs(net.cnt[e]); return s; }
/** Section 31.2's two-step sum, with signs: over every cell x, w(from -> x) w(x -> to) / in(x). */
export function twoStep(net, from, to, into = inputsTo(net)) {
    const w = new Float64Array(net.n), end = new Uint8Array(net.n); for (const i of to) end[i] = 1; for (const i of from) for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) w[net.col[e]] += net.cnt[e];
    let s = 0; for (let x = 0; x < net.n; x++) if (w[x] !== 0) { let o = 0; for (let e = net.rowPtr[x]; e < net.rowPtr[x + 1]; e++) if (end[net.col[e]]) o += net.cnt[e]; s += w[x] * o / into[x]; } return s;
}
/** Synapses, with signs, straight from one group onto another. */
export function direct(net, from, to) { const end = new Uint8Array(net.n); for (const i of to) end[i] = 1; let s = 0; for (const i of from) for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) if (end[net.col[e]]) s += net.cnt[e]; return s; }

/** One second of his nervous system: { seed, spikes, fired, finite, counts { group: [each cell's spikes] }, song [the four song motor neurons' spike steps: sine's, then pulse's], wing [the wing cells' spikes in each ms] }. */
export function singTrial(net, groups, { drive, silence = [], hz, m }, seed, { steps = SING.steps } = {}) {
    const rate = new Float64Array(net.n), silenced = new Uint8Array(net.n), p = paramsOf(m), four = [...groups.sine, ...groups.pulse], who = new Int8Array(net.n).fill(-1), song = four.map(() => []), wing = new Array(Math.ceil(steps / 10)).fill(0);
    for (const g of drive) for (const i of groups[g]) rate[i] = hz; for (const g of silence) for (const i of groups[g]) silenced[i] = 1; for (const i of groups.wing) who[i] = 100; four.forEach((i, j) => { who[i] = j; });
    const st = makeState(net.n, TASTE.model.slots, p); st.spikes = { push([t, i]) { const x = who[i]; if (x < 0) return; if (x < 100) song[x].push(t); wing[t / 10 | 0]++; } };
    stepCpuActive(net, inputsOf(net.n, { rate, silenced }, p), st, steps, { seed, p }); let spikes = 0, fired = 0, finite = true;
    for (let i = 0; i < net.n; i++) { spikes += st.counts[i]; if (st.counts[i]) fired++; if (!Number.isFinite(st.v[i])) finite = false; }
    return { seed, spikes, fired, finite, counts: Object.fromEntries(["command", "pulser", "dpr1", "tn1a", "sine", "pulse", "wing"].map((g) => [g, groups[g].map((i) => st.counts[i])])), song, wing };
}
/** The song's loudness at each step, 0 to 1: the four cells' mean rate, each spike an exponential of 10 ms from its own step on, over 100 Hz. */
export function loudnessOf(song, steps = SING.steps) {
    const dt = LIF_PARAMS.dt_ms, add = 1000 / SING.tauMs / song.length, fade = Math.exp(-dt / SING.tauMs), at = new Uint8Array(steps), out = new Float64Array(steps); for (const l of song) for (const t of l) at[t]++;
    let r = 0; for (let t = 0; t < steps; t++) { r = r * fade + at[t] * add; out[t] = Math.min(1, r / SING.full); } return out;
}
/** Stage 12b's ear at 0.5 cm, straight ahead, hearing a loudness: { relay, gf, jo [the left antenna's cells, the right's] } spikes. `ear` is flyDaySong.modelOf(his ear's circuit). */
export function listen(ear, loud, seed) {
    const p = LIF_PARAMS, d = drivesOf(SING.at.cm, SING.at.e), rate = new Float64Array(ear.n), all = [...ear.drivenL, ...ear.drivenR]; for (const i of all) rate[i] = SONG.joHz;
    const inp = inputsOf(ear.n, { rate }, p), st = makeState(ear.n, constantsOf(p).L + 1, p); inp.thr.fill(0);
    for (let t = 0; t < loud.length; t++) { const a = loud[t], tL = a > 0 ? thresholdOf(SONG.joHz * d.L * a, p) : 0, tR = a > 0 ? thresholdOf(SONG.joHz * d.R * a, p) : 0; for (const i of ear.drivenL) inp.thr[i] = tL; for (const i of ear.drivenR) inp.thr[i] = tR; stepCpu(ear.net, inp, st, 1, { seed, p, rules: "brian2" }); }
    const sum = (g) => ["L", "R", "none"].reduce((s, k) => s + ear.cells[g][k].reduce((q, i) => q + st.counts[i], 0), 0); const jo = (l) => l.reduce((q, i) => q + st.counts[i], 0); return { relay: sum("relay"), gf: sum("gf"), jo: [jo(ear.drivenL), jo(ear.drivenR)] };
}
export const earSeedOf = (j) => SING.earSeed + SING.earStride * j;
/** The strongest rhythm of a train of 1 ms counts, first taken as a running mean of 10 ms (44.4: else a sharp pulse's second harmonic wins), between 10 and 100 Hz: { hz, times (its smoothed power over the band's median) }, or null of a silent train. */
export function beatOf(bins) {
    const B = SING.bars.beat, raw = bins.slice(B.from, B.to), x = raw.map((_, t) => { let s = 0; for (let q = Math.max(0, t - B.smooth + 1); q <= t; q++) s += raw[q]; return s / B.smooth; }), n = x.length, m = mean(x), h = B.lines >> 1; if (!(m > 0)) return null; const hzOf = (k) => k * 1000 / n;
    const power = (k) => { let c = 0, s = 0; for (let t = 0; t < n; t++) { const q = 2 * Math.PI * k * t / n; c += (x[t] - m) * Math.cos(q); s += (x[t] - m) * Math.sin(q); } return c * c + s * s; }, last = Math.floor(B.hi * n / 1000), P = range(0, last + h + 1).map((k) => (k ? power(k) : 0));
    const band = range(1, last + 1).filter((k) => hzOf(k) >= B.lo).map((k) => [hzOf(k), mean(P.slice(k - h, k + h + 1))]), sorted = band.map((b) => b[1]).sort((a, b) => a - b), q = sorted.length, median = (sorted[(q - 1) >> 1] + sorted[q >> 1]) / 2, top = band.reduce((a, b) => (b[1] > a[1] ? b : a));
    return { hz: top[0], times: median > 0 ? top[1] / median : Infinity };
}
export const beats = (b) => { const B = SING.bars.beat; return !!b && b.hz >= B.in[0] && b.hz <= B.in[1] && b.times >= B.times; };

/** An arm's numbers: { n, spikes, most, rate { group: Hz a cell }, songMn, relay (spikes a song), heard (songs in which the relay fired), beat (trials with it) }. */
export function statsOf(a, steps = SING.steps) {
    const s = steps * LIF_PARAMS.dt_ms / 1000, rate = Object.fromEntries(Object.keys(a.trials[0].counts).map((g) => [g, mean(a.trials.map((t) => mean(t.counts[g]))) / s]));
    return { n: a.trials.length, spikes: mean(a.trials.map((t) => t.spikes)), most: Math.max(...a.trials.map((t) => t.spikes)), rate, songMn: mean(a.trials.map((t) => mean([...t.counts.sine, ...t.counts.pulse]))) / s,
        relay: mean(a.trials.map((t) => t.heard.relay)), heard: a.trials.filter((t) => t.heard.relay > 0).length, beat: a.trials.filter((t) => beats(beatOf(t.wing))).length };
}
/** Section 44.3's rows from the raw run: { whole, rows { name: { held (null: not weighed), said, forecast } }, claim, stats }. */
export function score(run) {
    const B = SING.bars, rows = {}, put = (id, held, said) => { rows[id] = { held, said, forecast: SING.forecast[id] }; }, names = run.controls.map((c) => c.type), stats = Object.fromEntries(run.arms.map((a) => [a.name, statsOf(a)]));
    const want = armsOf(names), all = run.arms.length === want.length && want.every((w, i) => { const a = run.arms[i]; return a.name === w.name && a.trials.length === w.seeds.length && w.seeds.every((s, j) => a.trials[j].seed === s && a.trials[j].finite); });
    const counts = Object.entries(SING.counts).every(([g, n]) => run.cells[g] === n), whole = all && counts && names.length === SING.controls && new Set(names).size === names.length && run.graph === SING.graph && run.registeredAt === SING.registeredAt;
    const c = stats.COMMAND, cut = stats["COMMAND, TN1A silenced"], of = (f) => names.map((t) => f(stats[`control ${t}`])), above = (x, l) => l.filter((y) => x > y).length, hz = (x) => `${x.toFixed(1)} Hz`, top = (l) => Math.max(...l);
    put("CELLS", whole, `${run.arms.reduce((s, a) => s + a.trials.length, 0)} trials, the counts ${counts ? "as" : "NOT as"} registered`);
    const two = run.controls.map((x) => x.two), w = above(run.two.command, two); put("WIRED", w >= B.above, `${run.two.command.toFixed(1)}, above ${w} of ${names.length} controls (the highest ${top(two).toFixed(1)})`);
    put("CALM", c.most <= B.runaway, `the most ${c.most.toLocaleString("en-US")} spikes a trial, the mean ${Math.round(c.spikes).toLocaleString("en-US")}`);
    put("MIDDLE", c.rate.dpr1 >= B.fires && c.rate.tn1a >= B.fires, `dPR1 ${hz(c.rate.dpr1)}, TN1A ${hz(c.rate.tn1a)}`); put("SINE", c.rate.sine >= B.fires, `hg1 ${hz(c.rate.sine)}`); put("PULSE", c.rate.pulse >= B.fires, `ps1 ${hz(c.rate.pulse)}`);
    const mn = of((x) => x.songMn), s = above(c.songMn, mn); put("SPECIFIC", s >= B.above, `${hz(c.songMn)}, above ${s} of ${names.length} controls (the highest ${hz(top(mn))})`);
    put("BY-TN1A", rows.SINE.held ? cut.rate.sine <= B.half * c.rate.sine : null, `hg1 ${hz(cut.rate.sine)} with TN1A silenced`); put("BEAT", c.beat >= B.songs, `${c.beat} of ${c.n} trials`);
    put("HEARD", c.heard >= B.songs, `the relay fired in ${c.heard} of ${c.n} songs`); const r = of((x) => x.relay), h = above(c.relay, r); put("TELLS", h >= B.above, `${c.relay.toFixed(1)} spikes a song, above ${h} of ${names.length} controls (the highest ${top(r).toFixed(1)})`);
    const H = (k) => rows[k].held, mouth = H("SINE") || H("PULSE"); return { whole, rows, stats, claim: !whole || !H("CALM") ? "UNDECIDED" : !H("SPECIFIC") || !mouth ? "REFUTED" : H("HEARD") ? "SUPPORTED" : "UNDECIDED" };
}
/** The Brier score over the weighed rows and the claim (an UNDECIDED claim counts as not SUPPORTED). */
export function brierOf({ rows, claim }) { const l = Object.values(rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2); l.push((SING.forecast.CLAIM - (claim === "SUPPORTED" ? 1 : 0)) ** 2); return mean(l); }
