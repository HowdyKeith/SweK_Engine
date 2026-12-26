#!/usr/bin/env node
// WebGLEngine/tools/ship/tsncSphere-selfcheck.mjs -- GATES tools/ship/tsncSphere.mjs (the study `tsnc-sphere`: decoding inside a material shader against ordinary textures, and the live sphere of tsnc-demo.html).
// Run: node tools/ship/tsncSphere-selfcheck.mjs   (exit 0 all-pass, 1 on any fail; the browser section SKIPs, and says so, when no browser can be launched)
// What the gate holds: how a time becomes a figure, what is a finding and what is a failure, the summary, resume, and -- in a browser, a software one here -- both real page scripts on synthetic bundles in all three
// activations: the three ways that read the same texel must draw the same picture. What it cannot hold: any speed, or what a real GPU does with the live canvas; those are the rig's run (brain/TSNC_RIG_RUNSHEET.md).
// The browser runs use tools/ship/presentArgs.mjs's flags. Under the harness's plain flags the live sphere loses its device after 0 frames on this machine and with these it does not (both measured 2026-12-22): the loss that
// kept the live sphere on the owed list was the flags', not the page's.
// SABOTAGES (each run on an overlay copy, never on the tree; two copies with nothing changed were run first and were green; watched go red by name): S1 first round kept ........ 1 red. S2 not divided by the draws ........ 9.
// S3 ns over the whole frame ........ 1. S4 a different picture never noticed ........ 3. S5 a different picture fails the job ........ 3. S6 cheap repeats not noticed ........ 1. S7 a lost device counted as alive ........ 1.
// S8 blank picture accepted ........ 1. S9 GPU errors ignored ........ 1. S10 zero times accepted ........ 1. S11 summary uses a way that drew another picture ........ 1. S12 done file for a failed bundle ........ 1. S13 no resume ........ 1.
// S14 picture for every bundle ........ 1. S15 a page error does not stop the live script ........ FIRST RUN 0 red (the same words came back, after a minute's wait), now 1. S16 JavaScript fallback not noticed ........ 1.
// S17 every picture compared with itself ........ 1. S18 the page opens a device per caller, the race this study found ........ 3. S19 the lit-middle check removed ........ 1. S20 a trial frame not said ........ 1.
// S21 a trial's kept result reused ........ 1. On render/tsncMaterial.js: M1 matrix transposed ........ 3. M4 packed reads the next texel ........ 3. M5 packed always relu ........ 2. M7 generic swaps normal and ARM ........ 3.
// M8 front faces culled ........ FIRST RUN 0 red: an inside-out sphere covers the same pixels, and is inside out in every way of drawing, so comparing pictures cannot see it. The row that checks the plain sphere's middle is lit was
// added for it, and went red on the UNCHANGED code: the mesh, copied from the demo page, really was inside out. Now 3. M9b the old winding ........ 3. M10 draws ignore their count ........ FIRST RUN 0 red, now 1.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./tsncSphere.mjs";
import { WAYS } from "../../render/tsncMaterial.js";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import * as SJ from "./studyJobs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
const ok = (name, cond, detail = "") => { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; };
const skip = (name, why) => console.log(`  SKIP  ${name}   ${why}`);
const section = async (name, f) => { console.log(name); try { await f(); } catch (e) { ok(name + " (it threw)", false, String(e.stack || e).slice(0, 300)); } };
const J = JSON.stringify;

// ---- a tiny .tsnc writer (this file only) ----
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
function toHalf(x) {
    f32[0] = x; const v = u32[0], s = (v >>> 16) & 0x8000; let e = ((v >>> 23) & 255) - 127 + 15, m = v & 0x7fffff;
    if (e <= 0) { if (e < -10) return s; m = (m | 0x800000) >> (1 - e); return s | ((m + 0x1000) >> 13); }
    if (e >= 31) return s | 0x7c00; return s | (e << 10) | ((m + 0x1000) >> 13);
}
/** layers: [{ width, height, weightsColMajor: number[], bias: number[] }] ; latents: [{ width, height, mips: Uint8Array[] }] */
function build({ layers, latents, activation = 0, valuesType = 1, version = 2 }) {
    const chunks = []; const w32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; }, w64 = (n) => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(n)); return b; };
    const sz = valuesType ? 2 : 4, val = (x) => { const b = Buffer.alloc(sz); if (valuesType) b.writeUInt16LE(toHalf(x)); else b.writeFloatLE(x); return b; };
    const net = [w32(layers.length), Buffer.from([valuesType, activation])];
    for (const L of layers) { net.push(w32(L.width), w32(L.height)); if (version > 1) net.push(w32(L.weightsColMajor.length), w32(L.bias.length)); for (const x of L.weightsColMajor) net.push(val(x)); for (const x of L.bias) net.push(val(x)); }
    const netBuf = Buffer.concat(net), headLen = (version > 1 ? 25 : 17) + 8 * latents.length, netOff = headLen;
    const latBufs = latents.map((L) => Buffer.concat([w32(L.width), w32(L.height), w32(L.mips.length), w32(0xdeadbeef), w32(0x12345678), Buffer.from([0, 0]), ...L.mips.map((m) => Buffer.from(m))]));
    let off = netOff + netBuf.length; const offs = latBufs.map((b) => { const o = off; off += b.length; return o; });
    const head = [Buffer.from("TSNC"), Buffer.from([version])]; if (version > 1) head.push(w64(0x1122334455667788n)); head.push(w64(netOff), w32(latents.length), ...offs.map(w64));
    return new Uint8Array(Buffer.concat([...head, netBuf, ...latBufs]));
}
const colMajor = (W) => { const rows = W.length, cols = W[0].length, a = []; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) a.push(W[r][c]); return a; };   // from a ROW-MAJOR W[r][c]

const MS = { flat: 10, point: 20, trilinear: 24, generic: 80, packed: 40 }, TIMES = { flat: 10, point: 10, trilinear: 10, generic: 1, packed: 2 };   // the time of a whole pass, and the draws in it
const view = (over = {}) => ({ covered: 1000000, pixels: 2000000, centre: [180, 180, 185], same: Object.fromEntries(WAYS.filter((w) => w !== "point").map((w) => [w, { maxDiff: 1, pixelsOver1: 0, pixelsOver: 0 }])), times: TIMES,
    ms: Object.fromEntries(WAYS.map((w) => [w, [999, 1, 1.1, 0.9, 1.2, 0.8, 1].map((k) => (k === 999 ? 999 : k * MS[w]))])), twice: Object.fromEntries(WAYS.map((w) => [w, 2 * MS[w]])), ...over });
const good = (views = { object: view(), full: view() }, errs = []) => ({ ok: true, reason: null, pageErrors: [], adapter: { vendor: "nvidia", architecture: "pascal" }, software: false, result: { activation: 1, layers: [[12, 16], [16, 16], [16, 9]], views, errs } });
const live = (over = {}) => ({ ok: true, reason: null, pageErrors: [], result: { error: null, status: "Decoded 2048x2048: GPU (WGSL)", frames: 120, lost: null, stuck: false, ms: [16, 17, 50], snapshot: { width: 560, height: 560, litShare: 0.6, colours: 9000 }, log: "x", ...over } });
const base = { preset: "low", set: "x" };

await section("1. viewOf: from raw passes to a frame's time", async () => {
    const v = W.viewOf(view());
    ok("the first round is dropped and the rest divided by the draws in a pass: flat 10 ms over 10 draws is 1 ms a frame, packed 40 over 2 is 20", v.ways.flat.ms === 1 && v.ways.packed.ms === 20 && v.ways.generic.ms === 80 && v.ways.generic.maxMs === 96 && v.ways.generic.minMs === 64, J(v.ways.packed));
    ok("nanoseconds per shaded pixel use the pixels the sphere covers, not the frame's", v.ways.generic.nsPerPixel === 80 && v.share === 0.5);
    ok("doubling is the doubled pass over the median pass", v.ways.packed.doubling === 2 && W.viewOf(view({ twice: { ...view().twice, flat: 13 } })).ways.flat.doubling === 1.3);
    const at = (n) => W.viewOf(view({ same: { ...view().same, packed: { maxDiff: 9, pixelsOver1: 5000, pixelsOver: n } } })).ways.packed.samePicture;
    ok("the same picture: at most one covered pixel in a thousand off by more than two levels (1000 of a million holds, 1001 does not)", at(1000) === true && at(1001) === false && W.SAME_WITHIN === 2 && W.SAME_SHARE === 0.999);
    ok("flat and trilinear are not judged for sameness: they are meant to look different", !("samePicture" in v.ways.flat) && !("samePicture" in v.ways.trilinear) && !("samePicture" in v.ways.point));
});

await section("2. rowOf: what is a failure and what is a finding", async () => {
    const r = W.rowOf(base, good(), live());
    ok("a clean answer: ok, no findings, the live sphere held, its median and longest interval", r.ok && r.findings.length === 0 && r.live.alive && r.live.medianIntervalMs === 17 && r.live.longestIntervalMs === 50 && r.live.frames === 120, J(r.findings));
    const p = W.rowOf(base, good({ full: view({ same: { ...view().same, generic: { maxDiff: 40, pixelsOver1: 9e4, pixelsOver: 9e4 } } }) }), live());
    ok("another picture is a finding that names the way and the count, and the row stays ok", p.ok && p.findings.length === 1 && /full: `generic` did not draw the picture `point` drew: 90000 of 1000000/.test(p.findings[0]), p.findings[0]);
    ok("repeats that come cheap are a finding", W.rowOf(base, good({ full: view({ twice: { ...view().twice, packed: 44 } }) }), live()).findings.some((f) => /doubling the draws of `packed` cost 1.1 times/.test(f)));
    const lost = W.rowOf(base, good(), live({ lost: "Device was destroyed.", frames: 7, snapshot: null, ms: [] }));
    ok("a lost device is a finding with the frame it went at, and the times are kept", lost.ok && !lost.live.alive && /device lost after 7 frames: Device was destroyed/.test(lost.findings[0]) && lost.views.full.ways.packed.ms === 20, lost.findings[0]);
    ok("so are no frames for a minute, a blank picture, one flat colour, an error on the page, and a browser that died", [live({ stuck: true, snapshot: null }), live({ snapshot: { litShare: 0.01, colours: 9000 } }), live({ snapshot: { litShare: 0.6, colours: 3 } }), live({ error: "waited 60 s" }), { ok: false, reason: "browser has been closed" }, null].every((l) => { const x = W.rowOf(base, good(), l); return x.ok && !x.live.alive && x.findings.length === 1; }));
    ok("a page that fell back to JavaScript is a finding", W.rowOf(base, good(), live({ status: "Decoded 2048x2048: JavaScript, 9 ms" })).findings.some((f) => /in JavaScript, not on the GPU/.test(f)));
    ok("no usable measurement fails the row: a GPU error, a zero time, a NaN, a sphere that covers nothing, a sphere drawn inside out, an error in the page, a skipped browser, no answer", [good(undefined, ["bad"]), good({ full: view({ ms: { ...view().ms, packed: [9, 0, 1, 1, 1, 1, 1] } }) }), good({ full: view({ ms: { ...view().ms, flat: [9, NaN, 1] } }) }), good({ full: view({ covered: 0 }) }), good({ full: view({ centre: [75, 80, 87] }) }),
        { ok: true, result: { error: "tsnc: bad magic" } }, { ok: false, skipped: true, reason: "no playwright" }, null].every((b) => { const x = W.rowOf(base, b, live()); return !x.ok && x.problems.length >= 1; }));
    ok("a zero in the dropped first round does not matter", W.rowOf(base, good({ full: view({ ms: { ...view().ms, flat: [0, 1, 1, 1] } }) }), live()).ok);
});

await section("3. summarise", async () => {
    const scaled = (k) => good({ full: view({ ms: Object.fromEntries(WAYS.map((w) => [w, [1, k * MS[w], k * MS[w]]])), twice: Object.fromEntries(WAYS.map((w) => [w, 2 * k * MS[w]])) }) });
    const bad = W.rowOf({ preset: "low", set: "bad" }, null, null), wrong = W.rowOf({ preset: "high", set: "w" }, good({ full: view({ same: { ...view().same, packed: { maxDiff: 9, pixelsOver1: 9e5, pixelsOver: 9e5 } } }) }), live({ lost: "gone" }));
    const s = W.summarise([W.rowOf({ preset: "low", set: "a" }, scaled(1), live()), W.rowOf({ preset: "low", set: "b" }, scaled(3), live()), bad, wrong]), v = s.byPreset.low.views.full;
    ok("counts: four bundles, three measured, the live sphere held on two", s.bundles === 4 && s.ok === 3 && s.liveAlive === 2 && s.byPreset.low.bundles === 3 && s.byPreset.low.ok === 2);
    ok("each way's median over the measured bundles, and what it costs over ordinary textures read once", v.packed.ms === 40 && v.point.ms === 4 && v.packed.overPointMs === 36 && v.generic.ms === 160, J(v.packed));
    ok("the share of a 60 fps frame: 40 ms is 2.4 of them", v.packed.shareOf60fps === 2.4 && Math.abs(W.FRAME_60_MS - 16.6667) < 0.001);
    ok("a way that drew another picture on any bundle is not usable, and the others are", s.byPreset.high.views.full.packed.usable === false && s.byPreset.high.views.full.generic.usable === true && v.packed.usable === true);
    ok("nothing measured summarises without throwing", J(W.summarise([bad]).byPreset.low.views) === "{}" && W.summarise([]).bundles === 0);
});

await section("4. runStudy with fake folders and a fake browser", async () => {
    const names = { "/c/low": ["low__photo__brick_wall_005.tsnc", "low__proc__metal.tsnc", "low__other.tsnc"], "/c/high": ["high__photo__brick_wall_005.tsnc", "high__proc__metal.tsnc"] };
    const mk = (times = () => good(), lv = () => live({ jpeg: "abc" }), extra = {}) => { const store = {}, calls = [], said = []; return { store, calls, said, io: { list: (d) => names[d] || null, read: (p) => Buffer.from(p), exists: (p) => p in store, readJson: (p) => JSON.parse(store[p]), write: (p, t) => { store[p] = t; }, mkdir: () => {}, say: (x) => said.push(x),
        browse: async (o) => { const isLive = o.script === W.LIVE_SCRIPT; calls.push({ ...o, isLive }); return isLive ? lv(o) : times(o); }, ...extra } }; };
    const env = { sources: [{ preset: "low", dir: "/c/low" }, { preset: "high", dir: "/c/high" }], sets: W.SETS, settings: W.SETTINGS, cache: "/cache", limit: 0 };
    const a = mk(), r = await W.runStudy(env, a.io), t = a.calls.filter((c) => !c.isLive), l = a.calls.filter((c) => c.isLive);
    ok("four bundles, the two registered sets at two presets and no other; each gets one browser for the times and one for the live page", r.ok && r.rows.length === 4 && t.length === 4 && l.length === 4 && J(W.SETS) === J(["photo__brick_wall_005", "proc__metal"]) && r.adapter.vendor === "nvidia", J(r.problems));
    ok("the page is handed what was registered: the 2048 set, 1920x1080, two views, seven rounds, passes of 50 ms and at most 64 draws, within 2 levels", [t[0].args].every((x) => x.N === 2048 && x.W === 1920 && x.H === 1080 && J(x.views) === J({ object: 3.2, full: 1.4 }) && x.rounds === 7 && x.targetMs === 50 && x.maxTimes === 64 && x.sameWithin === 2) && l[0].args.demoSize === 2048 && l[0].args.spin === 120 && t[0].args.b64 === l[0].args.b64 && t[0].timeoutMs === W.PAGE_TIMEOUT_MS);
    ok("only the first bundle brings a picture back", l[0].args.picture === true && l.slice(1).every((x) => x.args.picture === false));
    ok("a line is said as each bundle starts, at its times, and at its end", a.said.length === 12 && /running \(1 of 4\)/.test(a.said[0]) && /now the live sphere/.test(a.said[1]) && /: done$/.test(a.said[2]), J(a.said.slice(0, 3)));
    a.calls.length = 0; const again = await W.runStudy(env, a.io);
    ok("a second attempt keeps all four and launches nothing", again.ok && again.rows.every((x) => x.resumed) && a.calls.length === 0 && Object.keys(a.store).length === 4);
    const other = await W.runStudy({ ...env, settings: { ...W.SETTINGS, W: 480, H: 270 } }, a.io);
    ok("but what was kept at another frame size is measured again, not reused", other.ok && other.rows.every((x) => !x.resumed && x.frame === "480x270") && a.calls.length === 8);
    const b = mk((o) => (Buffer.from(o.args.b64, "base64").toString().includes("low__proc") ? { ok: true, result: { error: "boom" } } : good())), rb = await W.runStudy(env, b.io);
    ok("a bundle without times fails the study by name, leaves no done file and does not start the live page", !rb.ok && rb.problems.some((p) => /^low__proc__metal: boom/.test(p)) && Object.keys(b.store).length === 3 && b.calls.filter((c) => c.isLive).length === 3, J(rb.problems));
    const c = mk(() => good(), () => ({ ok: false, reason: "Target page, context or browser has been closed" })), rc = await W.runStudy(env, c.io);
    ok("a live page that takes its browser down leaves the study ok, with the times and a finding on every bundle", rc.ok && rc.summary.liveAlive === 0 && rc.rows.every((x) => x.views.full && x.findings.some((f) => /has been closed/.test(f))) && Object.keys(c.store).length === 4);
    const none = await W.runStudy(env, mk(undefined, undefined, { list: () => null }).io), part = await W.runStudy(env, mk(undefined, undefined, { list: (d) => (d === "/c/low" ? names[d].slice(1) : names[d]) }).io);
    ok("no folder, and a missing bundle, are problems by name", !none.ok && none.problems.filter((p) => /no folder/.test(p)).length === 2 && !part.ok && part.problems.some((p) => /no low__photo__brick_wall_005\.tsnc/.test(p)));
    const sw = await W.runStudy(env, mk(() => ({ ...good(), software: true })).io), lim = await W.runStudy({ ...env, limit: 1 }, mk().io);
    ok("a software adapter is noted, and limit 1 runs one", sw.notes.some((n) => /SOFTWARE/.test(n)) && lim.rows.length === 1 && r.notes.length === 0);
    const tr = await W.runStudy({ ...env, settings: { ...W.SETTINGS, W: 480, H: 270 } }, mk().io);
    ok("another frame size is a trial, and the report says so", tr.ok && tr.notes.some((n) => /TRIAL at 480x270, not the registered 1920x1080/.test(n)));
});

console.log("5. both page scripts in a browser, on synthetic bundles");
{
    const why = webgpuSkipReason();
    if (why) skip("the page scripts", why);
    else await section("  (the browser rows)", async () => {
        const { PRESENT_ARGS } = await import("./presentArgs.mjs");
        const synth = (activation) => {
            let seed = 777; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
            const sizes = (w, h, nm) => Array.from({ length: nm }, (_, m) => Math.max(1, (Math.max(1, w >> m) + 3) >> 2) * Math.max(1, (Math.max(1, h >> m) + 3) >> 2) * 8), mat = (r, c, s) => Array.from({ length: r }, () => Array.from({ length: c }, () => (rnd() - 0.5) * s));
            const lat = (w, h, nm) => ({ width: w, height: h, mips: sizes(w, h, nm).map((n) => Uint8Array.from({ length: n }, () => Math.floor(rnd() * 256))) });
            const L = [[16, 12, 0.6, 0.3], [16, 16, 0.5, 0.3], [9, 16, 0.5, 0]].map(([w, h, s, b]) => ({ width: w, height: h, weightsColMajor: colMajor(mat(w, h, s)), bias: Array.from({ length: w }, () => (b ? rnd() * b : 0.5)) }));
            return Buffer.from(build({ layers: L, activation, latents: [lat(64, 64, 4), lat(64, 64, 4), lat(32, 32, 3), lat(32, 32, 3)] })).toString("base64");
        };
        const o = { engineRoot: ENG, timeoutMs: 100000, launchArgs: [...PRESENT_ARGS] }, args = { ...W.SETTINGS, N: 64, W: 320, H: 180, rounds: 3, warmMs: 1, targetMs: 5, maxTimes: 4, sameWithin: W.SAME_WITHIN };
        const [t0, t1, t2, lv, junk, junkLive] = await Promise.all([...[0, 1, 2].map((a) => runInEngineOrigin({ ...o, script: W.PAGE_SCRIPT, args: { ...args, b64: synth(a) } })), runInEngineOrigin({ ...o, script: W.LIVE_SCRIPT, args: { b64: synth(1), demoSize: 256, spin: 20, picture: true } }),
            ...[W.PAGE_SCRIPT, W.LIVE_SCRIPT].map((script) => runInEngineOrigin({ ...o, script, args: { ...args, b64: Buffer.alloc(2000, 65).toString("base64") } }))]);
        for (const [i, t] of [t0, t1, t2].entries()) {
            const row = W.rowOf(base, t, lv), what = ["relu", "SiLU", "GELU"][i];
            ok(`${what}: both views measured without a GPU error`, row.ok && Object.keys(row.views).length === 2 && row.activation === i, J(row.problems) + (t.reason || ""));
            const same = (n) => ["object", "full"].map((v) => { const x = row.views && row.views[v] && row.views[v].ways[n]; return x ? x.maxDiff : -1; });
            ok(`${what}: generic and packed draw the picture the decoded textures draw`, [...same("generic"), ...same("packed")].every((d) => d >= 0 && d <= W.SAME_WITHIN), `largest difference: generic ${same("generic")}, packed ${same("packed")}`);
            if (i === 0) {
                const d = t.result && t.result.views && t.result.views.full;
                ok("  and flat and trilinear do NOT, so the comparison can tell pictures apart", d && d.same.flat.maxDiff > 20 && d.same.trilinear.maxDiff > 20, d ? `flat ${d.same.flat.maxDiff}, trilinear ${d.same.trilinear.maxDiff}` : "");
                ok("  the full view covers every pixel, the object view some of them", row.views.full.share === 1 && row.views.object.share > 0.2 && row.views.object.share < 0.6, `${row.views.full.share} ${row.views.object.share}`);
            }
        }
        const twos = [t0, t1, t2].flatMap((t) => Object.values(W.rowOf(base, t, lv).views || {}).map((v) => v.ways.generic.doubling)).sort((a, b) => a - b);
        ok("twice the draws cost about twice the time (the middle of the six `generic` readings), so repeats do repeat", twos.length === 6 && (twos[2] + twos[3]) / 2 > 1.5, twos.join(", "));
        const row = W.rowOf(base, t1, lv);
        ok("the live page: decoded on the GPU though Decode was pressed at once, 20 frames on the visible canvas, the device kept, a lit picture", row.live.alive && row.live.frames === 20 && /GPU \(WGSL\)/.test(row.live.status || ""), J({ ...row.live, jpeg: undefined }).slice(0, 300));
        ok("and its picture came back as a JPEG", Buffer.from(row.live.jpeg || "", "base64").subarray(0, 2).toString("hex") === "ffd8");
        ok("a file that is not a bundle is an error from both, not a hang", junk.ok && /tsnc: bad magic/.test((junk.result || {}).error || "") && junkLive.ok && /^the page says: .*bad magic/.test((junkLive.result || {}).error || ""), J([junk.result, junkLive.result]).slice(0, 200));
    });
}

console.log("6. the command, the page and the registry");
{
    const read = (p) => fs.readFileSync(path.join(ENG, p), "utf8"), cmd = read("tools/ship/tsncSphereStudy.mjs"), page = read("tsnc-demo.html"), e = SJ.studyOf("tsnc-sphere");
    ok("the command has no exports, and asks for the hardware flags", !/^export /m.test(cmd) && /HARDWARE_ARGS/.test(cmd));
    ok("the demo page opens its device once and shares it (a second caller used to be told there was none)", /return opening \|\| \(opening = openDevice\(\)\)/.test(page) && (page.match(/openDevice\(\)/g) || []).length === 2);
    ok("the demo page draws the shared mesh and has none of its own", /const \{ vtx, idx \} = sphereMesh\(\);/.test(page) && !/idx\.push/.test(page));
    ok("the registry holds tsnc-sphere: a fly entry, one part, this command, render/tsnc-sphere.json", e && e.mode === "fly" && e.parts === 1 && J(e.argv(1, 1, "d", "C")) === J(["tools/ship/tsncSphereStudy.mjs", "--cache", "C"]) && J(e.produces) === J(["render/tsnc-sphere.json"]) && SJ.flyProblems(e).length === 0);
    const held = ["SETS", "SETTINGS", "FRAME_60_MS", "SAME_WITHIN", "SAME_SHARE", "PAGE_TIMEOUT_MS", "SOURCES", "PAGE_SCRIPT", "LIVE_SCRIPT", "viewOf", "rowOf", "summarise", "runStudy"];
    ok("this gate names every export of the library, and the library has no other", J(Object.keys(W).sort()) === J([...held].sort()), Object.keys(W).join(","));
}

console.log(fails ? `\n${fails} FAILED` : "\nall checks pass");
process.exitCode = fails ? 1 : 0;
