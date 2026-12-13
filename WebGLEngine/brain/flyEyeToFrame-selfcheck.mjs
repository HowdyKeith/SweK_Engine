// WebGLEngine/brain/flyEyeToFrame-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node brain/flyEyeToFrame-selfcheck.mjs
//
// THE GATE OF brain/flyEyeToFrame.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 11, committed at 124c7c0d8 before the module existed). Pure: no renderer, no browser, no device.
//   1  THE CONSTANTS     the frame (200 x 150, 118 degrees, the mosaic's 6, the smooth's FWHM 5 and cut 10) and the registered stimulus, both frozen
//   2  THE PIXELS        pixelDirections against a basis built here another way (cross products): unit vectors, the centre on the axis, the planar law (a pixel is 2 tan(59) / 200 across), +x toward the FRONT for a right
//                        eye and for a left eye, +y down, a zero axis refused
//   3  THE MAPS          makeFrameMap: the mosaic's nearest cell and its 6-degree reach, the smooth's cells within 10 degrees and their Gaussian weights, summing to 1, against brute force on a sample of pixels
//   4  THE FRAMES        eyeFrame: the mosaic is piecewise constant (a cell's patch is one value), the smooth returns a uniform field exactly and a ramp's weighted mean, grey where nothing is in reach, refusals
//   5  THE STIMULI       loomDistances (3.5 degrees to the first frame at 80, 157 frames at the registered speed), stimulus loom / recede / pass, sceneOf (the ground off, the one ball where the row says), ballAngleDeg
//   6  READING A RUN     readRun: spikes, the first spike's time, the frame (floor(t / step)) and the ball's angle there, N_act's peak and its frame
//
// SABOTAGE LOG: (filled in after the sweep)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as B from "./flyEyeToFrame.mjs";
import * as F from "./flyEyeView.mjs";
import * as V from "./flyEngineView.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
// An exception outside any row (a section's setup, a call that throws) must not end the gate with a stack trace and no row named: it is a red row of its own.
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log("\n" + s);
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const sameArr = (a, b) => a.length === b.length && Array.from(a).every((x, i) => x === b[i]);
const DEG = Math.PI / 180, TAU = 1e-9;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) / DEG;
const chord = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);   // acos near 1 turns a last-bit difference into 1e-6 degrees; the chord does not
const vec = (arr, p) => [arr[3 * p], arr[3 * p + 1], arr[3 * p + 2]];

// ============================================================================================================================================
sec("1. THE CONSTANTS");
ok("the frame is the model's: 200 x 150 pixels over 118 degrees, the mosaic reaches 6 degrees, the smooth FWHM 5 and cut 10, grey 0.5; frozen", holds(() => B.FRAME.w === 200 && B.FRAME.h === 150 && B.FRAME.fovDeg === 118 && B.FRAME.mosaicMaxDeg === 6 && B.FRAME.fwhmDeg === 5 && B.FRAME.cutDeg === 10 && B.FRAME.grey === 0.5 && Object.isFrozen(B.FRAME)));
ok("the registered stimulus: 1.5 cm, 30 cm/s, fly azimuth 60 elevation 0, 3.5 to 80 degrees, 10 ms, PASS 30 degrees across and 45 either side; frozen", holds(() => { const s = B.STIM; return s.r === 1.5 && s.speed === 30 && s.az === 60 && s.el === 0 && s.thetaStartDeg === 3.5 && s.thetaEndDeg === 80 && s.step === 0.01 && s.passThetaDeg === 30 && s.passHalfSpanDeg === 45 && Object.isFrozen(B.STIM); }));
ok("the model's own frame is the one this module's default asks for (200 x 150, 118 degrees: the numbers loomingSquare defaults to)", holds(() => { const src = fs.readFileSync(path.join(HERE, "flyEmdLplc2Gf.mjs"), "utf8"); return /w = 200, h = 150, fovDeg = 118/.test(src); }));

// ============================================================================================================================================
sec("2. THE PIXELS' DIRECTIONS (against a basis built here with cross products)");
const eyeR = F.makeEye(), eyeL = F.mirrorEye(eyeR);
const ref = (axis, x, y, w = 200, h = 150, fov = 118) => {   // the same law, written another way: a right-handed basis from the axis and the fly's up (+z), the front sign from the axis's side
    const a = unit(axis), right = unit(cross(a, [0, 0, 1])), up = cross(right, a), s = (2 * Math.tan((fov / 2) * DEG)) / w, frontDir = a[1] <= 0 ? right.map((q) => -q) : right;   // an eye at azimuth >= 0 (y <= 0) has the front toward DEcreasing azimuth = -right (the viewer's right is increasing azimuth)
    const u = (x - (w - 1) / 2) * s, v = ((h - 1) / 2 - y) * s;
    return unit(a.map((c, k) => c + u * frontDir[k] + v * up[k]));
};
{
    const d = B.pixelDirections(eyeR.axis);
    ok("one unit vector per pixel, 30,000 of them, row-major", holds(() => d.length === 3 * 200 * 150 && [0, 1234, 29999].every((p) => near(Math.hypot(...vec(d, p)), 1, 1e-12))));
    ok("every pixel's direction is the reference basis's (1e-12), on a sample of 300 pixels over the whole frame, for the right eye's axis", holds(() => { for (let q = 0; q < 300; q++) { const p = (q * 97) % 30000, x = p % 200, y = Math.floor(p / 200), r = ref(eyeR.axis, x, y), g = vec(d, p); if (chord(r, g) > 1e-12) return false; } return true; }));
    const c4 = [74, 75].flatMap((y) => [99, 100].map((x) => vec(d, y * 200 + x))), m = unit([0, 1, 2].map((k) => c4.reduce((a, v) => a + v[k], 0)));
    ok("the middle of the frame (the mean of the four central pixels) is the eye's axis", holds(() => chord(m, unit(Array.from(eyeR.axis))) < 1e-12));
    const s = (2 * Math.tan(59 * DEG)) / 200, a0 = unit(Array.from(eyeR.axis)), q = (p) => { const v = vec(d, p), k = dot(v, a0); return v.map((c, i) => c / k - a0[i]); };
    const right = unit(cross(a0, [0, 0, 1]));
    ok("the planar law: moving one pixel along a row moves 2 tan(59 degrees) / 200 = 0.016643 in the tangent plane (a planar screen, not equal angles), at the middle and at the edge", holds(() => [[75, 10], [75, 150], [20, 40]].every(([y, x]) => { const a = q(y * 200 + x), b = q(y * 200 + x + 1), step = Math.hypot(...a.map((c, i) => b[i] - c)); return near(step, s, 1e-12); })));
    const az = (p) => F.azelOf(vec(d, p));
    ok("+x is toward the FRONT for a right eye (whose axis is at azimuth 60): azimuth falls from the left edge to the right edge of the image", holds(() => az(75 * 200 + 5).az > az(75 * 200 + 100).az && az(75 * 200 + 100).az > az(75 * 200 + 195).az && az(75 * 200 + 195).az < 60 && az(75 * 200 + 5).az > 60));
    ok("+y is DOWN: elevation falls from the top row to the bottom row", holds(() => F.azelOf(vec(d, 5 * 200 + 100)).el > F.azelOf(vec(d, 75 * 200 + 100)).el && F.azelOf(vec(d, 75 * 200 + 100)).el > F.azelOf(vec(d, 144 * 200 + 100)).el));
    const dl = B.pixelDirections(eyeL.axis), azl = (p) => F.azelOf(vec(dl, p));
    ok("for the LEFT eye (axis at azimuth -60) +x is toward the front too: azimuth RISES from the left edge to the right edge, and the pixels are the right eye's mirrored", holds(() => azl(75 * 200 + 5).az < azl(75 * 200 + 195).az && azl(75 * 200 + 195).az > -60 && [0, 5000, 17777, 29999].every((p) => near(vec(dl, p)[0], vec(d, p)[0], 1e-12) && near(vec(dl, p)[1], -vec(d, p)[1], 1e-12) && near(vec(dl, p)[2], vec(d, p)[2], 1e-12))));
    ok("an axis straight ahead (azimuth 0) takes the right-eye sign too (azimuth falls with x), a different frame size and field are honoured (20 x 10 over 60 degrees, against the reference), and a zero axis is refused by name", holds(() => { const e = B.pixelDirections([1, 0, 0], { w: 20, h: 10, fovDeg: 60 }); if (e.length !== 3 * 200) return false; let r = false; try { B.pixelDirections([0, 0, 0]); } catch (err) { r = /no direction/.test(err.message); } return r && [[0, 0], [19, 9], [0, 9], [7, 3]].every(([x, y]) => chord(vec(e, y * 20 + x), ref([1, 0, 0], x, y, 20, 10, 60)) < 1e-12) && F.azelOf(vec(e, 5)).az > F.azelOf(vec(e, 15)).az; }));
}

// ============================================================================================================================================
sec("3. THE MAPS (against brute force)");
const mosaic = B.makeFrameMap(eyeR, "mosaic"), smooth = B.makeFrameMap(eyeR, "smooth"), PD = B.pixelDirections(eyeR.axis), CD = eyeR.dirs;
const best = (p) => { let b = -2, bi = -1; for (let c = 0; c < eyeR.n; c++) { const dd = PD[3 * p] * CD[3 * c] + PD[3 * p + 1] * CD[3 * c + 1] + PD[3 * p + 2] * CD[3 * c + 2]; if (dd > b) { b = dd; bi = c; } } return { c: bi, deg: Math.acos(Math.min(1, b)) / DEG }; };
const samp = Array.from({ length: 400 }, (_, q) => (q * 73 + 11) % 30000);
{
    ok("the mosaic: kind, size and the cells' count; each pixel's cell is the nearest cell by brute force (400 pixels)", holds(() => mosaic.kind === "mosaic" && mosaic.w === 200 && mosaic.h === 150 && mosaic.n === 757 && mosaic.idx.length === 30000 && samp.every((p) => mosaic.idx[p] === best(p).c)));
    ok("every pixel of the generic eye is within 6 degrees of a cell (the frame sits inside the eye's 78 degrees: the corners are 64 degrees from the axis), so none is -1", holds(() => Array.from(mosaic.idx).every((c) => c >= 0 && c < 757) && samp.every((p) => best(p).deg <= 6)));
    const far = F.latticeFromDirections([F.dirOf(60, 0), F.dirOf(63, 0), F.dirOf(60, 3)]), mf = B.makeFrameMap(far, "mosaic"), nOut = Array.from(mf.idx).filter((c) => c < 0).length;
    ok("a pixel further than 6 degrees from every cell is -1 (an eye of three cells: some pixels are out, some in, and every pixel that is in is within 6 degrees of its cell)", holds(() => { const dd = B.pixelDirections(far.axis); return nOut > 0 && nOut < 30000 && Array.from({ length: 30000 }, (_, p) => p).every((p) => { const c = mf.idx[p]; const mine = Math.min(...[0, 1, 2].map((k) => angle(vec(dd, p), vec(far.dirs, k)))); return c < 0 ? mine > 6 : near(angle(vec(dd, p), vec(far.dirs, c)), mine, 1e-9) && mine <= 6; }); }));
    const wOf = (p) => { const out = []; for (let c = 0; c < eyeR.n; c++) { const th = angle(vec(PD, p), vec(CD, c)); if (th <= 10 + 1e-12) out.push([c, Math.exp(-4 * Math.LN2 * (th / 5) ** 2)]); } const s = out.reduce((a, x) => a + x[1], 0); return out.map(([c, w]) => [c, w / s]); };
    ok("the smooth: kind, size, a CSR with 30,001 starts; each pixel's cells are exactly those within 10 degrees and their weights the Gaussian of FWHM 5 normalised to 1 (400 pixels, to 1e-6)", holds(() => smooth.kind === "smooth" && smooth.start.length === 30001 && smooth.start[0] === 0 && smooth.start[30000] === smooth.cell.length && samp.every((p) => { const w = wOf(p), a = smooth.start[p], b = smooth.start[p + 1]; if (b - a !== w.length) return false; return w.every(([c, q], i) => smooth.cell[a + i] === c && near(smooth.wt[a + i], q, 1e-6)); })));
    ok("each pixel's smooth weights sum to 1 (to 1e-5), on every pixel, and a pixel's reach is some 10 to 20 cells (the hex lattice's density at 10 degrees)", holds(() => { let worst = 0, lo = 1e9, hi = 0; for (let p = 0; p < 30000; p++) { let s = 0; for (let i = smooth.start[p]; i < smooth.start[p + 1]; i++) s += smooth.wt[i]; worst = Math.max(worst, Math.abs(s - 1)); const k = smooth.start[p + 1] - smooth.start[p]; lo = Math.min(lo, k); hi = Math.max(hi, k); } return worst < 1e-5 && lo >= 8 && hi <= 22; }));
    ok("the smooth's weight falls with the angle (half at FWHM / 2 = 2.5 degrees): the nearest cell weighs the most in every pixel of the sample", holds(() => samp.every((p) => { let bi = -1, bw = -1; for (let i = smooth.start[p]; i < smooth.start[p + 1]; i++) if (smooth.wt[i] > bw) { bw = smooth.wt[i]; bi = smooth.cell[i]; } return bi === best(p).c; })));
    ok("a pixel with no cell within 10 degrees has an empty reach (the three-cell eye)", holds(() => { const sm3 = B.makeFrameMap(F.latticeFromDirections([F.dirOf(60, 0), F.dirOf(63, 0), F.dirOf(60, 3)]), "smooth"); let empty = 0; for (let p = 0; p < 30000; p++) if (sm3.start[p + 1] === sm3.start[p]) empty++; return empty > 0 && empty < 30000; }));
    ok("an unknown kind is refused by name, and options change the map (a 2-degree mosaic reach sends more pixels to -1; a smooth cut of 6 keeps fewer cells)", holds(() => { let r = false; try { B.makeFrameMap(eyeR, "bilinear"); } catch (e) { r = /kind bilinear -- mosaic or smooth/.test(e.message); } const m3 = B.makeFrameMap(eyeR, "mosaic", { mosaicMaxDeg: 2 }), s6 = B.makeFrameMap(eyeR, "smooth", { cutDeg: 6 }); return r && Array.from(m3.idx).filter((c) => c < 0).length > 0 && s6.cell.length < smooth.cell.length; }));
}

// ============================================================================================================================================
sec("4. THE FRAMES");
{
    const vals = Float64Array.from({ length: 757 }, (_, c) => 0.1 + 0.8 * (((c * 37) % 757) / 757));
    const fm = B.eyeFrame(mosaic, vals), fs2 = B.eyeFrame(smooth, vals);
    ok("a frame is { w, h, data } with 30,000 float32 values, from either map", holds(() => fm.w === 200 && fm.h === 150 && fm.data instanceof Float32Array && fm.data.length === 30000 && fs2.data instanceof Float32Array && fs2.data.length === 30000));
    ok("the mosaic frame: every pixel is its nearest cell's value (float32), so the frame holds exactly as many distinct values as there are cells in view (a cell's whole patch is one value)", holds(() => samp.every((p) => fm.data[p] === Math.fround(vals[mosaic.idx[p]])) && new Set(Array.from(fm.data)).size === new Set(Array.from(mosaic.idx)).size && new Set(Array.from(fm.data)).size > 300 && new Set(Array.from(fm.data)).size <= 757));
    ok("the smooth frame: every pixel is the weighted mean of its cells (1e-6)", holds(() => samp.every((p) => { let s = 0; for (let i = smooth.start[p]; i < smooth.start[p + 1]; i++) s += smooth.wt[i] * vals[smooth.cell[i]]; return near(fs2.data[p], s, 1e-6); })));
    const uni = B.eyeFrame(smooth, new Float64Array(757).fill(0.3)), uniM = B.eyeFrame(mosaic, new Float64Array(757).fill(0.3));
    ok("a uniform field comes back as itself, exactly (to the float32): 0.3 from the smooth map and from the mosaic, at every pixel", holds(() => Array.from(uni.data).every((x) => near(x, 0.3, 1e-6)) && Array.from(uniM.data).every((x) => x === Math.fround(0.3))));
    const rampV = Float64Array.from({ length: 757 }, (_, c) => (F.azelOf(vec(CD, c)).az - 60) / 100 + 0.5), fr = B.eyeFrame(smooth, rampV), fr2 = B.eyeFrame(mosaic, rampV);
    ok("a ramp in azimuth across the cells makes a ramp across the frame, falling from left to right (toward the front) in both variants, smoother in the smooth (fewer pixels where it steps)", holds(() => { const row = (f) => Array.from({ length: 200 }, (_, x) => f.data[75 * 200 + x]); const a = row(fr), b = row(fr2), steps = (r) => r.filter((v, i) => i > 0 && Math.abs(v - r[i - 1]) > 1e-7).length; return a[10] > a[190] && b[10] > b[190] && steps(a) > steps(b); }));
    const far = F.latticeFromDirections([F.dirOf(60, 0), F.dirOf(63, 0), F.dirOf(60, 3)]), v3 = [0.9, 0.9, 0.9], m3 = B.eyeFrame(B.makeFrameMap(far, "mosaic"), v3), s3 = B.eyeFrame(B.makeFrameMap(far, "smooth"), v3), m3g = B.eyeFrame(B.makeFrameMap(far, "mosaic"), v3, { grey: 0.2 });
    ok("a pixel out of reach is mid-grey 0.5 in both variants (and `grey` changes it), a pixel in reach is the cells' value", holds(() => Array.from(m3.data).filter((x) => x === 0.5).length > 0 && Array.from(s3.data).filter((x) => x === 0.5).length > 0 && Array.from(m3.data).filter((x) => Math.abs(x - 0.9) < 1e-6).length > 0 && Array.from(m3g.data).filter((x) => x === Math.fround(0.2)).length === Array.from(m3.data).filter((x) => x === 0.5).length));
    ok("too few values for the map is refused by name (756 for 757), more is allowed (the extra are ignored), none is refused", holds(() => { let a = false, c = false; try { B.eyeFrame(mosaic, new Float64Array(756)); } catch (e) { a = /756 values for a map of 757 cells/.test(e.message); } try { B.eyeFrame(mosaic); } catch (e) { c = /no values/.test(e.message); } return a && c && B.eyeFrame(mosaic, new Float64Array(800).fill(0.4)).data[0] === Math.fround(0.4); }));
}

// ============================================================================================================================================
sec("5. THE STIMULI");
{
    const d = B.loomDistances(), th = d.map((x) => B.ballAngleDeg(1.5, x));
    ok("LOOM at the registered speed: 157 frames from 3.5 degrees; the last is the FIRST frame at or past 80 degrees (the one before is under it)", holds(() => d.length === 157 && near(th[0], 3.5, 1e-9) && th[156] >= 80 && th[155] < 80 && near(th[156], 80.64, 0.01)), `${th[155].toFixed(2)} then ${th[156].toFixed(2)}`);
    ok("the ball moves 0.3 cm a frame (30 cm/s over 10 ms) and the first distance is r / sin(1.75 degrees) = 49.12 cm", holds(() => d.every((x, i) => i === 0 || near(d[i - 1] - x, 0.3, 1e-9)) && near(d[0], 1.5 / Math.sin(1.75 * DEG), 1e-9) && near(d[0], 49.12, 0.01)));
    ok("the angle grows by every frame (a loom), and r / v is 50 ms: 1.5 cm over 30 cm/s", holds(() => th.every((x, i) => i === 0 || x > th[i - 1]) && near(B.STIM.r / B.STIM.speed, 0.05, 1e-12)));
    ok("a faster ball is a shorter flight (300 cm/s: 17 frames), a different range is honoured (3.5 to 40 degrees at 30: 151), and bad arguments are refused by name", holds(() => { let r = 0; for (const bad of [{ r: 0 }, { speed: -1 }, { step: 0 }, { thetaStartDeg: 0 }, { thetaEndDeg: 3 }, { thetaEndDeg: 180 }]) { try { B.loomDistances(bad); } catch (e) { if (/positive and 0 < thetaStart < thetaEnd < 180/.test(e.message)) r++; } } return B.loomDistances({ speed: 300 }).length === 17 && B.loomDistances({ thetaEndDeg: 40 }).length === 151 && r === 6; }));
    const L = B.stimulus("loom"), R = B.stimulus("recede"), P = B.stimulus("pass");
    ok("LOOM rows: the ball on the eye's axis direction (fly azimuth 60, elevation 0) every frame, with its distance and angle", holds(() => L.length === 157 && L.every((r, i) => r.az === 60 && r.el === 0 && r.dist === d[i] && near(r.theta, th[i], 1e-9))));
    ok("RECEDE is LOOM reversed, row for row (the first frame is the 80-degree one, the last the 3.5-degree one)", holds(() => R.length === 157 && R.every((r, i) => r.dist === L[156 - i].dist && r.theta === L[156 - i].theta) && near(R[0].theta, 80.64, 0.01) && near(R[156].theta, 3.5, 1e-9)));
    ok("PASS: 157 frames, the same count as the loom, the ball a constant 30 degrees across (5.796 cm), at elevation 0, its azimuth from 15 to 105 in equal steps (a 58 degree a second sweep: 90 degrees over 1.56 s)", holds(() => P.length === 157 && P.every((r) => r.el === 0 && near(r.theta, 30, 1e-9) && near(r.dist, 1.5 / Math.sin(15 * DEG), 1e-9)) && near(P[0].az, 15, 1e-12) && near(P[156].az, 105, 1e-12) && P.every((r, i) => i === 0 || near(r.az - P[i - 1].az, 90 / 156, 1e-9)) && near(90 / 1.56, 57.7, 0.1)));
    ok("the speed changes the flights' length together (at 300 cm/s all three are 17 frames), and an unknown stimulus is refused by name", holds(() => { let r = false; try { B.stimulus("zigzag"); } catch (e) { r = /zigzag -- loom, recede or pass/.test(e.message); } return ["loom", "recede", "pass"].every((k) => B.stimulus(k, { speed: 300 }).length === 17) && r; }));
    const P0 = V.makePose(), sc = B.sceneOf(P0, L[100]), b = sc.balls[0];
    ok("sceneOf: the ground OFF (a flat sky), exactly one ball, radius 1.5, its centre where the row says (the distance from the eye, and the azimuth and elevation seen from the pose)", holds(() => sc.ground === false && sc.balls.length === 1 && b.r === 1.5 && near(Math.hypot(...b.c.map((c, k) => c - P0.eye[k])), L[100].dist, 1e-9) && (() => { const rel = unit(b.c.map((c, k) => c - P0.eye[k])), a = F.azelOf(V.toFly(P0, rel)); return near(a.az, 60, 1e-9) && near(a.el, 0, 1e-9); })()));
    ok("sceneOf honours the row (a PASS row at azimuth 15 puts the ball at 15) and a radius", holds(() => { const s2 = B.sceneOf(P0, P[0], 2), rel = unit(s2.balls[0].c.map((c, k) => c - P0.eye[k])), a = F.azelOf(V.toFly(P0, rel)); return s2.balls[0].r === 2 && near(a.az, 15, 1e-9); }));
    ok("ballAngleDeg: 2 asin(r / d): 180 degrees at the surface, 60 at d = 2r, and a distance inside the ball is clamped at 180 rather than NaN", holds(() => near(B.ballAngleDeg(1.5, 1.5), 180, 1e-9) && near(B.ballAngleDeg(1.5, 3), 60, 1e-9) && B.ballAngleDeg(1.5, 1) === 180));
    ok("the ball on the generic eye's axis really is dead ahead of the pixel frame: the eye's cell values at the loom's last frame are LOWEST (the ball is darkest) at the cell nearest the axis, and the sky's 0.684 elsewhere far from it", holds(() => { const vv = V.keyEyeView(sc, P0, eyeR, { width: 256, height: 128, ss: 2 }).values, last = V.keyEyeView(B.sceneOf(P0, L[156]), P0, eyeR, { width: 256, height: 128, ss: 2 }).values; let lo = 0; for (let c = 1; c < 757; c++) if (last[c] < last[lo]) lo = c; return angle(vec(CD, lo), unit(Array.from(eyeR.axis))) < 12 && near(Math.max(...vv), V.lumaOf(...V.FIELD.sky.map((x) => x / 255)), 1e-6); }));
}

// ============================================================================================================================================
sec("6. READING A RUN");
{
    const th = [10, 20, 30, 40, 50, 60], nAct = [0, 1, 4, 9, 4, 1];
    const r = B.readRun({ spikes: [0.032, 0.05], nAct }, th), none = B.readRun({ spikes: [], nAct: [0, 0, 0] }, [1, 2, 3]);
    ok("a run with spikes: their count, the first one's time, its frame floor(0.032 / 0.01) = 3 and the ball's angle in that frame (40), N_act's peak (9) and its frame (3), and the frames' count", holds(() => r.spikes === 2 && r.firstT === 0.032 && r.firstFrame === 3 && r.firstTheta === 40 && r.nActMax === 9 && r.nActMaxFrame === 3 && r.frames === 6));
    ok("a run with no spike: 0 spikes, the first spike's time, frame and angle null (not 0, not NaN), N_act's peak still read", holds(() => none.spikes === 0 && none.firstT === null && none.firstFrame === null && none.firstTheta === null && none.nActMax === 0 && none.nActMaxFrame === 0));
    ok("a spike on a frame boundary lands in that frame (0.03 is frame 3, not 2: the float guard), a spike past the last frame is clamped to it, and a tie for N_act's peak takes the first", holds(() => B.readRun({ spikes: [0.03], nAct: [1, 1, 1, 1] }, [1, 2, 3, 4]).firstFrame === 3 && B.readRun({ spikes: [9], nAct: [1, 5, 5] }, [1, 2, 3]).firstFrame === 2 && B.readRun({ spikes: [], nAct: [1, 5, 5] }, [1, 2, 3]).nActMaxFrame === 1));
    ok("a different step is honoured (0.02 s a frame: a spike at 0.07 is frame 3)", holds(() => B.readRun({ spikes: [0.07], nAct: [0, 0, 0, 0, 0] }, [1, 2, 3, 4, 5], 0.02).firstFrame === 3));
}

// ============================================================================================================================================
sec("7. WHAT THE FILE HOLDS");
{
    const src = fs.readFileSync(path.join(HERE, "flyEyeToFrame.mjs"), "utf8");
    ok("no value of Zhao's eye map is in the module: it names no eyemap, reads no column, no direction list and no json (a map arrives as a built eye)", !/eyemap|columns|\.dir\b|readFileSync|99d2a43/i.test(src.replace(/\/\/.*$/gm, "")));
    ok("the module is pure: no DOM, no clock, no Math.random, no file", !/document\.|window\.|performance\.now|Date\.now|Math\.random|require\(|node:fs/.test(src.replace(/\/\/.*$/gm, "")));
}

console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); process.exitCode = 1; }
