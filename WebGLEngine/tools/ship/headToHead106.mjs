// WebGLEngine/tools/ship/headToHead106.mjs -- H106's library (brain/HEAD_TO_HEAD.md, Round H106: NeDO's self-contact,
// stage A). Holds physics/xpbd/clothSelfContact.mjs to NeDO's own kernels (tools/ship/nedo-contact-fixtures.json,
// made by tools/ship/nedoFixtures.py --self-contact). Reads nothing from disk: the command hands in the fixtures.
//
// AMENDMENT, made while building and before any comparison was run: check 1 was registered as "the port's pair SETS
// equal NeDO's". NeDO's detector is Triton and cannot run on a CPU, so there is no NeDO pair set to compare with.
// Check 1 is instead (a) the port's filter keys equal NeDO's own (topology.py, written into the fixtures) and (b) the
// port's grid search returns exactly the brute-force pair set. NeDO's energy was given every pair its filter keeps,
// which equals any search that misses no pair within the query radius.
import * as IP from "../../physics/xpbd/incrementalPotential.mjs";
import * as SC from "../../physics/xpbd/clothSelfContact.mjs";

export const TERM_REL = 1e-5, TERM_ABS = 1e-12, GRAD_REL = 1e-6, EXACT_REL = 1e-6, FD_H = 1e-8;
export const CASES = Object.freeze(["folded", "crossed", "clear"]);

export function caseOf(c) {
    const n = c.rest.length / 3, m = IP.buildClothModel(c.rest, c.faces, c.pinned.map(Boolean), IP.NEDO_MATERIAL);
    const F = SC.filterKeys(m.faces, m.edges, n), x = Float64Array.from(c.x);
    const P = SC.detect(x, m.faces, m.edges, F), B = SC.detect(x, m.faces, m.edges, F, { brute: true });
    const base = { inertial: Float64Array.from(c.inertial), current: Float64Array.from(c.current), planes: null }, ctx = { ...base, clothPairs: P };
    const ev = IP.evaluate(m, x, ctx, { gradient: "nedo" }), ev0 = IP.evaluate(m, x, base, { gradient: "nedo" });
    const same = (set, list) => set.size === list.length && list.every((k) => set.has(k));
    let gm = 0, gAll = 0, gRest = 0, gCloth = 0;
    for (let i = 0; i < x.length; i++) {
        gm = Math.max(gm, Math.abs(c.grad[i]));
        gAll = Math.max(gAll, Math.abs(ev.grad[i] - c.grad[i]));
        gRest = Math.max(gRest, Math.abs(ev0.grad[i] - c.gradNoPairs[i]));
        gCloth = Math.max(gCloth, Math.abs((ev.grad[i] - ev0.grad[i]) - (c.grad[i] - c.gradNoPairs[i])));
    }
    const term = (k) => ({ port: ev.terms[k], nedo: c.terms[k], ok: Math.abs(ev.terms[k] - c.terms[k]) <= Math.max(TERM_REL * Math.abs(c.terms[k]), TERM_ABS) });
    let exact = null;
    if (c.case !== "clear") {
        const eg = IP.evaluate(m, x, ctx, { gradient: "exact" }).grad;
        let d = 0, mx = 0;
        for (let i = 0; i < x.length; i++) {
            const xp = Float64Array.from(x), xm = Float64Array.from(x); xp[i] += FD_H; xm[i] -= FD_H;
            d = Math.max(d, Math.abs(IP.difference(m, xp, xm, ctx) / (2 * FD_H) - eg[i])); mx = Math.max(mx, Math.abs(eg[i]));
        }
        exact = d / mx;
    }
    return { case: c.case, edges: m.edges.length === c.edges.length && m.edges.every((v, i) => v === c.edges[i]),
             vtFilter: same(F.vt, c.vtFilter), eeFilter: same(F.ee, c.eeFilter), gridIsBrute: JSON.stringify(P) === JSON.stringify(B),
             pairs: { vt: P.vt.length, ee: P.ee.length }, contact: term("cloth_contact"), friction: term("cloth_friction"),
             grad: { largest: gm, all: gAll / gm, withoutPairs: gRest / gm, clothPart: gCloth / gm }, exact };
}

// identity: { fixtures: bool (H96's selfcheck green), hang: bool (3-step HANG reference bit-identical before/after) }
export function checksOf(rows, identity) {
    const by = Object.fromEntries(rows.map((r) => [r.case, r]));
    const all = CASES.every((k) => by[k]);
    return [
        { id: 1, name: "filter keys equal NeDO's; the grid search equals brute force", pass: all && rows.every((r) => r.edges && r.vtFilter && r.eeFilter && r.gridIsBrute) },
        { id: 2, name: `cloth_contact and cloth_friction within ${TERM_REL} relative or ${TERM_ABS} J`, pass: all && rows.every((r) => r.contact.ok && r.friction.ok) },
        { id: 3, name: `the 'nedo' gradient within ${GRAD_REL} of the largest component on every case`, pass: all && rows.every((r) => r.grad.all <= GRAD_REL),
          detail: rows.map((r) => `${r.case} ${r.grad.all.toExponential(2)}`).join(", ") },
        { id: 4, name: `the 'exact' gradient against central differences within ${EXACT_REL} on folded and crossed`, pass: all && ["folded", "crossed"].every((k) => by[k].exact !== null && by[k].exact <= EXACT_REL),
          detail: ["folded", "crossed"].map((k) => `${k} ${by[k] && by[k].exact !== null ? by[k].exact.toExponential(2) : "-"}`).join(", ") },
        { id: 5, name: "nothing else moved: H96's fixtures and a 3-step HANG reference bit-identical", pass: !!(identity && identity.fixtures && identity.hang) },
    ];
}

export function report(rows, identity) {
    const checks = checksOf(rows, identity), L = [];
    L.push(checks.every((c) => c.pass) ? "STAGE A: PORTED" : "STAGE A: NOT PORTED -- " + checks.filter((c) => !c.pass).map((c) => `check ${c.id}`).join(", "));
    for (const r of rows)
        L.push(`  ${r.case}: pairs vt ${r.pairs.vt} ee ${r.pairs.ee}; contact ${r.contact.port.toExponential(6)} vs ${r.contact.nedo.toExponential(6)}; friction ${r.friction.port.toExponential(6)} vs ${r.friction.nedo.toExponential(6)};` +
               ` gradient vs NeDO ${r.grad.all.toExponential(2)} (without pairs ${r.grad.withoutPairs.toExponential(2)}, self-contact part ${r.grad.clothPart.toExponential(2)}); exact vs differences ${r.exact === null ? "-" : r.exact.toExponential(2)}`);
    for (const c of checks) L.push(`  check ${c.id} ${c.pass ? "PASS" : "FAIL"}: ${c.name}${c.detail ? " -- " + c.detail : ""}`);
    return L;
}
