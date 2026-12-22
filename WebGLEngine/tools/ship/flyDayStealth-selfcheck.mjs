// WebGLEngine/tools/ship/flyDayStealth-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 5 (brain/FLY_DAY_DEMO_WIP.md section 13): brain/flyDayStealth.mjs (the bands, the
// quaternions, the band mesh, the striped answer key, the arms' scenes, the flights, PICTURE's measure), brain/flyDay.runThreat's sceneOf, brain/flyDayStealthText.mjs (the quotes against their files),
// brain/flyDayStealthPage.mjs (its pure parts and its text, in node), fly-day.html's stealth toggle (its text), the key runner tools/flyDayStealthRun.mjs (its pure parts and one try-out flight at a
// small panorama), the reader tools/flyDayStage5Agg.mjs (scripted files) and tools/ship/flyDay.mjs --stage 5 (a scripted page). No browser: the page is tools/ship/flyDayRun-selfcheck.mjs's (sections
// 1h and 2f). EVERY FLIGHT RUN HERE IS ON A TRY-OUT SEED (61 to 65) OR SECTION 47'S UNREGISTERED LOOM: nothing here runs a registered flight. SABOTAGE LOG: tools/flyDayStealthSweep.mjs applies its
// mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let n = 0, fails = 0, finished = false;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throws = (fn, re) => { try { fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const athrows = async (fn, re) => { try { await fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const bitEq = (a, b) => !!a && !!b && a.length === b.length && Array.from(a).every((x, i) => Object.is(x, b[i]));
const near = (a, b, tol = 1e-12) => Math.abs(a - b) <= tol;
const vnear = (a, b, tol = 1e-12) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= tol);
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const St = await import("../../brain/flyDayStealth.mjs");
const T = await import("../../brain/flyDayStealthText.mjs");
const PS = await import("../../brain/flyDayStealthPage.mjs");
const D = await import("../../brain/flyDay.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const F = await import("../../brain/flyEyeView.mjs");
const B = await import("../../brain/flyEyeToFrame.mjs");
const M = await import("../../brain/flyEmdLplc2Gf.mjs");
const CH = await import("../../brain/flyChain.mjs");
const LS = await import("../../render/litSphere.mjs");
const G = await import("../../render/gpuDriven.mjs");
const RUN = await import("../flyDayStealthRun.mjs");
const AG = await import("../flyDayStage5Agg.mjs");
const X = await import("./flyDay.mjs");
const NOTE = fs.readFileSync(path.join(ENG, "brain/FLY_DAY_DEMO_WIP.md"), "utf8"), S13 = NOTE.slice(NOTE.indexOf("## 13. STAGE 5 REGISTRATION"));
const S = St.STEALTH, EYE = F.makeEye(), SMALL = { width: 64, height: 32, ss: 1 };
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");

sec("1. the registered constants (13.2 and 13.3) against the text");
{
    ok("the seeds 51 to 60, the try-outs 61 to 65, the probes' throwaway 41, none of them 31 to 40", eq(S.seeds, [51, 52, 53, 54, 55, 56, 57, 58, 59, 60]) && eq(S.tryout, [61, 62, 63, 64, 65]) && S.throwaway === 41
        && ![...S.seeds, ...S.tryout].some((s) => s >= 31 && s <= 41) && S13.includes("seeds 51 to 60 for LOOM, RECEDE and PASS") && S13.includes("The try-outs are seeds 61 to 65.") && S13.includes("41 is the probes' throwaway."));
    ok("the bands: 6 cycles a turn, dark a sixth; MOVING 4 cycles a second at 10 ms a frame (0.04 k); the mesh every 5 degrees", S.cycles === 6 && S.dark === 1 / 6 && S.hz === 4 && D.DAY_THREAT.step === 0.01 && S.meshStepDeg === 5
        && S13.includes("dark iff frac(6 φ / 2π + phase) < 1/6") && S13.includes("MOVING 0.04 × k, with k the frame index, lead frames included") && S13.includes("gridded every 5 degrees"));
    ok("the arms PLAIN, STATIC, MOVING in the card's order; the sky lead; the key's panorama 512 x 256 at ss 2; a stored frame every 10th", eq(S.arms, ["plain", "static", "moving"]) && S.lead === "sky" && eq(S.keyPano, { width: 512, height: 256, ss: 2 })
        && S.storeEvery === 10 && S13.includes("on the card in the order PLAIN, STATIC, MOVING") && S13.includes("a panorama of 512 × 256 at ss 2") && S13.includes("at every 10th frame from the end of the lead (k = 50, 60, ...)"));
    ok("PICTURE is section 47's C4 (median 0.02, p95 1.5, max 4.0, the chain's own thresholds); SHIFT's bound 2 frames", eq(S.picture, { median: 0.02, p95: 1.5, max: 4.0 }) && eq(S.picture, { ...CH.CHAIN_THRESHOLDS.err }) && S.shift === 2
        && S13.includes("median ≤ 0.02, p95 ≤ 1.5, max ≤ 4.0") && S13.includes("\\|difference\\| ≤ 2 frames on all 10"));
    ok("the registration: section 13 of the note, rows GF, PLAIN, PICTURE, STRIPE, SHIFT, STATIC, STILL, KEY", eq(St.REGISTRATION, { note: "brain/FLY_DAY_DEMO_WIP.md", section: 13, rows: ["GF", "PLAIN", "PICTURE", "STRIPE", "SHIFT", "STATIC", "STILL", "KEY"] }) && S.section === 13);
    ok("the predator is stage 1's ball (r 1.5), the ground off", D.DAY_THREAT.r === 1.5 && St.stripedScene([1, 2, 3], [0, 0, 0, 1]).ground === false && St.stripedScene([1, 2, 3], [0, 0, 0, 1]).balls[0].r === 1.5 && S13.includes("r 1.5 cm"));
}

sec("2. the bands: the frame, the phase, the rule, the direction");
{
    const rnd = mulberry(5), F0 = (eye, c) => St.bandFrame(eye, c);
    let frameOk = true;
    for (let i = 0; i < 200; i++) {
        const eye = [rnd() * 10 - 5, rnd() * 4, rnd() * 10 - 5], c = [rnd() * 40 - 20, rnd() * 6 - 1, rnd() * 40 - 20], Fr = F0(eye, c), los = unit([eye[0] - c[0], eye[1] - c[1], eye[2] - c[2]]);
        const e3 = cross(Fr.ax, [0, 1, 0]);
        frameOk = frameOk && near(Math.hypot(...Fr.ax), 1, 1e-12) && near(Fr.ax[1], 0, 1e-15) && near(dot(Fr.ax, los), 0, 1e-12) && eq(Fr.up, [0, 1, 0]) && vnear(Fr.e3, e3, 1e-15) && dot(Fr.e3, los) > 0;
    }
    ok("the frame: ax horizontal, unit and across the line of sight; up = +y; e3 = ax x up, the horizontal toward the eye (200 random eyes and centres)", frameOk);
    ok("refused: the eye at the ball's centre, and a vertical line of sight", throws(() => St.bandFrame([1, 2, 3], [1, 2, 3]), /centre/) && throws(() => St.bandFrame([1, 5, 3], [1, 2, 3]), /vertical/));
    ok("the phase: PLAIN none, STATIC 0, MOVING 0.04 k (frame 25 a whole cycle); a bad arm or frame refused", St.phaseOf("plain", 7) === null && St.phaseOf("static", 99) === 0 && St.phaseOf("moving", 25) === 1 && near(St.phaseOf("moving", 3), 0.12, 1e-15)
        && throws(() => St.phaseOf("dots", 1)) && throws(() => St.phaseOf("moving", -1)) && throws(() => St.phaseOf("moving", 1.5)));
    const Fr = F0([0, 2, 0], [9, 2.5, 4]), at = (phi) => [0, 1, 2].map((j) => Math.cos(phi) * Fr.e3[j] + Math.sin(phi) * Fr.up[j]);
    const frac6 = (ph) => { let d = 0; const N = 36000; for (let i = 0; i < N; i++) if (St.darkAt(at(-Math.PI + (2 * Math.PI * (i + 0.5)) / N), Fr, ph)) d++; return d / N; };
    ok("a sixth of the angle about the axis is dark, at any phase", [0, 0.3, 0.77, 2.04].every((ph) => near(frac6(ph), 1 / 6, 1e-3)), [0, 0.3].map(frac6).join(" "));
    const edge = (ph) => { let lo = -0.3, hi = 0.3; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (St.darkAt(at(m), Fr, ph)) hi = m; else lo = m; } return (lo + hi) / 2; };
    // at phase p the band that starts at the face's centre line (phi = 0, toward the eye) has its lower edge at phi = -2 pi p / 6: the bands move DOWN as the phase grows (13.2)
    ok("the bands move DOWN across the face the fly sees: an edge on the centre line moves by -2 pi x 0.04 / 6 (-0.0419 rad) a frame", near(edge(0), 0, 1e-9) && near(edge(0.04), -2 * Math.PI * 0.04 / 6, 1e-9) && edge(0.08) < edge(0.04));
    ok("the rule: frac(6 phi / 2 pi + phase) < 1/6, phi = atan2(n . up, n . e3) (points just inside and outside the first band)", St.darkAt(at(0.001), Fr, 0) && !St.darkAt(at(-0.001), Fr, 0) && St.darkAt(at(2 * Math.PI / 36 - 0.001), Fr, 0) && !St.darkAt(at(2 * Math.PI / 36 + 0.001), Fr, 0)
        && St.darkAt(at(2 * Math.PI / 6 + 0.001), Fr, 0));
    ok("frac is [0, 1), negatives too", St.frac(2.25) === 0.25 && St.frac(-0.25) === 0.75 && St.frac(3) === 0);
}

sec("3. the quaternions: the mesh's frame onto the bands' frame");
{
    const rnd = mulberry(11);
    let rotOk = true, basisOk = true;
    for (let i = 0; i < 300; i++) {
        const axis = unit([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), ang = rnd() * 7 - 3.5, v = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], c = Math.cos(ang), s = Math.sin(ang), k = dot(axis, v), kx = cross(axis, v);
        const rod = [0, 1, 2].map((j) => v[j] * c + kx[j] * s + axis[j] * k * (1 - c));
        rotOk = rotOk && vnear(St.qRot(St.qAxis(axis, ang), v), rod, 1e-12);
        const X0 = unit([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), t = unit(cross(X0, [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5])), Y0 = t, Z0 = cross(X0, Y0), q = St.qBasis(X0, Y0, Z0);
        basisOk = basisOk && vnear(St.qRot(q, [1, 0, 0]), X0, 1e-12) && vnear(St.qRot(q, [0, 1, 0]), Y0, 1e-12) && vnear(St.qRot(q, [0, 0, 1]), Z0, 1e-12) && near(Math.hypot(...q), 1, 1e-12);
    }
    ok("qRot is litSphere's rotateQ and turns as Rodrigues' formula (300 random axes, angles, vectors)", rotOk);
    ok("qBasis gives the rotation whose columns are the basis (300 random right-handed bases)", basisOk);
    const each = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[1, 0, 0], [0, -1, 0], [0, 0, -1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[-1, 0, 0], [0, -1, 0], [0, 0, 1]]];
    ok("qBasis's four branches (the trace, or the largest of x, y, z on the diagonal)", each.every((b) => vnear(St.qRot(St.qBasis(...b), [1, 0, 0]), b[0], 1e-12) && vnear(St.qRot(St.qBasis(...b), [0, 1, 0]), b[1], 1e-12) && vnear(St.qRot(St.qBasis(...b), [0, 0, 1]), b[2], 1e-12)));
    const Fr = St.bandFrame([0.4, 2, -0.2], [7, 3.1, 5]), q0 = St.bandQuat(Fr, 0), qp = St.bandQuat(Fr, 0.37);
    ok("at phase 0 the mesh's x, y, z go to ax, up, e3", vnear(St.qRot(q0, [1, 0, 0]), Fr.ax, 1e-12) && vnear(St.qRot(q0, [0, 1, 0]), Fr.up, 1e-12) && vnear(St.qRot(q0, [0, 0, 1]), Fr.e3, 1e-12));
    ok("at phase p it is then turned about ax by 2 pi p / 6 (the axis stays)", vnear(St.qRot(qp, [1, 0, 0]), Fr.ax, 1e-12) && vnear(St.qRot(qp, [0, 1, 0]), St.qRot(St.qAxis(Fr.ax, 2 * Math.PI * 0.37 / 6), Fr.up), 1e-12));
    let agree = 0, tried = 0;
    for (let i = 0; i < 20000; i++) {
        const eye = [rnd() * 4 - 2, rnd() * 3, rnd() * 4 - 2], c = [rnd() * 30 - 15, rnd() * 5, rnd() * 30 - 15], Fq = St.bandFrame(eye, c), nn = unit([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), ph = rnd() * 3;
        const u = St.frac((6 * Math.atan2(dot(nn, Fq.up), dot(nn, Fq.e3))) / (2 * Math.PI) + ph);
        if (Math.min(u, Math.abs(u - 1 / 6), 1 - u) < 1e-9) continue;
        tried++; if (St.darkInMesh(St.qRot(St.qConj(St.bandQuat(Fq, ph)), nn)) === St.darkAt(nn, Fq, ph)) agree++;
    }
    ok("the mesh's rule on the normal turned back by the quaternion IS the world's rule (20,000 random normals, phases, eyes and centres)", tried > 19900 && agree === tried, `${agree} of ${tried}`);
    ok("qMul composes: qRot(qMul(a, b), v) = qRot(a, qRot(b, v))", (() => { const a = St.qAxis(unit([1, 2, 3]), 0.7), b = St.qAxis(unit([-2, 1, 0.5]), -1.3), v = [0.3, -0.2, 0.9]; return vnear(St.qRot(St.qMul(a, b), v), St.qRot(a, St.qRot(b, v)), 1e-12); })());
}

sec("4. the band mesh (the card's fourth fleet)");
{
    const m = St.bandMesh(), nv = m.positions.length / 3, R = Math.PI / 180;
    ok("5,184 triangles (2,592 quads of four vertices) against the plain ball's 5,120, as 13.2 said", m.indices.length / 3 === 5184 && m.quads === 2592 && nv === 10368 && LS.sphereMesh(V.FIELD.ballSubdiv, [1, 0, 0, 1]).indices.length / 3 === 5120
        && S13.includes("That is 5,184 triangles, against the plain ball's 5,120."));
    let unitOk = true, sameNormal = true, flat = true, ruleOk = true, idxOk = m.indices.every((i) => i < nv);
    for (let v = 0; v < nv; v++) { const p = [m.positions[3 * v], m.positions[3 * v + 1], m.positions[3 * v + 2]]; unitOk = unitOk && near(Math.hypot(...p), 1, 1e-6); sameNormal = sameNormal && [0, 1, 2].every((j) => m.normals[3 * v + j] === m.positions[3 * v + j]); }
    const lit = V.FIELD.ball.map((x) => x / 255), darkCols = new Set();
    for (let qd = 0; qd < m.quads; qd++) {
        const col = (v) => Array.from(m.colors.subarray(4 * v, 4 * v + 4)), c0 = col(4 * qd);
        flat = flat && [1, 2, 3].every((j) => eq(col(4 * qd + j), c0));
        // the quad's middle about the axis: the mean of its four corners has atan2(y, z) at the middle of its phi step (two corners at a pole would not)
        const mid = [0, 1, 2].map((j) => [0, 1, 2, 3].reduce((acc, v) => acc + m.positions[3 * (4 * qd + v) + j], 0) / 4), isDark = St.darkInMesh(mid);
        ruleOk = ruleOk && (isDark ? eq(c0, [0, 0, 0, 1]) : vnear(c0.slice(0, 3), lit, 1e-7) && c0[3] === 1);
        if (isDark) darkCols.add(qd % 72);
    }
    ok("every vertex on the unit sphere, its normal its position; every index in range", unitOk && sameNormal && idxOk);
    const wind = (mm) => { const P = mm.positions, I = mm.indices, o = { out: 0, in: 0, flat: 0 };
        for (let t = 0; t < I.length; t += 3) {
            const a = [0, 1, 2].map((j) => P[3 * I[t] + j]), b = [0, 1, 2].map((j) => P[3 * I[t + 1] + j]), c = [0, 1, 2].map((j) => P[3 * I[t + 2] + j]), cr = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
            if (Math.hypot(...cr) < 1e-9) o.flat++; else if (dot(cr, [a[0] + b[0] + c[0], a[1] + b[1] + c[1], a[2] + b[2] + c[2]]) > 0) o.out++; else o.in++;
        }
        return o; };
    const wb = wind(m), ws = wind(LS.sphereMesh(V.FIELD.ballSubdiv, [1, 0, 0, 1]));
    ok("the triangles wind as litSphere's own sphere's do (the outward side counter-clockwise); only the poles' 144 have no area", ws.in === 0 && ws.flat === 0 && wb.in === 0 && wb.flat === 144 && wb.out === 5040, JSON.stringify(wb));
    ok("each quad one flat colour: black where the mesh's own rule is dark at its middle, the ball's red elsewhere", flat && ruleOk);
    ok("12 of the 72 columns about the axis are dark (a sixth), every band edge on a grid line", darkCols.size === 12);
    ok("the step must divide the band's 10 degrees: 3 and 4 refused, 2.5 and 10 taken", throws(() => St.bandMesh(3), /divisor/) && throws(() => St.bandMesh(4), /divisor/) && St.bandMesh(2.5).quads === 72 * 144 && St.bandMesh(10).quads === 18 * 36 && throws(() => St.bandMesh(0)));
    ok("the mesh's grid: theta from the mesh's +x, phi_m = atan2(y, z) from -180 degrees", near(m.positions[0], 1, 1e-7) && near(m.positions[3 * 1], Math.cos(5 * R), 1e-7) && near(Math.atan2(m.positions[3 * 1 + 1], m.positions[3 * 1 + 2]), -Math.PI, 1e-6));
}

sec("5. the striped answer key (flyEngineView.radianceAlong's arithmetic with the band)");
{
    const rnd = mulberry(23), plain = V.makeScene({ ground: true, balls: [{ c: [6, 1.2, -2], r: 1.5, kind: "ball" }, { c: [3, 2.5, 3], r: 0.9, kind: "marker" }, { c: [9, 2, 2], r: 1, kind: "ball" }] });
    let same = 0; const eye = [0.5, 2, 0.1];
    for (let i = 0; i < 5000; i++) { const d = unit([rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]), a = St.radianceStriped(plain, eye, d), b = V.radianceAlong(plain, eye, d); if (bitEq(a, b)) same++; }
    ok("with no striped ball it IS radianceAlong, bit for bit (5,000 rays; the ground, two balls, a marker)", same === 5000, `${same}`);
    const c = [8, 2.4, 1], Fr = St.bandFrame(eye, c), q = St.bandQuat(Fr, 0.3), sc = St.stripedScene(c, q);
    let darkOk = 0, litOk = 0, hits = 0;
    for (let i = 0; i < 4000; i++) {
        const to = [c[0] + (rnd() - 0.5) * 2.6, c[1] + (rnd() - 0.5) * 2.6, c[2] + (rnd() - 0.5) * 2.6], d = unit([to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]]);
        const oc = [eye[0] - c[0], eye[1] - c[1], eye[2] - c[2]], Bq = dot(oc, d), Cq = dot(oc, oc) - 1.5 * 1.5, disc = Bq * Bq - Cq;
        if (disc < 0) continue;
        hits++;
        const t = -Bq - Math.sqrt(disc), p = [eye[0] + d[0] * t, eye[1] + d[1] * t, eye[2] + d[2] * t], nn = [(p[0] - c[0]) * (1 / 1.5), (p[1] - c[1]) * (1 / 1.5), (p[2] - c[2]) * (1 / 1.5)], col = St.radianceStriped(sc, eye, d);
        if (St.darkInMesh(St.qRot(St.qConj(q), nn))) { if (eq(col, [0, 0, 0])) darkOk++; }
        else { const s = LS.shadeAt(nn, p, V.FIELD.lamp, 0); if (bitEq(col, V.FIELD.ball.map((v) => (v / 255) * s))) litOk++; }
    }
    ok("on the striped ball a hit is black on a dark band (the scene's own quaternion) and the plain ball's shade elsewhere (shadeAt, emissive 0)", hits > 1500 && darkOk + litOk === hits && darkOk > 100, `${darkOk} dark + ${litOk} lit of ${hits}`);
    const P = V.makePose(), w = D.worldScene([7, 2.2, 0.6]);
    ok("the striped key's eye values on a plain scene ARE flyEngineView.keyEyeView's (64 x 32), and the panorama is the size asked", bitEq(St.keyEyeStriped(w, P, EYE, SMALL).values, V.keyEyeView(w, P, EYE, SMALL).values) && St.panoramaStriped(w, P, SMALL).width === 64);
    const cs = [5, 2.1, 0.4], ss = St.stripedScene(cs, St.bandQuat(St.bandFrame(P.eye, cs), 0)), kp = St.keyEyeStriped(D.worldScene(cs), P, EYE, SMALL).values, ks = St.keyEyeStriped(ss, P, EYE, SMALL).values;
    ok("black bands only darken: no cell brighter than the plain ball's, some darker (a near ball, 64 x 32)", Array.from(ks).every((v, i) => v <= kp[i] + 1e-12) && Array.from(ks).some((v, i) => v < kp[i] - 0.01));
    ok("lumaStriped is the luminance of the colour", near(St.lumaStriped(ss, P.eye, [1, 0, 0]), V.lumaOf(...St.radianceStriped(ss, P.eye, [1, 0, 0])), 0));
}

sec("6. the arms' scenes, and brain/flyDay.runThreat's sceneOf");
{
    const P = V.makePose(), c = [9, 2.6, -1.5];
    ok("PLAIN has no sceneOf (runThreat's own worldScene); a bad arm refused", St.sceneOfArm("plain") === null && throws(() => St.sceneOfArm("dots")));
    const sS = St.sceneOfArm("static")(c, 40, P), sM = St.sceneOfArm("moving")(c, 40, P), F0 = St.bandFrame(P.eye, c);
    ok("STATIC's scene at frame k: the ground off, one striped ball of r 1.5 at c carrying bandQuat(bandFrame(eye, c), 0)", sS.ground === false && sS.balls.length === 1 && sS.balls[0].kind === "striped" && sS.balls[0].r === 1.5 && eq(sS.balls[0].c, c) && eq(sS.balls[0].q, St.bandQuat(F0, 0)));
    ok("MOVING's: the same with the phase 0.04 k (1.6 at frame 40)", eq(sM.balls[0].q, St.bandQuat(F0, 1.6)) && !eq(sM.balls[0].q, sS.balls[0].q));
    ok("the frame follows the eye: a moved eye gives another quaternion", !eq(St.sceneOfArm("static")(c, 40, V.makePose({ eye: [2, 3, 1] })).balls[0].q, sS.balls[0].q));
    ok("a striped scene is frozen, and its numbers are copies", Object.isFrozen(sS) && Object.isFrozen(sS.balls[0]) && Object.isFrozen(sS.balls[0].q) && (() => { const cc = [1, 2, 3], s2 = St.stripedScene(cc, [0, 0, 0, 1]); cc[0] = 9; return s2.balls[0].c[0] === 1; })());
    const map = B.makeFrameMap(EYE, "mosaic"), spec = D.threatSpec("loom", 61);
    const model = (from) => { let k = 0; return { step: () => ({ nAct: k++ >= from ? 20 : 0, active: null }) }; };
    const runWith = async (so, from = 10000) => { const seen = []; const r = await D.runThreat({ spec, takeoff: true, lead: "sky", map, model: model(from), nUnits: 57, values: (view) => { seen.push({ scene: view.scene, eye: view.eye.slice() }); return new Float64Array(EYE.n); }, ...(so ? { sceneOf: so } : {}) }); return { r, seen }; };
    const a = await runWith(null), path0 = D.threatPath(spec, V.makePose(), "sky");
    ok("without sceneOf the scene is worldScene(c) every frame, as before stage 5", a.seen.length === path0.rows.length && a.seen.every((x, k) => eq(x.scene, D.worldScene(path0.centres[k]))));
    const b = await runWith(St.sceneOfArm("moving"), 120);
    ok("with sceneOf the frame's scene is sceneOf(c, k, P), P the fly's pose at that frame (a takeoff at frame 120 moves it)", b.r.takeoffFrame === 120 && b.seen.every((x, k) => eq(x.scene, St.sceneOfArm("moving")(path0.centres[k], k, V.makePose({ eye: x.eye })))) && !eq(b.seen[150].eye, b.seen[0].eye));
    ok("viewScene rebuilds the scene runThreat gave each frame, from the flight, the frame and the eye (every frame, after the takeoff too)", b.seen.every((x, k) => eq(St.viewScene("moving", spec, k, x.eye), x.scene)) && eq(St.viewScene("plain", spec, 7, a.seen[7].eye), a.seen[7].scene));
    ok("runThreat refuses a sceneOf that is not a function, in its own words (before any frame)", await athrows(() => D.runThreat({ spec, values: () => new Float64Array(757), map, model: model(0), nUnits: 57, sceneOf: 3 }), /^runThreat: sceneOf -- a function \(c, k, P\)/));
}

sec("7. the flights and the stored frames");
{
    const fl = St.flightsOf(), ids = fl.map((f) => `${f.arm}/${f.kind}/${f.seed}`);
    ok("90 flights in the card's order: arm by arm (plain, static, moving), kind by kind (loom, recede, pass), seeds 51 to 60 ascending", fl.length === 90 && new Set(ids).size === 90 && ids[0] === "plain/loom/51" && ids[9] === "plain/loom/60" && ids[10] === "plain/recede/51"
        && ids[30] === "static/loom/51" && ids[89] === "moving/pass/60" && fl.every((f, i) => f.arm === S.arms[Math.floor(i / 30)] && f.kind === D.DAY_THREAT.kinds[Math.floor(i / 10) % 3] && f.seed === 51 + (i % 10)));
    const tr = St.flightsOf(true);
    ok("the try-out: four flights (each arm's LOOM on 61, MOVING's RECEDE on 62), no registered seed", eq(tr, [{ arm: "plain", kind: "loom", seed: 61 }, { arm: "static", kind: "loom", seed: 61 }, { arm: "moving", kind: "loom", seed: 61 }, { arm: "moving", kind: "recede", seed: 62 }]) && tr.every((f) => S.tryout.includes(f.seed)));
    ok("the stored flights: STATIC's and MOVING's LOOMs only", fl.filter(St.storesFrames).length === 20 && fl.filter(St.storesFrames).every((f) => f.kind === "loom" && f.arm !== "plain"));
    ok("the stored frames: every 10th from the end of the lead, and the takeoff frame", St.storedAt(50, 50, null) && St.storedAt(60, 50, null) && St.storedAt(180, 50, null) && !St.storedAt(55, 50, null) && !St.storedAt(40, 50, null) && St.storedAt(181, 50, 181) && !St.storedAt(181, 50, null) && !St.storedAt(49, 50, 120));
    const f = [0.1, -2.5, 3.25, 1e-7, 0.123456789], g = St.b64ToF32(St.f32ToB64(f));
    ok("float32 base64 there and back (the float32 values exactly)", bitEq(g, Float32Array.from(f)) && St.f32ToB64(new Float32Array(757)).length === 4 * Math.ceil(757 * 4 / 3));
}

sec("8. PICTURE's measure (section 47's C4)");
{
    ok("each bound at its edge holds, and a hair above misses", St.pictureHeld({ median: 0.02, p95: 1.5, max: 4.0 }) && !St.pictureHeld({ median: 0.0201, p95: 1.5, max: 4.0 }) && !St.pictureHeld({ median: 0.02, p95: 1.5001, max: 4.0 }) && !St.pictureHeld({ median: 0.02, p95: 1.5, max: 4.0001 }));
    const a = new Float32Array(100), b = new Float32Array(100); b[3] = 0.25;
    const p = St.pictureOf([{ card: a, key: b }, { card: a, key: a }]);
    ok("errorStats in percent of full scale over every value of every frame (one value off by 0.25 is a max of 25 over 200 values)", p.n === 200 && near(p.max, 25, 1e-9) && p.median === 0 && p.held === false);
    ok("no stored frames is no PICTURE; frames of two lengths refused", St.pictureOf([]).held === false && St.pictureOf([]).n === 0 && throws(() => St.pictureOf([{ card: new Float32Array(3), key: new Float32Array(4) }])));
    const z = new Float32Array(100), one = new Float32Array(100); one[7] = 0.02;
    ok("one value of 100 off by 2 percent holds (median 0, p95 0, max 2); half of two values off by 1 percent does not (the median 0.5)", St.pictureOf([{ card: z, key: one }]).held === true
        && St.pictureOf([{ card: Float32Array.from([0.5, 0.5]), key: Float32Array.from([0.5, 0.51]) }]).held === false);
}

sec("9. the words beside the toggle (brain/flyDayStealthText.mjs) against their files");
{
    const chk = T.quoteChecks(read);
    ok("every quote is in its section of its file, verbatim", chk.length === 4 && chk.every((x) => x.found), JSON.stringify(chk.filter((x) => !x.found)).slice(0, 200));
    ok("and the check can fail: against files without the quotes, or with each quote's section gone, none is found", T.quoteChecks(() => "nothing here").every((x) => !x.found)
        && T.quoteChecks((f) => read(f).split("\n").filter((l) => !T.QUOTES.some((q) => l.startsWith(q.heading))).join("\n")).every((x) => !x.found));
    ok("the quotes are 13.5's: Round 3's NOT SUPPORTED, the summary's section 4 item 1, section 2's model prediction", T.QUOTES[0].quote === "VERDICT (by the rule written before the run): NOT SUPPORTED." && T.QUOTES[0].heading === "## Round 3 RESULTS"
        && T.QUOTES[2].quote === "The fly's looming array is not fooled by the stripes the way the crabs are" && T.QUOTES[2].heading === "## 4. What holds" && T.QUOTES[3].quote === "So the striped-predator toggle in act 3 shows a model prediction, labelled as one."
        && T.QUOTES[3].heading === "## 2. What exists" && /do NOT mask a looming ellipse from the LPLC2 array at the slower approach/.test(T.QUOTES[1].quote));
    ok("the check is not fooled: Round 3's verdict is not in its registration's section, nor section 2's note in section 3", !T.headingText(read("brain/STEALTH_ROUNDS_WIP.md"), "## Round 3 REGISTRATION").includes(T.QUOTES[0].quote)
        && !T.headingText(NOTE, "## 3. The scenario").includes(T.QUOTES[3].quote) && T.headingText(NOTE, "## 99. none") === null);
    const L = T.stealthLines();
    const v13 = T.headingText(NOTE, "### 13.8"), v137 = T.headingText(NOTE, "### 13.7");
    ok("the page's lines carry every quote, say what the toggle shows and is not, and quote stage 5's own verdict from 13.8 (it is there, not in 13.7)", T.QUOTES.every((q) => L.some((l) => l.includes(`"${q.quote}"`))) && typeof T.STAGE5_VERDICT === "string"
        && /^SUPPORTED: /.test(T.STAGE5_VERDICT) && !!v13 && v13.includes(T.STAGE5_VERDICT) && !!v137 && !v137.includes(T.STAGE5_VERDICT)
        && L.some((l) => /the model's prediction through a model eye, not a claim about a real fly or cuttlefish/.test(l)) && L[L.length - 1] === `Stage 5's own verdict (section 13): "${T.STAGE5_VERDICT}"` && L.some((l) => /sky lead and the jump on/.test(l)));
}

sec("10. the page module's pure parts and its text (brain/flyDayStealthPage.mjs, in node)");
{
    const plain = V.makeScene({ ground: true, balls: [{ c: [3, 1, 2], r: 1.5, kind: "ball" }, { c: [1, 2, 3], r: 0.4, kind: "marker" }] }), base = V.sceneRecords(plain), r0 = PS.stripedRecords(plain);
    ok("a scene with no striped ball has sceneRecords' own rows (records, fleets, extras)", bitEq(r0.records, base.records) && bitEq(r0.fleetOf, base.fleetOf) && bitEq(r0.extras, base.extras) && r0.count === base.count);
    const q = [0.1, 0.2, 0.3, Math.sqrt(1 - 0.14)], withS = { ground: true, balls: [{ c: [3, 1, 2], r: 1.5, kind: "ball" }, { c: [5, 2, 1], r: 1.5, kind: "striped", q }] }, r1 = PS.stripedRecords(withS), g = V.FIELD.tiles * V.FIELD.tiles;
    ok("a striped ball's row: the band mesh's fleet (3) and its quaternion as the extra, after the ground's rows; the other rows as before", r1.fleetOf[g + 1] === PS.FLEET.striped && PS.FLEET.striped === 3 && bitEq(Array.from(r1.extras.subarray((g + 1) * G.EXTRA_FLOATS, (g + 2) * G.EXTRA_FLOATS)), Float32Array.from(q))
        && r1.fleetOf[g] === 1 && r1.fleetOf[0] === 0 && Array.from(r1.records.subarray((g + 1) * 4, (g + 2) * 4)).every((x, i) => x === Math.fround([5, 2, 1, 1.5][i])));
    ok("a striped ball without a quaternion is refused", throws(() => PS.stripedRecords({ ground: false, balls: [{ c: [1, 1, 1], r: 1, kind: "striped" }] }), /quaternion/));
    ok("the striped field refuses a second level and a bad count (before any device is touched)", throws(() => PS.buildStripedFields(null, withS, 6, { coarse: { subdiv: 2, threshold: 0.03 } }), /one level/) && throws(() => PS.buildStripedFields(null, withS, 0), /count/));
    ok("the act refuses no flights and a bad arm before any device is touched; its registered flights are 13.2's", await athrows(() => PS.stealthActOnCard({ device: null, units: [], flights: [] }), /at least one/)
        && await athrows(() => PS.stealthActOnCard({ device: null, units: [], flights: [{ arm: "dots", kind: "loom", seed: 61 }] }), /^stealthActOnCard: arm dots -- plain, static or moving/) && eq(PS.registeredFlights(), St.flightsOf()));
    const pg = read("brain/flyDayStealthPage.mjs");
    ok("PLAIN builds its frame as stage 1's act does (no pieces); the striped arms pass the striped field as pieces.buildMovingFields", pg.includes('const pieces = arm === "plain" ? {} : { buildMovingFields: buildStripedFields };') && pg.includes("ring: C.CHAIN_REGISTERED.ring, pieces });"));
    ok("the band mesh on litSphere's quat pipeline, every other fleet the engine's own; the extras read every frame", pg.includes('mk("striped", St.bandMesh(), "quat")') && pg.includes('mk("ground", V.tileMesh()), mk("ball", body(V.FIELD.ball)), mk("marker", body(V.FIELD.marker))') && pg.includes("headings = { cpu: () => ex }")
        && pg.includes("pipeline: litPipelineDesc(extra ? { extra } : { tints: [] }), bind: litBind(V.FIELD.lamp)") && pg.includes("now = r.records; ex = r.extras; buffer.write(now);"));
    ok("the act: stage 1's warm-up in the arm's scenes, the sky lead and the takeoff on, the arm's sceneOf (none for PLAIN), the MOSAIC bridge and the fast model on all the units", pg.includes("for (let i = 0; i < warmup; i++) await frame.frame(")
        && pg.includes("lead = St.STEALTH.lead") && pg.includes("spec, takeoff: true, lead, map, model: createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units }), nUnits: units.length, now, ...(sceneOf ? { sceneOf } : {}),") && pg.includes('makeFrameMap(eye, "mosaic")'));
    ok("the stored frames by 13.2's rule (storedAt on the path's lead and the takeoff), as float32 base64 with the eye; the drawing timed into the whole frame before the pace",
        pg.includes("if (stores && St.storedAt(rec.k, path.leadFrames, st.takeoffFrame)) stored.push({ k: rec.k, eye: rec.eye.slice(), values: St.f32ToB64(st.values) });") && pg.includes("rec.ms.whole = rec.ms.frame + rec.ms.draw; frameMs.push(rec.ms.whole);")
        && pg.indexOf("frameMs.push(rec.ms.whole)") < pg.indexOf("if (pace) await pace(rec)") && pg.includes("eyes: run.records.map((x) => x.eye)"));
    ok("the page module and the pure modules import no node module", ![pg, read("brain/flyDayStealth.mjs"), read("brain/flyDayStealthText.mjs")].some((t) => /from "node:|require\(/.test(t)));
}

sec("11. fly-day.html's stealth toggle (its text)");
{
    const H = read("fly-day.html");
    ok("the toggle: plain (stage 1), still stripes, moving stripes (the cuttlefish)", H.includes('<label>predator <select id="stealth"><option value="plain">plain (stage 1)</option><option value="static">still stripes</option><option value="moving">moving stripes (the cuttlefish)</option></select></label>'));
    ok("the page runs the stage-5 page module and the quoted lines", H.includes('import * as PS from "/brain/flyDayStealthPage.mjs";') && H.includes('import * as StT from "/brain/flyDayStealthText.mjs";') && H.includes("for (const l of StT.stealthLines())"));
    ok("with stripes, Play runs the arm on one flight (stored frames off) and Measure the arm's 30 registered flights", H.includes("const r = await PS.stealthActOnCard({ device, units, canvases, flights: [{ arm, kind, seed }], pace, keepFrames: false }), x = r.flights[0];")
        && H.includes("flights: PS.registeredFlights().filter((f) => f.arm === arm), keepFrames: false,") && H.includes('if (arm !== "plain") { await playStealth(arm, kind, seed, pace); lock(false); return; }')
        && H.includes('if (el("stealth").value !== "plain") { try { await measureStealth(el("stealth").value); }'));
    ok("with stripes the lead is set to the sky and the jump on, and both held (13.2)", H.includes('if (striped) { el("lead").value = "sky"; el("jump").checked = true; }') && H.includes('el("lead").disabled = striped; el("jump").disabled = striped; showAct();') && H.includes('el("stealth").onchange = showStealth;'));
    ok("PLAIN is stage 1's act as it was (its lead and jump)", H.includes('const r = await P.threatActOnCard({ device, units, canvases, takeoff: el("jump").checked, runs: [{ kind, seed }], pace, lead: el("lead").value });'));
    ok("the words show with stripes only; the page names its reader", H.includes('const striped = a === "threat" && el("stealth").value !== "plain";') && H.includes('el("stealthText").style.display = striped ? "" : "none";') && H.includes("(PICTURE, STRIPE and SHIFT are read by tools/flyDayStage5Agg.mjs from tools/ship/flyDay.mjs --stage 5's file)"));
}

sec("12. the key runner (tools/flyDayStealthRun.mjs)");
{
    const A = RUN.argsOf;
    ok("the arguments: --out and exactly one of --registered and --tryout; workers a whole number; no unknown flag", A(["--out", "x", "--tryout"]).ok && A(["--out", "x", "--registered", "--workers", "3"]).workers === 3 && !A(["--out", "x"]).ok
        && !A(["--out", "x", "--tryout", "--registered"]).ok && !A(["--tryout"]).ok && !A(["--out", "--tryout"]).ok && !A(["--out", "x", "--tryout", "--workers", "0"]).ok && !A(["--out", "x", "--tryout", "--workers", "1.5"]).ok && !A(["--out", "x", "--tryout", "--fast"]).ok
        && A(["--out", "x", "--tryout"]).tryout === true && A(["--out", "x", "--registered"]).tryout === false);
    const fl = St.flightsOf(), sh = [0, 1, 2].map((w) => RUN.shareOf(fl, w, 3));
    ok("the workers' shares cover every flight once", sh.flat().length === 90 && new Set(sh.flat().map((f) => `${f.arm}/${f.kind}/${f.seed}`)).size === 90);
    const res = fl.map((f) => ({ ...f, x: 1 })).reverse();
    ok("assemble puts the results in 13.2's order and refuses a missing, doubled or unasked result", eq(RUN.assemble(fl, res).map((r) => `${r.arm}/${r.kind}/${r.seed}`), fl.map((f) => `${f.arm}/${f.kind}/${f.seed}`))
        && throws(() => RUN.assemble(fl, res.slice(1)), /missing/) && throws(() => RUN.assemble(fl, [...res, res[0]]), /twice/) && throws(() => RUN.assemble(fl.slice(1), res), /no flight asked for/));
    const w = D.worldScene([6, 2.3, 0.4]), sv = St.stripedScene([6, 2.3, 0.4], St.bandQuat(St.bandFrame(V.makePose().eye, [6, 2.3, 0.4]), 0.5)), P = V.makePose();
    ok("the key's values: PLAIN is stage 1's key path (keyEyeView), the striped arms keyEyeStriped; a bad arm refused", bitEq(RUN.keyValuesOf("plain", EYE, SMALL)({ scene: w, P }), V.keyEyeView(w, P, EYE, SMALL).values)
        && bitEq(RUN.keyValuesOf("moving", EYE, SMALL)({ scene: sv, P }), St.keyEyeStriped(sv, P, EYE, SMALL).values) && throws(() => RUN.keyValuesOf("dots", EYE)));
    ok("the key's default panorama is 13.2's (512 x 256 at ss 2)", read("tools/flyDayStealthRun.mjs").includes("export async function keyFlight({ arm, kind, seed }, { eye, units, map, pano = St.STEALTH.keyPano })") && read("tools/flyDayStealthRun.mjs").includes("export function keyValuesOf(arm, eye, pano = St.STEALTH.keyPano)"));
    const units = (await import("./flyEyeLattice.mjs")).loadUnits("R"), map = B.makeFrameMap(EYE, "mosaic"), k = await RUN.keyFlight({ arm: "moving", kind: "loom", seed: 61 }, { eye: EYE, units, map, pano: SMALL }), p61 = D.threatPath(D.threatSpec("loom", 61), V.makePose(), "sky");
    ok("one try-out flight on the key path (MOVING's LOOM 61, at 64 x 32): the path's frames and lead, a whole series, D1 by the rule, the sky lead, and the takeoff on (it takes off and the eye moves)", k.frames === p61.rows.length && k.leadFrames === 50 && k.nAct.length === k.frames && k.eyes.length === k.frames
        && k.theta.length === k.frames && k.d1 === D.d1Of({ spec: { kind: "loom" }, takeoffFrame: k.takeoffFrame, frames: k.frames, spikes: k.spikes }) && units.length === 57 && k.spikes.length > 0 && k.takeoffFrame !== null
        && !eq(k.eyes[k.frames - 1], k.eyes[0]) && eq(k.eyes[k.takeoffFrame], k.eyes[0]), `${k.spikes.length} spikes, takeoff ${k.takeoffFrame}`);
    const rt = read("tools/flyDayStealthRun.mjs");
    ok("a worker runs the right eye's 57 units through the MOSAIC bridge and the fast model, as stage 1's key path", rt.includes('eye = F.makeEye(), units = loadUnits("R"), map = B.makeFrameMap(eye, "mosaic");')
        && rt.includes("model: createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units }), nUnits: units.length,") && rt.includes("takeoff: true, lead: St.STEALTH.lead, map,"));
    ok("the modules the key is made of, sha256 each", eq(RUN.MODULES, ["brain/flyDayStealth.mjs", "brain/flyDay.mjs", "brain/flyEngineView.mjs", "brain/flyEyeView.mjs", "brain/flyEyeToFrame.mjs", "brain/flyModelFast.mjs", "brain/flyEmdLplc2Gf.mjs", "render/litSphere.mjs", "vendor/male-cns/giant-fiber-visual-retinotopy.json"])
        && Object.values(RUN.shaOf(RUN.MODULES)).every((h) => /^[0-9a-f]{64}$/.test(h)));
    const r = spawnSync(process.execPath, [path.join(ENG, "tools", "flyDayStealthRun.mjs"), "--tryout"], { cwd: ENG, encoding: "utf8", timeout: 60000 });
    ok("the command refuses a run with no --out (exit 2, the usage)", r.status === 2 && /usage: node tools\/flyDayStealthRun\.mjs/.test(r.stderr));
}

sec("13. the reader (tools/flyDayStage5Agg.mjs) on scripted files");
{
    const SC = (B.FRAME.w * B.FRAME.h) / 57, gfOf = (nAct) => M.gfSimulate(nAct.map((v) => v * SC)).spikes, ZERO = St.f32ToB64(new Float32Array(757)), FE = Array.from(V.FIELD.eye);
    const flight = (f, { card = false, takeoff = 0, loud = null, noTakeoff = false } = {}) => {
        const p = D.threatPath(D.threatSpec(f.kind, f.seed), V.makePose(), "sky"), frames = p.rows.length, lo = loud === null ? f.kind === "loom" : loud;
        const nAct = Array.from({ length: frames }, (_, k) => (lo && k >= frames - 40 ? 3 : 0)), spikes = gfOf(nAct), tk = lo && !noTakeoff ? frames - 30 + takeoff : null;
        const x = { arm: f.arm, kind: f.kind, seed: f.seed, lead: "sky", leadFrames: p.leadFrames, frames, spikes, nAct, takeoffFrame: tk, firstSpikeFrame: lo ? frames - 30 : null, theta: p.rows.map((r) => r.theta), eyes: Array.from({ length: frames }, () => FE.slice()) };
        x.d1 = AG.d1OfFlight(x);
        if (card && St.storesFrames(f)) x.stored = AG.storedFramesOf(x).map((k) => ({ k, eye: x.eyes[k].slice(), values: ZERO }));
        return x;
    };
    const keyFile = (edit = {}) => ({ round: "fly-day-stage5", section: 13, registration: St.REGISTRATION, path: "key", tryout: false, modules: RUN.shaOf(RUN.MODULES), stealth: JSON.parse(JSON.stringify(St.STEALTH)), units: 57,
        flights: St.flightsOf().map((f) => flight(f, edit[`${f.arm}/${f.kind}/${f.seed}`] || {})) });
    const cardFile = (edit = {}) => { const fl = St.flightsOf().map((f) => flight(f, { card: true, ...(edit[`${f.arm}/${f.kind}/${f.seed}`] || {}) })); return { round: "fly-day-stage5-card", section: 13, registration: St.REGISTRATION, tryout: false, size: 256, n: 757, nUnits: 57, flights: fl, rerun: [], pageErrors: [] }; };
    const zeroKey = () => new Float32Array(757), rows = (k, c, o = {}) => AG.rows(k, c, { keyAt: zeroKey, ...o }), line = (r, head) => r.lines.find((l) => l.startsWith(head)) || "";
    ok("the scripted files' LOOMs spike and their RECEDEs and PASSes do not (the gate's own precondition)", gfOf(Array.from({ length: 186 }, (_, k) => (k >= 146 ? 3 : 0))).length > 0 && gfOf(new Array(200).fill(0)).length === 0);
    const good = rows(keyFile(), cardFile());
    ok("good files: GF, PLAIN, PICTURE, STRIPE and SHIFT hold, STATIC, STILL and KEY came: SUPPORTED", good.verdict === "SUPPORTED" && good.gf && good.plain.held && good.picture.held && good.stripe.held && good.shift.held && good.static.held && good.still.held && good.key.held
        && /^GF \(integrity\): HOLDS -- .* on 90 of 90$/.test(line(good, "GF")) && /^PLAIN \(integrity\): HOLDS -- .*: 30 of 30$/.test(line(good, "PLAIN")) && line(good, "VERDICT") === "VERDICT: SUPPORTED");
    const cf0 = cardFile(), nStored = (arm) => cf0.flights.filter((x) => x.arm === arm && x.kind === "loom").reduce((a, x) => a + x.stored.length, 0);
    ok("PICTURE reads the MOVING LOOMs' stored frames only (every 10th from 50, and each takeoff frame), STATIC's reported", nStored("moving") >= 140 && good.picture.frames === nStored("moving") && good.picture.n === nStored("moving") * 757
        && good.pictureStatic.frames === nStored("static") && new RegExp(`^Reported: STATIC's PICTURE -- ${nStored("static")} stored frames`).test(line(good, "Reported: STATIC's PICTURE")));
    ok("the rows say T is not read and print each flight, card and key", line(good, "T (rig only)") === "T (rig only): NOT READ here (13.3)" && good.lines.filter((l) => /^  (plain|static|moving) (loom|recede|pass) \d\d /.test(l)).length === 90);
    // the checks
    const nw = (r) => r.verdict === "NOT WEIGHED (the checks failed)";
    const tk = keyFile(); tk.tryout = true; const tc = cardFile(); tc.tryout = true;
    ok("a try-out key file or card file is refused, and nothing is weighed", nw(rows(tk, cardFile())) && nw(rows(keyFile(), tc)) && rows(tk, cardFile()).checks.some((c) => /TRYOUT/.test(c)));
    const k2 = keyFile(); k2.flights.pop(); const c2 = cardFile(); [c2.flights[0], c2.flights[1]] = [c2.flights[1], c2.flights[0]];
    ok("a missing flight, or two out of 13.2's order, is refused", nw(rows(k2, cardFile())) && nw(rows(keyFile(), c2)));
    const c3 = cardFile(); c3.flights[40].frames -= 1; c3.flights[40].nAct.pop(); c3.flights[40].theta.pop(); c3.flights[40].eyes.pop();
    ok("a flight that is not its path's (a frame short) is refused", nw(rows(keyFile(), c3)));
    const c4 = cardFile(); c4.flights[30].stored.pop();
    const c5 = cardFile(); c5.flights[31].stored[2].eye = [9, 9, 9];
    const c6 = cardFile(); c6.flights[32].stored[0].values = St.f32ToB64(new Float32Array(700));
    const c7 = cardFile(); c7.flights[0].stored = [];
    ok("stored frames that are not 13.2's (the takeoff frame missing), an eye that is not the flight's, a frame of 700 values, a PLAIN flight that stores: each refused", nw(rows(keyFile(), c4)) && nw(rows(keyFile(), c5)) && nw(rows(keyFile(), c6)) && nw(rows(keyFile(), c7)));
    const c8 = cardFile(); c8.pageErrors = ["boom"]; const c9 = cardFile(); c9.size = 128; const k3 = keyFile(); k3.stealth.hz = 5; const k4 = keyFile(); k4.units = 56; const k5 = keyFile(); delete k5.modules["brain/flyDay.mjs"];
    const k6 = keyFile(); k6.modules["brain/flyDay.mjs"] = "abc";
    ok("a page error, a card at another size, the key's constants or unit count not 13.2's, a missing module hash or one that is not a sha256: each refused", nw(rows(keyFile(), c8)) && nw(rows(keyFile(), c9)) && nw(rows(k3, cardFile())) && nw(rows(k4, cardFile())) && nw(rows(k5, cardFile()))
        && nw(rows(k6, cardFile())));
    const c10 = cardFile(); c10.flights[5].d1 = !c10.flights[5].d1;
    ok("a flight whose own D1 is not the rule's on its record is refused", nw(rows(keyFile(), c10)));
    // the integrity rows
    const c11 = cardFile(); c11.flights[32].spikes = c11.flights[32].spikes.slice(1);
    const r11 = rows(keyFile(), c11);
    ok("GF: a card flight whose spikes are not node's re-run of its N_act (one spike short): nothing is weighed", r11.verdict === "NOT WEIGHED (GF or PLAIN missed)" && /^GF \(integrity\): MISSES .* 89 of 90; not: static loom 53/.test(line(r11, "GF")) && !r11.lines.some((l) => l.startsWith("PICTURE")));
    const r12 = rows(keyFile(), cardFile({ "plain/loom/53": { noTakeoff: true } }));
    ok("PLAIN: a PLAIN LOOM with no takeoff: nothing is weighed", r12.verdict === "NOT WEIGHED (GF or PLAIN missed)" && /29 of 30; misses: plain loom 53/.test(line(r12, "PLAIN")));
    const r12b = rows(keyFile(), cardFile({ "plain/pass/58": { loud: true } }));
    ok("PLAIN: a PLAIN PASS that spikes: nothing is weighed", r12b.verdict === "NOT WEIGHED (GF or PLAIN missed)");
    // PICTURE
    let calls = 0;
    const r13 = rows(keyFile(), cardFile(), { keyAt: (arm, seed, k) => { calls++; const v = new Float32Array(757); if (arm === "moving" && seed === 57 && k === 90) v[100] = 0.05; return v; } });
    ok("PICTURE: one MOVING value 5 percent off misses (max 5.0 against 4.0): STRIPE and SHIFT are not weighed and the verdict says why", r13.verdict.startsWith("NOT WEIGHED (PICTURE missed") && !r13.picture.held && near(r13.picture.max, 5, 1e-5)
        && line(r13, "STRIPE") === "STRIPE: NOT WEIGHED (PICTURE missed)" && line(r13, "SHIFT") === "SHIFT: NOT WEIGHED (PICTURE missed)" && calls === nStored("moving") + nStored("static"));
    const r14 = rows(keyFile(), cardFile(), { keyAt: (arm, seed, k) => { const v = new Float32Array(757); if (arm === "static") v[0] = 0.5; return v; } });
    ok("STATIC's PICTURE is reported only: a STATIC frame far off leaves the verdict SUPPORTED", r14.verdict === "SUPPORTED" && r14.pictureStatic.held === false);
    ok("PICTURE's key values are the striped key's for the card's own view (the flight's scene at that frame, rebuilt from the stored eye)", (() => {
        const e = [1.5, 2.2, -0.3], ka = AG.defaultKeyAt(SMALL)("moving", 61, 120, e), want = St.keyEyeStriped(St.viewScene("moving", D.threatSpec("loom", 61), 120, e), V.makePose({ eye: e }), EYE, SMALL).values;
        return bitEq(ka, want) && read("tools/flyDayStage5Agg.mjs").includes("export function defaultKeyAt(pano = St.STEALTH.keyPano)");
    })());
    // STRIPE and SHIFT
    const r15 = rows(keyFile(), cardFile({ "moving/recede/52": { loud: true } }));
    ok("STRIPE: a MOVING RECEDE that spikes (a false alarm) misses: NOT SUPPORTED", r15.verdict === "NOT SUPPORTED" && !r15.stripe.held && /29 of 30; misses: moving recede 52/.test(line(r15, "STRIPE")));
    const r16 = rows(keyFile(), cardFile({ "moving/loom/55": { takeoff: 3 } })), r17 = rows(keyFile(), cardFile({ "moving/loom/55": { takeoff: 2 } })), r18 = rows(keyFile(), cardFile({ "moving/loom/55": { takeoff: -3 } }));
    ok("SHIFT: a MOVING LOOM 3 frames later misses (NOT SUPPORTED), 2 frames holds (SUPPORTED), 3 frames earlier misses", r16.verdict === "NOT SUPPORTED" && !r16.shift.held && /55 \+3/.test(line(r16, "SHIFT")) && r17.verdict === "SUPPORTED" && r18.verdict === "NOT SUPPORTED" && /55 -3/.test(line(r18, "SHIFT")));
    const r19 = rows(keyFile(), cardFile({ "moving/loom/60": { noTakeoff: true } }));
    ok("a MOVING LOOM with no takeoff misses STRIPE and SHIFT both", r19.verdict === "NOT SUPPORTED" && !r19.stripe.held && !r19.shift.held && /60 none/.test(line(r19, "SHIFT")));
    // the predicted rows
    const r20 = rows(keyFile(), cardFile({ "static/pass/51": { loud: true } })), r21 = rows(keyFile(), cardFile({ "static/loom/54": { takeoff: 3 } })), r22 = rows(keyFile({ "moving/recede/59": { loud: true } }), cardFile());
    ok("STATIC, STILL and KEY are predictions: each can fail to come without moving the verdict", r20.verdict === "SUPPORTED" && !r20.static.held && /^STATIC \(predicted 30 of 30\): DID NOT COME/.test(line(r20, "STATIC")) && r21.verdict === "SUPPORTED" && !r21.still.held
        && /^STILL .*DID NOT COME/.test(line(r21, "STILL")) && r22.verdict === "SUPPORTED" && !r22.key.held && /^KEY .*DID NOT COME -- .* 89 of 90; differ: moving recede 59/.test(line(r22, "KEY")));
    ok("the key path's own STRIPE and SHIFT are reported", /^Reported: the key path by D1's rule: PLAIN 30 of 30, STATIC 30 of 30, MOVING 29 of 30; MOVING minus PLAIN: 51 0/.test(line(r22, "Reported: the key path")));
    ok("the verdict's table: GF or PLAIN missed, PICTURE missed, STRIPE and SHIFT", AG.verdictOf({ gf: false, plain: true }) === "NOT WEIGHED (GF or PLAIN missed)" && AG.verdictOf({ gf: true, plain: false }) === "NOT WEIGHED (GF or PLAIN missed)"
        && AG.verdictOf({ gf: true, plain: true, picture: false, stripe: true, shift: true }).startsWith("NOT WEIGHED (PICTURE missed") && AG.verdictOf({ gf: true, plain: true, picture: true, stripe: true, shift: true }) === "SUPPORTED"
        && AG.verdictOf({ gf: true, plain: true, picture: true, stripe: false, shift: true }) === "NOT SUPPORTED" && AG.verdictOf({ gf: true, plain: true, picture: true, stripe: true, shift: false }) === "NOT SUPPORTED");
    const rr = (rel) => (rel === "brain/flyDay.mjs" ? "changed" : fs.readFileSync(path.join(ENG, rel)));
    ok("the key's modules against the files now are reported, not checked: a changed one is named and the rows still weighed", AG.modulesChanged(keyFile()).length === 0 && eq(AG.modulesChanged(keyFile(), rr), ["brain/flyDay.mjs"])
        && rows(keyFile(), cardFile(), { read: rr }).verdict === "SUPPORTED" && /DIFFER now from the files: brain\/flyDay\.mjs/.test(rows(keyFile(), cardFile(), { read: rr }).lines.join("\n")));
    const u = spawnSync(process.execPath, [path.join(ENG, "tools", "flyDayStage5Agg.mjs"), "only-a-key.json"], { cwd: ENG, encoding: "utf8", timeout: 60000 });
    ok("the reader wants both files (exit 2, the usage)", u.status === 2 && /usage: node tools\/flyDayStage5Agg\.mjs <key json> <card json>/.test(u.stderr));
}

sec("14. the command: tools/ship/flyDay.mjs --stage 5 (a scripted page)");
{
    const ro = (v) => X.readOptions({ "--out": "o", ...v });
    ok("stage 5 is a stage at 256; --lead and --size are refused (13.2 fixes them); stage 7 is not", ro({ "--stage": "5" }).ok && ro({ "--stage": "5" }).opts.size === 256 && ro({ "--stage": "5" }).opts.stage === "5" && !ro({ "--stage": "5", "--lead": "sky" }).ok
        && !ro({ "--stage": "5", "--size": "256" }).ok && !ro({ "--stage": "7" }).ok && /5 \(section 13\)/.test(ro({ "--stage": "7" }).message));   // "7" since stage 6 became a stage (14.7)
    ok("the flights: 13.2's 90, or the four try-outs", eq(X.flights5Of(false), St.flightsOf()) && eq(X.flights5Of(true), St.flightsOf(true)));
    ok("the page script runs the stage-5 act on the flights it is given, the cube and hearing as asked, with the three canvases", X.PAGE_SCRIPT_5.includes('const P = await import("/brain/flyDayStealthPage.mjs");')
        && X.PAGE_SCRIPT_5.includes("P.stealthActOnCard({ device: dev, units: a.units, size: a.size, hear: a.hear, canvases: { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, flights: a.flights,") && !X.PAGE_SCRIPT_5.includes("keepValues"));
    const fl1 = St.flightsOf(true), SC = (B.FRAME.w * B.FRAME.h) / 57;
    const pageFlight = (f, good = true) => { const nAct = new Array(186).fill(0).map((_, k) => (k > 150 ? 3 : 0)), sp = M.gfSimulate(nAct.map((v) => v * SC)).spikes; return { ...f, frames: 186, nAct, spikes: good ? sp : [] }; };
    let asked = null;
    const kit = (over = {}) => ({ runPage: async (o) => { asked = o; return { ok: true, adapter: { vendor: "x" }, software: true, result: { r: { n: 757, size: 256, hearing: false, flights: fl1.map((f, i) => pageFlight(f, i !== 2)), frameMs: [1, 2] }, errs: [] }, pageErrors: [], ...over }; } });
    const c = await X.runDay5({ tryout: true, kit: kit() });
    ok("the page is asked for the four try-out flights at 256, hearing off on software, the 57 units as x and y", !!asked && eq(asked.args.flights, fl1) && asked.args.size === 256 && asked.args.hear === false && asked.args.units.length === 57 && eq(Object.keys(asked.args.units[0]), ["x", "y"]) && asked.script === X.PAGE_SCRIPT_5 && !asked.launchArgs);
    ok("the file: stage 5's card round, section 13, the try-out flag, node's re-run of the Giant Fiber per flight (the third flight's spikes scripted wrong: not equal)", c.round === "fly-day-stage5-card" && c.section === 13 && c.tryout === true && eq(c.registration, St.REGISTRATION)
        && eq(c.rerun.map((x) => x.equal), [true, true, false, true]) && c.flights.length === 4 && c.nUnits === 57 && c.n === 757 && c.size === 256 && c.software === true);
    const h = await X.runDay5({ tryout: true, hardware: true, kit: kit() });
    ok("--hardware passes the harness's hardware arguments and asks for hearing", !!asked.launchArgs && asked.args.hear === true && h.hardwareAsked === true);
    ok("a skipped page, a failed page and device errors are said, not written", (await X.runDay5({ kit: { runPage: async () => ({ skipped: true, reason: "none" }) } })).skipped === true
        && (await X.runDay5({ kit: { runPage: async () => ({ ok: false, reason: "bad" }) } })).failed === true && (await X.runDay5({ kit: { runPage: async () => ({ ok: true, result: { r: { flights: [] }, errs: ["gpu"] } }) } })).failed === true);
    const lines = [], wrote = {}, code = await X.main(["--stage", "5", "--tryout", "--out", "y.json"], { out: (l) => lines.push(l), err: (l) => lines.push(l), kit: kit(), writeFile: (p, s) => { wrote[p] = s; } });
    ok("the command writes the file and prints no row", code === 0 && !!wrote["y.json"] && JSON.parse(wrote["y.json"]).round === "fly-day-stage5-card" && /wrote y\.json: 4 card flights \(TRYOUT: not the registered run\), stage 5, adapter SOFTWARE/.test(lines.join("\n")) && !/HOLDS|MISSES|VERDICT/.test(lines.join("\n")));
}

finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
