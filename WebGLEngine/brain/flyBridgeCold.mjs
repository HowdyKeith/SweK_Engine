// WebGLEngine/brain/flyBridgeCold.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyBridgeCold-selfcheck.mjs (pure) and tools/ship/flyBridgeColdRun-selfcheck.mjs (the real processes; the rig).
// Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 53 (committed at c547c7020, before this file existed). The rows are H1 to H8.
//
// CAN THE FIRST RIG RUN'S SLOW BRIDGE COPIES BE REPRODUCED IN A FRESH NODE PROCESS, AND BY WHAT? 50.4 read the tuned copy at 4.2 x the reference in node (6.741 against 1.622 ms) and the page normal; the second run hours later read
// 1.02 x, and eight fresh processes (52.2) 0.95 to 1.05 x. This module is the pure half of the experiment: the conditions a fresh child process is started under (a control, `--jitless`, `--no-opt`, `--single-threaded`, busy siblings
// as many as there are cores, and the control again), the argv of a child, the fingerprint test (a condition REPRODUCES the first run's fingerprint F when the median over its processes of tuned over reference is at least 3.0),
// the rows H1 to H7 and the words. The measurement of one process is brain/flyBridgeSpread.mjs's measureProcess, unchanged. Pure: no node import, no process, no clock; the command (tools/ship/flyBridgeCold.mjs) starts the
// processes. NOTHING HERE ASSERTS ON TIME; the rows say HELD, MISSED or NOT READ.
"use strict";

/** The experiment's size (a try-out size on purpose: --jitless is many times slower than the optimised loop and each child has an allowance). */
export const COLD_REGISTERED = Object.freeze({ processes: 3, frames: 60, passes: 2 });
/** The conditions, in the order they run. `flags` go before the script on the child's command line; `siblings` is 0, or "cores" for as many spinning processes as the machine has cores. C0b is the control again. */
export const CONDITIONS = Object.freeze([
    Object.freeze({ id: "C0", label: "none (the control)", flags: Object.freeze([]), siblings: 0 }),
    Object.freeze({ id: "C1", label: "--jitless (no compiler at all)", flags: Object.freeze(["--jitless"]), siblings: 0 }),
    Object.freeze({ id: "C2", label: "--no-opt (no optimising compiler)", flags: Object.freeze(["--no-opt"]), siblings: 0 }),
    Object.freeze({ id: "C3", label: "--single-threaded (no background compile or collection thread)", flags: Object.freeze(["--single-threaded"]), siblings: 0 }),
    Object.freeze({ id: "C4", label: "busy siblings, one per core", flags: Object.freeze([]), siblings: "cores" }),
    Object.freeze({ id: "C0b", label: "none again (the control at the end)", flags: Object.freeze([]), siblings: 0 }),
]);
/** The bounds of register 53's rows (ratios; seconds). Not moved after a read. */
export const COLD_THRESHOLDS = Object.freeze({ fingerprint: 3.0, controlTunedLo: 0.8, controlTunedHi: 1.25, controlDeltaMax: 0.5, jitlessRefOver: 3.0, refOverControl: 1.3, loadWithin: 0.25, controlsWithin: 1.3, gateSeconds: 240 });
const EPS = 1e-9;
const le = (a, b) => Number.isFinite(a) && a <= b + EPS;
const ge = (a, b) => Number.isFinite(a) && a >= b - EPS;
const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(3) : x.toFixed(1)) : String(x));
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : String(x));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const median = (xs) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN; };

/** The condition with this id, or null. */
export const conditionOf = (id) => CONDITIONS.find((c) => c.id === id) || null;
/** How many busy siblings the condition starts on a machine with `cores` cores (a whole number from 0). Pure. */
export function siblingsFor(cond, cores) {
    if (!cond || typeof cond !== "object") throw new Error("siblingsFor: a condition");
    if (cond.siblings === "cores") { if (!Number.isInteger(cores) || cores < 1) throw new Error(`siblingsFor: cores ${cores} -- a whole number, at least 1`); return cores; }
    if (!Number.isInteger(cond.siblings) || cond.siblings < 0) throw new Error(`siblingsFor: ${cond.siblings}`);
    return cond.siblings;
}
/** A child's argv (after the node binary): the condition's flags, the script, then the child's own arguments. `childIndex` counts from 0 within the condition's processes; the child gets it as --child (from 1). */
export function argvFor(cond, script, childIndex, frames, passes) {
    if (!cond || !Array.isArray(cond.flags)) throw new Error("argvFor: a condition");
    if (!Number.isInteger(childIndex) || childIndex < 0) throw new Error(`argvFor: child ${childIndex} -- a whole number from 0`);
    return [...cond.flags, script, "--child", String(childIndex + 1), "--frames", String(frames), "--passes", String(passes)];
}

/** One condition's fingerprint from its processes (each a measureProcess record): the medians of the reference, of tuned over reference and of delta over reference, and the processes' own ratios. */
export function fingerprint(procs) {
    const P = (Array.isArray(procs) ? procs : []).filter((p) => p && p.kinds && p.kinds.reference && p.kinds.tuned && p.kinds.delta);
    const ref = P.map((p) => p.kinds.reference.median), tr = P.map((p) => p.kinds.tuned.median / p.kinds.reference.median), dr = P.map((p) => p.kinds.delta.median / p.kinds.reference.median);
    return { n: P.length, ref, refMedian: median(ref), tunedOverRef: tr, tunedOverRefMedian: median(tr), deltaOverRef: dr, deltaOverRefMedian: median(dr) };
}
/** True when the condition's median tuned over reference is at least the registered 3.0. */
export const reproducesF = (fp) => ge(fp.tunedOverRefMedian, COLD_THRESHOLDS.fingerprint);

/**
 * The rows of register 53, H1 to H7, from r = { groups: [{ id, processes: [measureProcess's record plus execArgv, siblingsStarted, siblingsAlive] }] }. H8 is the gate's clock: see gateRow.
 * Each row { id, text, held (true, false or null for NOT READ), detail }. H5 is read only where H4 holds.
 */
export function coldRows(r) {
    const th = COLD_THRESHOLDS, G = (r && Array.isArray(r.groups) ? r.groups : []), by = Object.fromEntries(G.map((g) => [g.id, g])), fp = Object.fromEntries(G.map((g) => [g.id, fingerprint(g.processes)]));
    const C0 = fp.C0, rows = [];
    const full = (id) => !!by[id] && fp[id] && fp[id].n === (by[id].processes || []).length && fp[id].n >= 1;
    rows.push({ id: "H1", text: `C0: every process has tuned over reference in ${th.controlTunedLo} to ${th.controlTunedHi} and delta over reference at most ${th.controlDeltaMax}`,
        held: full("C0") && C0.tunedOverRef.every((x) => ge(x, th.controlTunedLo) && le(x, th.controlTunedHi)) && C0.deltaOverRef.every((x) => le(x, th.controlDeltaMax)),
        detail: full("C0") ? `tuned over reference ${C0.tunedOverRef.map(f2).join(", ")}; delta over reference ${C0.deltaOverRef.map(f2).join(", ")}` : "no C0 processes" });
    const procsAll = G.flatMap((g) => (g.processes || []).map((p) => ({ g, p }))), wrong = procsAll.filter(({ g, p }) => !eq(p.execArgv, (conditionOf(g.id) || { flags: null }).flags));
    const c4 = by.C4, sibBad = c4 ? (c4.processes || []).filter((p) => !(Number.isInteger(p.siblingsStarted) && p.siblingsStarted >= 1 && p.siblingsAlive === p.siblingsStarted)) : [];   // a run without C4 (a try-out) has no siblings to read
    rows.push({ id: "H2", text: "every child ran under exactly the flags its condition names, and in C4 the busy siblings alive when each child finished were the number started",
        held: procsAll.length > 0 && wrong.length === 0 && sibBad.length === 0,
        detail: `${procsAll.length} processes; ${wrong.length} with other flags than their condition's${wrong.length ? " (" + wrong.map(({ g, p }) => `${g.id}: ${JSON.stringify(p.execArgv)}`).join("; ") + ")" : ""}; C4 siblings ${c4 ? (c4.processes || []).map((p) => `${p.siblingsAlive}/${p.siblingsStarted}`).join(", ") : "no C4"}` });
    const c1 = fp.C1;
    rows.push({ id: "H3", text: `C1 (--jitless): the reference median is at least ${th.jitlessRefOver} x C0's`, held: full("C0") && full("C1") && ge(c1.refMedian / C0.refMedian, th.jitlessRefOver),
        detail: full("C0") && full("C1") ? `${f(c1.refMedian)} ms against ${f(C0.refMedian)} ms: ${f2(c1.refMedian / C0.refMedian)} x` : "C0 or C1 missing" });
    const tried = ["C1", "C2", "C3", "C4"].filter((id) => full(id)), repro = tried.filter((id) => reproducesF(fp[id]));
    rows.push({ id: "H4", text: `F is reproduced by at least one of C1 to C4 (its median tuned over reference is ${th.fingerprint.toFixed(1)} or more)`, held: tried.length === 4 && repro.length > 0,
        detail: `median tuned over reference: ${["C0", ...tried, "C0b"].filter((id) => full(id)).map((id) => `${id} ${f2(fp[id].tunedOverRefMedian)}`).join(", ")}${repro.length ? "; reproduced by " + repro.join(", ") : ""}` });
    if (rows[3].held !== true) rows.push({ id: "H5", text: `where H4 holds: each reproducing condition's reference median is at least ${th.refOverControl} x C0's`, held: null, detail: "NOT READ: H4 was not held" });
    else rows.push({ id: "H5", text: `where H4 holds: each reproducing condition's reference median is at least ${th.refOverControl} x C0's`, held: full("C0") && repro.every((id) => ge(fp[id].refMedian / C0.refMedian, th.refOverControl)),
        detail: full("C0") ? repro.map((id) => `${id} ${f2(fp[id].refMedian / C0.refMedian)} x`).join(", ") : "no C0" });
    const c4m = fp.C4 && fp.C4.tunedOverRefMedian, c0m = C0 && C0.tunedOverRefMedian;
    rows.push({ id: "H6", text: `load alone is not the cause: C4's median tuned over reference is within ${Math.round(th.loadWithin * 100)} percent of C0's`, held: full("C0") && full("C4") && Number.isFinite(c4m) && Math.abs(c4m / c0m - 1) <= th.loadWithin + EPS,
        detail: full("C0") && full("C4") ? `C4 ${f2(c4m)} against C0 ${f2(c0m)} (${f2(c4m / c0m)} x)` : "C0 or C4 missing" });
    const cb = fp.C0b, rr = full("C0") && full("C0b") ? cb.refMedian / C0.refMedian : NaN;
    rows.push({ id: "H7", text: `the two controls agree: C0b's reference median is within ${th.controlsWithin} x of C0's`, held: Number.isFinite(rr) && rr <= th.controlsWithin + EPS && rr >= 1 / th.controlsWithin - EPS,
        detail: Number.isFinite(rr) ? `C0b ${f(cb.refMedian)} ms against C0 ${f(C0.refMedian)} ms (${f2(rr)} x)` : "C0 or C0b missing" });
    return rows;
}

/** Row H8, the gate's own clock: the Run gate runs in at most 240 s on the rig (platform win32); elsewhere it is printed and NOT READ. */
export function gateRow(seconds, platform) {
    const th = COLD_THRESHOLDS, text = `the Run gate takes ${th.gateSeconds} s or less on the rig`;
    if (platform !== "win32") return { id: "H8", text, held: null, detail: `NOT READ: this is ${platform}, not the rig (win32); the gate took ${f(seconds)} s` };
    return { id: "H8", text, held: le(seconds, th.gateSeconds), detail: `${f(seconds)} s` };
}

/** The registered words (register 53). `rows` is coldRows(r); `r` the record. Returns the one line the experiment may say. */
export function coldWords(rows, r) {
    const h = (id) => (rows.find((x) => x.id === id) || {}).held;
    if (h("H2") !== true) return "NOT READ: THE CONDITIONS DID NOT APPLY (H2 MISSED), WHATEVER THE OTHER ROWS SAY";
    const fp = Object.fromEntries(((r && r.groups) || []).map((g) => [g.id, fingerprint(g.processes)])), repro = ["C1", "C2", "C3", "C4"].filter((id) => fp[id] && fp[id].n > 0 && reproducesF(fp[id]));
    if (repro.length) return `THE FIRST RIG RUN'S SLOW BRIDGE COPIES CAN BE REPRODUCED IN A FRESH NODE PROCESS BY: ${repro.map((id) => (conditionOf(id) || { label: id }).label).join("; ")} (THIS SHOWS A MECHANISM THAT FITS, NOT THAT IT WAS THE CAUSE)`;
    return "THE FIRST RIG RUN'S SLOW BRIDGE COPIES WERE NOT REPRODUCED BY ANY OF THE FOUR CONDITIONS TRIED";
}

/** The report as lines. Pure. r = { groups, platform, nodeVersion, frames, passes, cores, shortened }. */
export function formatCold(r) {
    const L = [], G = r.groups || [];
    L.push(`  ----  ${G.length} conditions of ${G.length ? (G[0].processes || []).length : 0} fresh node processes each on ${r.platform || "?"}, node ${r.nodeVersion || "?"}, ${r.cores || "?"} cores; the smooth bridge over the loom's ${r.frames} frames, ${r.passes} passes a copy, no warm-up`);
    for (const g of G) {
        const c = conditionOf(g.id) || { label: g.id }, fp = fingerprint(g.processes);
        L.push(`  ----  ${g.id} ${c.label}: reference ${(g.processes || []).map((p) => f(p.kinds.reference.median)).join(", ")} ms; tuned over reference ${fp.tunedOverRef.map(f2).join(", ")} (median ${f2(fp.tunedOverRefMedian)}); delta over reference ${fp.deltaOverRef.map(f2).join(", ")}${(g.processes || []).length && g.processes[0].siblingsStarted ? `; busy siblings ${g.processes.map((p) => p.siblingsAlive + "/" + p.siblingsStarted).join(", ")}` : ""}`);
    }
    const rows = coldRows(r);
    for (const x of rows) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    L.push(`  ----  WORDS: ${coldWords(rows, r)}`);
    return L;
}

/** The registered experiment this module holds: brain/FLY_ENGINE_VIEW_WIP.md section 53, committed at c547c7020 before this file existed, and its forecasts. */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 53, registeredAt: "c547c7020", forecasts: Object.freeze(["H1", "H2", "H3", "H4", "H5", "H6", "H7", "H8"]) });
