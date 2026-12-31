// WebGLEngine/tools/ship/flyDay-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 1 (brain/FLY_DAY_DEMO_WIP.md sections 6 and 6.1): brain/flyDay.mjs, brain/flyDayShow.mjs, brain/flyDayPage.mjs's
// text, fly-day.html's text, the command tools/ship/flyDay.mjs (scripted page) and the reader tools/flyDayStage1Agg.mjs (scripted runs). No browser, no device, a few seconds. The page itself is
// tools/ship/flyDayRun-selfcheck.mjs's. Nothing here reads a registered row: the registered run is read once, by the reader, after it is committed.
// SABOTAGE LOG: tools/flyDaySweep.mjs applies its mutants to the four files one at a time and runs this gate; every mutant must turn it red (the count is printed by the sweep and kept in the note).
// Section 11 (2026-12-26, the later stages' runners) by hand, nine mutants of flyDay.mjs, each restored md5-identical, all nine red by name: 15b with 11b's page script, 11b's walks, no forage files, the page's
// forage dropped, other walks let into a registered run, or 11b's round; 11b's try-out written as registered; 13b's courtships lost; 15b's page script broken so that it does not parse.
"use strict";
import fs from "node:fs";
import path from "node:path";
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

const D = await import("../../brain/flyDay.mjs");
const S = await import("../../brain/flyDayShow.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const B = await import("../../brain/flyEyeToFrame.mjs");
const M = await import("../../brain/flyEmdLplc2Gf.mjs");
const C = await import("../../brain/flyChain.mjs");
const X = await import("./flyDay.mjs");
const A = await import("../flyDayStage1Agg.mjs");

sec("1. the online Giant Fiber is gfSimulate, frame by frame");
{
    const g = D.mulberry32(17); let bad = 0, spiking = 0;
    for (let s = 0; s < 60; s++) {
        const scale = s % 2 ? (200 * 150) / 57 : 1, n0 = Array.from({ length: 157 }, (_, i) => Math.floor(g() * 6 * (i / 157) ** 3 * (s % 3 + 1)) * scale);
        const ref = M.gfSimulate(n0), o = D.createGfOnline(); let flags = 0; n0.forEach((x) => { if (o.step(x).spiked) flags++; });
        if (!eq(ref.spikes, o.spikes) || !eq(ref.V, o.V) || flags > ref.spikes.length || (ref.spikes.length > 0 && flags === 0)) bad++;
        if (ref.spikes.length) spiking++;
    }
    ok("60 series: the online run's spikes and potentials equal gfSimulate's bit for bit, and its spike flags agree", bad === 0, `${bad} differ`);
    { const n1 = Array.from({ length: 60 }, (_, i) => 400 + 40 * i), ref = M.gfSimulate(n1), o = D.createGfOnline(); n1.forEach((x) => o.step(x));
      ok("a series that starts above zero: the first frame has no current, as gfSimulate's", eq(ref.spikes, o.spikes) && eq(ref.V, o.V) && ref.spikes.length > 0, `${ref.spikes.length} spikes`); }
    ok("the series are not all silent (the comparison saw spikes)", spiking >= 10, `${spiking} of 60 spike`);
    const o = D.createGfOnline({ vTh: -59.9 }); o.step(0); o.step(0);
    ok("parameters pass through (a threshold just above rest still gives no spike on no input)", o.spikes.length === 0 && o.V.length === 2);
}

sec("2. the seeds and the band (6.1)");
{
    const all = D.DAY_THREAT.kinds.flatMap((k) => D.DAY_THREAT.seeds.map((s) => D.threatSpec(k, s)));
    const inB = (x, [lo, hi]) => x >= lo && x <= hi;
    ok("30 specs, every one inside the band (az 50..70, el -5..5, 25..35 cm/s)", all.length === 30 && all.every((x) => inB(x.az, [50, 70]) && inB(x.el, [-5, 5]) && inB(x.speed, [25, 35])));
    ok("a seed gives the same spec twice; kinds and seeds differ", eq(D.threatSpec("loom", 3), D.threatSpec("loom", 3)) && !eq(D.threatSpec("loom", 3).az, D.threatSpec("pass", 3).az) && D.threatSpec("loom", 3).az !== D.threatSpec("loom", 4).az);
    ok("the band is used, not one corner of it (az spread > 8 degrees over the 30)", Math.max(...all.map((x) => x.az)) - Math.min(...all.map((x) => x.az)) > 8);
    const r = D.threatSpec("loom", null);
    ok("seed null is section 47's geometry (az 60, el 0, 30 cm/s)", r.az === 60 && r.el === 0 && r.speed === 30 && r.seed === null);
    ok("a bad kind and a bad seed are refused by name", throws(() => D.threatSpec("dive", 1), /kind dive/) && throws(() => D.threatSpec("loom", 0), /seed 0/) && throws(() => D.threatSpec("loom", 1.5), /seed/));
    ok("the 6.1 constants: takeoff 60 cm/s at 30 degrees, D4 20 frames at 0.5, step 10 ms", D.DAY_THREAT.takeoff.speed === 60 && D.DAY_THREAT.takeoff.climbDeg === 30 && D.DAY_THREAT.d4.frames === 20 && D.DAY_THREAT.d4.ratio === 0.5 && D.DAY_THREAT.step === 0.01);
}

sec("3. the world's path and scene are the measuring flight's (the takeoff off)");
{
    const P0 = V.makePose(); let bad = 0, frames = 0;
    for (const kind of D.DAY_THREAT.kinds) for (const seed of [null, 4]) {
        const spec = D.threatSpec(kind, seed), p = D.threatPath(spec, P0), rows = B.stimulus(kind, { az: spec.az, el: spec.el, speed: spec.speed });
        if (p.rows.length !== rows.length) bad++;
        p.rows.forEach((row, k) => { frames++; if (!eq(D.worldScene(p.centres[k]), B.sceneOf(P0, row))) bad++; });
    }
    ok("every frame's world scene equals flyEyeToFrame.sceneOf on the flight's row", bad === 0 && frames > 800, `${bad} differ of ${frames}`);
}

sec("4. the takeoff's velocity");
{
    const v = D.takeoffVelocity([0, 2, 0], [10, 2, 10]), sp = Math.hypot(...v), h = Math.hypot(v[0], v[2]);
    ok("60 cm/s, climbing at 30 degrees", Math.abs(sp - 60) < 1e-9 && Math.abs(Math.atan2(v[1], h) * 180 / Math.PI - 30) < 1e-9);
    ok("away from the predator's horizontal direction", v[0] < 0 && v[2] < 0 && Math.abs(v[0] - v[2]) < 1e-9);
    const u = D.takeoffVelocity([0, 2, 0], [0, 9, 0]);
    ok("a predator straight above: still 60 cm/s and climbing", Math.abs(Math.hypot(...u) - 60) < 1e-9 && u[1] > 0);
}

sec("5. runThreat on scripted parts");
{
    const map = { scripted: true };
    // a scripted bridge is not injectable (flyDay calls flyEyeToFrame.eyeFrame), so the scripted values go through the real bridge on a real map of a tiny eye
    const F = await import("../../brain/flyEyeView.mjs"), eye = F.makeEye(), rmap = B.makeFrameMap(eye, "mosaic");
    const vals = () => new Float32Array(eye.n).fill(0.5);
    const ramp = (at) => { let k = 0; return { step: () => { const x = k < at ? 0 : 3 * (k - at + 1); k++; return { nAct: x, active: null }; } }; };
    const spec = D.threatSpec("loom", null), frames = B.stimulus("loom").length;
    const off = await D.runThreat({ spec, takeoff: false, values: vals, map: rmap, model: ramp(100), nUnits: 57 });
    const ref = M.gfSimulate(off.nAct.map((v) => (v * 200 * 150) / 57));
    ok("the takeoff off: every frame, the Giant Fiber's spikes equal gfSimulate on N_act x w h / nUnits", eq(off.spikes, ref.spikes) && ref.spikes.length > 0, `${ref.spikes.length} spikes`);
    ok("the takeoff off: the eye never moves, the flight is whole", off.frames === frames && off.records.every((x) => eq(x.eye, V.makePose().eye)) && off.takeoffFrame === null && off.firstSpikeFrame !== null);
    const on = await D.runThreat({ spec, takeoff: true, values: vals, map: rmap, model: ramp(100), nUnits: 57 }), t = on.takeoffFrame;
    ok("the takeoff on: it comes on the first spike's frame", t !== null && t === on.firstSpikeFrame && t === off.firstSpikeFrame && Math.floor(on.spikes[0] / 0.01) === t, `frame ${t}`);
    const c = D.threatPath(spec).centres[t], v = D.takeoffVelocity(V.makePose().eye, c);
    ok("the eye is still on the takeoff frame and moves by the velocity x 10 ms from the next", eq(on.records[t].eye, V.makePose().eye) && on.records[t + 1].eye.every((x, i) => Math.abs(x - (V.makePose().eye[i] + v[i] * 0.01)) < 1e-12)
        && on.records[t + 2].eye.every((x, i) => Math.abs(x - (V.makePose().eye[i] + 2 * v[i] * 0.01)) < 1e-12));
    ok("the angle is the ball's angle at the eye's distance", on.records.every((x) => Math.abs(x.theta - B.ballAngleDeg(1.5, x.dist)) < 1e-12) && Math.abs(on.records[0].theta - on.thetaLoom[0]) < 1e-9);
    ok("the predator's angle falls within a frame of the takeoff (the scripted path)", on.records[t + 2].theta < on.records[t + 1].theta);
    ok("thetaLoom is the measuring flight's angles", eq(on.thetaLoom, B.stimulus("loom").map((r) => r.theta)));
    ok("the scale follows nUnits (114 units halve the current: different spikes)", !eq((await D.runThreat({ spec, takeoff: false, values: vals, map: rmap, model: ramp(100), nUnits: 114 })).spikes, off.spikes));
    let seen = 0, views = [];
    await D.runThreat({ spec, takeoff: true, values: (vw) => { views.push(vw); return vals(); }, map: rmap, model: ramp(100), nUnits: 57, onFrame: (rec, st) => { seen++; if (!st.img || st.img.w !== 200) seen = -1e9; } });
    ok("onFrame sees every frame with the bridge's frame; values sees the world's scene and current pose", seen === frames && views.every((vw, k) => eq(vw.scene, D.worldScene(D.threatPath(spec).centres[k])) && vw.eye === vw.P.eye));
    ok("a missing nUnits, model, map or value source is refused by name", await athrows(() => D.runThreat({ spec, values: vals, map: rmap, model: ramp(1) }), /nUnits/) && await athrows(() => D.runThreat({ spec, values: vals, map: rmap, nUnits: 57 }), /model/)
        && await athrows(() => D.runThreat({ spec, values: vals, model: ramp(1), nUnits: 57 }), /map/) && await athrows(() => D.runThreat({ spec, map: rmap, model: ramp(1), nUnits: 57 }), /values/) && await athrows(() => D.runThreat({ spec: { kind: "x" } }), /spec/));
    // D1 and D4 helpers
    ok("d1Of: a LOOM that takes off holds, RECEDE/PASS silent hold, a spiking PASS misses, a LOOM taking off on the last frame misses",
        D.d1Of(on) && D.d1Of({ spec: { kind: "pass" }, spikes: [] }) && !D.d1Of({ spec: { kind: "pass" }, spikes: [0.5] }) && !D.d1Of({ spec: { kind: "loom" }, takeoffFrame: 9, frames: 10, spikes: [0.09] }) && !D.d1Of(off));
    const mk = (th, tl, to) => ({ takeoffFrame: to, records: th.map((x) => ({ theta: x })), thetaLoom: tl });
    ok("d4Of: a halved step holds, a step just above half misses, no takeoff misses, the window is 20 frames",
        D.d4Of(mk([1, 2, 3, 3.5], [1, 2, 3, 4], 1)).held && !D.d4Of(mk([1, 2, 3, 3.51, 4.02], [1, 2, 3, 4, 5], 2)).held && !D.d4Of(mk([1, 2], [1, 2], null)).held
        && !D.d4Of(mk([...Array(30).keys()].map((i) => (i < 22 ? i : 21.4 + 0.4 * (i - 22))), [...Array(30).keys()], 1)).held && D.d4Of(mk([...Array(30).keys()].map((i) => (i < 21 ? i : 20.4)), [...Array(30).keys()], 1)).held);
    ok("the takeoff on a real scripted run reports D4 held", D.d4Of(on).held, JSON.stringify(D.d4Of(on)));
    void map; void C;
}

sec("6. the pictures draw on a scripted context");
{
    const calls = []; const g = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (...a) => { calls.push(k); return k === "createImageData" ? { data: new Uint8ClampedArray(4 * a[0] * a[1]) } : undefined; }), set: (o, k, v) => { o[k] = v; return true; } });
    const F = await import("../../brain/flyEyeView.mjs"), eye = F.makeEye(), p = D.threatPath(D.threatSpec("loom", null));
    S.draw3d(g, { origin: p.P0.eye, centres: p.centres, k: 100, trail: [p.P0.eye], takeoffFrame: null, kind: "loom", r: 1.5 });
    const arcs = calls.filter((c) => c === "arc").length;
    S.drawEye(g, eye, new Float32Array(eye.n).fill(0.3), { w: 200, h: 150, data: new Float32Array(200 * 150) });
    S.drawGf(g, { V: [-60, -55, -70], nAct: [0, 3, 1], spikes: [0.015], frames: 157 });
    ok("draw3d draws the fly and the predator, drawEye every cell and the frame, drawGf the trace", arcs >= 2 && calls.filter((c) => c === "arc").length >= arcs + eye.n && calls.includes("putImageData") && calls.includes("lineTo"));
    const cam = S.camera(p.P0.eye), a = cam(p.P0.eye), b = cam(p.centres[0]);
    ok("the camera sees the fly and the predator's start inside the picture", a && b && [a, b].every((q) => q.x > 0 && q.x < S.SHOW.w && q.y > 0 && q.y < S.SHOW.h), JSON.stringify([a, b].map((q) => q && [Math.round(q.x), Math.round(q.y)])));
}

sec("7. the page's text and the page module's text");
{
    const html = fs.readFileSync(path.join(ENG, "fly-day.html"), "utf8"), pg = fs.readFileSync(path.join(ENG, "brain", "flyDayPage.mjs"), "utf8"), day = fs.readFileSync(path.join(ENG, "brain", "flyDay.mjs"), "utf8");
    ok("fly-day.html runs brain/flyDayPage.threatActOnCard and reads the retinotopy's units", /import \* as P from "\/brain\/flyDayPage\.mjs"/.test(html) && /P\.threatActOnCard\(/.test(html) && /\/vendor\/male-cns\/giant-fiber-visual-retinotopy\.json/.test(html) && /latticeUnits\(/.test(html));
    ok("fly-day.html carries a demo title and description", /<meta name="demo:title" content="[^"]+">/.test(html) && /<meta name="demo:desc" content="[^"]+">/.test(html));
    ok("the page module and the world import no node module", ![pg, day].some((t) => /from "node:|require\(/.test(t)));
    ok("the page module uses the card's frame, the MOSAIC bridge, the fast model with nUnits, and times the drawing into the whole frame",
        /createFlyEyeFrame\(/.test(pg) && /makeFrameMap\(eye, "mosaic"\)/.test(pg) && /createFastModel\(\{ w: B\.FRAME\.w, h: B\.FRAME\.h, units \}\), nUnits: units\.length/.test(pg) && /rec\.ms\.whole = rec\.ms\.frame \+ rec\.ms\.draw; frameMs\.push\(rec\.ms\.whole\)/.test(pg));
    ok("the page's slow motion waits after the clock is read", pg.indexOf("frameMs.push(rec.ms.whole)") < pg.indexOf("if (pace) await pace(rec)"));
    ok("the circuits are imported, not copied: flyDay imports flyEmdLplc2Gf and flyEyeToFrame", /import \* as M from "\.\/flyEmdLplc2Gf\.mjs"/.test(day) && /import \* as B from "\.\/flyEyeToFrame\.mjs"/.test(day));
}

sec("8. the command on a scripted page");
{
    ok("--out is required; a bad size is refused", !X.readOptions({}).ok && !X.readOptions({ "--out": "x", "--size": "7" }).ok && X.readOptions({ "--out": "x" }).opts.size === 256);
    ok("the registered runs are 30 (3 kinds x seeds 1..10); the tryout is section 47's LOOM only", X.runsOf(false).length === 30 && eq(X.runsOf(true), [{ kind: "loom", seed: null }]));
    const units = Array.from({ length: 57 }, (_, i) => ({ x: i, y: i })), spikesOf = (nAct) => M.gfSimulate(nAct.map((v) => (v * 30000) / 57)).spikes;
    const fakeRun = (kind, seed, cheat) => { const nAct = Array.from({ length: 50 }, (_, i) => (kind === "loom" && i > 30 ? i - 30 : 0)), sp = spikesOf(nAct); return { kind, seed, frames: 50, nAct, spikes: cheat ? [] : sp, takeoffFrame: sp.length ? Math.floor(sp[0] / 0.01) : null, d1: true, theta: Array(50).fill(1), thetaLoom: Array(50).fill(1), ms: Array(50).fill({ values: 1, bridge: 0, step: 0, gf: 0, draw: 0 }), spec: { az: 60, el: 0, speed: 30 } }; };
    const page = (runs, cheat) => async () => ({ ok: true, software: true, adapter: null, result: { errs: [], r: { n: 757, size: 64, hearing: false, frameMs: [1, 2, 3], runs: runs.map((r) => fakeRun(r.kind, r.seed, cheat && r.kind === "loom")) } } });
    let wrote = null; const io = (kit) => ({ out: () => {}, err: () => {}, writeFile: (p, t) => { wrote = JSON.parse(t); }, kit });
    const d2 = async () => ({ frames: 1, world: { spikes: [1], nAct: [1], eyeFixed: true }, chain: { spikes: [1], nAct: [1], read: {} } });
    let code = await X.main(["--out", "o.json"], io({ runPage: page(X.runsOf(false), false), units: () => units, eye: () => ({}), d2 }));
    ok("the command writes the raw run: 30 runs, node's re-run equal, D2 attached", code === 0 && wrote.page.runs.length === 30 && wrote.rerun.every((x) => x.equal) && wrote.d2 && !wrote.tryout);
    code = await X.main(["--out", "o.json"], io({ runPage: page(X.runsOf(false), true), units: () => units, eye: () => ({}), d2 }));
    { const nA = Array.from({ length: 157 }, (_, i) => 0.02 * i), want = M.gfSimulate(nA.map((v) => (v * 30000) / 57)).spikes, got = X.rerunGf({ nAct: nA, spikes: want }, 57);
      ok("rerunGf is gfSimulate on N_act x w h / nUnits, exactly", got.equal && eq(got.spikes, want) && want.length > 3 && !X.rerunGf({ nAct: nA, spikes: want }, 58).equal, `${want.length} spikes`); }
    ok("a page whose spikes are not its N_act's is caught by node's re-run", code === 0 && wrote.rerun.some((x) => !x.equal));
    code = await X.main(["--out", "o.json", "--tryout"], io({ runPage: page(X.runsOf(true), false), units: () => units, eye: () => ({}), d2: async () => { throw new Error("no D2 in a tryout"); } }));
    ok("a tryout writes one run, says so, and makes no D2", code === 0 && wrote.tryout === true && wrote.page.runs.length === 1 && wrote.d2 === null);
    code = await X.main(["--out", "o.json"], io({ runPage: async () => ({ skipped: true, reason: "none" }), units: () => units, eye: () => ({}) }));
    ok("no WebGPU here: exit 3", code === 3);
    code = await X.main(["--out", "o.json"], io({ runPage: async () => ({ ok: true, result: { errs: ["boom"], r: {} } }), units: () => units, eye: () => ({}) }));
    ok("device errors: exit 3", code === 3);
    const src = fs.readFileSync(path.join(HERE, "flyDay.mjs"), "utf8");
    ok("the command prints no row (only where it wrote)", !/FORECAST|HELD|MISSED|D1:|D3:|VERDICT/.test(src.split("export async function main")[1]));
}

sec("9. the reader on scripted runs");
{
    const runOf = (kind, seed, o = {}) => ({ kind, seed, frames: 40, spikes: kind === "loom" ? [0.2] : [], takeoffFrame: kind === "loom" ? 20 : null, firstSpikeFrame: kind === "loom" ? 20 : null, d1: true, nAct: Array(40).fill(0),
        theta: Array.from({ length: 40 }, (_, i) => (i <= 21 ? i : 21)), thetaLoom: Array.from({ length: 40 }, (_, i) => i), ms: Array(40).fill({ values: 4, bridge: 0.1, step: 0.5, gf: 0, draw: 2 }), spec: { az: 60, el: 0, speed: 30 }, ...o });
    const base = (mod = {}) => { const runs = ["loom", "recede", "pass"].flatMap((k) => Array.from({ length: 10 }, (_, i) => runOf(k, i + 1))); return { tryout: false, software: false, adapter: "card", size: 256, hear: true, n: 757, nUnits: 57,
        page: { runs, frameMs: Array(1200).fill(8) }, rerun: runs.map((x) => ({ kind: x.kind, seed: x.seed, equal: true })), d2: { world: { spikes: [1.5], nAct: [1], eyeFixed: true }, chain: { spikes: [1.5], nAct: [1] } }, ...mod }; };
    const R = (r) => A.rows(r), row = (r, id) => R(r).rows.find((x) => x.id === id);
    ok("all held on hardware: SUPPORTED", R(base()).verdict === "SUPPORTED");
    ok("software: D3 NOT READ and the stage OPEN", row(base({ software: true }), "D3").held === null && /^OPEN/.test(R(base({ software: true })).verdict));
    const b1 = base(); b1.page.runs[12].spikes = [0.4]; b1.rerun[12].equal = true;
    ok("one spiking RECEDE: D1 missed, NOT SUPPORTED", row(b1, "D1").held === false && R(b1).verdict === "NOT SUPPORTED");
    const b2 = base(); b2.page.runs[0].takeoffFrame = 39;
    ok("a LOOM taking off on the last frame: D1 missed", row(b2, "D1").held === false);
    const b2b = base(); b2b.page.runs[0].d1 = false;
    ok("D1 is recomputed, not read from the page's field", row(b2b, "D1").held === true);
    ok("D2: a spike train one sub-step apart misses; an eye that moved misses", row(base({ d2: { world: { spikes: [1.5005], nAct: [1], eyeFixed: true }, chain: { spikes: [1.5], nAct: [1] } } }), "D2").held === false
        && row(base({ d2: { world: { spikes: [1.5], nAct: [1], eyeFixed: false }, chain: { spikes: [1.5], nAct: [1] } } }), "D2").held === false);
    const b3 = base(); b3.page.frameMs = [...Array(601).fill(16.7), ...Array(600).fill(20)];
    ok("D3: median 16.7 exactly holds, 16.8 misses", row(b3, "D3").held === true && (() => { const q = base(); q.page.frameMs = [...Array(600).fill(16.7), ...Array(601).fill(16.8)]; return row(q, "D3").held === false; })());
    const b4 = base(); b4.page.frameMs = [...Array(1140).fill(5), ...Array(60).fill(40)]; const b5 = base(); b5.page.frameMs = [...Array(1139).fill(5), ...Array(61).fill(40)];
    ok("D3: p95 by nearest rank (60 of 1200 slow frames hold, 61 miss)", row(b4, "D3").held === true && row(b5, "D3").held === false);
    const b6 = base(); b6.page.runs[3].theta = Array.from({ length: 40 }, (_, i) => i);
    ok("D4: a LOOM whose angle keeps growing misses D4 (reported), the verdict unmoved", row(b6, "D4").held === false && R(b6).verdict === "SUPPORTED");
    ok("integrity: a tryout, a missing run, a re-run that differs, or no D2 is NOT READ", R(base({ tryout: true })).verdict === "NOT READ" && (() => { const q = base(); q.page.runs.pop(); q.rerun.pop(); return R(q).verdict === "NOT READ"; })()
        && (() => { const q = base(); q.rerun[5].equal = false; return R(q).verdict === "NOT READ"; })() && R(base({ d2: null })).verdict === "NOT READ" && (() => { const q = base(); q.page.runs[0] = { ...q.page.runs[0], seed: 2 }; return R(q).verdict === "NOT READ"; })());
    ok("the reader's median of an even count averages the middle two; nearest rank p95 of 1..20 is 19", A.medianOf([1, 2, 3, 4]) === 2.5 && A.nearestRank([...Array(20).keys()].map((i) => i + 1), 0.95) === 19);
    ok("the reader's D4: exactly half the step holds, a hair above misses, the window is 20 frames", A.d4Run({ takeoffFrame: 1, theta: [1, 2, 3, 3.5], thetaLoom: [1, 2, 3, 4] }).held && !A.d4Run({ takeoffFrame: 1, theta: [1, 2, 3, 3.51], thetaLoom: [1, 2, 3, 4] }).held
        && A.d4Run({ takeoffFrame: 1, theta: [...Array(30).keys()].map((i) => (i < 21 ? i : 20.4)), thetaLoom: [...Array(30).keys()] }).held && !A.d4Run({ takeoffFrame: 1, theta: [...Array(30).keys()].map((i) => (i < 22 ? i : 21.4 + 0.4 * (i - 22))), thetaLoom: [...Array(30).keys()] }).held);
    ok("the reader's thresholds are section 6's", A.STAGE1.d3.median === 16.7 && A.STAGE1.d3.p95 === 33 && A.STAGE1.d4.frames === 20 && A.STAGE1.d4.ratio === 0.5);
}

sec("10. stage 1b's lead-ins (section 7)");
{
    const A2 = await import("../flyDayStage1bAgg.mjs"), Fy = await import("../../brain/flyEyeView.mjs"), MF = await import("../../brain/flyModelFast.mjs");
    ok("the 1b constants: 50 lead frames, the ball hidden at az -120, el 0, 1000 cm, fresh seeds 11..20, extras PASS 1 and 9",
        D.DAY_THREAT.leadFrames === 50 && eq(D.DAY_THREAT.hide, { az: -120, el: 0, dist: 1000 }) && eq(D.DAY_THREAT.seeds1b, [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]) && eq(D.DAY_THREAT.extras1b, [{ kind: "pass", seed: 1 }, { kind: "pass", seed: 9 }]));
    const none = D.threatPath(D.threatSpec("pass", 12)), sky = D.threatPath(D.threatSpec("pass", 12), V.makePose(), "sky"), run = D.threatPath(D.threatSpec("pass", 12), V.makePose(), "runup");
    ok("no lead is stage 1's path exactly (0 lead frames)", none.leadFrames === 0 && eq(none.rows, B.stimulus("pass", (({ az, el, speed }) => ({ az, el, speed }))(D.threatSpec("pass", 12)))));
    ok("sky: 50 hidden rows, then the flight unchanged", sky.leadFrames === 50 && sky.rows.slice(0, 50).every((r) => r.az === -120 && r.el === 0 && r.dist === 1000) && eq(sky.rows.slice(50), none.rows));
    const dAz = none.rows[1].az - none.rows[0].az, dd = run.rows.slice(0, 51).map((r, i, a) => (i ? r.az - a[i - 1].az : null)).slice(1);
    ok("PASS run-up: 50 rows on the same circle at the flight's own azimuth step, then the flight unchanged", run.leadFrames === 50 && dd.every((x) => Math.abs(x - dAz) < 1e-9) && run.rows.slice(0, 50).every((r) => r.dist === none.rows[0].dist) && eq(run.rows.slice(50), none.rows));
    const ln = D.threatPath(D.threatSpec("loom", 12)), lr = D.threatPath(D.threatSpec("loom", 12), V.makePose(), "runup"), ls = D.threatSpec("loom", 12).speed * 0.01;
    ok("LOOM run-up: 50 rows further along its line at its own speed, then the flight unchanged", lr.rows.slice(0, 51).every((r, i, a) => i === 0 || Math.abs(a[i - 1].dist - r.dist - ls) < 1e-9) && lr.rows.slice(0, 50).every((r) => r.az === ln.rows[0].az && r.el === ln.rows[0].el) && eq(lr.rows.slice(50), ln.rows));
    const rn = D.threatPath(D.threatSpec("recede", 12)), rr = D.threatPath(D.threatSpec("recede", 12), V.makePose(), "runup");
    ok("RECEDE 'run-up' is the ball held at its first place for 50 frames", rr.rows.slice(0, 50).every((r) => r.az === rn.rows[0].az && r.dist === rn.rows[0].dist && r.lead === "hold") && eq(rr.rows.slice(50), rn.rows));
    ok("a bad lead is refused by name", throws(() => D.leadRows(D.threatSpec("loom", 1), ln.rows, "fog"), /lead fog/) && throws(() => D.threatPath(D.threatSpec("loom", 1), V.makePose(), "ramp"), /lead ramp/));
    // the mechanism the registration leans on: a held-still lead leaves the model exactly as with no lead (real bridge, real fast model, point-sampled values of the LOOM path)
    const eye = Fy.makeEye(), map = B.makeFrameMap(eye, "mosaic"), units = (await import("./flyEyeLattice.mjs")).loadUnits("R"), P0 = V.makePose();
    const pt = (scene) => { const o = new Float32Array(eye.n); for (let i = 0; i < eye.n; i++) o[i] = V.lumaAlong(scene, P0.eye, V.toWorld(P0, [eye.dirs[3 * i], eye.dirs[3 * i + 1], eye.dirs[3 * i + 2]])); return o; };
    const frames = ln.centres.map((c) => B.eyeFrame(map, pt(D.worldScene(c)))), m1 = MF.createFastModel({ w: 200, h: 150, units }), m2 = MF.createFastModel({ w: 200, h: 150, units });
    const a1 = frames.map((f) => m1.step(f).nAct); for (let i = 0; i < 50; i++) m2.step(frames[0]); const a2 = frames.map((f) => m2.step(f).nAct);
    ok("a held-still lead of 50 frames leaves the model's N_act series exactly as with none (and the series is live)", eq(a1, a2) && a1.some((v) => v > 0), `peak ${Math.max(...a1)}`);
    // the sky arm is a real change at the model's input: its half-detector maps on the flight's frames differ from no lead's (the reference model, keepMaps; N_act need not differ)
    const r1 = M.createModel({ w: 200, h: 150, units, keepMaps: true }), r3 = M.createModel({ w: 200, h: 150, units, keepMaps: true }), skyF = B.eyeFrame(map, pt(D.worldScene(sky.centres[0])));
    for (let i = 0; i < 50; i++) r3.step(skyF);
    const passFrames = none.centres.map((c) => B.eyeFrame(map, pt(D.worldScene(c))));   // PASS: its 30-degree ball is seen by the point-sampled eye from frame 0 (the 3.5-degree LOOM ball falls between the cells' axes)
    const mapsDiffer = passFrames.slice(0, 6).some((f) => { const x = r1.step(f), y = r3.step(f); return x.maps && y.maps && x.maps.dh.some((v, i) => v !== y.maps.dh[i]); });
    ok("a blank-sky lead is a real change: the ball's appearance reaches the model's half-detector maps", mapsDiffer);
    const h1 = M.createModel({ w: 200, h: 150, units, keepMaps: true }), h2 = M.createModel({ w: 200, h: 150, units, keepMaps: true });
    for (let i = 0; i < 50; i++) h2.step(passFrames[0]);
    h1.step(passFrames[0]); h2.step(passFrames[0]);   // h1's first frame only stores the picture (no maps); h2's is one more still frame
    let live = 0; const heldSame = passFrames.slice(1, 21).every((f) => { const x = h1.step(f), y = h2.step(f); if (x.maps.dh.some((v) => v !== 0)) live++; return x.nAct === y.nAct && x.maps.dh.every((v, i) => Object.is(v, y.maps.dh[i])) && x.maps.dv.every((v, i) => Object.is(v, y.maps.dv[i])); });
    ok("held still with the ball in view (PASS, frame 0 shows it): the half-detector maps of frames 1 to 20 equal no lead's, bit for bit", heldSame && live >= 10 && passFrames[0].data.some((v) => v !== passFrames[0].data[0]), `${live} of 20 frames with motion in the maps`);
    const empty = V.keyEyeView(V.makeScene({ ground: false, balls: [] }), P0, eye, { width: 512, height: 256, ss: 2 }).values, hid = V.keyEyeView(D.worldScene(sky.centres[0]), P0, eye, { width: 512, height: 256, ss: 2 }).values;
    ok("on the key path the hidden ball's values equal an empty sky's, bit for bit", empty.every((x, i) => Object.is(x, hid[i])));
    { const seen = [], ramp = () => { let k = 0; return { step: () => ({ nAct: k++ > 120 ? 3 : 0, active: null }) }; }, sp = D.threatSpec("loom", null), path = D.threatPath(sp, V.makePose(), "sky");
      const run = await D.runThreat({ spec: sp, lead: "sky", takeoff: false, values: (vw) => { seen.push(vw.scene); return new Float32Array(eye.n).fill(0.5); }, map, model: ramp(), nUnits: 57 });
      ok("runThreat with a lead plays the lead's frames first and says so (lead, leadFrames, frames, thetaLoom)", run.lead === "sky" && run.leadFrames === 50 && run.frames === 50 + B.stimulus("loom").length && run.thetaLoom.length === run.frames
          && eq(seen[0], D.worldScene(path.centres[0])) && eq(seen[50], B.sceneOf(V.makePose(), B.stimulus("loom")[0])) && eq(run.thetaLoom, path.rows.map((r) => r.theta))); }
    // the command's 1b options
    ok("--stage 1b needs --lead sky or runup; stage 1 refuses a lead; a bad stage is refused", !X.readOptions({ "--out": "x", "--stage": "1b" }).ok && !X.readOptions({ "--out": "x", "--lead": "sky" }).ok && !X.readOptions({ "--out": "x", "--stage": "9" }).ok
        && X.readOptions({ "--out": "x", "--stage": "1b", "--lead": "runup" }).opts.lead === "runup" && X.readOptions({ "--out": "x" }).opts.lead === "none");
    const r1b = X.runsOf(false, "1b");
    ok("stage 1b's runs: 30 fresh (seeds 11..20) then PASS 1 and 9 marked extra; stage 1's are unchanged", r1b.length === 32 && r1b.slice(0, 30).every((x) => x.seed >= 11 && x.seed <= 20 && !x.extra) && eq(r1b.slice(30), [{ kind: "pass", seed: 1, extra: true }, { kind: "pass", seed: 9, extra: true }]) && X.runsOf(false).length === 30);
    let seenLead = null; const fake = async (o) => { seenLead = o.args.lead; return { ok: true, software: true, adapter: null, result: { errs: [], r: { n: 757, size: 64, hearing: false, frameMs: [1], runs: [] } } }; };
    let wrote = null, d2lead = null;
    await X.main(["--out", "o.json", "--stage", "1b", "--lead", "sky"], { out: () => {}, err: () => {}, writeFile: (p, t) => { wrote = JSON.parse(t); }, kit: { runPage: fake, units: () => [{ x: 1, y: 1 }], eye: () => ({}), d2: async (o) => { d2lead = o.lead; return { lead: o.lead }; } } });
    ok("the command passes the lead to the page and to D2, and writes stage and lead", seenLead === "sky" && d2lead === "sky" && wrote && wrote.stage === "1b" && wrote.lead === "sky" && wrote.registration.section === 7);
    // the 1b reader on scripted runs
    const runOf = (kind, seed, o = {}) => ({ kind, seed, lead: "runup", leadFrames: 50, frames: 90, spikes: kind === "loom" ? [0.7] : [], takeoffFrame: kind === "loom" ? 70 : null, firstSpikeFrame: kind === "loom" ? 70 : null, nAct: Array(90).fill(0),
        theta: Array.from({ length: 90 }, (_, i) => (i <= 71 ? i : 71)), thetaLoom: Array.from({ length: 90 }, (_, i) => i), ms: Array(90).fill({ values: 4, bridge: 0.1, step: 0.5, gf: 0, draw: 2 }), spec: { az: 60, el: 0, speed: 30 }, ...o });
    const base = (mod = {}) => { const runs = [...["loom", "recede", "pass"].flatMap((k) => D.DAY_THREAT.seeds1b.map((s) => runOf(k, s))), runOf("pass", 1), runOf("pass", 9)];
        return { tryout: false, stage: "1b", lead: "runup", software: false, adapter: "card", size: 256, hear: true, n: 757, nUnits: 57, page: { runs, frameMs: Array(2000).fill(8) }, rerun: runs.map((x) => ({ kind: x.kind, seed: x.seed, equal: true })),
            d2: { lead: "runup", frames: 207, leadFrames: 50, world: { spikes: [2], nAct: [1], eyeFixed: true }, chain: { spikes: [2], nAct: [1] } }, ...mod }; };
    const R2 = (r) => A2.rows(r), row2 = (r, id) => R2(r).rows.find((x) => x.id === id);
    ok("1b reader: all held on hardware is SUPPORTED; software is OPEN", R2(base()).verdict === "SUPPORTED" && /^OPEN/.test(R2(base({ software: true })).verdict));
    const e1 = base(); e1.page.runs[31].spikes = [0.03];
    ok("1b reader: an extra that fires misses E only (the verdict unmoved)", row2(e1, "E").held === false && R2(e1).verdict === "SUPPORTED" && /lead 3/.test(row2(e1, "E").detail));
    const e2 = base(); e2.page.runs[25].spikes = [0.9];
    ok("1b reader: a fresh PASS that fires misses D1b and places its spike in the flight", row2(e2, "D1b").held === false && R2(e2).verdict === "NOT SUPPORTED" && R2(e2).lines.some((l) => /pass seed 16: az 60.0; 1 spikes \(flight 40\)/.test(l)));
    const e3 = base(); e3.page.runs[12].spikes = [0.1];
    ok("1b reader: a RECEDE spike in the lead counts for D1b", row2(e3, "D1b").held === false);
    ok("1b reader integrity: stage 1's file, a lead that is not the file's, a D2 of another lead, a tryout, a missing run are NOT READ",
        R2(base({ stage: "1" })).verdict === "NOT READ" && (() => { const q = base(); q.page.runs[3].lead = "sky"; return R2(q).verdict === "NOT READ"; })() && R2(base({ d2: { ...base().d2, lead: "sky" } })).verdict === "NOT READ"
        && R2(base({ tryout: true })).verdict === "NOT READ" && (() => { const q = base(); q.page.runs.pop(); q.rerun.pop(); return R2(q).verdict === "NOT READ"; })() && (() => { const q = base(); q.page.runs[0].leadFrames = 49; return R2(q).verdict === "NOT READ"; })());
    ok("1b reader: D3b's thresholds are stage 1's, by nearest rank", (() => { const q = base(); q.page.frameMs = [...Array(1900).fill(5), ...Array(100).fill(40)]; const q2 = base(); q2.page.frameMs = [...Array(1899).fill(5), ...Array(101).fill(40)]; return row2(q, "D3b").held === true && row2(q2, "D3b").held === false; })());
    ok("1b reader: D4b over the 10 fresh LOOMs", (() => { const q = base(); q.page.runs[4].theta = Array.from({ length: 90 }, (_, i) => i); return row2(q, "D4b").held === false && row2(base(), "D4b").held === true; })());
}

sec("11. the later stages' runners (11b, 13b and 15b) on a scripted page");
{
    const { createHash } = await import("node:crypto"), CP = await import("../../brain/flyDayCourtPage.mjs"), WD = await import("../../brain/flyDayPlume.mjs"), FD = await import("../../brain/flyDayFollow.mjs"), S3 = await import("../../brain/flyDayForage.mjs"), S5 = await import("../../brain/flyDayWhole.mjs");
    const UNITS = [{ x: 0.1, y: 0.2, more: 1 }, { x: 0.3, y: 0.4 }], xy = [{ x: 0.1, y: 0.2 }, { x: 0.3, y: 0.4 }], WEIGHTS = Array.from({ length: S5.DAY_WHOLE.orient.fly + 2 }, (_, i) => [i, 0.5]), got = { copy: { gzip: 1 }, forage: { f: 1 }, walks: ["w"], days: ["d"], files: { a: 1 }, circuits: { c: 1 }, courtships: ["c"] };
    const day = (a, t) => eq(a.units, xy) && eq(a.weights, WEIGHTS[S5.DAY_WHOLE.orient.fly]) && a.tryout === t && eq({ seeds: a.seeds, days: a.days, ticks: a.ticks, middleAt: a.middleAt }, (({ seeds, days, ticks, middleAt }) => ({ seeds, days, ticks, middleAt }))(X.days8Of(t)));
    const LATER = [
        { stage: "11b", run: X.runDay11b, script: X.PAGE_SCRIPT_11B, of: WD.DAY_PLUME, other: [{ walks: [] }, { days: X.days8Of(true) }], why: /other walks and days are a try-out's only/, sent: (a, t) => day(a, t) && eq(a.walks, WD.pageWalks(t)) && !("forageFiles" in a), back: ["copy", "walks", "days"], loads: "/brain/flyDayPlumePage.mjs", hashed: "brain/flyDayPlumePage.mjs" },
        { stage: "13b", run: X.runDay13b, script: X.PAGE_SCRIPT_13B, of: CP.COURT_PAGE, other: [{ courtships: [] }], why: /other courtships are a try-out's only/, sent: (a, t) => eq(a, { courtships: CP.courtshipsOf(t) }), back: ["files", "circuits", "courtships"], loads: "/brain/flyDayCourtPage.mjs", hashed: CP.MODULES[0] },
        { stage: "15b", run: X.runDay15b, script: X.PAGE_SCRIPT_15B, of: FD.DAY_FOLLOW, other: [{ walks: [] }, { days: X.days8Of(true) }], why: /other walks and days are a try-out's only/, sent: (a, t) => day(a, t) && eq(a.walks, FD.pageWalks(t)) && eq(a.forageFiles, S3.DAY_FORAGE.files), back: ["copy", "forage", "walks", "days"], loads: "/brain/flyDayFollowPage.mjs", hashed: "brain/flyDayFollowPage.mjs" },
    ];
    ok("each has a page script of its own: one async function that parses, and loads its stage's page module", new Set(LATER.map((L) => L.script)).size === 3 && LATER.every((L) => new Function("return " + L.script)().constructor.name === "AsyncFunction" && L.script.includes(`import("${L.loads}")`)));
    {   // stage 18b (section 45): its answer has two songs and no list of courtships; what comes back is held by tools/ship/flySingPage-selfcheck.mjs
        let asked = null; const page = async (o) => { asked = o; return { ok: true, result: { r: { own: [1], quiet: [2] }, browser: null } }; }; const r = await X.runDay18b({ kit: { runPage: page } }), script = asked && asked.script;
        ok("18b has a page script of its own too, which parses and loads its stage's module, asked once within the hour's time-out", r.round === "fly-day-stage18b" && !LATER.some((L) => L.script === script) && new Function("return " + script)().constructor.name === "AsyncFunction" && script.includes('import("/brain/flySingPage.mjs")') && asked.timeoutMs === X.DAY_PAGE_TIMEOUT_MS && !("launchArgs" in asked));
    }
    for (const L of LATER) {
        let asked = null, clock = 0; const kit = (answer) => ({ units: () => UNITS, weights: () => ({ weights: WEIGHTS }).weights, loadavg: () => [1, 2, 3], cores: () => 7, now: () => (clock += 250), runPage: async (o) => { asked = o; return answer; } }), good = { ok: true, result: { r: got, browser: { userAgent: "made up" } }, pageErrors: ["one"] };
        for (const t of [true, false]) { asked = null; const r = await L.run({ tryout: t, kit: kit(good) });
            ok(`${L.stage}${t ? ", a try-out" : ", registered"}: the page is asked its own script once, with its own lives, the hour's time-out and no launch arguments`, !!asked && asked.script === L.script && L.sent(asked.args, t) && asked.timeoutMs === X.DAY_PAGE_TIMEOUT_MS && !("launchArgs" in asked), Object.keys((asked || {}).args || {}).join(", "));
            ok(`${L.stage}${t ? ", a try-out" : ", registered"}: what came back is written under its stage's name and section, with the machine, the time and the files it ran`, r.skipped === false && r.failed === false && r.round === L.of.round && r.section === L.of.registration.section && eq(r.registration, L.of.registration) && r.path === "page" && r.tryout === t && r.device === null
                && L.back.every((k) => eq(r[k], got[k])) && eq(r.browser, { userAgent: "made up" }) && eq(r.pageErrors, ["one"]) && eq(r.machine, { cores: 7, load: { before: [1, 2, 3], after: [1, 2, 3] } }) && r.seconds === 0.25 && r.modules[L.hashed] === createHash("sha256").update(fs.readFileSync(path.join(ENG, L.hashed))).digest("hex")); }
        let reached = false; const never = { ...kit(good), runPage: async () => { reached = true; return good; } }, refused = [];
        for (const o of L.other) refused.push(await athrows(() => L.run({ tryout: false, kit: never, ...o }), L.why));
        ok(`${L.stage}: other lives on a registered run are refused before a page is asked`, refused.length > 0 && refused.every(Boolean) && !reached);
        const as = async (answer) => L.run({ tryout: true, kit: kit(answer) });
        ok(`${L.stage}: no browser is said as skipped; a page that fails, or returns nothing, as failed with its reason`, eq(await as({ skipped: true, reason: "none here" }), { skipped: true, reason: "none here" }) && eq(await as({ ok: false, reason: "bad" }), { failed: true, reason: "bad" }) && eq(await as({ ok: true, result: {}, pageErrors: ["x", "y"] }), { failed: true, reason: "x | y" }) && (await as({ ok: true, result: null })).reason === "the page returned nothing");
    }
}

finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
