// WebGLEngine/tools/ship/flyTurn-selfcheck.mjs -- THE GATE OF brain/flyTurnTiming.mjs, tools/ship/flyTurn.mjs and flyMovingField's turnFlight, yawAboutUp, sameScene and needsCapture (registered first:
// brain/FLY_ENGINE_VIEW_WIP.md section 24, committed at 68dbe30b7 before any of them existed).
//
//   node tools/ship/flyTurn-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); the turning flight and the chooser (pure); the two ways, the capture, the refusals, the hazard and the twin on scripted pieces (what
// is drawn, what is submitted, with or without the luminance prelude); the loop and the measurement against a fake handle; the forecasts N1 to N7 at their edges; the report; the command through a scripted page
// runner; and, where a browser with WebGPU exists, a small real page (counts and booleans only) and THE REGISTERED EXPERIMENT, printed. N8 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command at --size 32 --reps 2 --warmup 1 --frames 3 --json
// and printed only: software true; needsCapture capture/turn/turn along the turn and capture on every frame of the translating flight; counts V2 2 calls carrying 7, R 1 carrying 1; (R) the same as (V2) in every
// frame and different from (V2)'s previous frame; the hazard the same at frame 0 and DIFFERING at frames 1 and 2; 33, 31 and 31 answer-key ball axes; each way timed twice. No time and no twin figure.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 18 one-spot mutants (flyMovingField T1-T4, flyTurnTiming O1-O12, flyTurn X1-X2), the whole gate on each: ALL 18 RED BY NAME -- T1 (needsCapture always
// false) 5, T2 (sameScene ignoring the radius) 2, T3 (half the yaw) 2, T4 (the yaw's sign) 3, O1 ((R) with the luminance prelude) 2, O2 ((R) without the pose) 3, O3 (a capture never held) 2, O4 (the hazard
// not stale) 2, O5 (runTurn without its capture) 1, O6 (not-late against the frame's own) 3, O7 (timeTurnWay without its capture) 1, O8 (N5 strict) 1, O9 (countWay without the capture) 2, O10 (the twin with
// pose 0) 1, O11 (the ball key against the key without bodies) 1, O12 (N3 without its frame count) 1, X1 (yaw 0 to the page) 3, X2 (the page flying without turning) 5. O3 and O9 are red through the handle's
// own refusal ((R) with no cube captured) ending the gate: the guard firing, said so. No green mutant; nothing added after the sweep.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyTurn.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyTurn.mjs");
const TT = await import("../../brain/flyTurnTiming.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyTurn-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyTurn-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b, e = 1e-12) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= e);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };

// ============================================================================================================================================
sec("1. THE CONSTANTS, THE OPTIONS AND THE PAGE'S SCRIPT");
ok("register 24's configuration: size 256, 30 timed and 3 warm-up frames, a flight of 6, a yaw of 90 degrees, a ring of 2", eq(TT.TURN_REGISTERED, { size: 256, reps: 30, warmup: 3, frames: 6, yawDeg: 90, ring: 2 }) && Object.isFrozen(TT.TURN_REGISTERED));
ok("register 24's thresholds (W1's 0.001 and 0.1 percent, 0.6, 0.9 ms); the ways V2 and R claiming 2 calls carrying 7 command buffers and 1 carrying 1", eq(TT.TURN_THRESHOLDS, { medianPct: 0.001, maxPct: 0.1, turnOverFull: 0.6, turnMs: 0.9 }) && eq(TT.TURN_WAYS, ["V2", "R"]) && eq(TT.TURN_CLAIMED, { V2: { calls: 2, cbs: 7 }, R: { calls: 1, cbs: 1 } }) && Object.isFrozen(TT.TURN_CLAIMED.R));
ok("the flight of register 24: P1's forward and roll (19's), the ball at azimuth 30, elevation 10, 6 cm, radius 1.5; 6 frames, 90 degrees", eq(MF.TURN_FLIGHT, { forward: [0.5, 0.2, -0.84], rollDeg: 25, ball: { az: 30, el: 10, dist: 6, r: 1.5 }, frames: 6, yawDeg: 90 }) && Object.isFrozen(MF.TURN_FLIGHT.ball));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1", eq(R({}).opts, { size: 256, reps: 30, warmup: 3, frames: 6, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("turnArgs: the registered yaw and ring and register 19's advance (for the hazard's translating flight), the rest handed through", eq(X.turnArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, yawDeg: 90, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyTurnTiming.mjs")', "let buffers = 0; q.submit = (x) => { submitted++; buffers += x.length; return realSubmit(x); };", "MF.turnFlight({ frames: a.frames, yawDeg: a.yawDeg })", "slide = MF.motionFlight({ frames: a.frames, advance: a.advance })",
        "MF.buildMovingFields(dev, flight[0].scene, 6)", "LB.createLumaBatch({ gpu: dev.gpu, targets, size: a.size })", "PG.createPageGather({ gpu: dev.gpu, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring })",
        "captureLiveCubemap: C.captureLiveCubemap, gatherCpu: G.gatherCpu, lumaAlong: V.lumaAlong, toWorld: V.toWorld, makeScene: V.makeScene", "counts: () => ({ calls: submitted, cbs: buffers })", "TT.runTurn(h, { size: a.size, reps: a.reps, warmup: a.warmup })", "fields.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): the turning flight and the translating one, the calls AND command buffers counted on the device's own queue, six scenes, the batch, the gather on its buffer, the twin's pieces, everything destroyed", needs.every((x) => S.includes(x)), needs.filter((x) => !S.includes(x)).join(" | "));
    const { parseArgs } = await import("./cliArgs.mjs"), sp = X.TURN_SPEC, p = parseArgs(["--sise", "64"], sp), g = parseArgs(["--size", "64", "--json"], sp);
    ok("TURN_SPEC: exactly the options --frames --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --size 64 (as a number) and --json through it, and refuses a misspelt option",
        Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && g.errors.length === 0 && g.values["--size"] === 64 && g.flags.has("--json") && p.errors.some((e) => /unknown option --sise -- did you mean --size\?/.test(e)));
}

// ============================================================================================================================================
sec("2. THE TURNING FLIGHT AND THE CHOOSER (pure)");
{
    ok("yawAboutUp: [1, 0, 0] turned 90 degrees is [0, 0, -1] (right-handed about +y); +y is untouched; a turn of 360 comes back", near(MF.yawAboutUp([1, 0, 0], 90), [0, 0, -1], 1e-15) && near(MF.yawAboutUp([0, 1, 0], 37), [0, 1, 0]) && near(MF.yawAboutUp([0.5, 0.2, -0.84], 360), [0.5, 0.2, -0.84], 1e-14));
    const fl = MF.turnFlight(), P0 = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 });
    ok("turnFlight: 6 frozen views k 0..5, t k/5; EVERY frame at P1's eye; ONE scene for all (the same object)", fl.length === 6 && fl.every((v, k) => Object.isFrozen(v) && v.k === k && v.t === k / 5 && eq(v.eye, P0.eye) && v.scene === fl[0].scene));
    ok("frame 0 is P1's pose (f, l and u as makePose gives them); frame k's forward is P1's yawed by 18 k degrees about +y, through makePose with the roll kept", eq([fl[0].P.f, fl[0].P.l, fl[0].P.u], [P0.f, P0.l, P0.u]) && fl.every((v, k) => eq([v.P.f, v.P.l, v.P.u], ((Q) => [Q.f, Q.l, Q.u])(V.makePose({ eye: [...P0.eye], forward: MF.yawAboutUp([0.5, 0.2, -0.84], 18 * k), rollDeg: 25 })))));
    const track = (a) => (Math.atan2(a[2], a[0]) * 180) / Math.PI;   // the forward's ground track, atan2(z, x): a right-handed turn about +y takes it DOWN
    const turned = (a, b) => ((track(a) - track(b) + 540) % 360) - 180;
    ok("the heading turns: the forward's ground track moves -18 degrees a frame (to 1e-9; right-handed about +y), -90 in all; the forward's height above the ground is kept", fl.slice(1).every((v, i) => Math.abs(turned(v.P.f, fl[i].P.f) + 18) < 1e-9) && Math.abs(turned(fl[5].P.f, fl[0].P.f) + 90) < 1e-9 && fl.every((v) => Math.abs(v.P.f[1] - fl[0].P.f[1]) < 1e-12));
    ok("the ball: one body, the ball's kind, placed from frame 0's pose at azimuth 30, elevation 10, 6 cm, radius 1.5", fl[0].scene.balls.length === 1 && eq(fl[0].scene.balls[0], { c: V.bodyAt(P0, 30, 10, 6, 1.5).c, r: 1.5, kind: "ball" }) && fl[0].scene.ground === true);
    ok("one frame: P1 alone; yaw 0: every frame P1's pose", eq(MF.turnFlight({ frames: 1 }).map((v) => v.t), [0]) && MF.turnFlight({ yawDeg: 0 }).every((v) => eq(v.P.f, P0.f)));
    ok("refusals by name: frames 0 and 1.5; a yaw of NaN or Infinity", [0, 1.5].every((f) => throwsWith(() => MF.turnFlight({ frames: f }), /turnFlight: frames/)) && [NaN, Infinity].every((y) => throwsWith(() => MF.turnFlight({ yawDeg: y }), /turnFlight: yawDeg/)));
    const sc = fl[0].scene, b = sc.balls[0], moved = (o) => V.makeScene({ ground: o.ground ?? true, balls: [{ c: o.c || b.c, r: o.r ?? b.r, kind: o.kind || b.kind }] });
    ok("sameScene: a scene and a copy of it are the same; another centre (by one ulp), radius, kind or ground, or another body count, is not", MF.sameScene(sc, moved({})) && !MF.sameScene(sc, moved({ c: [nextUp(b.c[0]), b.c[1], b.c[2]] })) && !MF.sameScene(sc, moved({ r: 1.6 })) && !MF.sameScene(sc, moved({ kind: "marker" })) && !MF.sameScene(sc, moved({ ground: false })) && !MF.sameScene(sc, V.makeScene({ balls: [] })) && !MF.sameScene(sc, null));
    const v0 = fl[0], view = (o) => ({ eye: o.eye || v0.eye, scene: o.scene || v0.scene });
    ok("needsCapture: no previous view -> capture; the same eye and scene (a turn) -> NOT; an eye moved one ulp, or a body moved -> capture; no view refused by name", MF.needsCapture(null, v0) === true && MF.needsCapture(v0, fl[3]) === false && MF.needsCapture(v0, view({ eye: [nextUp(v0.eye[0]), v0.eye[1], v0.eye[2]] })) === true && MF.needsCapture(v0, view({ scene: moved({ r: 1.4 }) })) === true && throwsWith(() => MF.needsCapture(v0, null), /needsCapture: a view/));
    const sl = MF.motionFlight();
    ok("along the turning flight only frame 0 needs a capture; along register 19's translating flight every frame does", eq(fl.map((v, k) => MF.needsCapture(k ? fl[k - 1] : null, v)), [true, false, false, false, false, false]) && sl.every((v, k) => MF.needsCapture(k ? sl[k - 1] : null, v)));
}

// ============================================================================================================================================
sec("3. THE TWO WAYS, THE CAPTURE, THE HAZARD AND THE TWIN, on scripted pieces");
const scripted = ({ flight = MF.turnFlight({ frames: 3 }), slide = MF.motionFlight({ frames: 3 }), extraCbs = 0 } = {}) => {
    const log = []; let serial = 0, calls = 0, cbs = 0;
    const scenes = [0, 1, 2, 3, 4, 5].map((i) => ({ frame(o) { log.push(["draw", i, o.target, o.eye, o.viewProj[2], o.defer || null]); if (o.defer) o.defer.push("cb" + i); else { calls++; cbs++; } } }));
    const fields = { scenes, setScene(s) { log.push(["scene", s]); } };
    const batch = { buffer: {}, encode(e) { log.push(["batchEncode", e]); } };
    const gather = { n: 2, ring: 2, setPose(P) { log.push(["pose", P]); }, async submit(o) { log.push(["submit", o && o.prelude ? "prelude" : "none", (o && o.before) || null]); if (o && o.prelude) o.prelude("ENC"); calls++; cbs += 1 + extraCbs; return { serial: serial++ }; }, async collect(t) { log.push(["collect", t.serial]); return Float32Array.from([t.serial]); }, unpack: (raw) => ({ values: Float64Array.from([raw[0], 0]), pixels: [1, 1] }) };
    const gpu = { queue: { submit(x) { log.push(["queueSubmit", x.slice()]); calls++; cbs += x.length; } } };
    const targets = ["T0", "T1", "T2", "T3", "T4", "T5"], captured = [];
    const env = { gpu, device: "DEV", fields, batch, gather, flight, slide, targets, axes: Float64Array.from([1, 0, 0, 0, 1, 0]), size: 32, near: 1, far: 2, background: [0, 0, 0, 1], faceViewProj: (eye, f) => ["vp", eye, f],
        captureLiveCubemap: async (d, sc, eye, o) => { captured.push([d, sc, eye, o]); return "CUBE"; }, gatherCpu: (cube, P, axes) => ({ cube, P, values: Float64Array.from([7, 0]), pixels: [1, 1] }),
        lumaAlong: (scene, eye, d) => (scene.balls.length ? 1 + d[0] : d[0]), toWorld: (P, d) => d, makeScene: V.makeScene, counts: () => ({ calls, cbs }), now: () => 0 };
    return { log, env, targets, captured, kinds: () => log.map((e) => e[0]).join(",") };
};
{
    const s = scripted(), fl = s.env.flight;
    ok("makeTurnHandle refuses: an empty flight, not six targets, not six scenes, a ring below 2, no counter", throwsWith(() => TT.makeTurnHandle({ ...s.env, flight: [] }), /at least one frame/) && throwsWith(() => TT.makeTurnHandle({ ...s.env, targets: s.targets.slice(1) }), /six targets/) && throwsWith(() => TT.makeTurnHandle({ ...s.env, fields: { scenes: [1] } }), /six scenes/) && throwsWith(() => TT.makeTurnHandle({ ...s.env, gather: { ...s.env.gather, ring: 1 } }), /ring is 1/) && throwsWith(() => TT.makeTurnHandle({ ...s.env, counts: null }), /counts\(\)/));
    const h = TT.makeTurnHandle(s.env);
    ok("(R) before any capture is refused by name, and nothing is submitted", await rejectsWith(() => h.submitWay("R", 1), /\(R\) with no cube captured/) && s.log.length === 0);
    await h.submitWay("V2", 1);
    const l2 = s.log.filter((e) => e[0] === "draw");
    ok("(V2): frame k's scene; face f drawn by SCENE f into TARGET f from eye k, DEFERRED into one list; that list submitted in ONE queue call; pose k; the gather's submit WITH the luminance prelude", s.kinds() === "scene," + "draw,".repeat(6) + "queueSubmit,pose,submit,batchEncode" && s.log[0][1] === fl[1].scene && l2.every((e, f) => e[1] === f && e[2] === s.targets[f] && e[3] === fl[1].eye && e[4] === f && e[5] === l2[0][5]) && eq(s.log[7][1], ["cb0", "cb1", "cb2", "cb3", "cb4", "cb5"]) && s.log[8][1] === fl[1].P && s.log[9][1] === "prelude");
    s.log.length = 0; await h.submitWay("R", 2);
    ok("(R) after a capture of the same eye and scene: pose k and the gather's submit WITHOUT a prelude -- no scene written, nothing drawn, nothing else submitted", s.kinds() === "pose,submit" && s.log[0][1] === fl[2].P && s.log[1][1] === "none" && s.log[1][2] === null);
    const s2 = scripted({ flight: MF.motionFlight({ frames: 3 }) }), h2 = TT.makeTurnHandle(s2.env);
    await h2.submitWay("V2", 0); s2.log.length = 0;
    ok("(R) on a frame whose eye moved since the capture is refused by name (needsCapture), and nothing is submitted", await rejectsWith(() => h2.submitWay("R", 1), /\(R\) refused -- frame 1 needs the cube captured again/) && s2.log.length === 0);
    s.log.length = 0; await h.capture(2);
    ok("capture(k): (V2) of frame k, submitted and collected", s.kinds() === "scene," + "draw,".repeat(6) + "queueSubmit,pose,submit,batchEncode,collect" && s.log[0][1] === fl[2].scene);
    const s3 = scripted(), h3 = TT.makeTurnHandle(s3.env);
    ok("countWay: (V2) 2 calls and 7 command buffers; (R) -- after an uncounted capture of frame 0 -- 1 and 1", eq(await h3.countWay("V2"), { calls: 2, cbs: 7 }) && eq(await h3.countWay("R"), { calls: 1, cbs: 1 }));
    const s4 = scripted({ extraCbs: 2 }), h4 = TT.makeTurnHandle(s4.env);
    ok("countWay reads the counter, not a constant: a gather submit carrying two extra buffers makes (R) 1 call and 3 buffers", eq(await h4.countWay("R"), { calls: 1, cbs: 3 }));
    ok("an unknown way, and a frame outside the flight, are refused by name", await rejectsWith(() => h.submitWay("V7", 0), /way V7 -- one of V2, R/) && await rejectsWith(() => h.submitWay("R", 3), /frame 3 -- 0 to 2/));
    const s5 = scripted(), h5 = TT.makeTurnHandle(s5.env), sl = s5.env.slide; const z = await h5.hazard(2);
    const subs = s5.log.filter((e) => e[0] === "submit").map((e) => e[1]), scenesW = s5.log.filter((e) => e[0] === "scene").map((e) => e[1]), poses = s5.log.filter((e) => e[0] === "pose").map((e) => e[1]);
    ok("the hazard of frame k: the TRANSLATING flight's frame k made (V2); then its frame 0 captured; then frame k made (R) from that stale cube, needsCapture overridden; { full, stale } the first and last words", eq(subs, ["prelude", "prelude", "none"]) && scenesW[0] === sl[2].scene && scenesW[1] === sl[0].scene && eq(poses, [sl[2].P, sl[0].P, sl[2].P]) && z.full[0] === 0 && z.stale[0] === 2);
    ok("no translating flight: the hazard is refused by name", await rejectsWith(() => TT.makeTurnHandle({ ...scripted().env, slide: null }).hazard(0), /no translating flight/));
    const s6 = scripted(), h6 = TT.makeTurnHandle(s6.env), tw = await h6.twinOf(1);
    ok("twinOf(k): the scene written, the engine's capture of SCENE 0 from eye k at the frame's size, near, far and background; the CPU twin gathers that cube with pose k on the axes", s6.log[0][0] === "scene" && s6.captured.length === 1 && s6.captured[0][0] === "DEV" && s6.captured[0][1] === s6.env.fields.scenes[0] && s6.captured[0][2] === s6.env.flight[1].eye && eq(s6.captured[0][3], { size: 32, near: 1, far: 2, background: [0, 0, 0, 1] }) && tw.twin.cube === "CUBE" && tw.twin.P === s6.env.flight[1].P);
    ok("twinOf(k): the answer key along each axis with the bodies and without them (lumaAlong through toWorld with pose k)", eq(Array.from(tw.key), [2, 1]) && eq(Array.from(tw.keyNoBall), [1, 0]));
    ok("needs(k) and slideNeeds(): the chooser along the flights the handle holds", eq([0, 1, 2].map((k) => h6.needs(k)), [true, false, false]) && eq(h6.slideNeeds(), [true, true, true]));
}

// ============================================================================================================================================
sec("4. THE LOOP AND THE MEASUREMENT, against a fake handle (its clock moves 1 ms per reading)");
const fakeHandle = ({ F = 3, wordsOf = (w, k) => Float32Array.from([k, 0.5]), hazardOf = (k) => ({ full: [k], stale: [k ? -1 : 0] }), twinVal = 0.5 } = {}) => {
    let t = 0, s = 0; const log = [];
    return { log, F, n: 2, ring: 2, now: () => t++,
        async submitWay(w, k) { log.push(w + ":" + k); return { s: s++, w, k }; }, async collectOne(tk) { log.push("C" + tk.k); return wordsOf(tk.w, tk.k); },
        async rawWay(w, k) { log.push("R" + w + k); return wordsOf(w, k); }, async countWay(w) { log.push("N" + w); return TT.TURN_CLAIMED[w]; }, async flush(tk) { log.push("F" + (tk ? tk.k : "-")); return null; },
        async capture(k) { log.push("CAP" + k); }, async hazard(k) { log.push("HZ" + k); return hazardOf(k); },
        async twinOf(k) { log.push("TW" + k); return { twin: { values: Float64Array.from([0.5, twinVal]), pixels: [1, 1] }, key: Float64Array.from([0.5, 0.9]), keyNoBall: Float64Array.from([0.5, 0.1]) }; },
        unpack: (raw) => ({ values: Float64Array.from([raw[1], 0.5]), pixels: [1, 1] }), needs: (k) => k === 0, slideNeeds: () => [true, true, true] };
};
{
    const h = fakeHandle(), s = await TT.timeTurnWay(h, "R", { reps: 3, warmup: 1 });
    ok("timeTurnWay (R): the capture of frame 0 first, untimed; then submit frame i mod F and collect the one before; the last flushed; each step 1 ms", eq(h.log, ["CAP0", "R:0", "R:1", "C0", "R:2", "C1", "R:0", "C2", "F0"]) && s.n === 3 && s.median === 1);
    const h2 = fakeHandle(); await TT.timeTurnWay(h2, "V2", { reps: 1, warmup: 0 });
    ok("timeTurnWay (V2): no capture before it (every V2 frame captures)", h2.log[0] === "V2:0");
    const hr = fakeHandle(), r = await TT.runTurn(hr, { size: 64, reps: 1, warmup: 1 });
    ok("runTurn: counted (V2, R); the flight made (V2); ONE capture of frame 0; the flight made (R); the twins; the hazard; then each way timed, in that order", hr.log.slice(0, 15).join() === "NV2,NR,RV20,RV21,RV22,CAP0,RR0,RR1,RR2,TW0,TW1,TW2,HZ0,HZ1,HZ2" && eq(r.timing.map((x) => x.way), ["V2", "R"]));
    ok("the chooser recorded along both flights", eq(r.needs, { turn: [true, false, false], slide: [true, true, true] }));
    ok("the correctness: (R) the same as (V2) in every frame here; NOT A FRAME LATE: each (R) frame k >= 1 differs from (V2)'s frame k - 1 (frame 0 has none)", eq(r.sameAsFull, [true, true, true]) && eq(r.notLate, [null, true, true]));
    const r2 = await TT.runTurn(fakeHandle({ wordsOf: (w, k) => Float32Array.from([w === "R" && k === 2 ? 1 : k, 0.5]) }), { reps: 1, warmup: 1 });
    ok("an (R) frame that is (V2)'s previous frame reads as different from its own and NOT late-free there", eq(r2.sameAsFull, [true, true, false]) && eq(r2.notLate, [null, true, false]));
    ok("the twin: (V2)'s values against the twin per frame (bodyAccuracy); the answer key's ball axes (key and key-without-bodies differing by more than 0.1) and the share within 0.1 of the key", r.accuracy.length === 3 && r.accuracy.every((x, k) => x.k === k && x.ball.axes === 1 && x.ball.twinAgree === 0 && x.vsOwn.max === 0) && (await TT.runTurn(fakeHandle({ twinVal: 0.9 }), { reps: 1, warmup: 1 })).accuracy[0].ball.twinAgree === 1);
    ok("twin: false skips the twins", (await TT.runTurn(fakeHandle(), { reps: 1, warmup: 1, twin: false })).accuracy.length === 0);
    ok("the hazard: each frame's stale (R) against its (V2) -- the same at frame 0, different after, here", eq(r.hazard, [false, true, true]));
    ok("refusals: an unknown way to timeTurnWay; reps 0; warmup -1", await rejectsWith(() => TT.timeTurnWay(fakeHandle(), "V9"), /timeTurnWay: way V9/) && await rejectsWith(() => TT.runTurn(fakeHandle(), { reps: 0 }), /runTurn: reps 0/) && await rejectsWith(() => TT.timeTurnWay(fakeHandle(), "R", { warmup: -1 }), /warmup -1/));
}

// ============================================================================================================================================
sec("5. THE FORECASTS AND THE REPORT");
const T_ = (way, median, p90) => ({ way, n: 30, median, p90, min: median / 2, max: p90 * 2 });
const acc = (k, median, max) => ({ k, vsOwn: { median, p95: median, max, same: 1, dMax: 0, ahead: {} }, ball: { axes: 30, twinAgree: 0.7, gpuAgree: 0.7 } });
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, ring: 2, n: 1515, frames: 6, reps: 30, warmup: 3, needs: { turn: [true, false, false, false, false, false], slide: Array(6).fill(true) }, counted: { V2: { calls: 2, cbs: 7 }, R: { calls: 1, cbs: 1 } },
    sameAsFull: Array(6).fill(true), notLate: [null, true, true, true, true, true], accuracy: [0, 1, 2, 3, 4, 5].map((k) => acc(k, 1e-5, 1e-2)), hazard: [false, true, true, true, true, true], timing: [T_("V2", 1.5, 1.8), T_("R", 0.7, 0.9)], ...o });
const row = (r, id) => TT.forecastRows(r).find((x) => x.id === id);
{
    ok("seven rows N1 to N7, graded on this hardware fixture; on software (or no flag) N5 to N7 NOT READ", eq(TT.forecastRows(mkR()).map((x) => x.id), ["N1", "N2", "N3", "N4", "N5", "N6", "N7"]) && TT.forecastRows(mkR()).every((x) => typeof x.held === "boolean") && [true, undefined].every((sw) => TT.forecastRows(mkR({ software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "N5,N6,N7"));
    ok("N1: all the same holds; one frame different misses; no frames misses", row(mkR(), "N1").held === true && row(mkR({ sameAsFull: [true, true, false, true, true, true] }), "N1").held === false && row(mkR({ sameAsFull: [] }), "N1").held === false);
    ok("N2: every frame k >= 1 different from the one before holds (frame 0's null not read); one the same misses; a flight of one frame misses", row(mkR(), "N2").held === true && row(mkR({ notLate: [null, true, false, true, true, true] }), "N2").held === false && row(mkR({ notLate: [null] }), "N2").held === false);
    ok("N3 at its edges: median 0.001 and max 0.1 hold; a double above either misses; a frame without a twin misses", row(mkR({ accuracy: [0, 1, 2, 3, 4, 5].map((k) => acc(k, 0.001, 0.1)) }), "N3").held === true && row(mkR({ accuracy: [0, 1, 2, 3, 4, 5].map((k) => acc(k, k === 3 ? nextUp(0.001) : 0.001, 0.1)) }), "N3").held === false && row(mkR({ accuracy: [0, 1, 2, 3, 4, 5].map((k) => acc(k, 0.001, k === 5 ? nextUp(0.1) : 0.1)) }), "N3").held === false && row(mkR({ accuracy: [0, 1, 2, 3, 4].map((k) => acc(k, 0, 0)) }), "N3").held === false);
    ok("N4: 2/7 and 1/1 holds; a call count off, or a command-buffer count off, misses; a way not counted misses", row(mkR(), "N4").held === true && row(mkR({ counted: { V2: { calls: 2, cbs: 7 }, R: { calls: 1, cbs: 2 } } }), "N4").held === false && row(mkR({ counted: { V2: { calls: 3, cbs: 7 }, R: { calls: 1, cbs: 1 } } }), "N4").held === false && row(mkR({ counted: { V2: { calls: 2, cbs: 7 } } }), "N4").held === false);
    ok("N5 at its edge: (R) exactly 0.6 x (V2) holds, a double up misses", row(mkR({ timing: [T_("V2", 2, 2), T_("R", 1.2, 1)] }), "N5").held === true && row(mkR({ timing: [T_("V2", 2, 2), T_("R", nextUp(1.2), 1)] }), "N5").held === false);
    ok("N6 at its edge: (R) 0.9 ms holds, a double up misses", row(mkR({ timing: [T_("V2", 2, 2), T_("R", 0.9, 1)] }), "N6").held === true && row(mkR({ timing: [T_("V2", 2, 2), T_("R", nextUp(0.9), 1)] }), "N6").held === false);
    ok("N7 at its edge: (R)'s p90 equal to (V2)'s holds, a double above misses; it reads p90", row(mkR({ timing: [T_("V2", 2, 2), T_("R", 9, 2)] }), "N7").held === true && row(mkR({ timing: [T_("V2", 2, 2), T_("R", 0.5, nextUp(2))] }), "N7").held === false);
    ok("a way not timed on hardware: its rows NOT READ, by name", row(mkR({ timing: [T_("V2", 2, 2)] }), "N6").held === null && /R not timed/.test(row(mkR({ timing: [T_("V2", 2, 2)] }), "N6").detail));
    const L = TT.formatReport(mkR());
    ok("the report: `----` lines; adapter, six scenes; the chooser; the counts; each way's median and p90; the correctness; the twin per frame; the hazard line; the seven forecasts last", L.every((l) => l.startsWith("  ----  ")) && /six targets, six scenes; a turning flight of 6 frames/.test(L[0]) && /needsCapture along the turn: capture, turn, turn/.test(L[1]) && /V2 2 submit call\(s\) carrying 7 command buffer\(s\); R 1 submit call\(s\) carrying 1/.test(L[2]) && /\(R\) THE TURN FRAME \(no draws\): median 0.70, 90th percentile 0.90/.test(L.join("\n")) && /turning frame 5: \(V2\) against its own twin median 1.00e-5/.test(L.join("\n")) && /frame 0 the same as \(V2\); frame 1 DIFFERS from \(V2\)/.test(L.join("\n")) && eq(L.slice(-7).map((l) => (l.match(/FORECAST (N\d)/) || [])[1]), ["N1", "N2", "N3", "N4", "N5", "N6", "N7"]));
}

// ============================================================================================================================================
sec("6. THE COMMAND, through a scripted page runner, and as a child process");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one TURN_JSON line, writes --out as the same object; the page gets the options, yaw, ring and axes, and the hardware launch arguments", (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && /^TURN_JSON /.test(a.o.out.at(-1)) && a.o.out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && eq(JSON.parse(a.o.out.at(-1).slice(10)), JSON.parse(a.o.file[1])) && a.o.file[0] === "o" && eq(seen[0].args, { size: 64, reps: 30, warmup: 3, frames: 6, yawDeg: 90, advance: 1.5, ring: 2, axes: [1] }) && eq(seen[0].launchArgs, ["--hw"]) && seen[0].script === X.PAGE_SCRIPT);
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(10)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false; --json prints the TURN_JSON line alone", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /the turning frame did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3 on no browser, a failed page, a device error; exit 2 on a bad option; exit 1 on a failed --out write after the TURN_JSON line", res.every(Boolean) && (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^TURN_JSON /.test(c.o.out.at(-1)) && c.o.err.some((l) => /could not write --out x: disk/.test(l)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 7 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "3", "--json"]), jc = JSON.parse((rc.stdout.match(/^TURN_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 3) exits 0 with a TURN_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page the chooser says capture, turn, turn along the turning flight, and capture on every frame of the translating one", eq(jc.needs, { turn: [true, false, false], slide: [true, true, true] }));
            ok("the device's own queue saw (V2) 2 submit calls carrying 7 command buffers and (R) 1 carrying 1", eq(jc.counted, { V2: { calls: 2, cbs: 7 }, R: { calls: 1, cbs: 1 } }), JSON.stringify(jc.counted));
            ok("(R) -- the cube of frame 0 captured ONCE -- gives (V2)'s words in every frame, and no (R) frame k >= 1 is (V2)'s frame k - 1", eq(jc.sameAsFull, [true, true, true]) && eq(jc.notLate, [null, true, true]));
            ok("THE HAZARD IS REAL: (R) on the translating flight from frame 0's cube is the same at frame 0 and DIFFERS at frames 1 and 2 (what makes the rows above a test of needsCapture)", eq(jc.hazard, [false, true, true]));
            ok("the twin was taken every frame and the answer key found ball axes in every frame", jc.accuracy.length === 3 && jc.accuracy.every((x) => x.ball.axes > 0 && Number.isFinite(x.vsOwn.max)));
            ok("every way was timed twice (finite)", jc.timing.length === 2 && jc.timing.every((t) => t.n === 2 && Number.isFinite(t.median)));
        }
    }
}

// ============================================================================================================================================
sec("7. THE REGISTERED EXPERIMENT (size 256, a 90-degree turn in 6 frames, (V2) and the turn frame, one frame in flight; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runTurnFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runTurnFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, a ring of 2, a flight of 6, each way 30 timed frames, the twin and the hazard in all 6 frames", r.size === 256 && r.n === 1515 && r.ring === 2 && r.frames === 6 && r.timing.length === 2 && r.timing.every((t) => t.n === 30) && r.accuracy.length === 6 && r.hazard.length === 6 && r.sameAsFull.length === 6);
    ok("every time finite, min <= median <= p90 <= max; no page error", r.timing.every((t) => [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 24 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of TT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", TT.forecastRows(r).every((x) => (r.software && /^N[5-7]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("8. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast N8: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 8 line is the last the gate prints before its verdict)`);
    ok("N8 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyTurn.mjs", "brain/flyTurnTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
