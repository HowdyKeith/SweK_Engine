#!/usr/bin/env node
// WebGLEngine/render/temporalLive-selfcheck.mjs -- path-tracer.html's temporal view (render/temporalLive.mjs, backlog
// fsr4-temporal-page, section 163): the live chain held to round 70's own example, the orbit and the sliding window, the
// worker's state machine, and the page's wiring.
//
// SABOTAGED, each restored byte-identical: L1 a window of 7 -> 1 red; L2 every frame's jitter phase 0, L3 the guides from the oldest
// eye, L4 the newest frame's EASU left jittered -> 2 red each; L5 the page's U_T image without the light composite -> 1 red.
// ROUND 97 (section 215), 2026-12-18, each restored byte-identical: P13 the net-name refusal gone, P14 U_TH not marked selected -> 1 red each; P8 the
//   worker always fetching U_TH, P9 the page's label always U_TH, P10 U_TN's file round 95's U_TB, P11 the canvas not naming the net, P12 the page not
//   telling the worker which net -> 2 red each.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imp = (p) => import(pathToFileURL(path.join(ENG, p)).href);
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const t0 = Date.now();
const L = await imp("render/temporalLive.mjs"), T = await imp("render/learnedUpscaleTemporal.mjs"), D = await imp("render/denoiseScenes.mjs");
const { decodeNet } = await imp("render/denoiseDevice.mjs"), { cameraPath, FRAMES } = await imp("render/denoiseTemporal.mjs"), TU = await imp("render/denoiseTemporalUpscale.mjs");
const { orbitEye } = await imp("render/frameGenLive.mjs");
const net = decodeNet(JSON.parse(fs.readFileSync(path.join(ENG, "render", "denoise-net-r11.json"), "utf8")).net);
// section 172: the page runs round 72's U_TH; round 70's U_T is still held below, the network the page ran before
const trOf = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "render", f), "utf8")), candOf = (t) => decodeNet(t.runs.find((r) => r.seed === t.candidate).net);
const Ut = candOf(trOf("upscale-net-r70.json")), Uh = candOf(trOf("upscale-net-r72.json"));
const same = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

console.log("1. THE LIVE CHAIN IS ROUND 70's");
{
    const W = 32, S = D.makeScene("R", 990950), P = cameraPath(S), rs = TU.temporalUpscaleSeeds(990950);
    const frames = P.eyes.map((eye, f) => L.liveFrame(S, net, { eye, jitter: TU.JITTER[f], seed: rs.half[f], W, sppIn: 2 }));
    const ex = L.liveExample(S, frames, W), ref = T.temporalExample("R", 990950, net, { W, sppIn: 2, sppRef: 4 });
    ok("!! liveExample over round 70's own eight frames (its path, jitter and seeds) is temporalExample, bit for bit: U_T's 17 channels, Bt, B1, the light sources",
        same(ex.x, ref.x) && same(ex.bt, ref.bt) && same(ex.b1, ref.b1) && same(ex.cov, ref.cov) && same(ex.E, ref.E) && ex.W === W);
    ok("  ...so U_TH (and U_T before it) on the page's example is temporalChain on round 70's -- the networks the tests graded",
        same(T.temporalChain(Uh, ex), T.temporalChain(Uh, ref)) && same(T.temporalChain(Ut, ex), T.temporalChain(Ut, ref)) && T.isHalfT(Uh));
    let bad = null; try { L.liveExample(S, frames.slice(1), W); } catch (e) { bad = e.message; }
    ok("  an example from fewer than eight frames is refused", /an example is 8 frames/.test(bad || ""));
}

console.log("\n2. THE ORBIT AND THE WINDOW");
{
    const S = D.makeScene(L.LIVE_T.family, L.LIVE_T.seed), a = L.liveFrameSpec(S, 0), b = L.liveFrameSpec(S, 11);
    ok("  the defaults: 128 x 128 traced at 64 x 64, 4 samples, 2.5 degrees a frame (inside round 32's 1.5-4), a non-dataset scene, the shipped denoiser and round 72's U_TH (section 172)",
        L.LIVE_T.W === 128 && L.LIVE_T.sppIn === 4 && L.LIVE_T.stepDeg === 2.5 && !D.isDatasetSeed(L.LIVE_T.seed) && L.LIVE_T.net === "render/denoise-net-r11.json" && L.LIVE_T.ut === "render/upscale-net-r72.json");
    ok("  frame k: its eye k steps round the orbit, round 32's jitter k mod 8, its own render seed",
        a.eye.every((v, i) => v === S.eye[i]) && b.eye.every((v, i) => v === orbitEye(S, 11 * 2.5)[i]) && b.jitter === TU.JITTER[3] && b.seed === L.LIVE_T.seedBase + 11 && a.seed !== b.seed);
    const st = L.makeLiveState({ W: 16, sppIn: 1, net, ut: Uh }), out = [];
    for (let k = 0; k < 10; k++) out.push(L.liveStep(st, k, { cpuUT: k === 9 }));
    ok("!! the window: no example until eight frames, then one a frame from the last eight -- frame 9's from frames 2-9, their jitters the eight phases",
        out.slice(0, 7).every((r, i) => !r.ready && r.have === i + 1) && out[7].ready && out[9].ready && st.frames.length === 8 &&
        st.frames.every((f, i) => f.eye.every((v, j) => v === orbitEye(st.S, (i + 2) * 2.5)[j])) && new Set(st.frames.map((f) => f.shift.join())).size === 8);
    const re = L.liveExample(st.S, st.frames, 16);
    ok("  ...frame 9's example is liveExample over those frames, and with cpuUT its U_T is temporalChain on it; without, none",
        same(out[9].ex.x, re.x) && same(out[9].ut, T.temporalChain(Uh, re)) && out[8].ut === null && Number.isFinite(out[9].ms.ut));
    let bad = null; try { L.liveStep(st, 12); } catch (e) { bad = e.message; }
    ok("  frames out of order are refused", /come in order -- expected 10, got 12/.test(bad || ""));
}

console.log("\n3. THE PAGE");
{
    const html = fs.readFileSync(path.join(ENG, "path-tracer.html"), "utf8"), wk = fs.readFileSync(path.join(ENG, "render/temporalLive-worker.mjs"), "utf8");
    ok("!! path-tracer.html has the temporal view: the worker, U_TH on WebGPU through createDeviceTemporal with round 74's coalesced down pass, its image composited with the light sources, the three canvases",
        /new Worker\("\/render\/temporalLive-worker\.mjs", \{ type: "module" \}\)/.test(html) && /import \{ createDeviceTemporal, temporalDevice \} from "\/render\/learnedUpscaleTemporalGPU\.mjs"/.test(html) && /dev = ad && await temporalDevice\(ad, m\.W, m\.W, true\)/.test(html) &&
        /run\.gpu = await createDeviceTemporal\(dev, decodeNet\(m\.ut\), \{ H: m\.W, W: m\.W, down: "fast" \}\)/.test(html) && /compositeEmitters\(Float64Array\.from\(o\.y\), \{ cov: m\.cov, E: m\.E \}\)/.test(html) &&
        ["tlb1", "tlbt", "tlut"].every((id) => html.includes(`id="${id}"`)));
    ok("  ...the CPU fallback when the page has no WebGPU or the box is ticked, and a line naming where U_TH ran and its ms",
        // section 215 (round 97): the lines name the chosen net (run.label) -- this row read "U_TH on" and "U_TH in" literally until then
        /cpuUT: run\.cpu \|\| !navigator\.gpu/.test(html) && /\$\{run\.label\} on \$\{run\.where\}/.test(html) && /\$\{run\.label\} in \$\{utMs\.toFixed\(1\)\} ms on/.test(html) && /round 72's learned/.test(html) && html.includes('id="tlcpu"') &&
        /label: \$\("tlnet"\)\.value === "utn" \? "U_TN" : "U_TH"/.test(html));
    ok("  the worker: round 70's candidate from its committed file, the shipped denoiser, liveStep for each frame, its buffers transferred",
        // section 215 (round 97): the worker fetches the named net (liveUtFile), round 72's U_TH unless told otherwise -- this row read get(LIVE_T.ut) until then
        /tr\.runs\.find\(\(r\) => r\.seed === tr\.candidate\)\.net/.test(wk) && /get\(LIVE_T\.net\)/.test(wk) && /utFile = liveUtFile\(m\.utNet \?\? "uth"\)/.test(wk) && /tr = await get\(utFile\)/.test(wk) &&
        /liveStep\(state, m\.k, \{ cpuUT \}\)/.test(wk) && /self\.postMessage\(out, xfer\)/.test(wk) && /ut: utData, utFile \}/.test(wk));
    let bad = null; try { L.liveUtFile("u_tq"); } catch (e) { bad = e.message; }
    ok("!! section 215: the view's nets are round 72's U_TH (the default, LIVE_T's) and round 95's U_TN, by name; any other name is refused",
        Object.keys(L.LIVE_UT_NETS).join() === "uth,utn" && L.liveUtFile() === L.LIVE_T.ut && L.liveUtFile("uth") === "render/upscale-net-r72.json" && L.liveUtFile("utn") === "render/upscale-net-r95n.json" &&
        L.LIVE_UT_NETS.utn.label === "U_TN" && L.LIVE_UT_NETS.uth.label === "U_TH" && Object.isFrozen(L.LIVE_UT_NETS) && /the net is one of uth, utn -- got "u_tq"/.test(bad || ""));
    // section 216 (Keith's yes, 2026-12-20): U_TN is the page's default -- this row read U_TH selected until then
    ok("  section 215: the page offers both nets, U_TN selected (section 216), labels each with its round and its 48-scene result, and tells the worker which",
        /<select id="tlnet">/.test(html) && /<option value="uth">U_TH \(round 72\)/.test(html) && /<option value="utn" selected>U_TN \(round 95/.test(html) && (html.slice(html.indexOf('<select id="tlnet">'), html.indexOf("</select>", html.indexOf('<select id="tlnet">'))).match(/<option [^>]*selected/g) || []).length === 1 &&
        /postMessage\(\{ type: "init", cpuUT: run\.cpu \|\| !navigator\.gpu, utNet: run\.net \}\)/.test(html) && /net: \$\("tlnet"\)\.value,/.test(html) && /\$\("tlut"\)\.dataset\.net = m\.utFile;/.test(html));
}

console.log("\n4. SECTION 215: THE PAGE RUNS U_TN (A SOFTWARE ADAPTER, OR THE CPU)");
{
    // the page loaded and the view started on its default (U_TN since section 216 -- this drive chose U_TN itself until then): the worker fetched round
    // 95's file, the view drew it, and the line names U_TN
    const { runInEngineOrigin } = await imp("tools/ship/webgpuHarness.mjs");
    const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 900000, script: `async () => {
        const sleep = (ms) => new Promise((q) => setTimeout(q, ms)), f = document.createElement("iframe"); f.style.width = "1200px"; f.style.height = "900px"; f.src = "/path-tracer.html";
        document.body.appendChild(f); await new Promise((q) => f.onload = q);
        const d = f.contentDocument, o = { start: d.getElementById("tlnet").value };
        d.getElementById("tlgo").click();
        for (let i = 0; i < 1500 && !/^frame [0-9]+: U_TN on /.test(d.getElementById("tlprog").textContent) && !/^error/.test(d.getElementById("tlprog").textContent); i++) await sleep(400);
        o.prog = d.getElementById("tlprog").textContent; o.out = d.getElementById("tlout").textContent; o.net = d.getElementById("tlut").dataset.net || null;
        const c = d.getElementById("tlut"), px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let lit = 0; for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 30) lit++;
        o.lit = lit; o.of = c.width * c.height; d.getElementById("tlstop").click(); f.remove(); return o;
    }` });
    if (r.skipped) console.log("  SKIP  " + r.reason);
    else {
        const o = r.result || {};
        ok("!! on the page, started on its default, U_TN since section 216: the worker loaded round 95's file, the view drew its corrected frame (most of its pixels lit), and the lines name U_TN",
            r.ok && o.start === "utn" && o.net === "render/upscale-net-r95n.json" && /^frame [0-9]+: U_TN on /.test(o.prog || "") && /U_TN in [0-9.]+ ms on/.test(o.out || "") && o.lit > o.of / 2,
            r.ok ? `${o.prog}; ${o.lit} of ${o.of} px lit` : r.reason);
    }
}

console.log(`\n${fails ? "FAIL -- " + fails + " check(s)" : "ALL GREEN"} (${Date.now() - t0} ms)` +
    "\nnot closed here: what U_T costs on a real GPU. That is round 71's (section 163).");
process.exit(fails ? 1 : 0);
