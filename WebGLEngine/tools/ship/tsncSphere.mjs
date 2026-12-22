// WebGLEngine/tools/ship/tsncSphere.mjs -- UNNUMBERED. Library behind the study `tsnc-sphere` (command tools/ship/tsncSphereStudy.mjs, gate tools/ship/tsncSphere-selfcheck.mjs).
// Registered in brain/TSNC_RIG_RUNSHEET.md before it was written. What does decoding a TSNC bundle INSIDE the material shader cost a frame, against ordinary textures (part 1, GPU timestamps, render/tsncMaterial.js), and does the
// live sphere of tsnc-demo.html keep its device on a real GPU (part 2, the real page in a frame)?
"use strict";
import path from "node:path";
import { bundleFiles, SOURCES } from "./tsncWebgpuDecode.mjs";
import { median } from "./tsncRig.mjs";
import { WAYS, SAME_TEXEL_WAYS } from "../../render/tsncMaterial.js";

export const SETS = Object.freeze(["photo__brick_wall_005", "proc__metal"]);
/** What one page run is asked for. `views`: the camera's distance from the sphere's centre. `targetMs`: how long a timed pass should last; `maxTimes`: the most draws in one. */
export const SETTINGS = Object.freeze({ N: 2048, W: 1920, H: 1080, views: Object.freeze({ object: 3.2, full: 1.4 }), rounds: 7, warmMs: 1500, targetMs: 50, maxTimes: 64, demoSize: 2048, spin: 120 });
export const FRAME_60_MS = 1000 / 60, SAME_WITHIN = 2, SAME_SHARE = 0.999, PAGE_TIMEOUT_MS = 300000;
export { SOURCES };

/** (The maps decoded at load come from `net: "loops"`, as in RESULT 12; decodeGpu's default has been the packed form since RESULT 13.) Part 1's page script, one bundle: args { b64, ...SETTINGS, sameWithin }. Only numbers come back. */
export const PAGE_SCRIPT = `async (a) => {
  const step = (s) => console.log("[swek-step] " + s);
  try {
    step("device");
    const T = await import("/render/tsncDecode.js"), G = await import("/render/tsncGpu.js"), M = await import("/render/tsncMaterial.js");
    if (!navigator.gpu) return { error: "no navigator.gpu" };
    const ad = await navigator.gpu.requestAdapter(); if (!ad) return { error: "no adapter" };
    for (const f of ["texture-compression-bc", "timestamp-query"]) if (!ad.features.has(f)) return { error: "adapter lacks " + f };
    const dev = await ad.requestDevice({ requiredFeatures: ["texture-compression-bc", "timestamp-query"] }), errs = []; let mine = false;
    dev.onuncapturederror = (e) => errs.push(e.error.message.slice(0, 200));
    dev.lost.then((i) => { if (!mine) errs.push("device lost: " + String(i.message).slice(0, 160)); });
    const bin = atob(a.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const b = T.parseTsnc(u8); if (b.images !== 3) return { error: "expected 3 images, the bundle has " + b.images };
    step("decode at load");
    const up = G.uploadBundle(dev, b), dec = await G.decodeGpu(dev, b, up, a.N, a.N, { net: "loops" }), scene = await M.makeScene(dev, b, up, dec.tex, a.N);
    const { W, H } = a, target = dev.createTexture({ size: [W, H], format: "rgba8unorm", usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC }), tv = target.createView();
    const qs = dev.createQuerySet({ type: "timestamp", count: 2 }), qb = dev.createBuffer({ size: 16, usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC }), qr = dev.createBuffer({ size: 16, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
    const timed = async (way, times) => {   // GPU milliseconds of one render pass that draws the sphere "times" times
      const enc = dev.createCommandEncoder(), pass = enc.beginRenderPass({ colorAttachments: [{ view: tv, loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 0] }], timestampWrites: { querySet: qs, beginningOfPassWriteIndex: 0, endOfPassWriteIndex: 1 } });
      scene.draw(pass, way, times); pass.end(); enc.resolveQuerySet(qs, 0, 2, qb, 0); enc.copyBufferToBuffer(qb, 0, qr, 0, 16); dev.queue.submit([enc.finish()]);
      await qr.mapAsync(GPUMapMode.READ); const t = new BigUint64Array(qr.getMappedRange().slice(0)); qr.unmap(); return Number(t[1] - t[0]) / 1e6; };
    const read = async () => {
      const bpr = Math.ceil(W * 4 / 256) * 256, rb = dev.createBuffer({ size: bpr * H, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), enc = dev.createCommandEncoder();
      enc.copyTextureToBuffer({ texture: target }, { buffer: rb, bytesPerRow: bpr }, [W, H]); dev.queue.submit([enc.finish()]); await rb.mapAsync(GPUMapMode.READ);
      const raw = new Uint8Array(rb.getMappedRange()), out = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) out.set(raw.subarray(y * bpr, y * bpr + W * 4), y * W * 4); rb.unmap(); rb.destroy(); return out; };
    const views = {};
    for (const [view, dist] of Object.entries(a.views)) {
      step("pictures " + view); scene.setView(dist, W / H);
      for (const t0 = performance.now(); performance.now() - t0 < a.warmMs;) await timed("generic", 1);   // a card that has been idle runs its first passes at a low clock
      const pic = {}; for (const w of M.WAYS) { await timed(w, 1); pic[w] = await read(); }
      let covered = 0; for (let i = 3; i < pic.point.length; i += 4) if (pic.point[i] === 255) covered++;
      const against = (x, y) => { let mx = 0, over1 = 0, over = 0; for (let i = 0; i < x.length; i += 4) { const d = Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2]), Math.abs(x[i + 3] - y[i + 3])); if (d > mx) mx = d; if (d > 1) over1++; if (d > a.sameWithin) over++; } return { maxDiff: mx, pixelsOver1: over1, pixelsOver: over }; };
      const same = {}; for (const w of M.WAYS) if (w !== "point") same[w] = against(pic[w], pic.point);
      const mid = (Math.floor(H / 2) * W + Math.floor(W / 2)) * 4, centre = [...pic.flat.subarray(mid, mid + 3)];   // the untextured sphere's middle pixel: lit if its near side is what was drawn
      step("times " + view);
      const times = {}, ms = {}; for (const w of M.WAYS) { const one = Math.min(await timed(w, 1), await timed(w, 1)); times[w] = one > 0 ? Math.min(a.maxTimes, Math.max(1, Math.round(a.targetMs / one))) : a.maxTimes; ms[w] = []; }
      for (let r = 0; r < a.rounds; r++) for (const w of M.WAYS) ms[w].push(await timed(w, times[w]));
      const twice = {}; for (const w of M.WAYS) twice[w] = await timed(w, times[w] * 2);
      views[view] = { covered, pixels: W * H, centre, same, times, ms, twice };
    }
    scene.destroy(); target.destroy(); dec.tex.forEach((x) => x.destroy()); up.destroy(); mine = true; dev.destroy();
    return { activation: b.activation, layers: b.layers.map((l) => [l.height, l.width]), views, errs };
  } catch (e) { return { error: String(e && e.stack || e).slice(0, 400) }; }
}`;

/**
 * Part 2's page script: the real tsnc-demo.html in a frame, given its file the way a person gives it. args { b64, demoSize, spin, picture }; one small JPEG of the sphere comes back when `picture` is set.
 * It has a browser launch of its own, so that a live canvas that takes the browser down cannot take part 1's times with it.
 */
export const LIVE_SCRIPT = `async (a) => {
  const step = (s) => console.log("[swek-step] " + s), live = { error: null };
  try {
    step("live page"); const bin = atob(a.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const fr = document.createElement("iframe"); fr.style.cssText = "width:1200px;height:900px;border:0"; fr.src = "/tsnc-demo.html"; const loaded = new Promise((r) => { fr.onload = r; }); document.body.append(fr); await loaded;
    const win = fr.contentWindow, doc = fr.contentDocument, wait = async (f, what, ms = 60000) => { const t = performance.now(); while (!f()) { if (doc.getElementById("status").classList.contains("err")) throw new Error("the page says: " + doc.getElementById("status").textContent.slice(0, 160)); if (performance.now() - t > ms) throw new Error("waited " + ms / 1000 + " s for " + what + "; the page says: " + doc.getElementById("status").textContent.slice(0, 160)); await new Promise((r) => setTimeout(r, 50)); } };
    await wait(() => win.tsncDemo, "the page's script");
    win.confirm = () => true;   // the page asks before a long JavaScript decode, and nobody is here to answer
    const dt = new win.DataTransfer(); dt.items.add(new win.File([u8], "bundle.tsnc")); const fi = doc.getElementById("fBundle"); fi.files = dt.files; fi.dispatchEvent(new win.Event("change"));
    await wait(() => !doc.getElementById("go").disabled, "the bundle to load");
    doc.getElementById("size").value = String(a.demoSize); doc.getElementById("go").click();
    await wait(() => doc.getElementById("go").disabled === false && /^Decoded/.test(doc.getElementById("status").textContent), "the decode", 120000);
    live.status = doc.getElementById("status").textContent.slice(0, 200); doc.getElementById("sphere").scrollIntoView(); step("live spin");
    const sp = await Promise.race([win.tsncDemo.spin(a.spin), new Promise((r) => setTimeout(() => r({ frames: null, lost: null, ms: [], stuck: true }), 60000))]);
    if (!sp) throw new Error("the page has no sphere: " + doc.getElementById("log").textContent.slice(-200));
    Object.assign(live, { frames: sp.frames, lost: sp.lost, stuck: !!sp.stuck, ms: sp.ms });
    if (!sp.lost && !sp.stuck) {
      step("live snapshot"); const s = await win.tsncDemo.snapshot(), seen = new Set(); let lit = 0; for (let i = 0; i < s.rgba.length; i += 4) { const v = s.rgba[i] + s.rgba[i + 1] + s.rgba[i + 2]; if (v > 60) lit++; seen.add((s.rgba[i] << 16) | (s.rgba[i + 1] << 8) | s.rgba[i + 2]); }
      live.snapshot = { width: s.width, height: s.height, litShare: lit / (s.width * s.height), colours: seen.size };
      if (a.picture) { const cv = new OffscreenCanvas(s.width, s.height); cv.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(s.rgba), s.width, s.height), 0, 0); const j = new Uint8Array(await (await cv.convertToBlob({ type: "image/jpeg", quality: 0.85 })).arrayBuffer()); let t = ""; for (const c of j) t += String.fromCharCode(c); live.jpeg = btoa(t); }
    }
    live.log = doc.getElementById("log").textContent.slice(-400);
  } catch (e) { live.error = String(e && e.message || e).slice(0, 300); }
  return live;
}`;

const r3 = (x) => Math.round(x * 1000) / 1000;

/** One view's figures: per way the median GPU ms of one frame (first round dropped), its range, ns per shaded pixel, what a doubled pass cost, and whether the picture is the one `point` drew. Pure. */
export function viewOf(v) {
    const out = { covered: v.covered, centre: v.centre, share: r3(v.covered / v.pixels), ways: {} };
    for (const w of WAYS) {
        const per = v.ms[w].slice(1).map((x) => x / v.times[w]), m = median(per), s = v.same[w];
        out.ways[w] = { ms: r3(m), minMs: r3(Math.min(...per)), maxMs: r3(Math.max(...per)), nsPerPixel: r3(m * 1e6 / v.covered), times: v.times[w], doubling: r3(v.twice[w] / (m * v.times[w])) };
        if (s && SAME_TEXEL_WAYS.includes(w)) Object.assign(out.ways[w], { maxDiff: s.maxDiff, pixelsOver1: s.pixelsOver1, pixelsOver: s.pixelsOver, samePicture: 1 - s.pixelsOver / v.covered >= SAME_SHARE });
    }
    return out;
}

/** One bundle's row from the two answers (part 1's `br`, part 2's `lv`). A picture that does not match, repeats that came cheap and a lost live sphere are FINDINGS; only a run that gave no usable measurement is a problem. Pure. */
export function rowOf(base, br, lv) {
    const row = { ...base, ok: false, problems: [], findings: [] };
    if (!br || !br.ok) { row.problems.push(br && br.skipped ? `browser skipped: ${br.reason}` : `browser did not run: ${br ? br.reason : "no answer"}`); return row; }
    const r = br.result;
    if (!r) { row.problems.push("the page returned nothing"); return row; }
    if (r.error) { row.problems.push(r.error); return row; }
    row.activation = r.activation; row.layers = r.layers; row.gpuErrors = r.errs; row.views = {};
    if (r.errs.length) row.problems.push(`${r.errs.length} GPU error(s): ${r.errs[0]}`);
    for (const [view, v] of Object.entries(r.views)) {
        if (!(v.covered > 0)) { row.problems.push(`${view}: the sphere covers no pixel`); continue; }
        if (!(Math.min(...v.centre) > 110)) { row.problems.push(`${view}: the plain sphere's middle is ${v.centre.join(",")}, not lit: its near side is not what was drawn`); continue; }
        const bad = WAYS.filter((w) => !v.ms[w] || v.ms[w].length < 2 || !v.ms[w].slice(1).every((x) => x > 0 && Number.isFinite(x)));
        if (bad.length) { row.problems.push(`${view}: no positive GPU time for ${bad.join(", ")}`); continue; }
        const o = row.views[view] = viewOf(v);
        for (const w of WAYS) {
            const x = o.ways[w];
            if (x.samePicture === false) row.findings.push(`${view}: \`${w}\` did not draw the picture \`point\` drew: ${x.pixelsOver} of ${v.covered} pixels differ by more than ${SAME_WITHIN} (largest ${x.maxDiff}), so its time is not used for the answer`);
            if (x.doubling < 1.6 || x.doubling > 2.4) row.findings.push(`${view}: doubling the draws of \`${w}\` cost ${x.doubling} times, not 2, so its time per frame is doubtful`);
        }
    }
    const l = lv && lv.ok && lv.result ? lv.result : { error: `the browser gave no answer: ${lv ? lv.reason || "nothing came back" : "not run"}` };
    row.live = { status: l.status || null, error: l.error || null, frames: l.frames ?? null, lost: l.lost || null, stuck: !!l.stuck, medianIntervalMs: l.ms && l.ms.length ? r3(median(l.ms)) : null, longestIntervalMs: l.ms && l.ms.length ? r3(Math.max(...l.ms)) : null, snapshot: l.snapshot || null, log: l.log || null };
    if (l.jpeg) row.live.jpeg = l.jpeg;
    if (/JavaScript/.test(row.live.status || "")) row.findings.push(`the live page decoded in JavaScript, not on the GPU: ${row.live.status}`);
    row.live.alive = !l.error && !l.lost && !l.stuck && !!l.snapshot && l.snapshot.litShare > 0.05 && l.snapshot.colours > 100;
    if (!row.live.alive) row.findings.push(`the live sphere did not hold: ${l.error || (l.lost ? "device lost after " + l.frames + " frames: " + l.lost : l.stuck ? "no frames within a minute" : "its picture is blank or nearly so")}`);
    row.ok = row.problems.length === 0;
    return row;
}

/** Per preset and view: each way's median ms over the ok bundles, its cost over `point`, whether every bundle drew the same picture, and whether that way leaves a 60 fps frame anything. Pure. */
export function summarise(rows) {
    const good = rows.filter((r) => r.ok), by = {};
    for (const p of [...new Set(rows.map((r) => r.preset))]) {
        const rs = good.filter((r) => r.preset === p), o = { bundles: rows.filter((r) => r.preset === p).length, ok: rs.length, views: {} };
        for (const view of rs.length ? Object.keys(rs[0].views) : []) {
            const at = (w, k) => median(rs.map((r) => r.views[view].ways[w][k])), v = o.views[view] = {};
            for (const w of WAYS) {
                const usable = rs.every((r) => r.views[view].ways[w].samePicture !== false);
                v[w] = { ms: r3(at(w, "ms")), nsPerPixel: r3(at(w, "nsPerPixel")), overPointMs: r3(at(w, "ms") - at("point", "ms")), usable, shareOf60fps: r3(at(w, "ms") / FRAME_60_MS) };
            }
        }
        by[p] = o;
    }
    return { bundles: rows.length, ok: good.length, liveAlive: good.filter((r) => r.live.alive).length, byPreset: by };
}

/**
 * env = { sources: [{ preset, dir }], sets, settings, cache, limit }; io as in tsncWebgpuDecode.mjs, plus an optional say(line). A bundle with a done file is not run again; a failed one leaves none.
 * The first bundle run also brings back a picture of the live sphere.
 */
export async function runStudy(env, io) {
    const report = { study: "tsnc-sphere", ok: false, settings: env.settings, rows: [], problems: [], notes: [], summary: null, adapter: null, software: null }, say = io.say || (() => {}), frame = `${env.settings.W}x${env.settings.H}`;
    io.mkdir(env.cache);
    let todo = [];
    for (const s of env.sources) {
        const names = io.list(s.dir);
        if (!names) { report.problems.push(`no folder ${s.dir}`); continue; }
        const f = bundleFiles(names, s.preset, s.dir);
        for (const set of env.sets) { const x = f.find((y) => y.set === set); if (x) todo.push(x); else report.problems.push(`no ${s.preset}__${set}.tsnc in ${s.dir}`); }
    }
    if (env.limit > 0) todo = todo.slice(0, env.limit);
    for (const [i, t] of todo.entries()) {
        const name = `${t.preset}__${t.set}`, donePath = path.join(env.cache, `${name}.done.json`);
        const old = io.exists(donePath) ? io.readJson(donePath) : null;
        if (old && old.frame === frame) { report.rows.push({ ...old, resumed: true }); say(`${name}: kept from an earlier attempt`); continue; }   // a trial at another frame size is not this run's result
        say(`${name}: running (${i + 1} of ${todo.length})`);
        const b64 = Buffer.from(io.read(t.file)).toString("base64"), br = await io.browse({ script: PAGE_SCRIPT, args: { b64, ...env.settings, sameWithin: SAME_WITHIN }, timeoutMs: PAGE_TIMEOUT_MS });
        const timedOk = !!(br && br.ok && br.result && !br.result.error);
        if (timedOk) say(`${name}: times taken, now the live sphere`);
        const lv = timedOk ? await io.browse({ script: LIVE_SCRIPT, args: { b64, demoSize: env.settings.demoSize, spin: env.settings.spin, picture: i === 0 }, timeoutMs: PAGE_TIMEOUT_MS }) : null;
        if (br && br.adapter) { report.adapter = br.adapter; report.software = br.software; }
        const row = rowOf({ preset: t.preset, set: t.set, frame }, br, lv);
        const pe = [...((br && br.pageErrors) || []), ...((lv && lv.pageErrors) || [])]; if (pe.length) row.pageErrors = pe.slice(0, 6);
        if (row.ok) io.write(donePath, JSON.stringify(row));
        say(`${name}: ${row.ok ? "done" : "FAILED: " + row.problems.join("; ")}`);
        report.rows.push(row);
    }
    report.summary = summarise(report.rows);
    if (report.rows.length === 0 && report.problems.length === 0) report.problems.push("no bundles were found");
    for (const r of report.rows) if (!r.ok) report.problems.push(`${r.preset}__${r.set}: ${r.problems.join("; ")}`);
    if (env.settings.W !== SETTINGS.W || env.settings.H !== SETTINGS.H) report.notes.push(`a TRIAL at ${env.settings.W}x${env.settings.H}, not the registered ${SETTINGS.W}x${SETTINGS.H}`);
    if (report.software === true) report.notes.push("the adapter is a SOFTWARE rasteriser: the times are not GPU times");
    report.ok = report.problems.length === 0;
    return report;
}
