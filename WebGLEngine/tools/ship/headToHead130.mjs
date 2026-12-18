// WebGLEngine/tools/ship/headToHead130.mjs -- Round H130 of brain/HEAD_TO_HEAD.md (registered 2026-12-16)
// ---------------------------------------------------------------------------------------------------------------
// WHAT THE LAB'S CLOTH PROPOSER OFFERS OVER 300 STEPS: each sheet's proposer, registered and run exactly as
// /roundhouse/lab-scene-run does it (resetRegistry, registerAll, registerSlow, ready, runProposer), and the checks:
//   1  every probed verdict ran all its steps, finite, pins on target
//   2  the reference converged on >= 99.5% of the solves pooled over every probed run (H101's bar; amended, see the round)
//   3  DRAPE at 10 equals H128's exact-10 and HANG/TWIST equal H104 at every probed count, to 3 significant figures
//   4  the search's trail is consistent: nothing accepted below the boundary it reports, nothing refused above it
// Reads the two earlier result files it compares against; writes nothing.
// ---------------------------------------------------------------------------------------------------------------

export const SHEETS = Object.freeze(["HANG", "DRAPE", "TWIST"]);
export const POOLED_BAR = 0.995, SIG = 3;

/** One sheet through the registry, as the route does. P, K: physics/proposers.mjs and physics/knobRegistry.mjs. */
export async function runSheet(sheet, P, K, now = () => Date.now()) {
    P.resetRegistry(); K.registerAll(); K.registerSlow();
    const id = "nedo-cloth-" + sheet.toLowerCase(), p = P.getProposer(id);
    if (typeof p.ready === "function") await p.ready();
    const t0 = now(), r = P.runProposer(id), seconds = (now() - t0) / 1000;
    const trail = r.scored.map((e) => ({ iterations: e.candidate.iterations, arm: e.verdict.arm, pass: e.verdict.pass, reason: e.verdict.reason,
        median: e.verdict.median, max: e.verdict.max, steps: e.verdict.steps, ran: e.verdict.ran, finite: e.verdict.finite, pins: e.verdict.pins,
        refConverged: e.verdict.refConverged, yardstick: e.verdict.yardstick, reference: e.verdict.reference })).sort((a, b) => a.iterations - b.iterations);
    return { sheet, id, accepted: r.accepted ? r.accepted.iterations : null, trail, seconds,
             searched: r.searched ? { boundary: r.searched.boundary, failingSide: r.searched.failingSide, bracketed: r.searched.bracketed, boundaryVerified: r.searched.boundaryVerified, directionOk: r.searched.directionOk, why: r.searched.why } : null };
}

const sig = (x) => (x === null || x === undefined ? null : Number(Number(x).toPrecision(SIG)));
/** The earlier readings check 3 compares against: { DRAPE: { 10: {median,max} }, HANG: {...}, TWIST: {...} }. */
export function priorReadings(h104, h128) {
    const out = { HANG: {}, DRAPE: {}, TWIST: {} };
    for (const s of h104.sheets) if (s.scene !== "DRAPE") for (const k in s.table) out[s.scene][k] = { median: s.table[k].median, max: s.table[k].max, from: "H104" };
    const e = h128.table["exact-10"]; out.DRAPE[10] = { median: e.median, max: e.max, from: "H128" };
    return out;
}

/** The four checks on the three sheets' records. */
export function checks(records, prior, steps = 300) {
    const all = records.flatMap((r) => r.trail.map((t) => ({ ...t, sheet: r.sheet })));
    const c1 = all.every((t) => t.steps === steps && t.ran === steps && t.finite === true && t.pins === true);
    const solves = all.reduce((a, t) => a + t.ran, 0), conv = all.reduce((a, t) => a + (t.refConverged || 0), 0);
    const c2 = solves > 0 && conv / solves >= POOLED_BAR;
    const compared = [];
    for (const t of all) {
        const p = prior[t.sheet] && prior[t.sheet][t.iterations];
        if (!p) continue;
        compared.push({ sheet: t.sheet, iterations: t.iterations, from: p.from, median: [sig(t.median), sig(p.median)], max: [sig(t.max), sig(p.max)],
                        same: sig(t.median) === sig(p.median) && sig(t.max) === sig(p.max) });
    }
    const c3 = compared.every((c) => c.same);
    const c4 = records.every((r) => {
        const acc = r.accepted;
        return r.trail.every((t) => (acc === null ? t.pass === false : (t.iterations < acc ? t.pass === false : t.iterations === acc ? t.pass === true : true)))
            && (acc === null || r.trail.filter((t) => t.iterations > acc).every((t) => t.pass === true));
    });
    return { c1, c2, c3, c4, pooled: { converged: conv, solves, fraction: solves ? conv / solves : null }, compared, weighed: c1 && c2 && c3 && c4 };
}

export const verdictLine = (records) => "THE LAB OFFERS: " + records.map((r) => `${r.sheet} ${r.accepted ?? "NONE"}`).join(" / ");
