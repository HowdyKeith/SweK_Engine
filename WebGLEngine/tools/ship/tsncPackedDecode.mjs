// WebGLEngine/tools/ship/tsncPackedDecode.mjs -- UNNUMBERED. Library behind the study `tsnc-packed-decode` (command tools/ship/tsncPackedStudy.mjs, gate tools/ship/tsncPackedDecode-selfcheck.mjs).
// Registered in brain/TSNC_RIG_RUNSHEET.md before it was written. render/tsncGpu.js decodes a TSNC bundle once into ordinary textures with one of two forms of the same network: does "packed" give the images "loops" gives, and
// what does each cost, in the pass and in compiling its shader? Pure logic here; the browser, the files and the clock come in as `io`.
"use strict";
import path from "node:path";
import { bundleFiles, SOURCES } from "./tsncWebgpuDecode.mjs";
import { median } from "./tsncRig.mjs";
import { NETS } from "../../render/tsncGpu.js";

/** The passes that are timed: the two decoders, and `swapped`, which is `packed` with the other preset's activation. Its images are wrong and nobody looks at them. */
export const PASSES = Object.freeze([...NETS, "swapped"]);
/** What one page run is asked for. `targetMs`: how long a timed pass should last; `maxTimes`: the most draws in one. */
export const SETTINGS = Object.freeze({ sizes: Object.freeze([512, 1024, 2048]), cpuN: 512, rounds: 7, wallRuns: 6, compiles: 3, warmMs: 1500, targetMs: 50, maxTimes: 256 });
/** The images are the same when no more than SAME_MISS of an image's values are off by more than one level and none by more than SAME_WORST. Both decoders must be within CPU_WORST of decodeCpu, or the bundle measured nothing. */
export const SAME_MISS = 0.001, SAME_WORST = 3, CPU_WORST = 16;
/** RESULT 9's wall time of the loops at 2048 (ms), which this run's loops are held to within WALL_WITHIN; and how many bundles the rule needs. */
export const RESULT9_WALL = Object.freeze({ low: 54.6, high: 162.9 }), WALL_WITHIN = 0.1, BUNDLES = 18, PAGE_TIMEOUT_MS = 300000;
export { SOURCES };

/** The page's script, one bundle: args { b64, ...SETTINGS }. Only numbers come back. */
export const PAGE_SCRIPT = `async (a) => {
  const step = (s) => console.log("[swek-step] " + s);
  try {
    step("device");
    const T = await import("/render/tsncDecode.js"), G = await import("/render/tsncGpu.js");
    if (!navigator.gpu) return { error: "no navigator.gpu" };
    const ad = await navigator.gpu.requestAdapter(); if (!ad) return { error: "no adapter" };
    for (const f of ["texture-compression-bc", "timestamp-query"]) if (!ad.features.has(f)) return { error: "adapter lacks " + f };
    const dev = await ad.requestDevice({ requiredFeatures: ["texture-compression-bc", "timestamp-query"] }), errs = []; let mine = false;
    dev.onuncapturederror = (e) => errs.push(e.error.message.slice(0, 200));
    dev.lost.then((i) => { if (!mine) errs.push("device lost: " + String(i.message).slice(0, 160)); });
    const bin = atob(a.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const b = T.parseTsnc(u8), up = G.uploadBundle(dev, b), drained = () => dev.queue.onSubmittedWorkDone();
    const off = (x, y) => { let maxDiff = 0, differ = 0, over1 = 0; for (let i = 0; i < x.length; i++) { if ((i & 3) === 3) continue; const d = Math.abs(x[i] - y[i]); if (d > maxDiff) maxDiff = d; if (d > 0) differ++; if (d > 1) over1++; } return { maxDiff, differ, over1 }; };
    const images = async (N, net) => { const r = await G.decodeGpu(dev, b, up, N, N, { net }), out = []; for (const t of r.tex) { out.push(await G.readTexture(dev, t, N)); t.destroy(); } return out; };

    step("images"); const same = {}, cpu = {}, ref = T.decodeCpu(b, a.cpuN);
    for (const N of [...new Set([a.cpuN, ...a.sizes])]) {
      const pic = {}; for (const net of G.NETS) pic[net] = await images(N, net);
      if (a.sizes.includes(N)) same[N] = pic.packed.map((x, k) => off(x, pic.loops[k]));
      if (N === a.cpuN) for (const net of G.NETS) cpu[net] = pic[net].map((x, k) => off(x, ref[k]));
    }

    const big = Math.max(...a.sizes), targets = (N) => Array.from({ length: b.images }, () => dev.createTexture({ size: [N, N], format: "rgba8unorm", usage: GPUTextureUsage.RENDER_ATTACHMENT }));
    const qs = dev.createQuerySet({ type: "timestamp", count: 2 }), qb = dev.createBuffer({ size: 16, usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC }), qr = dev.createBuffer({ size: 16, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
    const timed = async (dec, tg, times) => {   // GPU milliseconds of one pass that decodes the whole set "times" times
      const enc = dev.createCommandEncoder(), pass = enc.beginRenderPass({ colorAttachments: tg.map((t) => ({ view: t.createView(), loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 0] })), timestampWrites: { querySet: qs, beginningOfPassWriteIndex: 0, endOfPassWriteIndex: 1 } });
      dec.draw(pass, times); pass.end(); enc.resolveQuerySet(qs, 0, 2, qb, 0); enc.copyBufferToBuffer(qb, 0, qr, 0, 16); dev.queue.submit([enc.finish()]);
      await qr.mapAsync(GPUMapMode.READ); const t = new BigUint64Array(qr.getMappedRange().slice(0)); qr.unmap(); return Number(t[1] - t[0]) / 1e6; };
    const other = { ...b, activation: b.activation === 0 ? 1 : 0 };
    const decoder = (p, N) => (p === "swapped" ? G.makeDecoder(dev, other, up, N, N, { net: "packed" }) : G.makeDecoder(dev, b, up, N, N, { net: p }));

    step("compile"); const compile = {}, tb = targets(big), warm = await decoder("loops", big);
    for (const t0 = performance.now(); performance.now() - t0 < a.warmMs;) await timed(warm, tb, 1);   // a card that has been idle runs its first passes at a low clock
    warm.destroy();
    for (const net of G.NETS) compile[net] = [];
    for (let i = 0; i < a.compiles; i++) for (const net of G.NETS) {   // a constant nobody has compiled before, on a pixel that does not exist, so that no cache holds this shader
      const text = G.decoderWgsl(b, big, big, net), code = text.replace("  return r;", "  if (X == 1000000u) { r.o0.x = " + (0.1 + 0.8 * Math.random()).toFixed(7) + "; }\\n  return r;");
      if (code === text) return { error: "the " + net + " text has no return to mark" };
      await drained(); const dec = await G.makeDecoder(dev, b, up, big, big, { net, code }), enc = dev.createCommandEncoder(), pass = enc.beginRenderPass({ colorAttachments: tb.map((t) => ({ view: t.createView(), loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 0] })) });
      dec.draw(pass); pass.end(); const t0 = performance.now(); dev.queue.submit([enc.finish()]); await drained(); compile[net].push({ ms: dec.compileMs, firstPassMs: performance.now() - t0 }); dec.destroy();
    }
    tb.forEach((t) => t.destroy());

    step("wall"); const wall = {}; for (const net of G.NETS) wall[net] = [];
    for (let i = 0; i < a.wallRuns; i++) for (const net of G.NETS) { await drained(); const r = await G.decodeGpu(dev, b, up, big, big, { net }); wall[net].push(r.ms); r.tex.forEach((t) => t.destroy()); }

    const sizes = {};
    for (const N of a.sizes) {
      step("times " + N); const tg = targets(N), decs = {}, times = {}, ms = {}, twice = {};
      for (const p of a.passes) { const d = decs[p] = await decoder(p, N), one = Math.min(await timed(d, tg, 1), await timed(d, tg, 1)); times[p] = one > 0 ? Math.min(a.maxTimes, Math.max(1, Math.round(a.targetMs / one))) : a.maxTimes; ms[p] = []; }
      for (let r = 0; r < a.rounds; r++) for (const p of a.passes) ms[p].push(await timed(decs[p], tg, times[p]));
      for (const p of a.passes) { twice[p] = await timed(decs[p], tg, times[p] * 2); decs[p].destroy(); }
      tg.forEach((t) => t.destroy()); sizes[N] = { times, ms, twice };
    }
    up.destroy(); mine = true; dev.destroy();
    return { activation: b.activation, layers: b.layers.map((l) => [l.height, l.width]), latents: b.latents.map((l) => l.width), images: b.images, same, cpu, compile, wall, sizes, errs };
  } catch (e) { return { error: String(e && e.stack || e).slice(0, 400) }; }
}`;

const r3 = (x) => Math.round(x * 1000) / 1000, positive = (l, n) => Array.isArray(l) && l.length >= n && l.every((x) => x > 0 && Number.isFinite(x));

/** One size's figures: per pass the median GPU ms of one decode (first round dropped), its range, ns per pixel, the draws in a pass and what a doubled pass cost. Pure. */
export function sizeOf(N, v) {
    return Object.fromEntries(PASSES.map((p) => {
        const per = v.ms[p].slice(1).map((x) => x / v.times[p]), m = median(per);
        return [p, { ms: r3(m), minMs: r3(Math.min(...per)), maxMs: r3(Math.max(...per)), nsPerPixel: r3(m * 1e6 / (N * N)), times: v.times[p], doubling: r3(v.twice[p] / (m * v.times[p])) }];
    }));
}

/** One bundle's row from the page's answer. Images that differ and repeats that came cheap are FINDINGS; only a run that measured nothing usable is a problem. Pure. */
export function rowOf(base, br) {
    const row = { ...base, ok: false, problems: [], findings: [] };
    if (!br || !br.ok) { row.problems.push(br && br.skipped ? `browser skipped: ${br.reason}` : `browser did not run: ${br ? br.reason : "no answer"}`); return row; }
    const r = br.result;
    if (!r) { row.problems.push("the page returned nothing"); return row; }
    if (r.error) { row.problems.push(r.error); return row; }
    Object.assign(row, { activation: r.activation, layers: r.layers, latents: r.latents, cpu: r.cpu, same: r.same, gpuErrors: r.errs });
    if (r.errs.length) row.problems.push(`${r.errs.length} GPU error(s): ${r.errs[0]}`);
    for (const net of NETS) { const w = Math.max(...r.cpu[net].map((x) => x.maxDiff)); if (!(w <= CPU_WORST)) row.problems.push(`\`${net}\` is ${w} levels from decodeCpu: it did not decode this bundle`); }
    row.imagesHeld = true;
    for (const [N, list] of Object.entries(r.same)) list.forEach((x, k) => {
        const values = N * N * 3;
        if (x.over1 <= values * SAME_MISS && x.maxDiff <= SAME_WORST) return;
        row.imagesHeld = false; row.findings.push(`image ${k} at ${N}: \`packed\` is not \`loops\`: ${x.over1} of ${values} values differ by more than 1 (largest ${x.maxDiff})`);
    });
    row.compile = {}; row.wallMs = {}; row.sizes = {};
    for (const net of NETS) {
        const c = r.compile[net].map((x) => x.ms), w = r.wall[net].slice(1);
        if (!positive(c, 1) || !positive(w, 1)) { row.problems.push(`no compile or wall time for \`${net}\``); continue; }
        row.compile[net] = { ms: r3(median(c)), runs: c.map(r3), firstPassMs: r3(median(r.compile[net].map((x) => x.firstPassMs))) }; row.wallMs[net] = r3(median(w));
    }
    for (const [N, v] of Object.entries(r.sizes)) {
        const bad = PASSES.filter((p) => !v.ms[p] || !positive(v.ms[p].slice(1), 1));
        if (bad.length) { row.problems.push(`${N}: no positive GPU time for ${bad.join(", ")}`); continue; }
        const o = row.sizes[N] = sizeOf(N, v);
        for (const p of PASSES) if (o[p].doubling < 1.6 || o[p].doubling > 2.4) row.findings.push(`${N}: doubling the draws of \`${p}\` cost ${o[p].doubling} times, not 2, so its time is doubtful`);
    }
    row.ok = row.problems.length === 0;
    return row;
}

/**
 * Per preset, medians over the ok bundles: each pass's ms and ns per pixel at each size, how many times faster `packed` is, compile and wall times, what loading 1 and 30 sets of one shape costs (one compile, a pass each), and
 * what the activation costs. And the registered RULE: `packed` becomes the default when its images held on all 18 bundles and its pass at the largest size is at most half of `loops`' at both presets. Pure.
 */
export function summarise(rows) {
    const good = rows.filter((r) => r.ok), by = {}, findings = [];
    for (const p of [...new Set(rows.map((r) => r.preset))]) {
        const rs = good.filter((r) => r.preset === p), o = by[p] = { bundles: rows.filter((r) => r.preset === p).length, ok: rs.length, imagesHeld: rs.filter((r) => r.imagesHeld).length };
        if (!rs.length) continue;
        const med = (f) => r3(median(rs.map(f))), each = (l, f) => Object.fromEntries(l.map((x) => [x, f(x)])), Ns = Object.keys(rs[0].sizes), big = String(Math.max(...Ns.map(Number)));
        o.worstDiff = Math.max(...rs.flatMap((r) => Object.values(r.same).flat().map((x) => x.maxDiff)));
        o.sizes = each(Ns, (N) => ({ ...each(PASSES, (q) => ({ ms: med((r) => r.sizes[N][q].ms), nsPerPixel: med((r) => r.sizes[N][q].nsPerPixel) })), faster: med((r) => r.sizes[N].loops.ms / r.sizes[N].packed.ms) }));
        o.compileMs = each(NETS, (n) => med((r) => r.compile[n].ms)); o.wallMs = each(NETS, (n) => med((r) => r.wallMs[n]));
        o.loadMs = each([1, 30], (k) => each(NETS, (n) => r3(o.compileMs[n] + k * o.sizes[big][n].ms)));
        const act = rs[0].activation === 0 ? "ReLU" : "SiLU", b = o.sizes[big];
        o.activation = { own: act, ownMs: b.packed.ms, other: act === "ReLU" ? "SiLU" : "ReLU", otherMs: b.swapped.ms };
        const was = RESULT9_WALL[p];
        if (was && big === "2048" && Math.abs(o.wallMs.loops / was - 1) > WALL_WITHIN) findings.push(`${p}: \`loops\` took ${o.wallMs.loops} ms of wall time at 2048 and ${was} in RESULT 9, more than ${WALL_WITHIN * 100}% apart`);
        o.half = b.packed.ms * 2 <= b.loops.ms;
    }
    const held = good.filter((r) => r.imagesHeld).length, half = ["low", "high"].every((p) => by[p] && by[p].half === true);
    return { bundles: rows.length, ok: good.length, byPreset: by, findings, rule: { imagesHeld: held, needed: BUNDLES, halfAtBoth: half, adopt: held === BUNDLES && rows.length === BUNDLES && half } };
}

/** env = { sources: [{ preset, dir }], settings, cache, limit }; io as in tsncWebgpuDecode.mjs, plus an optional say(line). A bundle with a done file from the same settings is not run again; a failed one leaves none. */
export async function runStudy(env, io) {
    const report = { study: "tsnc-packed-decode", ok: false, settings: env.settings, rows: [], problems: [], notes: [], summary: null, adapter: null, software: null }, say = io.say || (() => {}), asked = JSON.stringify(env.settings);
    io.mkdir(env.cache);
    let todo = [];
    for (const s of env.sources) {
        const names = io.list(s.dir);
        if (!names) { report.problems.push(`no folder ${s.dir}`); continue; }
        const f = bundleFiles(names, s.preset, s.dir);
        if (!f.length) report.problems.push(`no ${s.preset}__*.tsnc in ${s.dir}`);
        todo = todo.concat(f);
    }
    if (env.limit > 0) todo = todo.slice(0, env.limit);
    for (const [i, t] of todo.entries()) {
        const name = `${t.preset}__${t.set}`, donePath = path.join(env.cache, `${name}.done.json`), old = io.exists(donePath) ? io.readJson(donePath) : null;
        if (old && old.asked === asked) { report.rows.push({ ...old, resumed: true }); say(`${name}: kept from an earlier attempt`); continue; }   // a trial at other sizes is not this run's result
        say(`${name}: running (${i + 1} of ${todo.length})`);
        const br = await io.browse({ script: PAGE_SCRIPT, args: { b64: Buffer.from(io.read(t.file)).toString("base64"), ...env.settings, passes: [...PASSES] }, timeoutMs: PAGE_TIMEOUT_MS });
        if (br && br.adapter) { report.adapter = br.adapter; report.software = br.software; }
        const row = rowOf({ preset: t.preset, set: t.set, asked }, br);
        if (br && br.pageErrors && br.pageErrors.length) row.pageErrors = br.pageErrors.slice(0, 3);
        if (row.ok) io.write(donePath, JSON.stringify(row));
        say(`${name}: ${row.ok ? "done" : "FAILED: " + row.problems.join("; ")}`);
        report.rows.push(row);
    }
    report.summary = summarise(report.rows);
    if (report.rows.length === 0 && report.problems.length === 0) report.problems.push("no bundles were found");
    for (const r of report.rows) if (!r.ok) report.problems.push(`${r.preset}__${r.set}: ${r.problems.join("; ")}`);
    if (asked !== JSON.stringify(SETTINGS)) report.notes.push(`a TRIAL at sizes ${env.settings.sizes.join(", ")}, not the registered settings`);
    if (report.software === true) report.notes.push("the adapter is a SOFTWARE rasteriser: the images are still meaningful, the times are not GPU times");
    report.ok = report.problems.length === 0;
    return report;
}
