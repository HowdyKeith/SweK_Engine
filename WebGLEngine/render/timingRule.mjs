// WebGLEngine/render/timingRule.mjs -- the timing rule (render/learned-denoiser-preregistration.md section 209): which of a GPU's
// realGpuRun runs a timing round reads.
//
//   gateOutcome(gate)    "green", "crashed" (its process died natively) or "red"
//   runOutcome(report)   "counts" (every gate green), "crashed" (some gate crashed) or "red"
//   countRuns(runs, o)   the warm-up, the counting runs, the rest with their outcomes, and whether the GPU's runs are complete or exhausted
//
// Section 209, fixed before this code: on each GPU a warm-up run "w" first, which never counts; then runs a, b, c ... in letter order,
// stopping at the second that counts or at six, whichever is first -- a stop that depends on outcomes, never on a value read. Every run
// that counts is used, beyond the second too (section 194). Fewer than two that count in six: no verdict on that GPU.
//
// What a crash is here: the GATE's own process ended natively -- on Windows an NTSTATUS error (0xC0000000 or above; an access violation
// is 0xC0000005, 3221225477), on POSIX one of CRASH_SIGNALS -- or, section 210's amendment, one of its FAIL lines reports a process that
// ended so (childCrashIn): "exit", "status" or "code", a space, and such a number in decimal or 0x-hex, or a crash signal named as a word.
// Section 209 alone left a caught child's crash red (round 88's Intel run a); which runs count is the same either way.
// Pure: no I/O, no clock.
"use strict";

/** The lowest Windows NTSTATUS error code: an exit status at or above it is a native crash. */
export const NTSTATUS_ERROR_MIN = 0xC0000000;
/** The POSIX signals a native crash ends on. */
export const CRASH_SIGNALS = Object.freeze(["SIGSEGV", "SIGBUS", "SIGILL", "SIGABRT", "SIGFPE"]);
/** Section 209's numbers: two runs that count, at most six made (the warm-up not among them). */
export const RUNS_NEED = 2;
export const RUNS_CAP = 6;
/** The warm-up run's letter. */
export const WARMUP = "w";

/** Section 210: does a FAIL line report a process that ended natively? "exit", "status" or "code", a space, then a number at or above
 *  NTSTATUS_ERROR_MIN (ten decimal digits, or 0x and eight hex digits); or a crash signal named as a word. */
export function childCrashIn(line) {
    if (typeof line !== "string") return false;
    for (const m of line.matchAll(/\b(?:exit|status|code) (?:(\d{10})|0x([0-9a-fA-F]{8}))\b/g)) { const v = m[1] !== undefined ? Number(m[1]) : parseInt(m[2], 16); if (v >= NTSTATUS_ERROR_MIN) return true; }
    return CRASH_SIGNALS.some((s) => new RegExp(`\\b${s}\\b`).test(line));
}

/** A gate of a realGpuRun report ({ ok, exit: { status, signal }, fails }): green, crashed (its own process, or section 210 a child in a FAIL line) or red. */
export function gateOutcome(gate) {
    if (!gate || typeof gate !== "object") throw new Error("timingRule: a gate is an object from a realGpuRun report");
    const exit = gate.exit || {}, status = exit.status, signal = exit.signal;
    if ((typeof signal === "string" && CRASH_SIGNALS.includes(signal)) || (Number.isInteger(status) && status >= NTSTATUS_ERROR_MIN)) return "crashed";
    if (Array.isArray(gate.fails) && gate.fails.some(childCrashIn)) return "crashed";
    return gate.ok === true ? "green" : "red";
}

/** A realGpuRun report ({ gates: [...] }): counts when every gate is green, crashed when any gate crashed, red otherwise. */
export function runOutcome(report) {
    if (!report || !Array.isArray(report.gates) || !report.gates.length) throw new Error("timingRule: a run is a realGpuRun report with its gates");
    const o = report.gates.map(gateOutcome);
    return o.includes("crashed") ? "crashed" : o.every((x) => x === "green") ? "counts" : "red";
}

/** The letter after `x` in a, b, c ... (the warm-up "w" is not a counted run's letter). */
const isRunLetter = (x) => typeof x === "string" && /^[a-z]$/.test(x) && x !== WARMUP;

/**
 * One GPU's runs for one round, [{ letter, report }], in the order they were made. The warm-up (letter "w") never counts; the others
 * must be lettered a, b, c ... in order. Returns { warmup: "w" | null, counting: [letters], notCounting: [{ letter, outcome }],
 * made, complete, exhausted, stopAt } -- `stopAt` the letter the rule stopped at (the second counting run, or the sixth made), null while
 * runs are owed; `complete` two or more count; `exhausted` six were made with fewer than two counting (no verdict on that GPU).
 */
export function countRuns(runs, { need = RUNS_NEED, cap = RUNS_CAP } = {}) {
    if (!Array.isArray(runs)) throw new Error("timingRule: the runs are a list of { letter, report }");
    const w = runs.filter((r) => r.letter === WARMUP);
    if (w.length > 1) throw new Error("timingRule: one warm-up run per GPU");
    if (w.length && runs[0].letter !== WARMUP) throw new Error("timingRule: the warm-up run comes first");
    const counted = runs.filter((r) => r.letter !== WARMUP);
    counted.forEach((r, i) => { if (!isRunLetter(r.letter) || r.letter !== "abcdefghijklmnopqrstuvxyz"[i]) throw new Error(`timingRule: the runs are lettered a, b, c ... in order -- run ${i + 1} is ${JSON.stringify(r.letter)}`); });
    const out = counted.map((r) => ({ letter: r.letter, outcome: runOutcome(r.report) }));
    let ok = 0, stopAt = null;
    for (let i = 0; i < out.length && stopAt === null; i++) { if (out[i].outcome === "counts") ok++; if (ok >= need || i + 1 >= cap) stopAt = out[i].letter; }
    const counting = out.filter((r) => r.outcome === "counts").map((r) => r.letter), notCounting = out.filter((r) => r.outcome !== "counts");
    return { warmup: w.length ? WARMUP : null, counting, notCounting, made: out.length, complete: counting.length >= need, exhausted: counting.length < need && out.length >= cap, stopAt };
}
