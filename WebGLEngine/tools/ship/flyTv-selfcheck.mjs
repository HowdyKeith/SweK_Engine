// WebGLEngine/tools/ship/flyTv-selfcheck.mjs -- 2026-12-27 -- the gate for a picture seen as a fly would, on Avatar Town's big screen: ui/flyTv.mjs and its part of ui/townScreen.mjs.
// Run: node tools/ship/flyTv-selfcheck.mjs (about 15 s; one headless page). The window shared is a canvas standing in for a game.
// NOT MEASURED: a real game's window, how fast it draws on a real graphics card, and whether the lattice is like any real fly's.
"use strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { EYES, lookup, gatherRgba, placeOf, WIDE, HIGH } from "../../ui/flyTv.mjs";
import { azelOf } from "../../brain/flyEyeView.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify; let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
{
    ok("two eyes of about 750 ommatidia", EYES.length === 2 && EYES[0].n === EYES[1].n && EYES[0].n > 650 && EYES[0].n < 850, J(EYES.map((e) => e.n)));
    const w = 320, h = 180, table = lookup(w, h, 90), paint = (f) => { const d = new Uint8ClampedArray(4 * w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x, y); d.set([v, v, v, 255], 4 * (y * w + x)); } return d; };
    const flat = gatherRgba(paint(() => 255), table), seen = flat.map((e) => e.filter((v) => v >= 0).length);
    ok("!! a white picture is white to every ommatidium that sees it, and only those ahead do", flat.every((e) => e.every((v) => v < 0 || Math.abs(v - 1) < 1e-5)) && seen.every((n, i) => n > 100 && n < 0.6 * EYES[i].n), J(seen));
    const off = []; for (let e = 0; e < 2; e++) for (let k = 0; k < EYES[e].n; k++) { const { az } = azelOf([...EYES[e].dirs.subarray(3 * k, 3 * k + 3)]); if (Math.abs(az) > 55 && flat[e][k] >= 0) off.push(az); } ok("!! nothing beside or behind is made up", !off.length, J(off.slice(0, 3)));
    const half = gatherRgba(paint((x) => (x > w * 0.75 ? 255 : 0)), table), lit = [0, 1].map((e) => half[e].filter((v) => v > 0.5).length);
    ok("!! what is on the right of the picture is seen by the right eye and not the left", lit[1] > 30 && lit[0] === 0, J(lit));
    const top = gatherRgba(paint((x, y) => (y < h * 0.3 ? 255 : 0)), table); let ys = [], n = 0; for (let k = 0; k < EYES[1].n; k++) if (top[1][k] > 0.5) { ys.push(placeOf(1, k)[1]); n++; } ok("!! up in the picture is up in the eye", n > 20 && Math.max(...ys) < HIGH / 2, J([n, Math.round(Math.max(...ys))]));
    ok("the left eye is drawn in the left half", placeOf(0, 0)[0] < WIDE / 2 && placeOf(1, 0)[0] > WIDE / 2);
}
const script = `async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 40000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(40); } }, out = {};
    const f = document.createElement("iframe"); f.style.cssText = "width:1000px;height:640px"; f.src = "/avatar-town.html"; document.body.appendChild(f); await new Promise((r) => f.onload = r); const w = f.contentWindow, d = w.document, D = () => d.body.dataset; await until(() => D().town);
    const game = d.createElement("canvas"); game.width = 640; game.height = 360; const g = game.getContext("2d"); let t = 0; setInterval(() => { g.fillStyle = "#000"; g.fillRect(0, 0, 640, 360); g.fillStyle = "#fff"; g.fillRect(480, 0, 160, 360); g.fillStyle = "#f00"; g.fillRect(t++ % 40, 0, 4, 4); }, 50);
    w.navigator.mediaDevices.getDisplayMedia = async () => game.captureStream(30);
    const T = w.town, S = T.screen(); Object.assign(T.me(), { x: 8, z: 22.6 }); T.tick(0.05);
    const btn = [...d.querySelectorAll("#show button")].find((b) => b.textContent === "Fly eyes"); out.button = !!btn; btn.click(); await until(() => D().screenFly === "true", 10000);
    out.on = [D().screen, D().screenFly]; await wait(800); for (let i = 0; i < 10; i++) { T.tick(0.05); await wait(50); }
    const c = S.video; out.canvas = [c.tagName, c.width, c.height]; const px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let left = 0, right = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (px[4 * (y * c.width + x)] > 200) x < c.width / 2 ? left++ : right++; out.lit = [left, right];
    out.title = d.querySelector("#show summary").textContent; out.forAll = S.forAll(false);
    S.fly(false); out.off = [D().screenFly, S.video.tagName]; S.stop(); out.stopped = D().screen; return out; }`;
const b = await runInEngineOrigin({ engineRoot: ENG, script, timeoutMs: 100000 });
if (b.skipped) console.log(`  ----  the browser rows were not run: ${b.reason}`);
else {
    const x = b.result || {}; ok("!! Fly eyes on the big screen asks for a window and shows it as two eyes", x.button && J(x.on) === J(["window", "true"]) && J(x.canvas) === J(["CANVAS", WIDE, HIGH]), J([x.button, x.on, x.canvas, b.ok ? "" : b.reason]));
    ok("!! the white at the right of the game lights the right eye", x.lit && x.lit[1] > 1000 && x.lit[0] < 50, J(x.lit));
    ok("the board says so, and it is as private as the window is", /fly's eyes/.test(x.title || "") && x.forAll === false, J([x.title, x.forAll]));
    ok("switched off, the window itself is back; stopped, nothing is", J(x.off) === J(["false", "VIDEO"]) && x.stopped === "", J([x.off, x.stopped]));
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
