// WebGLEngine/brain/flySingPage.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySingPage-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 45 (c3eea2267e).
//
// HE SINGS TO HER BY HIS OWN WIRING (stage 18b). In the courtship act (stage 13) he sang a recording's pips. Here the song is what his own wiring makes, worked out as you watch.
//   * THE WIRING (vendor/male-cns/song-cut.json, tools/flySingCut.mjs): the few hundred cells of his that fire while his song command, pIP10, alone is driven, and every synapse between them. The model is brain/flyMeal.mjs's
//     createTaste, which is brain/lifShiuWgsl.mjs's to the spike.
//   * SingEar is stage 12b's ear with his song in it: while she is within 1 cm his pIP10 is driven; the loudness is how fast his four song motor neurons fire (brain/flySing.mjs's rule); her ear's cells are driven by that loudness
//     times the distance's drive. Nobody cuts the song off beyond 1 cm: it lasts as long as his motor neurons fire.
//   * THE SOUND is that loudness on a steady 225 Hz tone. THE TONE IS OURS: his wiring gives no pitch.
//   * The act itself is brain/flyDayCourtPage.mjs's, handed this ear and one more picture. With the pips it is stage 13b's, untouched.
//   * THE ROWS (score) are section 45.4's.
// Page code: canvas 2D and no node import; node runs the same courtships.
"use strict";
import * as LIF from "./lifShiuWgsl.mjs";
import * as SG from "./flyDaySong.mjs";
import * as SS from "./flyDaySongShow.mjs";
import * as CP from "./flyDayCourtPage.mjs";
import * as C from "./flyDayChase.mjs";
import * as K from "./flyDayCourt.mjs";
import { createTaste } from "./flyMeal.mjs";

const range = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i)), f32 = Math.fround, sum = (l) => l.reduce((s, x) => s + x, 0);
/** brain/flySing.mjs's four numbers used here (that module needs node's, so a page cannot load it; the gate holds these to it). */
export const SING = Object.freeze({ graph: "c3429a41188fc932a3e2efebb8081958ab9e23761654947dc267646bc69ec604", hz: 150, tauMs: 10, full: 100 });
/** Section 45's fixed choices. */
export const SING_PAGE = Object.freeze({ section: 45, registeredAt: "c3eea2267e", cut: Object.freeze({ file: "vendor/male-cns/song-cut.json", sha256: "664945d3d4041590ccde4139f4239ebfbacd2626a604a37d97d38f016de9b7fd" }), cutFrom: Object.freeze({ whole: range(1100, 30), quiet: range(1130, 10) }),
    cutTrials: range(1000, 10), long: Object.freeze({ seeds: range(1010, 3), ms: 5000, off: Object.freeze([2000, 2500]) }), seed: 1800000001, stride: 7919, toneHz: 225, fade: 0.9900498337491681,
    songs: Object.freeze({ own: "his own wiring (stage 18)", quiet: "his own wiring, dPR1 silenced", pips: "the recording's pips (stage 12b)" }), ways: Object.freeze(["own", "quiet"]), courtships: range(0, 40), page: range(0, 4), full: Object.freeze([0, 1]),
    files: Object.freeze({ node: "brain/flyDay-stage18b.node.json", page: "brain/flyDay-stage18b-page.json", pips: "brain/flyDay-stage13a.node.json" }), round: "fly-day-stage18b",
    bars: Object.freeze({ near: 0.1, cut: 9, of: 38, median: 10, p95: 20 }), forecast: Object.freeze({ FILES: 0.97, CUT: 0.93, LONG: 0.85, SLOWS: 0.98, DPR1: 0.95, PAGE: 0.85, SOUND: 0.88, "D3-SING": 0.92, CLAIM: 0.65 }),
    strip: (n) => `In place of the pips, his song is worked out as you watch by ${n} of his 166,700 cells, the ones that fire in the model when his song command alone is driven. How loud it is stands for how fast four motor neurons fire: no wing is modelled, and the 225 Hz tone is ours. `
        + "The sine and the pulse neurons fire together, which no fly's do, and there is no pulse beat. Her ear is a male's." });
/** The files a page run is made of: their sha256s go in its file, and FILES asks for the same in the node run's. */
export const MODULES = Object.freeze(["brain/flySingPage.mjs", "brain/flyMeal.mjs", "brain/flyDayCourtPage.mjs", "brain/flyDayCourt.mjs", "brain/flyDayChase.mjs", "brain/flyDaySong.mjs", "brain/lifShiuWgsl.mjs", "vendor/male-cns/song-cut.json"]);
export const seedOf = (k) => SING_PAGE.seed + SING_PAGE.stride * k;
/** The file as brain/flyMeal.mjs's createTaste reads it, with `dpr1` and `four` (hg1's two, then ps1's), or a throw. */
export function songCircuitOf(d) {
    const n = d && Array.isArray(d.who) ? d.who.length : 0, all = (a, most) => Array.isArray(a) && a.length > 0 && a.every((x) => Number.isInteger(x) && x >= 0 && x < most);
    if (!n || d.graph !== SING.graph || !all(d.command, n) || !all(d.dpr1, n) || !all(d.four, n) || d.four.length !== 4 || !all(d.to, n) || d.cnt.length !== d.to.length || d.row.length !== n + 1 || d.row[n] !== d.to.length || d.row.some((x, i) => i && x < d.row[i - 1]) || !(d.m > 0)) throw new Error("flySingPage: that is not his song's circuit");
    return { n, who: Uint32Array.from(d.who), ids: d.ids, drive: d.command, mn9: d.four, dpr1: d.dpr1, rowPtr: Uint32Array.from(d.row), col: Uint32Array.from(d.to), cnt: Int32Array.from(d.cnt), m: d.m };
}
/** The file fetched from the engine's origin, refused unless it is the registered run's. */
export async function songKitOf({ fetchFn = globalThis.fetch, root = "/", want = SING_PAGE.cut } = {}) {
    const r = await fetchFn(root + want.file); if (!r.ok) throw new Error(`flySingPage: ${want.file} answered ${r.status}`); const bytes = new Uint8Array(await r.arrayBuffer()), sha = await SS.sha256Of([bytes]);
    if (sha !== want.sha256) throw new Error(`flySingPage: ${want.file} is not the one the runs used`); return Object.assign(songCircuitOf(JSON.parse(new TextDecoder().decode(bytes))), { sha });
}
/** The tone at each sample of its period (196 samples, exactly). */
export const TONE = Float32Array.from({ length: SG.SONG.audioHz / SING_PAGE.toneHz }, (_, i) => Math.sin(2 * Math.PI * i * SING_PAGE.toneHz / SG.SONG.audioHz));
/** The song's loudness a step at a time, brain/flySing.mjs's loudnessOf without knowing what comes: next(spikes of the four in this step) -> 0..1. */
function loudness() { let r = 0; const add = 1000 / SING.tauMs / 4; return { next(k) { r = r * SING_PAGE.fade + k * add; return Math.min(1, r / SING.full); } }; }
const stepAt = (u) => Math.floor(u * SG.SONG.stepsPerTick / SG.TIMING.samplesPerTick);
/** One tick's samples from its two drives and its 100 loudnesses, into L and R from place `at`. */
function fillSamples(L, R, at, dL, dR, loud) { const gain = SG.SONG.audioGain, A = SG.TIMING.samplesPerTick; for (let u = 0; u < A; u++) { const x = gain * loud[stepAt(u)] * TONE[(at + u) % TONE.length]; L[at + u] = dL * x; R[at + u] = dR * x; } }
/** Stage 12b's ear, hearing his wiring's song. tick(r, e, k): k is the courtship's tick (k.r his distance, k.sings whether she is within 1 cm). song: { steps (every spike of the four, by its step), cells (their counts) }. */
export class SingEar extends SG.Ear {
    constructor(model, o, circuit, { seed, quiet = false }) {
        super(model, o); this.his = createTaste(circuit, { seed, silence: quiet ? circuit.dpr1 : [] }); this.loud = loudness(); this.at = new Uint8Array(SG.SONG.stepsPerTick); this.a = new Float64Array(SG.SONG.stepsPerTick); this.song = { steps: [], cells: [0, 0, 0, 0] }; this.now = null;
        this.his.on = (i, t) => { const j = circuit.mn9.indexOf(i); if (j >= 0) { this.at[t - this.t * SG.SONG.stepsPerTick]++; this.song.steps.push(t); this.song.cells[j]++; } };
    }
    tick(r, e, k) {
        const t = this.t, m = this.m, inp = this.inp, st = this.st, p = this.p, hz = SG.SONG.joHz; if (t >= this.ticks) throw new Error(`flySingPage: the run has ${this.ticks} ticks`); if (!k) throw new Error("flySingPage: the courtship's tick, please");
        const d = SG.drivesOf(k.r, e), was = this.song.cells.slice(); this.sL[t] = d.L; this.sR[t] = d.R; this.at.fill(0); this.his.run(SG.SONG.tickMs, k.sings ? SING.hz : 0);
        for (let j = 0; j < this.at.length; j++) {
            const a = this.a[j] = this.loud.next(this.at[j]), tL = a > 0 && d.L > 0 ? LIF.thresholdOf(hz * d.L * a, p) : 0, tR = a > 0 && d.R > 0 ? LIF.thresholdOf(hz * d.R * a, p) : 0;
            for (const i of m.drivenL) inp.thr[i] = tL; for (const i of m.drivenR) inp.thr[i] = tR; LIF.stepCpu(m.net, inp, st, 1, { seed: this.seed, p, rules: "brian2" });
        }
        const heard = this.tally(k.r, e); if (this.audio) fillSamples(this.audio.L, this.audio.R, t * SG.TIMING.samplesPerTick, d.L, d.R, this.a);
        this.now = { loud: sum(Array.from(this.a)) / this.a.length, hg1: this.song.cells[0] + this.song.cells[1] - was[0] - was[1], ps1: this.song.cells[2] + this.song.cells[3] - was[2] - was[3] }; this.t = t + 1;
        return (this.last = { t, sL: d.L, sR: d.R, joL: heard.L, joR: heard.R, spikes: heard.spikes });
    }
}
/** What courtActOnPage's `earOf` takes: courtship c's ear with his song `way` ("own" or "quiet"). */
export const earOf = (circuit, way) => (c, model, o) => new SingEar(model, o, circuit, { seed: seedOf(c.k), quiet: way === "quiet" });
export const courtshipOf = (k) => { const seed = C.DAY_CHASE.lives[k]; return { k, seed, lifSeed: K.courtSeedOf(seed), full: SING_PAGE.full.includes(k) }; };
/** The act for some courtships, one song: courtActOnPage's records on her circuit `her` ("b" in the runs), each with `song`: { cells, count, sha256 of the steps, and the steps with `keep` }. */
export async function singAct({ kit, circuit, way, courtships, her = "b", keep = false, canvases = null, ...o }) {
    const ears = [], make = earOf(circuit, way), r = await CP.courtActOnPage({ kit, courtships, ways: [her], canvases, ...o, earOf: (...x) => { const e = make(...x); ears.push(e); return e; }, moreViews: canvases && canvases.song ? () => songPanelOf(canvases.song.getContext("2d")) : null });
    for (const [i, c] of r.courtships.entries()) { const s = ears[i].song; c[her].song = { cells: s.cells, count: s.steps.length, sha256: await CP.shaText(JSON.stringify(s.steps)), ...(keep ? { steps: s.steps } : {}) }; } return r.courtships;
}
/** SOUND's node side: the samples of a courtship from its two drives a tick and his spikes' steps, by sha256. */
export function samplesShaOf(sL, sR, steps) {
    const S = SG.SONG.stepsPerTick, A = SG.TIMING.samplesPerTick, n = sL.length, at = new Uint8Array(n * S), L = new Float32Array(n * A), R = new Float32Array(n * A), l = loudness(), a = new Float64Array(S); for (const t of steps) at[t]++;
    for (let t = 0; t < n; t++) { for (let j = 0; j < S; j++) a[j] = l.next(at[t * S + j]); fillSamples(L, R, t * A, sL[t], sR[t], a); } return SS.sha256Of([new Uint8Array(L.buffer), new Uint8Array(R.buffer)]);
}
/** His song's picture, its last two seconds: how loud he is, and when hg1 and ps1 fire (a bar a tick, taller for more spikes). */
export function songPanelOf(g) {
    const W = g.canvas.width, H = g.canvas.height, N = 200, X0 = 62, w = (W - X0 - 6) / N, top = 20, base = H - 42, hist = [];
    return { hist, push(court) { hist.push(court.ear.now); if (hist.length > N) hist.shift(); }, draw() {
        g.fillStyle = "#05070b"; g.fillRect(0, 0, W, H); g.font = "11px system-ui,sans-serif"; g.fillStyle = "#7a8797"; g.fillText("the last 2 s: how loud he sings, 0 to 1 (a stand-in: no wing is modelled)", 4, 12); g.fillText("loud", 4, (top + base) / 2); g.fillText("hg1, sine", 2, H - 25); g.fillText("ps1, pulse", 2, H - 5);
        g.fillStyle = "#1c2633"; for (const y of [top, base, H - 22, H - 2]) g.fillRect(X0, y, W - X0 - 6, 1); g.strokeStyle = "#7cdb8a"; g.beginPath(); hist.forEach((h, t) => { const x = X0 + (t + 0.5) * w, y = base - (base - top) * h.loud; if (t) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
        for (const [k, c, y] of [["hg1", "#8fd0ff", H - 22], ["ps1", "#ffd166", H - 2]]) { g.fillStyle = c; hist.forEach((h, t) => { const b = 4 * Math.min(4, h[k]); if (b) g.fillRect(X0 + t * w, y - b, w - 0.5, b); }); }
    } };
}
/** A few words on a courtship's song. */
export function songWords(x, way) { const s = x.song, sec = x.ticks / 100, hz = (n) => (sec ? n / 2 / sec : 0).toFixed(0); return `his song: ${SING_PAGE.songs[way]}; hg1 fired ${hz(s.cells[0] + s.cells[1])} times a second and ps1 ${hz(s.cells[2] + s.cells[3])} (a cell's mean)`; }

/** A trial's [ms, driven] pieces, with a pause from off[0] to off[1] or none; and the spikes of the four song motor neurons in it, by the cut's model and by the whole nervous system's (CUT and LONG). */
export const pieces = (ms, off) => (off ? [[off[0], true], [off[1] - off[0], false], [ms - off[1], true]] : [[ms, true]]);
export function cutTrial(circuit, seed, plan) { const t = createTaste(circuit, { seed }); for (const [ms, on] of plan) t.run(ms, on ? SING.hz : 0); return circuit.mn9.map((i) => t.counts[i]); }
export function wholeTrial(net, drive, four, m, seed, plan) {
    const P = LIF.LIF_PARAMS, p = { ...P, w_syn: P.w_syn * m, f_poi: P.f_poi / m }, rate = new Float64Array(net.n); for (const i of drive) rate[i] = SING.hz; const inp = LIF.inputsOf(net.n, { rate }, p), thr = inp.thr[drive[0]], st = LIF.makeState(net.n, 2 * LIF.constantsOf(p).L, p); st.spikes = { push() {} };
    for (const [ms, on] of plan) { for (const i of drive) inp.thr[i] = on ? thr : 0; LIF.stepCpuActive(net, inp, st, 10 * ms, { seed, p }); } return four.map((i) => st.counts[i]);
}
/** The rows from the node run's file and the page run's: `read(path)` gives a file of the tree as bytes. */
export async function readRows({ node, page, read }) {
    const P = SING_PAGE, sha = (f) => SS.sha256Of([new Uint8Array(read(f))]), files = await sha(P.files.pips) === CP.COURT_PAGE.node.sha256 && await sha(P.cut.file) === P.cut.sha256 && node.graph === SING.graph && page.cut === P.cut.sha256 && node.registeredAt === P.registeredAt && page.registeredAt === P.registeredAt && page.pageErrors.length === 0 && JSON.stringify(node.modules) === JSON.stringify(page.modules), sounds = {};
    for (const w of P.ways) for (const c of page[w]) sounds[`${c.k} ${w}`] = await samplesShaOf(c.b.drives.sL, c.b.drives.sR, c.b.song.steps); return score({ node, page, pips: JSON.parse(new TextDecoder().decode(read(P.files.pips))), sounds, files });
}
/** Section 45.4's rows from the raw records: node (tools/flySingPageRun.mjs's), page (tools/ship/flyDay.mjs --stage 18b's), pips (stage 13a's node record), sounds (SOUND's node shas, by k and way) and files (every hash as registered). */
export function score({ node, page, pips, sounds, files }) {
    const B = SING_PAGE.bars, rows = {}, put = (id, held, said) => { rows[id] = { held, said, forecast: SING_PAGE.forecast[id] }; }, late = (x) => x.her.lateSum / x.her.late, near = (t) => Math.abs(sum(t.cut) - sum(t.whole)) <= B.near * sum(t.whole), same = (l, want) => l.length === want.length && want.every((x, i) => l[i] === x);
    const whole = files === true && !page.tryout && same(node.cut.map((t) => t.seed), SING_PAGE.cutTrials) && same(node.long.map((t) => t.seed), SING_PAGE.long.seeds) && SING_PAGE.ways.every((w) => same(node[w].map((c) => c.k), SING_PAGE.courtships) && node[w].every((c) => c.b.ticks === K.COURT.ticks) && same(page[w].map((c) => c.k), SING_PAGE.page) && page[w].every((c) => !c.b.early));
    put("FILES", whole, whole ? "all as registered" : "NOT as registered"); const cut = node.cut.filter(near).length, long = node.long.filter(near).length; put("CUT", cut >= B.cut, `${cut} of ${node.cut.length} within 10 %`); put("LONG", node.long.length > 0 && long === node.long.length, `${long} of ${node.long.length} within 10 %`);
    const mean = (l) => (l.length ? sum(l) / l.length : NaN).toFixed(5), own = node.own.map((c) => late(c.b)), quiet = node.quiet.map((c) => late(c.b)), pip = node.own.map((c) => late(pips.courtships[c.k].b)), s = own.filter((x, i) => x < pip[i]).length, q = quiet.filter((x, i) => x > own[i]).length;
    put("SLOWS", s >= B.of, `${s} of ${own.length}: her step at the end ${mean(own)} cm a tick, ${mean(pip)} with the pips`); put("DPR1", q >= B.of, `${q} of ${quiet.length}: ${mean(quiet)} with dPR1 silenced`);
    const pairs = SING_PAGE.ways.flatMap((w) => page[w].map((c) => { const n = node[w].find((x) => x.k === c.k), r = CP.compareWays(n && n.b, c.b, { full: SING_PAGE.full.includes(c.k), song: true, k: c.k, way: w }); return { k: c.k, w, c, ...r, ok: !!n && r.ok && same(n.b.song.cells, c.b.song.cells) }; })), both = SING_PAGE.page.filter((k) => pairs.filter((x) => x.k === k && x.ok).length === 2).length;
    put("PAGE", both === SING_PAGE.page.length, `${both} of ${SING_PAGE.page.length} courtships, both ways${pairs.flatMap((x) => x.why).slice(0, 2).map((x) => `; ${x}`).join("")}`); const heard = pairs.filter((x) => x.c.b.samples === sounds[`${x.k} ${x.w}`]).length; put("SOUND", heard === 2 * SING_PAGE.page.length, `${heard} of ${pairs.length}`);
    const ms = pairs.flatMap((x) => x.c.b.ms.whole).sort((a, b) => a - b), at = (f) => ms[Math.max(0, Math.ceil(f * ms.length) - 1)]; put("D3-SING", at(0.5) <= B.median && at(0.95) <= B.p95, `median ${at(0.5)?.toFixed(1)} ms, p95 ${at(0.95)?.toFixed(1)} ms over ${ms.length} ticks`);
    const H = (...l) => l.every((x) => rows[x].held); return { whole, rows, claim: !whole ? "UNDECIDED" : !H("CUT", "LONG", "DPR1") ? "REFUTED" : H("PAGE", "SOUND", "D3-SING") ? "SUPPORTED" : "UNDECIDED" };
}
/** The Brier score over the eight rows and the claim (FILES alone if it misses). */
export function brierOf({ whole, rows, claim }) { const l = Object.entries(rows).filter(([k]) => whole || k === "FILES").map(([, r]) => (r.forecast - (r.held ? 1 : 0)) ** 2); if (whole) l.push((SING_PAGE.forecast.CLAIM - (claim === "SUPPORTED" ? 1 : 0)) ** 2); return sum(l) / l.length; }
