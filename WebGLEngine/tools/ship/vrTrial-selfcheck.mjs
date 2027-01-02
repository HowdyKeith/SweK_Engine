// WebGLEngine/tools/ship/vrTrial-selfcheck.mjs -- 2027-01-02 -- trying the glow and outlines in a real headset (ui/vrTrial.mjs, index.html?vrtrial=1).
//
// Run: node tools/ship/vrTrial-selfcheck.mjs        (headless Chromium: under a minute)
//
//   1  THE FIGURES  intervals, what is late, what is left out, and the page's own frames afterwards, on made-up clocks
//   2  THE PAGE     the engine with a pretend headset: the button goes in with the effects off, a grip turns them on and off, leaving shows results that are true, and without the
//                   address there is nothing of it
// NOT GRADED: a real headset. This is what makes asking one easy.
//
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import { createTrial, summary, mountVrTrial, SETTLE_MS } from "../../ui/vrTrial.mjs"; import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs"; import { startBridge, ENGINE_PAGE } from "./pageOpen.mjs"; import { fakeHeadset } from "./fakeHeadset.mjs";
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), t0 = Date.now(), J = JSON.stringify;
let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + String(d).slice(0, 700) : ""}`); if (!c) fails++; };

console.log("\n1. THE FIGURES");
{
    let on = false, t = 1000; const k = createTrial({ post: () => on }), run = (n, ms) => { for (let i = 0; i < n; i++) k.frame(t += ms); };
    k.frame(t); run(50, 10); run(100, 10); on = true; k.flip(t); run(1, 300); run(30, 10); run(20, 10); run(5, 20); on = false; k.flip(t); run(50, 10); run(100, 10); k.end(t); k.drawn(t + 16); k.drawn(t + 32); k.drawn(t + 2100);
    const r = k.report(100); ok("!! each way has its own frames, without the half second after it began: 200 off; on, 300 ms of buffers and 20 frames left out, 35 counted", r.off.frames === 200 && r.on.frames === 35 && r.off.medianMs === 10 && r.on.medianMs === 10 && r.off.worstMs === 10 && r.on.worstMs === 20, J(r));
    ok("!! late is more than one and a half of the headset's frames: 5 of 35, and none of 200", r.on.latePercent === 14.29 && r.off.latePercent === 0 && r.flips === 2 && r.hz === 100, J(r.on)); ok("   the settling time is the half second the page promises, and main.js mounts the trial with mountVrTrial", SETTLE_MS === 500 && mountVrTrial.length === 1 && /m\.mountVrTrial\(\{ vr: window\.swekVR/.test(fs.readFileSync(path.join(ENG, "main.js"), "utf8"))); ok("the page's own frames are counted for two seconds after", r.framesAfterLeaving === 2);
    ok("a way that drops to half the rate all along is late all along by the headset's rate; nobody knows without one", summary(Array(50).fill(22.2), 90).latePercent === 100 && summary(Array(50).fill(22.2)).latePercent === 0 && summary([]).frames === 0 && summary([]).latePercent === null);
}

console.log("\n2. THE PAGE");
const pw = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(pw);
if (skip) ok("the engine ran (no browser here: NOT A PASS)", false, skip);
else {
    const bridge = await startBridge(ENG), browser = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args }); let r = null, errors = [], none = null;
    try {
        const open = async (q) => { const page = await browser.newPage({ viewport: { width: 900, height: 600 } }); page.on("pageerror", (e) => errors.push(e.message.split("\n")[0])); await page.addInitScript(fakeHeadset, { width: 200, height: 210 }); await page.goto(`${bridge.base}/${ENGINE_PAGE}?upscaler=native${q}`, { waitUntil: "domcontentloaded", timeout: 60000 }); await page.waitForFunction(() => window.world && window.camera && window.swekVR && window._engineBooting === false, null, { timeout: 60000, polling: 200 }); return page; };
        const [page, plain] = await Promise.all([open("&vrtrial=1"), open("")]); none = await plain.evaluate(() => [!document.getElementById("vr-trial"), !window.swekVR.trial]); await plain.close(); await page.waitForFunction(() => window.swekVR.trial, null, { timeout: 20000 });
        r = await page.evaluate(async () => {
            const sleep = (ms) => new Promise((f) => setTimeout(f, ms)), dev = window.headsetDev, box = document.getElementById("vr-trial"), go = document.getElementById("vr-trial-go"), text = box.querySelector("textarea"), out = {}; const { BloomPass } = await import("/render/bloomPass.js"), was = BloomPass.prototype.apply; let eyes = 0; BloomPass.prototype.apply = function (...a) { if (a[0]) eyes++; return was.apply(this, a); };
            const b = go.getBoundingClientRect(); const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); out.top = e === go || (e ? e.tagName + "#" + e.id + "." + e.className + " " + getComputedStyle(e).zIndex : "none") + JSON.stringify(b); window.swekVR.post = true; dev.refuse = "NotSupportedError"; go.click(); await sleep(300); out.refused = [box.hidden, box.querySelector("p").textContent]; dev.refuse = ""; go.click(); for (let i = 0; i < 500 && !dev.session; i++) await sleep(20); for (let i = 0; i < 500 && !box.hidden; i++) await sleep(20); out.began = [!!dev.session, box.hidden, window.swekVR.post]; await sleep(2400); out.stays = box.hidden;
            const run = async (n) => { let ran = 0; for (let i = 0; i < n; i++) { for (let k = 0; k < 2000 && !dev.session.waiting.size; k++) await sleep(5); eyes = 0; dev.frame(performance.now()); ran++; await sleep(8); } return eyes; }, grip = async () => { dev.controller("r", { at: [0, 1, 0], buttons: [0, 1] }); const e = await run(1); dev.controller("r", { at: [0, 1, 0], buttons: [0, 0] }); await run(1); return e; };
            dev.controller("r", { at: [0, 1, 0], buttons: [0, 0] }); const long = async () => { const t = performance.now(); while (performance.now() - t < 700) await run(1); return run(9); };
            out.off = await long(); const buzzed = dev.buzzed; await grip(); out.on = [await long(), window.swekVR.post, dev.buzzed > buzzed]; await grip(); out.offAgain = [await run(2), window.swekVR.post]; await grip(); await window.swekVR.exit(); out.left = [window.swekVR.post]; await sleep(2600);
            out.after = [box.hidden, text.hidden, go.textContent, box.querySelector("p").textContent]; try { out.report = JSON.parse(text.value); } catch (e) { out.report = null; } return out; });
    } catch (e) { errors.push(e.message); } finally { await Promise.race([browser.close(), new Promise((f) => setTimeout(f, 5000))]); await bridge.stop(); }
    ok("the engine came up and threw nothing", r && !errors.length, errors.slice(0, 2).join("; ")); ok("!! without ?vrtrial=1 there is nothing of it", none && none.every(Boolean), J(none));
    if (r) {
        ok("the button can be pressed, and a headset that does not answer is said", r.top === true && !r.refused[0] && /^VR did not start: \w/.test(r.refused[1]), J([r.top, r.refused]));
        ok("!! a try that was refused shows no results over the one after it", r.stays === true, r.stays); ok("!! *** IN VR IT BEGINS WITH THE EFFECTS OFF, AND A GRIP TURNS THEM ON, ONCE FOR EACH EYE, AND OFF AGAIN ***, with a buzz", r.began[0] && r.began[1] && r.began[2] === false && r.off === 0 && r.on.join() === "2,true,true" && r.offAgain.join() === "0,false", J([r.began, r.off, r.on, r.offAgain]));
        ok("!! *** OUT OF VR THE RESULTS ARE ON THE PAGE, WITH BOTH WAYS IN THEM, AND THAT THE PAGE DRAWS ON ***", !r.left[0] && !r.after[0] && !r.after[1] && /went on drawing/.test(r.after[3]) && r.report && r.report.off.frames > 5 && r.report.on.frames > 5 && r.report.off.medianMs > 0 && r.report.flips === 3 && r.report.framesAfterLeaving > 1 && J(r.report.size) === "[400,210]" && r.report.card.length > 3, J([r.left, r.after, r.report]));
    }
}
ok("   while somebody rides with the fly, the grip is the ride's and not the trial's", /if \(!voxelFly\.it\?\.riding\) window\.swekVR\.trial\?\.squeeze\(\)/.test(fs.readFileSync(path.join(ENG, "main.js"), "utf8")));
console.log(`\n${fails ? `FAIL -- ${fails} check(s)` : "PASS"} (${Date.now() - t0} ms)`); process.exit(fails ? 1 : 0);

// SABOTAGE LOG (2027-01-02), each in its own copy of the tree, 17 of 17 red and the unchanged copy green: the half second after a change counted; late at 2.5 times and by the median; the two ways
//   swapped; the page's frames counted for ever; the effects on at the start; a grip that changes nothing; the effects left on afterwards; the button under the first visit's welcome; a refusal
//   without its reason; the trial there without ?vrtrial=1; the headset's frames, the page's frames, the end and the grip each not told to it; the grip taken from a ride with the fly;
//   the results of a refused try shown over the next one, which was the page's own fault and was found by this gate going red on a busy machine.
//   Green at first: the reason (now asked for a word of it) and the ride (now read in main.js). A buzz of the trial's own was green too and was taken out: main.js buzzes every squeeze.
