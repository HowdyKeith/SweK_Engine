// WebGLEngine/brain/flyTaste.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyTaste-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 31
// (committed at 364441271, before this file existed and before any of the male's taste cells was looked at).
//
// STAGE 19: SUGAR, BITTER AND THE PROBOSCIS ON THE MALE'S WIRING. Shiu et al. 2024's test, which rounds H142 to H168 ran here on FlyWire's female brain, on the male CNS release. Node only; pure: it reads no file.
//   TASTE, SOURCES                 section 31's fixed choices: the name rule's list, the groups, the scale's rule, the model, the bars, the forecasts, the files; and the six files 19a is made from
//   normName, listed, nameOf       31.2's name rule for one of his bodies: { is, clash }
//   signOf, sideKey                22.2's sign of a transmitter, and L, R or none
//   ARMS, paramsOf, trialOf        31.2's 24 arms, the model's constants at a weight, and one trial of one arm
//   graphOf, subNet                the extract's cached graph, and the part of it whose cells are kept
//   groupsOf, typesOf, pathsOf     his cells by group, each taste type's numbers, and his signed two-step sums worked again from the file's middle cells
//   hersOf, cellsOf                her cells by group from her annotations' text, and which cells an arm drives, silences and reads
//   rowsA, readingsA               19a's rows (null: NOT WEIGHED) and what each stands on
//   statsOf, rowsB, readingsB      an arm's rate and spikes, 19b's rows and what each stands on
//   brierOf                        31.4's score, a half at a time
//   fetchCheck, runCheck           FETCH (integrity), and what must hold of a run before a number of it is read, her check arm among it
// The two-step sum (31.2): the sum over every cell x of w(g → x) × w(x → G) / in(x), each w signed by its source, in(x) all of x's input synapses in that animal's graph.
// One of his synapses weighs 0.275 / k mV; the drive's kick stays 68.75 mV whatever the weight, so a driven cell of his fires as one of hers does.
"use strict";
import * as Ear from "./flyEar.mjs";
import * as F from "./flywireData.mjs";
import { LIF_PARAMS, inputsOf, makeState, stepCpuActive } from "./lifShiuWgsl.mjs";

const deep = (o) => { for (const v of Object.values(o)) if (v && typeof v === "object" && !Object.isFrozen(v)) deep(v); return Object.freeze(o); };

/** Section 31's fixed choices. */
export const TASTE = deep({
    registration: { note: "brain/FLY_DAY_DEMO_WIP.md", section: 31, registeredAt: "364441271" },
    round: "fly-day-stage19",
    name: "sugar, bitter and the proboscis on the male's wiring (fly day stage 19, section 31)",
    rules: {                                                                                                         // what the extract is told; it holds no rule of its own
        list: ["LB1A", "LB1B", "LB1C", "LB1D", "LB1E", "LB2A", "LB2B", "LB2C", "LB3A", "LB3B", "LB3C", "LB3D", "LB4A", "LB4B", "MN9", "CB0701", "CB0553"],
        same: { CB0701: "MN9" },                                                                                     // two names for one cell
        taste: ["LB1A", "LB1B", "LB1C", "LB1D", "LB1E", "LB2A", "LB2B", "LB2C", "LB3A", "LB3B", "LB3C", "LB3D", "LB4A", "LB4B"],
        sugar: ["LB3C"], bitter: ["LB1A", "LB1B", "LB1C", "LB1D"], mn9: "MN9", relay: "CB0553",
        mn9Superclass: "cb_motor", relaySuperclass: "cb_intrinsic", relayHers: "central", cord: "vnc_", inhibits: ["gaba", "glutamate"],
        scaleHers: "central", minInput: 100, minTypes: 500, top: 12,
    },
    groups: { SUGAR: ["LB3C"], BITTER: ["LB1A", "LB1B", "LB1C", "LB1D"], WATER: ["LB3A"], LB3B: ["LB3B"] },            // the driven groups; MN9 and RELAY are the ends
    namedASide: 3,
    scale: { lo: 1.5, hi: 3.0 },
    model: { steps: 10000, slots: 36, hz: 150 },
    bars: { drives: 20, silent: 2, holds: 0.8, samePair: 0.5, likeLo: 0.5, likeHi: 2, runaway: 5 },
    seeds: { main: 10, other: 5 },
    rows: { "19a": ["NAMED", "SCALE", "PATH-SUGAR", "PATH-BITTER"], "19b": ["CALM", "DRIVES", "LIKE-HERS", "SILENT", "HOLDS", "SAME-PAIR", "RAW"] },
    forecasts: { FETCH: 0.93, NAMED: 0.78, SCALE: 0.80, "PATH-SUGAR": 0.88, "PATH-BITTER": 0.80, CALM: 0.72, DRIVES: 0.50, "LIKE-HERS": 0.38, SILENT: 0.88, HOLDS: 0.90, "SAME-PAIR": 0.75, RAW: 0.60 },
    h166: [[60, 80], [52, 72], [56, 79], [57, 81], [52, 76], [61, 80], [60, 77], [57, 74], [59, 77], [63, 76]],        // her two MN9s in H166's ten trials, [left, right] (brain/rig-results/head-to-head166.json)
    tables: Ear.EAR.tables,                                                                                          // his three tables, as vendor/male-cns/PROVENANCE.md records them
    hers: {                                                                                                          // her three files: Shiu's two (brain/flywireData.PINS) and FlyWire's annotations at commit a83b2776 (H153's pin)
        connectivity: { file: F.PINS.connectivity.file, sha256: F.PINS.connectivity.sha256 },
        completeness: { file: F.PINS.completeness.file, sha256: F.PINS.completeness.sha256 },
        annotations: { file: "Supplemental_file1_neuron_annotations.tsv", sha256: "b214970b55d2fbe0853bba536fdcb9e28730f4eb7ab06f600491df795da683cd" },
    },
    shiuCells: 20,                                                                                                   // of Shiu's 21 sugar ids, the ones in v783 (brain/flywireData.mjs)
    files: { circuit: "vendor/male-cns/taste-circuit.json", fetch: "brain/flyDay-stage19.fetch.json", run: "brain/flyDay-stage19.run.json", graph: "taste-graph.bin" },
});
const R = TASTE.rules;
/** The six files 19a is made from, by the names the extract gives them: { file, sha256 }. */
export const SOURCES = deep({ ...Object.fromEntries(Ear.TABLES.map((k) => [k, { file: TASTE.tables[k].file, sha256: TASTE.tables[k].sha256 }])),
    herConnectivity: { ...TASTE.hers.connectivity }, herCompleteness: { ...TASTE.hers.completeness }, herAnnotations: { ...TASTE.hers.annotations } });

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The names, the signs, the sides

/** A name's normal form (31.2): upper case, with spaces, hyphens and underscores dropped; "" for what is not a string. */
export const normName = (name) => (typeof name === "string" ? name.toUpperCase().replace(/[ \-_]/g, "") : "");
/** The list's type a name is exactly, CB0701 read as MN9; else null. */
export function listed(name) { const n = normName(name); return R.list.includes(n) ? R.same[n] || n : null; }
/** 31.2's name rule for one of his bodies: { is, clash }. Either column may name it; two columns naming two different types of the list are a clash, and it is then neither. */
export function nameOf({ type, flywireType }) {
    const a = listed(type), b = listed(flywireType);
    return a && b && a !== b ? { is: null, clash: true } : { is: a || b, clash: false };
}
/** 22.2's sign, and Shiu's: −1 for a source predicted GABA or glutamate, +1 for anything else. */
export const signOf = (nt) => (R.inhibits.includes(nt) ? -1 : 1);
export const sideKey = (s) => (s === "L" || s === "R" ? s : "none");
/** A cell's side (12a's rule): a taste cell's rootSide, any other cell's somaSide. */
export const sideOf = (cell) => sideKey(R.taste.includes(cell.is) ? cell.rootSide : cell.somaSide);

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The arms and the model

const arm = (animal, name, drive, o = {}) => ({ animal, name, drive, net: animal === "his" ? "brain" : "hers", side: null, silence: false, hz: TASTE.model.hz, times: 1, raw: false, seeds: TASTE.seeds.other, ...o });
const four = (animal) => [arm(animal, "sugar", ["SUGAR"]), arm(animal, "bitter", ["BITTER"]), arm(animal, "sugar with bitter", ["SUGAR", "BITTER"]), arm(animal, "sugar, RELAY silenced", ["SUGAR"], { silence: true })].map((a) => ({ ...a, seeds: TASTE.seeds.main }));
/** 31.2's arms, in the order they are kept: his four main arms, his unscaled one, the fourteen that are only reported, her four, and the check (Shiu's 20 cells). */
export const ARMS = deep([
    ...four("his"),
    arm("his", "sugar, unscaled", ["SUGAR"], { raw: true }),
    arm("his", "sugar, left cells", ["SUGAR"], { side: "L" }), arm("his", "sugar, right cells", ["SUGAR"], { side: "R" }),
    arm("his", "water", ["WATER"]), arm("his", "LB3b", ["LB3B"]),
    ...[50, 100, 200].map((hz) => arm("his", `sugar at ${hz} Hz`, ["SUGAR"], { hz })),
    ...[0.5, 0.75, 1.25, 1.5, 2].map((times) => arm("his", `sugar at ×${times}`, ["SUGAR"], { times })),
    arm("his", "sugar, whole nervous system", ["SUGAR"], { net: "whole" }), arm("his", "sugar with bitter, whole nervous system", ["SUGAR", "BITTER"], { net: "whole" }),
    ...four("hers"),
    arm("hers", "Shiu's 20", ["SHIU20"], { seeds: TASTE.seeds.main }),
]);
export const armKey = (a) => `${a.animal}: ${a.name}`;

/** The weight of one synapse in an arm, as a share of Shiu's 0.275 mV: hers 1; his `times` / k, or 1 unscaled. */
export function weightOf(a, k) {
    if (a.animal === "hers" || a.raw) return a.times;
    if (!(Number.isFinite(k) && k > 0)) throw new Error("flyTaste: there is no scale");
    return a.times / k;
}
/** Shiu's constants with one synapse `m` times as heavy, and the drive's kick (w_syn × f_poi) left at 68.75 mV. */
export const paramsOf = (m) => ({ ...LIF_PARAMS, w_syn: LIF_PARAMS.w_syn * m, f_poi: LIF_PARAMS.f_poi / m });

/** One trial: `drive` cells at `hz`, `silence` cells without output, every synapse `m` times Shiu's, from rest. { seed, mn9: [L, R] spikes, spikes, fired, finite }. */
export function trialOf(net, { drive, silence, hz, m, mn9 }, seed, { steps = TASTE.model.steps } = {}) {
    const rate = new Float64Array(net.n), quiet = new Uint8Array(net.n), p = paramsOf(m);
    for (const i of drive) rate[i] = hz;
    for (const i of silence) quiet[i] = 1;
    const st = makeState(net.n, TASTE.model.slots, p); st.spikes = { push() {} };                                     // the counts are kept, not the times: a runaway trial has millions
    stepCpuActive(net, inputsOf(net.n, { rate, silenced: quiet }, p), st, steps, { seed, p });
    let spikes = 0, fired = 0, finite = true;
    for (let i = 0; i < net.n; i++) { spikes += st.counts[i]; if (st.counts[i]) fired++; if (!Number.isFinite(st.v[i])) finite = false; }
    return { seed, mn9: mn9.map((i) => st.counts[i]), spikes, fired, finite };
}

/** Her cells by group from her annotations' text and her graph's index (Map: root id -> neuron): { SUGAR, BITTER, WATER, LB3B, RELAY, SHIU20: [neurons], MN9: [left, right] }. Her name is cell_type, or hemibrain_type where that is empty. */
export function hersOf(tsv, index) {
    const lines = tsv.split(/\r?\n/), head = lines[0].split("\t"), at = Object.fromEntries(["root_id", "cell_type", "hemibrain_type"].map((c) => [c, head.indexOf(c)]));
    if (Object.values(at).some((k) => k < 0)) throw new Error("flyTaste: her annotations lack a column");
    const by = {};
    for (let k = 1; k < lines.length; k++) {
        const c = lines[k].split("\t"), i = index.get(c[at.root_id]), t = i === undefined ? null : listed(c[at.cell_type] || c[at.hemibrain_type]);
        if (t) (by[t] = by[t] || []).push(i);
    }
    const of = (types) => types.flatMap((t) => by[t] || []).sort((a, b) => a - b);
    return { ...Object.fromEntries(Object.entries(TASTE.groups).map(([g, types]) => [g, of(types)])), RELAY: of([R.relay]), SHIU20: F.lookup(index, F.SUGAR_GRN_630).found, MN9: [F.MN9.left, F.MN9.right].map((id) => index.get(id)) };
}
/** Which cells of its net an arm drives, silences and reads: { drive, silence, mn9: [L, R] }. file: the extract's; index: Map (bodyId -> cell of that net); her: hersOf's. */
export function cellsOf(a, { file, index, her }) {
    const g = a.animal === "his" ? groupsOf(file) : her;
    const pick = (cells) => (a.animal === "his" ? cells.map((c) => index.get(c.bodyId)) : cells);
    const out = { drive: a.drive.flatMap((d) => pick(a.side ? g[d].filter((c) => sideOf(c) === a.side) : g[d])), silence: a.silence ? pick(g.RELAY) : [],
        mn9: a.animal === "his" ? pick(["L", "R"].map((s) => g.MN9.find((c) => sideOf(c) === s) || {})) : g.MN9 };
    if ([...out.drive, ...out.silence, ...out.mn9].some((i) => !Number.isInteger(i))) throw new Error(`flyTaste: a cell of "${armKey(a)}" is not in its net`);
    return out;
}

const MAGIC = "SWEKTST1";
/** The extract's cached graph from its bytes (an ArrayBuffer or a SharedArrayBuffer): { n, E, ids, rowPtr, col, cnt, brain }. Little-endian: the magic, n and E, ids (f64), rowPtr, col (u32), cnt (i32), brain (u8). */
export function graphOf(buffer) {
    const head = new Uint8Array(buffer, 0, Math.min(16, buffer.byteLength));
    if (head.length < 16 || String.fromCharCode(...head.slice(0, 8)) !== MAGIC) throw new Error("flyTaste: that is not the extract's graph");
    const [n, E] = new Uint32Array(buffer, 8, 2), at = { ids: 16 };
    at.rowPtr = at.ids + 8 * n; at.col = at.rowPtr + 4 * (n + 1); at.cnt = at.col + 4 * E; at.brain = at.cnt + 4 * E;
    if (buffer.byteLength !== at.brain + n) throw new Error(`flyTaste: the graph holds ${buffer.byteLength} bytes, not ${at.brain + n}`);
    return { n, E, ids: new Float64Array(buffer, at.ids, n), rowPtr: new Uint32Array(buffer, at.rowPtr, n + 1), col: new Uint32Array(buffer, at.col, E), cnt: new Int32Array(buffer, at.cnt, E), brain: new Uint8Array(buffer, at.brain, n) };
}
/** The part of a graph whose cells are kept, with every edge between two of them: { n, E, ids, rowPtr, col, cnt }. `alloc(bytes)` gives the memory (the runner's is shared between its workers). */
export function subNet(g, keep, alloc = (bytes) => new ArrayBuffer(bytes)) {
    const to = new Int32Array(g.n).fill(-1); let n = 0, E = 0;
    for (let i = 0; i < g.n; i++) if (keep[i]) to[i] = n++;
    for (let i = 0; i < g.n; i++) if (keep[i]) for (let e = g.rowPtr[i]; e < g.rowPtr[i + 1]; e++) if (keep[g.col[e]]) E++;
    const ids = new Float64Array(alloc(8 * n)), rowPtr = new Uint32Array(alloc(4 * (n + 1))), col = new Uint32Array(alloc(4 * E)), cnt = new Int32Array(alloc(4 * E));
    let at = 0;
    for (let i = 0; i < g.n; i++) {
        if (!keep[i]) continue;
        ids[to[i]] = g.ids[i];
        for (let e = g.rowPtr[i]; e < g.rowPtr[i + 1]; e++) if (keep[g.col[e]]) { col[at] = to[g.col[e]]; cnt[at++] = g.cnt[e]; }
        rowPtr[to[i] + 1] = at;
    }
    return { n, E, ids, rowPtr, col, cnt };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// 19a: the cells, the scale, the signs

/** His cells by group from the extract's file: SUGAR, BITTER, WATER and LB3B (31.2's driven groups), MN9 and RELAY. */
export function groupsOf(file) {
    const by = (types) => file.cells.filter((c) => types.includes(c.is));
    return { ...Object.fromEntries(Object.entries(TASTE.groups).map(([g, types]) => [g, by(types)])), MN9: by([R.mn9]), RELAY: by([R.relay]) };
}
const count = (cells) => { const s = { L: 0, R: 0, none: 0 }; for (const c of cells) s[sideOf(c)]++; return s; };

const tally = (xs) => { const c = {}; for (const x of xs) c[x || "none"] = (c[x || "none"] || 0) + 1; return Object.fromEntries(Object.entries(c).sort((a, b) => (a[0] < b[0] ? -1 : 1))); };
/** Each taste type of his: { sides, blank (no output), out (synapses a cell), nt, class, subclass, receptorType }, as the extract gives hers. */
export function typesOf(file) {
    return Object.fromEntries(R.taste.map((t) => { const v = file.cells.filter((c) => c.is === t);
        return [t, { sides: count(v), blank: v.filter((c) => c.out === 0).length, out: v.length ? v.reduce((a, c) => a + c.out, 0) / v.length : null,
            ...Object.fromEntries(["nt", "class", "subclass", "receptorType"].map((k) => [k, tally(v.map((c) => c[k]))])) }]; }));
}
/** His signed two-step sums onto RELAY and MN9 for each taste type, worked again from the file's middle cells: { LB3C: { RELAY: { d2, e, i, via }, MN9: {...} }, ... }. */
export function pathsOf(file) {
    const out = {};
    for (const t of R.taste) {
        out[t] = {};
        for (const G of ["RELAY", "MN9"]) {
            const s = { d2: 0, e: 0, i: 0, via: 0 };
            for (const x of file.middles) {
                const from = x.from.find((f) => f[0] === t), onto = x.onto[G];
                if (!from || !onto || !(x.in > 0)) continue;
                const term = (from[2] * signOf(x.nt) * onto) / x.in;
                if (term > 0) s.e += term; else s.i += term;
                s.d2 += term; s.via++;
            }
            out[t][G] = s;
        }
    }
    return out;
}
/** A group's sum of one of the measures over its types. */
export const groupSum = (measures, group, G, k = "d2") => TASTE.groups[group].reduce((a, t) => a + measures[t][G][k], 0);

/** 31.3's rows for 19a: true, false, or null where the row needs a group (or a scale) that is not there. */
export function rowsA(file) {
    const g = groupsOf(file), s = count(g.SUGAR), b = count(g.BITTER), m = count(g.MN9), least = TASTE.namedASide, k = file.scale.k, relay = g.RELAY.length > 0;
    return {
        NAMED: s.L >= least && s.R >= least && b.L >= least && b.R >= least && m.L === 1 && m.R === 1 && g.MN9.length === 2,
        SCALE: k === null ? null : k >= TASTE.scale.lo && k <= TASTE.scale.hi,
        "PATH-SUGAR": g.SUGAR.length && relay ? groupSum(file.measures, "SUGAR", "RELAY") > 0 : null,
        "PATH-BITTER": g.BITTER.length && relay ? groupSum(file.measures, "BITTER", "RELAY") < 0 : null,
    };
}
/** What each of 19a's rows stands on: [[row, came, words]]. */
export function readingsA(file, rows) {
    const g = groupsOf(file), at = (x) => { const s = count(x); return `L ${s.L}, R ${s.R}${s.none ? `, no side ${s.none}` : ""}`; }, S = file.scale, n = (v) => `${v > 0 ? "+" : ""}${v.toFixed(3)}`;
    const path = (G) => (rows[`PATH-${G}`] === null ? "a group it needs is not named" : `${n(groupSum(file.measures, G, "RELAY"))} synapses' worth onto the relay (hers ${n(groupSum(file.hers.measures, G, "RELAY"))})`);
    return [
        ["NAMED", rows.NAMED, `sugar ${at(g.SUGAR)}; bitter ${at(g.BITTER)}; MN9 ${at(g.MN9)} (at least ${TASTE.namedASide} a side of the first two, exactly one a side of the last)`],
        ["SCALE", rows.SCALE, S.k === null ? `only ${S.types} types are in both animals: there is no scale` : `k = ${S.k.toFixed(4)} over ${S.types} types (quartiles ${S.quartiles.map((q) => q.toFixed(3)).join(" to ")}): one of his synapses is worth ${(1 / S.k).toFixed(3)} of hers`],
        ["PATH-SUGAR", rows["PATH-SUGAR"], path("SUGAR")],
        ["PATH-BITTER", rows["PATH-BITTER"], path("BITTER")],
    ];
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// 19b: the runs

const mean = (xs) => xs.reduce((a, x) => a + x, 0) / xs.length;
/** One arm's numbers over its trials: MN9's rate (Hz, the mean of the two cells), each side's, and the brain's spikes a trial. */
export function statsOf(a, { steps = TASTE.model.steps } = {}) {
    const hz = 1 / (steps * LIF_PARAMS.dt_ms * 1e-3), L = mean(a.trials.map((t) => t.mn9[0])) * hz, Rt = mean(a.trials.map((t) => t.mn9[1])) * hz, each = a.trials.map((t) => ((t.mn9[0] + t.mn9[1]) / 2) * hz);
    return { left: L, right: Rt, rate: (L + Rt) / 2, least: Math.min(...each), most: Math.max(...each), spikes: mean(a.trials.map((t) => t.spikes)), fired: mean(a.trials.map((t) => t.fired)), trials: a.trials.length };
}
/** The run's arms by key, each with its numbers. */
export function armsOf(run) { return Object.fromEntries(run.arms.map((a) => [armKey(a), statsOf(a, { steps: run.steps })])); }

/** 31.3's rows for 19b: true, false, or null (HOLDS and SAME-PAIR when DRIVES misses). */
export function rowsB(run) {
    const a = armsOf(run), B = TASTE.bars, bar = B.runaway * a["hers: sugar"].spikes, calm = (x) => x.spikes <= bar;
    const s = a["his: sugar"], b = a["his: bitter"], both = a["his: sugar with bitter"], cut = a["his: sugar, RELAY silenced"], hers = a["hers: sugar"];
    const drives = s.rate >= B.drives && calm(s);
    return {
        CALM: [s, b, both, cut].every(calm),
        DRIVES: drives,
        "LIKE-HERS": s.rate >= B.likeLo * hers.rate && s.rate <= B.likeHi * hers.rate && calm(s),
        SILENT: b.rate < B.silent,
        HOLDS: drives ? both.rate <= B.holds * s.rate : null,
        "SAME-PAIR": drives ? cut.rate <= B.samePair * s.rate : null,
        RAW: a["his: sugar, unscaled"].spikes > bar,
    };
}
/** What each of 19b's rows stands on: [[row, came, words]]. */
export function readingsB(run, rows) {
    const a = armsOf(run), B = TASTE.bars, bar = B.runaway * a["hers: sugar"].spikes, n = (v) => Math.round(v).toLocaleString("en-US"), hz = (x) => `${x.rate.toFixed(1)} Hz`;
    const s = a["his: sugar"], b = a["his: bitter"], both = a["his: sugar with bitter"], cut = a["his: sugar, RELAY silenced"], hers = a["hers: sugar"], raw = a["his: sugar, unscaled"];
    const share = (x) => (rows.DRIVES ? `${hz(x)}, ${(x.rate / s.rate).toFixed(3)} times his sugar arm's` : `not weighed, because DRIVES missed (${hz(x)} against ${hz(s)})`);
    return [
        ["CALM", rows.CALM, `spikes a trial: sugar ${n(s.spikes)}, bitter ${n(b.spikes)}, both ${n(both.spikes)}, RELAY silenced ${n(cut.spikes)} (at most ${n(bar)}, ${B.runaway} times her sugar arm's)`],
        ["DRIVES", rows.DRIVES, `MN9 at ${hz(s)} (L ${s.left.toFixed(1)}, R ${s.right.toFixed(1)}) in his sugar arm (at least ${B.drives} Hz, and calm)`],
        ["LIKE-HERS", rows["LIKE-HERS"], `his ${hz(s)} against her ${hz(hers)} (between ${(B.likeLo * hers.rate).toFixed(1)} and ${(B.likeHi * hers.rate).toFixed(1)}, and calm)`],
        ["SILENT", rows.SILENT, `MN9 at ${hz(b)} in his bitter arm (under ${B.silent} Hz)`],
        ["HOLDS", rows.HOLDS, `sugar with bitter: ${share(both)} (at most ${B.holds})`],
        ["SAME-PAIR", rows["SAME-PAIR"], `RELAY silenced: ${share(cut)} (at most ${B.samePair})`],
        ["RAW", rows.RAW, `unscaled, his sugar arm fires ${n(raw.spikes)} spikes a trial (over ${n(bar)} is a runaway)`],
    ];
}

/** 31.4's Brier score for one half: over 19a's FETCH and rows (FETCH alone if it missed), or over 19b's rows. A row that is NOT WEIGHED is left out. */
export function brierOf(half, rows, { fetchHeld = null } = {}) {
    const terms = half === "19a" ? [{ row: "FETCH", forecast: TASTE.forecasts.FETCH, held: fetchHeld === true }] : [], skipped = [];
    if (rows) for (const r of TASTE.rows[half]) { if (rows[r] === null) skipped.push(r); else terms.push({ row: r, forecast: TASTE.forecasts[r], held: rows[r] === true }); }
    for (const t of terms) t.term = (t.forecast - (t.held ? 1 : 0)) ** 2;
    return { half, n: terms.length, brier: mean(terms.map((t) => t.term)), terms, skipped };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// FETCH

const upwards = (xs) => xs.every((v, i) => i === 0 || xs[i - 1] < v), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** 31.3's FETCH (integrity): every check made of the file and its record before one number of it is used. { held, checks: [{ name, held, detail }], file }. */
export function fetchCheck({ circuitText, record }) {
    const checks = [], add = (name, held, detail = "") => checks.push({ name, held: !!held, detail }), r = record || {};
    let file = null;
    try { file = JSON.parse(circuitText); } catch { file = null; }
    if (typeof file !== "object") file = null;
    add("taste-circuit.json parses, and there is a record", !!file && !!record, file ? "yes" : "no");
    if (!file || !record) return { held: false, checks, file: null };
    const src = file.sources || {}, tab = r.tables || {}, short = (h) => (h || "none").slice(0, 8);
    for (const [k, t] of Object.entries(SOURCES)) {
        const a = src[k] || {}, b = tab[k] || {};
        add(`${k}: ${t.file} is the pinned one`, a.file === t.file && a.sha256 === t.sha256 && b.sha256 === t.sha256, `${short(a.sha256)} in the file, ${short(b.sha256)} in the record, ${short(t.sha256)} pinned`);
    }
    add("every row of his weights was read", (src.weights || {}).rows === TASTE.tables.weights.rows, `${(src.weights || {}).rows} of ${TASTE.tables.weights.rows}`);
    add("the file was made by section 31's rules", same(file.rules, TASTE.rules) && file.name === TASTE.name, "");
    add("the record is this stage's", r.round === TASTE.round && r.section === TASTE.registration.section && r.registeredAt === TASTE.registration.registeredAt, `${r.round}, section ${r.section}, ${r.registeredAt}`);
    const ex = Array.isArray(r.extracts) ? r.extracts : [], hex = (h) => typeof h === "string" && /^[0-9a-f]{64}$/.test(h);
    add("the extract ran twice and gave the same file but for fetchedAt, and the same graph", ex.length === 2 && hex((ex[0] || {}).canonical) && ex[0].canonical === ex[1].canonical && ex[0].graph === ex[1].graph, ex.map((e) => `${short(e.canonical)} and graph ${short(e.graph)}`).join("; "));
    add("the file read here is the record's first run", !!r.circuit && Ear.sha256(circuitText) === r.circuit.sha256 && r.circuit.sha256 === (ex[0] || {}).sha256, `${short(Ear.sha256(circuitText))} against ${short((r.circuit || {}).sha256)}`);
    add("the graph the record names is the one the file was made with", hex((file.graph || {}).sha256) && !!r.graph && file.graph.sha256 === r.graph.sha256 && r.graph.sha256 === (ex[0] || {}).graph, short((file.graph || {}).sha256));
    const cells = Array.isArray(file.cells) ? file.cells : [], middles = Array.isArray(file.middles) ? file.middles : [];
    const fits = (c) => (c.is === R.relay && file.relayBy === "wiring" ? c.superclass === R.relaySuperclass && nameOf(c).is === null : c.is !== null && nameOf(c).is === c.is && (c.is !== R.mn9 || c.superclass === R.mn9Superclass));
    add("every cell is what 31.2's name rule makes it", cells.length > 0 && cells.every(fits), `${cells.length} cells; the relay found by ${file.relayBy}`);
    add("every cell is one of his brain's", cells.every((c) => typeof c.superclass === "string" && c.superclass !== "" && !c.superclass.startsWith(R.cord)), "");
    add("the cells and the middle cells are sorted, and none is there twice", upwards(cells.map((c) => c.bodyId)) && upwards(middles.map((x) => x.bodyId)), `${middles.length} middle cells`);
    const again = middles.every((x) => Array.isArray(x.from) && x.onto) ? pathsOf({ middles }) : null, m = file.measures || {};
    add("his two-step sums, worked again from the middle cells, are the file's", !!again && R.taste.every((t) => ["RELAY", "MN9"].every((G) => m[t] && m[t][G] && ["d2", "e", "i"].every((k) => close(again[t][G][k], m[t][G][k])) && again[t][G].via === m[t][G].via)), "");
    const S = file.scale || {};
    const ratios = Array.isArray(S.ratios) ? S.ratios : [], v = ratios.map((x) => x[1]).sort((a, b) => a - b), h = v.length >> 1, median = v.length % 2 ? v[h] : (v[h - 1] + v[h]) / 2;
    add("the scale is the median of the ratios in the file, or there are too few of them for one", S.types === v.length && new Set(ratios.map((x) => x[0])).size === v.length && v.every((x) => Number.isFinite(x) && x >= 0)
        && !ratios.some((x) => normName(x[0]) === R.relay || x[0].includes(",")) && (v.length < R.minTypes ? S.k === null : close(S.k, median)), `${S.types} types`);
    return { held: checks.every((c) => c.held), checks, file };
}

/** What must hold of the registered run before one number of it is read: { held, checks }. The last check is her arm with Shiu's 20 cells, which must be H166's ten trials to the spike. */
export function runCheck({ run, file, record, circuitSha }) {
    const checks = [], add = (name, held, detail = "") => checks.push({ name, held: !!held, detail }), r = run || {}, inp = r.inputs || {}, tab = record.tables, M = TASTE.model;
    add("the run is stage 19's registered one", r.round === TASTE.round && r.section === TASTE.registration.section && r.registeredAt === TASTE.registration.registeredAt && r.kind === "registered", `${r.kind}, section ${r.section}, ${r.registeredAt}`);
    add("it ran on the file, the graph and her files that 19a's record names", inp.circuit === circuitSha && circuitSha === record.circuit.sha256 && inp.graph === record.graph.sha256
        && ["herConnectivity", "herCompleteness", "herAnnotations"].every((k) => inp[k] === tab[k].sha256), "");
    add("its scale is the file's", Number.isFinite(r.k) && r.k === file.scale.k, "");
    const g = file.graph, nets = r.nets || {}, size = (n, a, b) => !!n && n.n === a && n.E === b;
    add("its three nets are his brain, his whole nervous system and her brain", size(nets.brain, g.brain.bodies, g.brain.edges) && size(nets.whole, g.bodies, g.edges) && size(nets.hers, file.hers.neurons, file.hers.edges), "");
    const arms = Array.isArray(r.arms) ? r.arms : [], all = arms.length === ARMS.length, of = groupsOf(file), total = (o) => Object.values(o || {}).reduce((x, y) => x + y, 0);
    add(`its arms are section 31's ${ARMS.length}, each at its rate and weight`, all && r.steps === M.steps && r.k > 0 && ARMS.every((a, i) => Object.keys(a).every((k) => same(arms[i][k], a[k])) && arms[i].weight === weightOf(a, r.k)), `${arms.length} arms, ${r.steps} steps`);
    const hers = (d) => (d === "SHIU20" ? TASTE.shiuCells : TASTE.groups[d].reduce((n, t) => n + total(file.hers.types[t].sides), 0));
    const driven = (a) => a.drive.reduce((n, d) => n + (a.animal === "his" ? of[d].filter((x) => !a.side || sideOf(x) === a.side).length : hers(d)), 0);
    const silenced = (a) => (!a.silence ? 0 : a.animal === "his" ? of.RELAY.length : total(file.hers.ends[R.relay]));
    add("each arm drove and silenced every cell of its groups", all && ARMS.every((a, i) => same(arms[i].cells, { driven: driven(a), silenced: silenced(a) })), "");
    const whole = (x) => Number.isInteger(x) && x >= 0;
    add("each arm has its seeds in order, and every trial is finite and in whole spikes", all && ARMS.every((a, i) => Array.isArray(arms[i].trials) && arms[i].trials.length === a.seeds
        && arms[i].trials.every((t, s) => t.seed === s && t.finite === true && Array.isArray(t.mn9) && t.mn9.length === 2 && t.mn9.every(whole) && whole(t.spikes) && whole(t.fired) && t.fired <= t.spikes && t.mn9[0] + t.mn9[1] <= t.spikes)), "");
    const check = arms[ARMS.length - 1] || {};
    add("her arm with Shiu's 20 cells is H166's ten trials, to the spike", Array.isArray(check.trials) && same(check.trials.map((t) => t.mn9), TASTE.h166), "");
    return { held: checks.every((c) => c.held), checks };
}
