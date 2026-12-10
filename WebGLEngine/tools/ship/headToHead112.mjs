// WebGLEngine/tools/ship/headToHead112.mjs -- Round H112 (brain/HEAD_TO_HEAD.md): is H106's last gap (CLEAR, no self-contact) NeDO's
// float32? Reads nothing from disk: the command hands in H106's fixtures (tools/ship/nedo-contact-fixtures.json).
//
// elasticGradient(model, x, ctx, r) is the 'nedo' gradient of physics/xpbd/incrementalPotential.mjs's evaluate() for inertia, gravity,
// stretching and bending (no planes, no cloth pairs), copied in the same operation order with every arithmetic result passed through r,
// and every input through r first. With r the identity it must equal evaluate()'s gradient bit for bit (check 2); with Math.fround it is
// that gradient in float32.
import * as IP from "../../physics/xpbd/incrementalPotential.mjs";

export const GRAD_REL = 1e-6, H106_CLEAR = 2.12e-6;
export const ID = (v) => v;

export function elasticGradient(model, x0, ctx, r = ID) {
    const m = (a, b) => r(a * b), ad = (a, b) => r(a + b), sb = (a, b) => r(a - b), dv = (a, b) => r(a / b);
    const { n, faces, hinges, material } = model;
    const x = Array.from(x0, r), xt = Array.from(ctx.inertial, r), mass = Array.from(model.vertexMass, r), area = Array.from(model.area, r);
    const dmInv = Array.from(model.dmInv, r), bendingWeight = Array.from(model.bendingWeight, r);
    const dt = r(ctx.dt ?? IP.NEDO_PHYSICS.dt), g = r(ctx.gravity ?? IP.NEDO_PHYSICS.gravity);
    const grad = new Float64Array(3 * n);
    for (let i = 0; i < n; i++) {
        const k = 3 * i, dx = sb(x[k], xt[k]), dy = sb(x[k + 1], xt[k + 1]), dz = sb(x[k + 2], xt[k + 2]);
        const s = dv(mass[i], m(dt, dt));
        grad[k] = ad(grad[k], m(s, dx)); grad[k + 1] = ad(grad[k + 1], ad(m(s, dy), m(g, mass[i]))); grad[k + 2] = ad(grad[k + 2], m(s, dz));
    }
    const coef = IP.stretchingCoefficients(material), muS = r(material.triKe), bulk = r(coef.bulk), slope = r(coef.slope), E20 = r(1e-20);
    for (let f = 0; f < faces.length / 3; f++) {
        const i = faces[3 * f], j = faces[3 * f + 1], k = faces[3 * f + 2];
        const ax = sb(x[3 * j], x[3 * i]), ay = sb(x[3 * j + 1], x[3 * i + 1]), az = sb(x[3 * j + 2], x[3 * i + 2]);
        const bx = sb(x[3 * k], x[3 * i]), by = sb(x[3 * k + 1], x[3 * i + 1]), bz = sb(x[3 * k + 2], x[3 * i + 2]);
        const d00 = dmInv[4 * f], d01 = dmInv[4 * f + 1], d10 = dmInv[4 * f + 2], d11 = dmInv[4 * f + 3];
        const f0x = ad(m(ax, d00), m(bx, d10)), f0y = ad(m(ay, d00), m(by, d10)), f0z = ad(m(az, d00), m(bz, d10));
        const f1x = ad(m(ax, d01), m(bx, d11)), f1y = ad(m(ay, d01), m(by, d11)), f1z = ad(m(az, d01), m(bz, d11));
        const cx = sb(m(f0y, f1z), m(f0z, f1y)), cy = sb(m(f0z, f1x), m(f0x, f1z)), cz = sb(m(f0x, f1y), m(f0y, f1x));
        const determinant = ad(ad(m(cx, cx), m(cy, cy)), m(cz, cz));
        const ratio = r(Math.sqrt(Math.max(determinant, E20)));
        let derivative = dv(sb(m(bulk, sb(ratio, 1)), muS), m(2, ratio));
        if (determinant < E20) derivative = slope;
        const A = area[f];
        const q0x = sb(m(f1y, cz), m(f1z, cy)), q0y = sb(m(f1z, cx), m(f1x, cz)), q0z = sb(m(f1x, cy), m(f1y, cx));
        const q1x = sb(m(cy, f0z), m(cz, f0y)), q1y = sb(m(cz, f0x), m(cx, f0z)), q1z = sb(m(cx, f0y), m(cy, f0x));
        const d2 = m(2, derivative);
        const p0x = m(A, ad(m(muS, f0x), m(d2, q0x))), p0y = m(A, ad(m(muS, f0y), m(d2, q0y))), p0z = m(A, ad(m(muS, f0z), m(d2, q0z)));
        const p1x = m(A, ad(m(muS, f1x), m(d2, q1x))), p1y = m(A, ad(m(muS, f1y), m(d2, q1y))), p1z = m(A, ad(m(muS, f1z), m(d2, q1z)));
        const g1x = ad(m(p0x, d00), m(p1x, d01)), g1y = ad(m(p0y, d00), m(p1y, d01)), g1z = ad(m(p0z, d00), m(p1z, d01));
        const g2x = ad(m(p0x, d10), m(p1x, d11)), g2y = ad(m(p0y, d10), m(p1y, d11)), g2z = ad(m(p0z, d10), m(p1z, d11));
        grad[3 * i] = sb(grad[3 * i], ad(g1x, g2x)); grad[3 * i + 1] = sb(grad[3 * i + 1], ad(g1y, g2y)); grad[3 * i + 2] = sb(grad[3 * i + 2], ad(g1z, g2z));
        grad[3 * j] = ad(grad[3 * j], g1x); grad[3 * j + 1] = ad(grad[3 * j + 1], g1y); grad[3 * j + 2] = ad(grad[3 * j + 2], g1z);
        grad[3 * k] = ad(grad[3 * k], g2x); grad[3 * k + 1] = ad(grad[3 * k + 1], g2y); grad[3 * k + 2] = ad(grad[3 * k + 2], g2z);
    }
    const E6 = r(1e-6);
    const dot = (a, b, c, d, e, f) => ad(ad(m(a, d), m(b, e)), m(c, f));
    for (let h = 0; h < hinges.length / 4; h++) {
        const i0 = 3 * hinges[4 * h], i1 = 3 * hinges[4 * h + 1], i2 = 3 * hinges[4 * h + 2], i3 = 3 * hinges[4 * h + 3];
        const ax = sb(x[i2], x[i0]), ay = sb(x[i2 + 1], x[i0 + 1]), az = sb(x[i2 + 2], x[i0 + 2]);
        const bx = sb(x[i3], x[i0]), by = sb(x[i3 + 1], x[i0 + 1]), bz = sb(x[i3 + 2], x[i0 + 2]);
        const cx = sb(x[i3], x[i1]), cy = sb(x[i3 + 1], x[i1 + 1]), cz = sb(x[i3 + 2], x[i1 + 2]);
        const dx = sb(x[i2], x[i1]), dy = sb(x[i2 + 1], x[i1 + 1]), dz = sb(x[i2 + 2], x[i1 + 2]);
        const fx = sb(m(ay, bz), m(az, by)), fy = sb(m(az, bx), m(ax, bz)), fz = sb(m(ax, by), m(ay, bx));
        const sx = sb(m(cy, dz), m(cz, dy)), sy = sb(m(cz, dx), m(cx, dz)), sz = sb(m(cx, dy), m(cy, dx));
        const ex = sb(x[i3], x[i2]), ey = sb(x[i3 + 1], x[i2 + 1]), ez = sb(x[i3 + 2], x[i2 + 2]);
        const al = r(Math.sqrt(dot(fx, fy, fz, fx, fy, fz))), bl = r(Math.sqrt(dot(sx, sy, sz, sx, sy, sz))), el = r(Math.sqrt(dot(ex, ey, ez, ex, ey, ez)));
        if (!(al >= E6 && bl >= E6 && el >= E6)) continue;
        const n1x = dv(fx, al), n1y = dv(fy, al), n1z = dv(fz, al), n2x = dv(sx, bl), n2y = dv(sy, bl), n2z = dv(sz, bl), tx = dv(ex, el), ty = dv(ey, el), tz = dv(ez, el);
        const crx = sb(m(n1y, n2z), m(n1z, n2y)), cry = sb(m(n1z, n2x), m(n1x, n2z)), crz = sb(m(n1x, n2y), m(n1y, n2x));
        const cosine = dot(n1x, n1y, n1z, n2x, n2y, n2z), sine = dot(tx, ty, tz, crx, cry, crz);
        const angle = r(Math.atan2(sine, cosine)), w = bendingWeight[h];
        const scale = dv(m(w, angle), ad(m(cosine, cosine), m(sine, sine)));
        const dc = m(-sine, scale), ds = m(cosine, scale);
        let ux = ad(m(dc, n2x), m(ds, sb(m(n2y, tz), m(n2z, ty)))), uy = ad(m(dc, n2y), m(ds, sb(m(n2z, tx), m(n2x, tz)))), uz = ad(m(dc, n2z), m(ds, sb(m(n2x, ty), m(n2y, tx))));
        let pr = dot(n1x, n1y, n1z, ux, uy, uz);
        const g1x = dv(sb(ux, m(n1x, pr)), al), g1y = dv(sb(uy, m(n1y, pr)), al), g1z = dv(sb(uz, m(n1z, pr)), al);
        ux = ad(m(dc, n1x), m(ds, sb(m(ty, n1z), m(tz, n1y)))); uy = ad(m(dc, n1y), m(ds, sb(m(tz, n1x), m(tx, n1z)))); uz = ad(m(dc, n1z), m(ds, sb(m(tx, n1y), m(ty, n1x))));
        pr = dot(n2x, n2y, n2z, ux, uy, uz);
        const g2x = dv(sb(ux, m(n2x, pr)), bl), g2y = dv(sb(uy, m(n2y, pr)), bl), g2z = dv(sb(uz, m(n2z, pr)), bl);
        ux = m(ds, crx); uy = m(ds, cry); uz = m(ds, crz);
        pr = dot(tx, ty, tz, ux, uy, uz);
        const gex = dv(sb(ux, m(tx, pr)), el), gey = dv(sb(uy, m(ty, pr)), el), gez = dv(sb(uz, m(tz, pr)), el);
        const gax = sb(m(by, g1z), m(bz, g1y)), gay = sb(m(bz, g1x), m(bx, g1z)), gaz = sb(m(bx, g1y), m(by, g1x));
        const gbx = sb(m(g1y, az), m(g1z, ay)), gby = sb(m(g1z, ax), m(g1x, az)), gbz = sb(m(g1x, ay), m(g1y, ax));
        const gcx = sb(m(dy, g2z), m(dz, g2y)), gcy = sb(m(dz, g2x), m(dx, g2z)), gcz = sb(m(dx, g2y), m(dy, g2x));
        const gdx = sb(m(g2y, cz), m(g2z, cy)), gdy = sb(m(g2z, cx), m(g2x, cz)), gdz = sb(m(g2x, cy), m(g2y, cx));
        grad[i0] = ad(grad[i0], sb(-gax, gbx)); grad[i0 + 1] = ad(grad[i0 + 1], sb(-gay, gby)); grad[i0 + 2] = ad(grad[i0 + 2], sb(-gaz, gbz));
        grad[i1] = ad(grad[i1], sb(-gcx, gdx)); grad[i1 + 1] = ad(grad[i1 + 1], sb(-gcy, gdy)); grad[i1 + 2] = ad(grad[i1 + 2], sb(-gcz, gdz));
        grad[i2] = ad(grad[i2], sb(ad(gax, gdx), gex)); grad[i2 + 1] = ad(grad[i2 + 1], sb(ad(gay, gdy), gey)); grad[i2 + 2] = ad(grad[i2 + 2], sb(ad(gaz, gdz), gez));
        grad[i3] = ad(grad[i3], ad(ad(gbx, gcx), gex)); grad[i3 + 1] = ad(grad[i3 + 1], ad(ad(gby, gcy), gey)); grad[i3 + 2] = ad(grad[i3 + 2], ad(ad(gbz, gcz), gez));
    }
    return grad;
}

export const modelOf = (c) => IP.buildClothModel(c.rest, c.faces, c.pinned.map(Boolean), IP.NEDO_MATERIAL);
export const ctxOf = (c) => ({ inertial: Float64Array.from(c.inertial), current: Float64Array.from(c.current), planes: null });

// One case under one rounding: the gradient against NeDO's gradNoPairs, as a fraction of NeDO's largest component (H106's normalisation).
export function gapOf(c, r) {
    const g = elasticGradient(modelOf(c), Float64Array.from(c.x), ctxOf(c), r);
    let gm = 0, d = 0;
    for (let i = 0; i < g.length; i++) { gm = Math.max(gm, Math.abs(c.grad[i])); d = Math.max(d, Math.abs(g[i] - c.gradNoPairs[i])); }
    return d / gm;
}
// Bit-identity of the F64 arm against evaluate() on one case.
export function identityOf(c) {
    const a = elasticGradient(modelOf(c), Float64Array.from(c.x), ctxOf(c), ID), b = IP.evaluate(modelOf(c), Float64Array.from(c.x), ctxOf(c), { gradient: "nedo" }).grad;
    return a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
}
export function table(fx) {
    const out = {};
    for (const [arm, r] of [["F64", ID], ["ALL32", Math.fround]]) out[arm] = Object.fromEntries(fx.contact.map((c) => [c.case, gapOf(c, r)]));
    return out;
}

export function checksOf(t, identity) {
    return [
        { id: 1, name: `ALL32 on CLEAR: the gradient within ${GRAD_REL} of the largest component of NeDO's`, pass: t.ALL32.clear <= GRAD_REL, detail: t.ALL32.clear.toExponential(2) },
        { id: 2, name: "identity: F64 equals evaluate()'s 'nedo' gradient bit for bit on all three cases, and H106's and H110's gates are green",
          pass: !!(identity && identity.bits === true && identity.gates === true), detail: JSON.stringify(identity || null) },
    ];
}
export function verdictOf(t, identity) {
    const c = checksOf(t, identity);
    if (!c[1].pass) return "NOT WEIGHED -- check 2";
    if (c[0].pass) return "EXPLAINED";
    return t.ALL32.clear <= 0.5 * t.F64.clear ? "PARTLY" : "NOT EXPLAINED";
}
export function report(t, identity) {
    const L = [`H112: ${verdictOf(t, identity)}`];
    for (const c of checksOf(t, identity)) L.push(`  check ${c.id} ${c.pass ? "PASS" : "FAIL"}: ${c.name} -- ${c.detail}`);
    for (const [k, v] of Object.entries(t)) L.push(`  ${k.padEnd(6)} ` + Object.entries(v).map(([c, d]) => `${c.toUpperCase()} ${d.toExponential(2)}`).join("   "));
    return L;
}
