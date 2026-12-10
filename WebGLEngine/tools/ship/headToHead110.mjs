// WebGLEngine/tools/ship/headToHead110.mjs -- Round H110 (brain/HEAD_TO_HEAD.md): does float32 in the edge-edge closest point
// explain H106's self-contact gap? Reads nothing from disk: the command hands in H106's fixtures (tools/ship/nedo-contact-fixtures.json).
//
// The emulations below are edgeEdgeClosest and triangleClosest from physics/xpbd/clothSelfContact.mjs in the same operation order,
// with every arithmetic result rounded to float32 (Math.fround), the way Warp's float32 kernels compute them.
import * as IP from "../../physics/xpbd/incrementalPotential.mjs";
import * as SC from "../../physics/xpbd/clothSelfContact.mjs";

export const GRAD_REL = 1e-6, H106_F64 = Object.freeze({ folded: 9.85e-6, crossed: 8.19e-7 });
const f = Math.fround;
const clamp = (v) => Math.min(Math.max(v, 0), 1);

export function edgeEdgeClosest32(p1x, p1y, p1z, q1x, q1y, q1z, p2x, p2y, p2z, q2x, q2y, q2z, eps = SC.SELF_CONTACT.edgeEps) {
    [p1x, p1y, p1z, q1x, q1y, q1z, p2x, p2y, p2z, q2x, q2y, q2z] = [p1x, p1y, p1z, q1x, q1y, q1z, p2x, p2y, p2z, q2x, q2y, q2z].map(f);
    const d1x = f(q1x - p1x), d1y = f(q1y - p1y), d1z = f(q1z - p1z), d2x = f(q2x - p2x), d2y = f(q2y - p2y), d2z = f(q2z - p2z);
    const rx = f(p1x - p2x), ry = f(p1y - p2y), rz = f(p1z - p2z);
    const dot = (ax, ay, az, bx, by, bz) => f(f(f(ax * bx) + f(ay * by)) + f(az * bz));
    const a = dot(d1x, d1y, d1z, d1x, d1y, d1z), e = dot(d2x, d2y, d2z, d2x, d2y, d2z), fv = dot(d2x, d2y, d2z, rx, ry, rz);
    let s = 0, t = 0;
    const degen1 = a <= f(eps), degen2 = e <= f(eps);
    if (degen1 && degen2) { /* s = t = 0 */ }
    else if (degen1) t = clamp(f(fv / e));
    else if (degen2) s = clamp(f(-dot(d1x, d1y, d1z, rx, ry, rz) / a));
    else {
        const c = dot(d1x, d1y, d1z, rx, ry, rz), b = dot(d1x, d1y, d1z, d2x, d2y, d2z), denom = f(f(a * e) - f(b * b));
        const sInit = denom > 0 ? clamp(f(f(f(b * fv) - f(c * e)) / denom)) : 0, tInit = f(f(f(b * sInit) + fv) / e);
        if (tInit < 0) s = clamp(f(-c / a));
        else if (tInit > 1) { s = clamp(f(f(b - c) / a)); t = 1; }
        else { s = sInit; t = tInit; }
    }
    return [s, t];
}

export function triangleClosest32(px, py, pz, ax, ay, az, bx, by, bz, cx, cy, cz) {
    [px, py, pz, ax, ay, az, bx, by, bz, cx, cy, cz] = [px, py, pz, ax, ay, az, bx, by, bz, cx, cy, cz].map(f);
    const abx = f(bx - ax), aby = f(by - ay), abz = f(bz - az), acx = f(cx - ax), acy = f(cy - ay), acz = f(cz - az);
    const cr = (p, q, r, s) => f(f(p * q) - f(r * s));
    const nx = cr(aby, acz, abz, acy), ny = cr(abz, acx, abx, acz), nz = cr(abx, acy, aby, acx);
    const area2 = f(f(f(nx * nx) + f(ny * ny)) + f(nz * nz)), apx = f(px - ax), apy = f(py - ay), apz = f(pz - az);
    if (area2 > 0) {
        const v = f(f(f(f(cr(apy, acz, apz, acy) * nx) + f(cr(apz, acx, apx, acz) * ny)) + f(cr(apx, acy, apy, acx) * nz)) / area2);
        const w = f(f(f(f(cr(aby, apz, abz, apy) * nx) + f(cr(abz, apx, abx, apz) * ny)) + f(cr(abx, apy, aby, apx) * nz)) / area2);
        const u = f(f(1 - v) - w);
        if (Math.min(u, v, w) >= 0) return [u, v, w];
    }
    const V = [[ax, ay, az], [bx, by, bz], [cx, cy, cz]];
    const sq = (x) => f(x * x);
    let bary = [1, 0, 0], best = f(f(sq(f(px - ax)) + sq(f(py - ay))) + sq(f(pz - az)));
    for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3, ex = f(V[j][0] - V[i][0]), ey = f(V[j][1] - V[i][1]), ez = f(V[j][2] - V[i][2]), l2 = f(f(sq(ex) + sq(ey)) + sq(ez));
        if (l2 > 0) {
            const t = clamp(f(f(f(f(f(px - V[i][0]) * ex) + f(f(py - V[i][1]) * ey)) + f(f(pz - V[i][2]) * ez)) / l2));
            const qx = f(V[i][0] + f(t * ex)), qy = f(V[i][1] + f(t * ey)), qz = f(V[i][2] + f(t * ez));
            const d = f(f(sq(f(px - qx)) + sq(f(py - qy))) + sq(f(pz - qz)));
            if (d < best) { best = d; bary = [0, 0, 0]; bary[i] = f(1 - t); bary[j] = t; }
        }
    }
    return bary;
}

export const ARMS = Object.freeze({ F64: null, EE32: { ee: edgeEdgeClosest32 }, "EE32+VT32": { ee: edgeEdgeClosest32, vt: triangleClosest32 } });

// The self-contact part of the 'nedo' gradient for one H106 case under one arm, against NeDO's (grad - gradNoPairs), as a
// fraction of NeDO's largest gradient component (H106's normalisation).
export function selfContactGap(c, closest) {
    const n = c.rest.length / 3, m = IP.buildClothModel(c.rest, c.faces, c.pinned.map(Boolean), IP.NEDO_MATERIAL);
    const F = SC.filterKeys(m.faces, m.edges, n), x = Float64Array.from(c.x), P = SC.detect(x, m.faces, m.edges, F);
    const ctx = { current: Float64Array.from(c.current), dt: IP.NEDO_PHYSICS.dt }, terms = { cloth_contact: 0, cloth_friction: 0 }, grad = new Float64Array(x.length);
    SC.clothTerms(x, P, m.faces, m.edges, ctx, m.material ?? IP.NEDO_MATERIAL, terms, grad, "nedo", closest ? { closest } : {});
    let gm = 0, d = 0;
    for (let i = 0; i < x.length; i++) { gm = Math.max(gm, Math.abs(c.grad[i])); d = Math.max(d, Math.abs(grad[i] - (c.grad[i] - c.gradNoPairs[i]))); }
    return { case: c.case, pairs: P.vt.length + P.ee.length, gap: d / gm };
}

export function table(fx) {
    const cases = fx.contact.filter((c) => c.case !== "clear");
    return Object.fromEntries(Object.entries(ARMS).map(([k, cl]) => [k, Object.fromEntries(cases.map((c) => [c.case, selfContactGap(c, cl).gap]))]));
}

// identity: { gates: bool (H106's and H107's selfchecks green) }
export function checksOf(t, identity) {
    const three = (v, w) => Number.isFinite(v) && v.toExponential(2) === w.toExponential(2);
    return [
        { id: 1, name: `EE32 on FOLDED: the self-contact part within ${GRAD_REL} of the largest component`, pass: t.EE32.folded <= GRAD_REL, detail: t.EE32.folded.toExponential(2) },
        { id: 2, name: "identity: F64 reproduces H106's FOLDED 9.85e-6 and CROSSED 8.19e-7, and H106's and H107's gates are green",
          pass: three(t.F64.folded, H106_F64.folded) && three(t.F64.crossed, H106_F64.crossed) && !!(identity && identity.gates),
          detail: `${t.F64.folded.toExponential(2)} ${t.F64.crossed.toExponential(2)} gates ${identity && identity.gates}` },
    ];
}
export function verdictOf(t, identity) {
    const c = checksOf(t, identity);
    if (!c[1].pass) return "NOT WEIGHED -- check 2";
    if (c[0].pass) return "EXPLAINED";
    return t.EE32.folded <= 0.5 * t.F64.folded ? "PARTLY" : "NOT EXPLAINED";
}
export function report(t, identity) {
    const L = [`H110: ${verdictOf(t, identity)}`];
    for (const c of checksOf(t, identity)) L.push(`  check ${c.id} ${c.pass ? "PASS" : "FAIL"}: ${c.name} -- ${c.detail}`);
    for (const [k, v] of Object.entries(t)) L.push(`  ${k.padEnd(10)} FOLDED ${v.folded.toExponential(2)}   CROSSED ${v.crossed.toExponential(2)}`);
    return L;
}
