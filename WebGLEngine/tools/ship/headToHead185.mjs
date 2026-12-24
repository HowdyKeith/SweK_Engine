// WebGLEngine/tools/ship/headToHead185.mjs -- Round H185 (brain/HEAD_TO_HEAD.md): does the card slow down when it has gaps between steps?
// The library its command (headToHead185Cmd.mjs) and gate share. Opens no device and starts no process: the arms' parts, the clock reader
// and the older module's source are handed in.
import * as H35 from "./headToHead135.mjs";
import { median, stepper } from "./headToHead177.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { createState } from "../../physics/learned/nedoSolver.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";

export const RUN_S = 30, SETTLE_S = 10, TAIL_S = 15, EPISODE = 300, SAME_AT = 100, READ_EVERY_MS = 500, MIN_READS = 20, FRAME_MS = 1000 / 60;
export const SLOW = 1.3, RESTORED = 1.15, DROP = 0.8, EXPLAINED = 0.15, PACE = 1.2, SAME_TREE = 0.15, READ_FREE = 0.1, TWO = 2;
export const OLD_COMMIT = "fcc3a04eb78a97b064cd229d3c5a8ff80ef44844", OLD_FILES = Object.freeze(["nedoResidentPairs.mjs", "nedoResident.mjs"]);
export const CELLS = Object.freeze([["HANG", 5], ["HANG", 20], ["TWIST", 20]].map(([sheet, iterations]) => Object.freeze({ key: `${sheet} ${iterations}`, sheet, iterations })));
// gap: ms before each step; how: what fills it (spin the host, a second sheet's device steps, sleep to the next frame, the lab's path); read: ask the clock
export const MIXES = Object.freeze({
    BUSY: { how: "none", read: true }, GAP10: { how: "spin", gap: 10, read: true }, GAP30: { how: "spin", gap: 30, read: true }, FILL30: { how: "fill", gap: 30, read: true },
    FRAME: { how: "frame", read: true }, LAB: { how: "lab", read: true }, BUSYQ: { how: "none" }, GAP30Q: { how: "spin", gap: 30 }, OLDBUSY: { how: "none", old: true }, OLDLAB: { how: "lab", old: true },
});
export const MIX_IDS = Object.freeze(Object.keys(MIXES)), NEW_IDS = Object.freeze(MIX_IDS.filter((m) => !MIXES[m].old)), READ_IDS = Object.freeze(MIX_IDS.filter((m) => MIXES[m].read));
/** The mixes in the order cell i takes them: rotated by three places a cell, so no mix is always early. */
export const orderOf = (i, ids = MIX_IDS) => ids.map((_, k) => ids[(k + 3 * i) % ids.length]);

/** The older module's source with its imports pointed at this tree (the two older files at each other): { file: source }. show(file) reads one at OLD_COMMIT. */
export function oldSources(show, urlOf) {
    return Object.fromEntries(OLD_FILES.map((f) => [f, show(f).replace(/from "(\.{1,2}\/[^"]+)"/g, (m, p) => (OLD_FILES.includes(p.replace("./", "")) ? m : `from "${urlOf(p)}"`))]));
}
/** One line of nvidia-smi's csv (READ_ARGS): { sm, mem, pstate, temp, util } or null. */
export const READ_ARGS = Object.freeze(["--query-gpu=clocks.sm,clocks.mem,pstate,temperature.gpu,utilization.gpu", "--format=csv,noheader,nounits"]);
export function parseRead(text) {
    const f = String(text).trim().split("\n")[0].split(",").map((s) => s.trim()), sm = Number(f[0]);
    return f.length === 5 && sm > 0 ? { sm, mem: Number(f[1]), pstate: f[2], temp: Number(f[3]), util: Number(f[4]) } : null;
}

const armOf = (S, resident, stamped, contact = true) => resident.bind(S.model, S.graph, { gradient: LAB_GRADIENT, ...(contact ? { selfContact: S.contact, devicePairs: true } : { dispatch: "direct" }), ...(stamped ? { stampSteps: EPISODE } : {}) });
const rest = (S) => createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n));

/**
 * One mix of one cell, run for `seconds`. parts: { residents: { new, old }, networks }, io: { now, sleep, read } (read() -> Promise of a clock
 * reading or null). Every step is a sample { at (s since the mix began), ms, gpu (ms, null unstamped) }; clock readings carry the same `at`.
 */
export async function runMix(c, id, parts, io, { seconds = RUN_S, sameAt = SAME_AT } = {}) {
    const m = MIXES[id], S = { ...H35.sceneFor(c.sheet), iterations: c.iterations }, resident = m.old ? parts.residents.old : parts.residents.new, stamped = !m.old && !!parts.stampable;
    const out = { mix: id, samples: [], reads: [], gaps: [], finite: true, pins: true, same: null, episodes: 0 }, t0 = io.now(), at = () => (io.now() - t0) / 1000;
    let lastRead = -Infinity, reading = false, frameAt = io.now(), other = null;
    if (m.how === "lab") other = { S, s: rest(S), k: 0, ...stepper(S, "LT", parts, true) };
    if (m.how === "fill") { const F = { ...H35.sceneFor("HANG"), iterations: 5 }, sim = armOf(F, parts.residents.new, false, false); other = { S: F, s: rest(F), k: 0, sim, step: (s, k) => sim.step(s, H35.ctxAt(F, s.positions, k), { iterations: 5 }) }; }
    // the other sheet starts again from rest every episode too, so both stay on states they were made for
    const others = async () => { if (other.k === EPISODE) { other.k = 0; other.s = rest(other.S); if (other.sim) other.sim.load(other.s); } await other.step(other.s, other.k++); };
    while (at() < seconds) {
        const sim = armOf(S, resident, stamped), s = rest(S), mine = [];
        for (let k = 0; k < EPISODE && at() < seconds; k++) {
            const g0 = io.now();
            if (m.how === "spin") while (io.now() - g0 < m.gap);
            else if (m.how === "fill") while (io.now() - g0 < m.gap) await others();
            else if (m.how === "lab") await others();
            else if (m.how === "frame") { const wait = frameAt + FRAME_MS - io.now(); if (wait > 0) await io.sleep(wait); frameAt = Math.max(frameAt + FRAME_MS, io.now() - FRAME_MS); }
            out.gaps.push(io.now() - g0);
            if (m.read && !reading && io.now() - lastRead >= READ_EVERY_MS) { reading = true; lastRead = io.now(); const when = at(); io.read().then((v) => { if (v) out.reads.push({ at: when, ...v }); reading = false; }, () => { reading = false; }); }
            const ctx = H35.ctxAt(S, s.positions, k), t = io.now();
            await sim.step(s, ctx, { iterations: S.iterations });
            const ms = io.now() - t; mine.push({ at: at(), ms, gpu: null });
            out.finite = out.finite && s.positions.every(Number.isFinite); out.pins = out.pins && H35.pinsOn(S, s.positions, k);
            if (out.episodes === 0 && k === sameAt - 1) out.same = Float64Array.from(s.positions);
        }
        if (stamped) (await sim.readStamps()).forEach((ns, i) => { if (ns > 0) mine[i].gpu = ns / 1e6; });
        out.samples.push(...mine); out.episodes++; sim.destroy();
    }
    while (reading) await io.sleep(5);
    if (other && other.sim) other.sim.destroy();
    out.seconds = at(); return out;
}
/** What the round keeps of a mix: medians over its last TAIL_S and its first five seconds, and the pass second by second in five-second bins. */
export function digest(r, { seconds = RUN_S, tail = TAIL_S } = {}) {
    const mid = (l) => (l.length ? median(l) : null), late = (x) => x.at >= seconds - tail, gpu = (l) => mid(l.filter((x) => x.gpu !== null).map((x) => x.gpu)), S = r.samples, bins = [];
    for (let b = 0; b < seconds; b += 5) { const l = S.filter((x) => x.at >= b && x.at < b + 5), k = r.reads.filter((x) => x.at >= b && x.at < b + 5); bins.push({ from: b, steps: l.length, wall: mid(l.map((x) => x.ms)), gpu: gpu(l), sm: mid(k.map((x) => x.sm)) }); }
    const reads = r.reads.filter(late);
    return { mix: r.mix, seconds: r.seconds, steps: S.length, episodes: r.episodes, finite: r.finite, pins: r.pins, wall: mid(S.filter(late).map((x) => x.ms)), gpu: gpu(S.filter(late)), gap: mid(r.gaps), reads: r.reads.length, sm: mid(reads.map((x) => x.sm)), mem: mid(reads.map((x) => x.mem)),
             temp: mid(reads.map((x) => x.temp)), util: mid(reads.map((x) => x.util)), pstates: [...new Set(r.reads.map((x) => x.pstate))].sort(), bins, same: r.same };
}

// reading: { adapter, clock (nvidia-smi answered), old (the older files were read), cells: { KEY: { MIX: digest } } }
const pos = (v) => Number.isFinite(v) && v > 0, get = (r, c, m) => ((r.cells || {})[c.key] || {})[m], val = (r, c, m, f) => { const d = get(r, c, m); return d ? d[f] : null; };
const ratio = (r, c, a, b, f) => { const x = val(r, c, a, f), y = val(r, c, b, f); return pos(x) && pos(y) ? x / y : NaN; };
const wants = (r) => (r.old ? MIX_IDS : NEW_IDS);
export function checks(r) {
    const every = (f) => CELLS.every(f), same = (c, m) => { const a = get(r, c, m), b = get(r, c, "BUSY"); return a && b && a.same && b.same && a.same.length === b.same.length && H35.maxDiff(a.same, b.same) === 0; };
    const free = (c, a, b) => Math.abs(ratio(r, c, a, b, "gpu") - 1) <= READ_FREE;
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: every((c) => wants(r).every((m) => { const d = get(r, c, m); return d && d.seconds >= RUN_S && d.finite && d.pins && pos(d.wall); })), what: `every mix ran ${RUN_S} s, finite, on its pins` },
        { id: 3, pass: every((c) => NEW_IDS.every((m) => same(c, m))), what: `every new-tree mix ends step ${SAME_AT} bit-for-bit where BUSY does` },
        r.clock ? { id: 4, pass: every((c) => free(c, "BUSY", "BUSYQ") && free(c, "GAP30", "GAP30Q") && READ_IDS.every((m) => val(r, c, m, "reads") >= MIN_READS)), what: `reading the clock moved the pass by at most ${100 * READ_FREE}%, with at least ${MIN_READS} readings a mix` }
                : { id: 4, pass: true, what: "skipped: nvidia-smi did not answer" },
    ];
}
export const PARTS = Object.freeze(["GAPS SLOW IT", "FILLING RESTORES IT", "THE CLOCK DROPS", "THE CLOCK EXPLAINS IT", "THE PAGE'S PACE IS SLOWED", "LAB SLOWS IT", "THE OLD TREE IS THE SAME SPEED"]);
/** Each part: true, false, or the reason it was not asked. */
export function partsOf(r) {
    const count = (f) => CELLS.filter(f).length, slow = CELLS.filter((c) => ratio(r, c, "GAP30", "BUSY", "gpu") >= SLOW), near = (x, tol) => Math.abs(x - 1) <= tol;
    const answers = [
        slow.length >= TWO,
        slow.length ? slow.every((c) => ratio(r, c, "FILL30", "BUSY", "gpu") <= RESTORED) : "NOT ASKED",
        r.clock ? count((c) => ratio(r, c, "GAP30", "BUSY", "sm") <= DROP) >= TWO : "NOT RUN",
        !r.clock ? "NOT RUN" : slow.length ? slow.every((c) => near(ratio(r, c, "GAP30", "BUSY", "gpu") * ratio(r, c, "GAP30", "BUSY", "sm"), EXPLAINED)) : "NOT ASKED",
        count((c) => ratio(r, c, "FRAME", "BUSY", "gpu") >= PACE) >= TWO,
        count((c) => ratio(r, c, "LAB", "BUSY", "gpu") >= SLOW) >= TWO,
        r.old ? CELLS.every((c) => near(ratio(r, c, "OLDBUSY", "BUSYQ", "wall"), SAME_TREE) && near(ratio(r, c, "OLDLAB", "LAB", "wall"), SAME_TREE)) : "NOT RUN",
    ];
    return Object.fromEntries(PARTS.map((p, i) => [p, answers[i]]));
}
export function verdictOf(r) {
    if (checks(r).some((c) => !c.pass)) return "NOT WEIGHED";
    return Object.entries(partsOf(r)).map(([p, a]) => (a === true ? p : a === false ? "NOT " + p : `${p}: ${a}`)).join("; ");
}
export function report(r) {
    if (r.notRun) return ["NOT RUN: " + r.notRun];
    const soft = !adapterIsHardware(r.adapter), f = (v, d = 2) => (Number.isFinite(v) && v !== null ? v.toFixed(d) : "-");
    if (soft && !r.smoke) return [`adapter ${r.adapter}: software, measuring nothing (H103's rule)`];
    const out = soft ? [`adapter ${r.adapter}: software -- a rehearsal, the times mean nothing`] : [`adapter ${r.adapter}`, ...checks(r).map((c) => `check ${c.id} ${c.pass ? "ok" : "FAILED"}: ${c.what}`)];
    for (const c of CELLS) for (const m of MIX_IDS) {
        const d = get(r, c, m); if (!d) continue;
        out.push(`${c.key} ${m}: pass ${f(d.gpu)} ms, wall ${f(d.wall)} ms, gap ${f(d.gap, 1)} ms, ${d.steps} steps | SM ${f(d.sm, 0)} MHz, memory ${f(d.mem, 0)}, ${d.pstates.join("/") || "-"}, ${f(d.temp, 0)} C, ${f(d.util, 0)}% | pass by 5 s: ${d.bins.map((b) => f(b.gpu ?? b.wall)).join(" ")}`);
    }
    return [...out, soft ? "VERDICT: none (a rehearsal)" : "VERDICT: " + verdictOf(r)];
}
