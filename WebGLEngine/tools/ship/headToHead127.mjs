// WebGLEngine/tools/ship/headToHead127.mjs -- Round H127 of brain/HEAD_TO_HEAD.md (registered 2026-12-15)
// ---------------------------------------------------------------------------------------------------------------
// H126'S TIMING, RUN ALONE ON A QUIET BOX. H126 was NOT WEIGHED on its load check only (its command timed 30 s after
// three parallel runs). This round re-runs H126's own timing function, unchanged, after waiting for the one-minute
// load average to fall below QUIET; it is a re-measurement of numbers already seen, and the registration says so.
//   1  the network files are the blobs H126 graded (so its bit-identity checks carry)
//   2  H126's check 3 unchanged: every load reading before a timed call below LOAD_SHARE x cores
//   3  the timing covers SIDES with REPS calls of each
// Reads nothing from disk: the command hands in the blob hashes and the timing.
// ---------------------------------------------------------------------------------------------------------------

import { SIDES, REPS, FASTER, LOAD_SHARE } from "./headToHead126.mjs";

export { SIDES, REPS, FASTER, LOAD_SHARE };
export const QUIET = 1.0, POLL_S = 10, GIVE_UP_S = 900;
export const BLOBS = Object.freeze({
    "physics/learned/nedoNetFast.mjs": "86e467850cfb2cfaa89a887d71cac78372518791",
    "physics/learned/nedoNet.mjs": "3d6c3aa224dafaad86a9f56a05183629aa43030a",
});
// H126's unweighed speed-ups, for prediction R2.
export const H126_FACTOR = Object.freeze({ 21: 2.25, 41: 2.39, 81: 2.30 });

const num = (x) => typeof x === "number" && Number.isFinite(x);

/** res: { blobs: {path: hash}, cores, timing: [{side, n, old, fast, factor, maxLoad}], notRun? } */
export function checksOf(res) {
    const t = Array.isArray(res.timing) ? res.timing : [];
    const c1 = !!res.blobs && Object.entries(BLOBS).every(([p, h]) => res.blobs[p] === h);
    const c2 = num(res.cores) && res.cores > 0 && t.length === SIDES.length && t.every((x) => num(x.maxLoad) && x.maxLoad < LOAD_SHARE * res.cores);
    const c3 = t.length === SIDES.length && SIDES.every((s) => t.some((x) => x.side === s && x.n === s * s && x.reps === REPS && num(x.old) && num(x.fast) && x.old > 0 && x.fast > 0));
    const checks = [c1, c2, c3];
    return { checks, failed: checks.map((ok, i) => (ok ? null : i + 1)).filter(Boolean), weighed: !res.notRun && checks.every(Boolean) };
}

export function verdictOf(res) {
    if (res.notRun) return { weighed: false, line: "NOT RUN: " + res.notRun };
    const ch = checksOf(res);
    if (!ch.weighed) return { weighed: false, line: "NOT WEIGHED: check " + ch.failed.join(", ") + " failed" };
    const t21 = res.timing.find((t) => t.side === 21), f = t21.old / t21.fast;
    return { weighed: true, faster: f >= FASTER,
             line: (f >= FASTER ? "FASTER" : "NOT FASTER") + ` AT 21 x 21: ${f.toFixed(2)}x (${t21.old.toFixed(1)} -> ${t21.fast.toFixed(1)} ms per call); ` +
                   res.timing.map((t) => `${t.side} x ${t.side}: ${(t.old / t.fast).toFixed(2)}x`).join(", ") };
}

/** R2: each size within 10% of H126's unweighed factor. */
export const nearH126 = (res) => (res.timing || []).length === SIDES.length && res.timing.every((t) => Math.abs(t.old / t.fast / H126_FACTOR[t.side] - 1) <= 0.1);

export function report(res) {
    const out = ["[h127] VERDICT " + verdictOf(res).line];
    if (res.notRun) return out;
    if (res.waitedS !== undefined) out.push(`[h127] waited ${res.waitedS} s for the one-minute load to fall below ${QUIET} (it read ${num(res.startLoad) ? res.startLoad.toFixed(2) : "?"})`);
    for (const [p, h] of Object.entries(BLOBS)) out.push(`[h127] ${p}: ${res.blobs && res.blobs[p] === h ? "H126's file" : "CHANGED (" + (res.blobs && res.blobs[p]) + ")"}`);
    for (const t of res.timing || []) out.push(`[h127] ${t.side} x ${t.side} (${t.n} vertices): old ${t.old.toFixed(1)} ms, fast ${t.fast.toFixed(1)} ms, ${(t.old / t.fast).toFixed(2)}x (H126 read ${H126_FACTOR[t.side]}x); load at most ${t.maxLoad.toFixed(2)} on ${res.cores} cores`);
    out.push(`[h127] every size within 10% of H126: ${nearH126(res)}`);
    return out;
}
