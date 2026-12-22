// WebGLEngine/tools/ship/flyGfScale-selfcheck.mjs -- UNNUMBERED. The pure gate of the Giant Fiber scale round (brain/FLY_DAY_DEMO_WIP.md section 8): the runner tools/flyGfScaleRun.mjs on scripted values (no key path, so it is
// quick) and the reader tools/flyGfScaleAgg.mjs on scripted series. Nothing here reads a registered row. SABOTAGE LOG: tools/flyGfScaleSweep.mjs; every mutant must turn this gate red.
"use strict";
import { exitCleanly } from "./headlessGpu.mjs";

let n = 0, fails = 0, finished = false;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const R = await import("../flyGfScaleRun.mjs");
const A = await import("../flyGfScaleAgg.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const B = await import("../../brain/flyEyeToFrame.mjs");
const F = await import("../../brain/flyEyeView.mjs");
const M = await import("../../brain/flyEmdLplc2Gf.mjs");
const D = await import("../../brain/flyDay.mjs");
const MF = await import("../../brain/flyModelFast.mjs");
const L = await import("./flyEyeLattice.mjs");

sec("1. the runner");
{
    const fl = R.scaleFlights();
    ok("33 flights: each kind at seed null, then each kind at seeds 21..30", fl.length === 33 && eq(fl.slice(0, 3), [{ kind: "loom", seed: null }, { kind: "recede", seed: null }, { kind: "pass", seed: null }]) && fl.slice(3).every((f, i) => f.seed === 21 + (i % 10) && f.kind === ["loom", "recede", "pass"][Math.floor(i / 10)]));
    ok("the round's constants: seeds 21..30, panorama 512, section 8", eq(R.SCALE_ROUND.seeds, [21, 22, 23, 24, 25, 26, 27, 28, 29, 30]) && R.SCALE_ROUND.pano === 512 && R.SCALE_ROUND.section === 8);
    const eye = F.makeEye(), units = L.loadUnits("R"), P0 = V.makePose(), rvs = [];
    const pt = (scene, P, e) => { const o = new Float32Array(e.n); for (let i = 0; i < e.n; i++) o[i] = V.lumaAlong(scene, P.eye, V.toWorld(P, [e.dirs[3 * i], e.dirs[3 * i + 1], e.dirs[3 * i + 2]])); return o; };
    const kit = { values: pt, paper: (rv) => { rvs.push(rv); return 42; } };
    const f = R.scaleFlight({ kind: "loom", seed: 23 }, { eye, units, kit }), spec = D.threatSpec("loom", 23), rows = B.stimulus("loom", { az: spec.az, el: spec.el, speed: spec.speed });
    const map = B.makeFrameMap(eye, "mosaic"), lat = MF.createFastModel({ w: 200, h: 150, units }), den = MF.createFastModel({ w: 200, h: 150, units: null });
    const want57 = [], wantD = []; for (const row of rows) { const img = B.eyeFrame(map, pt(B.sceneOf(P0, row), P0, eye)); want57.push(lat.step(img).nAct); wantD.push(den.step(img).nAct); }
    ok("a flight's two series are the lattice and the dense fast models on the same MOSAIC frame, frame by frame", eq(f.n57, want57) && eq(f.nDense, wantD) && f.frames === rows.length && f.nUnits === 57, `peaks ${Math.max(...f.n57)} and ${Math.max(...f.nDense)}`);
    ok("the series are live (both models see the loom)", Math.max(...f.n57) > 0 && Math.max(...f.nDense) > Math.max(...f.n57));
    ok("theta is the flight's angle a frame; the spec is the seed's", eq(f.theta, rows.map((r) => r.theta)) && f.spec.az === spec.az && f.spec.speed === spec.speed);
    ok("LOOM asks the paper's square at the flight's own r/v (r / speed); other kinds do not", f.paperTheta === 42 && eq(rvs, [1.5 / spec.speed]) && R.scaleFlight({ kind: "pass", seed: 23 }, { eye, units, kit, frames: 3 }).paperTheta === null && rvs.length === 1);
    ok("--frames cuts a flight (a try-out)", R.scaleFlight({ kind: "recede", seed: 21 }, { eye, units, kit, frames: 5 }).frames === 5);
    const real = R.scaleFlight({ kind: "loom", seed: null }, { eye, units, frames: 2, kit: { paper: (rv) => rv } });
    { const row = B.stimulus("pass")[0], kv = L.keyValues(eye, [row], { pano: 512 })[0], mine = R.keyValuesOf(B.sceneOf(P0, row), P0, eye), seen = []; R.scaleFlight({ kind: "pass", seed: null }, { eye, units, frames: 2, kit: { paper: (rv) => rv, values: (sc, P, e) => { seen.push(R.keyValuesOf(sc, P, e)); return seen[seen.length - 1]; } } });
      ok("the real value source is the key path at panorama 512 x 256, ss 2: bit-equal to flyEyeLattice.keyValues (PASS, the ball in view), and the default the runner uses", kv.every((x, i) => Object.is(x, mine[i])) && kv.some((x) => x !== kv[0]) && eq(real.n57, [0, 0])
          && (() => { const src = (R.scaleFlight.toString().match(/const K = \{ values: (\w+),/) || [])[1]; return src === "keyValuesOf"; })()); }
}

sec("2. the readouts");
{
    const f = { nUnits: 57, n57: Array.from({ length: 60 }, (_, i) => (i === 30 ? 1 : 0)), nDense: Array.from({ length: 60 }, (_, i) => 40 * i) };
    const g = A.readouts(f);
    ok("G0 is gfSimulate(N_act57 x 30000/57), G1 unscaled, G2 the dense series", eq(g.G0, M.gfSimulate(f.n57.map((v) => (v * 30000) / 57)).spikes) && eq(g.G1, M.gfSimulate(f.n57).spikes) && eq(g.G2, M.gfSimulate(f.nDense).spikes));
    ok("one unit on one frame: G0 spikes (5), G1 does not", g.G0.length === 5 && g.G1.length === 0 && A.frameOf(g.G0[0], 60) === 30);
    ok("the scale follows nUnits (114 units: half the current)", !eq(A.readouts({ ...f, nUnits: 114, n57: f.n57.map((v) => v * 3) }).G0, A.readouts({ ...f, n57: f.n57.map((v) => v * 3) }).G0));
    ok("frameOf is readRun's index (floor), clamped to the flight", A.frameOf(0.0705, 100) === 7 && A.frameOf(0.07, 100) === 7 && A.frameOf(0.0796, 100) === 7 && A.frameOf(5, 100) === 99);
    { const big = { nUnits: 57, n57: Array.from({ length: 80 }, (_, i) => 60 * i), nDense: [0] }, g = A.readouts(big);
      ok("G1 on a series big enough to fire is gfSimulate of it, unscaled", g.G1.length > 0 && eq(g.G1, M.gfSimulate(big.n57).spikes), `${g.G1.length} spikes`); }
}

sec("3. the reader on scripted flights");
{
    const T = 160, th = Array.from({ length: T }, (_, i) => 3 + i * 0.4);
    const mk = (kind, seed, o = {}) => ({ kind, seed, spec: { az: 60, el: 0, speed: 30 }, frames: T, theta: th, nUnits: 57, paperTheta: kind === "loom" ? 50 : null,
        n57: Array.from({ length: T }, (_, i) => (kind === "loom" && i >= 120 ? (i === 120 ? 1 : 2) : 0)), nDense: Array.from({ length: T }, (_, i) => (kind === "loom" ? Math.max(0, (i - 60) * 40) : 0)), ...o });
    const base = () => ({ round: "gf-scale", section: 8, path: "key", pano: 512, tryout: false, flights: [...["loom", "recede", "pass"].map((k) => mk(k, null)), ...["loom", "recede", "pass"].flatMap((k) => A.SCALE.seeds.map((s) => mk(k, s)))] });
    const refOf = (r) => { const g = A.readouts(r.flights[0]).G0; return { spikes: g.length, first: g[0] }; };
    const run = (r, ref = refOf(r)) => A.rows(r, { ref }), row = (r, id) => run(r).rows.find((x) => x.id === id);
    const b = base(), g2first = A.readouts(b.flights[3]).G2[0], g2theta = th[A.frameOf(g2first, T)];
    b.flights.forEach((f) => { if (f.kind === "loom") f.paperTheta = g2theta; });
    ok("the scripted base: H1 held, H2 G0 held, H2 G1 missed (LOOM deaf), H3 held, H4 held, both claims read", row(b, "H1").held === true && row(b, "H2 G0").held === true && row(b, "H2 G1").held === false && row(b, "H3").held === true && row(b, "H4").held === true
        && run(b).claims.length === 2 && /one-unit detector": SUPPORTED/.test(run(b).claims[0]));
    const b2 = base(); b2.flights[3].n57 = b2.flights[3].n57.map((v, i) => (i === 120 ? 2 : v));
    ok("H1(b): a first active frame of N_act57 = 2 in 1 of 10 spiking flights still holds (90 percent), in 3 of 10 it misses", row(b2, "H1").held === true && (() => { const q = base(); [3, 4, 5].forEach((k) => { q.flights[k].n57 = q.flights[k].n57.map((v, i) => (i === 120 ? 2 : v)); }); return row(q, "H1").held === false; })());
    const b3 = base(); b3.flights[3].n57 = b3.flights[3].n57.map((v, i) => (i === 100 ? 1 : i > 100 && i < 120 ? 0 : v));
    ok("H1(a): an earlier lone unit (frame 100, then silent) fires on that frame, which is the first active one: H1 still holds", row(b3, "H1").held === true);
    const b4 = base(); b4.flights[3].n57 = b4.flights[3].n57.map((v, i) => (i === 99 ? 0.99 : i >= 100 && i < 120 ? 1 : v));
    ok("H1(a) misses when the first spike comes before the first frame with N_act57 >= 1 (a scripted 0.99 on frame 99)", row(b4, "H1").held === false);
    const b5 = base(); b5.flights[28].n57 = b5.flights[28].n57.map((v, i) => (i === 4 ? 1 : v));
    ok("a PASS that flickers on frame 4: H2 G0 missed and H5 places it at onset", row(b5, "H2 G0").held === false && /pass-26 first at frame 4 \(onset\)/.test(row(b5, "H5").detail));
    const b6 = base(); b6.flights[17].n57 = b6.flights[17].n57.map((v, i) => (i === 40 ? 1 : v));
    ok("a RECEDE flicker at frame 40: H5 says later", /recede-25 first at frame 40 \(later\)/.test(row(b6, "H5").detail));
    const b7 = base(); b7.flights.forEach((f) => { if (f.kind === "loom") f.paperTheta = g2theta + 10.5; });
    ok("H4: 10.5 degrees off misses, 9.99 holds, 8 of 10 is enough, 7 is not", row(b7, "H4").held === false && (() => { const q = base(); q.flights.forEach((f) => { if (f.kind === "loom") f.paperTheta = g2theta + 9.99; }); return row(q, "H4").held === true; })()
        && (() => { const q = base(); q.flights.forEach((f) => { if (f.kind === "loom") f.paperTheta = g2theta; }); q.flights[3].paperTheta = 0; q.flights[4].paperTheta = 0; return row(q, "H4").held === true; })()
        && (() => { const q = base(); q.flights.forEach((f) => { if (f.kind === "loom") f.paperTheta = g2theta; }); [3, 4, 5].forEach((k) => { q.flights[k].paperTheta = 0; }); return row(q, "H4").held === false; })());
    const b8 = base(); b8.flights[26].nDense = b8.flights[26].nDense.map((_, i) => (i > 50 ? 3000 * (i - 50) : 0));
    ok("H2 G2 misses when a dense PASS fires", row(b8, "H2 G2").held === false && /pass-24/.test(row(b8, "H2 G2").detail));
    ok("integrity: a try-out, a missing flight, the wrong order, a cut flight, another panorama, a reference that is not the chain's are NOT READ",
        run({ ...base(), tryout: true }).rows.length === 0 && (() => { const q = base(); q.flights.pop(); return run(q).rows.length === 0; })() && (() => { const q = base(); [q.flights[3], q.flights[4]] = [q.flights[4], q.flights[3]]; return run(q).rows.length === 0; })()
        && (() => { const q = base(); q.flights[7].n57 = q.flights[7].n57.slice(1); return run(q).rows.length === 0; })() && run({ ...base(), pano: 256 }).rows.length === 0 && A.rows(base(), { ref: { spikes: 90, first: 1.5205 } }).rows.length === 0);
    ok("integrity: every flight cut to 99 frames alike (the reference still spiking) is NOT READ (a flight under 100 frames is not whole)", (() => { const q = base(); q.flights.forEach((f) => { if (f.kind === "loom") f.n57 = f.n57.map((v, i) => (i >= 40 ? 1 : 0)); f.frames = 99; f.n57 = f.n57.slice(0, 99); f.nDense = f.nDense.slice(0, 99); f.theta = f.theta.slice(0, 99); }); return refOf(q).spikes > 0 && run(q).rows.length === 0; })());
    ok("integrity: a reference with the chain's count but another first spike is NOT READ", (() => { const q = base(), r0 = refOf(q); return A.rows(q, { ref: { spikes: r0.spikes, first: r0.first + 0.001 } }).rows.length === 0 && A.rows(q, { ref: r0 }).rows.length > 0; })());
    { const q = base(); q.flights[5].n57 = q.flights[5].n57.map((v) => v * 400);
      ok("H3 misses when one LOOM fires under G1", row(q, "H3").held === false && A.readouts(q.flights[5]).G1.length > 0); }
    ok("the claims follow H1 and H2 G2: base both SUPPORTED; H1 missed -> the first NOT SUPPORTED; a dense PASS firing -> the second NOT SUPPORTED",
        /one-unit detector": SUPPORTED/.test(run(b).claims[0]) && /dense readout passes the threat rows on the key path": SUPPORTED/.test(run(b).claims[1])
        && /one-unit detector": NOT SUPPORTED/.test(run(b4).claims[0]) && /dense readout passes the threat rows on the key path": NOT SUPPORTED/.test(run(b8).claims[1]) && /dense readout passes the threat rows on the key path": SUPPORTED/.test(run(b4).claims[1]));
    ok("the registered reference is the chain's key-path reading: 90 spikes, the first at 1.5205 s; the thresholds are section 8's", A.SCALE.ref.spikes === 90 && A.SCALE.ref.first === 1.5205 && A.SCALE.h1Share === 0.8 && A.SCALE.h4Deg === 10 && A.SCALE.h4Need === 8 && A.SCALE.onset === 10);
}

finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
