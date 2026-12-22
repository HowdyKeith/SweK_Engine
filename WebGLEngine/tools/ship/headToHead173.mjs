// WebGLEngine/tools/ship/headToHead173.mjs -- Round H173 (brain/HEAD_TO_HEAD.md): FOLD run long enough to fold (300 steps; the
// pinned edge turns over by step 240), with H136's pairing (the lab's per-iteration path against the resident step) and H138's
// visible crossing count (paths C and R from H136's 5 starts). Graded by headToHead173-selfcheck.mjs; run by headToHead173Cmd.mjs.
import * as H35 from "./headToHead135.mjs";
import * as H136 from "./headToHead136.mjs";
import * as H138 from "./headToHead138.mjs";

export const SCENE = "FOLD", STEPS = 300, SEEDS = H136.SEEDS, PATHS = H138.PATHS, MIN_CONTACT_STEPS = 50, PAIRED_TOL = H35.PAIRED_TOL;

/** The paired run's rows (H136.runPaired) -> H135's summary plus how many steps carried a pair and the first that did. */
export function pairedSummary(rows) {
    const firstPair = rows.findIndex((r) => r.pairs > 0), firstOver = rows.findIndex((r) => r.diff > PAIRED_TOL);
    return { ...H35.summarise(rows, []), contactSteps: rows.filter((r) => r.pairs > 0).length, firstPair, firstOver };
}

export const runPaired = (arms, opts = {}) => H136.runPaired(SCENE, arms, { steps: STEPS, ...opts });
export const runVisible = (path, seed, arms, opts = {}) => H138.runOne(SCENE, path, seed, arms, { steps: STEPS, ...opts });

const runOf = (reading, p, k) => reading.runs.find((r) => r.scene === SCENE && r.path === p && r.seed === k);
export function checks(reading) {
    const p = reading.paired, runs = reading.runs || [];
    const full = PATHS.every((q) => SEEDS.every((k) => runOf(reading, q, k))) && runs.length === PATHS.length * SEEDS.length;
    const cs = runs.filter((r) => r.path === "C"), leaks = cs.flatMap((r) => (r.onsets || []).filter((o) => o.status === "FILTERED" && o.visible)), over = runs.reduce((a, r) => a + r.visibleOverScope, 0);
    return [
        { id: "V1", pass: !!p && p.contactSteps >= MIN_CONTACT_STEPS, what: `contact reached: the paired run carries a self-contact pair on ${p ? p.contactSteps : 0} of ${p ? p.steps : 0} steps (needs ${MIN_CONTACT_STEPS}); first at step ${p ? p.firstPair : "-"}` },
        { id: "V2", pass: reading.steps === STEPS && !!p && p.steps === STEPS && full && runs.every((r) => r.steps === STEPS && r.finite && r.pins),
          what: `${runs.length} of ${PATHS.length * SEEDS.length} visible-count runs and the paired run at ${STEPS} steps; short ${runs.filter((r) => r.steps !== STEPS).length}, non-finite ${runs.filter((r) => !r.finite).length}, pin misses ${runs.filter((r) => !r.pins).length}` },
        { id: "V3", pass: cs.length === SEEDS.length && !leaks.length && !over, what: `${leaks.length} filtered-route onset(s) counted visible; ${over} step(s) with visible above in-reach` },
    ];
}

export function verdictOf(reading) {
    const c = checks(reading);
    if (!c.every((x) => x.pass)) return { weighed: false, verdict: "NOT WEIGHED (" + c.filter((x) => !x.pass).map((x) => x.id).join(", ") + ")" };
    const p = reading.paired, agree = p.worstDiff <= PAIRED_TOL && p.pairMismatches.length === 0;
    const dirty = reading.runs.filter((r) => r.visible > 0);
    return { weighed: true, agree, clean: !dirty.length,
             verdict: [agree ? "AGREE" : `DISAGREES (worst ${p.worstDiff.toExponential(2)} m at step ${p.worstStep}, first over at step ${p.firstOver}; pair sets differ on ${p.pairMismatches.length} step(s))`,
                       dirty.length ? "NOT CLEAN (" + dirty.map((r) => `${r.path} seed ${r.seed} from step ${r.firstVisible}`).join(", ") + ")" : "CLEAN"].join("; ") };
}

export function report(reading) {
    const p = reading.paired, out = [`[h173] FOLD, ${reading.steps} steps (${reading.adapter || "adapter unknown"})`];
    if (p) out.push(`[h173] paired: worst drift ${p.worstDiff.toExponential(2)} m at step ${p.worstStep}; pairs on ${p.contactSteps} steps (first ${p.firstPair}, most ${p.maxPairs}); pair sets differ on ${p.pairMismatches.length}`);
    for (const r of reading.runs || []) out.push(`[h173] ${r.path} seed ${r.seed}: crossing-steps ${r.all} in all, ${r.inScope} in reach, ${r.visible} visible${r.firstVisible >= 0 ? " (first " + r.firstVisible + ")" : ""}${r.finite ? "" : ", NON-FINITE"}${r.pins ? "" : ", PIN MISS"}`);
    for (const c of checks(reading)) out.push(`[h173] ${c.pass ? "ok  " : "FAIL"} ${c.id} ${c.what}`);
    out.push("[h173] VERDICT: " + verdictOf(reading).verdict);
    return out;
}
