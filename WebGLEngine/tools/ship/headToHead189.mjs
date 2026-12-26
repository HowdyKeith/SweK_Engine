// WebGLEngine/tools/ship/headToHead189.mjs -- Round H189 (brain/HEAD_TO_HEAD.md): is a slowed step the card's clock, bin by bin, and does
// reading the clock bring the drop on? The library its command (headToHead189Cmd.mjs) and gate share. It runs H185's arm (runMix) for longer and
// grades it by the bin. Opens no device and starts no process: the arm's parts and the clock reader are handed in.
import * as H35 from "./headToHead135.mjs";
import { CELLS, parseRead, runMix } from "./headToHead185.mjs";
import { median } from "./headToHead177.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";

export { CELLS };
export const RUN_S = Object.freeze({ BUSY: 30, GAP30: 90, GAP30Q: 90, LAB: 90 }), SETTLE_S = 10, PAIRS = 3, SAME_AT = 100, BIN_S = 5, MIN_IN_BIN = 3, NEAR_S = 1;
export const SLOW = 1.5, WITHIN = 0.15, MOST = 0.9, MIN_SLOW = 10, MIN_READS = 100, DROPS = 0.5, FIRST_WITHIN_S = 15, COUNT_WITHIN = 3;
/** Cell i's runs in order: BUSY, then the pairs of gapped runs, then LAB. Which of a pair is read first swaps from pair to pair and cell to cell. */
export const runsOf = (i, pairs = PAIRS) => [{ id: "BUSY", mix: "BUSY" },
    ...Array.from({ length: pairs }, (_, p) => { const two = [{ id: `READ ${p + 1}`, mix: "GAP30" }, { id: `UNREAD ${p + 1}`, mix: "GAP30Q" }]; return (i + p) % 2 ? two.reverse() : two; }).flat(), { id: "LAB", mix: "LAB" }];

/** nvidia-smi's longer question: H185's five fields, then the driver's reason for the clock and the power draw. */
export const READ_MORE = Object.freeze(["--query-gpu=clocks.sm,clocks.mem,pstate,temperature.gpu,utilization.gpu,clocks_throttle_reasons.active,power.draw", "--format=csv,noheader,nounits"]);
export function parseMore(text) {
    const f = String(text).trim().split("\n")[0].split(",").map((s) => s.trim()), five = f.length === 7 ? parseRead(f.slice(0, 5).join(",")) : null;
    return five && { ...five, why: f[5], watts: Number.isFinite(Number(f[6])) ? Number(f[6]) : null };
}

const mid = (l) => (l.length ? median(l) : null), round2 = (v) => Math.round(v * 100) / 100;
/** What the round keeps of a run (runMix's result): five-second bins, every stamped step's pass and every reading. */
export function digest(r, seconds) {
    const steps = r.samples.filter((x) => x.gpu !== null), bins = [];
    const near = (at) => { let b = null; for (const k of r.reads) if (!b || Math.abs(k.at - at) < Math.abs(b.at - at)) b = k; return b && Math.abs(b.at - at) <= NEAR_S ? b.sm : null; };
    for (let from = 0; from < seconds; from += BIN_S) {
        const inside = (x) => x.at >= from && x.at < from + BIN_S, l = steps.filter(inside), k = r.reads.filter(inside), products = l.map((x) => [x.gpu, near(x.at)]).filter((p) => p[1] !== null).map((p) => p[0] * p[1]);
        bins.push({ from, steps: l.length, reads: k.length, pass: l.length >= MIN_IN_BIN ? median(l.map((x) => x.gpu)) : null, sm: mid(k.map((x) => x.sm)), mem: mid(k.map((x) => x.mem)), pstates: [...new Set(k.map((x) => x.pstate))].sort(),
                    product: products.length >= MIN_IN_BIN && k.length >= MIN_IN_BIN ? median(products) : null });
    }
    return { mix: r.mix, seconds: r.seconds, steps: r.samples.length, episodes: r.episodes, finite: r.finite, pins: r.pins, reads: r.reads.length, gap: mid(r.gaps), same: r.same, bins,
             raw: { at: steps.map((x) => round2(x.at)), pass: steps.map((x) => round2(x.gpu)), read: r.reads.map((x) => [round2(x.at), x.sm, x.mem, x.pstate, x.temp, x.util, x.why ?? null, x.watts ?? null]) } };
}
/** All of cell i: each run after its settling. opts.seconds shortens every run (a rehearsal). { RUN ID: digest } */
export async function runCell(i, parts, io, { settle = SETTLE_S, pairs = PAIRS, seconds = null, sameAt = SAME_AT, say = () => {} } = {}) {
    const c = CELLS[i], out = {};
    for (const { id, mix } of runsOf(i, pairs)) {
        const long = seconds ?? RUN_S[mix];
        if (settle > 0) await runMix(c, "BUSYQ", parts, io, { seconds: settle, sameAt });
        out[id] = digest(await runMix(c, mix, parts, io, { seconds: long, sameAt }), long);
        say(`${c.key} ${id}: ${out[id].steps} steps, pass by the bin ${out[id].bins.map((b) => (b.pass === null ? "-" : b.pass.toFixed(1))).join(" ")} ms`);
    }
    return out;
}

// ---------- grading ----------
// reading: { adapter, clock (nvidia-smi answered), cells: { KEY: { RUN ID: digest } } }
const cell = (r, c) => (r.cells || {})[c.key] || {}, isRead = (id) => id.startsWith("READ") || id === "LAB", ids = Object.freeze(runsOf(0).map((x) => x.id)), mixOf = (id) => runsOf(0).find((x) => x.id === id).mix;
/** A cell's back-to-back readings: { pass, product }, medians over BUSY's bins (null where there is none). */
export function baseOf(r, c) { const b = (cell(r, c).BUSY || { bins: [] }).bins, of = (k) => mid(b.map((x) => x[k]).filter((v) => v !== null)); return { pass: of("pass"), product: of("product") }; }
const slow = (bin, base) => bin.pass !== null && base.pass > 0 && bin.pass >= SLOW * base.pass;
/** Seconds to a run's first slow bin, or null when none is. */
export const firstSlow = (d, base) => { const b = d.bins.find((x) => slow(x, base)); return b ? b.from : null; };
export function checks(r) {
    const every = (f) => CELLS.every((c) => ids.every((id) => { const d = cell(r, c)[id]; return !!d && f(d, id, c); }));
    const busy = (c) => { const base = baseOf(r, c), l = (cell(r, c).BUSY || { bins: [] }).bins.filter((b) => b.product !== null); return l.length > 0 && l.every((b) => Math.abs(b.product / base.product - 1) <= WITHIN); };
    return [
        { id: 1, pass: adapterIsHardware(r.adapter) && !!r.clock, what: `adapter ${r.adapter}, clock ${r.clock ? "read" : "not readable"}` },
        { id: 2, pass: every((d, id) => d.seconds >= RUN_S[mixOf(id)] && d.finite && d.pins && d.bins.length === RUN_S[mixOf(id)] / BIN_S), what: "every run took its time, finite, on its pins" },
        { id: 3, pass: every((d, id, c) => { const b = (cell(r, c).BUSY || {}).same; return !!d.same && !!b && d.same.length === b.length && H35.maxDiff(d.same, b) === 0; }), what: `every run ends step ${SAME_AT} bit for bit where BUSY does` },
        { id: 4, pass: every((d, id) => !isRead(id) || d.reads >= MIN_READS), what: `at least ${MIN_READS} clock readings in every read run` },
        { id: 5, pass: CELLS.every(busy), what: `back to back, pass x clock stays within ${100 * WITHIN}% of its cell's median` },
    ];
}
export const PARTS = Object.freeze(["THE DROP COMES BACK", "THE CLOCK EXPLAINS IT", "READING DOES NOT BRING IT ON"]);
/** The numbers the parts are read off: { firsts: { read, unread } (seconds, RUN_S when never), drops: { read, unread }, counted, slowCounted, within } */
export function tally(r) {
    const firsts = { read: [], unread: [] }, drops = { read: 0, unread: 0 }; let counted = 0, slowCounted = 0, within = 0;
    for (const c of CELLS) {
        const base = baseOf(r, c);
        for (const id of ids) {
            const d = cell(r, c)[id]; if (!d || id === "BUSY") continue;
            if (id !== "LAB") { const w = isRead(id) ? "read" : "unread", f = firstSlow(d, base); firsts[w].push(f ?? RUN_S.GAP30); drops[w] += f !== null; }
            if (isRead(id)) for (const b of d.bins) if (b.product !== null) { counted++; slowCounted += slow(b, base); within += Math.abs(b.product / base.product - 1) <= WITHIN; }
        }
    }
    return { firsts, drops, counted, slowCounted, within };
}
/** Each part: true, false, or the reason it was not asked. */
export function partsOf(r) {
    const t = tally(r), runs = t.firsts.read.length + t.firsts.unread.length;
    return { [PARTS[0]]: t.drops.read + t.drops.unread >= DROPS * runs, [PARTS[1]]: t.slowCounted >= MIN_SLOW ? t.within >= MOST * t.counted : "NOT ASKED",
             [PARTS[2]]: Math.abs(mid(t.firsts.read) - mid(t.firsts.unread)) <= FIRST_WITHIN_S && Math.abs(t.drops.read - t.drops.unread) <= COUNT_WITHIN };
}
export const verdictOf = (r) => (checks(r).some((c) => !c.pass) ? "NOT WEIGHED" : Object.entries(partsOf(r)).map(([p, a]) => (a === true ? p : a === false ? "NOT " + p : `${p}: ${a}`)).join("; "));
export function report(r) {
    if (r.notRun) return ["NOT RUN: " + r.notRun];
    const soft = !adapterIsHardware(r.adapter), f = (v, n = 2) => (v === null || v === undefined || !Number.isFinite(v) ? "-" : v.toFixed(n));
    if (soft && !r.smoke) return [`adapter ${r.adapter}: software, measuring nothing (H103's rule)`];
    const out = soft ? [`adapter ${r.adapter}: software -- a rehearsal, the times mean nothing`] : [`adapter ${r.adapter}`, ...checks(r).map((c) => `check ${c.id} ${c.pass ? "ok" : "FAILED"}: ${c.what}`)];
    for (const c of CELLS) {
        const base = baseOf(r, c); if (!Object.keys(cell(r, c)).length) continue;
        out.push(`${c.key}: back to back ${f(base.pass)} ms a pass, pass x clock ${f(base.product, 0)}`);
        for (const [id, d] of Object.entries(cell(r, c))) { const first = firstSlow(d, base); out.push(`  ${id}: ${first === null ? "never slow" : `slow from ${first} s`}; pass ${d.bins.map((b) => f(b.pass, 1)).join(" ")}${isRead(id) || id === "BUSY" ? `; MHz ${d.bins.map((b) => f(b.sm, 0)).join(" ")}; x clock ${d.bins.map((b) => f(b.product === null ? null : b.product / base.product)).join(" ")}` : ""}`); }
    }
    const t = tally(r);
    return [...out, `dropped: ${t.drops.read} of ${t.firsts.read.length} read, ${t.drops.unread} of ${t.firsts.unread.length} unread; first slow bin at ${f(mid(t.firsts.read), 0)} s read, ${f(mid(t.firsts.unread), 0)} s unread; ${t.within} of ${t.counted} bins within ${100 * WITHIN}%, ${t.slowCounted} of them slow`,
            soft ? "VERDICT: none (a rehearsal)" : "VERDICT: " + verdictOf(r)];
}
