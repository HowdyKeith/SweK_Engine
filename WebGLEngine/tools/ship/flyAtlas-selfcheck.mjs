// WebGLEngine/tools/ship/flyAtlas-selfcheck.mjs -- THE GATE OF brain/flyAtlasTiming.mjs, tools/ship/flyAtlas.mjs, gfx/device.js's pass.viewport and render/gpuDriven.mjs's cullInto, drawInto and frameViews
// (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 31, committed at ba8ed2222 before any of them existed).
//
//   node tools/ship/flyAtlas-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); the engine's edits on the null backend (the viewport recorded and refused before the pass; frameViews' order and its refusals;
// cullInto and drawInto) and as source text (WebGL2's refusal); the two ways on scripted pieces (which scene draws which face where, the six copies and their origins, what each submit carries); the measurement
// against a fake handle; the forecasts V1 to V6 at their edges; the report; the command through a scripted page runner; and, where a browser with WebGPU exists, a probe page of the WebGPU viewport, a small real
// page (counts and booleans only) and THE REGISTERED EXPERIMENT, printed. V7 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command at --size 32 --reps 2 --warmup 1 --frames 3 --json
// and printed only: software true; V2 counted 2 calls carrying 7 command buffers and A1 1 carrying 2; A1's words the same as V2's in all three frames; each way timed twice. No time.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 19 one-spot mutants (gfx/device.js DV1-DV4, render/gpuDriven.mjs GD1-GD5, flyAtlasTiming AT1-AT9, flyAtlas X1), each gate run stopped where
// section 7 begins: ALL 19 RED BY NAME -- DV1 1, DV2 1, DV3 1, DV4 2, GD1 2, GD2 1, GD3 1, GD4 1, GD5 1, AT1 2, AT2 1, AT3 4, AT4 2, AT5 3, AT6 2, AT7 1, AT8 1, AT9 1, X1 2. Said plainly: DV1 (the scissor
// dropped) is red only by the source-text row -- the viewport itself already clips a draw to its rectangle, so the probe page cannot see the scissor go; it is kept as a belt to the viewport's braces. GD3 (the
// WebGPU cull never dispatched) and AT9 (the atlas cleared to black, not the sky) are red only in the small real page: the null backend takes the CPU twin and clears nothing that is read.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyAtlas.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyAtlas.mjs");
const AT = await import("../../brain/flyAtlasTiming.mjs");
const GD = await import("../../render/gpuDriven.mjs");
const D = await import("../../gfx/device.js");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyAtlas-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };
const nextDown = (x) => -nextUp(-x);
const I4 = () => { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; };

// ============================================================================================================================================
sec("1. THE CONSTANTS, THE OPTIONS AND THE PAGE'S SCRIPT");
ok("register 31's configuration: size 256, 30 timed and 3 warm-up frames a way, 2m's moving flight of 6 and a ring of 2", eq(AT.ATLAS_REGISTERED, { size: 256, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2 }) && Object.isFrozen(AT.ATLAS_REGISTERED));
ok("register 31's thresholds 0.6 ms (V3), 1.6 ms (V4), 1.0 ms (V6); the ways V2 and A1 claiming 2/7 and 1/2 calls and command buffers; the six timed measurements in order", eq(AT.ATLAS_THRESHOLDS, { offSaveMs: 0.6, onMs: 1.6, pipeMs: 1.0 }) && eq(AT.ATLAS_WAYS, ["V2", "A1"]) && eq(AT.ATLAS_CLAIMS, { V2: { calls: 2, cbs: 7 }, A1: { calls: 1, cbs: 2 } }) && eq(AT.ATLAS_TIMED, ["V2:off", "V2:on", "A1:off", "A1:on", "V2:pipe", "A1:pipe"]) && Object.isFrozen(AT.ATLAS_CLAIMS.A1));
ok("atlasViewports(S): face f at [f S, 0, S, S]; a bad S refused by name", eq(AT.atlasViewports(4), [[0, 0, 4, 4], [4, 0, 4, 4], [8, 0, 4, 4], [12, 0, 4, 4], [16, 0, 4, 4], [20, 0, 4, 4]]) && throwsWith(() => AT.atlasViewports(0), /atlasViewports: S 0/) && throwsWith(() => AT.atlasViewports(2.5), /S 2.5/));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1", eq(R({}).opts, { size: 256, reps: 30, warmup: 3, frames: 6, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("atlasArgs: the registered advance and ring, the rest handed through", eq(X.atlasArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyAtlasTiming.mjs")', 'import("/render/gpuDriven.mjs")', "const atlas = dev.texture({ render: true, width: 6 * a.size, height: a.size });", "MF.buildMovingFields(dev, flight[0].scene, 6)",
        "AT.makeAtlasHandle({ gpu: dev.gpu, device: dev, fields, batch, gather, flight, targets, atlas, size: a.size,", "frameViews: GD.frameViews", "counts: () => ({ calls: submitted, cbs: buffers })", "AT.runAtlas(gh, { reps: a.reps, warmup: a.warmup })", "atlas.destroy();", "fields.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): 2m's six scenes, the atlas target 6S x S, the engine's frameViews, the device's own submit counter, the atlas handle and its run, everything destroyed", needs.every((x) => S.includes(x)), needs.filter((x) => !S.includes(x)).join(" | "));
    const { parseArgs } = await import("./cliArgs.mjs"), sp = X.ATLAS_SPEC, p = parseArgs(["--sise", "64"], sp), g = parseArgs(["--size", "64", "--json"], sp);
    ok("ATLAS_SPEC: exactly the options --frames --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --size 64 (as a number) and --json through it, and refuses a misspelt option",
        Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && g.errors.length === 0 && g.values["--size"] === 64 && g.flags.has("--json") && p.errors.some((e) => /unknown option --sise -- did you mean --size\?/.test(e)));
}

// ============================================================================================================================================
sec("2. THE ENGINE'S EDITS: pass.viewport, cullInto / drawInto and frameViews (the null backend), WebGL2's refusal (source)");
{
    const d = D.nullBackend();
    d.frame(({ pass }) => { ok("null backend: viewport() before clear() is refused by name", throwsWith(() => pass.viewport(0, 0, 1, 1), /viewport\(\) before pass\.clear\(\)/)); pass.clear([0, 0, 0, 1]); pass.viewport(4, 0, 4, 4); });
    ok("null backend: viewport(x, y, w, h) after clear() is recorded", d.ops.some((o) => eq(o, ["viewport", 4, 0, 4, 4])));
    const src = fs.readFileSync(path.join(ENG, "gfx/device.js"), "utf8");
    ok("source: WebGL2's pass refuses viewport() by name; the WebGPU pass sets the viewport with the full depth range AND the scissor to the same rectangle, and refuses a rectangle outside the target", /viewport: \(\) => \{ throw new Error\("gfx\/device: viewport\(\) is not offered on webgl2/.test(src) && src.includes("rp.setViewport(x, y, w, h, 0, 1); rp.setScissorRect(x, y, w, h);") && src.includes("is not a rectangle of whole pixels inside the"));
    const fl = MF.motionFlight({ frames: 3 }), fs6 = MF.buildMovingFields(d, fl[0].scene, 6), vps = AT.atlasViewports(4);
    d.ops.length = 0;
    GD.frameViews(d, fs6.scenes.map((scene, f) => ({ scene, viewProj: I4(), eye: fl[0].eye, viewport: vps[f] })), { target: { w: 24, h: 4 }, clear: [0.1, 0.2, 0.3, 1] });
    const kinds = d.ops.map((o) => o[0]), ci = kinds.indexOf("clear"), vpIdx = kinds.map((k, i) => (k === "viewport" ? i : -1)).filter((i) => i >= 0), sub = kinds.filter((k) => k === "submit").length;
    ok("frameViews on the null backend: ONE frame (one submit); every view's cull (the twin's record write) BEFORE the one clear; then six viewports in face order, each followed by its scene's draws", sub === 1 && kinds.slice(0, ci).filter((k) => k === "write").length === 6 && eq(d.ops[ci], ["clear", [0.1, 0.2, 0.3, 1]]) && vpIdx.length === 6 && vpIdx.every((i, f) => eq(d.ops[i], ["viewport", ...vps[f]]) && i > ci) && vpIdx.every((i, f) => kinds.slice(i + 1, f < 5 ? vpIdx[f + 1] : kinds.length).includes("use")));
    const sc = fs6.scenes, base = (o) => sc.map((scene, f) => ({ scene, viewProj: I4(), eye: fl[0].eye, viewport: vps[f], ...o }));
    ok("frameViews refuses by name: a WebGL2 device; no views; a view without a scene with cullInto; two views of one scene; a viewport past the target, negative, empty or fractional; a non-device",
        throwsWith(() => GD.frameViews({ backend: "webgl2", frame() {} }, base({})), /not offered on webgl2/) && throwsWith(() => GD.frameViews(d, []), /at least one view/) && throwsWith(() => GD.frameViews(d, [{ scene: {}, viewport: [0, 0, 1, 1] }]), /view 0 has no scene with cullInto/) &&
        throwsWith(() => GD.frameViews(d, [{ scene: sc[0], viewProj: I4(), eye: [0, 0, 0], viewport: [0, 0, 4, 4] }, { scene: sc[0], viewProj: I4(), eye: [0, 0, 0], viewport: [4, 0, 4, 4] }]), /view 1 is a second view of one scene/) &&
        [[21, 0, 4, 4], [-1, 0, 4, 4], [0, 0, 0, 4], [0, 0, 4.5, 4]].every((vp) => throwsWith(() => GD.frameViews(d, [{ scene: sc[0], viewProj: I4(), eye: [0, 0, 0], viewport: vp }], { target: { w: 24, h: 4 } }), /viewport .* is not a rectangle of whole pixels inside the target/)) && throwsWith(() => GD.frameViews(null, []), /device is not a gfx\/device.js device/));
    let seen = "unset"; const spy = { ...D.nullBackend() }, real = spy.frame; spy.frame = (fn, o) => { seen = o; return real(fn, o); };
    const sp6 = MF.buildMovingFields(spy, fl[0].scene, 1), list = [];
    GD.frameViews(spy, [{ scene: sp6.scenes[0], viewProj: I4(), eye: fl[0].eye, viewport: [0, 0, 4, 4] }], { target: { w: 4, h: 4 }, defer: list }); const seenD = seen;
    seen = "unset"; GD.frameViews(spy, [{ scene: sp6.scenes[0], viewProj: I4(), eye: fl[0].eye, viewport: [0, 0, 4, 4] }]); const seenN = seen;
    ok("frameViews hands device.frame { target, defer } when given, and nothing when neither is", seenD && seenD.defer === list && seenD.target && seenD.target.w === 4 && seenN === undefined);
    const one = MF.buildMovingField(d, fl[0].scene);
    ok("drawInto before cullInto is refused by name; cullInto without a camera is refused by name", throwsWith(() => one.scene.drawInto({}), /drawInto before cullInto/) && throwsWith(() => one.scene.cullInto({}, {}), /cullInto needs \{ viewProj, eye \}/));
    d.ops.length = 0; d.frame(({ pass }) => { one.scene.cullInto(pass, { viewProj: I4(), eye: fl[0].eye }); pass.clear([0, 0, 0, 1]); one.scene.drawInto(pass); });
    const d2 = D.nullBackend(), two = MF.buildMovingField(d2, fl[0].scene); d2.ops.length = 0; two.scene.frame({ viewProj: I4(), eye: fl[0].eye });
    ok("cullInto + clear + drawInto make the same ops as frame() (the null backend's twin path)", eq(d.ops, d2.ops), `${d.ops.length} against ${d2.ops.length}`);
    const gsrc = fs.readFileSync(path.join(ENG, "render/gpuDriven.mjs"), "utf8");
    ok("source: cullInto refuses an occluding scene by name (an occluding scene needs a WebGPU device, so the refusal is read here), and frame() is not rewritten to call it", gsrc.includes('if (occ) throw new Error("gpuDriven: cullInto is refused for an occluding scene') && /function frame\(\{ viewProj, view = null, proj = null, eye, clear = \[0, 0, 0, 1\], read = false, target = null, timing = false, defer = null \}\)/.test(gsrc));
}

// ============================================================================================================================================
sec("3. THE TWO WAYS, on scripted pieces");
const scripted = () => {
    const log = []; let serial = 0, calls = 0, cbs = 0, t = 0;
    const scenes = [0, 1, 2, 3, 4, 5].map((i) => ({ frame(o) { log.push(["draw", i, o.target, o.viewProj[2], o.defer ? "deferred" : "direct"]); if (o.defer) o.defer.push("cb" + i); else { calls++; cbs++; } } }));
    const fields = { scenes, setScene(s) { log.push(["scene", s]); } };
    const batch = { encode(e) { log.push(["batchEncode", e.tag]); } };
    const gather = { ring: 2, setPose(P) { log.push(["pose", P]); }, setHear(h) { log.push(["hear", h ? "on" : "off"]); },
        async submit(o = {}) { const enc = { tag: "ENC", copyTextureToTexture(a, b, sz) { log.push(["copy", a.texture, a.origin, b.texture, sz]); } }; log.push(["submit", o.before ? o.before.slice() : null]); if (o.prelude) o.prelude(enc); calls++; cbs += 1 + (o.before ? o.before.length : 0); return { serial: serial++ }; },
        async collect(tk) { log.push(["collect", tk.serial]); return Float32Array.from([tk.serial]); } };
    const gpu = { queue: { submit(x) { log.push(["queueSubmit", x.slice()]); calls++; cbs += x.length; } } };
    const targets = [0, 1, 2, 3, 4, 5].map((f) => ({ gpu: "TEX" + f })), atlas = { gpu: "ATLAS", w: 24, h: 4 };
    const frameViews = (device, views, o) => { log.push(["frameViews", device, views.map((v) => [scenes.indexOf(v.scene), v.viewProj[2], v.viewport]), o.target, o.clear, o.defer ? "deferred" : "direct"]); if (o.defer) o.defer.push("ATLASCB"); else { calls++; cbs++; } };
    const fl = MF.motionFlight({ frames: 3 });
    const env = { gpu, device: "DEV", fields, batch, gather, flight: fl, targets, atlas, size: 4, near: 1, far: 2, background: [0, 0, 0, 1], faceViewProj: (eye, f) => ["vp", eye, f], frameViews, yieldTask: async () => {}, counts: () => ({ calls, cbs }), now: () => t++ };
    return { log, env, fl, kinds: () => log.map((e) => e[0]).join(",") };
};
{
    const s = scripted();
    ok("makeAtlasHandle refuses: an empty flight, not six targets, not six scenes, an atlas not 6S x S, a gather without ring >= 2 or setHear, no frameViews, no yieldTask, no counter",
        throwsWith(() => AT.makeAtlasHandle({ ...s.env, flight: [] }), /at least one frame/) && throwsWith(() => AT.makeAtlasHandle({ ...s.env, targets: [] }), /six targets/) && throwsWith(() => AT.makeAtlasHandle({ ...s.env, fields: { scenes: [] } }), /six scenes/) &&
        throwsWith(() => AT.makeAtlasHandle({ ...s.env, atlas: { gpu: "A", w: 20, h: 4 } }), /the atlas must be 24 x 4/) && throwsWith(() => AT.makeAtlasHandle({ ...s.env, gather: { ...s.env.gather, ring: 1 } }), /ring >= 2 and setHear/) &&
        throwsWith(() => AT.makeAtlasHandle({ ...s.env, frameViews: null }), /frameViews/) && throwsWith(() => AT.makeAtlasHandle({ ...s.env, yieldTask: null }), /yieldTask/) && throwsWith(() => AT.makeAtlasHandle({ ...s.env, counts: null }), /counts\(\)/));
    const h = AT.makeAtlasHandle(s.env);
    s.log.length = 0; await h.submitWay("V2", 1);
    ok("(V2): frame k's scene; six draws, face f by scene f into target f, deferred; them submitted in one queue call; pose k; the gather's submit with the batch as prelude and nothing before; no copy", s.kinds() === "scene," + "draw,".repeat(6) + "queueSubmit,pose,submit,batchEncode" && s.log.filter((e) => e[0] === "draw").every((e, f) => e[1] === f && e[2] === s.env.targets[f] && e[3] === f && e[4] === "deferred") && s.log.find((e) => e[0] === "submit")[1] === null);
    s.log.length = 0; await h.submitWay("A1", 2);
    const fv = s.log.find((e) => e[0] === "frameViews"), copies = s.log.filter((e) => e[0] === "copy");
    ok("(A1): frame k's scene; ONE frameViews of the six scenes (scene f, face f's camera, viewport [f S, 0, S, S]) into the ATLAS with the background, deferred; no per-face draw, no separate queue call", s.kinds().startsWith("scene,frameViews,pose,submit") && fv[1] === "DEV" && eq(fv[2], [0, 1, 2, 3, 4, 5].map((f) => [f, f, [f * 4, 0, 4, 4]])) && fv[3] === s.env.atlas && eq(fv[4], [0, 0, 0, 1]) && fv[5] === "deferred" && !s.log.some((e) => e[0] === "draw" || e[0] === "queueSubmit"));
    ok("(A1): the gather's ONE submit carries the atlas frame BEFORE its own, and its prelude makes six copies -- the atlas at (f S, 0) into target f, S x S -- THEN the luminance batch", eq(s.log.find((e) => e[0] === "submit")[1], ["ATLASCB"]) && copies.length === 6 && copies.every((c, f) => c[1] === "ATLAS" && eq(c[2], { x: f * 4, y: 0, z: 0 }) && c[3] === "TEX" + f && eq(c[4], [4, 4, 1])) && s.log.findIndex((e) => e[0] === "batchEncode") > s.log.lastIndexOf(copies[5]));
    const cs = scripted(), ch = AT.makeAtlasHandle(cs.env);
    ok("countWay reads the counter: V2 2 calls carrying 7 buffers, A1 1 carrying 2 -- what ATLAS_CLAIMS says", eq(await ch.countWay("V2"), { calls: 2, cbs: 7 }) && eq(await ch.countWay("A1"), { calls: 1, cbs: 2 }));
    const ts = scripted(), th = AT.makeAtlasHandle(ts.env), tr = await th.trip("A1", 0);
    ok("trip(w, k): the way's submit and the collect; ms from before the first call to the words in hand (1 here); hearing(on/off) is the gather's setHear", tr.ms === 1 && tr.raw.length === 1 && (th.hearing(true), th.hearing(false), eq(ts.log.filter((e) => e[0] === "hear").map((e) => e[1]), ["on", "off"])));
    ok("an unknown way, and a frame outside the flight, are refused by name", await rejectsWith(() => h.trip("A2", 0), /way A2 -- one of V2, A1/) && await rejectsWith(() => h.trip("A1", 3), /frame 3 -- 0 to 2/));
}

// ============================================================================================================================================
sec("4. THE MEASUREMENT, against a fake handle (its clock moves 1 ms per reading)");
const fakeHandle = ({ F = 3, wordsOf = (w, k) => [k], boom = false } = {}) => {
    const log = []; let on = false, t = 0, s = 0;
    return { log, F, now: () => t++, hearing(x) { on = x; log.push(x ? "ON" : "OFF"); }, async countWay(w) { log.push("N" + w); return AT.ATLAS_CLAIMS[w]; },
        async trip(w, k) { log.push(w + k); if (boom) throw new Error("boom"); return { ms: on ? 1 : 3, raw: Float32Array.from(wordsOf(w, k)) }; },
        async submitWay(w, k) { log.push("S" + w + k); return { s: s++, k }; }, async collect(tk) { log.push("C" + tk.k); return [tk.k]; }, async flush(tk) { log.push("F" + (tk ? tk.k : "-")); return null; } };
};
{
    const h = fakeHandle(), r = await AT.runAtlas(h, { reps: 1, warmup: 1 });
    const lg = h.log.join();
    ok("runAtlas: hearing off; both ways counted; per frame V2's words then A1's; then V2 off, V2 on, A1 off, A1 on (each warmup + reps), then V2 and A1 pipelined; hearing OFF at the end", lg.startsWith("OFF,NV2,NA1,V20,A10,V21,A11,V22,A12,OFF,V20,V21,ON,V20,V21,OFF,A10,A11,ON,A10,A11,OFF,SV20,SV21,C0,F1") && lg.endsWith("OFF,SA10,SA11,C0,F1,OFF") && eq(r.counted, AT.ATLAS_CLAIMS));
    ok("per: the six timed keys in order, each its timed reps (n 1): off 3 ms and on 1 ms here; the pipelined ones one frame in flight, 1 ms a step", eq(Object.keys(r.per), AT.ATLAS_TIMED) && r.per["V2:off"].median === 3 && r.per["A1:on"].median === 1 && r.per["V2:pipe"].n === 1 && r.per["A1:pipe"].median === 1);
    ok("sameAsV2: each frame A1 against V2; one frame differing reads as different there only", eq(r.sameAsV2, [true, true, true]) && eq((await AT.runAtlas(fakeHandle({ wordsOf: (w, k) => [w === "A1" && k === 1 ? 9 : k] }), { reps: 1, warmup: 0 })).sameAsV2, [true, false, true]));
    // ADDED AFTER THE SWIFTSHADER READ (31.1: V1 missed and the registration promised the miss would print by how much). diffWords, and the measurement carrying it.
    { const a = Float32Array.from([0.5, 10, 2, 0.25, 4, 1, 9, 9, 9]), b = Float32Array.from([0.5, 10, 2, 0.2, 5, 1, 9, 9, 9]), d = AT.diffWords(a, b);
      ok("diffWords: 2 of 9 words differ, on 1 axis; the eye value's difference 0.05 is 5 percent of full scale; the largest word difference 1 (the pixel count); the spare words are not axes", d.words === 2 && d.of === 9 && d.axes === 1 && Math.abs(d.valuesMaxPct - 5) < 1e-6 && d.maxAbs === 1 && AT.diffWords(a, a).words === 0 && throwsWith(() => AT.diffWords(a, b.slice(1)), /two outputs of one length/));
      ok("runAtlas carries a diff per frame (0 words where the words are the same)", r.diffs.length === 3 && r.diffs.every((x) => x.words === 0)); }
    const hp = fakeHandle(); const ps = await AT.pipeWay(hp, "A1", { reps: 3, warmup: 1 });
    ok("pipeWay: submit frame i mod F, collect the one before; the last flushed; each step 1 ms", eq(hp.log, ["SA10", "SA11", "C0", "SA12", "C1", "SA10", "C2", "F0"]) && ps.n === 3 && ps.median === 1);
    const hb = fakeHandle({ boom: true });
    ok("a measurement that throws still leaves hearing OFF; refusals by name: reps 0, warmup -1", await rejectsWith(() => AT.runAtlas(hb, { reps: 1, warmup: 0 }), /boom/) && hb.log.at(-1) === "OFF" && await rejectsWith(() => AT.runAtlas(fakeHandle(), { reps: 0 }), /runAtlas: reps 0/) && await rejectsWith(() => AT.pipeWay(fakeHandle(), "V2", { reps: 1, warmup: -1 }), /pipeWay: warmup -1/));
}

// ============================================================================================================================================
sec("5. THE FORECASTS AND THE REPORT");
const S_ = (median, p90 = median, min = median, max = p90) => ({ n: 30, median, p90, min, max });
const PER = (o = {}) => ({ "V2:off": S_(3.9), "V2:on": S_(2.1), "A1:off": S_(3.1), "A1:on": S_(1.5), "V2:pipe": S_(1.2), "A1:pipe": S_(1.05), ...o });
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, n: 1515, reps: 30, warmup: 3, frames: 6, counted: { V2: { calls: 2, cbs: 7 }, A1: { calls: 1, cbs: 2 } }, sameAsV2: Array(6).fill(true), per: PER(), ...o });
const row = (r, id) => AT.forecastRows(r).find((x) => x.id === id);
{
    ok("six rows V1 to V6, graded on this hardware fixture; on software (or no flag) V3 to V6 NOT READ", eq(AT.forecastRows(mkR()).map((x) => x.id), ["V1", "V2", "V3", "V4", "V5", "V6"]) && AT.forecastRows(mkR()).every((x) => typeof x.held === "boolean") && [true, undefined].every((sw) => AT.forecastRows(mkR({ software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "V3,V4,V5,V6"));
    ok("V1: all the same holds; one frame differing misses; none misses", row(mkR(), "V1").held === true && row(mkR({ sameAsV2: [true, true, false, true, true, true] }), "V1").held === false && row(mkR({ sameAsV2: [] }), "V1").held === false);
    ok("V2: 2/7 and 1/2 holds; a call or buffer count off for either way misses; a way not counted misses", row(mkR(), "V2").held === true && row(mkR({ counted: { V2: { calls: 2, cbs: 7 }, A1: { calls: 1, cbs: 3 } } }), "V2").held === false && row(mkR({ counted: { V2: { calls: 1, cbs: 7 }, A1: { calls: 1, cbs: 2 } } }), "V2").held === false && row(mkR({ counted: { V2: { calls: 2, cbs: 7 } } }), "V2").held === false);
    ok("V3 at its edge: (A1) off exactly (V2) off - 0.6 holds, a double above misses", row(mkR({ per: PER({ "V2:off": S_(4), "A1:off": S_(3.4) }) }), "V3").held === true && row(mkR({ per: PER({ "V2:off": S_(4), "A1:off": S_(nextUp(3.4)) }) }), "V3").held === false);
    ok("V4 at its edge: (A1) on 1.6 ms holds, a double above misses", row(mkR({ per: PER({ "A1:on": S_(1.6) }) }), "V4").held === true && row(mkR({ per: PER({ "A1:on": S_(nextUp(1.6)) }) }), "V4").held === false);
    ok("V5 at its edge: (A1) pipelined equal to (V2) pipelined holds, a double above misses", row(mkR({ per: PER({ "V2:pipe": S_(1.2), "A1:pipe": S_(1.2) }) }), "V5").held === true && row(mkR({ per: PER({ "V2:pipe": S_(1.2), "A1:pipe": S_(nextUp(1.2)) }) }), "V5").held === false);
    ok("V6 at its edge: (A1) pipelined 1.0 ms holds, a double above misses", row(mkR({ per: PER({ "A1:pipe": S_(1.0) }) }), "V6").held === true && row(mkR({ per: PER({ "A1:pipe": S_(nextUp(1.0)) }) }), "V6").held === false);
    void nextDown;
    const L = AT.formatReport(mkR());
    ok("the report: `----` lines; the adapter; the counts; the six timed measurements in order; the words; the six forecasts last", L.every((l) => l.startsWith("  ----  ")) && /2m's full frame two ways/.test(L[0]) && /V2 2 call\(s\) carrying 7 command buffer\(s\); A1 1 call\(s\) carrying 2/.test(L[1]) && /^  ----  \(V2\) six passes, alone, hearing off: median 3.90/.test(L[2]) && /^  ----  \(A1\) the atlas, PIPELINED: median 1.05/.test(L[7]) && /frame 5 the same/.test(L[8]) && eq(L.slice(-6).map((l) => (l.match(/FORECAST (V\d)/) || [])[1]), ["V1", "V2", "V3", "V4", "V5", "V6"]));
}

// ============================================================================================================================================
sec("6. THE COMMAND, through a scripted page runner, the WebGPU viewport in a page, and a small real run");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one ATLAS_JSON line, writes --out as the same object; the page gets the options, advance, ring and axes, and the hardware launch arguments", (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && /^ATLAS_JSON /.test(a.o.out.at(-1)) && a.o.out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && eq(JSON.parse(a.o.out.at(-1).slice(11)), JSON.parse(a.o.file[1])) && eq(seen[0].args, { size: 64, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2, axes: [1] }) && eq(seen[0].launchArgs, ["--hw"]) && seen[0].script === X.PAGE_SCRIPT);
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(11)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false; --json prints the ATLAS_JSON line alone", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /the atlas run did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3 on no browser, a failed page, a device error; exit 2 on a bad option; exit 1 on a failed --out write after the ATLAS_JSON line", res.every(Boolean) && (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^ATLAS_JSON /.test(c.o.out.at(-1)) && c.o.err.some((l) => /could not write --out x: disk/.test(l)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the pages and section 7 are skipped");
    else {
        // (The probe's shader is written with ~ for its attribute sign and turned back in the page: a file holding a shader entry attribute counts as a module that ships WGSL -- backendParity's census and its
        // device-consumer row -- and this gate is neither; the precedent is the assembled markers of the earlier fly-eye gates.)
        // The WebGPU viewport itself, in a page: two halves of a 2 x 1 target cleared to one colour and filled by a full-screen triangle in only the RIGHT viewport -- the left half must keep the clear.
        try {
            const pr = await H.runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, args: {}, script: `async () => {
                const { requestDevice } = await import("/gfx/device.js");
                const cv = document.createElement("canvas"); cv.width = 8; cv.height = 8;
                const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
                const t = dev.texture({ render: true, width: 8, height: 4 }), out = {};
                const wgsl = "~vertex fn vs(~builtin(vertex_index) i: u32) -> ~builtin(position) vec4<f32> { var p = array<vec2<f32>, 3>(vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0)); return vec4<f32>(p[i], 0.0, 1.0); } ~fragment fn fs() -> ~location(0) vec4<f32> { return vec4<f32>(1.0, 0.0, 0.0, 1.0); }".replaceAll("~", String.fromCharCode(64));
                const pipe = dev.pipeline({ shaders: { wgsl }, attributes: [], stride: 0, depthWrite: false, depthCompare: "always" });
                const msg = (f) => { try { f(); return "no error"; } catch (e) { return String(e.message); } };
                const r = await dev.frame(({ pass }) => { out.before = msg(() => pass.viewport(0, 0, 1, 1)); pass.clear([0, 0, 1, 1]); out.outside = msg(() => pass.viewport(4, 0, 5, 4)); pass.viewport(4, 0, 4, 4); pass.use(pipe); pass.draw(3); }, { target: t, read: true });
                const px = (x, y) => Array.from(r.pixels.slice((y * r.width + x) * 4, (y * r.width + x) * 4 + 3));
                out.left = px(1, 2); out.right = px(6, 2); out.w = r.width; out.h = r.height;
                dev.destroy(); return out; }` });
            const o = pr.result || {};
            ok("in a page, the WebGPU pass.viewport: refused before clear and for a rectangle past the target, by name; a draw in the RIGHT half's viewport fills the right half and leaves the left half the clear colour", pr.ok && /viewport\(\) before pass\.clear\(\)/.test(o.before) && /not a rectangle of whole pixels inside the 8 x 4 target/.test(o.outside) && eq(o.left, [0, 0, 255]) && eq(o.right, [255, 0, 0]), JSON.stringify(o).slice(0, 200));
        } catch (e) { ok("the viewport probe page ran", false, String(e && e.message).slice(0, 200)); }
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "3", "--json"]), jc = JSON.parse((rc.stdout.match(/^ATLAS_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 3) exits 0 with an ATLAS_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page THE DEVICE'S OWN QUEUE counted V2 2 calls carrying 7 command buffers and A1 1 carrying 2 (the six faces in ONE frame)", eq(jc.counted, AT.ATLAS_CLAIMS), JSON.stringify(jc.counted));
            ok("in that page THE ATLAS GIVES V2'S WORDS in all three frames, word for word (six viewports rasterize what six targets did)", eq(jc.sameAsV2, [true, true, true]));
            ok("every measurement timed twice, every median finite", AT.ATLAS_TIMED.every((k) => jc.per[k].n === 2 && Number.isFinite(jc.per[k].median)) && jc.size === 32);
        }
    }
}

// ============================================================================================================================================
sec("7. THE REGISTERED EXPERIMENT (size 256; V2 against the atlas, alone and pipelined; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runAtlasFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runAtlasFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, the six measurements each 30 timed frames, the words compared in all 6 frames", r.size === 256 && r.n === 1515 && AT.ATLAS_TIMED.every((k) => r.per[k].n === 30) && r.sameAsV2.length === 6);
    ok("every time finite, min <= median <= p90 <= max; no page error", AT.ATLAS_TIMED.every((k) => { const t = r.per[k]; return [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max; }) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 31 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of AT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", AT.forecastRows(r).every((x) => (r.software && /^V[3-6]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("8. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast V7: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 8 line is the last the gate prints before its verdict)`);
    ok("V7 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyAtlas.mjs", "brain/flyAtlasTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
